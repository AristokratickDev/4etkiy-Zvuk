const key = "pulse-1798783012340";
self.oninstall = (e) =>
  e.waitUntil(caches.open(key).then((c) => c.addAll(["./","./180.png","./192.png","./512.png","./app.webmanifest","./index.html","./night.jpg","./assets/index-BHvGCFj4.js","./assets/index-BmkOVXnD.css"])));
self.onactivate = (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith("pulse-") && k !== key) await caches.delete(k);
      await clients.claim();
    })(),
  );
self.onfetch = (e) => {
  const url = new URL(e.request.url);
  if (
    e.request.method === "GET" &&
    url.href.startsWith(self.registration.scope)
  )
    e.respondWith(
      caches
        .open(key)
        .then(
          async (c) =>
            (await c.match(e.request, { ignoreSearch: true })) ||
            fetch(e.request),
        ),
    );
};
