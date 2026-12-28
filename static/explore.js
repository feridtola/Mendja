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
 categories.splice(0,categories.length,...groups.values());
 for(const c of categories)topics.push([c.title,'/kategorite/'+c.id]);
}
function dashboard(d){
 const greeting=d.getHours()<12?'Mirëmëngjes':d.getHours()<18?'Mirëdita':'Mirëmbrëma';
 const weekday=['E diel','E hënë','E martë','E mërkurë','E enjte','E premte','E shtunë'][d.getDay()];
 return `<section class="lake">
  <div class="eyebrow">${weekday}, ${sqDate(d)}</div>
  <h1>${greeting},<br>${esc(user.name)}.</h1>
  <p>Nuk ke nevojë të bësh gjithçka sot. Një praktikë e vogël, me vëmendje, mjafton.</p>
  ${linkbtn('Fillo një meditim','/kategorite/meditimi','','arrow')}
 </section>`;
}
const topicInfo={
 ankthi:['wind','Kur trupi ndez alarmin edhe pa rrezik të vërtetë.'],
 stresi:['waves','Kur detyrat janë më shumë se energjia që ke.'],
 ndjenjat:['rain','Kur e ke të vështirë të thuash si ndihesh.'],
 gjumi:['moon','Nata e qetë fillon shumë përpara se të shtrihesh.'],
 panika:['heart','Hapa të vegjël për çastet kur frika vjen papritur.'],
 meditimi:['leaf','Ktheje vëmendjen te çasti ku je.'],
 frymemarrja:['drop','Gjej një ritëm të rehatshëm për frymën tënde.'],
 mendimet:['compass','Kur një mendim të kthehet vazhdimisht.'],
 ditari:['book','Pyetje për të kuptuar çfarë të duhet sot.'],
 pohime:['quote','Fjalë të mira që mund t’ia thuash vetes.'],
 udhezuara:['headphones','Ndiq zërin në një udhëtim të qetë me imagjinatë.']
};
function topicPreview(){
 return '<section class="preview"><div class="between"><h2>Kategoritë</h2><a href="/kategorite">Të gjitha</a></div><div class="grid">'+
 ['ankthi','stresi','ndjenjat','gjumi'].map(id=>{
  const [ic,desc]=topicInfo[id];
  return `<a class="card topic-link" href="/kategorite/${id}"><span>${icon(ic)}</span><div><h3>${esc(find(categories,id).title)}</h3><p>${desc}</p></div></a>`;
 }).join('')+'</div></section>';
}
function panicNotice(){
 return '<p class="panic-help">Për dhimbje të forta në gjoks, vështirësi të rënda në frymëmarrje ose urgjencë mjekësore, telefono <a href="tel:112">112</a> menjëherë.</p>'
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
 shell(subhead(title,'/')+(tab==='/qetesi'?'<a class="support" href="/meditimi">Arkivi '+arrow()+'</a>':'')+(tab==='/sos'?panicNotice():'')+'<div class="playlist">'+rows.join('')+'</div>'+(tab==='/sos'?notice():''),tab,title)
}
function relax(){
 menu('Kohë për veten',[
 ['Frymëmarrja','/kategorite/frymemarrja'],['Meditimi','/kategorite/meditimi'],['Pohime pozitive','/kategorite/pohime'],['Meditime të udhëhequra','/kategorite/udhezuara'],['Ushtrime me kohëmatës','/frymemarrja'],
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
 const tag=m.times?'Ritmi '+m.times.filter(Boolean).join(' · '):m.topic==='pohime'?'Pohim':kind==='meditimi'?'Meditim':'Fjalim';
 const meta=collection?count+' audio '+arrow():(m.num?'Audio '+m.num:tag)+' · '+time+(kind==='fjalime'&&state.read.includes(m.id)?' ✓':'');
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
function medList(){shell(subhead('Arkivi','/qetesi')+playlist([...archive,...speeches])+notice(),'/qetesi','Arkivi')}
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
