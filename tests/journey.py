import sys, json, os
sys.argv=[sys.argv[0]]+sys.argv[1:]
from run_pages import *
ROOT,LABEL=sys.argv[1],sys.argv[2]
SEQ=["index","informasi","data_siswa","profil_guru","kurikulum","kesiswaan","program-kerja-osis","berita","detail-berita?id=berita-03","humas","bk","sarpas","index"]
port=8700+(os.getpid()%200); srv=serve(ROOT,port); rows=[]
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={"width":1366,"height":900}); setup(ctx,[],[]); page=ctx.new_page()
    for pg in SEQ:
        url=f"http://127.0.0.1:{port}/{pg.split('?')[0]}.html"+("?"+pg.split("?")[1] if "?" in pg else "")
        fs,e,bd=visit(page,url,1500); rows.append((pg,fs["reads"],fs["listeners"],len(e)))
    b.close()
tot=sum(r[1] for r in rows)
for r in rows: print(f"{r[0]:32}{r[1]:>7} reads  err={r[3]}")
print("TOTAL perjalanan 1 pengunjung:",tot)
json.dump(rows,open(f"/home/claude/tests/journey_{LABEL}.json","w"))
