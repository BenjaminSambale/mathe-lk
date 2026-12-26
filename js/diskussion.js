'use strict';
/* Geführte Kurvendiskussion: Schritt für Schritt, der Graph wird dabei aufgedeckt */
const Diskussion = (() => {
  const { el, tx, satz, kopf, Felder, spruch } = UI;
  const { poly, js, Z, z, w, nz } = Aufgaben;
  const { UNENDL } = Aufgaben.h;
  const R = String.raw;
  const wz = Math.sqrt;

  /* Bauarten mit glatten Extrem- und Wendestellen. e = Kandidaten f'(x)=0, w = Wendestellen.
     Ganzrational: t = Koeffizientenliste. Mit e-Funktion: P = Faktor vor e^(kx) als Koeffizientenliste */
  const GANZ = [
    () => { // a(x-p)²(x-q)
      const k = w([1, -1, 1, -1, 2, -2]), p = z(-2, 2), q = p + 3 * k, a = Math.abs(k) === 2 ? w([0.25, -0.25]) : w([1, -1, 0.5, -0.5]);
      return { t: [[a, 3], [-a * (2 * p + q), 2], [a * (p * p + 2 * p * q), 1], [-a * p * p * q, 0]], nst: [p, q], e: [p, p + 2 * k], w: [p + k], hilfe: R`Klammere geschickt aus oder nutze das CAS: $f(x)=${a === 1 ? '' : a === -1 ? '-' : Z(a)}${p ? `(x${p > 0 ? '-' : '+'}${Math.abs(p)})^2` : 'x^2'}${q ? `(x${q > 0 ? '-' : '+'}${Math.abs(q)})` : R`\cdot x`}$` };
    },
    () => { // a(x³-3m²x)
      const m = w([1, 2]), a = m === 1 ? w([1, -1, 2, 0.5]) : w([0.25, -0.25, 0.125]);
      return { t: [[a, 3], [-3 * a * m * m, 1]], nst: [-m * wz(3), 0, m * wz(3)], e: [-m, m], w: [0], hilfe: R`Klammere $x$ aus. Nullstellen wie $\sqrt{3}$ darfst du als wurzel(3) eingeben oder auf zwei Stellen runden.` };
    },
    () => { // a(x⁴-6x²)
      const a = w([1, -1, 0.5, -0.5]);
      return { t: [[a, 4], [-6 * a, 2]], nst: [-wz(6), 0, wz(6)], e: [-wz(3), 0, wz(3)], w: [-1, 1], hilfe: R`Klammere $x^2$ aus. Ergebnisse wie $\sqrt{6}$ darfst du als wurzel(6) eingeben oder auf zwei Stellen runden.` };
    },
    () => { // a(x⁴-4s x³)
      const s = w([1, -1]), a = w([0.25, -0.25, 0.5]);
      return { t: [[a, 4], [-4 * a * s, 3]], nst: [0, 4 * s], e: [0, 3 * s], w: [0, 2 * s], hilfe: R`Klammere die höchste gemeinsame Potenz von $x$ aus.` };
    },
  ];
  const EXPO = [
    () => { // s(x-a)e^(kx)
      const k = w([1, -1]), a = z(-2, 2), s = w([1, 2, -1]);
      return { P: [[s, 1], [-s * a, 0]], k, nst: [a], e: [a - 1 / k], w: [a - 2 / k] };
    },
    () => { // s x² e^(kx)
      const k = w([1, -1]), s = w([1, 2, -1]);
      return { P: [[s, 2]], k, nst: [0], e: [0, -2 / k], w: [(-2 - wz(2)) / k, (-2 + wz(2)) / k] };
    },
    () => { // s(x²-3)e^(kx)
      const k = w([1, -1]), s = w([1, -1]);
      return { P: [[s, 2], [-3 * s, 0]], k, nst: [-wz(3), wz(3)], e: [-3 * k, k], w: [-2 * k - wz(5), -2 * k + wz(5)] };
    },
  ];
  const TYPEN = [...GANZ, ...EXPO];

  const zahl = (vor, ist, o = {}) => ({ typ: 'zahl', vor, ist, ...o }), liste = (vor, ist) => ({ typ: 'liste', vor, ist });
  const fest = (vor, opt, ist) => ({ typ: 'wahl', kurz: true, vor, opt, ist });
  const wurzelTeil = x => { for (const n of [2, 3, 5, 6]) for (const k of [1, 2]) if (Math.abs(Math.abs(x) - k * wz(n)) < 1e-9) return (x < 0 ? '-' : '') + (k === 1 ? '' : k) + R`\sqrt{${n}}`; return null; };
  /* Zahl als TeX, Wurzeln exakt */
  const kurz = x => {
    const r = wurzelTeil(x); if (r) return r;
    if (Math.abs(x * 60 - Math.round(x * 60)) > 1e-7) for (const m of [2, -2]) { const q = wurzelTeil(x - m); if (q) return m + (q[0] === '-' ? q : '+' + q); }
    return Z(x);
  };
  const rund = y => Z(Math.round(y * 1e6) / 1e6);

  /* gruppe: 'ganz', 'exp' oder sonst gemischt; typ wählt eine bestimmte Bauart */
  function funktion(typ, gruppe) {
    const o = (typ === undefined ? w({ ganz: GANZ, exp: EXPO }[gruppe] || TYPEN) : TYPEN[typ])();
    const sort = l => [...l].sort((a, b) => a - b);
    o.nst = sort(o.nst); o.e = sort(o.e); o.w = sort(o.w);
    const abl = t => t.filter(([, n]) => n).map(([c, n]) => [c * n, n - 1]), F = t => x => t.reduce((s, [c, n]) => s + c * x ** n, 0);
    if (o.P) {
      /* (P e^(kx))' = (P' + kP) e^(kx) */
      const auf = t => { const s = {}; for (const [c, n] of t) s[n] = (s[n] || 0) + c; return Object.entries(s).map(([n, c]) => [c, +n]).filter(([c]) => c).sort((a, b) => b[1] - a[1]); };
      const weiter = P => auf([...abl(P), ...P.map(([c, n]) => [o.k * c, n])]), P1 = weiter(o.P), P2 = weiter(P1), E = R`\mathrm{e}^{${o.k < 0 ? '-' : ''}x}`;
      const tex = P => (P.length > 1 ? `(${poly(P)})` : poly(P)) + R`\cdot ` + E, term = P => `(${js(P)})*e^((${o.k})*x)`;
      [o.tex, o.tex1, o.tex2] = [o.P, P1, P2].map(tex); [o.js1, o.js2] = [P1, P2].map(term);
      [o.f, o.f1, o.f2] = [o.P, P1, P2].map(P => { const p = F(P); return x => p(x) * Math.exp(o.k * x); });
      const [c, n] = o.P[0], v = y => y > 0 ? 2 : 0;
      o.grenz = o.k > 0 ? [1, v(c)] : [v(n % 2 ? -c : c), 1];
      o.hilfe = R`$${E}$ wird nie null, es zählt nur der Faktor $${poly(o.P)}$. Wurzeln darfst du als wurzel(3) eingeben oder auf zwei Stellen runden.`;
    } else {
      const t1 = abl(o.t), t2 = abl(t1), [c, n] = o.t[0], v = y => y > 0 ? 2 : 0;
      [o.tex, o.tex1, o.tex2] = [o.t, t1, t2].map(q => poly(q)); [o.js1, o.js2] = [t1, t2].map(q => js(q));
      [o.f, o.f1, o.f2] = [o.t, t1, t2].map(F);
      o.grenz = [v(n % 2 ? -c : c), v(c)];
    }
    const h = 1e-3;
    o.art = o.e.map(x => { const l = o.f1(x - h) > 0, r = o.f1(x + h) > 0; return l === r ? 2 : l ? 0 : 1; });
    const xs = [...o.nst, ...o.e, ...o.w], ys = o.e.map(o.f), a = Math.min(...xs) - 1.6, b = Math.max(...xs) + 1.6, u = Math.min(...ys, 0), v = Math.max(...ys, 0), r = Math.max(o.P ? 0.5 : 1.5, (v - u) * 0.35);
    o.sicht = [a, b, u - r, v + r];
    return o;
  }

  function schritte(o) {
    const { f, f1, f2 } = o, t = o.t || [], [lk, n] = t[0] || [], exp = t.filter(([c]) => c).map(q => q[1]);
    const ger = !o.P && exp.every(k => k % 2 === 0), ung = !o.P && exp.every(k => k % 2), ART = ['Hochpunkt', 'Tiefpunkt', 'Sattelpunkt'], S = ['steigend', 'fallend'];
    const K = kurz, y0 = f(0), eName = x => R`x=${K(x)}`, U = UNENDL;
    const proben = [o.e[0] - 1, ...o.e.slice(1).map((x, i) => (x + o.e[i]) / 2), o.e.at(-1) + 1];
    const bereich = i => i === 0 ? R`$x<${K(o.e[0])}$` : i === o.e.length ? R`$x>${K(o.e.at(-1))}$` : R`$${K(o.e[i - 1])}<x<${K(o.e[i])}$`;
    const stark = o.k > 0 ? '+' : '-';
    return [
      { name: 'Symmetrie', felder: [fest('Der Graph ist', ['achsensymmetrisch zur y-Achse', 'punktsymmetrisch zum Ursprung', 'keins von beiden'], ger ? 0 : ung ? 1 : 2)],
        tipp: o.P ? R`Vergleich $f(1)$ und $f(-1)$.` : 'Sind alle Exponenten gerade, alle ungerade oder ist es gemischt?',
        loesung: o.P ? R`$f(1)\approx${Mathe.deTex(f(1), 2)}$ und $f(-1)\approx${Mathe.deTex(f(-1), 2)}$: weder gleich noch genau entgegengesetzt, also keine der beiden Symmetrien.` : `Exponenten: ${exp.join(', ')}. ` + (ger ? 'Alle gerade: achsensymmetrisch zur y-Achse.' : ung ? 'Alle ungerade: punktsymmetrisch zum Ursprung.' : 'Gemischt: keine der beiden Symmetrien.') },
      { name: 'Verhalten im Unendlichen', felder: [fest(R`$x\to-\infty$: $f(x)\to$`, U, o.grenz[0]), fest(R`$x\to+\infty$: $f(x)\to$`, U, o.grenz[1])],
        tipp: o.P ? 'Auf der Seite, auf der die e-Funktion gegen 0 geht, gewinnt sie gegen jede Potenz.' : R`Nur $${poly([[lk, n]])}$ zählt.`,
        loesung: o.P ? R`Für $x\to${stark === '+' ? '-' : '+'}\infty$ geht die e-Funktion gegen 0 und das Produkt auch. Für $x\to${stark}\infty$ wächst sie über alle Grenzen, das Vorzeichen kommt vom Faktor davor.` : R`Der Grad ${n} ist ${n % 2 ? 'ungerade' : 'gerade'}, der Leitkoeffizient $${Z(lk)}$ ist ${lk > 0 ? 'positiv' : 'negativ'}.` },
      { name: 'Schnittpunkte mit den Achsen', felder: [zahl('$f(0)=$', y0), liste('Nullstellen: $x=$', o.nst)], tipp: o.hilfe,
        loesung: R`$S_y(0\,|\,{${Z(y0)}})$, ${o.nst.length === 1 ? 'Nullstelle' : 'Nullstellen'}: ${o.nst.map(x => `$x=${K(x)}$`).join(', ')}.`, zeig: 'nst' },
      { name: 'Erste Ableitung und Kandidaten', felder: [{ typ: 'term', vor: "$f'(x)=$", ist: o.js1 }, liste("$f'(x)=0$ für $x=$", o.e)],
        tipp: o.P ? 'Produktregel und Kettenregel, dann die e-Funktion ausklammern. Null werden kann nur der andere Faktor.' : R`Notwendige Bedingung: $f'(x)=0$. Das sind Kandidaten, noch keine Extremstellen.`, loesung: R`$f'(x)=${o.tex1}=0$ für ${o.e.map(x => `$${eName(x)}$`).join(', ')}.`, zeig: 'kand' },
      { name: 'Art und Lage', felder: o.e.flatMap((x, i) => [fest(R`Bei $${eName(x)}$ liegt ein`, ART, o.art[i]), zahl(R`$f(${K(x)})=$`, f(x))]),
        tipp: R`$f''(x)=${o.tex2}$. Ist $f''$ an einer Stelle null, entscheidet der VZW von $f'$. Die y-Koordinate kommt aus $f$.` + (o.P ? ' Eingaben mit e sind erlaubt, zum Beispiel -2e^(-1).' : ''),
        loesung: o.e.map((x, i) => R`$f''(${K(x)})${o.P ? R`\approx` : '='}${o.P ? Mathe.deTex(f2(x), 2) : rund(f2(x))}$` + (o.art[i] === 2 ? R`, kein VZW von $f'$` : '') + R`: ${ART[o.art[i]]} $${'HTS'[o.art[i]]}({${K(x)}}\,|\,{${o.P ? Mathe.deTex(f(x), 3) : rund(f(x))}})$`).join('. ') + '.', zeig: 'ext' },
      { name: 'Monotonieintervalle', felder: proben.map((x, i) => fest(bereich(i) + ': streng monoton', S, f1(x) > 0 ? 0 : 1)),
        tipp: R`Setz aus jedem Bereich einen Testwert in $f'$ ein. An einem Sattelpunkt ändert sich die Richtung nicht.`,
        loesung: proben.map((x, i) => bereich(i) + ': ' + (f1(x) > 0 ? 'steigend' : 'fallend')).join(', ') + '. Die Grenzen sind genau die Nullstellen von $f\'$, Vorzeichen eingeschlossen.' },
      { name: 'Wendepunkte', felder: [{ typ: 'term', vor: "$f''(x)=$", ist: o.js2 }, ...o.w.flatMap((x, i) => [zahl(o.w.length === 1 ? '$x_W=$' : R`${i ? 'größere' : 'kleinere'} Wendestelle: $x=$`, x), zahl('zugehöriges $y=$', f(x))])],
        tipp: R`$f''(x)=0$ lösen, mit $f'''$ oder VZW prüfen, dann die Stelle in $f$ einsetzen, nicht in $f'$.`,
        loesung: R`$f''(x)=${o.tex2}=0$. ` + o.w.map(x => R`$W({${K(x)}}\,|\,{${o.P ? Mathe.deTex(f(x), 3) : rund(f(x))}})$`).join(', ') + (o.w.some(x => Math.abs(f1(x)) < 1e-9) ? '. Der Wendepunkt im Ursprung hat eine waagerechte Tangente, das ist der Sattelpunkt.' : '.'), zeig: 'wende' },
    ];
  }

  function seite(wurzel) {
    let o, S, nr, fehl, tipps, auf, ende = false, uhr, gruppe = Stand.dran('ewachs') ? 'alle' : 'ganz';
    const box = el('div.diskussion');
    const wahl = el('div.auswahl', { role: 'group', 'aria-label': 'Funktionstyp' }, [['ganz', 'ganzrational'], ['exp', 'mit e-Funktion'], ['alle', 'gemischt']].map(([k, t]) => el('button' + (k === gruppe ? '.aktiv' : ''), { type: 'button', 'aria-pressed': String(k === gruppe), onclick: e => { gruppe = k; for (const b of wahl.children) { const an = b === e.currentTarget; b.classList.toggle('aktiv', an); b.setAttribute('aria-pressed', String(an)); } start(); } }, t)));
    wurzel.append(kopf('Kurvendiskussion', 'Sieben Schritte wie in der Klausur. Mit jedem richtigen Schritt siehst du mehr vom Graphen, am Ende zeichnet er sich selbst.'), wahl, box);
    const plotBox = el('div'), funktionBox = el('div.karte'), stufen = el('ol.schritte'), arbeit = el('section.karte.arbeit', { 'aria-live': 'polite' });
    box.append(el('div.d-links', {}, funktionBox, plotBox, stufen), arbeit);
    const plot = new Plot(plotBox, { name: 'Der Graph wird mit jedem Schritt vollständiger', fest: true });

    function start() {
      cancelAnimationFrame(uhr);
      o = funktion(undefined, gruppe); S = schritte(o); nr = 0; auf = new Set(); ende = false;
      S.forEach(s => { s.wert = null; });
      funktionBox.replaceChildren(el('div.gross', { html: tx(`$f(x)=${o.tex}$`) }));
      plot.ansicht(...o.sicht, true);
      zeichne(0); schritt();
    }
    function zeichne(anteil) {
      const p = [];
      if (auf.has('nst')) { for (const x of o.nst) p.push({ x, y: 0, farbe: '--tinte-2' }); if (Math.abs(o.f(0)) > 1e-9) p.push({ x: 0, y: o.f(0), farbe: '--tinte-2' }); }
      if (auf.has('ext')) o.e.forEach((x, i) => p.push({ x, y: o.f(x), text: 'HTS'[o.art[i]], unten: o.art[i] === 1, waagerecht: true }));
      if (auf.has('wende')) for (const x of o.w) p.push({ x, y: o.f(x), text: o.e.some((e, i) => o.art[i] === 2 && Math.abs(e - x) < 1e-9) ? '' : 'W', farbe: '--rot' });
      const [a, b] = plot.bereich();
      plot.zeige({
        punkte: p, kurven: anteil ? [{ f: o.f, farbe: '--f0', dick: 3, von: a, bis: a + (b - a) * anteil, name: anteil === 1 ? 'f' : '' }] : [],
        linien: auf.has('kand') && !auf.has('ext') ? o.e.map(x => ({ x })) : [],
      });
    }
    function leiste() {
      stufen.replaceChildren(...S.map((s, i) => el('li' + (i === nr && !ende ? '.jetzt' : s.wert === null ? '' : s.wert === 3 ? '.gut' : s.wert ? '.halb' : '.offen'), i === nr && !ende ? { 'aria-current': 'step' } : {}, el('span', {}, s.name), s.wert === null ? null : el('b', {}, s.wert + ' P.'))));
    }
    function schritt() {
      fehl = tipps = 0; leiste();
      const s = S[nr];
      const pruefen = el('button.knopf.haupt', { type: 'button' }, 'Prüfen'), tipp = el('button.knopf', { type: 'button' }, 'Tipp'), zeig = el('button.link', { type: 'button' }, 'Schritt vorrechnen lassen');
      const rueck = el('div.rueck', { role: 'status' });
      const los = () => {
        const ok = felder.pruefe();
        if (ok === null) return;
        if (ok) return fertig(Math.max(1, 3 - fehl - tipps));
        fehl++;
        rueck.replaceChildren(el('p.handschrift', {}, spruch('nochmal')));
        if (fehl >= 3) fertig(0);
      };
      const felder = new Felder(s.felder, los);
      function fertig(p) {
        s.wert = p;
        felder.sperre(p === 0); if (s.zeig) auf.add(s.zeig);
        zeichne(0); leiste();
        knoepfe.remove();
        const weiter = el('button.knopf.haupt', { type: 'button', onclick: () => { nr++; nr < S.length ? schritt() : schluss(); } }, nr + 1 < S.length ? 'Weiter' : 'Graph zeichnen');
        rueck.replaceChildren(el('p.handschrift', {}, (p ? `+${p}. ` : '') + spruch(p === 3 ? 'lob' : p ? 'knapp' : 'trost')), satz('p', s.loesung), weiter);
        weiter.focus({ preventScroll: true });
      }
      const knoepfe = el('div.knopfreihe', {}, pruefen, tipp, zeig);
      pruefen.addEventListener('click', los);
      tipp.addEventListener('click', () => { tipps = 1; tipp.disabled = true; rueck.replaceChildren(satz('p.tipp', s.tipp)); });
      zeig.addEventListener('click', () => fertig(0));
      arbeit.replaceChildren(el('p.leise', {}, `Schritt ${nr + 1} von ${S.length}, 3 Punkte`), el('h2', {}, s.name), felder.node, knoepfe, rueck);
      if (nr) felder.fokus();
    }
    function schluss() {
      ende = true; leiste();
      const p = S.reduce((s, q) => s + q.wert, 0), max = 3 * S.length, glatt = p === max;
      const e = Stand.wertung(o.P ? 'ewachs' : 'krit', p / max, p, s => { s.disk++; if (glatt) s.diskGlatt++; });
      UI.feiere(e);
      const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches, t0 = performance.now();
      const bild = t => { const q = ruhig ? 1 : Math.min(1, (t - t0) / 1600); zeichne(Math.max(q, 0.001)); if (q < 1) uhr = requestAnimationFrame(bild); };
      uhr = requestAnimationFrame(bild);
      const neu = el('button.knopf.haupt', { type: 'button', onclick: start }, 'Nächste Funktion');
      arbeit.replaceChildren(el('h2', {}, 'Geschafft'), el('p.handschrift.gross', {}, `${p} von ${max} Punkten` + (e.bonus ? ` + ${e.bonus} für die Serie` : '')),
        el('p', {}, glatt ? 'Fehlerfrei. In der Klausur wären das volle Punkte und ein neidischer Blick von links.' : p > max / 2 ? 'Solide. Schau dir oben links an, welche Schritte Punkte gekostet haben, da liegt dein nächstes Übungsziel.' : 'Der Graph steht trotzdem. Nimm dir gleich noch eine Funktion vor, der Ablauf bleibt immer derselbe.'), neu);
      neu.focus({ preventScroll: true });
      plotBox.scrollIntoView({ block: 'nearest' });
    }
    start();
    return () => { cancelAnimationFrame(uhr); plot.beob.disconnect(); };
  }
  return { seite, funktion, schritte, TYPEN };
})();
