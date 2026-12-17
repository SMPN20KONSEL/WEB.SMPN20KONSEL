import { listGaleri as ambilGaleri, tambahGaleri, hapusGaleri, stamp } from "../data/galeri.repo.js";
import { busy } from "../core/admin-ui.js";

/* ================= PREVIEW ================= */

gambar.onchange = (e) => {

  const file = e.target.files[0];

  if(!file) return;

  const reader = new FileReader();

  reader.onload = (ev) => {
    preview.src = ev.target.result;
    preview.style.display = "block";
  };

  reader.readAsDataURL(file);

};

/* ================= SIMPAN ================= */

window.simpan = busy(async () => {

  if(!judul.value){
    alert("Isi judul!");
    return;
  }

  const file = gambar.files[0];

  const path = file ? "../Galeri/" + file.name : "";

  await tambahGaleri({
    judul: judul.value,
    gambar: path,
    keterangan: keterangan.value,
    createdAt: stamp()
  });

  alert("Data tersimpan (upload file manual ke folder Galeri)");

  judul.value="";
  gambar.value="";
  keterangan.value="";
  preview.style.display="none";

  await muat();

});

/* ================= TAMPIL (sekali baca + cache; dimuat ulang setelah tambah/hapus) ================= */

async function muat(opt = {}){

  const rows = await ambilGaleri({ orderBy: ["createdAt","desc"], ...opt });

  let html="";

  rows.forEach(data=>{

    html += `
    <div class="galeri-card">

      <img src="${data.gambar || 'https://via.placeholder.com/400'}">

      <div class="galeri-content">

        <h3>${data.judul}</h3>

        <p>${data.keterangan || "-"}</p>

        <div class="footer-card">

          <span class="tanggal">Galeri</span>

          <button class="btn btn-delete" onclick="hapus('${data.id}')">
            <i class="fas fa-trash"></i>
          </button>

        </div>

      </div>

    </div>`;

  });

  listGaleri.innerHTML = html || `<div class="empty">Belum ada data galeri</div>`;

}

/* ================= HAPUS ================= */

window.hapus = busy(async (id)=>{

  if(confirm("Hapus?")){

    await hapusGaleri(id);

    await muat();

  }

});

muat().catch((err) => console.error("Gagal memuat galeri:", err));
