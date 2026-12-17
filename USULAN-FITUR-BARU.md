# Usulan yang butuh koleksi/dokumen/field baru (Fase 5i + rekap)

**Status: usulan. Tidak ada yang dikerjakan atau ditulis ke Firestore sebelum disetujui tertulis.**

| # | Usulan | Struktur baru | Alasan | Dampak kuota | Dampak rules |
|---|---|---|---|---|---|
| 1 | **Rekap siswa/alumni** | dokumen `website/rekap` `{ siswaPerKelas:{ "VII A":{L:n,P:n}, … }, alumniPerTahun:{ "2024":{L:n,P:n}, … }, diperbarui: Timestamp }`. Ditulis admin saat tombol "Sinkron" (statistik) atau setelah impor/naik kelas/lulus | Halaman Informasi & Data Siswa kini membaca seluruh koleksi siswa+alumni sekali per sesi (±siswa+alumni reads). Dengan rekap: 1 read | Per kunjungan pertama: dari N+M reads menjadi 1. Write: 1 per sinkron | Dokumen `website/*` sudah publik-baca/admin-tulis; tanpa perubahan |
| 2 | **Status Draft/Terbit berita** | field baru `status` (`"draft"`/`"terbit"`) di dokumen `berita`. Berita lama tanpa field dianggap `terbit` | Berita bisa disiapkan tanpa langsung tampil | Query publik jadi `where("status","==","terbit")` + `orderBy(createdAt)` → butuh **indeks komposit** (dibuat sekali di Console) | Draft harus disembunyikan dari baca publik: rules `allow read: if resource.data.status != "draft" \|\| isAdmin()`; query publik wajib menyertakan filter |
| 3 | **Agenda kegiatan** | koleksi baru `agenda` `{ judul, tanggal(Timestamp), lokasi, keterangan, createdAt }` | Kalender kegiatan di beranda | Beranda +N reads (dibatasi `limit(5)`, cache 10 menit) | baca publik, tulis admin |
| 4 | **Kotak saran** | koleksi baru `saran` `{ nama?, pesan, createdAt }` | Masukan dari orang tua/siswa | Write per saran; admin baca saat membuka | `create` publik dengan batas panjang & tanpa `read` publik; baca/hapus hanya admin. Disarankan App Check agar tidak disalahgunakan |
| 5 | **Kelulusan lebih aman (opsional)** | ID dokumen `kelulusan` = hash nomor ujian, atau field `nomorUjianHash` | Menutup pemindaian seluruh koleksi (lihat SECURITY.md) | Query tetap 1 read | `get` per ID saja; `list` ditutup |

Yang saya butuhkan dari Anda: nomor usulan yang disetujui, dan untuk #2 persetujuan membuat indeks komposit.
