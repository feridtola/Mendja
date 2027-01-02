'use strict';
const app=document.getElementById('app'), modal=document.getElementById('modal');
const paths={
lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
wind:'<path d="M3 8h12a3 3 0 1 0-3-3M2 12h17a3 3 0 1 1-3 3M5 16h6a3 3 0 1 1-3 3"/>',
waves:'<path d="M2 6c3-4 5 4 9 0s6 4 11 0M2 12c3-4 5 4 9 0s6 4 11 0M2 18c3-4 5 4 9 0s6 4 11 0"/>',
rain:'<path d="M5 15a5 5 0 0 1 1-10 6 6 0 0 1 11 3 4 4 0 0 1 1 8M9 15v5M13 17v5M17 15v4"/>',
moon:'<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>',
buoy:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="M5 5l4 4m6 6 4 4M5 19l4-4m6-6 4-4"/>',heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1A5.5 5.5 0 0 0 3 12.4l9 9 8.8-9a5.5 5.5 0 0 0 0-7.8Z"/>',
flame:'<path d="M12 2c1 6-5 7-5 12a5 5 0 0 0 10 0c0-2-1-3-2-4 4 2 6 5 5 9-2 4-9 5-13 2C0 16 6 9 12 2Z"/>',
drop:'<path d="M12 2C8 8 4 12 4 16a8 8 0 0 0 16 0c0-4-4-8-8-14Z"/>',
users:'<circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 5v2"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2 6-6 2 2-6 6-2Z"/>',
quote:'<path d="M3 5h6v8c0 3-2 5-5 6v-3c2-1 2-2 2-3H3zM15 5h6v8c0 3-2 5-5 6v-3c2-1 2-2 2-3h-3z"/>',
book:'<path d="M12 6c-3-3-6-3-10-2v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-4-1-7-1-10 2Zm0 0v15"/>',
logout:'<path d="M10 4H4v16h6M10 12h11m-5-5 5 5-5 5"/>',
arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',back:'<path d="M20 12H5m6-6-6 6 6 6"/>',
sad:'<circle cx="12" cy="12" r="9"/><path d="M8 16c2-3 6-3 8 0M8 9h.01M16 9h.01"/>',neutral:'<circle cx="12" cy="12" r="9"/><path d="M8 15h8M8 9h.01M16 9h.01"/>',smile:'<circle cx="12" cy="12" r="9"/><path d="M8 14c2 4 6 4 8 0M8 9h.01M16 9h.01"/>',grin:'<circle cx="12" cy="12" r="9"/><path d="M7 13h10c0 5-10 5-10 0ZM8 9h.01M16 9h.01"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',headphones:'<path d="M3 14v-3a9 9 0 0 1 18 0v3M3 14a3 3 0 0 1 6 0v4a3 3 0 0 1-6 0v-4Zm12 0a3 3 0 0 1 6 0v4a3 3 0 0 1-6 0z"/>',
square:'<rect x="4" y="4" width="16" height="16" rx="2"/>',check:'<path d="m5 12 4 4L19 6"/>',volume:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12"/>',plus:'<path d="M12 5v14M5 12h14"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',pause:'<path d="M9 5v14M15 5v14"/>',play:'<path d="m8 5 12 7-12 7Z"/>',reset:'<path d="M3 12a9 9 0 1 1 3 7M3 5v7h7"/>'
};
function icon(name){return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+(paths[name]||paths.heart)+'</svg>'}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
Object.assign(paths,{
 leaf:'<path d="M5 18C1 7 11 4 21 3c0 12-4 19-16 15ZM3 21 16 8m-6 6V9m2 3h5"/>',
 profile:'<circle cx="12" cy="7" r="4"/><path d="M4 22v-2a8 7 0 0 1 16 0v2Z"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 6 6"/>',
 play:'<path d="M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z" fill="currentColor" stroke="none"/>'
});
const nav=[['/','Sot','sun'],['/favoritet','Favoritet','heart'],['/sos','SOS','buoy'],['/kategorite','Kategoritë','compass'],['/profili','Profili','profile']];
let user=null, state={moods:[],notes:[],read:[]}, demo=false, timer=null, audioActive=false, currentVoice='Grua', music=window.MendjaMusic?.enabledMusic() ?? true, toastTimer;
const find=(arr,id)=>arr.find(x=>x.id===id);
const dateKey=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const fmtDate=d=>sqDate(new Date(d+'T12:00:00'))+' '+d.slice(0,4);
const arrow=()=>icon('arrow');
const back=(href,label)=>'<a data-return class="back" href="'+href+'">'+icon('back')+esc(history.state?.from?'Kthehu':label)+'</a>';
const heading=(ey,title,desc)=>'<section class="page-head"><div class="eyebrow">'+esc(ey)+'</div><h1>'+esc(title)+'</h1><p>'+esc(desc)+'</p></section>';
const notice=(showSearch=true,onHome=false)=>`<aside class="notice compact-help">
 <strong>Në rast urgjence</strong>
 <div class="help-actions">
 <a href="tel:112" aria-label="Telefono 112"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 2H3a2 2 0 0 0-2 2c1 10 9 18 19 19a2 2 0 0 0 2-2v-3l-6-3-2 2a16 16 0 0 1-7-7l2-2Z"/></svg>112</a>
 ${showSearch?'<a href="/sos/psikolog"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 5L9 2L15 5L21 2V19L15 22L9 19L3 22ZM9 2V19M15 5V22"/></svg>Gjej një psikolog</a>':''}
 </div>
 ${onHome?'<div style="margin-top:8px">Mendja nuk zëvendëson ndihmën e një psikologu. Në rast urgjence, telefono menjëherë 112 në Kosovë, në Shqipëri ose në BE.</div>':''}
 <details><summary>Më shumë</summary>
 Në Kosovë, në Shqipëri dhe në BE telefono 112 në rast urgjence.<br>
 Ambulanca në Kosovë · <a href="tel:194">194</a> nga celulari ose <a href="tel:94">94</a> nga telefoni fiks.<br>
 Ambulanca në Shqipëri · <a href="tel:127">127</a>.<br>Mendja nuk zëvendëson ndihmën profesionale.
 </details></aside>`;

const btn=(label,action,ic='',style='')=>'<button type="button" class="button '+style+'" data-action="'+action+'">'+(ic?icon(ic):'')+esc(label)+'</button>';
const linkbtn=(label,href,style='',ic='')=>'<a class="button '+style+'" href="'+href+'">'+esc(label)+(ic?icon(ic):'')+'</a>';
function toast(t){clearTimeout(toastTimer);document.getElementById('toast').innerHTML='<div class="toast">'+esc(t)+'</div>';toastTimer=setTimeout(()=>document.getElementById('toast').innerHTML='',3500)}
async function api(url, data){const r=await fetch(url,data===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});let j=await r.json();if(!r.ok)throw Error(j.error||'Gabim.');return j}
// Serialize full-state writes so a slow listen update cannot overwrite a newer mood.
let pendingSave=Promise.resolve();
function save(){
 const owner=state,local=demo;
 const snapshot=JSON.stringify(owner);
 pendingSave=pendingSave.then(async()=>{
  if(owner!==state)return false;
  try{
   if(local)localStorage.setItem('mendja-demo',snapshot);
   else await api('/api/state',JSON.parse(snapshot));
   return true;
  }catch(e){toast(e.message);return false}
 });
 return pendingSave;
}
function navigate(path){history.pushState({from:location.pathname},'',path);scrollTo(0,0);render();if(location.hash==='#gjendja')document.getElementById('gjendja')?.scrollIntoView()}
let remoteAudio=null,audioEpoch=0,voiceAbort=null;
function statusVoice(message,error=false){
 const el=document.getElementById('voice-status');if(el){el.textContent=message;el.classList.toggle('error',error)}
}
function playerMarkup(){return '<section id="voice-panel" class="voice-panel" hidden><div id="voice-status" role="status" aria-live="polite"></div><audio id="voice-audio" controls preload="metadata" playsinline hidden></audio><div class="voice-links"><button type="button" class="pill" data-action="cancelvoice" id="cancel-voice" hidden>Anulo ngarkimin</button><a id="voice-file" href="#" target="_blank" rel="noopener" hidden>Hap MP3</a><a id="voice-download" href="#" download="mendja.mp3" hidden>Shkarko MP3</a></div></section>'}
function stopAudio(){
 accompaniment(false);
 audioEpoch++; if(voiceAbort){voiceAbort.abort();voiceAbort=null}
 if(remoteAudio){const old=remoteAudio;remoteAudio=null;old.onplaying=null;old.onpause=null;old.onended=null;old.onerror=null;old.onloadedmetadata=null;old.onwaiting=null;old.pause();old.removeAttribute('src');old.load();old.hidden=true}
 const panel=document.getElementById('voice-panel');if(panel)panel.hidden=true;
 if('speechSynthesis' in window)speechSynthesis.cancel();audioActive=false
}
function resetVoiceButtons(){document.querySelectorAll('[data-action="listen"],[data-action="medvoice"]').forEach(b=>setPlay(b,'play','Luaj'))}
async function playVoice(kind,item,text,b){
 if(music)unlock().catch(()=>toast("Muzika nuk mund të niset."));
 if(remoteAudio){
  if(remoteAudio.paused){try{await remoteAudio.play()}catch(e){statusVoice('Shtyp ▶ në player ose Hap MP3.',true)}}
  else remoteAudio.pause();
  return
 }
 if(audioActive)return;
 stopAudio();const epoch=audioEpoch;audioActive=true;voiceAbort=new AbortController();setPlay(b,'loading','Po ngarkohet…');
 const cancel=el('cancel-voice');cancel.hidden=false;
 const panel=document.getElementById('voice-panel');panel.hidden=false;
 document.getElementById('voice-file').hidden=true;document.getElementById('voice-download').hidden=true;
 statusVoice('Po hapet MP3 lokale…');
 try{
  const url=mp3Url(kind,item);
  const res=await fetch(url,{method:'HEAD',signal:voiceAbort.signal});
  if(epoch!==audioEpoch)return;
  if(!res.ok){
   audioActive=false;resetVoiceButtons();statusVoice(missingMp3,true);return;
  }
  remoteAudio=document.getElementById('voice-audio');const a=remoteAudio;
  const file=document.getElementById('voice-file'),download=document.getElementById('voice-download');
  file.href=url;file.hidden=false;download.href=url;download.download='mendja-'+item+'.mp3';download.hidden=false;
  a.hidden=false;a.muted=false;a.volume=1;
  statusVoice('Po ngarkohet audioja…');
  a.onloadedmetadata=()=>{if(epoch!==audioEpoch)return;
   rememberDuration(selectedSpeech,a.duration);
   el('speech-duration').textContent=durationLabel(selectedSpeech);
   if(a.paused)statusVoice('Gati · '+durationLabel(selectedSpeech)+'. Shtyp ▶.')};
  let restartMusic=true;
  a.onplaying=()=>{if(epoch!==audioEpoch)return;accompaniment(true,false,restartMusic);restartMusic=false;setPlay(b,'pause','Pauzë');statusVoice('Po luhet')};
  a.onpause=()=>{if(epoch===audioEpoch)accompaniment(false,true);if(epoch!==audioEpoch)return;setPlay(b,'play','Luaj');statusVoice('Në pauzë. Shtyp ▶ për të vazhduar.')};
  a.onwaiting=()=>{if(epoch===audioEpoch)accompaniment(false,true);if(epoch===audioEpoch)statusVoice('Po ngarkohet audioja…')};
  a.onended=()=>{restartMusic=true;if(epoch===audioEpoch)accompaniment(false);if(epoch!==audioEpoch)return;setPlay(b,'play','Luaj');statusVoice('Audioja përfundoi.')};
  a.onerror=()=>{if(epoch===audioEpoch)accompaniment(false);if(epoch!==audioEpoch)return;statusVoice('Gabim i player-it ('+(a.error?.code||'e panjohur')+'). Provo Hap MP3.',true);setPlay(b,'play','Luaj')};
  a.src=url;a.load();
  // Safari / mobile may block autoplay after an asynchronous API call.
  // The visible player is always available for a direct, user-initiated play.
  try{await a.play()}catch(e){if(epoch===audioEpoch){statusVoice('Audioja është gati. Shtyp ▶ në player.');setPlay(b,'play','Luaj')}}
 }catch(error){if(epoch!==audioEpoch)return;audioActive=false;resetVoiceButtons();statusVoice('Lidhja me serverin dështoi. '+(error.message||''),true)}
 finally{if(epoch===audioEpoch)cancel.hidden=true}
}
function cleanup(){
 const path=location.pathname;
 if(user && session?.buffer && (/^\/kategorite(?:\/[^/]+)?\/?$/.test(path) && !path.includes('/tingujt') || path==='/meditimi/'+session.m.id)){
  stopBall(session);
  return;
 }
 endNature();disposeSession();if(timer){clearInterval(timer);timer=null}stopAudio()}
function bottomMenu(section){
 const fromFavorites=history.state?.from==='/favoritet'&&/^\/(meditimi|frymemarrja|fjalime)\//.test(location.pathname);
 const parent=fromFavorites?'favoritet':section.split('/')[1];
 const current=({meditimi:'kategorite',fjalime:'kategorite',frymemarrja:'kategorite',ditari:'profili'})[parent]||parent;
 return `<nav class="nav" aria-label="Menuja"><div class="nav-inner">${nav.map(([url,label,ic])=>
  `<a href="${url}" ${url==='/'+current?'class="active" aria-current="page"':''}>${icon(ic)}<span>${label}</span></a>`
 ).join('')}</div></nav>`;
}
function shell(content,section,title){
 const isHome=content.startsWith('<section class="lake"');
 const header=isHome||content.startsWith('<div class="subhead"')?'':'<header class="header"><div class="header-inner"><a class="brand" href="/"><img class="logo" src="/static/breeze.svg" width="44" height="44" alt="">Mendja</a><a class="iconbtn" href="/profili" aria-label="Profili">'+icon('profile')+'</a></div></header>';
 document.title=title+' — Mendja';
 app.innerHTML=header+'<main class="workspace'+(isHome?' home':'')+'">'+content+'</main>'+bottomMenu(section);
 if(session?.buffer)mountControls(session);
}
const moodIcons=['rain','sad','neutral','smile','grin'];
const moodNames=['Shumë keq','Keq','Në mes','Mirë','Shumë mirë'];
// A saved mood belongs to the history. Only a fresh click opens the picker.
function listeningShelf(now=new Date()){
 const day=Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000);
 const first=['meditimi','pohime','frymemarrja','gjumi','udhezuara'];
 const topics=new Set([...first,...categories.map(c=>c.id)]);
 const cards=[];
 for(const topic of topics){
  const tracks=series.filter(m=>m.topic===topic&&m.textOnly===false);
  if(!tracks.length)continue;
  const m=tracks[day%tracks.length], tile=topicEmblems[topic];
  const art=tile>=12?'background-image:url(/static/body-mind.png);background-size:200% 100%;background-position:'+(tile-12)*100+'% center':
   'background-position:'+(tile%4)*100/3+'% '+Math.floor(tile/4)*50+'%';
  cards.push(`<button class="day-card listen-card" data-action="start" data-category="${esc(m.topic)}" data-url="/meditimi/${esc(m.id)}">
   <span class="listen-art" style="${art}" aria-hidden="true"></span>
   <small>${esc(m.tag)}</small>
   <span><strong>${esc(m.title)}</strong><span class="listen-time">${icon('play')} Luaj · ${durationLabel(m)}</span></span>
  </button>`);
 }
 return cards.length?`<section class="listening"><h2>Çfarë do të dëgjosh sot?</h2><div class="day-strip">${cards.join('')}</div></section>`:'';
}
function home(activeMood=null){
const d=new Date();
const recent=state.moods.slice().sort((a,b)=>a.date.localeCompare(b.date)).slice(-7);const hist=recent.length>1?'<div class="history">'+recent.map(x=>'<div class="history-item"><span>'+icon(moodIcons[x.value])+'</span>'+esc(fmtDate(x.date).split(' ').slice(0,2).join(' '))+'</div>').join('')+'</div>':'<p class="muted">Regjistro humorin disa ditë dhe do të shohësh këtu si lëviz.</p>';
shell(dashboard(d)+'<section id="gjendja" class="card mood"><div class="between"><h2>Si ndihesh tani?</h2><span class="muted tiny">Një prekje mjafton</span></div><div class="mood-grid">'+moodNames.map((x,i)=>'<button class="mood-button '+(activeMood===i?'selected':'')+'" data-action="mood:'+i+'" aria-pressed="'+(activeMood===i)+'">'+moodFace(i,activeMood===i)+esc(x)+'</button>').join('')+'</div></section>'+(activeMood!==null?'<section class="suggestion">'+feelingPicker()+'</section>':'')+listeningShelf()+inspirationShelf()+'<div class="mood-log">'+hist+'</div>'+notice(true,true),'/','Kujdes për mendjen tënde');updatePicks()}
function category(c){
 if(!topicTracks(c).length){
  const header='<div class="subhead"><a class="circle" data-return href="/kategorite" aria-label="Kthehu">'+icon('back')+'</a><h1>'+esc(c.title)+'</h1></div>';
  const content='<section class="card upcoming"><div class="upcoming-art" aria-hidden="true"></div><h2>Audiot vijnë së shpejti</h2><p>'+esc(c.intro)+'</p>'+linkbtn('Shfleto kategoritë','/kategorite','','arrow')+'</section>';
  return shell(header+'<div data-topic="'+c.id+'">'+content+'</div>'+notice(),'/kategorite',c.title);
 }
 const old=find(previousTopics,c.id);
 const extra=c.id==='meditimi'?'<a class="support" href="/meditimi">Arkivi '+arrow()+'</a>':'';
 const extras={meditimi:['skanimi-trupit'],gjumi:['qetesimi-para-gjumit'],udhezuara:['bregu']};
 const added=(extras[c.id]||[]).map(id=>find(archive,id)).filter(Boolean);
 const timers=c.id==='frymemarrja'?'<h2>Ushtrime me kohëmatës</h2>'+playlist(breaths)+'<h2>Tekste</h2>':'';
 shell(subhead(c.title,'/kategorite',c.id==='ditari')+(['panika','simptomat'].includes(c.id)?panicNotice():'')+timers+playlist([...topicTracks(c),...added])+extra+
  (old?practiceDetails(old):'')+notice(),'/kategorite',c.title)
}
function practiceDetails(c){return '<p class="category-intro">'+esc(c.intro)+'</p><div class="eyebrow">SI SHFAQET</div><div class="chips">'+c.symptoms.map(t=>'<span class="chip">'+esc(t)+'</span>').join('')+'</div><div class="eyebrow">PROVO NJË USHTRIM</div>'+c.practices.map(([t,d,...steps],i)=>'<section class="card practice"><span class="num">'+String(i+1).padStart(2,'0')+'</span><div><h3>'+esc(t)+'</h3><p>'+esc(d)+'</p><ol>'+steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol></div></section>').join('')}
function voiceSwitch(){return musicButton()}
function musicButton(){return '<button class="pill" data-action="music" aria-pressed="'+music+'">'+icon('volume')+' Muzika</button>'}
let selectedSpeech=null;
function speech(s){selectedSpeech=s;shell(back('/kategorite','Temat')+'<div class="eyebrow">'+s.tag+' · <span id="speech-duration">'+durationLabel(s)+'</span></div><h1>'+s.title+'</h1><div class="actions speech-controls">'+favoriteButton(s)+btn(state.read.includes(s.id)?'Lexuar':'Shëno si lexuar','markread',state.read.includes(s.id)?'check':'square')+voiceSwitch()+'</div>'+'<article class="reading">'+s.body.split('\n\n').map(p=>'<p>'+esc(p)+'</p>').join('')+'</article>','/kategorite',s.title)}
function journal(){let html=heading('Vetëm për sytë e tu','Ditari','Shkrimi i jep një vend mendimeve që rrotullohen pa pushim. Nuk duhet të jetë i bukur. Duhet vetëm të dalë.');html=html.replace('class="page-head"','class="page-head journal-head"')+btn('Shënim i ri','newnote','plus','primary');if(!state.notes.length)html+='<section class="empty">'+icon('book')+'<div class="empty-title">Faqja e parë është bosh.</div><p class="muted">Nis me një fjali: çfarë mbaj mend nga sot?</p>'+btn('Shkruaj','newnote','plus')+'</section>';else html+='<div class="section-title">'+state.notes.slice().reverse().map(n=>'<article class="card note"><div class="eyebrow">'+esc(fmtDate(n.date))+'</div><h3>'+esc(n.title||'Shënim')+'</h3><p style="white-space:pre-wrap">'+esc(n.body)+'</p><div class="actions note-controls">'+btn('Ndrysho','edit:'+n.id)+btn('Fshi','delete:'+n.id,'','delete')+'</div></article>').join('')+'</div>';shell(html,'/ditari','Ditari')}
function noteDialog(id){const n=id?state.notes.find(x=>x.id===id):null;modal.innerHTML='<div class="overlay"><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="modal-heading"><button class="iconbtn close" data-action="close" aria-label="Mbyll">'+icon('close')+'</button><h2 id="modal-heading">'+(n?'Ndrysho shënimin':'Shënim i ri')+'</h2><form id="note-form" data-id="'+esc(id||'')+'"><label for="title">Titulli (opsional)</label><input id="title" placeholder="Si e quaj këtë ditë?" value="'+esc(n?.title||'')+'" maxlength="120"><label for="note">Shënimi</label><textarea id="note" required placeholder="Shkruaj lirshëm. Askush tjetër nuk e lexon." maxlength="30000">'+esc(n?.body||'')+'</textarea><div class="actions">'+btn('Anulo','close')+'<button class="button primary" type="submit">Ruaj</button></div></form></div></div>';document.getElementById('title').focus()}
function auth(){cleanup();const reg=location.pathname==='/register';document.title='Mendja — '+(reg?'Regjistrohu':'Hyr');app.innerHTML='<div class="login"><div class="login-box"><div class="brand"><img class="logo" src="/static/breeze.svg" width="44" height="44" alt="">Mendja</div><h1>'+(reg?'Krijo llogari':'Mirë se u ktheve')+'</h1><p class="muted">'+(reg?'Regjistrohu në Mendja':'Hyr në llogarinë tënde')+'</p><form id="auth-form" data-mode="'+(reg?'register':'login')+'">'+(reg?'<label for="name">Emri</label><input id="name" required autocomplete="name">':'')+'<label for="email">Email</label><input id="email" type="email" required autocomplete="email"><label for="password">Fjalëkalimi</label><input id="password" type="password" required '+(reg?'minlength="10" autocomplete="new-password"':'autocomplete="current-password"')+'><div id="auth-error" class="error"></div><button type="submit" class="button primary">'+(reg?'Regjistrohu':'Hyr')+'</button></form><p class="muted">'+(reg?'Ke llogari? <a href="/login">Hyr</a>':'Nuk ke llogari? <a href="/register">Krijo llogari</a>')+'</p><button class="button" data-action="demo">Vazhdo pa llogari (demo)</button><p class="tiny muted">Demo: të dhënat ruhen vetëm në këtë shfletues.</p></div></div>'}
function render(){cleanup();modal.innerHTML='';const p=location.pathname.replace(/\/$/,'')||'/',[_,section,id]=p.split('/');if(!user||section==='login'||section==='register'){auth();return}if(p==='/kategorite/tingujt')naturePage();else if(section==='favoritet')favoritesPage();else if(section==='qetesi')categoryList();else if(p==='/sos/psikolog')psychologistSearch();else if(section==='sos')sos();else if(section==='profili')profile();else if(section==='frymemarrja'||id==='frymemarrja-478'){const m=find(breaths,id);m?showSession(m):breathList()}else if(section==='kategorite'){const legacy=['depresioni','trishtimi','zemerimi','vetevleresimi','marredheniet'];
 const c=find(categories,legacy.includes(id)?'ndjenjat':id);id&&c?category(c):categoryList()}else if(section==='meditimi'){const m=find(meditations,id);id&&m?showSession(m):medList()}else if(section==='fjalime'){const s=find(speeches,id);id&&s?speech(s):categoryList()}else if(section==='ditari')journal();else home()}
document.addEventListener('click',async e=>{const a=e.target.closest('a');if(a&&a.getAttribute('href')?.startsWith('/')&&!a.hasAttribute('download')&&a.target!=='_blank'&&!a.getAttribute('href').startsWith('/audio/')&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){e.preventDefault();if(a.hasAttribute('data-return')&&history.state?.from){history.back();return}navigate(a.getAttribute('href'));return}const b=e.target.closest('[data-action]');if(!b)return;const [action,param]=b.dataset.action.split(':');if(action==='cancelvoice'){stopAudio();resetVoiceButtons();return}
if(action==='feeling'){
 const select=b.getAttribute('aria-pressed')!=='true';
 document.querySelectorAll('.feelings button').forEach(item=>item.setAttribute('aria-pressed',String(item===b&&select)));
 updatePicks();return
}
if(action==='favorite'){await toggleFavorite(b);return}
if(action==='guide'){toggleGuide(b);return}
if(action==='skip'){seekSession(session.elapsed+Number(param));return}
if(action==='closeaudio'){
 const onTrack=!!el('count');
 const m=session.m;
 clearInterval(timer);disposeSession();
 if(onTrack)showSession(m);
 return;
}
if(action==='start'){
 const alreadyPlaying=session?.playing&&b.dataset.url==='/meditimi/'+session.m.id;
 // Keep the full topic list behind the player without rendering it before playback.
 if(b.dataset.category)history.pushState({from:location.pathname},'','/kategorite/'+encodeURIComponent(b.dataset.category));
 navigate(b.dataset.url);if(alreadyPlaying)return;
 document.querySelector('[data-action="run"],[data-action="listen"]')?.click();return
}else if(action==='search'){
 const input=document.getElementById('filter');input.hidden=!input.hidden;
 b.setAttribute('aria-expanded',String(!input.hidden));
 if(input.hidden){input.value='';filterRows(input)}else input.focus();
 return
}else if(action==='demo'){demo=true;user={name:'mik'};try{state=JSON.parse(localStorage.getItem('mendja-demo'))||state}catch{}navigate('/')}else if(action==='logout'){if(!demo)try{await api('/api/logout',{})}catch(e){toast(e.message);return}user=null;demo=false;state={moods:[],notes:[],read:[]};navigate('/login')}else if(action==='mood'){
 const selected=b.getAttribute('aria-pressed')==='true';
 if(selected){
  home();
 }else{
  const date=dateKey(),value=Number(param);
  state.moods=state.moods.filter(x=>x.date!==date);
  state.moods.push({date,value});
  save();
  home(value);
 }
 document.querySelector('[data-action="mood:'+param+'"]')?.focus({preventScroll:true});
}else if(action==='newnote'||action==='edit'){noteDialog(param)}else if(action==='close'){modal.innerHTML=''}else if(action==='delete'){if(confirm('Ta fshijmë këtë shënim?')){state.notes=state.notes.filter(n=>n.id!==param);await save();journal()}}else if(action==='music'){switchMusic(b)}else if(action==='listen'){await playVoice('fjalime',selectedSpeech.id,selectedSpeech.body,b)}else if(action==='markread'){const id=selectedSpeech.id;state.read=state.read.includes(id)?state.read.filter(x=>x!==id):[...state.read,id];await save();b.innerHTML=icon(state.read.includes(id)?'check':'square')+(state.read.includes(id)?' Lexuar':' Shëno si lexuar')}else if(action==='run'){await runSession()}else if(action==='restart'){restartSession()}});
document.addEventListener('submit',async e=>{e.preventDefault();if(e.target.id==='note-form'){const id=e.target.dataset.id, title=document.getElementById('title').value.trim(),body=document.getElementById('note').value.trim();if(!body)return;const existing=state.notes.find(n=>n.id===id);if(existing){existing.title=title;existing.body=body}else state.notes.push({id:crypto.randomUUID?.()||String(Date.now()),date:dateKey(),title,body});await save();modal.innerHTML='';journal();toast('Shënimi u ruajt.')}else if(e.target.id==='auth-form'){const mode=e.target.dataset.mode;try{const r=await api('/api/'+mode,{email:document.getElementById('email').value,password:document.getElementById('password').value,name:document.getElementById('name')?.value});user=r.user;state=r.state;demo=false;navigate('/')}catch(err){document.getElementById('auth-error').textContent=err.message}}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.querySelector('dialog[open]'))modal.innerHTML=''});window.addEventListener('popstate',render);
(async()=>{
 try{
  const res=await fetch('/static/series.json?v=37');
  if(!res.ok)throw Error();
  const rows=await res.json();
  if(!window.mendjaDevice){
   const ids=new Set((await api('/api/available/lauren').catch(()=>({ids:[]}))).ids);
   for(const row of rows)row.textOnly=!ids.has(row.id);
  }
  installSeries(rows);
 }catch{
  app.innerHTML='<main><p>Nuk u ngarkuan tekstet.</p><button onclick="location.reload()">Provo përsëri</button></main>';return
 }
 if(window.mendjaDevice){
  demo=true;
  user={name:'mik'};
  try{state=JSON.parse(localStorage.getItem('mendja-demo'))||state}catch{}
  render();return
 }
 try{const r=await api('/api/session');if(r.user){user=r.user;state=r.state}}catch{}render()})();
