/* data/website.repo.js — dokumen koleksi "website": profil, ppdb, statistik, setting, sambutan, kelulusan. */
import { createRepo, TTL } from "./base.repo.js";

export const websiteRepo = createRepo("website", { ttl: TTL.doc });

/* TTL per dokumen: kelulusan sering dibuka/ditutup admin, profil jarang berubah. */
const DOC_TTL = { kelulusan: TTL.config, ppdb: TTL.list, profil: TTL.doc, statistik: TTL.doc,
                  setting: TTL.doc, sambutan: TTL.doc };

/** Baca satu dokumen (cache). opsi: {force:true} untuk memaksa baca ulang.
 *  Mengembalikan data persis seperti snap.data() (tanpa field id tambahan) atau null. */
export const getWebsite = async (id, opt = {}) => {
  const d = await websiteRepo.get(id, { ttl: DOC_TTL[id] || TTL.doc, ...opt });
  if (!d) return null;
  const { id: _id, ...isi } = d;
  return isi;
};
/** Simpan dokumen; dilewati bila isi sama dengan data lama. */
export const simpanWebsite = (id, data, opt) => websiteRepo.set(id, data, opt);

export const getProfil    = (o) => getWebsite("profil", o);
export const getPpdb      = (o) => getWebsite("ppdb", o);
export const getStatistik = (o) => getWebsite("statistik", o);
export const getSetting   = (o) => getWebsite("setting", o);
export const getSambutan  = (o) => getWebsite("sambutan", o);
export const getKelulusanSetting = (o) => getWebsite("kelulusan", o);
