# Laporan Perubahan — Redesign & Perbaikan Website SMPN 20 Konawe Selatan

## Fase 1–6 (ringkas; rincian di AUDIT.md, TESTING.md)
**Efisiensi Firestore** — `onSnapshot` 24 → 0; pemanggilan Firestore 121 → 18 (semua di `data/*.repo.js`); cache memori+sessionStorage (TTL), cegah permintaan ganda, patch cache lokal setelah tulis; `getCountFromServer` untuk total; berita berhalaman (limit/startAfter) + Muat Lagi; siswa/alumni/video Muat Lagi; kelulusan query `limit(1)` dahulu; set/update dilewati bila data sama; impor massal writeBatch dengan pratinjau; naik kelas/lulus massal writeBatch; tombol simpan nonaktif selama proses.
**Struktur** — `core/firebase.js` satu-satunya pengimpor SDK (selain `firebase.js` konfigurasi); skrip & gaya inline admin dipindah ke `assets/js/admin|css/admin`; `assets/` ditata (css base/components/pages/admin; js core/data/pages/admin); berkas aset dinamai huruf kecil-tanda hubung; `services.js`, `slider.js`, `main.css` diarsipkan.
**Keamanan** — draf `firestore.rules.DRAFT` & `storage.rules.DRAFT` (belum diterapkan); halaman admin tersembunyi sampai login valid; `SECURITY.md`.
**Performa/SEO** — `width/height` + `loading=lazy` pada gambar lokal; `alt` dilengkapi; html2pdf & SheetJS dimuat saat dipakai (html2pdf dihapus dari kurikulum karena tidak terpakai); preconnect gstatic + preload font; meta description unik, canonical, OG; daftar Unsplash di `UNSPLASH.md`. WebP + `<picture>` dicoba lalu dibatalkan (merusak tata letak, hemat hanya ±0,8 MB).
**Fitur** — pencarian global (0 reads), banner pengumuman penting, PWA (aset statis saja), cetak/PDF kelulusan, YouTube klik-untuk-muat, tautan "Lewati ke konten", peringatan perubahan belum disimpan, workflow backup (terenkripsi)/cek tautan/Lighthouse.
**Dibatalkan/ditunda** — mode gelap (sudah ada tombol bawaan; tidak diubah), pemindahan halaman ke `pages/` (menunggu persetujuan), fitur butuh struktur baru (lihat `USULAN-FITUR-BARU.md`).

## Fase 0 - Persiapan (tanpa perubahan tampilan/perilaku)
- `LAPORAN_PERUBAHAN.md` diganti nama menjadi `CHANGELOG.md` (isi lama dipertahankan di bawah).
- Dipindah ke `_archive/` setelah diverifikasi tidak dirujuk: `d.html`, `sitemap-test.xml`,
  `components/navbar.html`, `assets/js/main.js`, `navbar.js`, `foter.js`, `auth.js`.
- Sengaja TIDAK dipindah (ternyata dipakai): `a.html` (iframe beranda), `slide.html` (menu),
  `berita_kesiswaan copy 3.html` (tautan humas.html), `assets/js/services.js` (admin/statistik.html).
- `README.md` ditulis ulang: cara menjalankan, deploy, struktur folder.
- Tidak ada perubahan pada Firestore, `firebase.js`, atau Security Rules.

---

Pengujian memakai Chromium (Playwright) dengan **Firebase di-stub** (lingkungan uji offline).
Artinya alur data Firestore/Auth asli **belum diuji** di lingkungan nyata — lihat bagian "Belum teruji".

## 1. Masalah yang ditemukan & status

| # | Masalah | Status |
|---|---|---|
| 1 | `bk`, `kesiswaan`, `kurikulum`, `sarpas` hang: `onerror` mengganti gambar ke `image/default.png` yang tidak ada → loop permintaan tak terbatas | **Diperbaiki** (file default ditambahkan, handler diberi penghenti, penjaga global di `site-core.js`) |
| 2 | `BASE_URL` hardcoded `/WEB.SMPN20KONSEL/` di 7 file | **Diperbaiki** (path relatif) |
| 3 | Scroll horizontal `profil` (1480px), `program-kerja-osis` (1660px), `kurikulum` mobile, `berita_kesiswaan copy 3` mobile | **Diperbaiki** |
| 4 | Favicon/og:image `Logo_transparent.png` tidak ada (±20 halaman) | **Diperbaiki** → `logo.png` |
| 5 | `galeri-lengkap.html` salah nama (aslinya `galeri_lengkap.html`) | **Diperbaiki** |
| 6 | `assets/css/style.css` tidak ada (program-kerja-osis) | **Diperbaiki** (tautan dihapus, gaya sudah inline) |
| 7 | `latar.MP3` (huruf besar) 404 di server case-sensitive | **Diperbaiki** (a.html, slide.html) |
| 8 | Foto galeri `IMG-20250613-WA0004.jpg` tidak ada tetapi diminta oleh loop di 6 tempat (4 JS/HTML publik + a.html + slide.html) | **Diperbaiki** |
| 9 | Error JS: `profil_guru.js` dimuat dobel di kurikulum; nav lama tanpa guard di lihat_program; `throw` di detail-berita tanpa `?id` | **Diperbaiki** |
| 10 | Dua sistem scroll/animasi (AOS + `scroll-behavior:smooth`) | **Diperbaiki** → satu sistem (Lenis+GSAP+Motion) |
| 11 | Tinggi hero 75–100vh & warna aksen berbeda tiap halaman; font Segoe/Arial/Poppins campur | **Diperbaiki** (design system) |
| 12 | Foto 3–6 MB (total 168 MB) | **Diperbaiki** → 9,3 MB (nama file tidak berubah) |
| 13 | `auth.js` berisi login hardcoded `admin/1234` (tidak dipakai) | **Dinetralkan** |
| 14 | 4 halaman admin tanpa `auth-guard.js` (berita, jadwal_mapel, kelulusan, admin-jadwal-bk) | **Diperbaiki** |
| 15 | Layout admin mobile rusak (margin sidebar, override inline) | **Diperbaiki** |
| 16 | 2 dari 3 tautan "Baca Selengkapnya" (Humas) menuju halaman yang tidak ada | **Diarahkan ke `berita.html`** — mohon konfirmasi tujuan sebenarnya |
| 17 | Foto `image/bk/1–6.jpg` tidak ada | **Sementara** memakai `image/kesiswaan/bk.jpg` — mohon ganti foto asli |

## 2. File baru
`assets/css/tokens.css`, `design-system.css`, `fonts.css` · `assets/js/motion-system.js`, `site-core.js` ·
`assets/vendor/{gsap,lenis,motion,fontawesome}/` · `assets/fonts/poppins-*.woff2` ·
`image/default.png`, `image/default-user.png` (salinan `image/guru/user.png`) · `LAPORAN_PERUBAHAN.md`

## 3. File direvisi
- Semua halaman publik (`*.html` kecuali `googlecf…`, `popup-kelulusan`, `d.html`): head, skrip, tautan.
- `components/header.html`, `components/footer.html` (markup baru), `assets/css/header-footer.css`, `assets/js/include.js` (ditulis ulang).
- 19 CSS halaman (warna→token, font→satu variabel), `assets/css/admin.css`, seluruh `admin/*.html` (token, font lokal, guard, responsif).
- JS: `kurikulum, humas, sarpras, bk, kesiswaan, kelulusan, profil_guru, berita, untukindex, alumni, data_siswa`, `aos-global.js` (jadi shim), `auth.js` (dikosongkan).
- `a.html`, `slide.html` (logo, urutan audio, galeri), `README.md` (diubah dari UTF-16 ke UTF-8).
- Tidak ada file yang dihapus. Konfigurasi Firebase, nama collection/document/field, dan ID elemen **tidak diubah**.

## 4. Pengujian (otomatis, Chromium)
- Seluruh halaman publik di 1440, 1366, 768, 390, 360 px dan seluruh halaman admin di 1440/768/390/360 px: tanpa error JS, tanpa 404 aset lokal, tanpa scroll horizontal yang terlihat — kecuali yang tercantum di "Masalah tersisa".
- Interaksi (22 pemeriksaan lulus): Lenis aktif satu instance, GSAP/ScrollTrigger/Motion termuat, penanda halaman aktif, dropdown hover, navbar `is-scrolled`, tombol ke atas, anchor `#`, transisi navigasi, drawer mobile (buka, tidak keluar layar, `aria-expanded`, submenu, Esc), slider hero, `prefers-reduced-motion` (tanpa Lenis, hero tampil), reveal konten yang dimuat belakangan.

## 5. Status integrasi
- **GSAP + ScrollTrigger**: terintegrasi (hero, teks per kata, reveal stagger, progress bar, state navbar). Elemen dibersihkan dari properti inline setelah animasi.
- **Motion (vanilla, tanpa React)**: terintegrasi (hover/press tombol & kartu, dropdown, drawer, back-to-top, transisi halaman, getar field tidak valid).
- **Lenis**: satu instance, sinkron dengan ticker GSAP, `lagSmoothing(0)`, area scroll bersarang (menu, modal, textarea) tidak dibajak, dimatikan saat reduced-motion, dibersihkan saat `pagehide`.

## 6. Belum teruji / perlu tindakan Anda
- Alur Firebase nyata (login admin, tambah/ubah/hapus data, listener) — uji di situs sesungguhnya setelah deploy.
- Aturan keamanan Firestore/Storage (tidak ada di zip). Guard login di klien hanya mengatur tampilan.
- Uji di perangkat/browser nyata (Safari iOS, Firefox) — hanya Chromium yang dipakai.

## 7. Masalah tersisa / catatan
- **Foto stok Unsplash** dipakai sebagai gambar konten di `kesiswaan`, `kurikulum`, `lihat_program`, `program-kerja-osis`, `berita`, `informasi`, `daftar_spmb` (butuh internet, bukan foto sekolah). Tidak saya ganti karena tidak ada foto pengganti — sebaiknya diganti foto sekolah sendiri.
- Data tidak konsisten (tidak diubah): email `smpn20konsel96@…` (header/footer) vs `smpn20konsel@…` (Kontak); telepon `(0341) 123456` tampak placeholder. Tanda "-" telepon di header dihapus.
- `d.html` (prototipe lama BK, tidak ditautkan) melebar 8px di 360px; tidak diubah.
- `components/navbar.html` & `assets/js/main.js`, `navbar.js`, `services.js`, `slider.js`: kode lama yang tidak dipakai halaman mana pun; dibiarkan.
- Dependensi eksternal yang sengaja dipertahankan karena fungsional: `html2pdf` (kurikulum), `xlsx` (admin), Firebase SDK, embed Google Maps/YouTube.
- Admin: `scrollWidth` 1700px di desktop adalah kondisi lama yang tersembunyi `overflow-x:hidden` (tidak terlihat pengguna).
- Pustaka animasi berukuran ±390 KB (Motion 190 KB). Bisa dikurangi dengan build kustom bila perlu.
