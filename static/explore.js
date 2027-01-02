'use strict';
// Mendja's botanical illustrations use local paths and no external assets.
function garden(){
 return `<svg class="garden" viewBox="0 0 220 230" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
 <circle cx="158" cy="93" r="79" fill="#395c80"/><circle cx="158" cy="93" r="65" fill="#587b99"/>
 <circle cx="158" cy="93" r="51" fill="#ffc390"/>
 <path fill="#f2d099" d="M92 93h101l-79 4ZM141 106h75l-68 3Z"/>
 <path fill="#87b6c4" d="M50 187Q90 150 139 133T220 89V230H50"/>
 <path fill="#48879a" d="M0 206Q70 146 136 151T220 121V230H0"/>
 <path fill="#f8dfa7" d="M169 143Q100 163 156 168T121 195Q83 207 64 230H13Q35 207 105 190T136 174Q86 162 169 143"/>
 <path fill="#19374d" d="M0 194Q60 169 141 208Q200 167 220 172V230H0"/>
 <g fill="#bde8d9" transform="translate(207 215) rotate(-17)">
 <path d="M0 4Q-4-64 4-124Q2-46 4 4Z"/>
 <path d="M1-90Q-19-95-17-124Q3-119 1-90M0-57Q-27-62-33-96Q-2-90 0-57M0-20Q-38-30-45-67Q-10-60 0-20M1-36Q6-75 40-84Q35-51 1-36M0-74Q4-104 30-114Q27-85 0-74"/>
 </g><g stroke="#fff3d4" fill="none" stroke-width="2.6" stroke-linecap="round"><path d="M65 67q11-1 16 7q3-10 15-12M92 43q7 0 11 5q2-7 11-9"/></g></svg>`
}
function sqDate(d){
 const months='janar shkurt mars prill maj qershor korrik gusht shtator tetor nëntor dhjetor'.split(' ');
 return d.getDate()+' '+months[d.getMonth()];
}
const topics=[];
const series=[];
const previousTopics=categories.slice();
const archive=meditations.slice();
function installSeries(rows){
 const groups=new Map();
 for(const row of rows){
  const title=row.tag[0]+row.tag.slice(1).toLowerCase();
  if(!groups.has(row.topic))groups.set(row.topic,{id:row.topic,title,med:row.id});
  const track={...row,body:row.parts.join('\n\n'),desc:title+' · '+row.num+' / 10'};
  series.push(track);
  meditations.push(track);
  coverArt[row.id]=[(+row.num+groups.size)%6,(groups.size+Math.floor(+row.num/2))%7,row.num];
 }
 // Keep new sections discoverable before their first recording is published.
 for(const c of [
  {id:'simptomat',title:'Simptomat',intro:'Këtu do të gjesh shpjegime për ndjesitë në trup që mund të shoqërojnë ankthin dhe panikun.'},
  {id:'sistemi-nervor',title:'Sistemi nervor',intro:'Këtu do të mësosh si funksionon sistemi nervor dhe si reagon trupi ndaj stresit.'}
 ]){
  if(!groups.has(c.id))groups.set(c.id,c);
 }
 categories.splice(0,categories.length,...groups.values());
 for(const c of categories)topics.push([c.title,'/kategorite/'+c.id]);
}
function dashboard(d,pick){
 const greeting=d.getHours()<12?'Mirëmëngjes':d.getHours()<18?'Mirëdita':'Mirëmbrëma';
 const weekday=['E diel','E hënë','E martë','E mërkurë','E enjte','E premte','E shtunë'][d.getDay()];
 const {category,track,line}=pick||{line:dailyPick(d).line};
 scheduleDaily(d);
 const playable=track?.textOnly===false;
 return `<section class="lake" data-day="${localDay(d)}">
  <div class="lake-head">
   <div class="lake-brand"><svg viewBox="0 0 32 22" fill="#94efcf" aria-hidden="true"><path d="M15 20Q0 19 0 3Q16 3 15 20M17 20Q32 19 32 3Q16 3 17 20"/></svg>Mendja</div>
   <div class="eyebrow">${weekday}, ${sqDate(d)}</div>
   <h1>${greeting}!</h1>
  </div>
  <p>${esc(line)}</p>
  ${track?`<small>${esc(category.title)}</small>${playable?
   `<button class="daily-link" data-action="start" data-url="/meditimi/${esc(track.id)}">${icon('play')}${esc(track.title)}</button>`:
   `<a class="daily-link" href="/meditimi/${esc(track.id)}">${icon('book')}${esc(track.title)}</a>`}`:
   '<a class="daily-link" href="/kategorite">Shfleto kategoritë</a>'}
 </section>`;
}
const topicEmblems={
 ankthi:0,panika:1,stresi:2,meditimi:3,frymemarrja:4,gjumi:5,
 ndjenjat:6,mendimet:7,ditari:8,pohime:9,udhezuara:10,simptomat:12,'sistemi-nervor':13
};
function topicGrid(){
 return '<div class="topic-grid"><a href="/kategorite/tingujt" data-title="Tingujt e natyrës"><span>Tingujt e natyrës</span></a>'+categories.map(({id,title,med})=>
  `<a href="/kategorite/${id}" data-title="${esc(title)}${id==='simptomat'?' symptomat':''}" style="--column:${topicEmblems[id]%4};--row:${Math.floor(topicEmblems[id]/4)}"><span>${esc(title)}</span>${med?'':'<small>Së shpejti</small>'}</a>`
 ).join('')+'</div>';
}
function topicPreview(){
 return '<section class="preview"><div class="between"><h2>Kategoritë</h2><a href="/kategorite">Të gjitha</a></div>'+topicGrid()+'</section>';
}
function panicNotice(){
 return '<p class="panic-help">Për dhimbje të forta në gjoks, vështirësi të rënda në frymëmarrje ose urgjencë mjekësore, në Kosovë, në Shqipëri dhe në BE telefono <a href="tel:112">112</a> menjëherë.</p>'
}
function topicTracks(c){
 return series.filter(m=>m.topic===c?.id)
}
function menu(title,items,tab){
 const rows=items.map(([name,url])=>{
  const [,kind,id]=url.split('/');
  const list={meditimi:meditations,fjalime:speeches,frymemarrja:breaths}[kind];
  if(id&&list)return track(find(list,id),name);
  const pack=list||topicTracks(find(categories,id));
  return track(pack[0],name,url,pack.length);
 });
 shell(subhead(title,'/')+(tab==='/sos'?notice():'')+'<div class="playlist">'+rows.join('')+'</div>',tab,title)
}
function favoriteKey(m){
 const kind=m.times?'frymemarrja':meditations.includes(m)?'meditimi':'fjalime';
 return '/'+kind+'/'+m.id;
}
function favoriteButton(m){
 const key=favoriteKey(m),on=state.favorites?.includes(key)??false;
 return `<button type="button" class="favorite" data-action="favorite" data-key="${esc(key)}" aria-label="Favoritet · ${esc(m.title)}" aria-pressed="${on}">${icon('heart')}</button>`;
}
let savingFavorite=false;
async function toggleFavorite(button){
 if(savingFavorite)return;
 const key=button.dataset.key,owner=state,old=owner.favorites||[],remove=old.includes(key);
 owner.favorites=remove?old.filter(x=>x!==key):[key,...old];
 savingFavorite=true;
 const saved=await save();
 savingFavorite=false;
 if(!saved)owner.favorites=old;
 if(!saved||state!==owner)return;
 if(location.pathname==='/favoritet')favoritesPage();
 else document.querySelectorAll('.favorite').forEach(b=>{
  if(b.dataset.key===key)b.setAttribute('aria-pressed',String(!remove));
 });
 toast(remove?'U hoq nga të preferuarat.':'U shtua te të preferuarat.');
}
function favoritesPage(){
 const library=new Map([...meditations,...breaths,...speeches].map(m=>[favoriteKey(m),m]));
 const items=(state.favorites||[]).map(key=>library.get(key)).filter(Boolean);
 const empty='<div class="empty-favorites"><p>Prek zemrën pranë një teksti ose ushtrimi për ta ruajtur këtu.</p>'+linkbtn('Shfleto kategoritë','/kategorite','','arrow')+'</div>';
 shell((items.length?subhead('Favoritet','/')+playlist(items):'<h1>Favoritet</h1>'+empty),'/favoritet','Favoritet');
}
function psychologistSearch(){
 shell(back('/sos','SOS')+`<h1>Gjej një psikolog</h1>
 <section class="care-search">
 <h2>Për mbështetje jashtë urgjencave</h2>
 <label for="care-city">Qyteti</label>
 <input id="care-city" maxlength="100" placeholder="P.sh. Prishtinë ose Tiranë" autocomplete="address-level2">
 <p>Kur hap Google Maps, Google merr emrin e qytetit dhe fjalën “Psikolog”. Mendja nuk kërkon vendndodhjen tënde.</p>
 <a class="button" id="care-map" aria-disabled="true" rel="noreferrer">Hap Google Maps ${arrow()}</a>
 <p>Mendja nuk i verifikon rezultatet. Kontrollo kualifikimet dhe licencën e psikologut para se të caktosh një takim.</p>
 </section>`+notice(false),'/sos','Gjej një psikolog');
 const city=el('care-city'),link=el('care-map');
 function update(){
  const name=city.value.trim();
  link.setAttribute('aria-disabled',String(!name));
  if(!name){link.removeAttribute('href');return}
  const url=new URL('https://www.google.com/maps/search/');
  url.searchParams.set('api','1');
  url.searchParams.set('query','Psikolog '+name);
  link.href=url.href;
 }
 city.oninput=update;
 city.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing && link.hasAttribute('href'))link.click()};
 update();
}
function sos(){
 menu('Mbështetje tani',[
 ['Po ndiej panik','/kategorite/panika'],['Dua të qetësohem','/frymemarrja/ritmi'],['Mendimet nuk më ndalen','/meditimi/mendimet'],
 ['Ndihem pa rrugëdalje','/fjalime/ti-nuk-je-vetem'],['Kam frikë të provoj','/fjalime/kur-dita-eshte-e-rende'],
 ['Ndiej tension në trup','/meditimi/skanimi-trupit'],['Po zemërohem','/meditimi/pauza']],'/sos');
 if(history.state?.sosRead)return;
 modal.innerHTML=`<dialog class="sos-notice" aria-labelledby="sos-heading" aria-describedby="sos-description">
 <h2 id="sos-heading">SOS · 112</h2>
 <p id="sos-description">Nëse ti ose dikush tjetër është në rrezik të menjëhershëm, kërko ndihmë tani. Në Kosovë, në Shqipëri dhe në BE telefono <strong>112</strong>. Në vende të tjera telefono numrin lokal të urgjencës.</p>
 <button autofocus>OK</button></dialog>`;
 const dialog=modal.querySelector('dialog');
 const acknowledge=()=>history.replaceState({...history.state,sosRead:true},'');
 dialog.querySelector('button').onclick=()=>{acknowledge();dialog.close()};
 dialog.oncancel=acknowledge;
 dialog.showModal();
}
function profile(){
 shell('<div class="menuhead"><h1>'+esc(user.name)+'</h1>'+icon('profile')+'</div><div class="options"><a href="/ditari">Ditari im · '+state.notes.length+arrow()+'</a><a href="/kategorite">Temat e mia'+arrow()+'</a><a href="/#gjendja">Si ndihem sot?'+arrow()+'</a></div><section class="card profile-summary"><h2>Statistikat</h2><p>Ditë me humor të regjistruar · '+new Set(state.moods.map(x=>x.date)).size+'</p><p>Shënime në ditar · '+state.notes.length+'</p><p>Favoritet · '+(state.favorites||[]).length+'</p><h2>Muzika</h2><div class="actions">'+voiceSwitch()+'</div></section><div class="actions">'+(window.mendjaDevice?btn('Llogaria · Hyr ose menaxho','account','profile'):btn('Dil nga llogaria','logout','logout'))+'</div>','/profili','Profili')
}
function categoryList(){
 shell(subhead('Kategoritë','/')+topicGrid(),'/kategorite','Kategoritë')
}
function subhead(title,parent,showJournal=false){
 const write=showJournal?'<a class="journal-shortcut" href="/ditari" aria-label="Shkruaj në ditar">'+icon('book')+'Shkruaj</a>':'';
 return `<div class="subhead${showJournal?' with-journal':''}"><a class="circle" data-return href="${parent}" aria-label="Kthehu">${icon('back')}</a><h1>${esc(title)}</h1>${write}<button class="circle" data-action="search" aria-expanded="false" aria-label="Kërko">${icon('search')}</button></div>
 <input type="search" id="filter" hidden placeholder="Kërko sipas titullit…" aria-label="Kërko sipas titullit"><p hidden class="muted" id="no-results">Nuk u gjet asnjë rezultat.</p>`
}
function playlist(items){
 return '<div class="playlist">'+items.map(item=>track(item)).join('')+'</div>'
}
function track(m,name=m.title,collection,count){
 const kind=m.times?'frymemarrja':meditations.includes(m)?'meditimi':'fjalime';
 const url='/'+kind+'/'+m.id;
 const dur=m.times?m.times.reduce((a,b)=>a+b)*m.cycles:0;
 const time=dur?Math.floor(dur/60)+':'+String(dur%60).padStart(2,'0'):durationLabel(m);
 const tag=m.times?'Ritmi '+m.times.filter(Boolean).join(' · '):m.topic==='pohime'?'Pohim':kind==='meditimi'?'Meditim':'Fjalim';
 const meta=collection?count+' tekste '+arrow():(m.num?(m.textOnly?'Tekst ':'Audio ')+m.num:m.times?tag:'Tekst')+' · '+time+(kind==='fjalime'&&state.read.includes(m.id)?' ✓':'');
 const cover=['/meditimi','/frymemarrja'].includes(collection)?collection.slice(1):m.id;
 return `<div class="track" data-title="${esc([name,m.title,tag,m.tag].join(' '))}">
  <a href="${collection||url}">${landscape(cover)}
  <span class="song"><strong>${esc(name)}</strong><small>${meta}</small></span></a>
  <div class="track-tools">${collection?'':favoriteButton(m)}${m.times||(!collection&&m.textOnly===false)?`<button class="roundplay" data-action="start" data-url="${url}" aria-label="Luaj ${esc(collection?m.title:name)}" title="Luaj ${esc(m.title)}">${icon('play')}</button>`:''}</div></div>`
}
function filterRows(input){
 const clean=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
 let n=0;
 document.querySelectorAll('.track, .topic-grid [data-title]').forEach(row=>{
  row.hidden=!clean(row.dataset.title).includes(clean(input.value));if(!row.hidden)n++;
 });
 document.getElementById('no-results').hidden=n!==0
}
document.addEventListener('input',e=>{if(e.target.id==='filter')filterRows(e.target)});
function medList(){shell(subhead('Arkivi','/kategorite/meditimi')+playlist([...archive,...speeches])+notice(),'/kategorite','Arkivi')}
function breathList(){shell(subhead('Frymëmarrja','/kategorite/frymemarrja')+playlist(breaths)+notice(),'/kategorite','Frymëmarrja')}
function playControl(action){
 return '<button type="button" class="roundplay" aria-label="Luaj" data-action="'+action+'">'+icon('play')+'</button>'
}
function setPlay(b,ic,label){
 const loading=ic==='loading';
 b.innerHTML=icon(loading?'play':ic);
 b.setAttribute('aria-label',label);
 b.setAttribute('aria-busy',String(loading));
 b.disabled=loading;
 b.classList.toggle('waiting',loading)
}
