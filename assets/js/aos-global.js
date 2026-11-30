/* =========================================================
   AOS-GLOBAL.JS  —  SHIM KOMPATIBILITAS
   Library AOS sudah DIHAPUS. Seluruh animasi kini ditangani
   oleh GSAP di motion-system.js (satu sistem animasi saja).

   File ini hanya menjaga agar kode lama yang masih memanggil
   AOS.init(), AOS.refresh(), AOS.refreshHard() atau
   window.refreshAOS() tidak error. Atribut data-aos pada HTML
   tetap dikenali motion-system.js.
========================================================= */
(function () {
  "use strict";
  function refresh() {
    if (window.SiteMotion && window.SiteMotion.refresh) window.SiteMotion.refresh();
  }
  function scan() {
    if (window.SiteMotion && window.SiteMotion.scan) window.SiteMotion.scan(document);
  }
  window.AOS = {
    init: function () {},
    refresh: function () { scan(); refresh(); },
    refreshHard: function () { scan(); refresh(); }
  };
  window.refreshAOS = window.AOS.refresh;
})();
