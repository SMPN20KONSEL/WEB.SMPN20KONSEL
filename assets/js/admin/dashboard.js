import { countSiswa } from "../data/siswa.repo.js";
import { countGuru } from "../data/guru.repo.js";
import { countBerita } from "../data/berita.repo.js";
import { countGaleri } from "../data/galeri.repo.js";

/* ===== TOTAL (getCountFromServer + cache, bukan membaca seluruh koleksi) =====
   Menggantikan 4 onSnapshot yang membaca semua dokumen siswa/guru/berita/galeri. */
const tampil = (id, promise) =>
  promise
    .then((n) => { document.getElementById(id).innerText = n; })
    .catch((err) => console.error("Gagal memuat total " + id + ":", err));

tampil("totalSiswa", countSiswa());
tampil("totalGuru", countGuru());
tampil("totalBerita", countBerita());
tampil("totalGaleri", countGaleri());
