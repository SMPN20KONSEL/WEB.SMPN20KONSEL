import { watchDirty, markClean } from "../core/admin-ui.js";
import { getKelulusanSetting, simpanWebsite } from "../data/website.repo.js";

/* =========================
   LOAD DATA
========================= */

async function loadData(){

  try{

    let d = await getKelulusanSetting();

    /* DEFAULT */

    if(!d){

      await simpanWebsite(
        "kelulusan",
        {

          aktif:true,

          label:
          "INFORMASI SEKOLAH",

          title:
`PENGUMUMAN
KELULUSAN SISWA`,

          desc:
`Portal resmi pengumuman kelulusan SMP Negeri 20 Konawe Selatan. Silakan cek hasil kelulusan menggunakan nomor ujian siswa.`,

          tanggal_pengumuman:
          "02 Juni 2026",

          jam_pengumuman:
          "10:00 WITA",

          welcome_title:
          "Selamat Datang",

          welcome_desc:
`Website resmi pengumuman kelulusan siswa SMP Negeri 20 Konawe Selatan.`,

          image:
          "image/guru.jpeg"

        }
      );

    }

    if(!d){

      d = await getKelulusanSetting({ force: true });

    }

    /* INPUT */

    document.getElementById(
    "aktif"
    ).checked =
    d.aktif ?? true;

    document.getElementById(
    "label"
    ).value =
    d.label || "";

    document.getElementById(
    "title"
    ).value =
    d.title || "";

    document.getElementById(
    "desc"
    ).value =
    d.desc || "";

    document.getElementById(
    "tanggal"
    ).value =
    d.tanggal_pengumuman || "";

    document.getElementById(
    "jam"
    ).value =
    d.jam_pengumuman || "";

    document.getElementById(
    "welcome_title"
    ).value =
    d.welcome_title || "";

    document.getElementById(
    "welcome_desc"
    ).value =
    d.welcome_desc || "";

    document.getElementById(
    "previewImage"
    ).src =
    "../" + (
      d.image ||
      "image/guru.jpeg"
    );

  }catch(err){

    console.log(err);

    alert(
      "Gagal load data"
    );

  }

}

loadData();

/* =========================
   SIMPAN DATA
========================= */

window.simpanData =
async () => {

  const btn =
  document.getElementById(
  "btnSave"
  );

  try{

    btn.innerHTML =
    '<i class="fas fa-spinner fa-spin"></i> Menyimpan...';

    btn.disabled = true;

    const hasil = await simpanWebsite(
      "kelulusan",
      {

        aktif:
        document.getElementById(
        "aktif"
        ).checked,

        label:
        document.getElementById(
        "label"
        ).value,

        title:
        document.getElementById(
        "title"
        ).value,

        desc:
        document.getElementById(
        "desc"
        ).value,

        tanggal_pengumuman:
        document.getElementById(
        "tanggal"
        ).value,

        jam_pengumuman:
        document.getElementById(
        "jam"
        ).value,

        welcome_title:
        document.getElementById(
        "welcome_title"
        ).value,

        welcome_desc:
        document.getElementById(
        "welcome_desc"
        ).value,

        image:
        "image/guru.jpeg"

      }
    );

    alert(
      hasil.written
      ? "Data berhasil disimpan"
      : "Tidak ada perubahan untuk disimpan"
    );

    markClean();

  }catch(err){

    console.log(err);

    alert(
      "Gagal menyimpan data"
    );

  }

  btn.innerHTML =
  '<i class="fas fa-save"></i> Simpan Data';

  btn.disabled = false;

};

/* peringatan jika meninggalkan halaman dengan perubahan yang belum disimpan */
watchDirty(document);
