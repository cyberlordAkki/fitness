// Monthly Intelligence Report: month-on-month, best day, weakest area, goal completion.
(()=>{
const I=GD.I,S=GD.stats,inr=S.inr;
let ym=TODAY.slice(0,7);
const DN=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const pc=v=>Math.round(v*100);
const delta=(a,b,{good=1,unit="",dec=1,pct=true}={})=>{if(!b&&!a)return'<span class="mute">—</span>';if(!b)return'<span class="mute">naya</span>';const d=a-b,p=Math.round(d/b*100);if(Math.abs(d)<1e-9)return'<span class="mute">• same</span>';
const up=d>0,ok=good===0?null:(up===(good>0));return`<span class="${ok===null?"mute":ok?"okc":"badc"}">${up?"▲":"▼"} ${pct?Math.abs(p)+"%":Math.abs(+d.toFixed(dec))+unit}</span>`};
views.report=()=>{const m=S.month(ym),p=S.month(S.prevYm(ym)),cur=ym===TODAY.slice(0,7),g=goal();
const nm=S.nextYm(ym)<=TODAY.slice(0,7);
if(!m.n)return`<div class="row mnav"><button data-rm="-1">${I("chevL",16)}</button><h3>${S.ymLabel(ym)}</h3><button data-rm="1" ${nm?"":"disabled"}>${I("chevR",16)}</button></div><section class="card"><p class="mute">Is mahine ka koi data nahi hai (app ${esc(data._start)} se use ho raha hai).</p></section>`;
const best=S.bestDay(m.days),wd=S.weekdayAvg(m.days);
const areas=[["Neend",m.sleepPct,"sleep"],["Khana",m.dietPct,"diet"],["Padhai",m.studyPct,"study"],["Kasrat",m.gymPct,"gym"],["Paani",m.waterPct,"water"]].concat(S.habits().length?[["Habits",m.habitPct,"habits"]]:[]);
const tracked=areas.filter(a=>a[1]>0),weak=[...areas].sort((a,b)=>a[1]-b[1])[0],strong=[...areas].sort((a,b)=>b[1]-a[1])[0];
const wdv=wd.map((v,i)=>({i,v})).filter(x=>x.v!=null),bw=wdv.length>2?wdv.reduce((a,b)=>b.v>a.v?b:a):null,ww=wdv.length>2?wdv.reduce((a,b)=>b.v<a.v?b:a):null;
const dayScores=m.days.map(k=>({k:k.slice(8),v:S.dayScore(k),t:`${k}: ${S.dayScore(k)}%`,hi:best&&k===best.k}));
const insights=[];
if(best&&best.s>0){const b=S.parts(best.k);insights.push(`🏆 <b>Sabse achha din ${new Date(best.k+"T00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</b> (score ${best.s}%): ${hrs(best.k)?r1h(hrs(best.k))+"h neend, ":""}${study(best.k)?study(best.k)+"h padhai, ":""}${day(best.k).gym?.length?"workout, ":""}${kcal(best.k)?kcal(best.k)+" kcal":""}`.replace(/, $/,"")+".")}
if(weak)insights.push(`⚠️ <b>Sabse kamzor area: ${weak[0]}</b> (goal ka sirf ${pc(weak[1])}%). ${tip(weak[2],m,g)}`);
if(strong&&strong[1]>0)insights.push(`💪 <b>Sabse mazboot: ${strong[0]}</b> (${pc(strong[1])}% goal poora).`);
if(p.n&&m.score!==p.score)insights.push(`${m.score>p.score?"📈":"📉"} Overall score pichhle mahine se <b>${Math.abs(m.score-p.score)} point ${m.score>p.score?"upar":"neeche"}</b> (${p.score}% → ${m.score}%).`);
if(bw&&ww&&bw.i!==ww.i)insights.push(`🗓️ Aap <b>${DN[bw.i]}</b> ko sabse achhe hote ho (${Math.round(bw.v)}%) aur <b>${DN[ww.i]}</b> ko sabse kamzor (${Math.round(ww.v)}%).`);
return`<div class="row mnav"><button data-rm="-1" aria-label="Pichhla mahina">${I("chevL",16)}</button><h3>${S.ymLabel(ym)} ${cur?'<small class="mute">(ab tak, '+m.n+' din)</small>':""}</h3><button data-rm="1" aria-label="Agla mahina" ${nm?"":"disabled"}>${I("chevR",16)}</button></div>
<section class="card hsum"><div class="hring big">${S.donut([{pct:m.score/100,color:"var(--acc)"}],`<b>${m.score}%</b><small>avg score</small>`)}</div><div><h3>Monthly Intelligence Report</h3><p class="mute">${p.n?`Pichhle mahine ${p.score}% tha. ${m.score>p.score?"Improvement dikh raha hai.":m.score<p.score?"Is baar thoda peeche ho.":"Bilkul barabar."}`:"Pichhle mahine ka data nahi, isliye tulna nahi."}</p><span class="pill">${I("flame",14)} ${S.streak()} din lagataar</span></div></section>
<section class="card"><h3>🧠 Insights</h3>${insights.map(t=>`<p class="ins">${t}</p>`).join("")||'<p class="mute">Kuch din aur record karo, insights dikhenge.</p>'}</section>
<section class="card"><h3>Month-on-month</h3><div class="tbl"><div class="th"><span>Metric</span><span>${new Date(ym+"-01T00:00").toLocaleDateString("en-IN",{month:"short"})}</span><span>Pichhla</span><span>Badlav</span></div>
${[["😴 Neend (avg h)",m.sleepAvg,p.sleepAvg,1,"h"],["🍛 Calories (avg)",m.kcalAvg,p.kcalAvg,0,""],["📚 Padhai (kul h)",m.studyTotal,p.studyTotal,1,"h"],["🏋️ Workouts",m.gymSessions,p.gymSessions,1,""],["💧 Paani goal din",m.waterDays,p.waterDays,1,""],["🎯 Habits %",m.habitPct*100,p.habitPct*100,1,"%"],["✅ Topics complete",m.topics,p.topics,1,""],["💸 Kharcha",m.spent,p.spent,-1,""]].map(([l,a,b,gd,u])=>`<div class="tr2"><span>${l}</span><b>${l.includes("Kharcha")?inr(a):+a.toFixed(1)}${u}</b><span class="mute">${l.includes("Kharcha")?inr(b):+b.toFixed(1)}${u}</span>${delta(a,b,{good:gd})}</div>`).join("")}</div></section>
<section class="card"><h3>🎯 Goal completion</h3>${[["Neend",`${m.sleepDays}/${m.n} din ≥ ${g.sleep}h`,m.sleepPct],["Padhai",`${m.studyDays}/${m.n} din ≥ ${g.study}h (kul ${+m.studyTotal.toFixed(1)}h)`,m.studyPct],["Workout",`${m.gymSessions} sessions (goal ${g.gym}/mahina)`,m.gymPct],["Paani",`${m.waterDays}/${m.n} din target`,m.waterPct]].concat(S.habits().length?[["Habits",`${m.habitDone}/${m.habitPossible} check-ins`,m.habitPct]]:[]).map(([l,t,v])=>`<div class="row"><span>${l} <small class="mute">${t}</small></span><b>${pc(v)}%</b></div><div class="bar"><i style="width:${pc(v)}%"></i></div>`).join("")}</section>
<section class="card"><h3>Roz ka score</h3>${S.bars(dayScores,{goalLine:100,color:"var(--acc)",hiColor:"var(--ok)"})}<p class="mute">Hari bar = sabse achha din. Score = neend, khana, padhai, workout ka average.</p></section>
${wdv.length>2?`<section class="card"><h3>Hafte ke din ka pattern</h3>${S.bars(wd.map((v,i)=>({k:DN[i].slice(0,3),v:v||0,t:`${DN[i]}: ${Math.round(v||0)}%`,hi:bw&&bw.i===i})),{color:"var(--acc2)",hiColor:"var(--ok)"})}</section>`:""}
<section class="card cta"><div><h3>Is mahine ka AI review?</h3><p class="mute">AI Weekly Coach pichhle 7 din ke data se personal plan banata hai.</p></div><button class="go" data-page="coach">Coach kholo</button></section>`};
const r1h=v=>Math.round(v*10)/10;
function tip(a,m,g){return{sleep:`Is mahine average neend ${r1h(m.sleepAvg)}h rahi (goal ${g.sleep}h). Sone ka time roz 20 min jaldi karo.`,diet:"Khana kam record hua ya calories target se kam rahi. Roz meals save karo.",study:`Sirf ${m.studyDays} din padhai goal tak pahunchi. Roz ek chhota fixed slot (Pomodoro) rakho.`,gym:`${m.gymSessions} workout hue. Hafte me 3 fixed din tay karo.`,water:`Sirf ${m.waterDays} din paani target mila. Bottle saath rakho.`,habits:"Ek-do habits chhoti karo (2 min version) taaki roz tick ho sake."}[a]||""}
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b?.dataset.rm)return;const n=b.dataset.rm>0?S.nextYm(ym):S.prevYm(ym);if(n<=TODAY.slice(0,7)){ym=n;render()}});
})();
