# Keamanan — temuan & usulan (Fase 2)

Status: **usulan, belum diterapkan.** `firestore.rules.DRAFT` dan `storage.rules.DRAFT` sengaja
berakhiran `.DRAFT` agar tidak terbaca sebagai rules aktif. Tidak ada rules yang diubah.

## 1. Penjaga login admin
- `auth-guard.js` hanya penjaga **sisi klien**. Siapa pun bisa memanggil Firestore langsung dari
  konsol browser; pembatas sebenarnya adalah **Security Rules** (tidak ada di zip — mohon kirim rules
  yang sekarang aktif di Firebase Console agar bisa dibandingkan dengan draf).
- Semua 19 `admin/*.html` (kecuali `login.html`) memuat `auth-guard.js`. Sekarang halaman juga
  **tersembunyi** (`visibility:hidden`) sampai login valid; `auth-guard.js` menambah kelas `auth-ok`.

## 2. Data pribadi siswa yang terbuka
| Data | Dimana | Risiko | Usulan (tanpa mengubah fitur) |
|---|---|---|---|
| Nama, NIS, kelas, gender siswa & alumni | `siswa`, `alumni` (dibaca halaman Data Siswa/Informasi) | Dapat dikumpulkan siapa pun | Tampilkan hanya yang perlu; pertimbangkan menyembunyikan NIS di tampilan publik |
| Foto siswa `image/siswa/<NIS>.jpg` | repo GitHub (publik) | Nama berkas = NIS; foto anak di repo publik | Pindah ke Storage + rules, atau pakai nama acak/hash |
| Nomor ujian, NISN, status | `kelulusan` | Seluruh koleksi bisa dibaca publik | Rules opsi B (`list` hanya `limit<=1`); atau ID dokumen = hash(nomorUjian) — perubahan struktur, butuh persetujuan |
| Email pengunjung | `pengunjung`, `komentar` | Email tampil/terbaca publik | Jangan tampilkan email di halaman; simpan hash atau jangan simpan |

## 3. Kontrol yang sudah ada di kode (tidak mengubah rules)
- `kelulusan` tidak disimpan di `sessionStorage` (hanya memori, 10 menit).
- Pencarian kelulusan memakai query `limit(1)` lebih dulu (1 read).

## 4. Hal lain yang ditemukan
- `pengunjung` memakai email sebagai ID dokumen: pengunjung yang sama menimpa komentarnya sendiri,
  dan siapa pun bisa menimpa komentar milik email orang lain (tanpa verifikasi).
- Isi komentar disisipkan ke HTML dengan `innerHTML` di beberapa tempat (risiko XSS tersimpan).
  Perbaikan = escape teks; belum dilakukan karena menyentuh banyak render.
- Kunci API Firebase di `firebase.js` memang publik by-design; keamanan ada di rules & App Check.
  Usulan: aktifkan **App Check** dan batasi kunci API ke domain situs.

## 5. Langkah menerapkan (setelah Anda setuju)
1. Salin rules aktif sekarang sebagai cadangan.
2. Isi email admin di draf, uji di **Firebase Emulator**, lalu deploy.
3. Uji: login admin, tambah/ubah/hapus tiap modul, cek kelulusan, komentar.
