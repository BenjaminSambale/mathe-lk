'use strict';
/* Flächenlabor: Integral als Bilanz, Fläche zwischen Graphen, Unter- und Obersumme, Rotationskörper */
const Flaechen = (() => {
  const { el, tx, regler, formel } = UI;
  const R = String.raw;
  const P = (min, max, schritt, wert) => ({ min, max, schritt, wert });

  const F_FAM = [
    { id: 'parabel', name: 'Parabel ax² + c', term: 'a*x^2+c', p: { a: P(-2, 2, 0.25, -0.5), c: P(-9, 9, 0.5, 2) } },
    { id: 'kubisch', name: 'Kubisch ax³ − bx', term: 'a*x^3-b*x', p: { a: P(-1, 1, 0.25, 0.25), b: P(-4, 4, 0.5, 1) } },
    { id: 'sinus', name: 'Sinus a·sin(bx)', term: 'a*sin(b*x)', p: { a: P(-4, 4, 0.5, 2), b: P(0.5, 3, 0.5, 1) } },
    { id: 'exp', name: 'e-Funktion a·e hoch bx', term: 'a*e^(b*x)', p: { a: P(-3, 3, 0.5, 1), b: P(-2, 2, 0.25, -0.5) } },
    { id: 'wurzel', name: 'Wurzel a·√x', term: 'a*wurzel(x)', p: { a: P(-3, 3, 0.5, 1) } },
    { id: 'gerade', name: 'Gerade ax + c', term: 'a*x+c', p: { a: P(-3, 3, 0.25, 0.5), c: P(-5, 5, 0.5, 1) } },
    { id: 'kreis', name: 'Halbkreis √(r² − x²)', term: 'wurzel(r^2-x^2)', p: { r: P(1, 5, 0.5, 3) } },
  ];
  const nah = (a, b, e = 1e-4) => Math.abs(a - b) < e;

  /* Bedingungen bekommen ein Objekt q: art, u, v, f, g, bilanz, inhalt, volumen, schnitt (Nullstellen von f-g), n, unter, ober */
  const MISSIONEN = [
    { id: 'f1', titel: 'Außer Spesen nichts gewesen', art: 'integral', fam: 'kubisch', text: 'Das Integral soll 0 sein, die Fläche aber mindestens 2.', bed: [['Integral ist 0', q => nah(q.bilanz, 0)], ['Flächeninhalt mindestens 2', q => q.inhalt >= 2]], erkl: 'Bei punktsymmetrischen Graphen heben sich links und rechts gegenseitig auf. Das Integral ist eine Bilanz, kein Flächeninhalt.' },
    { id: 'f2', titel: 'Quadratisch, praktisch, 36', art: 'integral', fam: 'parabel', text: 'Eine nach unten geöffnete Parabel soll mit der x-Achse genau 36 Flächeneinheiten einschließen.', bed: [['Parabel nach unten geöffnet', q => q.f(1) < q.f(0) - 1e-9], ['Grenzen sind die beiden Nullstellen', q => q.v > q.u && nah(q.f(q.u), 0) && nah(q.f(q.v), 0)], ['Flächeninhalt 36', q => nah(q.inhalt, 36, 1e-3)]], erkl: 'Zum Beispiel $f(x)=-x^2+9$: $\\int_{-3}^{3}(9-x^2)\\,dx=2\\cdot(27-9)=36$.' },
    { id: 'f3', titel: 'Eingeklemmt', art: 'zwischen', fam: 'parabel', text: 'Zwischen Parabel und Gerade soll eine Fläche vom Inhalt $4{,}5$ liegen.', bed: [['Grenzen sind die beiden Schnittstellen', q => q.v > q.u && nah(q.f(q.u), q.g(q.u)) && nah(q.f(q.v), q.g(q.v))], ['Flächeninhalt 4,5', q => nah(q.inhalt, 4.5, 1e-3)]], erkl: 'Bei Parabel und Gerade ist $A=\\frac{|a|}{6}d^3$ mit dem Abstand $d$ der Schnittstellen. Für $a=\\pm1$ brauchst du $d=3$, zum Beispiel $x^2$ und $x+2$.' },
    { id: 'f4', titel: 'Treppensteigen', art: 'integral', fam: 'gerade', text: 'Unter- und Obersumme sollen sich um weniger als $0{,}2$ unterscheiden, bei einer Fläche von mindestens 5.', bed: [['Flächeninhalt mindestens 5', q => q.inhalt >= 5], ['Rechtecke eingeschaltet', q => q.n > 0], ['Obersumme − Untersumme < 0,2', q => q.n > 0 && q.ober - q.unter < 0.2]], erkl: 'Bei monotonen Funktionen ist der Unterschied $\\frac{v-u}{n}\\cdot|f(v)-f(u)|$. Mit genug Rechtecken wird er beliebig klein. Genau das ist die Idee des Integrals.' },
    { id: 'f5', titel: 'Vase mit Maß', art: 'rotation', fam: 'wurzel', text: 'Stell einen Körper mit dem Volumen $8\\pi$ her.', bed: [['Volumen $8\\pi\\approx25{,}13$', q => nah(q.volumen, 8 * Math.PI, 2e-3)]], erkl: 'Mit $f(x)=a\\sqrt x$ von 0 bis $h$ ist $V=\\pi\\frac{a^2h^2}{2}$. Also muss $a\\cdot h=4$ sein.' },
    { id: 'f6', titel: 'Der perfekte Kloß', art: 'rotation', fam: 'kreis', text: 'Eine Kugel mit dem Volumen $36\\pi$, ohne dass etwas abgeschnitten ist.', bed: [['Volumen $36\\pi\\approx113{,}1$', q => nah(q.volumen, 36 * Math.PI, 2e-2)], ['ganze Kugel', q => nah(q.f(q.u), 0, 2e-3) && nah(q.f(q.v), 0, 2e-3)]], erkl: '$\\frac43\\pi r^3=36\\pi$ ergibt $r=3$. Das Integral $\\pi\\int_{-3}^{3}(9-x^2)\\,dx$ sagt dasselbe.' },
    { id: 'f7', titel: 'Ein Bogen', art: 'integral', fam: 'sinus', text: 'Ein einzelner Bogen der Sinuskurve soll mit der x-Achse die Fläche 4 einschließen.', bed: [['Grenzen sind benachbarte Nullstellen', q => q.v > q.u && nah(q.f(q.u), 0) && nah(q.f(q.v), 0) && !q.schnitt.some(x => x > q.u + 1e-3 && x < q.v - 1e-3)], ['Flächeninhalt 4', q => nah(q.inhalt, 4, 1e-3)]], erkl: 'Ein Bogen von $a\\sin(bx)$ hat den Inhalt $\\frac{2|a|}{b}$. Also muss $|a|=2b$ sein.' },
  ];

  /* Fläche zwischen den Nullstellen einzeln aufsummieren, dann wird der Betrag nicht über Knicke integriert */
  function inhalt(d, u, v, schnitt) {
    const l = Math.min(u, v), r = Math.max(u, v), g = [l, ...schnitt.filter(x => x > l + 1e-9 && x < r - 1e-9), r];
    let s = 0;
    for (let i = 0; i + 1 < g.length; i++) s += Math.abs(Mathe.integral(d, g[i], g[i + 1]));
    return s;
  }
  function summen(f, u, v, n) {
    const l = Math.min(u, v), b = Math.abs(v - u) / n, r = [];
    for (let i = 0; i < n; i++) {
      const a = l + i * b; let min = Infinity, max = -Infinity;
      for (let k = 0; k <= 12; k++) { const y = f(a + b * k / 12); min = Math.min(min, y); max = Math.max(max, y); }
      r.push({ a, b: a + b, min, max });
    }
    return { r, unter: r.reduce((s, q) => s + q.min * b, 0), ober: r.reduce((s, q) => s + q.max * b, 0) };
  }

  function seite(wurzel) {
    let art = 'integral', plot = null, n = 0, stamm = false;
    const T = {}; // f und g: { fam, u, F, regler }
    const bau = (s, fam) => {
      const u = Object.fromEntries(Object.entries(fam.p).map(([k, q]) => [k, q.wert])), a = Mathe.lies(fam.term, ['x', ...Object.keys(fam.p)]), F = Mathe.bau(a), env = { ...u };
      const box = el('div.reglerliste', {}, Object.entries(fam.p).map(([k, q]) => regler({ ...q, name: s === 'g' && fam.id === 'gerade' ? { a: 'm', c: 'n' }[k] : k }, v => { env[k] = v; neu(); }).node));
      T[s] = { fam, a, env, f: x => { env.x = x; return F(env); }, tex: () => { const w = { ...env }; delete w.x; return Mathe.tex(Mathe.einfach(Mathe.setze(a, w))); } };
      boxen[s].replaceChildren(box);
    };
    const boxen = { f: el('div'), g: el('div') };
    const gu = regler({ name: 'u', min: -5, max: 5, schritt: 0.25, wert: 0 }, () => neu()), gv = regler({ name: 'v', min: -5, max: 5, schritt: 0.25, wert: 2 }, () => neu());
    const gn = regler({ name: 'n', min: 1, max: 60, schritt: 1, wert: 6 }, v => { n = v; neu(); });
    const wahlF = el('select', { id: 'f-fam', onchange: () => { bau('f', F_FAM.find(q => q.id === wahlF.value)); neu(); } }, F_FAM.map(q => el('option', { value: q.id }, q.name)));
    const wahlG = el('select', { id: 'g-fam', onchange: () => { bau('g', F_FAM.find(q => q.id === wahlG.value)); neu(); } }, F_FAM.map(q => el('option', { value: q.id }, q.id === 'gerade' ? 'Gerade mx + n' : q.name)));
    const gBox = el('div.kasten', {}, el('div.zeile', {}, el('label', { for: 'g-fam', html: tx('$g$') }), wahlG), boxen.g);
    const ARTEN = [['integral', 'Integral'], ['zwischen', 'Zwei Graphen'], ['rotation', 'Rotation']];
    const reiter = el('div.auswahl', { role: 'group', 'aria-label': 'Darstellung' }, ARTEN.map(([k, t]) => el('button', { type: 'button', 'data-art': k, onclick: () => { setzeArt(k); neu(); } }, t)));
    const nullst = el('button.knopf', { type: 'button', onclick: rasteEin }, 'Grenzen auf Schnittstellen setzen');
    const summe = el('input', { type: 'checkbox', onchange: () => { n = summe.checked ? gn.wert : 0; neu(); } }), stammf = el('input', { type: 'checkbox', onchange: () => { stamm = stammf.checked; neu(); } });
    const nBox = el('div', { hidden: true }, gn.node), nurIntegral = el('div', {}, el('div.schalterliste', {}, el('label.schalter', {}, summe, el('span', {}, 'Unter- und Obersumme')), el('label.schalter', {}, stammf, el('span', { html: tx('Integralfunktion $\\int_u^x f$') }))), nBox);
    const term = el('div.terme'), werte = el('table.merkmale'), hinweis = el('p.leise'), plotBox = el('div');
    const tafel = UI.missionstafel(MISSIONEN, {
      wahl: m => { setzeArt(m.art); wahlF.value = m.fam; bau('f', F_FAM.find(q => q.id === m.fam)); if (m.fam === 'kreis') { gu.setze(-2); gv.setze(2); } else { gu.setze(0); gv.setze(2); } neu(); },
      ende: () => neu(), ort: m => ARTEN.find(q => q[0] === m.art)[1],
    });

    wurzel.append(el('p.einleitung', {}, 'Was über der x-Achse liegt, zählt plus, was darunter liegt, minus. Verschieb die Grenzen und beobachte, wie sich Bilanz und Flächeninhalt unterscheiden.'),
      el('div.labor', {},
        el('div.l-links', {}, el('section.l-plot', { 'aria-label': 'Graph' }, plotBox), el('section.karte.l-merk', {}, el('h2', {}, 'Ergebnis'), werte, hinweis)),
        el('div.l-rechts', {},
          el('section.karte.l-kopf', {}, reiter, el('div.zeile', {}, el('label', { for: 'f-fam', html: tx('$f$') }), wahlF), term),
          el('section.karte.l-regler', { 'aria-label': 'Regler' }, tafel.auftrag, boxen.f, gBox, el('div.kasten', {}, gu.node, gv.node, nullst), nurIntegral),
          el('section.l-miss', {}, el('h2', {}, 'Missionen'), el('p.leise', {}, 'Je 12 Punkte.'), tafel.liste))));

    function setzeArt(k) {
      art = k;
      for (const b of reiter.children) { const an = b.dataset.art === k; b.classList.toggle('aktiv', an); b.setAttribute('aria-pressed', String(an)); }
      nurIntegral.hidden = k !== 'integral'; gBox.hidden = k !== 'zwischen';
      nullst.textContent = k === 'zwischen' ? 'Grenzen auf Schnittstellen setzen' : 'Grenzen auf Nullstellen setzen';
      plot?.ansicht(...(k === 'rotation' ? [-6, 6, -5, 5] : [-6, 6, -6, 10]));
    }
    const g0 = x => art === 'zwischen' ? T.g.f(x) : 0, diff = x => T.f.f(x) - g0(x);
    function schnittstellen() {
      const h = 1e-5, m = Mathe.merkmale(diff, x => (diff(x + h) - diff(x - h)) / (2 * h), () => NaN, -8, 8, 2400), l = m.nst;
      for (const x of Labor.luecken(diff, () => NaN, -8, 8)) for (const y of [x - 1e-9, x, x + 1e-9]) if (Math.abs(diff(y)) < 1e-3) { l.push(x); break; }
      return [...new Set(l.map(x => Math.round(x * 1e7) / 1e7))].sort((a, b) => a - b);
    }
    function rasteEin() {
      const s = schnittstellen(), nahe = v => s.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a);
      if (!s.length) { hinweis.textContent = 'Hier gibt es keine Schnittstelle.'; return; }
      let a = nahe(gu.wert), b = nahe(gv.wert);
      if (a === b && s.length > 1) { const i = s.indexOf(a); [a, b] = i ? [s[i - 1], a] : [a, s[1]]; }
      gu.setze(a); gv.setze(b); neu();
    }
    function neu() {
      if (!plot || !T.f || !T.g) return;
      nBox.hidden = !n;
      const f = T.f.f, u = gu.wert, v = gv.wert, l = Math.min(u, v), r = Math.max(u, v), Z = x => Mathe.de(x, 3), rot = art === 'rotation';
      const auf = [0, 0.13, 0.31, 0.5, 0.77, 1].map(t => l + 1e-9 + (r - l - 2e-9) * t), da = auf.every(x => Number.isFinite(diff(x)));
      const schnitt = da ? schnittstellen() : [], sicher = x => { const y = diff(x); return Number.isFinite(y) ? y : 0; };
      const q = { art, u, v, f: x => { const y = f(x); return Number.isFinite(y) ? y : 0; }, g: x => g0(x), schnitt, n: art === 'integral' ? n : 0 };
      q.bilanz = da ? Mathe.integral(sicher, u, v, 1000) : NaN;
      q.inhalt = da ? inhalt(sicher, u, v, schnitt) : NaN;
      q.volumen = da ? Math.PI * Mathe.integral(x => sicher(x) ** 2, l, r, 1000) : NaN;
      const S = da && q.n && r > l ? summen(sicher, u, v, n) : null;
      if (S) { q.unter = S.unter; q.ober = S.ober; }
      const fTex = T.f.tex(), gr = R`_{${Mathe.deTex(u, 2)}}^{${Mathe.deTex(v, 2)}}`;
      term.replaceChildren(...[['f(x)', fTex, '--f0'], ...(art === 'zwischen' ? [['g(x)', T.g.tex(), '--f1']] : []), ...(stamm && art === 'integral' ? [[R`\int_u^x f(t)\,dt`, R`F(x)-F(u)`, '--f2']] : [])].map(([a, b, c]) => el('div', {}, el('i.farbe', { style: `background:var(${c})` }), el('span', { html: formel(a + '=' + b) }))));
      const zeilen = !da ? [['Ergebnis', 'Auf diesem Intervall ist die Funktion nicht überall definiert.']] : rot
        ? [[tx(R`$\pi\int${gr}(f(x))^2\,dx$`), Z(q.volumen)], ['als Vielfaches von π', Z(q.volumen / Math.PI) + ' π']]
        : [[tx(R`$\int${gr}${art === 'zwischen' ? '(f(x)-g(x))' : 'f(x)'}\,dx$`), Z(q.bilanz)], ['Flächeninhalt', Z(q.inhalt)], ...(S ? [['Untersumme', Z(S.unter)], ['Obersumme', Z(S.ober)], ['Unterschied', Z(S.ober - S.unter)]] : [])];
      const dazw = schnitt.filter(x => x > l + 1e-6 && x < r - 1e-6);
      zeilen.push([art === 'zwischen' ? 'Schnittstellen' : 'Nullstellen', schnitt.length ? schnitt.map(x => Mathe.de(x, 2)).join('; ') : 'keine']);
      werte.replaceChildren(el('tbody', {}, zeilen.map(([a, b]) => el('tr', {}, el('th', { scope: 'row', html: a }), el('td', {}, b)))));
      const was = art === 'zwischen' ? 'Schnittstelle' : 'Nullstelle';
      hinweis.textContent = !da || rot ? '' : u > v ? 'Die untere Grenze liegt rechts von der oberen, das dreht das Vorzeichen des Integrals um.'
        : dazw.length ? (dazw.length === 1 ? `Zwischen den Grenzen liegt eine ${was}.` : `Zwischen den Grenzen liegen ${dazw.length} ${was}n.`) + ' Für den Flächeninhalt wird dort aufgeteilt.' : '';
      const kurven = [{ f, farbe: '--f0', name: 'f', dick: 3 }];
      if (art === 'zwischen') kurven.push({ f: T.g.f, farbe: '--f1', name: 'g', dick: 2.5 });
      if (rot) kurven.push({ f: x => -f(x), farbe: '--f0', strich: [6, 5], dick: 1.5 });
      if (stamm && art === 'integral' && da) kurven.push({ f: x => { const y = f(x); return Number.isFinite(y) ? Mathe.integral(q.f, u, x, 80) : NaN; }, farbe: '--f2', name: 'F', dick: 2 });
      const rechtecke = S ? S.r.flatMap(t => [{ a: t.a, b: t.b, y: t.max, farbe: '--f1', nurRand: true }, { a: t.a, b: t.b, y: t.min, farbe: '--f0' }]) : [];
      plot.zeige({
        kurven, rechtecke, koerper: rot && da && r > l ? { f, a: u, b: v } : null,
        flaeche: rot || S || !da ? null : { f, g: art === 'zwischen' ? T.g.f : null, a: u, b: v, einfarbig: false },
        linien: [{ x: u }, { x: v }], punkte: rot ? [] : schnitt.map(x => ({ x, y: art === 'zwischen' ? T.g.f(x) : 0, farbe: '--tinte-2' })),
      });
      if (da) tafel.pruefe(q);
    }
    plot = new Plot(plotBox, { name: 'Graph mit Fläche', beiAnsicht: () => neu() });
    bau('f', F_FAM[1]); wahlF.value = 'kubisch'; bau('g', F_FAM[5]); wahlG.value = 'gerade';
    gu.setze(-1); gv.setze(3);
    setzeArt('integral'); neu();
    return () => plot.beob.disconnect();
  }
  return { seite, MISSIONEN, F_FAM, inhalt, summen };
})();
