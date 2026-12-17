/* data/guru.repo.js — akses koleksi Firestore "guru" (baca/tambah/ubah/hapus terpisah, lewat cache). */
import { createRepo, TTL, stamp } from "./base.repo.js";

export const guruRepo = createRepo("guru", { ttl: TTL.people });

/** Baca */
export const listGuru   = (opt) => guruRepo.list(opt);
export const getGuru    = (id, opt) => guruRepo.get(id, opt);
export const countGuru  = (opt) => guruRepo.count(opt);
export const pagerGuru  = (opt) => guruRepo.pager(opt);
/** Tulis (otomatis invalidate cache; set/update dilewati bila data tidak berubah) */
export const tambahGuru = (data) => guruRepo.add(data);
export const simpanGuru = (id, data, opt) => guruRepo.set(id, data, opt);
export const ubahGuru   = (id, patch, opt) => guruRepo.update(id, patch, opt);
export const hapusGuru  = (id) => guruRepo.remove(id);
export { stamp };
