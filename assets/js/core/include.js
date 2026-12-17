/* =========================================================
   INCLUDE.JS
   1. Memuat components/header.html & components/footer.html
   2. Menu mobile, dropdown (klik + hover desktop), tombol Esc
   3. Penanda halaman aktif (aria-current + .is-active)
   4. Menyimpan tinggi header ke CSS variable (--header-h)

   Event yang dikirim (didengar motion-system.js):
   - "components:ready"  → header & footer sudah masuk ke DOM
   - "menu:toggle"       → {detail:{open:boolean}} drawer mobile
   - "dropdown:open"     → dikirim dari elemen .app-dropdown
========================================================= */

(function () {
  "use strict";

  /* Halaman turunan → menu induk yang harus ditandai aktif */
  var PARENT_PAGE = {
    "detail-berita.html": "berita.html",
    "galeri_lengkap.html": "galeri.html",
    "video_lengkap.html": "galeri.html",
    "program-kerja-osis.html": "kesiswaan.html",
    "lihat_program.html": "kesiswaan.html",
    "berita_kesiswaan copy 3.html": "berita.html"
  };

  function loadComponent(id, url) {
    var el = document.getElementById(id);
    if (!el) return Promise.resolve(false);

    return fetch(url)
      .then(function (res) {
        if (!res.ok) throw new Error(res.status);
        return res.text();
      })
      .then(function (html) {
        el.innerHTML = html;
        return true;
      })
      .catch(function (err) {
        console.error("Gagal memuat " + url, err);
        return false;
      });
  }

  /* ---------- Halaman aktif ---------- */

  function currentFile() {
    var f = decodeURIComponent(location.pathname.split("/").pop() || "");
    if (!f) f = "index.html";
    return PARENT_PAGE[f] || f;
  }

  function markActive(root) {
    var file = currentFile();

    root.querySelectorAll(".app-menu a[href]").forEach(function (a) {
      var href = (a.getAttribute("href") || "").split("#")[0].split("?")[0];
      if (!href || a.classList.contains("app-btn")) return;

      if (href === file) {
        a.classList.add("is-active");
        a.setAttribute("aria-current", "page");

        var dd = a.closest(".app-dropdown");
        if (dd) dd.classList.add("is-active");
      }
    });
  }

  /* ---------- Header ---------- */

  function initHeader() {
    var header    = document.querySelector(".app-header");
    var topbar    = document.querySelector(".app-topbar");
    var toggle    = document.querySelector(".app-toggle");
    var menu      = document.querySelector(".app-menu");
    var dropdowns = Array.prototype.slice.call(document.querySelectorAll(".app-dropdown"));
    if (!header) return;

    markActive(header);

    /* Tinggi header & top bar → CSS variable (ResizeObserver, tanpa listener resize ganda) */
    function setHeights() {
      var root = document.documentElement.style;
      root.setProperty("--header-h", header.offsetHeight + "px");
      if (topbar) root.setProperty("--topbar-h", topbar.offsetHeight + "px");
    }
    setHeights();
    if ("ResizeObserver" in window) {
      new ResizeObserver(setHeights).observe(header);
    } else {
      window.addEventListener("resize", setHeights);
    }

    var isDesktop = function () { return window.innerWidth > 992; };

    /* ---------- Helper ---------- */

    function setDropdown(drop, open) {
      var btn = drop.querySelector(".app-dropbtn");
      var was = drop.classList.contains("active");
      drop.classList.toggle("active", open);
      if (btn) btn.setAttribute("aria-expanded", String(open));
      if (open && !was) drop.dispatchEvent(new CustomEvent("dropdown:open", { bubbles: true }));
    }

    function closeDropdowns(except) {
      dropdowns.forEach(function (d) { if (d !== except) setDropdown(d, false); });
    }

    function setMenu(open) {
      if (!menu || !toggle) return;
      var was = menu.classList.contains("active");
      menu.classList.toggle("active", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");

      var icon = toggle.querySelector("i");
      if (icon) {
        icon.classList.toggle("fa-bars", !open);
        icon.classList.toggle("fa-xmark", open);
      }
      if (!open) closeDropdowns();
      if (open !== was) {
        document.dispatchEvent(new CustomEvent("menu:toggle", { detail: { open: open } }));
      }
    }

    /* ---------- Hamburger ---------- */

    if (toggle && menu) {
      toggle.addEventListener("click", function (e) {
        e.stopPropagation();
        setMenu(!menu.classList.contains("active"));
      });
    }

    /* ---------- Dropdown ---------- */

    dropdowns.forEach(function (drop) {
      var btn = drop.querySelector(".app-dropbtn");
      if (!btn) return;
      var timer = null;

      btn.setAttribute("aria-expanded", "false");

      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        var open = !drop.classList.contains("active");
        closeDropdowns(drop);
        setDropdown(drop, open);
      });

      /* Hover membuka dropdown hanya di desktop dengan mouse */
      drop.addEventListener("pointerenter", function (e) {
        if (e.pointerType !== "mouse" || !isDesktop()) return;
        clearTimeout(timer);
        closeDropdowns(drop);
        setDropdown(drop, true);
      });
      drop.addEventListener("pointerleave", function (e) {
        if (e.pointerType !== "mouse" || !isDesktop()) return;
        clearTimeout(timer);
        timer = setTimeout(function () { setDropdown(drop, false); }, 160);
      });
    });

    /* ---------- Klik link di menu → tutup ---------- */

    if (menu) {
      menu.addEventListener("click", function (e) {
        if (e.target.closest("a")) {
          closeDropdowns();
          setMenu(false);
        }
      });
    }

    /* ---------- Klik di luar → tutup (satu listener untuk semua) ---------- */

    document.addEventListener("click", function (e) {
      if (!e.target.closest(".app-dropdown")) closeDropdowns();
      if (!e.target.closest(".app-menu") && !e.target.closest(".app-toggle")) setMenu(false);
    });

    /* ---------- Esc → tutup & kembalikan fokus ---------- */

    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      var openMenu = menu && menu.classList.contains("active");
      closeDropdowns();
      setMenu(false);
      if (openMenu && toggle) toggle.focus();
    });

    /* ---------- Layar kembali lebar → reset ---------- */

    var lastDesktop = isDesktop();
    window.addEventListener("resize", function () {
      var now = isDesktop();
      if (now !== lastDesktop) {
        lastDesktop = now;
        if (now) { closeDropdowns(); setMenu(false); }
      }
    });
  }

  /* ---------- Jalankan ---------- */

  var ready = Promise.all([
    loadComponent("header", "./components/header.html").then(function (ok) {
      if (ok) initHeader();
      return ok;
    }),
    loadComponent("footer", "./components/footer.html")
  ]).then(function () {
    document.documentElement.classList.add("components-ready");
    document.dispatchEvent(new CustomEvent("components:ready"));

    /* fitur tambahan dimuat setelah header/footer siap (tidak memblokir tampilan awal) */
    ["./a11y.js", "./search.js", "./yt-lite.js", "./pwa.js"].forEach(function (m) {
      import(m).catch(function (e) { console.warn("Gagal memuat " + m, e); });
    });
  });

  window.SiteComponents = { ready: ready };
})();
