/* core/lazy-libs.js — muat pustaka besar hanya saat dipakai (bukan saat halaman dibuka). */

const pending = new Map();

export function loadScript(url) {
  if (pending.has(url)) return pending.get(url);
  const p = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = url;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => { pending.delete(url); reject(new Error("Gagal memuat " + url)); };
    document.head.appendChild(s);
  });
  pending.set(url, p);
  return p;
}

const XLSX_URL = {
  style: "https://cdn.jsdelivr.net/npm/xlsx-js-style/dist/xlsx.bundle.js",   // dipakai admin siswa & alumni
  full:  "https://cdn.jsdelivr.net/npm/xlsx/dist/xlsx.full.min.js"            // dipakai admin kelulusan
};

/** Muat SheetJS saat pertama kali dibutuhkan. Mengembalikan objek XLSX. */
export async function loadXlsx(kind = "style") {
  if (!window.XLSX) await loadScript(XLSX_URL[kind] || XLSX_URL.style);
  return window.XLSX;
}

/** Muat html2pdf saat pertama kali dibutuhkan. */
export async function loadHtml2Pdf() {
  if (!window.html2pdf) await loadScript("https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js");
  return window.html2pdf;
}
