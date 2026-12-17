/* =====================================================================
   core/firebase.js — SATU-SATUNYA tempat SDK Firebase (v12.8.0) diimpor.

   - Konfigurasi & inisialisasi tetap di assets/js/firebase.js (TIDAK diubah).
   - File lain di proyek mengimpor dari sini, bukan dari URL gstatic.
   - Pemanggilan Firestore hanya boleh ada di assets/js/data/*.repo.js.
   ===================================================================== */

export { default as app, db, auth, storage } from "../firebase.js";

export {
  collection, doc,
  getDoc, getDocs, getCountFromServer,
  setDoc, addDoc, updateDoc, deleteDoc, writeBatch,
  query, where, orderBy, limit, startAfter,
  serverTimestamp, Timestamp, deleteField
} from "https://www.gstatic.com/firebasejs/12.8.0/firebase-firestore.js";

export {
  onAuthStateChanged, signInWithEmailAndPassword, signOut
} from "https://www.gstatic.com/firebasejs/12.8.0/firebase-auth.js";
