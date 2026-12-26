'use strict';
/* Zufallslabor: Binomialverteilung mit Reglern, Galtonbrett, Konfidenzintervalle aus simulierten Umfragen */
const Zufall = (() => {
  const { el, tx, regler } = UI;
  const { binom, phi } = Aufgaben.h;
  const R = String.raw, nah = (a, b) => Math.abs(a - b) < 1e-6, pz = x => Mathe.de(100 * x, 1) + ' %';
  const ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const summe = (n, p, a, b) => { let s = 0; for (let k = Math.max(0, a); k <= Math.min(n, b); k++) s += binom(n, p, k); return s; };
  /* Konfidenzintervall mit der 2σ-Regel (Näherung) */
  const intervall = (h, n) => { const r = 2 * Math.sqrt(h * (1 - h) / n); return [h - r, h + r]; };

  /* q: art, n, p, a, b, kugeln, rinnen, umfragen */
  const MISSIONEN = [
    { id: 'z1', titel: 'Auf den Punkt', art: 'verteilung', text: 'Erwartungswert 8, Standardabweichung 2. Welche Binomialverteilung ist das?', bed: [[R`$\mu=8$`, q => nah(q.n * q.p, 8)], [R`$\sigma=2$`, q => nah(q.n * q.p * (1 - q.p), 4)]], erkl: R`$\sigma^2=\mu(1-p)$, also $4=8(1-p)$. Das ergibt $p=0{,}5$ und $n=16$.` },
    { id: 'z2', titel: 'Geduldsprobe', art: 'verteilung', text: R`Trefferwahrscheinlichkeit $p=0{,}1$. Wie viele Versuche braucht man mindestens, damit mit mindestens 90 % Wahrscheinlichkeit ein Treffer dabei ist?`, bed: [[R`$p=0{,}1$`, q => nah(q.p, 0.1)], [R`$P(X\ge1)\ge0{,}9$`, q => 1 - (1 - q.p) ** q.n >= 0.9], ['Ein Versuch weniger reicht nicht.', q => 1 - (1 - q.p) ** (q.n - 1) < 0.9]], erkl: R`$1-0{,}9^n\ge0{,}9$, also $n\ge\frac{\ln0{,}1}{\ln0{,}9}\approx21{,}85$. Es sind 22 Versuche, nicht 9 und auch nicht 10.` },
    { id: 'z3', titel: 'Zwei Sigma', art: 'verteilung', text: R`Eine Münze wird 100-mal geworfen. Stell das Prognoseintervall $[\mu-2\sigma;\mu+2\sigma]$ für die Zahl der Wappen ein.`, bed: [[R`$n=100$, $p=0{,}5$`, q => q.n === 100 && nah(q.p, 0.5)], ['linke Grenze stimmt', q => q.n === 100 && q.a === 40], ['rechte Grenze stimmt', q => q.n === 100 && q.b === 60]], erkl: R`$\mu=50$, $\sigma=5$, also $[40;60]$. Die Wahrscheinlichkeit dafür ist etwa 96,5 %, die 95 % der Regel sind nur ein runder Näherungswert.` },
    { id: 'z4', titel: 'Glockenreif', art: 'verteilung', text: R`Bei $p=0{,}1$ sieht die Verteilung für kleine $n$ schief aus. Ab welchem $n$ ist die Faustregel $\sigma>3$ für die Normalverteilung erfüllt?`, bed: [[R`$p=0{,}1$`, q => nah(q.p, 0.1)], [R`$\sigma>3$`, q => q.n * q.p * (1 - q.p) > 9 + 1e-9], ['kleinstmögliches $n$', q => (q.n - 1) * q.p * (1 - q.p) <= 9 + 1e-9]], erkl: R`$0{,}09\,n>9$, also $n>100$. Bei $n=100$ ist $\sigma$ genau 3, erst ab 101 ist es mehr.` },
    { id: 'z5', titel: 'Kugelregen', art: 'galton', text: 'Lass mindestens 500 Kugeln fallen. Die vollste Rinne soll die mit der größten Wahrscheinlichkeit sein.', bed: [['mindestens 500 Kugeln', q => q.kugeln >= 500], ['vollste Rinne passt zur Theorie', q => { const m = Math.max(...q.rinnen), w = q.rinnen.map((_, k) => binom(q.reihen, q.pg, k)); return m > 0 && nah(w[q.rinnen.indexOf(m)], Math.max(...w)); }]], erkl: 'Jede Kugel ist eine Bernoulli-Kette, die Nummer der Rinne zählt die Treffer. Einzelne Kugeln machen, was sie wollen, erst viele zusammen folgen der Binomialverteilung.' },
    { id: 'z6', titel: 'Meinungsforschung', art: 'konfidenz', text: R`Führ mindestens 100 Umfragen durch, deren Konfidenzintervalle höchstens etwa $0{,}1$ lang sind.`, bed: [['mindestens 100 Umfragen', q => q.umfragen.length >= 100], [R`$4\sqrt{\frac{p(1-p)}{n}}\le0{,}1$`, q => 4 * Math.sqrt(q.pk * (1 - q.pk) / q.nk) <= 0.1 + 1e-9]], erkl: 'Etwa 95 von 100 Intervallen enthalten das wahre p. Welche fünf danebenliegen, weiß in der Wirklichkeit niemand. Genau das heißt „95 % Konfidenz“.' },
  ];

  /* ---------- Galtonbrett ---------- */
  class Brett {
    constructor(box, bei) {
      this.box = box; this.bei = bei; box.classList.add('plot');
      this.c = el('canvas', { role: 'img', 'aria-label': 'Galtonbrett: Kugeln fallen durch ein Nagelbrett in Rinnen' }); box.append(this.c);
      this.fallend = []; this.n = 10; this.p = 0.5; this.leere();
      this.beob = new ResizeObserver(() => this.groesse()); this.beob.observe(box);
    }
    leere() { this.fallend = []; this.Z = Array(this.n + 1).fill(0); this.male(); this.bei?.(0); }
    stell(n, p) { this.n = n; this.p = p; this.leere(); }
    groesse() { const r = this.box.getBoundingClientRect(), d = window.devicePixelRatio || 1; if (!r.width) return; this.w = r.width; this.h = r.height; this.c.width = Math.round(r.width * d); this.c.height = Math.round(r.height * d); this.g = this.c.getContext('2d'); this.g.setTransform(d, 0, 0, d, 0, 0); this.male(); }
    weg() { const w = []; for (let i = 0; i < this.n; i++) w.push(Math.random() < this.p ? 1 : 0); return w; }
    wirf(k, sofort) {
      if (sofort || ruhig()) { for (let i = 0; i < k; i++) this.Z[this.weg().reduce((a, b) => a + b, 0)]++; this.male(); this.bei(k); return; }
      const t0 = performance.now(), takt = Math.min(140, 3500 / k);
      for (let i = 0; i < k; i++) this.fallend.push({ w: this.weg(), t: t0 + i * takt });
      if (!this.uhr) this.uhr = requestAnimationFrame(t => this.bild(t));
    }
    bild(t) {
      const fertig = this.fallend.filter(k => (t - k.t) / 110 >= this.n + 1);
      if (fertig.length) { for (const k of fertig) this.Z[k.w.reduce((a, b) => a + b, 0)]++; this.fallend = this.fallend.filter(k => !fertig.includes(k)); this.bei(fertig.length); }
      this.male(t);
      this.uhr = this.fallend.length ? requestAnimationFrame(s => this.bild(s)) : 0;
    }
    male(t = 0) {
      const { g, w, h, n, Z } = this; if (!g) return;
      const css = getComputedStyle(this.box), F = q => css.getPropertyValue(q).trim(), br = Math.min(46, (w - 24) / (n + 1)), hoch = Math.min(h * 0.5, br * n * 0.85 + 10), dy = hoch / (n + 1), X = q => w / 2 + q * br, Y = j => 14 + j * dy, boden = h - 22, platz = boden - hoch - 34;
      g.clearRect(0, 0, w, h);
      g.fillStyle = F('--tinte-2');
      for (let j = 0; j < n; j++) for (let i = 0; i <= j; i++) { g.beginPath(); g.arc(X(i - j / 2), Y(j + 1), 2.6, 0, 7); g.fill(); }
      const ges = Z.reduce((a, b) => a + b, 0), soll = Z.map((_, k) => binom(n, this.p, k)), max = Math.max(...Z.map(z => ges ? z / ges : 0), ...soll);
      g.font = '12px ' + css.fontFamily; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      Z.forEach((z, k) => {
        const x = X(k - n / 2), v = ges ? z / ges : 0, y = boden - platz * v / max;
        g.fillStyle = F('--f0'); g.beginPath(); g.roundRect(x - br / 2 + 1, y, br - 2, boden - y, [4, 4, 0, 0]); g.fill();
        const s = boden - platz * soll[k] / max; g.strokeStyle = F('--rot'); g.lineWidth = 2; g.beginPath(); g.moveTo(x - br / 2 + 2, s); g.lineTo(x + br / 2 - 2, s); g.stroke();
        g.fillStyle = F('--tinte-2'); g.fillText(k, x, h - 6); if (z && br > 22) { g.fillStyle = F('--tinte'); g.fillText(z, x, Math.min(y, s) - 5); }
      });
      g.strokeStyle = F('--achse'); g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(-n / 2 - 0.6), boden); g.lineTo(X(n / 2 + 0.6), boden); g.stroke();
      g.fillStyle = F('--f1');
      for (const k of this.fallend) {
        const q = (t - k.t) / 110; if (q < 0) continue;
        const j = Math.min(n, Math.floor(q)), r = k.w.slice(0, j).reduce((a, b) => a + b, 0), f = q - Math.floor(q), schritt = j < n ? k.w[j] - 0.5 : 0;
        g.beginPath(); g.arc(X(r - j / 2 + (j < n && j > 0 || q >= 1 ? schritt * f : 0)), Y(j) + dy * (j < n ? f * f * 0.9 + f * 0.1 : f * 2) - 4, Math.min(5.5, br / 4), 0, 7); g.fill();
      }
    }
  }

  /* ---------- Umfragen mit Konfidenzintervallen ---------- */
  class Umfragen {
    constructor(box) { this.box = box; box.classList.add('plot'); this.c = el('canvas', { role: 'img', 'aria-label': 'Konfidenzintervalle der letzten Umfragen' }); box.append(this.c); this.l = []; this.p = 0.5; this.beob = new ResizeObserver(() => this.groesse()); this.beob.observe(box); }
    groesse() { const r = this.box.getBoundingClientRect(), d = window.devicePixelRatio || 1; if (!r.width) return; this.w = r.width; this.h = r.height; this.c.width = Math.round(r.width * d); this.c.height = Math.round(r.height * d); this.g = this.c.getContext('2d'); this.g.setTransform(d, 0, 0, d, 0, 0); this.male(); }
    male() {
      const { g, w, h, p } = this; if (!g) return;
      const css = getComputedStyle(this.box), F = q => css.getPropertyValue(q).trim(), l = this.l.slice(-36), X = v => 14 + (w - 28) * v, boden = h - 26;
      g.clearRect(0, 0, w, h); g.font = '13px ' + css.fontFamily; g.textAlign = 'center'; g.textBaseline = 'top';
      for (let i = 0; i <= 10; i++) { g.strokeStyle = F(i % 5 ? '--karo' : '--karo-stark'); g.lineWidth = 1; g.beginPath(); g.moveTo(X(i / 10), 8); g.lineTo(X(i / 10), boden); g.stroke(); if (i % 2 === 0) { g.fillStyle = F('--tinte-2'); g.fillText(Mathe.de(i / 10), X(i / 10), boden + 6); } }
      l.forEach((q, i) => {
        const y = 16 + (boden - 24) * (i + 0.5) / 36, gut = q.a <= p && p <= q.b;
        g.strokeStyle = g.fillStyle = F(gut ? '--f0' : '--rot'); g.lineWidth = gut ? 2.5 : 4; g.beginPath(); g.moveTo(X(Math.max(0, q.a)), y); g.lineTo(X(Math.min(1, q.b)), y); g.stroke();
        g.beginPath(); g.arc(X(q.h), y, 3.4, 0, 7); g.fill();
      });
      g.strokeStyle = F('--tinte'); g.lineWidth = 2; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(X(p), 4); g.lineTo(X(p), boden); g.stroke(); g.setLineDash([]);
    }
  }

  function seite(wurzel) {
    let art = 'verteilung', plot = null, alt = '';
    const q = { art, n: 20, p: 0.3, a: 4, b: 8, reihen: 10, pg: 0.5, kugeln: 0, rinnen: [], umfragen: [], nk: 100, pk: 0.38 };
    const ARTEN = [['verteilung', 'Verteilung'], ['galton', 'Galtonbrett'], ['konfidenz', 'Umfragen']];
    const reiter = el('div.auswahl', { role: 'group', 'aria-label': 'Darstellung' }, ARTEN.map(([k, t]) => el('button', { type: 'button', 'data-art': k, onclick: () => { setzeArt(k); neu(); } }, t)));
    const zeig = { normal: false, sigma: true };
    const schalter = (k, t) => el('label.schalter', {}, el('input', { type: 'checkbox', checked: zeig[k], onchange: e => { zeig[k] = e.target.checked; neu(); } }), el('span', { html: tx(t) }));
    const rn = regler({ name: 'n', min: 1, max: 200, schritt: 1, wert: q.n }, v => { q.n = v; ra.bereich(0, v); rb.bereich(0, v); q.a = ra.wert; q.b = rb.wert; neu(); });
    const rp = regler({ name: 'p', min: 0.01, max: 0.99, schritt: 0.01, wert: q.p }, v => { q.p = v; neu(); });
    const ra = regler({ name: 'a', min: 0, max: q.n, schritt: 1, wert: q.a }, v => { q.a = v; neu(); }), rb = regler({ name: 'b', min: 0, max: q.n, schritt: 1, wert: q.b }, v => { q.b = v; neu(); });
    const gr = regler({ name: R`n`, min: 2, max: 14, schritt: 1, wert: q.reihen }, v => { q.reihen = v; brett.stell(v, q.pg); }), gp = regler({ name: 'p', min: 0.05, max: 0.95, schritt: 0.05, wert: q.pg }, v => { q.pg = v; brett.stell(q.reihen, v); });
    const kn = regler({ name: 'n', min: 50, max: 2000, schritt: 50, wert: q.nk }, v => { q.nk = v; q.umfragen = []; neu(); }), kp = regler({ name: 'p', min: 0.05, max: 0.95, schritt: 0.01, wert: q.pk }, v => { q.pk = v; q.umfragen = []; neu(); });
    const knopf = (t, fn, haupt) => el('button.knopf' + (haupt ? '.haupt' : ''), { type: 'button', onclick: fn }, t);
    const teile = {
      verteilung: el('div', {}, rn.node, rp.node, el('p.leise', { html: tx(R`Bereich $a\le X\le b$`) }), ra.node, rb.node, el('div.schalterliste', {}, schalter('sigma', R`$\mu\pm2\sigma$`), schalter('normal', 'Normalverteilung darüberlegen'))),
      galton: el('div', {}, el('p.leise', {}, 'n Nagelreihen, an jedem Nagel geht es mit der Wahrscheinlichkeit p nach rechts. Rot: erwarteter Anteil.'), gr.node, gp.node, el('div.knopfreihe', {}, knopf('1 Kugel', () => brett.wirf(1), true), knopf('50 Kugeln', () => brett.wirf(50)), knopf('1000 auf einmal', () => brett.wirf(1000, true)), knopf('Leeren', () => brett.leere()))),
      konfidenz: el('div', {}, el('p.leise', {}, 'Hier kennst du das wahre p ausnahmsweise (gestrichelt). Jede Umfrage befragt n zufällige Personen und berechnet daraus ihr Konfidenzintervall.'), kp.node, kn.node, el('div.knopfreihe', {}, knopf('1 Umfrage', () => frage(1), true), knopf('20 Umfragen', () => frage(20)), knopf('100 Umfragen', () => frage(100)))),
    };
    const plotBox = el('div'), brettBox = el('div'), umfBox = el('div'), bilder = { verteilung: plotBox, galton: brettBox, konfidenz: umfBox };
    const werte = el('table.merkmale'), hinweis = el('p.leise', { role: 'status' });
    const tafel = UI.missionstafel(MISSIONEN, { wahl: m => { setzeArt(m.art); neu(); }, ende: () => neu(), ort: m => ARTEN.find(a => a[0] === m.art)[1] });
    wurzel.append(el('p.einleitung', {}, 'Einzelne Ergebnisse kann niemand vorhersagen, viele zusammen erstaunlich gut. Probier es aus.'),
      el('div.labor', {},
        el('div.l-links', {}, el('section.l-plot', { 'aria-label': 'Bild' }, plotBox, brettBox, umfBox), el('section.karte.l-merk', {}, el('h2', {}, 'Ergebnis'), werte, hinweis)),
        el('div.l-rechts', {}, el('section.karte.l-regler', {}, reiter, tafel.auftrag, teile.verteilung, teile.galton, teile.konfidenz), el('section.l-miss', {}, el('h2', {}, 'Missionen'), el('p.leise', {}, 'Je 12 Punkte.'), tafel.liste))));

    function setzeArt(k) {
      art = q.art = k;
      for (const [n, x] of Object.entries(teile)) x.hidden = n !== k;
      for (const [n, x] of Object.entries(bilder)) x.hidden = n !== k;
      for (const b of reiter.children) { const an = b.dataset.art === k; b.classList.toggle('aktiv', an); b.setAttribute('aria-pressed', String(an)); }
    }
    function frage(k) {
      for (let i = 0; i < k; i++) { let t = 0; for (let j = 0; j < q.nk; j++) if (Math.random() < q.pk) t++; const h = t / q.nk, [a, b] = intervall(h, q.nk); q.umfragen.push({ h, a, b }); }
      neu();
    }
    function neu() {
      if (!plot) return;
      let Z = [], text = '';
      if (art === 'verteilung') {
        const { n, p, a, b } = q, mu = n * p, s = Math.sqrt(mu * (1 - p)), B = Array.from({ length: n + 1 }, (_, k) => binom(n, p, k)), max = Math.max(...B), innen = summe(n, p, a, b), zs = summe(n, p, Math.ceil(mu - 2 * s - 1e-9), Math.floor(mu + 2 * s + 1e-9));
        const dichte = x => Math.exp(-(((x - mu) / s) ** 2) / 2) / (s * Math.sqrt(2 * Math.PI));
        if (alt !== n + '|' + p) { alt = n + '|' + p; const w = Math.max(6, 5.5 * s), l = n <= 25 ? -1.2 : Math.max(-1.2, mu - w), r = n <= 25 ? n + 1.2 : Math.min(n + 1.2, mu + w); plot.sicht = [l, r, -max * 0.17, max * 1.18]; plot.frei = true; plot.zurueck(); return; }
        plot.zeige({
          balken: B.map((y, k) => ({ x: k, y, blass: k < a || k > b })), punkte: [], flaeche: null,
          kurven: zeig.normal ? [{ f: dichte, farbe: '--f1', name: '', dick: 2.5 }] : [], linien: zeig.sigma ? [{ x: mu - 2 * s, farbe: '--rot' }, { x: mu + 2 * s, farbe: '--rot' }, { x: mu, farbe: '--rot', strich: [] }] : [],
        });
        Z = [[tx(R`$P(${a}\le X\le${b})$`), Mathe.de(innen, 4)], [tx(R`$\mu=n\cdot p$`), Mathe.de(mu, 2)], [tx(R`$\sigma=\sqrt{np(1-p)}$`), Mathe.de(s, 3) + (s > 3 ? '' : ' (Faustregel σ > 3 nicht erfüllt)')], [tx(R`$[\mu-2\sigma;\mu+2\sigma]$`), `[${Mathe.de(mu - 2 * s, 2)}; ${Mathe.de(mu + 2 * s, 2)}], Wahrscheinlichkeit ${pz(zs)}`]];
        if (zeig.normal) Z.push(['Normalverteilung für denselben Bereich', `${Mathe.de(Math.max(0, phi6((b + 0.5 - mu) / s) - phi6((a - 0.5 - mu) / s)), 4)} (Säulen ganz mitgenommen, also von ${Mathe.de(a - 0.5)} bis ${Mathe.de(b + 0.5)})`]);
        if (a > b) text = 'a ist größer als b, da passt nichts hinein.';
      } else if (art === 'galton') {
        q.rinnen = [...brett.Z]; q.kugeln = brett.Z.reduce((x, y) => x + y, 0);
        const m = q.kugeln ? brett.Z.reduce((x, y, k) => x + y * k, 0) / q.kugeln : 0;
        Z = [['Kugeln', Mathe.de(q.kugeln)], ['Mittelwert der Rinnen', q.kugeln ? Mathe.de(m, 2) : 'noch keiner'], [tx(R`Erwartungswert $n\cdot p$`), Mathe.de(q.reihen * q.pg, 2)]];
      } else {
        umf.l = q.umfragen; umf.p = q.pk; umf.male();
        const g = q.umfragen.filter(x => x.a <= q.pk && q.pk <= x.b).length, k = q.umfragen.length;
        Z = [['Umfragen', Mathe.de(k)], ['Intervall enthält p', k ? `${g} von ${k}, das sind ${pz(g / k)}` : 'noch keine Umfrage'], [tx(R`Länge etwa $4\sqrt{\frac{p(1-p)}{n}}$`), Mathe.de(4 * Math.sqrt(q.pk * (1 - q.pk) / q.nk), 3)]];
        text = k ? 'Rot: Diese Umfrage hatte Pech, das wahre p liegt außerhalb. Ihr sieht man das nicht an.' : '';
      }
      werte.replaceChildren(el('tbody', {}, Z.map(([a, b]) => el('tr', {}, el('th', { scope: 'row', html: a }), el('td', {}, b)))));
      hinweis.textContent = text;
      tafel.pruefe(q);
    }
    const phi6 = x => x > 6 ? 1 : x < -6 ? 0 : phi(x);
    plot = new Plot(plotBox, { name: 'Säulendiagramm der Binomialverteilung', achsen: ['k', 'P(X = k)'], beiAnsicht: () => neu(), tipp: x => { const k = Math.round(x); return k >= 0 && k <= q.n ? `P(X = ${k}) = ${Mathe.de(binom(q.n, q.p, k), 4)}` : null; } });
    const brett = new Brett(brettBox, k => { if (k) UI.feiere(Stand.buche(0, s => { s.kugeln += k; })); neu(); }), umf = new Umfragen(umfBox);
    setzeArt('verteilung'); neu();
    return () => { for (const x of [plot, brett, umf]) x.beob.disconnect(); cancelAnimationFrame(brett.uhr); };
  }
  return { seite, MISSIONEN, summe, intervall };
})();
