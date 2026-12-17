# AUDIT pemanggilan Firestore
Dibuat otomatis dari kode (pencarian `getDocs|getDoc|onSnapshot|addDoc|setDoc|updateDoc|deleteDoc|writeBatch|getCountFromServer`). Baris = nomor baris pada file saat ini.

## Ringkasan

- Sebelum: **121** pemanggilan di **39** file (halaman dan skrip tersebar).
- Sesudah: **18** pemanggilan di **4** file — semuanya di `assets/js/data/*.repo.js`.

| Fungsi | Sebelum | Sesudah |
|---|---:|---:|
| addDoc | 8 | 1 |
| deleteDoc | 12 | 1 |
| getCountFromServer | 0 | 1 |
| getDoc | 19 | 1 |
| getDocs | 30 | 3 |
| onSnapshot | 24 | 0 |
| setDoc | 24 | 3 |
| updateDoc | 4 | 3 |
| writeBatch | 0 | 5 |

## Inventaris akhir (semua pemanggilan sekarang)

| File | Baris | Fungsi | Status |
|---|---|---|---|
| `assets/js/data/base.repo.js` | 71 | getDocs | dioptimalkan (cache/limit/count/batch) |
| `assets/js/data/base.repo.js` | 91 | getDoc | dioptimalkan (cache/limit/count/batch) |
| `assets/js/data/base.repo.js` | 100 | getCountFromServer | dioptimalkan (cache/limit/count/batch) |
| `assets/js/data/base.repo.js` | 120 | getDocs | dioptimalkan (cache/limit/count/batch) |
| `assets/js/data/base.repo.js` | 190 | addDoc | dipertahankan (tulis; dibandingkan dulu & invalidate cache) |
| `assets/js/data/base.repo.js` | 199 | setDoc | dipertahankan (tulis; dibandingkan dulu & invalidate cache) |
| `assets/js/data/base.repo.js` | 210 | updateDoc | dipertahankan (tulis; dibandingkan dulu & invalidate cache) |
| `assets/js/data/base.repo.js` | 217 | deleteDoc | dipertahankan (tulis; dibandingkan dulu & invalidate cache) |
| `assets/js/data/base.repo.js` | 235 | writeBatch | dioptimalkan (cache/limit/count/batch) |
| `assets/js/data/base.repo.js` | 239 | writeBatch | dioptimalkan (cache/limit/count/batch) |
| `assets/js/data/base.repo.js` | 249 | writeBatch | dioptimalkan (cache/limit/count/batch) |
| `assets/js/data/jadwal.repo.js` | 27 | setDoc | dipertahankan (tulis; dibandingkan dulu & invalidate cache) |
| `assets/js/data/jadwal.repo.js` | 33 | updateDoc | dipertahankan (tulis; dibandingkan dulu & invalidate cache) |
| `assets/js/data/jadwal.repo.js` | 35 | setDoc | dipertahankan (tulis; dibandingkan dulu & invalidate cache) |
| `assets/js/data/jadwal.repo.js` | 42 | updateDoc | dipertahankan (tulis; dibandingkan dulu & invalidate cache) |
| `assets/js/data/kelulusan.repo.js` | 31 | getDocs | dioptimalkan (cache/limit/count/batch) |
| `assets/js/data/siswa.repo.js` | 25 | writeBatch | dioptimalkan (cache/limit/count/batch) |
| `assets/js/data/siswa.repo.js` | 36 | writeBatch | dioptimalkan (cache/limit/count/batch) |

## Pemetaan: pemanggilan lama -> sekarang

Status: **dihapus** = tidak ada lagi di file itu (pindah ke repo), **dioptimalkan**, **dipertahankan**.

| File lama | Pemanggilan lama (baris) | Status & keterangan |
|---|---|---|
| `admin/admin-jadwal-bk.html` | getDocs×1, updateDoc×1, addDoc×1, deleteDoc×1 (L706,838,854,948) | dipindah ke repo data/*.repo.js; baca lewat cache; tulis dibandingkan dulu & invalidate (dioptimalkan) |
| `admin/berita.html` | getDocs×1, setDoc×1 (L556,689) | dipindah ke repo data/*.repo.js; baca lewat cache; tulis dibandingkan dulu & invalidate (dioptimalkan) |
| `admin/dashboard.html` | onSnapshot×4 (L273,278,283,288) | 4 onSnapshot membaca semua dokumen -> 4 `getCountFromServer` (cache 30 mnt) |
| `admin/galeri.html` | addDoc×1, onSnapshot×1, deleteDoc×1 (L372,390,422) | dipindah ke repo data/*.repo.js; baca lewat cache; tulis dibandingkan dulu & invalidate (dioptimalkan) |
| `admin/guru.html` | setDoc×1, deleteDoc×1, onSnapshot×1 (L463,498,511) | dipindah ke repo data/*.repo.js; baca lewat cache; tulis dibandingkan dulu & invalidate (dioptimalkan) |
| `admin/informasi_kelulusan.html` | getDoc×2, setDoc×2 (L830,836,873,961) | dipindah ke repo data/*.repo.js; baca lewat cache; tulis dibandingkan dulu & invalidate (dioptimalkan) |
| `admin/jadwal_mapel.html` | getDoc×2, updateDoc×2, setDoc×2, getDocs×1, deleteDoc×1 (L1607,1645,2237,2287,2381,2806…) | getDoc/getDocs/updateDoc/setDoc/deleteDoc -> repo jadwal; tombol Muat Ulang memaksa baca (force) |
| `admin/kelulusan.html` | getDocs×1, getDoc×2, setDoc×3 (L940,1082,1187,1348,1359,1450) | getDocs + setDoc per baris -> list cache + pratinjau + writeBatch hanya yang baru/berubah |
| `admin/osis.html` | getDocs×2, getDoc×1, setDoc×1, deleteDoc×1 (L426,543,583,648,777) | dipindah ke repo data/*.repo.js; baca lewat cache; tulis dibandingkan dulu & invalidate (dioptimalkan) |
| `admin/pendaftaran.html` | setDoc×2, getDoc×1 (L762,799,860) | dipindah ke repo data/*.repo.js; baca lewat cache; tulis dibandingkan dulu & invalidate (dioptimalkan) |
| `admin/pengaturan.html` | getDoc×1, setDoc×1 (L168,184) | dipindah ke repo data/*.repo.js; baca lewat cache; tulis dibandingkan dulu & invalidate (dioptimalkan) |
| `admin/pengumuman.html` | addDoc×1, getDocs×1, deleteDoc×1 (L236,249,288) | dipindah ke repo data/*.repo.js; baca lewat cache; tulis dibandingkan dulu & invalidate (dioptimalkan) |
| `admin/profil.html` | setDoc×2, getDoc×1 (L674,705,769) | dipindah ke repo data/*.repo.js; baca lewat cache; tulis dibandingkan dulu & invalidate (dioptimalkan) |
| `admin/sambutan.html` | getDoc×1, setDoc×1 (L56,67) | dipindah ke repo data/*.repo.js; baca lewat cache; tulis dibandingkan dulu & invalidate (dioptimalkan) |
| `admin/slider.html` | getDocs×1, setDoc×1, deleteDoc×1, onSnapshot×1 (L420,536,604,627) | dipindah ke repo data/*.repo.js; baca lewat cache; tulis dibandingkan dulu & invalidate (dioptimalkan) |
| `assets/js/alumni.js` | getDocs×2, setDoc×2 (L52,106,163,197) | getDocs/loop setDoc -> cache + pratinjau + writeBatch |
| `assets/js/berita.js` | getDocs×1 (L252) | getDocs semua berita -> pager 9 + Muat Lagi; pencarian memuat sisa |
| `assets/js/bk.js` | onSnapshot×1 (L34) | onSnapshot -> `getJabatan()` cache 15 mnt |
| `assets/js/data_siswa.js` | onSnapshot×2 (L264,273) | 2 onSnapshot -> `listSiswa()/listAlumni()` cache bersama + Muat Lagi 24 kartu |
| `assets/js/galeri_vidio.js` | addDoc×1, getDocs×1, deleteDoc×1 (L262,352,491) | getDocs -> `listVideo()` cache + Muat Lagi; addDoc/deleteDoc -> repo (invalidate/patch cache) |
| `assets/js/humas.js` | onSnapshot×1 (L24) | onSnapshot koleksi jabatan -> `listJabatan()` cache |
| `assets/js/index.js` | getDoc×1 (L156) | getDoc ppdb -> `getPpdb()` cache |
| `assets/js/informasi.js` | onSnapshot×3 (L36,118,271) | 3 onSnapshot seluruh koleksi -> `list*()` sekali per sesi (cache 30 mnt, dibagi dengan Data Siswa) |
| `assets/js/kelulusan.js` | onSnapshot×1, getDocs×1 (L62,162) | onSnapshot setting -> `getKelulusanSetting()` cache 5 mnt; getDocs seluruh koleksi -> `cariKelulusan()` query limit(1), fallback baca penuh (memori saja) |
| `assets/js/kesiswaan.js` | onSnapshot×2, getDoc×1, getDocs×1 (L139,179,208,260) | onSnapshot siswa -> `countSiswa()` (getCountFromServer); 4 getDoc + 1 getDocs pengurus -> 1 `listPengurusOsis()`; onSnapshot jabatan -> cache |
| `assets/js/kurikulum.js` | onSnapshot×1 (L33) | onSnapshot -> `getJabatan()` cache |
| `assets/js/profil.js` | onSnapshot×1 (L116) | onSnapshot -> `getProfil()` sekali + cache 15 mnt (dioptimalkan) |
| `assets/js/profil_guru.js` | getDocs×1 (L41) | getDocs guru -> `listGuru()` cache 30 mnt |
| `assets/js/sarpras.js` | onSnapshot×1 (L33) | onSnapshot -> `getJabatan()` cache |
| `assets/js/services.js` | getDocs×2, addDoc×2, deleteDoc×2, getDoc×1, setDoc×1 (L9,14,18,23,28,32…) | dipakai admin/statistik -> digantikan repo; diarsipkan |
| `assets/js/siswa.js` | setDoc×3, deleteDoc×2, getDocs×4, updateDoc×1, onSnapshot×1 (L39,70,124,175,204,267…) | onSnapshot + 4 getDocs + loop setDoc/updateDoc/deleteDoc -> list cache, writeBatch (impor, naik kelas, lulus), pratinjau |
| `assets/js/slider.js` | getDocs×1, addDoc×1, onSnapshot×1 (L20,81,97) | kode tidak dipakai halaman mana pun -> diarsipkan (dihapus dari situs) |
| `assets/js/untukindex.js` | getDocs×1 (L114) | getDocs limit 3 -> `listBerita(max 3)` cache |
| `berita_kesiswaan copy 3.html` | setDoc×1, getDocs×1 (L728,766) | dipindah ke repo data/*.repo.js; baca lewat cache; tulis dibandingkan dulu & invalidate (dioptimalkan) |
| `bk.html` | getDocs×1 (L1061) | dipindah ke repo data/*.repo.js; baca lewat cache; tulis dibandingkan dulu & invalidate (dioptimalkan) |
| `detail-berita.html` | getDoc×1, addDoc×1, onSnapshot×1, getDocs×1 (L910,1223,1322,1474) | dipindah ke repo data/*.repo.js; baca lewat cache; tulis dibandingkan dulu & invalidate (dioptimalkan) |
| `galeri.html` | getDocs×1 (L697) | dipindah ke repo data/*.repo.js; baca lewat cache; tulis dibandingkan dulu & invalidate (dioptimalkan) |
| `kurikulum.html` | getDoc×2, getDocs×2 (L515,534,688,879) | dipindah ke repo data/*.repo.js; baca lewat cache; tulis dibandingkan dulu & invalidate (dioptimalkan) |
| `program-kerja-osis.html` | onSnapshot×1, getDoc×2, getDocs×1 (L1468,1487,1551,1634) | dipindah ke repo data/*.repo.js; baca lewat cache; tulis dibandingkan dulu & invalidate (dioptimalkan) |
