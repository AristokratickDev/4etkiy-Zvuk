const key = "pulse-1798828308367";
self.oninstall = (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(key);
      const files = ["./","./app-icons.webmanifest","./app-v61.webmanifest","./app.webmanifest","./apple-touch-icon-180x180-precomposed.png","./apple-touch-icon-180x180.png","./apple-touch-icon-precomposed.png","./apple-touch-icon.png","./car-180.png","./car-192.png","./car-512.png","./crew-v61.png","./crew.webp","./empty.webp","./favicon.ico","./index.html","./install.html","./lada.jpg","./samara.webp","./side.webp","./street-180.png","./street-192.png","./street-512.png","./trees.webp","./yard.jpg","./zvuk-v61-180.png","./zvuk-v61-192.png","./zvuk-v61-512.png","./assets/AbstractID3Parser-PDJRXE0Y.js","./assets/AiffParser-0XJ4psQv.js","./assets/AsfParser-Dcp3vezk.js","./assets/DsdiffParser-CFDILmNP.js","./assets/DsfParser-BK_Aa7gP.js","./assets/FlacParser-ZcaYWul4.js","./assets/ID3v2Parser-CF3Gj003.js","./assets/MP4Parser-BeMMnuHQ.js","./assets/MatroskaParser-B06PqbFC.js","./assets/MpegParser-BOBTpai1.js","./assets/MusepackParser-CycOQmpL.js","./assets/OggParser-Lc2Wigaa.js","./assets/WavPackParser-DNt9eeov.js","./assets/WaveParser-dE0wjVPA.js","./assets/index-CXXajIcc.css","./assets/index-D5e1ZfZV.js","./music/22ac46a3282d.mp3","./music/3eeb73fdee82.mp3","./music/4e3e50ca7585.mp3","./music/6b250604f201.mp3","./music/6e84286d57bf.mp3","./music/772b473b0cb5.mp3","./music/7fe686435217.mp3","./music/8dcdd6ba1e3f.m4a","./music/9a1f9e0465de.mp3","./music/a56597a42016.mp3","./music/be512fc80f5c.mp3","./music/c5d6b637ef88.mp3","./music/d60fac665759.mp3","./music/e0d267efb5f8.mp3","./music/ef229cde8a5c.mp3"];
      const music = files.filter(path=>path.startsWith("./music/"));
      await cache.addAll(files.filter(path=>!music.includes(path)).map(path =>
        new Request(new URL(path,self.registration.scope), {cache:"reload"})));
      // Audio filenames are content hashes. Reuse intact files on upgrade.
      for(const path of music){
        const url = new URL(path,self.registration.scope).href;
        const existing=await caches.match(url);
        if(existing?.status===200) await cache.put(url,existing);
        else await cache.add(url);
      }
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
      if (
        req.mode === "navigate" &&
        new URL(req.url).pathname === new URL(self.registration.scope).pathname
      )
        return (await cache.match(self.registration.scope)) || fetch(req);
      const response = await cache.match(req.url);
      if (!response) return fetch(req);
      const range = req.headers.get("range");
      if (
        !range ||
        !req.url.startsWith(new URL("./music/", self.registration.scope).href)
      )
        return response;
      const blob = await response.blob(),
        size = blob.size;
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (!match) return response;
      const start = match[1]
        ? Number(match[1])
        : Math.max(0, size - Number(match[2]));
      const end =
        match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
      if (start > end)
        return new Response(null, {
          status: 416,
          headers: { "Content-Range": "bytes */" + size },
        });
      return new Response(blob.slice(start, end + 1), {
        status: 206,
        headers: {
          "Accept-Ranges": "bytes",
          "Content-Range": "bytes " + start + "-" + end + "/" + size,
          "Content-Length": String(end - start + 1),
          "Content-Type": req.url.endsWith(".m4a") ? "audio/mp4" : "audio/mpeg",
        },
      });
    })(),
  );
};
