'use strict';
const moodTopics=[
 ['ndjenjat','frymemarrja','udhezuara','sistemi-nervor','pohime'],
 ['ankthi','stresi','mendimet'],
 ['meditimi','sistemi-nervor','ditari'],
 ['pohime','meditimi','ditari'],
 ['pohime','ditari','udhezuara']
];
const feelings=[
 ['anxiety','Ankth',['ankthi','frymemarrja']],
 ['thoughts','Mendime të shumta',['mendimet','meditimi']],
 ['sad','Trishtim',['ndjenjat','pohime']],
 ['stress','Stres',['stresi','sistemi-nervor']],
 ['body','Shqetësime fizike',['simptomat','sistemi-nervor']],
 ['tired','Lodhje',['gjumi','udhezuara']],
 ['panic','Panik',['panika','frymemarrja']],
 ['unsure','Nuk e di',[]]
];
const weekMs=7*86400000;
function recordListen(s){
 if(!s.m.parts||s.logged||s.elapsed<Math.min(10,s.total)||!s.total)return;
 s.logged=true;
 const id=s.m.id,at=Date.now();
 state.listens=[{id,at},...(state.listens||[]).filter(x=>x.id!==id&&at-x.at<weekMs)].slice(0,500);
 save();
}

function recommendations(d,mood,feeling,ids,dailyId){
 const base=moodTopics[mood];
 const specific=feelings.find(x=>x[0]===feeling)?.[2]||[];
 const hour=d.getHours(),day=localDay(d);
 const morning=hour>=5&&hour<12,night=hour>=19||hour<5;
 const recent=new Map((state.listens||[]).filter(x=>x.at<=+d&&+d-x.at<weekMs).map(x=>[x.id,x.at]));
 const previous=state.moods.filter(x=>{
  const age=day-localDay(new Date(x.date+'T12:00:00'));
  return age>0&&age<7;
 });
 const avg=previous.reduce((sum,x)=>sum+x.value,0)/previous.length;
 const gentle=previous.length>=2&&(avg<1.5||avg-mood>=1);
 const rising=previous.length>=2&&mood-avg>=1;
 const favorites=new Set(state.favorites||[]);
 const preferred=new Set(series.filter(m=>favorites.has('/meditimi/'+m.id)).map(m=>m.topic));
 const ranked=[];
 for(const m of series){
  if(!ids.has(m.id))continue;
  const t=m.topic,match=specific.indexOf(t);
  // Only surface symptom and panic material when explicitly requested.
  if((t==='panika'||t==='simptomat')&&match<0)continue;
  const calm=['frymemarrja','udhezuara','ndjenjat','sistemi-nervor'].includes(t);
  const timed=night?['gjumi','udhezuara','frymemarrja']:morning?['pohime','meditimi']:[];
  if(match<0&&!base.includes(t)&&!timed.includes(t)&&!['meditimi','frymemarrja','udhezuara','pohime'].includes(t))continue;
  let score=match===0?100:match===1?65:0;
  if(base.includes(t))score+=30;
  if(timed.includes(t))score+=night&&t==='gjumi'?26:5;
  if(gentle&&calm)score+=13;
  if(rising&&['ditari','pohime'].includes(t))score+=10;
  if(preferred.has(t))score+=8;
  if(favorites.has('/meditimi/'+m.id))score+=5;
  if(morning&&/mëngjes|fillim/i.test(m.title))score+=3;
  if(night&&/gjum|mbrëmje|natën/i.test(m.title))score+=3;
  // Stable within a day, rotate ties across categories and episodes.
  const order=categories.findIndex(c=>c.id===t);
  score+=((day*7+order*5)%17)+((day+Number(m.num)*3)%10)/3;
  ranked.push({m,score});
 }
 const pool=ranked.some(x=>!recent.has(x.m.id))?ranked.filter(x=>!recent.has(x.m.id)):ranked;
 pool.sort((a,b)=>(recent.get(a.m.id)||0)-(recent.get(b.m.id)||0)||b.score-a.score);
 const options=pool.some(x=>x.m.id!==dailyId)?pool.filter(x=>x.m.id!==dailyId):pool;
 const first=options.find(x=>x.m.topic===specific[0])||options.find(x=>x.m.topic===specific[1])||
  options.find(x=>base.includes(x.m.topic))||options[0];
 if(!first)return [];
 const second=options.find(x=>x.m.topic!==first.m.topic);
 return second?[first.m,second.m]:[first.m];
}

let homeRevision=0;
function feelingPicker(){
 return '<fieldset class="feelings"><legend>Çfarë po ndien më shumë tani?</legend><small class="muted">Nëse dëshiron, zgjidh një përgjigje.</small><div>'+
 feelings.map(([key,label])=>`<button class="pill" data-action="feeling:${key}" aria-pressed="false">${label}</button>`).join('')+
 '</div></fieldset><div id="personal" aria-live="polite"></div>';
}
async function updatePicks(){
 const revision=++homeRevision,voice=currentVoice;
 const lake=document.querySelector('.lake[data-day]');
 if(!lake)return;
 const target=document.getElementById('personal');
 const feeling=document.querySelector('.feelings [aria-pressed="true"]')?.dataset.action.split(':')[1];
 const today=state.moods.find(x=>x.date===dateKey());
 const d=new Date();
 let ids=new Set(),failed=false;
 try{
  const result=await api('/api/available/'+(voice==='Grua'?'lauren':'roger'));
  ids=new Set(result.ids);
 }catch{failed=true}
 if(revision!==homeRevision||!lake.isConnected||voice!==currentVoice)return;
 const daily=dailyPick(d,ids);
 lake.outerHTML=dashboard(d,daily);
 if(!target||!today)return;
 const picks=recommendations(d,today.value,feeling,ids,daily.track?.id);
 const help=feeling==='panic'?'<a class="support" href="/sos">SOS · Mbështetje tani '+arrow()+'</a>':feeling==='body'?panicNotice():'';
 const cards=picks.map(m=>`<a class="card" href="/meditimi/${m.id}"><div class="eyebrow">${esc(m.tag)}</div><h3>${esc(m.title)}</h3><p>${durationLabel(m)} ${arrow()}</p></a>`).join('');
 const empty=failed?'Nuk u kontrolluan skedarët audio. Provo përsëri.':'Nuk ka audio të përshtatshme për këtë zë. Mund të zgjedhësh një zë tjetër te Profili.';
 target.innerHTML=help+(cards?'<div class="eyebrow">Sugjerime për ty</div><div class="grid">'+cards+'</div>':'<p class="muted">'+empty+'</p>'+linkbtn('Profili','/profili','','arrow'));
}
