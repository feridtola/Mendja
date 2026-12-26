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
 if(music)unlock().catch(()=>toast('Prek përsëri për muzikën.'));
 accompaniment(Boolean(session?.playing||remoteAudio&&!remoteAudio.paused));
}
function disposeSession(){
 if(session){
  session.controller.abort();
  if(session.source){session.source.onended=null;session.source.stop()}
  session=null;
 }
 accompaniment(false);
}
// Estimate before the first listen. Keep measured lengths separate by voice and tempo.
function durationKey(item){
 return 'mendja:duration:075:'+currentVoice+':'+item.id+':'+item.body.length;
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
function showSession(m){
 const breathing=!!m.times;
 const total=breathing?m.cycles*m.times.reduce((a,b)=>a+b):0;
 const transcript=breathing?'':'<details class="transcript"><summary>Lexo meditimin</summary><article class="reading">'+m.body.split('\n\n').map(p=>'<p>'+esc(p)+'</p>').join('')+'</article></details>';
 const link=m.parts?'/kategorite/'+m.topic:breathing?'/frymemarrja':'/meditimi';
 const panic=m.topic==='panika';
 shell(back(panic?'/kategorite/panika':link,m.parts?find(categories,m.topic).title:panic?'Panika':breathing?'Frymëmarrja':'Meditimet')+(panic?panicNotice():'')+'<section class="player"><h1>'+esc(m.title)+'</h1><p class="desc">'+(breathing?'Ndiq ritmin vetëm nëse të vjen rehat. Mund të ndalosh kur të duash.':m.desc)+'</p><div class="orb"><div class="orb-inner"><strong id="count"></strong><span id="unit"></span></div></div><div class="progress"><div id="progress"></div></div><p class="player-label" id="step"></p><div class="actions">'+(breathing?'':voiceSwitch())+playControl('run')+btn('Nga fillimi','restart','reset')+'</div><p id="guide-status" role="status" class="muted"></p></section>'+transcript+(m.parts?'<p class="muted">Mund të ndalosh në çdo çast. Mos e përdor gjatë drejtimit të automjetit.</p>'+notice():''),link,m.title);
 if(panic)document.querySelector('.transcript').open=true;
 const s=session={m,total,elapsed:0,playing:false,loading:false,finished:false,controller:new AbortController()};
 draw(s);timer=setInterval(()=>tick(s),150);
}
function draw(s){
 if(!s.total){
  el('count').textContent=s.loading?'…':durationLabel(s.m);
  el('unit').textContent=s.loading?'':'MIN : SEK';
  el('step').textContent=s.loading?'Po përgatitet meditimi i plotë…':'Fillo kur të jesh gati.';
  el('progress').style.width='0%';return;
 }
 const m=s.m,left=Math.max(0,Math.ceil(s.total-s.elapsed));
 el('progress').style.width=100*s.elapsed/s.total+'%';
 el('count').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
 el('unit').textContent='KOHA';
 if(s.finished){el('step').textContent='Praktika përfundoi.';return}
 if(m.times){
  const [a,b,c]=m.times,t=Math.floor(s.elapsed)%(a+b+c);
  el('count').textContent=t<a?a-t:t<a+b?a+b-t:a+b+c-t;
  el('unit').textContent='SEKONDA';
  el('step').textContent=t<a?'Merr frymë':t<a+b?'Mbaje':'Nxirre ngadalë';
 }else{
  const gap=s.gaps?.find(([start,end])=>s.elapsed>=start&&s.elapsed<end);
  el('step').textContent=!s.playing?'Në pauzë':gap?
   'Pauzë e udhëzuar · '+Math.ceil(gap[1]-s.elapsed)+' s':'Po dëgjon meditimin';
 }
}
async function recording(s){
 const m=s.m;
 if(!m.parts)return loadPart(s,m.id);
 s.gaps=[];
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
  if(m.pauses[i]){
   const start=frames/ctx.sampleRate;
   frames+=Math.round(m.pauses[i]*ctx.sampleRate);
   s.gaps.push([start,frames/ctx.sampleRate]);
  }
 }
 // decodeAudioData resamples every segment to the context rate.
 const result=ctx.createBuffer(1,frames,ctx.sampleRate);
 chunks.forEach((chunk,i)=>result.copyToChannel(chunk.getChannelData(0),0,offsets[i]));
 return result;
}
async function loadPart(s,item){
 const signal=s.controller.signal;
 const res=await fetch('/api/audio',{method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({kind:'meditimi',item,voice:currentVoice}),signal});
 const data=await res.json();
 if(!res.ok)throw Error(data.error||'ElevenLabs: '+res.status);
 if(!/^\/api\/audio\/files\/[a-f0-9]{64}\.mp3$/.test(data.url))throw Error('Adresa e audios nuk është e vlefshme.');
 const audio=await fetch(data.url,{signal});
 if(!audio.ok)throw Error('Audio HTTP '+audio.status);
 return ctx.decodeAudioData(await audio.arrayBuffer());
}
function runLabel(label,ic){setPlay(document.querySelector('[data-action="run"]'),ic,label)}
function finish(s){
 if(session!==s)return;
 s.finished=true;s.playing=false;s.elapsed=s.total;s.source=null;
 accompaniment(false);runLabel('Përsërit','play');el('guide-status').textContent='';draw(s);
}
function tick(s){
 if(session!==s||!s.playing)return;
 s.elapsed=Math.min(s.total,Math.max(0,ctx.currentTime-s.started));
 if(s.m.times&&s.elapsed>=s.total){finish(s);return}
 draw(s);
}
async function runSession(){
 const s=session;
 if(!s||s.loading)return;
 if(s.playing){
  tick(s);if(s.finished)return;
  s.playing=false;runLabel('Vazhdo','play');draw(s);
  await ctx.suspend();return;
 }
 if(s.finished){s.elapsed=0;s.finished=false}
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
  s.playing=true;runLabel('Pauzë','pause');accompaniment(!s.m.times);tick(s);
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
