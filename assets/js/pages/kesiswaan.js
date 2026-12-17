import { countSiswa } from "../data/siswa.repo.js";
import { listPengurusOsis } from "../data/pengurus-osis.repo.js";
import { getJabatan } from "../data/jabatan.repo.js";

/* =========================
   EFEK HOVER CARD
========================= */
const cardHover = document.querySelectorAll(".ekskul-card");

cardHover.forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    card.style.background = `
      radial-gradient(
        circle at ${x}px ${y}px,
        rgba(0,180,255,.15),
        white 40%
      )
    `;
  });

  card.addEventListener("mouseleave", () => {
    card.style.background = "#fff";
  });
});

/* =========================
   SLIDER EKSKUL
========================= */
const track = document.getElementById("ekskulTrack");
const cards = document.querySelectorAll(".ekskul-card");
const nextBtn = document.getElementById("nextBtn");
const prevBtn = document.getElementById("prevBtn");
const dotsContainer = document.getElementById("dots");

let index = 0;

/* =========================
   CEK CARD TAMPIL
========================= */
function getVisibleCards() {
  if (window.innerWidth <= 768) return 1;
  if (window.innerWidth <= 1100) return 2;
  return 4;
}

/* =========================
   BUAT DOTS
========================= */
function createDots() {
  dotsContainer.innerHTML = "";

  const visible = getVisibleCards();
  const totalSlides = cards.length - visible + 1;

  for (let i = 0; i < totalSlides; i++) {
    const dot = document.createElement("span");

    if (i === index) dot.classList.add("active");

    dot.addEventListener("click", () => {
      index = i;
      updateSlider();
    });

    dotsContainer.appendChild(dot);
  }
}

/* =========================
   UPDATE SLIDER
========================= */
function updateSlider() {
  if (!cards.length) return;

  const gap = 25;
  const cardWidth = cards[0].offsetWidth + gap;

  track.style.transform = `translateX(-${index * cardWidth}px)`;

  const dots = document.querySelectorAll(".slider-dots span");

  dots.forEach((dot) => dot.classList.remove("active"));

  if (dots[index]) dots[index].classList.add("active");
}

/* =========================
   BUTTON NEXT
========================= */
nextBtn?.addEventListener("click", () => {
  const visible = getVisibleCards();
  const maxIndex = cards.length - visible;

  if (index < maxIndex) {
    index++;
    updateSlider();
  }
});

/* =========================
   BUTTON PREV
========================= */
prevBtn?.addEventListener("click", () => {
  if (index > 0) {
    index--;
    updateSlider();
  }
});

/* =========================
   RESIZE
========================= */
window.addEventListener("resize", () => {
  index = 0;
  createDots();
  updateSlider();
});

/* =========================
   INIT SLIDER
========================= */
createDots();
updateSlider();

/* =========================
   TOTAL SISWA
========================= */
const jumlahSiswa = document.getElementById("jumlahSiswa");

/* jumlah dihitung di server (getCountFromServer + cache), tanpa membaca seluruh koleksi */
countSiswa()
  .then((total) => { jumlahSiswa.innerHTML = total + "+"; })
  .catch((err) => console.log(err));

/* =========================
   ELEMENT PENGURUS
========================= */
const ketuaNama = document.getElementById("ketuaNama");
const ketuaKelas = document.getElementById("ketuaKelas");
const ketuaFoto = document.getElementById("ketuaFoto");

const wakilNama = document.getElementById("wakilNama");
const wakilKelas = document.getElementById("wakilKelas");
const wakilFoto = document.getElementById("wakilFoto");

const sekretarisNama = document.getElementById("sekretarisNama");
const sekretarisKelas = document.getElementById("sekretarisKelas");
const sekretarisFoto = document.getElementById("sekretarisFoto");

const bendaharaNama = document.getElementById("bendaharaNama");
const bendaharaKelas = document.getElementById("bendaharaKelas");
const bendaharaFoto = document.getElementById("bendaharaFoto");

const totalBidang = document.getElementById("totalBidang");
const masaJabatan = document.getElementById("masaJabatan");

/* =========================
   SET DATA KOSONG
========================= */
function setKosong(nama, kelas, foto) {
  nama.innerText = "-";
  kelas.innerText = "-";
  foto.src = "image/siswa/user.png";
}

/* =========================
   LOAD DATA PENGURUS
========================= */
/* satu kali baca (cache) untuk semua kebutuhan pengurus di halaman ini */
const pengurusPromise = listPengurusOsis();

async function loadPengurus(docName, namaEl, kelasEl, fotoEl, isKetua = false) {
  try {
    const d = (await pengurusPromise).find((x) => x.id === docName);

    if (d) {

      namaEl.innerText = d.nama || "-";
      kelasEl.innerText = d.kelas || "-";

      fotoEl.src = d.nis
        ? `image/siswa/${d.nis}.jpg`
        : "image/siswa/user.png";

      if (isKetua) {
        masaJabatan.innerText = d.periode || "-";
      }
    } else {
      setKosong(namaEl, kelasEl, fotoEl);
    }
  } catch (err) {
    console.log(err);
    setKosong(namaEl, kelasEl, fotoEl);
  }
}

/* =========================
   LOAD TOTAL BIDANG
========================= */
async function loadBidangKerja() {
  try {
    const semua = await pengurusPromise;

    let total = 0;

    semua.forEach((d) => {
      if (d.jabatan === "Bidang Kerja") total++;
    });

    totalBidang.innerText = total > 0 ? `${total} Siswa` : "-";
  } catch (err) {
    console.log(err);
    totalBidang.innerText = "-";
  }
}

/* =========================
   DEFAULT
========================= */
masaJabatan.innerText = "-";

/* =========================
   LOAD SEMUA DATA
========================= */
loadPengurus("ketua_osis", ketuaNama, ketuaKelas, ketuaFoto, true);
loadPengurus("wakil_ketua", wakilNama, wakilKelas, wakilFoto);
loadPengurus("sekretaris", sekretarisNama, sekretarisKelas, sekretarisFoto);
loadPengurus("bendahara", bendaharaNama, bendaharaKelas, bendaharaFoto);

loadBidangKerja();

/* =========================
   DATA WAKASEK KESISWAAN
========================= */

const BASE_URL = "./";

const fotoKepala =
document.getElementById("fotoKepala");

const nama =
document.getElementById("nama");

const hp =
document.getElementById("hp");

async function loadJabatan(){

  let data = null;

  try{
    data = await getJabatan("wakil-kepala-sekolah-bidang-kesiswaan");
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

    nama.textContent =
    "Data tidak ditemukan";

  }

}

loadJabatan();