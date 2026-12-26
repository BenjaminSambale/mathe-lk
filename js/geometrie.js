'use strict';
/* Vektoren und Analytische Geometrie. Aufbau der Themen wie in aufgaben.js */
(() => {
  const { R, Z, D, z, nz, w, misch, vz, kl, pt, vek, zahl, liste, wahl, fest, GRAD, dot, kreuz, len, pl, rv, rp, quad, eb, pm } = Aufgaben.h;
  const G = Math.PI / 180;
  const ab = (a, b) => pl(b, a, -1);                                      // Vektor von a nach b
  const ger = (n, p, u, r = 'r') => R`${n}:\ \vec x=${vek(p)}+${r}\cdot${vek(u)}`;
  const xyz = v => [zahl('$x=$', v[0]), zahl('$y=$', v[1]), zahl('$z=$', v[2])];
  const quadrate = v => v.map(x => (x < 0 ? `(${x})` : x) + '^2').join('+');
  const prod = (a, b) => a.map((x, i) => R`${i ? kl(x) : x}\cdot${kl(b[i])}`).join('+');
  /* Zwei Vektoren, die nicht parallel sind */
  const paar = (m = 3) => { let u, v; do { u = rv(m); v = rv(m); } while (!len(kreuz(u, v))); return [u, v]; };
  /* Vielfache erlaubt: Eingabe muss Vielfaches (nicht 0) von soll sein */
  const vielfach = soll => k => { const i = soll.findIndex(x => x), f = k[i] / soll[i]; return Math.abs(f) > 1e-9 && soll.every((x, j) => Math.abs(k[j] - f * x) < 1e-6 * (1 + Math.abs(f * x))); };
  const kurz = v => { const g = v.reduce((a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }, 0); return v.map(x => x / g); };
  const EINH = { nach: 'LE' };

  const vekt = {
    id: 'vek', name: 'Punkte und Vektoren', gewicht: 1,
    stolper: 'Spitze minus Fuß: Der Vektor von A nach B ist B minus A, nicht umgekehrt.',
    merk: [
      R`$\overrightarrow{AB}=\vec b-\vec a$, Betrag $|\vec a|=\sqrt{a_1^2+a_2^2+a_3^2}$. Der Betrag ist die Länge.`,
      R`Mittelpunkt der Strecke $AB$: $\vec m=\frac12(\vec a+\vec b)$.`,
      R`Zwei Vektoren sind linear abhängig, wenn sie parallel sind (Vielfache voneinander). Drei Vektoren sind linear abhängig, wenn sie in einer Ebene liegen.`,
      R`Punkte in der $xy$-Ebene haben $z=0$, Punkte auf der $x$-Achse haben $y=z=0$.`,
    ],
    gen: [
      [1, () => {
        const [v, l] = quad(), A = rp(), B = pl(A, v);
        return { d: { A, B, l }, text: R`Berechne den Abstand der Punkte $A${pt(...A)}$ und $B${pt(...B)}$.`, felder: [zahl('$|\\overrightarrow{AB}|=$', l)], tipp: 'Ende minus Anfang, dann Betrag.', loesung: R`$\overrightarrow{AB}=${vek(v)}$, Betrag $\sqrt{${v.map(x => x * x).join('+')}}=${l}$.` };
      }],
      [1, () => {
        const M = rp(), h = rv(3), A = pl(M, h, -1), B = pl(M, h);
        return { d: { A, B, M }, text: R`Bestimme den Mittelpunkt der Strecke von $A${pt(...A)}$ nach $B${pt(...B)}$.`, felder: xyz(M), tipp: 'Koordinatenweise den Durchschnitt bilden.', loesung: R`$\frac12\left(${vek(A)}+${vek(B)}\right)=${vek(M)}$, also $M${pt(...M)}$.` };
      }],
      [1, () => {
        const [u, v] = paar(), A = rp(3), B = pl(A, u), C = pl(B, v), P = pl(A, v);
        return { d: { A, B, C, P }, text: R`$A${pt(...A)}$, $B${pt(...B)}$ und $C${pt(...C)}$ sind drei Ecken eines Parallelogramms $ABCD$. Bestimme $D$.`, felder: xyz(P), tipp: R`In $ABCD$ gilt $\overrightarrow{AD}=\overrightarrow{BC}$. Eine Skizze verhindert, dass du die Ecken vertauschst.`, loesung: R`$\vec d=\vec a+\overrightarrow{BC}=${vek(A)}+${vek(v)}=${vek(P)}$, also $D${pt(...P)}$.` };
      }],
      [1, () => {
        const O = ['in der xy-Ebene', 'in der xz-Ebene', 'in der yz-Ebene', 'auf der x-Achse', 'auf der y-Achse', 'auf der z-Achse'], i = z(0, 5), a = () => nz(-6, 6);
        const P = [[a(), a(), 0], [a(), 0, a()], [0, a(), a()], [a(), 0, 0], [0, a(), 0], [0, 0, a()]][i];
        return { d: { P, i }, text: R`Wo liegt der Punkt $P${pt(...P)}$? Wähl die genaueste Beschreibung.`, felder: [fest('', O, i)], tipp: 'Welche Koordinaten sind null?', loesung: `Richtig ist: ${O[i]}. ` + (i < 3 ? 'Genau eine Koordinate ist null, und zwar die, die im Namen der Ebene nicht vorkommt.' : 'Zwei Koordinaten sind null, übrig bleibt die Achse der dritten.') };
      }],
      [2, () => {
        const u = [nz(-4, 4), nz(-4, 4), nz(-4, 4)], k = w([2, -2, 3, -1]), v = u.map(x => k * x), [i, j] = misch([0, 1, 2]);
        const T = (a, q, n) => R`\begin{pmatrix}` + a.map((x, m) => m === q ? n : Z(x)).join(R`\\`) + R`\end{pmatrix}`;
        return { d: { u, v, i, j }, text: R`Für welche Werte von $s$ und $t$ sind $\vec a=${T(u, i, 's')}$ und $\vec b=${T(v, j, 't')}$ parallel?`, felder: [zahl('$s=$', u[i]), zahl('$t=$', v[j])], tipp: R`In einer Zeile stehen zwei Zahlen. Daraus bekommst du den Faktor $k$ in $\vec b=k\cdot\vec a$.`, loesung: R`$\vec b=${k}\cdot\vec a$, also $t=${k}\cdot${kl(u[j])}=${v[j]}$ und $s=${v[i]}:${kl(k)}=${u[i]}$.` };
      }],
      [2, () => {
        const [a, b] = paar(), ja = w([true, false]), [r, s] = [nz(-2, 2), nz(-2, 2)], n = kreuz(a, b).map(Math.sign), c = pl(pl(a.map(x => r * x), b, s), n, ja ? 0 : 1);
        return { d: { a, b, c, ja }, text: R`Sind die Vektoren $${vek(a)}$, $${vek(b)}$ und $${vek(c)}$ linear abhängig, liegen sie also in einer Ebene?`, felder: [fest('', ['ja', 'nein'], ja ? 0 : 1)], tipp: R`Such $r$ und $s$ mit $r\,\vec a+s\,\vec b=\vec c$. Zwei Zeilen liefern $r$ und $s$, die dritte entscheidet.`, loesung: ja ? R`Ja: $${r}\cdot\vec a${pm(s)}\cdot\vec b=\vec c$.` : 'Nein: Zwei Zeilen des Gleichungssystems legen r und s fest, die dritte ist damit nicht erfüllt. Die drei Vektoren spannen den ganzen Raum auf.' };
      }],
      [2, () => {
        const [a, b] = paar(), r = nz(-3, 3), s = nz(-3, 3), c = pl(a.map(x => r * x), b, s);
        return { d: { a, b, c }, text: R`Bestimme $r$ und $s$ mit $r\cdot${vek(a)}+s\cdot${vek(b)}=${vek(c)}$.`, felder: [zahl('$r=$', r), zahl('$s=$', s)], tipp: 'Drei Zeilen, zwei Unbekannte: Zwei Zeilen zum Lösen, die dritte als Probe.', loesung: R`Das Gleichungssystem hat die Lösung $r=${r}$, $s=${s}$. Die Probe in allen drei Zeilen stimmt.` };
      }],
      [2, () => {
        const [a, h, l] = w([[2, 7, Math.sqrt(51)], [4, 1, 3], [4, 7, Math.sqrt(57)], [8, 2, 6], [6, 6, Math.sqrt(54)], [8, 7, 9]]);
        return { d: { a, h, l }, text: R`Eine gerade quadratische Pyramide (Zeltdach) hat die Grundfläche $A(0\,|\,0\,|\,0)$, $B(${a}\,|\,0\,|\,0)$, $C(${a}\,|\,${a}\,|\,0)$, $D(0\,|\,${a}\,|\,0)$ und die Höhe ${h}. Gib die Spitze $S$ an und berechne die Länge der Kante $AS$.`, felder: [...xyz([a / 2, a / 2, h]), zahl('$|\\overrightarrow{AS}|=$', l)], tipp: 'Die Spitze liegt senkrecht über der Mitte der Grundfläche.', loesung: R`$S(${a / 2}\,|\,${a / 2}\,|\,${h})$ und $|\overrightarrow{AS}|=\sqrt{${a / 2}^2+${a / 2}^2+${h}^2}=\sqrt{${Math.round(l * l)}}${Number.isInteger(l) ? `=${l}` : R`\approx${D(l, 2)}`}$.` };
      }],
      [1, () => {
        const A = [z(1, 5), -z(1, 4), z(0, 3)], B = pl(A, [z(1, 3), z(2, 5), -z(1, 3)]), v = ab(A, B), f = pl(A, B, -1);
        return { text: R`Gesucht ist $\overrightarrow{AB}$ für $A${pt(...A)}$ und $B${pt(...B)}$ und seine Länge. In welcher Zeile steckt der erste Fehler?`, zeilen: [R`$\overrightarrow{AB}=\vec a-\vec b$`, R`$=${vek(f)}$`, R`$|\overrightarrow{AB}|=\sqrt{${dot(f, f)}}$`], falsch: 0, loesung: R`Spitze minus Fuß: $\overrightarrow{AB}=\vec b-\vec a=${vek(v)}$. Die Länge stimmt am Ende zufällig trotzdem, die Richtung ist genau verkehrt herum. Wer so nach Hause läuft, kommt nicht an.` };
      }, 'rot'],
      [1, () => {
        const v = [z(1, 5), -z(2, 6), z(1, 4)], f = v[0] ** 2 - v[1] ** 2 + v[2] ** 2;
        return { text: R`Betrag von $\vec v=${vek(v)}$: In welcher Zeile steckt der erste Fehler?`, zeilen: [R`$|\vec v|=\sqrt{v_1^2+v_2^2+v_3^2}$`, R`$=\sqrt{${v[0] ** 2}-${v[1] ** 2}+${v[2] ** 2}}$`, R`$=\sqrt{${f}}$`], falsch: 1, loesung: R`$(${v[1]})^2=${v[1] ** 2}$ ist positiv: $|\vec v|=\sqrt{${dot(v, v)}}\approx${D(len(v), 2)}$. Unter dieser Wurzel steht nie ein Minus.` };
      }, 'rot'],
    ],
  };

  const skal = {
    id: 'skal', name: 'Skalar- und Vektorprodukt', gewicht: 2,
    stolper: 'Das Skalarprodukt ist eine Zahl, das Vektorprodukt ein Vektor.',
    merk: [
      R`$\vec a\cdot\vec b=a_1b_1+a_2b_2+a_3b_3$. Senkrecht genau dann, wenn das Skalarprodukt null ist.`,
      R`Winkel: $\cos\varphi=\frac{\vec a\cdot\vec b}{|\vec a|\cdot|\vec b|}$. Positiv: spitzer Winkel, negativ: stumpfer Winkel.`,
      R`$\vec a\times\vec b=\begin{pmatrix}a_2b_3-a_3b_2\\a_3b_1-a_1b_3\\a_1b_2-a_2b_1\end{pmatrix}$ steht senkrecht auf beiden Vektoren.`,
      R`$|\vec a\times\vec b|$ ist die Fläche des Parallelogramms, die Hälfte davon die Dreiecksfläche.`,
      R`Volumen einer dreiseitigen Pyramide: $\frac16\left|(\vec a\times\vec b)\cdot\vec c\right|$.`,
    ],
    gen: [
      [1, () => {
        const a = rv(), b = rv(), s = dot(a, b), i = s > 0 ? 0 : s < 0 ? 2 : 1;
        return { d: { a, b, s }, text: R`Berechne das Skalarprodukt von $\vec a=${vek(a)}$ und $\vec b=${vek(b)}$. Was sagt es über den Winkel zwischen den Vektoren?`, felder: [zahl(R`$\vec a\cdot\vec b=$`, s), fest('Der Winkel ist', ['kleiner als 90°', 'genau 90°', 'größer als 90°'], i)], tipp: 'Das Vorzeichen des Skalarprodukts ist das Vorzeichen des Kosinus.', loesung: R`$${prod(a, b)}=${s}$. ` + ['Positiv, also ist der Winkel spitz.', 'Null, also stehen die Vektoren senkrecht aufeinander.', 'Negativ, also ist der Winkel stumpf (oder 180°).'][i] };
      }],
      [1, () => {
        const a = [nz(-4, 4), nz(-4, 4), w([1, -1, 2])]; let b; do b = [z(-4, 4), z(-4, 4)]; while (!b[0] && !b[1]);
        const t = -(a[0] * b[0] + a[1] * b[1]) / a[2];
        return { d: { a, b, t }, text: R`Für welches $t$ sind $\vec a=${vek(a)}$ und $\vec b=\begin{pmatrix}${b[0]}\\${b[1]}\\t\end{pmatrix}$ orthogonal?`, felder: [zahl('$t=$', t)], tipp: 'Das Skalarprodukt muss null sein.', loesung: R`$${a[0] * b[0]}${vz(a[1] * b[1])}${pm(a[2], 't')}=0$, also $t=${Z(t)}$.` };
      }],
      [2, () => {
        const [a, b] = paar(4), c = kreuz(a, b);
        return { d: { a, b, c }, text: R`Berechne $${vek(a)}\times${vek(b)}$.`, felder: [zahl('x-Koordinate:', c[0]), zahl('y-Koordinate:', c[1]), zahl('z-Koordinate:', c[2])], tipp: 'Kontrolle: Das Ergebnis muss mit beiden Vektoren das Skalarprodukt 0 haben.', loesung: R`$${vek(c)}$. Probe: Beide Skalarprodukte sind 0.` };
      }],
      [2, () => {
        const [a, b] = paar(4), f = Math.acos(dot(a, b) / len(a) / len(b)) / G;
        return { d: { a, b, f }, text: R`Berechne den Winkel zwischen $\vec a=${vek(a)}$ und $\vec b=${vek(b)}$ in Grad. Eine Nachkommastelle genügt.`, felder: [zahl(R`$\varphi=$`, f, GRAD)], tipp: R`$\cos\varphi=\frac{\vec a\cdot\vec b}{|\vec a|\cdot|\vec b|}$, das Vorzeichen bleibt drin.`, loesung: R`$\cos\varphi=\frac{${dot(a, b)}}{\sqrt{${dot(a, a)}}\cdot\sqrt{${dot(b, b)}}}\approx${D(Math.cos(f * G), 4)}$, also $\varphi\approx${D(f, 1)}°$.` };
      }, 'cas'],
      [2, () => {
        const A = rp(3), [u, v] = paar(), c = kreuz(u, v), F = len(c) / 2;
        return { d: { u, v, F }, text: R`Berechne den Flächeninhalt des Dreiecks mit $A${pt(...A)}$, $B${pt(...pl(A, u))}$ und $C${pt(...pl(A, v))}$. Runde auf zwei Nachkommastellen.`, felder: [zahl('$F=$', F, { nach: 'FE' })], tipp: R`$F=\frac12|\overrightarrow{AB}\times\overrightarrow{AC}|$`, loesung: R`$\overrightarrow{AB}\times\overrightarrow{AC}=${vek(c)}$, $F=\frac12\sqrt{${dot(c, c)}}\approx${D(F, 2)}$.` };
      }, 'cas'],
      [2, () => {
        const [u, v] = w([[[1, 2, 2], [2, 1, -2]], [[2, 0, 1], [1, 3, -2]], [[3, 1, 0], [-1, 3, 2]], [[1, 1, 2], [2, 0, -1]], [[0, 2, 1], [3, 1, -2]], [[1, -1, 1], [2, 1, -1]]]), S = rp(3), i = z(0, 2), P = [];
        P[i] = S; P[(i + 1) % 3] = pl(S, u); P[(i + 2) % 3] = pl(S, v);
        const N = 'ABC';
        return { d: { P, i }, text: R`Das Dreieck mit $A${pt(...P[0])}$, $B${pt(...P[1])}$ und $C${pt(...P[2])}$ ist rechtwinklig. An welcher Ecke liegt der rechte Winkel?`, felder: [fest('', ['$A$', '$B$', '$C$'], i)], tipp: 'Berechne die drei Seitenvektoren und such das Skalarprodukt 0.', loesung: R`Bei $${N[i]}$: $\overrightarrow{${N[i]}${N[(i + 1) % 3]}}\cdot\overrightarrow{${N[i]}${N[(i + 2) % 3]}}=${prod(u, v)}=0$.` };
      }],
      [3, () => {
        let a, b, c, s; do { a = rv(3); b = rv(3); c = rv(3); s = dot(kreuz(a, b), c); } while (!s || s % 6);
        const A = rp(2), n = kreuz(a, b);
        return { d: { a, b, c }, text: R`Berechne das Volumen der dreiseitigen Pyramide mit den Ecken $A${pt(...A)}$, $B${pt(...pl(A, a))}$, $C${pt(...pl(A, b))}$ und $S${pt(...pl(A, c))}$.`, felder: [zahl('$V=$', Math.abs(s) / 6, { nach: 'VE' })], tipp: R`$V=\frac16\left|(\overrightarrow{AB}\times\overrightarrow{AC})\cdot\overrightarrow{AS}\right|$`, loesung: R`$\overrightarrow{AB}\times\overrightarrow{AC}=${vek(n)}$, Skalarprodukt mit $\overrightarrow{AS}=${vek(c)}$: $${s}$. $V=\frac{${Math.abs(s)}}{6}=${Math.abs(s) / 6}$.` };
      }],
      [2, () => {
        let a, b, c; do { a = [z(1, 3), z(1, 3), z(1, 3)]; b = [z(1, 3), z(4, 6), z(1, 3)]; c = kreuz(a, b); } while (!c[1]);
        return { text: R`Berechne $${vek(a)}\times${vek(b)}$. In welcher Zeile steckt der erste Fehler?`, zeilen: [R`Erste Koordinate: $${a[1]}\cdot${b[2]}-${a[2]}\cdot${b[1]}=${c[0]}$`, R`Zweite Koordinate: $${a[0]}\cdot${b[2]}-${a[2]}\cdot${b[0]}=${a[0] * b[2] - a[2] * b[0]}$`, R`Dritte Koordinate: $${a[0]}\cdot${b[1]}-${a[1]}\cdot${b[0]}=${c[2]}$`], falsch: 1, loesung: R`Die mittlere Zeile läuft andersherum: $${a[2]}\cdot${b[0]}-${a[0]}\cdot${b[2]}=${c[1]}$. Mit der Probe über das Skalarprodukt fällt das sofort auf.` };
      }, 'rot'],
      [2, () => {
        const [a, b] = w([[[1, 2, 2], [-2, -1, 0]], [[2, 1, 0], [-1, -2, 2]], [[1, 0, 2], [0, 1, -2]], [[3, 0, 1], [-1, 2, 0]]]), s = dot(a, b), f = Math.acos(s / len(a) / len(b)) / G;
        return { text: R`Winkel zwischen $\vec a=${vek(a)}$ und $\vec b=${vek(b)}$: In welcher Zeile steckt der erste Fehler?`, zeilen: [R`$\vec a\cdot\vec b=${s}$`, R`$\cos\varphi=\frac{${-s}}{\sqrt{${dot(a, a)}}\cdot\sqrt{${dot(b, b)}}}$, denn Winkel sind positiv.`, R`$\varphi\approx${D(180 - f, 1)}°$`], falsch: 1, loesung: R`Zwischen <b>Vektoren</b> darf der Winkel stumpf sein, das Minus bleibt: $\varphi\approx${D(f, 1)}°$. Den Betrag nimmt man nur beim Schnittwinkel von Geraden und Ebenen.` };
      }, 'rot'],
    ],
  };

  const gerade = {
    id: 'ger', name: 'Geraden im Raum', gewicht: 2,
    stolper: 'Nicht parallel heißt im Raum noch lange nicht, dass sie sich schneiden.',
    merk: [
      R`$g:\vec x=\vec p+r\cdot\vec u$. Stützvektor: irgendein Punkt der Geraden. Richtungsvektor: Differenz zweier Punkte.`,
      R`Punktprobe: Alle drei Zeilen müssen <b>dasselbe</b> $r$ liefern.`,
      R`Lage: Richtungsvektoren parallel? Ja: identisch oder echt parallel. Nein: Schnittpunkt oder windschief.`,
      R`Beim Gleichsetzen bekommt jede Gerade ihren <b>eigenen</b> Parameter.`,
      R`Schnittwinkel: $\cos\varphi=\frac{|\vec u\cdot\vec v|}{|\vec u|\cdot|\vec v|}$, mit Betrag, also höchstens 90°.`,
      R`Spurpunkte: Schnittpunkte mit den Koordinatenebenen, zum Beispiel $z=0$ für die $xy$-Ebene.`,
    ],
    gen: [
      [1, () => {
        const A = rp(), u = rv(3), ja = w([true, false]), r = w([-2, -1, 2, 3]), P = pl(A, u, r); let q = [0, 0, 0];
        if (!ja) { const i = u.findIndex(x => x); q[(i + 1) % 3] = w([1, -1]); }
        const Q = pl(P, q);
        return { d: { A, u, Q, ja }, text: R`Liegt der Punkt $P${pt(...Q)}$ auf der Geraden $${ger('g', A, u)}$?`, felder: [fest('', ['ja', 'nein'], ja ? 0 : 1)], tipp: R`Berechne $r$ aus einer Zeile und setz es in die anderen beiden ein.`, loesung: ja ? R`Ja, alle Zeilen passen zu $r=${r}$.` : R`Nein. Eine Zeile verlangt $r=${r}$, mindestens eine andere ist damit nicht erfüllt.` };
      }],
      [2, () => {
        const art = z(0, 3); let [u, v] = paar(), n = kreuz(u, v), S = rp(3), A, B;
        if (art === 0) { v = u.map(x => -2 * x); A = S; B = pl(S, u, 3); }
        else if (art === 1) { A = S; v = u.map(x => -2 * x); B = pl(S, n.map(Math.sign)); if (!len(kreuz(ab(A, B), u))) B = pl(B, [u[1], -u[0], 1]); }
        else if (art === 2) { A = pl(S, u, w([1, -1, 2])); B = pl(S, v, w([1, -1])); }
        else { A = S; B = pl(pl(S, u), n.map(Math.sign)); }
        return { d: { A, u, B, v, art }, text: R`Wie liegen die Geraden $${ger('g', A, u)}$ und $${ger('h', B, v, 's')}$ zueinander?`, felder: [fest('', ['identisch', 'echt parallel', 'schneiden sich in einem Punkt', 'windschief'], art)], tipp: 'Zuerst prüfen, ob die Richtungsvektoren Vielfache voneinander sind.', loesung: ['Die Richtungsvektoren sind Vielfache voneinander und der Stützpunkt von h liegt auf g: identisch.', 'Die Richtungsvektoren sind Vielfache voneinander, der Stützpunkt von h liegt aber nicht auf g: echt parallel.', R`Die Richtungsvektoren sind nicht parallel, und das Gleichungssystem hat genau eine Lösung: Schnittpunkt $S${pt(...S)}$.`, 'Die Richtungsvektoren sind nicht parallel, und das Gleichungssystem hat keine Lösung: windschief.'][art] };
      }],
      [2, () => {
        const [u, v] = paar(), S = rp(4), r = w([1, -1, 2]), s = w([1, -1, 2]), A = pl(S, u, -r), B = pl(S, v, -s);
        return { d: { A, u, B, v, S }, text: R`Die Geraden $${ger('g', A, u)}$ und $${ger('h', B, v, 's')}$ schneiden sich. Bestimme den Schnittpunkt.`, felder: xyz(S), tipp: 'Gleichsetzen, zwei Zeilen lösen, dritte Zeile als Probe. Dann einen der Parameter einsetzen.', loesung: R`$r=${r}$, $s=${s}$, also $S${pt(...S)}$.` };
      }],
      [2, () => {
        const [u, v] = paar(4), S = rp(3), f = Math.acos(Math.abs(dot(u, v)) / len(u) / len(v)) / G;
        return { d: { u, v, f }, text: R`$${ger('g', S, u)}$ und $${ger('h', S, v, 's')}$ schneiden sich im gemeinsamen Stützpunkt. Berechne den Schnittwinkel (höchstens 90°) auf eine Nachkommastelle.`, felder: [zahl(R`$\varphi=$`, f, GRAD)], tipp: 'Nur die Richtungsvektoren zählen. Betrag im Zähler nicht vergessen.', loesung: R`$\cos\varphi=\frac{|${dot(u, v)}|}{\sqrt{${dot(u, u)}}\cdot\sqrt{${dot(v, v)}}}$, also $\varphi\approx${D(f, 1)}°$.` };
      }, 'cas'],
      [2, () => {
        const i = z(0, 2), E = ['yz', 'xz', 'xy'][i], k = 'xyz'[i], P = rp(5), u = rv(3); P[i] = 0; if (!u[i]) u[i] = w([1, -1, 2]);
        const r = w([1, -1, 2, -2]), A = pl(P, u, -r);
        return { d: { A, u, P, i }, text: R`In welchem Punkt durchstößt $${ger('g', A, u)}$ die $${E}$-Ebene?`, felder: xyz(P), tipp: R`In der $${E}$-Ebene ist $${k}=0$.`, loesung: R`$${A[i]}${pm(u[i], 'r')}=0$ ergibt $r=${r}$, Spurpunkt $S${pt(...P)}$.` };
      }],
      [2, () => {
        const [v, l] = quad(), steig = v.map(Math.abs), A = [z(-5, 5), z(-5, 5), 0], t = z(2, 6), H = steig[2] * t, P = pl(A, steig, t);
        return {
          d: { A, v: steig, l, t, P },
          text: R`Eine Lieferdrohne mit Döner startet in $A${pt(...A)}$ und fliegt mit $\vec x=${vek(A)}+t\cdot${vek(steig)}$ (Angaben in m, $t$ in s). Wie schnell ist sie, und wann ist sie ${H} m hoch?`,
          felder: [zahl('Geschwindigkeit:', l, { nach: 'm/s' }), zahl('$t=$', t, { nach: 's' })],
          tipp: 'Pro Sekunde kommt einmal der Richtungsvektor dazu. Seine Länge ist die Geschwindigkeit.',
          loesung: R`$|\vec v|=\sqrt{${quadrate(steig)}}=${l}$ m/s. Höhe: $${steig[2]}t=${H}$ für $t=${t}$. Der Döner ist dann in $${pt(...P)}$ und hoffentlich noch warm.`,
        };
      }],
      [2, () => {
        const u = [nz(-3, 3), nz(-3, 3), nz(-3, 3)], k = w([2, -1, -2, 3]), v = u.map(x => k * x), i = z(0, 2), A = rp(3), B = pl(A, [1, 1, 0]);
        const T = R`\begin{pmatrix}` + u.map((x, j) => j === i ? 'a' : x).join(R`\\`) + R`\end{pmatrix}`;
        return { d: { u, v, i }, text: R`Für welches $a$ sind $g_a:\ \vec x=${vek(A)}+r\cdot${T}$ und $${ger('h', B, v, 's')}$ parallel?`, felder: [zahl('$a=$', u[i])], tipp: 'Die Richtungsvektoren müssen Vielfache voneinander sein.', loesung: R`Aus den anderen beiden Zeilen folgt der Faktor ${k}: $${k}\cdot a=${v[i]}$, also $a=${u[i]}$.` };
      }],
      [1, () => {
        const [u, v] = w([[[1, 0, 2], [0, 1, 1]], [[2, 1, 0], [1, 1, 1]], [[1, -1, 0], [0, 2, 1]], [[1, 2, 1], [1, 0, -1]]]);
        return { text: R`Lagebeziehung zweier Geraden mit den Richtungsvektoren $${vek(u)}$ und $${vek(v)}$: In welcher Zeile steckt der erste Fehler?`, zeilen: ['Die Richtungsvektoren sind keine Vielfachen voneinander.', 'Die Geraden sind also weder identisch noch echt parallel.', 'Folglich schneiden sie sich in genau einem Punkt.'], falsch: 2, loesung: 'Im Raum können Geraden aneinander vorbeilaufen: windschief, wie zwei Flugzeuge auf verschiedenen Höhen. Ob es einen Schnittpunkt gibt, entscheidet erst das Gleichungssystem.' };
      }, 'rot'],
      [2, () => {
        const S = [z(2, 5), z(2, 5), z(2, 5)], u = [1, 1, 0], v = [0, 1, 1], A = pl(S, u, -2), B = pl(S, v, -1);
        return { text: R`Schnitt von $${ger('g', A, u)}$ und $${ger('h', B, v)}$: In welcher Zeile steckt der erste Fehler?`, zeilen: [R`Gleichsetzen: $${vek(A)}+r\cdot${vek(u)}=${vek(B)}+r\cdot${vek(v)}$`, R`Erste Zeile: $${A[0]}+r=${B[0]}$, also $r=2$`, R`Zweite Zeile: $${A[1]}+2=${B[1]}+2$, das ist falsch.`, 'Die Geraden schneiden sich nicht.'], falsch: 0, loesung: R`Beide Geraden benutzen denselben Buchstaben. Jede braucht ihren eigenen Parameter: mit $r=2$ und $s=1$ findest du $S${pt(...S)}$. Zwei Leute können zur selben Kreuzung kommen, ohne gleichzeitig da zu sein.` };
      }, 'rot'],
    ],
  };

  const ebene = {
    id: 'ebene', name: 'Ebenen und ihre Gleichungen', gewicht: 2,
    stolper: 'Die Zahlen vor x, y und z bilden den Normalenvektor. Er steht senkrecht auf der Ebene, er liegt nicht darin.',
    merk: [
      R`Parameterform $\vec x=\vec p+r\,\vec u+s\,\vec v$, Koordinatenform $ax+by+cz=d$ mit Normalenvektor $\vec n=\begin{pmatrix}a\\b\\c\end{pmatrix}$.`,
      R`Parameterform → Koordinatenform: $\vec n=\vec u\times\vec v$, dann $d=\vec n\cdot\vec p$.`,
      R`Achsenschnittpunkte (Spurpunkte): zwei Koordinaten null setzen.`,
      R`Fehlt eine Variable in der Gleichung, ist die Ebene parallel zu dieser Achse (oder enthält sie).`,
      R`Hessesche Normalform: durch $|\vec n|$ teilen. Dann steht rechts (als Betrag) der Abstand zum Ursprung.`,
    ],
    gen: [
      [1, () => {
        const n = rv(4), P = rp(4), l = dot(n, P), ja = w([true, false]), d = ja ? l : l + nz(-4, 4);
        return { d: { n, P, d, l }, text: R`Liegt $P${pt(...P)}$ in der Ebene $E:\ ${eb(n)}=${d}$?`, felder: [zahl('Linke Seite nach dem Einsetzen:', l), fest('$P$ liegt in $E$:', ['ja', 'nein'], ja ? 0 : 1)], tipp: 'Koordinaten einsetzen und mit der rechten Seite vergleichen.', loesung: R`$${prod(n, P)}=${l}${ja ? '' : R`\neq${d}`}$, ${ja ? 'das passt.' : 'also liegt der Punkt nicht in der Ebene.'}` };
      }],
      [1, () => {
        const s = [nz(-4, 4), nz(-4, 4), nz(-4, 4)], k = w([12, 24, -12]), n = s.map(x => k / x);
        return { d: { n, k, s }, text: R`In welchen Punkten schneidet $E:\ ${eb(n)}=${k}$ die Koordinatenachsen?`, felder: [zahl('x-Achse: $x=$', s[0]), zahl('y-Achse: $y=$', s[1]), zahl('z-Achse: $z=$', s[2])], tipp: R`Auf der $x$-Achse sind $y$ und $z$ null.`, loesung: R`$S_x${pt(s[0], 0, 0)}$, $S_y${pt(0, s[1], 0)}$, $S_z${pt(0, 0, s[2])}$. Diese drei Punkte verbindest du im Schrägbild zum Spurdreieck.` };
      }],
      [2, () => {
        const A = [z(-2, 3), z(-2, 3), z(-2, 3)], [u, v] = paar(2), n = kreuz(u, v), d = dot(n, A), m = [...n, d];
        return {
          d: { A, u, v, n, d }, text: R`Bestimme eine Koordinatenform $ax+by+cz=d$ der Ebene $E:\ \vec x=${vek(A)}+r\cdot${vek(u)}+s\cdot${vek(v)}$. Vielfache sind auch richtig.`,
          felder: [zahl('$a=$', n[0]), zahl('$b=$', n[1]), zahl('$c=$', n[2]), zahl('$d=$', d)], pruef: vielfach(m),
          tipp: 'Normalenvektor mit dem Vektorprodukt berechnen, dann den Stützpunkt einsetzen.', loesung: R`$\vec n=${vek(n)}$, $d=\vec n\cdot\vec p=${d}$, also $${eb(n)}=${d}$.`,
        };
      }],
      [2, () => {
        const A = rp(3), [u, v] = paar(2), n = kurz(kreuz(u, v)), d = dot(n, A), B = pl(A, u), C = pl(A, v);
        return {
          d: { A, B, C, n, d }, text: R`Die Ebene $E$ enthält $A${pt(...A)}$, $B${pt(...B)}$ und $C${pt(...C)}$. Bestimme eine Koordinatenform $ax+by+cz=d$. Vielfache sind auch richtig.`,
          felder: [zahl('$a=$', n[0]), zahl('$b=$', n[1]), zahl('$c=$', n[2]), zahl('$d=$', d)], pruef: vielfach([...n, d]),
          tipp: R`Zwei Richtungsvektoren: $\overrightarrow{AB}$ und $\overrightarrow{AC}$.`, loesung: R`$\overrightarrow{AB}\times\overrightarrow{AC}=${vek(kreuz(u, v))}$, gekürzt $\vec n=${vek(n)}$. $A$ einsetzen: $d=${d}$. Probe: Alle drei Punkte erfüllen $${eb(n)}=${d}$.`,
        };
      }],
      [2, () => {
        const [n, l] = quad(), k = z(0, 6), d = w([1, -1]) * k * l;
        return { d: { n, l, d, k }, text: R`Gegeben ist $E:\ ${eb(n)}=${d}$. Bestimme die Länge des Normalenvektors und den Abstand der Ebene vom Ursprung.`, felder: [zahl(R`$|\vec n|=$`, l), zahl('Abstand:', k, EINH)], tipp: 'Hessesche Normalform: durch die Länge des Normalenvektors teilen.', loesung: R`$|\vec n|=\sqrt{${quadrate(n)}}=${l}$. HNF: $\frac{${eb(n)}}{${l}}=${d / l}$, Abstand $${k}$.` };
      }],
      [2, () => {
        const a = nz(-4, 5), b = nz(-4, 5), d = nz(-9, 9);
        const [n, i] = w([[[a, b, 0], 2], [[a, 0, b], 1], [[0, a, b], 0], [[a, 0, 0], 3], [[0, a, 0], 4], [[0, 0, a], 5]]);
        const O = ['parallel zur x-Achse', 'parallel zur y-Achse', 'parallel zur z-Achse', 'parallel zur yz-Ebene', 'parallel zur xz-Ebene', 'parallel zur xy-Ebene'];
        return { d: { n, i }, text: R`Welche besondere Lage hat die Ebene $E:\ ${eb(n)}=${d}$? Wähl die genaueste Beschreibung.`, felder: [fest('', O, i)], tipp: 'Welche Variablen fehlen? Über die sagt die Gleichung nichts, sie dürfen beliebig sein.', loesung: `Richtig ist: ${O[i]}. ` + (i < 3 ? `Die Variable ${'xyz'[i]} kommt nicht vor, in diese Richtung kann man in der Ebene beliebig weit laufen.` : 'Zwei Variablen fehlen, die dritte ist fest.') };
      }],
      [2, () => {
        const u = rv(4), P = rp(3), A = rp(3), d = dot(u, P);
        return { d: { u, P, d }, text: R`Die Ebene $E$ steht senkrecht auf $${ger('g', A, u)}$ und enthält $P${pt(...P)}$. Sie hat die Form $${eb(u)}=d$. Bestimme $d$.`, felder: [zahl('$d=$', d)], tipp: R`Der Richtungsvektor von $g$ ist Normalenvektor von $E$. Der Stützpunkt von $g$ ist nur Ablenkung.`, loesung: R`$P$ einsetzen: $${prod(u, P)}=${d}$.` };
      }],
      [3, () => {
        const a = nz(-4, 4), n = [nz(-3, 3), nz(-3, 3)], P = [nz(-3, 3), z(-3, 3), z(-3, 3)], d = a * P[0] + n[0] * P[1] + n[1] * P[2];
        return { d: { a, n, P, d }, text: R`Für welches $a$ enthält die Ebene $E_a:\ ax${pm(n[0], 'y')}${pm(n[1], 'z')}=${d}$ den Punkt $P${pt(...P)}$?`, felder: [zahl('$a=$', a)], tipp: 'Einsetzen und nach a auflösen.', loesung: R`$${P[0]}a${vz(n[0] * P[1])}${vz(n[1] * P[2])}=${d}$, also $a=${a}$.` };
      }],
      [2, () => {
        const p = [z(1, 3), z(1, 3), z(1, 3)], [u, v] = w([[[1, 0, 1], [0, 1, 1]], [[1, 1, 0], [0, 1, 2]], [[2, 1, 0], [0, 1, 1]]]), n = kreuz(u, v), d = dot(n, p);
        return { text: R`$E:\ \vec x=${vek(p)}+r\cdot${vek(u)}+s\cdot${vek(v)}$ soll in Koordinatenform. In welcher Zeile steckt der erste Fehler?`, zeilen: [R`Der Normalenvektor ist der Stützvektor: $\vec n=${vek(p)}$`, R`Stützpunkt einsetzen: $d=${dot(p, p)}$`, R`$E:\ ${eb(p)}=${dot(p, p)}$`], falsch: 0, loesung: R`Der Stützvektor zeigt nur zu einem Punkt der Ebene. Senkrecht auf der Ebene steht $\vec n=\vec u\times\vec v=${vek(n)}$, also $E:\ ${eb(n)}=${d}$.` };
      }, 'rot'],
      [2, () => {
        const n = [z(1, 4), z(1, 4), z(1, 4)], p = [z(1, 3), -z(1, 3), z(1, 3)], d = dot(n, p);
        return { text: R`Gesucht ist die Ebene mit $\vec n=${vek(n)}$ durch $P${pt(...p)}$. In welcher Zeile steckt der erste Fehler?`, zeilen: [R`Ansatz: $${eb(n)}=d$`, R`$P$ einsetzen: $d=${n[0] * p[0]}+${-n[1] * p[1]}+${n[2] * p[2]}=${n[0] * p[0] - n[1] * p[1] + n[2] * p[2]}$`, R`$E:\ ${eb(n)}=${n[0] * p[0] - n[1] * p[1] + n[2] * p[2]}$`], falsch: 1, loesung: R`$${n[1]}\cdot(${p[1]})=${n[1] * p[1]}$, das Minus ist verschwunden. Richtig: $d=${d}$.` };
      }, 'rot'],
    ],
  };

  const lage = {
    id: 'lage', name: 'Schnitte und Schnittwinkel', gewicht: 2,
    stolper: 'Gerade und Ebene: Sinus. Alles andere: Kosinus.',
    merk: [
      R`Gerade und Ebene: Gerade in die Koordinatenform einsetzen. Eine Lösung: Schnittpunkt. Keine: parallel. Alle $r$: Gerade liegt in der Ebene.`,
      R`$\vec n\cdot\vec u=0$ bedeutet: Gerade und Ebene sind <b>parallel</b> (oder $g$ liegt in $E$), weil $\vec n$ senkrecht auf der Ebene steht.`,
      R`Winkel Gerade–Ebene: $\sin\varphi=\frac{|\vec n\cdot\vec u|}{|\vec n|\cdot|\vec u|}$.`,
      R`Winkel Ebene–Ebene: $\cos\varphi=\frac{|\vec n_1\cdot\vec n_2|}{|\vec n_1|\cdot|\vec n_2|}$.`,
      R`Die Schnittgerade zweier Ebenen hat die Richtung $\vec n_1\times\vec n_2$.`,
    ],
    gen: [
      [2, () => {
        const S = rp(3); let n, u; do { n = rv(3); u = rv(3); } while (!dot(n, u));
        const r = w([1, -1, 2]), A = pl(S, u, -r);
        return { d: { S, n, u, A, d: dot(n, S) }, text: R`In welchem Punkt schneidet $${ger('g', A, u)}$ die Ebene $E:\ ${eb(n)}=${dot(n, S)}$?`, felder: xyz(S), tipp: 'Die Koordinaten der Geraden in die Ebenengleichung einsetzen und nach r auflösen.', loesung: R`Einsetzen liefert $r=${r}$, also $S${pt(...S)}$.` };
      }],
      [1, () => {
        const art = z(0, 2), n = rv(3); let u; do u = art === 2 ? rv(3) : kreuz(n, rv(2)); while (!len(u) || (art === 2 && !dot(n, u)));
        if (art < 2) u = kurz(u);
        const A = rp(3), d = dot(n, A) + (art === 1 ? nz(-5, 5) : art === 2 ? z(-5, 5) : 0);
        return { d: { A, u, n, d, art }, text: R`Wie liegt $${ger('g', A, u)}$ zur Ebene $E:\ ${eb(n)}=${d}$?`, felder: [fest('', ['$g$ liegt in $E$', '$g$ ist echt parallel zu $E$', '$g$ schneidet $E$ in einem Punkt'], art)], tipp: R`Zuerst $\vec n\cdot\vec u$. Ist es null, entscheidet die Punktprobe mit dem Stützpunkt.`, loesung: R`$\vec n\cdot\vec u=${dot(n, u)}$. ` + [R`Der Stützpunkt erfüllt die Gleichung ($${dot(n, A)}=${d}$), also liegt $g$ in $E$.`, R`Der Stützpunkt erfüllt die Gleichung nicht ($${dot(n, A)}\neq${d}$), also echt parallel.`, 'Nicht null, also gibt es genau einen Schnittpunkt.'][art] };
      }],
      [2, () => {
        let n, u; do { n = rv(4); u = rv(4); } while (!dot(n, u) || !len(kreuz(n, u)));
        const f = Math.asin(Math.abs(dot(n, u)) / len(n) / len(u)) / G, A = rp(3), d = z(-6, 9);
        return { d: { n, u, f }, text: R`Unter welchem Winkel schneidet $${ger('g', A, u)}$ die Ebene $E:\ ${eb(n)}=${d}$? Eine Nachkommastelle genügt.`, felder: [zahl(R`$\varphi=$`, f, GRAD)], tipp: 'Der Normalenvektor steht senkrecht auf der Ebene. Deshalb hier der Sinus.', loesung: R`$\sin\varphi=\frac{|${dot(n, u)}|}{\sqrt{${dot(n, n)}}\cdot\sqrt{${dot(u, u)}}}$, also $\varphi\approx${D(f, 1)}°$.` };
      }, 'cas'],
      [2, () => {
        const [n, m] = paar(4), f = Math.acos(Math.abs(dot(n, m)) / len(n) / len(m)) / G;
        return { d: { n, m, f }, text: R`Berechne den Schnittwinkel der Ebenen $E:\ ${eb(n)}=${z(-6, 9)}$ und $F:\ ${eb(m)}=${z(-6, 9)}$. Eine Nachkommastelle genügt.`, felder: [zahl(R`$\varphi=$`, f, GRAD)], tipp: 'Der Winkel zwischen den Ebenen ist der Winkel zwischen den Normalenvektoren (höchstens 90°).', loesung: R`$\cos\varphi=\frac{|${dot(n, m)}|}{\sqrt{${dot(n, n)}}\cdot\sqrt{${dot(m, m)}}}$, also $\varphi\approx${D(f, 1)}°$.` };
      }, 'cas'],
      [1, () => {
        const art = z(0, 2), n = rv(3), d = nz(-5, 6), k = w([2, -1, -2, 3]), m = art === 2 ? paar()[1] : n.map(x => k * x), par = !len(kreuz(n, m)), e = art === 0 ? k * d : art === 1 ? k * d + nz(-4, 4) : z(-5, 6);
        const i = par ? (m.every((x, j) => Math.abs(x * d - n[j] * e) < 1e-9) ? 0 : 1) : 2;
        return { d: { n, d, m, e, i }, text: R`Wie liegen $E:\ ${eb(n)}=${d}$ und $F:\ ${eb(m)}=${e}$ zueinander?`, felder: [fest('', ['identisch', 'echt parallel', 'schneiden sich in einer Geraden'], i)], tipp: 'Vergleich zuerst die Normalenvektoren, dann die rechten Seiten.', loesung: ['Die ganze Gleichung ist ein Vielfaches der anderen: identisch.', 'Die linken Seiten sind Vielfache voneinander, die rechten Seiten passen nicht dazu: echt parallel.', 'Die Normalenvektoren sind nicht parallel, also schneiden sich die Ebenen in einer Geraden.'][i] };
      }],
      [2, () => {
        const [n, m] = paar(3), u = kurz(kreuz(n, m));
        return { d: { n, m, u }, text: R`Bestimme einen Richtungsvektor der Schnittgeraden von $E:\ ${eb(n)}=${z(-5, 5)}$ und $F:\ ${eb(m)}=${z(-5, 5)}$. Vielfache sind auch richtig.`, felder: xyz(u), pruef: vielfach(u), tipp: 'Die Schnittgerade steht senkrecht auf beiden Normalenvektoren.', loesung: R`$\vec n_1\times\vec n_2=${vek(kreuz(n, m))}$, zum Beispiel $\vec u=${vek(u)}$.` };
      }],
      [3, () => {
        const n = [nz(-3, 3), nz(-3, 3), nz(-3, 3)], u = [nz(-3, 3), nz(-3, 3)], a = -(n[0] * u[0] + n[1] * u[1]) / n[2], A = rp(3), d = dot(n, A) + nz(-4, 4);
        return { d: { n, u, a }, text: R`Für welches $a$ ist $g_a:\ \vec x=${vek(A)}+r\cdot\begin{pmatrix}${u[0]}\\${u[1]}\\a\end{pmatrix}$ parallel zur Ebene $E:\ ${eb(n)}=${d}$?`, felder: [zahl('$a=$', a)], tipp: R`$\vec n\cdot\vec u=0$.`, loesung: R`$${n[0] * u[0]}${vz(n[1] * u[1])}${pm(n[2], 'a')}=0$, also $a=${Z(a)}$. Der Stützpunkt liegt nicht in $E$, die Gerade ist also echt parallel.` };
      }],
      [2, () => {
        const [n, u] = w([[[1, 2, 2], [2, 0, 1]], [[2, 1, 2], [1, 2, 1]], [[0, 3, 4], [1, 2, 2]], [[2, 2, 1], [1, 0, 2]]]), q = Math.abs(dot(n, u)) / len(n) / len(u), c = Math.acos(q) / G;
        return { text: R`Schnittwinkel zwischen der Geraden mit $\vec u=${vek(u)}$ und der Ebene mit $\vec n=${vek(n)}$: In welcher Zeile steckt der erste Fehler?`, zeilen: [R`$|\vec n\cdot\vec u|=${Math.abs(dot(n, u))}$`, R`$|\vec n|=${len(n)}$ und $|\vec u|=\sqrt{${dot(u, u)}}$`, R`$\cos\varphi=\frac{${Math.abs(dot(n, u))}}{${len(n)}\cdot\sqrt{${dot(u, u)}}}$`, R`$\varphi\approx${D(c, 1)}°$`], falsch: 2, loesung: R`Mit dem Kosinus bekommst du den Winkel zum <b>Normalenvektor</b>. Zur Ebene fehlt der Rest bis 90°, also Sinus: $\varphi\approx${D(90 - c, 1)}°$.` };
      }, 'rot'],
      [1, () => {
        const [n, u] = w([[[1, 2, 1], [1, -1, 1]], [[2, 1, -1], [1, 0, 2]], [[1, 1, 1], [2, -1, -1]], [[3, 0, 1], [1, 2, -3]]]);
        return { text: R`Lage von $g$ mit $\vec u=${vek(u)}$ zu $E:\ ${eb(n)}=5$: In welcher Zeile steckt der erste Fehler?`, zeilen: [R`$\vec n\cdot\vec u=${prod(n, u)}=0$`, R`Skalarprodukt null heißt senkrecht.`, R`Also steht $g$ senkrecht auf $E$.`], falsch: 2, loesung: R`Senkrecht stehen hier $\vec n$ und $\vec u$. Weil $\vec n$ selbst senkrecht auf $E$ steht, läuft $g$ <b>parallel</b> zu $E$ (oder liegt darin). Senkrecht wäre $g$, wenn $\vec u$ ein Vielfaches von $\vec n$ wäre.` };
      }, 'rot'],
    ],
  };

  const abst = {
    id: 'abst', name: 'Abstände', gewicht: 2,
    stolper: 'Durch die Länge des Normalenvektors teilen, sonst ist es kein Abstand.',
    merk: [
      R`Punkt–Ebene (HNF): $d=\frac{|n_1p_1+n_2p_2+n_3p_3-d_E|}{|\vec n|}$ für $E:\ n_1x+n_2y+n_3z=d_E$.`,
      R`Gerade–Ebene und Ebene–Ebene (parallel): irgendeinen Punkt nehmen, dann Punkt–Ebene.`,
      R`Punkt–Gerade: $d=\frac{|\overrightarrow{AP}\times\vec u|}{|\vec u|}$ mit $A$ auf $g$.`,
      R`Windschiefe Geraden: $d=\frac{|\overrightarrow{AB}\cdot\vec n|}{|\vec n|}$ mit $\vec n=\vec u\times\vec v$.`,
      R`Lotfußpunkt: Gerade durch $P$ mit Richtung $\vec n$ mit der Ebene schneiden. Zum Spiegelpunkt geht man den Weg noch einmal.`,
    ],
    gen: [
      [2, () => {
        const [n, l] = quad(), P = rp(), k = z(1, 6), d = dot(n, P) - w([1, -1]) * k * l;
        return { d: { n, P, d, k }, text: R`Berechne den Abstand des Punktes $P${pt(...P)}$ von der Ebene $E:\ ${eb(n)}=${d}$.`, felder: [zahl('Abstand:', k, EINH)], tipp: R`Hessesche Normalform, $|\vec n|=${l}$.`, loesung: R`$\frac{|${dot(n, P)}-${kl(d)}|}{${l}}=\frac{${k * l}}{${l}}=${k}$` };
      }],
      [2, () => {
        const [n, l] = quad(), a = z(-9, 9), k = z(1, 5), e = a + w([1, -1]) * k * l;
        return { d: { n, a, e, k }, text: R`Berechne den Abstand der parallelen Ebenen $E:\ ${eb(n)}=${a}$ und $F:\ ${eb(n)}=${e}$.`, felder: [zahl('Abstand:', k, EINH)], tipp: 'Die linken Seiten stimmen überein. Es zählt nur die Differenz rechts, geteilt durch die Länge von n.', loesung: R`$\frac{|${e}-${kl(a)}|}{|\vec n|}=\frac{${k * l}}{${l}}=${k}$` };
      }],
      [2, () => {
        const [n, l] = quad(), k = z(1, 5), A = rp(3), d = dot(n, A) - w([1, -1]) * k * l; let u; do u = kreuz(n, rv(2)); while (!len(u)); u = kurz(u);
        return { d: { n, A, u, d, k }, text: R`Die Gerade $${ger('g', A, u)}$ ist parallel zu $E:\ ${eb(n)}=${d}$. Prüfe das und berechne den Abstand.`, felder: [zahl(R`$\vec n\cdot\vec u=$`, 0), zahl('Abstand:', k, EINH)], tipp: 'Alle Punkte der Geraden sind gleich weit weg. Nimm den Stützpunkt.', loesung: R`$\vec n\cdot\vec u=0$, also parallel. Abstand des Stützpunkts: $\frac{|${dot(n, A)}-${kl(d)}|}{${l}}=${k}$.` };
      }],
      [3, () => {
        const A = rp(3), [u, q] = paar(), P = pl(A, q), c = kreuz(q, u), a = len(c) / len(u);
        return { d: { A, u, P, a }, text: R`Berechne den Abstand des Punktes $P${pt(...P)}$ von der Geraden $${ger('g', A, u)}$. Runde auf zwei Nachkommastellen.`, felder: [zahl('Abstand:', a, EINH)], tipp: R`$d=\frac{|\overrightarrow{AP}\times\vec u|}{|\vec u|}$`, loesung: R`$\overrightarrow{AP}\times\vec u=${vek(c)}$, $d=\frac{\sqrt{${dot(c, c)}}}{\sqrt{${dot(u, u)}}}\approx${D(a, 2)}$.` };
      }, 'cas'],
      [3, () => {
        const [u, v] = paar(), n = kreuz(u, v), A = rp(3); let q; do q = rv(4); while (!dot(q, n));
        const B = pl(A, q), a = Math.abs(dot(q, n)) / len(n);
        return { d: { A, u, B, v, a }, text: R`Die Geraden $${ger('g', A, u)}$ und $${ger('h', B, v, 's')}$ sind windschief. Berechne ihren Abstand auf zwei Nachkommastellen.`, felder: [zahl('Abstand:', a, EINH)], tipp: R`$\vec n=\vec u\times\vec v$, dann $\frac{|\overrightarrow{AB}\cdot\vec n|}{|\vec n|}$.`, loesung: R`$\vec n=${vek(n)}$, $\overrightarrow{AB}=${vek(q)}$, $d=\frac{|${dot(q, n)}|}{\sqrt{${dot(n, n)}}}\approx${D(a, 2)}$.` };
      }, 'cas'],
      [3, () => {
        const n = w([[1, 1, 1], [1, 2, 2], [2, 1, -1], [1, 0, 2], [1, -1, 2], [2, 2, -1], [0, 1, -1]]), F = rp(3), k = w([1, -1, 2, -2]), P = pl(F, n, k), S = pl(F, n, -k), d = dot(n, F);
        return { d: { n, F, P, S, d }, text: R`Spiegle den Punkt $P${pt(...P)}$ an der Ebene $E:\ ${eb(n)}=${d}$. Gib den Spiegelpunkt $P'$ an.`, felder: xyz(S), tipp: R`Lotgerade durch $P$ mit Richtung $\vec n$ aufstellen, Fußpunkt bestimmen, dann denselben Weg noch einmal gehen.`, loesung: R`Lotgerade in $E$ einsetzen: $r=${-k}$, Fußpunkt $F${pt(...F)}$. Noch einmal denselben Schritt: $P'${pt(...S)}$.` };
      }],
      [2, () => {
        const [n, l] = quad(), P = rp(3), k = z(1, 4), m = dot(n, P);
        return { d: { n, P, k, l: [m - k * l, m + k * l] }, text: R`Für welche Werte von $d$ hat $P${pt(...P)}$ von der Ebene $E:\ ${eb(n)}=d$ den Abstand ${k}?`, felder: [liste('$d=$', [m - k * l, m + k * l])], tipp: 'Betragsgleichung: Die Ebene kann auf beiden Seiten des Punktes liegen.', loesung: R`$\frac{|${m}-d|}{${l}}=${k}$, also $${m}-d=\pm${k * l}$ und $d=${m - k * l}$ oder $d=${m + k * l}$.` };
      }],
      [1, () => {
        const [n, l] = w([[[1, 2, 2], 3], [[2, 3, 6], 7], [[2, 1, 2], 3], [[4, 4, 7], 9]]), P = [z(1, 3), z(1, 3), z(1, 3)], k = z(2, 4), d = dot(n, P) - k * l;
        return { text: R`Abstand von $P${pt(...P)}$ zu $E:\ ${eb(n)}=${d}$: In welcher Zeile steckt der erste Fehler?`, zeilen: [R`$P$ einsetzen: $${prod(n, P)}=${dot(n, P)}$`, R`Differenz zur rechten Seite: $${dot(n, P)}-${kl(d)}=${k * l}$`, R`Der Abstand ist also ${k * l}.`], falsch: 2, loesung: R`Es fehlt das Teilen durch $|\vec n|=${l}$: Abstand $\frac{${k * l}}{${l}}=${k}$. Sonst würde sich der Abstand verdoppeln, sobald jemand die Gleichung mit 2 multipliziert. Das wäre praktisch beim Einparken, ist aber falsch.` };
      }, 'rot'],
      [2, () => {
        const u = [2, 1, 2], c = w([[1, 0, 1], [0, 1, 1], [1, 1, 0]]), A = rp(2), P = pl(A, c), q = kreuz(c, u);
        return { text: R`Abstand von $P${pt(...P)}$ zu $${ger('g', A, u)}$: In welcher Zeile steckt der erste Fehler?`, zeilen: [R`$\overrightarrow{AP}=${vek(c)}$`, R`$|\overrightarrow{AP}|=\sqrt{${dot(c, c)}}\approx${D(len(c), 2)}$`, R`Der Abstand von $P$ zu $g$ ist etwa ${Mathe.de(len(c), 2)}.`], falsch: 2, loesung: R`Das ist nur der Abstand zum Stützpunkt. Gesucht ist die <b>kürzeste</b> Verbindung: $\frac{|\overrightarrow{AP}\times\vec u|}{|\vec u|}=\frac{\sqrt{${dot(q, q)}}}{3}\approx${D(len(q) / 3, 2)}$.` };
      }, 'rot'],
    ],
  };

  Aufgaben.themen.push(vekt, skal, gerade, ebene, lage, abst);
})();
