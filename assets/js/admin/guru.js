import { listGuru as ambilGuru, simpanGuru, hapusGuru, stamp } from "../data/guru.repo.js";
import { busy, watchDirty, markClean } from "../core/admin-ui.js";

/* ================= TOGGLE ================= */

window.toggleDropdown = function(id){

const box = document.getElementById(id);

document.querySelectorAll(".dropdown-box").forEach(el=>{
if(el.id !== id){
el.style.display = "none";
}
});

box.style.display =
box.style.display === "block"
? "none"
: "block";

};

/* ================= PILIH DATA ================= */

function tambahValue(inputId, value){

const input = document.getElementById(inputId);

let data = input.value
? input.value.split(",").map(v=>v.trim())
: [];

if(!data.includes(value)){
data.push(value);
}

input.value = data.join(", ");

document.querySelectorAll(".dropdown-box").forEach(el=>{
el.style.display = "none";
});

}

window.pilihMapel = (v)=>{

document.getElementById("mapel").value = v;

document.querySelectorAll(".dropdown-box").forEach(el=>{
el.style.display = "none";
});

};

window.pilihJabatan = (v)=>{

document.getElementById("jabatan").value = v;

document.querySelectorAll(".dropdown-box").forEach(el=>{
el.style.display = "none";
});

};
window.pilihTugasTambahan = (v)=>{

document.getElementById("tugasTambahan").value = v;

document.querySelectorAll(".dropdown-box").forEach(el=>{
el.style.display = "none";
});

const kelasBox =
document.getElementById("kelasContainer");

if(v === "Wali Kelas"){

kelasBox.style.display = "block";

}else{

kelasBox.style.display = "none";

document.getElementById("kelasWali").value = "";

}

};

/* ================= KLIK LUAR ================= */

document.addEventListener("click",(e)=>{

if(
!e.target.closest(".dropdown-box") &&
!e.target.closest("input[readonly]")
){
document.querySelectorAll(".dropdown-box").forEach(el=>{
el.style.display = "none";
});
}

});

/* ================= SIMPAN ================= */

window.simpan = busy(async()=>{

const nip = val("nip");
const nama = val("nama");

if(!nip || !nama){
alert("NIP dan Nama wajib diisi");
return;
}

const hasil = await simpanGuru(nip,{

nip,
nama,
mapel: val("mapel"),
jabatan: val("jabatan"),
tugasTambahan: val("tugasTambahan"),
kelasWali: val("kelasWali"),
tempatLahir: val("tempatLahir"),
tanggalLahir: val("tanggalLahir"),
jenisKelamin: val("jenisKelamin"),
agama: val("agama"),
sekolah: val("sekolah"),
telepon: val("telepon"),
statusPerkawinan: val("statusPerkawinan"),
alamatRumah: val("alamatRumah"),
nohp: val("nohp"),
email: val("email"),
statusKepegawaian: val("statusKepegawaian"),
createdAt: stamp()
});

alert(hasil.written ? "Guru berhasil disimpan" : "Tidak ada perubahan untuk disimpan");

resetForm();

markClean();

await muat();

});

/* ================= HAPUS ================= */

window.hapus = busy(async(id)=>{

if(!confirm("Hapus data guru?")) return;

await hapusGuru(id);

alert("Data berhasil dihapus");

await muat();

});

/* ================= TAMPIL (sekali baca + cache; dimuat ulang setelah simpan/hapus) ================= */

async function muat(opt = {}){

const rows = await ambilGuru({ orderBy: ["nama","asc"], ...opt });

let html = "";

rows.forEach((g)=>{

html += `
<tr>

<td>
<img class="foto"
src="../image/guru/${g.nip}.jpg"
onerror="this.onerror=null;this.src='https://cdn-icons-png.flaticon.com/512/3135/3135715.png'">
</td>

<td>${g.nip || "-"}</td>
<td>${g.nama || "-"}</td>
<td>${g.mapel || "-"}</td>
<td>${g.jabatan || "-"}</td>
<td>${g.statusKepegawaian || "-"}</td>
<td>
<button class="btn-danger"
onclick="hapus('${g.nip}')">
Hapus
</button>
</td>

</tr>
`;

});

document.getElementById("tbody").innerHTML =
html ||
`<tr><td colspan="7">Tidak ada data</td></tr>`;

}

muat().catch((err)=>console.error("Gagal memuat guru:",err));

watchDirty(document);

/* ================= HELPER ================= */

function val(id){

const el = document.getElementById(id);

return el ? el.value : "";

}

function resetForm(){

[
"nip",
"nama",
"mapel",
"jabatan",
"tugasTambahan",
"kelasWali",
"statusKepegawaian",
"tempatLahir",
"tanggalLahir",
"jenisKelamin",
"agama",
"sekolah",
"telepon",
"statusPerkawinan",
"alamatRumah",
"nohp",
"email"
].forEach(id=>{

const el = document.getElementById(id);

if(el){
el.value = "";
}

});

}
