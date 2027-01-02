'use strict';
// Mendja's little garden companions. All shapes use a shared 100-unit canvas.
const companions = [
 // Ankthi: nervous pear with a leaf
 ['#e1ed8e','#8fc457','M50 17C73 17 64 36 80 52C97 79 70 88 50 88S3 79 20 52C36 36 27 17 50 17','worried',
 '<path d="M50 21Q46 9 57 5" stroke="#925949" stroke-width="4"/><path fill="#50bda4" d="M50 15Q30 19 29 3Q46 1 50 15"/><path fill="#88dcff" d="M79 21Q65 39 79 39T79 21"/>',
 '<path d="M27 67Q36 65 39 72M73 67Q64 65 61 72" stroke="#729b43" stroke-width="6"/>'],
 // SOS: welcoming coral heart
 ['#ffb498','#ef6a76','M50 87C31 79 8 58 8 35C8 12 35 6 50 24C65 6 92 12 92 35C92 58 69 79 50 87','happy',
 '<path d="M23 60Q6 63 5 48M77 60Q94 63 95 48" stroke="#fc9184" stroke-width="7"/>','',-5],
 // Mendimet: thoughtful cloud
 ['#e2dbff','#958be3','M25 81C1 80 2 47 19 44C12 28 32 17 42 27C57 7 82 23 78 40C104 43 99 81 76 81Z','wonder',
 '<g fill="#e2dbff"><circle cx="23" cy="14" r="6"/><circle cx="11" cy="6" r="3"/></g>',
 '<path d="M70 73Q62 78 57 67" stroke="#7665bd" stroke-width="7"/>'],
 // Gjumi: sleepy cat
 ['#95ceff','#5677c4','M15 54L17 18Q18 9 39 26Q50 22 61 26Q82 9 83 18L85 54Q89 84 50 85Q11 84 15 54','sleep',
 '<path fill="#ffd888" d="M83 3L86 11L94 14L86 17L83 25L80 17L72 14L80 11Z"/>',
 '<path fill="#ffc2be" d="M22 35L23 22L33 29ZM78 35L77 22L67 29Z"/><path d="M24 57L11 55M24 62L12 65M76 57L89 55M76 62L88 65" stroke="#d7efff" stroke-width="2.5"/><path d="M24 80Q36 74 47 81M53 81Q66 74 76 80" stroke="#93bff7" stroke-width="9"/>'],
 // Stresi: little volcano
 ['#ffce87','#ee795f','M12 73L31 26Q34 20 42 23Q50 27 58 23Q66 20 69 26L88 73Q90 86 50 86T12 73','tense',
 '<path d="M42 15L37 7M51 13L55 3M63 16L71 10" stroke="#ffc575" stroke-width="5"/>',
 '<path fill="#fff3c4" d="M28 34L32 25Q34 20 42 23Q50 27 58 23Q66 20 69 26L73 36Q68 30 63 35T54 33Q50 28 45 34T36 34Q31 30 28 34"/>'],
 // Frymëmarrja: puffing water drop
 ['#a2fbf6','#39abdb','M45 8Q46 2 51 9C64 28 81 38 81 57C81 95 15 95 15 57Q15 40 45 8','puff','',
 '<path d="M63 62Q78 56 91 61M69 68Q78 66 86 70" stroke="#cdf7fa" stroke-width="3"/>',0,4],
 // Ndjenjat: peach blossom
 ['#ffc2d4','#df73a7','M50 23C70-6 97 25 80 41C108 56 84 88 66 76C64 98 32 98 32 76C9 87-5 53 20 40C2 19 37 0 50 23','happy','',
 '<circle cx="50" cy="51" r="28" fill="#ffe2a2"/>'],
 // Meditimi: sprout resting on crossed leaves
 ['#acedd0','#43b89c','M15 52C15 12 85 12 85 52C85 88 15 88 15 52','calm',
 '<path fill="#abdf83" d="M50 26Q22 25 25 7Q48 6 50 26M50 26Q48 1 74 4Q73 22 50 26"/>',
 '<path fill="#61c9a9" d="M50 78C7 54 3 98 50 86C97 98 93 54 50 78"/><path d="M32 77Q46 80 57 84" stroke="#23877b" stroke-width="3"/>',-3],
 // Ditari: book holding a pencil
 ['#ffe798','#eba955','M19 24Q19 15 28 15H69Q78 15 78 24V76Q78 85 69 85H28Q19 85 19 76Z','happy','',
 '<path d="M27 19V80" stroke="#c27f43" stroke-width="3"/><path fill="#fffbdb" d="M24 73H75V81H24Q17 77 24 73"/><g transform="rotate(18 83 55)"><rect x="78" y="29" width="10" height="43" rx="3" fill="#6dd3c1"/><path fill="#ffdeb4" d="M78 71H88L83 83Z"/><path fill="#f5898e" d="M78 35V29Q83 24 88 29V35Z"/></g>',-4,2],
 // Panika: round owl with reassuring wings
 ['#ffcd9d','#ee896d','M14 52Q14 39 12 17Q13 11 34 22Q50 16 66 22Q87 11 88 17Q86 39 86 52Q89 88 50 88Q11 88 14 52','surprise','',
 '<path fill="#fff0ce" d="M50 37C22 14 7 63 36 67Q50 72 64 67C93 63 78 14 50 37"/><path d="M17 56Q9 75 37 76M83 56Q91 75 63 76" stroke="#da705a" stroke-width="10"/>',-4],
 // Pohime pozitive: golden sun
 ['#fff0a0','#f4a348','M19 50a31 31 0 1 0 62 0a31 31 0 1 0 -62 0','joy',
 '<path d="M50 4v8M50 88v8M4 50h8M88 50h8M18 18l6 6M76 76l6 6M18 82l6-6M76 24l6-6" stroke="#ffd277" stroke-width="6"/>',''],
 // Meditime të udhëhequra: water lily
 ['#ecdfff','#b499ee','M50 10Q98 52 50 82Q2 52 50 10Z','calm',
 '<path fill="#66cdb7" d="M50 84Q14 96 4 70Q32 61 50 80Q68 61 96 70Q86 96 50 84"/><path fill="#9487de" d="M50 81Q9 80 7 32Q39 34 50 65Q61 34 93 32Q91 80 50 81"/>','',-3]
];
function expression(mood){
 const eyes=['sleep','calm','joy'].includes(mood)
  ? (mood==='joy'?'M30 50q6-10 12 0M58 50q6-10 12 0':'M30 46q6 8 12 0M58 46q6 8 12 0')
  : mood==='tense'?'M31 43l10 5-10 4M69 43l-10 5 10 4':'';
 const mouth={worried:'M45 63q5-6 10 0',sad:'M42 65q8-10 16 0',neutral:'M44 60h12',happy:'M43 58q7 9 14 0',joy:'M39 57h22q-11 20-22 0',sleep:'M47 58l3 2 3-2',calm:'M44 58q6 6 12 0',tense:'M42 63l5-4 5 4 5-4',wonder:'M46 61h7'};
 const wide=mood==='surprise'||mood==='worried';
 return `<g stroke="#252944" stroke-width="3.6">
  <g fill="#f56572" opacity=".45" stroke="none"><ellipse cx="27" cy="57" rx="6" ry="3"/><ellipse cx="73" cy="57" rx="6" ry="3"/></g>
  ${eyes?'<path d="'+eyes+'"/>':[36,64].map(x=>`<g stroke="none" transform="translate(${x} 48)">${wide?'<ellipse rx="9" ry="11" fill="white"/>':''}<ellipse cy="${mood==='wonder'?-3:0}" rx="4.5" ry="6" fill="#252944"/><circle cx="1" cy="-2" r="1.6" fill="white"/></g>`).join('')}
  ${['worried','sad'].includes(mood)?'<path d="M29 36q7 0 11-5M71 36q-7 0-11-5" stroke-width="3"/>':''}
  ${mouth[mood]?`<path d="${mouth[mood]}" fill="${mood==='joy'?'#252944':'none'}"/>`:'<ellipse cx="51" cy="61" rx="3.5" ry="4" fill="#252944"/>'}
 </g>`;
}
let mascotSerial=0;
function emblem(i){
 const [light,dark,shape,mood,behind,front,dy=0,dx=0]=companions[i];
 const gid='pet'+(++mascotSerial);
 return `<svg class="emblem" viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
 <defs><linearGradient id="${gid}" x1=".3" y1=".1" x2=".6" y2="1"><stop stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs>
 <ellipse cx="50" cy="92" rx="35" ry="5" fill="#071325" opacity=".45"/>
 ${[0,2,4,5,8,9].includes(i)?`<path d="M37 78l-3 11h-7M63 78l3 11h7" stroke="${dark}" stroke-width="7"/>`:''}
 ${behind}<path d="${shape}" fill="url(#${gid})"/>${front}
 <g transform="translate(${dx} ${dy})">${expression(mood)}</g></svg>`;
}
function moodFace(i,selected=false){
 const id='mendja-mood-'+i;
 const eyes=[
  'M27 50L39 56L27 62M73 50L61 56L73 62',
  'M26 54Q32 63 39 55M61 55Q68 63 74 54',
  'M33 53V58M67 53V58',
  'M25 54Q32 63 40 54M60 54Q68 63 75 54',
  'M26 57Q33 44 40 57M60 57Q67 44 74 57'
 ][i];
 const mouth=['M39 76C39 60 61 60 61 76Q50 72 39 76Z','M41 73Q50 63 59 73','M42 69H58','M42 66Q50 76 58 66','M38 65H62C62 83 38 83 38 65Z'][i];
 return `<svg class="mood-face" viewBox="0 0 100 100" aria-hidden="true" fill="#051d39" stroke-linecap="round" stroke-linejoin="round">
 <defs>
 <radialGradient id="${id}-body" cx="30%" cy="20%" r="83%"><stop stop-color="#fff494"/><stop offset=".31" stop-color="#93ffd0"/><stop offset=".72" stop-color="#14e0bc"/><stop offset="1" stop-color="#008d94"/></radialGradient>
 <linearGradient id="${id}-leaf" x2="30%" y2="100%"><stop stop-color="#fff578"/><stop offset=".45" stop-color="#b2ec28"/><stop offset="1" stop-color="#40b735"/></linearGradient>
 </defs>
 ${selected?'<g fill="none" stroke="#27fcef"><ellipse cx="50" cy="90" rx="45" ry="8" stroke-width="3"/><ellipse cx="50" cy="89" rx="35" ry="5" stroke-width="2"/></g>':''}
 <path fill="url(#${id}-body)" d="M50 19C45 31 16 35 16 61C16 103 84 103 84 61C84 35 55 31 50 19Z"/>
 <path fill="url(#${id}-leaf)" d="M50 25C47 17 25 27 20 2C38 0 47 5 50 17C53 5 62 0 80 2C75 27 53 17 50 25Z"/>
 <path fill="none" stroke="#051d39" stroke-width="${i===2?6:4.5}" d="${eyes}"/>
 <path d="${mouth}" ${i===0||i===4?'':'fill="none" stroke="#051d39" stroke-width="4.5"'}/>
 ${i===0?'<path fill="#dcffff" d="M69 64C54 82 84 82 69 64Z"/>':''}</svg>`;
}
