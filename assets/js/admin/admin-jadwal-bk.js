import { listJadwalBk, tambahJadwalBk, ubahJadwalBk, hapusJadwalBk } from "../data/jadwalbk.repo.js";
import { busy } from "../core/admin-ui.js";

/* ================= LOAD DATA ================= */

async function loadData(){

  const tabel =
  document.getElementById("tabel");

  tabel.innerHTML = `
    <tr>
      <td
      colspan="5"
      class="empty">
      Memuat data...
      </td>
    </tr>
  `;

  try{

    const daftar = await listJadwalBk({ orderBy: ["hari","asc"] });

    tabel.innerHTML = "";

    if(daftar.length === 0){

      tabel.innerHTML = `
        <tr>
          <td
          colspan="5"
          class="empty">

          Belum ada data jadwal

          </td>
        </tr>
      `;

      return;
    }

    daftar.forEach((data)=>{
      const d = { id: data.id };

      tabel.innerHTML += `

      <tr>

        <td>${data.hari}</td>

        <td>${data.jam}</td>

        <td>${data.layanan}</td>

        <td>${data.ruangan}</td>

        <td>

          <div class="actions">

            <button
            class="edit-btn"

            onclick="
            editData(
            '${d.id}',
            '${data.hari}',
            '${data.jam}',
            '${data.layanan}',
            '${data.ruangan}'
            )">

            <i class="fa-solid fa-pen"></i>

            </button>

            <button
            class="delete-btn"

            onclick="
            hapusData(
            '${d.id}'
            )">

            <i class="fa-solid fa-trash"></i>

            </button>

          </div>

        </td>

      </tr>

      `;
    });

  }catch(err){

    console.error(err);

    tabel.innerHTML = `
      <tr>
        <td
        colspan="5"
        class="empty">

        Gagal memuat data

        </td>
      </tr>
    `;
  }
}

/* ================= SIMPAN ================= */

window.simpanData = busy(async function(){

  const id =
  document.getElementById("docId").value;

  const hari =
  document.getElementById("hari").value;

  const jam =
  document.getElementById("jam").value;

  const layanan =
  document.getElementById("layanan").value;

  const ruangan =
  document.getElementById("ruangan").value;

  if(
    !hari ||
    !jam ||
    !layanan ||
    !ruangan
  ){
    alert(
      "Lengkapi data!"
    );
    return;
  }

  try{

    if(id){

      const hasil = await ubahJadwalBk(
        id,
        {
          hari,
          jam,
          layanan,
          ruangan
        }
      );

      alert(
        hasil.written
        ? "Data berhasil diupdate"
        : "Tidak ada perubahan untuk disimpan"
      );

    }else{

      await tambahJadwalBk({

        hari,
        jam,
        layanan,
        ruangan,

        createdAt:
        new Date()

      });

      alert(
        "Data berhasil disimpan"
      );

    }

    resetForm();

    loadData();

  }catch(err){

    console.error(err);

    alert(err.message);

  }

});

/* ================= EDIT ================= */

window.editData =
function(
  id,
  hari,
  jam,
  layanan,
  ruangan
){

  document.getElementById(
    "docId"
  ).value = id;

  document.getElementById(
    "hari"
  ).value = hari;

  document.getElementById(
    "jam"
  ).value = jam;

  document.getElementById(
    "layanan"
  ).value = layanan;

  document.getElementById(
    "ruangan"
  ).value = ruangan;

  document.getElementById(
    "btnSimpan"
  ).innerHTML = `

    <i class="fa-solid fa-pen"></i>

    Update Jadwal

  `;

  window.scrollTo({
    top:0,
    behavior:"smooth"
  });

};

/* ================= HAPUS ================= */

window.hapusData =
async function(id){

  const konfirmasi =
  confirm(
    "Yakin ingin menghapus data?"
  );

  if(!konfirmasi) return;

  try{

    await hapusJadwalBk(id);

    loadData();

  }catch(err){

    console.error(err);

    alert(err.message);

  }

};

/* ================= RESET ================= */

function resetForm(){

  document.getElementById(
    "docId"
  ).value = "";

  document.getElementById(
    "hari"
  ).value = "";

  document.getElementById(
    "jam"
  ).value = "";

  document.getElementById(
    "layanan"
  ).value = "";

  document.getElementById(
    "ruangan"
  ).value = "";

  document.getElementById(
    "btnSimpan"
  ).innerHTML = `

    <i class="fa-solid fa-floppy-disk"></i>

    Simpan Jadwal

  `;

}

/* ================= INIT ================= */

loadData();
