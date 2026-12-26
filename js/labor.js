'use strict';
/* Kurvenlabor: Funktionen mit Reglern verändern, Missionen erfüllen, Zielkurven treffen */
const Labor = (() => {
  const { el, tx, satz, formel, regler, kopf } = UI;
  const R = String.raw;
  const P = (min, max, schritt, wert, name) => ({ min, max, schritt, wert, name });

  const FAM = [
    { id: 'schar3', name: 'Schar x³ − 3ax', term: 'x^3-3*a*x', p: { a: P(-2, 4, 0.25, 1.5) }, sicht: [-5, 5, -6, 6] },
    { id: 'schar4', name: 'Schar ¼x⁴ − ax²', term: '0.25*x^4-a*x^2', p: { a: P(-2, 3, 0.25, 1) }, sicht: [-5, 5, -7, 5] },
    { id: 'kubisch', name: 'Kubische Funktion', term: 'a*x^3+b*x^2+c*x+d', p: { a: P(-2, 2, 0.25, 0.5), b: P(-4, 4, 0.25, 0), c: P(-6, 6, 0.25, -2), d: P(-5, 5, 0.5, 0) }, sicht: [-6, 6, -6, 6] },
    { id: 'parabel', name: 'Parabel in Scheitelpunktform', term: 'a*(x-b)^2+c', p: { a: P(-3, 3, 0.25, 1), b: P(-5, 5, 0.5, 1), c: P(-5, 5, 0.5, -2) }, sicht: [-7, 7, -6, 6] },
    { id: 'sinus', name: 'Sinus', term: 'a*sin(b*(x-c))+d', p: { a: P(-3, 3, 0.5, 1), b: P(0.5, 4, 0.5, 1), c: P(-3, 3, 0.25, 0), d: P(-3, 3, 0.5, 0) }, sicht: [-7, 7, -5, 5] },
    { id: 'bruch', name: 'Hyperbel', term: 'a/(x-b)+c', p: { a: P(-4, 4, 0.5, 1), b: P(-5, 5, 0.5, 0), c: P(-4, 4, 0.5, 0) }, sicht: [-8, 8, -6, 6], linien: u => [{ x: u.b }, { m: 0, n: u.c }] },
    { id: 'exp', name: 'e-Funktion mit Linearfaktor', term: '(x-a)*e^(b*x)', p: { a: P(-3, 3, 0.5, 1), b: P(-2, 2, 0.25, 0.5) }, sicht: [-6, 6, -5, 5] },
    { id: 'ln', name: 'Logarithmus', term: 'a*ln(x-b)+c', p: { a: P(-3, 3, 0.5, 1), b: P(-5, 3, 0.5, 0), c: P(-4, 4, 0.5, 0) }, sicht: [-6, 8, -6, 6], linien: u => [{ x: u.b }] },
    { id: 'glocke', name: 'Glockenkurve', term: 'e^(-((x-m)/s)^2/2)/(s*wurzel(2*pi))', p: { m: P(-3, 3, 0.5, 0, R`\mu`), s: P(0.5, 3, 0.25, 1, R`\sigma`) }, sicht: [-6, 6, -0.15, 0.85], frei: true, tex: R`f(x)=\frac{1}{\sigma\sqrt{2\pi}}\,\mathrm{e}^{-\frac12\left(\frac{x-\mu}{\sigma}\right)^2}` },
    { id: 'eigen', name: 'Eigene Funktion …', term: 'a*x*(x-2)^2', p: { a: P(-5, 5, 0.25, 1) }, sicht: [-6, 6, -5, 5] },
  ];
  const nah = (a, b) => Math.abs(a - b) < 1e-6;
  /* mx+n als TeX, auf drei Stellen */
  function gerade(m, n) {
    const M = Mathe.deTex(m), N = Mathe.deTex(Math.abs(n)), x = M === '0' ? '' : M === '1' ? 'x' : M === '-1' ? '-x' : M + 'x';
    return N === '0' ? x || '0' : x + (n < 0 ? '-' : x ? '+' : '') + N;
  }

  /* Bedingungen: [TeX oder Text, Prüfung(u, f, f1, f2)] */
  const MISSIONEN = [
    { id: 'm1', fam: 'schar3', titel: 'Der Moment dazwischen', text: 'Stell die Schar so ein, dass der Graph einen Sattelpunkt hat.', bed: [['$f_a\'(0)=0$', (u, f, f1) => nah(f1(0), 0)], ['kein Hochpunkt, kein Tiefpunkt', u => u.a <= 0]], erkl: 'Für $a>0$ gibt es zwei Extrempunkte, für $a<0$ keinen. Genau bei $a=0$ fallen Hoch- und Tiefpunkt zu einem Sattelpunkt zusammen.' },
    { id: 'm2', fam: 'schar3', titel: 'Auf Höhe 2', text: 'Der Hochpunkt soll auf der Geraden $y=2$ liegen.', linien: [{ m: 0, n: 2 }], bed: [['Es gibt einen Hochpunkt.', u => u.a > 0], ['Seine y-Koordinate ist 2.', u => u.a > 0 && nah(2 * u.a ** 1.5, 2)]], erkl: 'Der Hochpunkt liegt bei $x=-\\sqrt a$ mit $y=2a\\sqrt a$. Aus $2a\\sqrt a=2$ folgt $a=1$.' },
    { id: 'm3', fam: 'schar4', titel: 'Zwillinge im Tal', text: 'Beide Tiefpunkte sollen auf der Geraden $y=-4$ liegen.', linien: [{ m: 0, n: -4 }], bed: [['Es gibt zwei Tiefpunkte.', u => u.a > 0], ['Ihre y-Koordinate ist $-4$.', u => u.a > 0 && nah(-u.a * u.a, -4)]], erkl: 'Tiefpunkte bei $x=\\pm\\sqrt{2a}$ mit $y=-a^2$. Aus $-a^2=-4$ und $a>0$ folgt $a=2$.' },
    { id: 'm4', fam: 'parabel', titel: 'Spieglein, Spieglein', text: 'Spiegle die gestrichelte Parabel $y=-0{,}5(x+3)^2+2$ an der x-Achse.', ziel: x => -0.5 * (x + 3) ** 2 + 2, bed: [['Der Vorfaktor wechselt das Vorzeichen: $a=0{,}5$', u => nah(u.a, 0.5)], ['Der Scheitelpunkt liegt bei $(-3\\,|\\,{-2})$.', u => nah(u.b, -3) && nah(u.c, -2)]], erkl: 'Beim Spiegeln an der x-Achse wechselt jeder Funktionswert das Vorzeichen, also auch die $+2$: $y=0{,}5(x+3)^2-2$.' },
    { id: 'm5', fam: 'kubisch', titel: 'Rampe ohne Rumpeln', text: 'Verbinde die beiden waagerechten Wege bei $A(0\\,|\\,0)$ und $B(2\\,|\\,2)$ ohne Knick.', linien: [{ m: 0, n: 0, bis: 0, strich: [], dick: 4 }, { m: 0, n: 2, von: 2, strich: [], dick: 4 }], bed: [['$f(0)=0$', (u, f) => nah(f(0), 0)], ['$f\'(0)=0$', (u, f, f1) => nah(f1(0), 0)], ['$f(2)=2$', (u, f) => nah(f(2), 2)], ['$f\'(2)=0$', (u, f, f1) => nah(f1(2), 0)]], erkl: 'Vier Unbekannte, vier Gleichungen: $a=-0{,}5$, $b=1{,}5$, $c=0$, $d=0$. Lässt du $f\'(0)=0$ weg, passen unendlich viele Kurven, und bei $A$ rumpelt es.' },
    { id: 'm6', fam: 'kubisch', titel: 'Immer bergab', text: 'Der Graph soll überall fallen und durch $(0\\,|\\,1)$ gehen.', bed: [['$f(0)=1$', (u, f) => nah(f(0), 1)], ['$f\'(x)\\le0$ für alle $x$', u => (u.a < 0 && u.b * u.b - 3 * u.a * u.c <= 1e-9) || (u.a === 0 && u.b === 0 && u.c < 0)]], erkl: '$f\'(x)=3ax^2+2bx+c$ ist eine Parabel. Sie muss nach unten offen sein und darf die x-Achse höchstens berühren.' },
    { id: 'm7', fam: 'kubisch', titel: 'Wendepunkt im Ursprung', text: 'Wendepunkt im Ursprung, dort Anstieg $-1$, und eine Nullstelle bei $x=2$.', bed: [['$f(0)=0$', (u, f) => nah(f(0), 0)], ['$f\'\'(0)=0$', (u, f, f1, f2) => nah(f2(0), 0) && u.a !== 0], ['$f\'(0)=-1$', (u, f, f1) => nah(f1(0), -1)], ['$f(2)=0$', (u, f) => nah(f(2), 0)]], erkl: '$d=0$, $b=0$, $c=-1$. Aus $8a-2=0$ folgt $a=0{,}25$.' },
    { id: 'm8', fam: 'sinus', titel: 'Gute Schwingung', text: 'Wertebereich $[-1;3]$, Periode $\\pi$, und der Graph steigt durch $(0\\,|\\,1)$.', linien: [{ m: 0, n: 3 }, { m: 0, n: -1 }], bed: [['Wertebereich $[-1;3]$', u => nah(Math.abs(u.a), 2) && nah(u.d, 1)], ['Periode $\\frac{2\\pi}{b}=\\pi$', u => nah(u.b, 2)], ['$f(0)=1$', (u, f) => nah(f(0), 1)], ['$f\'(0)>0$', (u, f, f1) => f1(0) > 1e-6]], erkl: '$d$ ist die Mittellinie: $\\frac{3+(-1)}2=1$. $a$ ist der Ausschlag 2, und $b=2$ halbiert die Periode.' },
    { id: 'm9', fam: 'bruch', titel: 'Bitte nicht berühren', text: 'Asymptoten $x=-3$ und $y=2$, dazu soll der Punkt $(-2\\,|\\,1)$ auf dem Graphen liegen.', bed: [['senkrechte Asymptote $x=-3$', u => nah(u.b, -3)], ['waagerechte Asymptote $y=2$', u => nah(u.c, 2)], ['$f(-2)=1$', (u, f) => nah(f(-2), 1)]], erkl: 'Der Nenner $x-b$ wird bei $x=-3$ null, wenn $b=-3$ ist. Dann ist $f(-2)=a+2=1$, also $a=-1$.' },
    { id: 'm10', fam: 'exp', titel: 'Tiefpunkt nach Plan', text: 'Der Graph soll den Tiefpunkt $T(0\\,|\\,{-1})$ haben.', bed: [['$f(0)=-1$', (u, f) => nah(f(0), -1)], ['$f\'(0)=0$', (u, f, f1) => nah(f1(0), 0)], ['$f\'\'(0)>0$', (u, f, f1, f2) => f2(0) > 1e-6]], erkl: '$f(0)=-a$, also $a=1$. $f\'(0)=1-ab$, also $b=1$.' },
    { id: 'm11', fam: 'ln', titel: 'Logarithmus auf Maß', text: 'Senkrechte Asymptote $x=-2$, $P(-1\\,|\\,3)$ liegt auf dem Graphen, und dort ist der Anstieg 2.', bed: [['Asymptote $x=-2$', u => nah(u.b, -2)], ['$f(-1)=3$', (u, f) => nah(f(-1), 3)], ['$f\'(-1)=2$', (u, f, f1) => nah(f1(-1), 2)]], erkl: 'Mit $b=-2$ ist $f(-1)=a\\ln(1)+c=c$ und $f\'(-1)=\\frac a1$.' },
    { id: 'm12', fam: 'glocke', titel: 'Glocke gießen', text: 'Die Wendestellen sollen bei $x=-1$ und $x=2$ liegen.', linien: [{ x: -1 }, { x: 2 }], bed: [['$\\mu$ liegt genau in der Mitte.', u => nah(u.m, 0.5)], ['$\\sigma$ ist der Abstand von der Mitte zur Wendestelle.', u => nah(u.s, 1.5)]], erkl: 'Die Wendestellen der Glockenkurve sind immer $\\mu\\pm\\sigma$. Hier: $\\mu=0{,}5$ und $\\sigma=1{,}5$.' },
  ];

  /* Polstellen und Ränder des Definitionsbereichs im Ausschnitt */
  function luecken(f, f1, lo, hi) {
    const n = 700, h = (hi - lo) / n, r = [], ok = v => Number.isFinite(v);
    const drin = (l, x) => l.some(y => Math.abs(x - y) < h);
    let a = lo - 0.37 * h;
    for (let i = 1; i <= n + 1; i++) {
      const b = lo + (i - 0.37) * h;
      for (const g of [f, f1]) {
        const ya = g(a), yb = g(b);
        if (ok(ya) !== ok(yb) || (ok(ya) && ya * yb < 0)) {
          let p = a, q = b;
          const t = ok(ya) !== ok(yb) ? v => ok(v) === ok(ya) : v => v * ya > 0;
          for (let k = 0; k < 60; k++) { const m = (p + q) / 2; if (t(g(m))) p = m; else q = m; }
          const x = Mathe.sauber((p + q) / 2);
          if ((ok(ya) !== ok(yb) || Math.abs(g(p)) > 1e4) && !drin(r, x)) r.push(x);
        }
      }
      a = b;
    }
    return r;
  }

  function seite(wurzel) {
    let fam, ast, dx, dxx, F, F1, F2, u = {}, regl = {}, letzter, mission = null, jagd = null, spurCache = {}, plot = null;
    const an = { f1: false, f2: false, tang: false, flaeche: false, ort: false };
    const x0 = regler({ name: 'x_0', min: -5, max: 5, schritt: 0.25, wert: 1 }, () => neu());
    const gu = regler({ name: 'u', min: -5, max: 5, schritt: 0.25, wert: 0 }, () => neu());
    const gv = regler({ name: 'v', min: -5, max: 5, schritt: 0.25, wert: 2 }, () => neu());
    const f = x => { u.x = x; return F(u); }, f1 = x => { u.x = x; return F1(u); }, f2 = x => { u.x = x; return F2(u); };

    const wahl = el('select', { id: 'familie', onchange: () => { mission = jagd = null; lade(wahl.value); } }, FAM.map(q => el('option', { value: q.id }, q.name)));
    const eigen = el('input.breit', { id: 'eigen', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
    const eigenMeldung = el('div.meldung', { role: 'alert' });
    const eigenBox = el('div.eigen', { hidden: true }, el('label', { for: 'eigen' }, 'Term mit x, andere Buchstaben werden zu Reglern'), eigen, eigenMeldung);
    eigen.addEventListener('input', () => {
      try {
        const buch = [...'abcdhkmnpqrstuvw'], a = Mathe.lies(eigen.value, ['x', ...buch]);
        eigenMeldung.textContent = '';
        const alt = { ...u };
        FAM.at(-1).term = eigen.value;
        FAM.at(-1).p = Object.fromEntries([...Mathe.variablen(a)].filter(v => v !== 'x').sort().map(v => [v, P(-5, 5, 0.25, alt[v] ?? 1)]));
        lade('eigen', true);
      } catch (e) { eigenMeldung.textContent = e.message; }
    });

    const term = el('div.terme', { 'aria-live': 'off' }), regBox = el('div.reglerliste'), auftrag = el('div.auftrag'), tabelle = el('table.merkmale');
    const plotBox = el('div');
    const tangText = el('p'), flText = el('p'), ortText = el('p.leise', { hidden: true });
    const tangBox = el('div.kasten', { hidden: true }, x0.node, tangText), flBox = el('div.kasten', { hidden: true }, gu.node, gv.node, flText);
    const zusatz = el('div.zusatz', {}, tangBox, flBox, ortText);
    const schalter = (k, text) => el('label.schalter', {}, el('input', { type: 'checkbox', checked: an[k], onchange: e => { an[k] = e.target.checked; neu(); } }), el('span', { html: tx(text) }));
    const ortSchalter = schalter('ort', 'Ortskurve der Extrempunkte');
    const liste = el('ul.missionen');

    wurzel.append(
      kopf('Kurvenlabor', 'Zieh an den Reglern und beobachte, was mit dem Graphen passiert. Antippen oder Überfahren zeigt die Werte, Ziehen und die Knöpfe ändern den Ausschnitt.'),
      el('div.labor', {},
        el('div.l-links', {}, el('section.l-plot', { 'aria-label': 'Graph' }, plotBox),
          el('section.karte.l-merk', {}, el('h2', {}, 'Was die Kurve gerade macht'), el('p.leise', {}, 'Punkte und Intervalle im sichtbaren Ausschnitt'), tabelle)),
        el('div.l-rechts', {}, el('section.karte.l-kopf', { 'aria-label': 'Funktion' }, el('div.zeile', {}, el('label', { for: 'familie' }, 'Funktion'), wahl), eigenBox, term),
        el('section.karte.l-regler', { 'aria-label': 'Regler' }, auftrag, regBox,
          el('div.schalterliste', {}, schalter('f1', "$f'$"), schalter('f2', "$f''$"), schalter('tang', 'Tangente'), schalter('flaeche', 'Integral'), ortSchalter), zusatz),
        el('section.l-miss', {}, el('h2', {}, 'Missionen'), el('p.leise', {}, 'Je 12 Punkte. Die Bedingungen haken sich beim Ziehen von selbst ab.'), liste,
          el('h2', {}, 'Kurvenjagd'), el('p.leise', {}, 'Triff die gestrichelte Kurve. Wie du drauf kommst, ist egal: rechnen, ablesen oder wild kurbeln.'),
          el('div.knopfreihe', {}, [['Leicht', 9], ['Mittel', 15], ['Schwer', 21]].map(([t, p], i) => el('button.knopf', { type: 'button', onclick: () => jage(i, p) }, `${t} (${p} P.)`)))))),
    );
    plot = new Plot(plotBox, { name: 'Graph der eingestellten Funktion', beiAnsicht: () => neu() });

    function lade(id, halte = false) {
      fam = FAM.find(q => q.id === id);
      wahl.value = id;
      eigenBox.hidden = id !== 'eigen';
      if (id === 'eigen' && !halte) eigen.value = fam.term;
      ast = Mathe.lies(fam.term, ['x', ...Object.keys(fam.p)]);
      dx = Mathe.einfach(Mathe.ableiten(ast)); dxx = Mathe.einfach(Mathe.ableiten(dx));
      [F, F1, F2] = [ast, dx, dxx].map(Mathe.bau);
      u = {}; regl = {}; spurCache = {};
      regBox.replaceChildren();
      for (const [k, q] of Object.entries(fam.p)) {
        u[k] = q.wert;
        regl[k] = regler({ ...q, name: q.name || k }, v => { u[k] = v; letzter = k; neu(); });
        regBox.append(regl[k].node);
      }
      letzter = Object.keys(fam.p)[0];
      ortSchalter.hidden = !letzter;
      zeigeAuftrag(); zeigeMissionen();
      if (halte) neu(); else plot.ansicht(...fam.sicht, fam.frei);
    }

    function terme() {
      const w = {}; for (const k of Object.keys(fam.p)) w[k] = u[k];
      const e = Mathe.einfach(Mathe.setze(ast, w)), d1 = Mathe.einfach(Mathe.ableiten(e)), d2 = Mathe.einfach(Mathe.ableiten(d1));
      const p = Object.keys(fam.p), z = [];
      if (p.length) z.push(el('div.allgemein', { html: formel(fam.tex || (p.length === 1 ? `f_{${p[0]}}(x)=` : 'f(x)=') + Mathe.tex(ast)) }));
      const zeile = (s, a, farbe) => el('div', {}, el('i.farbe', { style: `background:var(${farbe})` }), el('span', { html: formel(s + '=' + Mathe.tex(a)) }));
      z.push(zeile('f(x)', e, '--f0'));
      if (an.f1) z.push(zeile("f'(x)", d1, '--f1'));
      if (an.f2) z.push(zeile("f''(x)", d2, '--f2'));
      term.replaceChildren(...z);
    }

    function neu() {
      if (!plot || !F || !plot.sx) return;
      const [lo, hi] = plot.bereich(), m = Mathe.merkmale(f, f1, f2, lo, hi, 1000), l = luecken(f, f1, lo, hi);
      const beiLuecke = x => l.some(y => Math.abs(x - y) < 1e-3);
      m.nst = m.nst.filter(x => !beiLuecke(x)).concat(l.filter(x => Math.abs(f(x)) < 1e-6)).sort((a, b) => a - b); m.extrem = m.extrem.filter(p => !beiLuecke(p.x)); m.wende = m.wende.filter(p => !beiLuecke(p.x));
      terme(); zeigeMerkmale(m, l, lo, hi);
      const kurven = [], punkte = [], linien = [];
      if (jagd) kurven.push({ f: jagd.f, farbe: '--marker-tinte', strich: [8, 6], dick: 3 });
      if (mission?.ziel) kurven.push({ f: mission.ziel, farbe: '--marker-tinte', strich: [8, 6], dick: 2.5 });
      if (an.f2) kurven.push({ f: f2, farbe: '--f2', name: 'f″', dick: 2 });
      if (an.f1) kurven.push({ f: f1, farbe: '--f1', name: 'f′', dick: 2 });
      kurven.push({ f, farbe: '--f0', name: 'f', dick: 3 });
      if (mission?.linien) linien.push(...mission.linien.map(q => ({ farbe: '--marker-tinte', ...q })));
      if (fam.linien) linien.push(...fam.linien(u));
      for (const p of m.extrem) punkte.push({ ...p, text: p.art, unten: p.art === 'T', waagerecht: true });
      for (const p of m.wende) punkte.push({ ...p, text: p.art, farbe: '--rot', waagerecht: p.art === 'S' });
      for (const x of m.nst) punkte.push({ x, y: 0, farbe: '--tinte-2' });
      tangBox.hidden = !an.tang; flBox.hidden = !an.flaeche; ortText.hidden = !(an.ort && letzter);
      if (an.tang) {
        const s = x0.wert, y = f(s), k = f1(s), gut = Number.isFinite(y) && Number.isFinite(k);
        if (gut) { linien.push({ m: k, n: y - k * s, farbe: '--rot', strich: [] }); punkte.push({ x: s, y, farbe: '--rot', text: 'P' }); }
        tangText.innerHTML = gut
          ? tx(`Tangente: $y=${gerade(k, y - k * s)}$. Anstiegswinkel: $\\tan^{-1}(${Mathe.deTex(k)})\\approx${Mathe.deTex(Math.atan(k) * 180 / Math.PI, 1)}°$`)
          : 'Hier gibt es keine Tangente.';
      }
      let flaeche = null;
      if (an.flaeche) {
        const a = gu.wert, b = gv.wert, ok = !l.some(x => x >= Math.min(a, b) - 1e-6 && x <= Math.max(a, b) + 1e-6) && Number.isFinite(f(a)) && Number.isFinite(f(b));
        if (ok) flaeche = { f, a, b, farbe: '--f0' };
        flText.innerHTML = ok
          ? tx(`$\\displaystyle\\int_{${Mathe.deTex(a)}}^{${Mathe.deTex(b)}}f(x)\\,dx\\approx${Mathe.deTex(Mathe.integral(f, a, b), 3)}$. Flächen unter der x-Achse zählen negativ.`)
          : 'Auf diesem Intervall ist f nicht überall definiert.';
      }
      plot.zeige({ kurven, punkte, linien, flaeche, spur: an.ort && letzter ? ortskurve(lo, hi) : [] });
      if (an.ort && letzter) ortText.innerHTML = tx(`Spur aller Hoch- und Tiefpunkte, wenn nur $${fam.p[letzter].name || letzter}$ läuft.`);
      pruefe();
    }

    function ortskurve(lo, hi) {
      const q = fam.p[letzter], k = letzter + JSON.stringify([lo, hi, Object.entries(u).filter(([n]) => n !== letzter && n !== 'x')]);
      if (spurCache.k === k) return spurCache.l;
      const alt = u[letzter], l = [];
      for (let i = 0; i <= 120; i++) {
        u[letzter] = q.min + (q.max - q.min) * i / 120;
        for (const x of Mathe.wurzeln(f1, lo, hi, 240)) { const y = f(x); if (Number.isFinite(y)) l.push({ x, y }); }
      }
      u[letzter] = alt;
      spurCache = { k, l };
      return l;
    }

    function zeigeMerkmale(m, l, lo, hi) {
      const Z = v => Mathe.de(v, 2), pkt = p => `(${Z(p.x)} | ${Z(p.y)})`, viele = (a, g) => a.length > 6 ? 'mehr als 6, verkleinere den Ausschnitt' : a.length ? a.map(g).join(', ') : 'keine';
      const grenzen = [...m.extrem.map(p => p.x), ...l].sort((a, b) => a - b), r = [lo, ...grenzen, hi], mono = [];
      for (let i = 0; i + 1 < r.length; i++) {
        const v = f1((r[i] + r[i + 1]) / 2);
        if (!Number.isFinite(v)) continue;
        const wo = r.length === 2 ? 'überall' : i === 0 ? `x < ${Z(r[1])}` : i === r.length - 2 ? `x > ${Z(r[i])}` : `${Z(r[i])} < x < ${Z(r[i + 1])}`;
        mono.push([wo, Math.abs(v) < 1e-12 ? 'konstant' : v > 0 ? 'steigend' : 'fallend']);
      }
      const probe = [0.37, 0.91, 1.63, 2.72, 3.9].map(x => [f(x), f(-x)]).filter(([a, b]) => Number.isFinite(a) || Number.isFinite(b));
      const gl = v => probe.length > 2 && probe.every(([a, b]) => Math.abs(b - v * a) < 1e-7 * (1 + Math.abs(a)));
      const g = q => { const w = Mathe.grenze(f, q); return w === null ? 'kein Grenzwert' : Number.isNaN(w) ? 'nicht definiert' : w === Infinity ? '+∞' : Z(w); };
      const y0 = f(0);
      const zeilen = [
        ['Nullstellen', m.nst.length ? 'x = ' + viele(m.nst, Z) : 'keine'],
        ['y-Achse', Number.isFinite(y0) ? `(0 | ${Z(y0)})` : 'kein Schnittpunkt'],
        ['Hochpunkte', viele(m.extrem.filter(p => p.art === 'H'), pkt)],
        ['Tiefpunkte', viele(m.extrem.filter(p => p.art === 'T'), pkt)],
        ['Wendepunkte', viele(m.wende, p => pkt(p) + (p.art === 'S' ? ' Sattelpunkt' : ''))],
        ['Monotonie', mono.length > 7 ? 'wechselt oft, verkleinere den Ausschnitt' : mono.map(([a, b]) => el('div', {}, el('b', {}, b), ' ' + a))],
        ['Symmetrie', gl(1) && gl(-1) ? 'zur y-Achse und zum Ursprung' : gl(1) ? 'achsensymmetrisch zur y-Achse' : gl(-1) ? 'punktsymmetrisch zum Ursprung' : 'weder zur y-Achse noch zum Ursprung'],
        ['x → −∞', g(-1)], ['x → +∞', g(1)],
      ];
      tabelle.replaceChildren(el('tbody', {}, zeilen.map(([a, b]) => el('tr', {}, el('th', { scope: 'row' }, a), el('td', {}, b)))));
    }

    function zeigeAuftrag() {
      auftrag.replaceChildren(); auftrag.hidden = !(mission || jagd);
      if (mission) {
        auftrag.append(el('h2', {}, mission.titel), satz('p', mission.text),
          mission.node = el('ul.bedingungen', {}, mission.bed.map(([t]) => satz('li', t))), mission.erg = el('div.ergebnis', { role: 'status' }));
      } else if (jagd) auftrag.append(el('h2', {}, 'Kurvenjagd'), el('p', {}, 'Bring f mit der gestrichelten Kurve zur Deckung.'), jagd.erg = el('div.ergebnis', { role: 'status' }));
      if (mission || jagd) auftrag.append(el('button.link', { type: 'button', onclick: () => { mission = jagd = null; zeigeAuftrag(); zeigeMissionen(); neu(); } }, 'Auftrag beenden'));
    }
    function pruefe() {
      if (mission && mission.node) {
        const ok = mission.bed.map(([, g]) => !!g(u, f, f1, f2));
        ok.forEach((o, i) => { mission.node.children[i].className = o ? 'ja' : 'nein'; });
        if (ok.every(Boolean) && !mission.erg.hasChildNodes()) {
          const neuJa = !Stand.s.missionen[mission.id];
          mission.erg.append(el('p.handschrift', {}, neuJa ? '+12 Punkte. ' + UI.spruch('lob') : 'Immer noch richtig.'), satz('p', mission.erkl));
          if (neuJa) { UI.feiere(Stand.buche(12, s => { s.missionen[mission.id] = 12; })); zeigeMissionen(); }
        }
      }
      if (jagd && !jagd.fertig && jagd.x.every(x => { const a = f(x), b = jagd.f(x); return Number.isFinite(a) === Number.isFinite(b) && (!Number.isFinite(a) || Math.abs(a - b) < 1e-6 * (1 + Math.abs(b))); })) {
        jagd.fertig = true;
        jagd.erg.append(el('p.handschrift', {}, `Getroffen! +${jagd.punkte} Punkte.`));
        UI.feiere(Stand.buche(jagd.punkte, s => { s.jagd++; }));
      }
    }
    function zeigeMissionen() {
      liste.replaceChildren(...MISSIONEN.map(m => el('li', {}, el('button.mission' + (mission === m ? '.aktiv' : ''), {
        type: 'button', 'aria-pressed': String(mission === m),
        onclick: () => { mission = m; jagd = null; lade(m.fam); auftrag.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); },
      }, el('i.haken' + (Stand.s.missionen[m.id] ? '.voll' : ''), { 'aria-label': Stand.s.missionen[m.id] ? 'geschafft' : 'offen' }), el('span', {}, m.titel), el('small', {}, FAM.find(q => q.id === m.fam).name)))));
    }
    function jage(stufe, punkte) {
      const id = [['parabel'], ['sinus', 'bruch', 'exp'], ['kubisch']][stufe], w = l => l[Math.floor(Math.random() * l.length)], art = w(id), q = FAM.find(g => g.id === art);
      const G = Mathe.bau(Mathe.lies(q.term, ['x', ...Object.keys(q.p)]));
      const xs = [-2.3, -1.1, -0.4, 0.3, 0.9, 1.7, 2.6, 3.4];
      let ziel;
      const start = Object.fromEntries(Object.entries(q.p).map(([k, p]) => [k, p.wert]));
      for (;;) {
        ziel = Object.fromEntries(Object.entries(q.p).map(([k, p]) => [k, p.min + p.schritt * Math.floor(Math.random() * (Math.round((p.max - p.min) / p.schritt) + 1))]));
        const y = xs.map(x => G({ ...ziel, x })), da = y.filter(v => Math.abs(v) < 5).length;
        if (ziel.a !== 0 && ziel.b !== 0 && da >= 4 && Math.max(...y) - Math.min(...y) > 1 && xs.some((x, i) => Math.abs(G({ ...start, x }) - y[i]) > 0.5)) break;
      }
      mission = null; jagd = { f: x => G({ ...ziel, x }), x: xs, punkte };
      lade(art);
      plotBox.scrollIntoView({ block: 'nearest' });
    }

    lade('schar3');
    return () => plot.beob.disconnect();
  }
  return { seite, FAM, MISSIONEN, luecken };
})();
