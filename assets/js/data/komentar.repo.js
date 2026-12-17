/* data/komentar.repo.js — akses koleksi Firestore "komentar" (baca/tambah/ubah/hapus terpisah, lewat cache). */
import { createRepo, TTL, stamp } from "./base.repo.js";

export const komentarRepo = createRepo("komentar", { ttl: TTL.short });

/** Baca */
export const listKomentar   = (opt) => komentarRepo.list(opt);
export const getKomentar    = (id, opt) => komentarRepo.get(id, opt);
export const countKomentar  = (opt) => komentarRepo.count(opt);
export const pagerKomentar  = (opt) => komentarRepo.pager(opt);
/** Tulis (otomatis invalidate cache; set/update dilewati bila data tidak berubah) */
export const tambahKomentar = (data) => komentarRepo.add(data);
export const simpanKomentar = (id, data, opt) => komentarRepo.set(id, data, opt);
export const ubahKomentar   = (id, patch, opt) => komentarRepo.update(id, patch, opt);
export const hapusKomentar  = (id) => komentarRepo.remove(id);
export { stamp };

/** Komentar untuk satu berita. Tidak disimpan di sessionStorage (memuat email pengunjung). */
export const listKomentarBerita = (beritaId, opt = {}) =>
  komentarRepo.list({ where: [["beritaId", "==", beritaId]], persist: false, ...opt });
