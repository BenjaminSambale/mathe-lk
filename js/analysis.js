'use strict';
/* Analysis nach der Kurvendiskussion: Sinus, e-Funktion, Wachstum, Integral. Aufbau der Themen wie in aufgaben.js */
(() => {
  const { R, Z, D, z, nz, w, zwei, poly, js, vz, kl, xm, pt, zahl, term, liste, wahl, fest, UNENDL, GRAD, pm } = Aufgaben.h;
  const E = R`\mathrm{e}`;
  const ex = k => k === 1 ? 'x' : k === -1 ? '-x' : Z(k) + 'x';                   // Exponent kx
  const eh = n => n === 0 ? '' : n === 1 ? E : `${E}^{${Z(n)}}`;                    // e^n, für n = 0 leer
  const piT = q => q === 0 ? '0' : (q === 1 ? '' : Z(q)) + '\\pi ';                // Vielfaches von π
  const lin = (m, n, v = 'x') => poly([[m, 1], [n, 0]], v);
  const bx = b => b === 1 ? 'x' : Z(b) + 'x';
  const kg = s => /[+-]/.test(s) ? `(${s})` : s;                                    // Klammer nur bei Summen
  const F3 = { tol: 0.0011 };

  const trig = {
    id: 'trig', name: 'Sinus und Kosinus', gewicht: 1,
    stolper: 'Bei Funktionen steht das CAS auf Bogenmaß, bei Winkeln auf Grad. Ja, das nervt.',
    merk: [
      R`$(\sin x)'=\cos x$, $(\cos x)'=-\sin x$. Nach vier Ableitungen ist man wieder am Anfang.`,
      R`$f(x)=a\sin(b(x-c))+d$: Ausschlag $|a|$, Periode $\frac{2\pi}{b}$ (für $b>0$), Verschiebung nach rechts um $c$, Mittellinie $y=d$.`,
      R`Der Graph steigt am stärksten dort, wo er die Mittellinie schneidet.`,
      R`Beim Ableiten und beim Zeichnen gehört $x$ ins Bogenmaß: 180° entsprechen $\pi$.`,
    ],
    gen: [
      [1, () => {
        const a = w([2, 3, 4, 0.5, 1.5]) * w([1, -1]), b = w([1, 2, 3, 4, 0.5]), d = z(-4, 4), fn = w(['sin', 'cos']), A = Math.abs(a);
        return {
          d: { a, b, d },
          text: R`Bestimme Periode und Wertebereich von $f(x)=${poly([[a, `\\${fn}(${bx(b)})`], [d, 0]])}$.`,
          felder: [zahl('Periode:', 2 * Math.PI / b), zahl('kleinster Funktionswert:', d - A), zahl('größter Funktionswert:', d + A)],
          tipp: R`Periode: $2\pi$ geteilt durch den Faktor vor $x$. Eingabe zum Beispiel als 2pi/3.`,
          loesung: R`Periode $${piT(2 / b)}$. Mittellinie $y=${d}$, Ausschlag $${Z(A)}$, also $[${Z(d - A)};${Z(d + A)}]$. Das Vorzeichen vor dem ${fn === 'sin' ? 'Sinus' : 'Kosinus'} spielt für den Wertebereich keine Rolle.`,
        };
      }],
      [1, () => {
        const s = z(0, 1), k = z(2, 11), O = [R`$\sin(x)$`, R`$\cos(x)$`, R`$-\sin(x)$`, R`$-\cos(x)$`];
        return {
          d: { s, k },
          text: R`Gegeben ist $f(x)=${s ? R`\cos(x)` : R`\sin(x)`}$. Wie lautet die ${k}. Ableitung?`,
          felder: [fest('', O, (s + k) % 4)],
          tipp: 'Alle vier Ableitungen wiederholt sich das Spiel. Rechne mit dem Rest beim Teilen durch 4.',
          loesung: R`$\sin\to\cos\to-\sin\to-\cos\to\sin$. ${k} lässt beim Teilen durch 4 den Rest ${k % 4}, also ${k % 4 ? `${k % 4} Schritt${k % 4 > 1 ? 'e' : ''} weiter` : 'wieder am Anfang'}: ${O[(s + k) % 4]}.`,
        };
      }],
      [2, () => {
        const s = z(0, 1), m = w([0, 0.5, -0.5, 1, -1]);
        const q = s ? { 0: [0, 1, 2], 0.5: [7 / 6, 11 / 6], '-0.5': [1 / 6, 5 / 6], 1: [1.5], '-1': [0.5] }[m] : { 0: [0.5, 1.5], 0.5: [1 / 3, 5 / 3], '-0.5': [2 / 3, 4 / 3], 1: [0, 2], '-1': [1] }[m];
        return {
          d: { s, m, l: q.map(x => x * Math.PI) },
          text: R`An welchen Stellen im Intervall $[0;2\pi]$ hat der Graph von $f(x)=${s ? R`\cos(x)` : R`\sin(x)`}$ den Anstieg $${Z(m)}$?`,
          felder: [liste('$x=$', q.map(x => x * Math.PI))],
          tipp: R`Löse $${s ? R`-\sin(x)` : R`\cos(x)`}=${Z(m)}$ und such am Einheitskreis alle Lösungen. Eingabe zum Beispiel: pi/3; 5pi/3.`,
          loesung: R`$f'(x)=${s ? R`-\sin(x)` : R`\cos(x)`}=${Z(m)}$ für ${q.map(x => `$x=${piT(x)}$`).join(', ')}.`,
        };
      }],
      [2, () => {
        const a = w([1, 2, 3, -2, 4]), b = w([1, 2, 3]);
        const [f, x, m, n, l] = w([
          [`\\sin(${bx(b)})`, 0, a * b, 0, R`f'(0)=${Z(a)}\cdot${b}\cdot\cos(0)=${a * b}`],
          [R`\sin(x)`, 1, -a, a, R`f'(\pi)=${Z(a)}\cdot\cos(\pi)=${-a}`],
          [R`\cos(x)`, 0.5, -a, a / 2, R`f'\left(\frac{\pi}{2}\right)=${Z(-a)}\cdot\sin\left(\frac{\pi}{2}\right)=${-a}`],
        ]);
        return {
          d: { a, m, n: n * Math.PI, x: x * Math.PI },
          text: R`Bestimme die Tangente $y=mx+n$ an den Graphen von $f(x)=${poly([[a, f]])}$ an der Stelle $x_0=${piT(x)}$.`,
          felder: [zahl('$m=$', m), zahl('$n=$', n * Math.PI)],
          tipp: R`Der Funktionswert an dieser Stelle ist 0. Eingabe zum Beispiel als 3pi/2.`,
          loesung: R`$${l}$. Der Punkt ist $(${piT(x)}\,|\,0)$, also $0=${kl(m)}\cdot${x ? piT(x) : 0}+n$ und $n=${piT(n)}$.`,
        };
      }],
      [2, () => {
        const T = w([2, 4]), a = z(1, 4), d = z(-1, 2), b = 2 * Math.PI / T;
        return {
          d: { T, a, d },
          text: R`Abgebildet ist der Graph einer Funktion $f(x)=a\sin(bx)+d$ mit $a>0$ und $b>0$. Lies die Parameter ab.`,
          bild: { f: x => a * Math.sin(b * x) + d, name: 'f', farbe: '--f0', sicht: [-0.6, 6.4, Math.min(-1, d - a) - 0.7, d + a + 0.9], frei: true },
          felder: [zahl('$a=$', a), zahl('$b=$', b), zahl('$d=$', d)],
          tipp: R`$d$ ist die Mittellinie zwischen höchstem und tiefstem Wert. Lies die Periode $T$ ab, dann ist $b=\frac{2\pi}{T}$.`,
          loesung: R`Werte zwischen ${d - a} und ${d + a}: Mittellinie $d=${d}$, Ausschlag $a=${a}$. Periode $T=${T}$, also $b=\frac{2\pi}{${T}}=${piT(2 / T)}$.`,
        };
      }],
      [2, () => {
        const r = z(15, 30), H = r + z(2, 5), T = w([4, 5, 6, 8, 10]), v = r * 2 * Math.PI / T;
        return {
          d: { r, H, T },
          text: R`Riesenrad auf dem Erfurter Domplatz: Die Höhe einer Gondel (in m) nach $t$ Minuten ist $h(t)=${H}-${r}\cos\left(\frac{2\pi}{${T}}t\right)$. Runde auf zwei Nachkommastellen.`,
          felder: [zahl('größte Höhe:', H + r, { nach: 'm' }), zahl('stärkster Anstieg zuerst bei $t=$', T / 4, { nach: 'min' }), zahl('dort steigt die Gondel mit', v, { nach: 'm/min', tol: 0.011 })],
          tipp: R`Der Kosinus liegt zwischen $-1$ und $1$. Am schnellsten geht es nach oben, wenn die Gondel auf Höhe der Nabe ist, also nach einer Viertelrunde.`,
          loesung: R`Größte Höhe $${H}+${r}=${H + r}$ m. $h'(t)=${r}\cdot\frac{2\pi}{${T}}\sin\left(\frac{2\pi}{${T}}t\right)$ ist maximal, wenn der Sinus 1 ist: $t=\frac{${T}}{4}=${D(T / 4)}$. Dort ist $h'=\frac{${2 * r}\pi}{${T}}\approx${D(v, 2)}$ m/min.`,
        };
      }, 'cas'],
      [1, () => {
        const a = z(2, 6), b = z(2, 6);
        return {
          text: R`Ableitung von $f(x)=${a}\sin(x)+${b}\cos(x)$: In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`$(\sin(x))'=\cos(x)$`, R`$(\cos(x))'=\sin(x)$`, R`$f'(x)=${a}\cos(x)+${b}\sin(x)$`],
          falsch: 1,
          loesung: R`$(\cos(x))'=-\sin(x)$. Der Kosinus startet bei 1 und fällt, seine Ableitung muss rechts von 0 also negativ sein. Richtig: $f'(x)=${a}\cos(x)-${b}\sin(x)$.`,
        };
      }, 'rot'],
      [1, () => {
        const a = z(2, 5), v = Math.cos(Math.PI * Math.PI / 180);
        return {
          text: R`Anstieg von $f(x)=${a}\sin(x)$ an der Stelle $\pi$: In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`$f'(x)=${a}\cos(x)$`, R`$f'(\pi)=${a}\cdot\cos(\pi)$`, R`Laut CAS ist $\cos(\pi)\approx${D(v, 4)}$.`, R`$f'(\pi)\approx${D(a * v, 2)}$`],
          falsch: 2,
          loesung: R`Das CAS steht auf Grad und hat $\cos(3{,}14°)$ berechnet. Im Bogenmaß ist $\cos(\pi)=-1$, also $f'(\pi)=-${a}$. Funktionen brauchen Bogenmaß, nur Winkel in Grad brauchen Grad.`,
        };
      }, 'rot'],
    ],
  };

  const ewachs = {
    id: 'ewachs', name: 'e-Funktion und Logarithmus', gewicht: 2,
    stolper: 'Der Exponent bleibt beim Ableiten stehen: aus e hoch 2x wird 2·e hoch 2x.',
    merk: [
      R`$(${E}^{kx})'=k\,${E}^{kx}$ und $(\ln x)'=\frac1x$ für $x>0$.`,
      R`$\ln$ ist die Umkehrfunktion von $${E}^x$: $\ln(${E}^x)=x$ und $${E}^{\ln x}=x$. $\ln(x)$ gibt es nur für $x>0$.`,
      R`$\ln(ab)=\ln a+\ln b$, $\ln\frac ab=\ln a-\ln b$, $\ln(a^r)=r\ln a$. Für $\ln(a+b)$ gibt es keine Regel.`,
      R`$${E}^x$ wird nie null. Beim Lösen von $f'(x)=0$ zählt deshalb nur der andere Faktor.`,
      R`Im Unendlichen gewinnt die e-Funktion gegen jede Potenz: $x^n\,${E}^{-x}\to0$ für $x\to+\infty$.`,
    ],
    gen: [
      [1, () => {
        const a = nz(-5, 5), k = w([2, 3, -1, -2, 0.5, 4]), b = nz(-4, 4), n = z(1, 3), f = `(${a})*e^((${k})*x)+(${b})*x^${n}`;
        return { d: { f }, text: R`Leite ab: $f(x)=${poly([[a, `${E}^{${ex(k)}}`], [b, n]])}$`, felder: [{ typ: 'ableitung', vor: "$f'(x)=$", ist: f }], tipp: 'Die innere Ableitung kommt als Faktor nach vorn, der Exponent bleibt.', loesung: R`$f'(x)=${poly([[a * k, `${E}^{${ex(k)}}`], [b * n, n - 1]])}$` };
      }],
      [2, () => {
        const a = nz(-4, 4), k = w([2, 3, -1, -2]), e = ex(k);
        const [f, t, l] = w([
          [`(x+(${a}))*e^(${k}*x)`, R`(${xm(-a)})\cdot${E}^{${e}}`, R`(${poly([[k, 1], [1 + a * k, 0]])})\cdot${E}^{${e}}`],
          [`x^2*e^(${k}*x)`, R`x^2\cdot${E}^{${e}}`, R`(${poly([[k, 2], [2, 1]])})\cdot${E}^{${e}}`],
          ['x^2*ln(x)', R`x^2\cdot\ln(x)`, R`2x\ln(x)+x`],
          [`x*ln(x)+(${a})*x`, R`x\cdot\ln(x)${pm(a, 'x')}`, R`\ln(x)${pm(1 + a) === '+0' ? '' : pm(1 + a)}`],
        ]);
        return { d: { f }, text: R`Leite ab: $f(x)=${t}$`, felder: [{ typ: 'ableitung', vor: "$f'(x)=$", ist: f }], tipp: 'Produktregel, bei der e-Funktion zusätzlich die Kettenregel.', loesung: R`$f'(x)=${l}$` };
      }],
      [1, () => {
        const a = z(2, 6), m = w([2, 3, 5, 7, 10]), k = w([1, 2, 3, 0.5, -1, -2]);
        return {
          d: { a, m, k },
          text: R`Löse die Gleichung $${a}\,${E}^{${ex(k)}}=${a * m}$.`,
          felder: [zahl('$x=$', Math.log(m) / k)],
          tipp: R`Erst durch ${a} teilen, dann logarithmieren. Eingaben wie ln(3)/2 sind erlaubt.`,
          loesung: R`$${E}^{${ex(k)}}=${m}$, also $${ex(k)}=\ln ${m}$ und $x=${k === 1 ? R`\ln ${m}` : k === -1 ? R`-\ln ${m}` : k === 0.5 ? R`2\ln ${m}` : R`${k < 0 ? '-' : ''}\frac{\ln ${m}}{${Math.abs(k)}}`}\approx${D(Math.log(m) / k, 2)}$.`,
        };
      }],
      [1, () => {
        const n = z(2, 7), a = z(2, 9), [p, q] = w([[2, 3], [2, 5], [4, 3], [6, 2], [5, 4]]);
        const [t, v, l] = w([
          [R`\ln\left(${E}^{${n}}\right)`, n, R`$\ln$ und die e-Funktion heben sich auf.`],
          [R`${E}^{\ln ${a}}`, a, R`$\ln$ und die e-Funktion heben sich auf.`],
          [R`${E}^{2\ln ${a}}`, a * a, R`$2\ln ${a}=\ln(${a}^2)=\ln ${a * a}$`],
          [R`${E}^{-\ln ${a}}`, 1 / a, R`$-\ln ${a}=\ln\frac{1}{${a}}$`],
          [R`\ln\left(\frac{1}{${E}^{${n}}}\right)`, -n, R`$\frac{1}{${E}^{${n}}}=${E}^{-${n}}$`],
          [R`\ln\left(\sqrt{${E}}\right)`, 0.5, R`$\sqrt{${E}}=${E}^{\frac12}$`],
          [R`\ln(1)`, 0, R`$${E}^0=1$`],
          [R`${E}^{\ln ${p}+\ln ${q}}`, p * q, R`$\ln ${p}+\ln ${q}=\ln(${p}\cdot${q})$`],
          [R`\ln(${p}\,${E})-\ln ${p}`, 1, R`$\ln(${p}\,${E})=\ln ${p}+1$`],
        ]);
        return { d: { t, v }, text: R`Vereinfache ohne Rechner: $${t}$`, felder: [zahl('$=$', v)], tipp: 'Der Logarithmus fragt: e hoch was ergibt das?', loesung: l + R`, also ergibt sich $${Z(v)}$.` };
      }],
      [2, () => {
        const k = w([1, -1, 2, -2]), n = z(1, 3), a = nz(-3, 3), c = n === 1 ? 0 : z(-4, 4), p = [[a, n], [c, 0]], S = (v) => v > 0 ? 2 : 0;
        const plus = k > 0 ? S(a) : 1, minus = k < 0 ? S(n % 2 ? -a : a) : 1;
        return {
          d: { p, k },
          text: R`Bestimme das Verhalten von $f(x)=${kg(poly(p))}\cdot${E}^{${ex(k)}}$ im Unendlichen.`,
          felder: [fest(R`$x\to+\infty$: $f(x)\to$`, UNENDL, plus), fest(R`$x\to-\infty$: $f(x)\to$`, UNENDL, minus)],
          tipp: 'Auf der Seite, auf der die e-Funktion gegen 0 geht, gewinnt sie gegen jede Potenz.',
          loesung: R`Für $x\to${k > 0 ? '-' : '+'}\infty$ geht $${E}^{${ex(k)}}$ gegen 0 und zieht das Produkt mit: Grenzwert 0. Für $x\to${k > 0 ? '+' : '-'}\infty$ wächst $${E}^{${ex(k)}}$, das Vorzeichen kommt vom Faktor $${poly(p)}$: Grenzwert $${(k > 0 ? plus : minus) === 2 ? '+' : '-'}\infty$.`,
        };
      }],
      [2, () => {
        const k = w([1, -1, 2]), a = z(-2, 2), s = w([1, -1]), x = a - 1 / k, y = -s / k * Math.exp(k * a - 1), T = s * k > 0;
        return {
          d: { k, a, s, x, y },
          text: R`Bestimme den Extrempunkt des Graphen von $f(x)=${s < 0 ? '-' : ''}${a ? `(${xm(a)})` : 'x'}\cdot${E}^{${ex(k)}}$.`,
          felder: [zahl('$x_E=$', x), zahl('$y_E=$', y), fest('Art:', ['Hochpunkt', 'Tiefpunkt'], T ? 1 : 0)],
          tipp: R`Produktregel, dann $${E}^{${ex(k)}}$ ausklammern. Der Faktor $${E}^{${ex(k)}}$ wird nie null.`,
          loesung: R`$f'(x)=${kg(poly([[s * k, 1], [s * (1 - k * a), 0]]))}\cdot${E}^{${ex(k)}}=0$ für $x=${Z(x)}$. Dort wechselt $f'$ von $${T ? '-' : '+'}$ nach $${T ? '+' : '-'}$: ${T ? 'Tiefpunkt' : 'Hochpunkt'}. $f(${Z(x)})=${poly([[-s / k, eh(k * a - 1)]])}${k * a - 1 ? R`\approx${D(y, 2)}` : ''}$.`,
        };
      }],
      [2, () => {
        const b = z(1, 3), c = nz(-6, 6);
        return {
          d: { b, c },
          text: R`Gegeben ist $f(x)=\ln(${poly([[b, 1], [c, 0]])})$.`,
          felder: [zahl('definiert für $x>$', -c / b), zahl('Nullstelle: $x=$', (1 - c) / b)],
          tipp: R`Das Argument muss positiv sein. Und $\ln$ ist null, wenn das Argument 1 ist, nicht 0.`,
          loesung: R`$${poly([[b, 1], [c, 0]])}>0$ für $x>${Z(-c / b)}$. $f(x)=0$ bedeutet $${poly([[b, 1], [c, 0]])}=1$, also $x=${Z((1 - c) / b)}$.`,
        };
      }],
      [2, () => {
        const a = w([1, 2, 3, -1, -2]), x0 = w([1, 'e']);
        return {
          d: { a, x0 },
          text: R`Bestimme die Tangente $y=mx+n$ an den Graphen von $f(x)=${poly([[a, R`\ln(x)`]])}$ an der Stelle $x_0=${x0 === 1 ? 1 : E}$.`,
          felder: [zahl('$m=$', x0 === 1 ? a : a / Math.E), zahl('$n=$', x0 === 1 ? -a : 0)],
          tipp: R`$f'(x)=\frac{${a}}{x}$. Eingaben mit e sind erlaubt, zum Beispiel 2/e.`,
          loesung: x0 === 1 ? R`$f'(1)=${a}$, $f(1)=0$, also $0=${kl(a)}\cdot1+n$ und $n=${-a}$.` : R`$f'(${E})=${a < 0 ? '-' : ''}\frac{${Math.abs(a)}}{${E}}$ und $f(${E})=${a}$. Eingesetzt: $${a}=${a < 0 ? '-' : ''}\frac{${Math.abs(a)}}{${E}}\cdot${E}+n$, also $n=0$. Die Tangente geht durch den Ursprung.`,
        };
      }],
      [3, () => {
        const [p, q] = w([[1, 2], [2, 3], [1, 4], [3, 5], [2, 5]]);
        return {
          d: { p, q },
          text: R`Löse die Gleichung $${E}^{2x}-${p + q}\,${E}^x+${p * q}=0$.`,
          felder: [liste('$x=$', [Math.log(p), Math.log(q)])],
          tipp: R`Substituiere $z=${E}^x$. Eingaben wie ln(2) sind erlaubt.`,
          loesung: R`$z^2-${p + q}z+${p * q}=0$ hat die Lösungen $z=${p}$ und $z=${q}$, also $x=\ln ${p}${p === 1 ? '=0' : ''}$ und $x=\ln ${q}$.`,
        };
      }],
      [3, () => {
        const [t, x, y, art, l] = w([
          [R`x\cdot${E}^{-ax}`, '1/a', '1/(a*e)', 'Hochpunkt', R`$f_a'(x)=(1-ax)\,${E}^{-ax}=0$ für $x=\frac1a$. $f_a\left(\frac1a\right)=\frac1a\,${E}^{-1}=\frac{1}{a\,${E}}$.`],
          [R`(x-a)\cdot${E}^{x}`, 'a-1', '-e^(a-1)', 'Tiefpunkt', R`$f_a'(x)=(x-a+1)\,${E}^x=0$ für $x=a-1$. $f_a(a-1)=-${E}^{a-1}$.`],
          [R`(a-x)\cdot${E}^{x}`, 'a-1', 'e^(a-1)', 'Hochpunkt', R`$f_a'(x)=(a-1-x)\,${E}^x=0$ für $x=a-1$. $f_a(a-1)=${E}^{a-1}$.`],
          [R`a\,x-${E}^{x}`, 'ln(a)', 'a*ln(a)-a', 'Hochpunkt', R`$f_a'(x)=a-${E}^x=0$ für $x=\ln a$. $f_a(\ln a)=a\ln a-a$.`],
        ]);
        return {
          d: { schar: t, art },
          text: R`Bestimme den ${art} der Graphen von $f_a(x)=${t}$ mit $a>0$ in Abhängigkeit von $a$.`,
          felder: [term('$x_E=$', x, { var: 'a' }), term('$y_E=$', y, { var: 'a' })],
          tipp: 'a ist beim Ableiten eine Zahl. Die e-Funktion wird nie null.',
          loesung: l,
        };
      }],
      [1, () => {
        const k = z(2, 5);
        return {
          text: R`Ableitung von $f(x)=${E}^{${k}x}$: In welcher Zeile steckt der erste Fehler?`,
          zeilen: ['Der Exponent kommt als Faktor nach vorn, dann wird er um 1 kleiner.', R`$f'(x)=${k}x\cdot${E}^{${k}x-1}$`],
          falsch: 0,
          loesung: R`Das ist die Potenzregel, und die gilt nur, wenn $x$ <b>unten</b> steht. Hier steht $x$ im Exponenten: Kettenregel, also $f'(x)=${k}\,${E}^{${k}x}$.`,
        };
      }, 'rot'],
      [2, () => {
        const p = z(3, 6), c = p * (p - 1); // für p = 2 käme auf dem falschen Weg zufällig das Richtige heraus
        return {
          text: R`Löse $${E}^{2x}-${E}^x=${c}$. In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`Auf beiden Seiten logarithmieren: $2x-x=\ln ${c}$`, R`$x=\ln ${c}$`, R`$x\approx${D(Math.log(c), 2)}$`],
          falsch: 0,
          loesung: R`Der Logarithmus einer Differenz ist nicht die Differenz der Logarithmen. Richtig: $z=${E}^x$ substituieren, $z^2-z-${c}=0$ hat die Lösungen $z=${p}$ und $z=-${p - 1}$. Nur $z=${p}$ ist möglich: $x=\ln ${p}\approx${D(Math.log(p), 2)}$.`,
        };
      }, 'rot'],
      [2, () => {
        const a = z(2, 5);
        return {
          text: R`Extremstellen von $f(x)=x^2\cdot${E}^{-${a}x}$: In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`$f'(x)=2x\cdot${E}^{-${a}x}+x^2\cdot(-${a})\cdot${E}^{-${a}x}$`, R`$f'(x)=(2x-${a}x^2)\cdot${E}^{-${a}x}$`, R`$2x-${a}x^2=0$ oder $${E}^{-${a}x}=0$`, R`$x_1=0$, $x_2=${Z(2 / a)}$, $x_3=0$`],
          falsch: 2,
          loesung: R`$${E}^{-${a}x}=0$ hat <b>keine</b> Lösung, die e-Funktion ist immer positiv. Es bleiben $x_1=0$ und $x_2=${Z(2 / a)}$.`,
        };
      }, 'rot'],
    ],
  };

  const wachs = {
    id: 'wachs', name: 'Wachstum und Zerfall', gewicht: 1,
    stolper: '5 % Wachstum heißt nicht k = 0,05, sondern k = ln 1,05.',
    merk: [
      R`Exponentiell: $B(t)=B_0\,${E}^{kt}=B_0\cdot a^t$ mit $k=\ln a$. Bei $p\,\%$ Zunahme ist $a=1+\frac{p}{100}$, bei Abnahme $a=1-\frac{p}{100}$.`,
      R`Verdopplungszeit $\frac{\ln2}{k}$, Halbwertszeit $\frac{\ln2}{|k|}$.`,
      R`Die Wachstumsgeschwindigkeit ist proportional zum Bestand: $B'(t)=k\cdot B(t)$.`,
      R`Begrenzt: $B(t)=S-c\,${E}^{-kt}$ nähert sich der Schranke $S$, die Abweichung $c\,${E}^{-kt}$ zerfällt exponentiell.`,
    ],
    gen: [
      [1, () => {
        const p = w([2, 3, 5, 8, 12, 20, -4, -10, -15]), B = 100 * z(2, 20), a = 1 + p / 100;
        return {
          d: { p, k: Math.log(a) },
          text: R`Ein Bestand von ${B} ${p > 0 ? 'wächst' : 'schrumpft'} jedes Jahr um ${Math.abs(p)} %. Schreib ihn als $B(t)=${B}\,${E}^{kt}$. Runde $k$ auf vier Nachkommastellen.`,
          felder: [zahl('$k=$', Math.log(a), { tol: 0.00011 })],
          tipp: R`Zuerst der Wachstumsfaktor $a$, dann $k=\ln a$.`,
          loesung: R`Wachstumsfaktor $a=${D(a)}$, also $k=\ln ${D(a)}\approx${D(Math.log(a), 4)}$. ${Math.abs(p) < 6 ? 'Bei kleinen Prozentsätzen liegt k nah am Prozentsatz, gleich ist es trotzdem nicht.' : ''}`,
        };
      }, 'cas'],
      [2, () => {
        const T = w([5, 8, 12, 20, 30]), t = w([3, 10, 15]), r = 100 * 0.5 ** (t / T);
        return {
          d: { T, t, r },
          text: R`Ein radioaktiver Stoff hat eine Halbwertszeit von ${T} Tagen. Wie viel Prozent sind nach ${t} Tagen noch vorhanden? Runde auf eine Nachkommastelle.`,
          felder: [zahl('Anteil:', r, { nach: '%', tol: 0.06 })],
          tipp: R`$k=-\frac{\ln2}{${T}}$ oder direkt $0{,}5^{t/${T}}$.`,
          loesung: R`$${E}^{-\frac{\ln2}{${T}}\cdot${t}}\approx${D(r / 100, 4)}$, also etwa ${Mathe.de(r, 1)} %.`,
        };
      }, 'cas'],
      [2, () => {
        const p = w([1.5, 2, 3, 4, 5, 7, 10]), T = Math.log(2) / Math.log(1 + p / 100);
        return {
          d: { p, T },
          text: R`Ein Sparkonto (man darf ja träumen) bringt ${Mathe.de(p)} % Zinsen im Jahr, mit Zinseszins. Nach wie vielen Jahren hat sich das Guthaben verdoppelt? Runde auf eine Nachkommastelle.`,
          felder: [zahl('$t=$', T, { nach: 'Jahre', tol: 0.06 })],
          tipp: R`Löse $${D(1 + p / 100)}^t=2$. Das Startkapital spielt keine Rolle.`,
          loesung: R`$t=\frac{\ln2}{\ln ${D(1 + p / 100)}}\approx${D(T, 1)}$. Überschlag mit der 70er-Regel: $70:${D(p)}\approx${D(70 / p, 0)}$.`,
        };
      }, 'cas'],
      [2, () => {
        const [was, eh1] = w([['Schimmel auf einem vergessenen Pausenbrot', 'mm²'], ['Aufrufe eines Katzenvideos', 'Aufrufe'], ['Bakterien in einer Petrischale', 'Bakterien'], ['Volumen eines Hefeteigs', 'cm³']]);
        const B0 = w([20, 50, 80, 200]), f = w([1.5, 2, 3, 4]), t1 = z(2, 6), t2 = t1 + z(2, 4), k = Math.log(f) / t1, B2 = B0 * Math.exp(k * t2);
        return {
          d: { B0, f, t1, t2, k, B2 },
          text: R`${was}: zu Beginn ${B0} ${eh1}, ${t1} Stunden später ${B0 * f} ${eh1}. Das Wachstum ist exponentiell: $B(t)=${B0}\,${E}^{kt}$. Runde $k$ auf vier Stellen und $B(${t2})$ auf Ganze.`,
          felder: [zahl('$k=$', k, { tol: 0.00011 }), zahl(R`$B(${t2})=$`, B2, { tol: 1 + B2 * 0.003 })],
          tipp: R`Setz $t=${t1}$ ein und löse $${E}^{${t1}k}=${D(f)}$.`,
          loesung: R`$k=\frac{\ln ${D(f)}}{${t1}}\approx${D(k, 4)}$, $B(${t2})\approx${D(B2, 0)}$.`,
        };
      }, 'cas'],
      [2, () => {
        const B0 = 100 * z(2, 9), k = w([0.02, 0.05, 0.1, 0.2, -0.1, -0.04]), m = w([2, 3, 5]), B = k > 0 ? B0 * m : B0 / 2;
        return {
          d: { B0, k, B },
          text: R`Ein Bestand entwickelt sich nach $B(t)=${B0}\,${E}^{${D(k)}t}$ ($t$ in Tagen). Wie schnell ändert er sich?`,
          felder: [zahl('zu Beginn:', B0 * k, { nach: 'pro Tag' }), zahl(`wenn der Bestand gerade ${B} beträgt:`, B * k, { nach: 'pro Tag' })],
          tipp: R`$B'(t)=k\cdot B(t)$. Den Zeitpunkt brauchst du für die zweite Frage gar nicht.`,
          loesung: R`$B'(0)=${D(k)}\cdot${B0}=${D(B0 * k)}$. Beim Bestand ${B}: $${D(k)}\cdot${B}=${D(B * k)}$. Die Änderungsrate ist immer derselbe Bruchteil des Bestands.`,
        };
      }],
      [2, () => {
        const S = 10 * z(4, 12), c = 10 * z(1, 3), k = w([0.1, 0.2, 0.05, 0.5]);
        return {
          d: { S, c, k },
          text: R`Ein Bestand wächst nach $B(t)=${S}-${c}\,${E}^{-${D(k)}t}$. Lies ab und rechne:`,
          felder: [zahl('Anfangsbestand:', S - c), zahl('Schranke:', S), zahl("$B'(0)=$", c * k)],
          tipp: R`$${E}^0=1$. Für große $t$ verschwindet der e-Term.`,
          loesung: R`$B(0)=${S}-${c}=${S - c}$. Für $t\to\infty$ geht $B(t)$ gegen ${S}. $B'(t)=${D(c * k)}\,${E}^{-${D(k)}t}$, also $B'(0)=${D(c * k)}$.`,
        };
      }],
      [3, () => {
        const U = w([18, 20, 22]), T0 = w([80, 85, 90]), k = w([0.05, 0.08, 0.1]), T1 = w([40, 50]), t = Math.log((T0 - U) / (T1 - U)) / k;
        return {
          d: { U, T0, k, T1, t },
          text: R`Kaffee kühlt nach $T(t)=${U}+${T0 - U}\,${E}^{-${D(k)}t}$ ab ($t$ in min, $T$ in °C). Wann ist er auf ${T1} °C abgekühlt? Runde auf eine Nachkommastelle.`,
          felder: [zahl('$t=$', t, { nach: 'min', tol: 0.06 })],
          tipp: R`Zuerst ${U} subtrahieren, dann durch ${T0 - U} teilen, dann logarithmieren.`,
          loesung: R`$${E}^{-${D(k)}t}=\frac{${T1 - U}}{${T0 - U}}$, also $t=\frac{1}{${D(k)}}\ln\frac{${T0 - U}}{${T1 - U}}\approx${D(t, 1)}$.`,
        };
      }, 'cas'],
      [1, () => {
        const O = ['lineares Wachstum', 'exponentielles Wachstum', 'exponentieller Zerfall', 'begrenztes Wachstum'];
        const [q, i, l] = w([
          ['Eine Kerze brennt jede Stunde um 2 cm ab.', 0, 'Pro Zeiteinheit ändert sich immer derselbe Betrag, hier −2 cm.'],
          ['Jede Woche kommen 15 Euro aufs Sparschwein drauf.', 0, 'Immer derselbe Betrag pro Woche.'],
          ['Eine Bakterienkultur verdoppelt sich alle 20 Minuten.', 1, 'Immer derselbe Faktor pro Zeiteinheit, und der ist größer als 1.'],
          ['Die Miete steigt jedes Jahr um 3 %.', 1, 'Prozentuale Zunahme heißt fester Faktor 1,03.'],
          ['Ein Auto verliert jedes Jahr 15 % seines Werts.', 2, 'Fester Faktor 0,85 pro Jahr.'],
          ['Das Koffein im Blut halbiert sich etwa alle fünf Stunden.', 2, 'Fester Faktor 0,5 alle fünf Stunden.'],
          ['Eine Cola aus dem Kühlschrank erwärmt sich im Zimmer.', 3, 'Die Temperatur nähert sich der Zimmertemperatur, das ist die Schranke.'],
          ['In einer Klasse mit 24 Leuten verbreitet sich, wer mit wem zusammen ist. Irgendwann wissen es alle.', 3, 'Mehr als 24 Leute können es in der Klasse nicht wissen, das ist die Schranke.'],
        ]);
        return { text: `„${q}“ Welches Modell passt am besten?`, felder: [fest('', O, i)], tipp: 'Fester Betrag, fester Faktor oder eine Obergrenze?', loesung: O[i][0].toUpperCase() + O[i].slice(1) + '. ' + l };
      }],
      [1, () => {
        const p = w([5, 10, 20, 30]), B = 100 * z(2, 9);
        return {
          text: R`Ein Bestand von ${B} wächst pro Jahr um ${p} %. In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`Nach einem Jahr sind es $${D(1 + p / 100)}\cdot${B}=${D(B * (1 + p / 100))}$.`, R`$B(t)=B_0\,${E}^{kt}$ mit $B_0=${B}$ und $k=${D(p / 100)}$`, R`$B(1)=${B}\,${E}^{${D(p / 100)}}\approx${D(B * Math.exp(p / 100), 1)}$`],
          falsch: 1,
          loesung: R`$k=\ln ${D(1 + p / 100)}\approx${D(Math.log(1 + p / 100), 4)}$. Zeile 1 und Zeile 3 müssten dasselbe ergeben, tun es aber nicht. So eine Probe kostet nichts.`,
        };
      }, 'rot'],
      [1, () => {
        const T = w([4, 6, 8, 10]);
        return {
          text: R`Ein Wirkstoff hat eine Halbwertszeit von ${T} Stunden. Wie viel ist nach ${2 * T} Stunden noch da? In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`Nach ${T} Stunden ist die Hälfte da: 50 %.`, R`In den nächsten ${T} Stunden verschwinden wieder 50 Prozentpunkte.`, R`Nach ${2 * T} Stunden ist nichts mehr da.`],
          falsch: 1,
          loesung: R`Halbiert wird das, was noch da ist: Aus 50 % werden 25 %. Exponentieller Zerfall kommt nie ganz bei 0 an, sehr zum Ärger aller, die schon gehen wollten.`,
        };
      }, 'rot'],
    ],
  };

  const stamm = {
    id: 'stamm', name: 'Stammfunktionen', gewicht: 2,
    stolper: 'Immer die Probe machen: Deine Stammfunktion abgeleitet muss f ergeben.',
    merk: [
      R`$F$ ist Stammfunktion von $f$, wenn $F'=f$ ist. Mit $F$ ist auch $F+c$ eine.`,
      R`Potenzen: $\int x^r\,dx=\frac{1}{r+1}x^{r+1}+c$ für $r\neq-1$. Für $\frac1x$ mit $x>0$ ist es $\ln x$.`,
      R`$${E}^x\to${E}^x$, $\sin x\to-\cos x$, $\cos x\to\sin x$.`,
      R`Lineare innere Funktion: $\int f(ax+b)\,dx=\frac1a F(ax+b)+c$. Bei anderen inneren Funktionen klappt das <b>nicht</b>.`,
      R`Für Produkte gibt es keine einfache Regel. Erst ausmultiplizieren.`,
    ],
    gen: [
      [1, () => {
        const a = nz(-3, 3), n = z(2, 4), b = nz(-4, 4), c = z(-6, 6), t = [[a * (n + 1), n], [2 * b, 1], [c, 0]], f = js(t);
        return { d: { f }, text: R`Gib eine Stammfunktion von $f(x)=${poly(t)}$ an.`, felder: [{ typ: 'stamm', vor: '$F(x)=$', ist: f }], tipp: 'Exponent um 1 erhöhen, dann durch den neuen Exponenten teilen.', loesung: R`Zum Beispiel $F(x)=${poly([[a, n + 1], [b, 2], [c, 1]])}$.` };
      }],
      [1, () => {
        const a = nz(-4, 4), n = z(2, 4);
        const [f, t, l] = w([
          [`(${-a * (n - 1)})/x^${n}`, R`${a > 0 ? '-' : ''}\frac{${Math.abs(a) * (n - 1)}}{x^{${n}}}`, poly([[a, `x^{-${n - 1}}`]]) + R`=${a < 0 ? '-' : ''}\frac{${Math.abs(a)}}{${n === 2 ? 'x' : `x^{${n - 1}}`}}`],
          [`(${3 * a})*wurzel(x)`, poly([[3 * a, R`\sqrt{x}`]]), poly([[2 * a, R`x^{\frac32}`]])],
          [`(${a})/x`, R`${a < 0 ? '-' : ''}\frac{${Math.abs(a)}}{x}`, poly([[a, R`\ln(x)`]])],
          [`(${a})/wurzel(x)`, R`${a < 0 ? '-' : ''}\frac{${Math.abs(a)}}{\sqrt{x}}`, poly([[2 * a, R`\sqrt{x}`]])],
        ]);
        return { d: { f }, text: R`Gib eine Stammfunktion von $f(x)=${t}$ für $x>0$ an.`, felder: [{ typ: 'stamm', vor: '$F(x)=$', ist: f }], tipp: R`Schreib den Term als Potenz. Nur bei $\frac1x$ hilft das nicht, da brauchst du $\ln x$.`, loesung: R`Zum Beispiel $F(x)=${l}$.` };
      }],
      [2, () => {
        const a = z(2, 5), b = nz(-4, 4), n = z(2, 4), k = nz(-3, 3), i = lin(a, b), I = `(${a}*x+(${b}))`;
        const [f, t, l] = w([
          [`(${k * a * (n + 1)})*${I}^${n}`, poly([[k * a * (n + 1), `(${i})^{${n}}`]]), poly([[k, `(${i})^{${n + 1}}`]])],
          [`${I}^${n}`, `(${i})^{${n}}`, R`\frac{1}{${a * (n + 1)}}(${i})^{${n + 1}}`],
          [`e^${I}`, `${E}^{${i}}`, R`\frac{1}{${a}}${E}^{${i}}`],
          [`(${k * a})*e^${I}`, poly([[k * a, `${E}^{${i}}`]]), poly([[k, `${E}^{${i}}`]])],
          [`(${k * a})*sin(${a}*x)`, poly([[k * a, R`\sin(${a}x)`]]), poly([[-k, R`\cos(${a}x)`]])],
          [`cos(${a}*x)`, R`\cos(${a}x)`, R`\frac{1}{${a}}\sin(${a}x)`],
        ]);
        return { d: { f }, text: R`Gib eine Stammfunktion von $f(x)=${t}$ an.`, felder: [{ typ: 'stamm', vor: '$F(x)=$', ist: f }], tipp: R`Außen integrieren, innen lassen, durch die innere Ableitung ${a} teilen.`, loesung: R`Zum Beispiel $F(x)=${l}$. Probe: Beim Ableiten liefert die Kettenregel den Faktor ${a} zurück.` };
      }],
      [2, () => {
        const a = w([1, -1, 2]), b = nz(-4, 4), p = w([1, 2, -1]), q = z(-5, 5), c = q - a * p ** 3 - b * p, t = [[3 * a, 2], [b, 0]];
        return {
          d: { t, p, q },
          text: R`Welche Stammfunktion $F$ von $f(x)=${poly(t)}$ verläuft durch den Punkt $P${pt(p, q)}$?`,
          felder: [term('$F(x)=$', js([[a, 3], [b, 1], [c, 0]]))],
          tipp: R`Erst allgemein mit $+c$, dann $F(${p})=${q}$ einsetzen.`,
          loesung: R`$F(x)=${poly([[a, 3], [b, 1]])}+c$. $F(${p})=${a * p ** 3 + b * p}+c=${q}$, also $c=${c}$ und $F(x)=${poly([[a, 3], [b, 1], [c, 0]])}$.`,
        };
      }],
      [2, () => {
        const s = w([1, -1]), [p, q] = w([[-3, 1], [-2, 2], [-1, 3], [1, 4], [-4, 0], [-2, 3], [0, 3]]), k = s * w([0.5, 0.75]);
        return {
          d: { s, p, q },
          text: R`Abgebildet ist der Graph von $f$. Wo hat eine Stammfunktion $F$ von $f$ ihre Extremstellen?`,
          bild: { f: x => k * (x - p) * (x - q), name: 'f', farbe: '--f0', sicht: [Math.min(p, -1) - 2, Math.max(q, 1) + 2, -5, 5] },
          felder: [zahl('Hochpunkt von $F$ bei $x=$', s > 0 ? p : q), zahl('Tiefpunkt von $F$ bei $x=$', s > 0 ? q : p)],
          tipp: R`$f$ ist die Ableitung von $F$. Extremstellen von $F$ sind also Nullstellen von $f$ mit Vorzeichenwechsel.`,
          loesung: R`$F'=f$. Bei $x=${s > 0 ? p : q}$ wechselt $f$ von $+$ nach $-$: Hochpunkt von $F$. Bei $x=${s > 0 ? q : p}$ von $-$ nach $+$: Tiefpunkt.`,
        };
      }],
      [1, () => {
        const a = z(2, 5), b = z(1, 6), n = z(2, 4);
        return {
          text: R`Stammfunktion von $f(x)=(${a}x+${b})^{${n}}$: In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`Außen steht eine Potenz: Der Exponent wird ${n + 1}.`, R`Durch den neuen Exponenten teilen: Faktor $\frac{1}{${n + 1}}$`, R`$F(x)=\frac{1}{${n + 1}}(${a}x+${b})^{${n + 1}}$`],
          falsch: 2,
          loesung: R`Die Probe $F'(x)=(${a}x+${b})^{${n}}\cdot${a}$ zeigt: Der Faktor ${a} ist zu viel. Also noch durch die innere Ableitung teilen: $F(x)=\frac{1}{${a * (n + 1)}}(${a}x+${b})^{${n + 1}}$.`,
        };
      }, 'rot'],
      [2, () => {
        const n = z(1, 3);
        return {
          text: R`Stammfunktion von $f(x)=${n === 1 ? 'x' : `x^{${n}}`}\cdot${E}^x$: In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`Eine Stammfunktion von $${n === 1 ? 'x' : `x^{${n}}`}$ ist $\frac{1}{${n + 1}}x^{${n + 1}}$.`, R`Eine Stammfunktion von $${E}^x$ ist $${E}^x$.`, R`Also ist $F(x)=\frac{1}{${n + 1}}x^{${n + 1}}\cdot${E}^x$ eine Stammfunktion von $f$.`],
          falsch: 2,
          loesung: R`Faktoren darf man nicht einzeln integrieren. Die Probe mit der Produktregel fliegt sofort auf. ${n === 1 ? R`Richtig wäre $F(x)=(x-1)\,${E}^x$.` : 'So ein Integral löst das CAS, oder die Aufgabe gibt F vor und du leitest nur ab.'}`,
        };
      }, 'rot'],
      [2, () => {
        const a = z(2, 6);
        return {
          text: R`Stammfunktion von $f(x)=\frac{${a}}{x^2}$: In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`$f(x)=${a}\cdot\frac{1}{x^2}$`, R`Bei $\frac1x$ kommt $\ln x$ heraus, bei $\frac{1}{x^2}$ also $\ln(x^2)$.`, R`$F(x)=${a}\ln(x^2)$`],
          falsch: 1,
          loesung: R`Der Logarithmus ist nur für $\frac1x$ zuständig. Hier gilt die Potenzregel: $${a}x^{-2}$ hat die Stammfunktion $-${a}x^{-1}=-\frac{${a}}{x}$.`,
        };
      }, 'rot'],
    ],
  };

  const int = {
    id: 'int', name: 'Integral und Bestand', gewicht: 2,
    stolper: 'Ein Integral kann null sein, obwohl jede Menge Fläche da ist.',
    merk: [
      R`Hauptsatz: $\int_a^b f(x)\,dx=F(b)-F(a)$ mit $F'=f$. Obere Grenze minus untere Grenze.`,
      R`Das Integral einer Änderungsrate ist die <b>Änderung</b> des Bestands. Neuer Bestand = Anfangsbestand + Integral.`,
      R`Flächen unter der x-Achse zählen negativ: Das Integral ist eine Bilanz.`,
      R`$\int_a^b f+\int_b^c f=\int_a^c f$, $\int_b^a f=-\int_a^b f$, konstante Faktoren darf man herausziehen.`,
      R`Einheit des Integrals: Einheit der y-Achse mal Einheit der x-Achse, etwa $\frac{\text{km}}{\text{h}}\cdot\text{h}=\text{km}$.`,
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
      [1, () => {
        const a = z(2, 6), m = z(2, 6);
        const [t, v, l] = w([
          [R`\int_0^{\pi}${a}\sin(x)\,dx`, 2 * a, R`\left[-${a}\cos(x)\right]_0^{\pi}=${a}-(-${a})`],
          [R`\int_0^{\frac{\pi}{2}}${a}\cos(x)\,dx`, a, R`\left[${a}\sin(x)\right]_0^{\frac{\pi}{2}}=${a}-0`],
          [R`\int_0^{\ln ${m}}${E}^{x}\,dx`, m - 1, R`\left[${E}^x\right]_0^{\ln ${m}}=${m}-1`],
          [R`\int_1^{${E}}\frac{${a}}{x}\,dx`, a, R`\left[${a}\ln(x)\right]_1^{${E}}=${a}-0`],
          [R`\int_0^{2\pi}${a}\sin(x)\,dx`, 0, R`\left[-${a}\cos(x)\right]_0^{2\pi}=-${a}+${a}`],
          [R`\int_0^{1}${2 * a}\,${E}^{2x}\,dx`, a * (Math.E ** 2 - 1), R`\left[${a}\,${E}^{2x}\right]_0^{1}=${a}\,${E}^2-${a}`],
        ]);
        return { d: { t, v }, text: R`Berechne $\displaystyle ${t}$.`, felder: [zahl('$=$', v)], tipp: R`Stammfunktion aufschreiben und die Grenzen einsetzen. $\cos(0)=1$, $${E}^0=1$, $\ln(1)=0$.`, loesung: R`$${l}${Number.isInteger(v) ? '=' : R`\approx`}${D(v, 2)}$.` };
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
      [2, () => {
        const b = z(2, 6), p = z(0, 5), A = b * b + p * b;
        return {
          d: { b, p, A },
          text: R`Bestimme die obere Grenze $b>0$ so, dass $\displaystyle\int_0^b(${lin(2, p)})\,dx=${A}$ ist.`,
          felder: [zahl('$b=$', b)],
          tipp: R`Integral ausrechnen, das ergibt eine quadratische Gleichung für $b$.`,
          loesung: R`$\left[${poly([[1, 2], [p, 1]])}\right]_0^b=${poly([[1, 2], [p, 1]], 'b')}=${A}$ hat die Lösungen $b=${b}$ und $b=${-b - p}$. Nur $b=${b}$ ist positiv.`,
        };
      }],
      [1, () => {
        const m = nz(-6, 9), n = nz(-6, 9), a = z(0, 2), b = a + z(1, 3), c = b + z(1, 4), k = z(2, 4);
        return {
          d: { m, n, a, b, c, k },
          text: R`Bekannt sind $\int_{${a}}^{${b}}f(x)\,dx=${m}$ und $\int_{${b}}^{${c}}f(x)\,dx=${n}$. Berechne:`,
          felder: [zahl(R`$\int_{${a}}^{${c}}f(x)\,dx=$`, m + n), zahl(R`$\int_{${b}}^{${a}}f(x)\,dx=$`, -m), zahl(R`$\int_{${a}}^{${b}}(${k}f(x)+1)\,dx=$`, k * m + b - a)],
          tipp: R`Intervalle aneinanderhängen, Grenzen vertauschen, Summanden einzeln integrieren. Die 1 ergibt ein Rechteck.`,
          loesung: R`$${m}${vz(n)}=${m + n}$. Grenzen vertauscht: $${-m}$. $${k}\cdot${kl(m)}+1\cdot(${b}-${a})=${k * m + b - a}$.`,
        };
      }],
      [1, () => {
        const [q, ...o] = w([
          ['Zuflussrate eines Beckens in Liter pro Minute', 'die insgesamt zugeflossene Wassermenge in Litern', 'der Wasserstand in Metern', 'die durchschnittliche Zuflussrate', 'die Fließgeschwindigkeit des Wassers'],
          ['Geschwindigkeit eines Fahrrads in m/s', 'der zurückgelegte Weg in Metern', 'die Beschleunigung', 'die Durchschnittsgeschwindigkeit', 'die Fahrzeit'],
          ['Leistung einer Solaranlage in Kilowatt', 'die gelieferte Energie in Kilowattstunden', 'die höchste Leistung des Tages', 'die Sonnenscheindauer', 'der Wirkungsgrad'],
          ['Wachstumsgeschwindigkeit einer Sonnenblume in cm pro Woche', 'um wie viele Zentimeter sie gewachsen ist', 'wie groß sie am Ende ist', 'wie schnell sie am Ende wächst', 'wie viele Wochen sie gewachsen ist'],
          ['Zahl der Neuinfektionen pro Tag', 'wie viele Menschen sich in dem Zeitraum angesteckt haben', 'wie viele Menschen gerade krank sind', 'der Höhepunkt der Welle', 'die Ansteckungsrate'],
        ]);
        return { text: `Gegeben ist: <b>${q}</b>. Was gibt das Integral über einen Zeitraum an?`, felder: [wahl('', o)], tipp: 'Multipliziere die Einheiten der beiden Achsen. Und: Das Integral liefert eine Änderung, keinen Endstand.', loesung: 'Richtig ist: ' + o[0] + '.' };
      }],
      [2, () => {
        const h = w([2, 4, 6]), t0 = w([2, 4]), T = t0 + w([1, 2]), k = h / t0, vor = h * t0 / 2, rueck = k * (T - t0) ** 2 / 2;
        return {
          d: { h, t0, T },
          text: R`Ein Dackel rennt geradeaus los, wird langsamer und dreht um. Abgebildet ist seine Geschwindigkeit $v$ (in m/s) für $0\le t\le${T}$ (in s). Wie weit ist er am Ende vom Start entfernt, und wie weit ist er gelaufen?`,
          bild: { f: t => h - k * t, von: 0, bis: T, name: 'v', achsen: ['t', 'v(t)'], farbe: '--f0', sicht: [-0.6, T + 0.8, -k * (T - t0) - 1, h + 1], frei: true, flaeche: { a: 0, b: T } },
          felder: [zahl('Entfernung vom Start:', vor - rueck, { nach: 'm' }), zahl('gelaufene Strecke:', vor + rueck, { nach: 'm' })],
          tipp: 'Zwei Dreiecke. Für die Entfernung zählt das untere negativ, für die Strecke positiv.',
          loesung: R`Dreieck oben: $\frac12\cdot${t0}\cdot${h}=${Z(vor)}$. Dreieck unten: $\frac12\cdot${T - t0}\cdot${Z(k * (T - t0))}=${Z(rueck)}$. Entfernung $\int_0^{${T}}v(t)\,dt=${Z(vor)}-${Z(rueck)}=${Z(vor - rueck)}$ m, Strecke $${Z(vor)}+${Z(rueck)}=${Z(vor + rueck)}$ m.`,
        };
      }],
      [1, () => {
        const a = z(2, 3), u = -z(1, 2), o = z(1, 3), F = x => a * x ** 3 - x, Fu = F(u), Fo = F(o);
        return {
          text: R`Berechne $\int_{${u}}^{${o}}(${poly([[3 * a, 2], [-1, 0]])})\,dx$. In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`$F(x)=${poly([[a, 3], [-1, 1]])}$`, R`$F(${o})=${Fo}$ und $F(${u})=${Fu}$`, R`$F(${o})-F(${u})=${Fo}${Fu}=${Fo + Fu}$`],
          falsch: 2,
          loesung: R`Bei der unteren Grenze steht schon ein Minus: $${Fo}-${kl(Fu)}=${Fo - Fu}$. Klammern um negative Werte retten hier regelmäßig Punkte.`,
        };
      }, 'rot'],
      [2, () => {
        const B = 100 * z(2, 6), T = z(3, 6), r = z(5, 12);
        return {
          text: R`In einem Becken sind ${B} Liter, der Zufluss beträgt $r(t)=${2 * r}t$ (in Liter pro Stunde). Gesucht ist die Wassermenge nach ${T} Stunden. In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`Eine Stammfunktion von $r$ ist $${r}t^2$.`, R`$\int_0^{${T}}r(t)\,dt=${r}\cdot${T}^2=${r * T * T}$`, R`Nach ${T} Stunden sind ${r * T * T} Liter im Becken.`],
          falsch: 2,
          loesung: R`Das Integral ist nur der Zuwachs. Dazu kommt, was schon drin war: $${B}+${r * T * T}=${B + r * T * T}$ Liter.`,
        };
      }, 'rot'],
    ],
  };

  const flae = {
    id: 'flae', name: 'Flächen zwischen Graphen', gewicht: 2,
    stolper: 'Liegt eine Nullstelle zwischen den Grenzen, wird einzeln integriert.',
    merk: [
      R`Fläche mit der x-Achse: Nullstellen bestimmen, zwischen ihnen <b>einzeln</b> integrieren, Beträge addieren.`,
      R`Fläche zwischen $f$ und $g$: Schnittstellen bestimmen, dann $\int|f-g|$. Ob die Fläche über oder unter der x-Achse liegt, ist dabei egal.`,
      R`Oberer Graph minus unterer Graph, dann ist das Ergebnis positiv.`,
      R`Parabel und Gerade (oder x-Achse) mit Schnittstellen im Abstand $d$: $A=\frac{|a|}{6}d^3$. Gut für die Kontrolle.`,
    ],
    gen: [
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
        const p = w([1, 2]), q = p + w([1, 2]), v = q ** 3 - 3 * p * p * q, A = v + 4 * p ** 3;
        return {
          d: { p, q },
          text: R`Gegeben ist $f(x)=3x^2-${3 * p * p}$ auf dem Intervall $[0;${q}]$. Berechne das Integral und den Inhalt der Fläche zwischen Graph und x-Achse.`,
          bild: { f: x => 3 * x * x - 3 * p * p, von: 0, bis: q, name: 'f', farbe: '--f0', sicht: [-0.6, q + 0.7, -3 * p * p - 2, 3 * q * q - 3 * p * p + 3], frei: true, flaeche: { a: 0, b: q } },
          felder: [zahl(R`$\int_0^{${q}}f(x)\,dx=$`, v), zahl('Flächeninhalt:', A)],
          tipp: R`Bei $x=${p}$ liegt eine Nullstelle. Für den Flächeninhalt musst du dort aufteilen.`,
          loesung: R`$F(x)=x^3-${3 * p * p}x$. Integral: $F(${q})-F(0)=${v}$. Fläche: $|F(${p})-F(0)|+|F(${q})-F(${p})|=${2 * p ** 3}+${v + 2 * p ** 3}=${A}$.`,
        };
      }],
      [2, () => {
        const a = w([1, 2, 0.5]), p = z(-3, 1), d = w([2, 3, 4, 6]), q = p + d, m = nz(-2, 2), n = z(-3, 3), A = a * d ** 3 / 6, t = [[-a, 2], [a * (p + q) + m, 1], [-a * p * q + n, 0]];
        return {
          d: { t, m, n, p, q, A },
          text: R`Berechne den Inhalt der Fläche, die von den Graphen von $f(x)=${poly(t)}$ und $g(x)=${lin(m, n)}$ eingeschlossen wird.`,
          felder: [liste('Schnittstellen: $x=$', [p, q]), zahl('$A=$', A)],
          tipp: R`$f(x)=g(x)$ lösen, dann $\int(f(x)-g(x))\,dx$ zwischen den Schnittstellen.`,
          loesung: R`$f(x)-g(x)=${poly([[-a, 2], [a * (p + q), 1], [-a * p * q, 0]])}=0$ für $x=${p}$ und $x=${q}$. $A=\int_{${p}}^{${q}}(f(x)-g(x))\,dx=${Z(A)}$.`,
        };
      }],
      [3, () => {
        const a = w([1, 2, 0.5]), m = w([1, 2]), c = z(-3, 3), A = a * m ** 4 / 2;
        return {
          d: { a, m, c, A },
          text: R`Berechne den Inhalt der Fläche zwischen den Graphen von $f(x)=${poly([[a, 3], [c, 1]])}$ und $g(x)=${poly([[a * m * m + c, 1]])}$.`,
          felder: [zahl('$A=$', A)],
          tipp: 'Es gibt drei Schnittstellen und zwei Teilflächen. Die Symmetrie halbiert die Arbeit.',
          loesung: R`$f(x)-g(x)=${poly([[a, 3], [-a * m * m, 1]])}=0$ für $x=0$ und $x=\pm${m}$. Beide Teilflächen sind gleich groß: $A=2\cdot\left|\int_0^{${m}}(${poly([[a, 3], [-a * m * m, 1]])})\,dx\right|=2\cdot${Z(a * m ** 4 / 4)}=${Z(A)}$. In einem Rutsch von $-${m}$ bis ${m} käme 0 heraus.`,
        };
      }],
      [3, () => {
        const [t, k, A, l] = w([
          [R`kx-x^2`, 3, 4.5, 0], [R`kx-x^2`, 6, 36, 0], [R`kx-x^2`, 12, 288, 0], [R`k^2-x^2`, 3, 36, 1], [R`k^2-x^2`, 1.5, 4.5, 1], [R`k^2-x^2`, 6, 288, 1],
        ]);
        return {
          d: { t, k, A },
          text: R`Für welches $k>0$ schließt der Graph von $f_k(x)=${t}$ mit der x-Achse eine Fläche vom Inhalt $${Z(A)}$ ein?`,
          felder: [zahl('$k=$', k)],
          tipp: R`Die Nullstellen hängen von $k$ ab. Integrier mit ihnen als Grenzen und setz das Ergebnis gleich $${Z(A)}$.`,
          loesung: l ? R`Nullstellen $\pm k$. $A=\int_{-k}^{k}(k^2-x^2)\,dx=\frac43k^3=${Z(A)}$, also $k^3=${Z(A * 0.75)}$ und $k=${Z(k)}$.` : R`Nullstellen $0$ und $k$. $A=\int_0^k(kx-x^2)\,dx=\frac{k^3}{2}-\frac{k^3}{3}=\frac{k^3}{6}=${Z(A)}$, also $k^3=${6 * A}$ und $k=${k}$.`,
        };
      }],
      [1, () => {
        const p = z(-2, 0), q = p + z(2, 3), I = (s, u = p, o = q) => R`$\int_{${u}}^{${o}}${s}\,dx$`;
        const f = x => -(x - p) * (x - q) + 0.5 * x + 1, g = x => 0.5 * x + 1;
        return {
          d: { p, q },
          text: R`Welches Integral gibt den Inhalt der Fläche zwischen den beiden Graphen an?`,
          bild: { f, name: 'f', farbe: '--f0', sicht: [p - 1.5, q + 1.5, -1.5, 4.5], mehr: [{ f: g, name: 'g', farbe: '--f1' }] },
          felder: [wahl('', [I('(f(x)-g(x))'), I('(g(x)-f(x))'), I('(f(x)+g(x))'), I('f(x)')])],
          tipp: 'Oberer Graph minus unterer Graph, von Schnittstelle zu Schnittstelle.',
          loesung: R`Zwischen $x=${p}$ und $x=${q}$ liegt der Graph von $f$ oben: ${I('(f(x)-g(x))')}. Mit $g(x)-f(x)$ kommt dieselbe Zahl negativ heraus.`,
        };
      }],
      [2, () => {
        const B = w([6, 9, 12]), H = z(4, 8), L = 10 * z(5, 30), A = 2 * B * H / 3;
        return {
          d: { B, H, L },
          text: R`Ein Tunnel im Thüringer Wald ist ${L} m lang. Sein Querschnitt wird durch $h(x)=${H}-\frac{${4 * H}}{${B * B}}x^2$ und die x-Achse begrenzt (Angaben in m). Wie viel Gestein musste raus?`,
          felder: [zahl('Querschnitt:', A, { nach: 'm²' }), zahl('Volumen:', A * L, { nach: 'm³' })],
          tipp: 'Nullstellen, Integral, dann Querschnitt mal Länge.',
          loesung: R`Nullstellen $\pm${Z(B / 2)}$. $A=\int_{-${Z(B / 2)}}^{${Z(B / 2)}}h(x)\,dx=${Z(A)}$, $V=${Z(A)}\cdot${L}=${Z(A * L)}$ m³.`,
        };
      }],
      [2, () => {
        const m = z(1, 3);
        return {
          text: R`Fläche zwischen dem Graphen von $f(x)=${poly([[4, 3]])}$ und der x-Achse von $-${m}$ bis ${m}: In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`$F(x)=x^4$`, R`$\int_{-${m}}^{${m}}4x^3\,dx=${m ** 4}-${m ** 4}=0$`, 'Der Flächeninhalt ist also 0.'],
          falsch: 2,
          loesung: R`Das Integral ist wirklich 0, die Fläche aber nicht: Links liegt sie unter der x-Achse, rechts darüber. Bei der Nullstelle 0 aufteilen: $A=|0-${m ** 4}|+${m ** 4}=${2 * m ** 4}$.`,
        };
      }, 'rot'],
      [1, () => {
        const c = z(2, 6);
        return {
          text: R`Fläche zwischen $f(x)=x^2$ und $g(x)=${c * c}$: In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`$x^2=${c * c}$ ergibt $x=\pm${c}$.`, R`$\int_{-${c}}^{${c}}(x^2-${c * c})\,dx=${Z(-4 * c ** 3 / 3)}$`, R`Der Flächeninhalt ist $${Z(-4 * c ** 3 / 3)}$.`],
          falsch: 2,
          loesung: R`Flächeninhalte sind nie negativ. Hier wurde unten minus oben gerechnet, der Betrag repariert das: $A=${Z(4 * c ** 3 / 3)}$.`,
        };
      }, 'rot'],
    ],
  };

  const V = (v, tol) => zahl('$V=$', Math.PI * v, { tol: tol ?? Math.max(0.006, Math.PI * v * 0.0005) });
  const rotk = {
    id: 'rotk', name: 'Rotationskörper', gewicht: 1,
    stolper: 'Erst quadrieren, dann integrieren. Und das π nicht vergessen.',
    merk: [
      R`Rotation um die x-Achse: $V=\pi\int_a^b(f(x))^2\,dx$.`,
      R`Dahinter stecken lauter dünne Zylinderscheiben mit Radius $f(x)$ und Fläche $\pi(f(x))^2$.`,
      R`Körper mit Loch: $V=\pi\int_a^b\left((f(x))^2-(g(x))^2\right)dx$. Erst quadrieren, dann abziehen.`,
      R`Binomische Formel nicht vergessen: $(x+1)^2=x^2+2x+1$.`,
    ],
    gen: [
      [2, () => {
        const a = w([1, 2, 3, 0.5]), h = w([2, 4, 6]), v = a * a * h * h / 2;
        return {
          d: { a, h, v },
          text: R`Der Graph von $f(x)=${a === 1 ? '' : Z(a)}\sqrt{x}$ rotiert für $0\le x\le${h}$ um die x-Achse. Berechne das Volumen. Du kannst pi eingeben oder runden.`,
          felder: [V(v)],
          tipp: R`$V=\pi\int(f(x))^2dx$. Das Quadrat hebt die Wurzel auf.`,
          loesung: R`$V=\pi\int_0^{${h}}${a * a === 1 ? '' : Z(a * a)}x\,dx=\pi\cdot${Z(a * a / 2)}\cdot${h * h}=${Z(v)}\pi\approx${D(Math.PI * v, 2)}$.`,
        };
      }],
      [2, () => {
        const a = w([1, 2, 0.5, 3]), h = z(1, 3), n = z(1, 2), v = a * a * h ** (2 * n + 1) / (2 * n + 1);
        return {
          d: { a, h, n, v },
          text: R`Der Graph von $f(x)=${poly([[a, n]])}$ rotiert für $0\le x\le${h}$ um die x-Achse. Berechne das Volumen des Körpers. Du kannst pi eingeben oder runden.`,
          felder: [V(v)],
          tipp: R`$(${poly([[a, n]])})^2=${poly([[a * a, 2 * n]])}$, dann integrieren.`,
          loesung: R`$V=\pi\int_0^{${h}}${poly([[a * a, 2 * n]])}\,dx=\pi\cdot${Z(a * a / (2 * n + 1))}\cdot${h ** (2 * n + 1)}=${piT(v)}\approx${D(Math.PI * v, 2)}$.` + (n === 1 ? R` Das ist ein Kegel mit Radius $${Z(a * h)}$ und Höhe ${h}, die Kegelformel liefert dasselbe.` : ''),
        };
      }],
      [2, () => {
        const c = z(1, 3), h = z(1, 3), v = h ** 3 / 3 + c * h * h + c * c * h;
        return {
          d: { c, h, v },
          text: R`Der Graph von $f(x)=x+${c}$ rotiert für $0\le x\le${h}$ um die x-Achse (ein Eimer, der liegt). Berechne das Volumen. Du kannst pi eingeben oder runden.`,
          felder: [V(v)],
          tipp: R`$(x+${c})^2$ hat drei Summanden.`,
          loesung: R`$V=\pi\int_0^{${h}}(x^2+${2 * c}x+${c * c})\,dx=\pi\left[\frac13x^3+${c === 1 ? '' : c}x^2+${c * c === 1 ? '' : c * c}x\right]_0^{${h}}=${piT(v)}\approx${D(Math.PI * v, 2)}$.`,
        };
      }],
      [2, () => {
        const r = z(3, 6), v = 4 * r ** 3 / 3;
        return {
          d: { r, v },
          text: R`Ein Thüringer Kloß ist (idealerweise) eine Kugel mit ${r} cm Radius. Er entsteht, wenn der Graph von $f(x)=\sqrt{${r * r}-x^2}$ für $-${r}\le x\le${r}$ um die x-Achse rotiert. Berechne sein Volumen mit dem Integral. Du kannst pi eingeben oder runden.`,
          felder: [zahl('$V=$', Math.PI * v, { nach: 'cm³', tol: Math.PI * v * 0.001 })],
          tipp: R`$(f(x))^2=${r * r}-x^2$, und die Symmetrie spart Arbeit.`,
          loesung: R`$V=\pi\int_{-${r}}^{${r}}(${r * r}-x^2)\,dx=2\pi\left(${r ** 3}-${Z(r ** 3 / 3)}\right)=${piT(v)}\approx${D(Math.PI * v, 1)}$ cm³. Genau das liefert auch $\frac43\pi r^3$. Soße nicht eingerechnet.`,
        };
      }],
      [3, () => {
        const m = w([1, 2, 0.5]), s = w([1, 2, 3]), h = s * s, v = m * m * h ** 3 / 6;
        return {
          d: { m, h, s, v },
          text: R`Die Fläche zwischen den Graphen von $f(x)=${poly([[m * s, R`\sqrt{x}`]])}$ und $g(x)=${poly([[m, 1]])}$ rotiert um die x-Achse. Berechne das Volumen. Du kannst pi eingeben oder runden.`,
          felder: [V(v)],
          tipp: R`Schnittstellen bestimmen. Dann $\pi\int(f^2-g^2)$, nicht $\pi\int(f-g)^2$.`,
          loesung: R`Schnittstellen $0$ und ${h}. $V=\pi\int_0^{${h}}(${poly([[m * m * h, 1], [-m * m, 2]])})\,dx=${piT(v)}\approx${D(Math.PI * v, 2)}$.`,
        };
      }],
      [3, () => {
        const a = w([1, 2, 3]), h = z(2, 6), v = a * a * h * h / 2;
        return {
          d: { a, h, v },
          text: R`Eine Vase entsteht, wenn der Graph von $f(x)=${poly([[a, R`\sqrt{x}`]])}$ von $0$ bis $h$ um die x-Achse rotiert (Angaben in dm). Sie soll $${piT(v)}$ Liter fassen. Wie hoch muss sie sein?`,
          felder: [zahl('$h=$', h, { nach: 'dm' })],
          tipp: R`Volumen in Abhängigkeit von $h$ ausrechnen. 1 dm³ ist 1 Liter.`,
          loesung: R`$V(h)=\pi\int_0^h${a * a === 1 ? '' : a * a}x\,dx=${piT(a * a / 2)}h^2=${piT(v)}$, also $h^2=${h * h}$ und $h=${h}$ dm.`,
        };
      }],
      [1, () => {
        const h = z(2, 4);
        return {
          text: R`$f(x)=x$ rotiert für $0\le x\le${h}$ um die x-Achse. In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`$V=\pi\int_0^{${h}}(f(x))^2\,dx$`, R`$\int_0^{${h}}x\,dx=${Z(h * h / 2)}$`, R`$V=\pi\cdot\left(${Z(h * h / 2)}\right)^2=${piT(h ** 4 / 4)}$`],
          falsch: 1,
          loesung: R`Das Quadrat gehört <b>unter</b> das Integral, erst quadrieren, dann integrieren: $V=\pi\int_0^{${h}}x^2\,dx=${piT(h ** 3 / 3)}$. Kontrolle: Kegel mit Radius ${h} und Höhe ${h}.`,
        };
      }, 'rot'],
      [2, () => {
        const c = z(2, 4), h = z(1, 3);
        return {
          text: R`$f(x)=x+${c}$ rotiert für $0\le x\le${h}$ um die x-Achse. In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`$V=\pi\int_0^{${h}}(x+${c})^2\,dx$`, R`$=\pi\int_0^{${h}}(x^2+${c * c})\,dx$`, R`$=${piT(h ** 3 / 3 + c * c * h)}$`],
          falsch: 1,
          loesung: R`Der gemischte Term fehlt, der Klassiker aus Klasse 8: $(x+${c})^2=x^2+${2 * c}x+${c * c}$. Richtig ist $V=${piT(h ** 3 / 3 + c * h * h + c * c * h)}$.`,
        };
      }, 'rot'],
    ],
  };

  Aufgaben.themen.push(trig, ewachs, wachs, stamm, int, flae, rotk);
})();
