/* core/pwa.js — daftarkan service worker (hanya aset statis; tidak pernah menyentuh Firestore). */
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
  navigator.serviceWorker.register(new URL("../../../sw.js", import.meta.url).href).catch(function () { /* abaikan */ });
}
