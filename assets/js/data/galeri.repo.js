/* data/galeri.repo.js — akses koleksi Firestore "galeri" (baca/tambah/ubah/hapus terpisah, lewat cache). */
import { createRepo, TTL, stamp } from "./base.repo.js";

export const galeriRepo = createRepo("galeri", { ttl: TTL.list });

/** Baca */
export const listGaleri   = (opt) => galeriRepo.list(opt);
export const getGaleri    = (id, opt) => galeriRepo.get(id, opt);
export const countGaleri  = (opt) => galeriRepo.count(opt);
export const pagerGaleri  = (opt) => galeriRepo.pager(opt);
/** Tulis (otomatis invalidate cache; set/update dilewati bila data tidak berubah) */
export const tambahGaleri = (data) => galeriRepo.add(data);
export const simpanGaleri = (id, data, opt) => galeriRepo.set(id, data, opt);
export const ubahGaleri   = (id, patch, opt) => galeriRepo.update(id, patch, opt);
export const hapusGaleri  = (id) => galeriRepo.remove(id);
export { stamp };
