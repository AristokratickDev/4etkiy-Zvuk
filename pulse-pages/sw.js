const key = "pulse-1798785351295";
self.oninstall = (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(key);
      await cache.addAll(
        ["./","./app.webmanifest","./car-180.png","./car-192.png","./car-512.png","./index.html","./lada.jpg","./street-180.png","./street-192.png","./street-512.png","./yard.jpg","./assets/index-BIdNRSk8.js","./assets/index-CtP628XX.css"].map(
          (path) =>
            new Request(new URL(path, self.registration.scope), {
              cache: "reload",
            }),
        ),
      );
      await self.skipWaiting();
    })(),
  );
self.onactivate = (event) =>
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name !== key && /^pulse-\d+$/.test(name)) {
          const cache = await caches.open(name);
          if (await cache.match(self.registration.scope))
            await caches.delete(name);
        }
      }
      await self.clients.claim();
    })(),
  );
self.onfetch = (event) => {
  const req = event.request;
  if (req.method !== "GET" || !req.url.startsWith(self.registration.scope))
    return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(key);
      if (req.mode === "navigate") {
        try {
          const response = await fetch(req, { cache: "no-store" });
          if (response.ok) return response;
        } catch {}
        return (await cache.match(self.registration.scope)) || Response.error();
      }
      return (await cache.match(req)) || fetch(req);
    })(),
  );
};
