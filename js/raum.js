'use strict';
/* Raumlabor: drehbares Koordinatensystem mit Geraden, Ebenen, Punkten und ihren Lagebeziehungen */
const Raum = (() => {
  const { el, tx, satz, regler, vektorfeld } = UI;
  const { dot, kreuz, len, pl, eb, vek } = Aufgaben.h;
  const R = String.raw, L = 6, G = 180 / Math.PI;
  const mal = (a, k) => a.map(x => k * x), diff = (a, b) => pl(a, b, -1), null3 = a => a.every(x => Math.abs(x) < 1e-9), nah = (a, b) => Math.abs(a - b) < 1e-6;

  /* ---------- Zeichenfläche ---------- */
  class Bild {
    constructor(box) {
      this.box = box; box.classList.add('plot', 'raum');
      this.c = el('canvas', { role: 'img', 'aria-label': 'Drehbares räumliches Koordinatensystem', tabindex: '0' });
      const k = (t, name, az, h) => el('button', { type: 'button', title: name, 'aria-label': name, onclick: () => { this.az = az; this.h = h; this.male(); } }, t);
      box.append(this.c, el('div.zoom.text', {}, k('schräg', 'Schrägbild', 0.5, 0.35), k('oben', 'Blick von oben', 0, Math.PI / 2 - 0.001), k('vorn', 'Blick von vorn', 0, 0)));
      this.az = 0.5; this.h = 0.35; this.was = { ebenen: [], geraden: [], punkte: [], strecken: [] };
      let alt = null;
      this.c.addEventListener('pointerdown', e => { alt = [e.clientX, e.clientY]; this.c.setPointerCapture(e.pointerId); });
      this.c.addEventListener('pointermove', e => { if (!alt) return; this.drehe(-(e.clientX - alt[0]) / 130, e.pointerType === 'mouse' ? (e.clientY - alt[1]) / 130 : 0); alt = [e.clientX, e.clientY]; });
      for (const t of ['pointerup', 'pointercancel']) this.c.addEventListener(t, () => { alt = null; });
      this.c.addEventListener('keydown', e => { const s = { ArrowLeft: [0.1, 0], ArrowRight: [-0.1, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key]; if (s) { e.preventDefault(); this.drehe(...s); } });
      this.beob = new ResizeObserver(() => this.groesse()); this.beob.observe(box);
      document.fonts?.ready.then(() => this.male());
    }
    drehe(a, h) { this.az += a; this.h = Math.max(-Math.PI / 2 + 0.001, Math.min(Math.PI / 2 - 0.001, this.h + h)); this.male(); }
    groesse() {
      const r = this.box.getBoundingClientRect(); if (!r.width) return;
      const d = window.devicePixelRatio || 1; this.w = r.width; this.hh = r.height;
      this.c.width = Math.round(r.width * d); this.c.height = Math.round(r.height * d);
      this.g = this.c.getContext('2d'); this.g.setTransform(d, 0, 0, d, 0, 0); this.male();
    }
    zeige(was) { Object.assign(this.was, was); this.male(); }
    male() {
      const { g, w, hh } = this; if (!g) return;
      const css = getComputedStyle(this.box), F = n => css.getPropertyValue(n).trim(), { az, h } = this;
      const blick = [Math.cos(h) * Math.cos(az), Math.cos(h) * Math.sin(az), Math.sin(h)], re = [-Math.sin(az), Math.cos(az), 0], ob = [-Math.sin(h) * Math.cos(az), -Math.sin(h) * Math.sin(az), Math.cos(h)];
      const s = Math.min(w / 17.5, hh / 15.5), S = p => [w / 2 + s * dot(p, re), hh / 2 - s * dot(p, ob)];
      const { ebenen, geraden, punkte, strecken } = this.was;
      const E = ebenen.filter(e => !null3(e.n));
      /* Liegt ein Punkt vom Betrachter aus hinter einer der Ebenen? */
      const hinten = p => E.some(e => (dot(e.n, p) - e.d) * dot(e.n, blick) < -1e-9);
      g.clearRect(0, 0, w, hh);
      const zug = (P, farbe, dick, strich = []) => { g.strokeStyle = F(farbe); g.lineWidth = dick; g.setLineDash(strich); g.beginPath(); P.forEach((p, i) => { const q = S(p); i ? g.lineTo(...q) : g.moveTo(...q); }); g.stroke(); g.setLineDash([]); };
      /* Strecke an allen Ebenen zerlegen, damit verdeckte Teile unter der Ebene landen */
      const teile = [];
      const strecke = (a, b, farbe, dick, strich) => {
        const v = diff(b, a), t = [0, 1];
        for (const e of E) { const k = dot(e.n, v); if (Math.abs(k) > 1e-9) { const q = (e.d - dot(e.n, a)) / k; if (q > 1e-6 && q < 1 - 1e-6) t.push(q); } }
        t.sort((x, y) => x - y);
        for (let i = 0; i + 1 < t.length; i++) teile.push({ P: [pl(a, v, t[i]), pl(a, v, t[i + 1])], farbe, dick, strich, hinten: hinten(pl(a, v, (t[i] + t[i + 1]) / 2)) });
      };
      /* Grundfläche als Karo in der xy-Ebene */
      for (let i = -L; i <= L; i++) { zug([[i, -L, 0], [i, L, 0]], '--karo', 1); zug([[-L, i, 0], [L, i, 0]], '--karo', 1); }
      for (const i of [0, 1, 2]) { const a = [0, 0, 0], b = [0, 0, 0]; a[i] = -L; b[i] = L + 0.8; strecke(a, b, '--achse', 1.4); }
      for (const q of geraden) { const [a, b] = klippe(q.p, q.u) || []; if (a) strecke(a, b, q.farbe, 3); }
      for (const q of strecken) strecke(q.a, q.b, q.farbe, q.dick || 2.5, q.strich);
      for (const p of punkte) if (Math.abs(p.p[2]) > 0.05) strecke(p.p, [p.p[0], p.p[1], 0], '--tinte-2', 1, [3, 4]);
      const mal_ = q => zug(q.P, q.farbe, q.dick, q.strich);
      teile.filter(q => q.hinten).forEach(mal_);
      for (const e of E) {
        const P = ebenenrand(e.n, e.d); if (P.length < 3) continue;
        g.beginPath(); P.forEach((p, i) => { const q = S(p); i ? g.lineTo(...q) : g.moveTo(...q); }); g.closePath();
        g.globalAlpha = 0.34; g.fillStyle = F(e.farbe); g.fill(); g.globalAlpha = 0.9; g.strokeStyle = F(e.farbe); g.lineWidth = 1.2; g.stroke(); g.globalAlpha = 1;
      }
      teile.filter(q => !q.hinten).forEach(mal_);
      const schrift = css.fontFamily, text = (t, x, y, farbe, art = '600 14px ') => { g.font = art + schrift; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = F('--papier'); g.strokeText(t, x, y); g.fillStyle = F(farbe); g.fillText(t, x, y); };
      for (const i of [0, 1, 2]) {
        const b = [0, 0, 0]; b[i] = L + 1.35; text('xyz'[i], ...S(b), '--achse', 'italic 700 16px ');
        if (Math.abs([re, ob].map(r => r[i]).reduce((x, y) => Math.hypot(x, y), 0)) > 0.35) for (const k of [-4, -2, 2, 4]) { const q = [0, 0, 0]; q[i] = k; const [x, y] = S(q); g.fillStyle = F('--achse'); g.fillRect(x - 1.5, y - 1.5, 3, 3); text(String(k).replace('-', '−'), x + (i === 2 ? 12 : 0), y + (i === 2 ? 0 : 12), '--tinte-2', '12px '); }
      }
      for (const e of E) { const P = ebenenrand(e.n, e.d); if (P.length > 2) { const m = mal(P.reduce((a, p) => pl(a, p)), 1 / P.length), o = P.reduce((a, p) => S(p)[1] < S(a)[1] ? p : a), [x, y] = S(pl(o, diff(m, o), 0.12)); text(e.name, x, y, e.farbe, 'italic 700 17px '); } }
      for (const q of geraden) { const e = klippe(q.p, q.u); if (e) { const [x, y] = S(e[1]); text(q.name, Math.min(w - 14, Math.max(14, x + 12)), Math.min(hh - 12, Math.max(12, y - 10)), q.farbe, 'italic 700 17px '); } }
      for (const p of punkte) {
        const [x, y] = S(p.p); g.beginPath(); g.arc(x, y, 6.5, 0, 7); g.fillStyle = F('--papier'); g.fill(); g.beginPath(); g.arc(x, y, 4.8, 0, 7); g.fillStyle = F(p.farbe || '--tinte'); g.fill();
        text(p.name, x, y - 16, '--tinte');
      }
    }
  }
  /* Gerade auf den Würfel [-6;6]³ zuschneiden */
  function klippe(p, u) {
    if (null3(u)) return null;
    let a = -Infinity, b = Infinity;
    for (let i = 0; i < 3; i++) {
      if (Math.abs(u[i]) < 1e-12) { if (Math.abs(p[i]) > L + 1e-9) return null; continue; }
      const s = [(-L - p[i]) / u[i], (L - p[i]) / u[i]].sort((x, y) => x - y); a = Math.max(a, s[0]); b = Math.min(b, s[1]);
    }
    return a < b ? [pl(p, u, a), pl(p, u, b)] : null;
  }
  /* Schnittvieleck der Ebene n·x=d mit dem Würfel, der Reihe nach */
  function ebenenrand(n, d) {
    const P = [];
    for (let i = 0; i < 3; i++) for (const a of [-L, L]) for (const b of [-L, L]) {
      const [j, k] = [0, 1, 2].filter(q => q !== i); if (Math.abs(n[i]) < 1e-12) continue;
      const x = (d - n[j] * a - n[k] * b) / n[i]; if (Math.abs(x) > L + 1e-9) continue;
      const p = [0, 0, 0]; p[i] = x; p[j] = a; p[k] = b; if (!P.some(q => len(diff(p, q)) < 1e-6)) P.push(p);
    }
    if (P.length < 3) return P;
    const m = mal(P.reduce((s, p) => pl(s, p)), 1 / P.length), a = diff(P[0], m), b = kreuz(n, a);
    return P.sort((p, q) => Math.atan2(dot(diff(p, m), b) / len(b), dot(diff(p, m), a) / len(a)) - Math.atan2(dot(diff(q, m), b) / len(b), dot(diff(q, m), a) / len(a)));
  }

  /* ---------- Lagebeziehungen. Rückgabe: art, abstand, winkel, punkt, richtung, lot (Verbindungsstrecke) ---------- */
  function geradeGerade(g, h) {
    const n = kreuz(g.u, h.u), w = diff(h.p, g.p);
    if (null3(g.u) || null3(h.u)) return { art: 'fehler' };
    if (null3(n)) {
      const f = pl(g.p, g.u, dot(w, g.u) / dot(g.u, g.u)), a = len(diff(h.p, f));
      return a < 1e-9 ? { art: 'identisch', abstand: 0, winkel: 0 } : { art: 'parallel', abstand: a, winkel: 0, lot: [f, h.p] };
    }
    const nn = dot(n, n), r = dot(kreuz(w, h.u), n) / nn, s = dot(kreuz(w, g.u), n) / nn, P = pl(g.p, g.u, r), Q = pl(h.p, h.u, s), a = len(diff(P, Q));
    const winkel = Math.acos(Math.min(1, Math.abs(dot(g.u, h.u)) / len(g.u) / len(h.u))) * G;
    return a < 1e-9 ? { art: 'schnitt', abstand: 0, winkel, punkt: P } : { art: 'windschief', abstand: a, winkel, lot: [P, Q], n };
  }
  function geradeEbene(g, E) {
    if (null3(g.u) || null3(E.n)) return { art: 'fehler' };
    const k = dot(E.n, g.u), a = Math.abs(dot(E.n, g.p) - E.d) / len(E.n), winkel = Math.asin(Math.min(1, Math.abs(k) / len(E.n) / len(g.u))) * G;
    if (Math.abs(k) < 1e-9) return a < 1e-9 ? { art: 'darin', abstand: 0, winkel: 0, k } : { art: 'parallel', abstand: a, winkel: 0, k, lot: [g.p, fuss(g.p, E)] };
    return { art: 'schnitt', abstand: 0, winkel, k, punkt: pl(g.p, g.u, (E.d - dot(E.n, g.p)) / k) };
  }
  const fuss = (p, E) => pl(p, E.n, (E.d - dot(E.n, p)) / dot(E.n, E.n));
  function ebeneEbene(E, F) {
    if (null3(E.n) || null3(F.n)) return { art: 'fehler' };
    const u = kreuz(E.n, F.n), P0 = mal(E.n, E.d / dot(E.n, E.n));
    if (null3(u)) { const f = fuss(P0, F), a = len(diff(P0, f)); return a < 1e-9 ? { art: 'identisch', abstand: 0, winkel: 0 } : { art: 'parallel', abstand: a, winkel: 0, lot: [P0, f] }; }
    /* Punkt auf beiden Ebenen: p = (d1 (n2×u) + d2 (u×n1)) / |u|² */
    const p = mal(pl(mal(kreuz(F.n, u), E.d), kreuz(u, E.n), F.d), 1 / dot(u, u));
    return { art: 'schnitt', abstand: 0, winkel: Math.acos(Math.min(1, Math.abs(dot(E.n, F.n)) / len(E.n) / len(F.n))) * G, gerade: { p, u } };
  }
  function punktEbene(P, E) {
    if (null3(E.n)) return { art: 'fehler' };
    const f = fuss(P, E), a = len(diff(P, f));
    return { art: a < 1e-9 ? 'darin' : 'abseits', abstand: a, fuss: f, spiegel: pl(P, diff(f, P), 2) };
  }

  const gleich = (a, b) => a && a.every((x, i) => nah(x, b[i])), par = (a, b) => null3(kreuz(a, b));
  const MISSIONEN = [
    { id: 'r1', titel: 'Knapp vorbei', art: 'gg', text: 'Zwei Flugrouten sollen sich ohne Unfall kreuzen: windschief, mit genau 2 Einheiten Abstand.', bed: [['windschief', q => q.e.art === 'windschief'], ['Abstand 2', q => nah(q.e.abstand, 2)]], erkl: 'Am einfachsten zwei waagerechte Geraden in verschiedenen Höhen, etwa mit den Richtungen $(1|0|0)$ und $(0|1|0)$. Der Abstand ist $\\frac{|\\overrightarrow{AB}\\cdot\\vec n|}{|\\vec n|}$ mit $\\vec n=\\vec u\\times\\vec v$.' },
    { id: 'r2', titel: 'Rechtwinklige Kreuzung', art: 'gg', text: 'g und h sollen sich in $S(1|2|1)$ rechtwinklig schneiden.', punkt: [1, 2, 1], bed: [['Schnittpunkt $S(1|2|1)$', q => q.e.art === 'schnitt' && gleich(q.e.punkt, [1, 2, 1])], ['$\\vec u\\cdot\\vec v=0$', q => !null3(q.g.u) && !null3(q.h.u) && nah(dot(q.g.u, q.h.u), 0)]], erkl: 'Nimm $S$ als Stützpunkt für beide Geraden. Dann fehlen nur noch zwei Richtungen mit Skalarprodukt 0.' },
    { id: 'r3', titel: 'Tiefflug', art: 'ge', text: 'g soll im Abstand 3 parallel zu einer <b>schrägen</b> Ebene fliegen.', bed: [['Normalenvektor hat mindestens zwei Koordinaten ungleich 0', q => q.E.n.filter(x => x).length >= 2], ['$\\vec n\\cdot\\vec u=0$', q => q.e.art !== 'fehler' && nah(q.e.k, 0)], ['Abstand 3', q => nah(q.e.abstand, 3)]], erkl: 'Praktisch sind Normalenvektoren mit glatter Länge wie $(1|2|2)$ mit $|\\vec n|=3$. Dann muss $|\\vec n\\cdot\\vec p-d|=9$ sein.' },
    { id: 'r4', titel: 'Volltreffer', art: 'ge', text: 'g soll die Ebene in $S(2|1|0)$ senkrecht treffen. Die Ebene darf nicht waagerecht liegen.', punkt: [2, 1, 0], bed: [['Schnittpunkt $S(2|1|0)$', q => q.e.art === 'schnitt' && gleich(q.e.punkt, [2, 1, 0])], ['Winkel 90°', q => q.e.art === 'schnitt' && nah(q.e.winkel, 90)], ['Ebene nicht waagerecht', q => q.E.n[0] !== 0 || q.E.n[1] !== 0]], erkl: 'Senkrecht auf der Ebene heißt: $\\vec u$ ist ein Vielfaches von $\\vec n$. Nicht verwechseln mit $\\vec n\\cdot\\vec u=0$, das wäre parallel.' },
    { id: 'r5', titel: 'Satteldach', art: 'ee', text: 'Bau ein Dach: zwei schräge Ebenen, die sich rechtwinklig in einem First parallel zur x-Achse treffen.', bed: [['Schnittgerade parallel zur x-Achse', q => q.e.art === 'schnitt' && par(q.e.gerade.u, [1, 0, 0])], ['Winkel 90°', q => q.e.art === 'schnitt' && nah(q.e.winkel, 90)], ['beide Dachflächen schräg', q => [q.E, q.F].every(e => e.n[1] !== 0 && e.n[2] !== 0)]], erkl: 'Ohne $x$ in der Gleichung ist eine Ebene parallel zur x-Achse. Zum Beispiel $y+z=4$ und $-y+z=4$, die Normalenvektoren haben das Skalarprodukt 0.' },
    { id: 'r6', titel: 'Sandwich', art: 'ee', text: 'Zwei parallele, schräge Brotscheiben im Abstand 4.', bed: [['echt parallel', q => q.e.art === 'parallel'], ['Abstand 4', q => nah(q.e.abstand, 4)], ['schräg', q => q.E.n.filter(x => x).length >= 2]], erkl: 'Gleiche Normalenvektoren, verschiedene rechte Seiten. Der Abstand ist $\\frac{|d_1-d_2|}{|\\vec n|}$, bei $\\vec n=(1|2|2)$ müssen sich die rechten Seiten also um 12 unterscheiden.' },
    { id: 'r7', titel: 'Spiegelkabinett', art: 'pe', text: 'Finde die Ebene, die $P(2|1|3)$ auf $P\'(0|3|1)$ spiegelt.', punkt: [0, 3, 1], bed: [['$P(2|1|3)$', q => gleich(q.P, [2, 1, 3])], ['Spiegelpunkt $(0|3|1)$', q => gleich(q.e.spiegel, [0, 3, 1])]], erkl: 'Der Normalenvektor ist $\\overrightarrow{PP\'}=(-2|2|-2)$ oder ein Vielfaches, und der Mittelpunkt $(1|2|2)$ liegt in der Ebene: $x-y+z=1$.' },
  ];

  const LAGE = {
    gg: { identisch: 'Identisch', parallel: 'Echt parallel', schnitt: 'Schneiden sich in einem Punkt', windschief: 'Windschief' },
    ge: { darin: 'Die Gerade liegt in der Ebene', parallel: 'Echt parallel', schnitt: 'Die Gerade schneidet die Ebene' },
    ee: { identisch: 'Identisch', parallel: 'Echt parallel', schnitt: 'Schneiden sich in einer Geraden' },
    pe: { darin: 'Der Punkt liegt in der Ebene', abseits: 'Der Punkt liegt nicht in der Ebene' },
  };

  function seite(wurzel) {
    let art = 'gg', raum = null;
    const q = { g: { p: [0, -2, 1], u: [1, 2, 0] }, h: { p: [2, 0, 4], u: [0, 2, 1] }, E: { n: [1, 1, 2], d: 4 }, F: { n: [2, -1, 1], d: 2 }, P: [3, 3, 4] };
    const vf = (name, o, k) => vektorfeld(name, o[k], v => { o[k] = v; neu(); });
    const felder = {
      gp: vf(R`\vec p`, q.g, 'p'), gu: vf(R`\vec u`, q.g, 'u'), hp: vf(R`\vec q`, q.h, 'p'), hu: vf(R`\vec v`, q.h, 'u'), En: vf(R`\vec n`, q.E, 'n'), Fn: vf(R`\vec m`, q.F, 'n'), P: vf('P', q, 'P'),
      Ed: regler({ name: 'd', min: -20, max: 20, schritt: 1, wert: q.E.d }, v => { q.E.d = v; neu(); }), Fd: regler({ name: 'e', min: -20, max: 20, schritt: 1, wert: q.F.d }, v => { q.F.d = v; neu(); }),
    };
    const kasten = (farbe, titel, ...n) => el('div.kasten.objekt', {}, el('h3', {}, el('i.farbe', { style: `background:var(${farbe})` }), el('span', { html: tx(titel) })), ...n.map(x => x.node));
    const K = { g: kasten('--f0', R`$g:\ \vec x=\vec p+r\cdot\vec u$`, felder.gp, felder.gu), h: kasten('--f1', R`$h:\ \vec x=\vec q+s\cdot\vec v$`, felder.hp, felder.hu), E: kasten('--f2', R`$E:\ \vec n\cdot\vec x=d$`, felder.En, felder.Ed), F: kasten('--f1', R`$F:\ \vec m\cdot\vec x=e$`, felder.Fn, felder.Fd), P: kasten('--rot', 'Punkt $P$', felder.P) };
    const ARTEN = [['gg', 'Zwei Geraden', 'gh'], ['ge', 'Gerade und Ebene', 'gE'], ['ee', 'Zwei Ebenen', 'EF'], ['pe', 'Punkt und Ebene', 'PE']];
    const reiter = el('div.auswahl.paarweise', { role: 'group', 'aria-label': 'Objekte' }, ARTEN.map(([k, t]) => el('button', { type: 'button', 'data-art': k, onclick: () => { setzeArt(k); neu(); } }, t)));
    const box = el('div'), lage = el('p.lage', { role: 'status' }), werte = el('table.merkmale'), aus = el('details.karte.l-merk', { open: true }, el('summary', {}, 'Lage, Winkel und Abstand'), lage, werte);
    const tafel = UI.missionstafel(MISSIONEN, { wahl: m => { setzeArt(m.art); neu(); }, ende: () => neu(), ort: m => ARTEN.find(a => a[0] === m.art)[1] });

    wurzel.append(el('p.einleitung', {}, 'Zieh das Bild, um es zu drehen. Aus einer Richtung sieht vieles nach Schnittpunkt aus, das keiner ist. Zum Selbsttest klapp die Auswertung zu und rate erst.'),
      el('div.labor', {},
        el('div.l-links', {}, el('section.l-plot', { 'aria-label': 'Räumliches Bild' }, box), aus),
        el('div.l-rechts', {}, el('section.karte.l-regler', {}, reiter, tafel.auftrag, K.g, K.h, K.P, K.E, K.F), el('section.l-miss', {}, el('h2', {}, 'Missionen'), el('p.leise', {}, 'Je 12 Punkte.'), tafel.liste))));

    function setzeArt(k) {
      art = k;
      const da = ARTEN.find(a => a[0] === k)[2];
      for (const [n, x] of Object.entries(K)) x.hidden = !da.includes(n);
      for (const b of reiter.children) { const an = b.dataset.art === k; b.classList.toggle('aktiv', an); b.setAttribute('aria-pressed', String(an)); }
    }
    const N = x => Mathe.deTex(x, 2), punkt = (n, p) => R`${n}(${p.map(N).map(s => `{${s}}`).join(R`\,|\,`)})`, hinw = (n, w) => ({ p: w, name: n, farbe: '--rot' });
    function neu() {
      if (!raum) return;
      const e = q.e = { gg: () => geradeGerade(q.g, q.h), ge: () => geradeEbene(q.g, q.E), ee: () => ebeneEbene(q.E, q.F), pe: () => punktEbene(q.P, q.E) }[art]();
      const Z = [], z = (a, b) => Z.push([a, b]), grad = x => R`${Mathe.deTex(x, 1)}°`;
      if (e.art === 'fehler') { lage.textContent = 'Ein Richtungs- oder Normalenvektor ist der Nullvektor. Der zeigt nirgendwohin.'; } else {
        lage.textContent = LAGE[art][e.art];
        if (art === 'gg') {
          z(R`$\vec u\times\vec v$`, R`$${vek(kreuz(q.g.u, q.h.u))}$`);
          if (e.punkt) z('Schnittpunkt', `$${punkt('S', e.punkt)}$`);
          z(e.art === 'windschief' ? 'Winkel der Richtungen' : 'Schnittwinkel', e.art === 'schnitt' || e.art === 'windschief' ? R`$\cos\varphi=\frac{|\vec u\cdot\vec v|}{|\vec u|\,|\vec v|}$, $\varphi\approx${grad(e.winkel)}$` : 'keiner, die Richtungen sind parallel');
        } else if (art === 'ge') {
          z('Ebene', R`$${eb(q.E.n)}=${q.E.d}$`); z(R`$\vec n\cdot\vec u$`, R`$${e.k}$` + (nah(e.k, 0) ? ', also parallel zur Ebene' : ''));
          if (e.punkt) { z('Schnittpunkt', `$${punkt('S', e.punkt)}$`); z('Schnittwinkel', R`$\sin\varphi=\frac{|\vec n\cdot\vec u|}{|\vec n|\,|\vec u|}$, $\varphi\approx${grad(e.winkel)}$`); }
        } else if (art === 'ee') {
          z('Ebenen', R`$${eb(q.E.n)}=${q.E.d}$ und $${eb(q.F.n)}=${q.F.d}$`);
          if (e.gerade) { z('Richtung der Schnittgeraden', R`$\vec n\times\vec m=${vek(e.gerade.u)}$`); z('Schnittwinkel', R`$\cos\varphi=\frac{|\vec n\cdot\vec m|}{|\vec n|\,|\vec m|}$, $\varphi\approx${grad(e.winkel)}$`); }
        } else { z('Ebene', R`$${eb(q.E.n)}=${q.E.d}$`); z('Lotfußpunkt', `$${punkt('F', e.fuss)}$`); z('Spiegelpunkt', `$${punkt("P'", e.spiegel)}$`); }
        z('Abstand', `$${Mathe.deTex(e.abstand, 3)}$`);
      }
      werte.replaceChildren(el('tbody', {}, Z.map(([a, b]) => el('tr', {}, el('th', { scope: 'row', html: tx(a) }), el('td', { html: tx(b) })))));
      const da = ARTEN.find(a => a[0] === art)[2], G3 = [], E3 = [], P3 = [], S3 = [];
      if (da.includes('g')) { G3.push({ ...q.g, name: 'g', farbe: '--f0' }); P3.push({ p: q.g.p, name: '', farbe: '--f0' }); }
      if (da.includes('h')) { G3.push({ ...q.h, name: 'h', farbe: '--f1' }); P3.push({ p: q.h.p, name: '', farbe: '--f1' }); }
      if (da.includes('E')) E3.push({ ...q.E, name: 'E', farbe: '--f2' });
      if (da.includes('F')) E3.push({ ...q.F, name: 'F', farbe: '--f1' });
      if (art === 'pe') { P3.push(hinw('P', q.P)); if (e.fuss) { P3.push({ p: e.fuss, name: 'F' }, { p: e.spiegel, name: 'P′', farbe: '--tinte-2' }); S3.push({ a: q.P, b: e.spiegel, farbe: '--rot', strich: [6, 4] }); } }
      if (e.punkt) P3.push(hinw('S', e.punkt));
      if (e.gerade) G3.push({ ...e.gerade, name: 's', farbe: '--rot' });
      if (e.lot) S3.push({ a: e.lot[0], b: e.lot[1], farbe: '--rot', strich: [6, 4] });
      const ziel = tafel.aktiv?.punkt; if (ziel && !(e.punkt && gleich(e.punkt, ziel))) P3.push({ p: ziel, name: 'Ziel', farbe: '--marker-tinte' });
      raum.zeige({ ebenen: E3, geraden: G3, punkte: P3.filter(p => p.p.every(x => Math.abs(x) < 3 * L)), strecken: S3 });
      tafel.pruefe(q);
    }
    raum = new Bild(box);
    setzeArt('gg'); neu();
    return () => raum.beob.disconnect();
  }
  return { seite, MISSIONEN, geradeGerade, geradeEbene, ebeneEbene, punktEbene, klippe, ebenenrand };
})();
