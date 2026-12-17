/* data/jadwal.repo.js — koleksi "jadwal" (jadwal pelajaran) dan "master_data" (dokumen mapel & guru). */
import { db, doc, updateDoc, setDoc, deleteField } from "../core/firebase.js";
import { createRepo, TTL, stamp } from "./base.repo.js";

export const jadwalRepo = createRepo("jadwal", { ttl: TTL.list });
export const masterDataRepo = createRepo("master_data", { ttl: TTL.doc });

export const listJadwal   = (opt) => jadwalRepo.list(opt);
export const getJadwal    = (id, opt) => jadwalRepo.get(id, opt);
export const tambahJadwal = (data) => jadwalRepo.add(data);
export const simpanJadwal = (id, data, opt) => jadwalRepo.set(id, data, opt);
export const ubahJadwal   = (id, patch, opt) => jadwalRepo.update(id, patch, opt);
export const hapusJadwal  = (id) => jadwalRepo.remove(id);

/** Dokumen master_data dikembalikan apa adanya (tanpa field id tambahan). */
export const getMasterData = async (id, opt) => {
  const d = await masterDataRepo.get(id, opt);
  if (!d) return null;
  const { id: _id, ...isi } = d;
  return isi;
};
export const simpanMasterData = (id, data, opt) => masterDataRepo.set(id, data, opt);
export { stamp };

/**
 * Tambah/ubah satu kode di dokumen master_data (mapel/guru) dan/atau hapus kode lama.
 * Memakai updateDoc; bila dokumen belum ada, dibuat dengan setDoc(merge) — sama seperti perilaku lama.
 */
export async function ubahMasterData(id, isi, hapus = []) {
  const patch = { ...isi };
  hapus.forEach((kode) => { patch[kode] = deleteField(); });
  try {
    await updateDoc(doc(db, "master_data", id), patch);
  } catch (err) {
    await setDoc(doc(db, "master_data", id), isi, { merge: true });
  }
  masterDataRepo.invalidate();
}

/** Hapus satu kode dari dokumen master_data. */
export async function hapusKodeMasterData(id, kode) {
  await updateDoc(doc(db, "master_data", id), { [kode]: deleteField() });
  masterDataRepo.invalidate();
}
