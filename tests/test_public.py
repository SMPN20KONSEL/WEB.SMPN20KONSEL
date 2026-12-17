import sys, os, json
from run_pages import *
ROOT=sys.argv[1]; port=9600+(os.getpid()%100); srv=serve(ROOT,port)
res=[]
def ok(n,c,i=""): res.append(bool(c)); print(("PASS " if c else "FAIL ")+n+(" | "+str(i) if i else ""),flush=True)
def fs(p): return p.evaluate("({r:__FS.reads,c:__FS.calls})")
def new(b,path,wait=1500,seedpatch=None):
    ctx=b.new_context(viewport={"width":1366,"height":900}); setup(ctx,[],[])
    if seedpatch: ctx.add_init_script(seedpatch)
    pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e: errs.append(str(e)[:200])); pg.on("dialog",lambda d:d.accept())
    pg.goto(f"http://127.0.0.1:{port}/{path}",wait_until="load"); pg.wait_for_timeout(wait); return ctx,pg,errs
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx,pg,e=new(b,"berita.html"); n=lambda: pg.evaluate("document.querySelectorAll('#newsContainer > *').length")
    ok("berita: awal 9 kartu, 9 reads",n()==9 and fs(pg)["r"]==9,(n(),fs(pg)["r"]))
    pg.click(".muat-lagi-wrap button"); pg.wait_for_timeout(700); ok("berita: Muat Lagi -> 18 kartu, 18 reads",n()==18 and fs(pg)["r"]==18,(n(),fs(pg)["r"]))
    pg.fill("#searchInput","Berita ke 24"); pg.wait_for_timeout(900)
    ok("berita: pencarian memuat sisa lalu menemukan hasil",n()>=1 and fs(pg)["r"]==25,(n(),fs(pg)["r"]))
    ok("berita: tombol Muat Lagi tersembunyi setelah semua termuat",pg.evaluate("document.querySelector('.muat-lagi-wrap').hidden"))
    ok("berita: tanpa error JS",not e,e); ctx.close()
    ctx,pg,e=new(b,"data_siswa.html"); c=lambda: pg.evaluate("document.querySelectorAll('#dataSiswa > *:not(.muat-lagi-wrap)').length")
    ok("data_siswa: awal 24 kartu",c()==24,c()); pg.click(".muat-lagi-wrap button"); pg.wait_for_timeout(300); ok("data_siswa: Muat Lagi -> 48 kartu",c()==48,c())
    ok("data_siswa: 960 reads sekali (siswa+alumni), 0 tambahan",fs(pg)["r"]==960,fs(pg)["r"]); ok("data_siswa: tanpa error",not e,e); ctx.close()
    # kelulusan (di beranda). nomor tersimpan polos -> query langsung 1 read
    patch="window.__SEED_PATCH=1;"
    ctx,pg,e=new(b,"index.html",wait=1800)
    r0=fs(pg)["r"]; pg.evaluate("__DB.kelulusan['5000']={nis:'5000',nama:'Ujicoba',nomorUjian:'99990001',status:'LULUS',kelas:'IX A'}")
    pg.fill("#nomorUjian","9999-0001"); 
    try: pg.click("#openKelulusan",timeout=3000)
    except Exception as ex: print("klik gagal",str(ex)[:80])
    pg.wait_for_timeout(1200); f=fs(pg); txt=pg.inner_text("#hasil")[:80].replace("\n"," ")
    ok("kelulusan: nomor tersimpan polos -> hasil tampil, +1 read (query langsung)",("Ujicoba" in txt) and f["r"]-r0==1,(f["r"]-r0,txt))
    pg.fill("#nomorUjian","24-0001-0005"); pg.evaluate("document.getElementById('openKelulusan').click()"); pg.wait_for_timeout(1200); f2=fs(pg); txt=pg.inner_text("#hasil")[:80].replace("\n"," ")
    ok("kelulusan: nomor berformat tanda hubung -> fallback cocok, hasil tampil",("Lulusan 5" in txt),(f2["r"]-f["r"],txt))
    pg.fill("#nomorUjian","24-0001-0005"); r3=fs(pg)["r"]; pg.evaluate("document.getElementById('openKelulusan').click()"); pg.wait_for_timeout(800)
    ok("kelulusan: cari ulang nomor yang sama -> 0 read tambahan (cache memori)",fs(pg)["r"]==r3,(fs(pg)["r"]-r3))
    ok("kelulusan: data TIDAK disimpan di sessionStorage",pg.evaluate("Object.keys(sessionStorage).filter(k=>k.includes('kelulusan:list')).length")==0)
    ok("index: tanpa error",not e,e); ctx.close()
    # perpindahan tab/halaman tidak memuat ulang data
    ctx,pg,e=new(b,"informasi.html",wait=1500); a=fs(pg)["r"]
    pg.goto(f"http://127.0.0.1:{port}/data_siswa.html",wait_until="load"); pg.wait_for_timeout(1200); b2=fs(pg)["r"]
    ok("informasi -> data_siswa (tab sama): siswa & alumni dari cache, 0 read",b2==0,(a,b2)); ctx.close()
    b.close()
print(f"\n{sum(res)}/{len(res)} lulus")
