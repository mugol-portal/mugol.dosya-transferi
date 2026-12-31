// Hiçbir şeyi önbelleğe almaz; eski sürümün kayıtlarını siler
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys())
    if (k.startsWith("mugol-transfer-")) await caches.delete(k);
  await clients.claim();
})()));
