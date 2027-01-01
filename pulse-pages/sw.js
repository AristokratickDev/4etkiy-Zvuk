const key = "pulse-1798783612474";
self.oninstall = (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(key);
      await cache.addAll(
        ["./","./180.png","./192.png","./512.png","./app.webmanifest","./index.html","./night.jpg","./assets/index-BHvGCFj4.js","./assets/index-BmkOVXnD.css"].map(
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
