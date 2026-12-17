import sys, json, os
from run_pages import *
ROOT,LABEL=sys.argv[1],sys.argv[2]
pages=sorted(f[:-5] for f in os.listdir(f"{ROOT}/admin") if f.endswith(".html") and f not in("sidebar.html",))
port=8900+(os.getpid()%100); srv=serve(ROOT,port); out={}
with sync_playwright() as p:
    b=p.chromium.launch()
    for pg in pages:
        ctx=b.new_context(viewport={"width":1366,"height":900}); setup(ctx,[],[]); page=ctx.new_page()
        fs,e,bd=visit(page,f"http://127.0.0.1:{port}/admin/{pg}.html",1500)
        vis=page.evaluate("getComputedStyle(document.body).display")
        out[pg]={"reads":fs["reads"],"listeners":fs["listeners"],"errs":e[:2],"bad":sorted(set(bd))[:3],"body":vis,"calls":fs["calls"]}
        ctx.close()
    b.close()
for k,v in out.items(): print(f"{k:24} reads={v['reads']:<5} lst={v['listeners']} body={v['body']:6} err={v['errs']} 404={v['bad']}")
json.dump(out,open(f"/home/claude/tests/admin_{LABEL}.json","w"),indent=1)
