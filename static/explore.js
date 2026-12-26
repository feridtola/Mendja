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
const motifs=[
 // Leaf, shelter, paths, moon, voice, breeze, bloom, pebbles, notebook.
 '<path d="M15 45Q6 13 52 9Q56 54 15 45" fill="currentColor"/><path d="M10 55L42 21M25 39V26M30 34h11"/>',
 '<path fill="currentColor" d="M7 34Q7 7 32 7T57 34V51H7Z"/><path d="M32 44L18 30C9 19 25 14 32 24C39 14 55 19 46 30Z"/>',
 '<circle cx="32" cy="32" r="25" fill="currentColor"/><path d="M8 36Q18 19 32 30T51 30Q54 18 42 17Q27 17 26 35T46 46"/>',
 '<path fill="currentColor" d="M42 8A25 25 0 1 0 56 48Q24 47 42 8"/><path d="M49 10v14M42 17h14M21 36q5 6 10 0"/>',
 '<rect x="7" y="12" width="50" height="40" rx="19" fill="currentColor"/><path d="M16 30v5m8-11v16m8-21v26m8-22v18m8-11v5"/>',
 '<circle cx="33" cy="32" r="23" fill="currentColor"/><path d="M6 26h26a7 7 0 1 0-7-7M10 34h36a7 7 0 1 0-7-7M18 42h15a6 6 0 1 1-6 6"/>',
 '<path fill="currentColor" d="M32 16C39-5 64 12 48 26C72 30 55 56 41 46C41 66 16 61 20 44C0 52-2 23 16 26C0 9 28-2 32 16"/><circle cx="32" cy="32" r="9"/>',
 '<g fill="currentColor"><ellipse cx="32" cy="48" rx="26" ry="8"/><ellipse cx="35" cy="31" rx="18" ry="8"/><ellipse cx="29" cy="15" rx="11" ry="7"/></g>',
 '<rect x="13" y="7" width="39" height="50" rx="6" fill="currentColor"/><path d="M10 18h8m-8 12h8m-8 12h8M27 21h16M27 30h12m-12 9h6"/>'
];
function emblem(i){
 return '<svg class="emblem tone'+i+'" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.7">'+motifs[i]+'</svg>'
}

function sqDate(d){
 const months='janar shkurt mars prill maj qershor korrik gusht shtator tetor nëntor dhjetor'.split(' ');
 return d.getDate()+' '+months[d.getMonth()];
}
const topics=[
 ['Ankthi','/kategorite/ankthi'],['SOS','/sos'],['Mendimet','/meditimi/mendimet'],
 ['Gjumi','/kategorite/gjumi'],['Stresi','/kategorite/stresi'],['Frymëmarrja','/frymemarrja'],
 ['Ndjenjat','/kategorite/depresioni'],['Meditimi','/meditimi'],['Ditari','/ditari']
];
function dashboard(d){
 const daily=speeches[Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)%speeches.length];
 const sleep=find(meditations,'qetesimi-para-gjumit');
 const tile=i=>'<a href="'+topics[i][1]+'">'+emblem(i)+'<span>'+topics[i][0]+'</span></a>';
 return `<section class="feature">${garden()}
 <div class="stamp">${sqDate(d)} · Fjalimi i ditës</div>
 <h1><a href="/fjalime/${daily.id}">${esc(daily.title)}</a></h1>
 <button class="roundplay" data-action="start" data-url="/fjalime/${daily.id}" aria-label="Luaj ${esc(daily.title)}">${icon('play')}</button>
 <small>${durationLabel(daily)}</small></section>
 <div class="evening">${emblem(3)}<a href="/meditimi/${sleep.id}"><small>Meditimi i mbrëmjes</small><strong>${sleep.title}</strong></a>
 <button class="roundplay" data-action="start" data-url="/meditimi/${sleep.id}" aria-label="Luaj ${sleep.title}">${icon('play')}</button></div>
 <div class="sectionline"><h2>Për ty</h2><a href="/kategorite">Të gjitha temat ${arrow()}</a></div>
 <a class="panic-entry" href="/kategorite/panika">${emblem(1)}<span><strong>Panika</strong><small>Ndihmë tani · 10 audio</small></span>${arrow()}</a>
 <div class="topic-grid">${[7,4,5,8,0,2,6,3].map(tile).join('')}</div>
 <a href="/sos" class="support">${emblem(1)}Mbështetje tani ${arrow()}</a>`;
}
function panicNotice(){
 return '<p class="panic-help">Për dhimbje të forta në gjoks, vështirësi të rënda në frymëmarrje ose urgjencë mjekësore, telefono <a href="tel:112">112</a> menjëherë.</p>'
}
function topicTracks(c){
 if(c.id==='panika')return meditations.filter(m=>m.topic===c.id);
 const extras={ankthi:['mendimet'],stresi:['skanimi-trupit','trupi-yte-te-degjon'],gjumi:['bregu']};
 const matches=item=>item.topic===c.id||extras[c.id]?.includes(item.id);
 return [find(meditations,c.med),find(speeches,c.speech),...meditations.filter(matches),...speeches.filter(matches)]
}
function menu(title,items,tab){
 const rows=items.map(([name,url])=>{
  const [,kind,id]=url.split('/');
  const list={meditimi:meditations,fjalime:speeches,frymemarrja:breaths}[kind];
  if(id&&list)return track(find(list,id),name);
  const pack=list||topicTracks(find(categories,id));
  return track(pack[0],name,url,pack.length);
 });
 shell(subhead(title,'/')+(tab==='/sos'?panicNotice():'')+'<div class="playlist">'+rows.join('')+'</div>'+(tab==='/sos'?notice():''),tab,title)
}
function relax(){
 menu('Kohë për veten',[
 ['Ushtrime frymëmarrjeje','/frymemarrja'],['Meditime të udhëhequra','/meditimi'],
 ['Çlodhje e trupit','/meditimi/skanimi-trupit'],['Qetësi para gjumit','/meditimi/qetesimi-para-gjumit'],['Një çast buzë liqenit','/meditimi/bregu']],'/qetesi')
}
function sos(){
 menu('Mbështetje tani',[
 ['Po ndiej panik','/kategorite/panika'],['Dua të qetësohem','/frymemarrja/ritmi'],['Mendimet nuk më ndalen','/meditimi/mendimet'],
 ['Ndihem pa rrugëdalje','/fjalime/ti-nuk-je-vetem'],['Kam frikë të provoj','/fjalime/kur-dita-eshte-e-rende'],
 ['Ndiej tension në trup','/meditimi/skanimi-trupit'],['Po zemërohem','/meditimi/pauza']],'/sos')
}
function profile(){
 shell('<div class="menuhead"><h1>'+esc(user.name)+'</h1>'+icon('profile')+'</div><div class="options"><a href="/ditari">Ditari im · '+state.notes.length+arrow()+'</a><a href="/kategorite">Temat e mia'+arrow()+'</a><a href="/#gjendja">Si ndihem sot?'+arrow()+'</a></div><div class="actions">'+btn('Dil nga llogaria','logout','logout')+'</div>','/profili','Profili')
}
function categoryList(){
 menu('Temat e mia',categories.map(c=>[c.title,'/kategorite/'+c.id]),'/kategorite')
}
function subhead(title,parent){
 return `<div class="subhead"><a class="circle" data-return href="${parent}" aria-label="Kthehu">${icon('back')}</a><h1>${esc(title)}</h1><button class="circle" data-action="search" aria-expanded="false" aria-label="Kërko">${icon('search')}</button></div>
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
 const tag=m.times?'Ritmi '+m.times.filter(Boolean).join(' · '):kind==='meditimi'?'Meditim':'Fjalim';
 const meta=collection?count+' audio '+arrow():tag+' · '+time+(kind==='fjalime'&&state.read.includes(m.id)?' ✓':'');
 const cover=['/meditimi','/frymemarrja'].includes(collection)?collection.slice(1):m.id;
 return `<div class="track" data-title="${esc([name,m.title,tag,m.tag].join(' '))}">
  <a href="${collection||url}">${landscape(cover)}
  <span class="song"><strong>${esc(name)}</strong><small>${meta}</small></span></a>
  <button class="roundplay" data-action="start" data-url="${url}" aria-label="Luaj ${esc(collection?m.title:name)}" title="Luaj ${esc(m.title)}">${icon('play')}</button></div>`
}
function filterRows(input){
 const clean=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
 let n=0;
 document.querySelectorAll('.track').forEach(row=>{
  row.hidden=!clean(row.dataset.title).includes(clean(input.value));if(!row.hidden)n++;
 });
 document.getElementById('no-results').hidden=n!==0
}
document.addEventListener('input',e=>{if(e.target.id==='filter')filterRows(e.target)});
function medList(){shell(subhead('Meditimet','/qetesi')+playlist(meditations)+notice(),'/qetesi','Meditimet')}
function breathList(){shell(subhead('Frymëmarrja','/qetesi')+playlist(breaths)+notice(),'/qetesi','Frymëmarrja')}
function playControl(action){
 return '<button type="button" class="roundplay" aria-label="Luaj" data-action="'+action+'">'+icon('play')+'</button>'
}
function setPlay(b,ic,label){
 b.innerHTML=icon(ic);
 b.setAttribute('aria-label',label);
 b.classList.toggle('waiting',ic==='clock')
}
