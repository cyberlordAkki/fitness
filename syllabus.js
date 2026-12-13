// Syllabus Tracker: Subject -> Unit -> Topic -> Completed + exam countdown.
// Flat lists (merge ke liye): _syl_s subjects {id,name,exam}, _syl_u units {id,s,name}, _syl_t topics {id,u,name,done,on}
(()=>{
const I=GD.I,S=GD.stats,open=new Set();
const Ss=()=>data._syl_s||[],Us=()=>data._syl_u||[],Ts=()=>data._syl_t||[];
const unitsOf=s=>Us().filter(u=>u.s===s.id),topicsOfU=u=>Ts().filter(t=>t.u===u.id);
const topicsOfS=s=>{const ids=new Set(unitsOf(s).map(u=>u.id));return Ts().filter(t=>ids.has(t.u))};
const pct=a=>a.length?Math.round(a.filter(t=>t.done).length/a.length*100):0;
const examOf=s=>s.exam||(data._exams||[]).find(e=>String(e.subject).trim().toLowerCase()===s.name.trim().toLowerCase())?.date||"";
const left=d=>Math.ceil((new Date(d+"T00:00")-new Date(TODAY+"T00:00"))/864e5);
const chip=d=>{if(!d)return'<span class="chip">Exam date nahi</span>';const n=left(d);return n<0?'<span class="chip">Exam ho chuka</span>':n===0?'<span class="chip no">Aaj exam!</span>':`<span class="chip ${n<=7?"no":n<=21?"warn":"ok"}">${I("cal",12)} ${n} din baaki</span>`};
GD.syllabus={summary:()=>{const all=Ts();return{done:all.filter(t=>t.done).length,total:all.length}},soon:()=>Ss().map(s=>({s,d:examOf(s)})).filter(x=>x.d&&left(x.d)>=0).sort((a,b)=>a.d<b.d?-1:1)[0]};
const subjCard=s=>{const ts=topicsOfS(s),dn=ts.filter(t=>t.done).length,ex=examOf(s),n=ex?left(ex):null,rem=ts.length-dn;
const pace=n>0&&rem>0?`Roz lagbhag <b>${(rem/n).toFixed(1)}</b> topic karo (${rem} baaki, ${n} din).`:n===0&&rem?`Aaj exam hai, ${rem} topic baaki.`:n<0?"":rem===0&&ts.length?"Poora syllabus complete 🎉":"";
return`<section class="card sy"><div class="row"><div><h3>${esc(s.name)}</h3><p class="mute">${dn}/${ts.length} topics · ${pct(ts)}%</p></div><div class="syr">${chip(ex)}<button class="x" data-sydel="s:${esc(s.id)}" aria-label="Subject hatao">${I("trash",15)}</button></div></div>
<div class="bar"><i style="width:${pct(ts)}%"></i></div>${pace?`<p class="mute">${pace}</p>`:""}
<label class="inl">Exam date <input type="date" data-syexam="${esc(s.id)}" value="${esc(s.exam||"")}" ${!s.exam&&ex?`placeholder="${ex}"`:""}></label>${!s.exam&&ex?`<small class="mute"> (Exam Planner se: ${esc(ex)})</small>`:""}
${unitsOf(s).map(u=>{const tu=topicsOfU(u);return`<details class="unit" data-uid="${esc(u.id)}" ${open.has(u.id)?"open":""}><summary><span>${esc(u.name)}</span><span class="mute">${tu.filter(t=>t.done).length}/${tu.length}</span></summary>
${tu.map(t=>`<label class="rt tp"><input type="checkbox" data-sytog="${esc(t.id)}" ${t.done?"checked":""}><span class="${t.done?"dn":""}">${esc(t.name)}</span><button type="button" class="x" data-sydel="t:${esc(t.id)}" aria-label="Topic hatao">${I("x",13)}</button></label>`).join("")||'<p class="mute">Koi topic nahi.</p>'}
<form data-syl="topic" data-u="${esc(u.id)}" class="hadd"><input name="names" placeholder="Topic(s): comma (,) ya ; se kai topic alag karo" required maxlength="400"><button class="go">${I("plus",16)}</button></form>
<button class="lnk bad" data-sydel="u:${esc(u.id)}">Ye unit hatao</button></details>`}).join("")}
<form data-syl="unit" data-s="${esc(s.id)}" class="hadd"><input name="name" placeholder="Nayi unit / chapter (jaise: Unit 1 Algebra)" required maxlength="60"><button class="go">${I("plus",16)} Unit</button></form></section>`};
views.syllabus=()=>{const sm=GD.syllabus.summary(),nx=GD.syllabus.soon();
return`<section class="card hsum"><div class="hring">${S.donut([{pct:sm.total?sm.done/sm.total:0,color:"var(--acc)"}],`<b>${sm.total?Math.round(sm.done/sm.total*100):0}%</b><small>poora</small>`)}</div><div><h3>Syllabus progress</h3><p class="mute">${sm.done}/${sm.total} topics complete · ${Ss().length} subjects</p>${nx?`<span class="pill">${I("cal",14)} Agla exam: ${esc(nx.s.name)} · ${left(nx.d)} din</span>`:'<span class="mute">Exam date daalo to countdown dikhega.</span>'}</div></section>
<form class="card hadd" data-syl="subject"><h3 style="margin:0">Naya subject</h3><input name="name" placeholder="Subject (Maths, Physics...)" required maxlength="40"><input name="exam" type="date" min="${TODAY}" aria-label="Exam date"><button class="go">${I("plus",16)} Subject</button></form>
${Ss().map(subjCard).join("")||'<section class="card"><p class="mute">Abhi koi subject nahi. Upar se pehla subject jodo, phir unit aur topics.</p></section>'}`};
document.addEventListener("toggle",e=>{const u=e.target?.dataset?.uid;if(u)e.target.open?open.add(u):open.delete(u)},true);
document.addEventListener("submit",e=>{const k=e.target.dataset.syl;if(!k)return;e.preventDefault();const F=Object.fromEntries(new FormData(e.target));
if(k==="subject")(data._syl_s??=[]).push({name:F.name.trim(),exam:F.exam||""});
if(k==="unit"){const u={id:GD.merge.uid(),s:e.target.dataset.s,name:F.name.trim()};(data._syl_u??=[]).push(u);open.add(u.id)}
if(k==="topic"){const names=F.names.split(/[\n,;]+/).map(x=>x.trim()).filter(Boolean);open.add(e.target.dataset.u);for(const name of names)(data._syl_t??=[]).push({u:e.target.dataset.u,name,done:0,on:""})}
save("Save ho gaya ✓")});
document.addEventListener("change",e=>{const d=e.target.dataset;
if(d.sytog){const t=Ts().find(x=>x.id===d.sytog);if(t){t.done=t.done?0:1;t.on=t.done?TODAY:"";save()}}
if(d.syexam){const s=Ss().find(x=>x.id===d.syexam);if(s){s.exam=e.target.value;save("Exam date set ✓")}}});
document.addEventListener("click",e=>{const b=e.target.closest("button");const v=b?.dataset.sydel;if(!v)return;const[ty,id]=[v.slice(0,1),v.slice(2)];
const msg={s:"Ye subject aur uske saare units/topics hatane hain?",u:"Ye unit aur uske topics hatane hain?",t:""}[ty];if(msg&&!confirm(msg))return;
if(ty==="s"){const us=Us().filter(u=>u.s===id).map(u=>u.id);data._syl_t=Ts().filter(t=>!us.includes(t.u));data._syl_u=Us().filter(u=>u.s!==id);data._syl_s=Ss().filter(s=>s.id!==id)}
if(ty==="u"){data._syl_t=Ts().filter(t=>t.u!==id);data._syl_u=Us().filter(u=>u.id!==id)}
if(ty==="t")data._syl_t=Ts().filter(t=>t.id!==id);
save("Hata diya")});
})();
