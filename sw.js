// Önce internetten alır, internet yoksa kayıtlı kopyayı kullanır
const AD = "mugol-transfer-v1";
const DOSYALAR = ["./", "index.html", "manifest.json", "logo.png", "icon-192.png"];
const KUTUPHANELER = ["https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js", "https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js", "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"];

self.addEventListener("install", e => e.waitUntil((async () => {
  const c = await caches.open(AD);
  await c.addAll(DOSYALAR);
  await Promise.allSettled(KUTUPHANELER.map(async u => c.put(u, await fetch(u, {mode: "no-cors"}))));
  await self.skipWaiting();
})()));

self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys())
    if (k.startsWith("mugol-transfer-") && k !== AD) await caches.delete(k);
  await clients.claim();
})()));

self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || (u.origin !== location.origin && !KUTUPHANELER.includes(u.href))) return;
  e.respondWith((async () => {
    const c = await caches.open(AD);
    try {
      const y = await fetch(e.request);
      if (y.ok || y.type === "opaque") c.put(e.request, y.clone());
      return y;
    } catch {
      return (await c.match(e.request, {ignoreSearch: true})) || Response.error();
    }
  })());
});
