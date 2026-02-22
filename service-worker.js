const CACHE_NAME = "freshfarm-dynamic-cache";

self.addEventListener("install", event => {
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", event => {

  // تجاهل أي طلب مش GET
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request)
      .then(response => {

        // خزّن أي طلب ناجح (بما فيهم Google Sheet API)
        const responseClone = response.clone();
        caches.open(CACHE_NAME).then(cache => {
          cache.put(event.request, responseClone);
        });

        return response;

      })
      .catch(() => {
        // لو مفيش إنترنت → رجّع من الكاش
        return caches.match(event.request);
      })
  );
});