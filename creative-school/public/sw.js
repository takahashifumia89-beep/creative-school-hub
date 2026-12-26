const offlinePage = "/offline.html";
const shellCache = "creative-school-offline-v1";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(shellCache).then((cache) => cache.add(offlinePage)),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter(
            (name) =>
              name.startsWith("creative-school-offline-") &&
              name !== shellCache,
          )
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (
    request.method !== "GET" ||
    request.mode !== "navigate" ||
    request.destination !== "document" ||
    url.origin !== self.location.origin ||
    url.pathname.startsWith("/api/")
  )
    return;

  // Only the public offline notice is cached. Sessions, drafts and API data stay online.
  event.respondWith(fetch(request).catch(async () => {
    const notice = await caches.match(offlinePage, { cacheName: shellCache });
    if (!notice) return Response.error();
    // Static hosting can redirect /offline.html to a clean URL.
    return new Response(notice.body, { headers: notice.headers });
  }));
});
