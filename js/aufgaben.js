'use strict';
/* Themen und Aufgabengeneratoren.
   Ein Generator ist [Stufe 1-3, Funktion, Schalter]. Schalter: 'cas' (Hilfsmittel nötig), 'rot' (Fehlersuche).
   Die Funktion liefert { text, felder, tipp, loesung } bzw. bei 'rot' { text, zeilen, falsch, loesung }.
   Text zwischen $...$ wird als Formel gesetzt. d enthält Rohdaten für die Tests. */
const Aufgaben = (() => {
  const R = String.raw, Z = Mathe.bruch, D = Mathe.deTex;
  const z = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const nz = (a, b) => { let r; do r = z(a, b); while (r === 0); return r; };
  const w = l => l[Math.floor(Math.random() * l.length)];
  const misch = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = z(0, i); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const zwei = (a, b) => { const p = z(a, b); let q; do q = z(a, b); while (q === p); return p < q ? [p, q] : [q, p]; };

  /* TeX für Summen: [[Koeffizient, Exponent oder Name], ...] */
  function poly(l, v = 'x') {
    let s = '';
    for (const [c, n] of l) {
      if (!c) continue;
      const name = typeof n === 'string' ? n : n === 0 ? '' : n === 1 ? v : v + '^{' + n + '}';
      const b = Math.abs(c), k = Math.abs(b - 1) < 1e-12 && name ? '' : Z(b);
      s += (c < 0 ? '-' : s ? '+' : '') + k + name;
    }
    return s || '0';
  }
  const js = (l, v = 'x') => l.map(([c, n]) => n === 0 ? `(${c})` : `(${c})*${v}^${n}`).join('+') || '0';
  const vz = v => v < 0 ? '-' + Z(-v) : '+' + Z(v);            // +3 oder -3
  const kl = v => v < 0 ? '(' + Z(v) + ')' : Z(v);             // negative Zahlen in Klammern
  const xm = (a, v = 'x') => a === 0 ? v : `${v}${vz(-a)}`;    // x - a
  const pt = (...k) => '(' + k.map(v => '{' + Z(v) + '}').join(R`\,|\,`) + ')';
  const vek = v => R`\begin{pmatrix}` + v.map(Z).join(R`\\`) + R`\end{pmatrix}`;
  const zahl = (vor, ist, o = {}) => ({ typ: 'zahl', vor, ist, ...o });
  const term = (vor, ist, o = {}) => ({ typ: 'term', vor, ist, var: 'x', ...o });
  const liste = (vor, ist, o = {}) => ({ typ: 'liste', vor, ist, ...o });
  /* Auswahl: erste Option ist richtig, danach wird gemischt; fest = Reihenfolge behalten */
  const wahl = (vor, opt) => { const g = misch(opt); return { typ: 'wahl', vor, opt: g, ist: g.indexOf(opt[0]) }; };
  const fest = (vor, opt, ist) => ({ typ: 'wahl', kurz: true, vor, opt, ist });
  const UNENDL = ['$-\\infty$', '$0$', '$+\\infty$'];
  const GRAD = { nach: '°', tol: 0.06 };

  /* ================= Q1: Schwerpunkte ================= */

  const sym = {
    id: 'sym', name: 'Symmetrie und Grenzverhalten', bereich: 'q1', gewicht: 2,
    stolper: 'Der höchste Exponent allein entscheidet nicht über die Symmetrie.',
    merk: [
      R`Achsensymmetrie zur y-Achse: $f(-x)=f(x)$. Bei ganzrationalen Funktionen: <b>nur</b> gerade Exponenten.`,
      R`Punktsymmetrie zum Ursprung: $f(-x)=-f(x)$. Bei ganzrationalen Funktionen: <b>nur</b> ungerade Exponenten.`,
      R`Eine Konstante gehört zu $x^0$ und zählt damit als gerader Exponent.`,
      R`Grenzverhalten: nur der Summand mit dem höchsten Exponenten zählt. Der <b>Grad</b> ist gerade oder ungerade, der <b>Leitkoeffizient</b> ist positiv oder negativ.`,
      R`Asymptoten von $f(x)=\frac{k}{x-a}+b$: senkrecht $x=a$, waagerecht $y=b$.`,
    ],
    gen: [
      [1, () => {
        const art = z(0, 2), a = nz(-4, 4), b = nz(-5, 5), c = nz(-6, 6);
        const T = [
          [[[a, 4], [b, 2], [c, 0]], [[a, 6], [b, 2]], [[a, 4], [b, 2]]],
          [[[a, 3], [b, 1]], [[a, 5], [b, 3], [c, 1]], [[a, 7], [b, 1]]],
          [[[a, 3], [b, 2]], [[a, 1], [c, 0]], [[a, 3], [b, 1], [c, 0]], [[a, 5], [b, 3], [c, 2]], [[a, 4], [b, 1]]],
        ][art];
        const t = w(T), exp = [...new Set(t.map(q => q[1]))];
        return {
          d: { t, art },
          text: R`Untersuche $f(x)=${poly(t)}$ auf Symmetrie.`,
          felder: [fest('Der Graph ist', ['achsensymmetrisch zur y-Achse', 'punktsymmetrisch zum Ursprung', 'keins von beiden'], art)],
          tipp: 'Schreib dir alle vorkommenden Exponenten auf. Eine Zahl ohne x hat den Exponenten 0.',
          loesung: R`Exponenten: ${exp.join(', ')}. ` + ['Alle sind gerade, also ist der Graph achsensymmetrisch zur y-Achse.', 'Alle sind ungerade, also ist der Graph punktsymmetrisch zum Ursprung.', 'Es kommen gerade und ungerade Exponenten vor, also liegt keine der beiden Symmetrien vor.'][art],
        };
      }],
      [1, () => {
        const n = z(3, 6), a = nz(-3, 3) / w([1, 2, 4]), t = misch([[a, n], [nz(-5, 5), z(1, 2)], [nz(-9, 9), 0]]);
        const plus = a > 0 ? 2 : 0, minus = (n % 2 ? -a : a) > 0 ? 2 : 0;
        return {
          d: { t, plus, minus },
          text: R`Bestimme das Verhalten von $f(x)=${poly(t)}$ im Unendlichen.`,
          felder: [fest(R`$x\to+\infty$: $f(x)\to$`, UNENDL, plus), fest(R`$x\to-\infty$: $f(x)\to$`, UNENDL, minus)],
          tipp: 'Such den Summanden mit dem höchsten Exponenten. Die Reihenfolge im Term spielt keine Rolle.',
          loesung: R`Entscheidend ist $${poly([[a, n]])}$: Grad ${n} (${n % 2 ? 'ungerade' : 'gerade'}), Leitkoeffizient ${a > 0 ? 'positiv' : 'negativ'}. ` +
            (n % 2 ? 'Bei ungeradem Grad laufen die Äste in verschiedene Richtungen.' : 'Bei geradem Grad laufen beide Äste in dieselbe Richtung.') +
            R` Also $f(x)\to${a > 0 ? '+' : '-'}\infty$ für $x\to+\infty$ und $f(x)\to${minus ? '+' : '-'}\infty$ für $x\to-\infty$.`,
        };
      }],
      [2, () => {
        const n = w([3, 4, 5]), s = w([1, -1]), c = nz(-4, 4);
        const re = s > 0 ? '+' : '-', li = (n % 2 ? -s : s) > 0 ? '+' : '-';
        return {
          text: R`Gib einen Term einer ganzrationalen Funktion $f$ vom Grad ${n} an, für die gilt: $f(x)\to${re}\infty$ für $x\to+\infty$, $f(x)\to${li}\infty$ für $x\to-\infty$ und $f(0)=${c}$.`,
          felder: [term('$f(x)=$', js([[s, n], [c, 0]]), { pruef: a => istGanzrational(a, n, s) && Math.abs(Mathe.wert(a, { x: 0 }) - c) < 1e-9 })],
          tipp: R`Es gibt viele richtige Terme. Leg zuerst das Vorzeichen vor $x^{${n}}$ fest, dann den Wert bei $x=0$.`,
          loesung: R`Für $x\to+\infty$ entscheidet allein das Vorzeichen des Leitkoeffizienten, er muss also ${s > 0 ? 'positiv' : 'negativ'} sein. Der Summand ohne $x$ ist $f(0)=${c}$. Einfachstes Beispiel: $f(x)=${poly([[s, n], [c, 0]])}$.`,
        };
      }],
      [2, () => {
        const a = nz(-6, 6), b = z(-4, 4), k = w([1, 2, 3, -1, -2]);
        return {
          d: { a, b, k },
          text: R`Gib die Asymptoten des Graphen von $f(x)=${k < 0 ? '-' : ''}\frac{${Math.abs(k)}}{${xm(a)}}${b ? vz(b) : ''}$ an.`,
          felder: [zahl('senkrecht: $x=$', a), zahl('waagerecht: $y=$', b)],
          tipp: 'Senkrecht: Wo wird der Nenner null? Waagerecht: Was bleibt übrig, wenn x sehr groß wird?',
          loesung: R`Der Nenner ist null für $x=${a}$, dort liegt die senkrechte Asymptote. Für $x\to\pm\infty$ geht der Bruch gegen 0, also bleibt $y=${b}$.`,
        };
      }],
      [2, () => {
        const a = nz(-5, 5), k = w([1, 2, -1, -3]);
        return {
          d: { a, k },
          text: R`Untersuche $f(x)=${k < 0 ? '-' : ''}\frac{${Math.abs(k)}}{${xm(a)}}$ in der Nähe der Definitionslücke $x=${a}$.`,
          felder: [fest(R`von links: $f(x)\to$`, UNENDL, k > 0 ? 0 : 2), fest(R`von rechts: $f(x)\to$`, UNENDL, k > 0 ? 2 : 0)],
          tipp: R`Setz einen Wert knapp links ein, etwa $x=${D(a - 0.1)}$, und achte auf das Vorzeichen des Nenners.`,
          loesung: R`Links von $${a}$ ist $${xm(a)}$ klein und negativ, rechts klein und positiv. Mit dem Zähler $${k}$ folgt: links $${k > 0 ? '-' : '+'}\infty$, rechts $${k > 0 ? '+' : '-'}\infty$.`,
        };
      }],
      [2, () => {
        const a = nz(2, 6), b = nz(-5, 5);
        return {
          text: R`Symmetrie von $f(x)=${poly([[a, 3], [b, 2]])}$: In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`Die Exponenten von $x$ sind 3 und 2.`, R`Der höchste Exponent ist 3, der Grad ist also ungerade.`, R`Weil der Grad ungerade ist, ist der Graph punktsymmetrisch zum Ursprung.`],
          falsch: 2,
          loesung: R`Der Grad sagt nur etwas über das Grenzverhalten. Für Punktsymmetrie müssen <b>alle</b> Exponenten ungerade sein, hier stört $${poly([[b, 2]])}$. Der Graph hat keine der beiden Symmetrien.`,
        };
      }, 'rot'],
      [2, () => {
        const a = -z(2, 5), b = nz(-4, 4);
        return {
          text: R`Grenzverhalten von $f(x)=${poly([[b, 2], [a, 3]])}$: In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`Entscheidend ist der Summand $${poly([[a, 3]])}$.`, R`Der Grad ist ungerade, der Leitkoeffizient ist negativ.`, R`$f(x)\to-\infty$ für $x\to+\infty$`, R`$f(x)\to-\infty$ für $x\to-\infty$`],
          falsch: 3,
          loesung: R`Setz eine große negative Zahl ein: $${a}\cdot(-10)^3=${-a * 1000}$. Also $f(x)\to+\infty$ für $x\to-\infty$. Bei ungeradem Grad laufen die Äste immer in verschiedene Richtungen.`,
        };
      }, 'rot'],
    ],
  };
  function istGanzrational(a, n, s) {
    const f = Mathe.bau(a), diff = (x0, m) => { let l = Array.from({ length: m + 1 }, (_, i) => f({ x: x0 + i })); while (l.length > 1) l = l.slice(1).map((y, i) => y - l[i]); return l[0]; };
    const lk = diff(0, n);
    return Number.isFinite(lk) && lk * s > 1e-9 && [0, 0.37, -3.3, 1.71].every(x => Math.abs(diff(x, n + 1)) < 1e-5 * (1 + Math.abs(lk)));
  }

  const rate = {
    id: 'rate', name: 'Änderungsrate und h-Methode', bereich: 'q1', gewicht: 1,
    stolper: 'Beim Quadrieren von x₀ + h gehört der gemischte Term 2·x₀·h dazu.',
    merk: [
      R`Mittlere Änderungsrate auf $[a;b]$: $\frac{f(b)-f(a)}{b-a}$, das ist der Anstieg der Sekante.`,
      R`Lokale Änderungsrate: $f'(x_0)=\lim\limits_{h\to 0}\frac{f(x_0+h)-f(x_0)}{h}$, das ist der Anstieg der Tangente.`,
      R`Binomische Formel: $(x_0+h)^2=x_0^2+2x_0h+h^2$.`,
      R`Bestand und Änderung: Weg → Geschwindigkeit → Beschleunigung, Wassermenge → Zuflussrate, Höhe → Steiggeschwindigkeit.`,
    ],
    gen: [
      [1, () => {
        const [a, b] = zwei(-2, 4), t = w([[[1, 2], [nz(-3, 3), 1]], [[1, 3], [nz(-4, 4), 1]], [[w([2, -1, 0.5]), 2], [z(-3, 3), 0]]]);
        const f = x => t.reduce((s, [c, n]) => s + c * x ** n, 0), m = (f(b) - f(a)) / (b - a);
        return {
          d: { t, a, b, m },
          text: R`Berechne die mittlere Änderungsrate von $f(x)=${poly(t)}$ im Intervall $[${a};${b}]$.`,
          felder: [zahl('$m=$', m)],
          tipp: 'Differenz der Funktionswerte durch Differenz der x-Werte, beides in derselben Reihenfolge.',
          loesung: R`$f(${a})=${Z(f(a))}$, $f(${b})=${Z(f(b))}$, also $m=\frac{${Z(f(b))}-${kl(f(a))}}{${b}-${kl(a)}}=${Z(m)}$.`,
        };
      }],
      [1, () => {
        const x0 = w([0.5, 1.5, 2, 3, -1, -2, -0.5, 4]);
        return {
          d: { x0 },
          text: R`Multipliziere aus: $(${D(x0)}+h)^2$`,
          felder: [term('$=$', `(${x0}+h)^2`, { var: 'h', ohneKlammer: true })],
          tipp: 'Erste binomische Formel. Es entstehen drei Summanden.',
          loesung: R`$(${D(x0)}+h)^2=${D(x0 * x0)}${2 * x0 < 0 ? '-' : '+'}${Math.abs(2 * x0) === 1 ? '' : D(Math.abs(2 * x0))}h+h^2$. Der mittlere Summand ist $2\cdot${x0 < 0 ? '(' + D(x0) + ')' : D(x0)}\cdot h$.`,
        };
      }],
      [2, () => {
        const b = nz(-5, 5), x0 = w([1, 2, 3, -1, -2]), m = 2 * x0 + b;
        return {
          d: { t: [[1, 2], [b, 1]], x0, m },
          text: R`Bestimme mit der h-Methode die Ableitung von $f(x)=${poly([[1, 2], [b, 1]])}$ an der Stelle $x_0=${x0}$.`,
          felder: [term(R`$f(${x0}+h)-f(${x0})=$`, `h^2+(${m})*h`, { var: 'h' }), zahl(R`$f'(${x0})=$`, m)],
          tipp: R`Rechne zuerst $f(${x0}+h)$ vollständig aus. Alles ohne $h$ muss sich mit $f(${x0})$ wegheben.`,
          loesung: R`$f(${x0}+h)=(${x0}+h)^2${vz(b)}\cdot(${x0}+h)=${poly([[1, 'h^2'], [2 * x0, 'h'], [b, 'h'], [x0 * x0 + b * x0, 0]])}$ und $f(${x0})=${x0 * x0 + b * x0}$. Differenz: $${poly([[1, 'h^2'], [m, 'h']])}$. Durch $h$ teilen: $h${m ? vz(m) : ''}$. Für $h\to0$ bleibt $f'(${x0})=${m}$.`,
        };
      }],
      [1, () => {
        const [sit, ...o] = w([
          ['Höhe eines Heißluftballons (in m, abhängig von der Zeit)', 'Steig- oder Sinkgeschwindigkeit des Ballons', 'zurückgelegter Weg über Grund', 'Dauer der Fahrt'],
          ['Höhenprofil einer Straße (Höhe abhängig von der waagerechten Entfernung)', 'Steigung der Straße', 'Länge der Straße', 'Geschwindigkeit der Autos'],
          ['Wassermenge in einer Badewanne', 'Zufluss bzw. Abfluss pro Minute', 'Füllhöhe der Wanne', 'Größe der Wanne'],
          ['Geschwindigkeit eines Rennwagens', 'Beschleunigung', 'zurückgelegter Weg', 'Motorleistung'],
          ['übertragene Datenmenge eines Downloads', 'Downloadgeschwindigkeit', 'Dateigröße', 'verbleibende Zeit'],
          ['Anzahl der Infizierten in einer Stadt', 'Neuinfektionen pro Tag', 'Einwohnerzahl', 'Dauer der Krankheit'],
        ]);
        return {
          text: 'Bestand: <b>' + sit + '</b>. Welche Größe beschreibt die lokale Änderungsrate?',
          felder: [wahl('', o)],
          tipp: 'Die Änderungsrate gibt an, wie schnell sich der Bestand ändert, also Bestand pro x-Einheit.',
          loesung: 'Richtig ist: ' + o[0] + '. Die Einheit der Änderungsrate ist immer Einheit des Bestands geteilt durch Einheit der x-Achse.',
        };
      }],
      [2, () => {
        const a = w([0.5, 1, 1.5, 2]), b = z(0, 5), T = w([4, 6, 8]), t1 = z(1, T - 1);
        return {
          d: { a, b, T, t1 },
          text: R`Ein Radfahrer legt in $t$ Sekunden den Weg $s(t)=${b ? poly([[a, 2], [b, 1]], 't') : poly([[a, 2]], 't')}$ (in m) zurück, $0\le t\le ${T}$.`,
          felder: [zahl(R`mittlere Geschwindigkeit in den ersten ${T} s:`, a * T + b, { nach: 'm/s' }), zahl(R`Geschwindigkeit zum Zeitpunkt $t=${t1}$:`, 2 * a * t1 + b, { nach: 'm/s' })],
          tipp: 'Mittlere Geschwindigkeit: Differenzenquotient. Momentane Geschwindigkeit: erste Ableitung.',
          loesung: R`Mittlere: $\frac{s(${T})-s(0)}{${T}}=\frac{${Z(a * T * T + b * T)}}{${T}}=${Z(a * T + b)}$. Momentan: $s'(t)=${poly([[2 * a, 1], [b, 0]], 't')}$, also $s'(${t1})=${Z(2 * a * t1 + b)}$.`,
        };
      }],
      [2, () => {
        const b = z(1, 4), x0 = w([1, 2, 3, 4].filter(v => v !== b));
        const q = x0 * x0;
        return {
          text: R`Gesucht ist $f'(${x0})$ für $f(x)=${poly([[1, 2], [-b, 1]])}$. In welcher Zeile steckt der erste Fehler?`,
          zeilen: [
            R`$\lim\limits_{h\to0}\frac{(${x0}+h)^2-${b}\cdot(${x0}+h)-(${q}-${b * x0})}{h}$`,
            R`$=\lim\limits_{h\to0}\frac{${q}+h^2-${b * x0}-${b === 1 ? '' : b}h-${q}+${b * x0}}{h}$`,
            R`$=\lim\limits_{h\to0}\frac{h^2-${b === 1 ? '' : b}h}{h}$`,
            R`$=\lim\limits_{h\to0}(h-${b})=-${b}$`,
          ],
          falsch: 1,
          loesung: R`$(${x0}+h)^2=${q}+${2 * x0}h+h^2$, der gemischte Term $${2 * x0}h$ fehlt. Richtig ist $f'(${x0})=${2 * x0}-${b}=${2 * x0 - b}$. Kontrolle mit der Potenzregel: $f'(x)=2x-${b}$.`,
        };
      }, 'rot'],
      [1, () => {
        const [a, b] = w([[1, 3], [1, 4], [2, 5], [0, 3]]), c = z(1, 5), fa = a * a + c, fb = b * b + c;
        return {
          text: R`Mittlere Änderungsrate von $f(x)=x^2+${c}$ in $[${a};${b}]$: In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`$f(${a})=${fa}$ und $f(${b})=${fb}$`, R`$m=\frac{${b}-${a}}{${fb}-${fa}}$`, R`$m=${Z((b - a) / (fb - fa))}$`],
          falsch: 1,
          loesung: R`Zähler und Nenner sind vertauscht. Oben steht die Differenz der Funktionswerte: $m=\frac{${fb}-${fa}}{${b}-${a}}=${Z((fb - fa) / (b - a))}$.`,
        };
      }, 'rot'],
    ],
  };

  const mono = {
    id: 'mono', name: 'Monotonie und Krümmung', bereich: 'q1', gewicht: 3,
    stolper: 'Die Intervallgrenzen sind genau die Nullstellen von f′, mit Vorzeichen.',
    merk: [
      R`$f'(x)>0$ auf $I$: $f$ ist dort streng monoton steigend. $f'(x)<0$: streng monoton fallend.`,
      R`Vorgehen: $f'(x)=0$ lösen, die x-Achse an diesen Stellen zerlegen, in jedem Teil <b>einen Testwert</b> in $f'$ einsetzen.`,
      R`$f''(x)<0$: Rechtskurve, der Anstieg nimmt ab. $f''(x)>0$: Linkskurve, der Anstieg nimmt zu.`,
      R`Steigend und Rechtskurve geht gleichzeitig: Der Graph steigt dann weiter, nur immer flacher.`,
    ],
    gen: [
      [1, () => {
        const k = w([1, 2, 3, -1, -2]), [p, q] = zwei(-5, 5), aussen = k > 0 ? 0 : 1, S = ['steigend', 'fallend'];
        return {
          d: { k, p, q },
          text: R`Für eine Funktion $f$ gilt $f'(x)=${k === 1 ? '' : k === -1 ? '-' : k}${p ? `(${xm(p)})` : 'x'}${q ? R`\cdot(${xm(q)})` : R`\cdot x`}$. Beschreibe das Monotonieverhalten von $f$.`,
          felder: [fest(R`$x<${p}$: streng monoton`, S, aussen), fest(R`$${p}<x<${q}$: streng monoton`, S, 1 - aussen), fest(R`$x>${q}$: streng monoton`, S, aussen)],
          tipp: R`Wähle in jedem Bereich eine Zahl und setz sie in $f'$ ein. Nur das Vorzeichen zählt.`,
          loesung: R`Testwerte: $f'(${p - 1})=${k * (-1) * (p - 1 - q)}$, $f'(${Z((p + q) / 2)})=${Z(-k * (q - p) ** 2 / 4)}$, $f'(${q + 1})=${k * (q + 1 - p)}$. Also: ${S[aussen]}, ${S[1 - aussen]}, ${S[aussen]}.`,
        };
      }],
      [2, () => {
        const s = w([1, -1]), [p, q] = zwei(-4, 5), c = z(-3, 3), t = [[s / 3, 3], [-s * (p + q) / 2, 2], [s * p * q, 1], [c, 0]], S = ['steigend', 'fallend'], a = s > 0 ? 0 : 1;
        return {
          d: { t, p, q, s },
          text: R`Bestimme die Monotonieintervalle von $f(x)=${poly(t)}$.`,
          felder: [liste(R`Nullstellen von $f'$:`, [p, q]), fest('links davon: streng monoton', S, a), fest('dazwischen: streng monoton', S, 1 - a), fest('rechts davon: streng monoton', S, a)],
          tipp: R`$f'(x)=${poly([[s, 2], [-s * (p + q), 1], [s * p * q, 0]])}$. Löse $f'(x)=0$ mit der p-q-Formel${p * q === 0 ? ' oder durch Ausklammern' : ''}.`,
          loesung: R`$f'(x)=${poly([[s, 2], [-s * (p + q), 1], [s * p * q, 0]])}=0$ für $x=${p}$ und $x=${q}$. $f$ ist für $x<${p}$ streng monoton ${S[a]}, für $${p}<x<${q}$ streng monoton ${S[1 - a]}, für $x>${q}$ streng monoton ${S[a]}.`,
        };
      }],
      [2, () => {
        const s = w([1, -1]), [p, q] = w([[-3, 1], [-2, 2], [-1, 3], [1, 5], [-4, 0], [-2, 4]]), k = s * w([0.5, 0.25]), m = (p + q) / 2;
        const innen = R`$${p}<x<${q}$`, aussen = R`$x<${p}$ und $x>${q}$`;
        return {
          d: { p, q, s },
          text: R`Die Abbildung zeigt den Graphen der <b>Ableitung</b> $f'$. Wo ist $f$ streng monoton steigend?`,
          bild: { f: x => k * (x - p) * (x - q), name: 'f′', farbe: '--f1', sicht: [Math.min(p, -1) - 2, Math.max(q, 1) + 2, -5, 5] },
          felder: [wahl('$f$ steigt für', [s > 0 ? aussen : innen, s > 0 ? innen : aussen, R`$x>${Z(m)}$`, R`$x<${Z(m)}$`])],
          tipp: R`Frag nicht, wo der gezeichnete Graph steigt. Frag, wo er oberhalb der x-Achse liegt.`,
          loesung: R`$f$ steigt dort, wo $f'(x)>0$ ist, also wo der abgebildete Graph über der x-Achse liegt: ${s > 0 ? aussen : innen}. Ob $f'$ selbst steigt, sagt etwas über die Krümmung von $f$.`,
        };
      }],
      [2, () => {
        const a = w([1, -1, 2, 0.5]), wn = nz(-3, 3), b = z(-4, 4), t = [[a, 3], [-3 * a * wn, 2], [b, 1]], K = ['Rechtskurve', 'Linkskurve'], l = a > 0 ? 0 : 1;
        return {
          d: { t, wn },
          text: R`Untersuche das Krümmungsverhalten von $f(x)=${poly(t)}$.`,
          felder: [zahl('Krümmungswechsel bei $x=$', wn), fest('links davon:', K, l), fest('rechts davon:', K, 1 - l)],
          tipp: R`Für die Krümmung brauchst du $f''$. Negativ heißt Rechtskurve, positiv heißt Linkskurve.`,
          loesung: R`$f''(x)=${poly([[6 * a, 1], [-6 * a * wn, 0]])}=0$ für $x=${wn}$. Testwert links: $f''(${wn - 1})=${Z(-6 * a)}$, also ${K[l]}. Rechts: $f''(${wn + 1})=${Z(6 * a)}$, also ${K[1 - l]}.`,
        };
      }],
      [1, () => {
        const [q, ...o] = w([
          [R`Auf einem Intervall gilt $f'(x)>0$ und $f''(x)<0$.`, '$f$ steigt, der Anstieg wird aber immer kleiner.', '$f$ fällt und bildet eine Rechtskurve.', '$f$ steigt immer steiler.', '$f$ hat dort einen Hochpunkt.'],
          [R`Auf einem Intervall gilt $f'(x)<0$ und $f''(x)>0$.`, '$f$ fällt, aber immer flacher.', '$f$ steigt und bildet eine Linkskurve.', '$f$ fällt immer steiler.', '$f$ hat dort einen Tiefpunkt.'],
          [R`$f'$ ist auf einem Intervall streng monoton fallend.`, 'Der Graph von $f$ ist dort rechtsgekrümmt.', '$f$ ist dort streng monoton fallend.', 'Der Graph von $f$ ist dort linksgekrümmt.', '$f$ hat dort eine Nullstelle.'],
          [R`$f'$ hat an der Stelle $x_0$ einen Hochpunkt.`, '$f$ hat bei $x_0$ eine Wendestelle.', '$f$ hat bei $x_0$ einen Hochpunkt.', '$f$ hat bei $x_0$ eine Nullstelle.', '$f$ hat bei $x_0$ einen Tiefpunkt.'],
          [R`$f'$ wechselt bei $x_0$ das Vorzeichen von $-$ nach $+$.`, '$f$ hat bei $x_0$ einen Tiefpunkt.', '$f$ hat bei $x_0$ einen Hochpunkt.', '$f$ hat bei $x_0$ eine Wendestelle.', '$f$ hat bei $x_0$ einen Sattelpunkt.'],
        ]);
        return { text: q + ' Was folgt?', felder: [wahl('', o)], tipp: R`$f'$ ist der Anstieg von $f$. $f''$ sagt, ob dieser Anstieg zu- oder abnimmt.`, loesung: 'Richtig ist: ' + o[0] };
      }],
      [2, () => {
        const k = w([1, 2, 3]), p = -z(2, 5); let q; do q = z(1, 4); while (q === -p);
        const T = Z(k);
        return {
          text: R`Monotonie einer Funktion mit $f'(x)=${k === 1 ? '' : T}(${xm(p)})(${xm(q)})$: In welcher Zeile steckt der erste Fehler?`,
          zeilen: [
            R`$f'(x)=0$ für $x_1=${p}$ und $x_2=${q}$`,
            R`$x<${p}$: $f'(${p - 1})=${k * (q + 1 - p)}>0$, streng monoton steigend`,
            R`$${p}<x<${q}$: $f'(0)=${k * -p * -q}<0$, streng monoton fallend`,
            R`$x>${-q}$: $f'(${q + 1})=${k * (q + 1 - p)}>0$, streng monoton steigend`,
          ],
          falsch: 3,
          loesung: R`Die Grenze muss $${q}$ heißen, nicht $${-q}$. Du erkennst das auch daran, dass sich die Intervalle in Zeile 3 und 4 überschneiden würden. Die Intervalle müssen lückenlos aneinanderpassen.`,
        };
      }, 'rot'],
    ],
  };

  const krit = {
    id: 'krit', name: 'Extrem- und Wendepunkte', bereich: 'q1', gewicht: 3,
    stolper: 'f′ = 0 und f″ = 0 heißt „noch nicht entschieden“, nicht „kein Extremum“.',
    merk: [
      R`Notwendig für eine Extremstelle: $f'(x_E)=0$. Hinreichend: zusätzlich $f''(x_E)\neq0$. Bei $f''(x_E)<0$ Hochpunkt, bei $f''(x_E)>0$ Tiefpunkt.`,
      R`Ist $f'(x_E)=0$ <b>und</b> $f''(x_E)=0$, versagt dieses Kriterium. Dann entscheidet der Vorzeichenwechsel (VZW) von $f'$. Beispiel: $f(x)=x^4$ hat bei 0 einen Tiefpunkt.`,
      R`Wendestelle: $f''(x_W)=0$ und $f'''(x_W)\neq0$, oder VZW von $f''$.`,
      R`Schritte beim Wendepunkt: $f''(x)=0$ lösen, mit $f'''$ prüfen, $x_W$ in $f$ einsetzen (nicht in $f'$), Punkt angeben.`,
      R`Sattelpunkt: Wendepunkt mit waagerechter Tangente.`,
    ],
    gen: [
      [2, () => {
        const [a, s] = w([[1, 1], [-1, 1], [1, -1], [-1, -1], [0.5, 2], [-0.5, 2], [0.25, 2], [-0.25, -2]]), k = z(-3, 4), t = [[a, 3], [-3 * a * s, 2], [k, 0]];
        const P = [[0, k], [2 * s, k - 4 * a * s ** 3]], H = P[0][1] > P[1][1] ? P : [P[1], P[0]];
        return {
          d: { t, H },
          text: R`Bestimme die lokalen Extrempunkte des Graphen von $f(x)=${poly(t)}$.`,
          felder: [zahl('Hochpunkt: $x=$', H[0][0]), zahl('$y=$', H[0][1]), zahl('Tiefpunkt: $x=$', H[1][0]), zahl('$y=$', H[1][1])],
          tipp: R`$f'(x)=0$ lässt sich durch Ausklammern lösen. Mit $f''$ entscheidest du über die Art.`,
          loesung: R`$f'(x)=${poly([[3 * a, 2], [-6 * a * s, 1]])}=0$ für $x=0$ und $x=${2 * s}$. $f''(x)=${poly([[6 * a, 1], [-6 * a * s, 0]])}$, also $f''(${H[0][0]})=${Z(6 * a * (H[0][0] - s))}<0$ und $f''(${H[1][0]})=${Z(6 * a * (H[1][0] - s))}>0$. Damit $H${pt(...H[0])}$ und $T${pt(...H[1])}$.`,
        };
      }],
      [2, () => {
        const a = w([1, -1, 0.5, 2]), x = nz(-2, 3), b = z(-3, 3), k = z(-4, 4), t = [[a, 3], [-3 * a * x, 2], [b, 1], [k, 0]], y = -2 * a * x ** 3 + b * x + k;
        return {
          d: { t, x, y },
          text: R`Bestimme den Wendepunkt des Graphen von $f(x)=${poly(t)}$.`,
          felder: [zahl('$x_W=$', x), zahl('$y_W=$', y)],
          tipp: R`Vier Schritte: $f''(x)=0$, Prüfung mit $f'''$, x-Wert in $f$ einsetzen, Punkt aufschreiben.`,
          loesung: R`$f'(x)=${poly([[3 * a, 2], [-6 * a * x, 1], [b, 0]])}$, $f''(x)=${poly([[6 * a, 1], [-6 * a * x, 0]])}=0$ für $x=${x}$. $f'''(x)=${Z(6 * a)}\neq0$. Einsetzen in $f$: $f(${x})=${Z(y)}$, also $W${pt(x, y)}$.`,
        };
      }],
      [3, () => {
        const p = z(-3, 3), n = w([3, 4, 4, 5, 6]), s = w([1, -1]), k = z(-3, 3), b = p ? `(${xm(p)})` : 'x';
        const art = n % 2 ? 2 : s > 0 ? 1 : 0;
        const m = s * n, vorz = m === 1 ? '' : String(m);
        return {
          d: { p, n, s, art },
          text: R`Gegeben ist $f(x)=${s < 0 ? '-' : ''}${b}^{${n}}${k ? vz(k) : ''}$. Es gilt $f'(${p})=0$ und $f''(${p})=0$. Was liegt bei $x=${p}$ vor?`,
          felder: [fest('', ['Hochpunkt', 'Tiefpunkt', 'Sattelpunkt', 'gar nichts Besonderes'], art)],
          tipp: R`Das Kriterium mit $f''$ hilft hier nicht. Untersuche das Vorzeichen von $f'$ knapp links und knapp rechts von $${p}$.`,
          loesung: R`$f'(x)=${vorz}${b}^{${n - 1}}$. Links: $f'(${p - 1})=${m * (-1) ** (n - 1)}$, rechts: $f'(${p + 1})=${m}$. ` +
            ['VZW von $+$ nach $-$, also ein Hochpunkt.', 'VZW von $-$ nach $+$, also ein Tiefpunkt.', R`Kein VZW, also kein Extrempunkt. Weil die Tangente waagerecht ist und $f''$ das Vorzeichen wechselt, ist es ein Sattelpunkt.`][art],
        };
      }],
      [3, () => {
        const [a, s] = w([[1, 1], [1, -1], [-1, 1], [-1, -1]]), t = [[a, 4], [-4 * a * s, 3]];
        return {
          d: { t, s, a },
          text: R`Der Graph von $f(x)=${poly(t)}$ hat einen Sattelpunkt und einen Extrempunkt.`,
          felder: [zahl('Sattelstelle: $x=$', 0), zahl('Extremstelle: $x=$', 3 * s), fest('Art des Extrempunkts:', ['Hochpunkt', 'Tiefpunkt'], a > 0 ? 1 : 0)],
          tipp: R`Klammere in $f'(x)$ den Faktor $x^2$ aus. Welche der beiden Nullstellen hat keinen Vorzeichenwechsel?`,
          loesung: R`$f'(x)=${poly([[4 * a, 3], [-12 * a * s, 2]])}=${Z(4 * a)}x^2(${xm(3 * s)})$. Bei $x=0$ steht ein Quadrat, dort gibt es keinen VZW: Sattelstelle. Bei $x=${3 * s}$ gilt $f''(${3 * s})=${36 * a}$, also ein ${a > 0 ? 'Tiefpunkt' : 'Hochpunkt'}.`,
        };
      }],
      [1, () => {
        const p = z(-4, 5), v = nz(-6, 6), O = ['einen Hochpunkt', 'einen Tiefpunkt', 'eine Wendestelle', 'nichts, was man ohne weitere Prüfung entscheiden kann'];
        const f = w([
          [R`$f'(${p})=0$ und $f''(${p})=${v}$`, v < 0 ? 0 : 1, 'Beide Bedingungen des hinreichenden Kriteriums sind erfüllt, das Vorzeichen von $f\'\'$ entscheidet über die Art.'],
          [R`$f'(${p})=0$`, 3, 'Das ist nur die notwendige Bedingung. Es könnte auch ein Sattelpunkt sein.'],
          [R`$f'(${p})=0$ und $f''(${p})=0$`, 3, 'Hier kann ein Sattelpunkt liegen (wie bei $x^3$), aber auch ein Extrempunkt (wie bei $x^4$). Es muss der VZW von $f\'$ geprüft werden.'],
          [R`$f'(${p})=2$, $f''(${p})=0$ und $f'''(${p})=${v}$`, 2, 'Hinreichendes Kriterium für Wendestellen. Weil $f\'$ dort nicht null ist, ist es kein Sattelpunkt.'],
        ]);
        return { text: R`Bekannt ist nur: ${f[0]}. Dann hat $f$ an der Stelle $${p}$ sicher …`, felder: [fest('', O, f[1])], tipp: 'Ist das notwendige oder schon das hinreichende Kriterium erfüllt?', loesung: 'Richtig ist: ' + O[f[1]] + '. ' + f[2] };
      }],
      [2, () => {
        const s = w([1, -1]), a = w([1, 2, 3]), k = nz(-5, 5);
        return {
          text: R`Extremstellen von $f(x)=${poly([[s * a, 4], [k, 0]])}$: In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`$f'(x)=${poly([[4 * s * a, 3]])}$ und $f''(x)=${poly([[12 * s * a, 2]])}$`, R`$f'(x)=0$ gilt nur für $x=0$.`, R`$f''(0)=0$`, R`Weil $f'(0)=0$ und $f''(0)=0$ ist, liegt bei $x=0$ kein Extremum vor.`],
          falsch: 3,
          loesung: R`Aus $f''(0)=0$ folgt nur, dass dieses Kriterium nichts aussagt. Der VZW entscheidet: $f'(-1)=${-4 * s * a}$, $f'(1)=${4 * s * a}$. Also hat $f$ bei 0 einen ${s > 0 ? 'Tiefpunkt' : 'Hochpunkt'}.`,
        };
      }, 'rot'],
      [2, () => {
        const x = w([1, 2, -1, -2, 3]);
        return {
          text: R`Wendepunkt von $f(x)=${poly([[1, 3], [-3 * x, 2]])}$: In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`$f''(x)=${poly([[6, 1], [-6 * x, 0]])}=0$, also $x_W=${x}$`, R`$f'''(${x})=6\neq0$, es ist also eine Wendestelle.`, R`y-Wert: $f'(${x})=${-3 * x * x}$`, R`$W${pt(x, -3 * x * x)}$`],
          falsch: 2,
          loesung: R`Der y-Wert eines Punktes kommt immer aus $f$, nicht aus $f'$. $f'(${x})$ ist der Anstieg der Wendetangente. Richtig: $f(${x})=${-2 * x ** 3}$, also $W${pt(x, -2 * x ** 3)}$.`,
        };
      }, 'rot'],
    ],
  };

  const tang = {
    id: 'tang', name: 'Tangente, Normale, Winkel', bereich: 'q1', gewicht: 3,
    stolper: 'CAS auf Gradmaß stellen, und beim Schnittwinkel ist minus minus plus.',
    merk: [
      R`Tangente in $P(x_0\,|\,f(x_0))$: $m=f'(x_0)$, dann $P$ in $y=mx+n$ einsetzen und nach $n$ auflösen. Also $n=f(x_0)-m\cdot x_0$.`,
      R`Normale: $m_n=-\frac{1}{f'(x_0)}$, derselbe Punkt.`,
      R`Anstiegswinkel: $\tan\alpha=f'(x_0)$, also $\alpha=\tan^{-1}(f'(x_0))$. CAS auf Gradmaß stellen.`,
      R`Schnittwinkel: $\gamma=|\alpha_1-\alpha_2|$, falls das größer als 90° ist: $180°-|\alpha_1-\alpha_2|$.`,
      R`Berührstelle: $f(x_B)=g(x_B)$ <b>und</b> $f'(x_B)=g'(x_B)$.`,
    ],
    gen: [
      [1, () => {
        const b = z(-4, 4), c = z(-5, 5), x0 = nz(-3, 3), y = x0 * x0 + b * x0 + c, m = 2 * x0 + b;
        return {
          d: { t: [[1, 2], [b, 1], [c, 0]], x0, m, n: y - m * x0 },
          text: R`Bestimme die Gleichung $y=mx+n$ der Tangente an den Graphen von $f(x)=${poly([[1, 2], [b, 1], [c, 0]])}$ an der Stelle $x_0=${x0}$.`,
          felder: [zahl('$m=$', m), zahl('$n=$', y - m * x0)],
          tipp: R`$m=f'(${x0})$. Für $n$ brauchst du den Punkt $P(${x0}\,|\,f(${x0}))$.`,
          loesung: R`$f'(x)=${poly([[2, 1], [b, 0]])}$, $m=f'(${x0})=${m}$, $f(${x0})=${y}$. Einsetzen: $${y}=${kl(m)}\cdot${kl(x0)}+n$, also $n=${y - m * x0}$. Tangente: $y=${poly([[m, 1], [y - m * x0, 0]])}$.`,
        };
      }],
      [2, () => {
        const m = w([1, -1, 2, -2, 4, -4]), x0 = nz(-3, 3), b = m - 2 * x0, c = z(-4, 4), y = x0 * x0 + b * x0 + c, n = y + x0 / m;
        return {
          d: { t: [[1, 2], [b, 1], [c, 0]], x0, m: -1 / m, n },
          text: R`Bestimme die Gleichung $y=mx+n$ der Normalen zum Graphen von $f(x)=${poly([[1, 2], [b, 1], [c, 0]])}$ an der Stelle $x_0=${x0}$.`,
          felder: [zahl('$m=$', -1 / m), zahl('$n=$', n)],
          tipp: 'Die Normale steht senkrecht auf der Tangente: Das Produkt der Anstiege ist −1.',
          loesung: R`$f'(${x0})=${m}$, also $m_n=${Z(-1 / m)}$. Mit $P${pt(x0, y)}$: $n=${y}-${kl(-1 / m)}\cdot${kl(x0)}=${Z(n)}$.`,
        };
      }],
      [1, () => {
        const a = w([1, -1, 1 / 3, -1 / 3, 2]), k = z(1, 4), b = z(-5, 5), m = 3 * a * k * k + b;
        return {
          d: { t: [[a, 3], [b, 1], [1, 0]], k, m },
          text: R`An welchen Stellen hat der Graph von $f(x)=${poly([[a, 3], [b, 1], [1, 0]])}$ den Anstieg $${Z(m)}$?`,
          felder: [liste('$x=$', [-k, k])],
          tipp: R`Der Anstieg ist $f'(x)$. Du musst also $f'(x)=${Z(m)}$ lösen, nicht $f(x)=${Z(m)}$. Denk an beide Lösungen.`,
          loesung: R`$f'(x)=${poly([[3 * a, 2], [b, 0]])}=${Z(m)}$ führt auf $x^2=${k * k}$, also $x_1=${-k}$ und $x_2=${k}$.`,
        };
      }],
      [2, () => {
        const a = w([0.25, 0.5, 1, -0.5]), b = z(-3, 3), x0 = nz(-2, 3), m = 2 * a * x0 + b, al = Math.atan(m) * 180 / Math.PI;
        return {
          d: { m, al },
          text: R`Unter welchem Winkel (in Grad) steigt der Graph von $f(x)=${poly([[a, 2], [b, 1]])}$ an der Stelle $x_0=${x0}$? Gib bei fallendem Graphen einen negativen Winkel an, eine Nachkommastelle genügt.`,
          felder: [zahl(R`$\alpha=$`, al, GRAD)],
          tipp: R`Zuerst $m=f'(${x0})$, dann die Umkehrung des Tangens, nicht den Tangens selbst.`,
          loesung: R`$f'(x)=${poly([[2 * a, 1], [b, 0]])}$, $m=f'(${x0})=${Z(m)}$, $\alpha=\tan^{-1}(${Z(m)})\approx${D(al, 1)}°$.`,
        };
      }, 'cas'],
      [2, () => {
        const x = z(1, 2), c = z(-3, 3), m2 = w([-3, -1, 0.5, 0, -0.5, 1]), m1 = 2 * x, y = x * x + c, n = y - m2 * x;
        const a1 = Math.atan(m1) * 180 / Math.PI, a2 = Math.atan(m2) * 180 / Math.PI, d = Math.abs(a1 - a2), g = d > 90 ? 180 - d : d;
        return {
          d: { m1, m2, g },
          text: R`Die Graphen von $f(x)=${poly([[1, 2], [c, 0]])}$ und $g(x)=${poly([[m2, 1], [n, 0]])}$ schneiden sich an der Stelle $x=${x}$. Berechne den Schnittwinkel (höchstens 90°).`,
          felder: [zahl(R`$\gamma=$`, g, GRAD)],
          tipp: 'Berechne beide Anstiegswinkel mit Vorzeichen und bilde den Betrag der Differenz. Über 90°? Dann von 180° abziehen.',
          loesung: R`$f'(${x})=${m1}$, $\alpha_1\approx${D(a1, 2)}°$. $g'(${x})=${Z(m2)}$, $\alpha_2\approx${D(a2, 2)}°$. $|\alpha_1-\alpha_2|\approx${D(d, 2)}°$${d > 90 ? R`, das ist mehr als 90°, also $\gamma=180°-${D(d, 2)}°\approx${D(g, 1)}°$` : R`, also $\gamma\approx${D(g, 1)}°$`}.`,
        };
      }, 'cas'],
      [3, () => {
        const s = nz(-3, 3), k = w([-2, 1, 2, -3]), b = z(-4, 4), c = z(-4, 4), F = [1 + k, b - 2 * k * s, c + k * s * s];
        return {
          d: { F, G: [1, b, c], s },
          text: R`Zeige, dass sich die Graphen von $f(x)=${poly([[F[0], 2], [F[1], 1], [F[2], 0]])}$ und $g(x)=${poly([[1, 2], [b, 1], [c, 0]])}$ berühren. Gib die Berührstelle und den gemeinsamen Anstieg an.`,
          felder: [zahl('$x_B=$', s), zahl(R`$f'(x_B)=g'(x_B)=$`, 2 * s + b)],
          tipp: 'Setz die Terme gleich. Wenn nur eine Lösung herauskommt, prüf dort die Anstiege.',
          loesung: R`$f(x)-g(x)=${poly([[k, 2], [-2 * k * s, 1], [k * s * s, 0]])}=${k === 1 ? '' : k}(${xm(s)})^2$, also genau ein gemeinsamer Punkt bei $x=${s}$. Dort ist $f'(${s})=${2 * F[0] * s + F[1]}$ und $g'(${s})=${2 * s + b}$. Die Anstiege sind gleich: Berührpunkt.`,
        };
      }],
      [2, () => {
        const x0 = z(2, 4), m = z(2, 5), y = -z(1, 6);
        return {
          text: R`Gesucht ist die Tangente an der Stelle ${x0}, bekannt sind $f(${x0})=${y}$ und $f'(${x0})=${m}$. In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`Ansatz $y=mx+n$ mit $m=${m}$`, R`Punkt einsetzen: $${x0}=${m}\cdot(${y})+n$`, R`$n=${x0 - m * y}$`, R`$y=${m}x+${x0 - m * y}$`],
          falsch: 1,
          loesung: R`$x$ und $y$ sind vertauscht. $f(${x0})=${y}$ bedeutet $x=${x0}$ und $y=${y}$, also $${y}=${m}\cdot${x0}+n$ und $n=${y - m * x0}$.`,
        };
      }, 'rot'],
      [2, () => {
        const x0 = z(2, 4), m = nz(-3, 4), y = z(1, 7);
        return {
          text: R`Gesucht ist die Tangente an der Stelle ${x0}, bekannt sind $f(${x0})=${y}$ und $f'(${x0})=${m}$. In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`$m=f'(${x0})=${m}$`, R`$n=f(${x0})=${y}$`, R`$y=${poly([[m, 1], [y, 0]])}$`],
          falsch: 1,
          loesung: R`$f(${x0})$ ist die Höhe an der Stelle ${x0}, $n$ ist die Höhe an der Stelle 0. Richtig: $${y}=${kl(m)}\cdot${x0}+n$, also $n=${y - m * x0}$ und $y=${poly([[m, 1], [y - m * x0, 0]])}$.`,
        };
      }, 'rot'],
      [1, () => {
        const m = z(2, 6);
        return {
          text: R`Anstiegswinkel einer Tangente mit $m=${m}$: In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`Es gilt $\tan\alpha=m=${m}$.`, R`$\alpha=\tan(${m}°)\approx${D(Math.tan(m * Math.PI / 180), 2)}$`, R`Der Anstiegswinkel ist etwa $${D(Math.tan(m * Math.PI / 180), 2)}°$.`],
          falsch: 1,
          loesung: R`Gesucht ist $\alpha$, also brauchst du die Umkehrfunktion: $\alpha=\tan^{-1}(${m})\approx${D(Math.atan(m) * 180 / Math.PI, 1)}°$. Überschlag: $m=1$ gehört zu 45°, ein größerer Anstieg muss mehr ergeben.`,
        };
      }, 'rot'],
    ],
  };

  const rek = {
    id: 'rek', name: 'Steckbriefaufgaben', bereich: 'q1', gewicht: 4,
    stolper: 'Vier Unbekannte brauchen vier Gleichungen. Bleibt im CAS ein c übrig, fehlt eine Bedingung.',
    merk: [
      R`Funktion $n$-ten Grades: $n+1$ Unbekannte, also $n+1$ Gleichungen. Symmetrie zum Ursprung oder zur y-Achse spart Unbekannte.`,
      R`Punkt $P(p\,|\,q)$: $f(p)=q$. Extrempunkt: zusätzlich $f'(p)=0$. Wendepunkt: zusätzlich $f''(p)=0$. Sattelpunkt: $f(p)=q$, $f'(p)=0$, $f''(p)=0$.`,
      R`Tangente $y=mx+t$ an der Stelle $p$ liefert <b>zwei</b> Gleichungen: $f'(p)=m$ und $f(p)=m\cdot p+t$. Eine Wendetangente liefert drei.`,
      R`„Ohne Knick“ an einer Übergangsstelle: gleiche Funktionswerte <b>und</b> gleiche erste Ableitungen, und zwar an <b>jeder</b> Übergangsstelle.`,
      R`$f'''(p)\neq0$ ist keine Gleichung. Damit prüfst du am Ende, ins Gleichungssystem gehört es nicht.`,
      R`Größter Anstieg im Innern: Wendestelle suchen, dann $f'(x_W)$ berechnen.`,
    ],
    gen: [
      [1, () => {
        const p = nz(-3, 4), q = nz(-4, 5), m = w([-2, -3, 2, 3]), t = nz(-4, 4);
        const [text, ...o] = w([
          [R`hat den Tiefpunkt $T${pt(p, q)}$`, R`$f(${p})=${q}$ und $f'(${p})=0$`, R`$f(${p})=${q}$ und $f''(${p})=0$`, R`$f'(${p})=${q}$`, R`$f(${p})=0$ und $f'(${p})=${q}$`],
          [R`hat den Wendepunkt $W${pt(p, q)}$`, R`$f(${p})=${q}$ und $f''(${p})=0$`, R`$f(${p})=${q}$ und $f'(${p})=0$`, R`$f''(${p})=${q}$`, R`$f(${p})=${q}$ und $f'''(${p})=0$`],
          [R`hat den Sattelpunkt $S${pt(p, q)}$`, R`$f(${p})=${q}$, $f'(${p})=0$ und $f''(${p})=0$`, R`$f(${p})=${q}$ und $f'(${p})=0$`, R`$f(${p})=${q}$ und $f''(${p})=0$`, R`$f'(${p})=${q}$ und $f''(${p})=0$`],
          [R`berührt die x-Achse bei $x=${p}$`, R`$f(${p})=0$ und $f'(${p})=0$`, R`$f(${p})=0$`, R`$f'(${p})=0$`, R`$f(0)=${p}$ und $f'(0)=0$`],
          [R`hat an der Stelle $x=${p}$ die Wendetangente $y=${poly([[m, 1], [t, 0]])}$`, R`$f(${p})=${m * p + t}$, $f'(${p})=${m}$ und $f''(${p})=0$`, R`$f'(${p})=${m}$ und $f''(${p})=0$`, R`$f(${p})=${t}$, $f'(${p})=${m}$ und $f''(${p})=0$`, R`$f'(${p})=${m}$, $f''(${p})=0$ und $f'''(${p})\neq0$`],
          [R`schließt bei $x=${p}$ ohne Knick an die waagerechte Gerade $y=${q}$ an`, R`$f(${p})=${q}$ und $f'(${p})=0$`, R`$f(${p})=${q}$`, R`$f(${p})=${q}$ und $f''(${p})=0$`, R`$f'(${p})=${q}$`],
          [R`schneidet die x-Achse bei $x=${p}$ steigend unter einem Winkel von 45°`, R`$f(${p})=0$ und $f'(${p})=1$`, R`$f(${p})=0$ und $f'(${p})=45$`, R`$f(${p})=45$`, R`$f(${p})=1$ und $f'(${p})=0$`],
        ]);
        return { text: 'Der Graph von $f$ ' + text + '. Welche Gleichungen beschreiben das vollständig?', felder: [wahl('', o)], tipp: 'Funktionswert, Anstieg, Krümmung: Welche dieser drei Informationen steckt in der Aussage?', loesung: 'Vollständig ist: ' + o[0] + '.' };
      }],
      [1, () => {
        const [t, n, g] = w([
          ['dritten Grades', 4, R`$f(x)=ax^3+bx^2+cx+d$ hat vier Unbekannte.`],
          ['vierten Grades', 5, R`$f(x)=ax^4+bx^3+cx^2+dx+e$ hat fünf Unbekannte.`],
          ['dritten Grades, deren Graph punktsymmetrisch zum Ursprung ist', 2, R`Nur ungerade Exponenten: $f(x)=ax^3+cx$ hat zwei Unbekannte.`],
          ['fünften Grades, deren Graph punktsymmetrisch zum Ursprung ist', 3, R`Nur ungerade Exponenten: $f(x)=ax^5+bx^3+cx$ hat drei Unbekannte.`],
          ['vierten Grades, deren Graph achsensymmetrisch zur y-Achse ist', 3, R`Nur gerade Exponenten: $f(x)=ax^4+bx^2+c$ hat drei Unbekannte.`],
          ['dritten Grades, deren Graph durch den Ursprung verläuft (diese Information ist schon verwendet)', 3, R`Aus $f(0)=0$ folgt $d=0$, in $f(x)=ax^3+bx^2+cx$ bleiben drei Unbekannte.`],
        ]);
        return { text: `Gesucht ist eine ganzrationale Funktion ${t}. Wie viele weitere unabhängige Gleichungen brauchst du?`, felder: [zahl('Anzahl:', n)], tipp: 'Schreib den allgemeinen Ansatz auf und zähl die Buchstaben.', loesung: g };
      }],
      [2, () => {
        const p = nz(-2, 3), m = nz(-4, 4), t = nz(-5, 5);
        return {
          text: R`Der Graph von $f$ hat an der Stelle $x=${p}$ einen Wendepunkt. Die Wendetangente hat die Gleichung $y=${poly([[m, 1], [t, 0]])}$. Lies alle Informationen ab.`,
          felder: [zahl(R`$f(${p})=$`, m * p + t), zahl(R`$f'(${p})=$`, m), zahl(R`$f''(${p})=$`, 0)],
          tipp: R`Der Wendepunkt liegt auf der Tangente. Setz $x=${p}$ in die Tangentengleichung ein.`,
          loesung: R`Der Wendepunkt liegt auch auf der Tangente: $f(${p})=${kl(m)}\cdot${kl(p)}${vz(t)}=${m * p + t}$. Der Anstieg stimmt überein: $f'(${p})=${m}$. Wendestelle: $f''(${p})=0$.`,
        };
      }],
      [3, () => {
        const m = z(1, 3), k = w([1, -1, 0.5, 2]), h = 2 * m ** 3 * k;
        return {
          d: { a: -k, c: 3 * k * m * m, m, h },
          text: R`Eine ganzrationale Funktion dritten Grades ist punktsymmetrisch zum Ursprung und hat den ${k > 0 ? 'Hochpunkt $H' : 'Tiefpunkt $T'}${pt(m, h)}$. Bestimme $a$ und $c$ in $f(x)=ax^3+cx$.`,
          felder: [zahl('$a=$', -k), zahl('$c=$', 3 * k * m * m)],
          tipp: R`Zwei Unbekannte, zwei Gleichungen: $f(${m})=${Z(h)}$ und $f'(${m})=0$.`,
          loesung: R`I: $${m ** 3 === 1 ? '' : m ** 3}a+${m === 1 ? '' : m}c=${Z(h)}$, II: $${3 * m * m}a+c=0$. Aus II folgt $c=-${3 * m * m}a$, eingesetzt in I: $${-2 * m ** 3}a=${Z(h)}$, also $a=${Z(-k)}$ und $c=${Z(3 * k * m * m)}$.`,
        };
      }],
      [3, () => {
        const x = w([1, 2, -1]), a = w([1, -1, 2, 0.5]), n = a * x ** 3, m = nz(-4, 4), t = [[a, 3], [-3 * a * x, 2], [3 * a * x * x + m, 1]];
        return {
          d: { t, x, m, n },
          text: R`Der Graph einer ganzrationalen Funktion dritten Grades verläuft durch den Ursprung und hat an der Stelle $x=${x}$ eine Wendestelle. Die Wendetangente ist $y=${poly([[m, 1], [n, 0]])}$. Bestimme den Funktionsterm.`,
          felder: [term('$f(x)=$', js(t))],
          tipp: R`Vier Gleichungen: $f(0)=0$, $f(${x})=${Z(m * x + n)}$, $f'(${x})=${m}$, $f''(${x})=0$. Das Gleichungssystem darf das CAS lösen.`,
          loesung: R`$f(0)=0$ ergibt $d=0$. $f(${x})=${Z(m * x + n)}$ (Punkt auf der Tangente), $f'(${x})=${m}$, $f''(${x})=0$. Das LGS liefert $a=${Z(a)}$, $b=${Z(-3 * a * x)}$, $c=${Z(3 * a * x * x + m)}$, also $f(x)=${poly(t)}$. Probe: $f'''(${x})=${Z(6 * a)}\neq0$.`,
        };
      }, 'cas'],
      [2, () => {
        const L = w([2, 4, 6]), H = z(1, 5), t = [[-2 * H / L ** 3, 3], [3 * H / L ** 2, 2]];
        return {
          d: { t, L, H },
          text: R`Das Profil einer Rampe wird für $0\le x\le${L}$ durch $f(x)=${poly(t)}$ beschrieben (Angaben in m). Wo ist sie am steilsten, und wie groß ist dort der Anstieg?`,
          felder: [zahl('$x=$', L / 2), zahl('größter Anstieg:', 3 * H / (2 * L))],
          tipp: R`Der Anstieg ist $f'$. Wo ist $f'$ maximal? Dafür brauchst du $f''(x)=0$.`,
          loesung: R`$f''(x)=${poly([[-12 * H / L ** 3, 1], [6 * H / L ** 2, 0]])}=0$ für $x=${L / 2}$. Dort ist $f'(${L / 2})=${Z(3 * H / (2 * L))}$. An den Rändern ist $f'(0)=f'(${L})=0$, also ist das der größte Anstieg.`,
        };
      }],
      [3, () => {
        const L = w([2, 4, 5, 6]), H = z(1, 5);
        return {
          text: R`Eine Rampe soll zwei waagerechte Wege knickfrei verbinden, von $A(0\,|\,0)$ nach $B(${L}\,|\,${H})$. In welcher Zeile steckt der erste Fehler?`,
          zeilen: [
            R`Ansatz: $f(x)=ax^3+bx^2+cx+d$, das sind vier Unbekannte.`,
            R`$f(0)=0$, daraus folgt $d=0$.`,
            R`$f(${L})=${H}$ und $f'(${L})=0$, weil der Übergang bei $B$ knickfrei ist.`,
            R`Damit sind alle Bedingungen notiert. Das CAS kann $a$, $b$ und $c$ eindeutig bestimmen.`,
          ],
          falsch: 3,
          loesung: R`Es sind drei Gleichungen für vier Unbekannte. Auch bei $A$ darf kein Knick sein: $f'(0)=0$ fehlt. Ohne diese Bedingung liefert das CAS eine Lösung mit einem freien Parameter. Mit ihr ist $f(x)=${poly([[-2 * H / L ** 3, 3], [3 * H / L ** 2, 2]])}$.`,
        };
      }, 'rot'],
      [3, () => {
        const m = -z(1, 4), t = nz(1, 4);
        return {
          text: R`$f(x)=ax^3+bx^2+cx+d$ verläuft durch den Ursprung und hat bei $x=1$ die Wendetangente $y=${poly([[m, 1], [t, 0]])}$. In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`$f(0)=0$, also $d=0$`, R`$f''(1)=0$, also $6a+2b=0$`, R`$f'(1)=${m}$, also $3a+2b+c=${m}$`, R`$f'''(1)\neq0$ ist die noch fehlende Gleichung.`],
          falsch: 3,
          loesung: R`$f'''(1)\neq0$ ist eine Ungleichung und hilft beim Lösen nicht. Die fehlende Gleichung steckt in der Tangente: Der Wendepunkt liegt auf ihr, also $f(1)=${m}\cdot1+${t}=${m + t}$ und damit $a+b+c=${m + t}$.`,
        };
      }, 'rot'],
    ],
  };

  const regeln = {
    id: 'regeln', name: 'Ketten- und Produktregel', bereich: 'q1', gewicht: 2,
    stolper: 'Produkt: u·v. Verkettung: u von v. Beides sieht ähnlich aus und wird ganz anders abgeleitet.',
    merk: [
      R`Potenzregel: $(x^r)'=r\cdot x^{r-1}$, auch für negative und gebrochene $r$. Vorher umschreiben: $\frac{5}{x^3}=5x^{-3}$, $\sqrt{x}=x^{\frac12}$.`,
      R`Produktregel: $(u\cdot v)'=u'\cdot v+u\cdot v'$. In jedem Summanden wird genau <b>ein</b> Faktor abgeleitet.`,
      R`Kettenregel: $\bigl(u(v(x))\bigr)'=u'(v(x))\cdot v'(x)$. Die innere Funktion bleibt in der äußeren Ableitung unverändert stehen.`,
      R`$(\sin x)'=\cos x$, $(\cos x)'=-\sin x$.`,
    ],
    gen: [
      [1, () => {
        const a = nz(-6, 6), n = z(1, 4);
        if (w([0, 1])) return {
          d: { f: `(${a})/x^${n}` },
          text: R`Leite ab: $f(x)=${a < 0 ? '-' : ''}\frac{${Math.abs(a)}}{${n === 1 ? 'x' : `x^{${n}}`}}$`,
          felder: [term("$f'(x)=$", `(${-a * n})/x^${n + 1}`)],
          tipp: R`Schreib den Term zuerst als Potenz: $${poly([[a, -n]])}$.`,
          loesung: R`$f(x)=${poly([[a, -n]])}$, also $f'(x)=${poly([[-a * n, -n - 1]])}=${-a * n < 0 ? '-' : ''}\frac{${Math.abs(a * n)}}{x^{${n + 1}}}$. Aus $-${n}$ wird $-${n + 1}$, weil 1 <b>abgezogen</b> wird.`,
        };
        const k = 2 * nz(-4, 4);
        return {
          d: { f: `(${k})*wurzel(x)` },
          text: R`Leite ab: $f(x)=${k}\sqrt{x}$`,
          felder: [term("$f'(x)=$", `(${k / 2})/wurzel(x)`)],
          tipp: R`$\sqrt{x}=x^{\frac12}$, dann Potenzregel.`,
          loesung: R`$f(x)=${k}x^{\frac12}$, $f'(x)=${k / 2 === 1 ? '' : k / 2 === -1 ? '-' : k / 2}x^{-\frac12}=${k < 0 ? '-' : ''}\frac{${Math.abs(k / 2)}}{\sqrt{x}}$.`,
        };
      }],
      [1, () => {
        const [t, a] = w([
          [R`(2x-4)^3`, 2], [R`\sin(3x)`, 2], [R`\sqrt{x^2+1}`, 2], [R`\frac{3}{x^2-3}`, 2], [R`\cos(x^2)`, 2],
          [R`x^2\cdot\sin(x)`, 1], [R`x\cdot\cos(x)`, 1], [R`(x^2-1)\cdot\sin(x)`, 1], [R`\sqrt{x}\cdot\cos(x)`, 1],
          [R`5x^3-2x+1`, 0], [R`4\sin(x)+x^2`, 0], [R`\frac{2}{x^3}+x`, 0],
        ]);
        return {
          text: R`Welche Regel brauchst du als erste, um $f(x)=${t}$ abzuleiten?`,
          felder: [fest('', ['nur Potenz-, Faktor- und Summenregel', 'Produktregel', 'Kettenregel'], a)],
          tipp: 'Steckt x in einem anderen Term drin (Verkettung), oder werden zwei Terme mit x malgenommen (Produkt)?',
          loesung: ['Es werden nur Grundfunktionen addiert und mit Zahlen multipliziert. Dafür reichen die einfachen Regeln.', 'Zwei Terme, die beide x enthalten, werden multipliziert: Produktregel.', 'Ein Term mit x steckt in einer äußeren Funktion: Kettenregel.'][a],
        };
      }],
      [1, () => {
        const a = z(2, 4), b = nz(-4, 4), k = z(2, 4), v = poly([[a, 1], [b, 0]]);
        const um = w([0, 1]);
        return {
          text: R`Gegeben sind $u(x)=${k}x^2$ und $v(x)=${v}$. Bilde die Verkettung $f(x)=${um ? 'v(u(x))' : 'u(v(x))'}$.`,
          felder: [term('$f(x)=$', um ? `${a}*(${k}*x^2)+(${b})` : `${k}*(${a}*x+(${b}))^2`)],
          tipp: 'Die innere Funktion ersetzt jedes x der äußeren Funktion. Es wird nichts malgenommen.',
          loesung: um ? R`$v(u(x))=${a}\cdot(${k}x^2)${vz(b)}=${poly([[a * k, 2], [b, 0]])}$` : R`$u(v(x))=${k}\cdot(${v})^2$. Das Produkt $u(x)\cdot v(x)$ wäre etwas ganz anderes.`,
        };
      }],
      [2, () => {
        const a = z(2, 5), b = nz(-5, 5), n = z(3, 6), i = poly([[a, 1], [b, 0]]);
        const [f, t, l, erg] = w([
          [`(${a}*x+(${b}))^${n}`, R`(${i})^{${n}}`, R`Außen $(\ldots)^{${n}}$, innen $${i}$ mit der Ableitung $${a}$`, R`${n}(${i})^{${n - 1}}\cdot${a}=${n * a}(${i})^{${n - 1}}`],
          [`(x^2+(${b})*x)^${n}`, R`(${poly([[1, 2], [b, 1]])})^{${n}}`, R`Außen $(\ldots)^{${n}}$, innen $${poly([[1, 2], [b, 1]])}$ mit der Ableitung $${poly([[2, 1], [b, 0]])}$`, R`${n}(${poly([[1, 2], [b, 1]])})^{${n - 1}}\cdot(${poly([[2, 1], [b, 0]])})`],
          [`sin(${a}*x+(${b}))`, R`\sin(${i})`, R`Außen Sinus, innen $${i}$ mit der Ableitung $${a}$`, R`${a}\cos(${i})`],
          [`cos(${a}*x)`, R`\cos(${a}x)`, R`Außen Kosinus (Ableitung $-\sin$), innen $${a}x$ mit der Ableitung $${a}$`, R`-${a}\sin(${a}x)`],
          [`1/(x^2+${a})`, R`\frac{1}{x^2+${a}}`, R`Als $(x^2+${a})^{-1}$ schreiben, innere Ableitung $2x$`, R`-(x^2+${a})^{-2}\cdot2x=-\frac{2x}{(x^2+${a})^2}`],
        ]);
        return { d: { f }, text: R`Leite mit der Kettenregel ab: $f(x)=${t}$`, felder: [{ typ: 'ableitung', vor: "$f'(x)=$", ist: f }], tipp: 'Äußere Ableitung an der inneren Funktion, mal innere Ableitung. Ausmultiplizieren ist nicht nötig.', loesung: l + R`. Also $f'(x)=${erg}$.` };
      }],
      [2, () => {
        const a = nz(-4, 4), b = z(2, 5), c = nz(-3, 3), n = z(2, 3);
        const [f, u, v, us, vs] = w([
          [`(x^2+(${a}))*(${b}*x+(${c}))`, poly([[1, 2], [a, 0]]), poly([[b, 1], [c, 0]]), '2x', String(b)],
          [`x^${n}*sin(x)`, `x^{${n}}`, R`\sin(x)`, poly([[n, n - 1]]), R`\cos(x)`],
          [`x^${n}*cos(x)`, `x^{${n}}`, R`\cos(x)`, poly([[n, n - 1]]), R`-\sin(x)`],
          [`(x^2+(${a}))*sin(x)`, poly([[1, 2], [a, 0]]), R`\sin(x)`, '2x', R`\cos(x)`],
        ]);
        const K = s => /[+-]/.test(s) ? `(${s})` : s;
        return { d: { f }, text: R`Leite mit der Produktregel ab: $f(x)=${K(u)}\cdot ${/\\/.test(v) ? v : K(v)}$`, felder: [{ typ: 'ableitung', vor: "$f'(x)=$", ist: f }], tipp: R`Schreib dir $u$, $v$, $u'$ und $v'$ einzeln auf.`, loesung: R`$u=${u}$, $v=${v}$, $u'=${us}$, $v'=${vs}$. Also $f'(x)=${K(us)}\cdot ${/\\/.test(v) ? v : K(v)}+${K(u)}\cdot ${/^-/.test(vs) ? `(${vs})` : vs}$.` };
      }],
      [3, () => {
        const a = z(2, 4), b = nz(-3, 3), n = z(2, 4), i = poly([[a, 1], [b, 0]]);
        const [f, t, l] = w([
          [`x*(${a}*x+(${b}))^${n}`, R`x\cdot(${i})^{${n}}`, R`$f'(x)=1\cdot(${i})^{${n}}+x\cdot${n * a}(${i})^{${n - 1}}$`],
          [`x^2*sin(${a}*x)`, R`x^2\cdot\sin(${a}x)`, R`$f'(x)=2x\cdot\sin(${a}x)+x^2\cdot${a}\cos(${a}x)$`],
          [`x^2*cos(${a}*x)`, R`x^2\cdot\cos(${a}x)`, R`$f'(x)=2x\cdot\cos(${a}x)-x^2\cdot${a}\sin(${a}x)$`],
        ]);
        return { d: { f }, text: R`Leite ab: $f(x)=${t}$`, felder: [{ typ: 'ableitung', vor: "$f'(x)=$", ist: f }], tipp: 'Außen steht ein Produkt. Einer der beiden Faktoren ist selbst eine Verkettung.', loesung: 'Produktregel, dabei der zweite Faktor mit der Kettenregel: ' + l };
      }],
      [2, () => {
        const a = z(1, 5), b = z(2, 4), f = `(x^2-${a})*${b}*x`;
        return {
          text: R`Ableitung von $f(x)=(x^2-${a})\cdot${b}x$: In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`$u(x)=x^2-${a}$ und $v(x)=${b}x$`, R`$u'(x)=2x$ und $v'(x)=${b}$`, R`$f'(x)=(x^2-${a})\cdot${b}x+2x\cdot${b}x$`],
          falsch: 2, d: { f },
          loesung: R`Im ersten Summanden steht $u\cdot v$ statt $u\cdot v'$. Richtig: $f'(x)=2x\cdot${b}x+(x^2-${a})\cdot${b}=${poly([[3 * b, 2], [-a * b, 0]])}$.`,
        };
      }, 'rot'],
      [2, () => {
        const a = z(2, 5), n = z(3, 5);
        return {
          text: R`Ableitung von $f(x)=(x^2-${a}x)^{${n}}$: In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`Außen: $u(z)=z^{${n}}$, innen: $v(x)=x^2-${a}x$`, R`$u'(z)=${n}z^{${n - 1}}$ und $v'(x)=2x-${a}$`, R`$f'(x)=${n}(2x-${a})^{${n - 1}}$`],
          falsch: 2,
          loesung: R`Die innere Ableitung kommt als <b>Faktor</b> dazu, sie ersetzt nicht die innere Funktion: $f'(x)=${n}(x^2-${a}x)^{${n - 1}}\cdot(2x-${a})$.`,
        };
      }, 'rot'],
      [1, () => {
        const a = z(2, 7), n = z(2, 4);
        return {
          text: R`Ableitung von $f(x)=\frac{${a}}{x^{${n}}}$: In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`$f(x)=${a}\cdot x^{-${n}}$`, R`$f'(x)=${a}\cdot(-${n})\cdot x^{-${n - 1}}$`, R`$f'(x)=-\frac{${a * n}}{${n === 2 ? 'x' : `x^{${n - 1}}`}}$`],
          falsch: 1,
          loesung: R`Vom Exponenten wird 1 abgezogen: $-${n}-1=-${n + 1}$. Richtig: $f'(x)=-${a * n}x^{-${n + 1}}=-\frac{${a * n}}{x^{${n + 1}}}$.`,
        };
      }, 'rot'],
    ],
  };

  const schar = {
    id: 'schar', name: 'Funktionsscharen', bereich: 'q1', gewicht: 3,
    stolper: 'a ist beim Ableiten eine Zahl: Aus a² wird nicht 2a.',
    merk: [
      R`$f_a(x)$: abgeleitet wird nach $x$, der Parameter $a$ verhält sich wie eine Zahl.`,
      R`Besondere Punkte hängen von $a$ ab. Prüfe, für welche $a$ sie überhaupt existieren (Wurzel, Nenner).`,
      R`Ortskurve der Tiefpunkte: $x_T$ nach $a$ auflösen und in $y_T$ einsetzen.`,
      R`Gemeinsamer Punkt aller Graphen: Alle Summanden mit $a$ müssen zusammen null werden.`,
    ],
    gen: [
      [2, () => {
        const k = w([1, 2, -1, 3]), m = z(-3, 5);
        return {
          d: { k, m },
          text: R`Gegeben ist die Schar $f_a(x)=x^2${vz(-2 * k)}ax${m ? vz(m) : ''}$. Bestimme den Tiefpunkt in Abhängigkeit von $a$.`,
          felder: [term('$x_T=$', `(${k})*a`, { var: 'a' }), term('$y_T=$', `(${m})-(${k * k})*a^2`, { var: 'a' })],
          tipp: R`$f_a'(x)=2x${vz(-2 * k)}a$. Setz die Lösung wieder in $f_a$ ein.`,
          loesung: R`$f_a'(x)=2x${vz(-2 * k)}a=0$ für $x_T=${poly([[k, 'a']])}$. $f_a''(x)=2>0$, also Tiefpunkt. $y_T=f_a(x_T)=${poly([[-k * k, 'a^2'], [m, 0]])}$.`,
        };
      }],
      [3, () => {
        const k = w([1, 2, -1]), m = z(-3, 5);
        return {
          d: { k, m },
          text: R`Die Tiefpunkte der Schar $f_a(x)=x^2${vz(-2 * k)}ax${m ? vz(m) : ''}$ sind $T_a\left(${poly([[k, 'a']])}\,|\,${poly([[-k * k, 'a^2'], [m, 0]])}\right)$. Bestimme die Gleichung der Ortskurve.`,
          felder: [term('$y=$', `(${m})-x^2`)],
          tipp: R`Löse $x=${poly([[k, 'a']])}$ nach $a$ auf und ersetze $a$ in der y-Koordinate.`,
          loesung: R`$a=${k === 1 ? 'x' : k === -1 ? '-x' : R`\frac{x}{${k}}`}$, eingesetzt: $y=${poly([[-1, 2], [m, 0]])}$.`,
        };
      }],
      [1, () => {
        const a = w([1, 2, 3, -1, -2, 0.5, 1.5]), k = nz(-3, 3), p = w([1, 2, -1, -2]), q = a * p * p - k * p;
        return {
          d: { a, k, p, q },
          text: R`Für welchen Wert von $a$ verläuft der Graph von $f_a(x)=ax^2${k === 1 ? "-" : k === -1 ? "+" : vz(-k)}x$ durch $P${pt(p, q)}$?`,
          felder: [zahl('$a=$', a)],
          tipp: R`Setz $x=${p}$ ein und verlange $f_a(${p})=${Z(q)}$.`,
          loesung: R`$${p * p === 1 ? '' : p * p}a${vz(-k * p)}=${Z(q)}$, also $a=${Z(a)}$.`,
        };
      }],
      [3, () => {
        const s = z(1, 5);
        return {
          d: { s },
          text: R`Für welches $a>0$ hat die Funktion $f_a(x)=x^2-ax+${s * s}$ genau eine Nullstelle?`,
          felder: [zahl('$a=$', 2 * s)],
          tipp: 'Bei der p-q-Formel muss der Term unter der Wurzel null werden.',
          loesung: R`$\frac{a^2}{4}-${s * s}=0$ führt auf $a^2=${4 * s * s}$, mit $a>0$ also $a=${2 * s}$.`,
        };
      }],
      [2, () => {
        const k = nz(-4, 4);
        return {
          d: { k },
          text: R`Alle Graphen der Schar $f_a(x)=x^2+ax${vz(-k)}a$ verlaufen durch einen gemeinsamen Punkt. Welchen?`,
          felder: [zahl('$x=$', k), zahl('$y=$', k * k)],
          tipp: R`Klammere $a$ aus: $f_a(x)=x^2+a\cdot(\ldots)$. Wann ist die Klammer null?`,
          loesung: R`$f_a(x)=x^2+a(${xm(k)})$. Für $x=${k}$ fällt $a$ heraus, dort ist $f_a(${k})=${k * k}$. Gemeinsamer Punkt: $${pt(k, k * k)}$.`,
        };
      }],
      [3, () => ({
        d: {},
        text: R`Gegeben ist $f_a(x)=x^3-3a^2x$ mit $a>0$. Bestimme den Hochpunkt in Abhängigkeit von $a$.`,
        felder: [term('$x_H=$', '-a', { var: 'a' }), term('$y_H=$', '2*a^3', { var: 'a' })],
        tipp: R`$f_a'(x)=3x^2-3a^2$. Mit $f_a''(x)=6x$ findest du heraus, welche Lösung der Hochpunkt ist.`,
        loesung: R`$x^2=a^2$, also $x=\pm a$. $f_a''(-a)=-6a<0$: Hochpunkt bei $x_H=-a$, $y_H=-a^3+3a^3=2a^3$.`,
      })],
      [2, () => {
        const k = w([1, 2, 3]);
        return {
          text: R`Extremstellen der Schar $f_a(x)=x^3-${3 * k}ax$ mit $a\in\mathbb{R}$: In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`$f_a'(x)=3x^2-${3 * k}a$`, R`$f_a'(x)=0$ ist gleichwertig zu $x^2=${k === 1 ? '' : k}a$.`, R`Also hat jeder Graph der Schar genau zwei Extrempunkte, bei $x=\pm\sqrt{${k === 1 ? '' : k}a}$.`],
          falsch: 2,
          loesung: R`Die Wurzel gibt es nur für $a\ge0$. Fallunterscheidung: $a>0$ zwei Extrempunkte, $a=0$ ein Sattelpunkt bei 0, $a<0$ keine Extrempunkte.`,
        };
      }, 'rot'],
    ],
  };

  const extr = {
    id: 'extr', name: 'Extremwertprobleme', bereich: 'q1', gewicht: 2,
    stolper: 'Die Nebenbedingung entscheidet: Strecken werden addiert, nicht multipliziert.',
    merk: [
      R`1. Zielgröße als Formel (Extremalbedingung). 2. Nebenbedingung. 3. Einsetzen, bis nur noch eine Variable übrig ist. 4. Definitionsbereich. 5. $f'(x)=0$ und Art prüfen. 6. Ränder vergleichen. 7. Antwortsatz.`,
      R`Gewinn = Erlös − Kosten: $G(x)=E(x)-K(x)$.`,
      R`Auf einem abgeschlossenen Intervall kann das globale Maximum am Rand liegen.`,
    ],
    gen: [
      [2, () => {
        const a = w([0.5, 1, 2]), x = z(3, 12), b = z(1, 6), p = 2 * a * x + b, c = z(1, Math.max(1, Math.floor(a * x * x / 2))) , G = a * x * x - c;
        return {
          d: { a, b, c, p, x, G },
          text: R`Ein Rostbratwurststand: $x$ Würste (in 100) kosten in der Herstellung $K(x)=${poly([[a, 2], [b, 1], [c, 0]])}$ (in 100 €). Der Erlös beträgt $E(x)=${p}x$ (in 100 €). Bei welcher Menge ist der Gewinn maximal, und wie groß ist er?`,
          felder: [zahl('$x=$', x, { nach: "hundert Würste" }), zahl('$G_{\\max}=$', G, { nach: "hundert €" })],
          tipp: R`Stell zuerst $G(x)=E(x)-K(x)$ auf. Achte auf die Klammer um $K(x)$.`,
          loesung: R`$G(x)=${p}x-(${poly([[a, 2], [b, 1], [c, 0]])})=${poly([[-a, 2], [p - b, 1], [-c, 0]])}$. $G'(x)=${poly([[-2 * a, 1], [p - b, 0]])}=0$ für $x=${x}$, $G''(x)=${Z(-2 * a)}<0$. $G(${x})=${Z(G)}$.`,
        };
      }],
      [2, () => {
        const L = 4 * z(5, 25);
        return {
          d: { L },
          text: R`Mit ${L} m Zaun soll an einer Hauswand ein rechteckiges Gehege für zwei Alpakas entstehen. An der Wand ist kein Zaun nötig, da kommen sie nicht durch. Wie lang werden die Seiten bei größter Fläche?`,
          felder: [zahl('senkrecht zur Wand:', L / 4, { nach: 'm' }), zahl('parallel zur Wand:', L / 2, { nach: 'm' })],
          tipp: R`Mit $x$ senkrecht zur Wand gilt $2x+y=${L}$.`,
          loesung: R`$A(x)=x\cdot(${L}-2x)=${L}x-2x^2$, $A'(x)=${L}-4x=0$ für $x=${L / 4}$, $A''(x)=-4<0$. $y=${L}-2\cdot${L / 4}=${L / 2}$.`,
        };
      }],
      [3, () => {
        const a = w([0.5, 1, 1 / 3]), k = z(1, 3), c = 3 * a * k * k;
        return {
          d: { a, k, c },
          text: R`Der Graph von $f(x)=${poly([[c, 0], [-a, 2]])}$ schließt mit der x-Achse eine Fläche ein. Darin liegt ein Rechteck symmetrisch zur y-Achse, eine Seite auf der x-Achse. Wie groß kann es höchstens sein?`,
          felder: [zahl('halbe Breite: $x=$', k), zahl('$A_{\\max}=$', 4 * a * k ** 3)],
          tipp: R`Die Ecke $P(x\,|\,f(x))$ liegt auf dem Graphen, das Rechteck ist $2x$ breit.`,
          loesung: R`$A(x)=2x\cdot f(x)=${poly([[2 * c, 1], [-2 * a, 3]])}$. $A'(x)=${poly([[2 * c, 0], [-6 * a, 2]])}=0$ für $x=${k}$ (nur $x>0$ ist sinnvoll), $A''(${k})=${Z(-12 * a * k)}<0$. $A(${k})=${Z(4 * a * k ** 3)}$.`,
        };
      }],
      [3, () => {
        const k = z(1, 5), a = 6 * k;
        return {
          d: { a, k },
          text: R`Aus einem quadratischen Karton mit ${a} cm Seitenlänge werden an den Ecken Quadrate der Seitenlänge $x$ ausgeschnitten, der Rest wird zu einer offenen Schachtel gefaltet. Für welches $x$ ist das Volumen am größten?`,
          felder: [zahl('$x=$', k, { nach: 'cm' }), zahl('$V_{\\max}=$', 16 * k ** 3, { nach: 'cm³' })],
          tipp: R`Die Grundfläche hat die Seitenlänge $${a}-2x$, die Höhe ist $x$. Welche $x$ sind überhaupt möglich?`,
          loesung: R`$V(x)=x(${a}-2x)^2=${poly([[4, 3], [-4 * a, 2], [a * a, 1]])}$ für $0<x<${a / 2}$. $V'(x)=${poly([[12, 2], [-8 * a, 1], [a * a, 0]])}=0$ für $x=${k}$ oder $x=${3 * k}$. Nur $x=${k}$ liegt im Definitionsbereich. $V(${k})=${16 * k ** 3}$.`,
        };
      }],
      [3, () => {
        const k = z(-3, 6), v = w([4, 5]), t = [[1, 3], [-3, 2], [k, 0]], y = v ** 3 - 3 * v * v + k;
        return {
          d: { t, v, y },
          text: R`Bestimme den größten Funktionswert von $f(x)=${poly(t)}$ im Intervall $[-1;${v}]$.`,
          felder: [zahl('an der Stelle $x=$', v), zahl('größter Funktionswert:', y)],
          tipp: 'Lokale Hochpunkte sind nur Kandidaten. Rechne auch die beiden Randwerte aus.',
          loesung: R`Lokaler Hochpunkt $H(0\,|\,${k})$. Ränder: $f(-1)=${k - 4}$, $f(${v})=${y}$. Der größte Wert liegt am rechten Rand.`,
        };
      }],
      [2, () => {
        const L = 4 * z(5, 20);
        return {
          text: R`Mit ${L} m Zaun wird ein Rechteck an einer Wand eingezäunt (Wandseite frei), $x$ senkrecht zur Wand. In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`Nebenbedingung: $2x+y=${L}$`, R`$A(x)=x\cdot(${L}-2x)=${L}x-2x^2$`, R`$A'(x)=${L}-4x=0$, also $x=${L / 4}$`, R`$y=${L}-${L / 4}=${3 * L / 4}$`],
          falsch: 3,
          loesung: R`Beim Zurückrechnen muss dieselbe Nebenbedingung stehen: $y=${L}-2\cdot${L / 4}=${L / 2}$. Probe: $2\cdot${L / 4}+${L / 2}=${L}$.`,
        };
      }, 'rot'],
    ],
  };

  const nst = {
    id: 'nst', name: 'Nullstellen und Einsetzen', bereich: 'q1', gewicht: 1,
    stolper: 'Klammert man x⁴ aus x⁴ aus, bleibt eine 1 übrig. Und −x² an der Stelle −3 ist −9.',
    merk: [
      R`Ein Produkt ist null, sobald ein Faktor null ist: $(x-2)(x+3)=0$ hat die Lösungen $2$ und $-3$. Das Vorzeichen aus der Klammer dreht sich um.`,
      R`Ausklammern: die kleinste vorkommende Potenz vor die Klammer, zum Beispiel $x^7-x^4=x^4(x^3-1)$.`,
      R`p-q-Formel: erst durch den Faktor vor $x^2$ teilen, dann $x_{1/2}=-\frac p2\pm\sqrt{\left(\frac p2\right)^2-q}$.`,
      R`Substitution $u=x^2$ bei $ax^4+bx^2+c=0$: am Ende zurück zu $x$. Aus $u>0$ werden zwei Lösungen, aus $u<0$ keine.`,
      R`Negative Zahlen beim Einsetzen in Klammern: $-x^2$ wird bei $x=-3$ zu $-(-3)^2=-9$. Im CAS genauso eintippen.`,
    ],
    gen: [
      [1, () => {
        let [p, q] = zwei(-6, 6); if (q === 0) [p, q] = [q, p];
        const k = w([2, -1, -3, 0.5]), r = z(1, 9), m = z(0, 1), F = v => v ? `(${xm(v)})` : 'x';
        return {
          d: { p, q },
          text: R`Gib alle Nullstellen von $f(x)=${k === -1 ? '-' : Z(k)}${F(p)}${F(q)}${m ? `(x^2+${r})` : ''}$ an.`,
          felder: [liste('$x=$', [p, q])],
          tipp: 'Setz jeden Faktor einzeln null. Nicht jeder liefert eine Lösung.',
          loesung: R`$${xm(p)}=0$ für $x=${p}$, $${xm(q)}=0$ für $x=${q}$.` + (m ? R` $x^2+${r}=0$ hat keine Lösung, weil $x^2$ nie negativ ist.` : ''),
        };
      }],
      [1, () => {
        const m = z(1, 4), [e, k] = w([[1, nz(-5, 5)], [2, z(1, 5)], [3, nz(-3, 3)]]), c = k ** e, l = e === 2 ? [-k, 0, k] : [0, k];
        return {
          d: { m, e, c, l },
          text: R`Bestimme alle Nullstellen von $f(x)=${poly([[1, m + e], [-c, m]])}$.`,
          felder: [liste('$x=$', l)],
          tipp: R`Klammere $${poly([[1, m]])}$ aus. Durch $x$ teilen darfst du nicht, sonst verlierst du eine Lösung.`,
          loesung: R`$f(x)=${poly([[1, m]])}\cdot(${poly([[1, e], [-c, 0]])})$. Der erste Faktor liefert $x=0$, der zweite ${e === 2 ? R`$x=\pm${k}$` : R`$x=${k}$`}.`,
        };
      }],
      [2, () => {
        const a = w([1, 2, -1, 3]); let p, q; do [p, q] = zwei(-5, 5); while (!p || !q);
        const t = [[a, 4], [-a * (p + q), 3], [a * p * q, 2]], i = [[1, 2], [-p - q, 1], [p * q, 0]];
        return {
          d: { t, l: [p, 0, q] },
          text: R`Bestimme alle Nullstellen von $f(x)=${poly(t)}$.`,
          felder: [liste('$x=$', [p, 0, q])],
          tipp: R`Zuerst ausklammern, dann ${a === 1 ? '' : 'die Klammer auf $x^2$ normieren und '}die p-q-Formel.`,
          loesung: R`$f(x)=${poly([[a, 2]])}\cdot(${poly(i)})$. Aus $x^2=0$ folgt $x=0$, die p-q-Formel für $${poly(i)}=0$ liefert $x=${p}$ und $x=${q}$.`,
        };
      }],
      [2, () => {
        const [A, B] = w([[1, 4], [1, 9], [4, 9], [4, 25], [9, 16], [9, -4], [4, -1], [16, -2], [9, -5], [1, -8]]), s = w([1, 1, -1]);
        const l = [A, B].filter(u => u > 0).flatMap(u => [-Math.sqrt(u), Math.sqrt(u)]), t = [[s, 4], [-s * (A + B), 2], [s * A * B, 0]];
        return {
          d: { t, l },
          text: R`Bestimme alle Nullstellen von $f(x)=${poly(t)}$.`,
          felder: [liste('$x=$', l)],
          tipp: R`Substituiere $u=x^2$${s < 0 ? ' und teile zuerst durch $-1$' : ''}. Vergiss am Ende die Rücksubstitution nicht.`,
          loesung: R`$u^2${vz(-A - B)}u${vz(A * B)}=0$ liefert $u=${A}$ und $u=${B}$. ` + [A, B].map(u => u > 0 ? R`Aus $x^2=${u}$ folgt $x=\pm${Math.sqrt(u)}$.` : R`$x^2=${u}$ hat keine Lösung.`).join(' '),
        };
      }],
      [1, () => {
        const x = -z(2, 6), b = nz(-3, 3), c = z(-5, 5), y = -x * x + b * x + c, t = [[-1, 2], [b, 1], [c, 0]];
        return {
          d: { t, x, y },
          text: R`Berechne $f(${x})$ für $f(x)=${poly(t)}$, ohne Rechner.`,
          felder: [zahl(R`$f(${x})=$`, y)],
          tipp: 'Erst quadrieren, dann das Minus davor.',
          loesung: R`$-(${x})^2=-${x * x}$, also $f(${x})=-${x * x}${vz(b * x)}${c ? vz(c) : ''}=${y}$.`,
        };
      }],
      [1, () => {
        const m = z(2, 4), e = z(2, 4);
        return {
          text: R`Nullstellen von $f(x)=x^{${m + e}}-x^{${m}}$: In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`$x^{${m + e}}-x^{${m}}=0$`, R`$x^{${m}}\cdot(x^{${e}}-x)=0$`, R`$x^{${m}}=0$ oder $x^{${e}}-x=0$`],
          falsch: 1,
          loesung: R`$x^{${m}}$ geteilt durch $x^{${m}}$ ist $1$, nicht $x$. Richtig: $x^{${m}}\cdot(x^{${e}}-1)$, also $x=0$ oder ${e % 2 ? '$x=1$' : R`$x=\pm1$`}. Probe durch Ausmultiplizieren kostet drei Sekunden.`,
        };
      }, 'rot'],
      [1, () => {
        const p = z(1, 6), q = z(1, 6), k = z(2, 5);
        return {
          text: R`Nullstellen von $f(x)=${k}(x-${p})(x+${q})$: In welcher Zeile steckt der erste Fehler?`,
          zeilen: ['Ein Produkt ist null, sobald ein Faktor null ist.', R`$x-${p}=0$ oder $x+${q}=0$`, R`$x_1=-${p}$ und $x_2=${q}$`],
          falsch: 2,
          loesung: R`Die Zahl wandert auf die andere Seite und wechselt dabei das Vorzeichen: $x_1=${p}$ und $x_2=-${q}$. Probe: $${p}-${p}=0$.`,
        };
      }, 'rot'],
      [2, () => {
        const a = z(2, 5), b = z(1, 4), A = a * a, B = b * b;
        return {
          text: R`Nullstellen von $f(x)=${poly([[1, 4], [B - A, 2], [-A * B, 0]])}$: In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`$u=x^2$: $${poly([[1, 'u^2'], [B - A, 'u'], [-A * B, 0]])}=0$`, R`$u_1=${A}$ und $u_2=-${B}$`, R`$x=\pm${a}$ oder $x=\pm${b}$`],
          falsch: 2,
          loesung: R`Aus $x^2=-${B}$ wird nichts: Kein Quadrat einer reellen Zahl ist negativ. Es bleiben nur $x=\pm${a}$.`,
        };
      }, 'rot'],
    ],
  };

  /* ---------- Weitere Aufgaben zu den Themen oben ---------- */
  sym.gen.push(
    [1, () => {
      const a = w([0.5, 2, -0.5, -1, 3]), b = nz(-4, 4), c = nz(-5, 5), k = z(1, 5), A = a === 1 ? '' : a === -1 ? '-' : Z(a);
      const [was, ist, l] = w([
        ['an der x-Achse gespiegelt', `(${-a})*(x+(${b}))^2-(${c})`, R`$g(x)=-f(x)$: Das Minus trifft <b>jeden</b> Summanden, auch die $${c}$ am Ende.`],
        ['an der x-Achse gespiegelt', `(${-a})*(x+(${b}))^2-(${c})`, R`Der Scheitelpunkt $S${pt(-b, c)}$ landet bei $${pt(-b, -c)}$. Es ändern sich also Vorfaktor <b>und</b> Konstante.`],
        ['an der y-Achse gespiegelt', `(${a})*(-x+(${b}))^2+(${c})`, R`$g(x)=f(-x)$: Der Scheitelpunkt $S${pt(-b, c)}$ landet bei $${pt(b, c)}$, also $g(x)=${A}(x${vz(-b)})^2${vz(c)}$.`],
        [`um ${k} nach rechts verschoben`, `(${a})*(x-${k}+(${b}))^2+(${c})`, R`$g(x)=f(x-${k})$: Verschieben nach rechts bedeutet minus in der Klammer.`],
        [`um ${k} nach oben verschoben`, `(${a})*(x+(${b}))^2+(${c + k})`, R`$g(x)=f(x)+${k}$, nur die Konstante am Ende ändert sich.`],
      ]);
      return {
        text: R`Der Graph von $f(x)=${A}(x${vz(b)})^2${vz(c)}$ wird ${was}. Gib den neuen Term an.`,
        felder: [term('$g(x)=$', ist)],
        tipp: R`Verfolge den Scheitelpunkt $S${pt(-b, c)}$: Wo landet er?`,
        loesung: l,
      };
    }],
    [1, () => {
      const a = w(['0{,}5', '2', '3']), b = z(1, 4), c = z(1, 5);
      return {
        text: R`$f(x)=-${a}(x+${b})^2+${c}$ wird an der x-Achse gespiegelt. In welcher Zeile steckt der erste Fehler?`,
        zeilen: [R`Spiegeln an der x-Achse: $g(x)=-f(x)$`, R`Aus dem Vorfaktor $-${a}$ wird $${a}$.`, R`Die $+${c}$ bleibt, sie verschiebt ja nur.`, R`$g(x)=${a}(x+${b})^2+${c}$`],
        falsch: 2,
        loesung: R`Das Minus gilt für den ganzen Term: $g(x)=${a}(x+${b})^2-${c}$. Der Scheitelpunkt lag bei $y=${c}$ und muss nach dem Spiegeln bei $y=-${c}$ liegen.`,
      };
    }, 'rot'],
    [1, () => {
      const k = z(2, 9), m = z(2, 9);
      return {
        text: R`$\lim\limits_{x\to\infty}\left(\frac{${k}}{x}+\frac{${m}x}{x}\right)$: In welcher Zeile steckt der erste Fehler?`,
        zeilen: [R`$\frac{${k}}{x}$ geht gegen $0$.`, R`Bei $\frac{${m}x}{x}$ kürzt sich alles weg, übrig bleibt $1$.`, R`Der Grenzwert ist $0+1=1$.`],
        falsch: 1,
        loesung: R`Nur das $x$ kürzt sich. Die $${m}$ hat niemandem etwas getan und bleibt stehen: Der Grenzwert ist $${m}$.`,
      };
    }, 'rot'],
    [1, () => {
      const a = z(2, 6), b = z(2, 6);
      return {
        text: R`Symmetrie von $f(x)=-${a}x^4-${b}x^2$: In welcher Zeile steckt der erste Fehler?`,
        zeilen: [R`Es kommen die Exponenten 4 und 2 vor.`, 'Alle Vorzeichen sind negativ, also ist der Graph punktsymmetrisch zum Ursprung.', R`Es gilt also $f(-x)=-f(x)$.`],
        falsch: 1,
        loesung: 'Punktsymmetrie verlangt nur <b>ungerade</b> Exponenten, mit negativ hat das nichts zu tun. Hier sind alle Exponenten gerade: achsensymmetrisch zur y-Achse.',
      };
    }, 'rot'],
  );

  rate.gen.push(
    [1, () => {
      const [s, t] = w([[300, 15], [200, 10], [250, 10], [180, 15], [400, 25], [450, 25]]), v = s / t, k = v * 3.6, g = w([50, 60, 70, 80].filter(x => Math.abs(x - k) > 1));
      return {
        d: { s, t, k },
        text: R`Ein Auto legt ${s} m in ${t} s zurück, erlaubt sind ${g} km/h. Berechne die Durchschnittsgeschwindigkeit.`,
        felder: [zahl('$v=$', v, { nach: 'm/s' }), zahl('$v=$', k, { nach: 'km/h' }), fest('Droht Post von der Bußgeldstelle?', ['ja', 'nein'], k > g ? 0 : 1)],
        tipp: R`Weg durch Zeit, dann mal 3,6, denn 1 m/s sind 3600 m pro Stunde.`,
        loesung: R`$\frac{${s}}{${t}}=${Z(v)}$ m/s, mal 3,6 ergibt ${Mathe.de(k)} km/h. ` + (k > g ? 'Im Mittel zu schnell, also war das Auto irgendwann mindestens so schnell. Das wird teuer.' : 'Im Mittel ist alles in Ordnung. Zwischendurch kann das Auto trotzdem schneller gewesen sein.'),
      };
    }],
    [1, () => {
      const [q, ...o] = w([
        ['verläuft zwischen 2 s und 4 s waagerecht', 'Es steht.', 'Es fährt mit konstanter Geschwindigkeit.', 'Es bremst gleichmäßig.', 'Es fährt auf ebener Strecke.'],
        ['ist zwischen 2 s und 4 s eine steigende Gerade', 'Es fährt mit konstanter Geschwindigkeit.', 'Es beschleunigt gleichmäßig.', 'Es fährt bergauf.', 'Es steht.'],
        ['steigt zwischen 2 s und 4 s immer flacher an', 'Es fährt weiter vorwärts, wird aber langsamer.', 'Es fährt rückwärts.', 'Es beschleunigt.', 'Es fährt bergab.'],
        ['fällt zwischen 2 s und 4 s', 'Es fährt zurück.', 'Es bremst.', 'Es fährt bergab.', 'Es steht.'],
      ]);
      return {
        text: `Der Graph im Zeit-Weg-Diagramm eines Autos ${q}. Was macht das Auto?`,
        felder: [wahl('', o)],
        tipp: 'Der Anstieg im Zeit-Weg-Diagramm ist die Geschwindigkeit. Mit Bergen hat das Bild nichts zu tun.',
        loesung: 'Richtig ist: ' + o[0] + (o[0] === 'Es steht.' ? ' Der Weg ändert sich nicht, die Geschwindigkeit ist null. Ob ein Reh auf der Straße steht, verrät der Graph nicht.' : ' Der Anstieg des Graphen ist die Geschwindigkeit.'),
      };
    }],
  );

  mono.gen.push([1, () => {
    const O = [R`$f'>0$ und $f''>0$`, R`$f'>0$ und $f''<0$`, R`$f'<0$ und $f''>0$`, R`$f'<0$ und $f''<0$`];
    const [q, i] = w([
      ['Der Dönerpreis steigt weiter, aber der Anstieg schwächt sich ab.', 1], ['Der Handyakku leert sich, und zwar immer schneller.', 3],
      ['Die Zahl der offenen Tabs im Browser wächst immer schneller.', 0], ['Die Motivation sinkt noch, aber immer langsamer.', 2],
      ['Der Kaffee kühlt ab, am Anfang schnell und dann immer langsamer.', 2], ['Das Gerücht kennen jeden Tag mehr Leute, aber es kommen immer weniger neue dazu.', 1],
      ['Der Schlitten wird auf dem Weg nach unten immer schneller. (Höhe über dem Tal)', 3], ['Der Wäscheberg wächst, und jeden Tag kommt mehr dazu als am Tag davor.', 0],
    ]);
    return {
      text: `„${q}“ Was gilt für die Funktion $f$, die diese Größe in Abhängigkeit von der Zeit beschreibt?`,
      felder: [fest('', O, i)],
      tipp: R`Erste Frage: Wird die Größe mehr oder weniger? Das ist $f'$. Zweite Frage: Nimmt der Anstieg $f'$ zu oder ab? Das ist $f''$.`,
      loesung: R`${O[i]}. ` + ['Die Größe nimmt zu, der Anstieg wird größer: Linkskurve.', 'Die Größe nimmt zu, der Anstieg wird kleiner: Rechtskurve.', 'Die Größe nimmt ab, der negative Anstieg wächst Richtung 0: Linkskurve.', 'Die Größe nimmt ab, der Anstieg wird immer negativer: Rechtskurve.'][i],
    };
  }]);

  krit.gen.push(
    [1, () => {
      const p = nz(-4, 5), v = z(1, 6), O = ['Wechsel von Links- zu Rechtskurve', 'Wechsel von Rechts- zu Linkskurve', 'Wendestelle, aber die Richtung ist unklar', 'keine Aussage möglich'];
      const [t, i, l] = w([
        [R`$f''(${p})=0$ und $f'''(${p})=-${v}$`, 0, R`$f''$ fällt durch die Null, geht also von $+$ nach $-$: erst links-, dann rechtsgekrümmt.`],
        [R`$f''(${p})=0$ und $f'''(${p})=${v}$`, 1, R`$f''$ steigt durch die Null, geht also von $-$ nach $+$: erst rechts-, dann linksgekrümmt.`],
        [R`$f''$ wechselt bei $x=${p}$ das Vorzeichen von $+$ nach $-$`, 0, R`$f''>0$ heißt Linkskurve, $f''<0$ heißt Rechtskurve. Lies den Wechsel einfach von links nach rechts ab.`],
        [R`$f''$ wechselt bei $x=${p}$ das Vorzeichen von $-$ nach $+$`, 1, R`$f''<0$ heißt Rechtskurve, $f''>0$ heißt Linkskurve. Lies den Wechsel einfach von links nach rechts ab.`],
        [R`$f''(${p})=0$ und $f'''(${p})=0$`, 3, R`Beides ist möglich: $x^5$ hat bei 0 eine Wendestelle, $x^4$ nicht. Hier hilft nur der VZW von $f''$.`],
        [R`$f''(${p})=0$ und $f'''(${p})\neq0$`, 2, R`Das hinreichende Kriterium ist erfüllt, also Wendestelle. Für die Richtung bräuchtest du das Vorzeichen von $f'''$.`],
      ]);
      return { text: R`Bekannt ist: ${t}. Was folgt für den Graphen von $f$ an dieser Stelle?`, felder: [fest('', O, i)], tipp: R`$f''$ positiv: Linkskurve. $f''$ negativ: Rechtskurve. Eselsbrücke: positiv lacht das Gesicht, negativ schaut es traurig.`, loesung: O[i] + '. ' + l };
    }],
    [1, () => {
      const n = z(2, 6), e = z(0, 1), a = e ? n - 1 : n - 2;
      return {
        d: { n, a },
        text: `Wie viele ${e ? 'Extrempunkte' : 'Wendepunkte'} kann der Graph einer ganzrationalen Funktion vom Grad ${n} höchstens haben?`,
        felder: [zahl('höchstens', a)],
        tipp: `Welchen Grad hat ${e ? 'die erste' : 'die zweite'} Ableitung, und wie viele Nullstellen kann sie dann höchstens haben?`,
        loesung: R`$${e ? "f'" : "f''"}$ hat den Grad ${a}, also höchstens ${a} ${a === 1 ? 'Nullstelle' : 'Nullstellen'}. ` + (e ? 'Mehr Extremstellen kann es nicht geben.' : 'Mehr Wendestellen kann es nicht geben. Bei jedem Ableiten sinkt der Grad um 1.'),
      };
    }],
    [2, () => {
      const [t0, a] = w([[5, 0.4], [4, 0.75], [6, 0.25], [10, 0.05]]), T = [[-a, 3], [3 * a * t0, 2], [20, 0]], v = 3 * a * t0 * t0;
      return {
        d: { t: T, t0, v },
        text: R`Ein Pizzaofen heizt auf: $f(t)=${poly(T, 't').replace(/\\frac\{(\d+)\}\{(\d+)\}/g, (_, p, q) => D(p / q))}$ beschreibt die Temperatur in °C nach $t$ Minuten, $0\le t\le${2 * t0}$. Wann steigt die Temperatur am stärksten, und wie schnell?`,
        felder: [zahl('$t=$', t0, { nach: 'min' }), zahl('Anstieg:', v, { nach: '°C pro min' })],
        tipp: R`Gesucht ist das Maximum von $f'$, nicht das von $f$. Du musst also $f''(t)=0$ lösen.`,
        loesung: R`$f'(t)=-${D(3 * a)}t^2+${D(6 * a * t0)}t$, $f''(t)=-${D(6 * a)}t+${D(6 * a * t0)}=0$ für $t=${t0}$, $f'''(t)<0$, also maximaler Anstieg. $f'(${t0})=${D(v)}$. Am Rand ist $f'(0)=f'(${2 * t0})=0$.`,
      };
    }],
    [2, () => {
      const t0 = z(3, 8), t = [[-1, 3], [3 * t0, 2]];
      return {
        text: R`Verkaufte Bratwürste pro Stunde: $f(t)=${poly(t, 't')}$. Wann nimmt der Verkauf am stärksten zu? In welcher Zeile steckt der erste Fehler?`,
        zeilen: [R`$f'(t)=${poly([[-3, 2], [6 * t0, 1]], 't')}$`, R`„Am stärksten“ heißt Maximum, also $f'(t)=0$.`, R`$t=${2 * t0}$ (und $t=0$)`, R`Nach ${2 * t0} Stunden nimmt der Verkauf am stärksten zu.`],
        falsch: 1,
        loesung: R`$f'(t)=0$ liefert den Zeitpunkt mit den <b>meisten</b> Verkäufen. „Nimmt am stärksten zu“ fragt nach dem Maximum von $f'$, also $f''(t)=${poly([[-6, 1], [6 * t0, 0]], 't')}=0$ und $t=${t0}$. Das ist die Wendestelle.`,
      };
    }, 'rot'],
    [2, () => {
      const p = nz(-3, 4), v = z(1, 4);
      return {
        text: R`$f''(x)=${poly([[-v, 1], [v * p, 0]])}$. In welcher Zeile steckt der erste Fehler?`,
        zeilen: [R`$f''(x)=0$ für $x=${p}$`, R`$f''(${p - 1})=${v}>0$ und $f''(${p + 1})=-${v}<0$`, R`VZW von $+$ nach $-$, also eine Wendestelle.`, 'Der Graph wechselt dort von einer Rechts- in eine Linkskurve.'],
        falsch: 3,
        loesung: R`Links von $${p}$ ist $f''>0$, das ist eine <b>Linkskurve</b>. Rechts davon ist $f''<0$, eine Rechtskurve. Der Wechsel geht also von links nach rechts.`,
      };
    }, 'rot'],
  );

  tang.gen.push(
    [2, () => {
      const b = w([-3, -2, -1, 1, 2, 3, 4]), c = z(-4, 4), al = Math.atan(b) * 180 / Math.PI, g = 90 - Math.abs(al);
      return {
        d: { b, g },
        text: R`Unter welchem Winkel (in Grad, höchstens 90°) schneidet der Graph von $f(x)=${poly([[1, 2], [b, 1], [c, 0]])}$ die <b>y-Achse</b>?`,
        felder: [zahl(R`$\gamma=$`, g, GRAD)],
        tipp: R`$\tan^{-1}(f'(0))$ ist der Winkel zur x-Achse. Zwischen den Achsen liegen 90°.`,
        loesung: R`$f'(0)=${b}$, Winkel zur x-Achse: $${D(al, 2)}°$. Zur y-Achse: $90°-${D(Math.abs(al), 2)}°\approx${D(g, 1)}°$.`,
      };
    }, 'cas'],
    [3, () => {
      const m = w([1, 2, -1, 3]), q = z(1, 4), l = [m - 2 * q, m + 2 * q];
      return {
        d: { m, q, l },
        text: R`Für welche Werte von $p$ ist die Gerade $y=${poly([[m, 1]])}$ eine Tangente an den Graphen von $f(x)=x^2+px+${q * q}$?`,
        felder: [liste('$p=$', l)],
        tipp: R`Zwei Bedingungen: $f(x)=${poly([[m, 1]])}$ und $f'(x)=${m}$. Aus der zweiten folgt $p=${m}-2x$, das setzt du in die erste ein.`,
        loesung: R`$2x+p=${m}$, also $p=${m}-2x$. Eingesetzt: $x^2+(${m}-2x)x+${q * q}=${poly([[m, 1]])}$, also $-x^2+${q * q}=0$ und $x=\pm${q}$. Damit $p=${l[0]}$ (Berührstelle ${q}) oder $p=${l[1]}$ (Berührstelle ${-q}).`,
      };
    }],
    [2, () => {
      const [m1, m2] = w([[-3, -1.5], [-3, -1], [-2, -0.75], [-4, -1], [-1.5, -5]]), a = Math.atan(m1) * 180 / Math.PI, b = Math.atan(m2) * 180 / Math.PI, s = -a - b;
      return {
        text: R`Schnittwinkel zweier Tangenten mit $m_1=${D(m1)}$ und $m_2=${D(m2)}$: In welcher Zeile steckt der erste Fehler?`,
        zeilen: [R`$\alpha_1\approx${D(a, 1)}°$ und $\alpha_2\approx${D(b, 1)}°$`, R`$|${D(a, 1)}°-(${D(b, 1)}°)|\approx${D(s, 1)}°$`, R`Das ist mehr als 90°, also $\gamma\approx180°-${D(s, 1)}°=${D(180 - s, 1)}°$.`],
        falsch: 1,
        loesung: R`Minus minus ist plus: $|${D(a, 1)}°+${D(-b, 1)}°|\approx${D(Math.abs(a - b), 1)}°$. Beide Geraden fallen, da kann der Winkel dazwischen gar nicht so groß sein. Eine Skizze verrät das sofort.`,
      };
    }, 'rot'],
    [1, () => {
      const m = z(2, 9);
      return {
        text: R`Anstiegswinkel zu $m=${m}$: In welcher Zeile steckt der erste Fehler?`,
        zeilen: [R`$\tan\alpha=${m}$`, R`Das CAS zeigt $\tan^{-1}(${m})\approx${D(Math.atan(m), 2)}$.`, R`Also $\alpha\approx${D(Math.atan(m), 2)}°$.`],
        falsch: 2,
        loesung: R`Das CAS steht auf Bogenmaß: $${D(Math.atan(m), 2)}$ sind Radiant. In Grad: $\alpha\approx${D(Math.atan(m) * 180 / Math.PI, 1)}°$. Kontrolle: Schon $m=1$ gehört zu 45°. Mit $${D(Math.atan(m), 2)}°$ käme man nicht mal eine Rollstuhlrampe hoch.`,
      };
    }, 'rot'],
    [2, () => {
      const x0 = 2 * z(1, 3), m = w([2, -2, 4, 1]), y = z(1, 6), t = y - m * x0;
      return {
        text: R`Gesucht ist die Normale im Punkt $P${pt(x0, y)}$, bekannt ist die Tangente $y=${poly([[m, 1], [t, 0]])}$. In welcher Zeile steckt der erste Fehler?`,
        zeilen: [R`Anstieg der Tangente: $m_t=${m}$`, R`Anstieg der Normalen: $m_n=${Z(-1 / m)}$`, R`Das $n$ übernehme ich von der Tangente: $n=${t}$`, R`$y=${poly([[-1 / m, 1], [t, 0]])}$`],
        falsch: 2,
        loesung: R`Tangente und Normale treffen sich in $P$, nicht auf der y-Achse. $P$ einsetzen: $${y}=${kl(-1 / m)}\cdot${x0}+n$, also $n=${Z(y + x0 / m)}$.`,
      };
    }, 'rot'],
  );

  rek.gen.push([3, () => {
    const [m, k] = w([[1, 1], [1, 2], [1, 3], [2, 1], [2, 2], [2, 4], [2, 8]]), a = k / m ** 3, b = -2 * k / m;
    return {
      d: { a, b, m, k },
      text: R`Gesucht: eine ganzrationale Funktion vierten Grades, achsensymmetrisch zur y-Achse, Graph durch den Ursprung. Der Tiefpunkt bei $x=${m}$ liegt auf der Geraden $y=${poly([[-k, 1]])}$. Bestimme $a$ und $b$ in $f(x)=ax^4+bx^2$.`,
      felder: [zahl('$a=$', a), zahl('$b=$', b)],
      tipp: R`Der Punkt liegt auf der Geraden, also kennst du seine y-Koordinate: $f(${m})=${-k * m}$. Dazu $f'(${m})=0$.`,
      loesung: R`I: $${m ** 4 === 1 ? '' : m ** 4}a+${m * m === 1 ? '' : m * m}b=${-k * m}$, II: $${4 * m ** 3}a+${2 * m}b=0$. Aus II: $b=-${2 * m * m}a$. In I: $-${m ** 4 === 1 ? '' : m ** 4}a=${-k * m}$, also $a=${Z(a)}$, $b=${Z(b)}$. Die Symmetrie hat zwei Unbekannte gespart, der Ursprung die dritte.`,
    };
  }]);

  regeln.gen.push(
    [1, () => {
      const [p, q] = w([[1, 3], [1, 4], [2, 5], [2, 3], [3, 2], [3, 4], [5, 2]]), r = `${p < q ? '-' : ''}\\frac{${Math.abs(p - q)}}{${q}}`;
      return {
        d: { f: `x^(${p}/${q})` },
        text: R`Leite ab: $f(x)=x^{\frac{${p}}{${q}}}$ für $x>0$`,
        felder: [{ typ: 'ableitung', vor: "$f'(x)=$", ist: `x^(${p}/${q})` }],
        tipp: R`Der neue Exponent ist $\frac{${p}}{${q}}-1=\frac{${p}}{${q}}-\frac{${q}}{${q}}$. Eingabe zum Beispiel als x^(-1/2).`,
        loesung: R`$f'(x)=\frac{${p}}{${q}}x^{${r}}$`,
      };
    }],
    [1, () => {
      const q = z(3, 6);
      return {
        text: R`Ableitung von $f(x)=x^{\frac{1}{${q}}}$: In welcher Zeile steckt der erste Fehler?`,
        zeilen: ['Der alte Exponent kommt als Faktor nach vorn, vom Exponenten wird 1 abgezogen.', R`Neuer Exponent: $\frac{1}{${q}}-1=-\frac{1}{${q}}$`, R`$f'(x)=\frac{1}{${q}}x^{-\frac{1}{${q}}}$`],
        falsch: 1,
        loesung: R`$\frac{1}{${q}}-\frac{${q}}{${q}}=-\frac{${q - 1}}{${q}}$. Nur bei $\frac12$ klappt der Vorzeichentrick zufällig. Richtig: $f'(x)=\frac{1}{${q}}x^{-\frac{${q - 1}}{${q}}}$.`,
      };
    }, 'rot'],
    [1, () => {
      const x0 = w([2, 3, 5, 7]);
      return {
        text: R`Anstieg von $f(x)=\sqrt{x}$ bei $x_0=${x0}$: In welcher Zeile steckt der erste Fehler?`,
        zeilen: [R`$f'(x)=\frac{1}{2\sqrt{x}}$`, R`$f'(${x0})=\frac{1}{2\sqrt{${x0}}}$`, R`$\sqrt{${x0}}$ geht nicht auf, also gibt es kein reelles Ergebnis.`],
        falsch: 2,
        loesung: R`$\sqrt{${x0}}$ ist irrational, aber sehr wohl reell: $f'(${x0})\approx${D(1 / (2 * Math.sqrt(x0)), 3)}$. Nicht reell wäre es erst bei einer negativen Zahl unter der Wurzel. Der Term $\frac{1}{2\sqrt{${x0}}}$ ist schon das exakte Ergebnis.`,
      };
    }, 'rot'],
    [2, () => {
      const a = z(2, 5), b = z(2, 4), c = z(1, 6);
      return {
        text: R`Ableitung von $f(x)=${a}\cos(${b}x^2+${c})$: In welcher Zeile steckt der erste Fehler?`,
        zeilen: [R`Außen steht $${a}\cos(z)$ mit der Ableitung $-${a}\sin(z)$.`, R`Innen steht $${b}x^2+${c}$ mit der Ableitung $${2 * b}x$.`, R`$f'(x)=${a}\sin(${b}x^2+${c})\cdot${2 * b}x$`],
        falsch: 2,
        loesung: R`Das Minus ist unterwegs verloren gegangen: $f'(x)=-${a}\sin(${b}x^2+${c})\cdot${2 * b}x=-${2 * a * b}x\sin(${b}x^2+${c})$. Wer $(-\sin(\ldots))$ sofort einklammert, verliert es nicht.`,
      };
    }, 'rot'],
  );

  schar.gen.push(
    [1, () => {
      const k = z(2, 6), n = z(2, 4), m = nz(-4, 4);
      const [f, t, g, l] = w([
        [`${k}*a^2*x^${n}+a/x`, R`${k}a^2x^{${n}}+\frac{a}{x}`, `${k * n}*a^2*x^${n - 1}-a/x^2`, R`${k * n}a^2${poly([[1, n - 1]])}-\frac{a}{x^2}`],
        [`${k}*a^2*x^${n}+(${m})*a*x`, R`${k}a^2x^{${n}}${m < 0 ? '-' : '+'}${Math.abs(m) === 1 ? '' : Math.abs(m)}ax`, `${k * n}*a^2*x^${n - 1}+(${m})*a`, R`${k * n}a^2${poly([[1, n - 1]])}${m < 0 ? '-' : '+'}${Math.abs(m) === 1 ? '' : Math.abs(m)}a`],
        [`a*x^${n}+(${m})*x+a^2`, R`ax^{${n}}${m < 0 ? '-' : '+'}${Math.abs(m) === 1 ? '' : Math.abs(m)}x+a^2`, `${n}*a*x^${n - 1}+(${m})`, R`${n}a${poly([[1, n - 1]])}${vz(m)}`],
      ]);
      return {
        d: { schar: f },
        text: R`Leite nach $x$ ab: $f_a(x)=${t}$`,
        felder: [term("$f_a'(x)=$", g, { vars: ['x', 'a'] })],
        tipp: R`Tu so, als stünde statt $a$ eine 7 da. Dann ist $a^2$ einfach 49, und 49 leitet niemand zu 14 ab.`,
        loesung: R`$f_a'(x)=${l}$. $a$ und $a^2$ sind Zahlen: Als Faktor bleiben sie stehen, als einzelner Summand fallen sie weg.`,
      };
    }],
    [2, () => {
      const p = nz(-3, 3);
      return {
        d: { p },
        text: R`Alle Parabeln $f_a(x)=ax^2+bx+c$ einer Schar verlaufen durch den Ursprung und haben an der Stelle $x=${p}$ eine waagerechte Tangente. Drück $b$ und $c$ durch $a$ aus.`,
        felder: [term('$b=$', `(${-2 * p})*a`, { var: 'a' }), zahl('$c=$', 0)],
        tipp: R`Zwei Bedingungen für drei Unbekannte: $f_a(0)=0$ und $f_a'(${p})=0$. Eine Unbekannte bleibt übrig, und genau das ist der Scharparameter.`,
        loesung: R`$f_a(0)=0$ ergibt $c=0$. $f_a'(${p})=${2 * p}a+b=0$ ergibt $b=${-2 * p}a$. Also $f_a(x)=ax^2${vz(-2 * p)}ax$ mit $a\neq0$.`,
      };
    }],
    [3, () => {
      const k = nz(-4, 5);
      return {
        d: { k },
        text: R`Bestimme $a$ so, dass $f_a(x)=x^3-3ax^2+(a^2${vz(-k)}a)x$ die Extremstellen $x=0$ und $x=${2 * k}$ hat.`,
        felder: [zahl('$a=$', k)],
        tipp: R`Stell $f_a'(0)=0$ und $f_a'(${2 * k})=0$ auf. Gesucht ist das $a$, das <b>beide</b> Gleichungen erfüllt.`,
        loesung: R`$f_a'(x)=3x^2-6ax+a^2${vz(-k)}a$. Aus $f_a'(0)=0$ folgt $a=0$ oder $a=${k}$. Für $a=0$ bleibt $f_0'(x)=3x^2$ ohne zweite Extremstelle. Für $a=${k}$ ist $f_a'(x)=3x(${xm(2 * k)})$, passt also.`,
      };
    }],
    [1, () => {
      const k = z(2, 9), n = z(2, 4);
      return {
        text: R`Ableitung der Schar $f_a(x)=${k}a^2x^{${n}}$: In welcher Zeile steckt der erste Fehler?`,
        zeilen: [R`$x^{${n}}$ wird zu $${poly([[n, n - 1]])}$.`, R`$${k}a^2$ wird zu $${2 * k}a$.`, R`$f_a'(x)=${2 * k}a\cdot${poly([[n, n - 1]])}$`],
        falsch: 1,
        loesung: R`Abgeleitet wird nach $x$. $a$ ist nur eine Zahl, die ihren Namen nicht verraten will: $${k}a^2$ bleibt als Faktor stehen. Richtig: $f_a'(x)=${k * n}a^2${poly([[1, n - 1]])}$.`,
      };
    }, 'rot'],
    [1, () => {
      const x = z(2, 5), y = -z(1, 4), a = (y - x * x) / -x;
      return {
        text: R`Für welches $a$ liegt $P${pt(-x, y)}$ auf dem Graphen von $f_a(x)=-x^2+ax$? In welcher Zeile steckt der erste Fehler?`,
        zeilen: [R`Punktprobe: $f_a(-${x})=${y}$`, R`$${x * x}-${x}a=${y}$`, R`$a=${Z(a)}$`],
        falsch: 1,
        loesung: R`$-x^2$ an der Stelle $-${x}$ ist $-(-${x})^2=-${x * x}$, das Minus davor bleibt. Richtig: $-${x * x}-${x}a=${y}$, also $a=${Z((y + x * x) / -x)}$.`,
      };
    }, 'rot'],
    [1, () => {
      const n = w([12, 20, 30, 60]);
      return {
        text: R`Ableitung von $f(x)=-\frac{1}{${n}}x^3+bx^2+cx+500$: In welcher Zeile steckt der erste Fehler?`,
        zeilen: [R`Die Konstante $500$ fällt weg.`, R`$-\frac{1}{${n}}x^3$ wird zu $-${Z(3 / n)}x^2$.`, R`$b$ und $c$ sind unbekannt, diese Summanden lasse ich weg.`, R`$f'(x)=-${Z(3 / n)}x^2$`],
        falsch: 2,
        loesung: R`Unbekannt heißt nicht null. $bx^2$ wird zu $2bx$ und $cx$ wird zu $c$: $f'(x)=-${Z(3 / n)}x^2+2bx+c$. Genau diese beiden Summanden brauchst du, um $b$ und $c$ zu finden.`,
      };
    }, 'rot'],
  );

  extr.gen.push(
    [3, () => {
      const [U, wer] = w([[400, 'Eine Laufbahn'], [200, 'Eine Hunderennbahn für Dackel'], [100, 'Eine Bobbycar-Rennstrecke'], [40, 'Eine Schneckenrennbahn']]), x = U / 4, y = U / (2 * Math.PI);
      return {
        d: { U, x, y },
        text: R`${wer} mit ${U} m Umfang besteht aus zwei Geraden der Länge $x$ und zwei Halbkreisen mit dem Durchmesser $y$. Das Rechteck in der Mitte soll möglichst groß werden. Runde auf eine Nachkommastelle.`,
        felder: [zahl('$x=$', x, { nach: 'm', tol: 0.06 }), zahl('$y=$', y, { nach: 'm', tol: 0.06 })],
        tipp: R`Zwei Halbkreise sind ein ganzer Kreis mit dem Umfang $\pi y$. Die Geraden kommen <b>dazu</b>: $2x+\pi y=${U}$.`,
        loesung: R`$x=${U / 2}-\frac{\pi}{2}y$, $A(y)=${U / 2}y-\frac{\pi}{2}y^2$, $A'(y)=${U / 2}-\pi y=0$ für $y=\frac{${U / 2}}{\pi}\approx${D(y, 1)}$. $A''(y)=-\pi<0$. $x=${U / 2}-${U / 4}=${x}$.`,
      };
    }, 'cas'],
    [2, () => {
      const U = w([400, 300, 200]);
      return {
        text: R`Eine Laufbahn (zwei Geraden der Länge $x$, zwei Halbkreise mit Durchmesser $y$) hat ${U} m Umfang. In welcher Zeile steckt der erste Fehler?`,
        zeilen: [R`Extremalbedingung: $A=x\cdot y$ soll maximal werden.`, R`Zwei Halbkreise ergeben einen Kreis mit dem Umfang $\pi y$.`, R`Nebenbedingung: $${U}=2x\cdot\pi y$`, R`$x=\frac{${U / 2}}{\pi y}$`],
        falsch: 2,
        loesung: R`Der Umfang ist eine Strecke, die man entlangläuft. Strecken werden addiert: $${U}=2x+\pi y$. Bei $2x\cdot\pi y$ käme als Einheit m² heraus, so lang ist keine Bahn.`,
      };
    }, 'rot'],
  );

  /* ================= Was danach kommt ================= */

  const ewachs = {
    id: 'ewachs', name: 'e-Funktion, ln und Wachstum', bereich: 'spaeter', gewicht: 1, gebiet: 'Analysis',
    merk: [
      R`$(\mathrm{e}^{kx})'=k\,\mathrm{e}^{kx}$, $(\ln x)'=\frac1x$, $\ln(\mathrm{e}^x)=x$.`,
      R`Exponentielles Wachstum: $B(t)=B_0\,\mathrm{e}^{kt}$. Verdopplungszeit $\frac{\ln2}{k}$, Halbwertszeit $\frac{\ln2}{|k|}$.`,
    ],
    gen: [
      [2, () => {
        const a = nz(-4, 4), k = w([2, 3, -1, -2]), e = k === -1 ? '-x' : k + 'x';
        const [f, t, l] = w([
          [`(x+(${a}))*e^(${k}*x)`, R`(${xm(-a)})\cdot\mathrm{e}^{${e}}`, R`(${poly([[k, 1], [1 + a * k, 0]])})\cdot\mathrm{e}^{${e}}`],
          [`x^2*e^(${k}*x)`, R`x^2\cdot\mathrm{e}^{${e}}`, R`(${poly([[k, 2], [2, 1]])})\cdot\mathrm{e}^{${e}}`],
          ['x^2*ln(x)', R`x^2\cdot\ln(x)`, R`2x\ln(x)+x`],
        ]);
        return { d: { f }, text: R`Leite ab: $f(x)=${t}$`, felder: [{ typ: 'ableitung', vor: "$f'(x)=$", ist: f }], tipp: 'Produktregel, bei der e-Funktion zusätzlich die Kettenregel.', loesung: R`$f'(x)=${l}$` };
      }],
      [2, () => {
        const T = w([5, 8, 12, 20, 30]), t = w([3, 10, 15]), r = 100 * 0.5 ** (t / T);
        return {
          d: { T, t, r },
          text: R`Ein radioaktiver Stoff hat eine Halbwertszeit von ${T} Tagen. Wie viel Prozent sind nach ${t} Tagen noch vorhanden? Runde auf eine Nachkommastelle.`,
          felder: [zahl('Anteil:', r, { nach: '%', tol: 0.06 })],
          tipp: R`$k=-\frac{\ln2}{${T}}$ oder direkt $0{,}5^{t/${T}}$.`,
          loesung: R`$\mathrm{e}^{-\frac{\ln2}{${T}}\cdot${t}}\approx${D(r / 100, 4)}$, also etwa ${Mathe.de(r, 1)} %.`,
        };
      }, 'cas'],
      [3, () => {
        const [p, q] = w([[1, 2], [2, 3], [1, 4], [3, 5], [2, 5]]);
        return {
          d: { p, q },
          text: R`Löse die Gleichung $\mathrm{e}^{2x}-${p + q}\,\mathrm{e}^x+${p * q}=0$.`,
          felder: [liste('$x=$', [Math.log(p), Math.log(q)])],
          tipp: R`Substituiere $z=\mathrm{e}^x$. Eingaben wie ln(2) sind erlaubt.`,
          loesung: R`$z^2-${p + q}z+${p * q}=0$ hat die Lösungen $z=${p}$ und $z=${q}$, also $x=\ln ${p}${p === 1 ? '=0' : ''}$ und $x=\ln ${q}$.`,
        };
      }],
      [3, () => {
        const U = w([18, 20, 22]), T0 = w([80, 85, 90]), k = w([0.05, 0.08, 0.1]), T1 = w([40, 50]), t = Math.log((T0 - U) / (T1 - U)) / k;
        return {
          d: { U, T0, k, T1, t },
          text: R`Kaffee kühlt nach $T(t)=${U}+${T0 - U}\,\mathrm{e}^{-${D(k)}t}$ ab ($t$ in min, $T$ in °C). Wann ist er auf ${T1} °C abgekühlt? Runde auf eine Nachkommastelle.`,
          felder: [zahl('$t=$', t, { nach: 'min', tol: 0.06 })],
          tipp: R`Zuerst ${U} subtrahieren, dann durch ${T0 - U} teilen, dann logarithmieren.`,
          loesung: R`$\mathrm{e}^{-${D(k)}t}=\frac{${T1 - U}}{${T0 - U}}$, also $t=\frac{1}{${D(k)}}\ln\frac{${T0 - U}}{${T1 - U}}\approx${D(t, 1)}$.`,
        };
      }, 'cas'],
    ],
  };

  const int = {
    id: 'int', name: 'Integral, Flächen, Rotationskörper', bereich: 'spaeter', gewicht: 1, gebiet: 'Analysis',
    merk: [
      R`Hauptsatz: $\int_a^b f(x)\,dx=F(b)-F(a)$ mit $F'=f$.`,
      R`Fläche zwischen zwei Graphen: Schnittstellen bestimmen, dann $\int |f-g|$. Über Nullstellen nicht hinwegintegrieren.`,
      R`Rotation um die x-Achse: $V=\pi\int_a^b (f(x))^2\,dx$.`,
    ],
    gen: [
      [1, () => {
        const a = nz(-2, 2), b = z(-3, 3), c = z(-3, 3), [u, o] = w([[0, 1], [0, 2], [1, 2], [-1, 1], [1, 3], [-1, 2]]);
        const F = x => a * x ** 3 + b * x * x + c * x, v = F(o) - F(u);
        return {
          d: { t: [[3 * a, 2], [2 * b, 1], [c, 0]], u, o, v },
          text: R`Berechne $\displaystyle\int_{${u}}^{${o}}\left(${poly([[3 * a, 2], [2 * b, 1], [c, 0]])}\right)dx$.`,
          felder: [zahl('$=$', v)],
          tipp: 'Stammfunktion bilden, obere Grenze minus untere Grenze.',
          loesung: R`$F(x)=${poly([[a, 3], [b, 2], [c, 1]])}$, $F(${o})-F(${u})=${F(o)}-${kl(F(u))}=${v}$.`,
        };
      }],
      [2, () => {
        const k = z(2, 4), a = nz(-4, 4), b = nz(-3, 3);
        const [f, t, l] = w([
          [`(${a * k})*e^(${k}*x)+(${2 * b})*x`, poly([[a * k, R`\,\mathrm{e}^{${k}x}`], [2 * b, 1]]), poly([[a, R`\,\mathrm{e}^{${k}x}`], [b, 2]])],
          [`(${a * k})*cos(${k}*x)+(${b})`, poly([[a * k, R`\cos(${k}x)`], [b, 0]]), poly([[a, R`\sin(${k}x)`], [b, 1]])],
          [`(${a})/x^2+(${b})`, R`${a < 0 ? '-' : ''}\frac{${Math.abs(a)}}{x^2}${vz(b)}`, R`${a > 0 ? '-' : ''}\frac{${Math.abs(a)}}{x}${b < 0 ? '-' : '+'}${Math.abs(b) === 1 ? '' : Math.abs(b)}x`],
        ]);
        return { d: { f }, text: R`Gib eine Stammfunktion von $f(x)=${t}$ an.`, felder: [{ typ: 'stamm', vor: '$F(x)=$', ist: f }], tipp: 'Mach die Probe: Deine Stammfunktion abgeleitet muss f ergeben.', loesung: R`Zum Beispiel $F(x)=${l}$. Jede weitere Konstante als Summand ist auch richtig.` };
      }],
      [2, () => {
        const a = w([1, 2, 0.5, 3]), p = z(-3, 1), d = w([2, 3, 4, 6]), q = p + d, A = a * d ** 3 / 6;
        return {
          d: { a, p, q, A },
          text: R`Wie groß ist die Fläche, die der Graph von $f(x)=${poly([[-a, 2], [a * (p + q), 1], [-a * p * q, 0]])}$ mit der x-Achse einschließt?`,
          felder: [zahl('$A=$', A)],
          tipp: 'Die Nullstellen sind die Integrationsgrenzen.',
          loesung: R`Nullstellen $x_1=${p}$, $x_2=${q}$. $A=\int_{${p}}^{${q}}f(x)\,dx=${Z(A)}$.`,
        };
      }],
      [2, () => {
        const a = w([1, 2, 3, 0.5]), h = w([2, 4, 6]), v = a * a * h * h / 2;
        return {
          d: { a, h, v },
          text: R`Der Graph von $f(x)=${a === 1 ? '' : Z(a)}\sqrt{x}$ rotiert für $0\le x\le${h}$ um die x-Achse. Berechne das Volumen. Du kannst pi eingeben oder runden.`,
          felder: [zahl('$V=$', Math.PI * v, { tol: 0.006, zeige: R`${Z(v)}\pi` })],
          tipp: R`$V=\pi\int(f(x))^2dx$. Das Quadrat hebt die Wurzel auf.`,
          loesung: R`$V=\pi\int_0^{${h}}${a * a === 1 ? '' : Z(a * a)}x\,dx=\pi\cdot${Z(a * a / 2)}\cdot${h * h}=${Z(v)}\pi\approx${D(Math.PI * v, 2)}$.`,
        };
      }],
      [2, () => {
        const p = nz(-3, 4), q = z(8, 20), T = z(2, 5), B = 10 * z(3, 10), e = B + p * T * T + q * T;
        return {
          d: { p, q, T, B, e },
          text: R`In einem Tank sind ${B} Liter. Ab $t=0$ fließt Wasser mit der Rate $r(t)=${poly([[2 * p, 1], [q, 0]], 't')}$ (in Liter pro Minute) zu, negative Werte bedeuten Abfluss. Wie viel Wasser ist nach ${T} Minuten im Tank?`,
          felder: [zahl('$=$', e, { nach: 'Liter' })],
          tipp: 'Neuer Bestand = Anfangsbestand + Integral der Änderungsrate.',
          loesung: R`$${B}+\int_0^{${T}}r(t)\,dt=${B}+\left[${poly([[p, 2], [q, 1]], 't')}\right]_0^{${T}}=${e}$.`,
        };
      }],
    ],
  };

  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = a => Math.sqrt(dot(a, a));
  const pl = (a, b, k = 1) => a.map((x, i) => x + k * b[i]);
  const rv = (m = 4) => { let v; do v = [z(-m, m), z(-m, m), z(-m, m)]; while (v.filter(x => x).length < 2); return v; };
  const quad = () => { const [q, l] = w([[[1, 2, 2], 3], [[2, 3, 6], 7], [[1, 4, 8], 9], [[4, 4, 7], 9], [[2, 6, 9], 11]]); return [misch(q).map(x => x * w([1, -1])), l]; };
  const eb = n => { let s = ''; ['x', 'y', 'z'].forEach((v, i) => { if (n[i]) s += (n[i] < 0 ? '-' : s ? '+' : '') + (Math.abs(n[i]) === 1 ? '' : Math.abs(n[i])) + v; }); return s; };

  const vekt = {
    id: 'vek', name: 'Vektoren, Skalar- und Vektorprodukt', bereich: 'spaeter', gewicht: 1, gebiet: 'Geometrie',
    merk: [
      R`$\vec a\cdot\vec b=a_1b_1+a_2b_2+a_3b_3$. Senkrecht genau dann, wenn das Skalarprodukt null ist.`,
      R`Winkel: $\cos\varphi=\frac{\vec a\cdot\vec b}{|\vec a|\cdot|\vec b|}$.`,
      R`$\vec a\times\vec b$ steht senkrecht auf beiden Vektoren, der Betrag ist die Fläche des Parallelogramms.`,
    ],
    gen: [
      [1, () => {
        const [v, l] = quad(), A = [z(-4, 4), z(-4, 4), z(-4, 4)], B = pl(A, v);
        return { d: { A, B, l }, text: R`Berechne den Abstand der Punkte $A${pt(...A)}$ und $B${pt(...B)}$.`, felder: [zahl('$|\\overrightarrow{AB}|=$', l)], tipp: 'Ende minus Anfang, dann Betrag.', loesung: R`$\overrightarrow{AB}=${vek(v)}$, Betrag $\sqrt{${v.map(x => x * x).join('+')}}=${l}$.` };
      }],
      [1, () => {
        const a = [nz(-4, 4), nz(-4, 4), w([1, -1, 2])]; let b; do b = [z(-4, 4), z(-4, 4)]; while (!b[0] && !b[1]);
        const t = -(a[0] * b[0] + a[1] * b[1]) / a[2];
        return { d: { a, b, t }, text: R`Für welches $t$ sind $\vec a=${vek(a)}$ und $\vec b=\begin{pmatrix}${b[0]}\\${b[1]}\\t\end{pmatrix}$ orthogonal?`, felder: [zahl('$t=$', t)], tipp: 'Das Skalarprodukt muss null sein.', loesung: R`$${a[0] * b[0]}${vz(a[1] * b[1])}${a[2] < 0 ? '-' : '+'}${Math.abs(a[2]) === 1 ? '' : Math.abs(a[2])}t=0$, also $t=${Z(t)}$.` };
      }],
      [2, () => {
        let a, b, c; do { a = rv(); b = rv(); c = kreuz(a, b); } while (!len(c));
        return { d: { a, b, c }, text: R`Berechne $${vek(a)}\times${vek(b)}$.`, felder: [zahl('x-Koordinate:', c[0]), zahl('y-Koordinate:', c[1]), zahl('z-Koordinate:', c[2])], tipp: 'Kontrolle: Das Ergebnis muss mit beiden Vektoren das Skalarprodukt 0 haben.', loesung: R`$${vek(c)}$` };
      }],
      [2, () => {
        let A, u, v, c; do { A = [z(-3, 3), z(-3, 3), z(-3, 3)]; u = rv(3); v = rv(3); c = kreuz(u, v); } while (!len(c));
        const F = len(c) / 2;
        return { d: { u, v, F }, text: R`Berechne den Flächeninhalt des Dreiecks mit $A${pt(...A)}$, $B${pt(...pl(A, u))}$ und $C${pt(...pl(A, v))}$. Runde auf zwei Nachkommastellen.`, felder: [zahl('$F=$', F, { nach: 'FE' })], tipp: R`$F=\frac12|\overrightarrow{AB}\times\overrightarrow{AC}|$`, loesung: R`$\overrightarrow{AB}\times\overrightarrow{AC}=${vek(c)}$, $F=\frac12\sqrt{${dot(c, c)}}\approx${D(F, 2)}$.` };
      }, 'cas'],
    ],
  };

  const ebene = {
    id: 'ebene', name: 'Geraden, Ebenen, Abstände', bereich: 'spaeter', gewicht: 1, gebiet: 'Geometrie',
    merk: [
      R`Normalenvektor aus der Parameterform: $\vec n=\vec u\times\vec v$. Koordinatenform: $n_1x+n_2y+n_3z=d$.`,
      R`Hessesche Normalform: $d(P;E)=\frac{|n_1p_1+n_2p_2+n_3p_3-d|}{|\vec n|}$.`,
      R`Zwei Geraden: Richtungsvektoren parallel? Ja: identisch oder echt parallel. Nein: schneidend oder windschief.`,
    ],
    gen: [
      [2, () => {
        const art = z(0, 3); let u, v, S, A, B, n;
        do { u = rv(3); v = rv(3); n = kreuz(u, v); } while (!len(n));
        S = [z(-3, 3), z(-3, 3), z(-3, 3)];
        if (art === 0) { v = u.map(x => -2 * x); A = S; B = pl(S, u, 3); }
        else if (art === 1) { A = S; B = pl(S, n.map(Math.sign)); v = u.map(x => -2 * x); if (!len(kreuz(pl(B, A, -1), u))) B = pl(B, [u[1], -u[0], 1]); }
        else if (art === 2) { A = pl(S, u, w([1, -1, 2])); B = pl(S, v, w([1, -1])); }
        else { A = S; B = pl(pl(S, u), n.map(Math.sign)); }
        return { d: { A, u, B, v, art }, text: R`Wie liegen die Geraden $g:\vec x=${vek(A)}+r${vek(u)}$ und $h:\vec x=${vek(B)}+s${vek(v)}$ zueinander?`, felder: [fest('', ['identisch', 'echt parallel', 'schneiden sich in einem Punkt', 'windschief'], art)], tipp: 'Zuerst prüfen, ob die Richtungsvektoren Vielfache voneinander sind.', loesung: ['Die Richtungsvektoren sind Vielfache voneinander und der Stützpunkt von h liegt auf g: identisch.', 'Die Richtungsvektoren sind Vielfache voneinander, der Stützpunkt von h liegt aber nicht auf g: echt parallel.', R`Die Richtungsvektoren sind nicht parallel, und das Gleichungssystem hat genau eine Lösung: Schnittpunkt $S${pt(...S)}$.`, 'Die Richtungsvektoren sind nicht parallel, und das Gleichungssystem hat keine Lösung: windschief.'][art] };
      }],
      [2, () => {
        const S = [z(-3, 3), z(-3, 3), z(-3, 3)]; let n, u; do { n = rv(3); u = rv(3); } while (!dot(n, u));
        const r = w([1, -1, 2]), A = pl(S, u, -r);
        return { d: { S, n, u, A, d: dot(n, S) }, text: R`In welchem Punkt schneidet $g:\vec x=${vek(A)}+r${vek(u)}$ die Ebene $E:${eb(n)}=${dot(n, S)}$?`, felder: [zahl('$x=$', S[0]), zahl('$y=$', S[1]), zahl('$z=$', S[2])], tipp: 'Die Koordinaten der Geraden in die Ebenengleichung einsetzen und nach r auflösen.', loesung: R`Einsetzen liefert $r=${r}$, also $S${pt(...S)}$.` };
      }],
      [2, () => {
        let A, u, v, n; do { A = [z(-2, 3), z(-2, 3), z(-2, 3)]; u = rv(2); v = rv(2); n = kreuz(u, v); } while (!len(n));
        const d = dot(n, A);
        return {
          d: { A, u, v, n, d }, text: R`Bestimme eine Koordinatenform $ax+by+cz=d$ der Ebene $E:\vec x=${vek(A)}+r${vek(u)}+s${vek(v)}$. Vielfache sind auch richtig.`,
          felder: [zahl('$a=$', n[0]), zahl('$b=$', n[1]), zahl('$c=$', n[2]), zahl('$d=$', d)],
          pruef: k => { const m = [...n, d], i = n.findIndex(x => x), f = k[i] / m[i]; return Math.abs(f) > 1e-9 && m.every((x, j) => Math.abs(k[j] - f * x) < 1e-6 * (1 + Math.abs(f * x))); },
          tipp: 'Normalenvektor mit dem Vektorprodukt berechnen, dann den Stützpunkt einsetzen.', loesung: R`$\vec n=${vek(n)}$, $d=${d}$, also $${eb(n)}=${d}$.`,
        };
      }],
      [2, () => {
        const [n, l] = quad(), P = [z(-4, 4), z(-4, 4), z(-4, 4)], k = z(1, 6), d = dot(n, P) - w([1, -1]) * k * l;
        return { d: { n, P, d, k }, text: R`Berechne den Abstand des Punktes $P${pt(...P)}$ von der Ebene $E:${eb(n)}=${d}$.`, felder: [zahl('Abstand:', k, { nach: 'LE' })], tipp: R`Hessesche Normalform, $|\vec n|=${l}$.`, loesung: R`$\frac{|${dot(n, P)}-${kl(d)}|}{${l}}=\frac{${k * l}}{${l}}=${k}$` };
      }],
      [3, () => {
        const A = [z(-3, 3), z(-3, 3), z(-3, 3)]; let u, q; do { u = rv(3); q = rv(3); } while (!len(kreuz(u, q)));
        const P = pl(A, q), a = len(kreuz(q, u)) / len(u);
        return { d: { A, u, P, a }, text: R`Berechne den Abstand des Punktes $P${pt(...P)}$ von der Geraden $g:\vec x=${vek(A)}+r${vek(u)}$. Runde auf zwei Nachkommastellen.`, felder: [zahl('Abstand:', a, { nach: 'LE' })], tipp: R`$d=\frac{|\overrightarrow{AP}\times\vec u|}{|\vec u|}$`, loesung: R`$\overrightarrow{AP}\times\vec u=${vek(kreuz(q, u))}$, $d=\frac{\sqrt{${dot(kreuz(q, u), kreuz(q, u))}}}{\sqrt{${dot(u, u)}}}\approx${D(a, 2)}$.` };
      }, 'cas'],
    ],
  };

  const binom = (n, p, k) => { let r = 1; for (let i = 0; i < k; i++) r *= (n - i) / (i + 1) * p; return r * (1 - p) ** (n - k); };
  const SIG = [[100, 0.5, 5], [100, 0.2, 4], [100, 0.1, 3], [400, 0.5, 10], [400, 0.2, 8], [400, 0.1, 6], [900, 0.1, 9], [900, 0.5, 15], [600, 0.4, 12], [225, 0.2, 6], [150, 0.4, 6], [192, 0.25, 6], [1200, 0.25, 15]];

  const bin = {
    id: 'bin', name: 'Binomialverteilung und 2σ-Regel', bereich: 'spaeter', gewicht: 1, gebiet: 'Stochastik',
    merk: [
      R`$P(X=k)=\binom nk p^k(1-p)^{n-k}$, $\mu=np$, $\sigma=\sqrt{np(1-p)}$.`,
      R`95-%-Prognoseintervall für die absolute Häufigkeit: $[\mu-2\sigma;\mu+2\sigma]$.`,
      R`95-%-Konfidenzintervall aus der relativen Häufigkeit $h$ (Näherung): $h\pm2\sqrt{\frac{h(1-h)}{n}}$.`,
      R`Stichprobenumfang für eine Intervalllänge von höchstens $\ell$, ungünstigster Fall $h=0{,}5$: $n\ge\frac{4}{\ell^2}$.`,
    ],
    gen: [
      [1, () => {
        const [n, p, s] = w(SIG);
        return { d: { n, p, s }, text: R`$X$ ist binomialverteilt mit $n=${n}$ und $p=${D(p)}$. Berechne Erwartungswert und Standardabweichung.`, felder: [zahl(R`$\mu=$`, n * p), zahl(R`$\sigma=$`, s)], tipp: R`$\mu=np$ und $\sigma=\sqrt{np(1-p)}$`, loesung: R`$\mu=${D(n * p)}$, $\sigma=\sqrt{${D(n * p * (1 - p))}}=${s}$.` };
      }],
      [2, () => {
        const n = z(4, 10), p = w([0.1, 0.2, 0.3, 0.4]), k = z(1, 3), v = binom(n, p, k);
        return { d: { n, p, k, v }, text: R`$X$ ist binomialverteilt mit $n=${n}$ und $p=${D(p)}$. Berechne $P(X=${k})$ auf drei Nachkommastellen.`, felder: [zahl('$P=$', v, { tol: 0.0006 })], tipp: 'Formel von Bernoulli.', loesung: R`$\binom{${n}}{${k}}\cdot${D(p)}^{${k}}\cdot${D(1 - p)}^{${n - k}}\approx${D(v, 4)}$` };
      }, 'cas'],
      [3, () => {
        const p = w([0.05, 0.1, 0.15, 0.2, 0.25, 0.3]), s = w([0.9, 0.95, 0.99]), n = Math.ceil(Math.log(1 - s) / Math.log(1 - p));
        return { d: { p, s, n }, text: R`Wie oft muss man ein Zufallsexperiment mit Trefferwahrscheinlichkeit $p=${D(p)}$ mindestens durchführen, um mit mindestens ${Math.round(s * 100)} % Wahrscheinlichkeit mindestens einen Treffer zu erzielen?`, felder: [zahl('$n=$', n)], tipp: R`Gegenereignis: $1-${D(1 - p)}^n\ge${D(s)}$.`, loesung: R`$${D(1 - p)}^n\le${D(1 - s)}$, also $n\ge\frac{\ln${D(1 - s)}}{\ln${D(1 - p)}}\approx${D(Math.log(1 - s) / Math.log(1 - p), 2)}$, aufgerundet ${n}.` };
      }, 'cas'],
      [2, () => {
        const [n, p, s] = w(SIG), m = n * p;
        return { d: { n, p, s }, text: R`Eine Münze oder ein Glücksrad trifft mit $p=${D(p)}$. Bestimme mit der 2σ-Regel das 95-%-Prognoseintervall für die Anzahl der Treffer bei $n=${n}$ Versuchen.`, felder: [zahl('von', m - 2 * s), zahl('bis', m + 2 * s)], tipp: R`$\mu\pm2\sigma$`, loesung: R`$\mu=${D(m)}$, $\sigma=${s}$, also $[${D(m - 2 * s)};${D(m + 2 * s)}]$.` };
      }],
      [3, () => {
        const n = w([200, 400, 500, 1000]), h = w([0.1, 0.2, 0.3, 0.4, 0.45, 0.6]), r = 2 * Math.sqrt(h * (1 - h) / n);
        return { d: { n, h, r }, text: R`Bei einer Umfrage unter ${n} Personen antworten ${Math.round(n * h)} mit „Ja“. Bestimme mit der 2σ-Regel (Näherung mit $h$ unter der Wurzel) das 95-%-Konfidenzintervall für den Anteil $p$, auf drei Nachkommastellen.`, felder: [zahl('von', h - r, { tol: 0.0011 }), zahl('bis', h + r, { tol: 0.0011 })], tipp: R`$h=${D(h)}$, dann $h\pm2\sqrt{\frac{h(1-h)}{n}}$.`, loesung: R`$${D(h)}\pm2\sqrt{\frac{${D(h)}\cdot${D(1 - h)}}{${n}}}$, also etwa $[${D(h - r)};${D(h + r)}]$.` };
      }, 'cas'],
    ],
  };

  function phi(x) { // Verteilungsfunktion der Standardnormalverteilung über die Reihe, genau genug für |x| < 6
    let s = x, t = x;
    for (let i = 1; i < 200; i++) { t *= x * x / (2 * i + 1); s += t; }
    return 0.5 + s * Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  }
  const norm = {
    id: 'norm', name: 'Normalverteilung', bereich: 'spaeter', gewicht: 1, gebiet: 'Stochastik',
    merk: [
      R`Die Glockenkurve hat ihren Hochpunkt bei $\mu$ und die Wendestellen bei $\mu\pm\sigma$.`,
      R`σ-Regeln: etwa 68,3 % der Werte in $[\mu-\sigma;\mu+\sigma]$, 95,4 % in $[\mu-2\sigma;\mu+2\sigma]$, 99,7 % in $[\mu-3\sigma;\mu+3\sigma]$.`,
      R`Wahrscheinlichkeiten sind Flächen unter der Dichte. Für einen einzelnen Wert gilt $P(X=a)=0$.`,
    ],
    gen: [
      [1, () => {
        const m = z(20, 200), s = z(2, 15);
        return { d: { m, s }, text: R`Die Dichtefunktion einer normalverteilten Größe hat ihre Wendestellen bei $x=${m - s}$ und $x=${m + s}$. Gib die Kenngrößen an.`, felder: [zahl(R`$\mu=$`, m), zahl(R`$\sigma=$`, s)], tipp: 'Der Erwartungswert liegt genau in der Mitte.', loesung: R`Die Wendestellen sind $\mu\pm\sigma$, also $\mu=${m}$ und $\sigma=${s}$.` };
      }],
      [1, () => {
        const m = w([500, 250, 100, 180]), s = w([4, 5, 8, 10]), k = z(1, 3), v = [68.3, 95.4, 99.7][k - 1];
        return { d: { k, v }, text: R`Eine Größe ist normalverteilt mit $\mu=${m}$ und $\sigma=${s}$. Wie viel Prozent der Werte liegen ungefähr zwischen ${m - k * s} und ${m + k * s}?`, felder: [zahl('Anteil:', v, { nach: '%', tol: 0.55 })], tipp: 'Wie viele Standardabweichungen sind die Grenzen vom Erwartungswert entfernt?', loesung: R`Das ist das Intervall $\mu\pm${k === 1 ? '' : k}\sigma$, also etwa ${Mathe.de(v)} %.` };
      }],
      [2, () => {
        const m = w([500, 250, 1000]), s = w([4, 5, 8, 10]), t = w([-1.5, -0.5, 0.5, 1.25, 1.5, 2]), b = m + t * s, p = phi(t);
        return { d: { t, p }, text: R`Das Gewicht von Packungen ist normalverteilt mit $\mu=${m}$ g und $\sigma=${s}$ g. Mit welcher Wahrscheinlichkeit wiegt eine Packung höchstens ${Mathe.de(b)} g? Runde auf drei Nachkommastellen.`, felder: [zahl('$P=$', p, { tol: 0.0011 })], tipp: 'CAS: kumulierte Normalverteilung von −∞ bis zur Grenze.', loesung: R`$P(X\le${D(b)})\approx${D(p, 4)}$. Die Grenze liegt ${Mathe.de(Math.abs(t), 2)} Standardabweichungen ${t < 0 ? 'unter' : 'über'} $\mu$.` };
      }, 'cas'],
    ],
  };

  const themen = [nst, sym, rate, mono, krit, tang, rek, regeln, schar, extr, ewachs, int, vekt, ebene, bin, norm];

  /* ---------- Aufgabe ziehen ---------- */
  let zuletzt = [];
  function neu(auswahl) { // auswahl: Liste von [Thema, Generator]
    const frisch = auswahl.filter(([, g]) => !zuletzt.includes(g));
    const [t, g] = w(frisch.length ? frisch : auswahl);
    zuletzt = [g, ...zuletzt].slice(0, Math.min(6, Math.floor(auswahl.length / 2)));
    return { ...g[1](), thema: t, stufe: g[0], cas: g[2] === 'cas', rot: g[2] === 'rot', punkte: [9, 15, 21][g[0] - 1] };
  }
  const alle = (filter = () => true) => themen.flatMap(t => t.gen.map(g => [t, g])).filter(([t, g]) => filter(t, g));

  /* ---------- Antworten prüfen: null = noch keine lesbare Eingabe ---------- */
  function pruefeFeld(f, s) {
    if (f.typ === 'wahl') { if (s === '' || s === null || s === undefined) throw new Error('Wähl noch eine Antwort aus.'); return Number(s) === f.ist; }
    if (f.typ === 'zahl') return Math.abs(Mathe.zahl(s) - f.ist) <= (f.tol ?? (Number.isInteger(f.ist) ? 1e-6 : 0.0051));
    if (f.typ === 'liste') {
      const l = Mathe.liste(s).sort((a, b) => a - b).filter((x, i, m) => !i || x - m[i - 1] > 1e-6), ist = [...f.ist].sort((a, b) => a - b);
      return l.length === ist.length && l.every((x, i) => Math.abs(x - ist[i]) <= 0.0051);
    }
    const v = f.var || 'x', a = Mathe.lies(Mathe.vorne(s), f.vars || [v]);
    if (f.pruef) return f.pruef(a);
    if (f.vars) { // Schar: für mehrere Werte des Parameters vergleichen
      const ist = Mathe.lies(f.ist, f.vars), p = f.vars[1];
      return [0.7, 2.3, -1.4].every(q => Mathe.gleich(Mathe.setze(a, { [p]: q }), Mathe.setze(ist, { [p]: q }), v));
    }
    if (f.ohneKlammer && /\(/.test(s)) throw new Error('Multipliziere die Klammer noch aus.');
    const ist = Mathe.lies(f.ist, [v]);
    if (f.typ === 'ableitung') return Mathe.gleich(a, Mathe.ableiten(ist, v), v);
    if (f.typ === 'stamm') return Mathe.gleich(Mathe.ableiten(a, v), ist, v);
    return Mathe.gleich(a, ist, v);
  }

  return { themen, neu, alle, pruefeFeld, poly, js, Z, pt, z, nz, w, misch, phi };
})();
