/* core/admin-ui.js — helper kecil untuk halaman admin (tanpa mengubah tampilan). */

/**
 * Bungkus handler tombol (mis. window.simpan) supaya:
 *  - tombol pemicu dinonaktifkan selama proses berjalan,
 *  - klik ganda diabaikan.
 * Tombol dicari dari event yang sedang berjalan (onclick inline).
 */
export function busy(fn) {
  let running = false;
  return async function (...args) {
    if (running) return;
    running = true;
    const ev = window.event;
    const btn = ev && ev.target && ev.target.closest ? ev.target.closest("button") : null;
    if (btn) btn.disabled = true;
    try {
      const hasil = await fn.apply(this, args);
      markClean();            // simpan/hapus berhasil -> tidak ada perubahan tertunda
      return hasil;
    } finally {
      running = false;
      if (btn) btn.disabled = false;
    }
  };
}

/** Peringatan "perubahan belum disimpan" pada form. markDirty() saat ada perubahan, markClean() setelah simpan. */
let dirty = false;
window.addEventListener("beforeunload", (e) => {
  if (!dirty) return;
  e.preventDefault();
  e.returnValue = "";
});
export const markDirty = () => { dirty = true; };
export const markClean = () => { dirty = false; };
/** Pasang pada form: perubahan input apa pun menandai dirty. */
export function watchDirty(root = document) {
  root.addEventListener("input", markDirty, { passive: true });
  root.addEventListener("change", markDirty, { passive: true });
}
