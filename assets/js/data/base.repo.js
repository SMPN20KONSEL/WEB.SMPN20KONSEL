/* =====================================================================
   data/base.repo.js — pabrik repo koleksi Firestore.

   Fungsi baca  : list, get, count, pager (halaman + "Muat Lagi")
   Fungsi tulis : add, set, update, remove, plan + commitPlan (impor massal)
   Semua baca lewat cache (data/cache.js); semua tulis memanggil invalidate().
   Sebelum set/update, data dibandingkan dengan data lama (bila ada di cache
   dan umurnya < 2 menit). Bila tidak berubah, tulis dilewati.
   ===================================================================== */

import {
  db, collection, doc, getDoc, getDocs, getCountFromServer,
  setDoc, addDoc, updateDoc, deleteDoc, writeBatch,
  query, where, orderBy, limit, startAfter, serverTimestamp, Timestamp
} from "../core/firebase.js";
import { cached, peek, put, keys, drop, invalidate, TTL } from "./cache.js";

export { TTL };
export const stamp = () => serverTimestamp();          // untuk field createdAt/updatedAt

const PREV_MAX_AGE = 2 * 60e3;                           // umur maksimum data pembanding
const VOLATILE = ["createdAt", "updatedAt"];             // diabaikan saat membandingkan

/* ---------- pembanding data ---------- */
const isStamp = v => !!v && typeof v === "object" && typeof v._methodName === "string";
function norm(v) {
  if (v && typeof v.toMillis === "function") return { __t: v.toMillis() };
  if (v instanceof Date) return { __t: v.getTime() };
  return v;
}
function eq(a, b) {
  a = norm(a); b = norm(b);
  if (a === b) return true;
  if (a == null || b == null) return a == null && b == null;
  if (typeof a !== "object" || typeof b !== "object") return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a).filter(k => a[k] !== undefined);
  const kb = Object.keys(b).filter(k => b[k] !== undefined);
  return ka.length === kb.length && ka.every(k => eq(a[k], b[k]));
}
export function sameData(prev, next, { merge = false, ignore = VOLATILE } = {}) {
  const p = { ...prev }, n = { ...next };
  delete p.id;
  ignore.forEach(k => { delete p[k]; delete n[k]; });
  Object.keys(n).forEach(k => { if (isStamp(n[k])) { delete n[k]; delete p[k]; } });
  return merge ? Object.keys(n).every(k => eq(p[k], n[k])) : eq(p, n);
}

/* ---------- pabrik repo ---------- */
export function createRepo(name, { ttl = TTL.list, volatile = VOLATILE } = {}) {
  const K = s => `${name}:${s}`;
  const col = () => collection(db, name);
  const fullKeys = new Set();                            // kunci daftar lengkap (untuk pembanding)
  const registry = new Map();                            // kunci daftar -> opsi (untuk patch lokal)
  const item = d => ({ id: d.id, ...d.data() });
  const ordKey = o => (o ? `${o[0]}:${o[1] || "asc"}` : "-");
  const whKey = w => (w && w.length ? w.map(x => x.join("")).join("&") : "-");
  const cons = ({ orderBy: o, where: w = [], max } = {}) => [
    ...w.map(x => where(...x)),
    ...(o ? [orderBy(o[0], o[1] || "asc")] : []),
    ...(max ? [limit(max)] : [])
  ];

  /** Seluruh dokumen (cache). opsi: orderBy:[field,'asc'|'desc'], where:[[f,op,v]], max, ttl, force, persist */
  async function list(opt = {}) {
    const { force = false, ttl: t = ttl, persist = true } = opt;
    const key = K(`list:${ordKey(opt.orderBy)}:${whKey(opt.where)}:${opt.max || "all"}`);
    if (!opt.max && !(opt.where && opt.where.length)) fullKeys.add(key);
    registry.set(key, { orderBy: opt.orderBy || null, where: opt.where || [], max: opt.max || null, persist });
    const rows = await cached(key, async () => {
      const snap = await getDocs(query(col(), ...cons(opt)));
      return snap.docs.map(item);
    }, { ttl: t, force, persist });
    return rows.slice();
  }

  /** Satu dokumen. Mengembalikan {id,...data} atau null. Memakai daftar lengkap yang sudah di-cache bila ada. */
  async function get(id, { force = false, ttl: t = ttl, persist = true } = {}) {
    id = String(id);
    const key = K(`doc:${id}`);
    if (!force) {
      const hit = peek(key, { maxAge: t });
      if (hit !== undefined) return hit && { ...hit };
      for (const fk of fullKeys) {
        const l = peek(fk, { maxAge: t });
        const f = l && l.find(x => x.id === id);
        if (f) return { ...f };
      }
    }
    const v = await cached(key, async () => {
      const s = await getDoc(doc(db, name, id));
      return s.exists() ? item(s) : null;
    }, { ttl: t, force, persist });
    return v && { ...v };
  }

  /** Jumlah dokumen tanpa membaca isinya (1 read per 1000 entri indeks). */
  function count({ where: w = [], force = false } = {}) {
    return cached(K(`count:${whKey(w)}`), async () => {
      const s = await getCountFromServer(query(col(), ...cons({ where: w })));
      return s.data().count;
    }, { ttl: TTL.count, force });
  }

  /** Pemuat berhalaman: p.next() -> array item, p.done -> true bila habis. */
  function pager({ size = 12, orderBy: o = null, where: w = [], ttl: t = ttl, persist = true } = {}) {
    let lastSnap = null, lastItem = null, done = false, forceNext = false;
    const base = K(`page:${ordKey(o)}:${whKey(w)}:${size}`);
    const self = {
      get done() { return done; },
      reset({ force = false } = {}) { lastSnap = lastItem = null; done = false; forceNext = force; },
      async next() {
        if (done) return [];
        const key = `${base}:after=${lastItem ? lastItem.id : "start"}`;
        let fromServer = null;
        const rows = await cached(key, async () => {
          const c = cons({ orderBy: o, where: w, max: size });
          if (lastSnap) c.splice(c.length - 1, 0, startAfter(lastSnap));
          else if (lastItem && o) c.splice(c.length - 1, 0, startAfter(lastItem[o[0]]));
          const snap = await getDocs(query(col(), ...c));
          fromServer = snap.docs;
          return snap.docs.map(item);
        }, { ttl: t, force: forceNext, persist });
        forceNext = false;
        lastSnap = fromServer && fromServer.length ? fromServer[fromServer.length - 1] : null;
        lastItem = rows.length ? rows[rows.length - 1] : lastItem;
        if (rows.length < size) done = true;
        return rows.slice();
      }
    };
    return self;
  }

  /* ---------- tulis ---------- */
  function prevOf(id, given) {
    if (given !== undefined) return given;
    const d = peek(K(`doc:${id}`), { maxAge: PREV_MAX_AGE });
    if (d !== undefined) return d;
    for (const fk of fullKeys) {
      const l = peek(fk, { maxAge: PREV_MAX_AGE });
      if (l) { const f = l.find(x => x.id === id); if (f) return f; }
    }
    return undefined;                                    // tidak diketahui -> tetap tulis
  }
  const touch = () => invalidate(K(""));

  /* ---------- patch cache lokal setelah tulis (tanpa baca ulang) ---------- */
  const resolveVals = (o) => {
    const r = {};
    for (const k of Object.keys(o)) {
      const v = o[k];
      r[k] = isStamp(v) ? Timestamp.now() : v instanceof Date ? Timestamp.fromDate(v) : v;
    }
    return r;
  };
  const sortVal = (v) => (v && typeof v.toMillis === "function" ? v.toMillis() : v);
  const sorter = ([field, dir = "asc"]) => (a, b) => {
    const x = sortVal(a[field]), y = sortVal(b[field]);
    const r = x < y ? -1 : x > y ? 1 : (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    return dir === "desc" ? -r : r;
  };
  /** next: {id,...} (tambah/ubah) atau null (hapus). */
  function applyLocal(id, next) {
    for (const key of keys(K("list:"))) {
      const meta = registry.get(key);
      const arr = meta && !meta.where.length && !meta.max ? peek(key) : undefined;
      if (!arr) { drop(key); continue; }               // tidak bisa dipatch aman -> baca ulang nanti
      let out = arr.filter(x => x.id !== id);
      const idx = arr.findIndex(x => x.id === id);
      if (next) {
        if (meta.orderBy) { if (next[meta.orderBy[0]] !== undefined) out.push(next); out.sort(sorter(meta.orderBy)); }
        else if (idx >= 0) { out = arr.slice(); out[idx] = next; }
        else out.push(next);
      }
      put(key, out, { persist: meta.persist });
    }
    drop(K(`doc:${id}`));
    if (next) put(K(`doc:${id}`), next, { persist: true });
    invalidate(K("count:"));
    invalidate(K("page:"));
  }
  const lastKnown = (id) => {
    const d = peek(K(`doc:${id}`));
    if (d) return d;
    for (const fk of fullKeys) { const l = peek(fk); const f = l && l.find(x => x.id === id); if (f) return f; }
    return undefined;
  };

  async function add(data) {
    const ref = await addDoc(col(), data);
    applyLocal(ref.id, { id: ref.id, ...resolveVals(data) });
    return ref.id;
  }
  /** setDoc dengan perbandingan. Mengembalikan {written:boolean}. */
  async function set(id, data, { merge = false, prev } = {}) {
    id = String(id);
    const p = prevOf(id, prev);
    if (p && sameData(p, data, { merge, ignore: volatile })) return { written: false };
    await setDoc(doc(db, name, id), data, merge ? { merge: true } : undefined);
    const base = merge ? lastKnown(id) : {};
    if (base === undefined) { drop(K(`doc:${id}`)); touch(); }     // tidak tahu isi lama -> baca ulang nanti
    else applyLocal(id, { ...(merge ? base : {}), ...resolveVals(data), id });
    return { written: true };
  }
  /** updateDoc dengan perbandingan (hanya field yang disebut). */
  async function update(id, patch, { prev } = {}) {
    id = String(id);
    const p = prevOf(id, prev);
    if (p && sameData(p, patch, { merge: true, ignore: volatile })) return { written: false };
    await updateDoc(doc(db, name, id), patch);
    const base = lastKnown(id);
    if (base === undefined) { drop(K(`doc:${id}`)); touch(); }
    else applyLocal(id, { ...base, ...resolveVals(patch), id });
    return { written: true };
  }
  async function remove(id) {
    await deleteDoc(doc(db, name, String(id)));
    applyLocal(String(id), null);
  }

  /* ---------- impor massal ---------- */
  /** items: [{id, data, merge?}], existing: array hasil list(). Hasil: {baru, berubah, sama}. */
  function plan(items, existing = []) {
    const map = existing instanceof Map ? existing : new Map(existing.map(x => [x.id, x]));
    const out = { baru: [], berubah: [], sama: [] };
    for (const it of items) {
      const id = String(it.id);
      const prev = map.get(id);
      if (!prev) out.baru.push({ ...it, id });
      else if (sameData(prev, it.data, { merge: !!it.merge, ignore: volatile })) out.sama.push({ ...it, id });
      else out.berubah.push({ ...it, id, prev });
    }
    return out;
  }
  /** Tulis hanya baru+berubah, memakai writeBatch (maks. 450 operasi/batch). */
  async function commitPlan(p, { chunk = 450 } = {}) {
    const rows = [...p.baru, ...p.berubah];
    for (let i = 0; i < rows.length; i += chunk) {
      const b = writeBatch(db);
      rows.slice(i, i + chunk).forEach(it =>
        b.set(doc(db, name, it.id), it.data, it.merge ? { merge: true } : undefined));
      await b.commit();
    }
    if (rows.length) touch();
    return { ditulis: rows.length, dilewati: p.sama.length };
  }
  async function removeMany(ids, { chunk = 450 } = {}) {
    for (let i = 0; i < ids.length; i += chunk) {
      const b = writeBatch(db);
      ids.slice(i, i + chunk).forEach(id => b.delete(doc(db, name, String(id))));
      await b.commit();
    }
    if (ids.length) touch();
    return ids.length;
  }

  return { name, list, get, count, pager, add, set, update, remove, plan, commitPlan, removeMany, invalidate: touch };
}
