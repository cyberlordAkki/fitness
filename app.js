const $=id=>document.getElementById(id),KEY="sandeepGrowthFinal";
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const TODAY=iso(new Date()),esc=s=>String(s??"").replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
let data={};try{data=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
data._start??=TODAY;
let page="home",sel=TODAY,month=new Date(),query="";
const PAGES={home:"🏠 Home",sleep:"🌙 Sleep",diet:"🥗 Diet",study:"📚 Study",gym:"🏋️ Gym",books:"📖 Books"};
const pageName=p=>(PAGES[p]||p).replace(/^[^\p{L}\p{N}]+/u,"");
const MUSCLES=["Chest","Back","Shoulders","Arms","Legs","Core"];
// name:kcal:price(₹) per serving (budget planner ke liye)
const FOOD=Object.fromEntries("roti:100:3,chapati:100:3,phulka:80:3,paratha:220:12,rice:200:8,dal:150:12,rajma:210:18,chole:230:18,paneer:265:40,milk:150:14,curd:100:10,dahi:100:10,banana:105:6,apple:95:20,egg:78:7,bread:75:4,peanuts:170:10,roasted chana:120:8,soya chunks:170:10,oats:150:12,poha:250:15,upma:230:15,idli:60:6,dosa:170:25,khichdi:250:15,sabzi:130:15,potato:130:6,biryani:400:80,samosa:260:12,tea:60:10,coffee:80:15,lassi:180:20,sprouts:100:10,salad:60:10,biscuit:35:2,almonds:7:1".split(",").map(x=>{const[n,k,p]=x.split(":");return[n,{k:+k,p:+p}]}));
const day=k=>data[k]||{},sum=(a=[],f)=>a.reduce((s,x)=>s+(+f(x)||0),0);
const hrs=k=>{const s=day(k).sleep;if(!s)return 0;const t=v=>v.split(":").reduce((h,m)=>h*60+ +m,0);return(t(s.end)-t(s.start)+1440)%1440/60};
const kcal=k=>sum(day(k).meals,m=>m.calories),study=(k,sub)=>sum((day(k).study||[]).filter(x=>!sub||x.subject===sub),x=>x.hours);
const dates=()=>Object.keys(data).filter(k=>/^\d{4}-\d\d-\d\d$/.test(k)).sort();
const gymMonth=()=>sum(dates().filter(k=>k.startsWith(TODAY.slice(0,7))),k=>day(k).gym?.length);
const field={sleep:"sleep",diet:"meals",study:"study",gym:"gym"};
function toast(t){const e=$("toast");e.textContent=t;e.className="show";clearTimeout(toast.t);toast.t=setTimeout(()=>e.className="",2800)}
function save(msg){try{localStorage.setItem(KEY,JSON.stringify(data))}catch{msg="Save nahi hua: browser storage band hai"}render();if(msg)toast(msg)}
const bar=(label,v,t,u)=>`<div class="row"><span>${label}</span><b>${+v.toFixed(1)} / ${t} ${u}</b></div><div class="bar"><i style="width:${Math.min(100,v/t*100)}%"></i></div>`;
const inp=(name,label,attr="")=>`<label>${label}<input name="${name}" ${attr}></label>`;
const pick=(name,list,type="radio")=>`<div class="chips">${list.map((v,i)=>`<label><input type="${type}" name="${name}" value="${v}" ${type==="radio"&&!i?"checked":""}>${v}</label>`).join("")}</div>`;
const form=(kind,title,html,btn)=>`<form class="card" data-form="${kind}"><h3>${title}</h3>${html}<button class="go">${btn}</button></form>`;
const time=(n,l,def)=>`<div class="sub"><h3>${l}</h3>${inp(n,"Time (12-hour)",'placeholder="'+(def==="PM"?"10:30":"07:00")+'" pattern="(0?[1-9]|1[0-2]):[0-5][0-9]" required')}${pick(n+"p",def==="PM"?["PM","AM"]:["AM","PM"])}</div>`;
const views={home:()=>"",
sleep:()=>`<p class="mute">Date: ${esc(sel)}</p>`+form("sleep","Sleep record",time("start","🌙 Bedtime","PM")+time("end","☀️ Wake-up","AM"),"Save sleep")+calendar("sleep"),
diet:()=>{const spent=sum(day(sel).meals,m=>m.price);let r=Math.max(0,need().k-kcal(sel)),b=Math.max(0,(data._budget||0)-spent);
const plan=["soya chunks","roasted chana","roti","rice","banana","dal"].map(n=>{const f=FOOD[n],q=Math.max(0,Math.min(3,Math.floor(b/f.p),Math.ceil(r/f.k)));r-=q*f.k;b-=q*f.p;return q?`<div class="row"><span>${q} × ${n}</span><span>${q*f.k} kcal, ₹${q*f.p}</span></div>`:""}).join("");
return form("diet",`Meals (${esc(sel)})`,["Breakfast","Lunch","Dinner","Snacks"].map((t,i)=>`<div class="sub"><h3>${["🍳","🍛","🍽️","🍎"][i]} ${t}</h3><div class="form">${inp("food"+t,"Food items",'placeholder="2 roti, 1 bowl dal"')}${inp("cal"+t,"Calories (auto)",'type="number" min="1"')}</div></div>`).join(""),"Save meals")+`<section class="card">${bar("Calories",kcal(sel),need().k,"kcal")}<h3>💰 Budget planner</h3><label>Daily budget (₹)<input id="budget" type="number" min="0" value="${+data._budget||""}"></label><p>Kharcha ₹${spent}</p>${data._budget?plan:'<p class="mute">Budget daalo, sasta plan dikhega.</p>'}</section>`+calendar("meals")},
study:()=>{const all=dates().reverse().flatMap(k=>(day(k).study||[]).map(s=>({k,...s})));
const sub=(n,i)=>form("study",`${i} ${n}`,`<input type="hidden" name="subject" value="${n}"><div class="form">${inp("hours","Hours",'type="number" min="0.25" max="24" step="0.25" required')}${inp("topic","Aaj kya padha?",'required')}${inp("note","Key points")}</div>${bar("Target",study(sel,n),2,"h")}`,"Save "+n);
return`<p class="mute">Date: ${esc(sel)}</p>`+sub("Maths","📐")+sub("English","📖")+`<section class="card"><h3>Study history</h3>${all.slice(0,30).map(s=>`<div class="row"><span><b>${esc(s.topic)}</b><br><span class="mute">${s.k}, ${esc(s.subject)} ${esc(s.note)}</span></span><span>${+s.hours}h</span></div>`).join("")||'<p class="mute">Abhi koi topic save nahi.</p>'}</section>`+calendar("study")},
gym:()=>form("gym",`Workout (${esc(sel)})`,`<h3>Muscle groups</h3>${pick("m",MUSCLES,"checkbox")}<h3>Workout type</h3>${pick("w",["Strength Training","Weight Training","Cardio"])}`,"Save workout")+`<section class="card">${body()}</section>`+calendar("gym")};
// buildNav / buildTop shell.js me hain
function render(){buildNav();buildTop();document.body.dataset.page=page;
$("title").textContent=pageName(page);$("view").innerHTML=views[page]();if(page==="books")initBooks()}
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
if(d.page){page=d.page;sel=TODAY;month=new Date();render();scrollTo(0,0)}
if(d.day){sel=d.day;render()}
if(d.move){month=new Date(month.getFullYear(),month.getMonth()+ +d.move,1);render()}
if(d.act==="export"){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:"application/json"}));a.download=`growth-backup-${TODAY}.json`;a.click()}});
document.addEventListener("submit",e=>{const kind=e.target.dataset.form;if(!kind)return;e.preventDefault();const F=new FormData(e.target),v=n=>String(F.get(n)||"").trim(),d=data[sel]??={};
if(kind==="sleep"){const t=n=>{const[h,m]=v(n).split(":").map(Number);return String(h%12+(v(n+"p")==="PM"?12:0)).padStart(2,"0")+":"+String(m).padStart(2,"0")};d.sleep={start:t("start"),end:t("end"),startDisplay:v("start")+" "+v("startp"),endDisplay:v("end")+" "+v("endp")}}
if(kind==="diet"){const add=[];for(const type of["Breakfast","Lunch","Dinner","Snacks"]){const food=v("food"+type);if(!food)continue;const est=estimate(food),c=+v("cal"+type)||est?.k;if(!c)return toast(type+": food pehchana nahi, calories likho");add.push({type,food,calories:c,price:est?.p||0})}if(!add.length)return toast("Kam se kam ek meal likho");d.meals=(d.meals||[]).filter(m=>!add.some(a=>a.type===m.type)).concat(add)}
if(kind==="study")(d.study??=[]).push({subject:v("subject"),hours:+v("hours"),topic:v("topic"),note:v("note")});
if(kind==="gym"){const m=F.getAll("m");if(!m.length)return toast("Kam se kam ek muscle chuno");(d.gym??=[]).push({type:v("w"),muscles:m,mins:+v("mins")||45,kcal:burn(v("w"),+v("mins")||45)})}
save("Saved ✓")});
document.addEventListener("input",e=>{const n=e.target.name||"";if(n.startsWith("food"))e.target.form.elements["cal"+n.slice(4)].value=estimate(e.target.value)?.k||""});
document.addEventListener("change",e=>{const t=e.target;if(t.id==="budget"){data._budget=Math.max(0,+t.value);save("Budget saved")}});
$("date").textContent=new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"});
// boot() v10.js me hai (data normalize + cloud sync shuru)
addEventListener("DOMContentLoaded",()=>{if(typeof boot==="function")boot();render()});
if("serviceWorker"in navigator&&location.protocol!=="file:")navigator.serviceWorker.register("sw.js");
