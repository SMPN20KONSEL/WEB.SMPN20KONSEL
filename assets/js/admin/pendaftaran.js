import { getPpdb, simpanWebsite } from "../data/website.repo.js";
import { busy, watchDirty } from "../core/admin-ui.js";

/* =========================
   EDIT MODE
========================= */

let editMode = false;

window.toggleEdit = () => {

  editMode = !editMode;

  /* VIEW */

  document
  .querySelectorAll(".view")
  .forEach(el => {

    el.style.display =
    editMode ? "none" : "block";

  });

  /* INPUT */

  document
  .querySelectorAll(".edit-input")
  .forEach(el => {

    el.style.display =
    editMode ? "block" : "none";

  });

  /* SWITCH */

  document
  .querySelectorAll(".switch")
  .forEach(el => {

    el.style.display =
    editMode ? "flex" : "none";

  });

  /* DATE */

  document
  .querySelectorAll(".edit-input-box")
  .forEach(el => {

    el.style.display =
    editMode ? "flex" : "none";

  });

  /* BUTTON */

  document.getElementById("btnSave")
  .style.display =
  editMode ? "inline-block" : "none";

};

/* =========================
   SIMPAN DATA
========================= */

window.simpanPPDB = busy(async () => {

  try{

    const data = {

      /* STATUS */

      is_active:
      document.getElementById(
      "e_is_active"
      ).checked,

      close_date:
      document.getElementById(
      "e_close_date"
      ).value,

      /* TITLE */

      title:
      document.getElementById(
      "e_title"
      ).value,

      /* DESC */

      desc:
      document.getElementById(
      "e_desc"
      ).value,

      /* TIMELINE */

      timeline:[

        {
          title:
          document.getElementById(
          "e_title1"
          ).value,

          date:
          document.getElementById(
          "e_date1"
          ).value,

          icon:"calendar"
        },

        {
          title:
          document.getElementById(
          "e_title2"
          ).value,

          date:
          document.getElementById(
          "e_date2"
          ).value,

          icon:"user"
        },

        {
          title:
          document.getElementById(
          "e_title3"
          ).value,

          date:
          document.getElementById(
          "e_date3"
          ).value,

          icon:"bullhorn"
        }

      ]

    };

    const hasil = await simpanWebsite("ppdb", data);

    alert(
      hasil.written
      ? "Data PPDB berhasil disimpan"
      : "Tidak ada perubahan untuk disimpan"
    );

    loadPPDB();

    toggleEdit();

  }catch(err){

    console.log(err);

    alert(
      "Gagal menyimpan data"
    );

  }

});

/* =========================
   LOAD DATA
========================= */

async function loadPPDB(){

  try{

    const tersimpan = await getPpdb();

    let d = {};

    /* DEFAULT DATA */

    if(tersimpan){

      d = tersimpan;

    }else{

      d = {

        is_active:true,

        close_date:"2026-06-20",

        title:
`SPMB SMPN 20 KONAWE SELATAN
TAHUN AJARAN 2026/2027`,

        desc:
`SMP Negeri 20 Konawe Selatan membuka pendaftaran peserta didik baru Tahun Ajaran 2026/2027.`,

        timeline:[

          {
            title:
            "Pembukaan Pendaftaran",

            date:
            "01 Juni 2026",

            icon:"calendar"
          },

          {
            title:
            "Seleksi & Verifikasi",

            date:
            "10 - 15 Juni 2026",

            icon:"user"
          },

          {
            title:
            "Pengumuman",

            date:
            "20 Juni 2026",

            icon:"bullhorn"
          }

        ]

      };

      await simpanWebsite("ppdb", d);

    }

    /* TITLE */

    document.getElementById(
    "v_title"
    ).innerText =
    d.title || "-";

    document.getElementById(
    "e_title"
    ).value =
    d.title || "";

    /* DESC */

    document.getElementById(
    "v_desc"
    ).innerText =
    d.desc || "-";

    document.getElementById(
    "e_desc"
    ).value =
    d.desc || "";

    /* =========================
       AUTO STATUS
    ========================= */

    const today =
    new Date();

    let isActive =
    d.is_active ?? true;

    /* TANGGAL TUTUP */

    if(d.close_date){

      const closeDate =
      new Date(d.close_date);

      closeDate.setHours(
        23,59,59,999
      );

      if(today > closeDate){

        isActive = false;

      }

    }

    /* CHECKBOX */

    document.getElementById(
    "e_is_active"
    ).checked =
    isActive;

    /* DATE */

    document.getElementById(
    "e_close_date"
    ).value =
    d.close_date || "";

    /* STATUS TEXT */

    document.getElementById(
    "v_status_text"
    ).innerText =
    isActive
    ? "PPDB Sedang Dibuka"
    : "PPDB Sudah Ditutup";

    /* TIMELINE */

    const timeline =
    d.timeline || [];

    timeline.forEach((item,index)=>{

      const no =
      index + 1;

      /* VIEW */

      const vTitle =
      document.getElementById(
      "v_title" + no
      );

      const vDate =
      document.getElementById(
      "v_date" + no
      );

      /* INPUT */

      const eTitle =
      document.getElementById(
      "e_title" + no
      );

      const eDate =
      document.getElementById(
      "e_date" + no
      );

      /* TITLE */

      if(vTitle){

        vTitle.innerText =
        item.title || "-";

      }

      if(eTitle){

        eTitle.value =
        item.title || "";

      }

      /* DATE */

      if(vDate){

        vDate.innerText =
        item.date || "-";

      }

      if(eDate){

        eDate.value =
        item.date || "";

      }

    });

  }catch(err){

    console.log(err);

    alert(
      "Gagal load data"
    );

  }

}

/* =========================
   INIT
========================= */

loadPPDB();

/* peringatan jika meninggalkan halaman dengan perubahan yang belum disimpan */
watchDirty(document);
