import {
  listSiswa as ambilSiswa,
  simpanSiswa,
  hapusSiswa as repoHapusSiswa,
  planSiswa,
  commitSiswa,
  naikKelasMassal as repoNaikKelas,
  luluskanMassal as repoLuluskan
} from "../data/siswa.repo.js";
import { TTL } from "../data/cache.js";
import { loadXlsx } from "../core/lazy-libs.js";
import { previewImport } from "../core/import-preview.js";
import { createLoadMore } from "../core/load-more.js";
import { busy } from "../core/admin-ui.js";

/* =========================
   FOTO BASE
========================= */

const FOTO_BASE = "../image/siswa/";

/* =========================
   TAMBAH SISWA
========================= */

window.tambahSiswa = busy(async () => {

  const nis = document.getElementById("nis").value.trim();
  const nama = document.getElementById("nama").value.trim();
  const gender = document.getElementById("gender").value;
  const kelas = document.getElementById("kelas").value.trim();

  if(!nis || !nama || !gender || !kelas){
    alert("Lengkapi semua data");
    return;
  }

  try{

    /* setDoc dilewati bila data identik dengan yang tersimpan */
    const hasil = await simpanSiswa(nis,{
      nis,
      nama,
      gender,
      kelas,
      status:"aktif",
      createdAt:new Date()
    });

    alert(hasil.written ? "Siswa berhasil ditambahkan" : "Data siswa sudah sama, tidak ada yang ditulis");

    document.getElementById("nis").value = "";
    document.getElementById("nama").value = "";
    document.getElementById("kelas").value = "";
    document.getElementById("gender").value = "";

    await tampilTabel();

  }catch(err){

    console.error(err);
    alert("Gagal menambah siswa");

  }

});

/* =========================
   HAPUS SISWA
========================= */

window.hapusSiswa = busy(async (nis,nama) => {

  if(!confirm(`Hapus siswa ${nama}?`)) return;

  try{

    await repoHapusSiswa(nis);

    alert("Siswa dihapus");

    await tampilTabel();

  }catch(err){

    console.error(err);
    alert("Gagal hapus");

  }

});

/* =========================
   FORMAT GENDER
========================= */

function formatGender(g){

  if(!g) return "-";

  g = String(g).toLowerCase();

  if(g.includes("l")) return "Laki-laki";
  if(g.includes("p")) return "Perempuan";

  return g;

}

/* =========================
   IMPORT XLSX (pratinjau dulu; hanya yang baru/berubah ditulis via writeBatch)
========================= */

window.importCSV = busy(async () => {

  const file = document.getElementById("fileCSV").files[0];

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

    for(const s of rows){

      if(!s.nis) continue;

      items.push({
        id: String(s.nis),
        data: {
          nis:String(s.nis).trim(),
          nama:String(s.nama).trim(),
          gender:formatGender(s.gender),
          kelas:String(s.kelas).trim(),
          status:"aktif",
          createdAt:new Date()
        }
      });

    }

    const existing = await ambilSiswa({ ttl: TTL.short });

    const rencana = planSiswa(items, existing);

    const lanjut = await previewImport(rencana, {
      judul: "Pratinjau Impor Siswa",
      label: (it) => `${it.data.nama} (NIS ${it.id}, kelas ${it.data.kelas})`
    });

    if(!lanjut){
      alert("Import dibatalkan. Tidak ada data yang ditulis.");
      return;
    }

    const hasil = await commitSiswa(rencana);

    alert(`Import sukses (ditulis ${hasil.ditulis}, tidak berubah ${hasil.dilewati})`);

    document.getElementById("fileCSV").value = "";

    await tampilTabel();

  }catch(err){

    console.error(err);
    alert("Import gagal");

  }

});

/* =========================
   TEMPLATE XLSX
========================= */

window.downloadTemplate = async () => {

  const XLSX = await loadXlsx("style");

  const data = [
    {nis:"24001",nama:"Ahmad",gender:"L",kelas:"7A"},
    {nis:"24002",nama:"Siti",gender:"P",kelas:"7A"}
  ];

  const ws = XLSX.utils.json_to_sheet(data);

  const wb = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(wb,ws,"Siswa");

  XLSX.writeFile(wb,"template-siswa.xlsx");

};

/* =========================
   LOAD KELAS (dari daftar siswa ber-cache, tanpa getDocs berulang)
========================= */

async function loadKelas(){

  const semua = await ambilSiswa();

  const setKelas = new Set();

  semua.forEach(s=>{
    if(s.kelas) setKelas.add(s.kelas);
  });

  const list = [...setKelas].sort();

  const a = document.getElementById("kelasAsal");
  const b = document.getElementById("kelasLulus");

  list.forEach(k=>{
    a.innerHTML += `<option value="${k}">${k}</option>`;
    b.innerHTML += `<option value="${k}">${k}</option>`;
  });

}

loadKelas().catch((err) => console.error(err));

/* =========================
   LOAD SISWA PER KELAS
========================= */

async function loadSiswaKelas(kelas,target){

  const semua = await ambilSiswa();

  let html = "";

  semua.forEach(s=>{
    if(s.kelas === kelas){
      html += `<option value="${s.nis}">${s.nama}</option>`;
    }
  });

  document.getElementById(target).innerHTML = html;

}

/* =========================
   EVENT KELAS
========================= */

document.getElementById("kelasAsal")
.addEventListener("change",(e)=>{
  loadSiswaKelas(e.target.value,"siswaTidakNaik");
});

document.getElementById("kelasLulus")
.addEventListener("change",(e)=>{
  loadSiswaKelas(e.target.value,"siswaTidakLulus");
});

/* =========================
   NEXT KELAS
========================= */

function nextKelas(kelas){

  const num = parseInt(kelas.match(/\d+/)?.[0] || 0);

  const text = kelas.replace(/\d+/g,"");

  return (num + 1) + text;

}

/* =========================
   NAIK KELAS MASSAL (writeBatch)
========================= */

window.naikKelasMassal = busy(async () => {

  const kelas = document.getElementById("kelasAsal").value;

  if(!kelas){
    alert("Pilih kelas");
    return;
  }

  const tidakNaik = [...document
    .getElementById("siswaTidakNaik")
    .selectedOptions]
    .map(o=>o.value);

  const semua = await ambilSiswa({ ttl: TTL.short });

  const target = semua
    .filter(s => s.kelas === kelas && !tidakNaik.includes(s.nis))
    .map(s => ({ id: s.nis, kelas: nextKelas(s.kelas) }));

  const total = await repoNaikKelas(target);

  alert(`${total} siswa naik kelas`);

  await tampilTabel();

});

/* =========================
   LULUSKAN (ALUMNI) (writeBatch: set alumni + hapus siswa)
========================= */

window.luluskanSiswa = busy(async () => {

  const kelas = document.getElementById("kelasLulus").value;

  if(!kelas){
    alert("Pilih kelas");
    return;
  }

  const tidakLulus = [...document
    .getElementById("siswaTidakLulus")
    .selectedOptions]
    .map(o=>o.value);

  const semua = await ambilSiswa({ ttl: TTL.short });

  const tahun = new Date().getFullYear();

  const target = semua
    .filter(s => s.kelas === kelas && !tidakLulus.includes(s.nis))
    .map(s => ({ ...s, id: s.nis }));

  const total = await repoLuluskan(target, tahun);

  alert(`${total} siswa lulus`);

  await tampilTabel();

});

/* =========================
   TABEL (sekali baca + cache; 50 baris per halaman + Muat Lagi)
========================= */

const PAGE_SIZE = 50;
let tampil = PAGE_SIZE;
let urut = [];

const muat = createLoadMore(
  document.getElementById("dataSiswa").closest("table") || document.getElementById("dataSiswa"),
  () => { tampil += PAGE_SIZE; renderTabel(); }
);

function renderTabel(){

  let html = "";

  urut.slice(0, tampil).forEach(s=>{

    html += `
    <tr>
      <td>
        <img class="foto"
        src="${FOTO_BASE}${s.nis}.jpg"
        onerror="this.src='https://cdn-icons-png.flaticon.com/512/3135/3135715.png'">
      </td>
      <td>${s.nis}</td>
      <td>${s.nama}</td>
      <td>${s.gender}</td>
      <td>${s.kelas}</td>
      <td>
        <span class="badge ${s.status}">
          ${s.status}
        </span>
      </td>
      <td>
        <button class="btn-hapus"
        onclick="hapusSiswa('${s.nis}','${s.nama}')">
        Hapus
        </button>
      </td>
    </tr>
    `;

  });

  document.getElementById("dataSiswa").innerHTML =
  html || `<tr><td colspan="7">Tidak ada data</td></tr>`;

  muat.show(urut.length > tampil);

}

async function tampilTabel({ force = false } = {}){

  const semua = await ambilSiswa({ force });

  /* urutan sama dengan orderBy("nis") Firestore (kode karakter) */
  urut = semua
    .filter(s => s.nis !== undefined)
    .sort((a,b) => (a.nis > b.nis) - (a.nis < b.nis));

  tampil = PAGE_SIZE;

  renderTabel();

}

tampilTabel().catch((err) => console.error("Gagal memuat siswa:", err));
