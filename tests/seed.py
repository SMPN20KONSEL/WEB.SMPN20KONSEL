import json, random
random.seed(7)
def ts(day): return {"__ts": 1735689600 + day*86400}   # 2025-01-01 + day
kelas_list=[f"{r} {c}" for r in ("VII","VIII","IX") for c in "ABC"]
names=["Ahmad","Siti","Budi","Dewi","Rizky","Nur","Andi","Sari","Fajar","Lina","Rahmat","Wati","Yusuf","Mega","Dimas","Putri"]
db={}
db["siswa"]={}
for i in range(360):
    nis=str(1390+i)
    db["siswa"][nis]={"nis":nis,"nama":f"{random.choice(names)} {i:03d}","gender":random.choice(["Laki-laki","Perempuan"]),
        "kelas":kelas_list[i%9],"status":"aktif","createdAt":ts(i%30)}
db["alumni"]={}
for i in range(600):
    nis=str(900+i)
    db["alumni"][nis]={"nis":nis,"nama":f"{random.choice(names)} A{i:03d}","gender":random.choice(["Laki-laki","Perempuan"]),
        "tahunLulus":2019+i%6,"status":"lulus"}
db["guru"]={}
jab=["Kepala Sekolah"]+["Guru Mapel"]*28+["Tata Usaha"]*7+["Penjaga"]*4
for i in range(40):
    nip=f"1990{i:04d}"
    db["guru"][nip]={"nip":nip,"nama":f"Guru {i:02d}","jabatan":jab[i],"statusKepegawaian":random.choice(["ASN","P3K","PW","HONORER"]),
        "foto":"image/guru/user.png","mapel":"Mapel "+str(i%8),"createdAt":ts(i)}
db["berita"]={}
for i in range(25):
    db["berita"][f"berita-{i:02d}"]={"judul":f"Berita ke {i}","isi":"Lorem ipsum "*20,"ringkasan":"Ringkasan "+str(i),"kategori":"Kegiatan",
        "penulis":"Admin","gambar":"image/1.jpg","tanggal":f"2025-{(i%12)+1:02d}-{(i%27)+1:02d}","createdAt":ts(i*3)}
db["galeri"]={f"g{i}":{"url":"image/2.jpg","judul":f"Foto {i}","createdAt":ts(i)} for i in range(12)}
db["video_sekolah"]={f"v{i}":{"link":f"https://www.youtube.com/watch?v=abcdefghi{i:02d}","type":"youtube","judul":f"Video {i}","createdAt":ts(i)} for i in range(14)}
db["pengumuman"]={f"p{i}":{"judul":f"Pengumuman {i}","isi":"isi","status":"penting" if i==0 else "info","createdAt":ts(i)} for i in range(5)}
db["jadwal"]={f"j{i}":{"hari":["SENIN","SELASA","RABU"][i%3],"kelas":"VII A","jam":f"{i}","mapel":"M","guru":"G"} for i in range(30)}
db["jadwalbk"]={f"b{i}":{"hari":"Senin","jam":"08.00","layanan":"Konsultasi","ruangan":"BK"} for i in range(6)}
db["kelulusan"]={}
for i in range(300):
    nis=str(2000+i); db["kelulusan"][nis]={"nis":nis,"nama":f"Lulusan {i}","nomorUjian":f"24-0001-{i:04d}","nisn":f"00{i}","kelas":"IX A","gender":"Laki-laki","status":"LULUS"}
db["pengurus_osis"]={k:{"nama":"Nama "+k,"kelas":"VIII A","nis":"1391","jabatan":"Ketua" if k=="ketua_osis" else "Bidang Kerja","periode":"2025/2026","createdAt":ts(1)}
    for k in ["ketua_osis","wakil_ketua","sekretaris","bendahara"]+[f"bidang_kerja_{i}" for i in range(20)]}
db["jabatan"]={k:{"nama":"Nama "+k,"nip":"199000001","nohp":"0812","jabatan":k,"judul":j,"foto":"image/guru/user.png"} for k,j in
    [("bimbingan-konselor","bk"),("wakil-kepala-sekolah-bidang-kurikulum","wk"),("wakil-kepala-sekolah-bidang-kesiswaan","ws"),
     ("wakil-kepala-sekolah-bidang-sarana-dan-prasarana","wp"),("pembina-osis","po"),("humas","Wakil Kepala Sekolah Bidang Humas")]}
db["website"]={"profil":{"nama":"SMPN 20","alamat":"Jl","kecamatan":"K","kabupaten":"Konsel","sejarah":"a\nb","visi":"v","misi":"m1\nm2","tujuan":"t"},
    "ppdb":{"is_active":True,"title":"SPMB","desc":"d","timeline":[{"label":"Daftar","tanggal":"1 Juni","icon":"user"}]},
    "statistik":{"guru":40,"siswa":360,"alumni":600},"setting":{"namaSekolah":"SMPN 20","footer":"x"},
    "sambutan":{"nama":"Kepsek","isi":"Selamat datang"},
    "kelulusan":{"aktif":True,"label":"L","title":"T","desc":"d","tanggal_pengumuman":"1 Januari 2020","jam_pengumuman":"10:00 WITA","welcome_title":"w","welcome_desc":"wd"}}
db["komentar"]={f"c{i}":{"beritaId":"berita-00","nama":"A","email":"a@b","pesan":"p","createdAt":ts(i)} for i in range(3)}
db["pengunjung"]={f"u{i}@x.com":{"nama":"U","email":f"u{i}@x.com","pesan":"hai","waktu":ts(i)} for i in range(4)}
db["master_data"]={"mapel":{"MTK":"Matematika"},"guru":{"G1":"Guru 1"}}
json.dump(db,open("seed.json","w"))
print({k:len(v) for k,v in db.items()})
