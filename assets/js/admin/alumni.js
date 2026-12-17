import { listAlumni as ambilAlumni, simpanAlumni, planAlumni, commitAlumni } from "../data/alumni.repo.js";
import { TTL } from "../data/cache.js";
import { loadXlsx } from "../core/lazy-libs.js";
import { previewImport } from "../core/import-preview.js";
import { createLoadMore } from "../core/load-more.js";
import { busy } from "../core/admin-ui.js";

/* =========================
   FOTO PATH
========================= */

const FOTO = "../image/siswa/";

/* =========================
   FORMAT GENDER (FIX)
========================= */

function formatGender(g){

  if(!g) return "-";

  g = String(g).trim().toUpperCase();

  if(
    g === "L" ||
    g === "LK" ||
    g === "LAKI-LAKI" ||
    g === "LAKI LAKI"
  ){
    return "Laki-laki";
  }

  if(
    g === "P" ||
    g === "PR" ||
    g === "PEREMPUAN"
  ){
    return "Perempuan";
  }

  return g;
}

/* =========================
   LOAD ALUMNI
========================= */

const PAGE_SIZE = 50;
let tampil = PAGE_SIZE;
let semuaAlumni = [];

const muat = createLoadMore(
  document.getElementById("alumniTable").closest("table") || document.getElementById("alumniTable"),
  () => { tampil += PAGE_SIZE; renderAlumni(); }
);

function renderAlumni(){

  let html = "";

  semuaAlumni.slice(0, tampil).forEach(a=>{

    html += `
    <tr>
      <td>
        <img class="foto"
        src="${FOTO}${a.nis}.jpg"
        onerror="this.onerror=null;this.src='https://cdn-icons-png.flaticon.com/512/3135/3135715.png'">
      </td>
      <td>${a.nis || "-"}</td>
      <td>${a.nama || "-"}</td>
      <td>${a.gender || "-"}</td>
      <td>${a.kelas || "-"}</td>
      <td>${a.tahunLulus || "-"}</td>
    </tr>
    `;

  });

  document.getElementById("alumniTable").innerHTML =
  html || `<tr><td colspan="6">Belum ada data alumni</td></tr>`;

  muat.show(semuaAlumni.length > tampil);

}

async function loadAlumni({ force = false } = {}){

  semuaAlumni = await ambilAlumni({ force });

  tampil = PAGE_SIZE;

  renderAlumni();

}

loadAlumni().catch((err) => console.error("Gagal memuat alumni:", err));

/* =========================
   TAMBAH ALUMNI MANUAL (FIX GENDER)
========================= */

window.tambahAlumniManual = busy(async () => {

  const nis = document.getElementById("nis").value.trim();
  const nama = document.getElementById("nama").value.trim();
  const gender = document.getElementById("gender").value;
  const kelas = document.getElementById("kelas").value.trim();
  const tahun = document.getElementById("tahun").value.trim();

  if(!nis || !nama){
    alert("NIS dan Nama wajib diisi");
    return;
  }

  try{

    const hasil = await simpanAlumni(nis,{

      nis,
      nama,
      gender: formatGender(gender),
      kelas: kelas || "-",
      tahunLulus: tahun || "-",
      status:"alumni"
    });

    alert(hasil.written ? "Alumni berhasil ditambahkan" : "Data alumni sudah sama, tidak ada yang ditulis");

    document.getElementById("nis").value = "";
    document.getElementById("nama").value = "";
    document.getElementById("gender").value = "";
    document.getElementById("kelas").value = "";
    document.getElementById("tahun").value = "";

    loadAlumni();

  }catch(err){
    console.error(err);
    alert("Gagal menambah alumni");
  }

});

/* =========================
   IMPORT ALUMNI EXCEL (FIX GENDER)
========================= */

window.importAlumniExcel = busy(async () => {

  const file = document.getElementById("fileAlumni").files[0];

  if(!file){
    alert("Pilih file Excel");
    return;
  }

  try{

    const XLSX = await loadXlsx("style");

    const data = await file.arrayBuffer();

    const workbook = XLSX.read(data,{type:"array"});

    const sheet = workbook.Sheets[workbook.SheetNames[0]];

    const rows = XLSX.utils.sheet_to_json(sheet,{defval:""});

    const items = [];

    for(const r of rows){

      if(!r.nis) continue;

      items.push({
        id: String(r.nis),
        data: {
          nis: String(r.nis),
          nama: r.nama || "-",
          gender: formatGender(r.gender),
          kelas: r.kelas || "-",
          tahunLulus: r.tahunLulus || "-",
          status:"alumni"
        }
      });

    }

    /* pratinjau: baru / berubah / sama. Hanya baru + berubah ditulis (writeBatch). */
    const rencana = planAlumni(items, await ambilAlumni({ ttl: TTL.short }));

    const lanjut = await previewImport(rencana, {
      judul: "Pratinjau Impor Alumni",
      label: (it) => `${it.data.nama} (NIS ${it.id}, lulus ${it.data.tahunLulus})`
    });

    if(!lanjut){
      alert("Import dibatalkan. Tidak ada data yang ditulis.");
      return;
    }

    const hasil = await commitAlumni(rencana);

    alert(`Import sukses (ditulis ${hasil.ditulis}, tidak berubah ${hasil.dilewati}) alumni`);

    document.getElementById("fileAlumni").value = "";

    loadAlumni();

  }catch(err){
    console.error(err);
    alert("Gagal import Excel");
  }

});

/* =========================
   EXPORT EXCEL
========================= */

window.exportAlumni = async () => {

  const XLSX = await loadXlsx("style");

  const data = [];

  (await ambilAlumni()).forEach(a=>{
    data.push({
      nis: a.nis,
      nama: a.nama,
      gender: a.gender,
      kelas: a.kelas,
      tahunLulus: a.tahunLulus
    });
  });

  const ws = XLSX.utils.json_to_sheet(data);

  const wb = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(wb,ws,"Alumni");

  XLSX.writeFile(wb,"data-alumni.xlsx");

};