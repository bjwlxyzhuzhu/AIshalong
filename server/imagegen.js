/* AI 批量生图工具（/imagegen/）的转发接口，挂在 /api/imagegen
 *
 * - 图片接口地址固定为 TokenOne 中转站，前端不能改，避免被当成任意转发器使用。
 * - API Key 由使用者自己在页面填写，随请求原样转给中转站；服务端不记录、不保存。
 * - 浏览器不能直接跨域访问中转站，所以由本站同源转发。
 */
"use strict";

const UPSTREAM = process.env.IMAGEGEN_UPSTREAM || "https://token.agentone.work/v1"; // 仅供本地测试覆盖
const MODELS = [
  "gpt-image-2.5-sunburst", "gpt-image-2.5-flare",
  "gpt-image-2.5-sunburst-2k", "gpt-image-2.5-flare-2k", "gpt-image-2-2k",
  "gpt-image-2.5-sunburst-4k", "gpt-image-2.5-flare-4k", "gpt-image-2-4k"
];
const SIZES = ["1536x1024", "1024x1024", "1024x1536", "auto", ""];

module.exports = function mountImagegen(app, deps) {
  const { express, limited, clientIp } = deps;
  const json = express.json({ limit: "64kb" });

  app.get("/api/imagegen/config", (req, res) => res.json({ upstream: UPSTREAM.replace(/\/v1$/, ""), models: MODELS, sizes: SIZES.filter(Boolean) }));

  app.post("/api/imagegen/generate", json, async (req, res) => {
    const ip = clientIp(req);
    if (limited("imagegen:" + ip, 40, 10 * 60e3)) return res.status(429).json({ error: { message: "请求太频繁，请过几分钟再试。" } });
    const auth = String(req.headers.authorization || "");
    if (!/^Bearer\s+\S{8,}$/.test(auth)) return res.status(400).json({ error: { message: "请先填写自己的 API Key。" } });
    const b = req.body || {};
    const model = MODELS.includes(b.model) ? b.model : null;
    const prompt = typeof b.prompt === "string" ? b.prompt.trim().slice(0, 8000) : "";
    if (!model) return res.status(400).json({ error: { message: "不支持的模型。" } });
    if (!prompt) return res.status(400).json({ error: { message: "提示词为空。" } });
    const body = { model, prompt, n: 1 };
    if (SIZES.includes(b.size) && b.size) body.size = b.size;
    try {
      const r = await fetch(UPSTREAM + "/images/generations", {
        method: "POST", signal: AbortSignal.timeout(300000),
        headers: { "Content-Type": "application/json", Authorization: auth },
        body: JSON.stringify(body)
      });
      const buf = Buffer.from(await r.arrayBuffer());
      res.status(r.status).type(r.headers.get("content-type") || "application/json").send(buf);
    } catch (e) {
      const timeout = e && (e.name === "TimeoutError" || e.name === "AbortError");
      res.status(timeout ? 504 : 502).json({ error: { message: timeout ? "中转站超过 5 分钟没有返回，请稍后刷新重试。" : "连接中转站失败，请稍后刷新重试。" } });
    }
  });

  /* 接口只返回图片链接时，由本站代为下载（只允许 https 公网地址） */
  app.get("/api/imagegen/fetch", async (req, res) => {
    const ip = clientIp(req);
    if (limited("imagegen-fetch:" + ip, 120, 10 * 60e3)) return res.status(429).end();
    let u; try { u = new URL(String(req.query.url || "")); } catch { return res.status(400).end(); }
    if (u.protocol !== "https:" || /^(localhost|\d+\.\d+\.\d+\.\d+|\[.*\])$/i.test(u.hostname) || /\.(local|internal)$/i.test(u.hostname)) return res.status(400).end();
    try {
      const r = await fetch(u, { signal: AbortSignal.timeout(120000), redirect: "follow" });
      const type = r.headers.get("content-type") || "";
      if (!r.ok || !/^image\//.test(type)) return res.status(502).end();
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length > 40 * 1024 * 1024) return res.status(413).end();
      res.type(type).send(buf);
    } catch { res.status(502).end(); }
  });
};
