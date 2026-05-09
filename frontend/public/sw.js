/* eslint-disable no-restricted-globals */
const CACHE_NAME = "mirchi-v1";
const URLS = ["/", "/manifest.json"];

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(URLS)));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  // Skip non-GET, API and chrome-extension requests
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.pathname.startsWith("/api/")) return;
  e.respondWith(
    caches.match(e.request).then((cached) => {
      if (cached) return cached;
      return fetch(e.request).then((res) => {
        if (res.status === 200 && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, copy));
        }
        return res;
      }).catch(() => cached);
    })
  );
});

// Push notifications stub
self.addEventListener("push", (e) => {
  const data = e.data ? e.data.json() : { title: "MIRCHI", body: "New drop alert" };
  e.waitUntil(
    self.registration.showNotification(data.title || "MIRCHI", {
      body: data.body || "Check the latest from MIRCHI",
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      tag: "mirchi-drop",
    })
  );
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.openWindow("/"));
});
