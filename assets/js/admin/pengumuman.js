import { listPengumuman as ambilPengumuman, tambahPengumuman, hapusPengumuman, stamp } from "../data/pengumuman.repo.js";
import { busy, watchDirty } from "../core/admin-ui.js";

/* SIMPAN */

window.simpan = busy(async function(){

  const judul = document.getElementById("judul").value;
  const isi = document.getElementById("isi").value;
  const status = document.getElementById("status").value;

  if(!judul || !isi){
    alert("Lengkapi data");
    return;
  }

  await tambahPengumuman({
    judul,
    isi,
    status,
    createdAt: stamp()
  });

  await loadData();

});

/* LOAD (sekali baca + cache; dimuat ulang setelah tambah/hapus) */

async function loadData(){

  const rows = await ambilPengumuman();

  let html = "";

  rows.forEach(d=>{

    html += `
    <div class="pengumuman-card ${d.status}">

      <div class="pengumuman-header">

        <div class="badge ${d.status}">
          ${d.status.toUpperCase()}
        </div>

        <button class="btn btn-delete"
        onclick="hapus('${d.id}')">
          <i class="fas fa-trash"></i>
        </button>

      </div>

      <h3>${d.judul}</h3>

      <p>${d.isi}</p>

      <div class="footer-card">
        SMPN 20 KONSEL
      </div>

    </div>
    `;

  });

  document.getElementById("listPengumuman").innerHTML =
  html || "<p>Tidak ada data</p>";

}

/* HAPUS */

window.hapus = busy(async function(id){

  await hapusPengumuman(id);

  await loadData();

});

loadData().catch((err) => console.error("Gagal memuat pengumuman:", err));

/* peringatan jika meninggalkan halaman dengan perubahan yang belum disimpan */
watchDirty(document);
