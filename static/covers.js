/* Each recording has a permanent landscape and colourway. */
const coverArt = {
 'ankthi-trupi':[2,0,'Ankthi'],
 'stresi-trupi':[5,1,'Stresi'],
 'humori-i-ulet-trupi':[0,5,'Humori'],
 'gjumi-trupi':[3,2,'Gjumi'],
 'vetevleresimi-trupi':[1,4,'Vetëvlerësimi'],
 'zemerimi-trupi':[4,3,'Zemërimi'],
 'humbja-trupi':[2,2,'Humbja'],
 'marredheniet-trupi':[5,0,'Afërsia'],
 'panika-trupi':[4,6,'Panika'],
 'panika-tani':[5,6,'Këtu'],
 'panika-fryma':[0,0,'Ritmi'],
 'panika-sendi':[1,3,'Prekja'],
 'panika-tingujt':[3,1,'Tinguj'],
 'panika-radha':[4,4,'Mes njerëzve'],
 'panika-pasagjer':[2,5,'Rrugës'],
 'panika-nata':[0,2,'Natën'],
 'panika-mendimi':[5,3,'Mendimi'],
 'panika-prane':[1,1,'Pranë'],
 'panika-pas':[3,0,'Më pas'],
 'ankorimi-54321':[0,0,'Këtu'], 'vemendja-5':[1,1,'Vëmendje'],
 'qetesimi-para-gjumit':[2,2,'Natën e mirë'], dhembshuria:[3,3,'Butësi'],
 'skanimi-trupit':[4,4,'Çlodhje'], bregu:[5,5,'Bregu'], mendimet:[0,1,'Mendimet'],
 mengjesi:[1,3,'Agimi'], pauza:[2,4,'Pauzë'], kujtimi:[3,5,'Kujtim'], degjimi:[4,0,'Dëgjim'],
 pritja:[5,1,'Pritja'],'pas-ekranit':[0,3,'Pushim'],ngjyra:[1,4,'Ngjyra'],pikat:[3,2,'Shi'],
 pasqyra:[2,5,'Miqësi'],duart:[5,0,'Duart'],stina:[4,1,'Mall'],biseda:[0,4,'Biseda'],
 'kur-dita-eshte-e-rende':[1,5,'Guxim'],'hapi-i-vogel':[2,0,'Një hap'],
 'ti-nuk-je-vetem':[3,1,'Pranë teje'],'vlera-e-pushimit':[4,2,'Pushim'],
 'neser-nuk-eshte-sot':[5,3,'Sot'],'para-se-te-pergjigjesh':[3,4,'Durim'],
 'me-mori-malli':[0,5,'Malli'],'te-degjoj':[1,0,'Afër'],'trupi-yte-te-degjon':[2,1,'Trupi'],
 'dy-kolona':[5,4,'Qartësi'],'mbylle-diten':[2,3,'Mbrëmje'],ftesa:[4,5,'Shoqëri'],
 ora:[0,2,'Nata'],krahasimi:[3,0,'Rritje'],riparimi:[1,2,'Ndjesë'],receta:[4,3,'Kujtime'],pyetja:[5,2,'Fjalët'],
 'frymemarrja-478':[0,6,'Ritëm'],ritmi:[1,6,'Ekuilibër'],mbremje:[2,6,'Qetësi'],
 meditimi:[3,6,'Meditim'],frymemarrja:[4,6,'Fryma']
};
function landscape(id){
 const [scene,tone,label]=coverArt[id] ?? coverArt.meditimi;
 const [sky,haze,far,near,ink]=[
  ['69c4cb','ffdfaa','739faa','397686','113b50'],
  ['98bbde','ffd6ce','9797bf','63689a','2c315b'],
  ['142855','998bbc','5b538c','343964','121e40'],
  ['e67c76','ffe6a5','d98862','995468','502c50'],
  ['70b9ae','f8edbf','80a88a','386c63','123945'],
  ['667fb6','ffc196','bf7890','754f7a','30284d'],
  ['344879','86ddd1','528ba3','325879','132b50']
 ][tone].map(c=>'#'+c);
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const x=[68,35,70,33,49,65][scene];
 const pine=(a,b,h)=>`<path fill="${ink}" transform="translate(${a} ${b}) scale(${h/40})" d="M0 -40L-5 -26H-3L-9 -16H-5L-12 -4H-1V0H1V-4H12L5 -16H9L3 -26H5Z"/>`;
 const trees=repeat(15,i=>pine(i*8-5,94,15+(i*17%19)+Math.abs(i-7)*3));
 const water=`<path fill="url(#lake)" d="M0 56H100V100H0Z"/>`+repeat(24,i=>`<path stroke="#fff" opacity=".48" stroke-width=".55" d="M${(i*41)%98} ${58+i*.9}h${3+i%11}"/>`);
 const art=[
  ()=>water+pine(8,89,55)+pine(21,86,36)+pine(92,88,44),
  ()=>`<path fill="${near}" d="M0 44Q38 70 100 48V100H0Z"/>`+repeat(51,i=>`<circle cx="${i*37%100}" cy="${60+i*13%36}" r="${.6+i%3*.45}" fill="${i%2?'#ffcd84':'#fff4dd'}"/>`),
  ()=>trees,
  ()=>water+`<path fill="#fff6db" d="M60 62V36L46 62ZM62 62V43L71 62Z"/><path fill="${ink}" d="M43 64H75L70 68H48Z"/>`,
  ()=>`<path fill="${near}" d="M0 45Q45 74 100 46V100H0Z"/><path fill="${haze}" d="M52 56C6 66 86 66 25 90H55C88 63 18 67 52 56"/>`+pine(12,75,43)+pine(83,70,31),
  ()=>water+`<path fill="${ink}" d="M0 59L35 53L64 71L0 82Z"/><path fill="#fff6df" d="M23 56L26 32H33L36 56Z"/><path fill="${ink}" d="M22 33L29 26L37 33ZM24 40H35V43H24Z"/>`
 ][scene]();
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
 <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".54" stop-color="${haze}"/></linearGradient>
 <linearGradient id="lake" x2="0" y2="1"><stop stop-color="${haze}"/><stop offset=".65" stop-color="${near}"/></linearGradient></defs>
 <path fill="url(#sky)" d="M0 0H100V100H0Z"/>
 ${tone===2||tone===6?repeat(28,i=>`<circle cx="${i*37%100}" cy="${i*i%39}" r=".5" fill="white"/>`):''}
 <circle cx="${x}" cy="24" r="15" fill="#fff8d5" opacity=".2"/><circle cx="${x}" cy="24" r="10" fill="#fff7d5"/>
 <path fill="${far}" d="M0 43L20 30L44 49L63 37L74 43L100 26V100H0Z"/>
 <path fill="${near}" d="M0 36Q21 39 48 53Q77 50 100 37V100H0Z"/>${art}</svg>`;
 return `<span class="cover" aria-hidden="true"><img alt="" src="data:image/svg+xml,${encodeURIComponent(svg)}"><b>${label}</b></span>`;
}
