import { getSetting, simpanWebsite } from "../data/website.repo.js";
import { busy, watchDirty } from "../core/admin-ui.js";

/* LOAD */

async function loadData(){

  const d = await getSetting();

  if(d){

    namaSekolah.value = d.namaSekolah || "";
    motto.value = d.motto || "";
    email.value = d.email || "";
    telepon.value = d.telepon || "";
    alamat.value = d.alamat || "";

  }

}

/* SIMPAN */

window.simpan = busy(async () => {

  const hasil = await simpanWebsite("setting", {
    namaSekolah: namaSekolah.value,
    motto: motto.value,
    email: email.value,
    telepon: telepon.value,
    alamat: alamat.value
  });

  alert(hasil.written ? "Setting berhasil disimpan" : "Tidak ada perubahan untuk disimpan");

});

loadData().catch((err) => console.error("Gagal memuat pengaturan:", err));

/* peringatan jika meninggalkan halaman dengan perubahan yang belum disimpan */
watchDirty(document);
