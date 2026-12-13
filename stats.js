// Shared numbers: home, monthly report aur AI coach teeno yahi use karte hain (ek hi formula, ek hi jawab).
(()=>{
const S=GD.stats={};
const cap=(v,t)=>t>0?Math.min(1,v/t):0,r1=v=>Math.round(v*10)/10;
const addDays=(k,n)=>{const d=new Date(k+"T00:00");d.setDate(d.getDate()+n);return iso(d)};
const range=(a,b)=>{const o=[];for(let k=a;k<=b;k=addDays(k,1))o.push(k);return o};
const dim=ym=>{const[y,m]=ym.split("-").map(Number);return new Date(y,m,0).getDate()};
const prevYm=ym=>{const[y,m]=ym.split("-").map(Number);return iso(new Date(y,m-2,1)).slice(0,7)};
const nextYm=ym=>{const[y,m]=ym.split("-").map(Number);return iso(new Date(y,m,1)).slice(0,7)};
const ymLabel=ym=>{const[y,m]=ym.split("-").map(Number);return new Date(y,m-1,1).toLocaleDateString("en-IN",{month:"long",year:"numeric"})};
const inr=n=>"₹"+Math.round(n).toLocaleString("en-IN");
Object.assign(S,{cap,r1,addDays,range,dim,prevYm,nextYm,ymLabel,inr});

// ---- habits (data-only helpers; UI habits.js me)
S.habits=()=>data._habits||[];
S.habitsOn=k=>{const h=S.habits(),done=h.filter(x=>day(k).hab?.[x.id]).length;return{done,total:h.length}};

// ---- daily score: neend, khana, padhai, workout, chaaron barabar
S.parts=k=>{const g=goal(),n=need();return{sleep:cap(hrs(k),g.sleep),diet:cap(kcal(k),n.k),study:cap(study(k),g.study),gym:day(k).gym?.length?1:0}};
S.dayScore=k=>Math.round(Object.values(S.parts(k)).reduce((a,b)=>a+b,0)/4*100);
S.logged=k=>!!(day(k).sleep||day(k).meals?.length||day(k).study?.length||day(k).gym?.length);

// lagataar din jinme kuch record hua (aaj na hua ho to kal se ginta hai)
S.streak=()=>{let n=0,d=new Date();if(!S.logged(iso(d)))d.setDate(d.getDate()-1);while(S.logged(iso(d))){n++;d.setDate(d.getDate()-1)}return n};

// mahine ke woh din jo ab tak beet chuke (aaj tak) aur jab se app use ho raha hai
S.monthDays=ym=>{const first=ym+"-01",last=ym+"-"+String(dim(ym)).padStart(2,"0"),end=last<TODAY?last:TODAY,start=first<data._start?data._start:first;return start>end?[]:range(start,end)};

// ---- month stats
S.month=ym=>{const ds=S.monthDays(ym),n=ds.length,g=goal(),nd=need(),wg=waterGoal(),mean=f=>n?sum(ds,f)/n:0,nz=f=>{const v=ds.map(f).filter(x=>x>0);return v.length?sum(v,x=>x)/v.length:0};
const hs=S.habits(),hDone=sum(ds,k=>S.habitsOn(k).done),hPossible=hs.length*n;
const fin=ds.flatMap(k=>(day(k).fin||[]).map(t=>({...t,k}))),sumT=(ty,cat)=>sum(fin.filter(t=>t.type===ty&&(!cat||t.cat===cat)),t=>t.amt);
const gymSessions=sum(ds,k=>day(k).gym?.length),expGym=g.gym*(n/dim(ym));
const topics=(data._syl_t||[]).filter(t=>t.done&&String(t.on||"").startsWith(ym)).length;
const o={ym,n,days:ds,
 score:Math.round(mean(S.dayScore)),
 sleepAvg:nz(hrs),sleepPct:mean(k=>cap(hrs(k),g.sleep)),sleepDays:ds.filter(k=>hrs(k)>=g.sleep).length,
 kcalAvg:nz(kcal),dietPct:mean(k=>cap(kcal(k),nd.k)),
 studyTotal:sum(ds,k=>study(k)),studyPct:mean(k=>cap(study(k),g.study)),studyDays:ds.filter(k=>study(k)>=g.study).length,
 gymSessions,gymPct:cap(gymSessions,Math.max(1,expGym)),gymGoal:g.gym,
 waterDays:ds.filter(k=>(day(k).water||0)>=wg).length,waterPct:mean(k=>cap(day(k).water||0,wg)),
 habitPct:hPossible?hDone/hPossible:0,habitDone:hDone,habitPossible:hPossible,
 topics,spent:sumT("exp"),income:sumT("inc"),saved:sumT("sav"),foodSpent:sumT("exp","Food")};
return o};

// donut ke liye: mahine ka har area kitna poora hua (0..1)
S.areas=ym=>{const m=S.month(ym);return[["sleep","Neend",m.sleepPct],["diet","Khana",m.dietPct],["study","Padhai",m.studyPct],["gym","Kasrat",m.gymPct],["habits","Habits",m.habitPct]]};

// best / weakest
S.bestDay=ds=>ds.reduce((b,k)=>{const s=S.dayScore(k);return!b||s>b.s?{k,s}:b},null);
S.weekdayAvg=ds=>{const a=Array.from({length:7},()=>[]);ds.forEach(k=>a[new Date(k+"T00:00").getDay()].push(S.dayScore(k)));return a.map(v=>v.length?sum(v,x=>x)/v.length:null)};

// ---- simple SVG bar chart (theme colors, hover title)
// items: [{k:"label",v:number,t:"tooltip",hi:bool}]
S.bars=(items,{color="var(--acc)",hiColor="var(--ok)",goalLine=null}={})=>{
if(!items.length)return"";const mx=Math.max(1e-9,goalLine||0,...items.map(i=>i.v));
return`<div class="bars"><div class="bplot">${goalLine!=null?`<span class="gl" style="bottom:${goalLine/mx*100}%"></span>`:""}${items.map(i=>`<i style="height:${Math.max(i.v>0?1.5:0,i.v/mx*100)}%;background:${i.hi?hiColor:color}" title="${esc(i.t||i.k+": "+r1(i.v))}"></i>`).join("")}</div><div class="bax"><span>${esc(items[0].k)}</span><span>${esc(items.at(-1).k)}</span></div></div>`};

// ---- donut ring: arcs = [{pct:0..1,color}], har arc ko ek hissa milta hai
S.donut=(arcs,center)=>{const R=42,C=2*Math.PI*R,n=arcs.length,gap=n>1?5:0,seg=C/n;
return`<div class="donut"><svg viewBox="0 0 100 100">${arcs.map((a,i)=>{const len=seg-gap,on=Math.max(0,Math.min(1,a.pct))*len;return`<circle class="tr" cx="50" cy="50" r="${R}" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-i*seg}"/>${on>.5?`<circle cx="50" cy="50" r="${R}" style="stroke:${a.color}" stroke-dasharray="${on} ${C-on}" stroke-dashoffset="${-i*seg}"/>`:""}`}).join("")}</svg><div class="dc">${center}</div></div>`};
})();
