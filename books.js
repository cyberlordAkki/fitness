let books=[],spot=null,here=null,find="",map,pins,picked;
const live=()=>SUPABASE_URL&&SUPABASE_KEY;
const api=async(path,opt={})=>{const r=await fetch(SUPABASE_URL+"/rest/v1/"+path,{...opt,headers:{apikey:SUPABASE_KEY,Authorization:"Bearer "+((await token())||SUPABASE_KEY),"Content-Type":"application/json",Prefer:"return=minimal"}});if(!r.ok)throw Error(r.status);return opt.method?r:r.json()};
const mine=()=>{try{return JSON.parse(localStorage.getItem("myBooks"))||{}}catch{return{}}};
const km=b=>{const R=Math.PI/180,a=Math.sin((b.lat-here[0])*R/2)**2+Math.cos(here[0]*R)*Math.cos(b.lat*R)*Math.sin((b.lng-here[1])*R/2)**2;return 12742*Math.asin(Math.sqrt(a))};
views.books=()=>`${live()?"":'<p class="card bad">Book bazaar abhi band hai: config.js me Supabase URL aur key daalo (README). Tab tak koi listing nahi dikhegi.</p>'}
<section class="card"><label>🔍 Book ka naam likho<input id="find" value="${esc(find)}" placeholder="Engineering Maths"></label><div id="map"></div><button data-book="near">📍 Mere paas wale pehle dikhao (optional)</button></section>
<section class="card"><h3>Kaun, kahan, kitne me</h3><div id="list">Loading...</div></section>
<details class="card" id="add"><summary>➕ Apni book rent ya sale par lagao</summary><form id="sell"><div class="form">${inp("title","Book name",'required maxlength="80"')}<label>Type<select name="kind"><option>Rent<option>Sale</select></label>${inp("price","Price ₹ (rent: per month)",'type="number" min="0" max="100000" required')}${inp("seller","Aapka naam",'required maxlength="40"')}${inp("phone","WhatsApp number",'pattern="[6-9][0-9]{9}" required')}${inp("area","Area / sheher",'required maxlength="60" placeholder="Dadri bus stand ke paas"')}</div><p class="mute">Upar map par us area ko tap karo. Jagah lagbhag 1 km ke dayre me dikhegi. Aapka number sirf login kiye hue log dekh paate hain.</p><button class="go">List karo</button></form></details>`;
async function initBooks(){
if(window.L){map?.remove();map=L.map("map").setView(here||[22.5,79],here?12:4);const f=location.protocol==="file:";L.tileLayer(f?"https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}":"https://tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:f?"Tiles © Esri":"© OpenStreetMap contributors",referrerPolicy:"strict-origin-when-cross-origin"}).addTo(map);pins=L.layerGroup().addTo(map);picked=null;
map.on("click",e=>{if(!$("add").open)return;spot=[+e.latlng.lat.toFixed(2),+e.latlng.lng.toFixed(2)];picked?.remove();picked=L.circleMarker(spot,{color:"#e0564f",radius:10}).addTo(map).bindPopup("Aapki book yahan dikhegi").openPopup()});setTimeout(()=>map.invalidateSize(),200)}else $("map").textContent="Map load nahi hua. Internet check karo.";
try{books=live()?await api(`books?select=id,user_id,title,kind,price,seller,area,lat,lng${ss()?",phone":""}&order=id.desc&limit=500`):[]}catch{books=[];toast("Listings load nahi hui")}
drawBooks()}
function drawBooks(){if(!$("list"))return;pins?.clearLayers();const uid=ss()?.uid,q=find.trim().toLowerCase();
const a=books.filter(b=>String(b.title).toLowerCase().includes(q));if(here)a.sort((x,y)=>km(x)-km(y));
$("list").innerHTML=a.map(b=>{const wa=b.phone?`https://wa.me/91${String(b.phone).replace(/\D/g,"")}?text=${encodeURIComponent("Hi, mujhe '"+b.title+"' book chahiye")}`:"";
const html=`<b>${esc(b.title)}</b><br>📍 ${esc(b.area)}${here?` (${km(b).toFixed(1)} km)`:""}<br>${esc(b.seller)}, ${b.kind==="Rent"?"kiraya":"bechna"}: <b>₹${+b.price}${b.kind==="Rent"?"/month":""}</b><br>${wa?`<a href="${wa}" target="_blank" rel="noopener">WhatsApp karo</a>`:"<i>Number dekhne ke liye Profile me login karo</i>"}`;
if(pins)L.circleMarker([+b.lat,+b.lng],{color:b.kind==="Rent"?"#0f8a6a":"#b8863b",radius:9}).addTo(pins).bindPopup(html);
return`<div class="row"><span>${html}</span>${uid&&b.user_id===uid?`<button data-book="del" data-id="${+b.id}">Hatao</button>`:""}</div>`}).join("")||`<p class="mute">${q?"Is naam ki koi book abhi list nahi hai.":"Abhi koi book list nahi hai."}</p>`;
if(map&&q&&a.length)map.fitBounds(a.map(b=>[+b.lat,+b.lng]),{maxZoom:13,padding:[30,30]})}
document.addEventListener("input",e=>{if(e.target.id==="find"){find=e.target.value;drawBooks()}});
document.addEventListener("click",async e=>{const b=e.target.closest("[data-book]");if(!b)return;
if(b.dataset.book==="near"){navigator.geolocation?.getCurrentPosition(p=>{here=[p.coords.latitude,p.coords.longitude];map?.setView(here,12);drawBooks()},()=>toast("Location permission nahi mili"));return}
const id=+b.dataset.id;if(!confirm("Listing hatani hai?"))return;
try{await api("books?id=eq."+id,{method:"DELETE"});books=books.filter(x=>x.id!==id);drawBooks()}catch{toast("Hata nahi paya")}});
document.addEventListener("submit",async e=>{if(e.target.id!=="sell")return;e.preventDefault();if(!live())return toast("Pehle README wala database setup karo");if(!spot)return toast("Map par area tap karo");
if(!ss())return toast("Listing lagane ke liye Profile me login karo");const f=Object.fromEntries(new FormData(e.target));
try{await api("books",{method:"POST",body:JSON.stringify({...f,price:+f.price,lat:spot[0],lng:spot[1]})});spot=null;render();toast("Book list ho gayi")}catch{toast("Save nahi hua, setup check karo")}});
