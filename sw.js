// Offline support: cache the app shell, serve from cache, refresh in the background.
const CACHE = "tarot-v4";
const FILES = ["./", "index.html", "styles.css", "data.js", "app.js", "manifest.json",
  "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png",
  "cards/C1.jpg", "cards/C10.jpg", "cards/C2.jpg", "cards/C3.jpg", "cards/C4.jpg", "cards/C5.jpg", "cards/C6.jpg", "cards/C7.jpg", "cards/C8.jpg", "cards/C9.jpg", "cards/CKi.jpg", "cards/CKn.jpg", "cards/CPa.jpg", "cards/CQu.jpg", "cards/M0.jpg", "cards/M1.jpg", "cards/M10.jpg", "cards/M11.jpg", "cards/M12.jpg", "cards/M13.jpg", "cards/M14.jpg", "cards/M15.jpg", "cards/M16.jpg", "cards/M17.jpg", "cards/M18.jpg", "cards/M19.jpg", "cards/M2.jpg", "cards/M20.jpg", "cards/M21.jpg", "cards/M3.jpg", "cards/M4.jpg", "cards/M5.jpg", "cards/M6.jpg", "cards/M7.jpg", "cards/M8.jpg", "cards/M9.jpg", "cards/P1.jpg", "cards/P10.jpg", "cards/P2.jpg", "cards/P3.jpg", "cards/P4.jpg", "cards/P5.jpg", "cards/P6.jpg", "cards/P7.jpg", "cards/P8.jpg", "cards/P9.jpg", "cards/PKi.jpg", "cards/PKn.jpg", "cards/PPa.jpg", "cards/PQu.jpg", "cards/S1.jpg", "cards/S10.jpg", "cards/S2.jpg", "cards/S3.jpg", "cards/S4.jpg", "cards/S5.jpg", "cards/S6.jpg", "cards/S7.jpg", "cards/S8.jpg", "cards/S9.jpg", "cards/SKi.jpg", "cards/SKn.jpg", "cards/SPa.jpg", "cards/SQu.jpg", "cards/W1.jpg", "cards/W10.jpg", "cards/W2.jpg", "cards/W3.jpg", "cards/W4.jpg", "cards/W5.jpg", "cards/W6.jpg", "cards/W7.jpg", "cards/W8.jpg", "cards/W9.jpg", "cards/WKi.jpg", "cards/WKn.jpg", "cards/WPa.jpg", "cards/WQu.jpg"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => {
    const net = fetch(e.request).then((res) => {
      if (res.ok && new URL(e.request.url).origin === location.origin) caches.open(CACHE).then((c) => c.put(e.request, res.clone()));
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
