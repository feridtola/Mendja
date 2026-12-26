'use strict';
function landscape(i){
 const palettes=[
 ['70bfee','fbe6ae','77a69e','387672','123f49'],['171947','ab8edb','6866a3','373f79','181c46'],
 ['e79392','ffe0a2','c58081','8e586f','462e51'],['76c7c3','ffe5be','6f9cab','376087','172c50'],
 ['7d84cd','facbec','937bb9','5e5688','302754'],['335997','ffa997','986888','55496a','2e2342']];
 const [top,horizon,a,b,c]=palettes[i%6].map(x=>'#'+x);
 const uid='sky'+i,night=i%6===1;
 const trees=Array.from({length:44},(_,k)=>{
  const x=k*6-10, h=5+Math.abs(x-120)*(.15+(k*37%13)/52);
  return '<path transform="translate('+x+' '+(181-Math.abs(x-120)*.17)+') scale('+h/40+')" d="M0 -40L-5 -24H-3L-8 -14H-5L-11 0H11L5 -14H8L3 -24H5Z"/>';
 }).join('');
 const stars=night?Array.from({length:58},(_,k)=>'<circle cx="'+k*67%240+'" cy="'+k*k*53%117+'" r="'+(.4+k%4*.25)+'"/>').join(''):'';
 return `<svg aria-hidden="true" class="view" viewBox="0 0 240 240" preserveAspectRatio="xMidYMid slice">
 <defs><linearGradient id="${uid}" x2="0" y2="1"><stop stop-color="${top}"/><stop offset=".58" stop-color="${horizon}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
 <rect width="240" height="240" fill="url(#${uid})"/>
 <g fill="#fff6d8">${stars}<circle cx="158" cy="61" r="37" opacity=".14"/><circle cx="158" cy="61" r="25" opacity=".23"/>
 ${night?'<path d="M162 44a18 18 0 1 0 13 24q-25 3-13-24"/>':'<circle cx="158" cy="61" r="18"/>'}</g>
 <g transform="${i%2?'translate(240 0) scale(-1 1)':''}">
 <path fill="${a}" d="M0 105L45 82L58 88L72 74L104 105L129 92L163 124L210 88L240 104V159H0Z"/>
 <path fill="#fff" opacity=".48" d="M54 92L72 74L96 98L74 86L70 92L66 86Z"/>
 <path fill="${b}" d="M0 87Q42 95 92 128L123 142Q173 118 240 104V151H0Z"/>
 <path fill="${c}" opacity=".72" d="M0 108L98 152H0ZM240 118L146 152H240Z"/>
 <path fill="#fff" opacity=".4" d="M87 156h80l-72 1m5 7h43l-51 2m25 7h39l-46 2m-30 6h56l-65 2"/>
 <g fill="${c}">${trees}<path d="M0 149Q120 201 240 146V240H0Z"/></g>
 <path d="M48 54q6-1 9 5q2-6 10-7m1-12q5 0 7 4q2-5 8-5" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/></g></svg>`;
}
function buddy(i){
 const colors=['#fa607b','#ff5370','#9c93ff','#75adff','#ffbf56','#52cdbb','#fa8097','#c59bff','#8dce80'];
 const col=colors[i],sleep=[3,5,7].includes(i);
 const shape=[
 'M22 70Q7 60 17 45Q8 25 31 25Q36 5 54 15Q70 1 82 22Q109 20 102 44Q118 63 98 72Q98 95 71 89Q56 103 43 90Q22 94 22 70',
 '', 'M12 63Q9 31 32 30L23 10Q45 13 51 24Q77 12 95 31Q114 52 98 79Q84 98 49 90Q20 91 12 63',
 'M20 74Q12 48 48 14Q60 2 72 14Q112 60 97 78Q85 95 57 94Q29 94 20 74',
 'M16 65Q9 46 28 26L26 10L47 20H75L96 10L94 31Q111 46 101 69Q93 95 57 93Q24 92 16 65',
 'M16 72Q12 32 42 23Q59 7 71 23Q99 22 104 62Q105 92 75 91H40Q22 92 16 72',
 'M60 94C31 79 5 51 19 29Q35 6 60 28Q87 6 101 30C115 54 87 80 60 94',
 'M18 62Q14 15 60 15Q106 15 102 62Q100 93 60 93Q20 93 18 62',
 'M19 54Q19 27 44 26Q47 11 61 19Q86 5 92 32Q118 55 96 78Q83 98 56 92Q14 91 19 54'];
 const eyes=sleep?'<path d="M38 52q7 9 14 0m15 0q7 9 14 0" fill="none" stroke="#262140" stroke-width="3.5"/>':
 '<g fill="white"><ellipse cx="46" cy="51" rx="9" ry="13"/><ellipse cx="73" cy="51" rx="9" ry="13"/></g><g fill="#241f3d"><ellipse cx="49" cy="50" rx="3.6" ry="6"/><ellipse cx="70" cy="50" rx="3.6" ry="6"/></g>';
 return `<svg viewBox="0 0 120 115" aria-hidden="true" stroke-linecap="round"><defs><radialGradient id="fur${i}" cx=".4" cy=".2" r=".83"><stop stop-color="${col}"/><stop offset=".64" stop-color="${col}"/><stop offset="1" stop-color="${col}" stop-opacity=".64"/></radialGradient></defs>
 <ellipse cx="60" cy="102" rx="44" ry="6" fill="#121121" opacity=".32"/>
 ${i===1?'<circle cx="60" cy="55" r="46" fill="url(#fur1)" stroke="#fff1ed" stroke-width="3"/><path d="M27 33Q59 -1 93 33Q59 12 27 33" fill="white" opacity=".32"/><text x="60" y="65" text-anchor="middle" fill="white" font-size="29" font-weight="750">SOS</text>':
 `<path d="M45 82l-3 17h-9M75 82l3 17h9" fill="none" stroke="${col}" stroke-width="8"/>
 <path d="${i===2?'M26 61Q1 28 19 19M91 59Q122 23 99 15':'M24 59Q15 86 8 79M95 60Q107 87 113 73'}" stroke="${col}" stroke-width="6" fill="none"/>
 <path fill="url(#fur${i})" d="${shape[i]}"/>${eyes}
 <path d="${i===0||i===2?'M54 72q6-7 12 0':'M54 68q6 7 12 0'}" stroke="#28223c" stroke-width="3.4" fill="none"/>
 <path d="M30 64h5m50 0h5" stroke="#ffb5a7" stroke-width="5"/>
 ${['<path d="M86 28q-8 15 0 15t0-15" fill="#9ce6ff"/>','','','<path d="M30 28q30 10 60 0" stroke="#474468" stroke-width="12"/><text x="83" y="21" fill="white" font-weight="bold">z</text>','','','', '<path d="M15 58V49a45 45 0 0 1 90 0v9" fill="none" stroke="#fdd797" stroke-width="6"/><path d="M15 49v17m90-17v17" stroke="#52456e" stroke-width="14"/>','<path d="M56 19Q30 -1 53 5L60 17Q79 -2 79 9L63 21" fill="#b5ec78"/>'][i]}`}</svg>`;
}
function sqDate(d){
 const months='janar shkurt mars prill maj qershor korrik gusht shtator tetor nëntor dhjetor'.split(' ');
 return d.getDate()+' '+months[d.getMonth()];
}
const topics=[
 ['Ankthi','/kategorite/ankthi'],['SOS','/sos'],['Mendimet','/meditimi/mendimet'],
 ['Gjumi','/kategorite/gjumi'],['Fjalimet','/fjalime'],['Frymëmarrja','/frymemarrja'],
 ['Ndjenjat','/kategorite/depresioni'],['Meditimi','/meditimi'],['Ditari','/ditari']
];
function dashboard(d){
 const stamp=sqDate(d);
 const picks=[speeches[Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)%speeches.length],find(meditations,'qetesimi-para-gjumit')];
 return '<div class="daily">'+picks.map((m,i)=>`<a class="daycard" href="/${i?'meditimi':'fjalime'}/${m.id}">${landscape(i)}
 <span class="stamp">${icon('clock')}${stamp}</span><strong>${esc(m.title)}</strong><small>${i?'Qetësi në mbrëmje':'Fjalimi i ditës'}${arrow()}</small></a>`).join('')+
 '</div><div class="topic-grid">'+topics.map(([name,url],i)=>`<a href="${url}">${buddy(i)}<span>${name}</span></a>`).join('')+'</div>';
}
function menu(title,ic,items,tab){
 shell('<div class="menuhead"><h1>'+esc(title)+'</h1>'+icon(ic)+'</div><div class="options">'+
 items.map(([name,url])=>'<a href="'+url+'">'+esc(name)+arrow()+'</a>').join('')+'</div>'+ (tab==='/sos'?notice():''),tab,title)
}
function relax(){
 menu('Çfarë do të bësh sot?','smile',[
 ['Ushtrime frymëmarrjeje','/frymemarrja'],['Meditime të udhëhequra','/meditimi'],['Fjalime motivuese','/fjalime'],
 ['Çlodhje e trupit','/meditimi/skanimi-trupit'],['Qetësi para gjumit','/meditimi/qetesimi-para-gjumit'],['Një çast buzë liqenit','/meditimi/bregu']],'/qetesi')
}
function sos(){
 menu('Kam nevojë për ndihmë','ring',[
 ['Po ndiej panik','/meditimi/ankorimi-54321'],['Dua të qetësohem','/frymemarrja/ritmi'],['Mendimet nuk më ndalen','/meditimi/mendimet'],
 ['Ndihem pa rrugëdalje','/fjalime/ti-nuk-je-vetem'],['Kam frikë të provoj','/fjalime/kur-dita-eshte-e-rende'],
 ['Ndiej tension në trup','/meditimi/skanimi-trupit'],['Po zemërohem','/meditimi/pauza']],'/sos')
}
function profile(){
 shell('<div class="menuhead"><h1>'+esc(user.name)+'</h1>'+icon('profile')+'</div><div class="options"><a href="/ditari">Ditari im · '+state.notes.length+arrow()+'</a><a href="/fjalime">Fjalime të lexuara · '+state.read.length+arrow()+'</a><a href="/#gjendja">Si ndihem sot?'+arrow()+'</a></div><div class="actions">'+btn('Dil nga llogaria','logout','logout')+'</div>','/profili','Profili')
}
function categoryList(){
 menu('Çfarë do të kapërcesh?','medal',categories.map(c=>[c.title,'/kategorite/'+c.id]),'/kategorite')
}
function subhead(title,parent){
 return `<div class="subhead"><a class="circle" data-return href="${parent}" aria-label="Kthehu">${icon('back')}</a><h1>${esc(title)}</h1><button class="circle" data-action="search" aria-expanded="false" aria-label="Kërko">${icon('search')}</button></div>
 <input type="search" id="filter" hidden placeholder="Kërko sipas titullit…" aria-label="Kërko sipas titullit"><p hidden class="muted" id="no-results">Nuk u gjet asnjë rezultat.</p>`
}
function playlist(items){
 return '<div class="playlist">'+items.map((m,i)=>{
  const kind=m.times?'frymemarrja':meditations.includes(m)?'meditimi':'fjalime';
  const url='/'+kind+'/'+m.id, dur=m.times?m.times.reduce((a,b)=>a+b)*m.cycles:0;
  const time=dur?Math.floor(dur/60)+':'+String(dur%60).padStart(2,'0'):'≈ '+m.min+' min';
  const tag=m.times?'Ritmi '+m.times.filter(Boolean).join(' · '):kind==='meditimi'?'Meditim':'Fjalim';
  return `<div class="track" data-title="${esc(m.title+' '+tag+' '+(m.tag||''))}">
   <a href="${url}"><span class="cover">${landscape(i+2)}<small>${esc(m.times?'Frymë':m.tag)}</small></span>
   <span class="song"><strong>${esc(m.title)}</strong><small>${tag} · ${time}${kind==='fjalime'&&state.read.includes(m.id)?' ✓':''}</small></span></a>
   <button class="roundplay" data-action="start" data-url="${url}" aria-label="Luaj ${esc(m.title)}">${icon('play')}</button></div>`
 }).join('')+'</div>'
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
function speechList(){shell(subhead('Fjalimet','/qetesi')+playlist(speeches)+notice(),'/qetesi','Fjalimet')}
function breathList(){shell(subhead('Frymëmarrja','/qetesi')+playlist(breaths)+notice(),'/qetesi','Frymëmarrja')}
function playControl(action){
 return '<button type="button" class="roundplay" aria-label="Luaj" data-action="'+action+'">'+icon('play')+'</button>'
}
function setPlay(b,ic,label){
 b.innerHTML=icon(ic);
 b.setAttribute('aria-label',label);
 b.classList.toggle('waiting',ic==='clock')
}
