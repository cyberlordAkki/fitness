// App shell: icons, sidebar, topbar, search, theme switch, mobile nav.
(()=>{
const P=(d)=>`<path d="${d}"/>`;
const IC={
home:P("M3 10.5 12 3l9 7.5")+P("M5 9.5V20h5v-6h4v6h5V9.5"),
moon:P("M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"),
food:P("M7 3v8a2 2 0 0 0 4 0V3M9 3v18")+P("M17 3c-2.2 1.6-3 4.2-3 7h3v11"),
book:P("M4 19.5V5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2z")+P("M4 19.5a2 2 0 0 0 2 2h13"),
gym:P("M6 7v10M3 9.5v5M18 7v10M21 9.5v5M6 12h12"),
target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
list:P("M9 6h12M9 12h12M9 18h12")+P("m3 6 1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17"),
wallet:P("M3 7a2 2 0 0 1 2-2h13v4")+P("M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2z")+'<circle cx="16.5" cy="14.5" r="1"/>',
spark:P("M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z")+P("M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"),
chat:P("M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-5.4A8 8 0 1 1 21 12z"),
report:P("M5 3h14v18H5z")+P("M9 17v-4M12 17V8M15 17v-6"),
chart:P("M3 3v18h18")+P("m7 15 4-5 3 3 5-7"),
clock:'<circle cx="12" cy="12" r="9"/>'+P("M12 7v5l3 2"),
cal:'<rect x="3" y="5" width="18" height="16" rx="2"/>'+P("M3 10h18M8 3v4M16 3v4"),
repeat:P("M17 2l3 3-3 3")+P("M4 11V9a4 4 0 0 1 4-4h12")+P("M7 22l-3-3 3-3")+P("M20 13v2a4 4 0 0 1-4 4H4"),
music:P("M9 18V5l11-2v13")+'<circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
user:'<circle cx="12" cy="8" r="4"/>'+P("M4 21a8 8 0 0 1 16 0"),
books:P("M2 5h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z")+P("M22 5h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"),
more:'<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
search:'<circle cx="11" cy="11" r="7"/>'+P("m20 20-3.5-3.5"),
chevR:P("m9 6 6 6-6 6"),chevL:P("m15 6-6 6 6 6"),plus:P("M12 5v14M5 12h14"),x:P("M6 6l12 12M18 6 6 18"),
check:P("m5 12.5 4.5 4.5L19 7.5"),flame:P("M12 3c1 3.2 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.2 2-4 0 2 1 3 2 3 0-3-1-6 1-9z"),
drop:P("M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"),tag:P("M3 12V3h9l9 9-9 9z")+'<circle cx="7.5" cy="7.5" r="1.2"/>',
down:P("M12 3v12m0 0 4-4m-4 4-4-4M4 21h16"),award:'<circle cx="12" cy="9" r="6"/>'+P("m8.5 14-1.5 8 5-3 5 3-1.5-8"),
trash:P("M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"),cloud:P("M7 18a4.5 4.5 0 1 1 .9-8.9A6 6 0 0 1 19.5 11 3.5 3.5 0 0 1 19 18z"),
trend:P("m3 17 6-6 4 4 8-8")+P("M15 7h6v6"),pie:P("M21 12A9 9 0 1 1 12 3v9z")+P("M15 3.5A9 9 0 0 1 20.5 9H15z"),
dot:'<circle cx="12" cy="12" r="3"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
sun:'<circle cx="12" cy="12" r="4"/>'+P("M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4")};
GD.I=(n,s=18)=>`<svg class="i" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]||IC.dot}</svg>`;
const I=GD.I;
Object.assign(PAGES,{habits:"🎯 Habits",money:"💰 Money",syllabus:"📚 Syllabus",report:"📊 Monthly Report",coach:"✨ AI Weekly Coach",ai:"🤖 AI Chat",exam:"📝 Exam Planner"});
const ICON={home:"home",sleep:"moon",diet:"food",study:"book",gym:"gym",habits:"target",money:"wallet",syllabus:"list",exam:"cal",routine:"repeat",music:"music",graphs:"chart",report:"report",coach:"spark",ai:"chat",activity:"clock",books:"books",profile:"user"};
GD.ICON=ICON;
const NAV=[["Main",["home"]],["Track",["sleep","diet","study","gym","habits","money"]],["Plan",["syllabus","exam","routine","music"]],["Insights",["graphs","report","coach","ai","activity","books"]],["Account",["profile"]]];
const PRI=["home","diet","study","gym","habits"];
const label=p=>p==="home"?"Overview":pageName(p);
const initial=()=>(me().name||"D").trim().charAt(0).toUpperCase();
GD.initial=initial;

window.buildNav=function(){
const item=p=>`<button data-page="${p}" class="ni${p===page?" on":""}${PRI.includes(p)?" pri":""}">${I(ICON[p])}<span class="nt">${esc(label(p))}</span></button>`;
$("nav").innerHTML=`<div class="brand"><span class="logo">${I("trend",20)}</span><b>Growth</b></div>
<div class="uchip"><span class="av">${esc(initial())}</span><span><b>${esc(me().name||"Dost")}</b><small>Personal Growth</small></span></div>
${NAV.map(([g,ps])=>`<div class="ng">${g}</div>`+ps.map(item).join("")).join("")}
<button data-more class="ni more">${I("more")}<span class="nt">More</span></button>
<div class="upg"><div class="ugi">${I("down",20)}</div><b>Backup rakho</b><small>Data aapke browser me hai. Download karke safe rakho.</small><button class="go" data-act="export">Download backup</button></div>`};

window.buildTop=function(){
const c=$("crumb");if(c)c.textContent=label(page);
const dark=document.documentElement.dataset.theme!=="light",sw=$("themesw");
if(sw)sw.checked=!dark;const l=$("swlabel");if(l)l.textContent=dark?"Switch to light":"Switch to dark"};

// ---- page search (topbar)
const gs=$("gs"),gsr=$("gsr");
gs.addEventListener("input",()=>{const q=gs.value.trim().toLowerCase();if(!q){gsr.hidden=true;return}
const m=Object.keys(PAGES).filter(p=>label(p).toLowerCase().includes(q));
gsr.innerHTML=m.map(p=>`<button data-page="${p}">${I(ICON[p]||"dot",16)} ${esc(label(p))}</button>`).join("")||'<p class="mute" style="padding:10px 12px">Koi page nahi mila</p>';gsr.hidden=false});
gs.addEventListener("keydown",e=>{if(e.key==="Enter")gsr.querySelector("button")?.click();if(e.key==="Escape"){gs.value="";gsr.hidden=true;gs.blur()}});
document.addEventListener("click",e=>{if(e.target.closest("#gsr button")){gs.value="";gsr.hidden=true}else if(!e.target.closest(".gsearch"))gsr.hidden=true});
document.addEventListener("keydown",e=>{if(e.key==="/"&&!/input|textarea|select/i.test(document.activeElement?.tagName||"")){e.preventDefault();gs.focus()}});
$("themesw").addEventListener("change",e=>{setTheme(e.target.checked?"light":"dark");render()});

// ---- mobile "More" menu
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
if(b.dataset.more!==undefined){const x=document.createElement("dialog");x.className="menu";
x.innerHTML=`<h3>Menu</h3>${NAV.slice(1).map(([g,ps])=>`<div class="ng">${g}</div><div class="mp">${ps.map(p=>`<button data-page="${p}">${I(ICON[p],18)}<span>${esc(label(p))}</span></button>`).join("")}</div>`).join("")}<form method="dialog"><button>Band karo</button></form>`;
x.onclose=()=>x.remove();document.body.append(x);x.showModal()}
else if(b.dataset.page)b.closest("dialog")?.close()});
})();
