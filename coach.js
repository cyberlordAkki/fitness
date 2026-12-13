// AI Weekly Coach: poore hafte ka summary -> personalized improvement plan (AI ya offline rule-based). Plans data._wk me save hote hain.
(()=>{
const I=GD.I,S=GD.stats,inr=S.inr,r1=S.r1;
let busy=false,incMoney=false;
const monday=(k=TODAY)=>{const d=new Date(k+"T00:00"),w=(d.getDay()+6)%7;d.setDate(d.getDate()-w);return iso(d)};
const last7=o=>S.range(S.addDays(TODAY,-6-o),S.addDays(TODAY,-o));
const nzAvg=(a,f)=>{const v=a.map(f).filter(x=>x>0);return v.length?sum(v,x=>x)/v.length:0};
function stats7(ds){const g=goal(),wg=waterGoal(),bySub={};ds.forEach(k=>(day(k).study||[]).forEach(s=>{const n=String(s.subject).trim();bySub[n]=r1((bySub[n]||0)+(+s.hours||0))}));
const hs=S.habits(),hd=sum(ds,k=>S.habitsOn(k).done);
return{score:Math.round(sum(ds,S.dayScore)/ds.length),sleep_avg_h:r1(nzAvg(ds,hrs)),kcal_avg:Math.round(nzAvg(ds,kcal)),protein_avg_g:Math.round(nzAvg(ds,protein)),study_total_h:r1(sum(ds,k=>study(k))),study_by_subject:bySub,
gym_sessions:sum(ds,k=>day(k).gym?.length),gym_muscles:[...new Set(ds.flatMap(k=>(day(k).gym||[]).flatMap(w=>w.muscles||[])))],water_goal_days:ds.filter(k=>(day(k).water||0)>=wg).length,
habits_pct:hs.length?Math.round(hd/(hs.length*ds.length)*100):null,days_logged:ds.filter(S.logged).length}}
function weekSummary(withMoney){const ds=last7(0),pv=last7(7),g=goal(),nd=need(),hs=S.habits(),sy=GD.syllabus.summary();
const o={period:ds[0]+" to "+ds.at(-1),profile:{age:me().age,sex:me().sex,height_cm:me().ht||null,weight_kg:me().wt||null},
goals:{sleep_h:g.sleep,study_h_per_day:g.study,gym_per_month:g.gym,kcal:nd.k,protein_g:nd.pr,water_ml:waterGoal()},
days:ds.map(k=>({d:new Date(k+"T00:00").toLocaleDateString("en-IN",{weekday:"short",day:"numeric"}),sleep_h:r1(hrs(k)),kcal:kcal(k),study_h:r1(study(k)),gym:day(k).gym?.length||0,water_ml:day(k).water||0,habits:hs.length?`${S.habitsOn(k).done}/${hs.length}`:null})),
this_week:stats7(ds),prev_week:stats7(pv),
habit_streaks:Object.fromEntries(hs.map(h=>{let n=0,d=new Date();const on=k=>!!day(k).hab?.[h.id];if(!on(iso(d)))d.setDate(d.getDate()-1);while(on(iso(d))){n++;d.setDate(d.getDate()-1)}return[h.name,n]})),
syllabus:{topics_done:sy.done,topics_total:sy.total,subjects:(data._syl_s||[]).map(s=>{const us=(data._syl_u||[]).filter(u=>u.s===s.id).map(u=>u.id),ts=(data._syl_t||[]).filter(t=>us.includes(t.u));return{name:s.name,pct:ts.length?Math.round(ts.filter(t=>t.done).length/ts.length*100):0,exam_in_days:s.exam?Math.ceil((new Date(s.exam)-new Date(TODAY))/864e5):null}})},
exams:(data._exams||[]).map(e=>({subject:e.subject,in_days:Math.ceil((new Date(e.date)-new Date(TODAY))/864e5)})).filter(e=>e.in_days>=0)};
if(withMoney){const m=GD.money.month(TODAY.slice(0,7));o.money_this_month={spent:Math.round(m.exp),food_spent:Math.round(m.food),food_budget:+data._fbud?.food||null,saved:Math.round(m.sav)}}
return o}

// ---- offline plan (rule-based), same markdown format as AI
function localPlan(s){const t=s.this_week,p=s.prev_week,g=s.goals,wins=[],fixes=[];
const dv=(a,b)=>b?` (pichhle hafte ${b})`:"";
if(t.sleep_avg_h>=g.sleep_h-.5)wins.push(`Neend theek rahi: avg ${t.sleep_avg_h}h${dv(0,p.sleep_avg_h)}.`);else if(t.sleep_avg_h)fixes.push(`Neend avg ${t.sleep_avg_h}h, goal ${g.sleep_h}h. Sone ka time roz 20 min jaldi karo, phone bistar se door.`);else fixes.push("Neend record nahi hui. Roz subah uthte hi bedtime/wake-up save karo.");
const sg=g.study_h_per_day*7;if(t.study_total_h>=sg*.85)wins.push(`Padhai ${t.study_total_h}h (target ${sg}h).`);else fixes.push(`Padhai ${t.study_total_h}h, target ${sg}h. Roz ${Math.ceil((sg-t.study_total_h)/7*60)} min badhao (2 Pomodoro).`);
if(t.gym_sessions>=3)wins.push(`${t.gym_sessions} workout hue${t.gym_muscles.length?` (${t.gym_muscles.join(", ")})`:""}.`);else fixes.push(`Sirf ${t.gym_sessions} workout. Agle hafte 3 din fix karo (jaise Mon/Wed/Fri).`);
if(t.water_goal_days>=5)wins.push(`Paani ${t.water_goal_days}/7 din target par.`);else fixes.push(`Paani sirf ${t.water_goal_days}/7 din target par. Bottle saath rakho, har 2 ghante me ek glass.`);
if(t.habits_pct!=null){if(t.habits_pct>=70)wins.push(`Habits ${t.habits_pct}% poori.`);else fixes.push(`Habits ${t.habits_pct}% poori. Sabse chhoti habit ko 2 minute ka version bana do.`)}
if(t.kcal_avg&&t.kcal_avg<g.kcal*.8)fixes.push(`Calories avg ${t.kcal_avg} (zaroorat ~${g.kcal}). Khana skip mat karo, protein snack jodo.`);
if(t.days_logged>=6)wins.push("Lagbhag roz record kiya. Ye sabse badi aadat hai.");
const ex=s.exams.concat(s.syllabus.subjects.filter(x=>x.exam_in_days!=null&&x.exam_in_days>=0).map(x=>({subject:x.name,in_days:x.exam_in_days}))).sort((a,b)=>a.in_days-b.in_days)[0];
const dsc=t.score-(p.score||0),weak=fixes.length?fixes[0]:"Sab theek hai, bas consistency banaye rakho.";
const verdict=`Is hafte ka average score ${t.score}%${p.score?` (pichhle hafte ${p.score}%, ${dsc>=0?"+":""}${dsc} point)`:""}. ${t.score>=75?"Kaafi achha hafta raha.":t.score>=50?"Theek-thaak, par sudhar ki gunjaish hai.":"Hafta halka raha, chhoti shuruaat se wapas track par aa sakte ho."}`;
const fx=(fixes.length?fixes:["Sab areas theek hain: ab ek goal thoda badhao."]).slice(0,3),wn=(wins.length?wins:["Naya hafta, naya mauka: record karna shuru karo."]).slice(0,3);
const plan=["Din 1: Raat ko kal ka 3-point plan likho aur bedtime alarm lagao.",`Din 2: ${t.study_total_h<sg?"Do Pomodoro (25 min) subah, ek shaam ko.":"Ek mushkil topic par 1 ghanta do."}`,`Din 3: ${t.gym_sessions<3?"Workout (30 min bhi chalega).":"Light walk ya stretching."}`,`Din 4: ${ex?`${ex.subject} (exam ${ex.in_days} din me): ek purana paper try karo.`:"Hafte ka syllabus/topic review karo."}`,`Din 5: ${t.water_goal_days<5?"Paani ka target poora karo, har glass tick.":"Ek nayi healthy meal try karo."}`,"Din 6: Workout/walk + habits ka full tick karne ki koshish.","Din 7: Hafte ka review: kya chala, kya nahi, agle hafte ka ek goal."];
return`## Is hafte ka verdict\n${verdict}\n## 3 wins\n${wn.map(x=>"- "+x).join("\n")}\n## 3 sudhar\n${fx.map(x=>"- "+x).join("\n")}\n## Agle 7 din ka plan\n${plan.map(x=>"- "+x).join("\n")}\n## Ek chhoti aadat\nRaat ko sone se pehle kal ka sabse zaroori ek kaam likh lo.`}

// ---- safe markdown-lite renderer (pehle escape, phir formatting)
const md=t=>{let h="",ul=false;for(const raw of String(t).split("\n")){const l=esc(raw).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>");
const li=l.match(/^\s*(?:[-*•]|\d+\.)\s+(.*)$/);if(li){if(!ul){h+="<ul>";ul=true}h+=`<li>${li[1]}</li>`;continue}if(ul){h+="</ul>";ul=false}
const hd=l.match(/^#{1,4}\s+(.*)$/);if(hd)h+=`<h4>${hd[1]}</h4>`;else if(l.trim())h+=`<p>${l}</p>`}return h+(ul?"</ul>":"")};

const wkId=()=>"wk-"+monday();
const plans=()=>[...(data._wk||[])].sort((a,b)=>(b.at||0)-(a.at||0));
function savePlan(text,src){const id=wkId(),a=(data._wk??=[]),ex=a.find(x=>x.id===id),rec={id,week:monday(),text,at:Date.now(),src};ex?Object.assign(ex,rec):a.push(rec);if(a.length>10){a.sort((x,y)=>(y.at||0)-(x.at||0));data._wk=a.slice(0,10)}save("Plan save ho gaya ✓")}
async function askAI(){if(busy)return;const t=await token();if(!t)return toast("AI ke liye pehle Profile me login karo");
const ctx=weekSummary(incMoney);busy=true;render();
try{const r=await fetch(SUPABASE_URL+"/functions/v1/ai-coach",{method:"POST",headers:hdr(t),body:JSON.stringify({kind:"weekly",question:"Is hafte ka improvement plan banao",context:ctx})}),j=await r.json().catch(()=>({}));
busy=false;if(r.ok&&j.answer)savePlan(j.answer,"ai");else{render();toast(j.answer||"AI abhi available nahi hai, offline plan try karo")}}
catch{busy=false;render();toast("Server se baat nahi ho paayi. Offline plan try karo.")}}

views.coach=()=>{const s=weekSummary(incMoney),t=s.this_week,p=s.prev_week,all=plans(),cur=all.find(x=>x.id===wkId()),old=all.filter(x=>x!==cur).slice(0,3),on=cloudOn()&&ss();
const kp=[["Score",t.score+"%",t.score-(p.score||0),"pt"],["Neend",t.sleep_avg_h+"h",t.sleep_avg_h-p.sleep_avg_h,"h"],["Padhai",t.study_total_h+"h",t.study_total_h-p.study_total_h,"h"],["Workout",t.gym_sessions,t.gym_sessions-p.gym_sessions,""],["Paani",t.water_goal_days+"/7",t.water_goal_days-p.water_goal_days,""],["Habits",t.habits_pct==null?"—":t.habits_pct+"%",t.habits_pct==null?0:t.habits_pct-(p.habits_pct||0),"%"]];
return`<section class="card cta"><div><h3>${I("spark",18)} AI Weekly Coach</h3><p class="mute">Pichhle 7 din (${s.period}) ka summary AI ko do aur personal improvement plan lo.</p></div></section>
<section class="card"><h3>Is hafte ka summary</h3><div class="kpis">${kp.map(([l,v,d,u])=>`<div class="kpi"><span>${l}</span><b>${v}</b><small class="${d>0?"okc":d<0?"badc":"mute"}">${d>0?"▲":d<0?"▼":"•"} ${d?Math.abs(+d.toFixed(1))+u:"same"}</small></div>`).join("")}</div>
<label class="rt"><input type="checkbox" id="cmoney" ${incMoney?"checked":""}> Kharche ka summary bhi AI ko bhejo (sirf totals)</label>
<details class="unit"><summary>AI ko jo data jayega (dekho)</summary><pre class="pre">${esc(JSON.stringify(s,null,1))}</pre></details>
<div class="chips"><button class="go" data-coach="ai" ${busy?"disabled":""}>${busy?"AI soch raha hai…":"✨ AI se plan banao"}</button><button data-coach="local">Offline plan (bina AI)</button></div>
${!on?'<p class="mute">AI plan ke liye Profile me login chahiye (README ka AI step). Offline plan bina login chalta hai.</p>':!aiOK()?'<p class="mute">AI plan se pehle <button class="lnk" data-coach="consent">sehmati</button> chahiye.</p>':""}</section>
${cur?`<section class="card plan"><div class="row"><h3>Is hafte ka plan</h3><span class="chip ${cur.src==="ai"?"ok":""}">${cur.src==="ai"?"AI":"Offline"} · ${new Date(cur.at).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</span></div><div class="md">${md(cur.text)}</div></section>`:'<section class="card"><p class="mute">Is hafte ka plan abhi nahi bana. Upar se banao.</p></section>'}
${old.length?`<section class="card"><h3>Pichhle plans</h3>${old.map(o=>`<details class="unit"><summary><span>Week ${esc(o.week)}</span><span class="mute">${o.src==="ai"?"AI":"Offline"}</span></summary><div class="md">${md(o.text)}</div></details>`).join("")}</section>`:""}`};
document.addEventListener("click",e=>{const b=e.target.closest("button");const c=b?.dataset.coach;if(!c)return;
if(c==="local")savePlan(localPlan(weekSummary(false)),"local");
if(c==="ai"){if(!(cloudOn()&&ss()))return toast("Pehle Profile me login karo");if(!aiOK()){page="ai";render();return toast("Pehle sehmati do")}askAI()}
if(c==="consent"){page="ai";render()}});
document.addEventListener("change",e=>{if(e.target.id==="cmoney"){incMoney=e.target.checked;render()}});
GD.coach={weekSummary,localPlan,md};
})();
