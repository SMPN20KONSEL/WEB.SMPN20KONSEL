/* data/jadwalbk.repo.js — akses koleksi Firestore "jadwalbk" (baca/tambah/ubah/hapus terpisah, lewat cache). */
import { createRepo, TTL, stamp } from "./base.repo.js";

export const jadwalbkRepo = createRepo("jadwalbk", { ttl: TTL.list });

/** Baca */
export const listJadwalBk   = (opt) => jadwalbkRepo.list(opt);
export const getJadwalBk    = (id, opt) => jadwalbkRepo.get(id, opt);
export const countJadwalBk  = (opt) => jadwalbkRepo.count(opt);
export const pagerJadwalBk  = (opt) => jadwalbkRepo.pager(opt);
/** Tulis (otomatis invalidate cache; set/update dilewati bila data tidak berubah) */
export const tambahJadwalBk = (data) => jadwalbkRepo.add(data);
export const simpanJadwalBk = (id, data, opt) => jadwalbkRepo.set(id, data, opt);
export const ubahJadwalBk   = (id, patch, opt) => jadwalbkRepo.update(id, patch, opt);
export const hapusJadwalBk  = (id) => jadwalbkRepo.remove(id);
export { stamp };
