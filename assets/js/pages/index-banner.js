/* pages/index-banner.js — banner pengumuman penting di beranda.
   Sumber: koleksi "pengumuman" (status "penting"), lewat repo + cache (maks. 5 dokumen per 10 menit).
   Banner hanya muncul bila ada pengumuman penting; bisa ditutup (diingat selama sesi). */
import { listPengumuman } from "../data/pengumuman.repo.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

async function tampilkan() {
  const rows = await listPengumuman({ orderBy: ["createdAt", "desc"], max: 5 });
  const p = rows.find((r) => String(r.status || "").toLowerCase() === "penting");
  if (!p) return;
  const kunci = "banner-tutup:" + p.id;
  try { if (sessionStorage.getItem(kunci)) return; } catch { /* abaikan */ }

  if (!document.getElementById("banner-style")) {
    const s = document.createElement("style");
    s.id = "banner-style";
    s.textContent = ".pengumuman-banner{display:flex;align-items:center;gap:14px;justify-content:center;padding:10px 48px 10px 20px;position:relative;" +
      "background:var(--ds-gold-500,#ffb300);color:var(--ds-navy-900,#071426);font:500 14px/1.5 'Poppins',sans-serif;text-align:center}" +
      ".pengumuman-banner strong{font-weight:700}.pengumuman-banner button{position:absolute;right:12px;top:50%;transform:translateY(-50%);" +
      "background:transparent;border:0;font-size:22px;line-height:1;cursor:pointer;color:inherit;padding:4px 8px}";
    document.head.appendChild(s);
  }
  const b = document.createElement("div");
  b.className = "pengumuman-banner";
  b.setAttribute("role", "region");
  b.setAttribute("aria-label", "Pengumuman penting");
  const ringkas = String(p.isi || "").length > 140 ? String(p.isi).slice(0, 140) + "…" : String(p.isi || "");
  b.innerHTML = `<span><strong>${esc(p.judul)}</strong>${ringkas ? " — " + esc(ringkas) : ""}</span><button type="button" aria-label="Tutup pengumuman">&times;</button>`;
  b.querySelector("button").addEventListener("click", () => {
    try { sessionStorage.setItem(kunci, "1"); } catch { /* abaikan */ }
    b.remove();
    window.dispatchEvent(new Event("resize"));
  });
  /* banner masuk ke dalam header tetap (di bawah menu) agar tidak tertutup & tinggi header ikut dihitung */
  const pasang = () => {
    const h = document.querySelector(".app-header");
    if (!h) return false;
    h.appendChild(b);
    window.dispatchEvent(new Event("resize"));     // include.js memperbarui --header-h
    return true;
  };
  if (!pasang()) document.addEventListener("components:ready", pasang, { once: true });
}

tampilkan().catch((err) => console.warn("Banner pengumuman:", err));
