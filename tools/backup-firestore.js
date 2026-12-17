/* Cadangan Firestore -> berkas JSON per koleksi (dijalankan GitHub Actions, lihat backup.yml).
   Memakai kredensial yang sama dengan generate-sitemap.js (secret FIREBASE_SERVICE_ACCOUNT).
   Biaya: 1 read per dokumen per cadangan. Hasil dienkripsi oleh workflow sebelum diunggah. */
const admin = require("firebase-admin");
const fs = require("fs");

const KOLEKSI = ["siswa", "guru", "alumni", "berita", "galeri", "video_sekolah", "pengumuman", "jadwal",
  "jadwalbk", "kelulusan", "pengurus_osis", "jabatan", "website", "master_data", "komentar", "pengunjung"];

admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
const db = admin.firestore();

(async () => {
  fs.mkdirSync("backup", { recursive: true });
  let total = 0;
  for (const nama of KOLEKSI) {
    const snap = await db.collection(nama).get();
    const out = {};
    snap.forEach((d) => { out[d.id] = d.data(); });
    fs.writeFileSync(`backup/${nama}.json`, JSON.stringify(out));
    total += snap.size;
    console.log(`${nama}: ${snap.size} dokumen`);
  }
  console.log(`Total ${total} dokumen`);
})().catch((e) => { console.error(e); process.exit(1); });
