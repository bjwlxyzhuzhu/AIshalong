/* 匠链 · 本地规则引擎（浏览器与服务器共用同一份）
 * - 合规四档判定：公开 public / 内部 internal / 敏感 sensitive / 涉密 secret
 * - 文本脱敏：同一实体同一占位符；保留通用牌号（TC4、GB/T 等）
 * - 提示词教练（无大模型时的规则版）
 * 浏览器：window.JLRules；Node：require("./rules.js")
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.JLRules = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const LEVELS = ["public", "internal", "sensitive", "secret"];
  const LEVEL_INFO = {
    public: { label: "公开", title: "内容合规", color: "green", action: "pass" },
    internal: { label: "内部", title: "含内部信息，将轻度脱敏", color: "yellow", action: "redact" },
    sensitive: { label: "敏感", title: "含敏感信息，需脱敏", color: "orange", action: "redact" },
    secret: { label: "涉密", title: "涉密内容，已拦截", color: "red", action: "block" }
  };
  const stricter = (a, b) => (LEVELS.indexOf(a) >= LEVELS.indexOf(b) ? a : b);

  /* 企业合规配置（演示值；正式版由企业管理员在后台维护） */
  const DEFAULT_CONFIG = {
    secretWords: ["军品", "涉密", "机密", "绝密", "秘密级", "军工型号", "保密项目", "国防订单", "型号任务"],
    secretPatterns: ["\\bJP-?\\d{3,6}\\b", "军[品工]?图号\\s*[A-Z0-9-]+", "\\b(?:GJB|WJ)\\s*-?\\d{2,}[A-Z0-9-]*"],
    orderPatterns: ["\\b(?:GD|WO|DD|PO)-?\\d{4}-?\\d{2,6}\\b", "\\b批次\\s*[A-Z]?\\d{4}-?\\d{1,3}\\b"],
    drawingPatterns: ["\\bTH-\\d{3,6}(?:-\\d+)?\\b"],
    customers: ["宝钛华神", "秦川重工", "西部钛业", "陕西长岭", "华钛科技", "宏远锻造"],
    staff: ["张伟", "王建国", "李强", "赵磊", "刘洋", "陈静", "孙浩"],
    redactProcessParams: false
  };

  const SURNAMES = "张王李赵刘陈杨黄周吴徐孙马朱胡郭何高林罗郑梁谢宋唐许韩冯邓曹彭曾萧田董袁潘蒋蔡余杜叶程苏魏吕丁任沈姚卢姜崔钟谭陆汪范金石廖贾夏韦付方白邹孟熊秦邱江尹薛闫段雷侯龙史陶黎贺顾毛郝龚邵万钱严覃武戴莫孔向汤";
  const NOT_NAME = /^(师傅|班长|组长|主任|经理|工|总|老|小|某|家|们|说|讲|个|这|那|一|是|在|的|有|和)/;

  const CATS = {
    secret: "涉密关键词", drawing: "图号", order: "订单/批次号", customer: "客户名称", person: "人名",
    phone: "手机号", idcard: "身份证号", money: "合同金额", device: "设备编号", param: "工艺参数"
  };
  const CAT_PREFIX = { person: "人员", phone: "手机号", idcard: "身份证", money: "金额", order: "单号", drawing: "图号", device: "设备", param: "参数" };
  const CAT_LEVEL = { secret: "secret", person: "sensitive", phone: "sensitive", idcard: "sensitive", money: "sensitive", customer: "sensitive", order: "internal", drawing: "internal", device: "internal", param: "internal" };

  const PLACEHOLDER = /\[(?:人员|手机号|身份证|金额|单号|图号|设备|参数)\d+\]|\[客户[A-Z]\]|【请补充：[^】]*】/g;

  function merge(cfg) { return Object.assign({}, DEFAULT_CONFIG, cfg || {}); }

  /* 找出所有命中项：[{cat, text, start, end}]，按位置排序、去重叠 */
  function findHits(text, cfg) {
    cfg = merge(cfg);
    const t = String(text || "");
    const hits = [];
    const add = (cat, re) => {
      re.lastIndex = 0; let m;
      while ((m = re.exec(t))) {
        if (!m[0].length) { re.lastIndex++; continue; }
        hits.push({ cat, text: m[0], start: m.index, end: m.index + m[0].length });
      }
    };
    const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // 已是占位符的片段跳过
    const masked = [];
    { let m; PLACEHOLDER.lastIndex = 0; while ((m = PLACEHOLDER.exec(t))) masked.push([m.index, m.index + m[0].length]); }

    for (const w of cfg.secretWords) add("secret", new RegExp(esc(w), "g"));
    for (const p of cfg.secretPatterns) add("secret", new RegExp(p, "gi"));
    for (const p of cfg.drawingPatterns) add("drawing", new RegExp(p, "g"));
    for (const p of cfg.orderPatterns) add("order", new RegExp(p, "g"));
    for (const c of cfg.customers) add("customer", new RegExp(esc(c) + "(?:公司|集团|有限公司)?", "g"));
    for (const n of cfg.staff) add("person", new RegExp("(" + esc(n) + ")", "g"));
    // 姓 + 1~2 字 + 说/讲/反映/经理……
    // 名字前面须是句首、标点或“和/跟/叫/让/找/问/给/户/长/事”这类连接字，避免把“地方请说明”误判为人名
    add("person", new RegExp("(?<=^|[^\\u4e00-\\u9fa5]|[和跟叫让找问给户长事])[" + SURNAMES + "][\\u4e00-\\u9fa5]{1,2}?(?=说(?!明|法)|讲(?!解)|反映|告诉|让我|要求|经理|主任|工程师|科长|处长|部长|厂长|总监|同志)", "g"));
    add("phone", /(?<!\d)1[3-9]\d{9}(?!\d)/g);
    add("idcard", /(?<!\d)\d{17}[\dXx](?!\d)/g);
    add("money", /(?:合同|货款|报价|金额|价款|总价|单价)[^，。,.；;\n]{0,6}?(\d+(?:\.\d+)?\s*(?:万元|万|元|千元|亿))/g);
    add("money", /[¥￥]\s*\d[\d,]*(?:\.\d+)?\s*(?:万|元)?/g);
    add("device", /(?<![\dA-Za-z])\d{1,3}\s*号\s*(?:锻压机|锻锤|压力机|加热炉|电炉|真空炉|机床|磨齿机|轧机|产线|生产线|线|炉|机)/g);
    if (cfg.redactProcessParams) add("param", /\d{2,4}\s*(?:℃|°C|度|MPa|mm\/s|r\/min|转)/g);

    // 金额只替换数字部分
    for (const h of hits) if (h.cat === "money") { const m = h.text.match(/[¥￥]?\s*\d[\d,]*(?:\.\d+)?\s*(?:万元|万|元|千元|亿)?$/); if (m) { h.start = h.end - m[0].length; h.text = m[0]; } }
    // 过滤：落在占位符内、人名误判
    const ok = hits.filter(h => !masked.some(([a, b]) => h.start < b && h.end > a))
      .filter(h => h.cat !== "person" || (!NOT_NAME.test(h.text.slice(1)) && !cfg.customers.some(c => c.includes(h.text))));
    ok.sort((a, b) => a.start - b.start || (b.end - b.start) - (a.end - a.start));
    const out = []; let end = -1;
    for (const h of ok) { if (h.start >= end) { out.push(h); end = h.end; } }
    return out;
  }

  /* 合规判定 */
  function classify(text, cfg) {
    const hits = findHits(text, cfg);
    let level = "public";
    for (const h of hits) level = stricter(level, CAT_LEVEL[h.cat]);
    const cats = [...new Set(hits.map(h => h.cat))];
    const labels = cats.map(c => CATS[c]);
    let reason;
    if (level === "secret") {
      const s = hits.find(h => h.cat === "secret");
      reason = /图号|JP/i.test(s.text) ? "内容涉及军品图号，已在本机拦截，未发送" : "内容含涉密关键词“" + s.text + "”，已在本机拦截，未发送";
    } else if (level === "public") reason = "未命中企业保密规则，可以直接发送";
    else reason = "命中规则：" + labels.join("、") + (level === "internal" ? "（企业内部信息）" : "（个人信息或商业信息）");
    return { level, action: LEVEL_INFO[level].action, hits: hits.map(h => ({ cat: h.cat, label: CATS[h.cat], text: h.text })), categories: labels, reason };
  }

  /* 脱敏：返回 {text, items:[{placeholder, original, cat, label}]}；可传入已有对照表以保持占位符一致 */
  function redact(text, cfg, prevMap) {
    const t = String(text || "");
    const hits = findHits(t, cfg).filter(h => h.cat !== "secret");
    const byOrig = new Map((prevMap || []).map(i => [i.original, i]));
    const counters = {};
    for (const i of prevMap || []) { const m = i.placeholder.match(/^\[(.+?)(\d+|[A-Z])\]$/); if (m) counters[i.cat] = Math.max(counters[i.cat] || 0, /\d/.test(m[2]) ? +m[2] : m[2].charCodeAt(0) - 64); }
    const items = [];
    let out = "", pos = 0;
    for (const h of hits) {
      let it = byOrig.get(h.text);
      if (!it) {
        const n = (counters[h.cat] = (counters[h.cat] || 0) + 1);
        const ph = h.cat === "customer" ? "[客户" + String.fromCharCode(64 + Math.min(n, 26)) + "]" : "[" + CAT_PREFIX[h.cat] + n + "]";
        it = { placeholder: ph, original: h.text, cat: h.cat, label: CATS[h.cat] };
        byOrig.set(h.text, it);
      }
      if (!items.includes(it)) items.push(it);
      out += t.slice(pos, h.start) + it.placeholder; pos = h.end;
    }
    out += t.slice(pos);
    return { text: out, items };
  }

  /* 追加脱敏：用户长按选中的任意文字 */
  function redactExtra(text, items, phrase) {
    const p = String(phrase || "").trim(); if (!p || !text.includes(p) || PLACEHOLDER.test(p)) { PLACEHOLDER.lastIndex = 0; return null; }
    PLACEHOLDER.lastIndex = 0;
    const n = items.filter(i => i.cat === "custom").length + 1;
    const it = { placeholder: "[信息" + n + "]", original: p, cat: "custom", label: "手动脱敏" };
    return { text: text.split(p).join(it.placeholder), items: [...items, it] };
  }

  /* 本地还原 */
  function restore(text, items) {
    let s = String(text || "");
    for (const i of items || []) s = s.split(i.placeholder).join(i.original);
    return s;
  }
  const placeholdersIn = s => (String(s || "").match(PLACEHOLDER) || []).filter(p => !p.startsWith("【"));

  /* ---------- 提示词教练（规则版） ---------- */
  const ELEMENTS = [
    { key: "role", label: "角色", re: /我是|我在|作为|班组长|操作工|锻工|焊工|质检|徒弟|新员工|岗位/ },
    { key: "context", label: "背景", re: /锻|焊|车|铣|磨|炉|机|TC\d|钛|钢|材料|工件|锻件|设备|批|温度|裂纹|报警|毛刺|变形|\[设备\d+\]/ },
    { key: "goal", label: "目标", re: /怎么|如何|为什么|原因|判断|能不能|是否|该不该|帮我|想知道|给出|排查|处理/ },
    { key: "limit", label: "限制", re: /不能|不要|之内|以内|按照|标准|要求|安全|停机|交期|前|不超过|GB|HB|规范/ },
    { key: "format", label: "格式", re: /步骤|几条|分点|列出|表格|清单|先.*再|一句话|简短/ }
  ];
  function analyze(q) { return ELEMENTS.map(e => ({ key: e.key, label: e.label, has: e.re.test(q) })); }
  function scoreOf(q, els) { const n = els.filter(e => e.has).length; return Math.max(15, Math.min(98, 18 + n * 15 + Math.min(10, Math.floor(String(q).length / 8)))); }

  const ROLE_TEXT = { worker: "一线操作工", leader: "班组长", apprentice: "新员工", craftsman: "工匠", admin: "企业管理员" };
  function coach(question, opts) {
    opts = opts || {};
    const q = String(question || "").trim().replace(/[？?。.!！\s]+$/, "");
    const before = analyze(q);
    const add = [];
    let s = "";
    const has = k => before.find(e => e.key === k).has;
    if (!has("role")) { s += "我是" + (ROLE_TEXT[opts.role] || "一线操作工") + (opts.agentName ? "，正在用“" + opts.agentName + "”" : "") + "。"; add.push("role"); }
    s += q + "。";
    const detail = /T[ACB]\d|Ti-?\d|牌号|型号|\[设备\d+\]|\d+号/.test(q);
    if (!has("context")) s += "【请补充：设备型号/材料牌号和具体现象】";
    else if (!detail) s += "【请补充：材料牌号或设备型号】";
    if (!has("goal")) { s += "请帮我判断原因并给出处理办法。"; add.push("goal"); }
    if (!has("limit")) { s += "要求：符合安全操作规程，不确定的地方请说明需要人工确认。"; add.push("limit"); }
    if (!has("format")) { s += "请按步骤列出，不超过5条。"; add.push("format"); }
    if (s.length > q.length + 120) s = s.slice(0, q.length + 120);
    const after = analyze(s);
    const tipMap = {
      context: "补充设备型号、材料牌号和看到的现象，答案会准很多。",
      role: "说明你的岗位，智能体会用你熟悉的话来回答。",
      goal: "说清楚想要什么：查原因、给步骤还是做判断。",
      limit: "写上安全或交期等限制，避免给出做不到的办法。",
      format: "要求“按步骤列出”，方便在现场照着做。"
    };
    const missing = before.filter(e => !e.has).map(e => e.key);
    const tip = (missing.includes("context") || !detail) ? tipMap.context : (tipMap[missing[0]] || "问题已经很清楚，可以直接发送。");
    const pending = (s.match(/【请补充/g) || []).length;
    return { optimized: s, scoreBefore: scoreOf(q, before), score: Math.max(20, scoreOf(s, after) - pending * 14), elements: after.map(e => ({ key: e.key, label: e.label, added: add.includes(e.key), had: before.find(b => b.key === e.key).has })), tip };
  }

  return { LEVELS, LEVEL_INFO, CATS, DEFAULT_CONFIG, stricter, findHits, classify, redact, redactExtra, restore, placeholdersIn, coach, analyze };
});
