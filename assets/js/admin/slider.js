import { listGuru } from "../data/guru.repo.js";
import { listJabatan as ambilJabatan, simpanJabatan, hapusJabatan } from "../data/jabatan.repo.js";
import { busy, watchDirty } from "../core/admin-ui.js";

/* ================= BASE URL ================= */

const BASE_URL = "../";

/* ================= ELEMENT ================= */

const guruSelect =
document.getElementById("guruSelect");

const preview =
document.getElementById("preview");

const output =
document.getElementById("output");

/* ================= DATA ================= */

let guruList = [];
let selectedGuru = null;

/* ================= LOAD GURU ================= */

async function loadGuru(){

  try{

    const daftarGuru = await listGuru();

    guruSelect.innerHTML = `
      <option value="">
        -- Pilih Guru --
      </option>
    `;

    guruList = [];

    daftarGuru.forEach((data)=>{
      const docSnap = { id: data.id };

      const guru = {
        uid: docSnap.id,

        nama: data.nama || "-",

        nip: data.nip || "-",

        nohp: data.nohp || "-"

      };

      guruList.push(guru);

      guruSelect.innerHTML += `
        <option value="${docSnap.id}">
          ${data.nama}
        </option>
      `;

    });

  }catch(err){

    console.log(err);

    alert(
      "ERROR LOAD GURU:\n" +
      err.message
    );

  }

}

/* ================= PILIH GURU ================= */

guruSelect.addEventListener("change", ()=>{

  const uid = guruSelect.value;

  selectedGuru = guruList.find(
    g => g.uid === uid
  );

  if(selectedGuru){

    preview.innerHTML = `

      <img
        src="${BASE_URL}image/guru/${selectedGuru.nip}.jpg"
        onerror="this.onerror=null;this.src='${BASE_URL}image/default.png'"
      >

      <h3>${selectedGuru.nama}</h3>

      <p>${selectedGuru.nip}</p>

      <p>${selectedGuru.nohp}</p>

    `;

  }else{

    preview.innerHTML = `
      <p>Pilih guru untuk melihat data</p>
    `;

  }

});

/* ================= SIMPAN ================= */

window.simpan = busy(async function(){

  try{

    const judul =
      document.getElementById("judul").value;

    const jabatan =
      document.getElementById("jabatan").value;

    if(
      judul === "" ||
      jabatan === "" ||
      !selectedGuru
    ){

      alert("Lengkapi data!");
      return;

    }

    const idDoc =
      judul
      .toLowerCase()
      .replace(/\s+/g,"-");

    await simpanJabatan(
      idDoc,
      {

        judul: judul,

        uid: selectedGuru.uid,

        nama: selectedGuru.nama,

        nip: selectedGuru.nip,

        nohp: selectedGuru.nohp,

        jabatan: jabatan

      }

    );

    alert("Data berhasil disimpan");

    await renderData();

    document.getElementById(
      "judul"
    ).selectedIndex = 0;

    document.getElementById(
      "jabatan"
    ).selectedIndex = 0;

    guruSelect.selectedIndex = 0;

    selectedGuru = null;

    preview.innerHTML = `
      <p>Pilih guru untuk melihat data</p>
    `;

  }catch(err){

    console.log(err);

    alert(
      "Gagal menyimpan:\n" +
      err.message
    );

  }

});

/* ================= HAPUS ================= */

window.hapusData = busy(async function(id){

  const konfirmasi =
  confirm("Yakin ingin menghapus data?");

  if(!konfirmasi) return;

  try{

    await hapusJabatan(id);

    alert("Data berhasil dihapus");

    await renderData();

  }catch(err){

    console.log(err);

    alert(
      "Gagal menghapus:\n" +
      err.message
    );

  }

});

/* ================= RENDER ================= */

async function renderData(){

  let rows = [];

  try{
    rows = await ambilJabatan();
  }catch(err){
    console.error(err);
    return;
  }

  {
      output.innerHTML = "";

      if(rows.length === 0){

        output.innerHTML = `
          <p>Belum ada data</p>
        `;

        return;

      }

      rows.forEach((d)=>{
        const docSnap = { id: d.id };

        const judul =
          d.judul || "-";

        output.innerHTML += `

          <div class="section-title">
            ${judul.toUpperCase()}
          </div>

          <table>

            <tr>
              <th>Foto</th>
              <th>Nama</th>
              <th>NIP</th>
              <th>No HP</th>
              <th>Jabatan</th>
              <th>Aksi</th>
            </tr>

            <tr>

              <td>

                <img
                  src="${BASE_URL}image/guru/${d.nip}.jpg"
                  onerror="this.onerror=null;this.src='${BASE_URL}image/default.png'"
                >

              </td>

              <td>${d.nama || "-"}</td>

              <td>${d.nip || "-"}</td>

              <td>${d.nohp || "-"}</td>

              <td>${d.jabatan || "-"}</td>

              <td>

                <button
                  onclick="hapusData('${docSnap.id}')"
                  style="
                    background:red;
                    color:white;
                    border:none;
                    padding:8px 12px;
                    border-radius:8px;
                    cursor:pointer;
                  "
                >
                  Hapus
                </button>

              </td>

            </tr>

          </table>

        `;
      });

  }

}

/* ================= LOAD ================= */

loadGuru();
renderData();

/* peringatan jika meninggalkan halaman dengan perubahan yang belum disimpan */
watchDirty(document);
