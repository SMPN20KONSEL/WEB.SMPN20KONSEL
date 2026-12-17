import { listSiswa } from "../data/siswa.repo.js";
import { listAlumni } from "../data/alumni.repo.js";
import { createLoadMore } from "../core/load-more.js";

/* ================= ELEMENT ================= */
const dataSiswa = document.getElementById("dataSiswa");
const dataAlumni = document.getElementById("dataAlumni");

const totalSiswaStat = document.getElementById("totalSiswa");
const totalLaki = document.getElementById("siswaL");
const totalPerempuan = document.getElementById("siswaP");

const totalAlumni = document.getElementById("totalAlumni");
const alumniL = document.getElementById("alumniL");
const alumniP = document.getElementById("alumniP");

const filterKelas = document.getElementById("filterKelas");
const filterTahun = document.getElementById("filterTahun");

/* ================= PAGINATION (Muat Lagi) ================= */
const PAGE_SIZE = 24;
let tampilSiswa = PAGE_SIZE;
let tampilAlumni = PAGE_SIZE;
let hasilSiswa = [];
let hasilAlumni = [];

const muatSiswa = createLoadMore(dataSiswa, () => {
  tampilSiswa += PAGE_SIZE;
  renderSiswa(hasilSiswa);
});
const muatAlumni = createLoadMore(dataAlumni, () => {
  tampilAlumni += PAGE_SIZE;
  renderAlumni(hasilAlumni);
});

/* ================= GLOBAL DATA ================= */
let semuaData = [];
let semuaAlumni = [];

/* ================= FILTER STATE ================= */
let filterState = {
  kelas: "",
  tahun: ""
};

/* ================= NORMALISASI GENDER ================= */
function normalizeGender(g){
  const gender = String(g || "").toLowerCase().trim();

  if(["l","lk","laki-laki","laki laki"].includes(gender)) return "L";
  if(["p","pr","perempuan"].includes(gender)) return "P";

  return "-";
}

/* ================= STAT SISWA ================= */
function updateStatistikSiswa(data){
  let l = 0, p = 0;

  data.forEach(s => {
    const g = normalizeGender(s.gender);
    if(g === "L") l++;
    if(g === "P") p++;
  });

  totalSiswaStat.textContent = data.length;
  totalLaki.textContent = l;
  totalPerempuan.textContent = p;
}

/* ================= STAT ALUMNI ================= */
function updateStatistikAlumni(data){
  let l = 0, p = 0;

  data.forEach(a => {
    const g = normalizeGender(a.gender);
    if(g === "L") l++;
    if(g === "P") p++;
  });

  totalAlumni.textContent = data.length;
  alumniL.textContent = l;
  alumniP.textContent = p;
}

/* ================= FILTER FUNCTION ================= */
function applyFilter(){

  const siswaFiltered = semuaData.filter(s =>
    !filterState.kelas || s.kelas === filterState.kelas
  );

  const alumniFiltered = semuaAlumni.filter(a =>
    !filterState.tahun || String(a.tahunLulus) === String(filterState.tahun)
  );

  hasilSiswa = siswaFiltered;
  hasilAlumni = alumniFiltered;
  renderSiswa(hasilSiswa);
  renderAlumni(hasilAlumni);
}

/* ================= DROPDOWN KELAS ================= */
function setFilterKelas(data){
  if(!filterKelas) return;

  const selected = filterKelas.value;
  const set = new Set();

  data.forEach(s => {
    if(s.kelas) set.add(s.kelas);
  });

  const arr = [...set].sort((a,b)=>
    a.localeCompare(b, "id", { numeric: true })
  );

  filterKelas.innerHTML = `<option value="">Semua Kelas</option>`;

  arr.forEach(k => {
    filterKelas.innerHTML += `<option value="${k}">${k}</option>`;
  });

  filterKelas.value = selected;
}

/* ================= DROPDOWN TAHUN ================= */
function setFilterTahun(data){
  if(!filterTahun) return;

  const selected = filterTahun.value;
  const set = new Set();

  data.forEach(a=>{
    if(a.tahunLulus) set.add(a.tahunLulus);
  });

  const arr = [...set].sort((a,b)=>b-a);

  filterTahun.innerHTML = `<option value="">Semua Tahun Lulus</option>`;

  arr.forEach(t=>{
    filterTahun.innerHTML += `<option value="${t}">${t}</option>`;
  });

  filterTahun.value = selected;
}

/* ================= RENDER SISWA ================= */
function renderSiswa(data){

  if(!data.length){
    dataSiswa.innerHTML = `
      <div class="loading-box">
        <i class="fas fa-folder-open"></i>
        <p>Data siswa tidak ditemukan</p>
      </div>
    `;
    muatSiswa.show(false);
    return;
  }

  data.sort((a, b) => {
    const kelasA = (a.kelas || "").toLowerCase();
    const kelasB = (b.kelas || "").toLowerCase();

    const namaA = (a.nama || "").toLowerCase();
    const namaB = (b.nama || "").toLowerCase();

    if (kelasA < kelasB) return -1;
    if (kelasA > kelasB) return 1;

    return namaA.localeCompare(namaB);
  });

  let html = "";

  data.slice(0, tampilSiswa).forEach(s => {
    const gender = (s.gender || "").toLowerCase();

    let fotoDefault = "image/siswa/user.png";

    if(gender.includes("laki")) {
      fotoDefault = "image/siswa/userlaki.png";
    } else if(gender.includes("perempuan")) {
      fotoDefault = "image/siswa/usercewe.png";
    }

    html += `
      <div class="siswa-card">
        <div class="siswa-foto-box">
          <img src="${s.foto || fotoDefault}"
               onerror="this.onerror=null;this.src='image/siswa/user.png'">
        </div>

        <div class="siswa-content">
          <h3>${s.nama || "-"}</h3>
          <p>NIS: ${s.nis || "-"}</p>
          <p>Kelas: ${s.kelas || "-"}</p>
          <p>Gender: ${s.gender || "-"}</p>
        </div>
      </div>
    `;
  });

  dataSiswa.innerHTML = html;
  muatSiswa.show(data.length > tampilSiswa);
}

/* ================= RENDER ALUMNI ================= */
function renderAlumni(data){

  if(!data.length){
    dataAlumni.innerHTML = `
      <div class="loading-box">
        <i class="fas fa-folder-open"></i>
        <p>Data alumni tidak ditemukan</p>
      </div>
    `;
    muatAlumni.show(false);
    return;
  }

  data.sort((a, b) => {
    const tahunA = parseInt(a.tahunLulus) || 0;
    const tahunB = parseInt(b.tahunLulus) || 0;

    const namaA = (a.nama || "").toLowerCase();
    const namaB = (b.nama || "").toLowerCase();

    if (tahunA !== tahunB) return tahunB - tahunA;

    return namaA.localeCompare(namaB);
  });

  let html = "";

  data.slice(0, tampilAlumni).forEach(a=>{
    const gender = (a.gender || "").toLowerCase();

    let fotoDefault = "image/siswa/user.png";

    if(gender.includes("laki")) {
      fotoDefault = "image/siswa/userlaki.png";
    } else if(gender.includes("perempuan")) {
      fotoDefault = "image/siswa/usercewe.png";
    }

    html += `
      <div class="siswa-card">
        <div class="siswa-foto-box">
          <img src="${a.foto || fotoDefault}"
               onerror="this.onerror=null;this.src='image/siswa/user.png'">
        </div>

        <div class="siswa-content">
          <h3>${a.nama || "-"}</h3>
          <p>NIS: ${a.nis || "-"}</p>
          <p>Lulus: ${a.tahunLulus || "-"}</p>
          <p>Gender: ${a.gender || "-"}</p>
        </div>
      </div>
    `;
  });

  dataAlumni.innerHTML = html;
  muatAlumni.show(data.length > tampilAlumni);
}

/* ================= EVENT ================= */
filterKelas?.addEventListener("change", (e) => {
  filterState.kelas = e.target.value;
  tampilSiswa = PAGE_SIZE;
  applyFilter();
});

filterTahun?.addEventListener("change", (e) => {
  filterState.tahun = e.target.value;
  tampilAlumni = PAGE_SIZE;
  applyFilter();
});

/* ================= FIRESTORE (sekali baca + cache, bukan onSnapshot) =================
   Kunci cache sama dengan halaman Informasi, jadi berpindah halaman tidak
   membaca ulang. Urutan akhir ditentukan oleh renderSiswa/renderAlumni. */
const adaNama = (r) => r.nama !== undefined;   // sama dengan perilaku orderBy("nama") lama

listSiswa().then((rows) => {
  semuaData = rows.filter(adaNama);
  setFilterKelas(semuaData);
  applyFilter();
  updateStatistikSiswa(semuaData);
}).catch((err) => console.error("Gagal memuat siswa:", err));

listAlumni().then((rows) => {
  semuaAlumni = rows.filter(adaNama);
  setFilterTahun(semuaAlumni);
  applyFilter();
  updateStatistikAlumni(semuaAlumni);
}).catch((err) => console.error("Gagal memuat alumni:", err));
