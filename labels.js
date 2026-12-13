const marks=k=>day(k).labels||[];
const labelList=()=>{const a=dates().filter(k=>k>=TODAY&&marks(k).length).slice(0,8);return`<section class="card"><h3>🏷️ Important cheezein</h3>${a.flatMap(k=>marks(k).map(l=>`<button class="tagrow" data-label="${k}">🏷️ ${esc(l.title)}<small>${k}${k===TODAY?" (aaj)":""}</small></button>`)).join("")||'<p class="mute">Koi aane wala label nahi.</p>'}<button data-label="${TODAY}">+ Naya label</button></section>`};
function labelBox(k){return`<div id="labels"><h3>🏷️ Label</h3>${marks(k).map((l,i)=>`<div class="sub"><b>${esc(l.title)}</b><p style="white-space:pre-wrap">${esc(l.text)}</p><button data-unlabel="${i}" data-k="${k}">Hatao</button></div>`).join("")}<form id="lab"><label>Date<input name="k" type="date" value="${k}" required></label><label>Naam<input name="title" required maxlength="60" placeholder="Exam form last date"><button type="button" class="mic" data-voice>🎤</button></label><label>Poori detail<textarea name="text" rows="3"></textarea></label><button class="go">Label lagao</button></form></div>`}
const oldCal=calendar;
calendar=f=>oldCal(f).replace(/(<button data-day="([\d-]+)"[^>]*>)(\d+)<\/button>/g,(m,open,k,n)=>`${open}${n}${marks(k).length?" 🏷️":""}</button>`)+labelList();
const redraw=k=>{const x=$("labels");if(x)x.outerHTML=labelBox(k)};
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
if(d.day)document.querySelector("dialog")?.insertAdjacentHTML("beforeend",labelBox(d.day));
if(d.label){const x=document.createElement("dialog");x.innerHTML=`<form method="dialog"><button>✕ Band karo</button></form>`+labelBox(d.label);x.onclose=()=>x.remove();document.body.append(x);x.showModal()}
if(d.unlabel!==undefined&&confirm("Label hatana hai?")){data[d.k].labels.splice(+d.unlabel,1);save("Label hata diya");redraw(d.k)}});
document.addEventListener("submit",e=>{if(e.target.id!=="lab")return;e.preventDefault();const f=Object.fromEntries(new FormData(e.target));((data[f.k]??={}).labels??=[]).push({title:f.title.trim(),text:f.text.trim()});save("🏷️ Label lag gaya");redraw(f.k)});
