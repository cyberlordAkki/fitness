const setTheme=t=>{document.documentElement.dataset.theme=t;try{localStorage.setItem("theme",t)}catch{}};
setTheme((()=>{try{return localStorage.getItem("theme")}catch{}})()||"dark");
Object.assign(PAGES,{exam:"📝 Exam Planner",activity:"⏱️ Activity",music:"🎧 Study Music",routine:"🗓️ Routine",profile:"👤 Profile"});
const minsTxt=s=>s>=3600?(s/3600).toFixed(1)+" ghante":Math.round(s/60)+" min";
// ---- water
let waterGoal=()=>{const m=me();return Math.round((m.wt?m.wt*35:m.sex==="f"?2000:2500)/50)*50};
const waterCard=k=>{const g=waterGoal(),w=day(k).water||0;return`<section class="card"><h3>💧 Paani / Water</h3>${bar("Piya",w,g,"ml")}<p class="mute">Roz ka andaza ${g} ml (lagbhag ${Math.round(g/250)} glass). Garmi ya kasrat me zyada.</p><div class="chips"><button data-w="250">+ 1 glass</button><button data-w="500">+ 500 ml</button><button data-w="1000">+ 1 litre</button><button data-w="-250">Undo</button></div></section>`};
const oD=views.diet;views.diet=()=>waterCard(sel)+oD();
// ---- gym calories
const MET={"Strength Training":5,"Weight Training":6,"Cardio":7.5};
const burn=(t,m)=>Math.round((MET[t]||5)*(me().wt||65)*m/60);
const oG=views.gym;views.gym=()=>{const a=day(sel).gym||[],mo=dates().filter(k=>k.startsWith(iso(month).slice(0,7)));
return`<section class="card"><h3>🔥 Calories burn</h3><div class="row"><span>${esc(sel)}</span><b>${sum(a,w=>w.kcal)} kcal, ${sum(a,w=>w.mins)} min</b></div><div class="row"><span>Is mahine</span><b>${sum(mo,k=>sum(day(k).gym,w=>w.kcal))} kcal</b></div><p class="mute">Andaza (MET formula) ${me().wt?"aapke weight se":"65 kg maan kar, Profile me weight bharo"}.</p></section>`+oG().replace('<button class="go">','<label>Kitne minute?<input name="mins" type="number" min="5" max="300" value="45"></label><button class="go">')};
// ---- activity timer
let tick=0,lastPage=page,since=0;
setInterval(()=>{if(document.hidden)return;if(lastPage!==page){lastPage=page;since=0}since++;const a=((data[TODAY]??={}).act??={});a[page]=(a[page]||0)+1;if(++tick%10===0)try{localStorage.setItem(KEY,JSON.stringify(data))}catch{}
const t=Math.floor(since/60)+":"+String(since%60).padStart(2,"0");$("timer").textContent=`⏱ ${PAGES[page]}: ${t} | aaj kul ${minsTxt(sum(Object.values(a),x=>x))}`},1000);
views.activity=()=>{const mo=dates().filter(k=>k.startsWith(iso(month).slice(0,7))),tot=p=>sum(mo,k=>day(k).act?.[p]),mx=Math.max(1,...Object.keys(PAGES).map(tot));
return`<section class="card"><h3>Is mahine kis section me kitna time</h3>${Object.entries(PAGES).filter(([p])=>tot(p)).map(([p,n])=>`<div class="row"><span>${n}</span><b>${minsTxt(tot(p))}</b></div><div class="bar"><i style="width:${tot(p)/mx*100}%"></i></div>`).join("")||'<p class="mute">Abhi data nahi.</p>'}</section>`+calendar("act")};
// ---- routine
views.routine=()=>{const r=(data._routine||[]).slice().sort((a,b)=>a.time.localeCompare(b.time)),done=day(TODAY).rdone||[];
return`<form class="card" id="rf"><h3>Apna routine banao</h3><div class="form"><label>Time<input name="time" type="time" required></label>${inp("task","Kaam",'required maxlength="60" placeholder="Subah 6 baje daud"')}</div><button class="go">Jodo</button></form><section class="card"><h3>Aaj ka routine</h3>${bar("Poora hua",done.filter(i=>r.some(x=>x.id===i)).length,r.length||1,"kaam")}${r.map(x=>`<label class="rt"><input type="checkbox" data-rdone="${x.id}" ${done.includes(x.id)?"checked":""}><b>${x.time}</b> ${esc(x.task)}<button type="button" data-rdel="${x.id}">✕</button></label>`).join("")||'<p class="mute">Koi kaam nahi. Upar se jodo. Roz subah tick khud reset ho jaate hain.</p>'}</section>`};
// ---- music
let au=null,mus="",mt=0;
function stopMusic(){clearTimeout(mt);if(au){au.nodes.forEach(n=>{try{n.stop()}catch{}});au.C.close();au=null}mus=""}
function play(kind){stopMusic();const C=new(window.AudioContext||window.webkitAudioContext)(),g=C.createGain(),nodes=[];g.gain.value=+(localStorage.getItem("vol")||.4);g.connect(C.destination);
if(kind==="pad")[130.8,196,261.6,329.6].forEach((f,i)=>{const o=C.createOscillator(),l=C.createOscillator(),lg=C.createGain(),og=C.createGain();o.frequency.value=f;l.frequency.value=.07+i*.03;lg.gain.value=.04;og.gain.value=.12;l.connect(lg);lg.connect(og.gain);o.connect(og);og.connect(g);o.start();l.start();nodes.push(o,l)});
else{const n=C.sampleRate*4,buf=C.createBuffer(1,n,C.sampleRate),d=buf.getChannelData(0);let last=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;if(kind==="brown"){last=(last+.02*w)/1.02;d[i]=last*3.5}else d[i]=w*.5}
const s=C.createBufferSource(),f=C.createBiquadFilter();s.buffer=buf;s.loop=true;f.type=kind==="rain"?"bandpass":"lowpass";f.frequency.value=kind==="rain"?3000:600;s.connect(f);f.connect(g);s.start();nodes.push(s)}
au={C,g,nodes};mus=kind}
const YT=q=>"https://www.youtube.com/results?search_query="+encodeURIComponent(q);
views.music=()=>`<section class="card"><h3>🎧 Focus awaaz (offline, copyright-free)</h3><div class="chips">${[["brown","🌫️ Brown noise"],["rain","🌧️ Baarish"],["pad","🎹 Shaant dhun"]].map(([k,t])=>`<button data-mus="${k}" class="${mus===k?"go":""}">${t}</button>`).join("")}<button data-mus="">⏹ Band</button></div><label>Awaaz<input type="range" min="0" max="1" step=".05" value="${localStorage.getItem("vol")||.4}" data-vol></label><label>Apne aap band ho (minute)<select data-mt><option value="0">Band mat karo<option value="25">25 min<option value="45">45 min<option value="90">90 min</select></label><p class="mute">Ye gaane nahi, padhai ke liye background awaaz hai. Dusre tab me jaane par bhi chalti rahegi.</p></section><section class="card"><h3>Gaane (YouTube par khulenge)</h3><div class="chips">${[["🎵 Lofi study","lofi study music"],["🎻 Classical","classical music for studying"],["🪕 Hindi instrumental","hindi instrumental study music"]].map(([t,q])=>`<a class="chip ok" href="${YT(q)}" target="_blank" rel="noopener">${t}</a>`).join("")}</div></section>`;
// ---- exam planner
const TIPS={num:"Pehle concept samjho, phir har concept ke 5 sawal khud hal karo. Formula ek page par likho.",theory:"Chapter ko 3 hisso me todo. Har hisse ke baad kitaab band karke yaad se likho (active recall). Short form/mnemonic banao.",lang:"Roz ek paragraph likho ya bolo, 10 naye shabd yaad karo, grammar rules ek page me likho.",prac:"Concept padhte hi khud code/practical karo. Ek cheez dobara alag tareeke se banao."};
function plan(e,i){const days=Math.ceil((new Date(e.date)-new Date(TODAY))/864e5),h=sum(dates(),k=>sum((day(k).study||[]).filter(s=>String(s.subject).trim().toLowerCase()===e.subject.toLowerCase()),s=>s.hours));
let head=`<div class="row"><h3>${esc(e.subject)}</h3><button data-exdel="${i}">✕</button></div><p class="mute">Exam ${esc(e.date)}, abhi tak ${h}h padha</p>`;
if(days<0)return`<section class="card">${head}<p class="bad">Exam ho chuka. Naya plan banao.</p></section>`;
if(days===0)return`<section class="card">${head}<p><b>Aaj exam hai.</b> Naya mat padho, bas notes dekho, paani piyo aur shaant raho.</p></section>`;
let rev=Math.max(1,Math.round(days*.2)),pr=Math.round(days*.3),ln=Math.max(0,days-rev-pr);if(days<=3){rev=days;pr=0;ln=0}
const ph=days<=rev?"revise":days<=rev+pr?"practice":"learn",per=Math.ceil(e.units/Math.max(1,ln)),
today={learn:`Aaj ${per} chapter padho (kul ${e.units}), phir har chapter se 5 sawal yaad se likho.`,practice:"Aaj ek purana paper time laga kar hal karo, galat sawalon ki alag list banao.",revise:"Naya mat padho. Notes aur galat sawal revise karo, raat ko jaldi sao."}[ph];
return`<section class="card">${head}<div class="row"><span>Bache din</span><b>${days}</b></div><div class="row"><span>Plan</span><b>Seekho ${ln} din, Practice ${pr}, Revise ${rev}</b></div><div class="row"><span>Roz ke ghante</span><b>${e.hrs}h</b></div><div class="sub"><b>Aaj (${{learn:"Seekhne",practice:"Practice",revise:"Revision"}[ph]} ka phase)</b><p>${today}</p></div><p>${TIPS[e.type]}</p><p class="mute">Har 25 min padhai ke baad 5 min break. Jo padha use 1, 3, 7 aur 14 din baad dobara dekho. ${e.lvl<=2?"Taiyari kam hai, isliye roz ka time kam mat karo.":""}</p></section>`}
views.exam=()=>`<form class="card" id="exf"><h3>Exam set karo</h3><div class="form">${inp("subject","Subject",'required')}<label>Exam date<input name="date" type="date" min="${TODAY}" required></label>${inp("units","Kitne chapter / unit",'type="number" min="1" max="100" value="10"')}${inp("hrs","Roz kitne ghante de sakte ho",'type="number" min="0.5" max="14" step="0.5" value="3"')}<label>Subject type<select name="type"><option value="num">Numerical / Maths<option value="theory">Theory, yaad karna<option value="lang">Language / Writing<option value="prac">Coding / Practical</select></label>${inp("lvl","Abhi taiyari (1-5)",'type="number" min="1" max="5" value="2"')}</div><button class="go">Plan banao</button><p class="mute">Ye rule-based salah hai, live AI nahi.</p></form>`+(data._exams||[]).map(plan).join("");
// ---- profile
views.profile=()=>{const m=me(),n=need(),t=document.documentElement.dataset.theme,num=(k,l)=>`<label>${l}<input data-me="${k}" type="number" min="1" value="${m[k]}"></label>`;
return`<section class="card"><h3>👤 Aapki jaankari</h3><div class="form"><label>Naam<input data-me="name" maxlength="40" value="${esc(m.name)}"></label>${num("age","Umar")}<label>Gender<select data-me="sex"><option value="m" ${m.sex==="m"?"selected":""}>Male<option value="f" ${m.sex==="f"?"selected":""}>Female</select></label>${num("ht","Height cm")}${num("wt","Weight kg")}<label>Kaam<select data-me="act">${[[1.4,"Baithne wala"],[1.6,"Medium"],[1.9,"Mehnat wala"]].map(([v,x])=>`<option value="${v}" ${v==m.act?"selected":""}>${x}`).join("")}</select></label></div><p class="mute">Roz ki zaroorat: ${n.k} kcal, ${n.pr}g protein, ${waterGoal()} ml paani.</p></section><section class="card"><h3>🎨 Theme</h3><div class="chips"><button data-theme-set="dark" class="${t==="dark"?"go":""}">🌙 Dark</button><button data-theme-set="light" class="${t==="light"?"go":""}">☀️ Light</button></div></section>`};
// ---- events
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
if(d.w){(data[sel]??={}).water=Math.max(0,(day(sel).water||0)+ +d.w);save()}
if(d.themeSet){setTheme(d.themeSet);render()}
if(d.mus!==undefined){d.mus?play(d.mus):stopMusic();render()}
if(d.rdel){data._routine=data._routine.filter(x=>x.id!==+d.rdel);save()}
if(d.exdel){data._exams.splice(+d.exdel,1);save()}});
document.addEventListener("change",e=>{const t=e.target,d=t.dataset;
if(d.rdone){const a=((data[TODAY]??={}).rdone??=[]),i=+d.rdone;a.includes(i)?a.splice(a.indexOf(i),1):a.push(i);save()}
if(d.vol!==undefined){localStorage.setItem("vol",t.value);if(au)au.g.gain.value=+t.value}
if(d.mt!==undefined){clearTimeout(mt);if(+t.value)mt=setTimeout(()=>{stopMusic();render()},t.value*6e4)}});
document.addEventListener("submit",e=>{const f=e.target.id,F=Object.fromEntries(new FormData(e.target));if(!["rf","exf"].includes(f))return;e.preventDefault();
if(f==="rf")(data._routine??=[]).push({id:Date.now(),time:F.time,task:F.task.trim()});
else(data._exams??=[]).push({subject:F.subject.trim(),date:F.date,units:+F.units||1,hrs:+F.hrs||2,type:F.type,lvl:+F.lvl||2});
save("Save ho gaya ✓")});
