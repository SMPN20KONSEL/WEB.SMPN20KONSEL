/* data/pengunjung.repo.js — akses koleksi Firestore "pengunjung" (baca/tambah/ubah/hapus terpisah, lewat cache). */
import { createRepo, TTL, stamp } from "./base.repo.js";

export const pengunjungRepo = createRepo("pengunjung", { ttl: TTL.short });

/** Baca */
export const listPengunjung   = (opt) => pengunjungRepo.list(opt);
export const getPengunjung    = (id, opt) => pengunjungRepo.get(id, opt);
export const countPengunjung  = (opt) => pengunjungRepo.count(opt);
export const pagerPengunjung  = (opt) => pengunjungRepo.pager(opt);
/** Tulis (otomatis invalidate cache; set/update dilewati bila data tidak berubah) */
export const tambahPengunjung = (data) => pengunjungRepo.add(data);
export const simpanPengunjung = (id, data, opt) => pengunjungRepo.set(id, data, opt);
export const ubahPengunjung   = (id, patch, opt) => pengunjungRepo.update(id, patch, opt);
export const hapusPengunjung  = (id) => pengunjungRepo.remove(id);
export { stamp };
