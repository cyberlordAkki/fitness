// Cloud merge helpers (browser + node tests).
// Idea: har record ka apna `id`, `_c` (bana), `_u` (badla) hota hai. Delete hone par id `_del` me (tombstone) jaati hai.
// Scalar fields (sleep, water, profile...) ka stamp `_m[path]` me rehta hai. Merge commutative + idempotent hai,
// isliye do device kitni bhi baar sync karein, ek hi result par pahunchte hain aur koi record overwrite nahi hota.
(function(root){
const GD=root.GD=root.GD||{};
const DATE=/^\d{4}-\d\d-\d\d$/;
const DAY_LISTS=["meals","study","gym","labels","fin"]; // din ke andar records ki list
const DAY_MAPS=["hab"];                                  // {key:value}, key-by-key merge
const DAY_MAX=["act"];                                   // counters: max
const TOP_LISTS=["_routine","_exams","_habits","_syl_s","_syl_u","_syl_t","_fgoals","_wk"];
const META=["_m","_del","_ts"];
const TOMB_DAYS=120;
const isDate=k=>DATE.test(k);
const clone=o=>JSON.parse(JSON.stringify(o));
const canon=v=>JSON.stringify(v,(k,x)=>x&&typeof x==="object"&&!Array.isArray(x)?Object.keys(x).sort().reduce((o,y)=>(o[y]=x[y],o),{}):x);
const uid=()=>root.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2,10);
function hash(s){let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0,c;i<s.length;i++){c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}
h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return(4294967296*(2097151&h2)+(h1>>>0)).toString(36)}

// pehli baar chalne wale (default) records, jinki id fix hoti hai taaki do device par duplicate na bane
const SEEDS={};
const seed=(key,val)=>{SEEDS[key]=val};

// purane (id-less) records ko deterministic id deta hai: same record, har device par same id
function normalize(d){
  const fix=(arr,scope)=>{if(!Array.isArray(arr))return;const seen={};for(const r of arr){if(!r||typeof r!=="object"||r.id!=null)continue;const b=hash(scope+canon(r));seen[b]=(seen[b]||0)+1;r.id="l"+b+(seen[b]>1?"."+seen[b]:"")}};
  for(const k in d)if(isDate(k)&&d[k]&&typeof d[k]==="object")for(const f of DAY_LISTS)fix(d[k][f],k+f);
  for(const f of TOP_LISTS)fix(d[f],f);
  for(const k in SEEDS)if(d[k]===undefined)d[k]=clone(SEEDS[k]);
  return d}

// save() se pehle: prev snapshot se compare karke stamps + tombstones lagata hai
function stamp(cur,prev,now=Date.now()){
  prev=prev||{};const M=(cur._m??={}),D=(cur._del??={}),same=(a,b)=>canon(a)===canon(b);
  const list=(arr,parr)=>{if(!Array.isArray(arr)&&!Array.isArray(parr))return;
    const pm=new Map((parr||[]).filter(r=>r&&r.id!=null).map(r=>[String(r.id),r]));
    for(const r of arr||[]){if(!r||typeof r!=="object")continue;if(r.id==null)r.id=uid();
      const p=pm.get(String(r.id));pm.delete(String(r.id));
      if(!p){r._c??=now;r._u=now}else if(!same(r,p))r._u=now}
    for(const id of pm.keys())D[id]=now};
  for(const k of Object.keys(cur)){
    if(isDate(k)){const c=cur[k]||{},p=prev[k]||{};
      for(const f of DAY_LISTS)list(c[f],p[f]);
      for(const f of DAY_MAPS){const cm=c[f]||{},pm=p[f]||{};for(const q of new Set([...Object.keys(cm),...Object.keys(pm)]))if(!same(cm[q],pm[q]))M[k+"|"+f+"|"+q]=now}
      for(const f of new Set([...Object.keys(c),...Object.keys(p)])){if(DAY_LISTS.includes(f)||DAY_MAPS.includes(f)||DAY_MAX.includes(f))continue;
        if(!same(c[f],p[f])){M[k+"|"+f]=now;if(c[f]===undefined)c[f]=null}}}
    else if(TOP_LISTS.includes(k))list(cur[k],prev[k]);
    else if(!META.includes(k)&&k!=="_start"&&!same(cur[k],prev[k]))M[k]=now}
  for(const f of TOP_LISTS)if(cur[f]===undefined&&prev[f])list([],prev[f]);
  return cur}

// do data objects ko ek me milata hai (kuch bhi delete/overwrite nahi hota, jab tak tombstone ya naya stamp na ho)
function mergeData(a,b,now=Date.now()){
  const am=a._m||{},bm=b._m||{},M={...am};for(const p in bm)M[p]=Math.max(M[p]||0,bm[p]);
  const D={...(a._del||{})};for(const p in b._del||{})D[p]=Math.max(D[p]||0,b._del[p]);
  for(const p in D)if(now-D[p]>TOMB_DAYS*864e5)delete D[p];
  const lww=(path,x,y)=>{if(x===undefined)return y;if(y===undefined)return x;const sx=am[path]||0,sy=bm[path]||0;if(sx!==sy)return sx>sy?x:y;return canon(x)>=canon(y)?x:y};
  const list=(x=[],y=[])=>{const m=new Map();
    for(const r of[...x,...y]){if(!r||r.id==null)continue;const id=String(r.id),c=m.get(id),u=r._u||0,cu=c?c._u||0:0;if(!c||u>cu||(u===cu&&canon(r)>canon(c)))m.set(id,r)}
    return[...m.values()].filter(r=>{const t=D[String(r.id)];return!(t!=null&&t>=(r._u||0))}).sort((p,q)=>(p._c||0)-(q._c||0)||(String(p.id)<String(q.id)?-1:1))};
  const day=(k,x={},y={})=>{const o={};for(const f of new Set([...Object.keys(x),...Object.keys(y)])){let v;
    if(DAY_LISTS.includes(f))v=list(x[f],y[f]);
    else if(DAY_MAX.includes(f)){v={...x[f]};for(const q in y[f]||{})v[q]=Math.max(v[q]||0,y[f][q])}
    else if(DAY_MAPS.includes(f)){v={};const xs=x[f]||{},ys=y[f]||{};for(const q of new Set([...Object.keys(xs),...Object.keys(ys)]))v[q]=lww(k+"|"+f+"|"+q,xs[q],ys[q])}
    else v=lww(k+"|"+f,x[f],y[f]);
    if(v!==undefined)o[f]=v}return o};
  const out={};
  for(const k of new Set([...Object.keys(a),...Object.keys(b)])){if(META.includes(k))continue;
    if(isDate(k))out[k]=day(k,a[k],b[k]);
    else if(TOP_LISTS.includes(k))out[k]=list(a[k],b[k]);
    else if(k==="_start")out[k]=[a[k],b[k]].filter(Boolean).sort()[0];
    else out[k]=lww(k,a[k],b[k])}
  out._m=M;out._del=D;out._ts=Math.max(a._ts||0,b._ts||0);
  return normalize(out)}

const api={uid,hash,clone,canon,normalize,stamp,mergeData,seed,isDate,DAY_LISTS,TOP_LISTS};
GD.merge=api;
if(typeof module==="object"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
