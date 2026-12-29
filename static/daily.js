'use strict';
// Each line belongs to the track with the corresponding number in its category.
const dailyLines={
  "ankthi": [
    "Kur i vë emër frikës, bëhet pak më e lehtë të flasësh për të.",
    "Edhe kur frika vjen me nxitim, ti mund ta marrësh shtruar.",
    "E nesërmja mund të presë. Sot të mjafton hapi që ke përpara.",
    "Kujto një çast kur dyshoje te vetja dhe prapë ia dole.",
    "Në një takim, edhe një përshëndetje e thjeshtë është një fillim i mirë.",
    "Ndonjëherë guximi është t’i afrohesh derës që dje e shmange.",
    "Mund të bësh një zgjedhje edhe kur ke ende pyetje.",
    "Një mëngjes i vështirë nuk e shkruan gjithë ditën.",
    "Një mesazh i shkurtër mund t’i hapë rrugë një bisede të ngrohtë.",
    "Sot mund ta kursesh pak nga energjia që harxhon duke luftuar me veten."
  ],
  "panika": [
    "Kur kupton çfarë po ndien, e ke më të lehtë të kërkosh atë që të duhet.",
    "Mendo për bregun. Edhe vala më e lartë ndryshon formë.",
    "Një ngjyrë, një tingull, një prekje. Këtu fillon ky çast.",
    "Mund ta dëgjosh trupin me të njëjtën butësi që do të dëgjoje një mik.",
    "Edhe mes një turme, ke të drejtë të kërkosh pak hapësirë.",
    "Pas një çasti të vështirë, jepi vetes kohë të marrësh veten.",
    "Mund ta jetosh këtë çast pa e ditur si do të jetë tjetri.",
    "Ndjesia e tokës nën këmbë mund të të kujtojë ku je.",
    "Një emër në telefon dhe disa fjalë të menduara më parë mund të vlejnë shumë.",
    "Kthimi te gjërat që do mund të nisë me një shëtitje të shkurtër."
  ],
  "stresi": [
    "Kur dita rëndon, pyete veten sa gjëra po mban njëherësh.",
    "Edhe kur gjithçka duket urgjente, mund të zgjedhësh një gjë për të nisur.",
    "Lëri supet të ulen pak. Lista e punëve mund të presë një çast.",
    "Kur thua se sa kohë ke, u jep të tjerëve mundësinë të të kuptojnë.",
    "Shkruaje ku e le punën. Nesër do ta dish ku të fillosh.",
    "Pushimi ka vend në ditën tënde edhe kur lista është ende e gjatë.",
    "Një pjesë e ditës mund të shkojë ndryshe nga pjesa që sapo kaloi.",
    "Diçka e bërë me kujdes mund të ketë ende vend për përmirësim.",
    "Një përgjegjësi e ndarë me dikë bëhet më e lehtë për t’u mbajtur.",
    "Edhe një ditë e ngarkuar mund të ketë një fund të qetë."
  ],
  "meditimi": [
    "Sa herë që e vëren mendjen duke u larguar, ke gjetur një mundësi për t’u kthyer.",
    "Ky çast ka vend për ty, ashtu siç je.",
    "Dëgjo pak më gjatë. Pas tingullit të parë mund të zbulosh një tjetër.",
    "Nga balli te majat e gishtave, secila pjesë e trupit meriton pak vëmendje.",
    "Edhe rruga që bën çdo ditë ka diçka të re kur e përshkon ngadalë.",
    "Fol me veten siç do t’i flisje dikujt që e ke për zemër.",
    "Shiko një send të njohur derisa të vëresh një hollësi të re.",
    "Qetësinë mund ta kërkosh edhe me sytë hapur.",
    "Mund t’i bësh vend një ndjenje pa u ngutur ta shpjegosh.",
    "Para se të nisësh diçka të re, jepi vetes një çast për të mbërritur."
  ],
  "frymemarrja": [
    "Fryma të shoqëron gjithë ditën. Herë pas here mund t’i kushtosh pak vëmendje.",
    "Lëre frymën të gjejë ritmin që të vjen natyrshëm.",
    "Kur numëron frymët, edhe po ta humbasësh radhën, mund të nisësh nga një.",
    "Ka çaste kur mjafton ta lësh ajrin të dalë ngadalë.",
    "Nën pëllëmbën tënde mund të ndiesh lëvizjen e lehtë të frymës.",
    "Mes dy detyrave ka vend për një frymëmarrje të qetë.",
    "Zgjidh një fjalë që të sjell qetësi dhe thuaje me vete teksa merr frymë.",
    "Para se të përgjigjesh, mund të marrësh frymë dhe të zgjedhësh fjalët.",
    "Lëre frymën të të shoqërojë nga zhurma e ditës te pushimi.",
    "Këto pak minuta janë të tuat. Merre kohën që të duhet."
  ],
  "gjumi": [
    "Gjumi ka ritmin e vet. Ti mund t’i krijosh pak hapësirë.",
    "Mbrëmja mund të fillojë edhe me disa punë të lëna për nesër.",
    "Një mendim i shkruar në letër mund të presë deri në mëngjes.",
    "Një histori e vogël mund t’i japë imagjinatës një vend të qetë për të pushuar.",
    "Ndjeje si të mban shtrati, nga koka deri te thembrat.",
    "Kur zgjohesh natën, mund ta lësh orën të ecë pa i numëruar minutat.",
    "Një dritë e zbehtë dhe një libër i njohur mund të shënojnë fundin e ditës.",
    "Edhe kur gjumi vonon, mund të sillesh me butësi ndaj vetes.",
    "Pas një nate të vështirë, ndoshta sot mund të kërkosh pak më pak nga vetja.",
    "Një cep i qetë i dhomës mund të bëhet vendi yt i parapëlqyer për pushim."
  ],
  "ndjenjat": [
    "Ndjenjat shpesh na tregojnë se çfarë ka rëndësi për ne.",
    "Në një ditë të trishtë, edhe pak shoqëri në heshtje mund të vlejë shumë.",
    "Zemërimi mund të të tregojë ku është shkelur një kufi.",
    "Një çast që do të doje ta harroje është vetëm një pjesë e historisë sate.",
    "Mund të marrësh përgjegjësi për një gabim dhe të sillesh me mirësi ndaj vetes.",
    "Kur të merr malli, një kujtim i vogël mund ta sjellë dikë pranë për një çast.",
    "Edhe kur brenda ndien zbrazëti, meriton kujdes.",
    "Ndonjëherë ajo që admiron tek të tjerët të tregon çfarë dëshiron për vete.",
    "Gëzimi dhe malli mund të ulen bashkë në të njëjtën tryezë.",
    "Mund ta nisësh bisedën edhe duke thënë se po e ke të vështirë t’i gjesh fjalët."
  ],
  "mendimet": [
    "Mendja të ofron shumë ide. Ti mund të zgjedhësh cilës t’i kushtosh kohë.",
    "Ajo që përfytyron sot është vetëm një nga mundësitë e së nesërmes.",
    "Mes gjithçkaje dhe asgjëje ka shumë vend për të provuar.",
    "Bisedën e djeshme mund ta lësh aty ku mbaroi.",
    "Kur zëri i brendshëm bëhet i ashpër, provo ta thuash të njëjtën gjë më butë.",
    "Edhe një mendim që nuk e ke ftuar mund të kalojë pa marrë përgjigje.",
    "Mund të zgjedhësh një kohë për t’u marrë me atë që të shqetëson.",
    "Kur një histori të rëndon, pyet veten se çfarë di me siguri.",
    "Një problem i madh mund të fillojë të qartësohet me një pyetje të vogël.",
    "Mund ta lësh një mendim të kalojë dhe të vazhdosh atë që po bëje."
  ],
  "ditari": [
    "Një faqe e bardhë mund të fillojë me një fjali krejt të zakonshme.",
    "Po ta përshkruaje ditën me një ngjyrë, cilën do të zgjidhje?",
    "Shkruaji vetes fjalët që do të doje të dëgjoje sot.",
    "Edhe përpjekjet që s’i pa askush meritojnë një rresht në ditarin tënd.",
    "Në letër mund ta shohësh më qartë se ku mbaron pyetja dhe ku nis frika.",
    "Mes gjithë gjërave që ke për të bërë, çfarë të duhet ty sot?",
    "Shkruaj një vendim të vogël që do të të linte më shumë kohë për vete.",
    "Cilin çast të sotëm do të doje ta kujtoje pas një viti?",
    "Kur zgjedhja është e vështirë, shkruaj çfarë dëshiron të ruash.",
    "Kthehu pak te java që kaloi. Kur u ndjeve më pranë vetes?"
  ],
  "pohime": [
    "Mund të nis me një fjali të vogël që e besoj vërtet.",
    "Sot kam të drejtë ta nis ditën me ritmin tim.",
    "Mund të mësoj nga gabimi im dhe ta respektoj veten.",
    "Mund të them jo dhe prapë të kujdesem për njerëzit që dua.",
    "Zëri im meriton të dëgjohet edhe kur më dridhet pak.",
    "Rruga ime ka ritmin e vet. Mund t’i gëzohem hapit që bëra sot.",
    "Mund të kërkoj ndihmë edhe kur ende po kërkoj fjalët për ta shpjeguar arsyen.",
    "Po mësoj t’i jap vetes kohë për gjërat që kërkojnë durim.",
    "Sot mund të lë pak kohë të lirë edhe për veten.",
    "Po e mbyll ditën duke kujtuar një gjë që bëra me zemër."
  ],
  "udhezuara": [
    "Lëre zërin të të udhëheqë dhe imagjinatën të zgjedhë hollësitë.",
    "Përfytyro një shteg buzë ujit dhe një mëngjes pa nxitim.",
    "Vëre si ndryshon dhoma kur në të hyn një rreze drite.",
    "Nga bregu mund t’i shohësh valët pa e ndjekur secilën prej tyre.",
    "Pas shiut, edhe një gjethe e vetme mban një pikë drite.",
    "Mbylli lehtë duart dhe vër re ngrohtësinë mes pëllëmbëve.",
    "Përfytyro një stol në hije ku mund ta lësh barrën e ditës për pak.",
    "Çfarë do t’i thoshe sot vetes së dikurshme po ta kishe përballë?",
    "Rruga për në shtëpi mund të jetë një çast vetëm për ty.",
    "Nën qiellin e mbrëmjes ka vend edhe për gjërat që sot mbetën përgjysmë."
  ],
  "simptomat": [
    "Të flasësh hapur për atë që të shqetëson është një formë kujdesi për veten.",
    "Kur diçka të rëndon, ke të drejtë të kërkosh ndihmë.",
    "Edhe kur fjalët të ngecin në fyt, mund të tregosh me shkrim si ndihesh.",
    "Mund t’i thuash dikujt pranë teje se ke nevojë për pak shoqëri.",
    "Një ditë me pak energji meriton po aq mirësi sa çdo ditë tjetër.",
    "Kur të duhet të ndalesh, mund t’u kërkosh të tjerëve të të presin.",
    "Sot mund ta përshtatësh hapin me atë që të lejon trupi.",
    "Ajo që ndien meriton të dëgjohet dhe të merret seriozisht.",
    "Edhe kur duart të dridhen, mund të kërkosh një dorë për ndihmë.",
    "Mund ta përshkruash atë që ndien edhe kur ende nuk e di shkakun."
  ],
  "sistemi-nervor": [
    "Çfarë do të doje të kuptoje më mirë për trupin tënd?",
    "Me pak kureshtje mund t’i njohësh më mirë reagimet e tua.",
    "Edhe rikuperimi ka ritmin e vet.",
    "Një pyetje e mirë mund të hapë rrugën për të kuptuar më shumë.",
    "Vëre çfarë mendon kur ndien një ndryshim në trup.",
    "Mund ta vëresh frymën tënde pa ia ndryshuar ritmin.",
    "Cili tingull të kujton se ku je në këtë çast?",
    "Një shëtitje e shkurtër mund të jetë koha jote për veten.",
    "Çfarë do të doje të lije mënjanë para se të bjerë nata?",
    "Zgjidh një zakon aq të vogël sa të ketë vend edhe në një ditë të ngarkuar."
  ]
};

function localDay(d){
 // Compare calendar dates, independent of the duration of a local day.
 return (Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,11,14))/86400000;
}

function dailyPick(d,ids){
 const day=localDay(d);
 const wrap=(i,n)=>((i%n)+n)%n;
 const eligible=c=>topicTracks(c).filter(m=>!ids||ids.has(m.id));
 const available=categories.filter(c=>eligible(c).length);
 if(!available.length)return {line:dailyPick(d).line};
 const category=available[wrap(day,available.length)];
 const tracks=eligible(category);
 const round=Math.floor(day/available.length);
 const track=tracks[wrap(round,tracks.length)];
 const line=dailyLines[category.id]?.[Number(track.num)-1]||track.title;
 return {category,track,line};
}

let dailyTimer;
function refreshDaily(){
 clearTimeout(dailyTimer);
 const lake=document.querySelector('.lake[data-day]');
 if(!lake)return;
 const now=new Date();
 if(Number(lake.dataset.day)!==localDay(now)){
  home();
  return;
 }
 updatePicks();
}
function scheduleDaily(d){
 clearTimeout(dailyTimer);
 const midnight=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1);
 dailyTimer=setTimeout(refreshDaily,Math.max(100,midnight-Date.now()+100));
}
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden)refreshDaily();
});
window.addEventListener('pageshow',refreshDaily);
