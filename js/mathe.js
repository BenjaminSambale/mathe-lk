'use strict';
/* Rechenkern: Terme lesen, auswerten, ableiten, als TeX ausgeben, Nullstellen suchen.
   Kein eval, keine Abhängigkeiten. */
const Mathe = (() => {
  const FN = {
    sin: Math.sin, cos: Math.cos, tan: Math.tan, ln: Math.log, exp: Math.exp, wurzel: Math.sqrt,
  };
  const NAMEN = ['wurzel', 'sqrt', 'sin', 'cos', 'tan', 'exp', 'ln', 'pi'];

  /* ---------- Bausteine ---------- */
  const N = v => ({ t: 'n', v });
  const V = n => ({ t: 'v', n });
  const E = { t: 'c', n: 'e' };
  const PI = { t: 'c', n: 'pi' };
  const istN = (a, v) => a.t === 'n' && (v === undefined || a.v === v);
  const glatt = v => Math.abs(v - Math.round(v * 1e6) / 1e6) < 1e-12;

  /* ---------- Einlesen ---------- */
  function zerlege(s) {
    s = s.toLowerCase()
      .replace(/[−–]/g, '-').replace(/[·×∙]/g, '*').replace(/[:÷]/g, '/')
      .replace(/²/g, '^2').replace(/³/g, '^3').replace(/⁴/g, '^4').replace(/π/g, 'pi')
      .replace(/√/g, 'wurzel').replace(/\*\*/g, '^').replace(/[[{]/g, '(').replace(/[\]}]/g, ')');
    const aus = [];
    let i = 0;
    while (i < s.length) {
      const rest = s.slice(i);
      if (/^\s/.test(rest)) { i++; continue; }
      const z = rest.match(/^(\d+(?:[.,]\d+)?|[.,]\d+)/);
      if (z) { aus.push({ t: 'zahl', v: parseFloat(z[0].replace(',', '.')) }); i += z[0].length; continue; }
      if (/^(abs|betrag)/.test(rest)) throw new Error('Schreib den Betrag von x als wurzel(x^2).');
      if (/^log/.test(rest)) throw new Error('Schreib ln(…) für den natürlichen Logarithmus.');
      const f = NAMEN.find(n => rest.startsWith(n));
      if (f) {
        i += f.length;
        aus.push(f === 'pi' ? { t: 'name', v: 'pi' } : { t: 'fn', v: f === 'sqrt' ? 'wurzel' : f });
        continue;
      }
      if (/^[a-z]/.test(rest)) { aus.push({ t: 'name', v: rest[0] }); i++; continue; }
      if ('+-*/^()'.includes(rest[0])) { aus.push({ t: rest[0] }); i++; continue; }
      throw new Error('Das Zeichen „' + rest[0] + '“ verstehe ich nicht.');
    }
    return aus;
  }

  function lies(text, erlaubt = ['x']) {
    const tk = zerlege(text);
    let p = 0;
    const da = t => p < tk.length && tk[p].t === t;
    const faktorBeginnt = () => p < tk.length && ['zahl', 'name', 'fn', '('].includes(tk[p].t);

    function summe() {
      let a = produkt();
      while (da('+') || da('-')) {
        const op = tk[p++].t;
        const b = produkt();
        a = { t: op, a, b };
      }
      return a;
    }
    function produkt() {
      let a = vorzeichen();
      for (;;) {
        if (da('*') || da('/')) { const op = tk[p++].t; a = { t: op, a, b: vorzeichen() }; }
        else if (faktorBeginnt()) a = { t: '*', a, b: potenz() };
        else return a;
      }
    }
    function vorzeichen() {
      if (da('-')) { p++; return { t: 'neg', a: vorzeichen() }; }
      if (da('+')) { p++; return vorzeichen(); }
      return potenz();
    }
    function potenz() {
      const b = atom();
      if (da('^')) {
        p++;
        let vz = false;
        while (da('-') || da('+')) { if (tk[p].t === '-') vz = !vz; p++; }
        const e = potenz();
        return { t: '^', a: b, b: vz ? { t: 'neg', a: e } : e };
      }
      return b;
    }
    function atom() {
      const k = tk[p];
      if (!k) throw new Error('Der Term ist noch nicht vollständig.');
      if (k.t === 'zahl') { p++; return N(k.v); }
      if (k.t === 'name') {
        p++;
        if (k.v === 'e' && !erlaubt.includes('e')) return E;
        if (k.v === 'pi') return PI;
        if (!erlaubt.includes(k.v)) throw new Error('Die Variable „' + k.v + '“ kommt hier nicht vor.');
        return V(k.v);
      }
      if (k.t === 'fn') {
        p++;
        let hoch = null;
        if (da('^')) { p++; hoch = atom(); }
        const arg = da('(') ? atom() : potenz();
        const f = k.v === 'exp' ? { t: '^', a: E, b: arg } : { t: 'f', n: k.v, a: arg };
        return hoch ? { t: '^', a: f, b: hoch } : f;
      }
      if (k.t === '(') {
        p++;
        const a = summe();
        if (!da(')')) throw new Error('Es fehlt eine schließende Klammer.');
        p++;
        return a;
      }
      throw new Error('Der Term ist noch nicht vollständig.');
    }
    if (!tk.length) throw new Error('Hier fehlt noch eine Eingabe.');
    const a = summe();
    if (p < tk.length) throw new Error(tk[p].t === ')' ? 'Eine schließende Klammer ist zu viel.' : 'Der Term lässt sich nicht lesen.');
    return a;
  }

  /* ---------- Auswerten ---------- */
  function bau(n) {
    if (n.t === 'n') { const v = n.v; return () => v; }
    if (n.t === 'c') { const v = n.n === 'e' ? Math.E : Math.PI; return () => v; }
    if (n.t === 'v') { const k = n.n; return u => u[k]; }
    const a = bau(n.a);
    if (n.t === 'neg') return u => -a(u);
    if (n.t === 'f') { const f = FN[n.n]; return u => f(a(u)); }
    const b = bau(n.b);
    switch (n.t) {
      case '+': return u => a(u) + b(u);
      case '-': return u => a(u) - b(u);
      case '*': return u => a(u) * b(u);
      case '/': return u => a(u) / b(u);
      default: return u => Math.pow(a(u), b(u));
    }
  }
  const wert = (n, u = {}) => bau(n)(u);

  function variablen(n, m = new Set()) {
    if (n.t === 'v') m.add(n.n);
    if (n.a) variablen(n.a, m);
    if (n.b) variablen(n.b, m);
    return m;
  }

  /* ---------- Vereinfachen beim Zusammenbauen ---------- */
  const key = n => n.t === 'n' ? String(n.v) : n.t === 'v' || n.t === 'c' ? n.n
    : n.t === 'f' ? n.n + '(' + key(n.a) + ')' : n.t === 'neg' ? '-(' + key(n.a) + ')'
      : '(' + key(n.a) + n.t + key(n.b) + ')';
  const koeff = n => istN(n) ? [n.v, N(1)] : n.t === '*' && istN(n.a) ? [n.a.v, n.b] : n.t === 'neg'
    ? (([c, r]) => [-c, r])(koeff(n.a)) : [1, n];

  function faktoren(n) {
    if (n.t === '*') return [...faktoren(n.a), ...faktoren(n.b)];
    if (n.t === 'neg') return [N(-1), ...faktoren(n.a)];
    return [n];
  }
  const istExp = n => n.t === '^' && n.a.t === 'c' && n.a.n === 'e';
  function eAusklammern(a, b, op) {
    const fa = faktoren(a), fb = faktoren(b);
    const i = fa.findIndex(istExp);
    if (i < 0) return null;
    const j = fb.findIndex(f => key(f) === key(fa[i]));
    if (j < 0) return null;
    const ohne = (l, k) => l.filter((_, m) => m !== k).reduce((p, f) => mal(p, f), N(1));
    return mal(op(ohne(fa, i), ohne(fb, j)), fa[i]);
  }

  function plus(a, b) {
    if (istN(a) && istN(b)) return N(a.v + b.v);
    if (istN(a, 0)) return b;
    if (istN(b, 0)) return a;
    const [ca, ra] = koeff(a), [cb, rb] = koeff(b);
    if (key(ra) === key(rb)) return mal(N(ca + cb), ra);
    const aus = eAusklammern(a, b, plus);
    if (aus) return aus;
    if (b.t === 'neg') return minus(a, b.a);
    if (istN(b) && b.v < 0) return { t: '-', a, b: N(-b.v) };
    if (b.t === '*' && istN(b.a) && b.a.v < 0) return { t: '-', a, b: mal(N(-b.a.v), b.b) };
    return { t: '+', a, b };
  }
  function minus(a, b) {
    if (istN(a) && istN(b)) return N(a.v - b.v);
    if (istN(b, 0)) return a;
    if (istN(a, 0)) return neg(b);
    const [ca, ra] = koeff(a), [cb, rb] = koeff(b);
    if (key(ra) === key(rb)) return mal(N(ca - cb), ra);
    const aus = eAusklammern(a, b, minus);
    if (aus) return aus;
    if (b.t === 'neg') return plus(a, b.a);
    if (istN(b) && b.v < 0) return { t: '+', a, b: N(-b.v) };
    return { t: '-', a, b };
  }
  function neg(a) {
    if (istN(a)) return N(a.v === 0 ? 0 : -a.v);
    if (a.t === 'neg') return a.a;
    if (a.t === '*' && istN(a.a)) return mal(N(-a.a.v), a.b);
    return { t: 'neg', a };
  }
  const potTeil = n => n.t === '^' && istN(n.b) ? [n.a, n.b.v] : [n, 1];
  function mal(a, b) {
    if (istN(a) && istN(b)) return N(a.v * b.v);
    if (istN(a, 0) || istN(b, 0)) return N(0);
    if (istN(a, 1)) return b;
    if (istN(b, 1)) return a;
    if (istN(b)) return mal(b, a);
    if (istN(a, -1)) return neg(b);
    if (a.t === 'neg') return neg(mal(a.a, b));
    if (b.t === 'neg') return neg(mal(a, b.a));
    if (istN(a)) {
      if (b.t === '*' && istN(b.a)) return mal(N(a.v * b.a.v), b.b);
      if (b.t === '/' && istN(b.b) && glatt(a.v / b.b.v)) return mal(N(a.v / b.b.v), b.a);
      return { t: '*', a, b };
    }
    if (a.t === '*' && istN(a.a)) return mal(a.a, mal(a.b, b));
    if (b.t === '*' && istN(b.a)) return mal(b.a, mal(a, b.b));
    const [ba, ea] = potTeil(a), [bb, eb] = potTeil(b);
    if (!istN(ba) && key(ba) === key(bb)) return hoch(ba, N(ea + eb));
    return { t: '*', a, b };
  }
  function durch(a, b) {
    if (istN(a, 0)) return N(0);
    if (istN(b, 1)) return a;
    if (istN(a) && istN(b) && glatt(a.v / b.v)) return N(a.v / b.v);
    if (a.t === 'neg') return neg(durch(a.a, b));
    if (istN(b)) {
      const [c, r] = koeff(a);
      if (c !== 1 && glatt(c / b.v)) return mal(N(c / b.v), r);
    }
    return { t: '/', a, b };
  }
  function hoch(a, b) {
    if (istN(b, 0)) return N(1);
    if (istN(b, 1)) return a;
    if (istN(a) && istN(b)) { const v = Math.pow(a.v, b.v); if (Number.isFinite(v) && glatt(v) && Math.abs(v) < 1e6) return N(v); }
    if (a.t === '^' && istN(a.b) && istN(b) && Number.isInteger(a.b.v) && Number.isInteger(b.v)) return hoch(a.a, N(a.b.v * b.v));
    return { t: '^', a, b };
  }
  function einfach(n) {
    if (!n.a) return n;
    const a = einfach(n.a);
    if (n.t === 'neg') return neg(a);
    if (n.t === 'f') return istN(a, 0) && n.n === 'sin' ? N(0) : { t: 'f', n: n.n, a };
    const b = einfach(n.b);
    return { '+': plus, '-': minus, '*': mal, '/': durch, '^': hoch }[n.t](a, b);
  }
  function setze(n, u) {
    if (n.t === 'v') return n.n in u ? N(u[n.n]) : n;
    if (!n.a) return n;
    return n.b ? { t: n.t, a: setze(n.a, u), b: setze(n.b, u) } : { ...n, a: setze(n.a, u) };
  }

  /* ---------- Ableiten ---------- */
  function ableiten(n, x = 'x') {
    const d = m => ableiten(m, x);
    const konst = m => !variablen(m).has(x);
    if (konst(n)) return N(0);
    switch (n.t) {
      case 'v': return N(1);
      case 'neg': return neg(d(n.a));
      case '+': return plus(d(n.a), d(n.b));
      case '-': return minus(d(n.a), d(n.b));
      case '*':
        if (konst(n.a)) return mal(n.a, d(n.b));
        if (konst(n.b)) return mal(n.b, d(n.a));
        return plus(mal(d(n.a), n.b), mal(n.a, d(n.b)));
      case '/':
        if (konst(n.b)) return durch(d(n.a), n.b);
        if (konst(n.a)) return neg(durch(mal(n.a, d(n.b)), hoch(n.b, N(2))));
        return durch(minus(mal(d(n.a), n.b), mal(n.a, d(n.b))), hoch(n.b, N(2)));
      case '^':
        if (konst(n.b)) return mal(mal(n.b, hoch(n.a, einfach(minus(n.b, N(1))))), d(n.a));
        if (konst(n.a)) return n.a.t === 'c' && n.a.n === 'e' ? mal(d(n.b), n) : mal(mal({ t: 'f', n: 'ln', a: n.a }, d(n.b)), n);
        return mal(n, plus(mal(d(n.b), { t: 'f', n: 'ln', a: n.a }), durch(mal(n.b, d(n.a)), n.a)));
      default: {
        const i = d(n.a);
        if (n.n === 'sin') return mal(i, { t: 'f', n: 'cos', a: n.a });
        if (n.n === 'cos') return neg(mal(i, { t: 'f', n: 'sin', a: n.a }));
        if (n.n === 'tan') return durch(i, hoch({ t: 'f', n: 'cos', a: n.a }, N(2)));
        if (n.n === 'ln') return durch(i, n.a);
        return durch(i, mal(N(2), n));
      }
    }
  }

  /* ---------- Zahlen und TeX ---------- */
  function de(v, stellen = 3) {
    if (!Number.isFinite(v)) return v > 0 ? '∞' : v < 0 ? '−∞' : '–';
    let s = (Math.round(v * 10 ** stellen) / 10 ** stellen).toFixed(stellen);
    if (s.includes('.')) s = s.replace(/\.?0+$/, '');
    if (s === '-0') s = '0';
    return s.replace('.', ',').replace('-', '−');
  }
  const deTex = (v, stellen = 3) => de(v, stellen).replace(',', '{,}').replace('−', '-').replace('∞', '\\infty ');
  /* Ganze Zahl, sonst gekürzter Bruch mit kleinem Nenner, sonst Dezimalzahl */
  function bruch(v, maxNenner = 130) {
    for (let q = 1; q <= maxNenner; q++) {
      const z = v * q;
      if (Math.abs(z - Math.round(z)) < 1e-9) {
        const r = Math.round(z);
        if (q === 1) return String(r === 0 ? 0 : r);
        return (r < 0 ? '-' : '') + '\\frac{' + Math.abs(r) + '}{' + q + '}';
      }
    }
    return deTex(v, 4);
  }

  function tex(n) {
    const rang = m => ({ '+': 1, '-': 1, neg: 1.2, '*': m.t === '*' && m.a.t === 'n' && m.a.v < 0 ? 1.2 : 2, '/': 3.5, '^': 3, f: 3.2, n: m.v < 0 ? 1.2 : 4, v: 4, c: 4 })[m.t];
    const t = (m, p) => {
      const s = roh(m);
      return rang(m) < p ? '\\left(' + s + '\\right)' : s;
    };
    function roh(m) {
      switch (m.t) {
        case 'n': return deTex(m.v, 4);
        case 'v': return m.n;
        case 'c': return m.n === 'e' ? '\\mathrm{e}' : '\\pi';
        case 'neg': return '-' + t(m.a, 1.5);
        case '+': return t(m.a, 1) + '+' + t(m.b, 1.5);
        case '-': return t(m.a, 1) + '-' + t(m.b, 1.5);
        case '*': {
          const l = m.a.t === 'n' ? roh(m.a) : t(m.a, 2), r = t(m.b, 2);
          const eng = m.a.t === 'n' ? !/^(\d|\\frac)/.test(r) : /^[a-z](\^\{[^}]*\})?$/.test(r) && !/\\(sin|cos|ln|left|right|mathrm)/.test(l);
          return l + (eng ? ' ' : '\\cdot ') + r;
        }
        case '/': return '\\frac{' + roh(m.a) + '}{' + roh(m.b) + '}';
        case '^': return t(m.a, 4) + '^{' + roh(m.b) + '}';
        default: {
          if (m.n === 'wurzel') return '\\sqrt{' + roh(m.a) + '}';
          return '\\' + m.n + '\\left(' + roh(m.a) + '\\right)';
        }
      }
    }
    return roh(n);
  }

  /* ---------- Nullstellen und besondere Punkte ---------- */
  function wurzeln(g, lo, hi, n = 1600) {
    const r = [];
    const h = (hi - lo) / n;
    const vz = v => v >= 0 ? 1 : -1;
    let x0 = lo - 0.37 * h, y0 = g(x0);
    for (let i = 1; i <= n + 1; i++) {
      const x1 = lo + (i - 0.37) * h, y1 = g(x1);
      if (Number.isFinite(y0) && Number.isFinite(y1) && vz(y0) !== vz(y1)) {
        let a = x0, b = x1;
        const sa = vz(y0);
        for (let k = 0; k < 70; k++) { const m = (a + b) / 2; if (vz(g(m)) === sa) a = m; else b = m; }
        const x = (a + b) / 2;
        if (Math.abs(g(x)) <= 1e-6 * (1 + Math.abs(y0) + Math.abs(y1)) && x >= lo - 1e-9 && x <= hi + 1e-9) r.push(sauber(x));
      }
      x0 = x1; y0 = y1;
    }
    return r;
  }
  const sauber = v => { const r = Math.round(v * 1e6) / 1e6; return Math.abs(v - r) < 1e-8 ? (r === 0 ? 0 : r) : v; };

  function merkmale(f, f1, f2, lo, hi, n) {
    const extrem = wurzeln(f1, lo, hi, n).map(x => {
      const h = 1e-4 * (1 + Math.abs(x));
      return { x, y: sauber(f(x)), art: f1(x - h) > 0 ? 'H' : 'T' };
    }).filter(p => Number.isFinite(p.y));
    const wende = wurzeln(f2, lo, hi, n).map(x => ({ x, y: sauber(f(x)), art: Math.abs(f1(x)) < 1e-6 ? 'S' : 'W' }))
      .filter(p => Number.isFinite(p.y));
    const nst = wurzeln(f, lo, hi, n);
    for (const p of extrem) if (Math.abs(p.y) < 1e-7 && !nst.some(x => Math.abs(x - p.x) < 1e-4)) nst.push(p.x);
    return { nst: nst.sort((a, b) => a - b), extrem, wende };
  }

  /* Verhalten für x gegen plus oder minus unendlich, numerisch abgeschätzt */
  function grenze(f, richtung) {
    const w = [];
    for (let x = 10.37; x <= 1e8; x *= 2) {
      const y = f(richtung * x);
      if (y === Infinity || y === -Infinity) return y;
      if (Number.isNaN(y)) break;
      w.push(y);
    }
    if (w.length < 3) return NaN;
    const l = w.slice(-9), d = l.slice(1).map((y, i) => y - l[i]);
    const letzte = Math.abs(d[d.length - 1]);
    if (letzte < 1e-5 * (1 + Math.abs(l[l.length - 1])) && letzte <= Math.abs(d[0]) + 1e-15) return sauber(Math.round(l[l.length - 1] * 1e4) / 1e4);
    if (d.every(q => q > 0) && letzte >= 0.5 * Math.abs(d[0])) return Infinity;
    if (d.every(q => q < 0) && letzte >= 0.5 * Math.abs(d[0])) return -Infinity;
    return null;
  }

  function integral(f, a, b, n = 400) {
    const h = (b - a) / n;
    let s = f(a) + f(b);
    for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h);
    return s * h / 3;
  }

  /* ---------- Eingaben der Lernenden ---------- */
  const vorne = s => s.trim().replace(/^[a-zα-ω][\w₀-₉′″']*(\([a-z\d]\))?\s*=\s*/i, '');
  function zahl(s) {
    s = vorne(s).replace(/°|€/g, '');
    if (/^\s*[-−]?[\d.,]+\s*%\s*$/.test(s)) s = s.replace('%', '');
    const v = wert(lies(s, []));
    if (!Number.isFinite(v)) throw new Error('Das ergibt keine Zahl.');
    return v;
  }
  function liste(s) {
    if (/^\s*(keine?|leer|-)\s*$/i.test(s)) return [];
    const aus = [];
    for (const teil of s.split(/;|\bund\b|\boder\b|,\s+/)) {
      if (!teil.trim()) continue;
      const t = vorne(teil);
      if (/^\s*(±|\+\/?-)/.test(t)) { const v = zahl(t.replace(/^\s*(±|\+\/?-)/, '')); aus.push(v, -v); }
      else aus.push(zahl(t));
    }
    if (!aus.length) throw new Error('Hier fehlt noch eine Eingabe.');
    return aus;
  }
  const PROBE = [0.31, 0.73, 1.17, 1.9, 2.63, 3.71, -0.43, -1.29, -2.57];
  function gleich(a, b, x = 'x', stellen = PROBE) {
    const f = bau(a), g = bau(b);
    let n = 0;
    for (const s of stellen) {
      const u = { [x]: s }, p = f(u), q = g(u);
      if (!Number.isFinite(q)) continue;
      if (!Number.isFinite(p) || Math.abs(p - q) > 1e-6 * (1 + Math.abs(q))) return false;
      n++;
    }
    return n >= 3;
  }

  return {
    lies, bau, wert, variablen, einfach, setze, ableiten, tex, de, deTex, bruch,
    wurzeln, merkmale, grenze, integral, zahl, liste, gleich, vorne, sauber,
  };
})();
