/* data/pengurus-osis.repo.js — akses koleksi Firestore "pengurus_osis" (baca/tambah/ubah/hapus terpisah, lewat cache). */
import { createRepo, TTL, stamp } from "./base.repo.js";

export const pengurusOsisRepo = createRepo("pengurus_osis", { ttl: TTL.people });

/** Baca */
export const listPengurusOsis   = (opt) => pengurusOsisRepo.list(opt);
export const getPengurusOsis    = (id, opt) => pengurusOsisRepo.get(id, opt);
export const countPengurusOsis  = (opt) => pengurusOsisRepo.count(opt);
export const pagerPengurusOsis  = (opt) => pengurusOsisRepo.pager(opt);
/** Tulis (otomatis invalidate cache; set/update dilewati bila data tidak berubah) */
export const tambahPengurusOsis = (data) => pengurusOsisRepo.add(data);
export const simpanPengurusOsis = (id, data, opt) => pengurusOsisRepo.set(id, data, opt);
export const ubahPengurusOsis   = (id, patch, opt) => pengurusOsisRepo.update(id, patch, opt);
export const hapusPengurusOsis  = (id) => pengurusOsisRepo.remove(id);
export { stamp };
