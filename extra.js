// naam|hindi|emoji|aliases|kcal|protein g|price ₹ (1 serving, andaaza; apne area ke hisaab se badlo)
const LIST=`Roti|रोटी|🫓|chapati,chapatti,phulka,rioti,rotti,चपाती|100|3|3
Chawal|चावल|🍚|rice,bhat,भात|200|4|8
Dal|दाल|🥣|daal|150|9|12
Sabzi|सब्ज़ी|🥘|sabji,subji,सब्जी|130|3|15
Paneer 100g|पनीर|🧀|paneer|265|18|40
Doodh|दूध|🥛|milk|150|8|14
Dahi|दही|🥄|curd|100|5|10
Anda|अंडा|🥚|egg,ande,अंडे|78|6|8
Kela|केला|🍌|banana,kele,केले|105|1|6
Seb|सेब|🍎|apple|95|0.5|20
Chana|चना|🫘|roasted chana,chane,चने|120|6|8
Soya|सोया|🌱|soya chunks,soyabean|105|15|8
Rajma|राजमा|🫘|rajmah|210|10|18
Chole|छोले|🍲|chhole|230|10|18
Paratha|पराठा|🫓|parantha,पराँठा|220|5|15
Poha|पोहा|🍛|pohe|250|5|15
Idli|इडली|⚪|idly|60|2|7
Dosa|डोसा|🥞|dosha|170|4|25
Chai|चाय|☕|tea|60|2|10
Moongfali|मूंगफली|🥜|peanut,peanuts|170|8|6
Samosa|समोसा|🥟|samose|260|5|12
Khichdi|खिचड़ी|🍲|khichri|250|8|20
Chicken 100g|चिकन|🍗|chicken|200|25|40`.split("\n").map(l=>{const[n,h,e,a,k,pr,p]=l.split("|");return{n,h,e,k:+k,pr:+pr,p:+p,keys:[n.toLowerCase().replace(" 100g",""),h,...a.split(",")]}});
const NUM={ek:1,do:2,teen:3,char:4,paanch:5,aadha:.5,"एक":1,"दो":2,"तीन":3,"चार":4,"पांच":5,"आधा":.5};
function estimate(text){const parts=text.toLowerCase().replace(/[०-९]/g,d=>"०१२३४५६७८९".indexOf(d)).replace(/\s+(aur|and|और)\s+/g,",").replace(/\s+(?=\d)/g,",").split(/[,;+\n]/).map(s=>s.trim()).filter(Boolean);let k=0,pr=0,p=0;
for(const s of parts){const m=s.match(/^(\d+(?:\.\d+)?|(?:ek|do|teen|char|paanch|aadha|एक|दो|तीन|चार|पांच|आधा)(?=\s))?\s*(.*)$/);const q=m[1]?(NUM[m[1]]??+m[1]):1,name=m[2].replace(/^(katori|bowl|plate|glass|cup|piece|pieces|कटोरी|गिलास|प्लेट)\s+/,"").trim();
const f=LIST.find(f=>f.keys.some(x=>name===x||name===x+"s"));if(!f)return null;k+=q*f.k;pr+=q*f.pr;p+=q*f.p}
return parts.length?{k:Math.round(k),pr:Math.round(pr*10)/10,p:Math.round(p)}:null}
const me=()=>({name:"",age:21,sex:"m",ht:"",wt:"",act:1.4,...data._me});
function need(){const m=me(),f=m.sex==="f";if(m.ht&&m.wt&&m.age>=18)return{k:Math.round((10*m.wt+6.25*m.ht-5*m.age+(f?-161:5))*m.act),pr:Math.round(.83*m.wt),how:"aapki umar, height, weight se (Mifflin-St Jeor)"};return{k:f?1660:2110,pr:f?46:54,how:"ICMR-NIN 2020 reference (halka kaam), height/weight bharo"}}
let protein=k=>Math.round(sum(day(k).meals,m=>estimate(m.food)?.pr));
function body(k=page==="gym"?sel:TODAY){const hit=new Set((day(k).gym||[]).flatMap(w=>w.muscles||[w.muscle]));
const p={Shoulders:"M32 44h20v14H32zM88 44h20v14H88z",Chest:"M54 44h32v28H54z",Arms:"M30 60h15v52H30zM95 60h15v52H95z",Back:"M47 62h6v46h-6zM87 62h6v46h-6z",Core:"M55 74h30v40H55z",Legs:"M54 116h15v80H54zM71 116h15v80H71z"};
return`<div class="mid"><svg class="body" viewBox="0 0 140 200"><circle cx="70" cy="25" r="15"/>${MUSCLES.map(m=>`<path class="${hit.has(m)?"hit":""}" d="${p[m]}"/>`).join("")}</svg><p class="mute">${[...hit].map(esc).join(", ")||"Is din workout nahi."}</p></div>`}
function calendar(f){const y=month.getFullYear(),m=month.getMonth();let h="SMTWTFS".split("").map(x=>`<span class="mute">${x}</span>`).join("")+"<span></span>".repeat(new Date(y,m,1).getDay());
for(let i=1;i<=new Date(y,m+1,0).getDate();i++){const k=iso(new Date(y,m,i)),v=day(k)[f],ok=f==="sleep"||f==="act"?!!v:!!v?.length;h+=`<button data-day="${k}" class="${ok?"done":k<TODAY?"miss":""} ${k===sel?"sel":""}">${i}</button>`}
return`<section class="card"><div class="row"><button data-move="-1">‹</button><h3>${month.toLocaleDateString("en-IN",{month:"long",year:"numeric"})}</h3><button data-move="1">›</button></div><div class="cal">${h}</div><p class="mute">Hara = record hai, Laal = chhoot gaya. Date dabao.</p></section>`}
function details(k){const d=day(k),r=(a,b)=>`<div class="row"><span>${a}</span><b>${b}</b></div>`,none='<p class="bad">❌ Is din ka record nahi hai.</p>';
if(page==="activity")return d.act?Object.entries(d.act).map(([p,s])=>r(esc(PAGES[p]||p),minsTxt(s))).join(""):none;
if(page==="sleep")return d.sleep?r("Soye",esc(d.sleep.startDisplay))+r("Uthe",esc(d.sleep.endDisplay))+r("Kul neend",hrs(k).toFixed(1)+"h"):none;
if(page==="diet")return d.meals?.length?d.meals.map(m=>r(esc(m.type+": "+m.food),+m.calories+" kcal")).join("")+r("Kul",`${kcal(k)} kcal, ${protein(k)}g protein`):none;
if(page==="study")return d.study?.length?d.study.map(s=>r(esc(s.subject+": "+s.topic),+s.hours+"h")).join("")+r("Kul",study(k)+"h"):none;
return d.gym?.length?d.gym.map(w=>r(esc(w.type)+(w.kcal?" · "+(+w.kcal)+" kcal 🔥":""),esc((w.muscles||[w.muscle]).join(", ")))).join("")+body(k):none}
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
if(b.dataset.day){const x=document.createElement("dialog");x.innerHTML=`<h3>${esc(b.dataset.day)}</h3>${details(b.dataset.day)}<form method="dialog"><button class="go">Band karo</button></form>`;x.onclose=()=>x.remove();document.body.append(x);x.showModal()}
if(b.dataset.add){const i=document.querySelector(`[name=food${$("meal").value}]`),n=b.dataset.add.toLowerCase().replace(" 100g",""),parts=i.value.split(",").map(s=>s.trim()).filter(Boolean),at=parts.findIndex(s=>s.replace(/^[\d.]+\s*/,"")===n);at<0?parts.push("1 "+n):parts[at]=(parseFloat(parts[at])||1)+1+" "+n;i.value=parts.join(", ");i.dispatchEvent(new Event("input",{bubbles:true}))}
if(b.dataset.mic!==undefined){const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return toast("Is browser me mic typing nahi chalti, Chrome try karo");const r=new R();r.lang="hi-IN";r.onresult=v=>{const i=document.querySelector(`[name=food${$("meal").value}]`);i.value=[i.value,v.results[0][0].transcript].filter(Boolean).join(", ");i.dispatchEvent(new Event("input",{bubbles:true}));if(!estimate(i.value))toast("Kuch naam samajh nahi aaye, theek karo")};r.onerror=()=>toast("Awaaz nahi mili");r.start();toast("🎤 Boliye: do roti, ek dal")}});
document.addEventListener("change",e=>{const k=e.target.dataset.me;if(!k)return;data._me={...me(),[k]:k==="sex"||k==="name"?e.target.value:+e.target.value||""};save("Save ho gaya")});
const oldDiet=views.diet;
views.diet=()=>{const m=me(),n=need(),opt=(k,list)=>`<select data-me="${k}">${list.map(([v,t])=>`<option value="${v}" ${v==m[k]?"selected":""}>${t}</option>`).join("")}</select>`,num=(k,t)=>`<label>${t}<input data-me="${k}" type="number" min="1" value="${m[k]}"></label>`;
return`<section class="card"><h3>👤 Aapki zaroorat / Your needs</h3><div class="form">${num("age","Umar (Age)")}<label>Gender${opt("sex",[["m","Male / पुरुष"],["f","Female / महिला"]])}</label>${num("ht","Height cm")}${num("wt","Weight kg")}<label>Kaam${opt("act",[[1.4,"Baithne wala"],[1.6,"Medium"],[1.9,"Mehnat wala"]])}</label></div>${bar("Calories",kcal(sel),n.k,"kcal")}${bar("Protein",protein(sel),n.pr,"g")}<p class="mute">${n.how}. ${m.age<18?"18 se kam umar ke liye doctor se poochho.":"Andaaza hai, medical salah nahi."}</p></section>
<section class="card"><h3>Tap karke khana jodo</h3><div class="chips"><label>Meal <select id="meal"><option>Breakfast<option>Lunch<option>Dinner<option>Snacks</select></label><button data-mic>🎤 बोलो / Speak</button></div><div class="foods">${LIST.map(f=>`<button data-add="${f.n}"><i>${f.e}</i>${f.h}<br>${f.n}<small>${f.k} kcal, ${f.pr}g, ₹${f.p}</small></button>`).join("")}</div></section>`+oldDiet()};
views.study=()=>{const all=dates().flatMap(k=>(day(k).study||[]).map(s=>({k,...s}))),g={};all.forEach(s=>(g[String(s.subject).trim().toLowerCase()]??=[]).push(s));
const rows=Object.values(g).map(a=>{const gap=Math.round((new Date(TODAY)-new Date(a.at(-1).k))/864e5),t=sum(a,s=>s.hours);return`<div class="row"><span><b>${esc(a[0].subject)}</b><br><span class="mute">${t}h, ${new Set(a.map(s=>s.k)).size} din, aakhri topic: ${esc(a.at(-1).topic)}</span></span><b class="${gap>2?"bad":""}">${gap<=0?"Aaj padha ✓":gap+" din se nahi"}</b></div>`}).join("");
return form("study",`📚 Aaj kya padha? (${esc(sel)})`,`<div class="form">${inp("subject","Subject (khud likho)",'required list="subs"')}${inp("hours","Hours",'type="number" min="0.25" max="24" step="0.25" required')}${inp("topic","Topic",'required')}${inp("note","Key points")}</div><datalist id="subs">${Object.values(g).map(a=>`<option value="${esc(a[0].subject)}">`).join("")}</datalist>`,"Save study")+`<section class="card"><h3>Subject analysis</h3>${rows||'<p class="mute">Pehla subject save karo.</p>'}</section>`+calendar("study")};
const monthDays=f=>dates().filter(k=>k.startsWith(iso(month).slice(0,7))&&(f==="sleep"?day(k).sleep:day(k)[f]?.length));
const oldSleep=views.sleep,oldGym=views.gym;
views.sleep=()=>{const a=monthDays("sleep");return`<section class="card"><h3>Is mahine ${a.length} din ki neend record</h3><p>Average ${a.length?(sum(a,hrs)/a.length).toFixed(1):0}h. Bade logon ko kam se kam 7h chahiye.</p></section>`+oldSleep()};
views.gym=()=>`<section class="card"><h3>Is mahine ${monthDays("gym").length} din gym</h3><p>${esc(sel)} ko ${day(sel).gym?.length||0} workout kiye.</p></section>`+oldGym();
setInterval(()=>{if(iso(new Date())!==TODAY)location.reload()},60000);
