'use strict';
const natureData = {
 "freePreview":true,
 "sounds":["Kënga e zogjve","Zjarri i kampit","Valët e detit","Bubullima të largëta","Shi në dritare","Gurgullima e përroit","Fëshfërima e gjetheve"],
 "days":[
  ["Vetëm hapi i parë","Zgjidh diçka që e ke shtyrë prej ditësh.","Cili është veprimi më i vogël që mund të bësh?","Mbase mjafton të hapësh një faqe të bardhë.","Shkruaj rreshtin e parë. Për sot, kjo është një nisje."],
  ["Hapësirë për pushim","Vëre ku mbështeten këmbët e tua.","Lëri shpatullat të ulen pak, nëse të vjen rehat.","Dëgjo çfarë ndodh mes dy tingujve.","Mund të kthehesh te dita jote me ritmin tënd."],
  ["Si valët në breg","Sill ndër mend një mendim që kthehet shpesh.","Jepi një emër të shkurtër, si një valë që afrohet.","Ndiq me vëmendje zhurmën e ujit.","Lejoje mendimin të kalojë pa i kërkuar përgjigje tani."],
  ["Kur planet ndryshojnë","Kujto një plan që sot mori drejtim tjetër.","Pranoje zhgënjimin që mund të ndjesh.","Cila pjesë e planit ka ende rëndësi për ty?","Zgjidh një rrugë të vogël për t’iu afruar."],
  ["Një fjalë e mirë për veten","Kujto një çast kur u tregove i ashpër me veten.","Çfarë do t’i thoshe një miku në vendin tënd?","Përsërite me ngadalë atë fjali për veten.","Merre këtë fjalë të mirë me vete sot."],
  ["Kthehu tek e tashmja","Lëre vështrimin të ndalet te një ngjyrë pranë teje.","Dallo një tingull që vjen nga larg.","Ndjeje peshën e duarve në prehër.","Zgjidh një gjë të vetme së cilës do t’i kushtosh vëmendje."],
  ["Çfarë dua të mbaj?","Kujto një çast të vogël të bukur nga kjo javë.","Kush ishte aty? Çfarë dëgjoje?","Vër re hollësinë që të sjell një buzëqeshje.","Shkruaje me një fjali që ta gjesh përsëri."],
  ["Një fillim i butë","Mendo për orën e parë të ditës.","Çfarë do ta bënte pak më të lehtë mëngjesin?","Zgjidh një gjest që varet nga ti.","Lëri vend atij gjesti në mëngjesin e ardhshëm."],
  ["Ngrohtësia e një kujtimi","Kujto një vend ku je ndier mirë.","Si binte drita në atë vend?","Kujto një zë ose një aromë të njohur.","Ruaje këtë hollësi teksa kthehesh këtu."],
  ["Të thuash mjaft","Vëre sa gjëra po përpiqesh të bësh sot.","Cila prej tyre mund të presë?","Thuaje ngadalë. Këtë mund ta lë për nesër.","Përdore kohën e liruar për diçka që të çlodh."],
  ["Edhe kjo ditë ka vend","Vëre si po ndihesh, pa e gjykuar.","Mund të zgjedhësh një fjalë për këtë ndjenjë.","Çfarë do të të ndihmonte në këto çaste?","Nëse të duhet shoqëri, shkruaji dikujt që i beson."],
  ["Dritë pas shiut","Shiko përreth dhe gjej një pikë drite.","Ndiq me sy mënyrën si bie mbi sendet pranë teje.","Kujto një gjë të thjeshtë që të dha kënaqësi sot.","Jepi këtij kujtimi edhe pak kohë."],
  ["Një falënderim i vogël","Kujto dikë që të ka dëgjuar me kujdes.","Çfarë bëri që të ndiheshe i kuptuar?","Gjej dy fjalë për t’i shprehur mirënjohjen.","Nëse dëshiron, dërgoja sot ato fjalë."],
  ["Lëre ditën të mbyllet","Kujto një gjë që përfundove sot.","Vëre edhe atë që mbeti përgjysmë.","Përfytyro sikur e vendos mbi një raft deri nesër.","Tani mund t’i japësh vetes kohë për pushim."]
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
   <small>${esc(weekday)}</small><span class="nature-control">${icon('play')}</span>
   <strong>${esc(natureData.days[i][0])}${active?'':icon('lock')}</strong></button>`;
 }).join('');
 return `<section id="inspiration"><div class="between"><h2>Frymëzim ditor</h2>${natureData.freePreview?'':'<b>PLUS</b>'}</div><div class="day-strip">${cards}</div><div id="nature-player" hidden></div></section>`;
}
window.refreshDaily=()=>{
 const shelf=el('inspiration');
 if(!shelf||natureData.freePreview)return;
 if(natureSession?.daily)endNature();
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
 if(s.daily)el('nature-line').textContent=s.daily[Math.min(4,1+Math.floor(elapsed/15))];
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
function startNature(index,daily,row){
 endNature();
 accompaniment(false,true);
 const s=natureSession={index,daily,row,duration:daily?60:Number(el('nature-minutes').value)*60,offset:0};
 const bar=el('nature-player');
 bar.hidden=false;
 bar.innerHTML=`<div><strong>${esc(daily?daily[0]:natureData.sounds[index])}</strong>
 <span id="nature-time"></span><button id="nature-toggle" disabled>…</button><button id="nature-stop" aria-label="Mbyll">${icon('close')}</button></div>
 ${daily?'<p id="nature-line" aria-live="polite"></p>':''}`;
 el('nature-toggle').onclick=()=>toggleNature(s);
 el('nature-stop').onclick=endNature;
 toggleNature(s);
 bar.scrollIntoView({block:'nearest'});
}
document.addEventListener('click',event=>{
 const row=event.target.closest('[data-sound]');
 if(row){
  if(natureSession?.row===row)toggleNature(natureSession);
  else startNature(Number(row.dataset.sound),null,row);
 }
 const card=event.target.closest('[data-daily]');
 if(!card)return;
 if(natureData.freePreview||window.MendjaPlus?.active()){
  const i=Number(card.dataset.daily);
  startNature(i%7,natureData.days[i],null);
 }else if(window.MendjaPlus)window.MendjaPlus.showPlans();
 else toast('Frymëzimi ditor është pjesë e Mendja Plus në aplikacionin celular.');
});
