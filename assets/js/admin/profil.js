import { getProfil, simpanWebsite } from "../data/website.repo.js";
import { busy, watchDirty } from "../core/admin-ui.js";

/* ================= EDIT MODE ================= */

let editMode = false;

window.toggleEdit = () => {

  editMode = !editMode;

  document.querySelectorAll(".view")
  .forEach(el => {
    el.style.display = editMode ? "none" : "block";
  });

  document.querySelectorAll(".edit-input")
  .forEach(el => {
    el.style.display = editMode ? "block" : "none";
  });

  document.getElementById("btnSave")
  .style.display =
  editMode ? "inline-block" : "none";

};

/* ================= SIMPAN ================= */

window.simpanProfil = busy(async () => {

  const data = {

    /* IDENTITAS */

    nama: e_nama.value,
    npsn: e_npsn.value,
    alamat: e_alamat.value,
    kodepos: e_kodepos.value,
    desa: e_desa.value,
    kecamatan: e_kecamatan.value,
    kabupaten: e_kabupaten.value,
    provinsi: e_provinsi.value,
    status: e_status.value,
    waktu: e_waktu.value,
    jenjang: e_jenjang.value,

    /* DOKUMEN */

    naungan: e_naungan.value,
    sk_pendirian: e_sk_pendirian.value,
    tgl_pendirian: e_tgl_pendirian.value,
    sk_operasional: e_sk_operasional.value,
    tgl_operasional: e_tgl_operasional.value,
    akreditasi: e_akreditasi.value,
    sk_akreditasi: e_sk_akreditasi.value,
    tgl_akreditasi: e_tgl_akreditasi.value,
    iso: e_iso.value,

    /* PROFIL */

    sejarah: e_sejarah.value,
    visi: e_visi.value,
    misi: e_misi.value,
    tujuan: e_tujuan.value

  };

  try{

    const hasil = await simpanWebsite("profil", data);

    alert(hasil.written ? "Profil berhasil disimpan" : "Tidak ada perubahan untuk disimpan");

    loadProfil();

    toggleEdit();

  }catch(err){

    console.log(err);

    alert("Gagal menyimpan data");

  }

});

/* ================= LOAD DATA ================= */

async function loadProfil(){

  try{

    const tersimpan = await getProfil();

    let d = {};

    /* DEFAULT DATA */

    if(tersimpan){

      d = tersimpan;

    }else{

      d = {

        /* IDENTITAS */

        nama:"SMP Negeri 20 Konawe Selatan",
        npsn:"40401903",
        alamat:"Jl. Sabulakoa - Landono Desa Sabulakoa",
        kodepos:"93373",
        desa:"Sabulakoa",
        kecamatan:"Sabulakoa",
        kabupaten:"Kab. Konawe Selatan",
        provinsi:"Sulawesi Tenggara",
        status:"Negeri",
        waktu:"Pagi / 6 Hari",
        jenjang:"SMP",

        /* DOKUMEN */

        naungan:"Pemerintah Daerah",
        sk_pendirian:"07/O/1997",
        tgl_pendirian:"16-05-1997",
        sk_operasional:"107/O/1997",
        tgl_operasional:"16-05-1997",
        akreditasi:"B",
        sk_akreditasi:"40/BAP-SM/SULTRA/X/2017",
        tgl_akreditasi:"30-10-2017",
        iso:"Belum Bersertifikat",

        /* PROFIL */

        sejarah:
`SMP Negeri 20 Konawe Selatan, yang terletak di Jalan Poros Sabulakoa, Kecamatan Sabulakoa, Kabupaten Konawe Selatan, Provinsi Sulawesi Tenggara, merupakan lembaga pendidikan yang berdedikasi tinggi dalam mencetak generasi muda yang berkualitas.

Pada awalnya sekolah ini merupakan kelas jauh dari SMPN 1 Landono pada tahun 1997, kemudian berdiri sendiri menjadi SMPN 3 Landono dan berubah menjadi SMPN 20 Konawe Selatan hingga saat ini.`,

        visi:
`Mewujudkan Generasi Unggul Dalam Berprestasi Melalui Penguasaan Ilmu Pengetahuan Dan Teknologi Berdasarkan Iman Dan Taqwa.`,

        misi:
`Menumbuhkan penghayatan terhadap ajaran agama yang dianutnya.
Melaksanakan pembelajaran dan bimbingan secara efektif.
Menumbuhkan semangat keunggulan secara intensif kepada warga sekolah.
Mendorong dan membantu setiap siswa untuk mengenali potensi dirinya.
Mengembangkan manajemen partisipatif.`,

        tujuan:
`Menjadikan anak didik yang bertaqwa, cerdas, dan terampil dalam era globalisasi.`

      };

      /* AUTO SIMPAN DEFAULT */

      await simpanWebsite("profil", d);

    }

    /* ================= HEADER ================= */

    namaSekolah.innerText =
    d.nama || "-";

    alamatSekolah.innerText =
    d.alamat || "-";

    /* ================= LOOP VIEW ================= */

    for(const key in d){

      const view =
      document.getElementById("v_" + key);

      const edit =
      document.getElementById("e_" + key);

      /* VIEW */

      if(view){

        /* MISI */

        if(key === "misi"){

          const items =
          d[key]
          ?.split("\n")
          .filter(x => x.trim() !== "")
          .map(x => `<li>${x}</li>`)
          .join("");

          view.innerHTML =
          `<ul>${items}</ul>`;

        }

        /* SEJARAH */

        else if(key === "sejarah"){

          view.innerHTML =
          (d[key] || "")
          .replace(/\n/g,"<br><br>");

        }

        /* VISI & TUJUAN */

        else{

          view.innerText =
          d[key] || "-";

        }

      }

      /* INPUT */

      if(edit){

        edit.value =
        d[key] || "";

      }

    }

  }catch(err){

    console.log(err);

    alert("Gagal load data profil");

  }

}

loadProfil();

/* peringatan jika meninggalkan halaman dengan perubahan yang belum disimpan */
watchDirty(document);
