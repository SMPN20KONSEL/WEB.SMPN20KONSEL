/* core/search.js — pencarian global sisi klien.
   Sumber: (1) daftar halaman situs, (2) data yang SUDAH ada di cache (sessionStorage dari repo).
   TIDAK membaca Firestore sama sekali (0 reads). Buka halaman Berita / Profil Guru dst. agar
   datanya ikut tercari. Pintasan: tombol kaca pembesar di bilah atas, atau tekan "/" atau Ctrl+K. */

var PFX = "s20c1:";
var PAGES = [
  ["Beranda", "index.html", "sekolah smpn 20 konawe selatan"],
  ["Profil Sekolah", "profil.html", "sejarah visi misi tujuan identitas"],
  ["Profil Guru", "profil_guru.html", "guru tenaga pendidik asn p3k honorer"],
  ["Kurikulum", "kurikulum.html", "jadwal pelajaran mata pelajaran wakil kepala sekolah kurikulum"],
  ["Kesiswaan", "kesiswaan.html", "osis ekstrakurikuler siswa pramuka"],
  ["Humas", "humas.html", "hubungan masyarakat kontak"],
  ["Sarana & Prasarana", "sarpas.html", "fasilitas ruang laboratorium perpustakaan"],
  ["Bimbingan Konseling (BK)", "bk.html", "konseling guru bk jadwal layanan"],
  ["Informasi Sekolah", "informasi.html", "rekap tenaga kependidikan siswa alumni"],
  ["Data Siswa & Alumni", "data_siswa.html", "siswa alumni kelas tahun lulus"],
  ["Berita", "berita.html", "kegiatan prestasi pengumuman"],
  ["Galeri", "galeri.html", "foto video dokumentasi"],
  ["Galeri Foto Lengkap", "galeri_lengkap.html", "foto"],
  ["Galeri Video Lengkap", "video_lengkap.html", "video youtube"],
  ["Program Kerja OSIS", "program-kerja-osis.html", "osis pengurus bidang kerja"],
  ["Daftar SPMB", "daftar_spmb.html", "pendaftaran peserta didik baru spmb ppdb"],
  ["Kontak", "kontak.html", "alamat telepon email peta"]
];

function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
function readCached(prefix) {
  var rows = [];
  try {
    Object.keys(sessionStorage).forEach(function (k) {
      if (k.indexOf(PFX + prefix) !== 0) return;
      var e = JSON.parse(sessionStorage.getItem(k));
      if (e && Array.isArray(e.v)) e.v.forEach(function (x) { if (x && x.id) rows.push(x); });
    });
  } catch (e) { /* storage tidak tersedia */ }
  var seen = {}; return rows.filter(function (r) { var k = r.id; if (seen[k]) return false; seen[k] = 1; return true; });
}
function index() {
  var items = PAGES.map(function (p) { return { t: p[0], u: p[1], k: norm(p[0] + " " + p[2]), g: "Halaman" }; });
  readCached("berita:").forEach(function (b) { items.push({ t: b.judul || b.id, u: "detail-berita.html?id=" + encodeURIComponent(b.id), k: norm((b.judul || "") + " " + (b.ringkasan || "") + " " + (b.kategori || "")), g: "Berita" }); });
  readCached("guru:").forEach(function (g) { items.push({ t: g.nama || g.id, u: "profil_guru.html", k: norm((g.nama || "") + " " + (g.mapel || "") + " " + (g.jabatan || "")), g: "Guru" }); });
  readCached("pengumuman:").forEach(function (p) { items.push({ t: p.judul || p.id, u: "index.html", k: norm((p.judul || "") + " " + (p.isi || "")), g: "Pengumuman" }); });
  return items;
}

var box, input, list, opener;
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }
function style() {
  if (document.getElementById("gs-style")) return;
  var s = document.createElement("style"); s.id = "gs-style";
  s.textContent = ".gs-bg{position:fixed;inset:0;z-index:10050;background:rgba(7,20,38,.6);display:flex;align-items:flex-start;justify-content:center;padding:12vh 16px 16px}" +
    ".gs-box{width:min(640px,100%);background:var(--ds-surface,#fff);color:var(--ds-text,#172033);border-radius:var(--ds-radius,16px);box-shadow:var(--ds-shadow-lg);overflow:hidden;font-family:'Poppins',sans-serif}" +
    ".gs-box input{width:100%;border:0;border-bottom:1px solid #e5e7eb;padding:16px 20px;font:inherit;font-size:16px;outline:none;box-sizing:border-box}" +
    ".gs-list{max-height:52vh;overflow:auto;margin:0;padding:6px;list-style:none}" +
    ".gs-list a{display:flex;justify-content:space-between;gap:12px;padding:10px 14px;border-radius:10px;color:inherit;text-decoration:none}" +
    ".gs-list a:hover,.gs-list a:focus-visible{background:var(--ds-surface-2,#eef2f9)}" +
    ".gs-tag{font-size:12px;color:var(--ds-text-soft,#64748b);white-space:nowrap}" +
    ".gs-hint{padding:10px 20px 14px;font-size:12px;color:var(--ds-text-soft,#64748b)}" +
    "@media (max-width:480px){[data-search-open]{display:none!important}}";   // bilah atas ponsel sudah penuh
  document.head.appendChild(s);
}
function render(q) {
  var qn = norm(q).trim(), all = index();
  var res = qn ? all.filter(function (i) { return qn.split(/\s+/).every(function (w) { return i.k.indexOf(w) > -1; }); }) : all.filter(function (i) { return i.g === "Halaman"; });
  list.innerHTML = res.slice(0, 30).map(function (i) { return '<li><a href="' + esc(i.u) + '"><span>' + esc(i.t) + '</span><span class="gs-tag">' + i.g + "</span></a></li>"; }).join("") || '<li class="gs-hint">Tidak ada hasil.</li>';
}
function open_() {
  if (box) return; style();
  box = document.createElement("div"); box.className = "gs-bg";
  box.innerHTML = '<div class="gs-box" role="dialog" aria-modal="true" aria-label="Cari di situs"><input type="search" placeholder="Cari halaman, berita, guru…" aria-label="Kata kunci"><ul class="gs-list"></ul><div class="gs-hint">Berita, guru, dan pengumuman yang sudah dimuat di perangkat ini ikut dicari. Tekan Esc untuk menutup.</div></div>';
  document.body.appendChild(box); input = box.querySelector("input"); list = box.querySelector("ul");
  input.addEventListener("input", function () { render(input.value); });
  box.addEventListener("click", function (e) { if (e.target === box) close_(); });
  render(""); input.focus();
}
function close_() { if (box) { box.remove(); box = null; if (opener) opener.focus(); } }
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") return close_();
  var tag = (document.activeElement && document.activeElement.tagName) || "";
  if ((e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(tag)) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) { e.preventDefault(); open_(); }
});
style();
var soc = document.querySelector(".app-social");
if (soc && !soc.querySelector("[data-search-open]")) {
  opener = document.createElement("a"); opener.href = "#cari"; opener.setAttribute("role", "button");
  opener.setAttribute("aria-label", "Cari di situs"); opener.setAttribute("data-search-open", "");
  opener.innerHTML = '<i class="fas fa-search" aria-hidden="true"></i>';
  opener.addEventListener("click", function (e) { e.preventDefault(); open_(); });
  soc.insertBefore(opener, soc.firstChild);
}
