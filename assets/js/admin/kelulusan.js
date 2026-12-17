import { getSiswa, listSiswa } from "../data/siswa.repo.js";
import { listKelulusan as ambilKelulusan, simpanKelulusan, planKelulusan, commitKelulusan } from "../data/kelulusan.repo.js";
import { TTL } from "../data/cache.js";
import { loadXlsx } from "../core/lazy-libs.js";
import { previewImport } from "../core/import-preview.js";

/* =========================
   ELEMENT
========================= */

const cariBtn =
document.getElementById(
"cariBtn"
);

const simpanBtn =
document.getElementById(
"simpanBtn"
);

const importBtn =
document.getElementById(
"importBtn"
);

const namaEl =
document.getElementById(
"nama"
);

const kelasEl =
document.getElementById(
"kelas"
);

const genderEl =
document.getElementById("gender");

const nisEl =
document.getElementById(
"nis"
);

const nisnEl =
document.getElementById(
"nisn"
);

const nomorUjianEl =
document.getElementById(
"nomorUjian"
);

const statusEl =
document.getElementById(
"status"
);

const previewBody =
document.getElementById(
"previewBody"
);

/* =========================
   LOAD DATA
========================= */

async function loadKelulusan(opt = {}){

  previewBody.innerHTML = `
    <tr>
      <td colspan="6"
      style="
      text-align:center;
      padding:30px;
      ">
        Memuat data...
      </td>
    </tr>
  `;

  try{

    const daftar = await ambilKelulusan(opt);

    previewBody.innerHTML = "";

    if(daftar.length === 0){

      previewBody.innerHTML = `
        <tr>
          <td colspan="6"
          style="
          text-align:center;
          padding:30px;
          ">
            Belum ada data kelulusan
          </td>
        </tr>
      `;

      return;

    }

    let semuaData = daftar.map(({ id, ...isi }) => isi);

    semuaData.sort((a,b)=>{

      return (
        a.nama || ""
      ).localeCompare(
        b.nama || ""
      );

    });

    semuaData.forEach((data)=>{

      previewBody.innerHTML += `

        <tr>

          <td>
            ${data.nama || "-"}
          </td>

          <td>
            ${data.kelas || "-"}
          </td>

          <td>
            ${data.nis || "-"}
          </td>

          <td>
            ${data.nisn || "-"}
          </td>

          <td>
            ${data.nomorUjian || "-"}
          </td>

<td>
  <select class="status-select" data-nis="${data.nis}">
    <option value="LULUS" ${data.status === "LULUS" ? "selected" : ""}>LULUS</option>
    <option value="TIDAK LULUS" ${data.status === "TIDAK LULUS" ? "selected" : ""}>TIDAK LULUS</option>
  </select>
</td>

        </tr>

      `;

    });

  }catch(error){

    console.log(error);

    previewBody.innerHTML = `
      <tr>
        <td colspan="6"
        style="
        text-align:center;
        padding:30px;
        color:red;
        ">
          Gagal memuat data
        </td>
      </tr>
    `;

  }

}

/* =========================
   AMBIL DATA SISWA
========================= */

cariBtn.addEventListener(

"click",

async ()=>{

  const nisCari =
  document
  .getElementById(
    "nisCari"
  )
  .value
  .trim();

  if(!nisCari){

    alert(
      "Masukkan NIS siswa"
    );

    return;

  }

  try{

    const data = await getSiswa(nisCari);

    if(data){

      namaEl.value =
      data.nama || "";

      kelasEl.value =
      data.kelas || "";

      nisEl.value =
      data.nis || "";

      nisnEl.value =
      data.nisn || "";

      alert(
        "Data siswa ditemukan"
      );

    }else{

      alert(
        "Data siswa tidak ditemukan"
      );

    }

  }catch(error){

    console.log(error);

    alert(
      "Gagal mengambil data"
    );

  }

}

);

/* =========================
   SIMPAN
========================= */

simpanBtn.addEventListener(

"click",

async ()=>{

  const nama =
  namaEl.value;

  const kelas =
  kelasEl.value;

  const nis =
  nisEl.value;

  const nisn =
  nisnEl.value;

  const nomorUjian =
  nomorUjianEl.value
  .trim();

  const status =
  statusEl.value;

  if(
    !nama ||
    !kelas ||
    !nis ||
    !nisn ||
    !nomorUjian
  ){

    alert(
      "Lengkapi data"
    );

    return;

  }

  try{

    simpanBtn.innerHTML =
    `
      <i class="fas fa-spinner fa-spin"></i>
      Menyimpan...
    `;

    simpanBtn.disabled =
    true;

const hasil = await simpanKelulusan(
  nis,
  {
    nama,
    kelas,
    nis,
    nisn,
    gender, // ✅ TAMBAHKAN INI
    nomorUjian,
    status,
    timestamp: new Date()
  },
  { merge: true } // update aman; dilewati bila tidak ada perubahan
);

    alert(
      hasil.written
      ? "Data berhasil disimpan"
      : "Tidak ada perubahan untuk disimpan"
    );

    loadKelulusan();

  }catch(error){

    console.log(error);

    alert(
      "Gagal menyimpan data"
    );

  }

  simpanBtn.innerHTML =
  `
    <i class="fas fa-save"></i>
    Simpan Kelulusan
  `;

  simpanBtn.disabled =
  false;

}

);

/* =========================
   IMPORT EXCEL
========================= */

importBtn.addEventListener(

"click",

async ()=>{

  const fileInput =
  document.getElementById(
    "excelFile"
  );

  const file =
  fileInput.files[0];

  if(!file){

    alert(
      "Pilih file Excel"
    );

    return;

  }

  try{

    importBtn.innerHTML =
    `
      <i class="fas fa-spinner fa-spin"></i>
      Mengimport...
    `;

    importBtn.disabled =
    true;

    const XLSX = await loadXlsx("full");

    const data =
    await file.arrayBuffer();

    const workbook =
    XLSX.read(
      data,
      {
        type:"array"
      }
    );

    const sheet =
    workbook.Sheets[
      workbook.SheetNames[0]
    ];

    const rows =
    XLSX.utils.sheet_to_json(
      sheet
    );

    let gagal = 0;

    /* data siswa dari cache (tanpa getDoc per baris) */
    const peta = new Map((await listSiswa()).map((s) => [s.id, s]));

    const items = [];

    for(const row of rows){

      const nis = String(row.nis || row.NIS || "").trim();

      const nisn = String(row.nisn || row.NISN || "").trim();

      const nomorUjian = String(
        row.nomorUjian ||
        row.nomor_ujian ||
        row["nomor ujian"] ||
        ""
      ).trim();

      const status = String(row.status || row.STATUS || "").trim();

      if(!nis || !nisn || !nomorUjian || !status){
        gagal++;
        continue;
      }

      const siswa = peta.get(nis);

      if(siswa){

        items.push({
          id: nis,
          data: {
            nama: siswa.nama || "",
            kelas: siswa.kelas || "",
            gender: siswa.gender || "",
            nis,
            nisn,
            nomorUjian,
            status,
            timestamp: new Date()
          }
        });

      }else{
        gagal++;
      }

    }

    /* bandingkan dengan data tersimpan (pembanding maks. 2 menit), lalu pratinjau */
    const existing = await ambilKelulusan({ ttl: TTL.short });

    const rencana = planKelulusan(items, existing);

    const lanjut = await previewImport(rencana, {
      judul: "Pratinjau Impor Kelulusan",
      label: (it) => `${it.data.nama} (NIS ${it.id})`
    });

    if(!lanjut){

      alert("Import dibatalkan. Tidak ada data yang ditulis.");

    }else{

      /* hanya baru + berubah yang ditulis, lewat writeBatch */
      const hasil = await commitKelulusan(rencana);

      alert(
        "Import selesai\n\n" +
        "Ditulis: " + hasil.ditulis +
        "\nTidak berubah (dilewati): " + hasil.dilewati +
        "\nGagal: " + gagal
      );

    }

    loadKelulusan();

  }catch(error){

    console.log(error);

    alert(
      "Import gagal"
    );

  }

  importBtn.innerHTML =
  `
    <i class="fas fa-file-excel"></i>
    Import Excel
  `;

  importBtn.disabled =
  false;

}

);

/* =========================
   LOAD AWAL
========================= */

loadKelulusan();
document.addEventListener("change", async (e) => {
  if(e.target.classList.contains("status-select")){

    const nis = e.target.getAttribute("data-nis");
    const statusBaru = e.target.value;

    try{
      const hasil = await simpanKelulusan(nis, { status: statusBaru }, { merge: true });

      alert(hasil.written ? "Status berhasil diperbarui" : "Status tidak berubah");

      loadKelulusan();

    }catch(err){
      console.log(err);
      alert("Gagal update status");
    }
  }
});
