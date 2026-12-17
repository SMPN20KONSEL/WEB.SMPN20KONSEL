/* data/jabatan.repo.js — akses koleksi Firestore "jabatan" (baca/tambah/ubah/hapus terpisah, lewat cache). */
import { createRepo, TTL, stamp } from "./base.repo.js";

export const jabatanRepo = createRepo("jabatan", { ttl: TTL.doc });

/** Baca */
export const listJabatan   = (opt) => jabatanRepo.list(opt);
export const getJabatan    = (id, opt) => jabatanRepo.get(id, opt);
export const countJabatan  = (opt) => jabatanRepo.count(opt);
export const pagerJabatan  = (opt) => jabatanRepo.pager(opt);
/** Tulis (otomatis invalidate cache; set/update dilewati bila data tidak berubah) */
export const tambahJabatan = (data) => jabatanRepo.add(data);
export const simpanJabatan = (id, data, opt) => jabatanRepo.set(id, data, opt);
export const ubahJabatan   = (id, patch, opt) => jabatanRepo.update(id, patch, opt);
export const hapusJabatan  = (id) => jabatanRepo.remove(id);
export { stamp };
