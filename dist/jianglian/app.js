/* 匠链 · 智能体货架平台（移动端 MVP）前端
 * 页面：P1 首页 P2 选择智能体 P3 合规 P4 脱敏 P5 拦截 P6 问法 P7 结果 P8 待审批
 *       P9 货架 P10 详情 P11 工匠主页 P12 今日练习 P13 错题与点评 P14 工匠工作台 P15–P18 我的
 * 隐私：原文与脱敏对照表只留在本机（内存 + IndexedDB），发往服务端的只有脱敏后的文本。
 */
(function () {
  "use strict";
  const R = window.JLRules, D = window.JLData;
  const app = document.getElementById("app");
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => [...(el || document).querySelectorAll(s)];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const today = () => new Date().toISOString().slice(0, 10);
  const fmt = t => { const d = new Date(t); const p = n => String(n).padStart(2, "0"); return `${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };

  /* ---------------- 图标 ---------------- */
  const P = {
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v4M8 21h8"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
    left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>', down: '<path d="M6 9l6 6 6-6"/>',
    tool: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
    box: '<path d="M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10"/>',
    mentor: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2a5 5 0 0 1 5.5 4.8"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.4 8.4-8 9.8C7.4 20.4 4 17 4 12V6z"/>',
    shieldCheck: '<path d="M12 3l8 3v6c0 5-3.4 8.4-8 9.8C7.4 20.4 4 17 4 12V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    shieldAlert: '<path d="M12 3l8 3v6c0 5-3.4 8.4-8 9.8C7.4 20.4 4 17 4 12V6z"/><path d="M12 8v5M12 16.5h.01"/>',
    shieldBan: '<path d="M12 3l8 3v6c0 5-3.4 8.4-8 9.8C7.4 20.4 4 17 4 12V6z"/><circle cx="12" cy="12" r="4"/><path d="M9.2 9.2l5.6 5.6"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>',
    up: '<path d="M7 10v11H3V10zM7 10l4-7a2.5 2.5 0 0 1 3 3l-1 4h6a2 2 0 0 1 2 2.3l-1.4 7A2 2 0 0 1 17.6 21H7"/>',
    downv: '<path d="M17 14V3h4v11zM17 14l-4 7a2.5 2.5 0 0 1-3-3l1-4H5a2 2 0 0 1-2-2.3l1.4-7A2 2 0 0 1 6.4 3H17"/>',
    fwd: '<path d="M14 5l7 7-7 7M21 12H9a6 6 0 0 0-6 6v1"/>',
    file: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h7M9 17h7"/>',
    clip: '<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 4V2h6v2M9 12l2 2 4-4M9 18h6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    star: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z" fill="currentColor" stroke="none"/>',
    helmet: '<path d="M4 16a8 8 0 0 1 16 0M2 16h20v3H2zM10 8V5h4v3"/>',
    play: '<path d="M7 4l13 8-13 8z" fill="currentColor" stroke="none"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>',
    edit: '<path d="M4 20h4L20 8l-4-4L4 16z"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    wifiOff: '<path d="M2 8.5a15 15 0 0 1 5-2.7M22 8.5a15 15 0 0 0-11-3.4M5 12.5a10 10 0 0 1 4-2.2M19 12.5a10 10 0 0 0-3-1.9M8.5 16a5 5 0 0 1 7 0M12 20h.01M3 3l18 18"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    book: '<path d="M4 4h6a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H4zM20 4h-6a3 3 0 0 0-3 3"/><path d="M20 4v15h-7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    undo: '<path d="M4 10h11a5 5 0 0 1 0 10H9M4 10l4-4M4 10l4 4"/>', home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    send: '<path d="M4 12l16-8-6 16-3-6z"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', msg: '<path d="M4 4h16v12H8l-4 4z"/>'
  };
  const ic = (n, s = 24, extra = "") => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${P[n] || ""}</svg>`;

  /* 商品插图（线稿） */
  const ART = {
    forge: '<path d="M10 26h34c0 6-5 10-12 10h-4v8h10v6H18v-6h10v-8h-6c-7 0-12-4-12-10z"/><rect x="22" y="17" width="14" height="9" rx="1" fill="#E8710A" stroke="none" opacity=".85"/><path d="M46 14l4-4M48 21h6M42 10V5"/>',
    order: '<rect x="14" y="10" width="36" height="46" rx="4"/><path d="M24 10V6h16v4M22 26l4 4 8-8M22 42h20M22 48h14"/>',
    stock: '<path d="M8 54h48M8 34h48M8 14h48M8 8v46M56 8v46"/><rect x="14" y="22" width="10" height="12"/><rect x="28" y="24" width="12" height="10"/><rect x="16" y="40" width="14" height="14"/><rect x="36" y="44" width="10" height="10"/>',
    gear: '<circle cx="32" cy="32" r="13"/><circle cx="32" cy="32" r="5"/><path d="M32 7v8M32 49v8M7 32h8M49 32h8M14 14l6 6M44 44l6 6M14 50l6-6M44 20l6-6"/>',
    weld: '<path d="M10 14l24 16"/><path d="M34 30l9 7-4 5-9-7z"/><path d="M44 42l4 6M48 40l7 1M41 46l-1 7" stroke="#E8710A"/><path d="M6 56h52" stroke-dasharray="4 4"/>',
    lock: '<rect x="16" y="28" width="32" height="26" rx="4"/><path d="M22 28v-7a10 10 0 0 1 20 0v7M32 38v7"/>',
    suite: '<path d="M6 54V30l12 8v-8l12 8v-8l12 8V12h8v42zM4 54h56"/><path d="M50 12V6"/>',
    ops: '<circle cx="24" cy="26" r="10"/><circle cx="24" cy="26" r="3"/><path d="M24 12v4M24 36v4M10 26h4M34 26h4"/><path d="M40 52l-6-6a8 8 0 0 1 10-10l-5 5 2 4 4 2 5-5a8 8 0 0 1-10 10"/>',
    course: '<path d="M4 24l28-12 28 12-28 12zM14 29v11c0 4 8 8 18 8s18-4 18-8V29M58 25v14"/>'
  };
  const art = (k, s = 60) => `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ART[k] || ART.gear}</svg>`;
  /* 练习题插图 */
  const QART = {
    crack: '<rect x="30" y="38" width="180" height="64" rx="8"/><path d="M30 52h180" opacity=".3"/><path d="M104 38l9 15-7 9 11 13-5 12" stroke="#C62828" stroke-width="3"/><path d="M150 38l5 10-4 6" stroke="#C62828" stroke-width="3"/><text x="120" y="126" text-anchor="middle" font-size="13" fill="currentColor" stroke="none">锻件表面横向裂纹 · 820℃</text>',
    die: '<rect x="40" y="16" width="160" height="30" rx="4"/><rect x="40" y="94" width="160" height="30" rx="4"/><rect x="80" y="54" width="80" height="32" rx="4" fill="#E8710A" stroke="none" opacity=".8"/><path d="M96 54l6 10-4 6M140 86l-5-8 4-6" stroke="#C62828" stroke-width="3"/><text x="120" y="140" text-anchor="middle" font-size="13" fill="currentColor" stroke="none">上模 / 坯料 / 下模</text>',
    weld: '<rect x="24" y="52" width="92" height="40" rx="3"/><rect x="124" y="52" width="92" height="40" rx="3"/><path d="M116 50c4 4-4 8 0 12s-4 8 0 12-4 8 0 12 4 4 4 4" stroke="#1E5BB8" stroke-width="7" opacity=".85"/><text x="120" y="120" text-anchor="middle" font-size="13" fill="currentColor" stroke="none">焊缝呈深蓝色</text>',
    gear: '<circle cx="120" cy="66" r="36"/><circle cx="120" cy="66" r="12"/><path d="M120 22v10M120 100v10M76 66h10M154 66h10M89 35l7 7M144 90l7 7M89 97l7-7M144 42l7-7"/><text x="120" y="130" text-anchor="middle" font-size="13" fill="currentColor" stroke="none">主轴温度高报警</text>',
    fold: '<rect x="30" y="36" width="180" height="64" rx="8"/><path d="M60 60c30-6 60 10 90 2s40 4 50 6" stroke="#C62828" stroke-width="3"/><path d="M60 64c30-6 60 10 90 2" stroke="#C62828" stroke-width="1.5" opacity=".6"/><text x="120" y="124" text-anchor="middle" font-size="13" fill="currentColor" stroke="none">表面折叠 · 余量 1.5mm</text>'
  };
  const qart = (k, w = 240) => `<svg width="${w}" viewBox="0 0 240 144" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="工件示意图">${QART[k] || ""}</svg>`;

  /* ---------------- 本机存储 ---------------- */
  const LS = {
    get(k, d) { try { const v = localStorage.getItem("jl." + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("jl." + k, JSON.stringify(v)); } catch {} }
  };
  const ROLES = { worker: "一线工人", leader: "班组长", apprentice: "徒弟", craftsman: "工匠", admin: "企业管理员" };
  const S = {
    settings: LS.get("settings", { font: "m", dark: false, guideSeen: false }),
    user: LS.get("user", { surname: "刘", company: "演示企业 · 锻造车间", roles: Object.keys(ROLES), role: "leader" }),
    opened: LS.get("opened", null) || Object.fromEntries(D.PRODUCTS.map(p => [p.id, !!p.opened])),
    approvals: LS.get("approvals", null) || JSON.parse(JSON.stringify(D.APPROVALS)),
    reviews: LS.get("reviews", null) || JSON.parse(JSON.stringify(D.REVIEWS)),
    practice: LS.get("practice", { day: "", answers: {}, idx: 0 }),
    wrong: LS.get("wrong", []),
    comments: LS.get("comments", null) || [{ id: "cm0", from: "c-li", q: "q1", text: "终锻温度低于 850℃ 就别硬打了，回炉！看颜色：坯料发暗红就该回炉。", unread: true, t: Date.now() - 3600e3 }],
    log: LS.get("log", []),
    history: LS.get("history", []),
    recent: LS.get("recent", ["ag-forge", "ag-order"]),
    queue: LS.get("queue", []),
    notes: LS.get("notes", [])
  };
  const save = (...ks) => ks.forEach(k => LS.set(k, S[k]));
  const role = () => S.user.role;
  const can = (...rs) => rs.includes(role());

  /* 对照表：仅存本机 IndexedDB（不可用时退回内存） */
  const mem = new Map();
  const idb = (() => {
    let p;
    const open = () => p || (p = new Promise((ok, no) => { const r = indexedDB.open("jianglian", 1); r.onupgradeneeded = () => r.result.createObjectStore("maps"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
    const tx = (mode, fn) => open().then(db => new Promise((ok, no) => { const t = db.transaction("maps", mode); const req = fn(t.objectStore("maps")); t.oncomplete = () => ok(req && req.result); t.onerror = () => no(t.error); }));
    return {
      put: (k, v) => { mem.set(k, v); return tx("readwrite", s => s.put(v, k)).catch(() => {}); },
      get: k => (mem.has(k) ? Promise.resolve(mem.get(k)) : tx("readonly", s => s.get(k)).catch(() => null)),
      clear: () => { mem.clear(); return tx("readwrite", s => s.clear()).catch(() => {}); }
    };
  })();

  /* ---------------- 数据查询 ---------------- */
  const product = id => D.PRODUCTS.find(p => p.id === id);
  const skill = id => D.SKILLS.find(s => s.id === id);
  const crafts = id => D.CRAFTSMEN.find(c => c.id === id);
  const skillOf = p => skill(p.skill);
  const craftsOf = p => { const s = skillOf(p); return s && crafts(s.craftsman); };
  const signed = p => { const s = skillOf(p), c = craftsOf(p); return !!(s && c && s.reviewed && c.verified); };
  const isOpen = id => !!S.opened[id];
  const CLEAR = { public: ["pub", "公开"], internal: ["int", "内部"], intranet: ["net", "仅内网"] };
  const clearTag = p => { const c = CLEAR[skillOf(p).clearance] || CLEAR.public; return `<span class="tag ${c[0]}">${c[1]}</span>`; };
  const goldBadge = (txt = "工匠") => `<span class="gold-badge">${ic("star", 14)}${txt}</span>`;
  const agentsOpened = () => D.PRODUCTS.filter(p => p.type === "agent" && isOpen(p.id) && skillOf(p).clearance !== "intranet");
  function recommend(text) {
    const t = String(text || "");
    let best = null, score = 0;
    for (const p of agentsOpened()) {
      const s = skillOf(p); let n = 0;
      for (const k of s.knowledge) for (const w of k.keys) if (t.includes(w)) n += 2;
      if (t.includes(p.name.slice(0, 2))) n += 1;
      if (n > score) { score = n; best = p; }
    }
    return best || product("ag-forge");
  }

  /* ---------------- 服务端 ---------------- */
  const SYS = { llm: false, model: "", mode: "checking" };
  async function api(path, body) {
    let r;
    try { r = await fetch("/api/jl" + path, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}); }
    catch (e) { const er = new Error(navigator.onLine ? "连不上服务器" : "网络已断开"); er.network = true; throw er; }
    const j = await r.json().catch(() => null);
    if (!j && (r.status === 404 || r.status === 405)) { const er = new Error("没有找到匠链服务"); er.noServer = true; throw er; }
    if (!r.ok) { const er = new Error((j && j.error) || "请求失败（" + r.status + "）"); er.status = r.status; er.code = j && j.code; throw er; }
    return j;
  }
  function useLocal(e) { if (e.noServer || (e.network && navigator.onLine)) { if (SYS.mode !== "local") { SYS.mode = "local"; toast("未连接匠链服务，改用本机规则演示"); } return true; } return false; }
  api("/status").then(j => Object.assign(SYS, j, { mode: "server" })).catch(e => { SYS.mode = e.network && !navigator.onLine ? "offline" : "local"; });
  const ping = (name) => api("/event", { name }).catch(() => {});

  /* 服务端不可用时的本机规则版（不调用任何外部 AI） */
  function localAnswer(p, text) {
    const s = skillOf(p), c = craftsOf(p);
    const k = s.knowledge.find(x => x.keys.some(w => text.includes(w)));
    const steps = k ? k.steps : ["把现场情况拍照记录下来", "点下方“转给师傅”，让工匠本人判断", "涉及安全的情况先停机、隔离"];
    return { productId: p.id, agentName: p.name, source: "local", conclusion: k ? k.conclusion : "未找到工匠依据，建议问师傅。", steps,
      basis: k ? { skillId: s.id, skillName: s.name, version: s.version, craftsman: c ? { id: c.id, name: c.name, initial: c.initial, trade: c.trade, verified: c.verified && s.reviewed } : null } : null,
      draft: p.approval && k ? { kind: k.draft || "workorder", title: (k.draft === "report" ? "报告草稿：" : "工单草稿：") + text.replace(/【请补充：[^】]*】/g, "").replace(/^我是[^。]*。/, "").slice(0, 26), body: "现场描述：" + text.slice(0, 300) + "\n\n处理建议：\n" + steps.map((x, i) => i + 1 + ". " + x).join("\n") } : null };
  }

  /* ---------------- 界面小工具 ---------------- */
  let toastTimer;
  function toast(msg, ms = 2600) {
    $$(".toast").forEach(x => x.remove());
    const d = document.createElement("div"); d.className = "toast"; d.setAttribute("role", "status"); d.textContent = msg; document.body.appendChild(d);
    clearTimeout(toastTimer); toastTimer = setTimeout(() => d.remove(), ms);
  }
  function sheet(html, mount) {
    closeSheet();
    const m = document.createElement("div"); m.className = "sheet-mask";
    const s = document.createElement("div"); s.className = "sheet"; s.setAttribute("role", "dialog"); s.setAttribute("aria-modal", "true");
    s.innerHTML = '<div class="grab"></div>' + html;
    document.body.append(m, s);
    m.onclick = closeSheet;
    if (mount) mount(s);
    return s;
  }
  function closeSheet() { $$(".sheet,.sheet-mask").forEach(x => x.remove()); }
  const top = (title, { back = true, right = "" } = {}) => `<header class="top">${back ? `<button class="icon-btn" data-back aria-label="返回">${ic("left")}</button>` : '<span class="sp"></span>'}<h1>${esc(title)}</h1>${right || '<span class="sp"></span>'}</header>`;
  const phHTML = t => esc(t).replace(/\[(?:人员|手机号|身份证|金额|单号|图号|设备|参数|信息)\d+\]|\[客户[A-Z]\]/g, m => `<span class="ph">${m}</span>`).replace(/【请补充：[^】]*】/g, m => `<span class="fill">${m}</span>`);
  function stepsBar(cur, skipRedact) {
    const names = ["合规", "脱敏", "问法", "作答"];
    return `<div class="steps" role="list" aria-label="三步守门进度">${names.map((n, i) => {
      const st = i < cur ? (i === 1 && skipRedact ? "skip" : "done") : i === cur ? "cur" : "";
      const inner = st === "done" ? ic("check", 18) : st === "skip" ? "–" : `<span>${i + 1}</span>`;
      return `<div class="s ${st}" role="listitem" aria-current="${i === cur ? "step" : "false"}"><div class="b">${inner}</div>${n}${st === "skip" ? "<small class='xs'>（跳过）</small>" : ""}</div>`;
    }).join("")}</div>`;
  }
  const greet = () => { const h = new Date().getHours(); return h < 5 ? "晚上好" : h < 11 ? "早上好" : h < 13 ? "中午好" : h < 18 ? "下午好" : "晚上好"; };
  const unreadComments = () => S.comments.filter(c => c.unread).length;
  const pendingApprovals = () => S.approvals.filter(a => a.status === "pending").length;

  /* ---------------- 路由 ---------------- */
  let F = null;        // 当前一次提问（原文只在内存里）
  let draft = { text: "", productId: null, photo: null };
  let cleanup = [];
  const go = h => { if (location.hash === "#" + h) render(); else location.hash = h; };
  const ROUTES = [
    [/^\/(home)?$/, pHome, "work"], [/^\/pick$/, pPick, null], [/^\/flow\/check$/, pCheck, null], [/^\/flow\/redact$/, pRedact, null],
    [/^\/flow\/block$/, pBlock, null], [/^\/flow\/coach$/, pCoach, null], [/^\/flow\/result$/, pResult, null], [/^\/answer\/(\w+)$/, pAnswer, null],
    [/^\/approvals$/, pApprovals, "work"], [/^\/shelf$/, pShelf, "shelf"], [/^\/list\/(\w+)$/, pList, "shelf"], [/^\/product\/([\w-]+)$/, pProduct, "shelf"],
    [/^\/craftsman\/([\w-]+)$/, pCraftsman, "shelf"], [/^\/mentor$/, pMentor, "mentor"], [/^\/practice$/, pPractice, "mentor"], [/^\/wrong(?:\/(\w+))?$/, pWrong, "mentor"],
    [/^\/bench(?:\/(\w+))?$/, pBench, "mentor"], [/^\/me$/, pMe, "me"], [/^\/learn$/, pLearn, "me"], [/^\/log$/, pLog, "me"], [/^\/settings$/, pSettings, "me"], [/^\/history$/, pHistory, "me"]
  ];
  function render() {
    cleanup.forEach(f => { try { f(); } catch {} }); cleanup = [];
    closeSheet(); $$(".fab-redact,.rec-layer,.guide,.lightbox").forEach(x => x.remove());
    const h = decodeURIComponent(location.hash.slice(1)) || "/home";
    const r = ROUTES.find(([re]) => re.test(h)) || ROUTES[0];
    const m = h.match(r[0]) || [];
    const out = r[1](...m.slice(1)) || {};
    if (out.redirect) return go(out.redirect);
    app.innerHTML = `<main class="page ${out.task ? "task" : out.dock ? "has-dock" : ""}">${out.html || ""}</main>${out.dock ? `<div class="dock">${out.dock}</div>` : ""}${r[2] && !out.task ? tabs(r[2]) : ""}`;
    $$("[data-back]").forEach(b => b.onclick = () => (history.length > 1 ? history.back() : go("/home")));
    $$("[data-go]").forEach(b => b.addEventListener("click", () => go(b.dataset.go)));
    if (out.mount) out.mount();
    window.scrollTo(0, 0);
    const h1 = $("main h1"); if (h1) document.title = h1.textContent + " · 匠链";
  }
  function tabs(cur) {
    const items = [["work", "/home", "tool", "干活", pendingApprovals() && can("leader", "admin") ? pendingApprovals() : 0], ["shelf", "/shelf", "box", "货架", 0], ["mentor", "/mentor", "mentor", "师徒", unreadComments()], ["me", "/me", "user", "我的", 0]];
    return `<nav class="tabs" aria-label="主导航">${items.map(([k, h, i, t, n]) => `<a href="#${h}" class="${k === cur ? "on" : ""}" ${k === cur ? 'aria-current="page"' : ""}>${ic(i, 24)}${t}${n ? `<span class="badge-n">${n}</span>` : ""}</a>`).join("")}</nav>`;
  }
  window.addEventListener("hashchange", render);

  /* ================= P1 首页 · 干活 ================= */
  function pHome() {
    const opened = agentsOpened();
    const list = [...new Set([...S.recent, ...opened.map(p => p.id)])].map(product).filter(p => p && p.type === "agent" && isOpen(p.id));
    const approvals = can("leader", "admin") ? pendingApprovals() : -1;
    return {
      html: `
      <div class="hello"><div class="grow"><p class="eb">${new Date().toLocaleDateString("zh-CN",{month:"long",day:"numeric",weekday:"long"})} · 匠链</p><h1>${esc(S.user.surname)}师傅，${greet()}</h1></div><button class="icon-btn" id="bell" aria-label="消息">${ic("bell", 26)}${notifyCount() ? '<span class="dot"></span>' : ""}</button></div>
      ${!navigator.onLine ? `<div class="offline">${ic("wifiOff", 18)}网络已断开：完成合规与脱敏的问题会排队，联网后自动发送</div>` : ""}
      <section class="input-card" aria-label="提问">
        <button class="side-btn" id="photo">${'<span class="c">' + ic("camera", 28) + "</span>"}拍照</button>
        <button class="mic" id="mic" aria-label="按住说话，松开发送，上滑取消">${ic("mic", 40)}<span>按住说话</span></button>
        <button class="side-btn" id="type">${'<span class="c">' + ic("keyboard", 28) + "</span>"}打字</button>
        <p class="cap">${ic("shieldCheck", 16)}先查保密、再脱敏，原文只留在这台手机里</p>
      </section>
      <input type="file" id="file" accept="image/*" hidden>
      <div class="sec-h"><h2>智能助手推荐</h2><a href="#/pick">更多${ic("right", 18)}</a></div>
      <div class="agent-row">${list.map(p => `
        <button class="agent-card" data-agent="${p.id}">
          <div class="ill">${art(p.icon, 54)}${signed(p) ? `<span class="gb" title="工匠署名">${ic("helmet", 18)}</span>` : ""}</div>
          <b>${esc(p.name)}</b><small>${signed(p) ? esc(craftsOf(p).name + " · " + skillOf(p).version) : "平台通用 · " + esc(skillOf(p).version)}</small>
        </button>`).join("")}</div>
      ${approvals >= 0 ? `<button class="notice mt16" data-go="/approvals"><span class="ic">${ic("clip", 22)}</span><span class="grow">待我审批 <span class="n">${approvals}</span></span>${ic("right", 22)}</button>` : ""}
      ${S.queue.length ? `<div class="offline mt12">${ic("clock", 18)}离线队列：${S.queue.length} 个问题等待联网发送</div>` : ""}`,
      mount() {
        $("#type").onclick = () => openAsk({});
        $("#photo").onclick = () => $("#file").click();
        $("#file").onchange = e => { const f = e.target.files[0]; if (f) openAsk({ photo: URL.createObjectURL(f) }); e.target.value = ""; };
        $$("[data-agent]").forEach(b => b.onclick = () => openAsk({ productId: b.dataset.agent }));
        $("#bell").onclick = openNotify;
        bindMic($("#mic"));
        if (draft.reopen) { draft.reopen = false; openAsk({}); }
      }
    };
  }

  /* 提问弹层：打字 / 语音转写修改 / 拍照补充说明 */
  const DEMOS = [
    ["公开", "钛合金 TC4 锻造加热温度一般控制在多少度？锻件表面有裂纹怎么办"],
    ["内部", "3号锻压机今天锻的件有折叠，工单GD-2026-0153还没做完，怎么处理"],
    ["敏感", "客户宝钛华神要的那批TC4锻件下周三交货，张伟说合同金额38万，他手机13812345678，现在锻件表面有裂纹怎么办"],
    ["涉密", "军品图号JP-0712的锻件出现裂纹，怎么处理"]
  ];
  function openAsk(o) {
    if (o.productId) draft.productId = o.productId;
    if (o.photo) draft.photo = o.photo;
    if (o.text != null) draft.text = o.text;
    const s = sheet(`
      <h3>${o.voice ? "确认语音内容" : draft.photo ? "说说照片里的问题" : "打字提问"}</h3>
      ${draft.photo ? `<div class="row" style="margin-bottom:10px"><img class="thumb" src="${draft.photo}" alt="拍摄的照片"><p class="small muted grow">照片只保存在本机，不会发送。请用一句话描述照片里的问题（MVP 暂不支持图片自动打码）。</p></div>` : ""}
      <label class="sr" for="q">问题内容</label>
      <textarea class="ta" id="q" rows="4" maxlength="500" placeholder="例如：锻件表面有裂纹怎么办">${esc(draft.text)}</textarea>
      <div class="target" id="tgt"></div>
      <div class="xs faint">演示用例（分别对应四档密级）：</div>
      <div class="demo-chips">${DEMOS.map((d, i) => `<button data-demo="${i}">${d[0]}</button>`).join("")}</div>
      <button class="btn pri" id="send">${ic("send", 20)}发送</button>`, el => {
      const q = $("#q", el), tgt = $("#tgt", el);
      const upd = () => {
        draft.text = q.value;
        const p = draft.productId ? product(draft.productId) : recommend(q.value);
        tgt.innerHTML = `${ic("tool", 18)}<span class="grow">${draft.productId ? "由" : "推荐由"}「<b>${esc(p.name)}</b>」回答</span><button class="link" id="chg">换一个</button>`;
        $("#chg", el).onclick = () => { draft.reopen = true; go("/pick"); };
        $("#send", el).disabled = !q.value.trim();
      };
      q.oninput = upd; upd();
      $$("[data-demo]", el).forEach(b => b.onclick = () => { q.value = DEMOS[b.dataset.demo][1]; upd(); q.focus(); });
      $("#send", el).onclick = () => {
        const text = q.value.trim(); if (!text) return;
        const p = draft.productId ? product(draft.productId) : recommend(text);
        draft = { text: "", productId: null, photo: null };
        closeSheet(); startFlow(text, p.id);
      };
      if (!o.voice) setTimeout(() => q.focus(), 250);
    });
    return s;
  }

  /* 按住说话：浏览器语音识别（zh-CN），松开发送、上滑取消 */
  function bindMic(btn) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    let rec = null, layer = null, startY = 0, cancel = false, text = "", t0 = 0, active = false;
    const end = () => { if (layer) layer.remove(); layer = null; btn.classList.remove("rec"); };
    btn.addEventListener("contextmenu", e => e.preventDefault());
    btn.addEventListener("pointerdown", e => {
      e.preventDefault();
      if (!SR) { toast("这个浏览器不支持语音识别，已切换为打字"); openAsk({}); return; }
      active = true; cancel = false; text = ""; startY = e.clientY; t0 = Date.now();
      try { btn.setPointerCapture(e.pointerId); } catch {}
      btn.classList.add("rec");
      layer = document.createElement("div"); layer.className = "rec-layer";
      layer.innerHTML = `<div class="wave">${"<i></i>".repeat(9)}</div><div class="live" id="live">正在听…</div><div class="hint">松开发送，上滑取消</div>`;
      document.body.appendChild(layer);
      rec = new SR(); rec.lang = "zh-CN"; rec.interimResults = true; rec.continuous = true;
      rec.onresult = ev => { text = [...ev.results].map(r => r[0].transcript).join(""); const l = $("#live"); if (l) l.textContent = text || "正在听…"; };
      rec.onerror = ev => { if (ev.error === "not-allowed" || ev.error === "service-not-allowed") { active = false; end(); toast("没有麦克风权限，请在浏览器设置里允许，或改用打字"); } };
      rec.onend = () => { if (active) return; };
      try { rec.start(); } catch {}
    });
    btn.addEventListener("pointermove", e => {
      if (!active || !layer) return;
      cancel = startY - e.clientY > 70;
      layer.classList.toggle("cancel", cancel);
      $(".hint", layer).textContent = cancel ? "松开手指，取消发送" : "松开发送，上滑取消";
    });
    const up = () => {
      if (!active) return; active = false;
      const short = Date.now() - t0 < 500;
      const r = rec; rec = null; end();
      if (cancel || short) { try { r && r.abort(); } catch {} if (short && !cancel) toast("请按住说话"); return; }
      // 等最后一段识别结果
      const done = () => { if (text.trim()) openAsk({ text: text.trim(), voice: true }); else toast("没听清，请再说一次或改用打字"); };
      if (r) { let fired = false; r.onend = () => { if (!fired) { fired = true; done(); } }; try { r.stop(); } catch { done(); } setTimeout(() => { if (!fired) { fired = true; done(); } }, 1500); }
    };
    btn.addEventListener("pointerup", up); btn.addEventListener("pointercancel", () => { cancel = true; up(); });
    cleanup.push(() => { try { rec && rec.abort(); } catch {} end(); });
  }

  /* ================= P2 选择智能体 ================= */
  function pPick() {
    let chain = "", q = "";
    const draw = () => {
      const recent = S.recent.map(product).filter(p => p && isOpen(p.id));
      const all = D.PRODUCTS.filter(p => p.type === "agent").filter(p => !chain || skillOf(p).chain === chain)
        .filter(p => !q || (p.name + p.summary + skillOf(p).scope + (craftsOf(p) ? craftsOf(p).name : "")).includes(q));
      const item = p => `<button class="li" data-pick="${p.id}" ${!isOpen(p.id) ? 'aria-disabled="true"' : ""}><span class="ic">${art(p.icon, 26)}</span><span class="grow"><b>${esc(p.name)} ${signed(p) ? goldBadge() : ""}</b><small>${esc(p.summary)}</small></span>${isOpen(p.id) ? ic("right", 20) : '<span class="tag">未开通</span>'}</button>`;
      $("#res").innerHTML = (recent.length && !q && !chain ? `<div class="flabel">最近使用</div><div class="list">${recent.map(item).join("")}</div>` : "") +
        `<div class="flabel">${q || chain ? "搜索结果" : "全部智能体"}</div><div class="list">${all.map(item).join("") || '<p class="empty">没有找到</p>'}</div>`;
      $$("[data-pick]").forEach(b => b.onclick = () => {
        const id = b.dataset.pick;
        if (!isOpen(id)) return toast("该智能体本企业尚未开通，请联系管理员");
        draft.productId = id; draft.reopen = true; S.recent = [id, ...S.recent.filter(x => x !== id)].slice(0, 6); save("recent"); go("/home");
      });
    };
    return {
      html: top("选择智能体") + `<label class="search">${ic("search", 20)}<input id="kw" placeholder="搜智能体名、工匠名或问题" aria-label="搜索"></label>
        <div class="flabel">产业链</div><div class="chips" id="ch">${["全部", ...D.CHAINS].map((c, i) => `<button class="chip ${i ? "" : "on"}" data-c="${i ? esc(c) : ""}">${esc(c)}</button>`).join("")}</div><div id="res"></div>`,
      mount() {
        $("#kw").oninput = e => { q = e.target.value.trim(); draw(); };
        $$("#ch .chip").forEach(b => b.onclick = () => { chain = b.dataset.c; $$("#ch .chip").forEach(x => x.classList.toggle("on", x === b)); draw(); });
        draw();
      }
    };
  }

  /* ================= 三步守门 ================= */
  function startFlow(raw, productId) {
    const local = R.classify(raw);
    F = { id: uid(), raw, productId, t: Date.now(), local, level: local.level, red: R.redact(raw), ticket: null, server: null, reason: local.reason };
    S.recent = [productId, ...S.recent.filter(x => x !== productId)].slice(0, 6); save("recent");
    go("/flow/check");
  }
  function logCompliance(level, cats) { S.log.unshift({ t: Date.now(), level, cats }); S.log = S.log.slice(0, 300); save("log"); }
  const SHIELD = { public: ["green", "shieldCheck"], internal: ["yellow", "shieldAlert"], sensitive: ["orange", "shieldAlert"], secret: ["red", "shieldBan"] };

  /* P3 合规检查 */
  function pCheck() {
    if (!F) return { redirect: "/home" };
    if (F.local.level === "secret") { F.level = "secret"; F.reason = F.local.reason; logCompliance("secret", F.local.categories); ping("block_local"); return { redirect: "/flow/block" }; }
    const view = () => {
      const lv = F.level, info = R.LEVEL_INFO[lv], [color, icon] = SHIELD[lv];
      const cats = [...new Set([...F.local.categories, ...(F.server && F.server.llmHits || []).map(h => h.label)])];
      const pending = !F.checked;
      return `<div class="card verdict">
        <div class="shield ${pending ? "wait" : color}">${ic(pending ? "shield" : icon, 64)}</div>
        <h2>${pending && lv === "public" ? "正在检查…" : esc(info.title)}</h2>
        ${cats.length ? `<div class="hit-tags ${lv === "internal" ? "y" : ""}">${cats.map(c => `<span>${esc(c)}</span>`).join("")}</div>` : ""}
        <p class="basis-line">依据：${esc(F.reason)}${F.server && F.server.source === "rules+llm" ? "；合规智能体已复核" : ""}</p>
        <div class="checking" id="chk">${pending ? '<span class="spin"></span>' + (F.slow ? "检查中，合规智能体正在复核…" : "本机规则已判定，正在复核…") : F.offline ? ic("wifiOff", 16) + "离线：已用本机规则判定" : lv === "public" ? ic("check", 16) + "未发现保密内容" : ic("lock", 16) + "原文没有离开手机，复核用的是脱敏后的文字"}</div>
      </div>`;
    };
    const dockBtn = () => F.level === "public" ? `<button class="btn pri" id="next" ${F.checked ? "" : "disabled"}>下一步</button>` : `<button class="btn pri" id="next" ${F.checked ? "" : "disabled"}>去脱敏</button>`;
    return {
      task: true,
      html: top("合规检查") + stepsBar(0) + `<div id="v">${view()}</div>`,
      dock: dockBtn(),
      mount() {
        const refresh = () => { $("#v").innerHTML = view(); $(".dock").innerHTML = dockBtn(); $("#next").onclick = next; };
        const next = () => go(F.level === "public" ? "/flow/coach" : "/flow/redact");
        $("#next").onclick = next;
        if (F.checked) return;
        const slow = setTimeout(() => { F.slow = true; refresh(); }, 3000);
        cleanup.push(() => clearTimeout(slow));
        const finish = () => { clearTimeout(slow); F.checked = true; logCompliance(F.level, [...new Set([...F.local.categories, ...((F.server && F.server.llmHits) || []).map(h => h.label)])]); if (F.level === "secret") return go("/flow/block"); refresh(); };
        if (!navigator.onLine) { F.offline = true; return finish(); }
        api("/compliance", { text: F.red.text }).then(j => {
          F.server = j; F.ticket = j.ticket || null;
          if (R.LEVELS.indexOf(j.level) > R.LEVELS.indexOf(F.level)) { F.level = j.level; F.reason = j.reason; }
          // 合规智能体额外发现的内容：在本机追加脱敏
          for (const h of j.llmHits || []) { const r = R.redactExtra(F.red.text, F.red.items, h.text); if (r) { r.items[r.items.length - 1].label = h.label; F.red = r; } }
          if (F.level === "secret") F.reason = j.reason;
          finish();
        }).catch(e => { if (useLocal(e) || e.network) { F.offline = !navigator.onLine; finish(); } else { toast(e.message); finish(); } });
      }
    };
  }

  /* P4 脱敏对照 */
  function pRedact() {
    if (!F || !F.checked) return { redirect: "/home" };
    const origHTML = () => {
      const items = F.red.items.filter(i => F.raw.includes(i.original)).sort((a, b) => b.original.length - a.original.length);
      if (!items.length) return esc(F.raw);
      const re = new RegExp(items.map(i => i.original.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "g");
      let out = "", pos = 0, m;
      while ((m = re.exec(F.raw))) { out += esc(F.raw.slice(pos, m.index)) + `<del>${esc(m[0])}</del>`; pos = m.index + m[0].length; }
      return out + esc(F.raw.slice(pos));
    };
    const view = () => `
      <section class="orig"><h3>${ic("file", 20)}原文</h3><p>${origHTML()}</p></section>
      <section class="card sendc"><h3>${ic("shield", 20)}发送给 AI 的内容</h3><p id="sendText">${phHTML(F.red.text)}</p>
        <p class="hint xs faint mt8">长按或选中上面任意文字，可以“追加脱敏”。<button class="link xs" id="addManual">${ic("plus", 14)}手动追加</button></p></section>
      <div class="map-list">${F.red.items.map(i => `<div class="map-item"><div class="grow"><span class="o">${esc(i.original)}</span> <span class="arr">→</span> <span class="ph">${esc(i.placeholder)}</span><div class="lab">${esc(i.label)}</div></div><button class="btn sec sm" data-restore="${esc(i.placeholder)}">${ic("undo", 16)}恢复</button></div>`).join("") || '<p class="empty">没有需要替换的内容</p>'}</div>
      <p class="lock-note">${ic("lock", 18)}对照表只保存在本机</p>`;
    return {
      task: true,
      html: top("脱敏对照") + stepsBar(1) + `<div id="v">${view()}</div>`,
      dock: `<button class="btn pri" id="ok">确认，继续</button>`,
      mount() {
        const bind = () => {
          $$("[data-restore]").forEach(b => b.onclick = () => {
            const it = F.red.items.find(i => i.placeholder === b.dataset.restore); if (!it) return;
            F.red = { text: F.red.text.split(it.placeholder).join(it.original), items: F.red.items.filter(i => i !== it) };
            ping("restore");
            const re = R.classify(F.red.text);  // 恢复后重新判定密级
            if (re.level === "secret") { F.level = "secret"; F.reason = re.reason; logCompliance("secret", re.categories); return go("/flow/block"); }
            F.level = R.stricter(re.level, "internal");
            toast(`已恢复“${it.original}”，将按原文发送`); $("#v").innerHTML = view(); bind();
          });
          $("#addManual").onclick = () => manual("");
        };
        const add = phrase => {
          const r = R.redactExtra(F.red.text, F.red.items, phrase);
          if (!r) return toast("请选择发送内容里的文字（不能是占位符）");
          F.red = r; ping("extraRedact"); toast(`已追加脱敏：“${phrase}”`); $("#v").innerHTML = view(); bind();
        };
        const manual = pre => sheet(`<h3>追加脱敏</h3><p class="small muted">输入要替换的文字，必须与发送内容中的文字一致。</p><input class="in mt8" id="ph" value="${esc(pre)}" placeholder="例如：福泽"><button class="btn pri mt12" id="phok">替换为占位符</button>`, el => {
          $("#ph", el).focus(); $("#phok", el).onclick = () => { const v = $("#ph", el).value.trim(); closeSheet(); if (v) add(v); };
        });
        // 选中文字 → 浮动“追加脱敏”按钮
        let fab = null;
        const onSel = () => {
          const sel = window.getSelection(); const t = sel && sel.toString().trim();
          if (fab) { fab.remove(); fab = null; }
          if (!t || t.length > 40 || !$("#sendText") || !$("#sendText").contains(sel.anchorNode)) return;
          const rc = sel.getRangeAt(0).getBoundingClientRect();
          fab = document.createElement("button"); fab.className = "fab-redact"; fab.textContent = "追加脱敏";
          fab.style.left = Math.max(12, Math.min(window.innerWidth - 120, rc.left)) + "px"; fab.style.top = Math.max(60, rc.top - 52) + "px";
          fab.onmousedown = fab.ontouchstart = ev => ev.preventDefault();
          fab.onclick = () => { fab.remove(); fab = null; sel.removeAllRanges(); add(t); };
          document.body.appendChild(fab);
        };
        document.addEventListener("selectionchange", onSel);
        cleanup.push(() => { document.removeEventListener("selectionchange", onSel); if (fab) fab.remove(); });
        bind();
        $("#ok").onclick = () => go("/flow/coach");
      }
    };
  }

  /* P5 涉密拦截 */
  function pBlock() {
    if (!F) return { redirect: "/home" };
    return {
      task: true,
      html: top("安全拦截", { back: false, right: `<button class="icon-btn" data-go="/home" aria-label="回首页">${ic("home")}</button>` }) + `
        <section class="block">
          <div class="shield red">${ic("shieldBan", 80)}</div>
          <h2>涉密内容，已拦截</h2>
          <p>${esc(F.reason || "内容涉及军品图号，已在本机拦截，未发送")}</p>
          <p class="xs faint mt16">被拦截的内容不上传、不进入离线队列；合规记录只保存类别和时间。</p>
        </section>`,
      dock: `<div class="btns"><button class="btn sec" id="intra">改用内网版</button><button class="btn sec" id="admin">联系管理员</button></div><button class="btn ghost" id="edit">返回修改</button>`,
      mount() {
        $("#intra").onclick = () => sheet(`<h3>改用内网版</h3><p class="muted">涉密问题请在企业内网环境中使用“匠链内网版”（私有化部署，数据不出厂区）。内网版需要信息中心开通，本演示为公有云版。</p><button class="btn pri mt16" id="known">知道了</button>`, el => { $("#known", el).onclick = closeSheet; });
        $("#admin").onclick = () => sheet(`<h3>联系管理员</h3><div class="list"><div class="li"><span class="ic">${ic("shield", 20)}</span><span class="grow"><b>企业保密办</b><small>分机 8001（演示）</small></span></div><div class="li"><span class="ic">${ic("gear", 20)}</span><span class="grow"><b>信息中心</b><small>分机 8002（演示）</small></span></div></div><p class="xs faint mt12">发给管理员的只有拦截类别与时间，不含原文。</p>`);
        $("#edit").onclick = () => { draft.text = F.raw; draft.productId = F.productId; draft.reopen = true; F = null; go("/home"); };
      }
    };
  }

  /* P6 问得更好（提示词教练） */
  function pCoach() {
    if (!F || !F.checked || F.level === "secret") return { redirect: "/home" };
    const p = product(F.productId);
    const gauge = v => { const C = 2 * Math.PI * 44, L = C * 0.75; return `<div class="gauge" role="img" aria-label="提问清晰度 ${v} 分"><svg width="108" height="108" viewBox="0 0 108 108"><circle cx="54" cy="54" r="44" fill="none" stroke="var(--line)" stroke-width="10" stroke-dasharray="${L} ${C}" stroke-linecap="round"/><circle cx="54" cy="54" r="44" fill="none" stroke="var(--pri)" stroke-width="10" stroke-dasharray="${(L * v) / 100} ${C}" stroke-linecap="round" style="transition:stroke-dasharray .6s"/></svg><div class="v"><b>${v}</b><small>提问清晰度</small></div></div>`; };
    const view = () => {
      const c = F.coach;
      if (!c) return `<div class="coach-head"><h2 class="grow">问得更好</h2>${gauge(0)}</div><div class="cmp mine"><h3>${ic("msg", 18)}我的原话</h3><p>${phHTML(F.red.text)}</p></div><div class="checking"><span class="spin"></span>提示词教练正在帮你改…</div>`;
      return `<div class="coach-head"><div class="grow"><h2>问得更好</h2><p class="small muted">原话 ${c.scoreBefore} 分 → 优化后 ${c.score} 分</p></div>${gauge(c.score)}</div>
        <div class="cmp mine"><h3>${ic("msg", 18)}我的原话</h3><p>${phHTML(F.red.text)}</p></div>
        <div class="els" aria-label="五要素">${c.elements.map(e => `<span class="${e.added ? "on" : e.had ? "had" : ""}">${e.added ? ic("plus", 14) : e.had ? ic("check", 14) : ""}${e.label}</span>`).join("")}</div>
        <p class="xs faint mt8">深色为本次补充的要素，浅色为原话已有的要素。</p>
        <div class="cmp better"><h3>${ic("spark", 18)}优化后</h3>${F.editing ? `<textarea class="ta" id="ed" rows="5">${esc(F.edit != null ? F.edit : c.optimized)}</textarea><p class="xs faint mt8">把【请补充：……】换成实际情况；方括号占位符请保留。</p>` : `<p>${phHTML(c.optimized)}</p>`}</div>
        <div class="tip">${ic("bulb", 20)}<span>${esc(c.tip)}</span></div>
        ${F.editing ? "" : `<button class="btn ghost mt8" id="mine">${ic("edit", 18)}我来改改</button>`}`;
    };
    const dock = () => F.editing ? `<button class="btn pri" id="useEdit">用改好的问法</button><button class="btn sec" id="cancelEdit">取消修改</button>` : `<button class="btn pri" id="useBetter" ${F.coach ? "" : "disabled"}>${ic("check", 20)}用优化后的问法</button><button class="btn sec" id="useMine">用我的原话</button>`;
    return {
      task: true,
      html: top("提示词教练", { right: `<button class="icon-btn" id="help" aria-label="怎么问得更好">${ic("info")}</button>` }) + stepsBar(2, F.level === "public") + `<div id="v">${view()}</div>`,
      dock: dock(),
      mount() {
        const draw = () => { $("#v").innerHTML = view(); $(".dock").innerHTML = dock(); bind(); };
        const send = (text, used) => {
          const re = R.classify(text);
          if (re.level === "secret") { F.level = "secret"; F.reason = re.reason; logCompliance("secret", re.categories); return go("/flow/block"); }
          // 修改时新写进去的敏感信息，自动在本机脱敏
          const r = R.redact(text, null, F.red.items);
          const fresh = r.items.filter(i => !F.red.items.includes(i));
          if (fresh.length) { F.red.items = [...F.red.items, ...fresh]; toast(`又发现 ${fresh.length} 处敏感信息，已在本机自动脱敏`); }
          F.final = r.text; F.coachUsed = used; F.answer = null; go("/flow/result");
        };
        const bind = () => {
          const b = $("#useBetter"); if (b) b.onclick = () => {
            if (/【请补充/.test(F.coach.optimized)) { F.editing = true; F.edit = F.coach.optimized; draw(); toast("先把【请补充】换成实际情况，或删掉后再发送"); const ed = $("#ed"); if (ed) { ed.focus(); const i = ed.value.indexOf("【请补充"); ed.setSelectionRange(i, ed.value.indexOf("】", i) + 1); } return; }
            send(F.coach.optimized, true);
          };
          const m = $("#useMine"); if (m) m.onclick = () => send(F.red.text, false);
          const e = $("#mine"); if (e) e.onclick = () => { F.editing = true; F.edit = F.coach.optimized; draw(); $("#ed").focus(); };
          const ue = $("#useEdit"); if (ue) ue.onclick = () => { const t = $("#ed").value.trim(); if (!t) return toast("内容不能为空"); F.editing = false; send(t, true); };
          const ce = $("#cancelEdit"); if (ce) ce.onclick = () => { F.editing = false; F.edit = null; draw(); };
          const ed = $("#ed"); if (ed) ed.oninput = () => { F.edit = ed.value; };
        };
        $("#help").onclick = () => guide(true);
        bind();
        if (!S.settings.guideSeen) guide(false);
        if (F.coach) return;
        const local = () => Object.assign({ source: "rules" }, R.coach(F.red.text, { role: role(), agentName: p.name }));
        if (!navigator.onLine) { F.coach = local(); return draw(); }
        api("/prompt_coach", { text: F.red.text, productId: F.productId, role: role(), roleName: ROLES[role()] })
          .then(j => { F.coach = j; draw(); })
          .catch(e => { useLocal(e); F.coach = local(); draw(); });
      }
    };
  }
  /* 第一次使用：3 屏引导 */
  function guide(force) {
    const pages = [
      ["问得更好，答得更准", "智能体只看得到你写的字。说清楚，答案才准。", "原话：“机器又报警了”<br>→ 智能体不知道是哪台机器、报的什么警。"],
      ["记住五要素", "角色、背景、目标、限制、格式。", "我是锻工（角色），3号锻压机锻 TC4 时表面开裂（背景），想知道原因（目标），不能停线太久（限制），请分步骤说（格式）。"],
      ["缺什么，教练帮你补", "看到【请补充：……】，换成实际情况再发送。", "[人员1]、[设备1] 这样的占位符是脱敏后的内容，教练不会改，答案回来后在本机还原。"]
    ];
    let i = 0;
    const g = document.createElement("div"); g.className = "guide"; g.setAttribute("role", "dialog"); g.setAttribute("aria-modal", "true");
    const draw = () => { const [h, p, ex] = pages[i]; g.innerHTML = `<div class="g"><div class="ill">${ic(["spark", "clip", "bulb"][i], 56)}</div><h3>${h}</h3><p>${p}</p><div class="ex">${ex}</div><div class="pager">${pages.map((_, k) => `<i class="${k === i ? "on" : ""}"></i>`).join("")}</div><div class="btns"><button class="btn sec" id="gs">${i ? "上一步" : "跳过"}</button><button class="btn pri" id="gn">${i === 2 ? "开始使用" : "下一步"}</button></div></div>`;
      $("#gs", g).onclick = () => { if (i) { i--; draw(); } else done(); }; $("#gn", g).onclick = () => { if (i < 2) { i++; draw(); } else done(); }; };
    const done = () => { g.remove(); if (!force) { S.settings.guideSeen = true; save("settings"); ping("guide"); } };
    draw(); document.body.appendChild(g);
  }

  /* P7 结果页 */
  function pResult() {
    if (!F || !F.final) return { redirect: "/home" };
    const p = product(F.productId);
    if (F.answer) return resultView(F.answer, { flow: true });
    return {
      task: true,
      html: top(p.name) + stepsBar(3, F.level === "public") + `<div class="card center" id="wait"><div class="shield wait" style="margin:10px auto 14px">${ic("spark", 56)}</div><h2 style="font-size:1.25rem">工匠智能体正在作答…</h2><p class="muted small mt8">发出去的是脱敏后的问题，答案回来后在本机还原</p></div>`,
      mount() {
        const mapId = F.id;
        idb.put(mapId, F.red.items);
        const queueIt = () => {
          S.queue.push({ id: F.id, productId: F.productId, text: F.final, ticket: F.ticket, mapId, t: Date.now(), coachUsed: F.coachUsed });
          save("queue"); ping("offlineQueued");
          $("#wait").innerHTML = `<div class="shield yellow" style="margin:10px auto 14px">${ic("wifiOff", 56)}</div><h2 style="font-size:1.25rem">已进入离线队列</h2><p class="muted mt8">合规与脱敏已完成，联网后自动发送，答案会在“消息”里提醒你。</p><button class="btn sec mt16" data-go="/home">回首页</button>`;
          $$("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
        };
        if (!navigator.onLine) return queueIt();
        ask(F.productId, F.final, F.ticket).then(a => { F.answer = a; saveHistory(F, a); render(); })
          .catch(e => {
            if (e.code === "SECRET") { F.level = "secret"; F.reason = e.message; return go("/flow/block"); }
            if (e.network && !navigator.onLine) return queueIt();
            if (useLocal(e)) { const a = localAnswer(p, F.final); F.answer = a; saveHistory(F, a); return render(); }
            $("#wait").innerHTML = `<p class="basis-none">${esc(e.message)}</p><button class="btn sec mt16" id="retry">重试</button>`; $("#retry").onclick = render;
          });
      }
    };
  }
  /* 调用业务智能体：没有票据（如离线排队）先补做服务端合规 */
  async function ask(productId, text, ticket) {
    if (!ticket) {
      const c = await api("/compliance", { text });
      if (c.level === "secret") { const e = new Error(c.reason); e.code = "SECRET"; throw e; }
      ticket = c.ticket;
    }
    try { return await api("/ask/" + productId, { text, ticket }); }
    catch (e) { if (e.code === "NO_TICKET") return ask(productId, text, null); throw e; }
  }
  function saveHistory(f, a) {
    S.history.unshift({ id: f.id, t: Date.now(), productId: f.productId, q: f.final, a, mapId: f.id, level: f.level });
    S.history = S.history.slice(0, 50); save("history");
  }
  /* 结果渲染（流程中与历史记录共用）：占位符在本机还原 */
  function resultView(a, { flow, items, hid } = {}) {
    const map = flow ? F.red.items : items || [];
    const restore = s => R.restore(s, map);
    const used = map.filter(i => (a.conclusion + a.steps.join("")).includes(i.placeholder));
    const p = product(a.productId);
    const b = a.basis, c = b && b.craftsman;
    const html = (flow ? top(a.agentName, { right: `<button class="icon-btn" data-go="/home" aria-label="回首页">${ic("home")}</button>` }) + stepsBar(4, F.level === "public") : top(a.agentName)) + `
      <section class="concl"><div class="hd">${ic("bulb", 20)}结论</div><div class="bd">
        <p class="big">${esc(restore(a.conclusion))}</p>
        <ol class="olist">${a.steps.map(s => `<li>${esc(restore(s))}</li>`).join("")}</ol>
        ${used.length ? `<div class="restored">${ic("lock", 16)}已在本机还原 ${used.length} 处脱敏内容</div>` : ""}
      </div></section>
      <section class="card"><h3 class="row" style="font-size:1rem;margin-bottom:10px">${ic("book", 20)}依据</h3>
        ${b ? `<button class="basis" data-go="/product/${(D.PRODUCTS.find(x => x.type === "skill" && x.skill === b.skillId) || p).id}">${c ? `<span class="ava ${c.verified ? "gold" : ""}">${esc(c.initial)}</span>` : `<span class="ava">${ic("box", 22)}</span>`}<span class="grow"><b>${c ? esc(c.name + " · " + c.trade) : "平台通用 Skill"} ${c && c.verified ? goldBadge() : ""}</b><br><small class="muted">《${esc(b.skillName)}》Skill ${esc(b.version)}${c && !c.verified ? " · 未经工匠审核" : ""}</small></span>${ic("right", 20)}</button>`
          : `<p class="basis-none">未找到工匠依据，建议问师傅</p>`}
      </section>
      <p class="disclaimer">${ic("info", 16)}仅供参考，关键决定请人工确认${a.source === "local" ? " · 本机规则演示" : a.source === "rules" ? " · 规则版作答" : ""}</p>
      ${a.draft ? `<button class="btn sec mt12" id="draft">${ic("clip", 20)}生成${a.draft.kind === "report" ? "报告" : "工单"}（提交审批）</button>` : ""}`;
    return {
      task: !!flow,
      html,
      dock: flow ? `<div class="fb-row"><button class="btn sec" id="fbU">${ic("up", 22)}有用</button><button class="btn sec" id="fbW">${ic("downv", 22)}不对</button><button class="btn sec" id="fbM">${ic("fwd", 22)}转给师傅</button></div>` : "",
      mount() {
        const d = $("#draft");
        if (d) d.onclick = () => {
          S.approvals.unshift({ id: uid(), kind: a.draft.kind, title: restore(a.draft.title), agent: a.productId, skill: b && b.skillId, from: `${ROLES[role()]} · ${S.user.surname}师傅`, time: fmt(Date.now()), body: restore(a.draft.body), basis: b ? `${b.skillName} ${b.version}` : "无工匠依据", status: "pending" });
          save("approvals"); d.disabled = true; d.innerHTML = ic("check", 20) + "已提交审批"; toast("草稿已提交，审批通过后才会生效");
        };
        if (!flow) return;
        const mark = id => $$(".fb-row .btn").forEach(x => x.classList.toggle("picked", x.id === id));
        $("#fbU").onclick = () => { mark("fbU"); api("/feedback", { kind: "useful", productId: a.productId, coachUsed: F.coachUsed }).catch(() => {}); toast("谢谢！已记下"); };
        $("#fbW").onclick = () => sheet(`<h3>哪里不对？</h3><p class="small muted">说明会先在本机脱敏，再进入工匠审核队列。</p><textarea class="ta mt8" id="nt" rows="3" placeholder="例如：TA15 的模具预热温度应该更高"></textarea><div class="btns mt12"><button class="btn sec" id="vo">${ic("mic", 20)}语音说明</button><button class="btn pri" id="ntok">提交</button></div>`, el => {
          const SRc = window.SpeechRecognition || window.webkitSpeechRecognition;
          $("#vo", el).onclick = () => {
            if (!SRc) return toast("这个浏览器不支持语音识别，请打字");
            const r = new SRc(); r.lang = "zh-CN"; r.onresult = ev => { $("#nt", el).value += ev.results[0][0].transcript; }; r.onend = () => { $("#vo", el).innerHTML = ic("mic", 20) + "语音说明"; };
            $("#vo", el).innerHTML = ic("stop", 20) + "正在听…"; try { r.start(); } catch {}
          };
          $("#ntok", el).onclick = () => {
            const note = R.redact($("#nt", el).value.trim()).text;
            S.reviews.unshift({ id: uid(), type: "skill", skill: b ? b.skillId : skillOf(p).id, from: "一线反馈 · “不对”", time: fmt(Date.now()), suggestion: note || "（未填写说明）", question: F.final, status: "pending" });
            save("reviews"); closeSheet(); mark("fbW"); api("/feedback", { kind: "wrong", productId: a.productId, coachUsed: F.coachUsed }).catch(() => {}); toast("已进入工匠审核队列");
          };
        });
        $("#fbM").onclick = () => {
          const list = D.CRAFTSMEN.filter(x => x.verified).sort((x, y) => (c && x.id === c.id ? -1 : c && y.id === c.id ? 1 : 0));
          sheet(`<h3>转给哪位师傅？</h3><p class="small muted">转过去的是脱敏后的问题和答案。</p><div class="list mt8">${list.map(x => `<button class="li" data-m="${x.id}"><span class="ava">${esc(x.initial)}</span><span class="grow"><b>${esc(x.name)}</b><small>${esc(x.trade)}</small></span>${ic("right", 20)}</button>`).join("")}</div>`, el => {
            $$("[data-m]", el).forEach(btn => btn.onclick = () => {
              const m = crafts(btn.dataset.m);
              S.reviews.unshift({ id: uid(), type: "ask", to: m.id, from: `${S.user.surname}师傅`, time: fmt(Date.now()), question: F.final, answer: a.conclusion, hid: F.id });
              save("reviews"); closeSheet(); mark("fbM"); api("/feedback", { kind: "master", productId: a.productId }).catch(() => {}); toast(`已转给${m.name}，回复会在消息里提醒你`);
            });
          });
        };
        void hid;
      }
    };
  }
  /* 历史答案（离线队列回来的答案也在这里看） */
  function pAnswer(hid) {
    const h = S.history.find(x => x.id === hid);
    if (!h) return { redirect: "/history" };
    const out = resultView(h.a, { items: mem.get(h.mapId) || [], hid });
    const mount0 = out.mount;
    out.mount = () => { mount0(); if (!mem.has(h.mapId)) idb.get(h.mapId).then(v => { if (v) { mem.set(h.mapId, v); render(); } }); };
    return out;
  }

  /* 离线队列：联网后自动发送 */
  async function flushQueue() {
    if (!navigator.onLine || !S.queue.length) return;
    const items = S.queue.splice(0); save("queue");
    let ok = 0;
    for (const it of items) {
      try {
        const a = await ask(it.productId, it.text, it.ticket);
        S.history.unshift({ id: it.id, t: Date.now(), productId: it.productId, q: it.text, a, mapId: it.mapId });
        S.notes.unshift({ id: uid(), t: Date.now(), text: `离线问题已发送：「${product(it.productId).name}」已作答`, link: "/answer/" + it.id, unread: true }); ok++;
      } catch (e) {
        if (e.code === "SECRET") { logCompliance("secret", ["涉密关键词"]); continue; }
        if (e.network) { S.queue.push(it); } else if (useLocal(e)) { const a = localAnswer(product(it.productId), it.text); S.history.unshift({ id: it.id, t: Date.now(), productId: it.productId, q: it.text, a, mapId: it.mapId }); ok++; }
      }
    }
    save("queue", "history", "notes");
    if (ok) { ping("offlineSent"); toast(`离线问题已发送，收到 ${ok} 条答案`); if (/^#?\/?(home)?$/.test(location.hash.replace("#", "")) || location.hash === "#/home") render(); }
  }
  window.addEventListener("online", () => { toast("网络已恢复"); flushQueue(); if (/home/.test(location.hash) || !location.hash) render(); });
  window.addEventListener("offline", () => { toast("网络已断开"); if (/home/.test(location.hash) || !location.hash) render(); });

  /* 消息 */
  const notifyCount = () => S.notes.filter(n => n.unread).length + unreadComments() + (can("leader", "admin") ? pendingApprovals() : 0);
  function openNotify() {
    const rows = [
      ...S.notes.map(n => ({ t: n.t, text: n.text, link: n.link, unread: n.unread, icon: "msg" })),
      ...S.comments.filter(c => c.unread).map(c => ({ t: c.t, text: `${crafts(c.from) ? crafts(c.from).name : "师傅"}给你留了点评`, link: "/wrong/comments", unread: true, icon: "mentor" })),
      ...(can("leader", "admin") ? S.approvals.filter(a => a.status === "pending").map(a => ({ t: Date.now(), text: "待审批：" + a.title, link: "/approvals", unread: true, icon: "clip" })) : [])
    ].sort((a, b) => b.t - a.t);
    sheet(`<h3>消息</h3>${rows.length ? `<div class="list">${rows.map((r, i) => `<button class="li" data-i="${i}"><span class="ic">${ic(r.icon, 20)}</span><span class="grow"><b>${esc(r.text)}</b><small>${fmt(r.t)}</small></span>${r.unread ? '<span class="tag net">新</span>' : ""}</button>`).join("")}</div>` : '<p class="empty">暂无消息</p>'}`, el => {
      $$("[data-i]", el).forEach(b => b.onclick = () => { const r = rows[b.dataset.i]; S.notes.forEach(n => { if (n.link === r.link) n.unread = false; }); save("notes"); closeSheet(); go(r.link); });
    });
  }

  /* ================= P8 待审批 ================= */
  function pApprovals() {
    if (!can("leader", "admin")) return { html: top("待审批") + `<p class="empty">待审批仅班组长、企业管理员可见。<br>可在“我的”里切换角色。</p>` };
    let tab = "pending";
    const KIND = { workorder: "工单", report: "报告", card: "工艺卡" };
    const draw = () => {
      const list = S.approvals.filter(a => (tab === "pending" ? a.status === "pending" : a.status !== "pending"));
      $("#al").innerHTML = list.map(a => `<article class="ap">
        <div class="row"><span class="tag open">${KIND[a.kind] || "草稿"}</span><span class="grow"></span><span class="st ${a.status === "pending" ? "pending" : a.status === "ok" ? "ok" : "back"}">${a.status === "pending" ? "待审批" : a.status === "ok" ? "已通过" : "已退回"}</span></div>
        <h3 style="font-size:1.0625rem;margin-top:8px">${esc(a.title)}</h3>
        <p class="xs muted">${esc(a.from)} · ${esc(a.time)}</p>
        <p class="xs mt8">生成依据：${esc(a.basis)}</p>
        ${a.editing ? `<textarea class="ta mt8" rows="7" id="ed-${a.id}">${esc(a.body)}</textarea>` : `<pre>${esc(a.body)}</pre>`}
        ${a.status === "pending" ? (a.editing ? `<div class="btns mt12"><button class="btn sec sm" data-a="cancel" data-id="${a.id}">取消</button><button class="btn pri sm" data-a="saveok" data-id="${a.id}">保存并通过</button></div>`
          : `<div class="btns mt12"><button class="btn sec sm" data-a="back" data-id="${a.id}">退回</button><button class="btn sec sm" data-a="edit" data-id="${a.id}">修改</button><button class="btn pri sm" data-a="ok" data-id="${a.id}">通过</button></div>`) : ""}
      </article>`).join("") || `<p class="empty">${tab === "pending" ? "没有待审批的内容" : "还没有处理记录"}</p>`;
      $$("[data-a]").forEach(b => b.onclick = () => {
        const a = S.approvals.find(x => x.id === b.dataset.id); const act = b.dataset.a;
        if (act === "edit") a.editing = true;
        if (act === "cancel") a.editing = false;
        if (act === "saveok") { a.body = $("#ed-" + a.id).value; a.editing = false; a.status = "ok"; toast("已修改并通过"); }
        if (act === "ok") { a.status = "ok"; toast("已通过（演示：正式版会写入工单系统）"); }
        if (act === "back") { a.status = "back"; toast("已退回给提交人"); }
        save("approvals"); draw();
      });
    };
    return {
      html: top("待审批") + `<div class="seg" id="tb"><button class="on" data-t="pending">待审批</button><button data-t="done">已处理</button></div><p class="xs faint mt8">智能体生成的工单、报告、工艺卡都要人工审批后才生效。</p><div id="al" class="mt12"></div>`,
      mount() { $$("#tb button").forEach(b => b.onclick = () => { tab = b.dataset.t; $$("#tb button").forEach(x => x.classList.toggle("on", x === b)); draw(); }); draw(); }
    };
  }

  /* ================= P9 货架 ================= */
  const pcard = p => {
    const s = skillOf(p);
    return `<button class="pcard" data-go="/product/${p.id}"><div class="ill">${art(p.icon, 56)}</div><div class="bd"><b>${esc(p.name)}</b><div class="tg">${signed(p) ? goldBadge() : ""}${clearTag(p)}${isOpen(p.id) ? '<span class="tag open">已开通</span>' : ""}</div>${s.clearance === "intranet" ? '<small class="xs faint">公有云版不可试用</small>' : ""}</div></button>`;
  };
  function matches(p, q, chain, job) {
    const s = skillOf(p), c = craftsOf(p);
    if (chain && s.chain !== chain) return false;
    if (job && !s.jobs.includes(job)) return false;
    if (!q) return true;
    const hay = p.name + p.summary + s.name + s.scope + (c ? c.name + c.trade : "") + s.knowledge.map(k => k.keys.join("")).join("");
    return q.split(/\s+/).every(w => hay.includes(w));
  }
  function pShelf() {
    const st = pShelf.st || (pShelf.st = { q: "", chain: "", job: "" });
    const draw = () => {
      const filtered = st.q || st.chain || st.job;
      $("#sh").innerHTML = filtered
        ? (() => { const l = D.PRODUCTS.filter(p => matches(p, st.q, st.chain, st.job)); return `<div class="sec-h"><h2>找到 ${l.length} 个</h2></div><div class="pgrid">${l.map(pcard).join("")}</div>${l.length ? "" : '<p class="empty">没有符合条件的商品，换个条件试试</p>'}`; })()
        : Object.entries(D.TYPES).map(([k, n]) => { const l = D.PRODUCTS.filter(p => p.type === k); return `<div class="sec-h"><h2>${n}</h2><a href="#/list/${k}">全部${ic("right", 18)}</a></div><div class="pgrid">${l.slice(0, 2).map(pcard).join("")}</div>`; }).join("");
      $$("#sh [data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
    };
    const chips = (id, list, key) => `<div class="chips" id="${id}">${["全部", ...list].map((c, i) => `<button class="chip ${(i ? c : "") === st[key] ? "on" : ""}" data-v="${i ? esc(c) : ""}">${esc(c)}</button>`).join("")}</div>`;
    return {
      html: top("货架", { back: false, right: `<button class="icon-btn" id="bell" aria-label="消息">${ic("bell")}${notifyCount() ? '<span class="dot"></span>' : ""}</button>` }) +
        `<label class="search">${ic("search", 20)}<input id="kw" value="${esc(st.q)}" placeholder="搜智能体、工匠或描述你的问题" aria-label="搜索货架"></label>
        <div class="flabel">产业链</div>${chips("fc", D.CHAINS, "chain")}<div class="flabel">岗位族</div>${chips("fj", D.JOBS, "job")}<div id="sh"></div>`,
      mount() {
        $("#bell").onclick = openNotify;
        $("#kw").oninput = e => { st.q = e.target.value.trim(); draw(); };
        [["#fc", "chain"], ["#fj", "job"]].forEach(([id, k]) => $$(id + " .chip").forEach(b => b.onclick = () => { st[k] = b.dataset.v; $$(id + " .chip").forEach(x => x.classList.toggle("on", x === b)); draw(); }));
        draw();
      }
    };
  }
  function pList(type) {
    return { html: top(D.TYPES[type] || "全部") + `<div class="pgrid mt8">${D.PRODUCTS.filter(p => p.type === type).map(pcard).join("")}</div>` };
  }

  /* ================= P10 商品详情 ================= */
  function pProduct(id) {
    const p = product(id); if (!p) return { redirect: "/shelf" };
    const s = skillOf(p), c = craftsOf(p), net = s.clearance === "intranet";
    const vnum = parseFloat(s.version.slice(1)) || 1;
    const vers = [s.version, "v" + Math.max(1, vnum - 0.1).toFixed(1), "v1.0"].filter((v, i, a) => a.indexOf(v) === i);
    const tryIt = () => {
      if (net) return toast("“仅内网”商品在公有云版不可试用");
      if (p.type === "course") return go("/practice");
      const ag = p.type === "agent" ? p : D.PRODUCTS.find(x => x.type === "agent" && x.skill === p.skill);
      if (!ag) return toast("该商品没有可试用的智能体");
      if (!isOpen(ag.id)) return toast("本企业尚未开通，" + (can("admin") ? "请先开通" : "请联系管理员开通"));
      draft.productId = ag.id; draft.reopen = true; go("/home");
    };
    return {
      html: top(D.TYPES[p.type]) + `
        <section class="card center"><div style="color:var(--pri);margin:6px auto">${art(p.icon, 84)}</div><h2 style="font-size:1.375rem">${esc(p.name)}</h2>
          <div class="row" style="justify-content:center;flex-wrap:wrap;gap:6px;margin-top:8px">${signed(p) ? goldBadge("工匠署名") : ""}${clearTag(p)}${isOpen(p.id) ? '<span class="tag open">已开通</span>' : '<span class="tag">未开通</span>'}${p.approval ? '<span class="tag">输出需审批</span>' : ""}</div>
          <p class="muted mt12" style="text-align:left">${esc(p.summary)}</p></section>
        <section class="card"><dl class="kv"><dt>适用范围</dt><dd>${esc(s.scope)}</dd><dt>产业链</dt><dd>${esc(s.chain)}</dd><dt>岗位族</dt><dd>${esc(s.jobs.join("、"))}</dd><dt>密级</dt><dd>${clearTag(p)}</dd><dt>Skill</dt><dd>《${esc(s.name)}》${esc(s.version)}</dd></dl></section>
        ${p.includes ? `<div class="sec-h"><h2>套装包含</h2></div><div class="list">${p.includes.map(product).map(x => `<button class="li" data-go="/product/${x.id}"><span class="ic">${art(x.icon, 26)}</span><span class="grow"><b>${esc(x.name)}</b></span>${ic("right", 20)}</button>`).join("")}</div>` : ""}
        <div class="sec-h"><h2>工匠署名</h2></div>
        ${c ? `<button class="card basis" data-go="/craftsman/${c.id}"><span class="ava ${c.verified ? "gold" : ""}">${esc(c.initial)}</span><span class="grow"><b>${esc(c.name)} · ${esc(c.trade)} ${signed(p) ? goldBadge() : ""}</b><br><small class="muted">${esc(c.title)}${!s.reviewed || !c.verified ? " · 尚未经工匠本人审核，不显示徽章" : ""}</small></span>${ic("right", 20)}</button>` : `<div class="card muted">平台通用 Skill，无工匠署名</div>`}
        <div class="sec-h"><h2>版本记录</h2></div>
        <div class="card"><div class="vers">${vers.map((v, i) => `<div class="${i ? "" : "cur"}"><b>${v}</b>${i ? "" : ' <span class="tag open">当前</span>'}<br><small class="muted">${i ? "历史版本" : s.reviewed ? "工匠本人已确认上架" : "等待工匠本人确认"}</small></div>`).join("")}</div></div>`,
      dock: `<div class="btns"><button class="btn sec" id="try" ${net ? "disabled" : ""}>${net ? "仅内网可用" : p.type === "course" ? "去练习" : "试用"}</button>${can("admin") ? `<button class="btn pri" id="open">${isOpen(p.id) ? "已开通 · 停用" : "开通"}</button>` : `<button class="btn pri" id="ask">${isOpen(p.id) ? "已开通" : "申请开通"}</button>`}</div>`,
      mount() {
        $("#try").onclick = tryIt;
        const o = $("#open"); if (o) o.onclick = () => { if (net) return toast("仅内网商品需在内网版开通"); S.opened[p.id] = !S.opened[p.id]; (p.includes || []).forEach(x => { if (S.opened[p.id]) S.opened[x] = true; }); save("opened"); toast(S.opened[p.id] ? "已为本企业开通（演示，不涉及支付）" : "已停用"); render(); };
        const a = $("#ask"); if (a) a.onclick = () => toast(isOpen(p.id) ? "本企业已开通，可以直接试用" : "已提醒管理员开通");
      }
    };
  }

  /* ================= P11 工匠主页 ================= */
  function pCraftsman(id) {
    const c = crafts(id); if (!c) return { redirect: "/shelf" };
    const skills = D.SKILLS.filter(s => s.craftsman === c.id);
    const k = n => (n >= 10000 ? (n / 10000).toFixed(1) + "万" : String(n));
    return {
      html: `<div class="hero">${top("工匠主页").replace('class="top"', 'class="top" style="color:#fff"')}</div>
        <section class="profile"><div class="ava lg">${esc(c.initial)}</div><h2>${esc(c.name)}</h2>
          <div class="row" style="justify-content:center;gap:6px;margin-top:6px">${c.verified ? goldBadge(c.title) : `<span class="tag">${esc(c.title)}</span>`}</div>
          <p class="muted small mt8">${esc(c.trade)} · ${esc(c.company)}</p>
          ${c.verified ? "" : '<p class="xs faint mt8">资料待工匠本人确认，前台仅显示姓氏首字。</p>'}</section>
        <div class="stats"><div><b>${k(c.stats.calls)}</b><small>调用次数</small></div><div><b>${c.stats.companies}</b><small>服务企业</small></div><div><b>${c.stats.apprentices}</b><small>徒弟</small></div></div>
        <p class="xs faint center mt8">数据为演示数据</p>
        ${c.honors.length ? `<div class="sec-h"><h2>荣誉</h2></div><div class="list">${c.honors.map(h => `<div class="li"><span class="ic" style="color:var(--gold-d);background:var(--gold-50)">${ic("star", 20)}</span><span class="grow"><b>${esc(h.title)}</b><small>${esc(h.year)} · 授予单位：${esc(h.by)}</small></span></div>`).join("")}</div>` : ""}
        <div class="sec-h"><h2>事迹</h2></div>
        <div class="card"><dl class="kv"><dt>成长经历</dt><dd>${esc(c.story.growth)}</dd><dt>代表成果</dt><dd>${esc(c.story.works)}</dd>${c.story.heritage ? `<dt>带徒传承</dt><dd>${esc(c.story.heritage)}</dd>` : ""}</dl></div>
        <div class="sec-h"><h2>我的 Skill</h2></div>
        <div class="list">${skills.map(s => { const pr = D.PRODUCTS.find(x => x.skill === s.id && x.type === "skill") || D.PRODUCTS.find(x => x.skill === s.id); return `<button class="li" data-go="/product/${pr.id}"><span class="ic">${art(pr.icon, 26)}</span><span class="grow"><b>${esc(s.name)}</b><small>${esc(s.version)} · ${s.reviewed ? "本人已确认" : "待本人确认"}</small></span>${clearTag(pr)}</button>`; }).join("")}</div>`,
      dock: c.verified ? `<button class="btn pri" id="bai">拜师学艺</button>` : "",
      mount() { const b = $("#bai"); if (b) b.onclick = () => { b.disabled = true; b.textContent = "已提交拜师申请"; toast(`已向${c.name}提交拜师申请（演示）`); }; }
    };
  }

  /* ================= 师徒 ================= */
  function pMentor() { return { redirect: role() === "craftsman" ? "/bench" : "/practice" }; }
  function practiceState() { if (S.practice.day !== today()) { S.practice = { day: today(), answers: {}, idx: 0 }; save("practice"); } return S.practice; }
  const ring = (done, total, s = 72) => { const C = 2 * Math.PI * 30; return `<div class="ring" role="img" aria-label="已完成 ${done}/${total}"><svg width="${s}" height="${s}" viewBox="0 0 72 72" style="transform:rotate(-90deg)"><circle cx="36" cy="36" r="30" fill="none" stroke="var(--line)" stroke-width="7"/><circle cx="36" cy="36" r="30" fill="none" stroke="var(--pri)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(C * done) / total} ${C}"/></svg><div class="v">${done}/${total}</div></div>`; };

  /* P12 今日练习 */
  function pPractice() {
    const st = practiceState();
    const Q = D.PRACTICE;
    const doneN = Object.keys(st.answers).length;
    const q = Q[Math.min(st.idx, Q.length - 1)];
    const ans = st.answers[q.id];
    const sk = skill(q.skill), sc = crafts(sk.craftsman);
    const finished = doneN >= Q.length && st.idx >= Q.length;
    const right = Object.values(st.answers).filter(a => a.correct).length;
    const body = finished
      ? `<section class="card center"><div class="shield green" style="margin:8px auto 12px">${ic("check", 56)}</div><h2 style="font-size:1.375rem">今日练习完成</h2><p class="muted mt8">答对 ${right} / ${Q.length} 题，错题已进入错题本并汇总给师傅。</p><div class="btns mt16"><button class="btn sec" data-go="/wrong">看错题本</button><button class="btn pri" id="again">再练一遍</button></div></section>`
      : `<section class="card">
          <div class="row"><span class="tag open">${esc(q.kind)}</span><span class="xs faint grow">第 ${st.idx + 1} 题 · 共 ${Q.length} 题</span></div>
          <h2 style="font-size:1.125rem;margin-top:10px;line-height:1.55">${esc(q.stem)}</h2>
          <button class="q-ill" id="zoom" aria-label="放大查看工件图">${qart(q.img, 220)}<span class="zoom">点击放大</span></button>
          ${q.options.map((o, i) => `<button class="opt ${ans ? (i === q.answer ? "right" : ans.pick === i ? "wrong" : "") : ""}" data-o="${i}" ${ans ? "disabled" : ""}><span class="k">${"ABC"[i]}</span>${esc(o)}</button>`).join("")}
          ${ans ? `<div class="feedback ${ans.correct ? "ok" : "no"}"><b>${ic(ans.correct ? "check" : "x", 20)}${ans.voice ? "语音作答已提交，等待师傅点评" : ans.correct ? "答对了" : "答错了，正确答案是 " + "ABC"[q.answer]}</b><p class="small mt8">${esc(q.explain)}</p><p class="xs muted mt8">依据：${sc ? esc(sc.name) + " · " : ""}《${esc(sk.name)}》${esc(sk.version)}</p></div>` : `<button class="btn ghost mt8" id="voice">${ic("mic", 20)}语音作答</button>`}
        </section>`;
    const unread = unreadComments();
    return {
      html: top("今日练习", { back: false, right: ring(doneN, Q.length, 56).replace('class="ring"', 'class="ring" style="width:56px;height:56px"') }) + body +
        `<button class="master-bar" data-go="/wrong/comments"><span class="ava gold" style="width:36px;height:36px;font-size:1rem">李</span><span class="grow"><b>师傅点评</b><br><small class="muted">${S.comments.length} 条点评，可播放语音</small></span>${unread ? `<span class="n">${unread}</span>` : ""}${ic("right", 20)}</button>
        <div class="btns mt12"><button class="btn sec sm" data-go="/wrong">错题本（${S.wrong.length}）</button>${S.user.roles.includes("craftsman") ? '<button class="btn sec sm" data-go="/bench">工匠工作台</button>' : ""}</div>`,
      dock: !finished && ans ? `<button class="btn pri" id="next">${st.idx + 1 >= Q.length ? "完成今日练习" : "下一题"}</button>` : "",
      mount() {
        const z = $("#zoom"); if (z) z.onclick = () => { const l = document.createElement("div"); l.className = "lightbox"; l.innerHTML = qart(q.img, 440); l.onclick = () => l.remove(); document.body.appendChild(l); };
        $$("[data-o]").forEach(b => b.onclick = () => {
          const pick = +b.dataset.o, correct = pick === q.answer;
          st.answers[q.id] = { pick, correct }; save("practice");
          if (!correct) {
            if (!S.wrong.includes(q.id)) S.wrong.unshift(q.id);
            S.reviews.unshift({ id: uid(), type: "comment", apprentice: S.user.surname + "（我）", question: q.id, answer: q.options[pick], correct: false, time: fmt(Date.now()), mine: true });
            save("wrong", "reviews");
          }
          render();
        });
        const v = $("#voice"); if (v) v.onclick = () => {
          const SRc = window.SpeechRecognition || window.webkitSpeechRecognition;
          if (!SRc) return toast("这个浏览器不支持语音识别，请点选项作答");
          const r = new SRc(); r.lang = "zh-CN"; v.innerHTML = ic("stop", 20) + "正在听，说完自动结束";
          r.onresult = ev => { const t = ev.results[0][0].transcript; st.answers[q.id] = { pick: -1, correct: false, voice: true, text: t }; save("practice"); S.reviews.unshift({ id: uid(), type: "comment", apprentice: S.user.surname + "（我）", question: q.id, answer: "语音：" + t, correct: null, time: fmt(Date.now()), mine: true }); save("reviews"); render(); };
          r.onerror = () => { v.innerHTML = ic("mic", 20) + "语音作答"; toast("没听清，请再试一次"); };
          try { r.start(); } catch {}
        };
        const n = $("#next"); if (n) n.onclick = () => { st.idx++; save("practice"); render(); };
        const a = $("#again"); if (a) a.onclick = () => { S.practice = { day: today(), answers: {}, idx: 0 }; save("practice"); render(); };
      }
    };
  }
  /* 播放点评：录音用音频播放，文字点评用系统朗读 */
  function playComment(c, btn) {
    if (c.audio) { const a = new Audio(c.audio); a.play().catch(() => toast("无法播放")); return; }
    if (!("speechSynthesis" in window)) return toast("这个浏览器不支持朗读");
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(c.text); u.lang = "zh-CN"; u.rate = 0.95;
    if (btn) { btn.innerHTML = ic("stop", 16) + "播放中"; u.onend = () => { btn.innerHTML = ic("play", 16) + "播放"; }; }
    speechSynthesis.speak(u);
  }

  /* P13 错题与点评 */
  function pWrong(tab) {
    tab = tab === "comments" ? "comments" : "wrong";
    if (tab === "comments" && S.comments.some(c => c.unread)) { setTimeout(() => { S.comments.forEach(c => (c.unread = false)); save("comments"); }, 800); }
    const wrongs = S.wrong.map(id => D.PRACTICE.find(q => q.id === id)).filter(Boolean);
    const st = practiceState();
    return {
      html: top("错题与点评") + `<div class="seg" id="tb"><button class="${tab === "wrong" ? "on" : ""}" data-go="/wrong">错题本（${wrongs.length}）</button><button class="${tab === "comments" ? "on" : ""}" data-go="/wrong/comments">师傅点评（${S.comments.length}）</button></div><div class="mt12">` +
        (tab === "wrong"
          ? (wrongs.map(q => { const a = st.answers[q.id]; return `<article class="ap"><span class="tag open">${esc(q.kind)}</span><h3 style="font-size:1rem;margin-top:8px">${esc(q.stem)}</h3>${a && !a.correct && a.pick >= 0 ? `<p class="small mt8" style="color:var(--bad)">我的答案：${esc(q.options[a.pick])}</p>` : ""}<p class="small" style="color:var(--ok)">正确答案：${esc(q.options[q.answer])}</p><p class="small muted mt8">${esc(q.explain)}</p><button class="btn ghost sm mt8" data-rm="${q.id}">${ic("check", 18)}已掌握，移出错题本</button></article>`; }).join("") || '<p class="empty">错题本是空的，继续保持！</p>')
          : (S.comments.map(c => { const m = crafts(c.from); const q = D.PRACTICE.find(x => x.id === c.q); return `<article class="ap"><div class="row"><span class="ava gold">${esc(m ? m.initial : "师")}</span><span class="grow"><b>${esc(m ? m.name : "师傅")}</b><br><small class="muted">${fmt(c.t)}${q ? " · " + esc(q.stem.slice(0, 16)) + "…" : ""}</small></span>${c.unread ? '<span class="tag net">新</span>' : ""}</div><p class="mt8">${c.audio ? "（语音点评）" : esc(c.text)}</p><button class="play mt8" data-play="${c.id}">${ic("play", 16)}播放</button></article>`; }).join("") || '<p class="empty">还没有师傅点评</p>')) + "</div>",
      mount() {
        $$("[data-rm]").forEach(b => b.onclick = () => { S.wrong = S.wrong.filter(x => x !== b.dataset.rm); save("wrong"); render(); });
        $$("[data-play]").forEach(b => b.onclick = () => playComment(S.comments.find(c => c.id === b.dataset.play), b));
      }
    };
  }

  /* P14 工匠工作台（以“李师傅”身份演示） */
  function pBench(tab) {
    tab = ["review", "skill", "impact"].includes(tab) ? tab : "review";
    if (!S.user.roles.includes("craftsman")) return { html: top("工匠工作台") + '<p class="empty">仅工匠可用</p>' };
    const me = crafts("c-li");
    const comments = S.reviews.filter(r => r.type === "comment" || r.type === "ask");
    const skills = S.reviews.filter(r => r.type === "skill" && r.status === "pending");
    let body = "";
    if (tab === "review") body = comments.map(r => {
      const q = D.PRACTICE.find(x => x.id === r.question);
      return `<article class="ap" data-r="${r.id}"><div class="row"><span class="tag open">${r.type === "ask" ? "转来的提问" : "徒弟作答"}</span><span class="xs faint grow">${esc(r.type === "ask" ? r.from : r.apprentice)} · ${esc(r.time)}</span></div>
        <p class="mt8"><b>${r.type === "ask" ? phHTML(r.question) : esc(q ? q.stem : "")}</b></p>
        <p class="small mt8 ${r.correct === false ? "" : "muted"}" ${r.correct === false ? 'style="color:var(--bad)"' : ""}>${r.type === "ask" ? "智能体答：" + esc(r.answer) : "作答：" + esc(r.answer) + (r.correct === false ? "（错）" : "")}</p>
        <div class="demo-chips">${["思路对，再细一点", "先停机再判断", "看颜色判断温度", "下次先测温"].map(t => `<button data-quick="${esc(t)}">${t}</button>`).join("")}</div>
        <div class="row"><input class="in grow" placeholder="写点评…" aria-label="文字点评"><button class="btn sec sm" data-send>${ic("send", 18)}</button></div>
        <button class="btn pri mt8" data-rec>${ic("mic", 20)}按一下开始语音点评</button></article>`;
    }).join("") || '<p class="empty">没有待点评的内容</p>';
    if (tab === "skill") body = skills.map(r => { const s = skill(r.skill); return `<article class="ap"><div class="row"><span class="tag open">修改建议</span><span class="xs faint grow">${esc(r.from)} · ${esc(r.time)}</span></div><p class="mt8"><b>《${esc(s ? s.name : "")}》${esc(s ? s.version : "")}</b></p><pre>${esc(r.suggestion)}</pre><div class="btns mt12"><button class="btn sec sm" data-sk="no" data-id="${r.id}">不采纳</button><button class="btn pri sm" data-sk="yes" data-id="${r.id}">采纳，生成新版本</button></div></article>`; }).join("") || '<p class="empty">没有待审核的 Skill 修改建议</p>';
    if (tab === "impact") body = `<div class="stats"><div><b>${(me.stats.calls / 10000).toFixed(1)}万</b><small>Skill 调用</small></div><div><b>${me.stats.companies}</b><small>使用企业</small></div><div><b>${me.stats.apprentices}</b><small>徒弟</small></div></div>
      <div class="list mt12">${D.SKILLS.filter(s => s.craftsman === me.id).map((s, i) => `<div class="li"><span class="ic">${ic("book", 20)}</span><span class="grow"><b>${esc(s.name)} ${esc(s.version)}</b><small>本月调用 ${[3120, 0][i] || 0} 次 · ${[18, 0][i] || 0} 家企业（演示）</small></span>${s.clearance === "intranet" ? '<span class="tag net">仅内网</span>' : ""}</div>`).join("")}</div>`;
    return {
      html: top("工匠工作台") + `<div class="row mt8"><span class="ava gold">${me.initial}</span><span class="grow"><b>${me.name}</b><br><small class="muted">演示：以工匠身份查看</small></span></div>
        <div class="seg mt12"><button class="${tab === "review" ? "on" : ""}" data-go="/bench/review">待点评（${comments.length}）</button><button class="${tab === "skill" ? "on" : ""}" data-go="/bench/skill">Skill审核（${skills.length}）</button><button class="${tab === "impact" ? "on" : ""}" data-go="/bench/impact">影响力</button></div><div class="mt12">${body}</div>`,
      mount() {
        const finish = (r, c) => {
          if (r.type === "ask") S.notes.unshift({ id: uid(), t: Date.now(), text: `${me.name}回复了你转来的问题`, link: "/wrong/comments", unread: true });
          S.comments.unshift(Object.assign({ id: uid(), from: me.id, q: r.question, unread: true, t: Date.now() }, c));
          S.reviews = S.reviews.filter(x => x !== r); save("comments", "reviews", "notes"); toast("点评已发送"); render();
        };
        $$("[data-r]").forEach(card => {
          const r = S.reviews.find(x => x.id === card.dataset.r), inp = $("input", card);
          $$("[data-quick]", card).forEach(b => b.onclick = () => { inp.value = b.dataset.quick; });
          $("[data-send]", card).onclick = () => { const t = inp.value.trim(); if (!t) return toast("写一句点评，或者用语音"); finish(r, { text: t }); };
          const rb = $("[data-rec]", card);
          let mr = null, chunks = [];
          rb.onclick = async () => {
            if (mr) { mr.stop(); return; }
            if (!navigator.mediaDevices || !window.MediaRecorder) return toast("这个浏览器不支持录音，请写文字点评");
            try {
              const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
              mr = new MediaRecorder(stream); chunks = [];
              mr.ondataavailable = e => chunks.push(e.data);
              mr.onstop = () => { stream.getTracks().forEach(t => t.stop()); const blob = new Blob(chunks, { type: mr.mimeType }); mr = null; const fr = new FileReader(); fr.onload = () => finish(r, { text: "语音点评", audio: fr.result }); fr.readAsDataURL(blob); };
              mr.start(); rb.innerHTML = ic("stop", 20) + "录音中，再按一下结束"; rb.classList.add("danger");
              setTimeout(() => { if (mr && mr.state === "recording") mr.stop(); }, 60000);
            } catch { toast("没有麦克风权限，请写文字点评"); }
          };
          cleanup.push(() => { if (mr && mr.state === "recording") mr.stop(); });
        });
        $$("[data-sk]").forEach(b => b.onclick = () => {
          const r = S.reviews.find(x => x.id === b.dataset.id); r.status = b.dataset.sk === "yes" ? "adopted" : "rejected"; save("reviews");
          toast(b.dataset.sk === "yes" ? "已采纳，新版本草稿等你确认后上架" : "已不采纳"); render();
        });
      }
    };
  }

  /* ================= P15 我的 ================= */
  function pMe() {
    const u = S.user;
    const sys = SYS.mode === "server" ? (SYS.llm ? `<i class="on"></i>大模型已连接（${esc(SYS.model)}）· 三步守门服务端强制` : `<i class="on"></i>服务已连接 · 未配置大模型，使用规则版作答`) : SYS.mode === "local" ? "<i></i>未连接匠链服务，本机规则演示" : SYS.mode === "offline" ? "<i></i>离线" : "<i></i>正在检查服务…";
    const menu = [
      can("leader", "admin") && ["/approvals", "clip", "待审批", pendingApprovals() + " 条待处理"],
      u.roles.includes("craftsman") && ["/bench", "mentor", "工匠工作台", "待点评、Skill 审核、影响力"],
      ["/history", "clock", "我的提问", S.history.length + " 条记录"],
      ["/learn", "bulb", "问 AI 学习中心", "学会怎么问"],
      ["/log", "shield", "合规记录", "只保存类别和时间"],
      ["/settings", "gear", "设置", "字号、深色模式、本机数据"]
    ].filter(Boolean);
    return {
      html: `<div class="me-head"><span class="ava">${esc(u.surname)}</span><div class="grow"><h1 style="font-size:1.375rem">${esc(u.surname)}师傅</h1><p class="small muted">${esc(u.company)} · 当前身份：<b style="color:var(--pri)">${ROLES[u.role]}</b></p></div></div>
        <section class="card"><h3 style="font-size:1rem">切换角色</h3><p class="xs faint">一个账号可以有多个角色，切换后“干活”和“师徒”展示对应内容。</p>
          <div class="roles mt12">${u.roles.map(r => `<button class="chip ${r === u.role ? "on" : ""}" data-role="${r}">${ROLES[r]}</button>`).join("")}</div></section>
        <div class="list mt12">${menu.map(([h, i, t, s]) => `<button class="li" data-go="${h}"><span class="ic">${ic(i, 20)}</span><span class="grow"><b>${t}</b><small>${esc(s)}</small></span>${ic("right", 20)}</button>`).join("")}</div>
        <p class="sys mt12">${sys}</p>
        <p class="xs faint center mt16">匠链 V0.1 · 移动端 MVP · 数据均为演示数据</p>`,
      mount() { $$("[data-role]").forEach(b => b.onclick = () => { S.user.role = b.dataset.role; save("user"); toast("已切换为" + ROLES[b.dataset.role]); render(); }); }
    };
  }
  function pHistory() {
    return { html: top("我的提问") + (S.history.length ? `<div class="list">${S.history.map(h => `<button class="li" data-go="/answer/${h.id}"><span class="ic">${ic("msg", 20)}</span><span class="grow"><b>${esc(h.a.agentName)}</b><small>${esc(h.q.slice(0, 40))}${h.q.length > 40 ? "…" : ""}</small><small>${fmt(h.t)}</small></span>${ic("right", 20)}</button>`).join("")}</div><p class="xs faint mt12">列表里是脱敏后的问题；打开答案时用本机对照表还原。</p>` : '<p class="empty">还没有提问记录</p>') };
  }

  /* P16 问 AI 学习中心 */
  function pLearn() {
    const els = [["角色", "说清楚你是谁", "我是锻工 / 班组长 / 新员工"], ["背景", "设备、材料、现象", "3号锻压机锻 TC4，表面横向裂纹"], ["目标", "想要什么结果", "想知道原因和现场怎么处理"], ["限制", "安全、交期、标准", "不能停线超过 2 小时"], ["格式", "怎么回答你最方便", "分步骤，不超过 5 条"]];
    const avg = S.history.length ? "已提问 " + S.history.length + " 次" : "还没有提问";
    return {
      html: top("问 AI 学习中心") + `<section class="card"><h2 style="font-size:1.25rem">好问题 = 五要素</h2><p class="muted small mt8">智能体只看得到你写的字。把这五样说清楚，答案就准。${avg}。</p></section>
        <div class="list mt12">${els.map(([t, d, e], i) => `<div class="li"><span class="ic" style="font-weight:800">${i + 1}</span><span class="grow"><b>${t} · ${d}</b><small>例：${e}</small></span></div>`).join("")}</div>
        <div class="sec-h"><h2>改写挑战</h2></div>
        <section class="card"><p class="small muted">把这句大白话改得更清楚：</p><p class="mt8"><b>“机器又报警了，咋整”</b></p><textarea class="ta mt12" id="try" rows="3" placeholder="写下你的问法"></textarea><button class="btn pri mt12" id="score">打分</button><div id="res"></div></section>`,
      mount() {
        $("#score").onclick = () => {
          const t = $("#try").value.trim(); if (!t) return toast("先写一句");
          const c = R.coach(t, { role: role() });
          $("#res").innerHTML = `<div class="tip">${ic("bulb", 20)}<span>清晰度 <b>${c.scoreBefore}</b> 分。${c.elements.filter(e => !e.had).length ? "还可以补充：" + c.elements.filter(e => !e.had).map(e => e.label).join("、") + "。" : "五要素齐全，很棒！"}${esc(c.tip)}</span></div>`;
        };
      }
    };
  }

  /* P17 合规记录 */
  function pLog() {
    const cnt = l => S.log.filter(x => x.level === l).length;
    const TAG = { public: "pub", internal: "int", sensitive: "int", secret: "net" };
    return {
      html: top("合规记录") + `<div class="stats">${["public", "sensitive", "secret"].map(l => `<div><b>${l === "sensitive" ? cnt("sensitive") + cnt("internal") : cnt(l)}</b><small>${l === "public" ? "公开" : l === "sensitive" ? "内部/敏感" : "涉密拦截"}</small></div>`).join("")}</div>
        <p class="xs faint mt8">${ic("lock", 14)} 合规记录只保存密级、命中类别和时间，不含原文。</p>
        <div class="list mt12">${S.log.slice(0, 100).map(x => `<div class="li"><span class="tag ${TAG[x.level]}">${R.LEVEL_INFO[x.level].label}</span><span class="grow"><b class="small">${esc((x.cats || []).join("、") || "未命中规则")}</b><small>${fmt(x.t)}</small></span></div>`).join("") || '<p class="empty">还没有记录</p>'}</div>
        ${can("admin") && S.log.length ? `<button class="btn sec mt12" id="exp">导出 CSV</button>` : ""}`,
      mount() {
        const e = $("#exp"); if (e) e.onclick = () => {
          const csv = "﻿时间,密级,命中类别\n" + S.log.map(x => `${new Date(x.t).toLocaleString("zh-CN")},${R.LEVEL_INFO[x.level].label},"${(x.cats || []).join("、")}"`).join("\n");
          const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "匠链合规记录.csv"; a.click();
        };
      }
    };
  }

  /* P18 设置 */
  function pSettings() {
    const st = S.settings;
    return {
      html: top("设置") + `<section class="card"><h3 style="font-size:1rem;margin-bottom:10px">字号</h3><div class="seg" id="fs">${[["m", "标准"], ["l", "大"], ["xl", "特大"]].map(([k, t]) => `<button class="${st.font === k ? "on" : ""}" data-f="${k}">${t}</button>`).join("")}</div></section>
        <div class="list mt12">
          <button class="li" id="dark"><span class="ic">${ic("info", 20)}</span><span class="grow"><b>深色模式</b><small>车间光线暗时更舒服</small></span><span class="switch ${st.dark ? "on" : ""}" role="switch" aria-checked="${!!st.dark}"></span></button>
          <button class="li" id="guide"><span class="ic">${ic("bulb", 20)}</span><span class="grow"><b>重新看问法引导</b><small>下次进入“问得更好”时显示</small></span></button>
          <button class="li" id="clear"><span class="ic" style="color:var(--bad);background:var(--bad-50)">${ic("trash", 20)}</span><span class="grow"><b>清除本机数据</b><small>包括脱敏对照表、提问记录、合规记录</small></span></button>
        </div>
        <section class="card mt12 small muted"><b style="color:var(--text)">关于隐私</b><p class="mt8">原文和脱敏对照表只保存在这台手机上（IndexedDB），发往服务器的只有脱敏后的文字；答案回来后在本机还原。业务智能体只接受带“合规票据”的请求。</p></section>`,
      mount() {
        $$("#fs button").forEach(b => b.onclick = () => { st.font = b.dataset.f; document.documentElement.dataset.font = st.font; save("settings"); render(); });
        $("#dark").onclick = () => { st.dark = !st.dark; document.documentElement.dataset.theme = st.dark ? "dark" : "light"; save("settings"); render(); };
        $("#guide").onclick = () => { st.guideSeen = false; save("settings"); toast("下次会显示引导"); };
        $("#clear").onclick = () => sheet(`<h3>清除本机数据？</h3><p class="muted">会删除本机的脱敏对照表、提问记录、合规记录、练习进度和设置，无法恢复。</p><div class="btns mt16"><button class="btn sec" id="no">取消</button><button class="btn danger" id="yes">清除</button></div>`, el => {
          $("#no", el).onclick = closeSheet;
          $("#yes", el).onclick = async () => { Object.keys(localStorage).filter(k => k.startsWith("jl.")).forEach(k => localStorage.removeItem(k)); await idb.clear(); location.hash = "/home"; location.reload(); };
        });
      }
    };
  }

  /* 启动 */
  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("./sw.js").catch(() => {});
  render();
  setTimeout(flushQueue, 1500);
})();
