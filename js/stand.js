'use strict';
/* Lernstand: Punkte, Notenpunkte je Thema, Rang, Bienchen. Automatisch im Browser, zusätzlich als Datei. */
const Stand = (() => {
  const KEY = 'mathe-lk-stand';
  const RANG = [[0, 'Ursprung'], [100, 'Positiver Anstieg'], [300, 'Linkskurve'], [700, 'Lokales Maximum'], [1500, 'Globales Maximum'], [3000, 'Unbeschränkt']];
  const leer = () => ({ v: 1, punkte: 0, tage: {}, themen: {}, missionen: {}, bienchen: {}, reihe: 0, besteReihe: 0, disk: 0, diskGlatt: 0, rekon: 0, rekonGlatt: 0, rot: 0, jagd: 0, runden: 0, kugeln: 0, stoff: [...Aufgaben.BLOECKE[0].themen], ansicht: 'auto' });
  const ZAEHLER = ['punkte', 'reihe', 'besteReihe', 'disk', 'diskGlatt', 'rekon', 'rekonGlatt', 'rot', 'jagd', 'runden', 'kugeln'];
  const hoerer = [];
  let speicherbar = true;

  const heute = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

  /* Fremde Daten (Datei, Browserspeicher) nur in bekannter Form übernehmen */
  function pruefe(o) {
    if (!o || typeof o !== 'object' || o.v !== 1) throw new Error('Das ist kein Lernstand aus dieser App.');
    const s = leer(), num = x => Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0;
    for (const k of ZAEHLER) s[k] = num(o[k]);
    for (const [t, p] of Object.entries(o.tage || {})) if (/^\d{4}-\d\d-\d\d$/.test(t)) s.tage[t] = num(p);
    for (const [t, e] of Object.entries(o.themen || {})) if (/^[a-z]+$/.test(t) && e) s.themen[t] = {
      n: num(e.n), richtig: num(e.richtig), letzte: (Array.isArray(e.letzte) ? e.letzte : []).filter(x => x >= 0 && x <= 1).slice(-8),
    };
    for (const [m, p] of Object.entries(o.missionen || {})) if (/^[a-z0-9]+$/.test(m)) s.missionen[m] = num(p);
    for (const [b, t] of Object.entries(o.bienchen || {})) if (/^[a-z]+$/.test(b) && /^\d{4}-\d\d-\d\d$/.test(t)) s.bienchen[b] = t;
    if (['auto', 'heft', 'tafel'].includes(o.ansicht)) s.ansicht = o.ansicht;
    const stoff = Array.isArray(o.stoff) ? Aufgaben.themen.map(t => t.id).filter(id => o.stoff.includes(id)) : [];
    if (stoff.length) s.stoff = stoff;
    return s;
  }
  function lade() {
    try { const t = localStorage.getItem(KEY); return t ? pruefe(JSON.parse(t)) : leer(); } catch { return leer(); }
  }
  let s = lade();
  function sichere() {
    try { localStorage.setItem(KEY, JSON.stringify(s)); speicherbar = true; } catch { speicherbar = false; }
    hoerer.forEach(h => h());
  }
  addEventListener('storage', e => { if (e.key === KEY) { s = lade(); hoerer.forEach(h => h()); } });

  const rang = (p = s.punkte) => {
    let i = RANG.length - 1;
    while (RANG[i][0] > p) i--;
    const n = RANG[i + 1];
    return { i, name: RANG[i][1], naechster: n ? n[1] : null, fehlt: n ? n[0] - p : 0, anteil: n ? (p - RANG[i][0]) / (n[0] - RANG[i][0]) : 1 };
  };
  /* Notenpunkte 0 bis 15 aus den letzten acht Aufgaben, fehlende zählen als 0 */
  const np = id => { const e = s.themen[id]; return e ? Math.round(15 * e.letzte.reduce((a, b) => a + b, 0) / 8) : 0; };
  function tageAmStueck() {
    const d = new Date();
    if (!s.tage[heute(d)]) d.setDate(d.getDate() - 1);
    let n = 0;
    while (s.tage[heute(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  const missionen = art => Object.keys(s.missionen).filter(m => m[0] === art).length;
  const BIENCHEN = [
    ['erste', 'Erster Anstieg', 'Löse deine erste Aufgabe.', () => Object.values(s.themen).some(t => t.richtig)],
    ['rotstift', 'Rotstift', 'Finde 10 Fehler in fremden Rechnungen.', () => s.rot >= 10],
    ['eindeutig', 'Eindeutig lösbar', 'Stelle bei einer Rekonstruktion auf Anhieb die richtigen Gleichungen auf.', () => s.rekonGlatt >= 1],
    ['baumeister', 'Baumeister', 'Schaffe 5 Rekonstruktionen.', () => s.rekon >= 5],
    ['sattelfest', 'Sattelfest', 'Schaffe eine Kurvendiskussion ohne Fehlversuch.', () => s.diskGlatt >= 1],
    ['jaeger', 'Kurvenjäger', 'Triff im Kurvenlabor 5 Zielkurven.', () => s.jagd >= 5],
    ['mission', 'Alle Regler im Griff', 'Erfülle 8 Missionen im Kurvenlabor.', () => missionen('m') >= 8],
    ['monoton', 'Streng monoton', '10 richtige Antworten in Folge.', () => s.besteReihe >= 10],
    ['stetig', 'Stetig', 'Übe an 5 Tagen hintereinander.', () => tageAmStueck() >= 5],
    ['fuenfzehn', 'Fünfzehn Punkte', 'Erreiche 15 Notenpunkte in einem Thema.', () => Object.keys(s.themen).some(t => np(t) === 15)],
    ['rundum', 'Rundumblick', 'Löse in jedem Thema deiner Stoffauswahl mindestens eine Aufgabe (ab 8 Themen).', () => s.stoff.length >= 8 && s.stoff.every(id => s.themen[id]?.richtig)],
    ['probe', 'Generalprobe', 'Schließ 3 gemischte Runden ab.', () => s.runden >= 3],
    ['flaeche', 'Flächendeckend', 'Erfülle 4 Missionen im Flächenlabor.', () => missionen('f') >= 4],
    ['raum', 'Raumfahrt', 'Erfülle 4 Missionen im Raumlabor.', () => missionen('r') >= 4],
    ['kugeln', 'Kugelsicher', 'Lass im Zufallslabor 1000 Kugeln fallen.', () => s.kugeln >= 1000],
  ];

  /* Punkte gutschreiben (Zahl oder Funktion, die nach aendere ausgewertet wird). Rückgabe: was neu erreicht wurde */
  function buche(punkte, aendere) {
    const vorher = rang().i, t = heute(), neu = [];
    aendere?.(s);
    const plus = typeof punkte === 'function' ? punkte() : punkte;
    s.punkte += plus;
    s.tage[t] = (s.tage[t] || 0) + plus;
    for (const [id, name, , ok] of BIENCHEN) if (!s.bienchen[id] && ok()) { s.bienchen[id] = t; neu.push(name); }
    sichere();
    const r = rang();
    return { neu, rang: r.i > vorher ? r.name : null };
  }
  /* Ergebnis einer Aufgabe: anteil 0 bis 1. Ab drei fehlerfreien in Folge gibt es 3 Punkte extra */
  function wertung(id, anteil, punkte, aendere) {
    let bonus = 0;
    const e = buche(() => punkte + bonus, o => {
      const t = o.themen[id] ||= { n: 0, richtig: 0, letzte: [] };
      t.n++; if (anteil > 0) t.richtig++;
      t.letzte = [...t.letzte, anteil].slice(-8);
      o.reihe = anteil === 1 ? o.reihe + 1 : 0;
      o.besteReihe = Math.max(o.besteReihe, o.reihe);
      if (o.reihe >= 3) bonus = 3;
      aendere?.(o);
    });
    return { ...e, bonus };
  }

  return {
    get s() { return s; }, get speicherbar() { return speicherbar; },
    RANG, BIENCHEN, heute, rang, np, tageAmStueck, buche, wertung,
    dran: id => s.stoff.includes(id),
    beiAenderung: h => hoerer.push(h),
    setze: (k, v) => { s[k] = v; sichere(); },
    datei: () => JSON.stringify(s, null, 1),
    uebernehme: text => { let o; try { o = JSON.parse(text); } catch { throw new Error('Die Datei lässt sich nicht lesen.'); } s = pruefe(o); sichere(); },
    loesche: () => { const a = s.ansicht; s = leer(); s.ansicht = a; sichere(); },
  };
})();
