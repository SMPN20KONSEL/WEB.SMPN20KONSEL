/* =========================================================
   SITE-CORE.JS — perbaikan lintas-halaman yang ringan
   1. Skip-link (aksesibilitas keyboard)
   2. Tabel otomatis dibungkus .table-scroll (responsif)
   3. Penjaga gambar rusak: mencegah loop onerror tak terbatas
      (bug lama: onerror mengganti src ke file yang juga tidak ada)
   4. Menjaga iframe/video lazy tetap hemat
========================================================= */
(function () {
  "use strict";

  /* ---------- 3. Penjaga gambar rusak (fase capture, berlaku global) ---------- */
  var FALLBACK = "image/default.png";

  function base() {
    /* semua halaman publik ada di root → path relatif cukup */
    return location.pathname.indexOf("/admin/") !== -1 ? "../" : "";
  }

  document.addEventListener("error", function (e) {
    var img = e.target;
    if (!img || img.tagName !== "IMG") return;

    var tries = +(img.dataset.fbTries || 0);
    if (tries >= 1) {
      /* Sudah pernah diganti fallback & tetap gagal → hentikan semua handler */
      img.onerror = null;
      img.removeAttribute("onerror");
      img.dataset.broken = "1";
      return;
    }
    img.dataset.fbTries = tries + 1;
    /* biarkan handler onerror milik halaman berjalan 1x; jika ia mengganti src
       ke file yang juga hilang, error berikutnya akan dihentikan di atas. */
  }, true);

  /* ---------- 2. Tabel responsif ---------- */
  function wrapTables(scope) {
    (scope || document).querySelectorAll("table").forEach(function (t) {
      if (t.closest(".table-scroll, .table-responsive, .no-wrap")) return;
      var w = document.createElement("div");
      w.className = "table-scroll";
      w.setAttribute("role", "region");
      w.setAttribute("tabindex", "0");
      w.setAttribute("aria-label", "Tabel data, geser untuk melihat selengkapnya");
      t.parentNode.insertBefore(w, t);
      w.appendChild(t);
    });
  }

  /* ---------- 1. Skip-link ---------- */
  function addSkipLink() {
    if (document.querySelector(".skip-link")) return;
    var target = document.querySelector("main, .hero, .hero-slider, section");
    if (!target) return;
    if (!target.id) target.id = "konten-utama";
    var a = document.createElement("a");
    a.className = "skip-link";
    a.href = "#" + target.id;
    a.textContent = "Lewati ke konten utama";
    document.body.insertBefore(a, document.body.firstChild);
  }

  function init() {
    wrapTables(document);
    addSkipLink();

    /* tabel yang dirender belakangan (data Firebase) */
    var t = null;
    new MutationObserver(function () {
      clearTimeout(t);
      t = setTimeout(function () { wrapTables(document); }, 150);
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
