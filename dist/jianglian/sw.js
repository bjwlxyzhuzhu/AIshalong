/* 匠链 PWA：缓存页面外壳，离线时也能打开；接口请求一律不缓存 */
const CACHE = "jianglian-v3";
const SHELL = ["./", "./index.html", "./app.css", "./app.js", "./rules.js", "./data.js", "./icon.svg", "./manifest.webmanifest", "./fonts/barlow-condensed-600.woff2", "./fonts/barlow-condensed-700.woff2"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api/")) return;
  // 先走网络，失败用缓存：保证更新及时，离线也能打开
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match("./index.html"))));
});
