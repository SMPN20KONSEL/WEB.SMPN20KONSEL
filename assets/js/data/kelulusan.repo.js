/* data/kelulusan.repo.js — koleksi "kelulusan" (data hasil kelulusan siswa).
   Data ini bersifat pribadi: TIDAK disimpan di sessionStorage (persist:false). */
import { query, collection, where, limit, getDocs, db } from "../core/firebase.js";
import { createRepo, TTL, stamp } from "./base.repo.js";
import { cached } from "./cache.js";

export const kelulusanRepo = createRepo("kelulusan", { ttl: TTL.list, volatile: ["createdAt", "updatedAt", "timestamp"] });

const NO_STORAGE = { persist: false };
export const listKelulusan   = (opt = {}) => kelulusanRepo.list({ ...NO_STORAGE, ...opt });
export const getKelulusan    = (id, opt = {}) => kelulusanRepo.get(id, { ...NO_STORAGE, ...opt });
export const simpanKelulusan = (id, data, opt) => kelulusanRepo.set(id, data, opt);
export const hapusKelulusan  = (id) => kelulusanRepo.remove(id);
export const planKelulusan   = (items, existing) => kelulusanRepo.plan(items, existing);
export const commitKelulusan = (p) => kelulusanRepo.commitPlan(p);
export { stamp };

const digits = (v) => String(v || "").replace(/[^0-9]/g, "").trim();

/**
 * Cek kelulusan untuk satu nomor ujian.
 * 1) Query langsung where(nomorUjian == nomor) limit(1) -> 1 read (kasus umum).
 * 2) Bila tidak ketemu (mis. nomor tersimpan dengan tanda hubung/spasi), jatuh ke
 *    pencocokan lama: baca daftar (cache memori, TTL 10 menit) dan bandingkan angkanya.
 * Perilaku hasil sama dengan versi lama.
 */
export async function cariKelulusan(nomorInput) {
  const nomor = digits(nomorInput);
  if (!nomor) return null;
  const langsung = await cached(`kelulusan:cari:${nomor}`, async () => {
    const snap = await getDocs(query(collection(db, "kelulusan"), where("nomorUjian", "==", nomor), limit(1)));
    return snap.empty ? null : { id: snap.docs[0].id, ...snap.docs[0].data() };
  }, { ttl: TTL.short, persist: false });
  if (langsung) return langsung;
  const semua = await listKelulusan();
  return semua.find(d => digits(d.nomorUjian) === nomor) || null;
}
