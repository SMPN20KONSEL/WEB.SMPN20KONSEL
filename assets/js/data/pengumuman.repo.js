/* data/pengumuman.repo.js — akses koleksi Firestore "pengumuman" (baca/tambah/ubah/hapus terpisah, lewat cache). */
import { createRepo, TTL, stamp } from "./base.repo.js";

export const pengumumanRepo = createRepo("pengumuman", { ttl: TTL.list });

/** Baca */
export const listPengumuman   = (opt) => pengumumanRepo.list(opt);
export const getPengumuman    = (id, opt) => pengumumanRepo.get(id, opt);
export const countPengumuman  = (opt) => pengumumanRepo.count(opt);
export const pagerPengumuman  = (opt) => pengumumanRepo.pager(opt);
/** Tulis (otomatis invalidate cache; set/update dilewati bila data tidak berubah) */
export const tambahPengumuman = (data) => pengumumanRepo.add(data);
export const simpanPengumuman = (id, data, opt) => pengumumanRepo.set(id, data, opt);
export const ubahPengumuman   = (id, patch, opt) => pengumumanRepo.update(id, patch, opt);
export const hapusPengumuman  = (id) => pengumumanRepo.remove(id);
export { stamp };
