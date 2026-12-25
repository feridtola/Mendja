const categories = [
['ankthi','Ankthi','wind','Kur trupi ndez alarmin edhe pa rrezik të vërtetë.','Ankthi është një sistem alarmi që punon shumë mirë — ndonjëherë shumë shpejt. Zemra shpejtohet, gjoksi shtrëngohet, mendimet vrapojnë drejt skenarit më të keq. Kjo nuk do të thotë se je i dobët: do të thotë se trupi yt po përpiqet të të mbrojë. Praktikat më poshtë e ndihmojnë trupin të zbresë nga alarmi, pa e detyruar veten të «mendojë pozitivisht».','Zemër e shpejtë pa shkak të qartë|Tension në gjoks ose në fyt|Mendime që vrapojnë drejt më të keqes|Vështirësi për t’u përqendruar|Nevoja për të kontrolluar gjithçka','ankorimi-54321','kur-dita-eshte-e-rende',[

'Ankorimi 5-4-3-2-1|Kur mendja shkon në të ardhmen, ktheje në të tashmen përmes shqisave.|Emërto 5 gjëra që sheh|4 gjëra që dëgjon|3 gjëra që prek|2 gjëra që nuhat|1 gjë që shijon',
'Shtyje shqetësimin, mos e ushqe|Shqetësimi rritet kur e mendon pa pushim. Caki një kohë të vetme për të, dhe kthehu te dita.|Shkruaje shqetësimin në një rresht|Cakto 15 minuta sot vetëm për ta menduar|Deri atëherë, kthehu te ajo që ke përpara',
'Nda mendimin nga fakti|Ankthi flet me fjali të sigurta: «do të shkojë keq». Prova e bën atë më të vogël.|Shkruaj mendimin ashtu siç të vjen|Shkruaj provat që e mbështesin|Shkruaj provat kundër|Shkruaj një version më të saktë të tij',
'Ule kafeinën dhe lajmet|Kafeina dhe lajmet e shpejta ushqejnë të njëjtin alarm. Pak më pak prej tyre, shumë më shumë qetësi.|Kafeja e fundit para orës 14:00|Një orë pa lajme para gjumit|Zëvendëso skrollimin me 10 minuta jashtë',
'Lëvizje e shkurtër|Ankthi është energji e mbajtur brenda. Lëvizja e shkarkon atë pa fjalë.|5 minuta ecje të shpejtë|Ose 20 mbledhje trupore|Vër re çfarë ndryshoi në gjoks']],
['stresi','Stresi','waves','Kur detyrat janë më shumë se energjia që ke.','Stresi nuk është armik: ai të ndihmon të përfundosh gjëra të rëndësishme. Bëhet problem kur nuk ndalet kurrë. Këtu nuk të kërkohet të bësh më shumë — përkundrazi, të heqësh peshën e panevojshme që mban pa e vënë re.','Muskuj të tensionuar në qafë dhe supe|Ndjenja se nuk arrin kurrë|Prekje e shkurtër, gjumë i lehtë|Harresa e gjërave të thjeshta|Dëshira për t’u fshehur nga të gjithë','vemendja-5','hapi-i-vogel',[
'Zgjidh një gjë, jo dhjetë|Lista e gjatë e rrit stresin. Një gjë e kryer e ul atë.|Shkruaj të gjitha detyrat|Rretho vetëm një për sot|Kur ta kryesh, rretho të radhës',
'Mikro-pushimi çdo 90 minuta|Vëmendja nuk është e pafund. Pushimet e vogla e mbajnë atë të freskët.|Ngrihu dhe ec 3 minuta|Shiko larg ekranit, në dritë natyrore|Pi ujë para se të kthehesh',
'Kufijtë: një «jo» e sjellshme|Çdo «po» e panevojshme është një «jo» për diçka që të duhet vërtet.|«Faleminderit që më mendove. Këtë javë nuk arrij.»|Mos e shpjego më shumë se një fjali|Mos e rihap: vendimi qëndron',
'Rendit sipas energjisë, jo orës|Puna e vështirë kërkon energji, jo vetëm kohë.|Vër re kur je më i qartë gjatë ditës|Vendos detyrën më të rëndë atje|Lëri email-et për orët e ulëta',
'Shkarko kokën në letër|Mendja mban gjithçka derisa t’i japësh një vend tjetër.|5 minuta shkrim pa ndalesë|Pa e rregulluar, pa e lexuar|Mbyll fletoren dhe vazhdo ditën']],
['depresioni','Humori i ulët','rain','Kur gjërat që të pëlqenin nuk të thonë më asgjë.','Kur humori bie, motivimi largohet i pari. Pritja e motivimit është gracka: ai kthehet pas veprimit, jo para tij. Këtu do të gjesh hapa aq të vegjël sa nuk kërkojnë besim — vetëm lëvizje. Dhe një kujtesë: kjo është hapësirë mbështetjeje, jo zëvendësim i ndihmës profesionale.','Humbje interesi për gjëra që të pëlqenin|Lodhje që nuk shkon me gjumin|Ndjenja e fajit ose e pavlerësisë|Vështirësi për të ngrënë ose për të fjetur|Tërheqje nga njerëzit','dhembshuria','ti-nuk-je-vetem',[
'Hapi më i vogël i mundshëm|Nëse detyra të duket e madhe, zvogëloje derisa të duket qesharake. Pastaj bëje vetëm atë.|«Bëj dush» → «Ngrihu» → «Shko te dera e banjos»|Bëj vetëm hapin e parë|Nuk ke nevojë ta bësh të gjithë',
'Plani i tre gjërave|Aktivizimi i sjelljes: veprimi i vogël e ndryshon humorin më shumë se pritja.|Zgjidh 3 veprime të vogla për sot|Një për trupin (uji, ushqimi, lëvizja)|Një për lidhjen (një mesazh)|Një për kuptimin (diçka e vogël që të pëlqen)',
'Dritë në mëngjes|Drita e ditës rregullon ritmin e trupit dhe ndihmon humorin.|10 minuta jashtë brenda një ore pas zgjimit|Pa syze dielli, nëse mundesh|Edhe ditë me re funksionon',
'Kontakt i planifikuar|Tërheqja duket si mbrojtje, por e rëndon humori. Një kontakt i vogël mjafton.|Zgjidh një person|Dërgo një mesazh prej një rreshti|Nuk duhet të flasësh për gjithçka',
'Kujdes me zërin e brendshëm|Depresioni flet me zë gjyqtari. Nuk është i vërtetë vetëm se është i zëshëm.|Shkruaj mendimin më të rëndë të ditës|Pyet: a do t’i thosha këtë një miku?|Shkruaj çfarë do t’i thoshe atij']],
['gjumi','Gjumi','moon','Nata e qetë fillon shumë përpara se të shtrihesh.','Gjumi nuk urdhërohet — ftohet. Sa më shumë ta ndjekësh, aq më shumë largohet. Këto praktika nuk të detyrojnë të flesh; ato i krijojnë trupit kushtet që gjumi të vijë vetë.','Të duhen më shumë se 30 minuta për të fjetur|Zgjohesh natën dhe mendon pa pushim|Përdorueshmëri e telefonit në shtrat|Lodhje edhe pas 8 orësh|Fundjava që prish gjithë javën','qetesimi-para-gjumit','vlera-e-pushimit',[
'E njëjta orë, edhe fundjavë|Trupi e do ritmin. Diferenca më e madhe se një orë e ngatërron atë për ditë.|Zgjidh një orë zgjimi realiste|Mbaje edhe të shtunën|Ora e gjumit vjen vetë nga lodhja',
'Një orë pa ekran|Drita e telefonit i thotë trurit se është mesditë.|Cakto një orë alarm për t’u shkëputur|Lëre telefonin jashtë krevatit|Lexo diçka letër ose dëgjo audio të qetë',
'Dhoma e ftohtë dhe e errët|Trupi fle më mirë kur bie temperatura dhe errësira është e plotë.|Ajros dhomën para gjumit|Errëso dritat artificiale|Vishni më lehtë sesa mendon',
'Nëse nuk fle në 20 minuta, ngrihu|Krevati duhet të lidhet me gjumin, jo me mundimin.|Dil në një dhomë tjetër me dritë të dobët|Bëj diçka të mërzitshme 15 minuta|Kthehu kur të vijë gjumi']],

['vetevleresimi','Vetëvlerësimi','heart','Të flasësh me veten si me dikë që do.','Vetëvlerësimi nuk është të mendosh se je perfekt. Është të mos e kthesh çdo gabim në provë kundër vetes. Zëri i brendshëm mësohet — dhe mund të rimësohet.','Kritika e ashpër për gabime të vogla|Vështirësi për të pranuar komplimente|Krahasim i vazhdueshëm me të tjerët|Ndjenja se duhet të meritojsh pushimin|Fshehja e asaj që nuk të del','dhembshuria','neser-nuk-eshte-sot',[
'Flit me veten si me një mik|Nuk të kërkohet të bësh komplimente. Vetëm të njëjtin ton që do të përdorje me dikë që e do.|Vër re fjalinë e ashpër që i thua vetes|Pyet: çfarë do t’i thosha një miku në këtë situatë?|Thuaje me zë të ulët për veten',
'Tri gjëra që i bëre mirë|Mendja mban gabimet dhe harron përpjekjet. Kjo e rregullon bilancin.|Në mbrëmje shkruaj 3 gjëra|Nuk duhet të jenë të mëdha|«U ngrita» është e vlefshme',
'Nda kritikën nga e vërteta|Kritika e brendshme përdor fjalë absolute: gjithmonë, kurrë, të gjithë.|Nënvizo fjalët absolute në mendim|Zëvendësoji me një version real: «këtë herë»|Mbaj mësimin, hidh gjykimin',
'Ndal krahasimin 24 orë|Rrjetet sociale tregojnë fundin e historisë së të tjerëve, jo fillimin.|Një ditë pa hapjen e rrjetit në mëngjes|Vër re çfarë ndjen|Kthehu me një kufi: 20 minuta në ditë',
'Pranoje komplimentin|Refuzimi i një komplimenti e mëson trurin ta shohë veten më keq.|Thuaj vetëm «faleminderit»|Mos e zbërthe, mos e kthe mbrapsht|Merr një frymë dhe qëndro me të']],
['zemerimi','Zemërimi','flame','Energjia që mbron diçka që ka rëndësi për ty.','Zemërimi nuk është i keq në vetvete: shpesh tregon një kufi që është shkelur ose një nevojë që nuk dëgjohet. Problemi nuk është ndjenja — është shpejtësia me të cilën veprojmë prej saj.','Trupi nxehet para se të mendosh|Fjalë që i thuash pastaj i pendosh|Të duhet ta «fitosh» debatin|Tension në nofull dhe duar të shtrënguara|Heshtje që ndëshkon','vemendja-5','hapi-i-vogel',[
'Ndal para se të flasësh|Jepi vetes kohë për të zgjedhur fjalët.|Ndalo bisedën për një çast|Vër re çfarë po ndien|Pyet veten çfarë dëshiron të kuptojë tjetri',
'Zbërtheje zemërimit|Nën zemërim fshihet zakonisht lëndim ose frikë.|Çfarë ndodhi konkretisht?|Çfarë mendova për veten në atë moment?|Çfarë nevoje nuk u plotësua?',
'Shkarkoje në trup|Zemërimi është energji; nëse nuk del, mbetet në muskuj.|Ec shpejt 5 minuta|Shtrëngo dhe lësho duart 10 herë|Shkruaj gjithçka pa filtër, pastaj mos e dërgo',
'Fjalët që e ulin tensionin|Gjuha e qetë e ndryshon bisedën më shumë se volumi.|«Më ndihmon të të kuptoj...»|«Kur ndodhi kjo, ndjeva...»|«Çfarë mund të bëjmë ndryshe?»',
'Rregulli 24 orësh|Mesazhet e zemëruara nuk kanë dërgim të vonuar. Ti e ke.|Shkruaje mesazhin|Ruaje si draft|Lexoje nesër para se ta dërgosh']],
['trishtimi','Trishtimi dhe humbja','drop','Kur diçka që do, nuk është më aty si më parë.','Trishtimi nuk është sëmundje: është përgjigja e dashurisë ndaj asaj që humbi. Nuk ka orar të saktë dhe nuk «kalon» duke e shtypur. Kalon duke e përjetuar, me mbështetje pranë.','Valë trishtimi që vijnë pa paralajmërim|Ndjenja se nuk duhet të qash|Kërkim i asaj që mungon në gjëra të vogla|Lodhje e thellë|Ndjenja e largësisë nga të tjerët','dhembshuria','ti-nuk-je-vetem',[
'Lejoje, mos e mbulo|Ajo që shtypet kthehet më e fortë. Ajo që pranohet, zbutet.|Cakto 10 minuta në ditë vetëm për të|Qaj nëse të vjen|Pastaj kthehu te dita, pa faj',
'Një ritual i vogël|Ritualet i japin formë asaj që nuk ka fjalë.|Zgjidh një gjë të vogël: një qiri, një foto, një shëtitje|Bëje në të njëjtën orë|Thuaj me zë një falënderim',
'Mbaj lidhjen|Humbja nuk kërkon harresë. Kërkon një mënyrë të re për të mbajtur lidhjen.|Shkruaji një letër asaj që humbe|Thuaj çfarë nuk arrite t’i thuash|Mos e dërgo askund',
'Kujdes për trupin e trishtuar|Trishtimi harxhon energji, edhe kur duket se nuk bën asgjë.|Ujë dhe një vakt i vogël, edhe pa oreks|10 minuta jashtë|Gjumë i rregullt, edhe pa gjumë të thellë',
'Prano ndihmën|Trishtimi i rëndë nuk kërkon të kalosh vetëm. Të kërkosh shoqëri është forcë, jo dobësi.|Zgjidh një person të sigurt|Thuaj thjesht: «Nuk jam mirë»|Mos e shpjego më shumë nëse nuk do']],
['marredheniet','Marrëdhëniet','users','Afërsia ndërtohet me fjalë të vogla, çdo ditë.','Shumica e konflikteve nuk vijnë nga mungesa e dashurisë, por nga mungesa e qartësisë. Këto praktika nuk të mësojnë të «fitosh» biseda — të mësojnë të mbetesh i lidhur edhe kur nuk pajtohesh.','Të njëjtat debate që përsëriten|Heshtje që zgjat ditë|Ndjenja se nuk dëgjohesh|Të flasësh më shumë me telefonin sesa me njeriun pranë|Kërkesa që mbeten të pashprehura','vemendja-5','neser-nuk-eshte-sot',[
'Dëgjo pa e ndërprerë|Shumica e njerëzve nuk duan zgjidhje — duan të ndihen të kuptuar.|Lëre tjetrin të flasë deri në fund|Përsërit me fjalët e tua atë që kuptove|Pyet: «A e kuptova mirë?»',
'«Unë» në vend të «ti»|«Ti nuk kujdesesh» mbyllet me mbrojtje. «Ndjeva se isha vetëm» hap derën.|Thuaj çfarë ndjeve, jo çfarë është tjetri|Përmend faktin konkret|Thuaj çfarë do të ndihmonte',
'Kërkesë e qartë, jo ankesë|Askush nuk lexon mendjen, edhe kur të do shumë.|Zëvendëso «kurrë nuk më ndihmon» me «mund ta bësh ti sot?»|Një kërkesë në një kohë|Prano një «jo» pa e kthyer në luftë',
'20 minuta pa ekrane|Prania e vërtetë është forma më e thjeshtë e dashurisë.|Cakto një kohë të përditshme|Telefonat në një dhomë tjetër|Bisedo pa agjendë',
'Kufij me dashuri|Kufiri nuk largon njeriun. Ruan marrëdhënien nga hidhërimi.|Thuaj çfarë nuk pranon|Thuaj çfarë do në vend të saj|Qëndro i qetë kur të testohet']]
].map(([id,title,icon,desc,intro,symptoms,med,speech,practices])=>({id,title,icon,desc,intro,symptoms:symptoms.split('|'),med,speech,practices:practices.map(s=>s.split('|'))}));
const meditations = [
  {
    "id": "ankorimi-54321",
    "title": "Ankorimi 5-4-3-2-1",
    "min": 5,
    "tag": "ANKTHI",
    "desc": "Një kthim i ngadaltë te shqisat, aty ku je tani.",
    "steps": [
      "Ulu si të vjen më lehtë. Lëri sytë hapur dhe ndiej ku mbështeten këmbët. Për pak çaste, lëre shikimin të endet nëpër dhomë.",
      "Gjej pesë gjëra që mund t’i shohësh. Nisu nga diçka afër teje. Vër re ngjyrën, vijat dhe mënyrën si bie drita mbi të. Pastaj gjej katër të tjerat, me radhë.",
      "Tani dëgjo. A dallon katër tinguj? Ndoshta njëri vjen nga larg, një tjetër nga brenda dhomës. Prit pak mes tyre. Edhe një tingull i vetëm mjafton.",
      "Vër re tri vende ku trupi yt prek diçka. Ndoshta shputat në dysheme, shpina në karrige dhe pëllëmba mbi gjurin tënd. Ku ndien më shumë ngrohtësi?",
      "Kalo te dy aroma. Mund të afrohesh pak te mënga e bluzës. Ndoshta ajri përreth ka një aromë tjetër. Nëse nuk dallon asgjë, lëre të jetë kështu.",
      "Vër re një shije në gojë. Nëse ke ujë pranë, pi një gllënjkë ngadalë. Ndalo pak për të ndier freskinë që mbetet.",
      "Tani lëri të gjitha shqisat të hapen bashkë. Shiko përsëri përreth. Zgjidh një hollësi që dëshiron ta marrësh me vete kur t’i kthehesh ditës."
    ]
  },
  {
    "id": "vemendja-5",
    "title": "Pesë minuta vëmendje",
    "min": 5,
    "tag": "STRESI",
    "desc": "Mëso të vësh re kur mendja largohet dhe të kthehesh me butësi.",
    "steps": [
      "Gjej një vend ku mund të rrish për pesë minuta. Mbështeti duart mbi kofshë. Lëre trupin të gjejë një pozicion që nuk kërkon shumë përpjekje.",
      "Zgjidh një pikë ku duart prekin rrobat. Vër re si ndihet pëlhura nën gishtat e tu. Për pak, le të jetë kjo e gjithë bota jote.",
      "Ndoshta mendja tashmë është diku tjetër. Kur ta vësh re, thuaj me vete, po mendoj. Pastaj kthehu te ajo pikë e vogël nën dorë.",
      "Provo tani ta zgjerosh vëmendjen. Ndjej peshën e të dyja duarve. Dallo nëse njëra është pak më e ngrohtë se tjetra. Jepi kohë kësaj ndjesie.",
      "Lëri tingujt të vijnë e të ikin. Nuk ke nevojë të gjesh burimin e tyre. Kur një tingull shuhet, vër re çfarë dëgjon më pas.",
      "Për disa çaste, zgjidh vetë ku dëshiron ta mbash vëmendjen. Çdo herë që kthehesh, po e bën praktikën. Edhe nëse kthehesh shumë herë.",
      "Lëvizi gishtat ngadalë. Ngrije shikimin dhe vër re çfarë ke përpara. Para se të ngrihesh, zgjidh një veprim të vogël që do ta bësh me vëmendje."
    ]
  },
  {
    "id": "qetesimi-para-gjumit",
    "title": "Qetësim para gjumit",
    "min": 6,
    "tag": "GJUMI",
    "desc": "Lëre ditën mënjanë dhe gjej një pozicion të rehatshëm për pushim.",
    "steps": [
      "Rregullo jastëkun dhe mbulesën ashtu si të pëlqen. Mund të shtrihesh në krah ose në shpinë. Nëse të zë gjumi gjatë këtyre fjalëve, mund t’i lësh të largohen.",
      "Ndiej peshën e kokës mbi jastëk. Vër re sa pak duhet të bësh për ta mbajtur aty. Lëre jastëkun ta marrë këtë peshë.",
      "Zbut pak ballin. Lër një hapësirë të vogël mes dhëmbëve. Gjuha mund të pushojë aty ku i vjen natyrshëm. Qëndro kështu për pak.",
      "Kalo me vëmendje te supet. Shiko nëse mund t’i lësh të zhyten pak më thellë në dyshek. Vër re ngrohtësinë e mbulesës mbi krahë.",
      "Nëse të kujtohet diçka për nesër, imagjino një fletore pranë shtratit. Shkruaje aty me mendje, mbylle ngadalë dhe lëre deri në mëngjes.",
      "Tani ndiej si mbështeten këmbët. Ndoshta njëra shputë është më e freskët. Nuk ka nevojë ta ndryshosh. Thjesht vëre.",
      "Për pak kohë do të ketë qetësi. Nëse mendimet kthehen, mund të kthehesh edhe ti te ndjesia e jastëkut pranë faqes.",
      "Këtu mbarojnë fjalët e mia. Ti mund të rrish pikërisht kështu. Edhe nëse gjumi ende nuk ka ardhur, kjo kohë është e jotja për të pushuar. Natën e mirë."
    ]
  },
  {
    "id": "dhembshuria",
    "title": "Dhembshuria ndaj vetes",
    "min": 6,
    "tag": "VETËVLERËSIMI",
    "desc": "Një bisedë e butë me veten në një ditë të vështirë.",
    "steps": [
      "Ulu rehat. Nëse të pëlqen, vendos një dorë mbi gjoks. Ose mbaji të dyja duart në prehër. Ndiej ngrohtësinë që krijohet aty.",
      "Kujto një moment të vogël të ditës kur diçka nuk shkoi siç doje. Zgjidh diçka që mund ta mbash lehtë në mendje. Mund edhe ta lësh këtë pjesë të kalojë.",
      "Vër re si i flet vetes kur e kujton atë çast. Dëgjo tonin. A është i nxituar, i ftohtë, apo i lodhur? Për tani, vetëm dëgjoje.",
      "Përfytyro sikur një mik i dashur të kishte treguar të njëjtën gjë. Si do të uleshe pranë tij? Cilat do të ishin fjalët e para që do t’i thoshe?",
      "Lëre një fjali të vijë vetë. Ndoshta, e di që ishte e vështirë. Ose, ke kohë për të mësuar. Zgjidh fjalët që të duken të sinqerta.",
      "Thuaja tani atë fjali vetes me të njëjtin ton. Nëse të duket e çuditshme, provo vetëm dy fjalë. Jam këtu. Lëri të qëndrojnë pak.",
      "Kthehu te duart. Pyete veten çfarë do të ishte një gjest i vogël kujdesi sot. Prit për një përgjigje të thjeshtë, edhe nëse nuk vjen menjëherë.",
      "Shiko përreth dhe lëvizi supet. Merre me vete atë fjali të vogël. Mund t’i kthehesh kur të kesh nevojë, me zërin tënd."
    ]
  },
  {
    "id": "skanimi-trupit",
    "title": "Skanimi i trupit",
    "min": 8,
    "tag": "STRESI",
    "desc": "Një udhëtim i qetë nga shputat deri te fytyra.",
    "steps": [
      "Ulu ose shtrihu rehat. Mund t’i mbyllësh sytë, ose ta mbash shikimin në një pikë të qetë. Në çdo çast mund ta ndryshosh pozicionin ose të kalosh një pjesë të trupit.",
      "Fillo te gishtat e këmbës së majtë. Vër re hapësirën mes tyre. Kalo te thembra, pastaj te shputa e djathtë. Ndoshta ndien presion ose ngrohtësi. Edhe mungesa e një ndjesie është në rregull.",
      "Ndiq me mendje vijën nga kyçet e këmbëve deri te gjunjët. A ka ndonjë ndryshim mes dy anëve? Lëre vëmendjen të pushojë pak aty.",
      "Tani kalo te kofshët dhe legeni. Dallo vendin ku pesha e trupit takohet me sipërfaqen poshtë teje. Jepi vetes leje të mbështetesh plotësisht.",
      "Vër re pjesën e poshtme të shpinës. Ndiq ngadalë shpinën deri te shpatullat. A ka vende që prekin mbështetësen dhe vende ku mbetet pak hapësirë?",
      "Kthehu te pjesa e përparme e trupit. Ndiej si lëviz pëlhura mbi bark dhe mbi gjoks. Nëse kjo nuk është e rehatshme, kthehu te shputat.",
      "Sille vëmendjen te majat e gishtave të duarve. Kalo ngadalë nëpër pëllëmbë, kyçe, bërryla dhe krahë. Vër re ku përfundon pesha e secilës dorë.",
      "Ndiej qafën dhe vendin ku koka mbështetet mbi të. Lëre nofullën të zbutet pak. Vër re faqet, qepallat dhe hapësirën mes vetullave.",
      "Tani përfshije të gjithë trupin në një vështrim të vetëm. Nga shputat deri te maja e kokës. Qëndro për disa çaste me këtë ndjesi të tërësisë.",
      "Dëgjo përsëri dhomën. Lëvizi duart dhe këmbët. Nëse sytë janë të mbyllur, hapi kur të jesh gati. Jepi trupit pak kohë para se të lëvizësh më tej."
    ]
  },
  {
    "id": "bregu",
    "title": "Në breg të liqenit",
    "min": 5,
    "tag": "PËRFYTYRIM",
    "desc": "Ndiq një shteg imagjinar deri te uji dhe pusho në breg.",
    "steps": [
      "Gjej një pozicion të rehatshëm. Ndiej tokën nën këmbë. Do të bëjmë një shëtitje të shkurtër me mendje. Nëse nuk të vijnë pamje, mjafton të dëgjosh fjalët.",
      "Përfytyro një shteg që kalon mes pemëve. Drita bie në copa të vogla mbi tokë. Zgjidh vetë stinën dhe orën e ditës që të pëlqen më shumë.",
      "Ec ngadalë përgjatë shtegut. Nën këmbë ka gjethe ose gurë të vegjël. Çfarë tingulli bëjnë hapat e tu? Dëgjoji për pak.",
      "Mes degëve fillon të duket një liqen. Afrohu aq sa dëshiron. Gjej një vend të këndshëm në breg ku mund të ulesh e të shikosh ujin.",
      "Një puhizë e lehtë krijon valë të vogla. Ndiq njërën me sy deri sa të arrijë në breg. Pastaj lëre shikimin të pushojë atje ku uji takohet me qiellin.",
      "Zgjidh një hollësi nga ky vend. Ndoshta ngjyrën e ujit, ndoshta hijen e një dege. Qëndro edhe pak me të, pa nxituar të largohesh.",
      "Ndiej përsëri këmbët dhe dëgjo tingujt e dhomës. Hapi sytë në ritmin tënd. Shiko nëse gjen rreth teje një ngjyrë që të kujton liqenin."
    ]
  },
  {
    "id": "mendimet",
    "title": "Gjethe mbi ujë",
    "min": 4,
    "tag": "MENDIMET",
    "desc": "Vëzhgo një mendim pa u ndier i detyruar ta ndjekësh.",
    "steps": [
      "Ulu diku ku mund të rrish për pak minuta. Mbështete shpinën dhe lëri duart të pushojnë. Vër re çfarë po kalon në mendje pikërisht tani.",
      "Përfytyro një përrua të vogël. Uji ecën ngadalë dhe herë pas here një gjethe kalon para teje. Zgjidh një vend në breg nga ku mund ta shohësh.",
      "Kur të vijë një mendim, vendose me imagjinatë mbi një gjethe. Mund të jetë një fjalë, një kujtim apo një plan. Shiko si e merr uji me vete.",
      "Nëse një gjethe ndalet pranë një guri, lëre aty. Nuk ke pse ta shtysh. Mund të shohësh edhe pjesën tjetër të përroit ndërsa ajo qëndron aty.",
      "Ndoshta e ke humbur pamjen e ujit dhe je futur në një histori. Kur ta vësh re, kthehu te bregu. Fillo përsëri me mendimin e radhës.",
      "Lëre tani përroin të largohet nga imagjinata. Ndiej duart aty ku i ke vendosur. Vër re një tingull pranë teje dhe kthehu ngadalë në dhomë."
    ]
  },
  {
    "id": "mengjesi",
    "title": "Një fillim i qetë",
    "min": 3,
    "tag": "MËNGJESI",
    "desc": "Zgjidh si dëshiron t’i afrohesh ditës së sotme.",
    "steps": [
      "Para se të fillosh me planet e ditës, gjej një vend ku mund të ulesh. Shiko si bie drita mbi një send pranë teje. Ndiq ngadalë kufirin mes dritës dhe hijes.",
      "Ndiej këmbët në dysheme. Pyete veten si je zgjuar sot. Mund të përgjigjesh me një fjalë të vetme. Jepi pak vend asaj fjale.",
      "Mendo për një çast të zakonshëm që të pret sot. Ndoshta do të hapësh derën, do të përgatitësh kafen ose do të përshëndesësh dikë. Zgjidh vetëm një çast.",
      "Si do të doje të ishe në atë moment? Me durim, me kureshtje, apo me pak më shumë butësi? Përfytyro si do të dukej kjo në një gjest të vogël.",
      "Lëvizi duart dhe shiko përsëri dritën. Kur të vijë çasti që zgjodhe, kujtoje atë gjest. Për tani, fillo me hapin e parë të ditës."
    ]
  }
];
const speeches = [
['ti-nuk-je-vetem','Ti nuk je vetëm','LIDHJA',3,'Për ditët kur ndjen se askush nuk e kupton se çfarë po mban.',`Ka ditë kur dhimbja është e qetë. Nuk qan, nuk bërtet — thjesht rri aty, si një peshë e njohur mbi gjoks. Dhe në ato ditë më e vështira nuk është dhimbja. Është mendimi se je i vetmi që e ndjen kështu.

Nuk je.

Në këtë moment, mijëra njerëz janë zgjuar me të njëjtin nyjë në fyt. Disa prej tyre kanë buzëqeshur në takime sot, kanë përgjigjur «mirë, faleminderit» dhe janë kthyer në shtëpi të lodhur nga mbajtja. Askush nuk e vuri re. Kjo nuk do të thotë se nuk ishte e vërtetë. Do të thotë vetëm se disa gjëra nuk duken.

Ti nuk ke nevojë të provosh asgjë për të merituar shoqëri. Nuk ke nevojë të jesh më i fortë, më i qartë, më mirë. Mjafton të jesh këtu, duke u përpjekur, edhe kur përpjekja është thjesht të zgjohesh dhe të vazhdosh.

Nëse sot nuk ke dikë pranë, mos e mbaj vetëm. Një mesazh prej një rreshti mjafton. «Nuk jam mirë sot.» Nuk duhet të shpjegosh më shumë. Njerëzit shpesh nuk dinë si të ndihmojnë — por shumica prej tyre duan.

Dhe nëse dikush të thotë «thirr kur të duash», merre me mend seriozisht. Mos prit ditën kur do të ndihesh i gatshëm. Ajo ditë vjen më shpejt kur dikush është pranë.

Ti nuk je një barrë. Je një njeri që po kalon një periudhë. Këto nuk janë e njëjta gjë.`],
['hapi-i-vogel','Hapi i vogël','VEPRIMI',3,'Kur gjithçka duket shumë, mos e bëj gjithçka. Bëj një gjë.',`Kur nuk ke energji, lista e gjërave «që duhen bërë» kthehet në një mur. Dhe muri nuk të motivon — të ndal.

Pra mos e shiko murin. Shiko një tullë.

Nuk ke nevojë të bësh dush sot. Ke nevojë të ngrihesh. Nuk ke nevojë të rregullosh shtëpinë. Ke nevojë të hapësh dritaren. Nuk ke nevojë të zgjidhësh jetën. Ke nevojë të pijësh një gotë ujë.

Kjo nuk është mashtrim i mendjes. Kështu punon ajo: veprimi i vogël e ndryshon humorin më shpejt se mendimi i madh. Trupi lëviz i pari, ndjenja e ndjek.

Dhe kur ta kryesh hapin e vogël, mos e kalosh menjëherë te i radhës. Qëndro një sekondë dhe thuaj me zë: «E bëra.» Kjo nuk është fëmijërore. Kjo është si i mëson trurit se je ende në lojë.

Nesër do të jetë një hap tjetër. Dhe pasnesër një tjetër. Asnjë prej tyre nuk duket si revolucion. Së bashku, janë.

Nuk ke nevojë të bësh një ditë të mirë. Mjafton një orë e mirë. Dhe nëse as ajo nuk vjen, mjafton një minutë ku nuk u dorëzove.`],
['kur-dita-eshte-e-rende','Kur dita është e rëndë','QËNDRESA',4,'Një zë i qetë për momentet kur ankthi të merr frymën.',`Ndihesh sikur diçka po shtrëngohet brenda teje dhe nuk po të lëshon. Zemra shpejton. Mendimet vrapojnë. Trupi është gati të ikë, edhe pse nuk ka ku.

Nuk po çmendesh. Trupi yt po bën pikërisht atë që është ndërtuar të bëjë: të mbrojë. Problemi është se alarmi ndizet edhe pa zjarr. Ai nuk është i kalibruar mirë — por nuk është armik.

Merr një frymëmarrje. Jo të përsosur. Thjesht një.

Tani shiko një gjë rreth teje dhe përshkruaje me fjalë: ngjyra, forma, materia. Kjo nuk është shpërqendrim. Kjo është urë nga e tashmja, sepse ankthi jeton në të ardhmen dhe ti je këtu.

Asgjë nuk duhet zgjidhur në këto pesë minuta. Asgjë. Mendja do të thotë se duhet — ajo gjithmonë thotë kështu. Nuk është e vërtetë.

Kur vala zbret — dhe zbret, gjithmonë zbret — do të shohësh se nuk ishe në rrezik. Ishe në një stuhi. Stuhitë kalojnë mbi njerëz që qëndrojnë.

Dhe ti qëndrove. Edhe këtë herë.

Nëse kjo ndodh shpesh, kjo nuk është diçka që duhet ta mbash vetëm. Ka njerëz të trajnuar për këtë, dhe kërkimi i tyre nuk është dorëzim. Është të mësosh ta drejtosh varkën.`],
['neser-nuk-eshte-sot','Nesër nuk është sot','VETËVLERËSIMI',3,'Për kur krahasimi me të tjerët të bën të ndihesh pas.',`Ti po shikon jetën e njerëzve në momentin e tyre më të mirë, dhe po e krahason me ditën tënde më të lodhur. Ky krahasim nuk është i drejtë. Nuk është as i vërtetë.

Ajo që sheh në ekran është fundi i një historie. Nuk sheh natën pa gjumë, as mosvendimet, as frikën. Askush nuk e poston atë pjesë.

Ti nuk je pas. Je në një pikë tjetër të rrugës tënde, me një bagazh që askush nuk e sheh. Krahasimi i një flete me një libër tjetër nuk të thotë asgjë për librin tënd.

Sot, nuk ke nevojë të bëhesh versioni më i mirë i vetes. Ke nevojë të jesh i sjellshëm me versionin aktual — ai është ai që po mban peshën.

Nëse do të flisje me një mik që ndihej si ti, nuk do t'i thoshe «mblidhu». Do t'i thoshe «të shoh». Thuaje atë edhe për veten.

Progresi nuk duket si një vijë e drejtë. Duket si ditë të mira, ditë të këqija dhe ditë që thjesht i kalove. Të tria numërohen.

Nuk je vonë. Nuk je pas. Je këtu, dhe kjo është pika e nisjes.`],
['vlera-e-pushimit','Vlera e pushimit','PUSHIMI',3,'Për kur ndihesh fajtor që nuk po prodhon asgjë.',`Ti nuk je një makinë që duhet të justifikojë çdo minutë të ndalur. Pushimi nuk është shpërblim për punën e bërë — është kusht për të vazhduar.

Kultura na mëson se vlera jote matet me atë që prodhon. Kjo është një mashtrim i mirë, sepse nuk mbaron kurrë: gjithmonë ka më shumë që mund të bësh. Nëse e pranon atë masë, nuk do të jesh kurrë i mjaftueshëm.

Vlera jote nuk është produktiviteti. Është fakti se je njeri.

Kur pushon, trupi riparohet. Mendja rregullon atë që nuk e kupton ende. Kujtimet vendosen. Kreativiteti kthehet. Asnjë prej këtyre nuk ndodh ndërsa vazhdon.

Sot, merr dhjetë minuta pa qëllim. Pa podcast, pa lajme, pa «duhet». Vetëm ti dhe një dritare.

Nëse faji vjen, vëre atë dhe mos e ndjek. Faji është një zakon i vjetër, jo një ligj.

Ti nuk po humb kohë. Po e fiton veten.`],
['trupi-yte-te-degjon','Trupi yt të dëgjon','TRUPI',3,'Për kur mendja ka harruar se ka një trup që e mban.',`Gjithë ditën ke qenë në kokë. Në mendime, në plane, në shqetësime. Trupi ka qenë aty gjithë kohën, duke pritur.

Ai të dërgon mesazhe vazhdimisht: supet lart, nofulla e shtrënguar, një therje në stomak, një lodhje që nuk shpjegohet me gjumin. Ne i quajmë «stres» dhe vazhdojmë. Ato janë fjalë të trupit që kërkojnë vëmendje.

Tani, pa ndryshuar asgjë, vëre ku je. Shputat në dysheme. Peshën e trupit në karrige. Ajrin që hyn.

Lësho supet një centimetër. Vetëm aq.

Merr një frymëmarrje më të gjatë sesa zakonisht. Nuk ka nevojë të jetë e thellë. Thjesht më e gjatë.

Trupi nuk kërkon shumë. Kërkon të vërehet.

Dhe kur e vëren, ai e ul alarmin. Kjo nuk është filozofi — është fiziologji. Një trup i vërejtur pushon më shpejt se një trup i harruar.

Sot, kthehu te trupi tri herë. Ai ka qenë besnik gjithë kohën.`]
].map(([id,title,tag,min,desc,body])=>({id,title,tag,min,desc,body}));
