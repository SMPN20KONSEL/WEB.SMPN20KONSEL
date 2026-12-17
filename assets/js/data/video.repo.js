/* data/video.repo.js — akses koleksi Firestore "video_sekolah" (baca/tambah/ubah/hapus terpisah, lewat cache). */
import { createRepo, TTL, stamp } from "./base.repo.js";

export const videoRepo = createRepo("video_sekolah", { ttl: TTL.list });

/** Baca */
export const listVideo   = (opt) => videoRepo.list(opt);
export const getVideo    = (id, opt) => videoRepo.get(id, opt);
export const countVideo  = (opt) => videoRepo.count(opt);
export const pagerVideo  = (opt) => videoRepo.pager(opt);
/** Tulis (otomatis invalidate cache; set/update dilewati bila data tidak berubah) */
export const tambahVideo = (data) => videoRepo.add(data);
export const simpanVideo = (id, data, opt) => videoRepo.set(id, data, opt);
export const ubahVideo   = (id, patch, opt) => videoRepo.update(id, patch, opt);
export const hapusVideo  = (id) => videoRepo.remove(id);
export { stamp };
