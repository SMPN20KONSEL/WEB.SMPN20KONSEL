/* data/alumni.repo.js — akses koleksi Firestore "alumni" (baca/tambah/ubah/hapus terpisah, lewat cache). */
import { createRepo, TTL, stamp } from "./base.repo.js";

export const alumniRepo = createRepo("alumni", { ttl: TTL.people });

/** Baca */
export const listAlumni   = (opt) => alumniRepo.list(opt);
export const getAlumni    = (id, opt) => alumniRepo.get(id, opt);
export const countAlumni  = (opt) => alumniRepo.count(opt);
export const pagerAlumni  = (opt) => alumniRepo.pager(opt);
/** Tulis (otomatis invalidate cache; set/update dilewati bila data tidak berubah) */
export const tambahAlumni = (data) => alumniRepo.add(data);
export const simpanAlumni = (id, data, opt) => alumniRepo.set(id, data, opt);
export const ubahAlumni   = (id, patch, opt) => alumniRepo.update(id, patch, opt);
export const hapusAlumni  = (id) => alumniRepo.remove(id);
export const planAlumni   = (items, existing) => alumniRepo.plan(items, existing);
export const commitAlumni = (rencana) => alumniRepo.commitPlan(rencana);
export { stamp };
