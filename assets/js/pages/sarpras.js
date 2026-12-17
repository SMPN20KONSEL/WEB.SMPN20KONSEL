import { getJabatan } from "../data/jabatan.repo.js";

/* =========================
   BASE URL
========================= */

const BASE_URL = "./";

/* =========================
   DATA WAKASEK SARPRAS
========================= */

const fotoKepala =
document.getElementById("fotoKepala");

const nama =
document.getElementById("nama");

const hp =
document.getElementById("hp");

async function loadJabatan(){

  let data = null;

  try{
    data = await getJabatan("wakil-kepala-sekolah-bidang-sarana-dan-prasarana");
  }catch(err){
    console.error(err);
  }

  if(data){

    fotoKepala.src =
    `${BASE_URL}image/guru/${data.nip}.jpg`;

    fotoKepala.onerror = () => { fotoKepala.onerror = null;

      fotoKepala.src =
      `${BASE_URL}image/default.png`;

    };

    nama.textContent =
    data.nama || "-";

    hp.textContent =
    data.nohp || "-";

  }else{

    fotoKepala.src =
    `${BASE_URL}image/default.png`;

    nama.textContent =
    "Data tidak ditemukan";

    hp.textContent =
    "-";

  }

}

loadJabatan();