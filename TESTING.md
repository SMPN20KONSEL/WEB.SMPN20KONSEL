# Pengujian

## A. Uji otomatis (sudah ada di `tests/`)

Harness memakai Chromium (Playwright) dan **Firestore palsu** (`tests/stub/`) yang menghitung reads/writes,
dengan data contoh `tests/seed.json` (siswa 360, alumni 600, guru 40, berita 25, kelulusan 300, dll.).
Tidak menyentuh Firebase sungguhan.

    pip install playwright && playwright install chromium
    python3 tests/run_pages.py . label          # reads per halaman publik (kunjungan 1 & 2)
    python3 tests/run_admin.py . label          # semua halaman admin: error/404/listener
    python3 tests/test_flows.py .               # alur admin: tambah/ubah/hapus, impor Excel, Muat Ulang (butuh `npm i xlsx` di tests/node)
    python3 tests/test_public.py .              # Muat Lagi, cek kelulusan, pindah halaman
    python3 tests/test_features.py .            # banner, pencarian, PWA, YouTube, PDF, penjaga admin
    python3 tests/visual.py PATH_LAMA PATH_BARU 1366   # selisih visual per halaman (lebar 1366/768/390)

Hasil terakhir: alur admin 30/30, publik 15/15, fitur 22/22 lulus.

## B. Uji manual (wajib dijalankan di Firebase sungguhan, urut)

Gunakan akun admin dan data uji. Centang setelah lulus.

1. [ ] **Login admin**: salah sandi ditolak; benar → dashboard. Buka `admin/guru.html` di jendela tanpa login → dialihkan ke login, konten tidak sempat terlihat.
2. [ ] **Dashboard**: 4 angka total tampil (siswa/guru/berita/galeri).
3. [ ] **Tiap modul admin — Tambah, Edit, Hapus**: Guru, Siswa, Alumni, Berita, Galeri, Galeri Video, Pengumuman, Jadwal Mapel (jadwal, mapel, guru master), Jadwal BK, OSIS, Slider/Jabatan, Profil, Pendaftaran (SPMB), Informasi Kelulusan, Pengaturan, Sambutan, Statistik.
   - [ ] Simpan dua kali tanpa mengubah isi → pesan "Tidak ada perubahan" (tidak ada write; cek tab Usage Firestore).
   - [ ] Tombol simpan nonaktif selama proses; klik ganda tidak menggandakan data.
   - [ ] Tutup tab dengan form yang diubah tapi belum disimpan → muncul peringatan.
4. [ ] **Muat Ulang** (Jadwal Mapel): setelah mengubah data lewat perangkat lain, tombol mengambil data terbaru.
5. [ ] **Impor Excel** (Siswa, Alumni, Kelulusan): pratinjau menampilkan Baru/Berubah/Sama; **Batal** tidak menulis; **Tulis** hanya menulis yang baru/berubah; impor ulang file sama → semua "Sama".
6. [ ] **Naik kelas / Luluskan** (Siswa): hasil benar; siswa yang dikecualikan tidak ikut.
7. [ ] **Cek kelulusan** (beranda): sebelum waktu pengumuman → terkunci; sesudah → nomor ujian valid menampilkan hasil; nomor salah → "Data Tidak Ditemukan". Coba nomor dengan dan tanpa tanda hubung. Tombol **Unduh PDF** dan **Cetak** berfungsi.
8. [ ] **Pindah tab/halaman tanpa muat ulang data**: Informasi → Data Siswa → Kurikulum → Profil Guru; di tab Network/Usage, kunjungan kedua tidak membaca ulang. (Perubahan dari admin terlihat paling lama 2–30 menit di perangkat lain.)
9. [ ] **Berita**: 9 kartu awal, **Muat Lagi** menambah; pencarian & filter kategori memuat sisa lalu menyaring.
10. [ ] **Data Siswa/Alumni**: 24 kartu awal, **Muat Lagi**; filter kelas/tahun bekerja; angka statistik benar.
11. [ ] **Banner pengumuman**: buat pengumuman status "Penting" → banner tampil di beranda (≤10 menit); tombol × menutup.
12. [ ] **Pencarian global**: tombol kaca pembesar (≥481 px) atau tombol `/` / Ctrl+K.
13. [ ] **Video**: halaman Galeri & Video Lengkap menampilkan sampul; klik memutar.
14. [ ] **PWA**: Chrome → "Install"; matikan jaringan → halaman yang pernah dibuka tetap tampil; data Firestore tidak ikut di-cache.
15. [ ] **Tampilan** pada lebar 360, 390, 768, 1366 px: bandingkan dengan situs sebelum perubahan (header, hero, kartu, footer, menu mobile).
16. [ ] **Peramban**: Safari iOS, Firefox, Chrome Android (terutama `/` pada papan ketik layar, pencarian, PDF, video).
17. [ ] **Tautan**: klik seluruh menu & footer; `slide.html`, `a.html` (iframe beranda), `berita_kesiswaan copy 3.html`, `lihat_program.html`, `sitemap.xml`, `robots.txt`. (Tidak ada halaman yang dipindah/di-redirect.)
18. [ ] **Lighthouse** (workflow `lighthouse.yml`) dan **cek tautan** (`linkcheck.yml`) dijalankan sekali manual lewat tab Actions.
