'use strict';
const breaths=[
 {id:'frymemarrja-478',title:'Frymëmarrja 4-7-8',times:[4,7,8],cycles:4},
 {id:'ritmi',title:'Ritëm i barabartë',times:[4,0,4],cycles:12},
 {id:'mbremje',title:'Frymëmarrja në shtrat',times:[3,0,5],cycles:15}
];
let ctx,keys,beat,phrase=0,nextNote=0,session=null;
const el=id=>document.getElementById(id);
function unlock(){
 if(!ctx){
  ctx=new (window.AudioContext||window.webkitAudioContext)();
  keys=ctx.createGain();keys.gain.value=0;keys.connect(ctx.destination);
 }
 return ctx.resume();
}
// Original slow piano miniature. Each partial decays separately after the hammer attack.
const bars=[[41,53,60,67,69,65],[45,52,60,64,71,67],[38,50,57,65,64,60],[43,53,59,62,69,65],
 [48,55,64,67,72,71],[40,52,59,64,67,62],[46,53,62,65,69,67],[43,50,59,65,64,62]];
function pianoNote(midi,t,velocity){
 const hz=440*2**((midi-69)/12);
 for(const [multiple,level,decay] of [[1,1,4.6],[1.002,.32,3.8],[2.001,.35,2.1],[3.005,.13,1.3],[4.01,.05,.6]]){
  const tone=ctx.createOscillator(),amp=ctx.createGain();
  tone.frequency.value=hz*multiple;
  amp.gain.setValueAtTime(0,t);
  amp.gain.linearRampToValueAtTime(velocity*level,t+.014);
  amp.gain.exponentialRampToValueAtTime(.00001,t+decay);
  tone.connect(amp);amp.connect(keys);tone.start(t);tone.stop(t+decay+.01);
 }
}
function score(){
 nextNote=Math.max(nextNote,ctx.currentTime+.015);
 while(nextNote<ctx.currentTime+.45){
  const i=phrase%6,bar=bars[Math.floor(phrase/6)%bars.length];
  pianoNote(bar[i],nextNote,i===0?.34:i===4?.23:.16);
  nextNote+=[1.11,.57,.55,1.13,.56,.58][i];phrase++;
 }
}
function accompaniment(on){
 if(!ctx)return;
 clearInterval(beat);
 const enabled=music&&on;
 keys.gain.setTargetAtTime(enabled ? 0.081 : 0,ctx.currentTime,.11);
 if(enabled){score();beat=setInterval(score,200)}
}
function switchMusic(b){
 music=!music;b.setAttribute('aria-pressed',String(music));
 // Changing the preference must never resume a paused voice or timer.
 if(!session?.playing&&(!remoteAudio||remoteAudio.paused))return;
 if(music)unlock().catch(()=>toast('Prek përsëri për muzikën.'));
 accompaniment(music);
}
function disposeSession(){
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
 return 'mendja:duration:075:'+(item.parts?'single-v1:':'')+currentVoice+':'+item.id+':'+item.body.length;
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
 if(session!==s||!s.playing||!s.guided)return;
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
 const rhythm=m.times||((m.topic==='frymemarrja'||m.id==='panika-fryma')?
  (Number(m.num)===3?[3,0,3]:Number(m.num)===4?[3,0,5]:[4,0,4]):null);
 const guide=rhythm&&!breathing?'<button class="pill guide-toggle" aria-pressed="true" data-action="guide">Ritmi vizual</button><p class="muted tiny">Ritëm orientues, i pavarur nga zëri. Ndiq frymën tënde.</p>':'';
 const orb=rhythm?'<div id="breath-orb" class="orb guided"><div id="breath-ball" aria-hidden="true"></div>':'<div class="orb">';
 const total=breathing?m.cycles*m.times.reduce((a,b)=>a+b):0;
 const transcript=breathing?'':'<details class="transcript"><summary>Lexo tekstin</summary><article class="reading">'+m.body.split('\n\n').map(p=>'<p>'+esc(p)+'</p>').join('')+'</article></details>';
 const link=m.parts?'/kategorite/'+m.topic:breathing?'/frymemarrja':'/meditimi';
 const panic=m.topic==='panika';
 shell(back(panic?'/kategorite/panika':link,m.parts?find(categories,m.topic).title:panic?'Panika':breathing?'Frymëmarrja':'Meditimet')+(panic||m.topic==='simptomat'?panicNotice():'')+'<section class="player"><h1>'+esc(m.title)+'</h1><p class="desc">'+(breathing?'Ndiq ritmin vetëm nëse të vjen rehat. Mund të ndalosh kur të duash.':m.desc)+'</p>'+orb+'<div class="orb-inner"><strong id="count"></strong><span id="unit"></span></div></div><div class="progress"><div id="progress"></div></div><p class="player-label" id="step"></p>'+guide+'<div class="actions">'+favoriteButton(m)+(breathing?playControl('run')+musicButton():voiceSwitch()+playControl('run'))+btn('Nga fillimi','restart','reset')+'</div><p id="guide-status" role="status" class="muted"></p></section>'+transcript+(m.parts?'<p class="muted">Mund të ndalosh në çdo çast. Mos e përdor gjatë drejtimit të automjetit.</p>'+notice():''),link,m.title);
 if(panic||['pohime','udhezuara','simptomat','sistemi-nervor'].includes(m.topic))document.querySelector('.transcript').open=true;
 const s=session={m,total,rhythm,guided:!!rhythm,elapsed:0,playing:false,loading:false,finished:false,controller:new AbortController()};
 draw(s);timer=setInterval(()=>tick(s),150);
}
function draw(s){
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
 const m=s.m;
 if(!m.parts)return loadPart(s,m.id);
 if(currentVoice==='Grua'){
  const full=await loadPart(s,m.id,true);
  if(full)return full;
  // Retain existing segmented recordings until the replacement is ready.
 }
 const chunks=[];
 const offsets=[];
 let frames=0;
 for(let i=0;i<m.parts.length;i++){
  if(s.controller.signal.aborted)throw Error('Anuluar');
  el('guide-status').textContent='Po ngarkohet pjesa '+(i+1)+' / '+m.parts.length;
  const chunk=await loadPart(s,m.id+'.'+i);
  offsets.push(frames);
  chunks.push(chunk);
  frames+=chunk.length;
 }
 // decodeAudioData resamples every segment to the context rate.
 const result=ctx.createBuffer(1,frames,ctx.sampleRate);
 chunks.forEach((chunk,i)=>result.copyToChannel(chunk.getChannelData(0),0,offsets[i]));
 return result;
}
function mp3Url(kind,item){
 return '/audio/'+kind+'/'+encodeURIComponent(item)+'/'+(currentVoice==='Grua'?'lauren':'roger')+'.mp3';
}
const missingMp3='MP3 mungon për këtë zë. Provo zërin tjetër ose lexo tekstin.';
async function loadPart(s,item,optional=false){
 const audio=await fetch(mp3Url('meditimi',item),{signal:s.controller.signal});
 if(optional&&audio.status===404)return null;
 if(!audio.ok)throw Error(audio.status===404?missingMp3:'Audio HTTP '+audio.status);
 return ctx.decodeAudioData(await audio.arrayBuffer());
}
function runLabel(label,ic){setPlay(document.querySelector('[data-action="run"]'),ic,label)}
function finish(s){
 if(session!==s)return;
 stopBall(s);s.finished=true;s.playing=false;s.elapsed=s.total;s.source=null;recordListen(s);
 accompaniment(false);runLabel('Përsërit','play');el('guide-status').textContent='';draw(s);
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
  clearInterval(beat);
  await ctx.suspend();return;
 }
 if(s.finished){s.elapsed=0;s.finished=false;s.logged=false}
 const button=document.querySelector('[data-action="run"]');
 s.loading=true;button.disabled=true;
 try{
  el('guide-status').textContent='';
  if(!s.m.times&&!s.buffer){runLabel('Po ngarkohet…','loading');draw(s)}
  await unlock();if(session!==s)return;
  if(!s.m.times){
   if(!s.buffer)s.buffer=await recording(s);
   if(session!==s)return;
   s.total=s.buffer.duration;
   rememberDuration(s.m,s.total);
   if(!s.source){
    const src=ctx.createBufferSource();
    src.buffer=s.buffer;src.connect(ctx.destination);
    src.onended=()=>{if(s.source===src)finish(s)};
    src.start();s.source=src;
   }
   el('guide-status').textContent=currentVoice==='Grua'?'Lauren':'Roger';
  }
  s.started=ctx.currentTime-s.elapsed;
  s.playing=true;runLabel('Pauzë','pause');accompaniment(true);tick(s);animateBall(s);
 }catch(e){
  if(session!==s)return;
  s.playing=false;accompaniment(false);
  el('guide-status').textContent='Nuk u nis audioja. '+e.message;
  runLabel('Provo përsëri','play');
 }finally{
  s.loading=false;button.disabled=false;
  if(session===s)draw(s);
 }
}
function restartSession(){
 const m=session.m;clearInterval(timer);disposeSession();showSession(m);
}
