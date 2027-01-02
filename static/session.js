'use strict';
const breaths=[
 {id:'frymemarrja-478',title:'Frymëmarrja 4-7-8',times:[4,7,8],cycles:4},
 {id:'ritmi',title:'Ritëm i barabartë',times:[4,0,4],cycles:12},
 {id:'mbremje',title:'Frymëmarrja në shtrat',times:[3,0,5],cycles:15}
];
let ctx,background,backgroundGain,session=null;
const el=id=>document.getElementById(id);
function unlock(){
 if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();
 return ctx.resume();
}
// Android owns one native loop across both activities. The browser streams the same file.
let musicRestart;
function accompaniment(on,paused=false,restart=false){
 clearTimeout(musicRestart);
 if(on&&restart){
  if(window.MendjaMusic)window.MendjaMusic.mix('rewind',music);
  else if(background){background.pause();background.currentTime=0}
  if(music)musicRestart=setTimeout(()=>accompaniment(true),500);
  return;
 }
 if(location.pathname.replace(/\/$/,'')==='/kategorite/tingujt'){on=false;paused=true}
 if(window.MendjaMusic){
  window.MendjaMusic.mix(on?'voice':paused?'pause':'browse',music);
  return;
 }
 if(!on||!music){background?.pause();return}
 if(!background){
  background=new Audio('/static/qetesi.mp3?v=2');
  background.loop=true;
  const gain=backgroundGain=ctx.createGain();
  ctx.createMediaElementSource(background).connect(gain).connect(ctx.destination);
 }
 backgroundGain.gain.value=(session?.buffer||remoteAudio) ? .05 : .14;
 background.play().catch(()=>{if(!background.paused)return;toast('Muzika nuk u nis.')});
}
function switchMusic(b){
 music=!music;b.setAttribute('aria-pressed',String(music));
 const playing=document.querySelector('[data-reading]')||session?.playing||(remoteAudio&&!remoteAudio.paused);
 if(playing&&music)unlock().catch(()=>toast('Prek përsëri për muzikën.'));
 accompaniment(!!playing,!!session?.elapsed||!!remoteAudio);
}
function disposeSession(){
 el('mini')?.remove();
 document.body.classList.remove('has-mini');
 if(session){
  stopBall(session);
  session.controller.abort();
  if(session.source){session.source.onended=null;session.source.stop()}
  session=null;
 }
 accompaniment(false);
}
// Estimate before the first listen. Keep measured lengths separate by voice and tempo.
function durationKey(item){
 return 'mendja:duration:075:'+(item.parts?'pdf-v2:':'')+currentVoice+':'+item.id+':'+item.body.length;
}
function rememberDuration(item,seconds){
 if(!Number.isFinite(seconds)||seconds<=0)return;
 try{localStorage.setItem(durationKey(item),String(seconds))}catch{}
}
function durationLabel(item){
 let measured=0;
 try{measured=Number(localStorage.getItem(durationKey(item)))}catch{}
 const known=Number.isFinite(measured)&&measured>0;
 const words=item.body.trim().split(/\s+/).length;
 const seconds=known?Math.ceil(measured):item.seconds||5*Math.round(words*60/(140*.75)/5);
 return (known?'':'≈ ')+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
}
// The audio clock is also the clock for the guide. Never accumulate frame deltas.
function breathingPhase(times,elapsed){
 const [inhale,hold,exhale]=times;
 const length=inhale+hold+exhale;
 const t=elapsed%length;
 if(t<inhale)return {label:'Merr frymë',left:Math.ceil(inhale-t),size:t/inhale};
 if(t<inhale+hold)return {label:'Mbaje',left:Math.ceil(inhale+hold-t),size:1};
 return {label:'Nxirre ngadalë',left:Math.ceil(length-t),size:(length-t)/exhale};
}
function stopBall(s){
 if(s.frame!=null)cancelAnimationFrame(s.frame);
 s.frame=null;
}
function paintBall(s,time){
 const phase=breathingPhase(s.rhythm,time);
 const fraction=s.finished?0:phase.size;
 const ease=(1-Math.cos(Math.PI*fraction))/2;
 el('breath-ball').style.transform='scale('+(0.5+0.5*ease)+')';
 if(!s.finished){
  if(el('step').textContent!==phase.label)el('step').textContent=phase.label;
  if(s.m.times&&el('count').textContent!==String(phase.left))el('count').textContent=phase.left;
 }
}
function animateBall(s){
 if(session!==s||!s.playing||!s.guided||!el('breath-ball'))return;
 paintBall(s,Math.min(s.total,Math.max(0,ctx.currentTime-s.started)));
 s.frame=requestAnimationFrame(()=>animateBall(s));
}
function toggleGuide(button){
 const s=session;
 if(!s?.rhythm||s.m.times)return;
 s.guided=!s.guided;
 button.setAttribute('aria-pressed',String(s.guided));
 el('breath-orb').classList.toggle('guided',s.guided);
 stopBall(s);draw(s);
 if(s.guided)animateBall(s);
}
function showSession(m){
 const breathing=!!m.times;
 if(!breathing && (m.textOnly || !m.parts)){
  const category=find(categories,m.topic);
  const parent=category?'/kategorite/'+category.id:'/kategorite';
  const warning=['panika','simptomat','sistemi-nervor'].includes(m.topic)?panicNotice():'';
  const paragraphs=m.body.split('\n\n').map(p=>'<p>'+esc(p)+'</p>').join('');
  shell(back(parent,category?.title||'Kategoritë')+'<div class="eyebrow">Tekst · '+durationLabel(m)+'</div><h1>'+esc(m.title)+'</h1><div class="actions">'+favoriteButton(m)+musicButton()+'</div>'+warning+'<article class="reading" data-reading>'+paragraphs+'</article>'+notice(),parent,m.title);
  if(music&&!window.MendjaMusic)unlock().then(()=>{
   if(document.querySelector('[data-reading]'))accompaniment(true);
  }).catch(()=>{});
  return;
 }
 const rhythm=m.times||((m.topic==='frymemarrja'||m.id==='panika-fryma')?
  (Number(m.num)===3?[3,0,3]:Number(m.num)===4?[3,0,5]:[4,0,4]):null);
 const guide=rhythm&&!breathing?'<button class="pill guide-toggle" aria-pressed="true" data-action="guide">Ritmi vizual</button><p class="muted tiny">Ritëm orientues, i pavarur nga zëri. Ndiq frymën tënde.</p>':'';
 const orb=rhythm?'<div id="breath-orb" class="orb guided"><div id="breath-ball" aria-hidden="true"></div>':'<div class="orb">';
 const total=breathing?m.cycles*m.times.reduce((a,b)=>a+b):0;
 const transcript=breathing?'':'<details class="transcript"><summary>Lexo tekstin</summary><article class="reading">'+m.body.split('\n\n').map(p=>'<p>'+esc(p)+'</p>').join('')+'</article></details>';
 const link=m.parts?'/kategorite/'+m.topic:breathing?'/frymemarrja':'/meditimi';
 const panic=m.topic==='panika';
 shell(back(panic?'/kategorite/panika':link,m.parts?find(categories,m.topic).title:panic?'Panika':breathing?'Frymëmarrja':'Meditimet')+(panic||m.topic==='simptomat'?panicNotice():'')+'<section class="player"><h1>'+esc(m.title)+'</h1><p class="desc">'+(breathing?'Ndiq ritmin vetëm nëse të vjen rehat. Mund të ndalosh kur të duash.':m.desc)+'</p>'+orb+'<div class="orb-inner"><strong id="count"></strong><span id="unit"></span></div></div><div class="progress"><div id="progress"></div></div><p class="player-label" id="step"></p>'+guide+'<div class="actions">'+favoriteButton(m)+(breathing?playControl('run')+musicButton():voiceSwitch()+playControl('run'))+btn('Nga fillimi','restart','reset')+'</div><p id="guide-status" role="status" class="muted"></p></section>'+(m.parts?notice():'')+transcript+(m.parts?'<p class="muted">Mund të ndalosh në çdo çast. Mos e përdor gjatë drejtimit të automjetit.</p>':''),link,m.title);
 if(panic||['pohime','udhezuara','simptomat','sistemi-nervor'].includes(m.topic))document.querySelector('.transcript').open=true;
 if(session?.m.id===m.id && session.buffer){
  draw(session);animateBall(session);return;
 }
 const s=session={m,total,rhythm,guided:!!rhythm,elapsed:0,playing:false,loading:false,finished:false,controller:new AbortController()};
 draw(s);timer=setInterval(()=>tick(s),150);
}
function draw(s){
 if(s.buffer)refreshControls(s);
 if(!el('count'))return;
 if(!s.total){
  if(s.guided)paintBall(s,0);
  el('count').textContent=s.loading?'…':durationLabel(s.m);
  el('unit').textContent=s.loading?'':'MIN : SEK';
  el('step').textContent=s.loading?'Po ngarkohet audioja…':'Fillo kur të jesh gati.';
  el('progress').style.width='0%';return;
 }
 const m=s.m,left=Math.max(0,Math.ceil(s.total-s.elapsed));
 el('progress').style.width=100*s.elapsed/s.total+'%';
 if(!m.times||s.finished){
  el('count').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
  el('unit').textContent='KOHA';
 }
 if(s.guided)paintBall(s,s.elapsed);
 if(s.finished){el('step').textContent='Praktika përfundoi.';return}
 if(s.guided){
  if(m.times)el('unit').textContent='SEKONDA';
  if(!s.playing)el('step').textContent=s.elapsed?'Në pauzë':'Shtyp ▶ për të filluar.';
 }else{
  el('step').textContent=s.playing?'Po dëgjon audion':'Në pauzë';
 }
}
async function recording(s){
 return loadPart(s,s.m.id);
}
function mp3Url(kind,item){
 return '/audio/'+kind+'/'+encodeURIComponent(item)+'/lauren.mp3';
}
const missingMp3='Audioja mungon. Mund ta lexosh tekstin.';
async function loadPart(s,item){
 const audio=await fetch(mp3Url('meditimi',item),{signal:s.controller.signal});
 if(!audio.ok)throw Error(audio.status===404?missingMp3:'Audio HTTP '+audio.status);
 return ctx.decodeAudioData(await audio.arrayBuffer());
}
function runLabel(label,ic){
 document.querySelectorAll('[data-action="run"]').forEach(b=>setPlay(b,ic,label));
}
function stamp(seconds){
 const t=Math.floor(seconds);
 return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
}
function mountControls(s){
 if(el('mini'))return;
 document.body.classList.add('has-mini');
 document.querySelector('.nav').insertAdjacentHTML('afterbegin',`<section id="mini" aria-label="Luajtësi">
 <div><strong>${esc(s.m.title)}</strong>
 <button data-action="skip:-15" aria-label="15 sekonda prapa">↶ 15</button>
 ${playControl('run')}
 <button data-action="skip:15" aria-label="15 sekonda përpara">15 ↷</button>
 <button data-action="closeaudio" aria-label="Mbyll">${icon('close')}</button></div>
 <div><span id="played"></span><input id="seek" type="range" min="0" max="${s.total}" step="any" aria-label="Pozicioni i audios"><span>${stamp(s.total)}</span></div></section>`);
 const slider=el('seek');
 let pending;
 function commit(){
  clearTimeout(pending);
  if(session!==s||slider!==el('seek')||!slider.dataset.drag)return;
  delete slider.dataset.drag;
  seekSession(Number(slider.value));
 }
 slider.oninput=()=>{
  slider.dataset.drag='1';
  el('played').textContent=stamp(slider.value);
  clearTimeout(pending);
  pending=setTimeout(commit,100);
 };
 slider.onchange=slider.onpointerup=slider.onblur=commit;
 slider.onpointercancel=commit;
 refreshControls(s);
 runLabel(s.playing?'Pauzë':'Luaj',s.playing?'pause':'play');
}
function refreshControls(s){
 const slider=el('seek');
 if(!slider||slider.dataset.drag)return;
 slider.value=s.elapsed;
 el('played').textContent=stamp(s.elapsed);
 slider.setAttribute('aria-valuetext',stamp(s.elapsed));
}
function startBuffer(s){
 const src=ctx.createBufferSource();
 src.buffer=s.buffer;src.connect(ctx.destination);
 src.onended=()=>{if(s.source===src)finish(s)};
 s.started=ctx.currentTime-s.elapsed;
 src.start(0,s.elapsed);s.source=src;
}
function seekSession(value){
 const s=session;
 if(!s?.buffer||s.loading||!Number.isFinite(value))return;
 if(s.source){s.source.onended=null;s.source.stop();s.source=null}
 s.elapsed=Math.min(s.total,Math.max(0,value));
 if(s.elapsed>=s.total){
  s.finished=true;s.playing=false;stopBall(s);accompaniment(false);runLabel('Përsërit','play');
 }else{
  s.finished=false;
  if(s.playing)startBuffer(s);
 }
 draw(s);
}
function finish(s){
 if(session!==s)return;
 stopBall(s);s.finished=true;s.playing=false;s.elapsed=s.total;s.source=null;recordListen(s);
 accompaniment(false);runLabel('Përsërit','play');if(el('guide-status'))el('guide-status').textContent='';draw(s);
}
function tick(s){
 if(session!==s||!s.playing)return;
 s.elapsed=Math.min(s.total,Math.max(0,ctx.currentTime-s.started));
 recordListen(s);
 if(s.m.times&&s.elapsed>=s.total){finish(s);return}
 draw(s);
}
async function runSession(){
 const s=session;
 if(!s||s.loading)return;
 if(s.playing){
  tick(s);if(s.finished)return;
  stopBall(s);s.playing=false;runLabel('Vazhdo','play');draw(s);
  accompaniment(false,true);
  if(s.source){s.source.onended=null;s.source.stop();s.source=null}
  return;
 }
 const newPlayback=!s.buffer||s.finished;
 if(newPlayback&&!s.m.times)accompaniment(false,true);
 if(s.finished){s.elapsed=0;s.finished=false;s.logged=false}
 const button=document.querySelector('[data-action="run"]');
 s.loading=true;button.disabled=true;
 try{
  if(el('guide-status'))el('guide-status').textContent='';
  if(!s.m.times&&!s.buffer){runLabel('Po ngarkohet…','loading');draw(s)}
  await unlock();if(session!==s)return;
  if(!s.m.times){
   if(!s.buffer)s.buffer=await recording(s);
   if(session!==s)return;
   s.total=s.buffer.duration;
   rememberDuration(s.m,s.total);
   mountControls(s);
   if(!s.source)startBuffer(s);
   if(el('guide-status'))el('guide-status').textContent='';
  }
  s.started=ctx.currentTime-s.elapsed;
  s.playing=true;runLabel('Pauzë','pause');accompaniment(true,false,newPlayback&&!s.m.times);tick(s);animateBall(s);
 }catch(e){
  if(session!==s)return;
  s.playing=false;accompaniment(false);
  if(el('guide-status'))el('guide-status').textContent='Nuk u nis audioja. '+e.message;
  runLabel('Provo përsëri','play');
 }finally{
  s.loading=false;button.disabled=false;
  if(session===s)draw(s);
 }
}
function restartSession(){
 if(session.buffer){seekSession(0);if(session.playing)accompaniment(true,false,true);return}
 const m=session.m;clearInterval(timer);disposeSession();showSession(m);
}
