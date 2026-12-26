'use strict';
/* Stochastik. Aufbau der Themen wie in aufgaben.js */
(() => {
  const { R, Z, D, z, nz, w, zahl, wahl, fest, binom, SIG, phi } = Aufgaben.h;
  const P3 = { tol: 0.0011 };                                        // Wahrscheinlichkeiten auf drei Stellen
  const kum = (n, p, k) => { let s = 0; for (let i = 0; i <= k; i++) s += binom(n, p, i); return s; };
  const pz = x => Mathe.de(100 * x, 1) + ' %';
  const JN = ['ja', 'nein'];

  const zuf = {
    id: 'zuf', name: 'Baumdiagramm und Vierfeldertafel', gewicht: 1,
    stolper: 'Krank unter der Bedingung positiv ist etwas anderes als positiv unter der Bedingung krank.',
    merk: [
      'Baumdiagramm: entlang eines Pfades multiplizieren, verschiedene Pfade addieren.',
      R`Bedingte Wahrscheinlichkeit: $P_B(A)=\frac{P(A\cap B)}{P(B)}$. Unten steht das, was man schon weiß.`,
      R`$A$ und $B$ sind unabhängig, wenn $P(A\cap B)=P(A)\cdot P(B)$ gilt.`,
      R`Erwartungswert: $E(X)=x_1p_1+x_2p_2+\ldots$. Ein Spiel ist fair, wenn der erwartete Gewinn 0 ist.`,
      'Mindestens einmal: über das Gegenereignis „kein einziges Mal“.',
    ],
    gen: [
      [1, () => {
        const a = z(3, 6), b = z(2, 5), n = a + b, zur = w([true, false]), m = zur ? n : n - 1, x = zur ? 0 : 1;
        const g = (a * (a - x) + b * (b - x)) / (n * m);
        return {
          d: { a, b, zur, g },
          text: `In einer Brotdose liegen ${a} Käse- und ${b} Salamibrote. Jemand zieht blind zwei Brote, ${zur ? 'legt das erste aber vor dem zweiten Zug wieder zurück' : 'ohne eins zurückzulegen'}. Wie wahrscheinlich sind zwei gleiche Sorten? Bruch oder drei Nachkommastellen.`,
          felder: [zahl('$P=$', g, P3)],
          tipp: 'Zwei Pfade: Käse–Käse und Salami–Salami.' + (zur ? '' : ' Beim zweiten Zug ist ein Brot weniger da.'),
          loesung: R`$\frac{${a}}{${n}}\cdot\frac{${a - x}}{${m}}+\frac{${b}}{${n}}\cdot\frac{${b - x}}{${m}}=\frac{${a * (a - x) + b * (b - x)}}{${n * m}}\approx${D(g, 3)}$.`,
        };
      }],
      [2, () => {
        const pk = w([0.01, 0.02, 0.05, 0.1]), se = w([0.9, 0.95, 0.98]), sp = w([0.9, 0.95, 0.97]), pos = pk * se + (1 - pk) * (1 - sp), v = pk * se / pos;
        return {
          d: { pk, se, sp, v, pos },
          text: `${pz(pk)} einer Bevölkerung sind krank. Ein Test erkennt ${pz(se)} der Kranken, schlägt aber auch bei ${pz(1 - sp)} der Gesunden an. Jemand hat ein positives Ergebnis. Wie wahrscheinlich ist die Person wirklich krank? Drei Nachkommastellen.`,
          felder: [zahl('$P(\\text{positiv})=$', pos, P3), zahl('$P_{\\text{positiv}}(\\text{krank})=$', v, P3)],
          tipp: 'Stell dir 10 000 Personen vor und füll die Vierfeldertafel mit Anzahlen.',
          loesung: R`$P(\text{positiv})=${D(pk)}\cdot${D(se)}+${D(1 - pk)}\cdot${D(1 - sp)}\approx${D(pos, 4)}$. Davon krank: $\frac{${D(pk * se, 4)}}{${D(pos, 4)}}\approx${D(v, 3)}$. ${v < 0.5 ? 'Mehr als die Hälfte der positiven Ergebnisse ist also falscher Alarm, weil es so viele Gesunde gibt.' : 'Ganz sicher ist das Ergebnis also nicht.'}`,
        };
      }, 'cas'],
      [2, () => {
        const pa = w([0.4, 0.5, 0.6, 0.25]), pb = w([0.2, 0.3, 0.5]), un = w([true, false]), s = un ? pa * pb : pa * pb + w(pa * pb < 0.1 ? [0.05] : [0.05, -0.05]);
        return {
          d: { pa, pb, s, un },
          text: R`In einer Oberstufe spielen ${pz(pa)} ein Instrument und ${pz(pb)} treiben Vereinssport. Beides trifft auf ${pz(s)} zu. Berechne die Wahrscheinlichkeit für Vereinssport unter den Musizierenden. Sind die Merkmale unabhängig?`,
          felder: [zahl('$P_M(S)=$', s / pa), fest('unabhängig?', JN, un ? 0 : 1)],
          tipp: R`Unabhängig heißt: Das Wissen „spielt ein Instrument“ ändert die Wahrscheinlichkeit für Sport nicht.`,
          loesung: R`$P_M(S)=\frac{${D(s, 4)}}{${D(pa)}}=${D(s / pa, 3)}$, dagegen $P(S)=${D(pb)}$. ` + (un ? 'Gleich, also unabhängig.' : 'Verschieden, also abhängig.'),
        };
      }],
      [1, () => {
        const [p1, p2] = w([[0.1, 0.3], [0.05, 0.25], [0.2, 0.3], [0.1, 0.4]]), a1 = w([5, 10, 8]), a2 = w([1, 2, 3]), e = p1 * a1 + p2 * a2;
        return {
          d: { p1, p2, a1, a2, e },
          text: `Glücksrad auf dem Schulfest: Mit ${pz(p1)} gewinnt man ${a1} €, mit ${pz(p2)} gewinnt man ${a2} €, sonst nichts. Welcher Einsatz macht das Spiel fair?`,
          felder: [zahl('Einsatz:', e, { nach: '€' })],
          tipp: 'Fair heißt: Einsatz = erwartete Auszahlung.',
          loesung: R`$${a1}\cdot${D(p1)}+${a2}\cdot${D(p2)}=${D(e)}$. Mit ${Mathe.de(e, 2)} € Einsatz ist es fair. Der Abikasse zuliebe nimmt man etwas mehr.`,
        };
      }],
      [2, () => {
        const p = w([0.1, 0.2, 0.25, 0.05]), n = z(3, 6), v = 1 - (1 - p) ** n;
        return {
          d: { p, n, v },
          text: `In jedem Überraschungsei steckt mit Wahrscheinlichkeit ${Mathe.de(p)} eine Sammelfigur. Wie wahrscheinlich findet man in ${n} Eiern mindestens eine? Drei Nachkommastellen.`,
          felder: [zahl('$P=$', v, P3)],
          tipp: 'Gegenereignis: gar keine Figur.',
          loesung: R`$1-${D(1 - p)}^{${n}}\approx${D(v, 3)}$.`,
        };
      }, 'cas'],
      [1, () => {
        const a = z(3, 6), b = z(3, 6), n = a + b;
        return {
          text: `Aus einer Tüte mit ${a} roten und ${b} grünen Gummibärchen isst jemand nacheinander zwei. Gesucht: Wahrscheinlichkeit für zwei rote. In welcher Zeile steckt der erste Fehler?`,
          zeilen: [R`Erster Griff rot: $\frac{${a}}{${n}}$`, R`Zweiter Griff rot: wieder $\frac{${a}}{${n}}$`, R`$P=\frac{${a}}{${n}}\cdot\frac{${a}}{${n}}=${Z(a * a / n / n)}$`],
          falsch: 1,
          loesung: R`Gegessen ist gegessen: Beim zweiten Griff sind nur noch ${a - 1} von ${n - 1} Bärchen rot. $P=\frac{${a}}{${n}}\cdot\frac{${a - 1}}{${n - 1}}=${Z(a * (a - 1) / n / (n - 1))}$.`,
        };
      }, 'rot'],
      [2, () => {
        const k = w([10, 20]), se = 90, f = w([5, 10]);
        const kp = k * 9, gp = (1000 - 10 * k) * f / 100, t = 10 * k;
        return {
          text: `Von 1000 Personen sind ${t} krank. Der Test erkennt ${se} % der Kranken und meldet ${f} % der Gesunden fälschlich als krank. Jemand ist positiv getestet. In welcher Zeile steckt der erste Fehler?`,
          zeilen: [`${kp} Kranke sind positiv getestet.`, `${gp} Gesunde sind positiv getestet.`, `Der Test ist zu ${se} % richtig, also ist die Person mit ${se} % Wahrscheinlichkeit krank.`],
          falsch: 2,
          loesung: R`${se} % ist die Wahrscheinlichkeit für „positiv“, wenn man schon weiß, dass jemand krank ist. Gefragt ist es umgekehrt: Von ${kp + gp} Positiven sind ${kp} krank, das sind $\frac{${kp}}{${kp + gp}}\approx${D(100 * kp / (kp + gp), 1)}\,\%$.`,
        };
      }, 'rot'],
    ],
  };

  const WORT = [
    ['höchstens', (n, p, k) => kum(n, p, k), k => R`P(X\le${k})`, k => R`P(X\le${k})`],
    ['mindestens', (n, p, k) => 1 - kum(n, p, k - 1), k => R`P(X\ge${k})`, k => R`1-P(X\le${k - 1})`],
    ['mehr als', (n, p, k) => 1 - kum(n, p, k), k => R`P(X>${k})`, k => R`1-P(X\le${k})`],
    ['weniger als', (n, p, k) => kum(n, p, k - 1), k => R`P(X<${k})`, k => R`P(X\le${k - 1})`],
  ];

  const bin = {
    id: 'bin', name: 'Binomialverteilung', gewicht: 2,
    stolper: 'Mindestens k heißt 1 minus höchstens k − 1, nicht 1 minus höchstens k.',
    merk: [
      R`$P(X=k)=\binom nk p^k(1-p)^{n-k}$: $\binom nk$ Pfade, jeder mit derselben Wahrscheinlichkeit.`,
      'Voraussetzung (Bernoulli-Kette): zwei Ausgänge, feste Anzahl n, gleiche Trefferwahrscheinlichkeit p, unabhängige Versuche.',
      R`$P(X\ge k)=1-P(X\le k-1)$ und $P(a\le X\le b)=P(X\le b)-P(X\le a-1)$.`,
      R`$\mu=n\cdot p$, $\sigma=\sqrt{n\cdot p\cdot(1-p)}$. Beim Erwartungswert liegt die höchste Säule (oder direkt daneben).`,
    ],
    gen: [
      [1, () => {
        const [n, p, s] = w(SIG);
        return { d: { n, p, s }, text: R`$X$ ist binomialverteilt mit $n=${n}$ und $p=${D(p)}$. Berechne Erwartungswert und Standardabweichung.`, felder: [zahl(R`$\mu=$`, n * p), zahl(R`$\sigma=$`, s)], tipp: R`$\mu=np$ und $\sigma=\sqrt{np(1-p)}$`, loesung: R`$\mu=${D(n * p)}$, $\sigma=\sqrt{${D(n * p * (1 - p))}}=${s}$.` };
      }],
      [2, () => {
        const n = z(4, 10), p = w([0.1, 0.2, 0.3, 0.4]), k = z(1, 3), v = binom(n, p, k);
        return { d: { n, p, k, v }, text: R`$X$ ist binomialverteilt mit $n=${n}$ und $p=${D(p)}$. Berechne $P(X=${k})$ auf drei Nachkommastellen.`, felder: [zahl('$P=$', v, P3)], tipp: 'Formel von Bernoulli.', loesung: R`$\binom{${n}}{${k}}\cdot${D(p)}^{${k}}\cdot${D(1 - p)}^{${n - k}}\approx${D(v, 4)}$` };
      }, 'cas'],
      [2, () => {
        const n = w([10, 15, 20, 25]), p = w([0.2, 0.3, 0.4, 0.6]), m = Math.round(n * p), k = m + z(-2, 2) || 1, [wort, f, , t] = w(WORT), v = f(n, p, k);
        const was = w(['Ein Dackel gehorcht mit der Wahrscheinlichkeit PP. Er wird NN-mal gerufen. Wie wahrscheinlich kommt er WW KK-mal?', 'Ein Basketballer trifft jeden Freiwurf mit der Wahrscheinlichkeit PP. Wie wahrscheinlich trifft er bei NN Würfen WW KK-mal?', 'Bei einem Test rät jemand NN-mal, jedes Mal mit Trefferwahrscheinlichkeit PP. Wie wahrscheinlich sind WW KK richtige Antworten?']);
        return {
          d: { n, p, k, wort, v },
          text: was.replace('PP', Mathe.de(p)).replace('NN', n).replace('WW', wort).replace('KK', k) + ' Drei Nachkommastellen.',
          felder: [zahl('$P=$', v, P3)],
          tipp: 'Das CAS kann P(X ≤ k). Formuliere die Frage so um, dass nur noch „höchstens“ vorkommt.',
          loesung: R`$${t(k)}\approx${D(v, 4)}$ mit $n=${n}$ und $p=${D(p)}$.`,
        };
      }, 'cas'],
      [1, () => {
        const k = z(3, 9), i = z(0, 3), [wort, , roh, t] = WORT[i], falsch = [R`P(X\le${k})`, R`P(X\le${k - 1})`, R`1-P(X\le${k})`, R`1-P(X\le${k - 1})`].filter(x => x !== t(k));
        return { d: { k, i }, text: R`Welcher Ausdruck beschreibt „${wort} ${k} Treffer“?`, felder: [wahl('', [t(k), ...falsch].map(x => `$${x}$`))], tipp: 'Schreib dir die erlaubten Trefferzahlen auf und schau, welche die größte verbotene oder erlaubte ist.', loesung: R`${wort[0].toUpperCase() + wort.slice(1)} ${k} heißt $${roh(k)}${roh(k) === t(k) ? '' : `=${t(k)}`}$.` };
      }],
      [3, () => {
        const p = w([0.05, 0.1, 0.15, 0.2, 0.25, 0.3]), s = w([0.9, 0.95, 0.99]), n = Math.ceil(Math.log(1 - s) / Math.log(1 - p));
        return { d: { p, s, n }, text: R`Wie oft muss man ein Zufallsexperiment mit Trefferwahrscheinlichkeit $p=${D(p)}$ mindestens durchführen, um mit mindestens ${Math.round(s * 100)} % Wahrscheinlichkeit mindestens einen Treffer zu erzielen?`, felder: [zahl('$n=$', n)], tipp: R`Gegenereignis: $1-${D(1 - p)}^n\ge${D(s)}$. Der Logarithmus einer Zahl unter 1 ist negativ, das dreht das Ungleichheitszeichen.`, loesung: R`$${D(1 - p)}^n\le${D(1 - s)}$, also $n\ge\frac{\ln${D(1 - s)}}{\ln${D(1 - p)}}\approx${D(Math.log(1 - s) / Math.log(1 - p), 2)}$, aufgerundet ${n}.` };
      }, 'cas'],
      [1, () => {
        const [q, i, l] = w([
          ['Ein Würfel wird 20-mal geworfen, gezählt werden die Sechsen.', 0, 'Feste Anzahl, zwei Ausgänge, immer p = 1/6, unabhängig.'],
          ['Aus einem Skatblatt werden nacheinander 5 Karten gezogen, ohne Zurücklegen. Gezählt werden die Asse.', 1, 'Ohne Zurücklegen ändert sich die Wahrscheinlichkeit von Zug zu Zug.'],
          ['Eine Münze wird so lange geworfen, bis zum ersten Mal Wappen kommt. Gezählt werden die Würfe.', 1, 'Die Anzahl der Versuche steht nicht fest.'],
          ['Bei 50 Losen aus einer riesigen Trommel wird gezählt, wie viele gewinnen. Jedes zehnte Los gewinnt.', 0, 'Streng genommen ohne Zurücklegen, bei sehr vielen Losen ändert sich p aber praktisch nicht.'],
          ['An 30 Tagen wird gezählt, an wie vielen es regnet.', 1, 'Nach einem Regentag ist Regen wahrscheinlicher, die Tage sind nicht unabhängig.'],
          ['Bei einem Multiple-Choice-Test wird bei 12 Fragen mit je 4 Antworten blind geraten. Gezählt werden die richtigen.', 0, 'Feste Anzahl, p = 1/4, unabhängig.'],
        ]);
        return { text: q + ' Ist das (zumindest in guter Näherung) binomialverteilt?', felder: [fest('', JN, i)], tipp: 'Prüf die vier Bedingungen: zwei Ausgänge, feste Anzahl, gleiches p, unabhängig.', loesung: (i ? 'Nein. ' : 'Ja. ') + l };
      }],
      [2, () => {
        const n = 20, p = w([0.1, 0.25, 0.5, 0.75, 0.9]), O = ['0,1', '0,25', '0,5', '0,75', '0,9'];
        return {
          d: { n, p },
          text: R`Abgebildet ist eine Binomialverteilung mit $n=${n}$. Welches $p$ gehört dazu?`,
          bild: { balken: Array.from({ length: n + 1 }, (_, k) => binom(n, p, k)), name: 'der Binomialverteilung', achsen: ['k', 'P(X = k)'], sicht: [-1.5, 21.5, -0.03, 0.32], frei: true },
          felder: [fest('$p=$', O, [0.1, 0.25, 0.5, 0.75, 0.9].indexOf(p))],
          tipp: R`Such die höchste Säule. Sie liegt bei $\mu=n\cdot p$.`,
          loesung: R`Die höchste Säule liegt bei ${n * p}, also $p=\frac{${n * p}}{${n}}=${D(p)}$.`,
        };
      }],
      [2, () => {
        const [n, p, s] = w(SIG);
        return { d: { n, p, s }, text: R`Eine binomialverteilte Zufallsgröße hat $\mu=${D(n * p)}$ und $\sigma=${s}$. Bestimme $n$ und $p$.`, felder: [zahl('$n=$', n), zahl('$p=$', p, { tol: 0.0006 })], tipp: R`$\sigma^2=\mu\cdot(1-p)$`, loesung: R`$1-p=\frac{${s * s}}{${D(n * p)}}=${D(1 - p)}$, also $p=${D(p)}$ und $n=\frac{${D(n * p)}}{${D(p)}}=${n}$.` };
      }],
      [2, () => {
        const n = z(6, 12), k = z(2, 4), a = z(1, 3), b = 10 - a, [t, i] = w([[R`\binom{${n}}{${k}}\cdot0{,}${a}^{${k}}\cdot0{,}${b}^{${n - k}}`, 0], [R`0{,}${a}^{${n}}`, 1], [R`1-0{,}${b}^{${n}}`, 2], [R`0{,}${b}^{${n}}`, 3], [R`0{,}${a}^{${k}}\cdot0{,}${b}^{${n - k}}`, 4]]);
        const O = [`genau ${k} Treffer`, 'nur Treffer', 'mindestens ein Treffer', 'kein Treffer', `zuerst ${k} Treffer, danach nur noch Nieten`];
        return { d: { t, i }, text: R`Eine Bernoulli-Kette hat die Länge $n=${n}$ und die Trefferwahrscheinlichkeit $p=0{,}${a}$. Zu welchem Ereignis gehört $${t}$?`, felder: [fest('', O, i)], tipp: 'Der Binomialkoeffizient zählt die möglichen Reihenfolgen. Fehlt er, ist die Reihenfolge festgelegt.', loesung: 'Richtig ist: ' + O[i] + '.' };
      }],
      [1, () => {
        const n = w([10, 20, 50]), k = z(3, 7), p = w([0.2, 0.3, 0.1]);
        return { text: R`$X$ ist binomialverteilt mit $n=${n}$ und $p=${D(p)}$. Gesucht ist die Wahrscheinlichkeit für mindestens ${k} Treffer. In welcher Zeile steckt der erste Fehler?`, zeilen: [R`Gesucht: $P(X\ge${k})$`, R`Gegenereignis: $P(X\ge${k})=1-P(X\le${k})$`, R`$\approx1-${D(kum(n, p, k), 4)}=${D(1 - kum(n, p, k), 4)}$`], falsch: 1, loesung: R`Das Gegenteil von „mindestens ${k}“ ist „höchstens ${k - 1}“. Sonst verschwindet der Fall $X=${k}$ spurlos. Richtig: $1-P(X\le${k - 1})\approx${D(1 - kum(n, p, k - 1), 4)}$.` };
      }, 'rot'],
      [1, () => {
        const [n, p, s] = w(SIG);
        return { text: R`Standardabweichung für $n=${n}$ und $p=${D(p)}$: In welcher Zeile steckt der erste Fehler?`, zeilen: [R`$\mu=${n}\cdot${D(p)}=${D(n * p)}$`, R`$\sigma=n\cdot p\cdot(1-p)=${D(n * p * (1 - p))}$`, R`Übliche Werte liegen also ungefähr zwischen ${Mathe.de(n * p - s * s)} und ${Mathe.de(n * p + s * s)}.`], falsch: 1, loesung: R`$n\cdot p\cdot(1-p)$ ist die Varianz. Für $\sigma$ fehlt die Wurzel: $\sigma=\sqrt{${D(n * p * (1 - p))}}=${s}$.` };
      }, 'rot'],
    ],
  };

  const sig = {
    id: 'sig', name: 'Prognose- und Konfidenzintervall', gewicht: 2,
    stolper: 'Prognose: p bekannt, Häufigkeit gesucht. Konfidenz: Häufigkeit bekannt, p gesucht.',
    merk: [
      R`2σ-Regel: Mit etwa 95 % Wahrscheinlichkeit liegt $X$ in $[\mu-2\sigma;\mu+2\sigma]$ (gut, wenn $\sigma>3$).`,
      R`Prognoseintervall für die relative Häufigkeit: $p\pm2\sqrt{\frac{p(1-p)}{n}}$.`,
      R`Konfidenzintervall für das unbekannte $p$ (Näherung): $h\pm2\sqrt{\frac{h(1-h)}{n}}$.`,
      R`Liegt die beobachtete Häufigkeit außerhalb des Prognoseintervalls zu $p$, schließt man dieses $p$ (vermutlich) aus.`,
      R`Stichprobenumfang für eine Intervalllänge von höchstens $\ell$, ungünstigster Fall $h=0{,}5$: $n\ge\frac{4}{\ell^2}$. Halbe Länge kostet also die vierfache Stichprobe.`,
    ],
    gen: [
      [2, () => {
        const [n, p, s] = w(SIG), m = n * p;
        return { d: { n, p, s }, text: R`Ein Glücksrad gewinnt mit $p=${D(p)}$. Bestimme mit der 2σ-Regel das 95-%-Prognoseintervall für die Anzahl der Gewinne bei $n=${n}$ Drehungen.`, felder: [zahl('von', m - 2 * s), zahl('bis', m + 2 * s)], tipp: R`$\mu\pm2\sigma$`, loesung: R`$\mu=${D(m)}$, $\sigma=${s}$, also $[${D(m - 2 * s)};${D(m + 2 * s)}]$.` };
      }],
      [2, () => {
        const n = w([100, 200, 400, 500, 1000]), p = w([0.1, 0.2, 0.3, 0.5, 0.6]), r = 2 * Math.sqrt(p * (1 - p) / n);
        return { d: { n, p, r }, text: R`Die Trefferwahrscheinlichkeit ist $p=${D(p)}$. In welchem Intervall liegt die <b>relative</b> Häufigkeit bei $n=${n}$ Versuchen mit etwa 95 % Wahrscheinlichkeit? Drei Nachkommastellen.`, felder: [zahl('von', p - r, P3), zahl('bis', p + r, P3)], tipp: R`$p\pm2\sqrt{\frac{p(1-p)}{n}}$, das ist $\mu\pm2\sigma$ geteilt durch $n$.`, loesung: R`$${D(p)}\pm2\sqrt{\frac{${D(p)}\cdot${D(1 - p)}}{${n}}}$, also etwa $[${D(p - r)};${D(p + r)}]$.` };
      }, 'cas'],
      [2, () => {
        const [n, p, s] = w(SIG), m = n * p, raus = w([true, false]), v = w([1, -1]), k = m + v * (raus ? 2 * s + z(1, s) : z(0, 2 * s - 1));
        return {
          d: { n, p, s, k, raus },
          text: R`Jemand behauptet, ein Zufallsgerät treffe mit $p=${D(p)}$. Bei ${n} Versuchen gibt es ${k} Treffer. Prüf die Behauptung mit der 2σ-Regel.`,
          felder: [zahl('Prognoseintervall von', m - 2 * s), zahl('bis', m + 2 * s), fest('Ist das Ergebnis mit der Behauptung verträglich?', JN, raus ? 1 : 0)],
          tipp: 'Rechne, als wäre die Behauptung wahr. Passt die Beobachtung dann ins Intervall?',
          loesung: R`$\mu=${D(m)}$, $\sigma=${s}$, Intervall $[${D(m - 2 * s)};${D(m + 2 * s)}]$. ` + (raus ? `${k} liegt außerhalb, das ist ein starkes Indiz gegen die Behauptung (ein Beweis ist es nicht).` : `${k} liegt darin, das Ergebnis ist verträglich. Bewiesen ist die Behauptung damit nicht.`),
        };
      }],
      [3, () => {
        const n = w([200, 400, 500, 1000]), h = w([0.1, 0.2, 0.3, 0.4, 0.45, 0.6]), r = 2 * Math.sqrt(h * (1 - h) / n);
        return { d: { n, h, r }, text: R`Bei einer Umfrage unter ${n} Personen antworten ${Math.round(n * h)} mit „Ja, Nudeln mit Tomatensoße sind ein vollwertiges Mittagessen“. Bestimme mit der 2σ-Regel (Näherung mit $h$ unter der Wurzel) das 95-%-Konfidenzintervall für den Anteil $p$, auf drei Nachkommastellen.`, felder: [zahl('von', h - r, P3), zahl('bis', h + r, P3)], tipp: R`$h=${D(h)}$, dann $h\pm2\sqrt{\frac{h(1-h)}{n}}$.`, loesung: R`$${D(h)}\pm2\sqrt{\frac{${D(h)}\cdot${D(1 - h)}}{${n}}}$, also etwa $[${D(h - r)};${D(h + r)}]$.` };
      }, 'cas'],
      [2, () => {
        const l = w([0.2, 0.1, 0.05, 0.04, 0.02]), n = Math.round(4 / l / l);
        return { d: { l, n }, text: R`Das 95-%-Konfidenzintervall für einen Anteil soll höchstens die Länge ${Mathe.de(l)} haben. Über den Anteil weiß man vorher nichts. Wie viele Personen muss man mindestens befragen?`, felder: [zahl('$n=$', n)], tipp: R`Die Länge ist $4\sqrt{\frac{h(1-h)}{n}}$, am größten für $h=0{,}5$.`, loesung: R`$4\cdot\frac{0{,}5}{\sqrt n}\le${D(l)}$, also $\sqrt n\ge${D(2 / l)}$ und $n\ge${n}$.` };
      }],
      [1, () => {
        const [q, ...o] = w([
          ['Man vervierfacht den Stichprobenumfang. Was passiert mit der Länge des Konfidenzintervalls?', 'Sie halbiert sich.', 'Sie viertelt sich.', 'Sie verdoppelt sich.', 'Sie bleibt gleich.'],
          ['Was bedeutet „95-%-Konfidenzintervall“?', 'Berechnet man aus sehr vielen Stichproben je ein Intervall, dann enthalten etwa 95 % davon das wahre p.', '95 % der Befragten liegen in dem Intervall.', 'Die relative Häufigkeit h liegt mit 95 % Wahrscheinlichkeit darin.', 'p schwankt, liegt aber in 95 % der Fälle im Intervall.'],
          ['p ist bekannt, gesucht ist ein Bereich für die Trefferzahl in der nächsten Stichprobe. Was brauchst du?', 'ein Prognoseintervall', 'ein Konfidenzintervall', 'den Stichprobenumfang für halbe Länge', 'eine Vierfeldertafel'],
          ['Eine Umfrage liefert h = 0,38. Gesucht ist ein Bereich für den unbekannten Anteil in der Bevölkerung. Was brauchst du?', 'ein Konfidenzintervall', 'ein Prognoseintervall', 'den Erwartungswert', 'die Normalverteilung mit μ = 0'],
          ['Bei welcher relativen Häufigkeit ist das Konfidenzintervall bei festem n am längsten?', 'bei h = 0,5', 'bei h = 0,1', 'bei h = 0,9', 'Die Länge hängt nicht von h ab.'],
        ]);
        return { text: q, felder: [wahl('', o)], tipp: R`Schau auf den Term $2\sqrt{\frac{h(1-h)}{n}}$ und darauf, was bekannt und was gesucht ist.`, loesung: 'Richtig ist: ' + o[0].replace(/\.$/, '') + '.' };
      }],
      [2, () => {
        const a = z(30, 40), b = a + z(4, 8);
        return { text: `Aus einer Umfrage ergibt sich für den Anteil p das 95-%-Konfidenzintervall [0,${a}; 0,${b}]. Eine der drei Deutungen ist falsch. Welche?`, zeilen: ['Das Verfahren liefert in etwa 95 % aller Stichproben ein Intervall, das den wahren Anteil enthält.', `Werte wie p = 0,${b + 10} passen schlecht zu dieser Umfrage.`, `95 % der Menschen haben einen Anteil zwischen 0,${a} und 0,${b}.`], falsch: 2, loesung: 'Das Intervall macht eine Aussage über den einen unbekannten Anteil p in der Bevölkerung, nicht über einzelne Menschen. Ein Mensch hat keinen Anteil von 0,37, höchstens eine Meinung.' };
      }, 'rot'],
      [1, () => {
        const n = w([100, 400, 500]);
        return { text: `Ein Konfidenzintervall aus n = ${n} Befragten ist zu lang, es soll nur noch halb so lang sein. In welcher Zeile steckt der erste Fehler?`, zeilen: [R`Die Länge ist $4\sqrt{\frac{h(1-h)}{n}}$.`, 'Halbe Länge braucht also doppelt so viele Befragte.', `${2 * n} Personen reichen.`], falsch: 1, loesung: R`$n$ steht unter der Wurzel. Damit $\frac{1}{\sqrt n}$ halb so groß wird, muss $n$ viermal so groß werden: ${4 * n} Personen. Genauigkeit ist teuer.` };
      }, 'rot'],
      [2, () => {
        const [n, p, s] = w(SIG.filter(q => q[2] >= 5)), m = n * p;
        return { text: R`Prognoseintervall für die absolute Häufigkeit mit $n=${n}$, $p=${D(p)}$: In welcher Zeile steckt der erste Fehler?`, zeilen: [R`$\mu=${D(m)}$ und $\sigma=${s}$`, R`$[\mu-\sigma;\mu+\sigma]=[${D(m - s)};${D(m + s)}]$`, 'Mit etwa 95 % Wahrscheinlichkeit liegt die Trefferzahl in diesem Intervall.'], falsch: 1, loesung: R`Für 95 % braucht man zwei Standardabweichungen: $[${D(m - 2 * s)};${D(m + 2 * s)}]$. Eine Standardabweichung reicht nur für etwa 68 %.` };
      }, 'rot'],
    ],
  };

  const glocke = (m, s) => x => Math.exp(-(((x - m) / s) ** 2) / 2) / (s * Math.sqrt(2 * Math.PI));
  const norm = {
    id: 'norm', name: 'Normalverteilung', gewicht: 1,
    stolper: 'Wahrscheinlichkeiten sind Flächen unter der Kurve, nicht die Höhe der Kurve.',
    merk: [
      R`Die Glockenkurve hat ihren Hochpunkt bei $\mu$ und die Wendestellen bei $\mu\pm\sigma$. Großes $\sigma$: breit und flach.`,
      R`σ-Regeln: etwa 68,3 % der Werte in $[\mu-\sigma;\mu+\sigma]$, 95,4 % in $[\mu-2\sigma;\mu+2\sigma]$, 99,7 % in $[\mu-3\sigma;\mu+3\sigma]$.`,
      R`Für einen einzelnen Wert gilt $P(X=a)=0$, also ist $P(X\le a)=P(X<a)$.`,
      R`Binomialverteilungen mit $\sigma>3$ lassen sich durch die Normalverteilung mit $\mu=np$ und $\sigma=\sqrt{np(1-p)}$ annähern.`,
      'Im CAS: Fläche von … bis … (kumuliert) für Wahrscheinlichkeiten, inverse Normalverteilung für gesuchte Grenzen.',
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
        return { d: { t, p }, text: R`Das Gewicht von Packungen ist normalverteilt mit $\mu=${m}$ g und $\sigma=${s}$ g. Mit welcher Wahrscheinlichkeit wiegt eine Packung höchstens ${Mathe.de(b)} g? Runde auf drei Nachkommastellen.`, felder: [zahl('$P=$', p, P3)], tipp: 'CAS: kumulierte Normalverteilung von −∞ bis zur Grenze.', loesung: R`$P(X\le${D(b)})\approx${D(p, 4)}$. Die Grenze liegt ${Mathe.de(Math.abs(t), 2)} Standardabweichungen ${t < 0 ? 'unter' : 'über'} $\mu$.` };
      }, 'cas'],
      [2, () => {
        const m = w([170, 175, 180]), s = w([6, 7, 8]), a = m + z(-10, -1), b = m + z(1, 12), v = phi((b - m) / s) - phi((a - m) / s);
        return { d: { m, s, a, b, v }, text: R`Die Körpergröße in einem Jahrgang ist ungefähr normalverteilt mit $\mu=${m}$ cm und $\sigma=${s}$ cm. Wie wahrscheinlich ist jemand zwischen ${a} cm und ${b} cm groß? Drei Nachkommastellen.`, felder: [zahl('$P=$', v, P3)], tipp: 'Fläche unter der Glockenkurve zwischen den beiden Grenzen.', loesung: R`$P(${a}\le X\le${b})\approx${D(v, 4)}$.` };
      }, 'cas'],
      [3, () => {
        const [q, t] = w([[0.95, 1.644854], [0.975, 1.959964], [0.99, 2.326348], [0.9, 1.281552]]), m = w([500, 250, 1000]), s = w([3, 4, 5, 8]), ist = m + t * s;
        return { d: { q, t, m, s }, text: R`Eine Maschine füllt Tüten, die Füllmenge ist normalverteilt mit $\sigma=${s}$ g. Höchstens ${pz(1 - q)} der Tüten sollen weniger als ${m} g enthalten. Auf welchen Mittelwert $\mu$ muss man sie mindestens einstellen? Eine Nachkommastelle.`, felder: [zahl(R`$\mu=$`, ist, { nach: 'g', tol: 0.06 })], tipp: R`Such $t$ mit $P(X<\mu-t\sigma)=${D(1 - q)}$ (inverse Normalverteilung für $\mu=0$, $\sigma=1$).`, loesung: R`$t\approx${D(t, 3)}$, also $\mu\ge${m}+${D(t, 3)}\cdot${s}\approx${D(ist, 1)}$ g.` };
      }, 'cas'],
      [1, () => {
        const m = [-1, 1.5], s = w([[0.6, 1.4], [1.4, 0.6]]), i = z(0, 1);
        const F = m.map((q, j) => glocke(q, s[j]));
        return {
          d: { s, i },
          text: R`Abgebildet sind die Dichten zweier Normalverteilungen, $f$ und $g$. ${i ? 'Welche hat das größere $\\mu$?' : R`Welche hat das größere $\sigma$?`}`,
          bild: { f: F[0], name: 'f', nameBei: m[0], farbe: '--f0', sicht: [-5, 6, -0.08, 0.82], frei: true, mehr: [{ f: F[1], name: 'g', nameBei: m[1], farbe: '--f1' }] },
          felder: [fest('', ['$f$', '$g$'], i ? 1 : s[0] > s[1] ? 0 : 1)],
          tipp: R`$\mu$ verschiebt die Kurve, $\sigma$ macht sie breiter und flacher.`,
          loesung: i ? R`$\mu$ ist die Stelle des Hochpunkts. Der von $g$ liegt weiter rechts.` : R`Die breitere, flachere Kurve hat das größere $\sigma$, das ist $${s[0] > s[1] ? 'f' : 'g'}$. Weil die Fläche immer 1 ist, muss sie flacher sein.`,
        };
      }],
      [2, () => {
        const [n, p, s] = w([[100, 0.5, 5], [400, 0.5, 10], [400, 0.2, 8], [25, 0.2, 2], [16, 0.5, 2], [100, 0.1, 3], [600, 0.4, 12], [225, 0.2, 6], [25, 0.8, 2]]);
        return { d: { n, p, s }, text: R`Eine Binomialverteilung mit $n=${n}$ und $p=${D(p)}$ soll durch eine Normalverteilung angenähert werden. Welche Kenngrößen nimmt man, und ist die Faustregel $\sigma>3$ erfüllt?`, felder: [zahl(R`$\mu=$`, n * p), zahl(R`$\sigma=$`, s), fest('Faustregel erfüllt?', JN, s > 3 ? 0 : 1)], tipp: 'Kenngrößen der Binomialverteilung übernehmen.', loesung: R`$\mu=${D(n * p)}$, $\sigma=\sqrt{${D(n * p * (1 - p))}}=${s}$. ${s > 3 ? 'Größer als 3, die Näherung ist brauchbar.' : s === 3 ? 'Genau 3 ist nicht größer als 3, die Faustregel ist also nicht erfüllt.' : 'Zu klein, lieber direkt mit der Binomialverteilung rechnen.'}` };
      }],
      [1, () => {
        const m = w([50, 100, 200]), s = w([5, 10]), a = m + s;
        const [q, ...o] = w([
          [R`Wie groß ist $P(X=${m})$?`, '0', '0,5', '1', '0,683'],
          [R`Wie groß ist $P(X\le${m})$?`, '0,5', '0', '0,683', '1'],
          [R`Welche Gleichung stimmt?`, R`$P(X\le${a})=P(X<${a})$`, R`$P(X\le${a})=P(X\ge${a})$`, R`$P(X\le${a})=0{,}683$`, R`$P(X=${a})=0{,}5$`],
          [R`Welche Wahrscheinlichkeit ist genauso groß wie $P(X\ge${a})$?`, R`$P(X\le${m - s})$`, R`$P(X\le${a})$`, R`$P(X\ge${m - s})$`, R`$P(X\le${m})$`],
        ]);
        return { text: R`$X$ ist normalverteilt mit $\mu=${m}$ und $\sigma=${s}$. ${q}`, felder: [wahl('', o)], tipp: 'Zeichne die Glocke und schraffiere die Fläche. Sie ist symmetrisch, und ein Strich hat keine Fläche.', loesung: 'Richtig ist: ' + o[0] + '.' };
      }],
      [1, () => {
        const m = w([100, 500, 250]), s = w([4, 5, 10]), a = m + s;
        return { text: R`$X$ ist normalverteilt mit $\mu=${m}$ und $\sigma=${s}$. Gesucht ist $P(X\ge${a})$. In welcher Zeile steckt der erste Fehler?`, zeilen: [R`Etwa 68,3 % der Werte liegen in $[${m - s};${a}]$.`, 'Außerhalb liegen also etwa 31,7 %.', R`$P(X\ge${a})\approx0{,}317$`], falsch: 2, loesung: R`Die 31,7 % verteilen sich auf beide Seiten. Rechts liegt nur die Hälfte: $P(X\ge${a})\approx0{,}159$.` };
      }, 'rot'],
      [2, () => {
        const s = w([4, 5, 6]), m = w([100, 250, 500]);
        return { text: R`Eine Größe ist normalverteilt mit $\mu=${m}$ und Varianz $\sigma^2=${s * s}$. Gesucht ist $P(X\le${m + s})$. In welcher Zeile steckt der erste Fehler?`, zeilen: [R`Im CAS eingeben: $\mu=${m}$, $\sigma=${s * s}$, obere Grenze ${m + s}`, R`$P(X\le${m + s})\approx${D(phi(1 / s), 3)}$`], falsch: 0, loesung: R`Gegeben ist die Varianz, das CAS will die Standardabweichung: $\sigma=\sqrt{${s * s}}=${s}$. Die Grenze liegt also eine Standardabweichung über $\mu$: $P\approx${D(phi(1), 3)}$.` };
      }, 'rot'],
    ],
  };

  Aufgaben.themen.push(zuf, bin, sig, norm);
})();
