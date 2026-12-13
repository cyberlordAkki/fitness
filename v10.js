// v10.js = cloud sync ka SINGLE OWNER. Push/pull sirf yahin hain (plus.js me nahi), aur sab kuch syncNow() ke lock se guzarta hai.
// ---- helpers
const GDM=GD.merge;
const validBackup=j=>{if(!j||typeof j!=="object"||Array.isArray(j)||JSON.stringify(j).length>4e6)return false;return Object.entries(j).every(([k,v])=>/^\d{4}-\d\d-\d\d$/.test(k)?(v&&typeof v==="object"&&["meals","study","gym","labels","rdone","fin"].every(f=>v[f]==null||Array.isArray(v[f]))):k[0]==="_")};
const goal=()=>({sleep:8,study:4,gym:12,...data._goals});
const uidOf=t=>JSON.parse(atob(t.split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))).sub;
const setSync=h=>{const e=$("sync");if(e)e.innerHTML=h};
const hhmm=()=>new Date().toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"});

// ---- change tracking: save() se pehle stamps/ids/tombstones lagte hain (merge.js)
let prev=GDM.clone(data);
const baseline=()=>{prev=GDM.clone(data)};
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(data))}catch{}};
const _save=save;
save=function(m){data._ts=Date.now();GDM.stamp(data,prev,data._ts);_save(m);baseline();queueSync()};
// naya data apnana (cloud merge ya restore): normalize + baseline + persist + redraw
function adopt(j,redraw=true){data=j;data._start??=TODAY;GDM.normalize(data);baseline();persist();if(redraw&&!document.activeElement?.matches?.("input,textarea,select"))render()}
const core=o=>{const{_ts,...r}=o;return GDM.canon(r)};

// ---- sync: pull -> merge -> (zaroorat ho to) push. Ek waqt me sirf ek cycle; beech me aayi request "again" se coalesce hoti hai.
let syncing=null,again=false,fails=0,qt=0,syncTimer=0;
function syncNow(){if(!cloudOn()||!ss())return Promise.resolve();if(syncing){again=true;return syncing}
  syncing=(async()=>{try{do{again=false;await cycle()}while(again)}finally{syncing=null}})();return syncing}
function queueSync(){if(!cloudOn()||!ss())return;clearTimeout(qt);qt=setTimeout(syncNow,2000)}
async function cycle(){
  const t=await token();if(!t){setSync("");return}
  setSync("☁️ Sync ho raha hai…");
  try{
    const r=await fetch(SUPABASE_URL+"/rest/v1/user_data?select=data&limit=1",{headers:hdr(t)});
    if(!r.ok)throw Error("pull "+r.status);
    const cloud=(await r.json())[0]?.data;let merged=data,needPush=true;
    if(cloud){
      if(!validBackup(cloud)){setSync("⚠️ Cloud data galat format me hai");return}
      const c=GDM.normalize(GDM.clone(cloud));merged=GDM.mergeData(data,c);
      if(core(merged)!==core(data)){adopt(merged);toast("Cloud ka data is device se mila diya ✓")}
      needPush=core(merged)!==core(c)}
    if(needPush){const p=await fetch(SUPABASE_URL+"/rest/v1/user_data?on_conflict=user_id",{method:"POST",headers:{...hdr(t),Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify({user_id:uidOf(t),data:merged,updated_at:new Date().toISOString()})});
      if(!p.ok)throw Error("push "+p.status)}
    fails=0;setSync("☁️ Sync ho gaya "+hhmm());
  }catch(e){
    if(++fails<=3){setSync("☁️ Sync retry…");setTimeout(syncNow,3000*fails)}
    else setSync('⚠️ Sync nahi hua <button data-retry>Dobara try</button>')}}
// ek hi jagah se shuru: app start, login (plus.js), online, tab wapas dikhna, 3 min ka timer. Sab syncNow() ke lock se.
function boot(){GDM.normalize(data);baseline();if(cloudOn()&&ss())syncNow()}
addEventListener("online",()=>syncNow());
document.addEventListener("visibilitychange",()=>{if(!document.hidden)syncNow()});
syncTimer=setInterval(()=>{if(!document.hidden)syncNow()},18e4);

// ---- goals, onboarding
const oP3=views.profile;views.profile=()=>oP3()+`<section class="card"><h3>🎯 Aapke goals</h3><div class="form">${[["sleep","Neend (ghante/din)"],["study","Padhai (ghante/din)"],["gym","Workout (din/mahina)"]].map(([k,l])=>`<label>${l}<input data-goal="${k}" type="number" min="1" max="${k==="gym"?31:24}" step=".5" value="${goal()[k]}"></label>`).join("")}</div></section>`+backupCard()+privacyCard();
const backupCard=()=>`<section class="card"><h3>💾 Backup</h3><p class="mute">Data sirf is browser me rehta hai (cloud login na ho to). Backup download karke rakho.</p><div class="chips"><button data-act="export">Download backup</button><label class="filebtn">Restore backup <input type="file" id="import" accept=".json"></label></div><p class="mute">Cloud login ho to restore ke baad cloud ke naye records bhi merge ho jaate hain.</p></section>`;
let obSkip=false;
function onboard(){if(me().done||obSkip||document.querySelector("#ob"))return;const x=document.createElement("dialog");x.innerHTML=`<h3>Swagat hai 👋</h3><form id="ob"><div class="form"><label>Aapka naam<input name="name" required maxlength="40"></label><label>Umar<input name="age" type="number" min="10" max="99" value="21" required></label><label>Gender<select name="sex"><option value="m">Male<option value="f">Female</select></label><label>Height cm<input name="ht" type="number"></label><label>Weight kg<input name="wt" type="number"></label><label>Neend goal (h)<input name="sleep" type="number" value="8" step=".5"></label><label>Padhai goal (h)<input name="study" type="number" value="4" step=".5"></label><label>Workout/mahina<input name="gym" type="number" value="12"></label></div><p class="mute">Ye jaankari sirf aapke device me (login karo to aapke cloud account me) rehti hai.</p><button class="go">Shuru karein</button> <button type="button" data-obskip>Baad me</button></form>`;x.onclose=()=>x.remove();document.body.append(x);x.showModal()}

// ---- delete: LOCAL data aur CLOUD account do alag actions hain
const loggedIn=()=>cloudOn()&&!!ss();
const privacyCard=()=>`<section class="card"><h3>🔒 Privacy aur data</h3>
<div class="sub"><b>Is device ka data</b><p class="mute">Sirf is browser ka data hatata hai. ${loggedIn()?"Aap login hain, isliye cloud me copy bachi rahegi aur dobara sync par wapas aa sakti hai (isliye neeche logout ka option hai).":"Cloud account par koi asar nahi padta."}</p><button class="bad" data-wipe>Is device ka data hatao</button></div>
${loggedIn()?`<div class="sub"><b>Cloud account</b><p class="mute">Login: ${esc(ss().email)}. Account, cloud data aur books ki listings hamesha ke liye hat jaati hain. Is device ka data nahi hatta.</p><button class="bad" data-delacct>Cloud account delete karo</button></div>`:cloudOn()?'<p class="mute">Cloud account delete karne ke liye pehle login karo.</p>':""}</section>`;
function askConfirm({title,html,word="DELETE",okText,onOk}){const x=document.createElement("dialog");
  x.innerHTML=`<h3>${title}</h3>${html}<label>Confirm ke liye <b>${word}</b> likho<input class="cw" autocomplete="off"></label><div class="chips"><button class="bad cok">${okText}</button><button type="button" class="cno">Cancel</button></div>`;
  x.onclose=()=>x.remove();document.body.append(x);x.showModal();
  x.querySelector(".cno").onclick=()=>x.close();
  x.querySelector(".cok").onclick=async()=>{if(x.querySelector(".cw").value.trim()!==word)return toast("Confirm word galat hai");const ok=await onOk(x);if(ok!==false)x.close()}}
function wipeLocal(logout){clearTimeout(qt);if(logout)localStorage.removeItem(AUK);
  for(const k of[KEY,"aiok","myBooks","vol"])localStorage.removeItem(k);
  data={_start:TODAY};baseline();persist();location.reload()}
async function deleteCloudAccount(){const t=await token();
  if(!t){toast("Session khatam ho gaya, pehle dobara login karo");return false}
  try{const r=await fetch(SUPABASE_URL+"/functions/v1/delete-account",{method:"POST",headers:hdr(t)});
    if(r.status===404){toast("delete-account function deploy nahi hai (README dekho)");return false}
    if(!r.ok)throw Error(r.status);
    localStorage.removeItem(AUK);clearTimeout(qt);setSync("");render();toast("Cloud account delete ho gaya. Is device ka data yahin bacha hai.");return true}
  catch{toast("Account delete nahi ho paya, baad me try karo");return false}}

// ---- AI consent (v2: habits, syllabus aur optional kharcha summary bhi jaate hain)
const AIV="2",aiOK=()=>localStorage.getItem("aiok")===AIV;
const aiConsent=()=>`<section class="card"><h3>🤖 AI: pehle sehmati</h3><p>Sawal ya weekly plan maangne par aapka summary (umar, gender, height, weight, calories, neend, padhai, workout, paani, habits, syllabus progress, exam ke subject; aur sirf agar aap tick karo to kharche ke totals) Anthropic ki AI service ko bheja jaata hai. Weekly Coach page par bhejne se pehle poora data aapko dikhta hai.</p><label class="rt"><input type="checkbox" id="aic"> Main is data ko AI ko bhejne ke liye sehmat hoon.</label><button class="go" data-aiok>Aage badho</button></section>`;
const oA=views.ai;views.ai=()=>aiOK()?oA():aiConsent();

// ---- weekly report (graphs page par)
const span=o=>Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-o-i);return iso(d)}),avg=(a,f)=>{const v=a.map(f).filter(x=>x>0);return v.length?sum(v,x=>x)/v.length:0};
const wstat=o=>{const s=span(o);return{sleep:avg(s,hrs),kcal:avg(s,kcal),study:sum(s,k=>study(k)),gym:sum(s,k=>day(k).gym?.length),water:s.filter(k=>(day(k).water||0)>=waterGoal()).length}};
function weekCard(){const a=wstat(0),b=wstat(7),g=goal(),ar=(x,y)=>x>y?"▲":x<y?"▼":"•",row=(l,x,y,u)=>`<div class="row"><span>${l}</span><b>${+x.toFixed(1)}${u} <span class="mute">${ar(x,y)} pichhle hafte ${+y.toFixed(1)}${u}</span></b></div>`,tips=[];
if(a.study<g.study*7*.7)tips.push(`Padhai target se kam hai. Roz ${Math.ceil((g.study*7-a.study)/7*60)} min badhao, ya Pomodoro se shuru karo.`);if(a.sleep&&a.sleep<7)tips.push("Neend 7 ghante se kam hai. Sone ka time 30 min jaldi karo.");if(a.water<4)tips.push("Paani sirf "+a.water+" din target tak pahuncha. Bottle saath rakho.");if(a.gym<3)tips.push("Is hafte "+a.gym+" workout hue. Kam se kam 3 din ka lakshya rakho.");
return`<section class="card"><h3>📅 Hafte ki report (pichhle 7 din vs usse pehle ke 7)</h3>${row("Neend (avg)",a.sleep,b.sleep,"h")}${row("Calories (avg)",a.kcal,b.kcal,"")}${row("Padhai (kul)",a.study,b.study,"h")}${row("Workout",a.gym,b.gym,"")}${row("Paani target wale din",a.water,b.water,"")}<h3 style="margin-top:14px">💡 Salah</h3>${tips.map(t=>`<p>${t}</p>`).join("")||"<p>Is hafte sab theek chal raha hai. Aise hi chalte raho.</p>"}</section>`}
const oG3=views.graphs;views.graphs=()=>weekCard()+oG3();

// ---- labels: edit + delete
function labelBox(k){return`<div id="labels"><h3>🏷️ Label</h3>${marks(k).map((l,i)=>`<div class="sub"><b>${esc(l.title)}</b><p style="white-space:pre-wrap">${esc(l.text)}</p><button data-ledit="${i}" data-k="${k}">Edit</button> <button data-unlabel="${i}" data-k="${k}">Hatao</button></div>`).join("")}<form id="lab2"><input type="hidden" name="idx" value=""><input type="hidden" name="old" value="${k}"><label>Date<input name="k" type="date" value="${k}" required></label><label>Naam<input name="title" required maxlength="60"><button type="button" class="mic" data-voice aria-label="Bolkar likho">🎤</button></label><label>Poori detail<textarea name="text" rows="3" maxlength="500"></textarea></label><button class="go">Save label</button></form></div>`}
// ---- events
document.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
if(d.retry!==undefined){fails=0;syncNow()}
if(d.obskip!==undefined){obSkip=true;b.closest("dialog").close()}
if(d.aiok!==undefined){if(!$("aic").checked)return toast("Pehle checkbox tick karo");localStorage.setItem("aiok",AIV);render()}
if(d.ledit!==undefined){const l=marks(d.k)[+d.ledit],f=$("lab2");f.idx.value=d.ledit;f.old.value=d.k;f.title.value=l.title;f.text.value=l.text;f.title.focus()}
if(d.delday){if(!confirm("Is din ka ye record hatana hai?"))return;data[d.k][d.delday]=d.delday==="sleep"?null:[];save("Hata diya");b.closest("dialog").close()}
if(d.wipe!==undefined)askConfirm({title:"Is device ka data hatao",html:`<p>Is browser ka saara data (records, goals, profile) hat jayega. Ye wapas nahi aayega${loggedIn()?", jab tak cloud me copy hai aur aap login rahenge":""}.</p>${loggedIn()?'<label class="rt"><input type="checkbox" class="lo" checked> Is device se logout bhi karo (warna sync se data wapas aa jayega)</label>':""}`,okText:"Data hatao",onOk:x=>{wipeLocal(!!x.querySelector(".lo")?.checked)}});
if(d.delacct!==undefined){if(!loggedIn())return toast("Cloud account delete karne ke liye pehle login karo");
  askConfirm({title:"Cloud account delete",html:`<p>Account <b>${esc(ss().email)}</b>, uska cloud data aur books ki listings hamesha ke liye hat jayengi. Is device ka data nahi hatega.</p>`,okText:"Account delete karo",onOk:()=>deleteCloudAccount()})}
if(d.day){const f={sleep:"sleep",diet:"meals",study:"study",gym:"gym"}[page];const dl=document.querySelector("dialog");if(f&&dl&&day(d.day)[f]?.length!==0&&day(d.day)[f])dl.querySelector("h3").insertAdjacentHTML("afterend",`<button data-delday="${f}" data-k="${d.day}" class="bad">🗑 Is din ka ${f==="meals"?"khana":"record"} hatao</button>`)}});
document.addEventListener("change",e=>{const t=e.target;if(t.dataset.goal){data._goals={...goal(),[t.dataset.goal]:Math.max(1,+t.value||1)};save("Goal set ho gaya")}});
document.addEventListener("submit",e=>{const id=e.target.id,F=Object.fromEntries(new FormData(e.target));
if(id==="ob"){e.preventDefault();data._me={...me(),name:F.name.trim(),age:+F.age,sex:F.sex,ht:+F.ht||"",wt:+F.wt||"",done:1};data._goals={sleep:+F.sleep||8,study:+F.study||4,gym:+F.gym||12};e.target.closest("dialog").close();save("Setup ho gaya ✓")}
if(id==="lab2"){e.preventDefault();if(F.idx!==""){marks(F.old).splice(+F.idx,1)}((data[F.k]??={}).labels??=[]).push({title:F.title.trim(),text:F.text.trim()});save("Label save ho gaya");redraw(F.k)}});
document.addEventListener("change",async e=>{const t=e.target;if(t.id==="import"&&t.files[0]){e.stopImmediatePropagation();try{const j=JSON.parse(await t.files[0].text());if(!validBackup(j))throw 0;if(!confirm("Abhi ka saara data is backup se badal jayega. Pakka?"))return;adopt(j,false);save("Backup restore ho gaya")}catch{toast("Ye valid backup file nahi hai")}}},true);
const _r4=render;render=function(){_r4();document.querySelectorAll(".cal [data-day]").forEach(b=>b.setAttribute("aria-label",b.dataset.day));document.querySelectorAll(".mic").forEach(b=>b.setAttribute("aria-label","Bolkar likho"));onboard()};
