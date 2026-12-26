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
const topics=[
 ['Ankthi','/kategorite/ankthi'],['SOS','/sos'],['Mendimet','/meditimi/mendimet'],
 ['Gjumi','/kategorite/gjumi'],['Stresi','/kategorite/stresi'],['Frymëmarrja','/frymemarrja'],
 ['Ndjenjat','/kategorite/depresioni'],['Meditimi','/meditimi'],['Ditari','/ditari'],['Panika','/kategorite/panika']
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
 <div class="topic-grid">${[0,9,4,7,5,3,6,2,8].map(tile).join('')}</div>
 <a href="/sos" class="support">${emblem(1)}Mbështetje tani ${arrow()}</a>`;
}
function panicNotice(){
 return '<p class="panic-help">Për dhimbje të forta në gjoks, vështirësi të rënda në frymëmarrje ose urgjencë mjekësore, telefono <a href="tel:112">112</a> menjëherë.</p>'
}
function topicTracks(c){
 if(!c)return [];
 const extras={
  ankthi:['ankorimi-54321','mendimet'],
  stresi:['vemendja-5','skanimi-trupit','trupi-yte-te-degjon'],
  depresioni:['mengjesi'],gjumi:['qetesimi-para-gjumit','bregu'],
  vetevleresimi:['dhembshuria'],zemerimi:['pauza'],
  trishtimi:['kujtimi'],marredheniet:['degjimi']
 };
 const matches=item=>item.topic===c.id||extras[c.id]?.includes(item.id);
 const ordered=[find(meditations,c.med),find(speeches,c.speech),...meditations.filter(matches),...speeches.filter(matches)];
 return [...new Map(ordered.filter(Boolean).map(item=>[item.id,item])).values()]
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
 const loading=ic==='loading';
 b.innerHTML=icon(loading?'play':ic);
 b.setAttribute('aria-label',label);
 b.setAttribute('aria-busy',String(loading));
 b.disabled=loading;
 b.classList.toggle('waiting',loading)
}
