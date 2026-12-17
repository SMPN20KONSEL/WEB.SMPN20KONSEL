/* core/import-preview.js — pratinjau sebelum impor massal (baru / berubah / sama).
   Hanya baris baru + berubah yang akan ditulis (lihat repo.plan / repo.commitPlan). */

const IGNORE = ["createdAt", "updatedAt", "timestamp"];
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const plain = (v) => (v && typeof v.toMillis === "function" ? v.toMillis() : v instanceof Date ? v.getTime() : v);

function injectStyle() {
  if (document.getElementById("imp-style")) return;
  const s = document.createElement("style");
  s.id = "imp-style";
  s.textContent = `
.imp-bg{position:fixed;inset:0;background:rgba(7,20,38,.55);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px}
.imp-box{background:var(--ds-surface,#fff);color:var(--ds-text,#172033);border-radius:var(--ds-radius,16px);box-shadow:var(--ds-shadow-lg,0 24px 60px rgba(7,20,38,.18));width:min(720px,100%);max-height:88vh;display:flex;flex-direction:column;font-family:'Poppins',sans-serif}
.imp-head{padding:18px 22px 8px;font-weight:600;font-size:18px}
.imp-sum{display:flex;gap:10px;padding:4px 22px 12px;flex-wrap:wrap}
.imp-chip{border-radius:999px;padding:4px 12px;font-size:13px;font-weight:600;background:#eef2f7}
.imp-chip.baru{background:#dcfce7;color:#166534}.imp-chip.ubah{background:#fef3c7;color:#92400e}.imp-chip.sama{background:#e5e7eb;color:#374151}
.imp-body{padding:0 22px;overflow:auto;font-size:13px}
.imp-body table{width:100%;border-collapse:collapse}.imp-body td,.imp-body th{padding:6px 8px;border-bottom:1px solid #e5e7eb;text-align:left;vertical-align:top}
.imp-foot{display:flex;justify-content:flex-end;gap:10px;padding:14px 22px 18px}
.imp-foot button{border:0;border-radius:999px;padding:9px 20px;font:inherit;font-weight:600;cursor:pointer}
.imp-ok{background:var(--ds-blue-600,#0b48ac);color:#fff}.imp-cancel{background:#e5e7eb;color:#111827}
.imp-ok:disabled{opacity:.5;cursor:not-allowed}`;
  document.head.appendChild(s);
}

function bedaField(prev, data) {
  const out = [];
  for (const k of Object.keys(data)) {
    if (IGNORE.includes(k)) continue;
    const a = plain(prev[k]), b = plain(data[k]);
    if (JSON.stringify(a ?? null) !== JSON.stringify(b ?? null)) out.push(`${esc(k)}: ${esc(a ?? "-")} → ${esc(b ?? "-")}`);
  }
  return out.join("<br>");
}

/**
 * @param plan  hasil repo.plan(): {baru, berubah, sama}
 * @param opt   {judul, label:(item)=>string, batas:number}
 * @returns Promise<boolean>  true bila admin menekan "Tulis Perubahan"
 */
export function previewImport(plan, { judul = "Pratinjau Impor", label = (it) => it.id, batas = 40 } = {}) {
  injectStyle();
  const tulis = plan.baru.length + plan.berubah.length;
  return new Promise((resolve) => {
    const bg = document.createElement("div");
    bg.className = "imp-bg";
    const rows = [
      ...plan.baru.slice(0, batas).map((it) => `<tr><td><span class="imp-chip baru">Baru</span></td><td>${esc(label(it))}</td><td></td></tr>`),
      ...plan.berubah.slice(0, batas).map((it) => `<tr><td><span class="imp-chip ubah">Berubah</span></td><td>${esc(label(it))}</td><td>${bedaField(it.prev, it.data)}</td></tr>`)
    ].join("");
    const lebih = Math.max(0, plan.baru.length - batas) + Math.max(0, plan.berubah.length - batas);
    bg.innerHTML = `
      <div class="imp-box" role="dialog" aria-modal="true" aria-label="${esc(judul)}">
        <div class="imp-head">${esc(judul)}</div>
        <div class="imp-sum">
          <span class="imp-chip baru">Baru: ${plan.baru.length}</span>
          <span class="imp-chip ubah">Berubah: ${plan.berubah.length}</span>
          <span class="imp-chip sama">Sama (dilewati): ${plan.sama.length}</span>
        </div>
        <div class="imp-body">${tulis ? `<table><tr><th>Status</th><th>Data</th><th>Perubahan</th></tr>${rows}</table>${lebih ? `<p>… dan ${lebih} baris lain.</p>` : ""}` : "<p>Tidak ada perubahan. Semua data sudah sama dengan yang tersimpan.</p>"}</div>
        <div class="imp-foot">
          <button type="button" class="imp-cancel">${tulis ? "Batal" : "Tutup"}</button>
          ${tulis ? `<button type="button" class="imp-ok">Tulis ${tulis} Perubahan</button>` : ""}
        </div>
      </div>`;
    const tutup = (v) => { document.removeEventListener("keydown", onKey); bg.remove(); resolve(v); };
    const onKey = (e) => { if (e.key === "Escape") tutup(false); };
    document.addEventListener("keydown", onKey);
    bg.querySelector(".imp-cancel").onclick = () => tutup(false);
    const ok = bg.querySelector(".imp-ok");
    if (ok) { ok.onclick = () => tutup(true); setTimeout(() => ok.focus(), 0); }
    document.body.appendChild(bg);
  });
}
