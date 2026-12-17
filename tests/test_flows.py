import sys, os, json
from run_pages import *
ROOT=sys.argv[1]
XLSX=open(f"{HERE}/node/node_modules/xlsx/dist/xlsx.full.min.js").read()
port=9300+(os.getpid()%100); srv=serve(ROOT,port)
results=[]
def ok(name,cond,info=""):
    results.append((name,bool(cond),info)); print(("PASS " if cond else "FAIL ")+name+(" | "+str(info) if info else ""),flush=True)
def fs(page): return page.evaluate("({r:__FS.reads,w:__FS.writes,d:__FS.deletes,c:__FS.calls})")
def newpage(b,path,xlsx=False,wait=1200):
    ctx=b.new_context(viewport={"width":1366,"height":900}); setup(ctx,[],[])
    if xlsx: ctx.route("**/xlsx*",lambda r: r.fulfill(status=200,content_type="application/javascript",body=XLSX))
    page=ctx.new_page(); msgs=[]; errs=[]
    page.on("dialog",lambda d:(msgs.append(d.message),d.accept()))
    page.on("pageerror",lambda e: errs.append(str(e)[:200]))
    page.goto(f"http://127.0.0.1:{port}/{path}",wait_until="load"); page.wait_for_timeout(wait)
    return ctx,page,msgs,errs
with sync_playwright() as p:
    b=p.chromium.launch()
    # ---------- GURU admin: tambah, simpan ulang (sama), hapus
    ctx,pg,msgs,errs=newpage(b,"admin/guru.html")
    base=fs(pg); ok("guru: muat list = 40 reads",base["r"]==40,base["r"])
    pg.evaluate("""()=>{for(const [id,v] of Object.entries({nip:'555',nama:'Guru Uji',jabatan:'Guru Mapel',status:'ASN',mapel:'MTK'})){const e=document.getElementById(id); if(e) e.value=v;}}""")
    fields=pg.evaluate("[...document.querySelectorAll('input,select,textarea')].map(e=>e.id).filter(Boolean)")
    pg.evaluate("window.simpan()"); pg.wait_for_timeout(600); a=fs(pg)
    ok("guru: tambah = 1 write, 0 read tambahan",a["w"]==1 and a["r"]==40,(a["w"],a["r"],msgs[-1:] ,fields[:8]))
    rows=pg.evaluate("document.querySelectorAll('tbody tr').length"); ok("guru: tabel ikut bertambah tanpa baca ulang",rows>=41,rows)
    pg.evaluate("""()=>{for(const [id,v] of Object.entries({nip:'555',nama:'Guru Uji',jabatan:'Guru Mapel',status:'ASN',mapel:'MTK'})){const e=document.getElementById(id); if(e) e.value=v;}}""")
    pg.evaluate("window.simpan()"); pg.wait_for_timeout(600); a2=fs(pg)
    ok("guru: simpan data sama -> dilewati (write tetap 1)",a2["w"]==1,(a2["w"],msgs[-1:]))
    pg.evaluate("window.hapus('555')"); pg.wait_for_timeout(600); a3=fs(pg)
    ok("guru: hapus = 1 delete, tanpa baca ulang",a3["d"]==1 and a3["r"]==40,(a3["d"],a3["r"]))
    ok("guru: tanpa error JS",not errs,errs); ctx.close()
    # ---------- GALERI admin
    ctx,pg,msgs,errs=newpage(b,"admin/galeri.html")
    pg.evaluate("document.getElementById('judul').value='Foto Uji'"); pg.evaluate("window.simpan()"); pg.wait_for_timeout(600); a=fs(pg)
    ok("galeri: tambah 1 write, reads tetap 12",a["w"]==1 and a["r"]==12,(a["w"],a["r"]))
    ok("galeri: 13 kartu tampil",pg.evaluate("document.querySelectorAll('.galeri-card').length")==13)
    pg.evaluate("document.getElementById('judul').value=''")
    ctx.close()
    # ---------- PENGUMUMAN
    ctx,pg,msgs,errs=newpage(b,"admin/pengumuman.html")
    pg.evaluate("document.getElementById('judul').value='Uji';document.getElementById('isi').value='isi'"); pg.evaluate("window.simpan()"); pg.wait_for_timeout(600); a=fs(pg)
    ok("pengumuman: tambah 1 write tanpa baca ulang",a["w"]==1 and a["r"]==5,(a["w"],a["r"])); ctx.close()
    # ---------- SAMBUTAN / PENGATURAN / PROFIL: simpan tanpa perubahan -> 0 write
    for path,fn,name in [("admin/sambutan.html","window.simpan()","sambutan"),("admin/pengaturan.html","window.simpan()","pengaturan")]:
        ctx,pg,msgs,errs=newpage(b,path); pg.evaluate(fn); pg.wait_for_timeout(500); pg.evaluate(fn); pg.wait_for_timeout(500); a=fs(pg)
        ok(f"{name}: simpan 2x tanpa ubah -> hanya 1 write (yang kedua dilewati)",a["w"]==1,(a["w"],a["r"],msgs[-1:])); ctx.close()
    ctx,pg,msgs,errs=newpage(b,"admin/sambutan.html"); pg.evaluate("document.getElementById('isi').value='Teks baru'"); pg.evaluate("window.simpan()"); pg.wait_for_timeout(600); a=fs(pg)
    ok("sambutan: ubah teks -> 1 write",a["w"]==1,a["w"]); ctx.close()
    # ---------- SISWA admin: tambah, hapus, naik kelas batch, impor Excel dengan pratinjau
    ctx,pg,msgs,errs=newpage(b,"admin/siswa.html",xlsx=True)
    ok("siswa: 1 getDocs (360 reads) untuk tabel+kelas+dropdown",fs(pg)["r"]==360,fs(pg))
    for k,v in dict(nis="7777",nama="Uji Siswa",kelas="VII A").items(): pg.evaluate(f"document.getElementById('{k}').value='{v}'")
    pg.evaluate("document.getElementById('gender').value=document.getElementById('gender').options[1].value")
    pg.evaluate("window.tambahSiswa()"); pg.wait_for_timeout(500); a=fs(pg)
    ok("siswa: tambah = 1 write, 0 read tambahan",a["w"]==1 and a["r"]==360,(a["w"],a["r"],msgs[-1:]))
    pg.evaluate("window.hapusSiswa('7777','Uji Siswa')"); pg.wait_for_timeout(500); a=fs(pg)
    ok("siswa: hapus = 1 delete",a["d"]==1,a["d"])
    # naik kelas (batch)
    pg.evaluate("""()=>{const s=document.getElementById('kelasAsal'); s.value=[...s.options].find(o=>o.value==='VII A').value; s.dispatchEvent(new Event('change'));}"""); pg.wait_for_timeout(300)
    w0=fs(pg)["w"]; pg.evaluate("window.naikKelasMassal()"); pg.wait_for_timeout(700); a=fs(pg)
    ok("siswa: naik kelas = writeBatch 1x",a["c"].get("batch.commit",0)==1 and a["w"]-w0==40,(a["c"].get("batch.commit"),a["w"]-w0))
    ctx.close()
    # impor excel: pratinjau lalu batal / lanjut
    ctx,pg,msgs,errs=newpage(b,"admin/siswa.html",xlsx=True)
    pg.set_input_files("#fileCSV",f"{HERE}/node/siswa_uji.xlsx")
    pg.evaluate("()=>{window.importCSV()}"); pg.wait_for_selector(".imp-box",timeout=8000)
    txt=pg.inner_text(".imp-sum"); ok("impor siswa: pratinjau tampil (baru 1, berubah 2/1, sama)",("Baru: 1" in txt),txt.replace("\n"," "))
    w0=fs(pg)["w"]; pg.click(".imp-cancel"); pg.wait_for_timeout(400)
    ok("impor siswa: Batal -> 0 write",fs(pg)["w"]==w0)
    pg.evaluate("()=>{window.importCSV()}"); pg.wait_for_selector(".imp-box"); pg.click(".imp-ok"); pg.wait_for_timeout(800); a=fs(pg)
    ok("impor siswa: Tulis -> 1 batch, baru+berubah = 3 write",a["c"].get("batch.commit")==1 and a["w"]-w0==3,(a["c"].get("batch.commit"),a["w"]-w0,msgs[-1:]))
    w1=fs(pg)["w"]; pg.set_input_files("#fileCSV",f"{HERE}/node/siswa_uji.xlsx"); pg.evaluate("()=>{window.importCSV()}"); pg.wait_for_selector(".imp-box"); txt=pg.inner_text(".imp-sum").replace("\n"," ")
    ok("impor siswa: impor ulang file sama -> semua 'Sama', tidak ada tombol Tulis",("Sama (dilewati): 3" in txt) and pg.query_selector(".imp-ok") is None,txt)
    pg.click(".imp-cancel"); pg.wait_for_timeout(300); ok("impor siswa: impor ulang = 0 write",fs(pg)["w"]==w1)
    ctx.close()
    # ---------- KELULUSAN admin: impor + status
    ctx,pg,msgs,errs=newpage(b,"admin/kelulusan.html",xlsx=True)
    ok("kelulusan admin: muat 300 reads",fs(pg)["r"]==300,fs(pg)["r"])
    pg.set_input_files("#excelFile",f"{HERE}/node/kelulusan_uji.xlsx"); pg.click("#importBtn"); 
    try:
        pg.wait_for_selector(".imp-box",timeout=8000); txt=pg.inner_text(".imp-sum"); ok("kelulusan impor: pratinjau tampil",True,txt.replace("\n"," "))
        w0=fs(pg)["w"]; pg.click(".imp-ok"); pg.wait_for_timeout(900); a=fs(pg)
        ok("kelulusan impor: ditulis via batch",a["c"].get("batch.commit")==1,(a["c"].get("batch.commit"),a["w"]-w0,msgs[-1:]))
    except Exception as e: ok("kelulusan impor: pratinjau tampil",False,str(e)[:120])
    ok("kelulusan: tanpa error JS",not errs,errs); ctx.close()
    # ---------- JADWAL BK
    ctx,pg,msgs,errs=newpage(b,"admin/admin-jadwal-bk.html")
    ok("jadwal bk: 6 reads",fs(pg)["r"]==6,fs(pg)["r"]); ctx.close()
    # ---------- STATISTIK
    ctx,pg,msgs,errs=newpage(b,"admin/statistik.html"); ok("statistik: 2 reads (count)",fs(pg)["r"]==2,fs(pg)["r"])
    pg.evaluate("window.sync()"); pg.wait_for_timeout(600); a=fs(pg); ok("statistik: sync -> sama dengan data lama = 0 write (alumni 840 vs 600 -> 1 write)",a["w"] in (0,1),a["w"]); ctx.close()
    # ---------- JADWAL MAPEL: muat ulang memaksa baca
    ctx,pg,msgs,errs=newpage(b,"admin/jadwal_mapel.html"); r0=fs(pg)["r"]
    pg.click("#btnRefreshAll"); pg.wait_for_timeout(900); r1=fs(pg)["r"]
    ok("jadwal-mapel: Muat Ulang memaksa baca ulang",r1>r0,(r0,r1)); ok("jadwal-mapel: tanpa error JS",not errs,errs); ctx.close()
    b.close()
bad=[r for r in results if not r[1]]; print(f"\n{len(results)-len(bad)}/{len(results)} lulus"); sys.exit(1 if bad else 0)
