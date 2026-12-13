// Finance Manager: kharcha/kamai/bachat, food budget, savings goals, graphs.
// Data: din ke andar day.fin=[{id,type:"exp"|"inc"|"sav",amt,cat,note,goal}], data._fgoals=[{id,name,target}], data._fbud={food:₹/month}
(()=>{
const I=GD.I,S=GD.stats,inr=S.inr;
const CATS=["Food","Travel","Books","Rent","Bills","Fun","Health","Other"],CCOL=["var(--c-diet)","var(--c-study)","var(--info)","var(--c-sleep)","var(--warn)","var(--bad)","var(--c-gym)","var(--mute)"];
let ym=TODAY.slice(0,7),ty="exp";
const tx=m=>dates().filter(k=>k.startsWith(m)).flatMap(k=>(day(k).fin||[]).map(t=>({...t,k})));
const tot=(a,t,c)=>sum(a.filter(x=>x.type===t&&(!c||x.cat===c)),x=>x.amt);
const savedFor=id=>sum(dates().flatMap(k=>(day(k).fin||[]).filter(t=>t.type==="sav"&&t.goal===id)),t=>t.amt);
const food=()=>+data._fbud?.food||0;
views.money=()=>{const a=tx(ym),inc=tot(a,"inc"),exp=tot(a,"exp"),sav=tot(a,"sav"),bal=inc-exp-sav,cur=ym===TODAY.slice(0,7),dm=S.dim(ym),dd=cur?+TODAY.slice(8):dm;
const fs=tot(a,"exp","Food"),fb=food(),leftDays=Math.max(1,dm-dd+(cur?1:0));
const est=sum(dates().filter(k=>k.startsWith(ym)),k=>sum(day(k).meals,m=>m.price));
const daily=Array.from({length:dm},(_,i)=>{const k=`${ym}-${String(i+1).padStart(2,"0")}`;const v=sum((day(k).fin||[]).filter(t=>t.type==="exp"),t=>t.amt);return{k:String(i+1),v,t:`${k}: ${inr(v)}`,hi:v===Math.max(0,...[0])}});
const mx=Math.max(...daily.map(d=>d.v));daily.forEach(d=>d.hi=mx>0&&d.v===mx);
const cats=CATS.map((c,i)=>({c,v:tot(a,"exp",c),col:CCOL[i]})).filter(x=>x.v>0).sort((x,y)=>y.v-x.v);
const trend=Array.from({length:6},(_,i)=>{let m=ym;for(let j=0;j<5-i;j++)m=S.prevYm(m);const v=tot(tx(m),"exp");return{k:new Date(m+"-01T00:00").toLocaleDateString("en-IN",{month:"short"}),v,t:`${S.ymLabel(m)}: ${inr(v)}`,hi:m===ym}});
const goals=data._fgoals||[];
return`<div class="row mnav"><button data-fm="-1" aria-label="Pichhla mahina">${I("chevL",16)}</button><h3>${S.ymLabel(ym)}</h3><button data-fm="1" aria-label="Agla mahina" ${ym>=TODAY.slice(0,7)?"disabled":""}>${I("chevR",16)}</button></div>
<div class="stats4"><div class="stat sm"><span>Kamai</span><b class="ok">${inr(inc)}</b></div><div class="stat sm"><span>Kharcha</span><b class="bad">${inr(exp)}</b></div><div class="stat sm"><span>Bachat</span><b>${inr(sav)}</b></div><div class="stat sm"><span>Bacha hua</span><b class="${bal<0?"bad":""}">${inr(bal)}</b></div></div>
<form class="card" id="finf"><h3>Naya entry</h3><div class="chips seg">${[["exp","Kharcha"],["inc","Kamai"],["sav","Bachat"]].map(([v,l])=>`<label><input type="radio" name="type" value="${v}" ${ty===v?"checked":""}>${l}</label>`).join("")}</div>
<div class="form"><label>Amount ₹<input name="amt" type="number" min="1" step="any" required></label><label>Category<select name="cat">${CATS.map(c=>`<option>${c}</option>`).join("")}</select></label><label>Bachat goal<select name="goal"><option value="">— koi nahi —</option>${goals.map(g=>`<option value="${esc(g.id)}">${esc(g.name)}</option>`).join("")}</select></label><label>Note<input name="note" maxlength="60" placeholder="optional"></label><label>Date<input name="date" type="date" value="${cur?TODAY:ym+"-01"}" max="${TODAY}"></label></div><button class="go">Save</button></form>
<div class="duo"><section class="card"><h3>🍛 Food budget</h3><label>Mahine ka food budget ₹<input type="number" min="0" data-fbud value="${fb||""}" placeholder="3000"></label>
${fb?`<div class="row"><span>Food par kharcha</span><b class="${fs>fb?"bad":""}">${inr(fs)} / ${inr(fb)}</b></div><div class="bar ${fs>fb?"over":""}"><i style="width:${Math.min(100,fs/fb*100)}%"></i></div><p class="mute">${fs>fb?`Budget ${inr(fs-fb)} se paar.`:cur?`Roz ${inr((fb-fs)/leftDays)} tak kharch kar sakte ho (${leftDays} din baaki).`:`${inr(fb-fs)} bach gaye.`}</p>`:'<p class="mute">Budget daalo, roz ka limit dikhega.</p>'}${est?`<p class="mute">Diet tracker ka andaza (alag): ${inr(est)}</p>`:""}</section>
<section class="card"><h3>🎯 Savings goals</h3>${goals.map(g=>{const s=savedFor(g.id),p=Math.min(100,s/g.target*100);return`<div class="sub"><div class="row"><b>${esc(g.name)}</b><button class="x" data-fgdel="${esc(g.id)}" aria-label="Goal hatao">${I("x",14)}</button></div><div class="bar"><i style="width:${p}%"></i></div><div class="row"><small class="mute">${inr(s)} / ${inr(g.target)} (${Math.round(p)}%)</small><form data-fgadd="${esc(g.id)}" class="mini"><input name="amt" type="number" min="1" placeholder="₹" required><button class="go">+</button></form></div></div>`}).join("")||'<p class="mute">Koi goal nahi (jaise: Laptop, Trip).</p>'}
<form id="fgnew" class="hadd"><input name="name" placeholder="Goal naam" required maxlength="30"><input name="target" type="number" min="1" placeholder="Target ₹" required><button class="go">${I("plus",16)}</button></form></section></div>
<div class="duo"><section class="card"><h3>Roz ka kharcha</h3>${S.bars(daily,{color:"var(--acc)",hiColor:"var(--bad)"})}<p class="mute">${mx?`Sabse zyada: ${inr(mx)}`:"Is mahine abhi kharcha nahi."}</p></section>
<section class="card"><h3>6 mahine ka trend</h3>${S.bars(trend,{color:"var(--acc2)",hiColor:"var(--acc)"})}</section></div>
<section class="card"><h3>Category breakdown</h3>${cats.map(x=>`<div class="row"><span><i class="sw" style="background:${x.col}"></i>${x.c}</span><b>${inr(x.v)} <small class="mute">${Math.round(x.v/exp*100)}%</small></b></div><div class="bar"><i style="width:${x.v/cats[0].v*100}%;background:${x.col}"></i></div>`).join("")||'<p class="mute">Kharcha add karo to breakdown dikhega.</p>'}</section>
<section class="card"><h3>Entries</h3>${[...a].sort((x,y)=>x.k<y.k?1:x.k>y.k?-1:(y._c||0)-(x._c||0)).map(t=>`<div class="row"><span><b>${t.type==="exp"?"−":"+"}${inr(t.amt)}</b> <span class="chip">${t.type==="sav"?"Bachat":esc(t.cat||"")}</span> ${esc(t.note||"")}${t.goal?` <small class="mute">→ ${esc((goals.find(g=>g.id===t.goal)||{}).name||"goal")}</small>`:""}<br><small class="mute">${t.k}</small></span><button class="x" data-findel="${t.k}|${esc(t.id)}" aria-label="Entry hatao">${I("trash",15)}</button></div>`).join("")||'<p class="mute">Is mahine koi entry nahi.</p>'}</section>`};
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
if(d.fm){const n=d.fm>0?S.nextYm(ym):S.prevYm(ym);if(n<=TODAY.slice(0,7)){ym=n;render()}}
if(d.findel){const[k,id]=d.findel.split("|");if(confirm("Entry hatani hai?")){day(k).fin=(day(k).fin||[]).filter(t=>t.id!==id);save("Hata diya")}}
if(d.fgdel){const g=(data._fgoals||[]).find(x=>x.id===d.fgdel);if(g&&confirm(`"${g.name}" goal hatana hai? Purani bachat entries rahengi.`)){data._fgoals=data._fgoals.filter(x=>x.id!==d.fgdel);save("Goal hata diya")}}});
document.addEventListener("change",e=>{const t=e.target;if(t.name==="type"&&t.form?.id==="finf")ty=t.value;if(t.dataset.fbud!==undefined){data._fbud={...data._fbud,food:Math.max(0,+t.value||0)};save("Food budget set ✓")}});
document.addEventListener("submit",e=>{const f=e.target,F=Object.fromEntries(new FormData(f));
if(f.id==="finf"){e.preventDefault();const amt=+F.amt;if(!(amt>0))return toast("Sahi amount daalo");const k=F.date&&F.date<=TODAY?F.date:TODAY;
(data[k]??={}).fin??=[];data[k].fin.push({type:F.type,amt:Math.round(amt*100)/100,cat:F.type==="exp"?F.cat:F.type==="inc"?"Income":"Savings",note:(F.note||"").trim(),...(F.type==="sav"&&F.goal?{goal:F.goal}:{})});ym=k.slice(0,7);save("Save ho gaya ✓")}
if(f.id==="fgnew"){e.preventDefault();(data._fgoals??=[]).push({name:F.name.trim(),target:+F.target});save("Goal jud gaya ✓")}
if(f.dataset.fgadd){e.preventDefault();const amt=+F.amt;if(!(amt>0))return;((data[TODAY]??={}).fin??=[]).push({type:"sav",amt,cat:"Savings",note:"",goal:f.dataset.fgadd});save("Bachat jud gayi ✓")}});
GD.money={month:m=>{const a=tx(m);return{exp:tot(a,"exp"),inc:tot(a,"inc"),sav:tot(a,"sav"),food:tot(a,"exp","Food")}}};
})();
