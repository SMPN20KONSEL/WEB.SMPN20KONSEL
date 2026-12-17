import sys, os
from run_pages import *
ROOT=sys.argv[1]; port=9900+(os.getpid()%90); srv=serve(ROOT,port)
res=[]
def ok(n,c,i=""): res.append(bool(c)); print(("PASS " if c else "FAIL ")+n+(" | "+str(i) if i else ""),flush=True)
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={"width":1366,"height":900}); setup(ctx,[],[])
    # izinkan SW (setup memblokir non-localhost; localhost lolos)
    pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e: errs.append(str(e)[:150]))
    pg.goto(f"http://127.0.0.1:{port}/index.html",wait_until="load"); pg.wait_for_timeout(2500)
    ok("banner: pengumuman penting tampil di dalam header",pg.evaluate("!!document.querySelector('.app-header .pengumuman-banner')"))
    pg.click(".pengumuman-banner button"); pg.wait_for_timeout(200)
    ok("banner: tombol tutup menghapus banner",pg.evaluate("!document.querySelector('.pengumuman-banner')"))
    pg.reload(wait_until="load"); pg.wait_for_timeout(2000); ok("banner: tetap tertutup selama sesi",pg.evaluate("!document.querySelector('.pengumuman-banner')"))
    ok("skip-link tersedia & menuju konten",pg.evaluate("(()=>{const a=document.querySelector('.skip-link'); return !!a && !!document.querySelector(a.getAttribute('href'))})()"))
    # pencarian global
    r0=pg.evaluate("__FS.reads")
    pg.keyboard.press("/"); pg.wait_for_selector(".gs-box",timeout=3000)
    pg.fill(".gs-box input","kurikulum"); pg.wait_for_timeout(200)
    ok("cari: '/' membuka dialog, hasil halaman Kurikulum",pg.evaluate("[...document.querySelectorAll('.gs-list a')].some(a=>a.getAttribute('href')==='kurikulum.html')"))
    ok("cari: 0 read tambahan",pg.evaluate("__FS.reads")==r0)
    pg.keyboard.press("Escape"); ok("cari: Esc menutup",pg.evaluate("!document.querySelector('.gs-box')"))
    ok("cari: ikon di bilah atas",pg.evaluate("!!document.querySelector('.app-social [data-search-open]')"))
    # cari data ber-cache: kunjungi berita lalu cari
    pg.goto(f"http://127.0.0.1:{port}/berita.html",wait_until="load"); pg.wait_for_timeout(1800)
    pg.keyboard.press("Control+k"); pg.wait_for_selector(".gs-box"); pg.fill(".gs-box input","Berita ke 3"); pg.wait_for_timeout(200)
    ok("cari: judul berita dari cache ditemukan",pg.evaluate("[...document.querySelectorAll('.gs-list a')].some(a=>a.getAttribute('href').startsWith('detail-berita.html?id=berita-'))"))
    # PWA
    pg.goto(f"http://127.0.0.1:{port}/index.html",wait_until="load"); pg.wait_for_timeout(2500)
    reg=pg.evaluate("navigator.serviceWorker.getRegistrations().then(r=>r.length)")
    ok("pwa: service worker terdaftar",reg>=1,reg)
    ok("pwa: manifest terpasang",pg.evaluate("!!document.querySelector('link[rel=manifest]')"))
    ok("pwa: SW tidak menyentuh gstatic/Firebase",open(f"{ROOT}/sw.js").read().count("url.origin !== location.origin")==1)
    ok("index: tanpa error JS",not errs,errs); ctx.close()
    # YouTube klik-untuk-muat
    ctx=b.new_context(viewport={"width":1366,"height":900}); setup(ctx,[],[]); yt=[]
    ctx.on("request",lambda r: yt.append(r.url) if "youtube.com/embed" in r.url else None)
    pg=ctx.new_page(); pg.goto(f"http://127.0.0.1:{port}/video_lengkap.html",wait_until="load"); pg.wait_for_timeout(1800)
    ok("youtube: tidak ada permintaan embed sebelum klik",len(yt)==0,len(yt))
    n=pg.evaluate("document.querySelectorAll('iframe[srcdoc]').length"); ok("youtube: iframe diberi sampul (srcdoc)",n>=2,n)
    fr=pg.frames[1] if len(pg.frames)>1 else None
    if fr: fr.click("a"); pg.wait_for_timeout(1200)
    ok("youtube: klik memuat embed (autoplay)",any("autoplay=1" in u for u in yt),yt[:1]); ctx.close()
    # galeri dinamis
    ctx=b.new_context(viewport={"width":1366,"height":900}); setup(ctx,[],[]); yt=[]
    ctx.on("request",lambda r: yt.append(r.url) if "youtube.com/embed" in r.url else None)
    pg=ctx.new_page(); pg.goto(f"http://127.0.0.1:{port}/galeri.html",wait_until="load"); pg.wait_for_timeout(2200)
    ok("galeri: video dinamis juga klik-untuk-muat",len(yt)==0 and pg.evaluate("document.querySelectorAll('iframe[srcdoc]').length")>=1,(len(yt),pg.evaluate("document.querySelectorAll('iframe').length"))); ctx.close()
    # cetak/PDF kelulusan
    ctx=b.new_context(viewport={"width":1366,"height":900}); setup(ctx,[],[])
    ctx.route("**/html2pdf*",lambda r: r.fulfill(status=200,content_type="application/javascript",body="window.html2pdf=function(){var o={set:function(){return o},from:function(){return o},save:function(){window.__PDF=1;return Promise.resolve()}};return o}"))
    reqs=[]; ctx.on("request",lambda r: reqs.append(r.url) if "html2pdf" in r.url else None)
    pg=ctx.new_page(); pg.on("dialog",lambda d:d.accept()); pg.goto(f"http://127.0.0.1:{port}/index.html",wait_until="load"); pg.wait_for_timeout(1800)
    pg.evaluate("__DB.kelulusan['5000']={nis:'5000',nama:'Ujicoba',nomorUjian:'99990001',status:'LULUS',kelas:'IX A'}")
    pg.fill("#nomorUjian","99990001"); pg.evaluate("document.getElementById('openKelulusan').click()"); pg.wait_for_timeout(1200)
    ok("kelulusan: tombol PDF & Cetak muncul",pg.evaluate("!!document.getElementById('btnPdfKelulusan') && !!document.getElementById('btnCetakKelulusan')"))
    ok("kelulusan: html2pdf belum dimuat sebelum klik",len(reqs)==0)
    pg.click("#btnPdfKelulusan"); pg.wait_for_timeout(900); ok("kelulusan: klik PDF memuat html2pdf & membuat PDF",len(reqs)==1 and pg.evaluate("window.__PDF===1"),len(reqs)); ctx.close()
    # admin dilindungi
    ctx=b.new_context(); setup(ctx,[],[]); ctx.add_init_script("window.__LOGGED_OUT=1;")
    pg=ctx.new_page(); pg.goto(f"http://127.0.0.1:{port}/admin/guru.html",wait_until="load"); pg.wait_for_timeout(1200)
    ok("admin: tanpa login -> dialihkan ke login.html",pg.url.endswith("login.html"),pg.url); ctx.close()
    ctx=b.new_context(); setup(ctx,[],[]); pg=ctx.new_page(); pg.goto(f"http://127.0.0.1:{port}/admin/guru.html",wait_until="load"); pg.wait_for_timeout(1000)
    ok("admin: login valid -> halaman terlihat (kelas auth-ok)",pg.evaluate("document.documentElement.classList.contains('auth-ok') && getComputedStyle(document.body).visibility==='visible'")); ctx.close()
    b.close()
print(f"\n{sum(res)}/{len(res)} lulus")
