// Habit Tracker: custom habits, streaks, calendar heatmap. Data: data._habits=[{id,icon,name}], din ke andar day.hab={habitId:1|0}
(()=>{
const I=GD.I,S=GD.stats;
GD.merge.seed("_habits",[["h-reading","📖","Reading"],["h-coding","💻","Coding"],["h-exercise","🏃","Exercise"],["h-meditation","🧘","Meditation"]].map(([id,icon,name])=>({id,icon,name,_c:0,_u:0})));
const H=()=>data._habits||[];
const done=(k,id)=>!!day(k).hab?.[id];
const streak=id=>{let n=0,d=new Date();if(!done(iso(d),id))d.setDate(d.getDate()-1);while(done(iso(d),id)){n++;d.setDate(d.getDate()-1)}return n};
const best=id=>{const ks=dates().filter(k=>done(k,id));let b=0,run=0,last=null;for(const k of ks){run=last&&S.addDays(last,1)===k?run+1:1;b=Math.max(b,run);last=k}return b};
const pct30=id=>Math.round(S.range(S.addDays(TODAY,-29),TODAY).filter(k=>done(k,id)).length/30*100);
let filt="all";
const level=k=>{if(filt!=="all")return done(k,filt)?4:0;const{done:d,total:t}=S.habitsOn(k);if(!d||!t)return 0;const r=d/t;return r>=1?4:r>.66?3:r>.33?2:1};
function heat(){const WEEKS=20,end=TODAY,start0=S.addDays(end,-(WEEKS*7-1)),first=S.addDays(start0,-new Date(start0+"T00:00").getDay());
const cells=[],months=[];let col=0,lastM="";
for(let k=first,i=0;k<=end;k=S.addDays(k,1),i++){const c=Math.floor(i/7);if(i%7===0){const m=new Date(k+"T00:00").toLocaleDateString("en-IN",{month:"short"});months.push(m!==lastM?m:"");lastM=m}
 const t=filt==="all"?`${S.habitsOn(k).done}/${S.habitsOn(k).total}`:done(k,filt)?"done":"—";
 cells.push(`<i class="l${k<data._start&&!day(k).hab?0:level(k)}${k===TODAY?" today":""}" title="${k}: ${t}"></i>`)}
const cols=Math.ceil(cells.length/7);
return`<div class="heatwrap"><div class="hm" style="grid-template-columns:repeat(${cols},1fr)">${months.map(m=>`<span>${m}</span>`).join("")}</div><div class="heat" style="grid-template-columns:repeat(${cols},1fr)">${cells.join("")}</div></div><div class="legend">Kam <i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i> Zyada</div>`}
const last7=()=>S.range(S.addDays(TODAY,-6),TODAY);
const dl=k=>new Date(k+"T00:00").toLocaleDateString("en-IN",{weekday:"narrow"});
views.habits=()=>{const hs=H(),t=S.habitsOn(TODAY),allStreak=(()=>{let n=0,d=new Date();const full=k=>{const x=S.habitsOn(k);return x.total&&x.done===x.total};if(!full(iso(d)))d.setDate(d.getDate()-1);while(full(iso(d))){n++;d.setDate(d.getDate()-1)}return n})();
return`<section class="card hsum"><div class="hring">${S.donut([{pct:t.total?t.done/t.total:0,color:"var(--acc)"}],`<b>${t.done}/${t.total}</b><small>aaj</small>`)}</div><div><h3>Aaj ke habits</h3><p class="mute">${!t.total?"Pehli habit neeche se jodo.":t.done===t.total?"Saare habits poore. Shabaash! 🎉":`${t.total-t.done} habit baaki hain.`}</p><span class="pill">${I("flame",14)} ${allStreak} din sab habits poore</span></div></section>
<section class="card"><div class="row"><h3>Meri habits</h3><span class="mute">Pichhle 7 din (dot dabao, purane din bhi tick ho sakte hain)</span></div>
${hs.map(h=>`<div class="hrow"><div class="hn"><span class="hi">${esc(h.icon)}</span><div><b>${esc(h.name)}</b><small>${I("flame",12)} ${streak(h.id)} din · best ${best(h.id)} · 30 din ${pct30(h.id)}%</small></div></div><div class="hdots">${last7().map(k=>`<button class="hd${done(k,h.id)?" on":""}${k===TODAY?" t":""}" data-hab="${esc(h.id)}" data-k="${k}" title="${k}" aria-label="${esc(h.name)} ${k}"><small>${dl(k)}</small></button>`).join("")}</div><button class="hchk${done(TODAY,h.id)?" on":""}" data-hab="${esc(h.id)}" data-k="${TODAY}" aria-label="Aaj ${esc(h.name)}">${I("check",18)}</button><button class="x" data-hdel="${esc(h.id)}" aria-label="Habit hatao">${I("x",14)}</button></div>`).join("")||'<p class="mute">Koi habit nahi.</p>'}
<form id="hnew" class="hadd"><input name="icon" value="⭐" maxlength="4" class="emo" aria-label="Emoji"><input name="name" placeholder="Nayi habit (jaise: Paani, Diary, Walk)" required maxlength="30"><button class="go">${I("plus",16)} Jodo</button></form></section>
<section class="card"><div class="row"><h3>Calendar heatmap</h3></div><div class="chips"><button data-hfilter="all" class="${filt==="all"?"go":""}">Sab habits</button>${hs.map(h=>`<button data-hfilter="${esc(h.id)}" class="${filt===h.id?"go":""}">${esc(h.icon)} ${esc(h.name)}</button>`).join("")}</div>${heat()}</section>`};
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
if(d.hab){const dd=data[d.k]??={};dd.hab={...dd.hab,[d.hab]:dd.hab?.[d.hab]?0:1};save()}
if(d.hfilter){filt=d.hfilter;render()}
if(d.hdel){const h=H().find(x=>x.id===d.hdel);if(h&&confirm(`"${h.name}" habit hatani hai? (Purana history heatmap se hat jayega)`)){data._habits=H().filter(x=>x.id!==d.hdel);if(filt===d.hdel)filt="all";save("Habit hata di")}}});
document.addEventListener("submit",e=>{if(e.target.id!=="hnew")return;e.preventDefault();const F=Object.fromEntries(new FormData(e.target));(data._habits??=[]).push({icon:F.icon.trim()||"⭐",name:F.name.trim()});save("Nayi habit jud gayi ✓")});
})();
