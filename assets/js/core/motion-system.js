/* =========================================================
   MOTION SYSTEM — SMPN 20 Konawe Selatan
   Satu-satunya tempat animasi & smooth scroll di seluruh situs.

   Pembagian tugas (tidak saling tumpang tindih):
   ┌ Lenis   → smooth scroll (diinisialisasi SATU kali)
   ├ GSAP    → animasi masuk, hero, text-reveal, stagger,
   │           ScrollTrigger (reveal saat scroll, progress,
   │           state navbar). Ticker GSAP menjadi satu-satunya
   │           "jantung" yang menggerakkan Lenis.
   └ Motion  → interaksi UI: hover, press, dropdown, drawer,
               back-to-top, transisi halaman, umpan balik form.

   Urutan pemuatan (semua `defer`, lihat tiap halaman):
   gsap → ScrollTrigger → lenis → motion → motion-system.js

   Kontrak publik:  window.SiteMotion
     .lenis        instance Lenis (atau null bila reduced-motion)
     .refresh()    hitung ulang posisi (panggil setelah data dimuat)
     .scan(root)   daftarkan elemen baru (otomatis via MutationObserver)
     .destroy()    bersihkan semua listener/ticker (anti memory-leak)

   Kompatibilitas: window.AOS & window.refreshAOS tetap ada
   (lihat aos-global.js) agar kode lama tidak error.
========================================================= */

(function () {
  "use strict";

  if (window.SiteMotion) return;            // pastikan hanya sekali

  var doc  = document;
  var root = doc.documentElement;

  var reduce   = window.matchMedia("(prefers-reduced-motion: reduce)");
  var hasGsap  = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  var hasMotion = typeof window.Motion !== "undefined" && window.Motion.animate;
  var hasLenis = typeof window.Lenis !== "undefined";

  var cleanups = [];                         // fungsi pembersih untuk destroy()
  function onCleanup(fn) { cleanups.push(fn); }
  function qsa(sel, scope) { return Array.prototype.slice.call((scope || doc).querySelectorAll(sel)); }

  /* Jika GSAP tidak termuat: jangan sembunyikan apa pun. */
  function releasePending() { root.classList.remove("m-pending"); }
  if (!hasGsap) {
    releasePending();
    window.SiteMotion = { lenis: null, refresh: function () {}, scan: function () {}, destroy: function () {} };
    console.warn("[motion] GSAP/ScrollTrigger tidak termuat — animasi dinonaktifkan.");
    return;
  }

  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);

  var M = hasMotion ? window.Motion : null;

  /* Reduced motion: tanpa Lenis, tanpa reveal, konten langsung tampil. */
  if (reduce.matches) {
    releasePending();
    root.classList.add("m-reduced");
    window.SiteMotion = {
      lenis: null,
      refresh: function () {},
      scan: function () {},
      destroy: function () {}
    };
    bindAnchorsNative();
    return;
  }

  /* =======================================================
     1. LENIS — smooth scroll (satu instance) + sinkron GSAP
  ======================================================= */

  var lenis = null;

  /* Elemen yang punya scroll sendiri (modal, menu mobile, textarea)
     tidak boleh "dibajak" Lenis. */
  function isNestedScroller(node) {
    if (!node || node.nodeType !== 1 || node === doc.body || node === root) return false;
    if (node.hasAttribute("data-lenis-prevent")) return true;
    var oy = getComputedStyle(node).overflowY;
    if (oy !== "auto" && oy !== "scroll" && oy !== "overlay") return false;
    return node.scrollHeight > node.clientHeight + 1;
  }

  if (hasLenis) {
    lenis = new window.Lenis({
      duration: 1.1,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true,
      wheelMultiplier: 0.95,
      prevent: isNestedScroller
    });

    /* Sinkronisasi resmi Lenis ↔ ScrollTrigger */
    lenis.on("scroll", ScrollTrigger.update);

    var tick = function (time) { lenis.raf(time * 1000); };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    onCleanup(function () {
      gsap.ticker.remove(tick);
      lenis.destroy();
    });
  }

  function scrollToTarget(target, opts) {
    var nav = doc.querySelector(".app-nav");
    var offset = -((nav ? nav.offsetHeight : 70) + 14);
    if (lenis) {
      lenis.scrollTo(target, Object.assign({ offset: offset, duration: 1.2 }, opts || {}));
    } else {
      var y = (typeof target === "number")
        ? target
        : target.getBoundingClientRect().top + window.pageYOffset + offset;
      window.scrollTo({ top: y, behavior: "auto" });
    }
  }

  /* Tautan #anchor → scroll halus dengan offset header */
  function onAnchorClick(e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var hash = a.getAttribute("href");
    if (!hash || hash.length < 2) return;
    var target = null;
    try { target = doc.querySelector(hash); } catch (err) { return; }
    if (!target) return;
    e.preventDefault();
    scrollToTarget(target);
    if (history.pushState) history.pushState(null, "", hash);
  }
  doc.addEventListener("click", onAnchorClick);
  onCleanup(function () { doc.removeEventListener("click", onAnchorClick); });

  /* Menu mobile terbuka → hentikan scroll halaman di belakangnya */
  function onMenuToggle(e) {
    if (!lenis) return;
    if (e.detail && e.detail.open) lenis.stop(); else lenis.start();
  }
  doc.addEventListener("menu:toggle", onMenuToggle);
  onCleanup(function () { doc.removeEventListener("menu:toggle", onMenuToggle); });

  /* =======================================================
     2. UTILITAS
  ======================================================= */

  /* Pecah teks menjadi kata (mempertahankan elemen anak seperti <span>) */
  function splitWords(el) {
    if (el.dataset.mSplit) return el.querySelectorAll(".m-wi");
    el.dataset.mSplit = "1";
    var label = el.textContent.replace(/\s+/g, " ").trim();
    el.setAttribute("aria-label", label);

    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var parts = child.nodeValue.split(/(\s+)/);
          var frag = doc.createDocumentFragment();
          parts.forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(doc.createTextNode(" ")); return; }
            var w = doc.createElement("m-w");
            w.className = "m-w";
            w.setAttribute("aria-hidden", "true");
            var i = doc.createElement("m-wi");
            i.className = "m-wi";
            i.textContent = part;
            w.appendChild(i);
            frag.appendChild(w);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1 && child.tagName !== "BR") {
          walk(child);
        }
      });
    })(el);

    return el.querySelectorAll(".m-wi");
  }

  /* =======================================================
     3. NAVBAR — animasi masuk + state saat scroll
  ======================================================= */

  var headerIntroDone = false;

  function headerIntro() {
    if (headerIntroDone) return;
    var nav = doc.querySelector(".app-nav");
    if (!nav) return;
    headerIntroDone = true;

    var items = qsa(".app-menu > a, .app-menu > .app-dropdown", nav);
    var tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.from(".app-topbar", { yPercent: -100, duration: 0.6, clearProps: "transform" }, 0)
      .from(".app-logo", { y: -14, opacity: 0, duration: 0.6, clearProps: "transform,opacity" }, 0.1);

    if (window.innerWidth > 992) {
      tl.from(items, { y: -12, opacity: 0, duration: 0.5, stagger: 0.06, clearProps: "transform,opacity" }, 0.2);
    }
  }

  ScrollTrigger.create({
    trigger: doc.body,
    start: "top -60",
    end: "max",
    onToggle: function (self) {
      var h = doc.querySelector(".app-header");
      if (h) h.classList.toggle("is-scrolled", self.isActive);
    }
  });

  /* =======================================================
     4. HERO — halaman dalam & slider beranda
  ======================================================= */

  function revealHeroContent(content, extra) {
    if (!content || content.dataset.mHero) return;
    content.dataset.mHero = "1";

    var h1   = content.querySelector("h1");
    var rest = qsa(":scope > *:not(h1)", content);
    var tl   = gsap.timeline({ defaults: { ease: "power3.out" }, delay: 0.15 });

    if (h1) {
      var words = splitWords(h1);
      tl.from(words, { yPercent: 115, duration: 0.9, stagger: 0.07, ease: "power4.out" }, 0);
    }
    if (rest.length) {
      tl.from(rest, { y: 24, opacity: 0, duration: 0.8, stagger: 0.12, clearProps: "transform,opacity" }, h1 ? 0.35 : 0);
    }
    if (extra) extra(tl);
    return tl;
  }

  function initInnerHero() {
    var hero = doc.querySelector(".hero");
    if (!hero) return false;
    var content = hero.querySelector(".hero-content");
    if (!content) return false;

    releasePending();
    revealHeroContent(content);

    /* Isi hero bergeser halus & memudar saat di-scroll keluar (hanya transform/opacity) */
    gsap.to(content, {
      yPercent: 14,
      opacity: 0.2,
      ease: "none",
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.4 }
    });
    return true;
  }

  function animateSlide(slide) {
    if (!slide || slide.dataset.mBusy === "1") return;
    slide.dataset.mBusy = "1";

    var img = slide.querySelector("img");
    var kids = qsa(".hero-content > *", slide);

    gsap.killTweensOf(kids);
    if (img) {
      gsap.killTweensOf(img);
      gsap.fromTo(img, { scale: 1.1 }, { scale: 1, duration: 6, ease: "power1.out" });
    }
    gsap.fromTo(kids,
      { y: 34, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.9, stagger: 0.13, ease: "power3.out", delay: 0.2,
        clearProps: "transform,opacity",
        onComplete: function () { slide.dataset.mBusy = "0"; } });
  }

  function initHeroSlider() {
    var slider = doc.querySelector(".hero-slider");
    if (!slider) return false;
    var slides = qsa(".slide", slider);
    if (!slides.length) return false;

    releasePending();

    var active = slider.querySelector(".slide.active");
    if (active) animateSlide(active);

    /* Setiap kali slide berpindah (class .active diatur index.js) */
    var mo = new MutationObserver(function (list) {
      list.forEach(function (rec) {
        var el = rec.target;
        if (el.classList.contains("active") && !(rec.oldValue || "").split(/\s+/).includes("active")) {
          animateSlide(el);
        }
      });
    });
    slides.forEach(function (s) {
      mo.observe(s, { attributes: true, attributeFilter: ["class"], attributeOldValue: true });
    });
    onCleanup(function () { mo.disconnect(); });

    /* Parallax lembut isi slide saat halaman di-scroll */
    gsap.to(slider.querySelector(".slides"), {
      yPercent: 8,
      ease: "none",
      scrollTrigger: { trigger: slider, start: "top top", end: "bottom top", scrub: 0.5 }
    });
    return true;
  }

  /* =======================================================
     5. REVEAL SAAT SCROLL (GSAP + ScrollTrigger)
     Aturan: hanya elemen penting; transform + opacity saja.
  ======================================================= */

  var CARDS =
    ".card,.info-card,.stat-card,.program-card,.facility-card,.fasilitas-card," +
    ".news-card,.berita-card,.ekskul-card,.vm-card,.unggulan-card,.team-card," +
    ".periode-card,.download-card,.alur-card,.prestasi-card,.guru-card,.siswa-card," +
    ".teacher-card,.bidang-card,.video-card,.agenda-card,.pengumuman-card,.osis-card," +
    ".kelas-card,.mapel-card,.service-card,.feature-card,.galeri-card";

  var RULES = [
    /* [selector, tipe]  tipe: up | left | right | zoom | image | title | fade */
    [".section-title, .judul-berita",                          "title"],
    [".about img, .intro-image, .sambutan-wrapper img, .spmb-right img, .kelulusan-right img", "image"],
    [".about-text, .intro-text, .sambutan-text, .spmb-left, .kelulusan-left", "up"],
    [CARDS,                                                    "up"],
    [".grid > *, .card-container > *, .berita-container > *, .news-container > *, .unggulan-container > *, .fasilitas-container > *, .team > *, .stats > *, .gallery > *, .struktur-container > *, .jabatan-bawah > *", "up"],
    [".timeline-item",                                         "up"],
    [".contact-box, .contact-form, .contact-map, .contact-info", "up"],
    [".table-scroll, .table-responsive, .form-card",           "up"],
    [".video-wrapper",                                         "zoom"]
  ];

  var MAX_PER_SCAN = 90;      // lindungi performa pada daftar sangat panjang (mis. data siswa)
  var seen = new WeakSet();

  /* Kompatibilitas data-aos (kode lama) dan atribut baru data-reveal */
  function typeFromAttr(el) {
    var r = el.getAttribute("data-reveal");
    if (r) return r;
    var a = el.getAttribute("data-aos");
    if (!a) return null;
    if (/zoom/.test(a))       return "zoom";
    if (a === "fade-right")   return "left";   // masuk dari kiri
    if (a === "fade-left")    return "right";  // masuk dari kanan
    if (a === "fade")         return "fade";
    return "up";
  }

  function fromVars(type) {
    switch (type) {
      case "left":  return { x: -36, opacity: 0 };
      case "right": return { x: 36,  opacity: 0 };
      case "zoom":  return { scale: 0.94, opacity: 0, y: 18 };
      case "fade":  return { opacity: 0 };
      default:      return { y: 30, opacity: 0 };
    }
  }

  function registerGroup(items, type) {
    if (!items.length) return;
    var vars = fromVars(type);
    gsap.set(items, vars);

    ScrollTrigger.batch(items, {
      start: "top 90%",
      once: true,
      onEnter: function (batch) {
        gsap.to(batch, {
          x: 0, y: 0, scale: 1, opacity: 1,
          duration: 0.8,
          ease: "power3.out",
          stagger: batch.length > 12 ? { amount: 0.5 } : 0.08,
          overwrite: true,
          clearProps: "transform,opacity"     // lepas agar Motion hover bisa memakai transform
        });
      }
    });
  }

  function registerTitles(items) {
    items.forEach(function (el) {
      var h = el.querySelector("h2, h1, h3") || el;
      var rest = qsa(":scope > *:not(h2):not(h1):not(h3)", el);
      var words = splitWords(h);
      gsap.set(words, { yPercent: 115 });
      if (rest.length) gsap.set(rest, { y: 18, opacity: 0 });

      ScrollTrigger.create({
        trigger: el,
        start: "top 88%",
        once: true,
        onEnter: function () {
          gsap.to(words, { yPercent: 0, duration: 0.8, stagger: 0.05, ease: "power4.out" });
          if (rest.length) gsap.to(rest, { y: 0, opacity: 1, duration: 0.7, delay: 0.2, stagger: 0.1, ease: "power3.out", clearProps: "transform,opacity" });
          /* garis aksen di bawah judul tumbuh dari tengah */
          gsap.fromTo(h, { "--m-line": 0 }, { "--m-line": 1, duration: 0.9, delay: 0.15, ease: "power2.out" });
        }
      });
    });
  }

  function registerImages(items) {
    items.forEach(function (el) {
      var target = el;
      gsap.set(target, { clipPath: "inset(0 0 100% 0)", scale: 1.06 });
      ScrollTrigger.create({
        trigger: el,
        start: "top 88%",
        once: true,
        onEnter: function () {
          gsap.to(target, {
            clipPath: "inset(0 0 0% 0)", scale: 1,
            duration: 1.1, ease: "power3.out",
            clearProps: "clipPath,transform"
          });
        }
      });
    });
  }

  /* Cari elemen baru di dalam scope dan daftarkan sekali saja */
  function scan(scope) {
    scope = scope || doc;
    var groups = {};          // tipe → elemen
    var titles = [];
    var images = [];
    var total = 0;

    RULES.forEach(function (rule) {
      qsa(rule[0], scope).forEach(function (el) {
        if (seen.has(el)) return;
        if (el.closest(".no-motion, [data-no-reveal], .app-header, .app-footer, .popup-kelulusan, .modal-lock")) return;
        seen.add(el);
        total++;

        var t = rule[1];
        if (t === "title") { titles.push(el); return; }
        if (t === "image") { images.push(el); return; }
        (groups[typeFromAttr(el) || t] = groups[typeFromAttr(el) || t] || []).push(el);
      });
    });

    /* Elemen yang diberi data-reveal / data-aos secara manual */
    qsa("[data-reveal],[data-aos]", scope).forEach(function (el) {
      if (seen.has(el)) return;
      seen.add(el);
      total++;
      var t = typeFromAttr(el) || "up";
      (groups[t] = groups[t] || []).push(el);
    });

    if (total > MAX_PER_SCAN) {
      /* daftar sangat panjang: biarkan tampil normal, hanya judul yang dianimasikan */
      registerTitles(titles);
      return;
    }

    registerTitles(titles);
    registerImages(images);
    Object.keys(groups).forEach(function (t) { registerGroup(groups[t], t); });

    if (total) scheduleRefresh();
  }

  /* =======================================================
     6. MOTION — hover, press, dropdown, drawer, feedback
  ======================================================= */

  var BTN_SEL =
    "a.hero-btn,.hero-btn > a,.login-btn,.btn-baca,.kelulusan-btn,.btn-primary," +
    ".btn-secondary,.btn-download,.btn-ekskul,.app-btn,.filter-btn,.slider-btn,.gallery-button,.close-popup";

  var HOVER_CARD_SEL =
    ".card,.info-card,.berita-card,.news-card,.guru-card,.siswa-card,.unggulan-card," +
    ".fasilitas-card,.facility-card,.program-card,.ekskul-card,.team-card,.stat-card," +
    ".vm-card,.periode-card,.alur-card,.prestasi-card,.download-card";

  var bound = new WeakSet();

  function bindInteractions(scope) {
    if (!M || !M.hover || !M.press) return;

    var btns  = qsa(BTN_SEL, scope).filter(function (el) { return !bound.has(el); });
    var cards = qsa(HOVER_CARD_SEL, scope).filter(function (el) {
      return !bound.has(el) && !el.closest(".app-header,.app-footer");
    });
    btns.concat(cards).forEach(function (el) { bound.add(el); });

    if (btns.length) {
      onCleanup(M.hover(btns, function (el) {
        var icon = el.querySelector("i");
        M.animate(el, { y: -3, scale: 1.03 }, { type: "spring", stiffness: 380, damping: 22 });
        if (icon) M.animate(icon, { x: 3 }, { type: "spring", stiffness: 420, damping: 18 });
        return function () {
          M.animate(el, { y: 0, scale: 1 }, { type: "spring", stiffness: 380, damping: 26 });
          if (icon) M.animate(icon, { x: 0 }, { type: "spring", stiffness: 420, damping: 24 });
        };
      }));

      onCleanup(M.press(btns, function (el) {
        M.animate(el, { scale: 0.96 }, { duration: 0.12 });
        return function () {
          M.animate(el, { scale: 1 }, { type: "spring", stiffness: 520, damping: 24 });
        };
      }));
    }

    if (cards.length) {
      onCleanup(M.hover(cards, function (el) {
        M.animate(el, { y: -6 }, { type: "spring", stiffness: 300, damping: 24 });
        return function () {
          M.animate(el, { y: 0 }, { type: "spring", stiffness: 300, damping: 28 });
        };
      }));
    }
  }

  /* Dropdown navbar membuka dengan halus */
  function onDropdownOpen(e) {
    if (!M) return;
    var panel = e.target.querySelector(".app-dropdown-content");
    if (!panel) return;
    var items = qsa("a", panel);
    M.animate(panel, { opacity: [0, 1], y: [-8, 0] }, { duration: 0.25, ease: [0.22, 0.61, 0.36, 1] });
    if (M.stagger) {
      M.animate(items, { opacity: [0, 1], x: [-6, 0] }, { delay: M.stagger(0.035, { startDelay: 0.04 }), duration: 0.25 });
    }
  }
  doc.addEventListener("dropdown:open", onDropdownOpen);
  onCleanup(function () { doc.removeEventListener("dropdown:open", onDropdownOpen); });

  /* Drawer mobile: item masuk berurutan */
  function onDrawer(e) {
    if (!M || !e.detail || !e.detail.open) return;
    var menu = doc.querySelector(".app-menu");
    if (!menu) return;
    var items = qsa(":scope > a, :scope > .app-dropdown", menu);
    M.animate(menu, { opacity: [0, 1], y: [-10, 0] }, { duration: 0.25 });
    if (M.stagger) {
      M.animate(items, { opacity: [0, 1], x: [-14, 0] }, { delay: M.stagger(0.045, { startDelay: 0.05 }), duration: 0.32 });
    }
  }
  doc.addEventListener("menu:toggle", onDrawer);
  onCleanup(function () { doc.removeEventListener("menu:toggle", onDrawer); });

  /* Umpan balik: field form tidak valid bergetar halus */
  function onInvalid(e) {
    if (!M) return;
    M.animate(e.target, { x: [0, -7, 7, -5, 5, 0] }, { duration: 0.4 });
  }
  doc.addEventListener("invalid", onInvalid, true);
  onCleanup(function () { doc.removeEventListener("invalid", onInvalid, true); });

  /* =======================================================
     7. KOMPONEN GLOBAL — progress, back-to-top, transisi halaman
  ======================================================= */

  function initGlobalUI() {
    /* Progress bar scroll */
    var bar = doc.createElement("div");
    bar.className = "scroll-progress";
    bar.setAttribute("aria-hidden", "true");
    doc.body.appendChild(bar);
    gsap.to(bar, {
      scaleX: 1, ease: "none",
      scrollTrigger: { start: 0, end: "max", scrub: 0.2 }
    });

    /* Back-to-top */
    var top = doc.createElement("button");
    top.type = "button";
    top.className = "to-top";
    top.setAttribute("aria-label", "Kembali ke atas");
    top.innerHTML = '<i class="fas fa-arrow-up" aria-hidden="true"></i>';
    doc.body.appendChild(top);

    var visible = false;
    ScrollTrigger.create({
      start: 600,
      end: "max",
      onToggle: function (self) {
        var show = self.isActive;
        if (show === visible) return;
        visible = show;
        if (show) {
          top.classList.add("is-on");
          if (M) M.animate(top, { opacity: [0, 1], y: [14, 0] }, { duration: 0.3 });
        } else if (M) {
          M.animate(top, { opacity: 0, y: 14 }, { duration: 0.2 }).finished.then(function () {
            if (!visible) top.classList.remove("is-on");
          });
        } else {
          top.classList.remove("is-on");
        }
      }
    });
    top.addEventListener("click", function () { scrollToTarget(0, { offset: 0, duration: 1.3 }); });

    if (M && M.hover && M.press) {
      onCleanup(M.hover(top, function (el) {
        M.animate(el, { scale: 1.1 }, { type: "spring", stiffness: 400, damping: 20 });
        return function () { M.animate(el, { scale: 1 }, { type: "spring", stiffness: 400, damping: 24 }); };
      }));
      onCleanup(M.press(top, function (el) {
        M.animate(el, { scale: 0.92 }, { duration: 0.1 });
        return function () { M.animate(el, { scale: 1 }, { type: "spring", stiffness: 500, damping: 24 }); };
      }));
    }

    /* Transisi halaman: memudar singkat saat berpindah halaman internal */
    if (M) {
      var fade = doc.createElement("div");
      fade.className = "page-fade";
      fade.setAttribute("aria-hidden", "true");
      doc.body.appendChild(fade);

      var FILE_EXT = /\.(pdf|docx?|xlsx?|pptx?|zip|rar|mp3|mp4|jpg|jpeg|png|webp)$/i;

      var onLinkClick = function (e) {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var a = e.target.closest && e.target.closest("a[href]");
        if (!a || a.target === "_blank" || a.hasAttribute("download") || a.hasAttribute("data-no-transition")) return;
        var url;
        try { url = new URL(a.href, location.href); } catch (err) { return; }
        if (url.origin !== location.origin) return;
        if (!/^https?:$/.test(url.protocol)) return;
        if (FILE_EXT.test(url.pathname)) return;
        if (url.pathname === location.pathname && url.search === location.search) return;   // hash / halaman sama

        e.preventDefault();
        var go = function () { location.href = url.href; };
        var safety = setTimeout(go, 450);
        M.animate(fade, { opacity: [0, 1] }, { duration: 0.18 }).finished.then(function () {
          clearTimeout(safety);
          go();
        });
      };
      doc.addEventListener("click", onLinkClick);
      onCleanup(function () { doc.removeEventListener("click", onLinkClick); });

      /* Kembali via tombol Back (bfcache): pastikan overlay hilang */
      var onShow = function (ev) { if (ev.persisted) fade.style.opacity = 0; };
      window.addEventListener("pageshow", onShow);
      onCleanup(function () { window.removeEventListener("pageshow", onShow); });
    }
  }

  /* =======================================================
     8. REFRESH & OBSERVER
  ======================================================= */

  var refreshTimer = null;
  function scheduleRefresh() {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(function () {
      ScrollTrigger.refresh();
      if (lenis) lenis.resize();
    }, 200);
  }

  /* Konten dari Firebase masuk belakangan → daftarkan elemen baru */
  var scanTimer = null;
  var pendingRoots = new Set();
  var mo = new MutationObserver(function (records) {
    records.forEach(function (rec) {
      rec.addedNodes.forEach(function (n) {
        if (n.nodeType === 1 && !n.closest(".scroll-progress,.to-top,.page-fade")) pendingRoots.add(n.parentNode || doc);
      });
    });
    if (!pendingRoots.size) return;
    clearTimeout(scanTimer);
    scanTimer = setTimeout(function () {
      var roots = Array.from(pendingRoots);
      pendingRoots.clear();
      roots.forEach(function (r) {
        if (r && r.nodeType === 1) { scan(r); bindInteractions(r); }
        else { scan(doc); bindInteractions(doc); }
      });
      if (window.SiteComponents && !doc.documentElement.classList.contains("components-ready")) return;
    }, 120);
  });

  /* Tinggi halaman berubah (gambar/data dimuat) → hitung ulang trigger */
  var lastH = 0;
  var ro = ("ResizeObserver" in window) ? new ResizeObserver(function () {
    var h = doc.body.scrollHeight;
    if (Math.abs(h - lastH) > 4) { lastH = h; scheduleRefresh(); }
  }) : null;

  /* =======================================================
     9. START
  ======================================================= */

  function start() {
    root.classList.add("m-ready");

    var heroed = initHeroSlider() || initInnerHero();
    if (!heroed) releasePending();

    initGlobalUI();
    scan(doc);
    bindInteractions(doc);

    mo.observe(doc.body, { childList: true, subtree: true });
    if (ro) ro.observe(doc.body);

    onCleanup(function () {
      mo.disconnect();
      if (ro) ro.disconnect();
      clearTimeout(refreshTimer);
      clearTimeout(scanTimer);
      ScrollTrigger.getAll().forEach(function (st) { st.kill(); });
    });

    /* Header disuntikkan async oleh include.js */
    if (doc.querySelector(".app-nav")) headerIntro();
    else doc.addEventListener("components:ready", headerIntro, { once: true });

    doc.addEventListener("components:ready", function () { scan(doc); bindInteractions(doc); scheduleRefresh(); }, { once: true });

    window.addEventListener("load", function () {
      scheduleRefresh();
      /* langsung ke #hash bila halaman dibuka dengan anchor */
      if (location.hash.length > 1) {
        var t = null;
        try { t = doc.querySelector(location.hash); } catch (err) { /* abaikan */ }
        if (t) setTimeout(function () { scrollToTarget(t, { immediate: true }); }, 60);
      }
    }, { once: true });

    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(scheduleRefresh);

    /* Pengaman: jangan pernah biarkan hero tersembunyi */
    setTimeout(releasePending, 2500);
  }

  function destroy() {
    cleanups.splice(0).forEach(function (fn) {
      try { if (typeof fn === "function") fn(); } catch (err) { /* abaikan */ }
    });
    delete window.SiteMotion;
  }

  window.addEventListener("pagehide", function (e) { if (!e.persisted) destroy(); });

  window.SiteMotion = {
    lenis: lenis,
    refresh: scheduleRefresh,
    scan: function (r) { scan(r); bindInteractions(r); },
    destroy: destroy
  };

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", start, { once: true });
  else start();

  /* Versi native untuk mode reduced-motion (fungsi di-hoist) */
  function bindAnchorsNative() {
    doc.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      var hash = a.getAttribute("href");
      if (!hash || hash.length < 2) return;
      var t = null;
      try { t = doc.querySelector(hash); } catch (err) { return; }
      if (!t) return;
      e.preventDefault();
      var nav = doc.querySelector(".app-nav");
      var y = t.getBoundingClientRect().top + window.pageYOffset - ((nav ? nav.offsetHeight : 70) + 14);
      window.scrollTo(0, y);
      history.pushState && history.pushState(null, "", hash);
    });
  }
})();
