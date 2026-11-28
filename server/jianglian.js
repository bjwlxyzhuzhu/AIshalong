/* 匠链 · 智能体货架平台（移动端 MVP）服务端接口，挂在 /api/jl
 *
 * 三步守门在服务端的强制部分：
 *   - 脱敏在手机本地完成，对照表与原文从不上传；服务端只收到脱敏后的文本。
 *   - POST /api/jl/compliance：本地规则 + 合规智能体（大模型）取更严格结果；非涉密时签发“合规票据”。
 *   - POST /api/jl/ask/:productId：没有有效票据直接拒绝；文本被改过则在服务端重新做规则判定，涉密仍拦截。
 * 大模型沿用站点后台“对话模型”里配置的通道（DeepSeek / TokenOne / 自定义）；没有配置 Key 时自动退回规则版。
 */
"use strict";
const fs = require("fs");
const fsp = fs.promises;
const path = require("path");
const crypto = require("crypto");

module.exports = function mountJianglian(app, deps) {
  const { express, chatJSON, hasLLM, modelName, limited, clientIp, DATA_DIR, PUBLIC_DIR } = deps;
  const R = require(path.join(PUBLIC_DIR, "jianglian", "rules.js"));
  const D = require(path.join(PUBLIC_DIR, "jianglian", "data.js"));
  const DIR = path.join(DATA_DIR, "jianglian");
  fs.mkdirSync(DIR, { recursive: true });

  /* 票据签名密钥：保存在数据目录，重启后旧票据仍有效 */
  const KEY_FILE = path.join(DIR, "ticket.key");
  let KEY; try { KEY = fs.readFileSync(KEY_FILE); } catch { KEY = crypto.randomBytes(32); fs.writeFileSync(KEY_FILE, KEY, { mode: 0o600 }); }
  const sha = s => crypto.createHash("sha256").update(String(s)).digest("base64url");
  const sign = p => crypto.createHmac("sha256", KEY).update(p).digest("base64url");
  function issueTicket(text, level) {
    const p = Buffer.from(JSON.stringify({ sid: crypto.randomBytes(8).toString("hex"), h: sha(text), lv: level, exp: Date.now() + 24 * 3600e3 })).toString("base64url");
    return p + "." + sign(p);
  }
  function readTicket(t) {
    const [p, s] = String(t || "").split(".");
    if (!p || !s) return null;
    const a = Buffer.from(sign(p)), b = Buffer.from(s);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    try { const o = JSON.parse(Buffer.from(p, "base64url").toString()); return o.exp > Date.now() ? o : null; } catch { return null; }
  }

  /* 可观测：只记数量和耗时，不记原文 */
  const STATS_FILE = path.join(DIR, "stats.json");
  let stats = {};
  try { stats = JSON.parse(fs.readFileSync(STATS_FILE, "utf8")); } catch {}
  const bump = (k, n = 1) => { stats[k] = (stats[k] || 0) + n; dirty = true; };
  const timing = (k, ms) => { const t = stats.ms || (stats.ms = {}); const o = t[k] || (t[k] = { n: 0, sum: 0, max: 0 }); o.n++; o.sum += ms; o.max = Math.max(o.max, ms); dirty = true; };
  let dirty = false;
  setInterval(() => { if (dirty) { dirty = false; fsp.writeFile(STATS_FILE, JSON.stringify(stats)).catch(() => {}); } }, 15e3).unref();

  /* 大模型调用额度：每个 IP 每分钟 30 次；每天总量 3000 次，超出自动走规则版 */
  let day = { d: "", n: 0 };
  function canUseLLM(req) {
    if (!hasLLM()) return false;
    const today = new Date().toISOString().slice(0, 10);
    if (day.d !== today) day = { d: today, n: 0 };
    if (day.n >= Number(process.env.JL_DAILY_LIMIT || 3000)) return false;
    day.n++; return true;
  }

  const json = express.json({ limit: "64kb" });
  const router = express.Router();
  router.use((req, res, next) => {
    if (limited("jl:" + clientIp(req), 40, 60e3)) return res.status(429).json({ error: "操作太频繁了，请稍等一分钟再试。" });
    res.setHeader("Cache-Control", "no-store"); next();
  });
  const textOf = b => String((b && b.text) || "").slice(0, 2000);
  const product = id => D.PRODUCTS.find(p => p.id === id);
  const skill = id => D.SKILLS.find(s => s.id === id);
  const craftsman = id => D.CRAFTSMEN.find(c => c.id === id);

  router.get("/status", (req, res) => res.json({ llm: hasLLM(), model: hasLLM() ? modelName() : "", redactionOnDevice: true }));

  /* ---------- 合规智能体 ---------- */
  const COMPLIANCE_SYS = `你是“匠链”平台的合规智能体，只判定密级，不回答业务问题。用户是装备制造企业员工，文本将发往外部大模型。
文本中形如 [人员1] [客户A] [手机号1] [金额1] [设备1] [单号1] [信息1] 的方括号占位符是已经脱敏的内容，视为安全。
四档密级：
- public 公开：通用技术问题，不含任何企业或个人信息。
- internal 内部：企业内部设备编号、工单号、批次号、内部工艺参数等。
- sensitive 敏感：真实人名、手机号、身份证、客户或供应商名称、合同金额、价格。
- secret 涉密：军品、军工型号、涉密项目、保密图号、国防订单等任何涉及国家秘密或军工保密的内容。
有疑问就从严。只输出 JSON：{"level":"public|internal|sensitive|secret","hits":[{"text":"原文中命中的片段","label":"类别"}],"reason":"一句话原因"}。hits 只列未被占位符替换的片段，片段必须与原文逐字一致。`;

  router.post("/compliance", json, async (req, res) => {
    const t0 = Date.now();
    const text = textOf(req.body);
    if (!text.trim()) return res.status(400).json({ error: "内容为空" });
    const local = R.classify(text);
    let level = local.level, reason = local.reason, extra = [], source = "rules";
    if (level !== "secret" && canUseLLM(req)) {
      try {
        const j = await chatJSON([{ role: "system", content: COMPLIANCE_SYS }, { role: "user", content: text }], { maxTokens: 400, timeout: 9000 });
        if (j && R.LEVELS.includes(j.level)) {
          source = "rules+llm";
          if (R.LEVELS.indexOf(j.level) > R.LEVELS.indexOf(level)) { level = j.level; reason = String(j.reason || reason).slice(0, 80); }
          extra = (Array.isArray(j.hits) ? j.hits : []).map(h => ({ text: String((h && h.text) || "").trim().slice(0, 40), label: String((h && h.label) || "其他").slice(0, 10) }))
            .filter(h => h.text && text.includes(h.text) && !/^\[.*\]$/.test(h.text)).slice(0, 10);
        }
      } catch (e) { bump("llmError"); console.warn("jl compliance llm", e.message); }
    }
    bump("compliance"); bump("level_" + level); timing("compliance", Date.now() - t0);
    const out = { level, action: R.LEVEL_INFO[level].action, reason, hits: local.hits.map(h => ({ cat: h.cat, label: h.label })), llmHits: extra, source };
    if (level !== "secret") out.ticket = issueTicket(text, level);
    else bump("blocked");
    res.json(out);
  });

  /* ---------- 提示词教练 ---------- */
  const COACH_SYS = `你是“匠链”的提示词教练，帮装备制造车间的工人把大白话改成更清楚的问法。
规则：不编造事实；缺的信息用“【请补充：……】”标出；方括号占位符（如 [人员1] [设备1]）原样保留，不得删除或改写；改写后的问法不超过原问题长度加 120 字；用车间里的说法。
五要素：role 角色、context 背景、goal 目标、limit 限制、format 格式。
只输出 JSON：{"optimized":"优化后的问法","added":["本次补充了的要素 key"],"score":0到100的清晰度分数,"tip":"一句最重要的建议，30字以内"}`;

  router.post("/prompt_coach", json, async (req, res) => {
    const t0 = Date.now();
    const text = textOf(req.body);
    if (!text.trim()) return res.status(400).json({ error: "内容为空" });
    const p = product(req.body.productId);
    const base = R.coach(text, { role: req.body.role, agentName: p && p.name });
    let out = Object.assign({ source: "rules" }, base);
    if (canUseLLM(req)) {
      try {
        const j = await chatJSON([{ role: "system", content: COACH_SYS }, { role: "user", content: `岗位：${req.body.roleName || "一线工人"}\n目标智能体：${p ? p.name : "未指定"}\n原问题：${text}` }], { maxTokens: 500, timeout: 10000 });
        const opt = j && String(j.optimized || "").trim();
        const keepAll = opt && R.placeholdersIn(text).every(ph => opt.includes(ph));
        if (opt && keepAll && opt.length <= text.length + 140 && R.classify(opt).level !== "secret") {
          const added = new Set((Array.isArray(j.added) ? j.added : []).map(String));
          const after = R.analyze(opt), before = R.analyze(text);
          out = { source: "llm", optimized: opt, scoreBefore: base.scoreBefore, score: Math.max(0, Math.min(100, Math.round(Number(j.score) || base.score))),
            elements: after.map(e => ({ key: e.key, label: e.label, added: added.has(e.key) && !before.find(b => b.key === e.key).has, had: before.find(b => b.key === e.key).has })),
            tip: String(j.tip || base.tip).slice(0, 40) };
        }
      } catch (e) { bump("llmError"); console.warn("jl coach llm", e.message); }
    }
    bump("coach"); timing("coach", Date.now() - t0);
    res.json(out);
  });

  /* ---------- 业务智能体问答（必须携带合规票据） ---------- */
  function ruleAnswer(sk, text) {
    const k = sk && sk.knowledge.find(x => x.keys.some(w => text.includes(w)));
    if (!k) return { conclusion: "未找到工匠依据，建议问师傅。", steps: ["把现场情况拍照记录下来", "点下方“转给师傅”，让工匠本人判断", "涉及安全的情况先停机、隔离"], basis: false, draft: null };
    return { conclusion: k.conclusion, steps: k.steps, basis: true, draft: k.draft || null };
  }
  function draftOf(kind, text, ans) {
    if (!kind) return null;
    return { kind, title: (kind === "workorder" ? "工单草稿：" : "报告草稿：") + text.replace(/【请补充：[^】]*】/g, "").replace(/^我是[^。]*。/, "").slice(0, 26),
      body: "现场描述：" + text.slice(0, 300) + "\n\n处理建议：\n" + ans.steps.map((s, i) => (i + 1) + ". " + s).join("\n") };
  }
  const ASK_SYS = (p, sk, c) => `你是“匠链”平台上的业务智能体“${p.name}”，依据${c ? c.name + "（" + c.trade + "）" : "平台"}整理的 Skill《${sk.name}》${sk.version} 回答装备制造车间的问题。
适用范围：${sk.scope}
工匠依据（只能以这些要点为依据，可以结合通用工艺常识解释，但不得编造具体数值、标准号或经历）：
${sk.knowledge.map((k, i) => `${i + 1}. 关键词：${k.keys.join("、")}\n   结论：${k.conclusion}\n   步骤：${k.steps.join("；")}`).join("\n")}
回答规则：
- 问题中的方括号占位符（如 [人员1] [客户A] [设备1]）原样保留在回答里，不要猜测其含义。
- 问题超出适用范围或依据不足时，basis 为 false，结论写“未找到工匠依据，建议问师傅”，并给出安全的通用处理步骤。
- 涉及安全的情况先提醒停机、隔离、报告。
- 结论一句话（40 字以内），步骤 3～5 条，每条 40 字以内，用车间里的说法。
只输出 JSON：{"conclusion":"…","steps":["…"],"basis":true或false,"knowledge":命中的依据序号(数字，没有则为0)}`;

  router.post("/ask/:productId", json, async (req, res) => {
    const t0 = Date.now();
    const p = product(req.params.productId);
    if (!p || p.type !== "agent") return res.status(404).json({ error: "智能体不存在" });
    const sk = skill(p.skill), c = sk && craftsman(sk.craftsman);
    if (sk.clearance === "intranet") return res.status(403).json({ error: "该智能体仅内网版可用" });
    const tk = readTicket(req.body && req.body.ticket);
    if (!tk) { bump("askNoTicket"); return res.status(401).json({ error: "缺少合规票据，请先完成合规检查", code: "NO_TICKET" }); }
    const text = textOf(req.body);
    if (!text.trim()) return res.status(400).json({ error: "内容为空" });
    if (sha(text) !== tk.h) { // 问法优化或手动修改后的文本，服务端再做一次规则判定
      const re = R.classify(text);
      if (re.level === "secret") { bump("blocked"); return res.status(403).json({ error: re.reason, code: "SECRET" }); }
    }
    let ans = null, source = "rules";
    if (canUseLLM(req)) {
      try {
        const j = await chatJSON([{ role: "system", content: ASK_SYS(p, sk, c) }, { role: "user", content: text }], { maxTokens: 700, timeout: 20000 });
        if (j && j.conclusion && Array.isArray(j.steps) && j.steps.length) {
          const kn = sk.knowledge[(Number(j.knowledge) || 0) - 1];
          const fix = s => String(s).slice(0, 80);
          ans = { conclusion: fix(j.conclusion), steps: j.steps.slice(0, 6).map(fix), basis: j.basis !== false, draft: kn && kn.draft ? kn.draft : null };
          source = "llm";
        }
      } catch (e) { bump("llmError"); console.warn("jl ask llm", e.message); }
    }
    if (!ans) ans = ruleAnswer(sk, text);
    if (!ans.draft && p.approval && ans.basis) ans.draft = (sk.knowledge[0] && sk.knowledge[0].draft) || null;
    bump("ask"); if (!ans.basis) bump("noBasis"); timing("ask", Date.now() - t0);
    res.json({
      productId: p.id, agentName: p.name, source,
      conclusion: ans.conclusion, steps: ans.steps,
      basis: ans.basis ? { skillId: sk.id, skillName: sk.name, version: sk.version, craftsman: c ? { id: c.id, name: c.name, initial: c.initial, trade: c.trade, verified: c.verified && sk.reviewed } : null } : null,
      draft: p.approval && ans.basis ? draftOf(ans.draft || "workorder", text, ans) : null
    });
  });

  /* ---------- 反馈、统计 ---------- */
  router.post("/feedback", json, (req, res) => {
    const kind = ["useful", "wrong", "master"].includes(req.body && req.body.kind) ? req.body.kind : null;
    if (!kind) return res.status(400).json({ error: "反馈类型不对" });
    bump("fb_" + kind); if (req.body.coachUsed === true) bump("coachAdopted"); if (req.body.coachUsed === false) bump("coachSkipped");
    res.json({ ok: true });
  });
  router.post("/event", json, (req, res) => {
    const k = String((req.body && req.body.name) || "");
    if (/^(restore|extraRedact|offlineQueued|offlineSent|guide|block_local)$/.test(k)) bump("ev_" + k);
    res.json({ ok: true });
  });
  router.get("/stats", (req, res) => {
    const ms = Object.fromEntries(Object.entries(stats.ms || {}).map(([k, o]) => [k, { n: o.n, avg: Math.round(o.sum / (o.n || 1)), max: o.max }]));
    res.json(Object.assign({}, stats, { ms }));
  });

  app.use("/api/jl", router);
};
