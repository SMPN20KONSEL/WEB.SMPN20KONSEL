import { listSiswa, getSiswa } from "../data/siswa.repo.js";
import { listPengurusOsis, simpanPengurusOsis, hapusPengurusOsis } from "../data/pengurus-osis.repo.js";
import { busy } from "../core/admin-ui.js";

/* ======================================================
   ELEMENT
====================================================== */

const selectSiswa =
document.getElementById("selectSiswa");

const jabatanOsis =
document.getElementById("jabatanOsis");

const periodeOsis =
document.getElementById("periodeOsis");

const tablePengurusOsis =
document.getElementById("tablePengurusOsis");

/* ======================================================
   LOAD DATA SISWA
====================================================== */

async function loadDataSiswa(){

  selectSiswa.innerHTML = `

    <option value="">
      -- Pilih Siswa --
    </option>

  `;

  try{

    /* cache bersama halaman publik; urutan nama mengikuti urutan Firestore (kode karakter) */
    const daftarSiswa = (await listSiswa())
      .filter((s) => s.nama !== undefined)
      .sort((a, b) => (a.nama > b.nama) - (a.nama < b.nama));

    daftarSiswa.forEach((d) => {
      const docu = { id: d.id };

      selectSiswa.innerHTML += `

        <option value="${docu.id}">

          ${d.nama || '-'}
          • Kelas ${d.kelas || '-'}
          • NIS ${d.nis || '-'}

        </option>

      `;

    });

  }catch(err){

    console.log(err);

    alert("Gagal load data siswa");

  }

}

loadDataSiswa();
/* ======================================================
   PERIODE OTOMATIS TAHUN AJARAN
====================================================== */

function generatePeriode(){

  const sekarang =
  new Date();

  let tahunAwal =
  sekarang.getFullYear();

  const bulan =
  sekarang.getMonth() + 1;

  // Jika bulan Januari - Juni
  // masih tahun ajaran sebelumnya

  if(bulan < 7){

    tahunAwal =
    tahunAwal - 1;

  }

  const tahunAkhir =
  tahunAwal + 1;

  periodeOsis.value =
  `${tahunAwal} / ${tahunAkhir}`;

}

generatePeriode();

/* ======================================================
   TAMBAH PENGURUS
====================================================== */

window.tambahPengurusOsis = busy(async () => {

  const siswaId =
  selectSiswa.value;

  const jabatan =
  jabatanOsis.value;

  const periode =
  periodeOsis.value;

  if(!siswaId){

    alert("Pilih siswa terlebih dahulu");
    return;

  }

  if(!jabatan){

    alert("Pilih jabatan");
    return;

  }

  if(!periode){

    alert("Isi periode");
    return;

  }

  try{

    /* ================= AMBIL DATA SISWA ================= */

    const siswa = await getSiswa(siswaId);

    if(!siswa){
      alert("Data siswa tidak ditemukan");
      return;
    }

    /* ================= SIMPAN ================= */

let idDoc;

if(
  jabatan === "Ketua OSIS" ||
  jabatan === "Wakil Ketua" ||
  jabatan === "Sekretaris" ||
  jabatan === "Bendahara" ||
  jabatan === "Koordinator Bidang Kerja"
){

  // hanya 1 orang
  idDoc = jabatan
  .toLowerCase()
  .replace(/\s+/g,"_");

}else{

  // boleh banyak orang
  idDoc =
  jabatan
  .toLowerCase()
  .replace(/\s+/g,"_")
  + "_" + siswa.nis;

}

await simpanPengurusOsis(
  idDoc,
  {

    siswaId : siswaId,

    nama : siswa.nama || "",

    nis : siswa.nis || "",

    nisn : siswa.nisn || "",

    kelas : siswa.kelas || "",

    foto : siswa.foto || "",

    jabatan : jabatan,

    periode : periode,

    createdAt : Date.now()

  }

);
    alert("Pengurus berhasil ditambahkan");

    /* RESET FORM */

    selectSiswa.value = "";
    jabatanOsis.value = "";
    periodeOsis.value = "";

    loadPengurusOsis();

  }catch(err){

    console.log(err);

    alert("Gagal tambah pengurus");

  }

});

/* ======================================================
   LOAD PENGURUS
====================================================== */

async function loadPengurusOsis(){

  tablePengurusOsis.innerHTML = `

    <tr>
      <td colspan="9" style="text-align:center;">
        Memuat data...
      </td>
    </tr>

  `;

  try{

    const daftar = await listPengurusOsis({ orderBy: ["createdAt","desc"] });

    tablePengurusOsis.innerHTML = "";

    if(daftar.length === 0){

      tablePengurusOsis.innerHTML = `

        <tr>

          <td colspan="9" style="text-align:center;">

            Belum ada pengurus OSIS

          </td>

        </tr>

      `;

      return;

    }

    let no = 1;

    daftar.forEach((d) => {
      const docu = { id: d.id };

      tablePengurusOsis.innerHTML += `

        <tr>

          <td>${no++}</td>

          <td>

            <img
            src="../image/siswa/${d.nis}.jpg"
            class="preview"

            onerror="
            this.src='../image/siswa/user.png'
            ">

          </td>

          <td>
            ${d.nama || '-'}
          </td>

          <td>
            ${d.nis || '-'}
          </td>

          <td>
            ${d.nisn || '-'}
          </td>

          <td>
            ${d.kelas || '-'}
          </td>

          <td>

            <span class="badge">

              ${d.jabatan || '-'}

            </span>

          </td>

          <td>
            ${d.periode || '-'}
          </td>

          <td>

            <button
            class="btn-delete"
            onclick="hapusPengurusOsis('${docu.id}')">

              <i class="fas fa-trash"></i>

            </button>

          </td>

        </tr>

      `;

    });

  }catch(err){

    console.log(err);

    alert("Gagal load pengurus");

  }

}

loadPengurusOsis();

/* ======================================================
   HAPUS PENGURUS
====================================================== */

window.hapusPengurusOsis = busy(async (id) => {

  const konfirmasi = confirm(
    "Yakin ingin menghapus pengurus OSIS ini?"
  );

  if(!konfirmasi) return;

  try{

    await hapusPengurusOsis(id);

    alert("Pengurus berhasil dihapus");

    loadPengurusOsis();

  }catch(err){

    console.log(err);

    alert("Gagal menghapus pengurus");

  }

});
