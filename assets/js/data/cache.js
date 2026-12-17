/* =====================================================================
   data/cache.js — cache dua lapis (memori + sessionStorage) dengan TTL.

   cached(key, loader, {ttl, force, persist})
       Jalankan loader() hanya bila cache kosong/kedaluwarsa atau force=true.
       Permintaan bersamaan untuk kunci yang sama digabung (tidak ada
       pembacaan ganda).
   peek(key, {maxAge})   Baca cache tanpa jaringan (undefined bila tidak ada).
   invalidate(prefix)    Hapus semua kunci berawalan prefix (memori + storage).
   clearAll()            Hapus seluruh cache aplikasi.

   Catatan: sessionStorage bersifat per-tab. Perubahan yang dibuat admin
   langsung terlihat di tab admin itu (invalidate), sedangkan pengunjung lain
   melihatnya setelah TTL habis atau saat sesi baru dimulai.
   ===================================================================== */

import { Timestamp } from "../core/firebase.js";

const PFX = "s20c1:";
const mem = new Map();        // key -> { v, t }
const inflight = new Map();   // key -> { p, force }
let epoch = 0;

export const TTL = {
  short:  2 * 60e3,    // data yang sering berubah / pembanding admin
  config: 5 * 60e3,    // pengaturan yang bisa dibuka/ditutup admin (mis. kelulusan)
  list:  10 * 60e3,    // berita, galeri, pengumuman, jadwal
  doc:   15 * 60e3,    // profil, jabatan, ppdb
  people: 30 * 60e3,   // siswa, guru, alumni, pengurus
  count: 30 * 60e3
};

function reviver(_k, v) {
  return v && typeof v === "object" && v.type === "firestore/timestamp/1.0"
    ? new Timestamp(v.seconds, v.nanoseconds) : v;
}

function ssGet(key) {
  try {
    const s = sessionStorage.getItem(PFX + key);
    return s ? JSON.parse(s, reviver) : null;
  } catch { return null; }
}

function ssSet(key, entry) {
  const raw = JSON.stringify(entry);
  try { sessionStorage.setItem(PFX + key, raw); }
  catch {
    // kuota penuh: buang cache lama milik aplikasi, coba sekali lagi
    try {
      Object.keys(sessionStorage).filter(k => k.startsWith(PFX)).forEach(k => sessionStorage.removeItem(k));
      sessionStorage.setItem(PFX + key, raw);
    } catch { /* tetap jalan hanya dengan cache memori */ }
  }
}

const isFresh = (e, ttl) => !!e && (Date.now() - e.t) < ttl;

export function peek(key, { maxAge = Infinity } = {}) {
  let e = mem.get(key);
  if (!e) { e = ssGet(key); if (e) mem.set(key, e); }
  if (!e || Date.now() - e.t > maxAge) return undefined;
  return e.v;
}

export function cached(key, loader, { ttl = TTL.list, force = false, persist = true } = {}) {
  if (!force) {
    let e = mem.get(key);
    if (!e) { e = persist ? ssGet(key) : null; if (e) mem.set(key, e); }
    if (isFresh(e, ttl)) return Promise.resolve(e.v);
  }
  const running = inflight.get(key);
  if (running && (!force || running.force)) return running.p;

  const startEpoch = epoch;
  const rec = { force, p: null };
  rec.p = (async () => {
    try {
      const v = await loader();
      if (startEpoch === epoch) {            // jangan simpan bila di-invalidate saat memuat
        const e = { v, t: Date.now() };
        mem.set(key, e);
        if (persist) ssSet(key, e);
      }
      return v;
    } finally {
      if (inflight.get(key) === rec) inflight.delete(key);
    }
  })();
  inflight.set(key, rec);
  return rec.p;
}

export function invalidate(prefix = "") {
  epoch++;
  for (const k of [...mem.keys()]) if (k.startsWith(prefix)) mem.delete(k);
  for (const k of [...inflight.keys()]) if (k.startsWith(prefix)) inflight.delete(k);
  try {
    Object.keys(sessionStorage)
      .filter(k => k.startsWith(PFX + prefix))
      .forEach(k => sessionStorage.removeItem(k));
  } catch { /* storage tidak tersedia */ }
}

export const clearAll = () => invalidate("");

/** Simpan nilai langsung ke cache (dipakai repo untuk memperbarui daftar setelah tulis, tanpa baca ulang). */
export function put(key, value, { persist = true } = {}) {
  const e = { v: value, t: Date.now() };
  mem.set(key, e);
  if (persist) ssSet(key, e);
}

/** Semua kunci cache berawalan prefix (memori + sessionStorage). */
export function keys(prefix = "") {
  const out = new Set([...mem.keys()].filter(k => k.startsWith(prefix)));
  try {
    Object.keys(sessionStorage)
      .filter(k => k.startsWith(PFX + prefix))
      .forEach(k => out.add(k.slice(PFX.length)));
  } catch { /* storage tidak tersedia */ }
  return [...out];
}

/** Hapus satu kunci persis. */
export function drop(key) {
  mem.delete(key);
  inflight.delete(key);
  try { sessionStorage.removeItem(PFX + key); } catch { /* abaikan */ }
}
