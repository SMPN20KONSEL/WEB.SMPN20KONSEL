// Stub Firestore untuk uji headless. Menghitung reads/writes. BUKAN untuk produksi.
const W = window;
W.__FS = W.__FS || { reads:0, writes:0, deletes:0, calls:{}, log:[], listeners:0 };
const FS = W.__FS;
const hit = (n, info) => { FS.calls[n] = (FS.calls[n]||0)+1; FS.log.push(n+(info?" "+info:"")); };
export class Timestamp {
  constructor(s,n){ this.seconds=s; this.nanoseconds=n||0; }
  static now(){ return Timestamp.fromMillis(Date.now()); }
  static fromDate(d){ return Timestamp.fromMillis(d.getTime()); }
  static fromMillis(ms){ return new Timestamp(Math.floor(ms/1000),(ms%1000)*1e6); }
  toDate(){ return new Date(this.toMillis()); } toMillis(){ return this.seconds*1000+Math.floor(this.nanoseconds/1e6); }
  toJSON(){ return {seconds:this.seconds,nanoseconds:this.nanoseconds,type:"firestore/timestamp/1.0"}; }
  valueOf(){ return String(this.toMillis()).padStart(20,"0"); }
}
const DB = (W.__DB = W.__DB || (()=>{ const raw = W.__SEED||{}; const o={};
  const rev=(v)=>{ if(v&&typeof v==="object"){ if(v.__ts!==undefined) return new Timestamp(v.__ts,0);
    if(Array.isArray(v)) return v.map(rev); const r={}; for(const k in v) r[k]=rev(v[k]); return r;} return v; };
  for(const c in raw){ o[c]={}; for(const id in raw[c]) o[c][id]=rev(raw[c][id]); } return o; })());
const clone = (v)=>{ if(v instanceof Timestamp) return new Timestamp(v.seconds,v.nanoseconds);
  if(v instanceof Date) return new Date(v.getTime()); if(Array.isArray(v)) return v.map(clone);
  if(v&&typeof v==="object"){ const r={}; for(const k in v) r[k]=clone(v[k]); return r;} return v; };
export const serverTimestamp = ()=>({__sentinel:"serverTimestamp",_methodName:"serverTimestamp"});
const resolveSentinels=(o)=>{ const r={}; for(const k in o){ const v=o[k]; r[k]=(v&&v.__sentinel)?Timestamp.now():clone(v);} return r; };
export const documentId = ()=>({__docId:true});
export const deleteField = ()=>({__delete:true});
export const collection = (db,...p)=>({type:"col",path:p.join("/"),name:p[0]});
export const doc = (a,...p)=>{ const path = a.type==="col" ? [a.path,...p] : p; const segs=path.join("/").split("/");
  return {type:"doc",col:segs[0],id:segs.slice(1).join("/"),path:segs.join("/")}; };
export const where=(f,op,v)=>({k:"where",f,op,v}); export const orderBy=(f,d="asc")=>({k:"order",f,d});
export const limit=(n)=>({k:"limit",n}); export const startAfter=(...v)=>({k:"after",v});
export const query=(c,...cs)=>({type:"q",col:c.name,cs});
const cmp=(a,b)=>{ const x=(a&&a.valueOf)?a.valueOf():a, y=(b&&b.valueOf)?b.valueOf():b; return x<y?-1:x>y?1:0; };
const snapDoc=(col,id)=>({id,ref:{type:"doc",col,id},exists:()=>true,data:()=>clone(DB[col][id]),__v:DB[col][id]});
function run(q){ const col=q.type==="col"?q.name:q.col; const cs=q.type==="col"?[]:q.cs; let ids=Object.keys(DB[col]||{});
  for(const c of cs.filter(c=>c.k==="where")) ids=ids.filter(id=>{ const v=c.f==="__name__"?id:DB[col][id][c.f];
    return c.op==="=="?cmp(v,c.v)===0 && v!==undefined : c.op==="in"?c.v.includes(v): c.op===">="?cmp(v,c.v)>=0 : c.op==="<="?cmp(v,c.v)<=0 : true; });
  const ord=cs.filter(c=>c.k==="order");
  if(ord.length){ ids=ids.filter(id=>ord.every(o=>DB[col][id][o.f]!==undefined));
    ids.sort((a,b)=>{ for(const o of ord){ const r=cmp(DB[col][a][o.f],DB[col][b][o.f]); if(r) return o.d==="desc"?-r:r;} return 0; }); }
  const af=cs.find(c=>c.k==="after"); if(af&&ord.length){ const o=ord[0], av=af.v[0]&&af.v[0].__v?af.v[0].__v[o.f]:af.v[0];
    ids=ids.filter(id=>{ const r=cmp(DB[col][id][o.f],av); return o.d==="desc"? r<0 : r>0; }); }
  const lm=cs.find(c=>c.k==="limit"); if(lm) ids=ids.slice(0,lm.n); return {col,ids}; }
const mkSnap=(col,ids)=>{ const docs=ids.map(id=>snapDoc(col,id)); return {docs,size:docs.length,empty:!docs.length,forEach:f=>docs.forEach(f)}; };
const desc=(q)=>q.type==="col"?q.name:q.col+"?"+q.cs.map(c=>c.k+":"+(c.f||c.n||"")+(c.op||"")+(c.v!==undefined&&typeof c.v!=="object"?c.v:"")).join(",");
export async function getDocs(q){ const r=run(q); FS.reads+=Math.max(1,r.ids.length); hit("getDocs",desc(q)+" ->"+r.ids.length); return mkSnap(r.col,r.ids); }
export async function getDoc(ref){ FS.reads+=1; hit("getDoc",ref.path); const ex=DB[ref.col]&&DB[ref.col][ref.id]!==undefined;
  return {id:ref.id,ref,exists:()=>ex,data:()=>ex?clone(DB[ref.col][ref.id]):undefined}; }
export async function getCountFromServer(q){ const r=run(q); FS.reads+=Math.max(1,Math.ceil(r.ids.length/1000)); hit("getCountFromServer",desc(q)); return {data:()=>({count:r.ids.length})}; }
export function onSnapshot(q,cb,err){ FS.listeners++; hit("onSnapshot",q.type==="doc"?q.path:desc(q));
  setTimeout(()=>{ if(q.type==="doc"){ FS.reads+=1; const ex=DB[q.col]&&DB[q.col][q.id]!==undefined;
      cb({id:q.id,exists:()=>ex,data:()=>ex?clone(DB[q.col][q.id]):undefined}); }
    else { const r=run(q); FS.reads+=Math.max(1,r.ids.length); cb(mkSnap(r.col,r.ids)); } },0); return ()=>{ FS.listeners--; }; }
const put=(ref,data,merge)=>{ DB[ref.col]=DB[ref.col]||{}; const del=Object.keys(data).filter(k=>data[k]&&data[k].__delete); const d2={...data}; del.forEach(k=>delete d2[k]); const nv=resolveSentinels(d2); const base=merge?{...(DB[ref.col][ref.id]||{})}:{}; del.forEach(k=>delete base[k]); DB[ref.col][ref.id]=merge?{...base,...nv}:nv; };
export async function setDoc(ref,data,o){ FS.writes++; hit("setDoc",ref.path); put(ref,data,o&&o.merge); }
export async function updateDoc(ref,data){ FS.writes++; hit("updateDoc",ref.path); if(!DB[ref.col]||!DB[ref.col][ref.id]) throw new Error("not-found"); put(ref,data,true); }
export async function addDoc(c,data){ FS.writes++; const id="auto"+Math.random().toString(36).slice(2,10); hit("addDoc",c.name); put({col:c.name,id},data); return {id,path:c.name+"/"+id}; }
export async function deleteDoc(ref){ FS.deletes++; hit("deleteDoc",ref.path); if(DB[ref.col]) delete DB[ref.col][ref.id]; }
export function writeBatch(){ const ops=[]; return { set(r,d,o){ops.push(["s",r,d,o]);return this;}, update(r,d){ops.push(["u",r,d]);return this;}, delete(r){ops.push(["d",r]);return this;},
  async commit(){ if(ops.length>500) throw new Error("batch >500"); hit("batch.commit","ops="+ops.length);
    for(const [t,r,d,o] of ops){ if(t==="d"){FS.deletes++; delete DB[r.col][r.id];} else {FS.writes++; put(r,d,t==="u"||(o&&o.merge));} } } }; }
export const getFirestore=()=>({__db:true});
