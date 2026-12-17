import sys, os, io
from run_pages import *
from PIL import Image, ImageChops
A,B=sys.argv[1],sys.argv[2]; W=int(sys.argv[3]) if len(sys.argv)>3 else 1366
pages=["index","profil","profil_guru","kurikulum","kesiswaan","humas","sarpas","bk","informasi","galeri","berita","daftar_spmb","kontak","program-kerja-osis","detail-berita?id=berita-03","data_siswa","galeri_lengkap","video_lengkap"]
def shot(root,port,pg,width):
    s=serve(root,port); 
    with sync_playwright() as p:
        b=p.chromium.launch(); ctx=b.new_context(viewport={"width":width,"height":900}); setup(ctx,[],[])
        ctx.add_init_script("Math.random=()=>0.5;")
        page=ctx.new_page(); page.add_init_script("window.__NOANIM=1")
        url=f"http://127.0.0.1:{port}/{pg.split('?')[0]}.html"+("?"+pg.split("?")[1] if "?" in pg else "")
        page.goto(url,wait_until="load"); page.wait_for_timeout(1800)
        page.add_style_tag(content="*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}")
        page.evaluate("window.scrollTo(0,0)"); page.wait_for_timeout(300)
        img=page.screenshot(full_page=False); b.close()
    s.shutdown(); s.server_close(); return Image.open(io.BytesIO(img)).convert("RGB")
out=[]
for i,pg in enumerate(pages):
    a=shot(A,9700+i*2,pg,W); b=shot(B,9701+i*2,pg,W)
    d=ImageChops.difference(a,b).convert("L").point(lambda v:255 if v>24 else 0)
    ratio=sum(1 for v in d.getdata() if v)/ (a.size[0]*a.size[1])
    out.append((pg,ratio)); print(f"{pg:34} beda={ratio*100:5.2f}%",flush=True)
    if ratio>0.01: d.save(f"/home/claude/tests/diff_{W}_{pg.split('?')[0]}.png"); b.save(f"/home/claude/tests/new_{W}_{pg.split('?')[0]}.png"); a.save(f"/home/claude/tests/old_{W}_{pg.split('?')[0]}.png")
