/* Level 7 offline shell: the page, styles, fonts, photos and QR stay readable on weak venue signal.
   Live data (RSVPs, chat) always comes from Firebase; this worker only touches same-origin GET requests. */
const CACHE = "l7-v25";
const SHELL = [
  "./", "style.css?v=19", "app.js?v=19",
  "fonts/inter-tight.woff2", "fonts/inter-tight-italic.woff2", "fonts/instrument-serif.woff2",
  "img/p-kyle-1000.webp", "img/p-thuhtet-1000.webp", "img/p-seint-1000.webp",
  "img/qr-kyle-duitnow.png?v=2", "img/qr-kyle-duitnow.svg?v=2",
  "favicon.svg?v=8", "icon-192.png?v=8", "manifest.webmanifest?v=12", "level7-birthday.ics"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith("l7-") && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Pages: network first so updates arrive at once; fall back to the cached page offline.
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put("./", copy)); return res; })
        .catch(() => caches.match("./"))
    );
    return;
  }

  // Everything else: serve from cache, refresh in the background.
  e.respondWith(
    caches.match(req).then(hit => {
      const fresh = fetch(req).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => hit);
      return hit || fresh;
    })
  );
});

/* tapping a notification brings the invite page back (or opens it) */
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    const open = list.find(c => new URL(c.url).origin === self.location.origin);
    return open ? open.focus() : self.clients.openWindow("./");
  }));
});
