import { listJabatan } from "../data/jabatan.repo.js";

/* ================= BASE URL ================= */

const BASE_URL = "./";

/* ================= TEAM ================= */

const container =
document.getElementById("teamContainer");

/* ================= KONTAK ================= */

const kontakHumas =
document.getElementById("kontakHumas");

/* ================= REALTIME ================= */

async function loadHumas(){

  let rows = [];

  try{
    rows = await listJabatan();
  }catch(err){
    console.error(err);
    return;
  }

  container.innerHTML = "";

  rows.forEach((data) => {

      /* HANYA HUMAS */

      if(
        data.judul?.toLowerCase() !==
        "wakil kepala sekolah bidang humas"
      ){
        return;
      }

      /* FOTO BERDASARKAN NIP */

      const foto =
      `${BASE_URL}image/guru/${data.nip}.jpg`;

      /* TEAM CARD */

      container.innerHTML += `

        <div class="team-card">

          <img
            src="${foto}"
            alt="${data.nama || '-'}"
            onerror="this.onerror=null;this.src='${BASE_URL}image/default.png'"
          >

          <h3>
            ${data.nama || "-"}
          </h3>

          <p>
            ${data.jabatan || "-"}
          </p>

        </div>

      `;

      /* KONTAK HUMAS */

      if(kontakHumas){

        kontakHumas.innerHTML = `

          <i class="fas fa-phone"></i>
          ${data.nohp || "-"}

        `;

      }

  });

}

loadHumas();
