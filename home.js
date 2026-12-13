// Home = reference dashboard layout: stats row, coach banner, My Focus cards, Schedule, right panel (profile + statistics).
(()=>{
const I=GD.I,S=GD.stats,r1=S.r1;
let off=-4,ssel=TODAY;                       // schedule: 15 din ki window (aaj se -4 ... +10), ssel = chuna hua din
const pc=(v,t)=>Math.round(S.cap(v,t)*100);
const fmtD=(k,o={day:"2-digit",month:"short"})=>new Date(k+"T00:00").toLocaleDateString("en-IN",o);
const greet=()=>{const h=new Date().getHours();return h<5?"Shubh raatri":h<12?"Suprabhat":h<17?"Namaste":h<20?"Shubh sandhya":"Shubh raatri"};

// ---- schedule items for a date
function items(k){const d=day(k),out=[];
(data._routine||[]).slice().sort((a,b)=>a.time.localeCompare(b.time)).forEach(r=>out.push({t:r.time,title:r.task,kind:"routine",id:r.id,done:(d.rdone||[]).includes(r.id)}));
(d.labels||[]).forEach(l=>out.push({t:"",title:l.title,kind:"label"}));
(data._exams||[]).filter(e=>e.date===k).forEach(e=>out.push({t:"",title:"Exam: "+e.subject,kind:"exam"}));
(data._syl_s||[]).filter(s=>s.exam===k).forEach(s=>out.push({t:"",title:"Exam: "+s.name,kind:"exam"}));
(d.study||[]).forEach(s=>out.push({t:"",title:`${s.subject}: ${s.topic||""}`,sub:`${+s.hours}h padhai`,kind:"log",done:1}));
(d.gym||[]).forEach(w=>out.push({t:"",title:w.type,sub:(w.muscles||[]).join(", "),kind:"log",done:1}));
if(d.sleep)out.push({t:"",title:"Neend",sub:`${d.sleep.startDisplay||d.sleep.start} → ${d.sleep.endDisplay||d.sleep.end} (${r1(hrs(k))}h)`,kind:"log",done:1});
if(d.meals?.length)out.push({t:"",title:`Khana (${d.meals.length} meal)`,sub:`${kcal(k)} kcal`,kind:"log",done:1});
return out}
const KIND={routine:"Routine",label:"Label",exam:"Exam",log:"Done"};
const schedule=()=>{const from=S.addDays(TODAY,off),days=S.range(from,S.addDays(from,14)),list=items(ssel);
return`<section class="sec"><div class="sh"><h3>Schedule <small class="mute">(${fmtD(days[0])} – ${fmtD(days.at(-1))})</small></h3><div class="sar"><button class="ib" data-sshift="-7" aria-label="Pichhla hafta">${I("chevL",16)}</button><button class="ib" data-sshift="7" aria-label="Agla hafta">${I("chevR",16)}</button></div></div>
<div class="card sched"><div class="dstrip">${days.map(k=>{const dt=new Date(k+"T00:00"),has=items(k).length>0;return`<button class="dd${k===ssel?" on":""}${k===TODAY?" today":""}" data-sday="${k}" aria-label="${k}"><small>${"SMTWTFS"[dt.getDay()]}</small><b>${String(dt.getDate()).padStart(2,"0")}</b><i class="${has?"has":""}"></i></button>`}).join("")}</div>
<div class="slist">${list.map(x=>`<div class="si ${x.kind}${x.done?" dn":""}"><span class="st">${esc(x.t||(x.kind==="log"?"Record":"Din bhar"))}</span><span class="sbar"></span><div class="sm"><b>${esc(x.title)}</b>${x.sub?`<small>${esc(x.sub)}</small>`:`<small>${KIND[x.kind]}</small>`}</div>${x.kind==="routine"?`<button class="cc${x.done?" on":""}" data-rtoggle="${x.id}" data-k="${ssel}" aria-label="Done">${I("check",14)}</button>`:x.kind==="log"?`<span class="cc on">${I("check",14)}</span>`:`<span class="cc tg">${I(x.kind==="exam"?"cal":"tag",13)}</span>`}</div>`).join("")||`<p class="mute empty">${fmtD(ssel,{day:"numeric",month:"long"})} ko kuch nahi hai. <button class="lnk" data-page="routine">Routine jodo</button> ya <button class="lnk" data-label="${ssel}">Label lagao</button>.</p>`}</div>
<div class="chips"><button data-label="${ssel}">${I("tag",14)} Label</button><button data-page="routine">${I("repeat",14)} Routine</button></div></div></section>`};

// ---- My Focus cards
function focus(){const g=goal(),n=need(),s=day(TODAY),gm=gymMonth(),subj=[...new Set((s.study||[]).map(x=>x.subject))].join(", ")||"Aaj kuch nahi padha",mus=[...new Set((s.gym||[]).flatMap(w=>w.muscles||[]))].join(", ")||"Aaj workout baaki";
const F=[["sleep","moon","Neend · Sleep",hrs(TODAY),g.sleep,[["moon",`${r1(hrs(TODAY))} / ${g.sleep}h`],["clock",s.sleep?`${s.sleep.startDisplay} → ${s.sleep.endDisplay}`:"Record nahi"]],"--c-sleep"],
["diet","food","Khana · Diet",kcal(TODAY),n.k,[["food",`${kcal(TODAY)} / ${n.k} kcal`],["gym",`Protein ${protein(TODAY)}/${n.pr}g`]],"--c-diet"],
["study","book","Padhai · Study",study(TODAY),g.study,[["clock",`${r1(study(TODAY))} / ${g.study}h`],["book",subj]],"--c-study"],
["gym","gym","Kasrat · Gym",s.gym?.length||0,1,[["flame",`${gm} / ${g.gym} is mahine`],["target",mus]],"--c-gym"]];
return`<section class="sec"><div class="sh"><h3>My Focus</h3><button class="lnk" data-page="graphs">View all</button></div><div class="fgrid">${F.map(([p,ic,t,v,tg,meta,c])=>{const q=pc(v,tg);return`<article class="fc" style="--c:var(${c})"><div class="art">${I(ic,40)}<span class="o1"></span><span class="o2"></span></div><div class="fb"><h4>${t}</h4><div class="fm">${meta.map(([i,x])=>`<span title="${esc(x)}">${I(i,13)}<em>${esc(x)}</em></span>`).join("")}</div><div class="fp"><small>Today's progress</small><b>${q}%</b></div><div class="fl"><div class="bar"><i style="width:${q}%"></i></div><button class="sm" data-page="${p}">${q?"Continue":"Start"}</button></div></div></article>`}).join("")}</div></section>`}

// ---- right panel
function aside(){const ym=TODAY.slice(0,7),ar=S.areas(ym).filter(a=>a[0]!=="habits"||S.habits().length),COL={sleep:"var(--c-sleep)",diet:"var(--c-diet)",study:"var(--c-study)",gym:"var(--c-gym)",habits:"var(--acc)"};
const avgp=Math.round(ar.reduce((a,x)=>a+x[2],0)/ar.length*100),wk=S.range(S.addDays(TODAY,-6),TODAY),sa=sum(wk,k=>study(k))/7,bd=badges(),nm=me().name||"Dost";
const g=goal(),w=day(TODAY).water||0,wg=waterGoal();
return`<aside class="dside"><section class="card prof"><h3 class="ph">Student Profile</h3><div class="pbox"><span class="av lg">${esc(GD.initial())}</span><b>${esc(nm)}</b><small>Personal Growth · ${new Date().getFullYear()}</small>
<div class="p3"><div><b>${S.streak()}</b><small>Streak</small></div><div><b>${r1(sa)}h</b><small>Study avg</small></div><div><b>${bd.filter(x=>x.ok).length}</b><small>Badges</small></div></div></div></section>
<section class="card"><h3 class="ph">Statistics on ${new Date().toLocaleDateString("en-IN",{month:"long"})}</h3>${S.donut(ar.map(a=>({pct:a[2],color:COL[a[0]]})),`<b>${avgp}%</b><small>Avg</small>`)}
<div class="leg">${ar.map(a=>`<div class="lr"><span><i style="background:${COL[a[0]]}"></i>${a[1]}</span><b>${Math.round(a[2]*100)}%</b></div><div class="bar thin"><i style="width:${Math.round(a[2]*100)}%;background:${COL[a[0]]}"></i></div>`).join("")}</div></section>
<section class="card"><div class="row"><h3 class="ph" style="margin:0">${I("drop",16)} Paani</h3><b>${w}/${wg} ml</b></div><div class="bar"><i style="width:${pc(w,wg)}%;background:var(--c-water)"></i></div><div class="chips"><button data-w="250">+ Glass</button><button data-w="500">+ 500ml</button><button data-w="-250">Undo</button></div></section>
<section class="card" id="wx">${data._city?wxHtml():'<p class="mute">Mausam ke liye <button class="lnk" data-page="profile">Profile</button> me sheher ka naam daalo.</p>'}</section></aside>`}

views.home=()=>{const sc=S.dayScore(TODAY),wk=S.range(S.addDays(TODAY,-6),TODAY),wkp=Math.round(sum(wk,S.dayScore)/7),ht=S.habitsOn(TODAY),nm=(me().name||"dost").split(" ")[0];
const stat=(v,l,ic,c)=>`<div class="stat"><div><b>${v}</b><span>${l}</span></div><i class="sic" style="--c:var(${c})">${I(ic,20)}</i></div>`;
return`<div class="dash"><div class="dmain"><div class="sh first"><h3>My growth stats</h3><span class="mute">${greet()}, ${esc(nm)}</span></div>
<div class="stats3">${stat(sc+"%","Aaj ka score","clock","--acc")}${stat(wkp+"%","Weekly goal reached","check","--ok")}${stat(ht.total?`${ht.done}/${ht.total}`:"0","Habits aaj","target","--warn")}</div>
<div class="banner"><span class="bi">${I("spark",22)}</span><div><b>AI Weekly Coach aur Monthly Report</b><small>Apne hafte ka summary AI ko do aur personal improvement plan lo.</small></div><button class="go" data-page="coach">Go to Coach</button></div>
${focus()}${schedule()}</div>${aside()}</div>`};
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
if(d.sday){ssel=d.sday;render()}
if(d.sshift){off+=+d.sshift;render()}
if(d.rtoggle){const k=d.k,a=day(k).rdone||[],id=+d.rtoggle;(data[k]??={}).rdone=a.includes(id)?a.filter(x=>x!==id):[...a,id];save()}});
})();
