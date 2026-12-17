import { countGuru } from "../data/guru.repo.js";
import { countSiswa } from "../data/siswa.repo.js";
import { simpanWebsite } from "../data/website.repo.js";
import { busy } from "../core/admin-ui.js";

/* Jumlah dihitung di server (getCountFromServer) — tidak lagi membaca seluruh koleksi guru & siswa. */

async function load(){

  guru.innerText = await countGuru();
  siswa.innerText = await countSiswa();

}

window.sync = busy(async () => {

  /* sinkronisasi memaksa hitung ulang dari server */
  const g = await countGuru({ force: true });
  const s = await countSiswa({ force: true });

  const hasil = await simpanWebsite("statistik", {
    guru: g,
    siswa: s,
    alumni: 840   // nilai tetap seperti kode sebelumnya (lihat catatan di laporan)
  });

  guru.innerText = g;
  siswa.innerText = s;

  alert(hasil.written ? "Statistik updated" : "Statistik sudah sesuai (tidak ada yang ditulis)");

});

load().catch((err) => console.error("Gagal memuat statistik:", err));
