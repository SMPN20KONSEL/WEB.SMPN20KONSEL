# WEB.SMPN20KONSEL

Website resmi SMP Negeri 20 Konawe Selatan — HTML/CSS/JS statis + Firebase v12.8.0 (modular), di-deploy ke GitHub Pages.

## Menjalankan lokal

Perlu server (memakai `fetch`, ES module, service worker):

    python3 -m http.server 8000      # lalu buka http://localhost:8000

Memakai Firebase asli (`assets/js/firebase.js`) — hati-hati saat menguji tambah/ubah/hapus. Pengujian otomatis memakai Firestore palsu: lihat `TESTING.md`.

## Struktur

    /                      halaman publik (*.html), sitemap.xml, robots.txt, manifest.webmanifest, sw.js
    admin/                 panel admin (HTML saja; skrip & gaya ada di assets/)
    components/            header.html, footer.html, modal-lock.html
    assets/
      css/base/            tokens.css, fonts.css, global.css, design-system.css
      css/components/      header-footer.css, sidebar.css
      css/pages/           satu CSS per halaman publik
      css/admin/           admin.css, siswa.css, dan CSS per halaman admin
      js/firebase.js       konfigurasi Firebase (TIDAK diubah)
      js/core/             firebase.js (satu-satunya pengimpor SDK), include.js, auth-guard.js, lazy-libs.js,
                           admin-ui.js, import-preview.js, load-more.js, search.js, yt-lite.js, a11y.js, pwa.js, ...
      js/data/             cache.js, base.repo.js, *.repo.js  <- SATU-SATUNYA tempat memanggil Firestore
      js/pages/            skrip halaman publik
      js/admin/            skrip halaman admin
      icons/, fonts/, vendor/, audio/, file/
    image/, Galeri/        foto & media
    tests/                 harness uji (Firestore palsu + Playwright)
    tools/                 backup-firestore.js
    .github/workflows/     sitemap, backup, linkcheck, lighthouse
    _archive/              file uji/lama yang tidak dipakai

## Aturan data (penting)

- Halaman **tidak** memanggil Firestore langsung; pakai repo di `assets/js/data/` (`listX`, `getX`, `countX`, `pagerX`, `tambahX`, `simpanX`, `ubahX`, `hapusX`).
- Baca lewat cache (memori + sessionStorage) dengan TTL; tulis otomatis memperbarui cache. Tidak ada `onSnapshot`.
- `simpan/ubah` dilewati bila data sama; impor massal memakai `plan()` + `commitPlan()` (writeBatch).
- Jangan ubah struktur koleksi, `assets/js/firebase.js`, atau Security Rules tanpa persetujuan (lihat `SECURITY.md`, `USULAN-FITUR-BARU.md`).

## Dokumen

`CHANGELOG.md` · `AUDIT.md` (pemanggilan Firestore) · `SECURITY.md` + `*.rules.DRAFT` · `TESTING.md` · `USULAN-FITUR-BARU.md` · `UNSPLASH.md`

## Deploy

Push ke cabang utama; GitHub Pages menyajikan root. Workflow memerlukan secret `FIREBASE_SERVICE_ACCOUNT` (sitemap, backup) dan `BACKUP_PASSPHRASE` (backup).
