'use strict';
/* Rekonstruktionslabor: passende Gleichungen wählen, CAS lösen lassen, Kurvenschar sehen, wenn eine Bedingung fehlt */
const Rekon = (() => {
  const { el, tx, satz, formel, kopf, Felder, regler, spruch } = UI;
  const { poly, Z, z, w, nz, pt, misch } = Aufgaben;
  const R = String.raw, NAMEN = ['a', 'b', 'c', 'd'];

  /* Gleichung f^(ord)(x)=y als Zeile des LGS für f=ax³+bx²+cx+d */
  const zeile = (ord, x, y) => [[x ** 3, x * x, x, 1], [3 * x * x, 2 * x, 1, 0], [6 * x, 2, 0, 0]][ord].concat(y);
  const STRICH = ['f', "f'", "f''"];
  const gl = (ord, x, y, warum) => ({ tex: `${STRICH[ord]}(${Z(x)})=${Z(y)}`, ord, x, y, zeile: zeile(ord, x, y), ok: !warum, warum });
  const keine = x => ({ tex: `f'''(${Z(x)})\\neq0`, zeile: null, ok: false, warum: R`Das ist eine Ungleichung. Im Gleichungssystem hilft sie nicht, sie gehört in die Probe am Ende.` });
  const plus = (t, v) => poly([[t, 1], [v, 0]]);

  const SZENEN = {
    rampe() {
      const L = w([2, 4]), H = z(1, 3);
      const [was, text] = w([
        ['Murmelbahn', 'Zwei waagerechte Schienen einer Murmelbahn werden durch ein Zwischenstück verbunden. Die Murmel soll nirgends hüpfen'],
        ['Skaterrampe', 'Eine Rampe verbindet zwei waagerechte Wege. Wer mit dem Skateboard drüberfährt, soll keinen Knick spüren'],
        ['Rolltreppe für Dackel', 'Kurze Beine, hohe Stufen: Eine Rampe soll zwei waagerechte Wege verbinden. An den Übergängen darf es keinen Knick geben, Dackel nehmen so etwas persönlich'],
      ]);
      return {
        titel: was, sicht: [-1.5, L + 1.5, -1, H + 1],
        text: R`${text}. Der untere Weg endet in $A(0\,|\,0)$, der obere beginnt in $B(${L}\,|\,${H})$.`,
        linien: [{ m: 0, n: 0, bis: 0 }, { m: 0, n: H, von: L }], punkte: [{ x: 0, y: 0, text: 'A' }, { x: L, y: H, text: 'B', unten: true }], von: 0, bis: L,
        L: [-2 * H / L ** 3, 3 * H / L ** 2, 0, 0],
        chips: [
          { ...gl(0, 0, 0), fehlt: 'Der Punkt $A$ kommt in deinen Gleichungen nicht vor.' }, { ...gl(0, L, H), fehlt: 'Der Punkt $B$ kommt in deinen Gleichungen nicht vor.' },
          { ...gl(1, 0, 0), fehlt: v => R`Schau auf den Übergang bei $A$: Der Weg davor hat den Anstieg 0, deine Kurve startet mit dem Anstieg ${v}. Da ist ein Knick.` },
          { ...gl(1, L, 0), fehlt: v => R`Schau auf den Übergang bei $B$: Deine Kurve kommt mit dem Anstieg ${v} an, der Weg danach hat den Anstieg 0. Da ist ein Knick.` },
          gl(1, L, H, R`$${H}$ ist die Höhe bei $B$, nicht der Anstieg. Der Anstieg eines waagerechten Weges ist 0.`), ...(L === H ? [] : [gl(0, H, L, R`Koordinaten vertauscht: Bei $B(${L}\,|\,${H})$ ist $x=${L}$ und $y=${H}$.`)]),
          gl(2, 0, 0, R`Knickfrei heißt: gleicher Anstieg, also $f'$. Über die Krümmung $f''$ sagt der Text nichts.`), keine(L / 2),
        ],
        frage: { text: 'Wo ist das Zwischenstück am steilsten, und wie groß ist dort der Anstieg?', felder: [{ typ: 'zahl', vor: '$x=$', ist: L / 2 }, { typ: 'zahl', vor: 'Anstieg:', ist: 3 * H / (2 * L) }], loesung: R`Am steilsten ist es an der Wendestelle: $f''(x)=0$ für $x=${L / 2}$, dort ist $f'(${L / 2})=${Z(3 * H / (2 * L))}$.` },
      };
    },
    rutsche() {
      const [L, a, b] = w([[2, -0.25, 1], [4, -0.0625, 0.5], [2, -0.375, 1.25]]), y = a * L ** 3 + b * L * L, m = 3 * a * L * L + 2 * b * L, t = y - m * L, xw = -b / (3 * a);
      return {
        titel: 'Auffahrt', sicht: [-1.5, L + 2, -1, y + 2 * m + 0.8],
        text: R`Ein waagerechter Weg endet in $A(0\,|\,0)$. Ab $x=${L}$ geht es auf der Geraden $y=${plus(m, t)}$ weiter. Das Stück dazwischen soll an beiden Seiten ohne Knick anschließen.`,
        linien: [{ m: 0, n: 0, bis: 0 }, { m, n: t, von: L }], punkte: [{ x: 0, y: 0, text: 'A' }, { x: L, y, text: 'B', unten: true }], von: 0, bis: L,
        L: [a, b, 0, 0],
        chips: [
          { ...gl(0, 0, 0), fehlt: 'Der Punkt $A$ kommt in deinen Gleichungen nicht vor.' }, { ...gl(1, 0, 0), fehlt: v => R`Übergang bei $A$: Der Weg davor ist waagerecht, deine Kurve startet mit dem Anstieg ${v}. Da ist ein Knick.` },
          { ...gl(0, L, y), fehlt: R`Wo beginnt die Gerade? Setz $x=${L}$ in $y=${plus(m, t)}$ ein.` }, { ...gl(1, L, m), fehlt: v => R`Übergang bei $x=${L}$: Die Gerade hat den Anstieg $${Z(m)}$, deine Kurve kommt mit ${v} an.` },
          gl(1, L, 0, R`Bei $x=${L}$ geht es auf einer schrägen Geraden weiter. Ihr Anstieg ist $${Z(m)}$, nicht 0.`), gl(2, L, 0, R`Über die Krümmung sagt der Text nichts, nur über Anschluss ($f$) und Knickfreiheit ($f'$).`),
          ...(t ? [gl(0, L, t, R`$${Z(t)}$ ist der Achsenabschnitt der Geraden. Die Höhe bei $x=${L}$ ist $${Z(m)}\cdot${L}${t < 0 ? '-' : '+'}${Z(Math.abs(t))}=${Z(y)}$.`)] : [gl(0, L, m, R`$${Z(m)}$ ist der Anstieg der Geraden. Die Höhe bei $x=${L}$ ist $${Z(y)}$.`)].filter(c => m !== y)),
        ],
        frage: { text: 'An welcher Stelle ist die Auffahrt am steilsten?', felder: [{ typ: 'zahl', vor: '$x=$', ist: xw }], loesung: R`$f''(x)=${poly([[6 * a, 1], [2 * b, 0]])}=0$ für $x=${Z(xw)}$. Dort wechselt die Krümmung, und der Anstieg ist am größten.` },
      };
    },
    wendetangente() {
      const x = w([1, 2, -1]), a = x === 2 ? w([1, -1, 0.5]) : w([1, -1, 2, -2]), n = a * x ** 3, m = nz(-3, 3), y = m * x + n;
      return {
        wanted: true, titel: 'Die Wendige', sicht: rahmen(q => a * (q - x) ** 3 + m * q + n, [0, x, 2 * x]),
        text: 'Gesucht wird eine ganzrationale Funktion dritten Grades.', merkmale: [R`wurde zuletzt im Ursprung gesehen`, R`wechselt bei $x=${x}$ die Krümmung`, R`hat dort die Wendetangente $y=${plus(m, n)}$`],
        linien: [{ m, n }], punkte: [{ x: 0, y: 0 }],
        L: [a, -3 * a * x, 3 * a * x * x + m, 0],
        chips: [
          { ...gl(0, 0, 0), fehlt: 'Der Ursprung kommt in deinen Gleichungen nicht vor.' }, { ...gl(2, x, 0), fehlt: R`Dass bei $x=${x}$ die Krümmung wechselt, steckt noch in keiner Gleichung.` }, { ...gl(1, x, m), fehlt: R`Der Anstieg der Wendetangente fehlt noch.` },
          { ...gl(0, x, y), fehlt: R`Der Wendepunkt liegt auf der Tangente. Setz $x=${x}$ in $y=${plus(m, n)}$ ein, das ist die vierte Gleichung.` },
          keine(x), gl(1, x, 0, R`Von einer waagerechten Tangente ist keine Rede. Der Anstieg ist der von $y=${plus(m, n)}$.`),
          ...(n === y ? [] : [gl(0, x, n, R`$${Z(n)}$ ist der Wert der Tangente bei $x=0$, nicht bei $x=${x}$.`)]), gl(2, x, m, R`Der Anstieg $${m}$ gehört zu $f'$. An einer Wendestelle ist $f''$ null.`),
        ],
        frage: { text: 'Mit welchem Anstieg verlässt die Gesuchte den Ursprung?', felder: [{ typ: 'zahl', vor: "$f'(0)=$", ist: 3 * a * x * x + m }], loesung: R`$f'(0)=c=${Z(3 * a * x * x + m)}$.` },
      };
    },
    hochtief() {
      const k = w([1, -1]), p = z(-2, 1), a = w([1, -1, 0.5, -0.5]), s = z(-2, 3), q = p + 2 * k, f = x => a * (x - p) ** 2 * (x - p - 3 * k) + s, H = f(p) > f(q) ? p : q, T = H === p ? q : p, A = f(0);
      return {
        wanted: true, titel: 'Die Launische', sicht: rahmen(f, [p, q, p - k, q + k]),
        text: 'Gesucht wird eine ganzrationale Funktion dritten Grades.', merkmale: [R`Hochpunkt $H${pt(H, f(H))}$`, R`Tiefpunkt $T${pt(T, f(T))}$`, 'mal steigt sie, mal fällt sie, keiner weiß warum'],
        linien: [], punkte: [{ x: H, y: f(H), text: 'H' }, { x: T, y: f(T), text: 'T', unten: true }],
        L: [a, -a * (3 * p + 3 * k), a * (3 * p * p + 6 * p * k), A],
        chips: [
          { ...gl(0, H, f(H)), fehlt: 'Die Höhe des Hochpunkts fehlt noch.' }, { ...gl(1, H, 0), fehlt: v => R`Bei $x=${H}$ soll ein Hochpunkt liegen, deine Kurve hat dort den Anstieg ${v}.` },
          { ...gl(0, T, f(T)), fehlt: 'Die Höhe des Tiefpunkts fehlt noch.' }, { ...gl(1, T, 0), fehlt: v => R`Bei $x=${T}$ soll ein Tiefpunkt liegen, deine Kurve hat dort den Anstieg ${v}.` },
          gl(2, H, 0, R`$f''=0$ gehört zu Wendestellen. Bei einem Hochpunkt gilt $f'=0$ und meistens $f''<0$.`),
          ...(f(T) ? [gl(1, T, f(T), R`$${Z(f(T))}$ ist die Höhe des Tiefpunkts. Der Anstieg ist dort 0.`)] : [gl(2, T, 0, R`$f''=0$ gehört zu Wendestellen, nicht zu Tiefpunkten.`)]),
          ...(Number.isInteger(f(H)) && Math.abs(f(f(H)) - H) > 1e-9 ? [gl(0, f(H), H, R`Koordinaten vertauscht: In $H${pt(H, f(H))}$ steht zuerst $x$, dann $y$.`)] : []),
        ],
        frage: { text: 'Wo liegt der Wendepunkt?', felder: [{ typ: 'zahl', vor: '$x_W=$', ist: p + k }, { typ: 'zahl', vor: '$y_W=$', ist: f(p + k) }], loesung: R`Bei kubischen Funktionen liegt der Wendepunkt genau in der Mitte zwischen Hoch- und Tiefpunkt: $W${pt(p + k, f(p + k))}$. Kontrolle mit $f''(x)=0$.` },
      };
    },
    sattel() {
      const p = nz(-2, 2), q = nz(-2, 3), a = w([1, -1, 0.5, -0.5]), r = p + w([2, -2]), f = x => a * (x - p) ** 3 + q;
      return {
        wanted: true, titel: 'Die Sattelfeste', sicht: rahmen(f, [p, r, 2 * p - r]),
        text: 'Gesucht wird eine ganzrationale Funktion dritten Grades.', merkmale: [R`Sattelpunkt $S${pt(p, q)}$`, R`wurde außerdem in $P${pt(r, f(r))}$ gesichtet`, 'reitet nicht, heißt nur so'],
        linien: [], punkte: [{ x: p, y: q, text: 'S' }, { x: r, y: f(r), text: 'P' }],
        L: [a, -3 * a * p, 3 * a * p * p, q - a * p ** 3],
        chips: [
          { ...gl(0, p, q), fehlt: 'Der Sattelpunkt liegt auf dem Graphen, das steht noch nirgends.' }, { ...gl(1, p, 0), fehlt: v => R`Am Sattelpunkt ist die Tangente waagerecht. Deine Kurve hat dort den Anstieg ${v}.` },
          { ...gl(2, p, 0), fehlt: 'Ein Sattelpunkt ist auch ein Wendepunkt. Diese Gleichung fehlt.' }, { ...gl(0, r, f(r)), fehlt: 'Der Punkt $P$ kommt noch nicht vor.' },
          gl(1, r, 0, R`Bei $P$ ist nur der Punkt bekannt, nicht der Anstieg.`), gl(1, p, q, R`$${q}$ ist die y-Koordinate von $S$, also ein Funktionswert.`), keine(p),
        ],
        frage: { text: 'Wo schneidet der Graph die y-Achse?', felder: [{ typ: 'zahl', vor: '$f(0)=$', ist: q - a * p ** 3 }], loesung: R`$f(0)=d=${Z(q - a * p ** 3)}$.` },
      };
    },
    beruehrung() {
      const p = nz(-2, 2); let q; do q = p + 3 * w([1, -1]); while (q === 0);
      const a = w([0.5, -0.5, 1, -1]), s = -a * p * p * q, e = p + 2 * (q - p) / 3, f = x => a * (x - p) ** 2 * (x - q);
      return {
        wanted: true, titel: 'Die Berührbare', sicht: rahmen(f, [p, q, e, 0]),
        text: 'Gesucht wird eine ganzrationale Funktion dritten Grades.', merkmale: [R`berührt die x-Achse bei $x=${p}$, ohne sie zu überqueren`, R`schneidet sie bei $x=${q}$`, R`y-Achsenabschnitt $${Z(s)}$`],
        linien: [], punkte: [{ x: p, y: 0 }, { x: q, y: 0 }, { x: 0, y: s }],
        L: [a, -a * (2 * p + q), a * (p * p + 2 * p * q), s],
        chips: [
          { ...gl(0, p, 0), fehlt: R`$x=${p}$ ist auch eine Nullstelle.` }, { ...gl(1, p, 0), fehlt: v => R`Berühren heißt: gemeinsamer Punkt <b>und</b> gleicher Anstieg. Deine Kurve hat bei $x=${p}$ den Anstieg ${v} und saust einfach durch.` },
          { ...gl(0, q, 0), fehlt: R`Die Nullstelle bei $x=${q}$ fehlt noch.` }, { ...gl(0, 0, s), fehlt: 'Der y-Achsenabschnitt fehlt noch.' },
          gl(1, q, 0, R`Bei $x=${q}$ wird die x-Achse geschnitten, nicht berührt. Über den Anstieg weißt du dort nichts.`), gl(2, p, 0, R`Berühren hat mit $f'$ zu tun. $f''=0$ wäre eine Wendestelle.`),
          gl(0, s, 0, R`y-Achsenabschnitt heißt $x=0$, also $f(0)=${Z(s)}$.`),
        ].filter((c, i, l) => l.findIndex(d => d.tex === c.tex) === i),
        frage: { text: 'Wo liegt der andere Extrempunkt? Gib die Stelle an.', felder: [{ typ: 'zahl', vor: '$x=$', ist: e }], loesung: R`$f'(x)=0$ hat die Lösungen $x=${p}$ (Berührstelle) und $x=${Z(e)}$.` },
      };
    },
  };
  function rahmen(f, xs) {
    const a = Math.min(...xs, 0) - 1.2, b = Math.max(...xs, 0) + 1.2, ys = xs.map(f).concat(0), u = Math.min(...ys), v = Math.max(...ys), r = Math.max(1.5, 0.3 * (v - u));
    return [a, b, u - r, v + r];
  }

  /* Gauß-Jordan. Rückgabe: rang, widerspruch, frei (Spalte), punkt, richtung */
  function loese(zeilen) {
    const m = zeilen.map(q => [...q]), piv = [];
    let r = 0;
    for (let c = 0; c < 4 && r < m.length; c++) {
      let b = r;
      for (let i = r; i < m.length; i++) if (Math.abs(m[i][c]) > Math.abs(m[b][c])) b = i;
      if (Math.abs(m[b][c]) < 1e-9) continue;
      [m[r], m[b]] = [m[b], m[r]];
      const p = m[r][c]; m[r] = m[r].map(v => v / p);
      m.forEach((q, i) => { if (i !== r) { const k = q[c]; for (let j = 0; j < 5; j++) q[j] -= k * m[r][j]; } });
      piv.push(c); r++;
    }
    const erg = { rang: r, widerspruch: m.slice(r).some(q => Math.abs(q[4]) > 1e-7) };
    if (erg.widerspruch) return erg;
    erg.frei = [0, 1, 2, 3].filter(c => !piv.includes(c));
    erg.punkt = [0, 0, 0, 0]; piv.forEach((c, i) => { erg.punkt[c] = m[i][4]; });
    if (erg.frei.length === 1) { const g = erg.frei[0]; erg.richtung = [0, 0, 0, 0]; erg.richtung[g] = 1; piv.forEach((c, i) => { erg.richtung[c] = -m[i][g]; }); }
    return erg;
  }
  const F = k => x => ((k[0] * x + k[1]) * x + k[2]) * x + k[3];
  const F1 = k => x => (3 * k[0] * x + 2 * k[1]) * x + k[2];
  const abl = (k, ord, x) => [F(k)(x), F1(k)(x), 6 * k[0] * x + 2 * k[1]][ord];

  /* Phantombild: Kurve mit Augenmaske und Hut */
  const PHANTOM = `<svg viewBox="0 0 160 90" aria-hidden="true"><path d="M8 84C30 84 34 24 58 24s34 48 56 48 26-34 38-62" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>
    <path d="M38 21c0-5 40-5 40 0-6 3-34 3-40 0ZM46 18c0-16 24-16 24 0Z" fill="currentColor"/><path d="M40 27h36c2 8-3 12-9 12-5 0-6-4-9-4s-4 4-9 4c-6 0-11-4-9-12Z" fill="currentColor"/>
    <circle cx="50" cy="32" r="2.600" fill="var(--steckbrief)"/><circle cx="66" cy="32" r="2.600" fill="var(--steckbrief)"/></svg>`;

  function seite(wurzel) {
    let sz, an, fehl, letzte = '', fertig, gezeigt = null;
    const karte = el('section'), wahl = el('fieldset.chips'), info = el('p.zaehler', { 'aria-live': 'polite' }), cas = el('div.cas', { role: 'status' }), plotBox = el('div'), knopf = el('div.knopfreihe');
    wurzel.append(kopf('Rekonstruktion', 'Such die Gleichungen heraus, die im Text stecken, und lass das CAS lösen. Fehlt eine, siehst du am Graphen, was das CAS stattdessen treibt.'),
      el('div.rekon', {}, el('div', {}, karte, el('section.karte.r-wahl', {}, wahl, info, knopf)), el('div', {}, el('div.r-plot', {}, plotBox), cas)));
    const plot = new Plot(plotBox, { name: 'Gesuchter Graph und deine Lösung' });

    function neu() {
      const arten = Object.keys(SZENEN).filter(k => k !== letzte);
      letzte = w(arten.concat(arten.filter(k => k === 'rampe' || k === 'wendetangente')));
      sz = SZENEN[letzte](); sz.chips = misch(sz.chips); an = new Set(); fehl = 0; fertig = false; gezeigt = null;
      karte.className = sz.wanted ? 'steckbrief' : 'karte';
      karte.replaceChildren(...(sz.wanted
        ? [el('div.wanted', {}, 'WANTED'), el('div.phantom', { html: PHANTOM }), el('h2', {}, sz.titel), satz('p', sz.text), el('ul', {}, sz.merkmale.map(m => satz('li', m))), el('p.belohnung', {}, 'Belohnung: 21 Punkte'), el('p.klein', {}, 'Sachdienliche Hinweise bitte als Gleichung.')]
        : [el('p.leise', {}, '21 Punkte'), el('h2', {}, sz.titel), satz('p', sz.text), satz('p', R`Ansatz: $f(x)=ax^3+bx^2+cx+d$`)]));
      wahl.replaceChildren(el('legend', {}, 'Welche Gleichungen folgen aus dem Text?'), ...sz.chips.map((c, i) => c.node = el('label.chip', {}, el('input', { type: 'checkbox', onchange: e => { e.target.checked ? an.add(i) : an.delete(i); c.node.classList.remove('falsch'); zaehle(); } }), el('span', { html: formel(c.tex) }))));
      const rechne = el('button.knopf.haupt', { type: 'button', onclick: solve }, 'CAS rechnen lassen'), auf = el('button.link', { type: 'button', onclick: () => ende(0) }, 'Lösung ansehen');
      knopf.replaceChildren(rechne, auf);
      cas.replaceChildren(); zaehle();
      plot.ansicht(...sz.sicht); zeichne();
    }
    function zaehle() {
      const n = an.size;
      info.innerHTML = `Unbekannte: <b>4</b>, gewählte Gleichungen: <b>${n}</b>`;
    }
    function zeichne(k, faecher = []) {
      const kurve = (c, o) => ({ f: F(c), farbe: '--f0', von: sz.von, bis: sz.bis, ...o });
      plot.zeige({
        kurven: [...faecher.map(c => kurve(c, { blass: true, dick: 1.5 })), ...(k ? [kurve(k, { dick: 3 })] : [])],
        linien: sz.linien.map(l => ({ farbe: sz.wanted ? '--rot' : '--tinte', strich: [], dick: sz.wanted ? 1.5 : 4, ...l })),
        punkte: sz.punkte.map(p => ({ ...p })),
      });
    }
    const systemTex = l => R`\operatorname{solve}\left(\left\{\begin{array}{l}` + l.map(c => c.zeile.slice(0, 4).every(v => !v) ? '' : poly(c.zeile.slice(0, 4).map((v, i) => [v, NAMEN[i]])) + '=' + Z(c.y)).join(R`\\`) + R`\end{array}\right.,\ \{a,b,c,d\}\right)`;

    function solve() {
      if (fertig) return;
      const l = [...an].sort((a, b) => a - b).map(i => sz.chips[i]);
      cas.replaceChildren();
      if (!l.length) { cas.append(el('p', {}, 'Wähl mindestens eine Gleichung aus. Das CAS kann viel, Gedanken lesen nicht.')); return; }
      const falsch = l.filter(c => !c.ok), erg = loese(l.filter(c => c.zeile).map(c => c.zeile)), mit = l.filter(c => c.zeile);
      if (mit.length) cas.append(el('div.casfenster', {}, el('div', { html: formel(systemTex(mit)) }), ergebnis(erg)));
      const k = erg.widerspruch || erg.frei.length > 1 ? null : erg.punkt;
      if (!falsch.length && erg.rang === 4) return ende(Math.max(0, 3 - fehl), k);
      fehl++;
      const rest = 3 - fehl;
      cas.append(el('p.handschrift', {}, spruch('nochmal')));
      if (falsch.length) {
        for (const c of falsch) { c.node.classList.add('falsch'); cas.append(satz('p', `$${c.tex}$ passt nicht zum Text. ${c.warum}`)); }
        zeichne(k);
      } else {
        const fehlt = sz.chips.filter(c => c.ok && !l.includes(c));
        if (erg.frei.length === 1) {
          const t0 = [0, 1, -1, 2].map(t => erg.punkt.map((v, i) => v + t * erg.richtung[i])).find(c => fehlt.some(q => Math.abs(abl(c, q.ord, q.x) - q.y) > 0.3)) || erg.punkt;
          const text = el('p');
          const zeig = t => {
            const c = erg.punkt.map((v, i) => v + t * erg.richtung[i]);
            zeichne(c, [-3, -2, -1, 0, 1, 2, 3].map(s => erg.punkt.map((v, i) => v + s * erg.richtung[i])));
            const q = fehlt[0], v = abl(c, q.ord, q.x), da = Math.abs(v - q.y) < 1e-9;
            text.innerHTML = tx(da ? 'Jetzt passt es zufällig, weil du am Regler gedreht hast. Welche Gleichung erzwingt das?' : typeof q.fehlt === 'function' ? q.fehlt(Mathe.de(v, 2)) : q.fehlt);
          };
          const start = Math.round(t0[erg.frei[0]] * 4) / 4;
          const r = regler({ name: 'c_1', min: -4, max: 4, schritt: 0.25, wert: Math.max(-4, Math.min(4, start)) }, zeig);
          cas.append(satz('p', `Drei unabhängige Gleichungen für vier Unbekannte: Das CAS lässt einen Parameter stehen. Jeder Wert von $c_1$ liefert eine Kurve, die deine Gleichungen erfüllt. <b>Es fehlt eine Bedingung.</b>`), r.node, text);
          zeig(r.wert);
        } else {
          cas.append(satz('p', `Deine Gleichungen stimmen, aber es sind erst ${erg.rang === 1 ? 'eine' : 'zwei'} für vier Unbekannte. Es ${4 - erg.rang === 2 ? 'fehlen noch zwei' : 'fehlen noch drei'}.`));
          zeichne();
        }
      }
      if (rest <= 0) cas.append(el('p.leise', {}, 'Punkte gibt es für diesen Auftrag nicht mehr, zu Ende bringen kannst du ihn trotzdem.'));
      hin();
    }
    function ergebnis(e) {
      if (e.widerspruch) return el('p.aus', {}, 'false', el('small', {}, 'Die Gleichungen widersprechen sich.'));
      let nr = 0;
      const name = {}; e.frei.forEach(i => { name[i] = 'c_' + (++nr); });
      if (e.frei.length > 1) return el('div.aus', { html: formel(R`\text{${e.frei.length} freie Parameter: }` + Object.values(name).join(', ')) });
      const g = e.frei[0];
      return el('div.aus', { html: formel(NAMEN.map((n, i) => n + '=' + (i === g ? name[g] : e.richtung ? poly([[rund(e.richtung[i]), name[g]], [rund(e.punkt[i]), 0]]) : Z(rund(e.punkt[i])))).join(R`,\ \ `)) });
    }
    const rund = v => Math.round(v * 1e9) / 1e9;

    function ende(teile, k) {
      fertig = true;
      wahl.querySelectorAll('input').forEach(i => { i.disabled = true; });
      const p = 7 * teile, glatt = teile === 3;
      if (!k) { cas.replaceChildren(); sz.chips.forEach(c => { if (c.ok) c.node.classList.add('loesung'); }); }
      const e = Stand.wertung('rek', teile / 3, p, s => { if (k) { s.rekon++; if (glatt) s.rekonGlatt++; } });
      UI.feiere(e);
      zeichne(sz.L);
      const t = poly(sz.L.map((v, i) => [rund(v), 3 - i]));
      cas.append(el('p.handschrift.gross', {}, k ? `${sz.wanted ? 'Gefasst! ' : ''}${p ? '+' + p + ' Punkte' + (e.bonus ? ' und ' + e.bonus + ' für die Serie' : '') + '. ' : ''}${spruch(glatt ? 'lob' : 'knapp')}` : spruch('trost')),
        satz('p', `$f(x)=${t}$` + (k ? '' : '. Die vier passenden Gleichungen sind oben markiert.')));
      const f = sz.frage, meld = el('div.rueck', { role: 'status' });
      let versuch = 0;
      const pruef = () => {
        const ok = felder.pruefe();
        if (ok === null) return;
        versuch++;
        if (!ok && versuch < 2) { meld.replaceChildren(el('p.handschrift', {}, spruch('nochmal'))); return; }
        felder.sperre(); kn.remove();
        const plus = ok ? (versuch === 1 ? 9 : 5) : 0;
        if (plus) UI.feiere(Stand.buche(plus));
        meld.replaceChildren(el('p.handschrift', {}, ok ? `+${plus}. ${spruch(versuch === 1 ? 'lob' : 'knapp')}` : spruch('trost')), satz('p', f.loesung));
      };
      const felder = new Felder(f.felder, pruef), kn = el('button.knopf', { type: 'button', onclick: pruef }, 'Prüfen');
      cas.append(el('div.karte.zusatzfrage', {}, el('h3', {}, 'Zusatzfrage (9 Punkte)'), satz('p', f.text), felder.node, el('div.knopfreihe', {}, kn), meld));
      const weiter = el('button.knopf.haupt', { type: 'button', onclick: () => { neu(); wurzel.querySelector('h1').scrollIntoView({ block: 'start' }); } }, 'Nächster Auftrag');
      knopf.replaceChildren(); cas.append(el('div.knopfreihe', {}, weiter));
      hin();
    }
    const hin = () => matchMedia('(max-width:860px)').matches ? plotBox.scrollIntoView({ block: 'start' }) : cas.scrollIntoView({ block: 'nearest' });
    neu();
    return () => plot.beob.disconnect();
  }
  return { seite, SZENEN, loese, F, F1, abl };
})();
