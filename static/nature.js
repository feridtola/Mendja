'use strict';
const natureData = {
 "freePreview":true,
 "sounds":["Kënga e zogjve","Zjarri i kampit","Valët e detit","Bubullima të largëta","Shi në dritare","Gurgullima e përroit","Fëshfërima e gjetheve"],
 "days":[
  [
    "Pika tjetër",
    "Në një ndeshje mund të humbasësh shumë pikë dhe prapë të fitosh.",
    "Ndoshta sot po mendon ende për një gabim të djeshëm.",
    "Lëre atë pikë aty ku ra.",
    "Ku do ta drejtosh vëmendjen tani?",
    "Roger Federer"
  ],
  [
    "Ende po mësoj",
    "Kur të vjen të thuash “s’mundem”, shto një fjalë të vogël.",
    "“Ende.”",
    "Kujto diçka që dikur të dukej e vështirë e sot e bën pa u menduar.",
    "Edhe kësaj here mund t’i japësh vetes kohë.",
    "Carol Dweck"
  ],
  [
    "Si do t’i flisje një miku?",
    "Mendo për dikë që e do shumë.",
    "Sikur të kishte kaluar ditën tënde, çfarë do t’i thoshe sonte?",
    "Ndoshta do t’i thoshe “E di sa je munduar”.",
    "Thuaja edhe vetes, me po atë ngrohtësi.",
    "Kristin Neff"
  ],
  [
    "Një faqe e re",
    "Kur një plan prishet, merr pak kohë për të parë çfarë të ka mbetur.",
    "Ndoshta ke ende një ide që të zgjon kureshtjen.",
    "Merre një fletë dhe shkruaje, edhe nëse të duket e paplotë.",
    "Prej asaj fjalie mund të nisë diçka e re.",
    "J. K. Rowling"
  ],
  [
    "Puna që s’e sheh askush",
    "Dikush të sheh sot dhe thotë “Sa lehtë e bën!”",
    "Ti i di të gjitha herët kur të është dashur ta provosh nga e para.",
    "Kujto një nga ato ditë kur vazhdove edhe pse s’të doli.",
    "Edhe ajo ditë të ka sjellë deri këtu.",
    "Roger Federer"
  ],
  [
    "Një rrugë tjetër",
    "Ke kohë që po përpiqesh dhe ende je në të njëjtin vend?",
    "Sot provo ta ndryshosh pak mënyrën.",
    "Kërko një shembull ose puno bashkë me dikë për dhjetë minuta.",
    "Edhe të kërkosh ndihmë është pjesë e të mësuarit.",
    "Carol Dweck"
  ],
  [
    "Kur dita rëndon",
    "Ndoshta sot ke mbajtur shumë gjëra përbrenda.",
    "Mund ta pranosh me zë të ulët “Sot e pata të vështirë”.",
    "Edhe njerëzit që admiron kanë ditë si kjo.",
    "Çfarë do ta bënte pak më të lehtë orën që vjen?",
    "Kristin Neff"
  ],
  [
    "Ajo që ka rëndësi",
    "Ndonjëherë një zhgënjim të tregon se për çfarë të merr malli.",
    "Çfarë do të vazhdoje të bëje edhe sikur askush të mos të duartrokiste?",
    "Mbase përgjigjja të erdhi menjëherë.",
    "Gjeji pak vend sot, qoftë edhe për pesë minuta.",
    "J. K. Rowling"
  ],
  [
    "Përtej rezultatit",
    "Si do ta përshkruaje veten pa përmendur punën apo arritjet e tua?",
    "Mbase je njeriu që di të dëgjojë me durim.",
    "Mbase je ai që i bën të tjerët të qeshin në ditë të vështira.",
    "Këto cilësi i ke edhe kur humbet një ndeshje.",
    "Roger Federer"
  ],
  [
    "Një gabim i dobishëm",
    "Zgjidh një gabim të vogël që të ka mbetur në mendje.",
    "Në cilin çast u ngatërrove?",
    "Tani e di ku ia vlen të ndalesh herën tjetër.",
    "Provoje edhe një herë, vetëm atë pjesë.",
    "Carol Dweck"
  ],
  [
    "Leje për të pushuar",
    "Sikur një mik të të thoshte se është lodhur, a do t’i kërkoje të bënte edhe më shumë?",
    "Ndoshta do t’i afroje një karrige.",
    "Afroje edhe për vete.",
    "Mund të pushosh edhe kur ke ende punë për të bërë.",
    "Kristin Neff"
  ],
  [
    "Dikush pranë teje",
    "Kujto dikë që të ka qëndruar pranë kur gjërat shkuan keq.",
    "Çfarë bëri që të ndihmoi aq shumë?",
    "Ndoshta thjesht u ul pranë teje dhe të dëgjoi.",
    "Nëse sot ke nevojë për të, mund t’i shkruash “A flasim pak?”",
    "J. K. Rowling"
  ],
  [
    "Guximi për të provuar",
    "Kur je përballë një sfide, është e natyrshme të dyshosh.",
    "Kujto si je përgatitur deri këtu.",
    "Zgjidh një gjë që e ke në dorë dhe kushtoji vëmendjen tënde.",
    "Mund ta bësh provën edhe kur të dridhet zëri.",
    "Roger Federer"
  ],
  [
    "Shiko sa ke ecur",
    "Kthehu për një çast te përpjekja jote e parë.",
    "Çfarë di sot që atëherë nuk e dije?",
    "Ndoshta tani e dallon më shpejt kur ke nevojë për ndihmë.",
    "Edhe ky është përparim. Jepi vetes meritën që të takon.",
    "Carol Dweck"
  ]
]
};

let natureSession=null;
function natureArt(i){
 return 'background-position:'+(i%3)*50+'% '+Math.floor(i/3)*50+'%';
}
function inspirationShelf(now=new Date()){
 const active=natureData.freePreview||window.MendjaPlus?.active();
 const cards=Array.from({length:natureData.freePreview?natureData.days.length:7},(_,offset)=>{
  const date=new Date(now.getFullYear(),now.getMonth(),now.getDate()+offset,12);
  const i=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000%natureData.days.length;
  const weekday=date.toLocaleDateString('sq',{weekday:'long',day:'numeric',month:'short'});
  return `<button class="day-card" data-daily="${i}"><span class="nature-art" style="${natureArt((i+7)%9)}"></span>
   <small>${esc(weekday)}</small><span class="read-daily">${icon(active?'book':'lock')} ${active?'Lexo':'Plus'}</span>
   <span><strong>${esc(natureData.days[i][0])}${active?'':icon('lock')}</strong>${active?`<span class="thought">${esc(natureData.days[i][1])}</span>`:''}<span class="credit">Frymëzuar nga ${esc(natureData.days[i][5])}</span></span></button>`;
 }).join('');
 return `<section id="inspiration"><div class="between"><h2>Frymëzim ditor</h2>${natureData.freePreview?'':'<b>PLUS</b>'}</div><div class="day-strip">${cards}</div></section>`;
}
window.refreshDaily=()=>{
 const shelf=el('inspiration');
 if(!shelf||natureData.freePreview)return;

 shelf.outerHTML=inspirationShelf();
};
function naturePage(){
 const title='Tingujt e natyrës';
 shell(subhead(title,'/kategorite')+`<label class="nature-duration">Kohëzgjatja
 <select id="nature-minutes"><option value="15">15 min</option><option value="30">30 min</option><option value="60" selected>60 min</option></select></label>
 <div id="nature-player" hidden></div><div class="nature-list">`+natureData.sounds.map((name,i)=>
 `<button class="track nature-row" data-sound="${i}" data-title="${esc(name)}">
 <span class="nature-art" style="${natureArt(i)}"></span><strong>${esc(name)}</strong>
 <span class="nature-control">${icon('play')}</span></button>`).join('')+'</div>','/kategorite',title);
}
function endNature(){
 const s=natureSession;
 if(!s)return;
 natureSession=null;
 clearInterval(s.timer);
 if(s.source){s.source.onended=null;s.source.stop()}
 const bar=el('nature-player');
 if(bar){bar.hidden=true;bar.innerHTML=''}
 if(s.row)s.row.querySelector('.nature-control').innerHTML=icon('play');
 accompaniment(false);
}
function drawNature(s){
 const elapsed=s.offset+(s.source?ctx.currentTime-s.start:0);
 const left=Math.max(0,Math.ceil(s.duration-elapsed));
 el('nature-time').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');

}
async function toggleNature(s){
 if(s.loading)return;
 if(s.source){
  s.offset+=ctx.currentTime-s.start;
  s.source.onended=null;s.source.stop();s.source=null;
  clearInterval(s.timer);
 }else{
  s.loading=true;
  try{
   await unlock();
   if(!s.buffer){
    const res=await fetch('/static/nature'+s.index+'.mp3?v=2');
    if(!res.ok)throw Error();
    s.buffer=await ctx.decodeAudioData(await res.arrayBuffer());
   }
   if(s!==natureSession)return;
   const source=ctx.createBufferSource();
   source.buffer=s.buffer;source.loop=true;source.connect(ctx.destination);
   source.onended=()=>{if(s===natureSession&&s.source===source)endNature()};
   s.start=ctx.currentTime;
   source.start(0,s.offset%s.buffer.duration,Math.max(0,s.duration-s.offset));
   s.source=source;
   s.timer=setInterval(()=>drawNature(s),500);
  }catch{
   if(s===natureSession){endNature();toast('Tingulli nuk u hap. Provo përsëri.')}
   return;
  }finally{s.loading=false}
 }
 const button=el('nature-toggle');
 button.disabled=false;
 button.innerHTML=icon(s.source?'pause':'play');
 button.setAttribute('aria-label',s.source?'Pauzë':'Luaj');
 if(s.row)s.row.querySelector('.nature-control').innerHTML=button.innerHTML;
 drawNature(s);
}
function startNature(index,row){
 endNature();
 accompaniment(false,true);
 const s=natureSession={index,row,duration:Number(el('nature-minutes').value)*60,offset:0};
 const bar=el('nature-player');
 bar.hidden=false;
 bar.innerHTML=`<div><strong>${esc(natureData.sounds[index])}</strong>
 <span id="nature-time"></span><button id="nature-toggle" disabled>…</button><button id="nature-stop" aria-label="Mbyll">${icon('close')}</button></div>`;
 el('nature-toggle').onclick=()=>toggleNature(s);
 el('nature-stop').onclick=endNature;
 toggleNature(s);
 bar.scrollIntoView({block:'nearest'});
}
document.addEventListener('click',event=>{
 const row=event.target.closest('[data-sound]');
 if(row){
  if(natureSession?.row===row)toggleNature(natureSession);
  else startNature(Number(row.dataset.sound),row);
 }
 const card=event.target.closest('[data-daily]');
 if(!card)return;
 if(natureData.freePreview||window.MendjaPlus?.active()){
  const i=Number(card.dataset.daily);
  const item=natureData.days[i];
  const dialog=document.createElement('dialog');
  dialog.className='daily-reading';
  dialog.setAttribute('aria-labelledby','daily-title');
  dialog.innerHTML=`<header><strong>Frymëzim ditor</strong><button aria-label="Mbyll" autofocus>${icon('close')}</button></header>
   <div class="daily-image"><span class="nature-art" style="${natureArt((i+7)%9)}"></span></div>
   <small>${esc(card.querySelector('small').textContent)}</small><h2 id="daily-title">${esc(item[0])}</h2>
   ${item.slice(1,5).map(line=>'<p>'+esc(line)+'</p>').join('')}
   <footer>Frymëzuar nga ${esc(item[5])}</footer>`;
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.onclose=()=>{dialog.remove();card.focus({preventScroll:true})};
  document.body.append(dialog);
  dialog.showModal();
 }else if(window.MendjaPlus)window.MendjaPlus.showPlans();
 else toast('Frymëzimi ditor është pjesë e Mendja Plus në aplikacionin celular.');
});
