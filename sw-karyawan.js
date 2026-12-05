const CACHE_NAME = "gwk-karyawan-v1";
const ASSETS_TO_CACHE = [
  "./",
  "./index.html",
  "./manifest-karyawan.json",
  "./modGWK.jpg",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE).catch(() => {});
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.hostname.includes("script.google.com")) return;

  event.respondWith(
    fetch(req)
      .then((networkRes) => {
        if (networkRes && networkRes.status === 200) {
          const copyRes = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copyRes));
        }
        return networkRes;
      })
      .catch(() => caches.match(req))
  );
});
