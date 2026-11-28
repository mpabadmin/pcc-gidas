'use strict';
// ───────── PCC gidas – ilgalaikės sužeistojo priežiūros lauke priedai (PC) ─────────
// Stebėjimo lapas (rodikliai, blogėjimo žymėjimas, tendencijos), skysčių balansas ir diurezė, vaistų ir veiksmų žurnalas su kartojimo priminimais,
// priežiūros grafikas (JTS CPG ID 70), paros priežiūros laikrodis (#/laikrodis), turniketų laikų langai (< 2 val., 2–6 val., > 6 val.), telekonsultacija (JTS CPG ID 94, PFC) ir ATMISTER,
// pasiruošimas evakuacijai, duomenų kopijavimas / įkėlimas. Paciento ekrano skiltys – per TCFG.hub (pacientas.js), priminimai – per TCFG.remHook (REM).
//
// Duomenys: TCFG.pre + 'pcc' = { [pid]: įrašas } – pid kaip MIST kortelės (PT). Sužeistojo tapatybė, mechanizmas, sužalojimai, alergijos, evakuacijos
// kategorija ir turniketai – MIST kortelėje (MC); svoris ir traumos laikas – paciento raktai (TCFG.pt 'svoris', 'laikai').
// Sinchronizavimas su MIST kortele: rodikliai → S dalis (c.vit); skysčiai (kristaloidai, kraujas) ir vaistai → C lentelė (src 'pcc:id');
// veiksmai → T pastabos; MIST kortelėje įvesti požymiai ir vaistai rodomi stebėjimo lape ir žurnale (pasvirai, be trynimo).
// Dozių kode nėra: vaistų pavadinimai ir greitosios dozės – iš duomenų (E.vaistai, E.qd).
const PC = (() => {
  const KEY = TCFG.pre + 'pcc', SKEY = TCFG.pre + 'pcc-nust', MK = TCFG.pre + 'mist';
  const MIN = 60e3, HR = 3600e3;

  // ───────── šaltiniai ─────────
  const SRC = {
    pcc: ['JTS CPG „Prolonged Casualty Care Guidelines“ (ID 91, 2021-12-21)', 'https://jts.health.mil/assets/docs/cpgs/prolonged_casualty_care_guidelines_21_dec_2021_id91.pdf'],
    nurse: ['JTS CPG „Nursing Interventions, Wound Care, and Splint Management in PCC“ (ID 70, 2025-07-08)', 'https://jts.health.mil/assets/docs/cpgs/Nursing_Interventions_PCC_08_July_2025_ID70_v1.1.pdf'],
    plan: ['JTS „PCC Nursing Care Plan“ (forma)', 'https://jts.health.mil/assets/docs/forms/PCC-Nursing-Care-Plan_fillable.pdf'],
    tele: ['JTS CPG „Telemedicine Guidance in the Deployed Setting“ (ID 94, 2023-09-19)', 'https://jts.health.mil/assets/docs/cpgs/Telemedicine_Deployed_Setting_19_Sep_2023_ID94_v1.2.pdf'],
    doc: ['PFC Documentation: Telemedical Consultation Guide, PFC Casualty Card v25 (2023)', 'https://prolongedfieldcare.org/wp-content/uploads/2023/07/PFC-Documentation-10-July-2023.pdf'],
    ua: ['TCCC (tccc.org.ua): PCC gairės, slauga, dokumentavimas', 'https://tccc.org.ua/en/guide/prolonged-casualty-care-guidelines-part-1-pcc']
  };
  const srcLine = (...keys) => '<p class="pcsrc">Šaltinis: ' + keys.map(k => `<a href="${SRC[k][1]}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a>`).join('; ') + '</p>';

  // ───────── pagalbinės ─────────
  const pad = n => String(n).padStart(2, '0');
  const dhm = t => { const d = new Date(t), n = new Date(); return (d.toDateString() === n.toDateString() ? '' : pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ') + hm(t); };
  const dur = ms => { const m = Math.max(0, Math.round(ms / MIN)); if (m < 60) return m + ' min'; const h = Math.floor(m / 60); return h + ' val.' + (m % 60 ? ' ' + (m % 60) + ' min' : ''); };
  const fmt1 = x => String(Math.round(x * 10) / 10).replace('.', ',');
  const fmt2 = x => String(Math.round(x * 100) / 100).replace('.', ',');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const now = () => Date.now();
  const ivlTxt = m => m >= 60 ? (m % 60 ? fmt1(m / 60) : m / 60) + ' val.' : m + ' min';
  const ch = (act, k, on, lb, ex) => `<button class="${on ? 'on' : ''}${ex ? ' ' + ex : ''}" data-act="${act}" data-k="${esc(k)}" aria-pressed="${!!on}">${esc(lb)}</button>`;
  const keepY = () => { const y = scrollY; render(); scrollTo(0, y); };
  const S = () => { const o = LS.get(SKEY, {}); return o && typeof o === 'object' ? o : {}; };

  // ───────── saugykla ─────────
  // crit – nenustatyta, kol vartotojas nepasirenka; priežiūros grafikas ir priminimai prasideda nuo pirmo įrašo (ar traumos laiko) – start
  const TC0 = () => ({ req: '', exam: '', res: '', rec: '', spec: '', cb: '' });
  const blank = () => ({ created: now(), start: 0, age: '', status: '', hist: '', crit: '', trend: '', burns: false, crush: false, tbi: false, eta: 0, vint: 60,
    vit: [], io: [], meds: [], care: {}, off: {}, evck: {}, tc: TC0(), tqx: {}, dev: {} });
  const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  function all() { return obj(LS.get(KEY, {})); }
  function norm(r) {
    const b = blank(), o = Object.assign(b, obj(r));
    o.dev = obj(r).dev === null || !('dev' in obj(r)) ? null : obj(o.dev); // null – senas įrašas (priemonės nepasirinktos – priminimai visiems punktams)
    ['vit', 'io', 'meds'].forEach(k => { o[k] = Array.isArray(o[k]) ? o[k].filter(x => x && typeof x === 'object' && +x.t > 0) : []; });
    ['care', 'off', 'evck', 'tqx'].forEach(k => { o[k] = obj(o[k]); });
    o.tc = Object.assign(TC0(), obj(o.tc));
    o.created = +o.created || now(); o.vint = +o.vint || 60; o.eta = +o.eta || 0; o.start = +o.start || 0;
    return o;
  }
  // įrašas sukuriamas (ir išsaugomas) pirmą kartą atvėrus pacientą – nuo to laiko skaičiuojamas priežiūros grafikas
  function ensure(pid) { const o = all(); if (o[pid]) return norm(o[pid]); const r = blank(); o[pid] = r; LS.set(KEY, o); return norm(r); }
  function upd(pid, fn) { const o = all(), r = norm(o[pid]); fn(r); o[pid] = r; LS.set(KEY, o); return r; }

  // ───────── dabartinis (ar nurodytas) sužeistasis ─────────
  function X(pid) {
    try { PT.sync(); } catch (e) { return null; }
    const L = PT.list(), p = pid ? L.pts.find(q => q.pid === pid) : L.pts[L.cur]; if (!p) return null;
    const c = p.card, la = obj(PT.get(p.pid, 'laikai')), kg = +PT.get(p.pid, 'svoris') || 0;
    ensure(p.pid); syncCard(p.pid, c);
    const tInj = +la.trauma || (MC.trTs ? MC.trTs(c) : 0) || 0, r = norm(all()[p.pid]);
    const x = { pid: p.pid, n: p.i + 1, tot: L.pts.length, label: p.label, c, r, kg, tInj, cur: p.i === L.cur };
    x.vits = allVits(x);
    return x;
  }
  // MIST kortelės keitimas (bet kuriam pacientui pagal pid)
  function mcCard(pid, fn) { const st = MC.state(), c = st.pts.find(p => p.pid === pid); if (!c) return false; fn(c); LS.set(MK, st); return true; }
  const laikai = pid => obj(PT.get(pid, 'laikai'));

  // ───────── gyvybiniai rodikliai ─────────
  // [raktas, pavadinimas, vienetai, min, max, dešimtainis]
  const VF = [['hr', 'Pulsas', '/min', 0, 250], ['sys', 'AKS s', 'mm Hg', 0, 300], ['dia', 'AKS d', 'mm Hg', 0, 200], ['rr', 'KD', '/min', 0, 70], ['spo2', 'SpO₂', '%', 0, 100], ['temp', 'T', '°C', 25, 43, 1], ['gcs', 'GKS', '', 3, 15]];
  const AVPU = [['A', 'budrus'], ['V', 'balsas'], ['P', 'skausmas'], ['U', 'nereaguoja']];
  const CRT = [['<2', '< 2 s'], ['2-3', '2–3 s'], ['>3', '> 3 s']];
  // tbi – galvos trauma: sAKS ≥ 110 mm Hg (turinys, JTS DCR), temperatūra 35,6–37,5 °C (JTS TBI PFC); kitaip – sAKS < 90 (tikslas ≈ 100, 90–110)
  const abn = (k, v, tbi) => {
    if (v === '' || v == null) return false;
    const n = +v;
    switch (k) {
      case 'hr': return n > 120 || n < 50;
      case 'sys': return tbi ? n < 110 : n < 90 || n > 180;
      case 'rr': return n > 29 || n < 10;
      case 'spo2': return n < 92; // PCC CPG: SpO₂ tikslas ≥ 92 %
      case 'temp': return tbi ? n < 35.6 || n > 37.5 : n < 36 || n > 38.5; // galvos trauma: 35,6–37,5 °C (JTS TBI PFC)
      case 'gcs': return n < 15;
      case 'pain': return n >= 7;
      case 'avpu': return v !== 'A';
      case 'crt': return v !== '<2';
      default: return false;
    }
  };
  const RANK = { avpu: { A: 0, V: 1, P: 2, U: 3 }, crt: { '<2': 0, '2-3': 1, '>3': 2 } };
  // ar b blogesnis už ankstesnį a: 'down' / 'up' / ''
  function worse(k, a, b) {
    if (a === '' || a == null || b === '' || b == null) return '';
    if (RANK[k]) return RANK[k][b] > RANK[k][a] ? 'down' : '';
    const x = +a, y = +b; if (isNaN(x) || isNaN(y)) return '';
    if (k === 'spo2' || k === 'gcs' || k === 'sys' || k === 'dia') return y < x ? 'down' : '';
    // pulsas ir KD: kilimas blogiau tik virš normos, kritimas – tik žemiau normos
    if (k === 'hr') return y > x && y > 100 ? 'up' : y < x && y < 60 ? 'down' : '';
    if (k === 'rr') return y > x && y > 20 ? 'up' : y < x && y < 12 ? 'down' : '';
    if (k === 'temp') return Math.abs(y - 37) > Math.abs(x - 37) + 0.05 ? (y < x ? 'down' : 'up') : '';
    return y > x ? 'up' : '';
  }
  const shockIdx = v => v.hr && v.sys ? Math.round(v.hr / v.sys * 10) / 10 : null;
  const mapOf = v => v.sys && v.dia ? Math.round((+v.sys + 2 * v.dia) / 3) : null;
  const has = v => v !== '' && v != null;
  const vitText = v => [v.avpu ? 'AVPU ' + v.avpu : '', has(v.gcs) ? 'GKS ' + v.gcs : '', has(v.hr) ? 'P ' + v.hr : '', has(v.sys) ? 'AKS ' + v.sys + (has(v.dia) ? '/' + v.dia : '') : '', has(v.rr) ? 'KD ' + v.rr : '', has(v.spo2) ? 'SpO₂ ' + v.spo2 + ' %' : '', has(v.temp) ? 'T ' + fmt1(v.temp) + ' °C' : '', v.crt ? 'kapil. prisipild. ' + v.crt.replace('-', '–') + ' s' : '', has(v.pain) ? 'skausmas ' + v.pain + '/10' : ''].filter(Boolean).join(', ');
  const num = s => { const m = /^\s*(\d{1,3})/.exec(String(s == null ? '' : s)); return m ? +m[1] : ''; };
  // v3.8: kortelės vaistų eilutės (DD1380 vaisto langas, gauti QR / ETC vaistų įrašai) → žurnalo įrašai su jų laiku, kad grafiko vaistams veiktų priminimai.
  // src – kortelės eilutės raktas (be dublikatų); eilutė iš kortelės pašalinta – pašalinamas ir įrašas. Skysčiai ir kraujas – ne (jie skysčių balanse).
  const rowKey = y => /^vz:/.test(String(y.src || '')) ? String(y.src) : 'mc:' + (+y.t || String(y.time || '')) + '|' + String(y.name || '').trim().toLowerCase();
  const cardDrugRows = c => (c.rows || []).filter(y => y && !/^pcc:/.test(String(y.src || '')) && y.g !== 'fl' && y.g !== 'bl' && drugOf(y.name) && (+y.t || PT.hmTs(y.time)));
  function syncCard(pid, c) {
    const o = all(); if (!o[pid] || !c) return;
    const r = norm(o[pid]), rows = cardDrugRows(c), keys = rows.map(rowKey); let ch = false;
    const n0 = r.meds.length; r.meds = r.meds.filter(m => !/^(mc|vz):/.test(String(m.src || '')) || keys.indexOf(m.src) >= 0); if (r.meds.length !== n0) ch = true;
    rows.forEach((y, i) => {
      if (r.meds.some(m => m.src === keys[i])) return;
      const v = drugOf(y.name), iv = ivlOf(v, String(y.route || ''));
      r.meds.push({ id: uid(), kind: 'med', name: String(y.name).trim(), dose: String(y.dose || '').trim(), route: String(y.route || '').trim(), ivl: iv >= 0 ? iv : 0, t: +y.t || PT.hmTs(y.time), note: '', src: keys[i] }); ch = true;
    });
    if (ch) { r.meds.sort((a, b) => a.t - b.t); o[pid] = r; LS.set(KEY, o); }
  }
  // Gauti kito gido (ETC) vaistų žymėjimo įrašai (QR „z“): kortelės eilutė src 'vz:id' (jei jos dar nėra) → syncCard sukuria žurnalo įrašą
  function importZ(pid, z) {
    if (!Array.isArray(z) || !z.length) return;
    mcCard(pid, c => {
      c.rows = Array.isArray(c.rows) ? c.rows : [];
      z.forEach(e => {
        if (!e || !e.id || !(+e.t > 0) || c.rows.some(y => y && y.src === 'vz:' + e.id)) return;
        const v = (E.vaistai || []).find(y => y.id === e.v), nm = String(e.n || (v ? dname(v) : e.v) || '').trim(); if (!nm) return;
        c.rows.push({ g: v ? (v.id === 'nacl-hipert' ? 'fl' : MGRP[v.grupe] || 'ot') : 'ot', name: nm, dose: [e.a, e.u].filter(Boolean).join(' '), route: String(e.r || ''), time: hm(+e.t), t: +e.t, src: 'vz:' + e.id });
      });
    });
    const x = X(pid); return x;
  }
  // MIST kortelėje įvesti požymiai (be atitikmens stebėjimo lape) – rodomi kaip „MIST“ stulpeliai
  function mistVits(x) {
    const own = {}; x.r.vit.forEach(v => { own[v.t] = 1; });
    const ownHm = {}; x.r.vit.forEach(v => { ownHm[hm(v.t)] = 1; });
    // tikslus laikas (t) – kai yra; senesni MIST įrašai be t – pagal HH:MM (paskutinė para)
    return (x.c.vit || []).filter(v => v && (+v.t > 0 ? !own[+v.t] : v.ts && !ownHm[v.ts] && PT.hmTs(v.ts))).map((v, i) => {
      const bp = String(v.bp || '').split('/');
      return { id: 'mc' + i, t: +v.t || PT.hmTs(v.ts), mc: 1, avpu: /^[AVPU]$/.test(v.av) ? v.av : '', hr: num(v.hr), sys: num(bp[0]), dia: num(bp[1]), rr: num(v.rr), spo2: num(v.spo2), gcs: /^\d+$/.test(v.gcs || '') ? +v.gcs : '', pain: /^\d+$/.test(String(v.pain)) ? +v.pain : '' };
    });
  }
  function allVits(x) { return x.r.vit.concat(mistVits(x)).sort((a, b) => a.t - b.t); }
  const lastV = (L, k) => { for (let i = L.length - 1; i >= 0; i--) { if (has(L[i][k])) return L[i][k]; } return ''; };
  const toMist = v => ({ ts: hm(v.t), t: v.t, av: v.avpu || '', hr: has(v.hr) ? String(v.hr) : '', rr: has(v.rr) ? String(v.rr) : '', bp: has(v.sys) ? v.sys + (has(v.dia) ? '/' + v.dia : '') : '', spo2: has(v.spo2) ? String(v.spo2) : '', gcs: has(v.gcs) ? String(v.gcs) : '', gcsD: '', pain: has(v.pain) ? String(v.pain) : '' });

  // ───────── skysčių balansas ─────────
  const IN_T = [['krist', 'Kristaloidai'], ['kraujas', 'Kraujas / produktai'], ['burna', 'Per burną'], ['kitas', 'Kita']];
  const OUT_T = [['slap', 'Šlapimas'], ['dren', 'Drenas'], ['vem', 'Vėmimas'], ['kraujn', 'Kraujo netekimas'], ['ism', 'Išmatos'], ['kitas', 'Kita']];
  const ioName = (k, t) => ((k === 'in' ? IN_T : OUT_T).find(x => x[0] === t) || [0, t])[1];
  function ioTot(r, from, to) {
    let i = 0, o = 0, u = 0;
    r.io.forEach(e => { if (e.t < from || e.t > to) return; if (e.k === 'in') i += +e.ml || 0; else { o += +e.ml || 0; if (e.type === 'slap') u += +e.ml || 0; } });
    return { in: i, out: o, net: i - o, u };
  }
  // Priežiūros pradžia: anksčiausias tikras įrašas (traumos laikas, rodikliai, skysčiai, vaistai, priežiūra, turniketas, pasirinkta būklė); 0 – dar nieko
  function careStart(x) { const ts = [x.r.start, x.tInj, ...x.vits.map(v => v.t), ...x.r.io.map(e => e.t), ...x.r.meds.map(m => m.t), ...Object.values(x.r.care), ...tqs(x).map(q => q.t)].filter(t => +t > 0); return ts.length ? Math.min(...ts) : 0; }
  // diurezė per paskutines h val. (jei priežiūra trumpesnė – per priežiūros laiką)
  function urine(x, h, t) {
    t = t || now();
    const start = careStart(x) || t, win = Math.max(MIN * 15, Math.min(h * HR, t - start));
    const ml = x.r.io.filter(e => e.k === 'out' && e.type === 'slap' && e.t >= t - win && e.t <= t).reduce((s, e) => s + (+e.ml || 0), 0);
    const hrs = win / HR, mlh = ml / hrs, kg = +x.kg || 0, mlkg = kg ? mlh / kg : null;
    // tikslai (turinys): įprastai > 0,5 ml/kg/val.; nudegimai – 30–50 ml/val.; suspaudimo sindromas – 100–200 ml/val.
    const mode = x.r.crush ? 'crush' : x.r.burns ? 'burns' : '', R = mode === 'crush' ? [100, 200] : mode === 'burns' ? [30, 50] : null;
    const st = R ? (mlh < R[0] ? 'lo' : mlh > R[1] ? 'hi' : 'ok') : mlkg == null ? '' : mlkg < 0.5 ? 'lo' : 'ok';
    return { ml, hrs, mlh: Math.round(mlh), mlkg: mlkg == null ? null : Math.round(mlkg * 100) / 100, st, mode, R };
  }

  // ───────── priežiūros grafikas (JTS CPG ID 70, B priedas) ─────────
  // [raktas, pavadinimas, intervalas val. nekritinei, kritinei (null – nereikia), pastaba, sąlyga]
  const CARE = [
    ['vit', 'Gyvybiniai rodikliai', null, null, 'Kritinė – kas 15–30 min; rimta – kas 4 val.; nekritinė – kas 12 val.'],
    ['mini', 'Mini vizitas', null, null, 'Kas valandą: stabilus? Gerėja ar blogėja? Turniketai, tvarsčiai, hipotermija, skausmas'],
    ['vart', 'Vartyti, patikrinti paminkštinimą (pakaušis, alkūnės, kulnai, kryžkaulis)', 2, 2, 'Kas 2 val.; kritinei ir be sąmonės – kas 1–2 val. (priminimas – kas 2 val.); ant kieto paviršiaus – kas 1 val.; galva pakelta ~30°'],
    ['burna', 'Burnos, nosies, lūpų priežiūra', 12, 4, 'Sąmoningas – valytis dantis kas 12 val.'],
    ['kos', 'Skatinti kosėti, giliai kvėpuoti', 1, null, 'Sąmoningam (AVPU – A); kitaip netaikoma', 'avpu'],
    ['vamz', 'Apžiūrėti vamzdelius, linijas, drenus', 4, 4, ''],
    ['plauti', 'Praplauti nenaudojamas IV linijas', 6, 6, 'Kas 4–8 val.'],
    ['itv', 'Įtvarai: distalinis pulsas, oda, skausmas', 6, 2, 'Kas 6 val.; be sąmonės ar kritinei – kas 2 val. Kompartmento sindromas – didėjantis skausmas, skausmas pasyviai judinant'],
    ['zaiz', 'Žaizdos ir tvarsčiai', 24, 12, 'Keisti ar sutvirtinti pagal poreikį'],
    ['kat', 'Šlapimo kateterio priežiūra, maišas žemiau šlapimo pūslės', 24, 24, ''],
    ['val', 'Maitinimas, gėrimas', 5, null, 'Kas 4–6 val.; sąmoningam (AVPU – A) – ~100–125 ml/val. per burną; kitaip netaikoma', 'avpu'],
    ['jud', 'Sąnarių judesiai, kojų masažas', 8, 8, ''],
    ['oda', 'Nuprausti, nusausinti odą', 24, 24, ''],
    ['neuro', 'Neurologinė apžiūra ir vyzdžiai (galvos trauma)', 1, 1, 'Ne rečiau kaip kas valandą', 'tbi'],
    ['sild', 'Pakeisti šildančią antklodę (Ready-Heat)', 10, 10, 'Po > 10 val.', 'heat']
  ];
  const CRIT = [['crit', 'Kritinė'], ['ser', 'Rimta'], ['non', 'Nekritinė']];
  const TREND = [['geryn', 'Gerėja'], ['stab', 'Stabili'], ['blog', 'Blogėja']];
  const VINT = [[15, '15 min'], [30, '30 min'], [60, '1 val.'], [240, '4 val.'], [720, '12 val.']];
  const shortNm = nm => nm.split(':')[0].split(',')[0].replace(/ \(.*\)$/, '');
  // Uždėtos priemonės: šių punktų priminimai – tik pažymėjus priemonę (r.dev[raktas] = pažymėjimo laikas)
  const DEV = [['iv', 'IV / IO linija', ['plauti', 'vamz']], ['tube', 'Vamzdelis, drenas, NGV', ['vamz']], ['itv', 'Įtvaras', ['itv']], ['kat', 'Šlapimo kateteris', ['kat']]];
  const INTDEV = { 'Šlapimo kateteris': 'kat', 'IV / IO prieiga': 'iv', 'Įtvaras': 'itv', 'Pleuros drenas': 'tube', 'Intubacija': 'tube', 'Krikotiroidotomija': 'tube' };
  // -1 – ne priemonės punktas; 0 – priemonė nepažymėta; 1 – senas įrašas; kitaip – anksčiausias pažymėjimo laikas
  function devT(r, k) { const g = DEV.filter(d => d[2].indexOf(k) >= 0); if (!g.length) return -1; if (!r.dev) return 1; const ts = g.map(d => +r.dev[d[0]] || 0).filter(Boolean); return ts.length ? Math.min(...ts) : 0; }
  function careIvl(r, c) { if (c[0] === 'vit') return +r.vint || 60; if (c[0] === 'mini') return 60; const h = r.crit === 'crit' ? c[3] : c[2]; return h ? h * 60 : 0; } // mini vizitas – kas valandą (v-kasval)
  function careOn(r, c) {
    if (r.off[c[0]]) return false;
    if (devT(r, c[0]) === 0) return false;
    if (c[5] === 'tbi' && !r.tbi) return false;
    if (c[5] === 'heat' && !r.care.sild) return false; // tik kai pažymėta, kad uždėta
    return careIvl(r, c) > 0;
  }
  function lastDone(x, k) { if (k === 'vit') { const v = x.vits[x.vits.length - 1]; return v ? v.t : 0; } return +x.r.care[k] || 0; }
  // { k, nm, note, ivl, last, due, st: 'ok' | 'soon' | 'due' | 'over' }
  function careState(x, t) {
    t = t || now();
    const s0 = careStart(x);
    const av = lastV(x.vits, 'avpu'), noA = !!av && av !== 'A'; // v3.8: kosėjimas ir maitinimas – tik sąmoningam (paskutinis AVPU – A)
    return CARE.filter(c => careOn(x.r, c)).map(c => {
      const ivl = careIvl(x.r, c), last = lastDone(x, c[0]), dt = devT(x.r, c[0]), base = last || (s0 ? Math.max(s0, dt > 1 ? dt : 0) : 0), due = base ? base + ivl * MIN : 0, left = due - t;
      const st = c[5] === 'avpu' && noA ? 'na' : !base ? 'idle' : left > 15 * MIN ? 'ok' : left > 0 ? 'soon' : left > -Math.max(15 * MIN, ivl * MIN * 0.25) ? 'due' : 'over';
      return { k: c[0], nm: c[1], note: c[4], ivl, last, due: st === 'na' ? 0 : due, st };
    });
  }
  // vaistai: kitos dozės laikas (paskutinis to vaisto įrašas su kartojimo intervalu)
  function medState(x, t) {
    t = t || now();
    const latest = {};
    x.r.meds.forEach(m => { if (m.kind === 'med') { const k = String(m.name).toLowerCase(); if (!latest[k] || latest[k].t < m.t) latest[k] = m; } });
    return Object.values(latest).filter(m => +m.ivl > 0).map(m => { const due = m.t + m.ivl * MIN, left = due - t;
      if (prnOf(m.name)) return { m, due, prn: 1, st: left > 0 ? 'ok' : 'prn' }; // pagal poreikį: intervalas – mažiausias, ne grafikas (nevėluoja, neskaičiuojama)
      return { m, due, st: left > 15 * MIN ? 'ok' : left > 0 ? 'soon' : left > -15 * MIN ? 'due' : 'over' }; });
  }
  // Vaistai pagal poreikį (v3.8): tik kurių dozėje – „pagal poreikį“, arba opioidai, ketaminas, benzodiazepinai, naloksonas, ondansetronas.
  // Paracetamolis (kas 8 val.) ir meloksikamas (kartą per parą) – pagal grafiką: priminimai ir laikrodžio žiedas.
  const PRN = ['ketaminas', 'esketaminas', 'fentanilis', 'morfinas', 'midazolamas', 'naloksonas', 'ondansetronas'];
  function prnOf(nm) { const v = drugOf(nm); return !!v && (PRN.indexOf(v.id) >= 0 || (v.dozes || []).some(d => /pagal poreikį/i.test((d.k || '') + ' ' + (d.d || '') + ' ' + (d.p || '')))); }

  // ───────── turniketai (PCC CPG ID 91): MIST kortelės galūnių turniketai + konversijos laikas ─────────
  // < 2 val. – konvertuoti kuo greičiau; 2–6 val. – konversijos langas (apmokytas medikas); > 6 val. – nenuimti iki chirurginės pagalbos
  function tqs(x) {
    const out = [];
    MC.TQ.forEach(([k, lt]) => {
      const q = (x.c.tq || {})[k]; if (!q || !q.on) return;
      const e = x.r.tqx[k] && x.r.tqx[k].tm === q.tm ? x.r.tqx[k] : null; // konversija – PCC įraše (tos pačios uždėjimo laiko žymos)
      const t = +q.t || (e && +e.ts) || PT.hmTs(q.tm) || 0;
      out.push({ k, limb: lt, tm: q.tm, t, conv: e ? +e.conv || 0 : 0 });
    });
    return out;
  }
  const tqState = (q, t) => { if (q.conv) return 'conv'; if (!q.t) return 'early'; const h = ((t || now()) - q.t) / HR; return h < 2 ? 'early' : h < 6 ? 'win' : 'late'; };
  const tqTxt = q => { const s = tqState(q); return s === 'conv' ? 'konvertuotas ' + hm(q.conv) : s === 'early' ? 'konversija iki ' + (q.t ? hm(q.t + 2 * HR) : '2 val.') : s === 'win' ? 'konversijos langas 2–6 val.' : 'NENUIMTI – > 6 val.'; };
  function laikaiTurn(pid) { // turniketo laikmatis – anksčiausias uždėtas (dabartiniam pacientui)
    const L = PT.list(); if ((L.pts[L.cur] || {}).pid !== pid) return;
    const x = X(pid), T = laikai(pid), on = tqs(x).filter(q => q.t);
    if (on.length) T.turn = Math.min(...on.map(q => q.t)); else if ((x.c.tx || []).indexOf('tqj') < 0) delete T.turn;
    LS.set(TCFG.laikai, T);
  }

  // ───────── priminimai (REM kabliukas): priežiūra, rodikliai, vaistai, turniketų langai ─────────
  // Viena eilučių sąrašo funkcija (remList) – juostos (REM), „Priminimai“ puslapis ir ženkliukas skaičiuoja tą patį.
  // v3.8: rodikliai ir mini vizitas, kai abu tą pačią valandą – viena eilutė; atidėjimas – kiekvienam darbui atskirai (grupės raktas keičiasi, atidėjimas lieka).
  const ZK = TCFG.pre + 'rem-z';
  const snzd = (k, t) => +obj(LS.get(ZK, {}))[k] > (t || now());
  function remList(x, t) {
    t = t || now();
    const P = x.pid, cs = careState(x, t), due = cs.filter(c => c.st === 'due' || c.st === 'over'), out = [];
    tqs(x).forEach(q => {
      if (q.conv || !q.t) return;
      const el = t - q.t, left2 = q.t + 2 * HR - t, k0 = 'ptq:' + P + ':' + q.k + ':' + q.t;
      const add = (sfx, lvl, title, sub) => { if (!snzd(k0 + sfx, t)) out.push({ key: k0 + sfx, kind: 'tq', lvl, title, sub, go: '#/turniketai', q }); };
      if (el >= 6 * HR) add(':6', 'r', 'Turniketas > 6 val. – nenuimti', q.limb + ' · uždėtas ' + dhm(q.t));
      else if (el >= 2 * HR) add(':2', 'a', 'Turniketas – konversijos langas 2–6 val.', q.limb + ' · ' + dur(el) + ' · iki 6 val. liko ' + dur(q.t + 6 * HR - t));
      else if (left2 <= 15 * MIN) add(':1', 'a', 'Turniketas – 2 val. riba', q.limb + ' · liko ' + dur(left2));
    });
    const v = due.find(c => c.k === 'vit'), mi = due.find(c => c.k === 'mini' && !snzd('pcare:' + P + ':mini', t));
    const vOn = v && !snzd('pvit:' + P + ':' + v.due, t), merge = !!(vOn && mi && Math.abs(mi.due - v.due) < HR);
    if (vOn) out.push({ key: 'pvit:' + P + ':' + v.due + (merge ? ':mini' : ''), kind: 'vit', lvl: v.st === 'over' || (merge && mi.st === 'over') ? 'r' : 'a', c: v, mini: merge ? mi : null,
      title: merge ? 'Rodikliai ir mini vizitas' : 'Gyvybiniai rodikliai', sub: (v.last ? 'paskutiniai ' + dhm(v.last) + ' · ' : '') + 'kas ' + ivlTxt(v.ivl), go: '#/pacientas?t=rod&sh=' + (merge ? 'pvm' : 'pv') });
    const o = due.filter(c => c.k !== 'vit' && !(merge && c.k === 'mini') && !snzd('pcare:' + P + ':' + c.k, t));
    if (o.length) out.push({ key: 'pcare:' + P + ':' + o.map(c => c.k).sort().join(','), kind: 'care', cs: o, lvl: o.some(c => c.st === 'over') ? 'r' : 'a',
      title: 'Priežiūra – ' + plural(o.length, ['darbas', 'darbai', 'darbų']), sub: o.slice(0, 3).map(c => shortNm(c.nm)).join(', ') + (o.length > 3 ? '…' : ''), go: '#/pacientas?t=prz' });
    medState(x, t).forEach(m => {
      if (m.st !== 'due' && m.st !== 'over') return;
      const key = 'pmed:' + P + ':' + m.m.name + ':' + m.due; if (snzd(key, t)) return;
      out.push({ key, kind: 'med', m, lvl: m.st === 'over' ? 'r' : 'a', title: m.m.name + ' – kita dozė', sub: 'paskutinė ' + dhm(m.m.t) + ' · kas ' + ivlTxt(m.m.ivl), go: '#/pacientas?t=vst' });
    });
    return out;
  }
  function remHook(p, push, t) {
    const x = X(p.pid); if (!x) return;
    remList(x, t).forEach(r => push(r.key, r.lvl, r.title, r.sub, r.go));
  }
  // Atidėjimas: grupės raktas → kiekvieno darbo raktai (REM.snooze per TCFG.remSnz)
  function remSnz(k) {
    k = String(k || ''); let m = /^pvit:([^:]+):(\d+):mini$/.exec(k); if (m) return [k, 'pvit:' + m[1] + ':' + m[2], 'pcare:' + m[1] + ':mini'];
    m = /^pcare:([^:]+):(.+)$/.exec(k); if (m) return [k].concat(m[2].split(',').map(q => 'pcare:' + m[1] + ':' + q));
    return [k];
  }
  // ✓ Visi vėluojantys priežiūros darbai (be rodiklių – juos reikia išmatuoti); atšaukiama
  function dueCare(x, t) { return careState(x, t).filter(c => c.k !== 'vit' && (c.st === 'due' || c.st === 'over')); }
  function allDone(pid, ks) {
    const x = X(pid); if (!x) return;
    ks = (ks || dueCare(x).map(c => c.k)).filter(k => k !== 'vit' && CARE.some(c => c[0] === k)); if (!ks.length) return toast('Vėluojančių priežiūros darbų nėra');
    const prev = {}, t = now(); ks.forEach(k => { prev[k] = x.r.care[k]; });
    upd(pid, r => { ks.forEach(k => { r.care[k] = t; }); });
    if (navigator.vibrate) navigator.vibrate(20);
    keepY(); nav();
    toastAct('Atlikta ' + hm(t) + ': ' + plural(ks.length, ['darbas', 'darbai', 'darbų']), 'Atšaukti', () => { upd(pid, r => { ks.forEach(k => { if (prev[k]) r.care[k] = prev[k]; else delete r.care[k]; }); }); keepY(); nav(); });
  }
  const allBtn = (x, n) => n >= 2 ? `<button class="btn pcall" data-act="pc-alldone" data-p="${esc(x.pid)}">✓ Visi vėluojantys priežiūros darbai (${n})</button>` : '';
  const isPcc = k => /^p(vit|care|med|tq):/.test(String(k || ''));
  const remAll = only => { try { return REM.items(only); } catch (e) { return []; } };
  const CLOCK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/></svg>';
  const remRow = x => REM.row(x); // ✓ – atlikta (remDone), „Atidėti 15 min“ – atskirai
  // Juostos ✓ = atlikta (kaip „Priminimai“ puslapyje): priežiūra – įrašoma (keli darbai – visi, su „Atšaukti“), rodikliai – matavimo langas
  // (kartu su mini vizitu – jis pažymimas įrašius), vaistas – to vaisto langas, turniketas – turniketų puslapis. true – apdorota (nepaslepiama).
  function remDone(key) {
    const m = /^p(vit|care|med|tq):([^:]+):(.*)$/.exec(String(key || '')); if (!m) return false;
    const [, typ, pid, rest] = m, x = X(pid); if (!x) return false;
    PT.selectPid(pid);
    if (typ === 'vit') { open({ kind: 'vit', pid, v: {}, fk: 'hr', bpd: 0, mini: /:mini$/.test(rest) }); return true; }
    if (typ === 'med') {
      const nm = rest.replace(/:\d+$/, '').toLowerCase(), md = x.r.meds.filter(y => y.kind === 'med' && String(y.name).toLowerCase() === nm).sort((a, b) => b.t - a.t)[0];
      if (md) open({ kind: 'med', pid, mk: 'med', name: md.name, dose: md.dose, route: md.route, ivl: md.ivl, note: '' }); else location.hash = '#/pacientas?t=vst';
      return true;
    }
    if (typ === 'care') {
      const ks = rest.split(',').filter(k => CARE.some(c => c[0] === k));
      if (ks.length === 1) { upd(pid, r => { r.care[ks[0]] = now(); }); toast('Atlikta ' + hm(now())); if (navigator.vibrate) navigator.vibrate(20); return true; }
      allDone(pid, ks); return true;
    }
    location.hash = '#/turniketai'; return true;
  }
  // Pradžios ekranui: iki 2 priminimų – visi, daugiau – viena suvestinė juosta į „Priminimai“
  function homeBanner() {
    const it = remAll(); if (!it.length) return '';
    if (it.length <= 2) return REM.banners();
    const R = remRows(), lv = R.red ? 'r' : 'a';
    return `<a class="rem rem-${lv}" href="#/priminimai">${CLOCK}<div class="remt"><b>${plural(R.n, ['priminimas', 'priminimai', 'priminimų'])}</b><small>${esc(it.slice(0, 2).map(x => x.title).join(' · '))}…</small></div><span class="remb" style="display:flex;align-items:center">Visi ›</span></a>`;
  }
  // Priminimų eilutės (tos pačios – puslapyje „Priminimai“ ir ženkliuke): kiti REM priminimai + kiekvieno sužeistojo remList eilutės;
  // priežiūros grupė puslapyje išskleidžiama po vieną darbą (✓ kiekvienam), todėl n = puslapio eilučių skaičius. Atidėti – neskaičiuojami.
  function remRows(only) {
    const L = PT.list(), other = remAll(only).filter(y => !isPcc(y.key)), pts = [];
    L.pts.forEach(p => {
      if (only && p.pid !== only) return;
      const x = X(p.pid); if (!x) return;
      const RL = remList(x), cs = careState(x), ms = medState(x);
      const rows = []; RL.forEach(r => { if (r.kind === 'care') r.cs.slice().sort((a, b) => a.due - b.due).forEach(c => rows.push({ kind: 'care1', c, lvl: c.st === 'over' ? 'r' : 'a' })); else rows.push(r); });
      pts.push({ x, rows, care: RL.filter(r => r.kind === 'care').reduce((a, r) => a + r.cs.length, 0) + RL.filter(r => r.mini).length,
        soon: cs.filter(c => c.st === 'soon').map(c => [c.nm, c.due]).concat(ms.filter(m => m.st === 'soon').map(m => [m.m.name, m.due])) });
    });
    const n = other.length + pts.reduce((a, q) => a + q.rows.length, 0);
    const red = other.some(y => y.lvl === 'r') || pts.some(q => q.rows.some(r => r.lvl === 'r'));
    return { other, pts, n, red };
  }
  const remCount = () => { try { return remRows().n; } catch (e) { return 0; } };
  // Apatinės navigacijos „Priminimai“ ženkliukas – tiek pat, kiek eilučių „Priminimai“ puslapyje
  function nav() {
    const a = document.querySelector('#nav a[data-s="priminimai"]'); if (!a) return;
    const R = remRows(), b = a.querySelector('.nbdg'); if (!b) return;
    b.textContent = R.n ? String(R.n) : ''; b.classList.toggle('red', R.red); b.classList.toggle('due', R.n > 0);
    a.setAttribute('aria-label', 'Priminimai' + (R.n ? ', ' + R.n : ''));
  }
  const barExtra = hx => { const n = remRows(hx.p.pid).n; return n ? `<small class="hbbad">⚠ ${n}</small>` : ''; };

  // ───────── eilutės ─────────
  function stTxt(st, due) { return st === 'na' ? 'netaikoma – sąmonė' : st === 'idle' ? '—' : st === 'over' ? 'vėluoja ' + dur(now() - due) : st === 'due' ? 'dabar' : st === 'soon' ? 'po ' + dur(due - now()) : dhm(due); }
  const cls = st => st === 'over' ? 'over' : st === 'due' ? 'due' : '';
  function careRow(x, c, mini) {
    const vit = c.k === 'vit', st = mini && mini.st === 'over' ? 'over' : c.st; // mini – rodikliai ir mini vizitas viena eilute (v3.8)
    return `<div class="pcli ${cls(st)}${c.st === 'na' ? ' na' : ''}"><div class="x">${esc(mini ? 'Gyvybiniai rodikliai ir mini vizitas' : c.nm)}<small>kas ${ivlTxt(c.ivl)}${c.last ? ' · atlikta ' + dhm(c.last) : ''}</small></div><span class="st">${stTxt(st, mini ? Math.min(c.due, mini.due) : c.due)}</span>` +
      `<button class="ok" data-act="${vit ? 'pc-vit' : 'pc-care'}" data-k="${c.k}" data-p="${esc(x.pid)}"${mini ? ' data-mini="1"' : ''} aria-label="${vit ? 'Matuoti' : 'Atlikta dabar'}">${vit ? '+' : '✓'}</button></div>`;
  }
  function medRow(x, m) {
    return `<div class="pcli ${m.prn ? '' : cls(m.st)}"><div class="x">${esc(m.m.name)}<small>${esc([m.m.dose, m.m.route].filter(Boolean).join(' ') + (m.prn ? ' · ne dažniau kaip kas ' : ' · kas ') + ivlTxt(m.m.ivl) + ' · paskutinė ' + dhm(m.m.t))}</small></div><span class="st">${m.prn ? (m.due > now() ? 'galima kartoti nuo ' + dhm(m.due) : 'galima kartoti dabar') : stTxt(m.st, m.due)}</span><button class="ok" data-act="pc-again" data-k="${esc(m.m.id)}" data-p="${esc(x.pid)}" aria-label="Suleista dabar">✓</button></div>`;
  }
  // Apžvalgai: tik artėjantys (vėluojantys – juostose viršuje, v3.8 – be dubliavimo)
  function dueList(x, n) {
    const a = careState(x).filter(c => c.st === 'soon').map(c => ({ due: c.due, h: careRow(x, c) })).concat(medState(x).filter(m => !m.prn && m.st === 'soon').map(m => ({ due: m.due, h: medRow(x, m) })));
    return a.sort((p, q) => p.due - q.due).slice(0, n || 99).map(o => o.h).join('');
  }

  // ───────── tendencijos ir stebėjimo lapas ─────────
  const SPK = [['hr', 'Pulsas'], ['sys', 'AKS s'], ['rr', 'KD'], ['spo2', 'SpO₂'], ['temp', 'T °C'], ['gcs', 'GKS'], ['pain', 'Skausmas']];
  function spark(vals) {
    const pts = vals.slice(-12); if (pts.length < 2) return '';
    const xs = pts.map(v => v[0]), ys = pts.map(v => +v[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const Xf = q => x1 === x0 ? 50 : (q - x0) / (x1 - x0) * 96 + 2, Yf = q => y1 === y0 ? 15 : 28 - (q - y0) / (y1 - y0) * 26, last = pts[pts.length - 1];
    return `<svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts.map(v => Xf(v[0]).toFixed(1) + ',' + Yf(+v[1]).toFixed(1)).join(' ')}"/><circle cx="${Xf(last[0]).toFixed(1)}" cy="${Yf(+last[1]).toFixed(1)}" r="2.2"/></svg>`;
  }
  function sparks(L, tbi) {
    return '<div class="pcspk">' + SPK.map(([k, nm]) => {
      const vals = L.filter(v => has(v[k])).map(v => [v.t, v[k]]); if (!vals.length) return '';
      const l = vals[vals.length - 1][1], prev = vals.length > 1 ? vals[vals.length - 2][1] : null, w = prev != null && worse(k, prev, l);
      const show = k === 'sys' ? l + (has(lastV(L, 'dia')) ? '/' + lastV(L, 'dia') : '') : k === 'temp' ? fmt1(l) : l;
      return `<div><small>${nm}</small><b class="${abn(k, l, tbi) ? 'ab' : ''}">${esc(show)}${w ? (w === 'up' ? ' ▲' : ' ▼') : ''}</b>${spark(vals)}</div>`;
    }).join('') + (lastV(L, 'avpu') ? `<div><small>AVPU${lastV(L, 'crt') ? ' · kapil. prisipild.' : ''}</small><b class="${abn('avpu', lastV(L, 'avpu')) ? 'ab' : ''}">${esc(lastV(L, 'avpu'))}${lastV(L, 'crt') ? ' · ' + esc(lastV(L, 'crt').replace('-', '–')) : ''}</b></div>` : '') + '</div>';
  }
  const VROWS = [['avpu', 'AVPU'], ['gcs', 'GKS'], ['hr', 'Pulsas'], ['sys', 'AKS s'], ['dia', 'AKS d'], ['rr', 'KD'], ['spo2', 'SpO₂'], ['temp', 'T'], ['crt', 'Kapil. prisipild.'], ['pain', 'Skausmas']];
  function vitTable(L0, tbi) {
    const L = L0.slice(-12), cols = L, rows = VROWS.filter(([k]) => L.some(v => has(v[k]))); // seniausias kairėje, naujausias dešinėje (kaip tendencijų kreivės)
    const day = t => new Date(t).toDateString() === new Date().toDateString() ? '' : pad(new Date(t).getMonth() + 1) + '-' + pad(new Date(t).getDate()) + '<br>';
    let h = '<div class="pcvt"><table><thead><tr><th></th>' + cols.map(v => `<th>${day(v.t)}${hm(v.t)}${v.mc ? '<br>MIST' : ''}</th>`).join('') + '</tr></thead><tbody>';
    rows.forEach(([k, nm]) => {
      h += `<tr><td class="t">${nm}</td>` + cols.map((v, idx) => {
        let prev = null; for (let i = idx - 1; i >= 0; i--) { if (has(L[i][k])) { prev = L[i][k]; break; } }
        const val = v[k]; if (!has(val)) return '<td class="nil">·</td>';
        const w = prev != null ? worse(k, prev, val) : '';
        return `<td class="${abn(k, val, tbi) ? 'ab' : ''}${w ? ' wr' + (w === 'up' ? ' up' : '') : ''}${v.mc ? ' mc' : ''}"${w ? ' title="blogiau nei ankstesnis"' : ''}>${esc(k === 'temp' ? fmt1(val) : k === 'crt' ? String(val).replace('-', '–') : val)}</td>`;
      }).join('') + '</tr>';
    });
    h += '<tr><td class="t"></td>' + cols.map(v => v.mc ? '<td class="t"></td>' : `<td class="t"><button class="del" data-act="pc-vdel" data-k="${esc(v.id)}" aria-label="Ištrinti matavimą ${hm(v.t)}">×</button></td>`).join('') + '</tr>';
    return h + '</tbody></table></div><p class="muted">Naujausias – dešinėje. Rėmelis ir ▲▼ – blogiau nei ankstesnis' + (L.some(v => v.mc) ? '; MIST – įvesta kortelėje' : '') + '.</p>';
  }
  function uoBox(x, U, w) {
    // v3.8: šlapimo įrašų nėra – neutraliai „nematuota“ (ne raudonai „mažiau nei tikslas“)
    if (!x.r.io.some(e => e.k === 'out' && e.type === 'slap')) return '<div class="pcuo nm"><b>Diurezė nematuota</b><small>Šlapimo kiekis dar neįrašytas' + (U.R ? ' · tikslas ' + U.R[0] + '–' + U.R[1] + ' ml/val.' : x.kg ? ' · tikslas > 0,5 ml/kg/val.' : '') + '</small><button class="btn sm" data-act="pc-io" data-k="out">+ Išskirta</button></div>';
    const base = `${U.mlh} ml/val. · ${U.ml} ml per ${fmt1(U.hrs)} val.`;
    const msg = U.st === 'lo' ? 'Mažiau nei tikslas – vertinkite perfuziją, skysčius, kateterį' : U.st === 'hi' ? 'Daugiau nei tikslas – mažinkite skysčių greitį' : 'Tikslas pasiektas';
    if (U.R) return `<div class="pcuo ${U.st}"><b>${U.mlh} ml/val.</b><span>${U.ml} ml per ${fmt1(U.hrs)} val. · tikslas ${U.R[0]}–${U.R[1]} ml/val. (${U.mode === 'crush' ? 'suspaudimo sindromas' : 'nudegimai'})</span><small>${msg}</small></div>`;
    if (!x.kg) return `<div class="pcuo"><span>Šlapimas: ${base}</span><small>Įveskite svorį – bus skaičiuojama ml/kg/val.</small><button class="btn sm" data-act="pc-kg">Svoris</button></div>`;
    return `<div class="pcuo ${U.st}"><b>${fmt2(U.mlkg)} ml/kg/val.</b><span>${base} · ${x.kg} kg · tikslas > 0,5</span><small>${msg}</small></div>`;
  }
  function tqBlock(x, full) {
    const L = tqs(x), tj = (x.c.tx || []).indexOf('tqj') >= 0;
    let h = '';
    if (L.length || tj) h += '<div class="pcl">' + L.map(q => {
      const s = tqState(q);
      return `<div class="pcli ${s === 'late' ? 'over' : s === 'win' ? 'due' : s === 'conv' ? 'conv' : ''}"><div class="x">${esc(q.limb)} · ${q.t ? dhm(q.t) : esc(q.tm || '—')}<small>${q.t ? dur((q.conv || now()) - q.t) + ' · ' : ''}${tqTxt(q)}</small></div>` +
        (full && s !== 'conv' ? `<button class="btn sm" data-act="pc-tqconv" data-k="${q.k}">Konvertuotas</button>` : '') + (full ? `<button class="del" data-act="pc-tqdel" data-k="${q.k}" aria-label="Pašalinti turniketą">×</button>` : '') + '</div>';
    }).join('') + (tj ? '<div class="pcli"><div class="x">Jungties turniketas<small>pažymėta nukentėjusiojo kortelėje</small></div></div>' : '') + '</div>';
    if (!full) return h + row('#/turniketai', 'Turniketai', L.length ? 'Konversija, laikai' : 'Neuždėti · + uždėti');
    // vienintelė turniketų įvedimo vieta: galūnė → laikas (MIST turniketo langas)
    const free = MC.TQ.filter(([k]) => !((x.c.tq || {})[k] || {}).on);
    if (!L.length && !tj) h += '<p class="muted">Turniketų nėra.</p>';
    if (free.length) h += '<div class="opts pctq">' + free.map(([k, lt]) => `<button data-act="pc-tqadd" data-k="${k}">+ ${esc(lt)}</button>`).join('') + '</div>';
    h += '<p class="muted">Konversija – kuo greičiau, kai leidžia situacija ir yra kraujavimo kontrolės priemonė; 2–6 val. – tik apmokytas medikas, stebint kraujavimą; > 6 val. – nenuimti iki chirurginės pagalbos.</p>' + srcLine('pcc');
    return h;
  }

  // ───────── vaistų ir veiksmų žurnalas ─────────
  const MIVL = [[0, 'Nekartoti'], [30, '30 min'], [60, '1 val.'], [240, '4 val.'], [360, '6 val.'], [480, '8 val.'], [720, '12 val.'], [1440, '24 val.']];
  const ROUTES = ['IV', 'IO', 'IM', 'PO', 'IN', 'Kita'];
  const INTS = ['Turniketo konversija', 'Šlapimo kateteris', 'Pleuros drenas', 'Pirštinė torakostomija', 'Intubacija', 'Krikotiroidotomija', 'Kraujo perpylimas', 'IV / IO prieiga', 'Tvarsčio keitimas', 'Žaizdos plovimas', 'Įtvaras', 'Šildymas'];
  const dname = v => v.id === 'txa' ? 'TXA' : String(v.name || v.id).replace(/ \(.*\)$/, '');
  const drugOf = nm => { nm = String(nm || '').trim().toLowerCase(); return nm ? (E.vaistai || []).find(v => [v.id, v.name, dname(v)].concat(((TCFG.qd || {})[v.id] || []).map(q => q[4])).some(s => String(s || '').toLowerCase() === nm)) : null; }; // + greitųjų dozių įrašo pavadinimai (kalcio chloridas)
  const MGRP = { skausmas: 'an', antibiotikai: 'ab' };
  // Kartojimo intervalas iš gido dozių teksto („kas 8 val.“, „kas 30 min“, „kartą per parą“) – tik jei sutampa su pasirinkimu; kitaip nekeičiama
  function ivlOf(v, r) {
    const L = (v.dozes || []).map(d => (d.k || '') + ' ' + (d.d || '') + ' ' + (d.p || '')), pick = r ? L.filter(t => t.indexOf(r) >= 0) : [];
    for (const t of pick.concat(L)) {
      const m = t.match(/kas\s+(\d+)(?:\s*[–-]\s*\d+)?\s*(min|val)/i);
      const mins = m ? +m[1] * (/val/i.test(m[2]) ? 60 : 1) : /kartą per parą/i.test(t) ? 1440 : 0;
      if (mins) return MIVL.some(x => x[0] === mins) ? mins : -1;
    }
    return -1;
  }
  // Būdas pagal gido dozių eilutes (pirmas paminėtas): IV, IO, IM, PO (per burną), IN, ODT
  function routeOf(v) {
    const q = ((TCFG.qd || {})[v.id] || [])[0]; if (q) return q[0] === 'ODT' ? 'PO' : q[0];
    const t = (v.dozes || []).map(d => (d.k || '') + ' ' + (d.d || '')).join(' ');
    const m = [['IV', /\bIV\b/], ['IO', /\bIO\b/], ['IM', /\bIM\b/], ['PO', /burn|\bPO\b|ODT/i], ['IN', /\bIN\b|nos/i]].map(([r, re]) => [r, t.search(re)]).filter(z => z[1] >= 0).sort((a, b) => a[1] - b[1])[0];
    return m ? m[0] : '';
  }
  const autoIvl = s => { const v = drugOf(s.name), i = v ? ivlOf(v, s.route) : -1; if (i >= 0) s.ivl = i; };
  // MIST kortelės C lentelės eilutės, įvestos ne per žurnalą (pvz. MIST vaisto langu)
  const mistRows = x => { const L = x.r.meds.map(m => m.src).filter(Boolean); return (x.c.rows || []).filter(r => r && !/^pcc:/.test(String(r.src || '')) && [r.name, r.dose].some(s => String(s || '').trim()) && L.indexOf(rowKey(r)) < 0); }; // susieti su žurnalu – rodomi kaip žurnalo įrašai
  function journal(x) {
    const own = x.r.meds.map(m => ({ t: m.t, h: `<div class="pcli"><span class="tm">${dhm(m.t)}</span><div class="x">${m.kind === 'int' ? '✚ ' : ''}${esc(m.name)}<small>${esc([m.dose, m.route, m.ivl ? 'kas ' + ivlTxt(m.ivl) : '', m.note, m.src ? 'iš kortelės (DD1380)' : ''].filter(Boolean).join(' · '))}</small></div><button class="del" data-act="pc-mdel" data-k="${esc(m.id)}" aria-label="Ištrinti">×</button></div>` }));
    const mc = mistRows(x).map(r => ({ t: +r.t || PT.hmTs(r.time) || 0, h: `<div class="pcli"><span class="tm">${esc(r.t ? dhm(r.t) : r.time || '—')}</span><div class="x">${esc(r.name)}<small>${esc([r.dose, r.route, 'Nukentėjusiojo kortelė (DD1380)'].filter(Boolean).join(' · '))}</small></div></div>` }));
    return own.concat(mc).sort((a, b) => b.t - a.t).map(o => o.h).join('');
  }
  function treatTxt(x) {
    const q = tqs(x).map(t => 'turniketas ' + t.limb.toLowerCase() + ' ' + (t.t ? dhm(t.t) : t.tm) + (t.conv ? ', konvertuotas ' + dhm(t.conv) : ''));
    const m = x.r.meds.filter(e => e.kind === 'med').sort((a, b) => a.t - b.t).map(e => dhm(e.t) + ' ' + e.name + (e.dose ? ' ' + e.dose : '') + (e.route ? ' ' + e.route : ''));
    const r = mistRows(x).map(e => [e.t ? dhm(e.t) : e.time, e.name, e.dose, e.route].map(s => String(s || '').trim()).filter(Boolean).join(' '));
    const c0 = Object.assign({}, x.c, { tx: (x.c.tx || []).filter(k => k !== 'tq' && k !== 'tqj') }), T = MC.txText ? MC.txText(c0) : ''; // turniketai – vieną kartą (aukščiau)
    return q.concat(m, r, T ? [T] : []).join('; ') || '—';
  }
  const injNoTq = c => MC.injText(Object.assign({}, c, { tq: {} })); // sužalojimai be turniketų (jie – gydyme)

  // ───────── perdavimo tekstai ─────────
  const prof = () => obj(LS.get(TCFG.pre + 'as', {}));
  const sexName = c => c.sex === 'V' ? 'vyras' : c.sex === 'M' ? 'moteris' : '';
  const mechTxt = c => [(c.mech || []).join(', '), String(c.mechTxt || '').trim()].filter(Boolean).join('; ');
  const evacName = c => { const e = (MC.EVAC || []).find(y => y[0] === c.evac); return e ? e[1] + ' (' + e[2] + ')' : ''; };
  const etaTxt = (r, t) => r.eta ? (r.eta > t ? 'po ' + dur(r.eta - t) + ' (' + hm(r.eta) + ')' : hm(r.eta)) : '';
  function trendTxt(x) { const L = x.vits.slice(-4); return L.length ? L.map(v => hm(v.t) + ' ' + vitText(v)).join('\n  ') : '—'; }
  function teleLines(x) {
    const s = S(), p = prof(), t = now(), T = ioTot(x.r, t - 24 * HR, t), U = urine(x, 2), c = x.c, r = x.r, cs = careStart(x);
    const tr = (TREND.find(y => y[0] === r.trend) || ['', ''])[1].toLowerCase(), cr = (CRIT.find(y => y[0] === r.crit) || ['', ''])[1].toLowerCase();
    const since = x.tInj ? 'Nuo traumos ' + dur(t - x.tInj) : 'Traumos laikas nežinomas' + (cs ? ', stebima nuo ' + dhm(cs) : '');
    return [
      ['Įžanga', [String(p.id || '').trim() ? 'Šaukinys / ID ' + String(p.id).trim() : 'Šaukinys —', p.unit, s.contact ? 'ryšys ' + s.contact : ''].filter(Boolean).join(', ') + '. Realus atvejis / treniruotė: ___'], // v3.8: vardas ir pavardė į bendrinamą tekstą nepatenka (OPSEC)
      ['Santrauka', [[x.label, r.age ? r.age + ' m.' : '', sexName(c), r.status].filter(Boolean).join(', '), mechTxt(c) ? 'Mechanizmas: ' + mechTxt(c) : '', since,
        'Evakuacija: ' + ([evacName(c), etaTxt(r, t)].filter(Boolean).join(', ') || 'nežinoma'), cr || tr ? 'Būklė: ' + [cr, tr].filter(Boolean).join(', ') : ''].filter(Boolean).map(y => y.replace(/\.$/, '') + '.').join(' ')],
      ['Sužalojimai, problemos', injNoTq(c) || '—'],
      ['Gydymas', treatTxt(x)],
      ['Anamnezė', 'Alergijos: ' + (String(c.allerg || '').trim() || 'nežinoma') + '. Ligos, operacijos: ' + (r.hist || 'nežinoma') + '.'],
      ['Prašymas', [r.tc.req, r.tc.spec ? 'Reikia specialisto: ' + r.tc.spec : ''].filter(Boolean).join('. ') || '—'],
      ['Rodikliai (tendencija)', trendTxt(x)],
      ['Apžiūra', r.tc.exam || '—'],
      ['Skysčiai per 24 val.', (r.io.some(e => e.t >= t - 24 * HR && e.t <= t) ? 'įvesta ' + T.in + ' ml, ' + (r.io.some(e => e.k === 'out' && e.t >= t - 24 * HR && e.t <= t) ? 'išskirta ' + T.out + ' ml, balansas ' + (T.net > 0 ? '+' : '') + T.net + ' ml' : 'išskirta –') : 'neįrašyta') + '; diurezė ' + (!r.io.some(e => e.type === 'slap') ? 'nematuota' : x.kg && U.mlkg != null && !U.R ? fmt2(U.mlkg) + ' ml/kg/val.' : U.mlh + ' ml/val.') + (x.kg ? ', svoris ' + x.kg + ' kg' : '')],
      ['Ištekliai', r.tc.res || '—'],
      ['Atgalinis ryšys', r.tc.cb || s.contact || '—']
    ];
  }
  const teleText = x => 'TELEKONSULTACIJA\n' + teleLines(x).map(([l, v]) => l.toUpperCase() + ': ' + v).join('\n');
  function atmistLines(x) {
    const L = x.vits[x.vits.length - 1], t = now(), T = ioTot(x.r, careStart(x) || t, t), c = x.c, r = x.r;
    return [
      ['A – amžius, lytis, anamnezė', [r.age ? r.age + ' m.' : '', sexName(c), String(c.allerg || '').trim() ? 'alergijos: ' + String(c.allerg).trim() : '', r.hist].filter(Boolean).join(', ') || '—'],
      ['T – traumos laikas', x.tInj ? dhm(x.tInj) + ' (prieš ' + dur(t - x.tInj) + ')' : 'nežinomas'],
      ['M – mechanizmas', mechTxt(c) || '—'],
      ['I – sužalojimai', injNoTq(c) || '—'],
      ['S – požymiai', L ? vitText(L) + (r.trend ? '; ' + (TREND.find(y => y[0] === r.trend) || ['', ''])[1].toLowerCase() : '') : '—'],
      ['T – gydymas', treatTxt(x) + (r.io.some(e => e.t <= t) ? '. Skysčiai: įvesta ' + T.in + ' ml, išskirta ' + (r.io.some(e => e.k === 'out' && e.t <= t) ? T.out + ' ml' : '–') : '')],
      ['E – evakuacija', [evacName(c), etaTxt(r, t)].filter(Boolean).join(', ') || '—'],
      ['R – ko reikės', r.tc.res || '—']
    ];
  }
  const atmistText = x => 'ATMISTER\n' + atmistLines(x).map(([l, v]) => l.split(' – ')[0] + ' – ' + v).join('\n');
  const readLines = L => L.map(([l, v]) => `<small>${esc(l)}</small>${esc(v || '—')}`);

  // ───────── pasiruošimas evakuacijai: turinio kontrolinis sąrašas (E.evakSarasas); jo nėra – trumpas numatytasis ─────────
  const EVCK = [
    ['req', 'Evakuacijos prašymas pateiktas (9-Line), prioritetas peržiūrėtas', ''], ['sup', 'Vaistai, skysčiai, kraujas ir priemonės kelionei paruošti', ''],
    ['line', 'Turniketai, linijos, vamzdeliai, drenai pritvirtinti ir patikrinti', ''], ['hypo', 'Apsauga nuo hipotermijos', ''], ['ho', 'Perdavimas parengtas (ATMISTER, MIST, stebėjimo lapas)', '']
  ];
  const evList = () => { const id = E.evakSarasas; return id && (E.sarasai || {})[id] ? id : ''; };
  const evProg = r => { const id = evList(); if (id) return listDone(id); return [EVCK.filter(([k]) => r.evck[k]).length, EVCK.length]; };
  function evacBlock(x) {
    const r = x.r, id = evList();
    let h = '<div class="opts">' + (MC.EVAC || []).map(([k, lt, en]) => ch('pc-evac', k, x.c.evac === k, lt + ' · ' + en)).join('') + '</div>' +
      `<div class="acts"><button class="btn" data-act="pc-eta">Evakuacija: ${r.eta ? dhm(r.eta) + (r.eta > now() ? ' (po ' + dur(r.eta - now()) + ')' : '') : 'laikas —'}</button></div>`;
    if (id) { const L = E.sarasai[id]; h += '<h2>' + esc(L.title) + '</h2>' + (L.intro ? '<p class="muted">' + br(L.intro) + '</p>' : '') + renderList(id); }
    else h += `<div class="cl"><div class="muted cnt">${evProg(r)[0]} / ${EVCK.length}</div><div class="prog"><i style="width:${Math.round(evProg(r)[0] / EVCK.length * 100)}%"></i></div>` +
      EVCK.map(([k, t]) => `<div class="ck${r.evck[k] ? ' on' : ''}" data-act="pc-evck" data-k="${k}" role="checkbox" aria-checked="${!!r.evck[k]}" tabindex="0"><span class="bx">✓</span><div class="t"><span class="tt">${esc(t)}</span></div></div>`).join('') + '</div>';
    return h + srcLine('pcc');
  }

  // ───────── skiltys ─────────
  const btns = a => '<div class="pcbtns">' + a.map(([act, k, lb, pri]) => `<button class="btn${pri ? ' pri' : ''}" data-act="${act}"${k ? ` data-k="${k}"` : ''}>${esc(lb)}</button>`).join('') + '</div>';
  const critChips = r => '<div class="chips pccrit" role="group" aria-label="Būklė">' + CRIT.map(([k, t]) => ch('pc-crit', k, r.crit === k, t, k)).join('') + '</div>';
  function secApz(x, H) {
    const r = x.r, c = x.c, t = now();
    let h = H.quick(false) + critChips(r) + '<div class="chips" role="group" aria-label="Eiga">' + TREND.map(([k, lb]) => ch('pc-trend', k, r.trend === k, lb)).join('') + '</div>';
    const inj = injNoTq(c), ev = [evacName(c), etaTxt(r, t)].filter(Boolean).join(' · ');
    h += '<div class="card pcsec"><div class="pckv">' + (inj ? `<b>Sužalojimai</b><span>${esc(inj)}</span>` : '') + `<b>Alergijos</b><span>${esc(String(c.allerg || '').trim() || '—')}</span>` +
      (r.age || r.status ? `<b>Asmuo</b><span>${esc([r.age ? r.age + ' m.' : '', r.status].filter(Boolean).join(', '))}</span>` : '') + `<b>Evakuacija</b><span>${esc(ev || '—')}</span></div>` +
      '<div class="acts"><button class="btn sm" data-act="pc-pt">✎ Duomenys</button></div></div>';
    if (!careStart(x)) h += '<p class="muted">Priežiūros grafikas ir priminimai prasidės nuo pirmo įrašo: traumos laikas, būklė, rodikliai, skysčiai ar vaistai.</p>';
    const d = dueList(x, 5); if (d) h += '<h2>Artėja (15 min)</h2><div class="pcl">' + d + '</div>';
    h += allBtn(x, dueCare(x).length);
    if (x.vits.length) h += '<h2>Paskutiniai rodikliai · ' + dhm(x.vits[x.vits.length - 1].t) + '</h2>' + sparks(x.vits, r.tbi);
    if (r.io.some(e => e.type === 'slap')) h += uoBox(x, urine(x, 2), 2);
    h += (tqs(x).length ? '<h2>Turniketai</h2>' : '') + tqBlock(x, false);
    return h;
  }
  function secRod(x) {
    const r = x.r;
    let h = btns([['pc-vit', '', '+ Matavimas', 1]]) + '<div class="lbl">Matuoti kas</div><div class="chips pcvint" role="group" aria-label="Matavimų intervalas">' + VINT.map(([m, t]) => ch('pc-vint', m, +r.vint === m, t)).join('') + '</div>';
    h += '<p class="muted">Kritinė – kas 15–30 min, kol stabilizuojasi; rimta – kas 4 val.; nekritinė – kas 12 val.</p>';
    const gk = typeof GK !== 'undefined' ? row('#/gks', 'GKS skaičiuoklė', GK.status() || 'Glasgow komos skalė, GKS-P') : '';
    if (!x.vits.length) return h + '<p class="muted">Matavimų dar nėra.</p>' + gk + srcLine('nurse', 'doc');
    h += sparks(x.vits, r.tbi) + vitTable(x.vits, r.tbi);
    const L = x.vits[x.vits.length - 1], si = shockIdx(L), mp = mapOf(L);
    if (si || mp) h += `<p class="muted">${mp ? 'VAKS ' + mp + ' mm Hg' : ''}${si && mp ? ' · ' : ''}${si ? 'šoko indeksas ' + fmt1(si) + (si >= 1 ? ' – <b>≥ 1</b>' : '') : ''}</p>`;
    h += '<p class="muted">Tikslai: radialinis pulsas ar gerėjanti sąmonė → sAKS ≈ 100 mm Hg (90–110), kai gaivinama krauju; 80–90 mm Hg, jei kraujo nėra (JTS DCR); SpO₂ ≥ 92 %. Galvos trauma: sAKS ≥ 110 mm Hg (JTS DCR), SpO₂ ≥ 92 % (ventiliuojamam > 95 %), neurologinė apžiūra kas valandą.</p>';
    h += '<div class="chips">' + ch('pc-tbi', '1', r.tbi, (r.tbi ? '✓ ' : '') + 'Galvos trauma (sAKS ≥ 110)') + '</div>' + gk;
    return h + srcLine('pcc', 'nurse', 'doc');
  }
  function secSks(x) {
    const r = x.r, t = now(), st = careStart(x) || t, w = +S().uoh || 2;
    const A = [ioTot(r, t - HR, t), ioTot(r, st, t), ioTot(r, t - 24 * HR, t)];
    let h = btns([['pc-io', 'in', '+ Įvesta', 1], ['pc-io', 'out', '+ Išskirta', 1]]);
    h += '<div class="pctot"><div class="h">1 val.</div><div class="h">Nuo ' + (x.tInj ? 'traumos' : 'pradžios') + '</div><div class="h">24 val.</div>' +
      A.map(y => `<div><small>Įvesta</small><b>${y.in}</b></div>`).join('') + A.map(y => `<div><small>Išskirta</small><b>${y.out}</b></div>`).join('') +
      A.map(y => `<div><small>Balansas</small><b>${y.net > 0 ? '+' : ''}${y.net}</b></div>`).join('') + '</div><p class="muted">ml</p>';
    h += '<h2>Diurezė</h2><div class="chips" role="group" aria-label="Laikotarpis">' + [1, 2, 4, 6].map(n => ch('pc-uoh', n, w === n, n + ' val.')).join('') + '</div>';
    h += uoBox(x, urine(x, w), w);
    h += '<div class="chips">' + ch('pc-burns', '1', r.burns, (r.burns ? '✓ ' : '') + 'Nudegimai · 30–50 ml/val.') + ch('pc-crush', '1', r.crush, (r.crush ? '✓ ' : '') + 'Suspaudimas · 100–200 ml/val.') + '</div>';
    h += '<p class="muted">Palaikomieji skysčiai: intubuotam ar sedatuotam – 100–150 ml/val. IV/IO pagal diurezę; sąmoningam – ~100–125 ml/val. per burną. Laisvo vandens (5 % gliukozės) venkite.</p>';
    if (r.io.length) h += '<h2>Įrašai</h2><div class="pcl">' + r.io.slice().sort((a, b) => b.t - a.t).map(e => `<div class="pcli"><span class="tm">${dhm(e.t)}</span><div class="x">${e.k === 'in' ? '↓' : '↑'} ${esc(ioName(e.k, e.type))}${e.note ? `<small>${esc(e.note)}</small>` : ''}</div><b>${e.k === 'in' ? '+' : '−'}${e.ml}</b><button class="del" data-act="pc-iodel" data-k="${esc(e.id)}" aria-label="Ištrinti">×</button></div>`).join('') + '</div>';
    return h + srcLine('pcc', 'nurse');
  }
  function secVst(x) {
    const ms = medState(x).sort((a, b) => a.due - b.due);
    let h = btns([['pc-med', 'med', '+ Vaistas', 1], ['pc-med', 'int', '+ Veiksmas']]);
    if (ms.length) h += '<h2>Kitos dozės</h2><div class="pcl">' + ms.map(m => medRow(x, m)).join('') + '</div>';
    h += '<p class="muted">PCC: titruoti po mažiau, kartoti dažniau; pirmenybė IV/IO; naloksoną laikykite po ranka.</p>';
    const j = journal(x);
    h += '<h2>Žurnalas</h2>' + (j ? '<div class="pcl">' + j + '</div>' : '<p class="muted">Įrašų dar nėra.</p>');
    return h + ((E.vaistai || []).length ? row('#/vaistai', 'Vaistai', 'Dozės, įspėjimai') : '') + srcLine('pcc');
  }
  function secPrz(x) {
    const r = x.r, cs = careState(x);
    let h = row('#/laikrodis', 'Paros laikrodis', st('clock') || '24 val. ciferblatas: rodikliai, vartymas, vaistai, žaizdos') + critChips(r) + '<p class="muted">Intervalai pagal būklę: kritinė – trumpesni.</p>';
    h += '<div class="lbl">Uždėtos priemonės – priminimai tik joms</div><div class="opts pcdev" role="group" aria-label="Uždėtos priemonės">' + DEV.map(([k, lb]) => { const on = !r.dev || !!r.dev[k]; return ch('pc-dev', k, on, (on ? '✓ ' : '') + lb); }).join('') + '</div>';
    h += '<div class="pcl">' + cs.map(c => careRow(x, c)).join('') + '</div>';
    const nt = cs.filter(c => c.note); if (nt.length) h += '<details class="alt"><summary>Paaiškinimas</summary>' + nt.map(c => `<p class="muted"><b>${esc(shortNm(c.nm))}</b> – ${esc(c.note)}</p>`).join('') + '</details>';
    h += '<div class="chips">' + ch('pc-tbi', '1', r.tbi, (r.tbi ? '✓ ' : '') + 'Galvos trauma') + ch('pc-heat', '1', !!r.care.sild, (r.care.sild ? '✓ ' : '') + 'Šildanti antklodė') + '</div>';
    const offs = CARE.filter(c => r.off[c[0]]);
    h += '<details class="alt"><summary>Netaikomi punktai' + (offs.length ? ' (' + offs.length + ')' : '') + '</summary><div class="opts">' +
      CARE.filter(c => !c[5] && c[0] !== 'vit').map(c => ch('pc-off', c[0], !!r.off[c[0]], (r.off[c[0]] ? '✓ ' : '') + shortNm(c[1]))).join('') + '</div><p class="muted">Pažymėti punktai nerodomi ir nepriminami.</p></details>';
    return h + srcLine('nurse', 'plan', 'pcc');
  }
  function teleBlock(x) {
    const tc = x.r.tc, ta = (k, lb, ph, n) => `<label class="lbl" for="pc-tc-${k}">${lb}</label><textarea class="inp" id="pc-tc-${k}" data-pc="tc:${k}" data-dict rows="${n || 2}" placeholder="${esc(ph || '')}">${esc(tc[k])}</textarea>`;
    const inp = (k, lb, ph) => `<label class="lbl" for="pc-tc-${k}">${lb}</label><input class="inp" id="pc-tc-${k}" data-pc="tc:${k}" data-dict value="${esc(tc[k])}" placeholder="${esc(ph || '')}" autocomplete="off">`;
    let h = '<p class="muted">Prieš skambutį nusiųskite stebėjimo lapą ir nuotraukas. Skambina komandos narys – medikas lieka prie sužeistojo. Rekomendacijas pakartokite.</p>';
    h += ta('req', 'Prašymas – kokios pagalbos reikia', 'pvz. ar tęsti skysčius, antibiotikas, evakuacijos prioritetas') + inp('spec', 'Kokio specialisto reikia', 'pvz. chirurgas, anesteziologas, toksikologas') +
      ta('exam', 'Apžiūra pagal sistemas', 'Neuro; galūnės; širdis, pulsai; plaučiai; oda, žaizdos; pilvas', 3) + ta('res', 'Ištekliai', 'Prieigos, monitorius, skysčiai, kraujas, vaistai, ryšys') +
      inp('cb', 'Atgalinis ryšys: numeris ar kanalas', S().contact || 'pvz. dažnis, šaukinys, tel.');
    h += `<pre class="pcout" id="pc-tc-out">${esc(teleText(x))}</pre>`;
    h += '<div class="acts"><button class="btn pri" data-act="pc-tcread">Skaityti</button><button class="btn" data-act="pc-tccopy">Kopijuoti</button><button class="btn" data-act="pc-tcshare">Bendrinti</button></div>';
    h += ta('rec', 'Konsultanto rekomendacijos (užsirašykite ir pakartokite)', '', 3) + srcLine('doc', 'tele');
    h += '<h2>ATMISTER perdavimas</h2>' + `<pre class="pcout" id="pc-at-out">${esc(atmistText(x))}</pre>` +
      '<div class="acts"><button class="btn pri" data-act="pc-atread">Skaityti</button><button class="btn" data-act="pc-atcopy">Kopijuoti</button><button class="btn" data-act="pc-atshare">Bendrinti</button></div><p class="muted">Perduodant pirmiausia – vaistai.</p>';
    return h;
  }
  // Perduoti: nuorodos ir santrauka (telekonsultacija – atskirame puslapyje), MIST ir QR
  function secPerduoti(x) {
    const r = x.r, [en, et] = evProg(r);
    let h = row('#/telekonsultacija', 'Telekonsultacija ir ATMISTER', r.tc.req ? 'Prašymas: ' + r.tc.req : 'Pranešimas gydytojui, perdavimas');
    h += row('#/evakuacija', 'Pasiruošimas evakuacijai', en + ' / ' + et + (r.eta ? ' · ' + dhm(r.eta) : ''));
    h += '<h2>MIST ir QR</h2>' + MC.outView();
    h += tcfgRows([['#/9line', '9-Line MEDEVAC', NL.status()], ['#/sitrep', 'SITREP – padėties pranešimas', SR.status()], ['#/qr-priimti', 'Priimti pacientą QR kodu', 'Nuskaityti kito telefono kodą']]);
    h += '<button class="btn dng" data-act="op-wipe" style="width:100%;margin-top:14px">Ištrinti visų sužeistųjų duomenis</button>';
    return h;
  }
  const SEC = { apz: secApz, rod: secRod, sks: secSks, vst: secVst, prz: secPrz, perduoti: secPerduoti };
  function sec(k, hx, H) { const x = X(hx && hx.p ? hx.p.pid : ''); if (!x) return notFound(); return SEC[k](x, H); }

  // Hub laikų plytelės: trauma (keičiama MIST laiko langu), evakuacija, turniketas
  function timers() {
    const x = X(); if (!x) return '';
    const t = now(), q = tqs(x).filter(z => !z.conv && z.t).sort((a, b) => a.t - b.t)[0], qs = q ? tqState(q) : '';
    const card = (cl, lb, v, s, a) => `<button class="hbtm ${cl}" ${a} aria-label="${esc(lb + ': ' + v + (s ? ', ' + s : ''))}"><small>${lb}</small><b>${esc(v)}</b>${s ? `<small>${esc(s)}</small>` : ''}</button>`;
    return '<div class="hbtms">' +
      card('', 'Nuo traumos', x.tInj ? dur(t - x.tInj) : '—', x.tInj ? dhm(x.tInj) : 'nustatyti', 'data-act="hb-sh" data-sh="time" data-f="trauma"') +
      card(x.r.eta && x.r.eta < t ? 'red' : '', 'Evakuacija', x.r.eta ? (x.r.eta > t ? 'po ' + dur(x.r.eta - t) : 'vėluoja') : '—', x.r.eta ? dhm(x.r.eta) : 'nustatyti', 'data-act="pc-eta"') +
      card(qs === 'late' ? 'red' : qs === 'win' ? 'amb' : q ? 'amb' : '', 'Turniketas', q ? dur(t - q.t) : '—', q ? q.limb : 'neuždėtas', 'data-act="go" data-r="#/turniketai"') + '</div>';
  }
  // Atskiri puslapiai (plytelės): telekonsultacija, turniketai, evakuacija – dabartiniam pacientui
  function page(k) {
    const x = X(); if (!x) return notFound();
    const bar = PT.bar().replace(/<a class="ptf"[^>]*>[^<]*<\/a>/, '');
    const T = { tc: 'Telekonsultacija', tq: 'Turniketai', evac: 'Pasiruošimas evakuacijai', clock: 'Paros laikrodis' };
    let h = bar + `<h1>${T[k]}<small class="muted" style="display:block;font-weight:400;font-size:14px">${esc(x.label)}</small></h1>`;
    if (k === 'tq') h += remAll(x.pid).filter(y => /^ptq:/.test(y.key)).map(remRow).join('');
    if (k === 'tc') h += teleBlock(x);
    else if (k === 'tq') h += tqBlock(x, true);
    else if (k === 'clock') h += clockBlock(x);
    else h += evacBlock(x);
    return h + row('#/pacientas', 'Pacientas', 'Rodikliai, skysčiai, priežiūra, perdavimas');
  }
  // Priminimai: visų sužeistųjų vėluojantys ir artėjantys darbai
  function remView() {
    const R = remRows(), multi = PT.list().pts.length > 1, soon = [];
    let h = '<h1>Priminimai</h1>' + row('#/laikrodis', 'Paros laikrodis', 'Dabartinio sužeistojo priežiūra 24 val. ciferblate') + R.other.map(remRow).join('');
    R.pts.forEach(({ x, rows, care, soon: so }) => {
      so.forEach(([nm, d]) => soon.push([x, nm, d]));
      if (!rows.length) return;
      h += `<h2>${esc((multi ? '#' + x.n + ' ' : '') + x.label)}</h2><div class="pcl">` + rows.map(r => {
        if (r.kind === 'tq') { const q = r.q, s = tqState(q); return `<a class="pcli ${s === 'late' ? 'over' : 'due'}" href="#/turniketai" data-act="pc-sel" data-p="${esc(x.pid)}" data-r="#/turniketai"><div class="x">Turniketas · ${esc(q.limb)}<small>${dhm(q.t)} · ${dur(now() - q.t)} · ${tqTxt(q)}</small></div><span class="ar">›</span></a>`; }
        if (r.kind === 'vit') return careRow(x, r.c, r.mini);
        if (r.kind === 'care1') return careRow(x, r.c);
        return medRow(x, r.m);
      }).join('') + '</div>' + allBtn(x, care);
    });
    { const z = obj(LS.get(ZK, {})), t = now(), nz = Object.keys(z).filter(k => isPcc(k) && +z[k] > t && !/^pcare:[^:]+:.*,/.test(k)); if (nz.length) h += `<p class="muted">Atidėta iki ${hm(Math.max(...nz.map(k => +z[k])))} – neskaičiuojama.</p>`; }
    if (!R.n) h += '<p class="muted">Vėluojančių darbų nėra.</p>';
    if (soon.length) h += '<h2>Artėja (15 min)</h2><div class="pcl">' + soon.sort((a, b) => a[2] - b[2]).map(([x, nm, due]) => `<a class="pcli" href="#/pacientas?t=prz" data-act="pc-sel" data-p="${esc(x.pid)}" data-r="#/pacientas?t=prz"><div class="x">${esc(shortNm(nm))}<small>${esc((multi ? '#' + x.n + ' ' : '') + x.label)}</small></div><span class="tm">${dhm(due)}</span></a>`).join('') + '</div>';
    return h + '<p class="muted">Priminimai veikia, kai programėlė atverta. ✓ – atlikta dabar.</p>';
  }

  // ───────── Paros priežiūros laikrodis (#/laikrodis): 24 val. ciferblatas (00 viršuje, 06 dešinėje, 12 apačioje, 18 kairėje) ─────────
  // Žiedai iš išorės į vidų: rodikliai (kas vint), vartymas, vaistai (grafiko, ne pagal poreikį), žaizdos ir tvarsčiai, mini vizitas – tik taikomi punktai.
  // Langas – 24 val.: praeitis nuo priežiūros pradžios (iki 18 val.), likusi dalis – ateitis. Taškai: atlikta (blankūs), kitas (pilnas),
  // planuojama (tuščiaviduris), dabar ar vėluoja (didesnis, su gintariniu žiedu). Rodyklė – dabartinis laikas; tamsesnis sektorius – nuo priežiūros pradžios.
  // Turniketai – lankas išorėje nuo uždėjimo iki dabar (< 2 val. žalias, 2–6 val. gintarinis, > 6 val. raudonas). Naktiniame režime spalvas keičia forma (CSS).
  const CKR = [['vit', 'Rodikliai', '#5DCAA5'], ['vart', 'Vartymas', '#AFA9EC'], ['med', 'Vaistai', '#FAC775'], ['zaiz', 'Žaizdos, tvarsčiai', '#85B7EB'], ['mini', 'Mini vizitas', '#F0997B']];
  const CKC = 175, CKR0 = 138, CKST = 18, TAU = 2 * Math.PI; // centras (viewBox 350), išorinis žiedas, žiedų žingsnis
  const DST = { done: 'atlikta', plan: 'planuojama', next: 'kitas', soon: 'netrukus', due: 'dabar', over: 'vėluoja' };
  const ckAng = t => { const d = new Date(t); return (d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60) / 1440 * TAU; };
  const ckXY = (r, a) => [(CKC + r * Math.sin(a)).toFixed(1), (CKC - r * Math.cos(a)).toFixed(1)];
  // lankas nuo a0 iki a1 pagal laikrodžio rodyklę; sector – su centru (sektorius)
  function ckArc(r, a0, a1, sector) {
    let sw = a1 - a0; while (sw < 0) sw += TAU; if (sw >= TAU - 1e-6) sw = TAU - 1e-3;
    const p0 = ckXY(r, a0), p1 = ckXY(r, a0 + sw);
    return (sector ? `M${CKC},${CKC} L` : 'M') + p0.join(',') + ` A${r},${r} 0 ${sw > Math.PI ? 1 : 0} 1 ` + p1.join(',') + (sector ? ' Z' : '');
  }
  function clockData(x, t) {
    t = t || now();
    const s0 = careStart(x), P = s0 ? Math.max(0, Math.min(t - s0, 18 * HR)) : 0, w0 = t - P, w1 = w0 + 24 * HR;
    const cs = careState(x, t), ms = medState(x, t).filter(m => !m.prn), rings = [];
    CKR.forEach(([k, nm, col]) => {
      if (k === 'med') {
        if (!ms.length) return;
        rings.push({ k, nm, col, ms, items: ms.map(m => ({ nm: m.m.name, ivl: +m.m.ivl, due: m.due, st: m.st })), done: x.r.meds.filter(m => m.kind === 'med' && +m.ivl > 0 && !prnOf(m.name)).map(m => ({ t: m.t, nm: m.name })) });
        return;
      }
      const c = cs.find(y => y.k === k); if (!c) return;
      rings.push({ k, nm, col, c, items: [{ nm: shortNm(c.nm), ivl: c.ivl, due: c.due, st: c.st }], done: k === 'vit' ? x.vits.map(v => ({ t: v.t, nm: 'Rodikliai' })) : c.last ? [{ t: c.last, nm: shortNm(c.nm) }] : [] });
    });
    rings.forEach((g, i) => {
      g.r = CKR0 - i * CKST; g.ivl = Math.min(...g.items.map(it => it.ivl || 1440));
      const D = [];
      g.done.forEach(d => { if (d.t >= w0 && d.t <= t) D.push({ t: d.t, st: 'done', nm: d.nm }); });
      g.items.forEach(it => {
        if (!it.due || !(it.ivl > 0)) return;
        D.push({ t: Math.max(it.due, w0), st: it.st === 'over' || it.st === 'due' || it.st === 'soon' ? it.st : 'next', nm: it.nm }); // vėluojantis – ne anksčiau lango pradžios
        for (let q = it.due + it.ivl * MIN, n = 0; q <= w1 && n < 200; q += it.ivl * MIN, n++) if (q > t) D.push({ t: q, st: 'plan', nm: it.nm });
      });
      g.dots = D.sort((a, b) => a.t - b.t);
    });
    return { t, s0, P, w0, w1, rings, cs, ms };
  }
  function clockSvg(x, C) {
    const { t, s0, P, w0, rings } = C, cnt = { over: 0, due: 0, plan: 0, done: 0 };
    rings.forEach(g => g.dots.forEach(d => { if (d.st === 'over') cnt.over++; else if (d.st === 'due') cnt.due++; else if (d.st === 'done') cnt.done++; else cnt.plan++; }));
    let h = '';
    if (P > 0) h += `<path class="el" d="${ckArc(CKR0 + 8, ckAng(w0), ckAng(t), true)}"/>`;
    tqs(x).filter(q => q.t && !q.conv).forEach(q => { const s = tqState(q, t); h += `<path class="tq ${s}" d="${ckArc(147, ckAng(Math.max(q.t, w0)), ckAng(t))}"><title>${esc('Turniketas · ' + q.limb + ' · ' + dhm(q.t) + ' · ' + tqTxt(q))}</title></path>`; });
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU, mj = i % 6 === 0, p0 = ckXY(mj ? 149 : 151, a), p1 = ckXY(157, a);
      h += `<line class="tk${mj ? ' mj' : ''}" x1="${p0[0]}" y1="${p0[1]}" x2="${p1[0]}" y2="${p1[1]}"/>`;
      if (i % 3 === 0) { const p = ckXY(165, a); h += `<text class="hl${mj ? ' mj' : ''}" x="${p[0]}" y="${p[1]}" text-anchor="middle" dominant-baseline="central">${pad(i)}</text>`; }
    }
    rings.forEach(g => { h += `<circle class="rg" cx="${CKC}" cy="${CKC}" r="${g.r}"/>`; });
    rings.forEach(g => {
      const base = g.ivl <= 20 ? 2.4 : g.ivl <= 45 ? 3.2 : 4.6;
      g.dots.forEach(d => {
        const [cx, cy] = ckXY(g.r, ckAng(d.t)), tt = `<title>${esc(d.nm + ' · ' + hm(d.t) + ' · ' + DST[d.st])}</title>`;
        if (d.st === 'plan') h += `<circle class="d plan" cx="${cx}" cy="${cy}" r="${base}" fill="none" stroke="${g.col}" stroke-width="1.5">${tt}</circle>`;
        else if (d.st === 'done') h += `<circle class="d done" cx="${cx}" cy="${cy}" r="${base}" fill="${g.col}">${tt}</circle>`;
        else if (d.st === 'over' || d.st === 'due') h += `<circle class="d ${d.st}" cx="${cx}" cy="${cy}" r="${base + (d.st === 'over' ? 3 : 2)}" fill="${g.col}" stroke="#FAC775" stroke-width="2.5">${tt}</circle>`;
        else h += `<circle class="d next" cx="${cx}" cy="${cy}" r="${base + 1.2}" fill="${g.col}">${tt}</circle>`;
      });
    });
    { const a = ckAng(t), p0 = ckXY(54, a), p1 = ckXY(152, a); h += `<line class="hd" x1="${p0[0]}" y1="${p0[1]}" x2="${p1[0]}" y2="${p1[1]}"/><circle class="hc" cx="${p1[0]}" cy="${p1[1]}" r="3.5"/>`; }
    h += `<text class="cl" x="${CKC}" y="154" text-anchor="middle" dominant-baseline="central">priežiūra</text><text class="ct" x="${CKC}" y="177" text-anchor="middle" dominant-baseline="central">${hm(t)}</text>` +
      `<text class="cd" x="${CKC}" y="199" text-anchor="middle" dominant-baseline="central">${esc(s0 ? dur(t - s0) : 'nepradėta')}</text>`;
    const lb = 'Paros priežiūros laikrodis: dabar ' + hm(t) + ', priežiūra ' + (s0 ? dur(t - s0) : 'nepradėta') + '. ' + (rings.length ? 'Žiedai: ' + rings.map(g => g.nm).join(', ') + '. ' : '') +
      ['vėluoja ' + cnt.over, 'dabar ' + cnt.due, 'suplanuota ' + cnt.plan, 'atlikta ' + cnt.done].join(', ') + '.';
    return `<svg class="pcck" viewBox="0 0 350 350" role="img" aria-label="${esc(lb)}">${h}</svg>`;
  }
  function clockBlock(x) {
    const C = clockData(x), { rings, s0 } = C;
    let h = clockSvg(x, C);
    if (rings.length) h += '<ul class="pckl" aria-label="Žiedai iš išorės į vidų">' + rings.map(g => `<li><i class="sw" style="--c:${g.col}"></i><b>${esc(g.nm)}</b> · ${esc(g.k === 'med' ? (g.items.length === 1 ? g.items[0].nm + ' kas ' + ivlTxt(g.items[0].ivl) : plural(g.items.length, ['vaistas', 'vaistai', 'vaistų'])) : 'kas ' + ivlTxt(g.items[0].ivl))}</li>`).join('') + '</ul>';
    h += '<p class="muted pckn">Blankūs taškai – atlikta, pilnas – kitas, tuščiaviduris – planuojama, su gintariniu žiedu – dabar ar vėluoja. Rodyklė – dabar, tamsesnis sektorius – nuo priežiūros pradžios.</p>';
    if (!s0) h += '<p class="muted">Priežiūros grafikas ir priminimai prasidės nuo pirmo įrašo: traumos laikas, būklė, rodikliai, skysčiai ar vaistai.</p>';
    const rem = remAll(x.pid).filter(y => isPcc(y.key)).map(remRow).join('');
    const nd = dueCare(x).length;
    if (rem || nd >= 2) h += '<h2>Dabar</h2>' + rem + allBtn(x, nd);
    // žiedų eilutės (✓ – atlikta dabar, + – matuoti) pagal kito laiko eilę; be laiko – gale
    const rows = [];
    rings.forEach(g => { if (g.k === 'med') g.ms.forEach(m => rows.push({ due: m.due || Infinity, h: medRow(x, m) })); else rows.push({ due: g.c.due || Infinity, h: careRow(x, g.c) }); });
    if (rows.length) h += '<h2>Žiedai</h2><div class="pcl">' + rows.sort((a, b) => a.due - b.due).map(o => o.h).join('') + '</div>';
    return h + row('#/pacientas?t=prz', 'Priežiūros grafikas', 'Visi punktai, priemonės, netaikomi') + srcLine('nurse', 'pcc');
  }


  // Plytelių būsena (pradžios ekranas)
  function st(k) {
    const x = X(); if (!x) return '';
    const r = x.r, t = now();
    switch (k) {
      case 'rod': { const v = x.vits[x.vits.length - 1]; return v ? hm(v.t) + (has(v.hr) ? ' · P ' + v.hr : '') + (has(v.sys) ? ' · AKS ' + v.sys : '') : ''; }
      case 'sks': { if (!r.io.length) return ''; const T = ioTot(r, careStart(x), t); return (T.net > 0 ? '+' : '') + T.net + ' ml'; }
      case 'vst': { const m = medState(x).sort((a, b) => a.due - b.due)[0]; return m ? m.m.name + ' ' + (m.prn ? 'nuo ' + hm(m.due) : m.st === 'over' || m.st === 'due' ? 'dabar' : hm(m.due)) : r.meds.length ? plural(r.meds.length, ['įrašas', 'įrašai', 'įrašų']) : ''; }
      case 'prz': { const n = careState(x).filter(c => c.st === 'due' || c.st === 'over').length; return n ? 'vėluoja ' + n : ''; }
      case 'tq': { const q = tqs(x).filter(z => !z.conv && z.t).sort((a, b) => a.t - b.t)[0]; return q ? q.limb + ' · ' + dur(t - q.t) : ''; }
      case 'evac': { const [n, tot] = evProg(r); return n ? n + ' / ' + tot : r.eta ? dhm(r.eta) : ''; }
      case 'tc': return r.tc.req || r.tc.exam ? 'pildoma' : '';
      case 'clock': { // vėluojantys žiedų darbai arba artimiausias planuotas laikas
        const ks = CKR.map(z => z[0]), cs = careState(x).filter(c => ks.indexOf(c.k) >= 0), ms = medState(x).filter(m => !m.prn);
        const n = cs.filter(c => c.st === 'due' || c.st === 'over').length + ms.filter(m => m.st === 'due' || m.st === 'over').length; if (n) return 'vėluoja ' + n;
        const nx = cs.filter(c => c.due > t).concat(ms.filter(m => m.due > t)).sort((a, b) => a.due - b.due)[0]; return nx ? 'kitas ' + hm(nx.due) : '';
      }
    }
    return '';
  }

  // ───────── apatiniai langai (MIST kortelės langų išvaizda: .mqsh, klaviatūra, laiko lustai) ─────────
  let SH = null, shEl = null, shPrev = null, shInert = [], skipPop = false;
  const TBACK = [[0, 'Dabar'], [5, '−5<span class="mqtos"> min</span>'], [10, '−10'], [15, '−15'], [30, '−30']];
  // v3.8: „Kitas laikas…“ – HHMM klaviatūra ir diena (šiandien / vakar), kai įrašoma vėliau nei prieš 30 min (SH.tAbs – tikslus laikas)
  const tRow = (list) => '<div class="mqrow mqtm" role="group" aria-label="Laikas">' + (list || TBACK).map(([m, l]) => `<button class="mqc${!SH.tAbs && SH.toff === m ? ' on' : ''}" data-pa="toff" data-v="${m}" aria-pressed="${!SH.tAbs && SH.toff === m}" aria-label="${m ? '−' + (m >= 60 ? m / 60 + ' val.' : m + ' min') : 'Dabar'}">${l}</button>`).join('') +
    `<button class="mqc mqto${SH.tAbs ? ' on' : ''}" data-pa="tother" aria-pressed="${!!SH.tAbs}" aria-label="Kitas laikas${SH.tAbs ? ': ' + dayLb(SH.tAbs) + ' ' + hm(SH.tAbs) : '…'}">${SH.tAbs ? (dayLb(SH.tAbs) === 'šiandien' ? '' : 'vak. ') + hm(SH.tAbs) : 'Kitas<span class="mqtol"> laikas</span>…'}</button></div>`;
  const tmVal = s => { const b = s.buf || ''; if (!/^\d{4}$/.test(b)) return 0; const hh = +b.slice(0, 2), mm = +b.slice(2); if (hh > 23 || mm > 59) return 0; const d0 = new Date(); d0.setHours(hh, mm, 0, 0); const t = d0.getTime() - (s.day ? 24 * HR : 0); return t <= now() + MIN ? t : 0; };
  const dayLb = t => new Date(t).toDateString() === new Date().toDateString() ? 'šiandien' : 'vakar';
  const shTs = () => +SH.tAbs || now() - (+SH.toff || 0) * MIN;
  const kpad = (sa, left, right) => '<div class="mqkp" role="group" aria-label="Skaičių klaviatūra">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(d => `<button data-pa="${sa}" data-v="${d}">${d}</button>`).join('') +
    left + `<button data-pa="${sa}" data-v="0">0</button>` + right + '</div>';
  const kDel = sa => `<button data-pa="${sa}" data-v="del" aria-label="Ištrinti">⌫</button>`;
  // Slankiojamos vertės (kaip ETC / March požymių lange): standartinė vertė pažymėta brūkšniu, pirštu paslinkus – pasirenkama centre esanti
  const rngS = (a, b, st, dec) => { const r = []; for (let i = 0; a + i * st <= b + 1e-9; i++) { const x = a + i * st; r.push(dec ? x.toFixed(1).replace('.', ',') : String(Math.round(x))); } return r; };
  const VRNG = { hr: () => rngS(30, 200, 1), sys: () => rngS(60, 240, 5), dia: () => rngS(30, 150, 5), rr: () => rngS(4, 40, 1), spo2: () => rngS(70, 100, 1), temp: () => rngS(30, 41, 0.1, 1), gcs: () => rngS(3, 15, 1) };
  const VDEF = { hr: '80', sys: '120', dia: '80', rr: '16', spo2: '98', temp: '36,6', gcs: '15' };
  const VLB = { hr: 'Pulsas', sys: 'AKS sistolinis', dia: 'AKS diastolinis', rr: 'KD', spo2: 'SpO₂', temp: 'Temperatūra', gcs: 'GKS' };
  function vStrip(key, cur) {
    const on = cur === undefined || cur === null ? '' : String(cur);
    return `<div class="mqstrip" role="listbox" aria-label="${esc(VLB[key])}" data-key="vit:${key}">` + VRNG[key]().map(x =>
      `<button class="mqc mqsi${x === on ? ' on' : ''}${!on && x === VDEF[key] ? ' mqdef' : ''}" role="option" aria-selected="${x === on}" data-pa="qv" data-v="${x}">${x}</button>`).join('') + '</div>';
  }
  function centerStrip(st) { const t = st.querySelector('.mqsi.on') || st.querySelector('.mqdef'); st.scrollLeft = t ? t.offsetLeft - (st.clientWidth - t.offsetWidth) / 2 : 0; }
  const vKey = () => SH.fk === 'bp' ? (SH.bpd ? 'dia' : 'sys') : SH.fk;
  let stripT = 0;
  function stripSettle(st) {
    if (!SH || SH.kind !== 'vit' || !st.isConnected || st.dataset.key !== 'vit:' + vKey()) return;
    const c = st.getBoundingClientRect(), cx = c.left + c.width / 2; let best = null, bd = 1e9;
    st.querySelectorAll('.mqsi').forEach(b => { const r = b.getBoundingClientRect(), dd = Math.abs(r.left + r.width / 2 - cx); if (dd < bd) { bd = dd; best = b; } });
    if (best && !best.classList.contains('on')) { SH.v[vKey()] = best.dataset.v; SH.rk = vKey(); draw(); } // pirmas klaviatūros skaitmuo pakeis juostos vertę
  }
  const VFS = [['hr', 'Pulsas', '/min'], ['bp', 'AKS', 'mm Hg'], ['rr', 'KD', '/min'], ['spo2', 'SpO₂', '%'], ['temp', 'T', '°C'], ['gcs', 'GKS', '3–15'], ['pain', 'Skausmas', '0–10'], ['crt', 'Kapil. prisipild.', 's']];
  const crtLb = v => (CRT.find(y => y[0] === v) || ['', ''])[1];
  function body() {
    const s = SH, x = X(s.pid);
    if (!x) return { title: '', h: '', foot: '' };
    switch (s.kind) {
      case 'vit': {
        const V = s.v, P0 = x.vits[x.vits.length - 1] || null;
        const shown = k => k === 'bp' ? (V.sys ? V.sys + '/' + (V.dia || '') : '—') : k === 'crt' ? (V.crt ? crtLb(V.crt) : '—') : (V[k] !== '' && V[k] != null ? V[k] : '—');
        const prevOf = k => { if (!P0) return ''; if (k === 'bp') return has(P0.sys) ? P0.sys + (has(P0.dia) ? '/' + P0.dia : '') : ''; if (k === 'crt') return P0.crt ? crtLb(P0.crt) : ''; return has(P0[k]) ? String(k === 'temp' ? fmt1(P0[k]) : P0[k]) : ''; };
        const ab = k => k === 'bp' ? abn('sys', V.sys, x.r.tbi) : abn(k, String(V[k] || '').replace(',', '.'), x.r.tbi);
        let h = tRow() + '<div class="mqavpu" role="radiogroup" aria-label="Sąmonė (AVPU)">' + AVPU.map(([k, t]) => `<button role="radio" aria-checked="${V.avpu === k}" class="${V.avpu === k ? 'on' : ''}" data-pa="av" data-v="${k}"><b>${k}</b><small>${t}</small></button>`).join('') + '</div>' +
          '<div class="mqvf n7" role="tablist" aria-label="Rodiklis">' + VFS.map(([k, lb]) => `<button role="tab" aria-selected="${s.fk === k}" class="${s.fk === k ? 'on' : ''}${ab(k) ? ' ab' : ''}" data-pa="fk" data-v="${k}"><span>${lb}</span><b>${esc(shown(k))}</b>${prevOf(k) ? `<small class="mqpv">anksčiau ${esc(prevOf(k))}</small>` : ''}</button>`).join('') + '</div>';
        const f = VFS.find(y => y[0] === s.fk);
        if (s.fk === 'bp') h += `<div class="mqdisp"><button class="mqbp${s.bpd ? '' : ' cur'}" data-pa="bpd" data-v="0" aria-label="Sistolinis">${esc(V.sys || '—')}</button><span>/</span><button class="mqbp${s.bpd ? ' cur' : ''}" data-pa="bpd" data-v="1" aria-label="Diastolinis">${esc(V.dia || '—')}</button><small>mm Hg · ${s.bpd ? 'diastolinis' : 'sistolinis'}</small></div>` + vStrip(s.bpd ? 'dia' : 'sys', s.bpd ? V.dia : V.sys) + kpad('kp', kDel('kp'), '<button data-pa="kp" data-v="next" class="nx">Toliau ›</button>');
        else if (s.fk === 'pain') h += `<div class="mqdisp"><b class="cur">${esc(has(V.pain) ? V.pain : '—')}</b><small>skausmas 0–10</small></div><div class="mqpain" role="radiogroup" aria-label="Skausmo skalė">` + Array.from({ length: 11 }, (_, i) => `<button role="radio" aria-checked="${V.pain === String(i)}" class="${V.pain === String(i) ? 'on' : ''}" data-pa="pain" data-v="${i}">${i}</button>`).join('') + '</div>';
        else if (s.fk === 'crt') h += `<div class="mqdisp"><b class="cur${ab('crt') ? ' ab' : ''}">${esc(V.crt ? crtLb(V.crt) : '—')}</b><small>kapiliarų prisipildymas</small></div><div class="mqcrt" role="radiogroup" aria-label="Kapiliarų prisipildymas">` + CRT.map(([k, t]) => `<button role="radio" aria-checked="${V.crt === k}" class="${V.crt === k ? 'on' : ''}" data-pa="crt" data-v="${esc(k)}">${t}</button>`).join('') + '</div>';
        else h += `<div class="mqdisp"><b class="cur${ab(s.fk) ? ' ab' : ''}">${esc(has(V[s.fk]) && V[s.fk] !== '' ? V[s.fk] : '—')}</b><small>${esc(f[2])}</small></div>` +
          vStrip(s.fk, V[s.fk]) + (s.fk === 'temp' ? kpad('kp', '<button data-pa="kp" data-v=",">,</button>', kDel('kp')) + '<div class="mqrow"><button class="mqc" data-pa="kp" data-v="next">Toliau ›</button></div>' : kpad('kp', kDel('kp'), '<button data-pa="kp" data-v="next" class="nx">Toliau ›</button>'));
        return { title: 'Rodikliai', h, foot: `<button class="btn pri mqsave" data-pa="save">Įrašyti ${dhm(shTs())} matavimą</button>` };
      }
      case 'io': {
        const L = s.k === 'in' ? IN_T : OUT_T, q = s.k === 'in' ? [100, 250, 500, 1000] : [50, 100, 200, 500];
        let h = '<div class="mqrow">' + L.map(([k, t]) => `<button class="mqc${s.typ === k ? ' on' : ''}" data-pa="typ" data-v="${k}" aria-pressed="${s.typ === k}">${t}</button>`).join('') + '</div>' +
          `<div class="mqdisp"><b class="cur">${esc(s.ml || '0')}</b><small>ml</small></div><div class="mqrow">` + q.map(m => `<button class="mqc${String(m) === s.ml ? ' on' : ''}" data-pa="q" data-v="${m}">${m} ml</button>`).join('') + '</div>' +
          kpad('ml', '<button data-pa="ml" data-v="clr" aria-label="Išvalyti">C</button>', kDel('ml')) + '<div class="mqlab">Laikas</div>' + tRow(TBACK.concat([[60, '−1<span class="mqtos"> val.</span>']])) +
          `<label class="mqf">Pastaba<input class="inp" data-si="note" data-dict value="${esc(s.note)}" placeholder="${s.k === 'in' ? 'pvz. Ringerio laktatas, visas kraujas O' : 'pvz. drenas D'}" autocomplete="off"></label>`;
        const ok2 = +s.ml > 0;
        return { title: s.k === 'in' ? 'Įvesta (skysčiai)' : 'Išskirta', h, foot: `<button class="btn pri mqsave" data-pa="save"${ok2 ? '' : ' disabled'}>${ok2 ? 'Įrašyti: ' + esc(ioName(s.k, s.typ)) + ' ' + s.ml + ' ml · ' + dhm(shTs()) : 'Įveskite kiekį'}</button>` };
      }
      case 'med': {
        const isInt = s.mk === 'int', v = !isInt && drugOf(s.name), qd = v ? ((TCFG.qd || {})[v.id] || []) : [];
        if (s.dvId === undefined) s.dvId = v ? v.id : '';
        const names = isInt ? INTS : (E.vaistai || []).filter(y => typeof ok !== 'function' || ok(y.lygis)).map(dname);
        let h = `<label class="mqf">${isInt ? 'Veiksmas' : 'Vaistas'}<input class="inp" id="pc-mname" data-si="name" data-dict value="${esc(s.name)}" placeholder="${isInt ? 'Veiksmas' : 'Vaisto pavadinimas'}" autocomplete="off"></label>` +
          (names.indexOf(s.name) >= 0 && !s.pick ? `<div class="mqrow"><button class="mqc sm on" data-pa="name" data-v="${esc(s.name)}" aria-pressed="true">${esc(s.name)}</button><button class="mqc sm" data-pa="pick">Keisti</button></div>` // pasirinkus – sąrašas suskleidžiamas, dozė matoma iškart
            : names.length ? '<div class="mqrow">' + names.map(n => `<button class="mqc sm${s.name === n ? ' on' : ''}" data-pa="name" data-v="${esc(n)}">${esc(n)}</button>`).join('') + '</div>' : '');
        if (!isInt) {
          if (qd.length) h += '<div class="mqlab">Dozė (iš gido)</div><div class="mqrow">' + qd.map(([r, a, u, n, qn], i) => `<button class="mqc big${s.dose === a + ' ' + u && s.route === r && (!qn || (s.qn || s.name) === qn) ? ' on' : ''}" data-pa="qd" data-v="${esc(r + '|' + a + ' ' + u + '|' + i)}"><b>${esc((n ? n + ' ' : '') + a + ' ' + u)}</b><small>${esc(r)}</small></button>`).join('') + '</div>';
          h += `<label class="mqf">Dozė<input class="inp" data-si="dose" value="${esc(s.dose)}" placeholder="pvz. 1 g" autocomplete="off"></label>` +
            '<div class="mqlab">Būdas</div><div class="mqrow">' + ROUTES.map(r => `<button class="mqc${s.route === r ? ' on' : ''}" data-pa="route" data-v="${r}" aria-pressed="${s.route === r}">${r}</button>`).join('') + '</div>' +
            '<div class="mqlab">Kartoti kas</div><div class="mqrow">' + MIVL.map(([m, t]) => `<button class="mqc${s.ivl === m ? ' on' : ''}" data-pa="ivl" data-v="${m}" aria-pressed="${s.ivl === m}">${t}</button>`).join('') + '</div>' +
            (v ? `<div class="mqrow"><a class="mqc" href="#/vaistas/${esc(v.id)}">Dozės gide ›</a></div>` : '');
        }
        h += '<div class="mqlab">Laikas</div>' + tRow() + `<label class="mqf">Pastaba<input class="inp" data-si="note" data-dict value="${esc(s.note)}" autocomplete="off"></label>`;
        const nm = String((!isInt && s.qn) || s.name || '').trim(), okd = isInt || String(s.dose || '').trim();
        return { title: isInt ? 'Veiksmas' : 'Vaistas', h, foot: `<button class="btn pri mqsave" data-pa="save"${nm && okd ? '' : ' disabled'}>${!nm ? 'Įveskite pavadinimą' : !okd ? 'Įveskite dozę' : 'Įrašyti: ' + esc([nm, s.dose, isInt ? '' : s.route].filter(Boolean).join(' ')) + ' · ' + dhm(shTs())}</button>` };
      }
      case 'kg': {
        const h = '<div class="mqrow">' + [60, 70, 80, 90, 100, 110, 120].map(k => `<button class="mqc${String(k) === s.buf ? ' on' : ''}" data-pa="kgq" data-v="${k}">${k} kg</button>`).join('') + '</div>' +
          `<div class="mqdisp"><b class="cur">${esc(s.buf || '—')}</b><small>kg</small></div>` + kpad('kg', '<button data-pa="kg" data-v="clr" aria-label="Išvalyti">C</button>', kDel('kg'));
        const ok2 = +s.buf >= 3 && +s.buf <= 250;
        return { title: 'Svoris', h, foot: `<button class="btn pri mqsave" data-pa="save"${ok2 ? '' : ' disabled'}>${ok2 ? 'Gerai · ' + s.buf + ' kg' : 'Svoris 3–250 kg'}</button>` };
      }
      case 'eta': {
        const b = s.buf || '', d = (b + '____').slice(0, 4), val = b.length === 4 ? b.slice(0, 2) + ':' + b.slice(2) : '', ok2 = /^([01]\d|2[0-3]):[0-5]\d$/.test(val);
        const h = (x.r.eta ? `<p class="muted mqhint">Dabar: <b>${hm(x.r.eta)}</b></p>` : '') + '<div class="mqrow">' + [[30, '+30 min'], [60, '+1 val.'], [120, '+2'], [240, '+4'], [480, '+8'], [720, '+12'], [1440, '+24']].map(([m, l]) => `<button class="mqc" data-pa="rel" data-v="${m}">${l}</button>`).join('') + '</div>' +
          `<div class="mqdisp"><b class="cur">${(d.slice(0, 2) + ':' + d.slice(2)).replace(/_/g, '–')}</b><small>valandos : minutės</small></div>` + kpad('tkp', '<button data-pa="tkp" data-v="clr" aria-label="Išvalyti">C</button>', kDel('tkp'));
        return { title: 'Numatomas evakuacijos laikas', h, foot: '<div class="mqg2">' + (x.r.eta ? '<button class="btn mqsave" data-pa="etaclr">Išvalyti</button>' : '') + `<button class="btn pri mqsave" data-pa="save"${ok2 ? '' : ' disabled'}>${ok2 ? 'Gerai · ' + val : 'Įveskite laiką'}</button></div>` };
      }
      case 'tm': {
        const b = s.buf || '', d = (b + '____').slice(0, 4), ok2 = tmVal(s) > 0;
        const h = '<div class="mqrow mqtday" role="radiogroup" aria-label="Diena">' + [[0, 'Šiandien'], [1, 'Vakar']].map(([k, l]) => `<button class="mqc${s.day === k ? ' on' : ''}" role="radio" aria-checked="${s.day === k}" data-pa="tday" data-v="${k}">${l}</button>`).join('') + '</div>' +
          `<div class="mqdisp"><b class="cur">${(d.slice(0, 2) + ':' + d.slice(2)).replace(/_/g, '–')}</b><small>valandos : minutės</small></div>` + kpad('tkp', '<button data-pa="tkp" data-v="clr" aria-label="Išvalyti">C</button>', kDel('tkp'));
        return { title: 'Kada atlikta?', h, foot: `<button class="btn pri mqsave" data-pa="save"${ok2 ? '' : ' disabled'}>${ok2 ? 'Gerai · ' + (s.day ? 'vakar ' : 'šiandien ') + hm(tmVal(s)) : b.length === 4 ? 'Laikas ateityje' : 'Įveskite laiką'}</button>` };
      }
      case 'pt': {
        const c = x.c, r = x.r, inp = (k, lb, v, ph) => `<label class="mqf">${lb}<input class="inp" data-si="${k}" data-dict value="${esc(v)}" placeholder="${esc(ph || '')}" autocomplete="off"></label>`;
        let h = inp('c:id', 'ID, šaukinys', c.id, 'be vardo ir pavardės') +
          '<div class="mqrow">' + [['V', 'Vyras'], ['M', 'Moteris']].map(([k, t]) => `<button class="mqc${c.sex === k ? ' on' : ''}" data-pa="sex" data-v="${k}">${t}</button>`).join('') + '</div>' +
          inp('r:age', 'Amžius', r.age, 'metai') +
          '<div class="mqrow">' + ['LT karys', 'Sąjungininkas', 'Civilis', 'Priešo karys'].map(t => `<button class="mqc sm${r.status === t ? ' on' : ''}" data-pa="status" data-v="${esc(t)}">${esc(t)}</button>`).join('') + '</div>' +
          '<div class="mqlab">Mechanizmas</div><div class="mqrow">' + (MC.MECH || []).map(([m]) => `<button class="mqc sm${(c.mech || []).indexOf(m) >= 0 ? ' on' : ''}" data-pa="mech" data-v="${esc(m)}">${esc(m)}</button>`).join('') + '</div>' +
          inp('c:mechTxt', 'Mechanizmas – patikslinimas', c.mechTxt, 'pvz. minosvaidžio mina') + inp('c:injTxt', 'Sužalojimai, problemos', c.injTxt, 'schemos žymės – nukentėjusiojo kortelėje') +
          inp('c:allerg', 'Alergijos', c.allerg, 'nežinoma / nėra / …') + inp('r:hist', 'Ligos, operacijos, vaistai', r.hist, '');
        h += `<div class="mqrow"><button class="mqc" data-pa="totr">⏱ Trauma ${x.tInj ? dhm(x.tInj) : '—'}</button><button class="mqc" data-pa="tokg">⚖ ${x.kg ? x.kg + ' kg' : 'Svoris'}</button><button class="mqc" data-pa="toeta">Evakuacija ${r.eta ? hm(r.eta) : '—'}</button></div>`;
        h += '<div class="mqlab">Evakuacijos kategorija</div><div class="mqrow">' + (MC.EVAC || []).map(([k, lt, en]) => `<button class="mqc sm${c.evac === k ? ' on' : ''}" data-pa="evac" data-v="${k}">${esc(lt + ' · ' + en)}</button>`).join('') + '</div>';
        h += '<div class="mqrow">' + `<button class="mqc${r.tbi ? ' on' : ''}" data-pa="tbi">${r.tbi ? '✓ ' : ''}Galvos trauma</button><button class="mqc${r.burns ? ' on' : ''}" data-pa="burns">${r.burns ? '✓ ' : ''}Nudegimai</button></div>`;
        return { title: 'Sužeistojo duomenys', h, foot: '<button class="btn pri mqsave" data-pa="close">Gerai</button>' };
      }
      case 'imp':
        return { title: 'Įkelti duomenis', h: '<p class="muted mqhint">Įklijuokite kitame telefone nukopijuotus duomenis. Sužeistieji bus pridėti prie esamų.</p><textarea class="inp" id="pc-imp" rows="6"></textarea>', foot: '<button class="btn pri mqsave" data-pa="save">Įkelti</button>' };
    }
    return { title: '', h: '', foot: '' };
  }
  function draw(first) {
    if (!SH || !shEl) return;
    const sb = shEl.querySelector('.mqshb'), y = sb ? sb.scrollTop : 0, a = document.activeElement, key = a && shEl.contains(a) && a.dataset ? [a.dataset.pa, a.dataset.v, a.dataset.si].join('|') : '';
    const B = body(), sl = Array.from(shEl.querySelectorAll('.mqstrip')).map(z => [z.dataset.key, z.scrollLeft]);
    shEl.innerHTML = '<div class="mqbg" data-pa="close" aria-hidden="true"></div>' +
      `<section class="mqsh" role="dialog" aria-modal="true" aria-labelledby="pcsht" tabindex="-1"><div class="mqshh">${SH.back ? '<button class="x" data-pa="back" aria-label="Atgal">‹</button>' : ''}<b id="pcsht">${esc(B.title)}</b><button class="x" data-pa="close" aria-label="Uždaryti">×</button></div>` +
      `<div class="mqshb">${B.h}</div><div class="mqshf">${B.foot}</div></section>`;
    document.documentElement.classList.add('mqopen');
    [document.querySelector('body > header'), app, document.getElementById('nav'), document.getElementById('glback')].forEach(e => { if (e && !e.hasAttribute('inert')) { e.setAttribute('inert', ''); shInert.push(e); } });
    try { if (typeof DICT !== 'undefined') DICT.enhance(shEl); } catch (e) {}
    const nb = shEl.querySelector('.mqshb'); if (nb && !first) nb.scrollTop = y;
    shEl.querySelectorAll('.mqstrip').forEach(z => { const q = sl.find(w => w[0] === z.dataset.key); if (q && !first) z.scrollLeft = q[1]; else centerStrip(z); });
    let f = key ? Array.from(shEl.querySelectorAll('[data-pa],[data-si]')).find(el => [el.dataset.pa, el.dataset.v, el.dataset.si].join('|') === key && !el.disabled) : null;
    if (!f) f = shEl.querySelector('.mqsh');
    try { f.focus({ preventScroll: true }); } catch (e) {}
  }
  function open(st, o) {
    o = o || {};
    const x = X(st.pid); if (!x) return;
    SH = Object.assign({ toff: 0 }, st, { pid: x.pid });
    if (!shEl) {
      shEl = document.createElement('div'); shEl.id = 'pcsh';
      shEl.addEventListener('click', e => { const el = e.target.closest('[data-pa]'); if (el && shEl.contains(el)) { e.preventDefault(); sact(el); } });
      shEl.addEventListener('input', e => sinput(e.target));
      shEl.addEventListener('pointerdown', e => { const z = e.target.closest && e.target.closest('.mqstrip'); if (z) z.dataset.u = '1'; }, true);
      shEl.addEventListener('wheel', e => { const z = e.target.closest && e.target.closest('.mqstrip'); if (z) z.dataset.u = '1'; }, { capture: true, passive: true });
      shEl.addEventListener('scroll', e => { const z = e.target; if (!z || !z.classList || !z.classList.contains('mqstrip') || !z.dataset.u) return; clearTimeout(stripT); stripT = setTimeout(() => { z.dataset.u = ''; stripSettle(z); }, 140); }, true);
      document.body.appendChild(shEl);
    }
    if (!o.swap) {
      shPrev = document.activeElement;
      try { if (o.replace && history.state && history.state.hb) history.replaceState(Object.assign({}, history.state, { hb: 0, pcs: 1 }), ''); else history.pushState(Object.assign({}, history.state, { pcs: 1 }), ''); } catch (e) {}
    }
    draw(true);
  }
  function close(viaPop) {
    if (!SH) return;
    SH = null; if (shEl) shEl.innerHTML = '';
    document.documentElement.classList.remove('mqopen');
    shInert.forEach(e => e.removeAttribute('inert')); shInert = [];
    if (!viaPop && history.state && history.state.pcs) { skipPop = true; try { history.back(); } catch (e) { skipPop = false; } }
    const p = shPrev; shPrev = null;
    keepY();
    if (p && p.isConnected && p.focus) { try { p.focus({ preventScroll: true }); } catch (e) {} }
  }
  addEventListener('popstate', e => { if (skipPop) { skipPop = false; return; } if (SH && !(e.state && e.state.pcs)) close(true); });
  addEventListener('hashchange', () => { if (SH) { SH = null; if (shEl) shEl.innerHTML = ''; document.documentElement.classList.remove('mqopen'); shInert.forEach(e => e.removeAttribute('inert')); shInert = []; } });
  addEventListener('keydown', e => { if (SH && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (SH.back) back(); else close(false); } }, true);
  const swap = st => { const b = SH ? Object.assign({}, SH) : null; open(Object.assign(st, { back: b }), { swap: true }); };
  const back = () => { const b = SH && SH.back; if (b) { SH = b; draw(true); } else close(false); };
  function sinput(t) {
    if (!SH || !t.dataset || !t.dataset.si) return;
    const k = t.dataset.si, v = t.value;
    if (k.indexOf('c:') === 0) { mcCard(SH.pid, c => { c[k.slice(2)] = v; }); return; }
    if (k.indexOf('r:') === 0) { upd(SH.pid, r => { r[k.slice(2)] = v; }); return; }
    // v3.8: ranka įvestas vaisto pavadinimas atpažintas (ar nebeatpažįstamas) – perpiešiamos greitosios dozės ir intervalas, fokusas lieka
    if (k === 'name' && SH.kind === 'med' && SH.mk !== 'int') {
      const nv = drugOf(v), id = nv ? nv.id : '';
      if (id !== (SH.dvId || '')) {
        const pv = SH.dvId ? (E.vaistai || []).find(y => y.id === SH.dvId) : null; setName(SH, v, pv); draw();
        const inp = shEl.querySelector('#pc-mname'); if (inp) { try { inp.focus({ preventScroll: true }); inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) {} }
        return;
      }
    }
    SH[k] = v; if (k === 'name') SH.qn = '';
    const f = shEl.querySelector('.mqshf'); if (f && (k === 'name' || k === 'dose')) { const B = body(); f.innerHTML = B.foot; }
  }
  function sact(el) {
    const d = el.dataset, v = d.v, s = SH; if (!s) return;
    switch (d.pa) {
      case 'close': return close(false);
      case 'back': return back();
      case 'toff': s.toff = +v || 0; s.tAbs = 0; return draw();
      case 'tother': return swap({ kind: 'tm', pid: s.pid, buf: s.tAbs ? hm(s.tAbs).replace(':', '') : '', day: s.tAbs && dayLb(s.tAbs) === 'vakar' ? 1 : 0 });
      case 'tday': s.day = +v || 0; return draw();
      // rodikliai
      case 'av': s.v.avpu = s.v.avpu === v ? '' : v; return draw();
      case 'fk': s.fk = v; s.bpd = 0; s.rk = vKey(); return draw();
      case 'bpd': s.bpd = +v; s.rk = vKey(); return draw();
      case 'crt': s.v.crt = s.v.crt === v ? '' : v; return draw();
      case 'pain': s.v.pain = s.v.pain === v ? '' : v; vNext(); return draw();
      case 'qv': s.v[vKey()] = v; s.rk = vKey(); vNext(); return draw();
      case 'kp': {
        if (v === 'next') { vNext(); return draw(); }
        // s.rk – vertė pasirinkta juostoje (ar laukas ką tik atvertas): pirmas skaitmuo ją pakeičia, kiti – prirašomi
        const k = vKey(); let cur = String(s.v[k] || '');
        if (v === 'del') { s.rk = null; s.v[k] = cur.slice(0, -1); }
        else if (v === ',') { if (s.fk === 'temp' && cur && cur.indexOf(',') < 0 && s.rk !== k) s.v[k] = cur + ','; }
        else { if (s.rk === k) { cur = ''; s.rk = null; } s.v[k] = (cur + v).slice(0, s.fk === 'temp' ? 4 : 3); }
        return draw();
      }
      case 'save': return save();
      // skysčiai
      case 'typ': s.typ = v; return draw();
      case 'q': s.ml = v; return draw();
      case 'ml': s.ml = v === 'del' ? String(s.ml || '').slice(0, -1) : v === 'clr' ? '' : (String(s.ml || '') + v).replace(/^0+/, '').slice(0, 5); return draw();
      // vaistai
      case 'pick': s.pick = 1; return draw();
      case 'name': setName(s, v, drugOf(s.name)); s.pick = 0; return draw();
      case 'qd': { const [r, a, i] = v.split('|'), dv = drugOf(s.name), q = dv ? ((TCFG.qd || {})[dv.id] || [])[+i] : null; s.route = r; s.dose = a; s.qn = (q && q[4]) || ''; autoIvl(s); return draw(); } // 5-as elementas – įrašo pavadinimas (kitas preparatas)
      case 'route': s.route = s.route === v ? '' : v; return draw();
      case 'ivl': s.ivl = +v || 0; return draw();
      // svoris, laikas
      case 'kgq': s.buf = v; return draw();
      case 'kg': s.buf = v === 'del' ? String(s.buf || '').slice(0, -1) : v === 'clr' ? '' : (String(s.buf || '') + v).slice(0, 3); return draw();
      case 'tkp': s.buf = v === 'del' ? String(s.buf || '').slice(0, -1) : v === 'clr' ? '' : (String(s.buf || '') + v).slice(0, 4); return draw();
      case 'rel': { const t = now() + (+v) * MIN; upd(s.pid, r => { r.eta = t; }); toast('Evakuacija ' + hm(t)); return back(); }
      case 'etaclr': upd(s.pid, r => { r.eta = 0; }); toast('Evakuacijos laikas išvalytas'); return back();
      // duomenys
      case 'sex': mcCard(s.pid, c => { c.sex = c.sex === v ? '' : v; }); return draw();
      case 'status': upd(s.pid, r => { r.status = r.status === v ? '' : v; }); return draw();
      case 'mech': mcCard(s.pid, c => { const i = (c.mech || []).indexOf(v); c.mech = c.mech || []; if (i >= 0) c.mech.splice(i, 1); else c.mech.push(v); }); return draw();
      case 'evac': mcCard(s.pid, c => { c.evac = c.evac === v ? '' : v; }); return draw();
      case 'tbi': upd(s.pid, r => { r.tbi = !r.tbi; }); return draw();
      case 'burns': upd(s.pid, r => { r.burns = !r.burns; }); return draw();
      case 'tokg': return swap({ kind: 'kg', pid: s.pid, buf: String(X(s.pid).kg || '') });
      case 'toeta': return swap({ kind: 'eta', pid: s.pid, buf: '' });
      case 'totr': { close(true); MC.sheet('time', { field: 'trauma' }); return; } // be history.back(): MIST laiko langas atsidaro iškart
    }
  }
  // Vaisto pavadinimas (sąrašas ar ranka): kitas vaistas – dozė išvaloma, būdas ir intervalas iš gido, viena greitoji dozė – iškart
  function setName(s, v, pv) {
    const nv = s.mk === 'int' ? null : drugOf(v);
    if (nv && (!pv || pv.id !== nv.id)) s.dose = '';
    s.name = v; s.qn = ''; s.dvId = nv ? nv.id : '';
    const q = nv ? ((TCFG.qd || {})[nv.id] || []) : [];
    if (nv) s.route = routeOf(nv);
    if (q.length === 1 && !s.dose) { s.route = q[0][0]; s.dose = q[0][1] + ' ' + q[0][2]; s.qn = q[0][4] || ''; }
    autoIvl(s);
  }
  function vNext() {
    const s = SH, V = s.v;
    if (s.fk === 'bp' && !s.bpd && V.sys) { s.bpd = 1; s.rk = 'dia'; return; }
    const i = VFS.findIndex(y => y[0] === s.fk); s.bpd = 0;
    if (i < VFS.length - 1) s.fk = VFS[i + 1][0];
    s.rk = vKey();
  }
  function save() {
    const s = SH, x = X(s.pid); if (!x) return;
    switch (s.kind) {
      case 'vit': {
        const v = { id: uid(), t: shTs() };
        const raw = { hr: s.v.hr, sys: s.v.sys, dia: s.v.dia, rr: s.v.rr, spo2: s.v.spo2, temp: s.v.temp, gcs: s.v.gcs };
        for (const [k, nm, , mn, mx] of VF) {
          const r0 = String(raw[k] || '').replace(',', '.'); if (r0 === '') continue;
          const n = +r0; if (isNaN(n) || n < mn || n > mx) { s.fk = k === 'sys' || k === 'dia' ? 'bp' : k; s.bpd = k === 'dia' ? 1 : 0; draw(); return toast(nm + ': ' + mn + '–' + mx); }
          v[k] = k === 'temp' ? Math.round(n * 10) / 10 : Math.round(n);
        }
        if (v.sys && v.dia && v.dia >= v.sys) { s.fk = 'bp'; s.bpd = 1; draw(); return toast('Diastolinis turi būti mažesnis'); }
        ['avpu', 'crt'].forEach(k => { if (s.v[k]) v[k] = s.v[k]; });
        if (has(s.v.pain) && s.v.pain !== '') v.pain = +s.v.pain;
        if (Object.keys(v).length <= 2) return toast('Įveskite bent vieną rodiklį');
        upd(s.pid, r => { r.vit.push(v); r.vit.sort((a, b) => a.t - b.t); if (r.vit.length > 500) r.vit = r.vit.slice(-500); });
        mcCard(s.pid, c => { c.vit = (c.vit || []).filter(y => +y.t !== v.t); c.vit.push(toMist(v)); c.vit.sort((a, b) => (+a.t || PT.hmTs(a.ts) || 0) - (+b.t || PT.hmTs(b.ts) || 0)); });
        if (s.mini) upd(s.pid, r => { if (!(+r.care.mini >= v.t)) r.care.mini = v.t; }); // rodikliai ir mini vizitas viena eilute – mini vizitas pažymimas kartu
        close(false); toast('Rodikliai įrašyti ' + dhm(v.t) + (s.mini ? ' · mini vizitas' : '')); return;
      }
      case 'io': {
        const ml = parseInt(s.ml, 10); if (!(ml > 0 && ml <= 10000)) return toast('Įveskite kiekį ml');
        const e = { id: uid(), k: s.k, type: s.typ, ml, t: shTs(), note: String(s.note || '').trim() };
        upd(s.pid, r => { r.io.push(e); });
        if (e.k === 'in' && (e.type === 'krist' || e.type === 'kraujas')) mcCard(s.pid, c => { c.rows = (c.rows || []).concat([{ g: e.type === 'kraujas' ? 'bl' : 'fl', name: e.note || ioName('in', e.type), dose: ml + ' ml', route: '', time: hm(e.t), t: e.t, src: 'pcc:' + e.id }]); });
        close(false); toast('Įrašyta: ' + ioName(e.k, e.type) + ' ' + ml + ' ml'); return;
      }
      case 'med': {
        const name = String((s.mk !== 'int' && s.qn) || s.name || '').trim(); if (!name) return toast('Įveskite pavadinimą');
        if (s.mk !== 'int' && !String(s.dose || '').trim()) return toast('Įveskite dozę');
        const m = { id: uid(), kind: s.mk, name, dose: String(s.dose || '').trim(), route: s.mk === 'int' ? '' : s.route || '', ivl: s.mk === 'int' ? 0 : s.ivl || 0, t: shTs(), note: String(s.note || '').trim() };
        upd(s.pid, r => { r.meds.push(m); const g = m.kind === 'int' && INTDEV[m.name]; if (g && r.dev && !r.dev[g]) r.dev[g] = m.t; }); // veiksmas (kateteris, IV …) – įjungia tos priemonės priminimus
        logMist(s.pid, m);
        close(false); toast('Įrašyta: ' + name); return;
      }
      case 'kg': {
        const kg = parseInt(s.buf, 10); if (!(kg >= 3 && kg <= 250)) return toast('Svoris 3–250 kg');
        const L = PT.list(); if ((L.pts[L.cur] || {}).pid === s.pid) LS.set(TCFG.pre + 'svoris', kg);
        toast('Svoris ' + kg + ' kg'); return back();
      }
      case 'eta': {
        const b = s.buf || ''; if (!/^\d{4}$/.test(b)) return toast('Įveskite VVMM');
        const hh = +b.slice(0, 2), mm = +b.slice(2); if (hh > 23 || mm > 59) return toast('Neteisingas laikas');
        const d0 = new Date(); d0.setHours(hh, mm, 0, 0); let t = d0.getTime(); if (t < now() - MIN) t += 24 * HR;
        upd(s.pid, r => { r.eta = t; }); toast('Evakuacija ' + hm(t)); return back();
      }
      case 'imp': return importText(document.getElementById('pc-imp').value);
      case 'tm': {
        const t = tmVal(s); if (!t) return toast(/^\d{4}$/.test(s.buf || '') ? 'Laikas ateityje – pasirinkite „Vakar“' : 'Įveskite VVMM');
        if (s.back) { s.back.tAbs = Math.min(t, now()); s.back.toff = -1; }
        return back();
      }
    }
  }
  // Žurnalo įrašas → MIST kortelė: vaistas – C lentelės eilutė (src 'pcc:id'), veiksmas – T pastabose
  function logMist(pid, m) {
    mcCard(pid, c => {
      if (m.kind === 'med') { const v = drugOf(m.name); c.rows = (c.rows || []).concat([{ g: v ? (v.id === 'nacl-hipert' ? 'fl' : MGRP[v.grupe] || 'ot') : 'ot', name: m.name, dose: m.dose, route: m.route, time: hm(m.t), t: m.t, src: 'pcc:' + m.id }]); }
      else { const tok = m.name + (m.note ? ' (' + m.note + ')' : '') + ' ' + dhm(m.t); if (String(c.txTxt || '').indexOf(tok) < 0) c.txTxt = [String(c.txTxt || '').trim(), tok].filter(Boolean).join('; '); }
    });
  }
  function unlogMist(pid, m) {
    mcCard(pid, c => {
      c.rows = (c.rows || []).filter(r => r.src !== 'pcc:' + m.id);
      if (m.kind === 'int') { const tok = m.name + (m.note ? ' (' + m.note + ')' : '') + ' ' + dhm(m.t); c.txTxt = String(c.txTxt || '').split('; ').filter(y => y !== tok).join('; '); }
    });
  }
  // Transfuzijos įrankis (KR, TCFG.krLog): perpiltas šviežio viso kraujo vienetas (450 ml) – į skysčių balansą „Kraujas / produktai“ ir kortelę; vienam perpylimui – vienas įrašas
  function krLog(w) {
    const x = X(); if (!x) return toast('Nėra sužeistojo');
    const t = +w.t2 || Date.now(), id = 'kr' + t.toString(36);
    if (x.r.io.some(e => e.id === id)) return toast('Šis vienetas jau įrašytas (' + dhm(t) + '). Kitam vienetui – „Naujas perpylimas“');
    const note = 'Šviežias visas kraujas' + (w.don || w.donG ? ' – donoras ' + [w.don, w.donG].filter(Boolean).join(' ') : '');
    const e = { id, k: 'in', type: 'kraujas', ml: 450, t, note };
    upd(x.pid, r => { r.io.push(e); r.io.sort((a, b) => a.t - b.t); });
    mcCard(x.pid, c => { c.rows = (c.rows || []).concat([{ g: 'bl', name: note, dose: '450 ml', route: '', time: hm(t), t, src: 'pcc:' + id }]); });
    toast('Įrašyta: kraujas 450 ml · ' + dhm(t) + ' – skysčių balansas ir kortelė' + (x.tot > 1 ? ' (sužeistasis #' + x.n + ')' : ''));
  }
  // Greiti veiksmai iš paciento ekrano / juostos (TCFG.hub.quickAct)
  function quick(k, o) {
    const x = X(); if (!x) return;
    if (k === 'pv' || k === 'pvm') return open({ kind: 'vit', pid: x.pid, v: {}, fk: 'hr', bpd: 0, mini: k === 'pvm' || !!(o && o.mini) }, o);
    if (k === 'pin' || k === 'pout') return open({ kind: 'io', pid: x.pid, k: k === 'pin' ? 'in' : 'out', typ: k === 'pin' ? 'krist' : 'slap', ml: '', note: '' }, o);
    if (k === 'pmed' || k === 'pint') return open({ kind: 'med', pid: x.pid, mk: k === 'pint' ? 'int' : 'med', name: '', dose: '', route: '', ivl: 0, note: '' }, o);
  }

  // ───────── veiksmai puslapyje (data-act="pc-…") ─────────
  function act(el) {
    const d = el.dataset, k = d.k;
    const pid = d.p || (X() || {}).pid; if (!pid) return;
    const up = fn => { upd(pid, fn); keepY(); };
    switch (d.act) {
      case 'pc-vit': if (d.p) PT.selectPid(d.p); return quick(d.mini ? 'pvm' : 'pv');
      case 'pc-alldone': return allDone(pid);
      case 'pc-io': return quick(k === 'out' ? 'pout' : 'pin');
      case 'pc-med': return quick(k === 'int' ? 'pint' : 'pmed');
      case 'pc-kg': return open({ kind: 'kg', pid, buf: String(X(pid).kg || '') });
      case 'pc-eta': return open({ kind: 'eta', pid, buf: '' });
      case 'pc-pt': return open({ kind: 'pt', pid });
      case 'pc-imp': return open({ kind: 'imp', pid });
      case 'pc-crit': return up(r => { r.crit = r.crit === k ? '' : k; r.vint = r.crit === 'crit' ? 15 : r.crit === 'ser' ? 240 : r.crit === 'non' ? 720 : 60; if (!r.start) r.start = now(); });
      case 'pc-crush': return up(r => { r.crush = !r.crush; if (r.crush) r.burns = false; });
      case 'pc-trend': return up(r => { r.trend = r.trend === k ? '' : k; });
      case 'pc-vint': return up(r => { r.vint = +k; });
      case 'pc-uoh': { const s = S(); s.uoh = +k; LS.set(SKEY, s); return keepY(); }
      case 'pc-burns': return up(r => { r.burns = !r.burns; if (r.burns) r.crush = false; });
      case 'pc-tbi': return up(r => { r.tbi = !r.tbi; });
      case 'pc-heat': return up(r => { if (r.care.sild) delete r.care.sild; else r.care.sild = now(); });
      case 'pc-dev': return up(r => { if (!r.dev) r.dev = DEV.reduce((o, d) => { o[d[0]] = r.created || 1; return o; }, {}); if (r.dev[k]) delete r.dev[k]; else r.dev[k] = now(); });
      case 'pc-off': return up(r => { if (r.off[k]) delete r.off[k]; else r.off[k] = 1; });
      case 'pc-care': { upd(pid, r => { r.care[k] = now(); }); toast('Atlikta ' + hm(now())); if (navigator.vibrate) navigator.vibrate(20); return keepY(); }
      case 'pc-again': { const x = X(pid), m = x && x.r.meds.find(y => y.id === k); if (!m) return; PT.selectPid(pid); return open({ kind: 'med', pid, mk: 'med', name: m.name, dose: m.dose, route: m.route, ivl: m.ivl, note: '' }); }
      case 'pc-sel': PT.selectPid(pid); if (location.hash === d.r) keepY(); else location.hash = d.r; return;
      case 'pc-evck': return up(r => { r.evck[k] = !r.evck[k]; });
      case 'pc-evac': mcCard(pid, c => { c.evac = c.evac === k ? '' : k; }); return keepY();
      case 'pc-vdel': {
        const x = X(pid), v = x && x.r.vit.find(y => y.id === k); if (!v) return;
        upd(pid, r => { r.vit = r.vit.filter(y => y.id !== k); });
        let mv = null; mcCard(pid, c => { let i = (c.vit || []).findIndex(y => +y.t === v.t); if (i < 0) i = (c.vit || []).findIndex(y => !y.t && y.ts === hm(v.t)); if (i >= 0) { mv = c.vit[i]; c.vit.splice(i, 1); } });
        keepY(); toastAct('Matavimas ištrintas', 'Atšaukti', () => { upd(pid, r => { r.vit.push(v); r.vit.sort((a, b) => a.t - b.t); }); if (mv) mcCard(pid, c => { c.vit.push(mv); c.vit.sort((a, b) => (+a.t || PT.hmTs(a.ts) || 0) - (+b.t || PT.hmTs(b.ts) || 0)); }); keepY(); });
        return;
      }
      case 'pc-iodel': {
        const x = X(pid), e = x && x.r.io.find(y => y.id === k); if (!e) return;
        upd(pid, r => { r.io = r.io.filter(y => y.id !== k); }); MC.dropSrc('pcc:' + e.id);
        keepY(); toastAct('Įrašas ištrintas', 'Atšaukti', () => { upd(pid, r => { r.io.push(e); r.io.sort((a, b) => a.t - b.t); }); if (e.k === 'in' && (e.type === 'krist' || e.type === 'kraujas')) mcCard(pid, c => { c.rows.push({ g: e.type === 'kraujas' ? 'bl' : 'fl', name: e.note || ioName('in', e.type), dose: e.ml + ' ml', route: '', time: hm(e.t), t: e.t, src: 'pcc:' + e.id }); }); keepY(); });
        return;
      }
      case 'pc-mdel': {
        const x = X(pid), m = x && x.r.meds.find(y => y.id === k); if (!m) return;
        let gone = []; if (m.src) mcCard(pid, c => { gone = (c.rows || []).filter(y => rowKey(y) === m.src); c.rows = (c.rows || []).filter(y => rowKey(y) !== m.src); }); // iš kortelės – ir kortelės eilutė
        upd(pid, r => { r.meds = r.meds.filter(y => y.id !== k); }); if (!m.src) unlogMist(pid, m);
        keepY(); toastAct('Įrašas ištrintas', 'Atšaukti', () => { if (gone.length) mcCard(pid, c => { c.rows = (c.rows || []).concat(gone); }); upd(pid, r => { r.meds.push(m); r.meds.sort((a, b) => a.t - b.t); }); if (!m.src) logMist(pid, m); keepY(); });
        return;
      }
      // turniketai
      case 'pc-tqadd': PT.selectPid(pid); MC.sheet('tq', { k }); return; // galūnė pasirinkta – MIST turniketo langas klausia laiko
      case 'pc-tqconv': {
        const x = X(pid), q = x && tqs(x).find(z => z.k === k); if (!q) return;
        const t = now(), m = { id: uid(), kind: 'int', name: 'Turniketo konversija', dose: '', route: '', ivl: 0, t, note: q.limb.toLowerCase() };
        upd(pid, r => { r.tqx[k] = { tm: q.tm, ts: q.t, conv: t }; r.meds.push(m); }); logMist(pid, m);
        toast('Konvertuotas ' + hm(t)); return keepY();
      }
      case 'pc-tqdel': {
        if (!confirm('Pašalinti turniketo įrašą (' + MC.tqName(k) + ')?')) return;
        mcCard(pid, c => { if (c.tq) delete c.tq[k]; if (!MC.TQ.some(([q]) => (c.tq || {})[q] && c.tq[q].on)) c.tx = (c.tx || []).filter(y => y !== 'tq'); });
        upd(pid, r => { delete r.tqx[k]; }); laikaiTurn(pid); return keepY();
      }
      // perdavimas
      case 'pc-tcread': { const x = X(pid); return readMode('Telekonsultacija', readLines(teleLines(x)), [['Kopijuoti', () => copyText(teleText(x))]]); }
      case 'pc-tccopy': return copyText(teleText(X(pid)));
      case 'pc-tcshare': return shareText('Telekonsultacija', teleText(X(pid)));
      case 'pc-atread': { const x = X(pid); return readMode('ATMISTER', readLines(atmistLines(x)), [['Kopijuoti', () => copyText(atmistText(x))]]); }
      case 'pc-atcopy': return copyText(atmistText(X(pid)));
      case 'pc-atshare': return shareText('ATMISTER', atmistText(X(pid)));
      case 'pc-exp': return copyText(JSON.stringify(exportAll()));
    }
  }
  function onInput(t) {
    const k = t.dataset.pc || '';
    if (k.indexOf('tc:') === 0) {
      const x = X(); if (!x) return;
      upd(x.pid, r => { r.tc[k.slice(3)] = t.value; });
      const y = X(), o = document.getElementById('pc-tc-out'), a = document.getElementById('pc-at-out');
      if (o) o.textContent = teleText(y); if (a) a.textContent = atmistText(y);
    } else if (k.indexOf('set:') === 0) { const s = S(); s[k.slice(4)] = t.value; LS.set(SKEY, s); }
  }
  // Periodiškai: priminimų ženkliukas ir „vėluoja … min“ tekstai (kai niekas neredaguojama)
  function tick() {
    nav();
    const r = route().p[0], ae = document.activeElement;
    if (['pacientas', 'priminimai', 'turniketai', 'evakuacija', 'laikrodis'].indexOf(r) < 0) return; // laikrodis – rodyklė ir taškai perpiešiami kas 30 s
    if (SH || (MC.sheetOpen && MC.sheetOpen()) || HUB.isOpen() || (ae && /INPUT|TEXTAREA|SELECT/.test(ae.tagName))) return;
    const rd = document.getElementById('rd'); if (rd && !rd.hidden) return;
    keepY();
  }

  // ───────── duomenys: kopijavimas / įkėlimas, QR ─────────
  function exportAll() {
    PT.sync(); const L = PT.list(), o = all();
    return { app: 'pcc-gidas', v: 2, t: now(), pts: L.pts.map(p => { const c = Object.assign({}, p.card); delete c.pid; return { card: c, pcc: o[p.pid] || null, laikai: PT.get(p.pid, 'laikai'), kg: +PT.get(p.pid, 'svoris') || 0 }; }) };
  }
  function importText(txt) {
    let o; try { o = JSON.parse(txt); } catch (e) { return toast('Netinkami duomenys'); }
    const L = o && Array.isArray(o.pts) ? o.pts : null; if (!L || !L.length) return toast('Sužeistųjų nerasta');
    let n = 0;
    L.forEach(p => {
      if (!p || typeof p !== 'object' || !p.card || typeof p.card !== 'object') return;
      const c = Object.assign({}, p.card); delete c.pid;
      const pid = PT.add(c); n++;
      if (p.laikai && typeof p.laikai === 'object') LS.set(TCFG.laikai, p.laikai);
      if (+p.kg > 0 && +p.kg < 400) LS.set(TCFG.pre + 'svoris', +p.kg);
      if (p.pcc && typeof p.pcc === 'object') importRec(pid, p.pcc, false);
    });
    close(true); toast('Įkelta: ' + n); location.hash = '#/pacientas?t=apz';
  }
  const exportRec = pid => { const r = all()[pid]; if (!r) return null; const o = norm(r); return o; };
  const hasData = () => { const x = X(); return !!(x && (x.r.vit.length || x.r.io.length || x.r.meds.length || Object.keys(x.r.care).length || x.r.tc.req || x.r.tc.exam)); };
  function importRec(pid, o, merge) {
    if (!pid || !o || typeof o !== 'object') return;
    const inc = norm(o);
    const o2 = all();
    if (!merge || !o2[pid]) { inc.created = +inc.created || now(); o2[pid] = inc; LS.set(KEY, o2); return; }
    upd(pid, r => {
      ['vit', 'io', 'meds'].forEach(k => { const ids = r[k].map(y => y.id); inc[k].forEach(y => { if (ids.indexOf(y.id) < 0) r[k].push(y); }); r[k].sort((a, b) => a.t - b.t); });
      ['care', 'evck', 'tqx'].forEach(k => { Object.keys(inc[k]).forEach(q => { if (!r[k][q]) r[k][q] = inc[k][q]; }); });
      ['age', 'status', 'hist'].forEach(k => { if (!r[k] && inc[k]) r[k] = inc[k]; });
      Object.keys(inc.tc).forEach(q => { if (!r.tc[q] && inc.tc[q]) r.tc[q] = inc.tc[q]; });
      if (!r.eta && inc.eta) r.eta = inc.eta;
    });
  }
  const recSummary = o => { const r = norm(o); return [r.vit.length ? plural(r.vit.length, ['matavimas', 'matavimai', 'matavimų']) : '', r.io.length ? plural(r.io.length, ['skysčių įrašas', 'skysčių įrašai', 'skysčių įrašų']) : '', r.meds.length ? plural(r.meds.length, ['vaistas / veiksmas', 'vaistai / veiksmai', 'vaistų / veiksmų']) : ''].filter(Boolean).join(' · ') || 'stebėjimo lapas'; };

  // ───────── nustatymai, paieška, šaltiniai ─────────
  const settings = () => `<label class="lbl" for="pc-contact">Ryšys (dažnis, tel.) – telekonsultacijos įžangai</label><input class="inp" id="pc-contact" data-pc="set:contact" value="${esc(S().contact || '')}" autocomplete="off">`;
  const dataSettings = () => '<h2>Duomenų perkėlimas</h2><div class="acts"><button class="btn" data-act="pc-exp">Kopijuoti duomenis</button><button class="btn" data-act="pc-imp">Įkelti duomenis</button></div><p class="muted">Visų sužeistųjų kortelės, stebėjimo lapai ir laikai – tekstu kitam telefonui (pvz. per šifruotą pokalbį). Vienam pacientui – QR kodas (Perduoti).</p>';
  const sourceRows = () => Object.keys(SRC).map(k => `<a class="row" href="${SRC[k][1]}" target="_blank" rel="noopener"><div>${esc(SRC[k][0])}<small>${esc(SRC[k][1].replace(/^https?:\/\//, '').split('/')[0])}</small></div><span class="ar">↗</span></a>`).join('');
  const remSettings = () => '<h2>Priminimai</h2><p class="muted">Priežiūros grafikas (JTS CPG ID 70), gyvybiniai rodikliai pagal būklę, vaistų kartojimas ir turniketų langai (2 ir 6 val.) primenami automatiškai, kai sužeistajam įrašyti pirmi duomenys – juosta, ženkliukas „Priminimai“, vibracija. Veikia, kol programėlė atidaryta' + (/iPhone|iPad/.test(navigator.userAgent) ? ' (iPhone – tik atidarius)' : '') + '.</p>';
  const searchTools = () => [
    ['#/pacientas?t=rod', 'Stebėjimo lapas – rodikliai', 'Pulsas, AKS, KD, SpO₂, T, GKS; blogėjimas, tendencijos', 'rodikliai stebėjimo lapas flowsheet gyvybiniai požymiai pulsas spaudimas aks saturacija temperatūra gks avpu šoko indeksas'],
    ['#/pacientas?t=sks', 'Skysčių balansas ir diurezė', 'Įvesta / išskirta, 1 val., nuo traumos, 24 val.; ml/kg/val.', 'skysčiai balansas diurezė šlapimas ml kg val įvesta išskirta infuzija kraujas drenas'],
    ['#/pacientas?t=vst', 'Vaistų ir veiksmų žurnalas', 'Kitos dozės priminimas', 'vaistai žurnalas dozė kartoti veiksmai intervencijos kateteris drenas'],
    ['#/pacientas?t=prz', 'Priežiūros grafikas', 'Vartymas, burnos priežiūra, linijos, žaizdos, maitinimas (JTS ID 70)', 'priežiūra slauga grafikas vartyti pragulos burna linijos žaizdos tvarsčiai kateteris maitinimas neurologinė nursing'],
    ['#/turniketai', 'Turniketai – laikų langai', 'Konversija iki 2 val., 2–6 val. langas, > 6 val. nenuimti', 'turniketas turniketai konversija laikas 2 val 6 val nenuimti'],
    ['#/telekonsultacija', 'Telekonsultacija ir ATMISTER', 'Pranešimas gydytojui konsultantui, perdavimas', 'telekonsultacija telemedicina konsultacija gydytojas skambutis atmister perdavimas handover'],
    ['#/evakuacija', 'Pasiruošimas evakuacijai', 'Kontrolinis sąrašas, kategorija, laikas', 'evakuacija pasiruošimas medevac pakavimas neštuvai sąrašas'],
    ['#/priminimai', 'Priminimai', 'Vėluojantys ir artėjantys darbai', 'priminimai vėluoja darbai laikmatis'],
    ['#/laikrodis', 'Paros priežiūros laikrodis', '24 val. ciferblatas: rodikliai, vartymas, vaistai, žaizdos, mini vizitas', 'laikrodis paros ciferblatas žiedai grafikas priežiūra rodikliai vartymas vaistai žaizdos tvarsčiai mini vizitas 24 val para']
  ];

  return { st, sec, timers, page, remView, homeBanner, nav, barExtra, quick, act, onInput, tick, settings, dataSettings, sourceRows, remSettings, searchTools,
    remHook, remDone, remSnz, remCount, importZ, krLog, isPcc, exportRec, importRec, hasData, recSummary, exportAll, importText,
    // testams ir kitiems moduliams
    X, careState, medState, urine, ioTot, tqs, tqState, teleText, atmistText, worse, abn };
})();

// ───────── Paciento ekranas (pacientas.js) ir priminimai (REM): PCC nustatymai ─────────
TCFG.remHook = (p, push, now) => PC.remHook(p, push, now);
TCFG.remDone = k => PC.remDone(k);
TCFG.remSnz = k => PC.remSnz(k);   // atidėjimas – kiekvienam grupės darbui
TCFG.remCount = () => PC.remCount(); // programėlės ženkliukas = „Priminimai“ eilučių skaičius
TCFG.remSettings = () => PC.remSettings();
TCFG.hub = {
  get listDefaults() { return (E.fazes || []).map(f => (f.lists || [])[0]).filter(id => id && (E.sarasai || {})[id]).slice(0, 3); },
  listOf: (p, q) => { if (p[0] === 's') return p[1] || ''; if (p[0] !== 'f') return ''; const f = (E.fazes || []).find(x => x.id === p[1]); return f ? (f.lists || [])[+q.t || 0] || '' : ''; },
  listSkip: () => false,
  weight: true, // svoris – diurezei (ml/kg/val.) ir dozių skaičiuoklei
  get drugs() { return Array.isArray(E.daznVaistai) ? E.daznVaistai : (E.vaistai || []).slice(0, 6).map(v => v.id); },
  drugOk: v => ok(v.lygis), drugTag: v => isAdv(v.lygis) ? tag(v.lygis) : '',
  noBar: ['pacientas', 'mist', 'skenuoti', 'qr-priimti', 'egzaminas', 'vertinimas', 'telekonsultacija', 'turniketai', 'evakuacija', 'laikrodis'],
  quick: [['pv', '+ Rodikliai', 1], ['pin', '+ Įvesta', 1], ['pout', '+ Išskirta', 1], ['pmed', '+ Vaistas', 1], ['tq', '+ Turniketas'], ['mk', '+ Žymė schemoje']],
  sheetQuick: [['pv', '+ Rodikliai', 1], ['pmed', '+ Vaistas', 1], ['pin', '+ Įvesta'], ['pout', '+ Išskirta'], ['prz', 'Priežiūra'], ['perduoti', 'Perduoti']],
  quickKeys: ['pv', 'pvm', 'pin', 'pout', 'pmed', 'pint'],
  quickAct: (k, o) => PC.quick(k, o),
  go: { prz: '#/pacientas?t=prz', rod: '#/pacientas?t=rod', sks: '#/pacientas?t=sks', vst: '#/pacientas?t=vst' },
  handoff: () => [],
  timers: () => PC.timers(),
  tabs: [['apz', 'Apžvalga'], ['rod', 'Rodikliai'], ['sks', 'Skysčiai'], ['vst', 'Vaistai'], ['prz', 'Priežiūra'], ['kortele', 'Kortelė'], ['perduoti', 'Perduoti']],
  overview: (x, H) => PC.sec('apz', x, H),
  sections: { rod: (x, H) => PC.sec('rod', x, H), sks: (x, H) => PC.sec('sks', x, H), vst: (x, H) => PC.sec('vst', x, H), prz: (x, H) => PC.sec('prz', x, H), perduoti: (x, H) => PC.sec('perduoti', x, H) },
  barExtra: x => PC.barExtra(x)
};
