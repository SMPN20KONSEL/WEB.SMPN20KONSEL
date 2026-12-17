/* Service worker sederhana — HANYA aset statis same-origin.
   - Permintaan ke domain lain (Firebase/Firestore/gstatic, CDN, YouTube) TIDAK disentuh.
   - HTML/JS/CSS: jaringan dulu, cadangan dari cache saat offline (tidak pernah memakai versi usang saat online).
   - Gambar, font, vendor: cache dulu (jarang berubah).
   Naikkan VERSI untuk membersihkan cache lama. */
const VERSI = "s20-v1";
const INTI = ["./", "./index.html", "./assets/css/base/tokens.css", "./assets/css/base/fonts.css",
  "./assets/css/base/design-system.css", "./assets/fonts/poppins-latin-400-normal.woff2",
  "./assets/fonts/poppins-latin-600-normal.woff2", "./image/logo.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSI).then((c) => c.addAll(INTI)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSI).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;                         // jangan sentuh Firebase/CDN
  if (url.pathname.includes("/admin/")) return;                       // admin selalu langsung ke jaringan
  const statis = /\.(png|jpe?g|webp|gif|svg|woff2?|mp3|ico)$/i.test(url.pathname) || url.pathname.includes("/assets/vendor/");
  if (statis) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSI).then((c) => c.put(req, copy)); }
      return res;
    })));
    return;
  }
  e.respondWith(fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(VERSI).then((c) => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req).then((hit) => hit || caches.match("./index.html"))));
});
