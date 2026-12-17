import { getSambutan, simpanWebsite } from "../data/website.repo.js";
import { busy, watchDirty } from "../core/admin-ui.js";

async function load(){

  const d = await getSambutan();

  if(d){
    document.getElementById("isi").value = d.isi;
  }

}

window.simpan = busy(async function(){

  const isi = document.getElementById("isi").value;

  /* dilewati bila isi tidak berubah (tidak ada write sia-sia) */
  const hasil = await simpanWebsite("sambutan", { isi });

  alert(hasil.written ? "Sambutan berhasil disimpan" : "Tidak ada perubahan untuk disimpan");

});

load().catch((err) => console.error("Gagal memuat sambutan:", err));

/* peringatan jika meninggalkan halaman dengan perubahan yang belum disimpan */
watchDirty(document);
