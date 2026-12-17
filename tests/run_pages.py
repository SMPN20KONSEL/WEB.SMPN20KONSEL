import sys, json, re, subprocess, time, os, threading, http.server, socketserver, functools
from playwright.sync_api import sync_playwright
ROOT = sys.argv[1] if len(sys.argv)>1 else "."; LABEL = sys.argv[2] if len(sys.argv)>2 else "x"
PAGES = sys.argv[3].split(",") if len(sys.argv)>3 else None
HERE=os.path.dirname(os.path.abspath(__file__))
SEED=open(f"{HERE}/seed.json").read()
STUB_FS=open(f"{HERE}/stub/firestore.js").read(); STUB_OT=open(f"{HERE}/stub/others.js").read()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
def serve(root,port):
    h=functools.partial(Q,directory=root); s=socketserver.ThreadingTCPServer(("127.0.0.1",port),h); s.allow_reuse_address=True
    threading.Thread(target=s.serve_forever,daemon=True).start(); return s
PUBLIC=["index","profil","profil_guru","kurikulum","kesiswaan","humas","sarpas","bk","informasi","data_siswa","galeri","galeri_lengkap","video_lengkap","berita","detail-berita?id=berita-03","daftar_spmb","kontak","program-kerja-osis","lihat_program","berita_kesiswaan copy 3","slide"]
pages = PAGES or PUBLIC
def setup(ctx, errs, bad):
    def route(r):
        u=r.request.url
        if "gstatic.com/firebasejs" in u:
            body = STUB_FS if "firebase-firestore" in u else STUB_OT
            return r.fulfill(status=200,content_type="application/javascript",body=body)
        if u.startswith("http://127.0.0.1"): return r.continue_()
        if re.search(r'\.(png|jpe?g|gif|webp|svg)(\?|$)',u) or "flaticon" in u or "placeholder" in u or "img.youtube" in u:
            import base64
            return r.fulfill(status=200,content_type="image/png",body=base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="))
        ct="application/javascript" if u.endswith(".js") else "text/css" if (u.endswith(".css") or "fonts.googleapis" in u) else "text/plain"
        return r.fulfill(status=200,content_type=ct,body="")
    ctx.route("**/*",route)
    ctx.add_init_script(f"window.__SEED={SEED};")
def visit(page, url, wait=1800):
    errs=[]; bad=[]
    page.on("pageerror",lambda e: errs.append(str(e)[:160]))
    page.on("response",lambda r: bad.append(f"{r.status} {r.url.split('127.0.0.1:')[1]}") if r.url.startswith("http://127.0.0.1") and r.status>=400 else None)
    page.goto(url,wait_until="load"); page.wait_for_timeout(wait)
    fs=page.evaluate("window.__FS||{reads:0,writes:0,deletes:0,calls:{},listeners:0}")
    return fs,errs,bad
if __name__=="__main__":
    port=8100+(os.getpid()%500); srv=serve(ROOT,port); out={}
    with sync_playwright() as p:
        b=p.chromium.launch()
        for pg in pages:
            ctx=b.new_context(viewport={"width":1366,"height":900}); setup(ctx,[],[])
            page=ctx.new_page(); url=f"http://127.0.0.1:{port}/{pg}"+("" if "?" in pg or pg.endswith(".html") else ".html") if "?" not in pg else f"http://127.0.0.1:{port}/{pg.split('?')[0]}.html?{pg.split('?')[1]}"
            fs1,e1,b1=visit(page,url)
            fs2,e2,b2=visit(page,url)   # kunjungan kedua, TAB yang sama (sessionStorage berlaku)
            out[pg]={"r1":fs1["reads"],"r2":fs2["reads"],"listeners":fs1["listeners"],"calls":fs1["calls"],"errs":e1[:3],"bad":sorted(set(b1))[:5]}
            ctx.close()
        b.close()
    json.dump(out,open(f"/home/claude/tests/result_{LABEL}.json","w"),indent=1)
    print(f"{'halaman':36} {'reads#1':>8} {'reads#2':>8} {'listener':>8}  err/404")
    for k,v in out.items(): print(f"{k:36} {v['r1']:>8} {v['r2']:>8} {v['listeners']:>8}  {len(v['errs'])}/{len(v['bad'])}")
    print("TOTAL", sum(v['r1'] for v in out.values()), sum(v['r2'] for v in out.values()))
