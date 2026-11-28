// PCC gidas – FAZĖS, KONTROLINIAI SĄRAŠAI, MOKYMOSI PUSLAPIAI IR TEMOS
// Pagrindas: JTS CPG „Prolonged Casualty Care Guidelines“ (ID 91, 2021), „Nursing Interventions, Wound Care, and Splint Management in PCC“ (ID 70, 2025),
// „Telemedicine Guidance in the Deployed Setting“ (ID 94, 2023), JTS PFC gairės (DCR, analgezija ir sedacija, galvos trauma, nudegimai, suspaudimo sindromas, žaizdos),
// TCCC gairės 2026-05-01. Jei šaltiniai skiriasi – vadovaujamasi TCCC 2026, tada JTS CPG.
// Sąrašo punktas: { t: tekstas, s: [papunkčiai], g: 'CMC' | 'CPP' – kam skirta (be g – visa PCC komanda, įskaitant CLS), k: true – svarbiausias,
//   sk: įgūdžio Nr. (nuoroda), r: kitas maršrutas (pvz. '#/vaistas/ketaminas'), i: paaiškinimas mokymosi režimui (HTML), tm: 'turn' | 'trauma' – laiko žymė }
// { h: 'Antraštė' } – skyriaus antraštė sąraše.
// Lygiai (kaip March gide): CLS – kovos gelbėtojas / komandos narys (slauga, stebėjimas); CMC – kovos medikas; CPP – kovos paramedikas, gydytojas ar
//   anesteziologijos-intensyviosios terapijos slaugytojas su išplėstine kompetencija. Nustatymas „tik CLS“ slepia CMC ir CPP punktus.
window.ETC = window.ETC || {};

(function () {
const E = window.ETC;
const sk = (n, t) => `<a href="#/igudis/${n}">${t || 'Įgūdis #' + n}</a>`;
const vs = (id, t) => `<a href="#/vaistas/${id}">${t}</a>`;

E.versija = '2026-11-28 v3.11 (Kraujo transfuzija: šviežio viso kraujo kontrolinis sąrašas A–H ir mokymosi medžiaga – kaip ETC gide; perpiltas vienetas – į skysčių balansą ir kortelę)';
E.programa = 'PCC gidas';

// ───────── FAZĖS ─────────
E.fazes = [
  { id: 'STAB', cls: 'fSTAB', pav: 'Perėmimas ir stabilizavimas', en: 'Perėjimas į PCC · 0–2 val.', sub: 'MARCH-PAWS iš naujo, gaivinimas, planas', lists: ['st-perimti', 'st-gaivinimas', 'st-kvepavimas', 'st-planas', 'st-gebejimai'],
    aprasymas: 'Evakuacija vėluoja – TCCC pereina į ilgalaikę priežiūrą. Pirmiausia iš naujo patikrinkite visas atliktas intervencijas, užbaikite gaivinimą, paskirstykite vaidmenis ir iš karto prašykite evakuacijos bei telekonsultacijos.' },
  { id: 'VAL', cls: 'fVAL', pav: 'Valandinė priežiūra', en: 'Kas valandą · 2–24 val.', sub: 'Pakartotinis vertinimas, skysčiai, skausmas', lists: ['v-kasval', 'v-skysciai', 'v-skausmas', 'v-galunes', 'v-hipotermija', 'v-tele'],
    aprasymas: 'Stebėjimas ir pakartotinis vertinimas pagal grafiką: rodiklių tendencijos, diurezė, skausmas ir sedacija, turniketai ir įtvarai, šiluma. Telekonsultacija – anksti ir dažnai.' },
  { id: 'PAROS', cls: 'fPAR', pav: 'Paromis', en: 'Ilgalaikė priežiūra · > 24 val.', sub: 'Slauga, žaizdos, infekcija', lists: ['p-slauga', 'p-zaizdos', 'p-infekcija', 'p-komfortas'],
    aprasymas: 'Kai evakuacija vėluoja paromis, komplikacijų prevencija tampa tokia pat svarbi kaip gaivinimas: pragulos, pneumonija, trombozė, infekcija, dehidratacija, mityba ir psichologinė būklė.' },
  { id: 'YPAT', cls: 'fYPAT', pav: 'Ypatingos būklės', en: 'Specialios sąlygos', sub: 'Galva, nudegimai, suspaudimas, ventiliacija', lists: ['y-galva', 'y-nudegimai', 'y-crush', 'y-dpv'],
    aprasymas: 'Būklės, kurioms PCC metu reikia atskiro plano: galvos smegenų trauma, nudegimai, suspaudimo sindromas ir hiperkalemija, ventiliuojamas ar intubuotas sužeistasis.' },
  { id: 'EVAK', cls: 'fEVAC', pav: 'Evakuacija ir perdavimas', en: 'Pasiruošimas evakuacijai · perdavimas', sub: 'Pakavimas, skrydis, perdavimas', lists: ['e-pasiruosimas', 'e-perdavimas'],
    aprasymas: 'Evakuacija prasideda dar prieš ją: sužeistasis paruošiamas ilgesnei nei planuota kelionei, dokumentai keliauja kartu, perdavimas – struktūruotas.' }
];

E.sarasai = {
  // ───────── STAB ─────────
  'st-perimti': {
    title: 'Perėmimas: MARCH-PAWS iš naujo', short: 'Perėmimas',
    intro: '„Padarei – patikrink dar kartą.“ PCC nepakeičia TCCC, o jį tęsia.',
    items: [
      { t: 'Saugi, šilta, apšviesta vieta; izoliacija nuo žemės', k: true },
      { t: 'Perimkite MIST ir kortelę (DD1380); traumos laikas', tm: 'trauma', sk: 1 },
      { t: 'M: kiekvienas turniketas ir tvarstis – ar kraujavimas sustojęs, ar nepasislinko', k: true, sk: 27, tm: 'turn' },
      { t: 'A: kvėpavimo takai laisvi; priemonė (NPA, krikotiroidotomija) veikia', k: true, sk: 11 },
      { t: 'R: lipdukai laikosi, įtampos pneumotorakso požymių nėra; SpO₂ ≥ 92 %', k: true, sk: 12 },
      { t: 'C: radialinis pulsas, sąmonė, AKS; šokas – gaivinimas', k: true, sk: 6 },
      { t: 'H: apvalkalas sausas ir sandarus; galvos trauma – GKS ir vyzdžiai', sk: 31 },
      { t: 'P · A · W · S: skausmas, antibiotikas, žaizdos, įtvarai – kas padaryta ir kada', sk: 29 },
      { t: 'Išsami apžiūra nuo galvos iki kojų → problemų sąrašas → planas', g: 'CMC', k: true, sk: 4 },
      { t: 'Pradėkite PCC stebėjimo lapą', k: true, sk: 3 }
    ]
  },
  'st-gaivinimas': {
    title: 'Gaivinimas (DCR) ir jo tikslai', short: 'Gaivinimas',
    items: [
      { t: 'Šoko požymiai: sAKS < 100, pulsas > 100, šaltos galūnės, lėtas kapiliarų prisipildymas, sutrikusi sąmonė', k: true, sk: 6 },
      { t: 'TXA 2 g IV / IO – jei dar negavo ir ≤ 3 val. nuo sužeidimo', g: 'CMC', r: '#/vaistas/txa', tm: 'trauma' },
      { t: 'Kraujas: visas kraujas → 1 : 1 : 1 → 1 : 1 → plazma ar eritrocitai; kristaloidai – paskutinė išeitis', g: 'CMC', k: true, sk: 7,
        s: ['Grupei tapatus – tik patvirtinus Eldon kortele; kariniu ženkleliu nesiremti', 'Pilti per šildytuvą; kraujo ir vaistų viena linija neleisti'] },
      { t: 'Kalcis po pirmo vieneto, toliau po kas 4 vienetų', g: 'CMC', r: '#/vaistas/kalcis' },
      { t: 'Tikslas: radialinis pulsas ar gerėjanti sąmonė → sAKS ≈ 100 mm Hg (90–110), kai gaivinama krauju; 80–90 mm Hg, jei kraujo nėra (JTS DCR)', k: true, s: ['Galvos trauma – sAKS ≥ 110 mm Hg (JTS DCR); lauke (TCCC 2026, March gidas) – > 100 mm Hg', 'Pasiekus tikslą – gaivinimą nutraukti'],
        i: 'Minimum – geriau – geriausia (JTS PCC). Nepasiekus tikslo ar vėl blogėjant – telekonsultacija (' + sk(36) + ').' },
      { t: 'Diurezė > 0,5 ml/kg/val. – kateteris ar graduotas indas', g: 'CMC', sk: 10 },
      { t: 'Pagerėjo ir vėl blogėja – praleistas kraujavimas, hipotermija, acidozė', s: ['Nereaguoja – abipusė dekompresija, tamponada; telekonsultacija'] },
      { t: 'Hipotenzija išlieka po kraujo ir kraujavimo kontrolės – vazopresorius tik pagal protokolą ar telekonsultaciją', g: 'CPP', r: '#/vaistas/noradrenalinas' }
    ]
  },
  'st-kvepavimas': {
    title: 'Kvėpavimo takai, kvėpavimas, deguonis', short: 'Kvėpavimas',
    items: [
      { t: 'SpO₂ ≥ 92 %; ventiliuojamam EtCO₂ 35–45 mm Hg (galvos trauma – 35–40)', k: true, sk: 12 },
      { t: 'Ambu maišas – visada su PEEP vožtuvu', k: true, sk: 12 },
      { t: 'Deguonis: koncentratorius ar balionas; skaičiuokite, kiek valandų užteks', g: 'CMC' },
      { t: 'Atsiurbimas pagal poreikį; mažiausias veiksmingas slėgis', g: 'CMC', sk: 11 },
      { t: 'Vamzdelis: padėtis (EtCO₂), tvirtinimas, manžetė ~20 mm Hg manometru', g: 'CPP', sk: 14 },
      { t: 'Ventiliatorius: tūris 6–8 ml/kg numatomo svorio, PEEP ≥ 5 cm H₂O', g: 'CPP', sk: 13 },
      { t: 'Staiga blogėja – atjungti, maišas, DOPE: pasislinkimas, užsikimšimas, pneumotoraksas, įranga', g: 'CPP', k: true, sk: 13 },
      { t: 'Galvūgalis ~30°, jei leidžia būklė' }
    ]
  },
  'st-planas': {
    title: 'PCC planas: komanda, resursai, ryšys', short: 'Planas',
    intro: 'Mažiau resursų reiškia ne mažiau planavimo, o daugiau prioritetų ir kontrolės.',
    items: [
      { t: 'Vaidmenys: atsakingas už sužeistąjį, stebintis, resursai, ryšys ir evakuacija, dokumentavimas', k: true, sk: 5 },
      { t: 'Evakuacijos prašymas pateiktas iš karto; skubumas peržiūrimas', k: true, r: '#/9line' },
      { t: 'Telekonsultacija – anksti, ne tik pablogėjus', k: true, sk: 36 },
      { t: 'Inventorizacija: kraujas, skysčiai, vaistai, deguonis, baterijos, vanduo, maistas, šiluma', sk: 5, s: ['Kiek valandų užteks? Kada papildymas?'] },
      { t: 'Ryšio PACE planas – priežiūrai ir technikai', sk: 36 },
      { t: 'Stebėjimo dažnis pagal būklę: kritinė 15–30 min, rimta 4 val., nekritinė 12 val.', sk: 2 },
      { t: 'Pamainos ir poilsis; CLS perima apmokytas slaugos užduotis' },
      { t: 'Eskalavimo kriterijai aiškūs visiems' },
      { t: 'Atsarginė vieta ir evakuacijos iš punkto planas', s: ['Punktas gali būti atakuojamas'] }
    ]
  },
  'st-gebejimai': {
    title: '10 PCC gebėjimų – ar turime?', short: '10 gebėjimų',
    intro: 'PFC darbo grupės 10 esminių gebėjimų. Pažymėkite, ką galite užtikrinti bent minimaliu lygiu.',
    items: [
      { t: 'Stebėjimas ir tendencijos: AKS, stetoskopas, SpO₂, diurezė, dokumentavimas', k: true, sk: 2, s: ['Geriau – kapnometrija; geriausia – monitorius, įrašantis rodiklius'] },
      { t: 'Gaivinimas be kristaloidų: šviežio kraujo perpylimo rinkinys', g: 'CMC', k: true, sk: 7, s: ['Geriau – palaikomieji skysčiai, liofilizuota plazma, šildytuvas; geriausia – kraujo produktai ir ištirti donorai'] },
      { t: 'Ventiliacija ir oksigenacija: PEEP vožtuvas', g: 'CMC', sk: 12, s: ['Geriau – koncentratorius; geriausia – ventiliatorius su deguonimi'] },
      { t: 'Kvėpavimo takai: krikotiroidotomija su ketaminu', g: 'CMC', sk: 14, s: ['Geriau – ilgalaikė sedacija; geriausia – intubacija ir jos priežiūra'] },
      { t: 'Skausmas ir sedacija: titruojamas IV nuskausminimas', g: 'CMC', sk: 16, s: ['Geriau – ketamino sedacija su midazolamu; geriausia – ilgalaikės sedacijos patirtis'] },
      { t: 'Apžiūra: kruopšti apžiūra, ieškant paslėptų sužalojimų', g: 'CMC', sk: 4, s: ['Geriau – ultragarsas ir greitieji tyrimai'] },
      { t: 'Slauga: švarus, šiltas, sausas, paminkštintas; kateterio ir žaizdų priežiūra', k: true, sk: 19, s: ['Geriau – galvūgalis, žaizdų plovimas, drėgni–sausi tvarsčiai, skrandžio dekompresija'] },
      { t: 'Chirurginės intervencijos: krūtinės drenas, krikotiroidotomija', g: 'CPP', s: ['Geriau – fasciotomija, žaizdų tvarkymas, amputacija'] },
      { t: 'Telekonsultacija: patikimas ryšys, pristatymas, rodiklių tendencijos', k: true, sk: 36, s: ['Geriau – tyrimai ir ultragarso vaizdai; geriausia – vaizdo ryšys'] },
      { t: 'Pasiruošimas skrydžiui: skrydžio fiziologiniai stresoriai', sk: 37, s: ['Geriau – kritinių pacientų transportavimo mokymas'] }
    ]
  },

  // ───────── VAL ─────────
  'v-kasval': {
    title: 'Kas valandą: mini vizitas', short: 'Kas valandą',
    intro: '„Koks buvo prieš valandą? Koks dabar? Kas pasikeitė?“',
    items: [
      { t: 'Bendras vaizdas: gerėja, stabilus ar blogėja?', k: true, sk: 2 },
      { t: 'Rodikliai pagal grafiką – į lapą su laiku; palyginti su ankstesniu', k: true, sk: 3 },
      { t: 'Turniketai, tvarsčiai: naujo kraujavimo nėra', k: true, sk: 27 },
      { t: 'Kvėpavimo takai ir vamzdeliai vietoje; SpO₂, EtCO₂', sk: 11 },
      { t: 'Diurezė per valandą – užrašyta (CLS įrašo įvestą ir išskirtą; CMC vertina ml/kg/val.)', sk: 10 },
      { t: 'Galvos trauma: GKS ir vyzdžiai', sk: 32 },
      { t: 'Skausmas (0–10) ir RASS sedatuotam', sk: 17 },
      { t: 'Šiluma: apvalkalas sausas, temperatūra', sk: 31 },
      { t: 'Kitos vaistų dozės laikas – ar nevėluoja', g: 'CMC' },
      { t: 'Sąmoningas: 10 gilių įkvėpimų, kosulys; gėrimas', sk: 22 }
    ]
  },
  'v-skysciai': {
    title: 'Skysčiai ir diurezė', short: 'Skysčiai',
    items: [
      { t: 'Įvesta ir išskirta: kritinei kas 1–2 val., nekritinei – per dieną; suma kas 24 val.', k: true, sk: 3 },
      { t: 'Diurezė ~0,5 ml/kg/val. (≥ 30 ml/val.); be kateterio – > 180 ml per 6 val.', k: true, sk: 10, s: ['Nudegimai – 30–50 ml/val.', 'Suspaudimo sindromas – 100–200 ml/val.'] },
      { t: 'Gali gerti – geria: ~100–125 ml/val., rehidratacijos tirpalas, ne tik vanduo', k: true, sk: 9 },
      { t: 'Negali gerti – IV / IO 100–150 ml/val. pagal diurezę', g: 'CMC', sk: 9, r: '#/vaistas/kristaloidai' },
      { t: 'Tirpalas: Plasma-Lyte A → Ringerio laktatas → 0,9 % NaCl; 5 % gliukozės venkite', g: 'CMC' },
      { t: 'Kateteris: maišas žemiau pūslės, be sulenkimų; ištuštinant kiekis užrašomas', sk: 10 },
      { t: 'Diurezė mažėja – perfuzija, skysčiai, kateterio praeinamumas, kiti netekimai', k: true },
      { t: 'Rudas, raudonas ar juodas šlapimas – mioglobinas', sk: 35 }
    ]
  },
  'v-skausmas': {
    title: 'Skausmas ir sedacija', short: 'Skausmas',
    intro: 'Pirmiausia nuskausminti, tada sedatuoti. Titruoti po mažiau, kartoti dažniau.',
    items: [
      { t: 'Prieš vaistą: AVPU / GKS ir skausmas į lapą', k: true, sk: 16 },
      { t: 'Gali nuryti – paracetamolis ir meloksikamas pagal grafiką', r: '#/vaistas/paracetamolis' },
      { t: 'Ketaminas IV / IO – titruoti; į nosį PCC metu vengti', g: 'CMC', k: true, sk: 16, r: '#/vaistas/ketaminas' },
      { t: 'Nuolatinis skausmas ar ventiliacija – ketamino infuzija, RASS', g: 'CPP', sk: 17 },
      { t: 'Tikslai: KD > 12, EtCO₂ < 50, SpO₂ > 94 %, sAKS > 90 mm Hg', k: true, sk: 18 },
      { t: 'Per gili sedacija – stabdyti, kvėpavimo takai, ventiliacija; opioidas – naloksonas', g: 'CMC', sk: 18, r: '#/vaistas/naloksonas' },
      { t: 'Pykinimas – ondansetronas 4 mg', g: 'CMC', r: '#/vaistas/ondansetronas' },
      { t: 'Prieš žaizdų priežiūrą – nuskausminti iš anksto', sk: 25 }
    ]
  },
  'v-galunes': {
    title: 'Turniketai, įtvarai, kompartmentai', short: 'Galūnės',
    items: [
      { t: 'Turniketas: konversija < 2 val., jei nėra šoko, žaizda stebima, ne amputacija', g: 'CMC', k: true, sk: 27, tm: 'turn' },
      { t: '2–6 val. – svarstyti: kalcis, insulinas su gliukoze, EKG paruošti; telekonsultacija', g: 'CMC', k: true, sk: 35 },
      { t: '> 6 val. – nenuimti', k: true },
      { t: 'Po spaudžiamuoju tvarsčiu – distalinis pulsas ir odos spalva', sk: 27 },
      { t: 'Įtvarai: pulsas kas 6 val. (be sąmonės ar kritinei – kas 2 val.)', k: true, sk: 28 },
      { t: 'Ar skauda įtvaras, ne lūžis? Spaudimas, tirpimas, oda po juostele', sk: 28 },
      { t: 'Kompartmento sindromas: didėjantis skausmas, skausmas judinant pasyviai', k: true, sk: 28, s: ['Atlaisvinti įtvarą → neišnyksta – nuimti, medikas, telekonsultacija'] }
    ]
  },
  'v-hipotermija': {
    title: 'Hipotermija ir perkaitimas', short: 'Šiluma',
    items: [
      { t: 'Izoliacija nuo žemės; šlapi drabužiai pakeisti; uždengta su galva', k: true, sk: 31 },
      { t: 'Aktyvus šildymas – krūtinės priekis ir pažastys, ne tiesiai ant odos', k: true, sk: 31 },
      { t: 'Šildanti antklodė (Ready-Heat) – keisti po > 10 val.' },
      { t: 'Temperatūra: pagal grafiką → kaktos indikatorius → vidinė' },
      { t: 'Skysčiai ir kraujas – per šildytuvą', g: 'CMC' },
      { t: 'Atidengus apžiūrai – iš karto uždengti' },
      { t: 'Karštis: pavėsis, šalmas ir liemenė nuimti, vėdinti; karščio smūgis – skubus vėsinimas', s: ['Paracetamolio ir NVNU perkaitimui neskirti'] }
    ]
  },
  'v-tele': {
    title: 'Telekonsultacija', short: 'Telekonsultacija',
    intro: 'Skambinkite anksti ir dažnai. Telekonsultacija nepakeičia evakuacijos.',
    items: [
      { t: 'Skubu: šoko indeksas > 1, kvėpavimo nepakankamumas, sepsis, sutrikusi sąmonė, sunki galvos trauma', k: true, sk: 36 },
      { t: 'Skambina komandos narys – medikas lieka prie sužeistojo', k: true },
      { t: 'Nusiųsta: stebėjimo lapas, santrauka, nuotraukos (0,5–1 MB, be blykstės, su masteliu)', sk: 36 },
      { t: 'Pradžia: realus ar treniruotė, kokio specialisto reikia, atgalinio ryšio numeris' },
      { t: 'Pristatymas pagal scenarijų: santrauka, sužalojimai, gydymas, anamnezė, prašymas, tendencijos, apžiūra, skysčiai, ištekliai', k: true, sk: 36 },
      { t: 'Rekomendacijos užrašytos ir pakartotos', k: true },
      { t: 'Atviru kanalu – tik lytis ir amžius; be veido, tatuiruočių, geožymų' },
      { t: 'Atsarginė ryšio priemonė paruošta' }
    ]
  },

  // ───────── PAROS ─────────
  'p-slauga': {
    title: 'Slaugos grafikas', short: 'Slauga',
    intro: 'JTS slaugos grafikas (ID 70, B priedas): nekritinė / kritinė būklė.',
    items: [
      { h: 'Kas 1–2 val.' },
      { t: 'Vartyti ir patikrinti paminkštinimą: kas 2 val. / kas 1–2 val.; ant kieto – kas 1 val.', k: true, sk: 19 },
      { t: 'Kosulys ir gilus kvėpavimas – kas valandą (sąmoningam)', sk: 22 },
      { t: 'Blauzdų masažas ir kulkšnių judesiai – kas 2 val.', sk: 22 },
      { t: 'Be sąmonės – inkontinencija kas 2 val.', sk: 21 },
      { h: 'Kas 4–8 val.' },
      { t: 'Burna, nosis, lūpos: kas 12 val. / kas 4 val.', k: true, sk: 20 },
      { t: 'Vamzdeliai ir linijos – kas 4 val.', g: 'CMC', sk: 8 },
      { t: 'Nenaudojamas IV praplauti – kas 4–8 val.', g: 'CMC', sk: 8 },
      { t: 'Maistas ir gėrimas – kas 4–6 val.', sk: 23 },
      { t: 'Įtvarai: kas 6 val. / kas 2 val.', sk: 28 },
      { t: 'Sąnarių judesiai – kas 8 val.', sk: 22 },
      { h: 'Kas 12–24 val.' },
      { t: 'Žaizdos ir tvarsčiai: kas 24 val. / kas 12 val.', g: 'CMC', k: true, sk: 25 },
      { t: 'Prausti ir nusausinti – kas 24 val.', sk: 21 },
      { t: 'Kateterio priežiūra – kas 24 val.', sk: 10 },
      { t: 'IO – pašalinti po 24 val. (iki 48 val.)', g: 'CMC', sk: 8 }
    ]
  },
  'p-zaizdos': {
    title: 'Žaizdų priežiūra', short: 'Žaizdos',
    items: [
      { t: 'Nuskausminti iš anksto (IV – 15–30 min, per burną – ≥ 60 min)', k: true, sk: 25 },
      { t: 'Rankų higiena, švarus paviršius, toliau nuo purvo', sk: 30 },
      { t: 'Plovimas: sterilus NaCl ar vanduo → geriamasis vanduo → virintas ≥ 3 min', g: 'CMC', k: true, sk: 25, s: ['Maža – 1–3 l; vidutinė – 4–8 l; didelė ar labai nešvari – ≥ 9 l'] },
      { t: 'Neužsiūti lauko žaizdų; abejojant – atvira', k: true, sk: 25 },
      { t: 'Gilioms – drėgnas–sausas tvarstis 1–2 kartus per dieną', g: 'CMC', sk: 26, s: ['NPWT (vakuuminis) – CPP'] },
      { t: 'Spalva, išskyros, kvapas, skausmas – į lapą; nuotrauka telekonsultacijai', sk: 25 },
      { t: 'Negyvybingų audinių šalinimas – tik apmokytam, su telekonsultacija', g: 'CPP' }
    ]
  },
  'p-infekcija': {
    title: 'Infekcija ir antibiotikai', short: 'Infekcija',
    items: [
      { t: 'Antibiotikas skirtas ir kita dozė laiku', k: true, sk: 29, s: ['Gali nuryti – cefadroksilis 1 g kartą per parą', 'Negali – ceftriaksonas 2 g kartą per parą (CMC)'], r: '#/vaistas/cefadroksilis' },
      { t: 'Vietiniai požymiai: didėjantis skausmas, paraudimas, pūliai, kvapas', k: true, sk: 29 },
      { t: 'Sisteminiai: karščiavimas, tachikardija, hipotenzija, sumišimas – telekonsultacija', k: true, sk: 36 },
      { t: 'Įtarus infekciją – žaizdą atverti, išplauti; antibiotiką parenka gydytojas', g: 'CPP', r: '#/vaistas/ertapenemas' },
      { t: 'Stabligė: skiepijimas nežinomas ar senas – Tdap ir TIG', g: 'CPP', r: '#/vaistas/stablige' },
      { t: 'Pirštinės – kiekvienam sužeistajam naujos; švirkštai – vienam pacientui', sk: 30 },
      { t: 'Atliekos ir aštrūs daiktai – pagal SOP', sk: 30 }
    ]
  },
  'p-komfortas': {
    title: 'Komfortas ir gyvenimo pabaiga', short: 'Komfortas',
    items: [
      { t: 'Paaiškinti, kas vyksta; prieš kiekvieną veiksmą – įspėti', k: true, sk: 24 },
      { t: 'Nepalikti vieno; mažinti triukšmą; leisti miegoti', sk: 24 },
      { t: 'Skausmas, šaltis, troškulys – klausti kas kartą', sk: 24 },
      { t: 'Neišgyvenami sužalojimai – sprendimą nutraukti gaivinimą derinti su medicinos vadovybe', g: 'CMC', sk: 39 },
      { t: 'Skausmas ir kančia malšinami iki galo, mirties nepagreitinant', g: 'CMC', k: true, sk: 39 },
      { t: 'Iš mirusio kraujo perpylimui neimti', sk: 39 },
      { t: 'Pasirūpinti komanda: aptarimas, poilsis', sk: 39 }
    ]
  },

  // ───────── YPAT ─────────
  'y-galva': {
    title: 'Galvos smegenų trauma', short: 'Galva',
    items: [
      { t: 'GKS ir vyzdžiai – ne rečiau kaip kas valandą', k: true, sk: 32 },
      { t: 'Galvūgalis 30–60° (jei nėra šoko), kaklas tiesiai', k: true },
      { t: 'SpO₂ ≥ 92 % (ventiliuojamam > 95 %); sAKS ≥ 110 mm Hg (JTS DCR); EtCO₂ 35–40 mm Hg', k: true, sk: 32, i: 'Lauke (TCCC 2026, March gidas) – > 100 mm Hg. JTS TBI PFC (2023): SpO₂ > 90 % (ventiliuojamam > 95 %); gide SpO₂ riba – TCCC 2026 (≥ 92 %).' },
      { t: 'Temperatūra 35,6–37,5 °C; gliukozė ~10 mmol/l (< 5,6 – gydyti)', g: 'CMC', r: '#/vaistas/gliukoze' },
      { t: 'Išvaržos požymiai – hipertoninis NaCl 250 ml 3 % ar 5 % (arba 30 ml 23,4 %) per ≥ 10 min (TCCC 2026), skubi telekonsultacija', g: 'CMC', k: true, r: '#/vaistas/nacl-hipert', s: ['Laikinai EtCO₂ 30 mm Hg ≤ 20 min'], i: 'Kiti šaltiniai – JTS TBI PFC: 250 ml 3 % per 20 min, kartoti kas 3 val.; daugiau kaip 2 dozės – tik telekonsultacijos metu.' },
      { t: 'Traukuliai – midazolamas 5 mg IV / IO / IM, kartoti kas 5 min (CMC – pagal SOP); toliau levetiracetamas – gydytojo sprendimu', g: 'CMC', r: '#/vaistas/midazolamas' },
      { t: 'Atvira galvos žaizda – antibiotikas (ceftriaksonas 2 g IV / IO / IM kartą per parą)', g: 'CMC', r: '#/vaistas/ceftriaksonas' },
      { t: 'Sedaciją minimizuoti; GKS užrašyti prieš kiekvieną dozę' },
      { t: 'Blogėja – didinti evakuacijos skubumą', k: true, sk: 36 }
    ]
  },
  'y-nudegimai': {
    title: 'Nudegimai', short: 'Nudegimai',
    items: [
      { t: 'Pirmiausia MARCH; plotas – tik II ir III laipsnio (devynių taisyklė, delnas ≈ 1 %)', k: true, sk: 33 },
      { t: '> 20 % ar įkvėpimo trauma – IV / IO iš karto, pradžioje 500 ml/val.', g: 'CMC', k: true, sk: 33 },
      { t: '10 taisyklė: KPP % × 10 ml/val. (+100 ml/val. kiekvienam 10 kg virš 80)', g: 'CMC', k: true, r: '#/vaistas/kristaloidai' },
      { t: 'Diurezė 30–50 ml/val.; greitis ±25 % kas 1–2 val.', g: 'CMC', k: true, sk: 10 },
      { t: 'Iki ~30 % ir gali gerti – elektrolitų tirpalas pagal grafiką', sk: 33 },
      { t: 'Sunki įkvėpimo trauma ar > 40 % – intubacija; tvirtinti juosta', g: 'CPP', sk: 14 },
      { t: 'Žaizdos: kasdien nuplauti, sidabro kremas ar Silverlon; minimum – švari sausa danga', sk: 33 },
      { t: 'Hipotermija – tikėtina; < 36 °C aktyviai šildyti', k: true, sk: 31 },
      { t: 'Žiedinis gilus nudegimas su kvėpavimo ar kraujotakos sutrikimu – eskarotomija', g: 'CPP', sk: 34 },
      { t: 'Antibiotikų profilaktiškai nereikia (nebent kitos atviros žaizdos)' }
    ]
  },
  'y-crush': {
    title: 'Suspaudimo sindromas ir hiperkalemija', short: 'Suspaudimas',
    intro: 'Telekonsultaciją pradėkite kuo anksčiau – valdymas sudėtingas.',
    items: [
      { t: 'Rizika: prispausta ≥ 1 val., turniketas > 2 val., kompartmento sindromas', k: true, sk: 35 },
      { t: 'Prieš išlaisvinimą – 2 l kristaloidų, toliau 1 l/val.', g: 'CMC', k: true, r: '#/vaistas/kristaloidai' },
      { t: 'Nėra IV – ORS per burną pagal grafiką; tik vanduo netinka', sk: 35 },
      { t: '> 2 val. ir gydymo pradėti negalima – du turniketai greta prieš išlaisvinimą', g: 'CMC', tm: 'turn' },
      { t: 'Diurezė 100–200 ml/val.; šlapimo spalva', k: true, sk: 10 },
      { t: 'EKG: bradikardija, smailūs T, platus QRS, ekstrasistolės', g: 'CMC', k: true, s: ['Kas 15 min pirmas 1–2 val., toliau kas 30 min, stabiliai – kas valandą', 'Normali EKG hiperkalemijos neatmeta'] },
      { t: 'Hiperkalemija: 30 ml 10 % kalcio gliukonato (arba 10 ml 10 % kalcio chlorido) IV / IO per 5–10 min', g: 'CMC', r: '#/vaistas/kalcis', s: ['Kartoti po 5–10 min, jei EKG pokyčiai išlieka (ERC 2025)'] },
      { t: 'Toliau: insulinas su gliukoze, salbutamolis', g: 'CPP', r: '#/vaistas/insulinas' },
      { t: 'Galūnė šalta, nejautri, įtempta, be pulso – turniketai lieka, telekonsultacija' }
    ]
  },
  'y-dpv': {
    title: 'Ventiliuojamas ar intubuotas sužeistasis', short: 'Ventiliacija',
    items: [
      { t: 'Vamzdelio padėtis po kiekvieno perkėlimo: EtCO₂ kreivė, garsai, gylio žymė', g: 'CPP', k: true, sk: 14 },
      { t: 'Manžetė ~20 mm Hg manometru; tvirtinimas juosta', g: 'CPP', sk: 14 },
      { t: 'Ventiliatorius: 6–8 ml/kg numatomo svorio, PEEP ≥ 5, SpO₂ ≥ 92 %, slėgis ≤ 30–35 cm H₂O', g: 'CPP', k: true, sk: 13 },
      { t: 'Signalai patikrinti; deguonies ir baterijų atsargos – valandomis', g: 'CPP', sk: 13 },
      { t: 'Sedacija: ketamino infuzija, RASS', g: 'CPP', sk: 17, r: '#/vaistas/ketaminas' },
      { t: 'Atsiurbimas tik esant indikacijai; steriliai; ≤ 15 s', g: 'CMC', sk: 11 },
      { t: 'Burnos priežiūra kas 4 val.; galvūgalis ~30°', k: true, sk: 20 },
      { t: 'Zondas: dekompresija; 48–72 val. – maitinimas', g: 'CMC', sk: 15 },
      { t: 'Akys apsaugotos nuo išdžiūvimo; lubrikanto želės – ne', sk: 20 },
      { t: 'Staiga blogėja – DOPE', g: 'CPP', k: true, sk: 13 }
    ]
  },

  // ───────── EVAK ─────────
  'e-pasiruosimas': {
    title: 'Pasiruošimas evakuacijai', short: 'Pasiruošimas',
    intro: 'Evakuacija prasideda dar prieš ją. Ruoškitės ilgesnei nei planuota kelionei.',
    items: [
      { t: '9-Line pateiktas, skubumas peržiūrėtas pagal būklę', k: true, r: '#/9line' },
      { t: 'Pilnas pakartotinis vertinimas prieš išvykimą', k: true, sk: 1 },
      { t: 'Turniketai, tvarsčiai, įtvarai patikrinti; turniketų laikai pažymėti', k: true, tm: 'turn' },
      { t: 'Linijos, vamzdeliai, kateteris, zondas pritvirtinti; kateterio maišas ištuštintas', k: true, sk: 37 },
      { t: 'Vaistai, skysčiai, kraujas, deguonis, baterijos – su atsarga', g: 'CMC', sk: 37 },
      { t: 'Hipotermijos apsauga: izoliacija, šildymas, vėjas, drėgmė', sk: 31 },
      { t: 'Neštuvai: diržai ne ant lūžių, paminkštinimas, akių ir ausų apsauga', sk: 37 },
      { t: 'Skrydis: dujos plečiasi (pneumotoraksas, manžetės), daugiau hipoksijos', g: 'CMC', sk: 37 },
      { t: 'Ginklas, šaudmenys, jautrūs daiktai – pagal SOP' }
    ]
  },
  'e-perdavimas': {
    title: 'Perdavimas', short: 'Perdavimas',
    items: [
      { t: 'Tiesiogiai priimančiam medikui; ATMISTER (MIST)', k: true, sk: 38, r: '#/telekonsultacija' },
      { t: 'Pirmiausia kas tęstina: turniketų laikai, paskutinės dozės, infuzijos ir greičiai, alergijos', k: true, sk: 38 },
      { t: 'Tendencijos: rodikliai, GKS, diurezė, skysčių balansas per 24 val.' },
      { t: 'Problemų sąrašas, telekonsultacijų rekomendacijos, neatlikti darbai', sk: 38 },
      { t: 'DD1380 ir stebėjimo lapas – kartu su sužeistuoju', k: true, sk: 3 },
      { t: 'Atsakyti į klausimus prieš išvykstant' },
      { t: 'Perpylus šviežią kraują – donoras ir gavėjas registruoti pagal SOP', g: 'CMC' },
      { t: 'Po užduoties – AAR ir priemonių papildymas' }
    ]
  }
};

// ───────── MOKYMOSI PUSLAPIAI ─────────
E.puslapiai = {
  pagrindai: {
    title: 'PCC pagrindai', sub: 'Kas yra ilgalaikė priežiūra lauke ir kada ji prasideda',
    html:
      '<p><b>Prolonged Casualty Care (PCC)</b> – sužeistojo priežiūra lauke ilgesnį laiką, kai evakuacija ar užduoties reikalavimai viršija turimus pajėgumus. PCC remiasi TCCC ir jį tęsia, kai aukštesnio lygio pagalba laikinai nepasiekiama.</p>' +
      '<p>Pagrindinis klausimas: <b>ar vis dar galime suteikti tai, ko sužeistajam reikia, su tuo, ką turime?</b> Jei ne – pereinama į PCC mąstymą ir planuojama priežiūra 6, 12, 24 val. ar ilgiau.</p>' +
      '<h3>Eiga</h3><ol><li><b>Įvertinti</b> – kas kelia grėsmę dabar?</li><li><b>Stabilizuoti</b> – ką galime padaryti turimomis priemonėmis?</li><li><b>Stebėti</b> – kokie pokyčiai rodo blogėjimą?</li><li><b>Tęsti</b> – kaip užtikrinti priežiūrą, resursus ir ryšį?</li><li><b>Perduoti</b> – ką būtina perduoti kitam lygiui?</li></ol>' +
      '<h3>MARC2H3-PAWS-L</h3><p>JTS PCC gairių struktūra: <b>M</b> – masyvus kraujavimas ir MASCAL, <b>A</b> – kvėpavimo takai, <b>R</b> – kvėpavimas, <b>C</b> – kraujotaka ir ryšys (<i>Communication</i>), <b>H</b> – hipotermija, perkaitimas, galvos trauma, <b>P</b> – skausmas, <b>A</b> – antibiotikai, <b>W</b> – žaizdos (slauga, nudegimai), <b>S</b> – įtvėrimas, <b>L</b> – logistika.</p>' +
      '<h3>Minimum – geriau – geriausia</h3><p>Kiekviena rekomendacija pateikiama trimis lygiais pagal turimus išteklius. Minimalus standartas galioja visada – ir turint geriausias priemones.</p>' +
      '<h3>Lygiai programėlėje</h3><div class="tw"><table><tr><th>Lygis</th><th>Kas</th><th>Pavyzdžiai</th></tr>' +
      '<tr><td><b>CLS</b></td><td>Kovos gelbėtojas, komandos narys</td><td>Stebėjimas ir lapas, vartymas, burnos priežiūra, higiena, šiluma, įtvarų patikra, telekonsultacijos skambutis</td></tr>' +
      '<tr><td><b>CMC</b></td><td>Kovos medikas</td><td>+ IV / IO, kraujas, TXA, kalcis, ketaminas, kateteris, žaizdų plovimas, antibiotikai</td></tr>' +
      '<tr><td><b>CPP</b></td><td>Paramedikas, gydytojas, AITS slaugytojas</td><td>+ ventiliatorius, ketamino infuzija ir sedacija, intubacija, NPWT, eskarotomija, gydytojo skiriami vaistai</td></tr></table></div>' +
      '<h3>TCCC ir PCC</h3><div class="tw"><table><tr><th></th><th>TCCC</th><th>PCC</th></tr>' +
      '<tr><td>Tikslas</td><td>Gyvybę gelbstinti pagalba</td><td>Saugiai tęsti priežiūrą, kai evakuacija vėluoja</td></tr>' +
      '<tr><td>Laikas</td><td>Ankstyvas etapas</td><td>Valandos – paros</td></tr>' +
      '<tr><td>Akcentas</td><td>Greitas grėsmių pašalinimas</td><td>Stebėjimas, pakartotinis vertinimas, slauga</td></tr>' +
      '<tr><td>Organizavimas</td><td>Pagal taktinę fazę</td><td>Sistema: žmonės, atsargos, dokumentai, ryšys, evakuacija</td></tr></table></div>',
    saltinis: 'JTS CPG „Prolonged Casualty Care Guidelines“ (ID 91, 2021); kuopos paskaita „Slauga taktinėje aplinkoje (PCC)“ (2026-09-21)'
  },
  gebejimai: {
    title: '10 PCC gebėjimų', sub: 'Ką komanda turi gebėti, kai evakuacija vėluoja',
    html:
      '<p>PFC darbo grupės (2015) 10 esminių gebėjimų – pagrindas planuojant mokymą ir aprūpinimą.</p>' +
      '<div class="tw"><table><tr><th>Gebėjimas</th><th>Minimum</th><th>Geriausia</th></tr>' +
      '<tr><td>1. Stebėjimas ir tendencijos</td><td>AKS, stetoskopas, SpO₂, kateteris, dokumentavimas</td><td>Monitorius, įrašantis rodiklius</td></tr>' +
      '<tr><td>2. Gaivinimas be kristaloidų</td><td>Šviežio kraujo perpylimo rinkinys</td><td>Kraujo produktai ir ištirti donorai</td></tr>' +
      '<tr><td>3. Ventiliacija ir oksigenacija</td><td>PEEP vožtuvas</td><td>Ventiliatorius su deguonimi</td></tr>' +
      '<tr><td>4. Kvėpavimo takai</td><td>Krikotiroidotomija su ketaminu</td><td>Intubacija, ilgalaikė sedacija ir priežiūra</td></tr>' +
      '<tr><td>5. Skausmas ir sedacija</td><td>Titruojamas IV nuskausminimas</td><td>Ilgalaikės sedacijos patirtis</td></tr>' +
      '<tr><td>6. Apžiūra ir diagnostika</td><td>Kruopšti apžiūra rankomis</td><td>Ultragarsas, greitieji tyrimai</td></tr>' +
      '<tr><td>7. Slauga ir higiena</td><td>Švarus, šiltas, sausas, paminkštintas</td><td>Žaizdų plovimas, skrandžio dekompresija</td></tr>' +
      '<tr><td>8. Chirurginės intervencijos</td><td>Krūtinės drenas, krikotiroidotomija</td><td>Fasciotomija, žaizdų tvarkymas, amputacija</td></tr>' +
      '<tr><td>9. Telekonsultacija</td><td>Ryšys, pristatymas, tendencijos</td><td>Vaizdo ryšys</td></tr>' +
      '<tr><td>10. Pasiruošimas skrydžiui</td><td>Skrydžio stresorių supratimas</td><td>Kritinių pacientų transportavimo patirtis</td></tr></table></div>' +
      '<p><a class="btn" href="#/s/st-gebejimai">Kontrolinis sąrašas</a></p>',
    saltinis: 'PFC WG „10 Essential Core Capabilities for Prolonged Field Care“ (prolongedfieldcare.org, 2015)'
  },
  stebejimas: {
    title: 'Stebėjimas ir dokumentavimas', sub: 'Dažnis, tendencijos, stebėjimo lapas',
    html:
      '<p>Vienkartinio įvertinimo PCC metu nepakanka. Svarbiausia – dinamika: ar sužeistasis gerėja, stabilus ar blogėja.</p>' +
      '<h3>Kaip dažnai</h3><div class="tw"><table><tr><th>Būklė</th><th>Gyvybiniai rodikliai</th><th>Įvesta / išskirta</th></tr>' +
      '<tr><td>Kritinė</td><td>Kas 15–30 min, kol stabilizuojasi</td><td>Kas 1–2 val., suma kas 24 val.</td></tr>' +
      '<tr><td>Rimta, bet stabili</td><td>Kas 4 val.</td><td>Per dieną, suma kas 24 val.</td></tr>' +
      '<tr><td>Nekritinė</td><td>Kas 12 val.</td><td>Per dieną, suma kas 24 val.</td></tr></table></div>' +
      '<p>Po gaivinimo – kas 15 min; stabiliai ilgiau nei 2 val. – kas 30–60 min. Galvos trauma – GKS ir vyzdžiai ne rečiau kaip kas valandą.</p>' +
      '<h3>Ką matuoti</h3><p>Nuo ankstyviausių šoko požymių: sąmonė, KD, pulsas, periferinis pulsas, AKS; taip pat SpO₂, temperatūra, diurezė, skausmas, sedatuotam – RASS.</p>' +
      '<h3>Dokumentavimo lygiai</h3><ul><li><b>Minimum</b> – kortelė DD1380.</li><li><b>Geriau</b> – PCC stebėjimo lapas (kai kortelės laukeliai užpildyti, o evakuacija negreit).</li><li><b>Geriausia</b> – stebėjimo lapas ir slaugos grafikas; po perdavimo – AAR.</li></ul>' +
      '<p>„Jeigu informacija liko tik mano galvoje – ji gali būti prarasta kartu su manimi.“</p>',
    saltinis: 'JTS CPG ID 70 (2025); JTS CPG ID 91 (2021); JTS CPG „Damage Control Resuscitation in PFC“ (ID 73); kuopos paskaita „Slauga taktinėje aplinkoje (PCC)“'
  },
  gaivinimas: {
    title: 'Gaivinimas PCC metu (DCR)', sub: 'Kraujas, kalcis, TXA, tikslai ir kada sustoti',
    html:
      '<p>PCC gaivinimo principai tie patys kaip TCCC: pirmiausia sustabdyti kraujavimą ir perpilti kraują. Kraujas veiksmingiausias per ~30 min nuo sužeidimo.</p>' +
      '<h3>Produktų eilė</h3><ol><li>Visas kraujas (mažo titro O; šviežias – iš ištirtų donorų)</li><li>Plazma : eritrocitai : trombocitai 1 : 1 : 1</li><li>Plazma : eritrocitai 1 : 1</li><li>Plazma ar eritrocitai</li><li>Kristaloidai – paskutinė išeitis: blogina koaguliopatiją</li></ol>' +
      '<p>Liofilizuota plazma tinka pradėti gaivinimą, kol ruošiamas kraujas. Grupei tapatus kraujas – tik patvirtinus grupę Eldon kortele; karinio ženklelio duomenys klaidingi ~4 % atvejų.</p>' +
      '<h3>Vaistai</h3><ul><li>' + vs('txa', 'TXA') + ' – 2 g IV / IO, ne vėliau kaip per 3 val. (TCCC 2026).</li><li>' + vs('kalcis', 'Kalcis') + ' – po pirmo vieneto, toliau po kas 4 vienetų.</li></ul>' +
      '<h3>Tikslai</h3><div class="tw"><table><tr><th>Minimum</th><th>Geriau</th><th>Geriausia</th></tr><tr><td>Čiuopiamas radialinis pulsas ar gerėjanti sąmonė</td><td>sAKS > 90 mm Hg</td><td>sAKS ≈ 100 mm Hg (90–110), kai gaivinama krauju</td></tr></table></div>' +
      '<p>Kraujo nėra – sAKS 80–90 mm Hg (JTS DCR). Galvos trauma – sAKS ≥ 110 mm Hg (JTS DCR); lauke (TCCC 2026, March gidas) – > 100 mm Hg. Diurezė > 0,5 ml/kg/val. Pasiekus tikslą – gaivinimą nutraukite ir pereikite prie palaikomųjų skysčių ar gėrimo (diurezė 0,3–0,5 ml/kg/val.).</p>' +
      '<h3>Atsakas į gaivinimą</h3><ul><li><b>Reaguoja</b> – rodikliai gerėja ir išlieka.</li><li><b>Reaguoja trumpam</b> – pagerėja ir vėl blogėja: ieškokite praleisto kraujavimo, hipotermijos, acidozės, kartokite gaivinimą.</li><li><b>Nereaguoja</b> – prieš tai patikrinkite kraujavimo kontrolę, abipusę krūtinės dekompresiją, tamponadą. Ar tęsti – spręskite su telekonsultacija.</li></ul>' +
      '<p>Hipotenzija išlieka po kraujo ir kraujavimo kontrolės – ' + vs('noradrenalinas', 'vazopresorius') + ' tik pagal protokolą ar telekonsultaciją.</p>',
    saltinis: 'JTS CPG „Damage Control Resuscitation in PFC“ (ID 73, 2018); JTS CPG ID 91 (2021); JTS CPG „Whole Blood Transfusion“ (ID 21); TCCC gairės 2026-05-01'
  },
  kvepavimas: {
    title: 'Kvėpavimo takai ir ventiliacija', sub: 'PEEP, deguonis, ventiliatorius, vamzdelio priežiūra',
    html:
      '<h3>Tikslai</h3><ul><li>SpO₂ ≥ 92 % (ventiliuojamam su galvos trauma – > 95 %).</li><li>Ventiliuojamam EtCO₂ 35–45 mm Hg (galvos trauma – 35–40).</li></ul>' +
      '<h3>Minimum – geriau – geriausia</h3><ul><li><b>Minimum</b> – ambu maišas su PEEP vožtuvu, NPA.</li><li><b>Geriau</b> – deguonies koncentratorius.</li><li><b>Geriausia</b> – portatyvus ventiliatorius su deguonimi.</li></ul>' +
      '<h3>Ventiliatoriaus pradžia</h3><p>Tūrio ar slėgio kontrolė; kvėpavimo tūris 6–8 ml/kg <b>numatomo</b> kūno svorio (nuo 8 – per 2 val. iki 6); PEEP ≥ 5 cm H₂O; FiO₂ – mažiausias, kuriuo SpO₂ ≥ 92 %; įkvėpimo slėgis ≤ 30–35 cm H₂O. Mechaninė ventiliacija ir sedacija PCC metu gali tęstis iki 96 val.</p>' +
      '<h3>Staiga blogėja – DOPE</h3><p>Atjunkite nuo ventiliatoriaus, ventiliuokite maišu ir tikrinkite: <b>D</b> – vamzdelis pasislinko, <b>O</b> – užsikimšo, <b>P</b> – pneumotoraksas, <b>E</b> – įrangos gedimas.</p>' +
      '<h3>Priežiūra</h3><ul><li>Manžetė – 10 ml švirkštu, atleisti stūmoklį; ~20 mm Hg manometru.</li><li>Tvirtinti medvilnine juosta; HME filtras, uždaras atsiurbimas.</li><li>Atsiurbti tik esant indikacijai: prieš tai FiO₂ 100 % 30–60 s, ≤ 15 s, tarp kartų ≥ 30 s.</li><li>Burnos priežiūra kas 4 val.; galvūgalis ~30°; zondas skrandžiui.</li></ul>',
    saltinis: 'JTS CPG ID 91 (2021); JTS CPG „Management of Acute Respiratory Failure“ (2014); JTS CPG ID 70 (2025); PFC WG 10 gebėjimų (2015)'
  },
  skausmas: {
    title: 'Nuskausminimas ir sedacija PCC metu', sub: 'Titruoti po mažiau, kartoti dažniau',
    html:
      '<h3>Prioritetai</h3><ol><li>Išlaikyti gyvybę: šoke ar esant kvėpavimo distresui vengti AKS ir kvėpavimą slopinančių vaistų.</li><li>Malšinti skausmą.</li><li>Tik tada – sedacija.</li><li>Saugumas.</li></ol>' +
      '<h3>Principai</h3><ul><li>Pirmenybė IV / IO; į nosį PCC metu – vengti.</li><li>Ketaminas, opioidai ir benzodiazepinai stiprina vienas kitą – kiekvieno reikia mažiau.</li><li>Viename maiše – tik vienas vaistas.</li><li>Nuolatinis pagrindas – ' + vs('paracetamolis', 'paracetamolis') + ' ir ' + vs('meloksikamas', 'meloksikamas') + ', jei gali nuryti.</li></ul>' +
      '<h3>Ketaminas</h3><ul><li>Nuskausminimas (CMC) – TCCC 2026: 25 mg IV / IO kas 30 min arba 100 mg IM.</li><li>Sedacija (CPP) – JTS PFC: 1 mg/kg IV / IO, infuzija 1 mg/kg/val. (intubuotam 1–2), 750 mg / 250 ml = 3 mg/ml.</li></ul><p>' + vs('ketaminas', 'Ketaminas – dozės') + '</p>' +
      '<h3>Tikslai ir stebėjimas</h3><p>KD > 12, EtCO₂ < 50 mm Hg, SpO₂ > 94 %, sAKS > 90 mm Hg. Rodikliai, GKS ir skausmas – kas 5 min iki tikslo, toliau kas 15 min.</p>' +
      '<div class="tw"><table><tr><th>RASS</th><th>Būklė</th></tr><tr><td>+1…+4</td><td>Neramus … kovingas</td></tr><tr><td>0</td><td>Budrus ir ramus</td></tr><tr><td>−1</td><td>Mieguistas</td></tr><tr><td>−2</td><td>Lengva sedacija</td></tr><tr><td>−3</td><td>Vidutinė sedacija</td></tr><tr><td>−4</td><td>Gili sedacija</td></tr><tr><td>−5</td><td>Nereaguoja</td></tr></table></div>' +
      '<p>Per gili sedacija – stabdyti, kvėpavimo takai, ventiliacija; opioidui – ' + vs('naloksonas', 'naloksonas') + ' – IV / IO titruoti po 40 mcg, kol KD > 10 k./min; kai nėra IV – 0,4 mg IM arba Nyxoid 1,8 mg IN (JTS PFC).</p>',
    saltinis: 'JTS CPG „Analgesia and Sedation Management during PFC“ (tccc.org.ua, 2023); JTS CPG ID 91 (2021); TCCC gairės 2026-05-01'
  },
  slauga: {
    title: 'Slauga: priežiūros grafikas', sub: 'Komplikacijų prevencija, kai evakuacija vėluoja',
    html:
      '<p>Slaugos prioritetai: gyvybės išsaugojimas → stabilumo išlaikymas → komplikacijų prevencija (hipotermija, pragulos, trombozė, pneumonija, infekcija, dehidratacija) → komfortas → pasiruošimas kitam etapui.</p>' +
      '<div class="tw"><table><tr><th>Užduotis</th><th>Nekritinė</th><th>Kritinė</th></tr>' +
      '<tr><td>Vartymas, paminkštinimas</td><td>Kas 2 val.</td><td>Kas 1–2 val.</td></tr>' +
      '<tr><td>Burna, nosis, lūpos</td><td>Kas 12 val.</td><td>Kas 4 val.</td></tr>' +
      '<tr><td>Kosulys, gilus kvėpavimas</td><td>Kas valandą</td><td>Pagal būklę</td></tr>' +
      '<tr><td>Blauzdų masažas</td><td>Kas 2 val.</td><td>Kas 2 val.</td></tr>' +
      '<tr><td>Sąnarių judesiai</td><td>Kas 8 val.</td><td>Kas 8 val.</td></tr>' +
      '<tr><td>Maistas</td><td>Kas 4–6 val.</td><td>Pagal būklę</td></tr>' +
      '<tr><td>Vamzdeliai, linijos</td><td>Kas 4 val.</td><td>Kas 4 val.</td></tr>' +
      '<tr><td>Nenaudojamų IV plovimas</td><td>Kas 4–8 val.</td><td>Kas 4–8 val.</td></tr>' +
      '<tr><td>Įtvarai</td><td>Kas 6 val.</td><td>Kas 2 val.</td></tr>' +
      '<tr><td>Žaizdos, tvarsčiai</td><td>Kas 24 val.</td><td>Kas 12 val.</td></tr>' +
      '<tr><td>Prausimas, kateterio priežiūra</td><td>Kas 24 val.</td><td>Kas 24 val.</td></tr></table></div>' +
      '<p>Ant kieto paviršiaus vartyti kas valandą; galvūgalis ~30°. Gerti skatinti nuolat (~100–125 ml/val.), ne pagal fiksuotą intervalą.</p>' +
      '<p>Slaugos užduotis atlieka ir apmokyti CLS – tai atlaisvina mediką kitiems sužeistiesiems ar poilsiui.</p>',
    saltinis: 'JTS CPG „Nursing Interventions, Wound Care, and Splint Management in PCC“ (ID 70, 2025), B priedas; kuopos paskaita „Slauga taktinėje aplinkoje (PCC)“'
  },
  zaizdos: {
    title: 'Žaizdos ir infekcija', sub: 'Plovimas, tvarsčiai, uždarymas, antibiotikai',
    html:
      '<p>Visos lauko žaizdos laikomos užterštomis (dirvožemis, išmatos, sprogimo nuolaužos). Pirminis užsiuvimas – tik švarioms ir ne vėliau kaip ~12 val. po sužeidimo; užterštos ir senesnės žaizdos paliekamos atviros – uždelstas pirminis užsiuvimas po 3–7 d. (JTS CPG „Acute Traumatic Wound Management in the Prolonged Field Care Setting“, 2017).</p>' +
      '<h3>Plovimas</h3><div class="tw"><table><tr><th>Žaizda</th><th>Kiekis</th></tr><tr><td>Maža ar švari</td><td>1–3 l</td></tr><tr><td>Vidutinė ar nešvari</td><td>4–8 l</td></tr><tr><td>Didelė ar labai nešvari</td><td>≥ 9 l</td></tr></table></div>' +
      '<p>Skystis: sterilus NaCl ar vanduo → švarus geriamasis vanduo → virintas ≥ 3 min. Slėgis – 6–15 psi (35 ml švirkštas su 19 G kateteriu ~8 psi); didesnis žaloja audinius. Jodo, alkoholio ar antibiotikų priedai nemažina infekcijos.</p>' +
      '<h3>Uždarymas</h3><p>Abejojant – žaizda paliekama atvira. Su audinių netekimu ir dūrinės – atviros. Uždelstas užsiuvimas – po 3–7 d., jei nėra infekcijos. Infekavusi uždaryta žaizda atveriama.</p>' +
      '<h3>Tvarsčiai gilioms žaizdoms</h3><ul><li><b>Geriausia</b> – NPWT (komercinis 75–125 mm Hg), keisti kas 2–3 d., infekuotą – kasdien.</li><li><b>Geriau</b> – drėgnas–sausas tvarstis 1–2 kartus per dieną.</li><li><b>Minimum</b> – storas sausas tvarstis, švarią palikti 4–7 d.</li></ul>' +
      '<h3>Infekcija</h3><p>Vietiniai požymiai – didėjantis skausmas, paraudimas, pūliai; sisteminiai – karščiavimas, tachikardija, hipotenzija, sumišimas. Negyjanti per 2 sav. – infekcija, prasta perfuzija ar mityba.</p>' +
      '<h3>Antibiotikai</h3><ul><li>TCCC 2026: ' + vs('cefadroksilis', 'cefadroksilis') + ' 1 g per burną arba ' + vs('ceftriaksonas', 'ceftriaksonas') + ' 2 g IV / IO / IM kartą per parą.</li><li>Gydytojo sprendimu (JTS PFC): ' + vs('ertapenemas', 'ertapenemas') + ', ' + vs('cefazolinas', 'cefazolinas') + ', ' + vs('moksifloksacinas', 'moksifloksacinas') + '; infekcijos gydymas 7–10 d.</li><li>' + vs('stablige', 'Stabligės profilaktika') + ' – pagal skiepijimą.</li></ul>',
    saltinis: 'JTS CPG „Acute Traumatic Wound Management in PFC“ (tccc.org.ua, 2023); JTS CPG ID 70 (2025); TCCC gairės 2026-05-01'
  },
  galva: {
    title: 'Galvos smegenų trauma PCC metu', sub: 'Tikslai, neurologinė patikra, išvarža, traukuliai',
    html:
      '<p>Baigtį blogina antrinis pažeidimas: vienas hipoksijos ar hipotenzijos epizodas.</p>' +
      '<h3>Tikslai</h3><div class="tw"><table><tr><td>SpO₂</td><td>≥ 92 % (ventiliuojamam > 95 %)</td></tr><tr><td>sAKS</td><td>≥ 110 mm Hg (JTS DCR)</td></tr><tr><td>EtCO₂ (ventiliuojamam)</td><td>35–40 mm Hg</td></tr><tr><td>Temperatūra</td><td>35,6–37,5 °C</td></tr><tr><td>Gliukozė</td><td>~10 mmol/l; < 5,6 – gydyti</td></tr><tr><td>Natris (jei matuojama)</td><td>145–160 mmol/l</td></tr></table></div>' +
      '<p class="muted">JTS TBI PFC: SpO₂ minimum > 90 %; gide – TCCC 2026 riba ≥ 92 %. sAKS lauke (TCCC 2026, March gidas) – > 100 mm Hg.</p>' +
      '<h3>Intrakranijinis spaudimas</h3><ul><li><b>Minimum</b> – galvūgalis 30–60°, kaklas tiesiai; skausmas, nerimas, karščiavimas kontroliuojami.</li><li><b>Geriau</b> – sedacija ir analgezija (RASS −1…−2).</li><li><b>Geriausia</b> – osmoterapija: ' + vs('nacl-hipert', 'hipertoninis NaCl') + ' (pirmenybinis; TCCC 2026 – 250 ml 3 % ar 5 % arba 30 ml 23,4 % per ≥ 10 min; kiti šaltiniai – JTS TBI PFC: 250 ml 3 % per 20 min, kas 3 val.) arba ' + vs('manitolis', 'manitolis') + ' 1 g/kg per 20 min (tik be kraujavimo ir šoko, sAKS ≥ 110).</li></ul>' +
      '<p>Gresiant išvaržai (vienpusis išsiplėtęs vyzdys, Cushing triada) – laikinai hiperventiliuoti iki EtCO₂ 30 mm Hg ne ilgiau kaip 20 min ir skubiai konsultuotis.</p>' +
      '<h3>Traukuliai</h3><p>' + vs('midazolamas', 'Midazolamas') + ' 5 mg IV / IO / IM, kartoti kas 5 min, kol traukuliai liausis; toliau – ' + vs('levetiracetamas', 'levetiracetamas') + ' 2000 mg IV / IO per 15 min, po to 500 mg kas 12 val. (gydytojo sprendimu).</p>' +
      '<h3>Kita</h3><ul><li>GKS ir vyzdžiai – ne rečiau kaip kas valandą.</li><li>Atvira galvos žaizda – antibiotikas 5 d.; uždarai – nereikia.</li><li>Sedaciją minimizuoti, kad matytumėte neurologiją.</li></ul>',
    saltinis: 'JTS CPG „TBI Management in PFC“ (tccc.org.ua, 2023); JTS CPG ID 91 (2021); TCCC gairės 2026-05-01'
  },
  nudegimai: {
    title: 'Nudegimai PCC metu', sub: '10 taisyklė, diurezė, žaizdos, eskarotomija',
    html:
      '<p>> 20 % KPP ar įkvėpimo trauma – gyvybei pavojinga. Plotas – tik II ir III laipsnio (devynių taisyklė, delnas su pirštais ≈ 1 %). Klaida > 10 % žalinga abiem kryptimis.</p>' +
      '<h3>Skysčiai – 10 taisyklė</h3><p>Pradžia: <b>KPP % × 10 = ml/val.</b> (40–80 kg); +100 ml/val. kiekvienam 10 kg virš 80. Kol vertinate – 500 ml/val. Boliusas – tik esant hipotenzijai; vėlavus – „nesivyti“.</p>' +
      '<p>Diurezė 30–50 ml/val. (elektros trauma, rabdomiolizė – 70–100); greitį keisti ±25 % kas 1–2 val. Be kateterio – > 180 ml per 6 val. Negalint matuoti – pulsas < 140, gera perfuzija, aiški sąmonė.</p>' +
      '<p>Iki ~30 % galima gaivinti per burną elektrolitų tirpalu pagal grafiką; per zondą 300–500 ml/val.; per tiesiąją žarną iki 500 ml/val. Tik vanduo – hiponatremija.</p>' +
      '<h3>Kvėpavimo takai</h3><p>Sunki dūmų įkvėpimo trauma ar > 40 % – intubacija; supraglotinės priemonės netinka. Vamzdelį tvirtinti juosta, atsiurbti ~kas valandą su 3–5 ml NaCl.</p>' +
      '<h3>Žaizdos</h3><ul><li><b>Geriausia</b> – kasdien nuplauti chlorheksidinu, sidabro kremas ar mafenidas; arba Silverlon (3–5 d.).</li><li><b>Geriau</b> – antibakterinis muilas ir bet koks tvarstis.</li><li><b>Minimum</b> – švari paklodė ar sausa marlė; pūslių nepradurti.</li></ul>' +
      '<h3>Eskarotomija</h3><p>Krūtinė – žiedinis gilus nudegimas, trukdantis kvėpuoti; galūnė – žiedinis gilus nudegimas su silpnėjančiu ar išnykusiu pulsu, kai evakuacija vėluoja. Atlieka apmokytas, geriausia su telekonsultacija.</p>' +
      '<p>Hipotermija tikėtina visiems; antibiotikų profilaktiškai nereikia.</p>',
    saltinis: 'JTS CPG „Burn Wound Management in PFC“ (tccc.org.ua, 2023)'
  },
  crush: {
    title: 'Suspaudimo sindromas ir hiperkalemija', sub: 'Skysčiai prieš išlaisvinimą, diurezė, EKG',
    html:
      '<p>Prispaudus didelę raumenų masę ≥ 1 val., atsilaisvinus išsiskiria kalis ir mioglobinas: mirtinos aritmijos ir inkstų pažeidimas. Tas pats – atleidus turniketą po > 2 val., esant kompartmento sindromui.</p>' +
      '<h3>Skysčiai</h3><ul><li><b>Geriausia</b> – IV / IO kristaloidai prieš išlaisvinimą: 2 l boliusas, toliau 1 l/val.</li><li><b>Geriau</b> – elektrolitų tirpalas per burną pagal grafiką.</li><li><b>Minimum</b> – per tiesiąją žarną iki 500 ml/val. ir per burną.</li></ul>' +
      '<p>Diurezė 100–200 ml/val. Žemiau tikslo > 2 val. esant 1 l/val. – inkstai pažeisti. Raudonas, rudas ar juodas šlapimas – didėjanti rizika.</p>' +
      '<h3>Hiperkalemija</h3><p>EKG: bradikardija (pagrindinis), smailūs T, ilgėjantis PR, platus QRS, ekstrasistolės. Normali EKG jos neatmeta. Stebėti kas 15 min pirmas 1–2 val., toliau kas 30 min, stabiliai – kas valandą.</p>' +
      '<div class="tw"><table><tr><th>Vaistas</th><th>Pradžia</th><th>Trukmė</th></tr><tr><td>' + vs('kalcis', 'Kalcis') + '</td><td>Iš karto</td><td>30–60 min</td></tr><tr><td>' + vs('insulinas', 'Insulinas + gliukozė') + '</td><td>~20 min</td><td>4–6 val.</td></tr><tr><td>' + vs('salbutamolis', 'Salbutamolis') + '</td><td>~30 min</td><td>~2 val.</td></tr></table></div>' +
      '<p>' + vs('kalcis', 'Kalcis') + ': 30 ml 10 % kalcio gliukonato (arba 10 ml 10 % kalcio chlorido) IV / IO per 5–10 min; kartoti po 5–10 min, jei EKG pokyčiai išlieka (ERC 2025).</p>' +
      '<h3>Galūnė</h3><p>Šalta, nejautri, įtempta, be pulso – greičiausiai negyvybinga: du turniketai lieka, telekonsultacija. Vėsinti garinimu, ne ledu ar sniegu.</p>',
    saltinis: 'JTS CPG „Crush Syndrome in PFC“ (tccc.org.ua, 2023); JTS CPG „Damage Control Resuscitation in PFC“ (ID 73); ERC gairės 2025 (hiperkalemija – kalcio dozė)'
  },
  hipotermija: {
    title: 'Hipotermija ir perkaitimas', sub: 'Šilumos palaikymas paromis',
    html:
      '<p>Hipotermija blogina krešėjimą: kraujavimas, hipotermija ir acidozė – mirtina triada. Lengviau išvengti nei gydyti.</p>' +
      '<h3>Prevencija</h3><ul><li>Izoliuoti nuo žemės, šlapius drabužius keisti sausais, uždengti su galva, saugoti nuo vėjo ir drėgmės.</li><li>Aktyvus šildymas – ant krūtinės priekio ir pažastų; niekada tiesiai ant odos ar spaudžiamų vietų.</li><li>Šildanti antklodė (Ready-Heat) – keisti po > 10 val.</li><li>Skysčiai ir kraujas – per šildytuvą (iki 150 ml/min, 38 °C).</li></ul>' +
      '<h3>Temperatūra</h3><p>Minimum – matuoti pagal grafiką; geriau – nuolatinis kaktos indikatorius; geriausia – nuolatinė vidinė.</p>' +
      '<h3>Perkaitimas</h3><p>Pavėsis, nuimti šalmą ir liemenę, vėdinti; gerti, jei sąmoningas ir nevemia. Karščio smūgis – skubus vėsinimas: šlapinti (minimum), šlapinti ir vėdinti (geriau), panardinti į vandenį (geriausia). Paracetamolio, aspirino ir ibuprofeno perkaitimui neskirti – tik karščiavimui. Traukuliai – benzodiazepinas.</p>',
    saltinis: 'JTS CPG ID 91 (2021) – hipotermija ir perkaitimas'
  },
  tele: {
    title: 'Telekonsultacija', sub: 'Kada, kaip pasiruošti, ką pasakyti',
    html:
      '<p>Pagalbos prašymas – geroji praktika, kai evakuacija neaiški ar neįmanoma. Telekonsultacija nepakeičia evakuacijos.</p>' +
      '<h3>Kada</h3><ul><li><b>Įprasta</b> (atsakymas per 24 val.) – normalūs rodikliai, rizikos pablogėti nėra.</li><li><b>Skubi</b> – reikia specialisto patarimo realiu laiku (pvz., sudėtinga žaizda).</li><li><b>Neatidėliotina</b> – šokas (šoko indeksas > 1), kvėpavimo nepakankamumas, sepsis, sutrikusi sąmonė, sunki galvos trauma, organų nepakankamumas.</li></ul>' +
      '<h3>Ryšys</h3><ul><li><b>Minimum</b> – balsu, skaitant iš kortelės.</li><li><b>Geriau</b> – balsu ir kartu siunčiamos nuotraukos bei stebėjimo lapas.</li><li><b>Geriausia</b> – vaizdo ryšys pagal scenarijų, nuotraukos ir tendencijos.</li></ul>' +
      '<h3>Pristatymo tvarka</h3><ol><li>Įžanga: kas skambina, realus ar treniruotė, atgalinio ryšio numeris</li><li>Santrauka: amžius, lytis, mechanizmas, laikas nuo traumos, evakuacijos laikas</li><li>Sužalojimai ir problemos</li><li>Gydymas</li><li>Anamnezė ir alergijos</li><li>Prašymas – ko reikia</li><li>Rodiklių tendencijos</li><li>Apžiūra pagal sistemas</li><li>Skysčiai ir diurezė per 24 val.</li><li>Ištekliai</li></ol>' +
      '<p>Rekomendacijas užsirašykite ir pakartokite. Nuotraukos – 0,5–1 MB, be blykstės, su mastelio objektu, toli ir arti. Atviru kanalu – tik lytis ir amžius; be veido, tatuiruočių ir geožymų. Turėkite PACE planą ir atsarginę ryšio priemonę.</p>',
    saltinis: 'JTS CPG „Telemedicine Guidance in the Deployed Setting“ (ID 94, 2023); PFC Documentation: Telemedical Consultation Guide (2023)'
  },
  evakuacija: {
    title: 'Pasiruošimas evakuacijai ir perdavimas', sub: 'Pakavimas, skrydis, struktūruotas perdavimas',
    html:
      '<p>Evakuacijos prašymas teikiamas perimant sužeistąjį, o skubumas peržiūrimas keičiantis būklei. Ruoškitės ilgesnei nei planuota kelionei.</p>' +
      '<h3>Prieš išvykimą</h3><ul><li>Pilnas pakartotinis vertinimas; turniketai, tvarsčiai, linijos, vamzdeliai, kateteris – pritvirtinti.</li><li>Vaistai, skysčiai, kraujas, deguonis, baterijos – su atsarga vėlavimui.</li><li>Hipotermijos apsauga; neštuvų diržai ne ant lūžių; akių ir ausų apsauga.</li><li>Dokumentai kartu: DD1380, stebėjimo lapas.</li></ul>' +
      '<h3>Skrydis</h3><p>Krentant slėgiui plečiasi dujos (pneumotoraksas, manžetės, balionėliai) ir didėja hipoksija; vibracija, triukšmas ir šaltis apsunkina stebėjimą.</p>' +
      '<h3>Perdavimas</h3><p>Tiesiogiai priimančiam medikui: ATMISTER (MIST) – mechanizmas ir laikas, sužalojimai, požymiai ir jų tendencijos, gydymas. Pirmiausia – kas tęstina: turniketų laikai, paskutinės dozės, infuzijos ir greičiai, alergijos. Skysčių balansas, problemų sąrašas, telekonsultacijų rekomendacijos. Atsakykite į klausimus prieš išvykdami.</p>' +
      '<p>Dokumentavimo lygiai: DD1380 (minimum) → stebėjimo lapas (geriau) → AAR po perdavimo (geriausia).</p>',
    saltinis: 'JTS CPG ID 91 (2021); PFC WG 10 gebėjimų (2015); kuopos paskaita „Slauga taktinėje aplinkoje (PCC)“; TCCC gairės 2026-05-01'
  },
  vaistaiPCC: {
    title: 'PCC vaistai trumpai', sub: 'Kas, kam ir pagal kokį šaltinį',
    html:
      '<p>Kiekvienam vaistui – viena schema: TCCC 2026 → JTS CPG → gamintojo PCS. Dozės – skiltyje <a href="#/vaistai">Vaistai</a>.</p>' +
      '<div class="tw"><table><tr><th>Kada</th><th>Vaistas</th><th>Lygis</th></tr>' +
      '<tr><td>Skausmas</td><td>Paracetamolis, meloksikamas; ketaminas IV / IO</td><td>CLS / CMC</td></tr>' +
      '<tr><td>Ilga sedacija, ventiliacija</td><td>Ketamino infuzija ± midazolamas</td><td>CPP</td></tr>' +
      '<tr><td>Per gili sedacija (opioidas)</td><td>Naloksonas – titruoti po 40 mcg</td><td>CMC</td></tr>' +
      '<tr><td>Kraujavimas, transfuzija</td><td>TXA (≤ 3 val.), kalcis</td><td>CMC</td></tr>' +
      '<tr><td>Palaikomieji skysčiai, nudegimai, suspaudimas</td><td>Kristaloidai</td><td>CMC</td></tr>' +
      '<tr><td>Atviros žaizdos</td><td>Cefadroksilis, ceftriaksonas</td><td>CLS / CMC</td></tr>' +
      '<tr><td>Infekcija, atvira galvos trauma, suspaudimas</td><td>Ertapenemas, cefazolinas, moksifloksacinas</td><td>Gydytojas</td></tr>' +
      '<tr><td>Išvaržos požymiai</td><td>Hipertoninis NaCl; manitolis</td><td>CMC / gydytojas</td></tr>' +
      '<tr><td>Traukuliai</td><td>Midazolamas → levetiracetamas</td><td>CPP / gydytojas</td></tr>' +
      '<tr><td>Hiperkalemija (kalcis – 30 ml gliukonato / 10 ml chlorido, ERC 2025)</td><td>Kalcis → insulinas su gliukoze → salbutamolis</td><td>CMC / gydytojas</td></tr>' +
      '<tr><td>Hipotenzija po kraujo</td><td>Noradrenalinas</td><td>Gydytojas</td></tr></table></div>' +
      '<p class="muted">Vaistai skiriami tik pagal kompetenciją, vieneto protokolus ir gydytojo (telekonsultacijos) nurodymus.</p>',
    saltinis: 'TCCC gairės 2026-05-01; JTS PCC ir PFC gairės (žr. kiekvieno vaisto šaltinius)'
  }
};

// ───────── MOKYMOSI TEMOS ─────────
E.temos = [
  { id: 'pagrindai', zenklas: 'PCC', cls: 'fSTAB', pav: 'PCC pagrindai', sub: 'Kada prasideda, principai, 10 gebėjimų, komanda', puslapiai: ['pagrindai', 'gebejimai'], igudziai: [1, 5, 4], sarasai: ['st-perimti', 'st-planas', 'st-gebejimai'] },
  { id: 'stebejimas', zenklas: 'MON', pav: 'Stebėjimas ir dokumentavimas', sub: 'Dažnis, tendencijos, stebėjimo lapas', puslapiai: ['stebejimas'], igudziai: [2, 3], sarasai: ['v-kasval'] },
  { id: 'gaivinimas', zenklas: 'C', pav: 'Gaivinimas ir skysčiai', sub: 'Kraujas, tikslai, prieigos, diurezė', puslapiai: ['gaivinimas'], igudziai: [6, 7, 8, 9, 10], sarasai: ['st-gaivinimas', 'v-skysciai'], vaistai: ['txa', 'kalcis', 'kristaloidai', 'noradrenalinas'] },
  { id: 'kvepavimas', zenklas: 'A·R', pav: 'Kvėpavimo takai ir ventiliacija', sub: 'PEEP, ventiliatorius, vamzdelis, zondas', puslapiai: ['kvepavimas'], igudziai: [11, 12, 13, 14, 15], sarasai: ['st-kvepavimas', 'y-dpv'] },
  { id: 'skausmas', zenklas: 'P', pav: 'Nuskausminimas ir sedacija', sub: 'Ketaminas, infuzija, RASS, pavojai', puslapiai: ['skausmas', 'vaistaiPCC'], igudziai: [16, 17, 18], sarasai: ['v-skausmas'], vaistai: ['ketaminas', 'paracetamolis', 'meloksikamas', 'fentanilis', 'midazolamas', 'naloksonas', 'ondansetronas'] },
  { id: 'slauga', zenklas: 'N', cls: 'fPAR', pav: 'Slauga', sub: 'Vartymas, burna, higiena, mityba, komfortas', puslapiai: ['slauga'], igudziai: [19, 20, 21, 22, 23, 24], sarasai: ['p-slauga', 'p-komfortas'] },
  { id: 'zaizdos', zenklas: 'W', pav: 'Žaizdos, galūnės, infekcija', sub: 'Plovimas, NPWT, turniketai, įtvarai, antibiotikai', puslapiai: ['zaizdos'], igudziai: [25, 26, 27, 28, 29, 30], sarasai: ['p-zaizdos', 'p-infekcija', 'v-galunes'], vaistai: ['cefadroksilis', 'ceftriaksonas', 'ertapenemas', 'cefazolinas', 'moksifloksacinas', 'stablige', 'lidokainas'] },
  { id: 'ypatingos', zenklas: 'H+', cls: 'fYPAT', pav: 'Galva, nudegimai, suspaudimas, šiluma', sub: 'Tikslai, 10 taisyklė, hiperkalemija, hipotermija', puslapiai: ['galva', 'nudegimai', 'crush', 'hipotermija'], igudziai: [31, 32, 33, 34, 35], sarasai: ['y-galva', 'y-nudegimai', 'y-crush', 'v-hipotermija'], vaistai: ['nacl-hipert', 'manitolis', 'levetiracetamas', 'insulinas', 'salbutamolis', 'gliukoze'] },
  { id: 'evakuacija', zenklas: 'EVAK', cls: 'fEVAC', pav: 'Telekonsultacija ir evakuacija', sub: 'Scenarijus, pakavimas, skrydis, perdavimas', puslapiai: ['tele', 'evakuacija'], igudziai: [36, 37, 38, 39], sarasai: ['v-tele', 'e-pasiruosimas', 'e-perdavimas'] }
];
})();

// PCC įsivertinimo lapas – sudarytas pagal JTS CPG ID 91, 70, 94 ir PFC gaires (ne oficialus egzaminavimo lapas; patvirtina kuopos gydytojas).
window.ETC.vertinimai = [{
  id: 'pcc', title: 'PCC įsivertinimo lapas', sub: 'Prolonged Casualty Care – sužeistojo perėmimas ir 24 val. priežiūra',
  rule: 'Teigiamas įvertinimas – atlikti visi „K“ raide pažymėti punktai.',
  src: 'Sudaryta pagal JTS CPG „Prolonged Casualty Care Guidelines“ (ID 91), „Nursing Interventions… in PCC“ (ID 70), „Telemedicine… Deployed Setting“ (ID 94) ir JTS PFC gaires; kuopos gydytojo nepatvirtinta',
  items: [
    { n: '1', t: 'Perėmė sužeistąjį ir pakartotinai įvertino MARCH-PAWS', k: true, s: [
      { n: 'a', t: 'Perėmė MIST ir kortelę DD1380; užrašė traumos ir turniketų laikus', k: true },
      { n: 'b', t: 'Patikrino kiekvieną turniketą ir tvarstį', k: true },
      { n: 'c', t: 'Įvertino kvėpavimo takus, kvėpavimą, kraujotaką, hipotermiją ir galvos traumą' },
      { n: 'd', t: 'Atliko išsamią apžiūrą ir sudarė problemų sąrašą' }] },
    { n: '2', t: 'Organizavo PCC', s: [
      { n: 'a', t: 'Paskirstė vaidmenis: stebėjimas, resursai, ryšys, dokumentavimas' },
      { n: 'b', t: 'Iš karto pateikė evakuacijos prašymą', k: true },
      { n: 'c', t: 'Inventorizavo atsargas ir apskaičiavo, kiek valandų užteks' }] },
    { n: '3', m: 'C', t: 'Valdė gaivinimą', s: [
      { n: 'a', t: 'Pasirinko tinkamą kraujo produktą ir patikrino suderinamumą', k: true },
      { n: 'b', t: 'Skyrė kalcį po pirmo vieneto; TXA – tik ≤ 3 val.' },
      { n: 'c', t: 'Įvardijo gaivinimo tikslus ir laiku jį nutraukė' }] },
    { n: '4', t: 'Stebėjo ir dokumentavo', k: true, s: [
      { n: 'a', t: 'Parinko stebėjimo dažnį pagal būklę', k: true },
      { n: 'b', t: 'Pildė stebėjimo lapą su laikais: rodikliai, GKS, skausmas, vaistai, intervencijos', k: true },
      { n: 'c', t: 'Skaičiavo įvestą ir išskirtą; diurezę ml/kg/val.' },
      { n: 'd', t: 'Atpažino blogėjimo tendenciją ir reagavo' }] },
    { n: '5', m: 'A', t: 'Užtikrino kvėpavimo takus ir ventiliaciją', s: [
      { n: 'a', t: 'Naudojo PEEP vožtuvą; palaikė SpO₂ ≥ 92 %' },
      { n: 'b', t: 'Atsiurbė pagal indikaciją, laikydamasis laiko ribų' }] },
    { n: '6', m: 'P', t: 'Malšino skausmą ir valdė sedaciją', s: [
      { n: 'a', t: 'Prieš vaistą užrašė AVPU / GKS ir skausmą', k: true },
      { n: 'b', t: 'Titravo ketaminą ir stebėjo kvėpavimą' },
      { n: 'c', t: 'Įvardijo per gilios sedacijos požymius ir veiksmus' }] },
    { n: '7', t: 'Atliko slaugos užduotis pagal grafiką', k: true, s: [
      { n: 'a', t: 'Vartė ir patikrino paminkštinimą', k: true },
      { n: 'b', t: 'Atliko burnos priežiūrą; pasirūpino akimis' },
      { n: 'c', t: 'Skatino kvėpavimo pratimus ir gėrimą' },
      { n: 'd', t: 'Prižiūrėjo kateterį ir IV prieigas' }] },
    { n: '8', m: 'W', t: 'Prižiūrėjo žaizdas ir galūnes', s: [
      { n: 'a', t: 'Nuskausmino iš anksto ir išplovė žaizdą tinkamu kiekiu', k: true },
      { n: 'b', t: 'Neužsiuvo lauko žaizdos' },
      { n: 'c', t: 'Patikrino įtvarus ir kompartmento sindromo požymius' },
      { n: 'd', t: 'Įvertino turniketo konversijos galimybę ir laiką' }] },
    { n: '9', m: 'A', t: 'Skyrė antibiotiką laiku ir ieškojo infekcijos požymių' },
    { n: '10', m: 'H', t: 'Apsaugojo nuo hipotermijos visą priežiūros laiką', k: true },
    { n: '11', t: 'Atliko telekonsultaciją', k: true, s: [
      { n: 'a', t: 'Iš anksto nusiuntė lapą ir nuotraukas' },
      { n: 'b', t: 'Pristatė pagal scenarijų', k: true },
      { n: 'c', t: 'Užsirašė ir pakartojo rekomendacijas', k: true }] },
    { n: '12', t: 'Paruošė evakuacijai ir perdavė', k: true, s: [
      { n: 'a', t: 'Pritvirtino linijas, vamzdelius, kateterį; paruošė atsargas kelionei' },
      { n: 'b', t: 'Perdavė struktūruotai: kas tęstina, tendencijos, problemų sąrašas', k: true },
      { n: 'c', t: 'Perdavė DD1380 ir stebėjimo lapą' }] }
  ]
}];

// Šviežias visas kraujas („vaikščiojantis kraujo bankas“) – kontrolinis sąrašas ir mokymosi medžiaga (tools.js KR; kodas vienodas ETC ir PCC giduose, nuorodos ir įgūdžių numeriai – PCC).
// Kontrolinis sąrašas – „Šviežio viso kraujo paėmimas ir transfuzija TCCC sąlygomis“ (v3, kuopos medžiaga): TCCC CMC 11 modulis,
// EldonCard įgūdžių kortelė, JTS Whole Blood Transfusion CPG ID 21, TCCC gairės 2026-05-01. Mokymasis – kuopos transfuzijų kurso paskaita (2026-11).
// Žingsnis: { id, l: raidė, pav: trumpas, pil: visas pavadinimas, sub, items: [tekstas arba { t, k: 1 – kritinis saugumo žingsnis }], tbl?, note?, warn?, inp?, tm? }
window.ETC.wbb = (function () {
const K = t => ({ t, k: 1 });
const tbl = (h, rows, note) => ({ h, rows, note });
return {
 steps: [
  {
   id: 'rin', l: '✚', pav: 'Rinkinys', pil: 'Rinkinys vienam paėmimui ir transfuzijai',
   sub: 'Patikrinkite prieš pradėdami',
   items: [
    'Kraujo paėmimo maišelis su CPD ar CPDA-1 (integruota 16 G adata)',
    'EldonCard rinkinys donorui ir recipientui: kortelė, lancetas, alkoholio servetėlė, lašintuvas, ≥ 4 EldonStick lazdelės, plėvelė',
    'Vandens šaltinis (pvz., gertuvė)',
    'Pirštinės, aštrių atliekų konteineris',
    'Veninis turniketas, chlorheksidino ar alkoholio servetėlės',
    'Hemostatinis spaustukas (vamzdeliui užspausti)',
    'Tūrio kontrolės priemonė: ~16,5 cm zip-tie, ~25 cm virvutė arba svarstyklės',
    'Nenutrinamas žymeklis, maišelio etiketė',
    'Kraujo perpylimo sistema su 170–210 µm filtru',
    'Skysčių šildytuvas (38 °C, iki 150 ml/min)',
    'Recipientui: 18 G intraveninis kateteris ar intrakaulinės prieigos įrenginys; mėgintuvėlis ikitransfuziniam mėginiui',
    'Kalcis: 10 % kalcio gliukonatas 30 ml arba 10 % kalcio chloridas 10 ml',
    '0,9 % natrio chlorido tirpalas arba Ringerio laktato tirpalas (atskira linija)',
    'Vaistai: epinefrinas 0,3 mg (1:1000), difenhidraminas 25 mg, metilprednizolonas 40 mg',
    'Marlė, spaudžiamasis tvarstis, pleistras',
    'Geriamasis vanduo ar rehidratacinis tirpalas donorui',
    'TCCC kortelė (DD 1380), donorų sąrašas'
   ]
  },
  {
   id: 'a', l: 'A', pav: 'Sprendimas', pil: 'Sprendimas ir pasirengimas',
   items: [
    K('Indikacija: hemoraginis šokas'),
    K('Išorinis kraujavimas sustabdytas; intraveninė (18 G) ar intrakaulinė prieiga įvesta; traneksamo rūgštis 2 g suleista'),
    'Kraujo produktas pasirinktas pagal TCCC gairių prioritetus: šaldytas mažo titro 0 grupės visas kraujas → iš anksto ištirtas mažo titro 0 grupės šviežias visas kraujas → plazma, eritrocitai ir trombocitai 1:1:1 → plazma ir eritrocitai 1:1 → vien plazma ar eritrocitai',
    'Šviežias visas kraujas renkamas tik tada, kai šaldyto kraujo nėra',
    'Paskirstyti vaidmenys: vienas medikas gydo sužeistąjį, kitas renka kraują',
    'Hipotermijos prevencija pradėta',
    'Jei įmanoma, prieš pirmąjį vienetą paimtas paženklintas recipiento kraujo mėginys'
   ]
  },
  {
   id: 'b', l: 'B', pav: 'Grupė', pil: 'Kraujo grupės nustatymas EldonCard kortele',
   sub: 'Nustatoma ir donorui, ir recipientui (išskyrus atvejus, kai skiriamas mažo titro 0 grupės kraujas ir grupės nustatymas tik uždelstų gaivinimą). Įgūdis #7.',
   items: [
    'Užsimauti pirštines',
    'Patikrinti rinkinį: išvaizda, galiojimo laikas, turinys',
    K('Ant kortelės užrašyti žmogaus vardą, pavardę, ID ir datą prieš lašinant kraują'),
    'Pripildyti lašintuvą vandeniu',
    'Į kiekvieną iš keturių apskritimų įlašinti po vieną lašą vandens',
    'Alkoholio servetėle dezinfekuoti piršto galiuką (geriausia nedominuojančios rankos)',
    'Nusukti lanceto dangtelį, tvirtai įdurti į piršto galiuko minkštimą, lancetą išmesti į aštrių atliekų konteinerį',
    'Suspausti pirštą ir lazdele paimti nedidelį kiekį kraujo',
    'Kraują įdėti į pirmąjį apskritimą ir maišyti apie 10 s, paskirstant iki apskritimo krašto',
    K('Pakartoti su kitais trimis apskritimais, kiekvienam nauja lazdele (pakartotinai naudojant lazdelę reagentai susimaišo ir testas negalioja)'),
    'Kortelę švelniai kreipti kiekviena kryptimi po 10 s, iš viso 40 s',
    'Skaityti, kol kortelė dar šlapia: palyginti keturis apskritimus (anti-A, anti-B, anti-D, kontrolė) su rinkinio lentele',
    K('Kontroliniame apskritime agliutinacijos neturi būti; jei yra, testas negalioja ir kartojamas su kitu rinkiniu'),
    'Ant kortelės užrašyti AB0 ir RhD grupę',
    'Uždengti kortelę plėvele, pridėti prie sužeistojo TCCC kortelės (DD 1380) ir užrašyti rezultatus'
   ],
   tbl: tbl(['Anti-A', 'Anti-B', 'Anti-D', 'Kontrolė', 'Grupė'], [
    ['−', '−', '+ / −', '−', '0 RhD + / −'],
    ['+', '−', '+ / −', '−', 'A RhD + / −'],
    ['−', '+', '+ / −', '−', 'B RhD + / −'],
    ['+', '+', '+ / −', '−', 'AB RhD + / −'],
    ['bet koks', 'bet koks', 'bet koks', '+', 'Negalioja: kartoti']
   ], 'EldonCard rezultatų skaitymas: + agliutinacija, − nėra agliutinacijos. Anti-D + → RhD+, anti-D − → RhD−.'),
   warn: 'Žetone nurodyta grupė – tik palyginimui, ne perpylimo pagrindas.'
  },
  {
   id: 'c', l: 'C', pav: 'Donoras', pil: 'Donoro atranka ir ženklinimas', inp: 1,
   items: [
    K('Donoro pirmenybė: iš anksto ištirtas mažo titro 0 grupės → iš anksto ištirtas tos pačios grupės → ištirtas netitruotas 0 grupės → neištirtas tik kraštutiniu atveju (sprendimą užrašyti)'),
    K('Tapatybė: vardas, pavardė, ID; EldonCard rezultatas sutampa su informacija donorų sąraše'),
    'Greita patikra: jaučiasi gerai, nekarščiuoja, nesužeistas, nedehidratuotas, nedavė kraujo per 8 savaites (56 d.), nėra būtinas užduočiai',
    'Iš vieno donoro imamas vienas vienetas (du tik kraštutiniu atveju, užrašius)',
    'Donoras sėdi ar guli patogiai, ranka ištiesta ir atremta',
    K('Kraujo maišelio etiketė užpildyta prieš dūrį: donoro vardas, pavardė, kraujo grupė, ID, data, laikas, kraują imančiojo vardas'),
    K('Etiketė perskaityta garsiai, donoras patvirtino teisingumą'),
    'Jei vienu metu keli donorai: ta pati unikali raidė ar skaičius ant donoro rankos ir maišelio'
   ],
   warn: 'Grupė neaiški ar nesutampa su donorų sąrašu – donoro nenaudoti; informuokite gydytoją.'
  },
  {
   id: 'd', l: 'D', pav: 'Paėmimas', pil: 'Kraujo paėmimas', tm: 't1',
   items: [
    'Veninis turniketas ant žąsto',
    'Dezinfekuoti dūrio vietą, leisti išdžiūti; toliau laikytis sterilumo',
    K('Sistemą užspausti 5–7,5 cm nuo adatos (kad nepatektų oro ir neištekėtų antikoaguliantas); arti adatos užrišti laisvą mazgą'),
    'Maišelį padėti žemiau donoro širdies (ant žemės): kuo žemiau, tuo greičiau pildosi',
    'Nuimti adatos dangtelį, durti 16 G adata, nuosklemba į viršų; patvirtinimas – kraujas teka į vamzdelį',
    'Atleisti spaustuką, fiksuoti adatą. Alternatyva: maišelio adatą įvesti į jau esamos kaniulės jungtį',
    'Kas kelias akimirkas švelniai siūbuoti maišelį iš šono į šoną (citratas susimaišo su krauju)',
    'Donorui duoti gerti (≥ 0,5 l)',
    'Stebėti donorą: galvos svaigimas, pykinimas, blyškumas, alpimas → prireikus stabdyti donaciją',
    K('Pripildyti 450 ml ± 10 %: zip-tie apie maišelio vidurį (tėkmė sustoja) arba 25 cm virvutė (galai atsiskiria) arba svarstyklės (~585 g)')
   ],
   note: 'Kodėl svarbus tikslus kraujo kiekis: perpildytas maišelis sukreša (citrato neužtenka); nepripildytas atneša recipientui citrato perteklių (hipokalcemija).'
  },
  {
   id: 'e', l: 'E', pav: 'Uždarymas', pil: 'Maišelio uždarymas ir perdavimas',
   items: [
    'Atleisti veninį turniketą, užspausti vamzdelį',
    'Ištraukti adatą (ar atjungti nuo jungties), išmesti į aštrių atliekų konteinerį; dūrio vietą spausti, uždėti tvarstį',
    'Vamzdelį užrišti dviem paprastais mazgais 2,5–5 cm atstumu',
    K('Antras tapatybės patikrinimas: maišelio etiketė sutikrinta su recipiento grupe, prieš perduodant maišelį'),
    'Maišelį nedelsiant perduoti transfuzijai',
    'Jei nepanaudojamas iš karto: kambario temperatūroje sunaudoti per 24 h (kitaip sunaikinti) arba per 8 h atšaldyti iki 1–6 °C'
   ]
  },
  {
   id: 'f', l: 'F', pav: 'Transfuzija', pil: 'Transfuzija', tm: 't2',
   items: [
    'Patikrinti: kraujavimas sustabdytas, veninė prieiga veikia, traneksamo rūgštis suleista',
    K('Naudoti tik kraujo perpylimo sistemą su 170–210 µm filtru'),
    'Sistemą prijungti per šildytuvą, nustatytą 38 °C',
    'Sistemą į maišelį įdurti atsargiai (per jėgą galima pradurti maišelį kiaurai)',
    K('Užpildyti sistemą krauju arba 0,9 % NaCl; Ringerio laktato toje pačioje linijoje nelašinti; Y sistemos antrą šaką laikyti užspaustą'),
    'Šviežią visą kraują lašinti savitaka; greitį lemia sužeistojo atsakas',
    K('Pirmąsias minutes likti šalia paciento ir stebėti reakcijas (G skyrius)'),
    K('Po pirmojo kraujo vieneto kalcis 1 g į veną ar į kaulą: 30 ml 10 % kalcio gliukonato arba 10 ml 10 % kalcio chlorido (chloridas sukelia nekrozę, jei patenka už kraujagyslės)'),
    K('Po kiekvieno vieneto pakartotinai įvertinti ar pasiektas tikslas: čiuopiamas stipininės arterijos pulsas, pagerėjusi sąmonė arba sistolinis AKS 100 mm Hg'),
    'Įtariant galvos smegenų traumą: sistolinis AKS > 100 mm Hg arba normalus stipininės arterijos pulsas (TCCC 2026); PCC (JTS DCR) – sAKS ≥ 110 mm Hg (#32)',
    'Tikslas nepasiektas → kitas vienetas, kitas donoras; pasiektas → stabdyti, pritvirtinti prieigą, šildyti',
    'Šokas pasikartoja → patikrinti visas kraujavimo stabdymo priemones, kartoti',
    'Užrašyti DD 1380 kortelėje: produktas, vieneto ID, laikas, kalcis'
   ],
   warn: 'Kraujas be filtro ir šildytuvo – ne; pamirštas kalcis – dažna klaida.'
  },
  {
   id: 'g', l: 'G', pav: 'Reakcijos', pil: 'Transfuzijos reakcijos',
   sub: 'Šoke esančiam sužeistajam tachikardija nepadeda atpažinti reakcijos; užuomina yra netikėtas pablogėjimas pradėjus lašinti vienetą.',
   items: [
    K('Įtarus bet kokią reakciją: nedelsiant sustabdyti transfuziją'),
    'Kraują pakeisti 0,9 % NaCl arba Ringerio laktato tirpalu',
    'Maišelį ir sistemą pasilikti su sužeistuoju vėlesniam tyrimui',
    'Būklei stabilizavusis, ieškoti kito suderinamo produkto ir tęsti',
    'Reakciją ir gydymą užrašyti DD 1380 kortelėje'
   ],
   tbl: tbl(['Reakcija', 'Požymiai', 'Veiksmai'], [
    ['Anafilaksinė', 'Dilgėlinė, niežulys (anksti), stridoras, švokštimas, dusulys, hipotenzija', 'Epinefrinas 0,3 mg (0,3 ml 1:1000) į raumenis, šlaunyje; prireikus kartoti kas 5–10 min. Antihistaminikas (difenhidraminas 25 mg) į raumenis ar lėtai į veną. Apsvarstyti metilprednizoloną 10–40 mg lėtai į veną. Stebėti kvėpavimo takus'],
    ['Ūminė hemolizinė', 'Pykinimas (anksti), karščiavimas, skausmas rankoje, krūtinėje ar nugaroje, blogėjanti hipotenzija, kraujavimas iš dūrio vietų', 'Skysčiai, kraujotakos palaikymas; pakartotinai patikrinti grupes ir etiketes'],
    ['Lengva alerginė', 'Tik dilgėlinė ar niežulys', 'Pristabdyti, antihistaminikas; jei nurimo, tęsti']
   ], 'Klasikinė triada (karščiavimas, šono skausmas, raudonas ar rudas šlapimas) lauke pasitaiko retai (TCCC CMC 11).')
  },
  {
   id: 'h', l: 'H', pav: 'Įrašai', pil: 'Donoro priežiūra ir dokumentavimas',
   items: [
    'Spausti dūrio vietą; jei svaigsta galva, paguldyti',
    'Donorui duoti valgyti ir gerti',
    'Po vieno vieneto donoras gali tęsti užduotį; jei įmanoma, kurį laiką vengti aktyvių kovinių veiksmų',
    'Užregistruoti donaciją; sekančias 8 savaites (56 d.) visas kraujas nedonuojamas',
    K('Užrašyti: donoras, recipientas, vieneto ID, abiejų grupės, laikai, tūris, reakcijos, sprendimą priėmęs asmuo'),
    'Donoro retrospektyvius mėginius išsiųsti į licencijuotą laboratoriją infekcijų tyrimams',
    'Neištirto šviežio viso kraujo recipientui: infekcijų tyrimai kuo greičiau ir po 3, 6 bei 12 mėn.'
   ]
  }
 ],
 saltiniai: [
  ['Kontrolinis sąrašas „Šviežio viso kraujo paėmimas ir transfuzija TCCC sąlygomis“ (v3, kuopos medžiaga)', ''],
  ['TCCC CMC 11 modulis: Hemorrhagic Shock Fluid Resuscitation in TFC (tccc.org.ua, originalas deployedmedicine.com)', 'https://tccc.org.ua/en/guide/module-11-hemorrhagic-shock-fluid-resuscitation-in-tactical-field-care-tfc-cmc'],
  ['TCCC CMC įgūdžių kortelė: Blood Typing Using an EldonCard (2021)', 'https://tccc.org.ua/files/uploads/tccc-cmc11/skill-card-tactical-field-care-determining-blood-type-en.pdf'],
  ['11.4 Donor Blood Collection, vaizdo įrašas (tccc.org.ua)', 'https://tccc.org.ua/en/guide/donor-blood-collection-cmc'],
  ['JTS Whole Blood Transfusion CPG ID 21 (2018)', 'https://tccc.org.ua/files/downloads/whole-blood-transfusion-cpg-en.pdf'],
  ['TCCC gairės, 2026 m. gegužės 1 d. (NAEMT)', 'https://www.naemt.org/docs/default-source/tccc/tccc-guidelines-_-updated-may-2026.pdf?sfvrsn=4b2afd93_1'],
  ['JTS CPG „Prehospital Blood Transfusion“ (2020-10-30), JSOM 21(4)', 'https://jsomonline.org/?p=12616'],
  ['JTS Damage Control Resuscitation Quick Reference Guide (Medics/Corpsmen, 2023)', 'https://jts.health.mil/assets/docs/damage_control/Damage_Control_Resus_Quick_Reference_Guide_Medics_Corpsmen_2023.pdf']
 ],
 nuorodos: [
  ['#/pilnas-kraujas/mokymasis', 'Mokymosi medžiaga', 'Krešėjimas, šokas, kada transfuzuoti, produktai'],
  ['#/igudis/7', 'Viso kraujo perpylimas lauke (gyvasis kraujo bankas)', 'Įgūdis #7'],
  ['#/pacientas?t=sks', 'Skysčių balansas', 'Perpiltas kraujas – „Kraujas / produktai“'],
  ['#/vaistas/kalcis', 'Kalcio gliukonatas', 'Po pirmojo vieneto']
 ],
 kursoNuorodos: [
  ['#/igudis/7', 'Viso kraujo perpylimas lauke (gyvasis kraujo bankas)', 'Įgūdis #7'],
  ['#/igudis/6', 'Šokas PCC metu: gaivinimas ir jo tikslai', 'Įgūdis #6'],
  ['#/igudis/32', 'Galvos smegenų trauma', 'Įgūdis #32 – AKS tikslai']
 ],
 // Mokymosi medžiaga – kuopos transfuzijų kurso paskaita „Kraujas, šokas ir transfuzija: nuo fiziologijos iki vaikščiojančio kraujo banko“ (2026-11)
 kursas: [
  {
   id: 'eiga', pav: 'Eiga trumpai: dvi grandys',
   html: '<p>Kraują renka vienas medikas, sužeistąjį gydo kitas – abi grandys vyksta lygiagrečiai ir susitinka prie pirmojo vieneto.</p>' +
    '<div class="tw"><table><tr><th>Donoro grandis (kraują imantis)</th><th>Sužeistojo grandis (gydantis medikas)</th></tr>' +
    '<tr><td><b>Pasirinkti iš anksto ištirtą donorą</b><br>Pirma mažo titro 0; vienas vienetas donorui</td><td><b>Sprendimas dėl šviežio viso kraujo</b><br>Šokas ar bloga tendencija; sprendžia vadovas</td></tr>' +
    '<tr><td><b>Donoro grupė EldonCard kortele</b><br>Rezultatas turi atitikti sąrašo įrašą</td><td><b>Tiltas: stabdyti, traneksamo rūgštis</b><br>Liofilizuota plazma, jei yra; šildyti</td></tr>' +
    '<tr><td><b>Paženklinti, perskaityti garsiai</b><br>Vardas, grupė, ID numeris, data ir laikas</td><td><b>Paimti mėginį, nustatyti grupę</b><br>EldonCard prieš skiriant bet kokį kraują</td></tr>' +
    '<tr><td><b>Paimti 450 ml ± 10 %</b><br>16 G adata, maišelis žemai, siūbuoti, gerti; pripildymas: svarstyklės, virvutė ar dirželis</td><td><b>Paruošti prieigą ir sistemą</b><br>18 G į veną ar į kaulą; 170–210 µm filtras; kalcis ir reakcijų vaistai paruošti</td></tr>' +
    '<tr><td><b>Užsandarinti, antras patikrinimas</b><br>Du mazgai; etiketė sutikrinta su grupe</td><td></td></tr></table></div>' +
    '<p><b>Toliau kartu:</b> lašinti savitaka; kalcis 1 g po pirmojo vieneto; atidžiai stebėti pirmas minutes; po kiekvieno vieneto vertinti tikslus → dokumentuoti ir stebėti toliau (donoras 8 savaites neaukoja; recipientui infekcijų tyrimai po 3, 6 ir 12 mėn.).</p>' +
    '<h3>Gaivinimo algoritmas</h3><ol>' +
    '<li><b>Atpažintas hemoraginis šokas</b> – silpnas ar nečiuopiamas stipininis pulsas arba pakitusi sąmonė be galvos sužalojimo</li>' +
    '<li>Stabdyti kraujavimą; prieiga į veną ar kaulą</li>' +
    '<li>Traneksamo rūgštis 2 g lėtai – per 3 h nuo sužalojimo; kraujo dėl jos neuždelsti</li>' +
    '<li>Vienas vienetas, sušildytas iki 38 °C – geriausias turimas produktas (TCCC pirmenybės tvarka: 1 šaldytas mažo titro 0 visas kraujas; 2 šviežias mažo titro 0 visas kraujas; 3 plazma, eritrocitai, trombocitai 1:1:1; 4 plazma ir eritrocitai 1:1; 5 vien plazma ar vien eritrocitai)</li>' +
    '<li>Kalcis 1 g po pirmojo vieneto – 30 ml 10 % gliukonato ar 10 ml 10 % chlorido</li>' +
    '<li><b>Tikslai pasiekti?</b> (stipininis pulsas, sąmonė, AKS ~100, tendencija) Ne → kitas vienetas; taip → sustoti, šildyti, dažnai vertinti</li></ol>'
  },
  {
   id: 'kres', pav: 'Kraujas ir krešėjimas',
   html: '<p><b>Kraujo funkcijos:</b> pernešimo (deguonis, maisto medžiagos – į audinius; anglies dioksidas, apykaitos produktai – iš jų), homeostazės palaikymo (pH, vandens ir elektrolitų pusiausvyra, kūno temperatūra) ir apsauginė (hemostazė saugo nuo nukraujavimo, imuninė sistema – nuo svetimų medžiagų, infekcijų, navikų).</p>' +
    '<p><b>Sudėtis:</b> eritrocitai (deguonies pernaša), leukocitai (imunitetas), trombocitai (pirminė hemostazė), plazma su baltymais – krešėjimo faktoriais ir fibrinogenu. Hematokritas – eritrocitų dalis kraujo tūryje.</p>' +
    '<h3>Kaip susidaro krešulys</h3><ol>' +
    '<li><b>Trombocitų adhezija.</b> Pažeidus kraujagyslės sienelę trombocitai sukontaktuoja su kolagenu, limpa prie pažeistos vietos – prasideda krešulio formavimasis.</li>' +
    '<li><b>Trombocitų aktyvavimas.</b> Prilipę trombocitai išskiria medžiagas, kurios aktyvuoja juos pačius ir aplinkinius; keičiasi jų forma, kad galėtų sulipti tarpusavyje. Lygiagrečiai aktyvuojama koaguliacijos kaskada.</li>' +
    '<li><b>Trombocitų agregacija.</b> Sulipę trombocitai sudaro minkštą trombą.</li>' +
    '<li><b>Krešulio stabilizacija.</b> Koaguliacijos kaskada (išorinis ir vidinis keliai → X faktorius → protrombinas (II) virsta trombinu (IIa) → fibrinogenas (I) virsta fibrinu, kurį sutvirtina XIII faktorius). Fibrino tinklas sutvirtina trombą, jame įstringa kraujo ląstelės.</li>' +
    '<li><b>Krešulio suardymas (fibrinolizė).</b> Kraujagyslės sienelė išskiria fibriną skaidančias medžiagas. Sunki trauma ir šokas skatina per greitą ir per intensyvų jų išsiskyrimą – krešuliai tirpsta taip pat greitai, kaip susidaro. <b>Traneksamo rūgštis blokuoja fibrino skaidymą, todėl krešulys išlieka.</b></li></ol>' +
    '<h3>Traumos sukelta koaguliopatija</h3><div class="tw"><table><tr><th></th><th>Kodėl sutrinka krešėjimas</th><th>Ką daryti</th></tr>' +
    '<tr><td><b>Hipotermija</b></td><td>Žemiau 35 °C krešėjimo faktorių ir trombocitų aktyvumas staiga krenta</td><td>Hipotermijos profilaktika, šildyti skysčius ir kraują</td></tr>' +
    '<tr><td><b>Acidozė</b></td><td>Mažėjantis kraujo pH blogina krešėjimo faktorių aktyvumą</td><td>Atkurti audinių perfuziją krauju</td></tr>' +
    '<tr><td><b>Sunaudojimas ir praskiedimas</b></td><td>Krešėjimo faktoriai, fibrinogenas ir trombocitai prarandami ir praskiedžiami</td><td>Sustabdyti kraujavimą, skirti visą kraują arba komponentus, vengti kristaloidų</td></tr>' +
    '<tr><td><b>Hipokalcemija</b></td><td>Kalcis būtinas daugeliui krešėjimo etapų ir širdies veiklai</td><td>1 g kalcio po pirmojo kraujo vieneto</td></tr></table></div>'
  },
  {
   id: 'sokas', pav: 'Hemoraginis šokas',
   html: '<p>Kraujo netekimas → ↓ cirkuliuojančio kraujo tūris → ↓ veninio kraujo grįžimas į širdį → ↓ širdies minutinis tūris → ↓ audinių perfuzija → ↓ deguonies tiekimas → ląstelių funkcijos sutrikimas.</p>' +
    '<p><b>Deguonies tiekimas (DO₂) = širdies minutinis tūris × arterinio kraujo deguonies kiekis.</b> Kraujavimas paveikia abi lygties dalis: ↓ kraujo tūris → ↓ minutinis tūris; ↓ eritrocitų ir hemoglobino → ↓ kraujo gebėjimas pernešti deguonį. Todėl skystis be eritrocitų deguonies pernašos neatkuria.</p>' +
    '<h3>Kompensaciniai mechanizmai</h3><ol>' +
    '<li><b>Veninis rezervas.</b> Venose yra 2/3 viso kraujo. Kraujuojant venų sienelių lygieji raumenys susitraukia ir grąžina į kraujotaką ~20 % kraujo tūrio. Jokie gyvybiniai rodikliai to neparodo – tai I klasė: sužeistasis kraujuoja, bet rodikliai normalūs.</li>' +
    '<li><b>ŠSD didėja</b> – mažesnis kraujo kiekis cirkuliuoja greičiau. Tai pirmas išmatuojamas šoko požymis ir II klasės pradžia.</li>' +
    '<li><b>Kvėpavimas</b> – kiek dažnesnis, bet labiausiai keičiasi pobūdis: gilus, su dideliais įkvėpimais, kaip po rimto sporto.</li>' +
    '<li><b>Arterijos siaurėja</b> – sistolinis spaudimas dar laikosi, diastolinis kyla, pulsinis spaudimas mažėja.</li>' +
    '<li><b>Širdies raumens darbas didėja</b> – širdis susitraukinėja iš visų jėgų (echoskopijoje sistolės metu skilvelių sienelės beveik susiliečia).</li></ol>' +
    '<h3>Ką vertinti</h3><ul>' +
    '<li><b>ŠSD.</b> Tachikardija santykinė: vadovėlinė riba 100 k/min, bet treniruotam kariui ir 80 k/min gali būti tachikardija. Skausmas, baimė, stresas taip pat greitina pulsą. <b>Auksinė taisyklė: sužeistasis su tachikardija kraujuoja, kol neįrodyta kitaip.</b></li>' +
    '<li><b>Kvėpavimas.</b> Norma 14–20 k/min; pobūdis svarbesnis už dažnį. Gilus, su atodūsiais – kompensacija. Dažnas paviršinis ~30–40 k/min – vėlyvas požymis: sąmonė jau prarasta arba tuoj bus prarasta.</li>' +
    '<li><b>Kapiliarų prisipildymas:</b> I klasėje normalus, II – kiek pailgėjęs (rankos šiltos), III – aiškiai pailgėjęs, rankos šaltos ir baltos.</li>' +
    '<li><b>Ortostatinė reakcija:</b> pasodinus svaigsta galva, pykina, beveik alpsta ar atsisako sėstis – III klasė arba artėjimas prie jos.</li>' +
    '<li><b>Diurezė</b> – jautrus perfuzijos rodiklis, bet reikia bent valandos, todėl vertinga stebint dinamiką: sveikas hidratuotas karys ~40–70 ml/h, II klasėje ~20–30 ml/h, III – ≤ 15 ml/h.</li>' +
    '<li><b>Sąmonė.</b> Sužeistasis su šautine žaizda ar amputacija neturėtų būti mieguistas. Blogėjant smegenų kraujotakai dažnai atrodo „girtas“. Jautriausias požymis – nuotaikos pokytis: prieš 10 min juokavo, dabar tylus ir nebepanašus į save.</li></ul>' +
    '<h3>Pulsinis spaudimas</h3><div class="tw"><table><tr><th>AKS</th><th>Pulsinis spaudimas</th><th>Interpretacija</th></tr>' +
    '<tr><td>120/80</td><td>40</td><td>Norma</td></tr><tr><td>120/90</td><td>30</td><td>Prasideda arterijų susitraukimas</td></tr><tr><td>120/100</td><td>20</td><td>Arterijos labai susitraukusios, artėja dekompensacija</td></tr></table></div>' +
    '<p>Jaunam sužeistajam link 100 mm Hg artėjantis diastolinis spaudimas įspėja, kad kompensacija arti ribos, net jei sistolinis „geras“. Sistolinis laikosi, diastolinis kyla – o tada viskas sugriūva.</p>' +
    '<h3>Šoko klasės</h3><div class="tw"><table class="w"><tr><th></th><th>I</th><th>II</th><th>III</th><th>IV</th></tr>' +
    '<tr><td><b>Kraujo netekimas</b></td><td>&lt; 750 ml (&lt; 15 %)</td><td>750–1 500 ml (15–30 %)</td><td>1 500–2 000 ml (30–40 %)</td><td>&gt; 2 000 ml (&gt; 40 %)</td></tr>' +
    '<tr><td><b>Kompensuotas?</b></td><td>Taip</td><td>Taip</td><td>Ne</td><td>Ne</td></tr>' +
    '<tr><td><b>Kompensacija</b></td><td>Veninis rezervas</td><td>ŠSD, arterijų susitraukimas, kontraktilumas, kvėpavimas</td><td>Visi rezervai ir nebeišlaiko</td><td>Išsekę</td></tr>' +
    '<tr><td><b>ŠSD</b></td><td>Normalus</td><td>Padažnėjęs (&gt; 100 arba lyginant su baziniu)</td><td>≥ 120</td><td>150–160+</td></tr>' +
    '<tr><td><b>Sistolinis AKS</b></td><td>Normalus</td><td>Normalus</td><td>Ima mažėti</td><td>Labai žemas, neišmatuojamas</td></tr>' +
    '<tr><td><b>Pulsinis spaudimas</b></td><td>Normalus</td><td>Mažėja</td><td>Labai mažas (~20)</td><td>—</td></tr>' +
    '<tr><td><b>Kapiliarų prisipildymas</b></td><td>Normalus</td><td>Vangesnis</td><td>Pailgėjęs, šaltos baltos rankos</td><td>—</td></tr>' +
    '<tr><td><b>Kvėpavimas</b></td><td>14–20</td><td>Dažnesnis ir gilesnis</td><td>Dažnas</td><td>Labai dažnas, paviršinis</td></tr>' +
    '<tr><td><b>Diurezė</b></td><td>Normali</td><td>~20–30 ml/h</td><td>≤ 15 ml/h</td><td>—</td></tr>' +
    '<tr><td><b>Sąmonė</b></td><td>Normali</td><td>Nerimas, įtampa</td><td>Sumišęs, „girtas“</td><td>Letargija</td></tr></table></div>' +
    '<h3>Šoko indeksas</h3><p><b>ŠI = ŠSD (k/min) ÷ sistolinis AKS (mm Hg).</b> Norma 0,5–0,7. <b>ŠI ≥ 1,0 – ruoškite kraują; ŠI ≥ 1,4 – tikėtina masinė transfuzija.</b></p>' +
    '<h3>Kur čiuopiamas pulsas</h3><div class="tw"><table><tr><th>Čiuopiamas pulsas</th><th>Apytikslis sAKS</th></tr>' +
    '<tr><td>Tik miego arterija (nei šlaunies, nei stipininės) – gilus šokas</td><td>≈ 60</td></tr>' +
    '<tr><td>Šlaunies ir miego arterijos, stipininės nėra</td><td>≈ 70</td></tr>' +
    '<tr><td>Stipininė arterija</td><td>≥ 80</td></tr>' +
    '<tr><td>Pėdos nugarinė arterija – tolimiausia, dingsta anksti</td><td></td></tr></table></div>' +
    '<p class="muted">Skaičiai orientaciniai. TCCC: silpnas ar nečiuopiamas stipininis pulsas = šokas.</p>'
  },
  {
   id: 'kada', pav: 'Kada pradėti, kada ne, kada sustoti',
   html: '<h3>Kada pradėti transfuziją</h3><ul><li>Sistolinis AKS &lt; 100 mm Hg</li><li>ŠSD &gt; 100 k/min</li><li>Trinkanti sąmonė</li><li>Sužeidimo pobūdis: amputacija virš kelio (ypač įtariant dubens traumą), daugybinės amputacijos, penetruojantys krūtinės ar pilvo sužeidimai</li><li>Teigiamas eFAST &gt; 2 taškuose</li></ul><p class="muted">JTS Damage Control Resuscitation CPG ID 18. TCCC kriterijus lauke – silpnas ar nečiuopiamas stipininis pulsas arba pakitusi sąmonė be galvos traumos.</p>' +
    '<h3>Kokia tendencija?</h3><p><b>Niekada nespręskite pagal vieną duomenų tašką.</b> Du ar daugiau rodiklių, besikeičiančių bloga linkme, situacijoje, kuri turi prasmę – reikia imtis priemonių. Stebėkite: pulsą (lyginant su baziniu), AKS ir pulsinį spaudimą, kvėpavimo kokybę ir dažnį, sąmonę ir nuotaiką, hematomos dydį, kapiliarų prisipildymą, diurezę.</p>' +
    '<h3>Kada netransfuzuoti</h3><p>Jei II klasės šoko sužeistojo kraujavimas tikrai sustabdytas, galima stebėti:</p><ol><li>Įsitikinti, kad išorinis kraujavimas sustabdytas (turniketas, tamponavimas, spaudžiamasis tvarstis laiko).</li><li>Aktyviai atmesti vidinio kraujavimo vietas: krūtinės ląstą, pilvą, retroperitoninį tarpą ir dubenį, šlaunis. Hematomos kraštą pažymėti rašikliu.</li><li>Kompensuotą sužeistąjį su sustabdytu kraujavimu ribotų išteklių sąlygomis stebėti, pakartotinai tikrinant gyvybinius požymius, hematomas ir kitas galimo kraujavimo vietas.</li></ol><p>Jei kraujo yra atliekamo, skirti jį tokiam pacientui nėra klaida, bet nėra ir būtina.</p>' +
    '<h3>Kada sustoti</h3><ul><li>Pagerėjusi sąmonė</li><li>Čiuopiamas stipininės arterijos pulsas</li><li>Sistolinis AKS apie 100 mm Hg</li></ul><p class="muted">JTS DCR CPG ID 18; TCCC CMC 11. Galvos smegenų traumai – TCCC 2026 sAKS &gt; 100 mm Hg; PCC (JTS DCR) – sAKS ≥ 110 mm Hg (įgūdis #32).</p>'
  },
  {
   id: 'prod', pav: 'Kraujo produktai',
   html: '<p>Transfuzuojame dėl trijų priežasčių: kad atkurtume <b>deguonies pernašą</b>, <b>hemostazę</b> ir <b>cirkuliuojančio kraujo tūrį</b>.</p>' +
    '<div class="tw"><table class="w"><tr><th>Komponentas</th><th>Ką paveikia</th><th>Laikymas</th><th>Tinkamumo laikas</th></tr>' +
    '<tr><td>Eritrocitų masė</td><td>Deguonies pernašą</td><td>2–6 °C</td><td>35–42 d.</td></tr>' +
    '<tr><td>Trombocitai</td><td>Pirminę hemostazę</td><td>20–24 °C, maišomi</td><td>5 d. (iki 7 d., taikant bakteriologinę patikrą ar patogenų inaktyvaciją)</td></tr>' +
    '<tr><td>Plazma</td><td>Krešėjimo faktorius, fibrinogeną, tūrį</td><td>≤ −25 °C</td><td>Užšaldyta – iki 36 mėn.; atšildyta – kelios dienos</td></tr>' +
    '<tr><td>Krioprecipitatas</td><td>Fibrinogeną ir faktorius</td><td>≤ −25 °C</td><td>Kaip plazmos</td></tr>' +
    '<tr><td>Visas kraujas</td><td>Visa tai viename maišelyje</td><td>2–6 °C</td><td>21 d. (CPD), 35 d. (CPDA-1)</td></tr></table></div>' +
    '<h3>Visas kraujas ar komponentai 1:1:1?</h3><div class="tw"><table><tr><th>Rodiklis</th><th>Šviežias visas kraujas (1 vnt.)</th><th>Komponentai 1:1:1</th></tr>' +
    '<tr><td>Tūris</td><td>513 ml</td><td>635 ml</td></tr><tr><td>Hemoglobinas</td><td>~123 g/l</td><td>~90 g/l</td></tr><tr><td>Hematokritas</td><td>37 %</td><td>28 %</td></tr>' +
    '<tr><td>Trombocitai</td><td>~220 × 10⁹/l</td><td>~95 × 10⁹/l</td></tr><tr><td>Krešėjimo faktorių aktyvumas</td><td>~81 %</td><td>~53 %</td></tr>' +
    '<tr><td>Fibrinogenas, iš viso</td><td>~780 mg</td><td>~780 mg</td></tr><tr><td>Fibrinogeno koncentracija</td><td>2,4 g/l</td><td>1,7 g/l</td></tr><tr><td>Ne plazmos skysčiai</td><td>~63 ml</td><td>~190 ml</td></tr></table></div>' +
    '<div class="tw"><table class="w"><tr><th></th><th>Šviežias visas kraujas</th><th>Komponentai 1:1:1</th><th>Ką tai reiškia</th></tr>' +
    '<tr><td><b>Temperatūra skiriant</b></td><td>Kūno temperatūros (ką tik paimtas)</td><td>Eritrocitai 2–6 °C, plazma atšildyta, trombocitai 20–24 °C</td><td>Šalti komponentai gilina hipotermiją, jei nešildomi</td></tr>' +
    '<tr><td><b>Donorų skaičius</b></td><td>1</td><td>3 (trombocitų dozė sujungta iš 4–5 donorų)</td><td>Daugiau donorų – daugiau imunologinių reakcijų galimybių</td></tr>' +
    '<tr><td><b>Trombocitų funkcija</b></td><td>Švieži, visiškai funkcionalūs</td><td>Laikomi 20–24 °C iki 5–7 d.; funkcija laikant mažėja</td><td>Šviežiame kraujyje hemostazė veiksmingiausia</td></tr>' +
    '<tr><td><b>Logistika lauke</b></td><td>Vienas maišelis, viena sistema; donoras „vaikšto“ kartu</td><td>Šaldymas, plazmos atšildymas, trombocitų maišymas 20–24 °C</td><td>Taktinėmis sąlygomis komponentai sunkiai pasiekiami</td></tr></table></div>' +
    '<h3>Viso kraujo rūšys ir laikymas</h3><p>ABO grupės specifinis arba mažo titro 0 grupės visas kraujas.</p><ul>' +
    '<li><b>Šviežias</b> – laikomas kambario temperatūroje; geriausia perpilti per 6–8 val. nuo paėmimo, ne vėliau kaip per 24 val. (kitaip sunaikinti).</li>' +
    '<li><b>Šaltai laikomas</b> – per 8 val. nuo paėmimo atšaldytas iki 1–6 °C: iki 21 d. su CPD ar CP2D, iki 35 d. su CPDA-1. Gabenant palaikoma 1–10 °C.</li></ul>' +
    '<p class="muted">JTS Whole Blood Transfusion CPG ID 21: kambario temperatūroje – per 24 val.; šaldyti per 8 val.; 1–6 °C (ES gairėse – 2–6 °C).</p>'
  },
  {
   id: 'grupes', pav: 'Kraujo grupės ir suderinamumas',
   html: '<div class="tw"><table><tr><th>Recipientas</th><th>Eritrocitai iš</th><th>Plazma iš</th></tr>' +
    '<tr><td><b>0</b></td><td>0</td><td>0, A, B, AB</td></tr><tr><td><b>A</b></td><td>0, A</td><td>A, AB</td></tr><tr><td><b>B</b></td><td>0, B</td><td>B, AB</td></tr><tr><td><b>AB</b></td><td>0, A, B, AB</td><td>AB</td></tr></table></div>' +
    '<p><b>Eritrocitai: 0 grupė tinka visiems. Plazma: AB grupė tinka visiems.</b> Visame kraujyje yra ir eritrocitų, ir plazmos, todėl 0 grupės visas kraujas kitos grupės recipientui saugus tik esant mažam anti-A ir anti-B titrui – todėl pirmenybė mažo titro 0 grupės donorams.</p>' +
    '<p class="muted">EldonCard rezultatų skaitymas – kontrolinio sąrašo B skyriuje.</p>'
  }
 ],
 kursoSaltiniai: [
  ['Kuopos transfuzijų kurso paskaita „Kraujas, šokas ir transfuzija: nuo fiziologijos iki vaikščiojančio kraujo banko“ (2026-11)', ''],
  ['JTS Damage Control Resuscitation CPG ID 18', 'https://jts.health.mil/index.cfm/PI_CPGs/cpgs'],
  ['TCCC CMC 11 modulis: Hemorrhagic Shock Fluid Resuscitation in TFC', 'https://tccc.org.ua/en/guide/module-11-hemorrhagic-shock-fluid-resuscitation-in-tactical-field-care-tfc-cmc'],
  ['JTS Whole Blood Transfusion CPG ID 21 (2018)', 'https://tccc.org.ua/files/downloads/whole-blood-transfusion-cpg-en.pdf']
 ],
 video: [
  ['Training video for warm, fresh, whole blood transfusion procedures (Steven Schauer, YouTube)', 'https://www.youtube.com/watch?v=5SP8yrdpMb8&t=1396s'],
  ['11.4 Donor Blood Collection (tccc.org.ua)', 'https://tccc.org.ua/en/guide/donor-blood-collection-cmc']
 ]
};
})();
