/* data/berita.repo.js — akses koleksi Firestore "berita" (baca/tambah/ubah/hapus terpisah, lewat cache). */
import { createRepo, TTL, stamp } from "./base.repo.js";

export const beritaRepo = createRepo("berita", { ttl: TTL.list });

/** Baca */
export const listBerita   = (opt) => beritaRepo.list(opt);
export const getBerita    = (id, opt) => beritaRepo.get(id, opt);
export const countBerita  = (opt) => beritaRepo.count(opt);
export const pagerBerita  = (opt) => beritaRepo.pager(opt);
/** Tulis (otomatis invalidate cache; set/update dilewati bila data tidak berubah) */
export const tambahBerita = (data) => beritaRepo.add(data);
export const simpanBerita = (id, data, opt) => beritaRepo.set(id, data, opt);
export const ubahBerita   = (id, patch, opt) => beritaRepo.update(id, patch, opt);
export const hapusBerita  = (id) => beritaRepo.remove(id);
export { stamp };
