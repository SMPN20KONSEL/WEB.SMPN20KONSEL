/* data/siswa.repo.js — koleksi "siswa" (+ operasi massal naik kelas & kelulusan via writeBatch). */
import { db, doc, writeBatch } from "../core/firebase.js";
import { createRepo, TTL, stamp } from "./base.repo.js";
import { invalidate } from "./cache.js";

export const siswaRepo = createRepo("siswa", { ttl: TTL.people });

export const listSiswa   = (opt) => siswaRepo.list(opt);
export const getSiswa    = (id, opt) => siswaRepo.get(id, opt);
export const countSiswa  = (opt) => siswaRepo.count(opt);
export const pagerSiswa  = (opt) => siswaRepo.pager(opt);
export const tambahSiswa = (data) => siswaRepo.add(data);
export const simpanSiswa = (id, data, opt) => siswaRepo.set(id, data, opt);
export const ubahSiswa   = (id, patch, opt) => siswaRepo.update(id, patch, opt);
export const hapusSiswa  = (id) => siswaRepo.remove(id);
export const planSiswa   = (items, existing) => siswaRepo.plan(items, existing);
export const commitSiswa = (rencana) => siswaRepo.commitPlan(rencana);
export { stamp };

const CHUNK = 200;

/** Naikkan kelas banyak siswa sekaligus. rows: [{id, kelas}] (kelas = nilai baru). */
export async function naikKelasMassal(rows) {
  for (let i = 0; i < rows.length; i += 450) {
    const b = writeBatch(db);
    rows.slice(i, i + 450).forEach(r => b.update(doc(db, "siswa", String(r.id)), { kelas: r.kelas }));
    await b.commit();
  }
  if (rows.length) invalidate("siswa:");
  return rows.length;
}

/** Pindahkan siswa ke alumni (set alumni + hapus siswa) per batch. students: [{id,...data}] */
export async function luluskanMassal(students, tahun) {
  for (let i = 0; i < students.length; i += CHUNK) {
    const b = writeBatch(db);
    students.slice(i, i + CHUNK).forEach(s => {
      const { id, ...data } = s;
      b.set(doc(db, "alumni", String(id)), { ...data, tahunLulus: tahun, status: "lulus" });
      b.delete(doc(db, "siswa", String(id)));
    });
    await b.commit();
  }
  if (students.length) { invalidate("siswa:"); invalidate("alumni:"); }
  return students.length;
}
