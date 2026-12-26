'use strict';
/* Gemeinsame Oberfläche: Elemente bauen, Formeln setzen, Eingabefelder, Meldungen */
const UI = (() => {
  let nr = 0;
  function el(tag, eig = {}, ...kinder) {
    const [name, ...kl] = tag.split('.');
    const n = document.createElement(name || 'div');
    if (kl.length) n.className = kl.join(' ');
    for (const [k, v] of Object.entries(eig || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else if (k === 'html') n.innerHTML = v;
      else if (k in n && k !== 'list' && typeof v !== 'string') n[k] = v;
      else n.setAttribute(k, v === true ? '' : v);
    }
    n.append(...kinder.flat().filter(k => k !== null && k !== undefined && k !== false));
    return n;
  }
  /* Eigener Text mit $Formeln$. Nutzereingaben laufen nie hier durch, nur über formel(). */
  const formel = t => katex.renderToString((/\\(frac|int|lim)/.test(t) ? '\\displaystyle ' : '') + t, { throwOnError: false });
  const tx = s => s.split('$').map((t, i) => i % 2 ? formel(t) : t).join('');
  const satz = (tag, s, eig = {}) => el(tag, { ...eig, html: tx(s) });

  const ZEICHEN = [['√', 'wurzel('], ['π', 'pi'], ['xⁿ', '^'], ['(', '('], [')', ')'], ['a/b', '/'], ['e', 'e^('], ['ln', 'ln('], ['sin', 'sin('], ['cos', 'cos(']];

  /* Eingabefelder zu einer Aufgabe */
  class Felder {
    constructor(liste, beiEnter) {
      this.f = liste.map(d => ({ d, id: 'feld' + (++nr) }));
      this.node = el('div.felder');
      let text = false;
      for (const f of this.f) {
        const { d } = f;
        const zeile = f.zeile = el('div.feld' + (d.typ === 'wahl' ? '.wahl' : ''));
        if (d.typ === 'wahl') {
          const g = el('div.optionen' + (d.kurz && d.opt.length <= 3 && d.vor ? '.kurz' : ''), { role: 'radiogroup' });
          d.opt.forEach((o, i) => g.append(el('label.option', {}, el('input', { type: 'radio', name: f.id, value: String(i) }), el('span', { html: tx(o) }))));
          if (d.vor) { const v = satz('span.vor', d.vor, { id: f.id + 'v' }); zeile.append(v); g.setAttribute('aria-labelledby', f.id + 'v'); }
          else g.setAttribute('aria-label', 'Antwort');
          zeile.append(g);
          f.wert = () => g.querySelector('input:checked')?.value ?? '';
          f.sperre = () => g.querySelectorAll('input').forEach(i => { i.disabled = true; });
          f.fokus = () => g.querySelector('input').focus();
          f.zeige = () => g.children[d.ist].classList.add('loesung');
        } else {
          text = true;
          const breit = ['term', 'ableitung', 'stamm', 'liste'].includes(d.typ);
          const e = f.e = el('input' + (breit ? '.breit' : ''), { id: f.id, type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', inputmode: 'text', placeholder: d.typ === 'liste' ? 'z. B. -2; 3' : '' });
          const lies = f.lies = el('div.gelesen', { 'aria-live': 'polite' });
          e.addEventListener('focus', () => { this.aktiv = e; });
          e.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); beiEnter(); } });
          e.addEventListener('input', () => { zeile.classList.remove('falsch', 'richtig'); this.vorschau(f); });
          zeile.append(satz('label.vor', d.vor, { for: f.id }), e);
          if (d.nach) zeile.append(el('span.nach', {}, d.nach));
          zeile.append(lies);
          f.wert = () => e.value;
          f.sperre = () => { e.disabled = true; };
          f.fokus = () => e.focus();
        }
        f.meldung = el('div.meldung', { role: 'alert' });
        zeile.append(f.meldung);
        this.node.append(zeile);
      }
      if (text) {
        this.node.append(el('div.zeichen', { 'aria-label': 'Zeichen einfügen' }, ZEICHEN.map(([z, s]) => el('button', {
          type: 'button', title: s + ' einfügen',
          onpointerdown: ev => ev.preventDefault(),
          onclick: () => this.fuegeEin(s),
        }, z))));
        this.aktiv = this.f.find(f => f.e).e;
      }
    }
    fuegeEin(s) {
      const e = this.aktiv;
      if (!e || e.disabled) return;
      e.setRangeText(s, e.selectionStart, e.selectionEnd, 'end');
      e.focus();
      e.dispatchEvent(new Event('input'));
    }
    vorschau(f) {
      f.lies.replaceChildren(); f.meldung.textContent = '';
      const s = f.wert();
      if (!s.trim() || /^\s*[-−]?\d+\s*$/.test(s)) return;
      try {
        const teile = f.d.typ === 'liste' ? s.split(/;|,\s+/).filter(t => t.trim() && !/±|keine/i.test(t)) : [s];
        f.lies.innerHTML = 'gelesen als ' + teile.map(t => formel(Mathe.tex(Mathe.lies(Mathe.vorne(t).replace(/[%°]/g, ''), f.d.vars || [f.d.var || 'x'])))).join(' und ');
      } catch { /* halbfertige Eingabe */ }
    }
    /* true/false oder null, wenn etwas unlesbar ist */
    pruefe(gesamt) {
      let lesbar = true;
      const erg = this.f.map(f => {
        f.meldung.textContent = ''; f.zeile.classList.remove('falsch', 'richtig');
        try { return Aufgaben.pruefeFeld(f.d, f.wert()); } catch (e) {
          if (lesbar) f.fokus();
          lesbar = false;
          f.meldung.textContent = e.message;
          return null;
        }
      });
      if (!lesbar) return null;
      const ok = gesamt ? gesamt(this.f.map(f => Mathe.zahl(f.wert()))) : erg.every(Boolean);
      this.f.forEach((f, i) => f.zeile.classList.add(ok || (!gesamt && erg[i]) ? 'richtig' : 'falsch'));
      return ok;
    }
    sperre(zeige) { this.f.forEach(f => { f.sperre(); if (zeige && f.zeige) f.zeige(); }); this.node.querySelector('.zeichen')?.remove(); }
    fokus() { if (matchMedia('(pointer:fine)').matches) this.f[0]?.fokus(); }
  }

  function meldung(titel, text) {
    const m = el('div.toast', { role: 'status' }, el('b', {}, titel), text ? el('span', {}, text) : null);
    document.getElementById('toasts').append(m);
    setTimeout(() => m.classList.add('weg'), 4200);
    setTimeout(() => m.remove(), 4700);
  }
  function feiere(e) {
    if (e.rang) meldung('Neuer Rang: ' + e.rang);
    for (const b of e.neu) meldung('Bienchen verdient: ' + b);
  }
  const punkteText = n => n + (n === 1 ? ' Punkt' : ' Punkte');

  /* Biene als Stempel */
  const biene = `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M27 25C16 6 4 14 12 24c4 5 11 5 15 1Z"/><path d="M33 23C32 4 47 4 45 16c-1 6-7 9-12 7Z"/>
    <path d="M14 38c0-9 9-14 20-14 10 0 18 5 18 13s-8 14-18 14c-11 0-20-5-20-13Z"/>
    <path d="M52 34l6-6M52 32l2-8"/><path d="M14 38l-6 1"/></g>
    <path d="M23 26.500c-3 7-3 16 0 22.500l5 1.600c-3-8-3-18 0-26ZM34 24c-3 8-3 19 0 27h5.500c-3-8-3-18.500 0-26.500Z" fill="currentColor"/><circle cx="47.500" cy="34" r="2" fill="currentColor"/></svg>`;

  /* Schieberegler mit Feinschritten. name ist TeX */
  function regler({ name, min, max, schritt, wert }, bei) {
    const id = 'regler' + (++nr), stellen = (String(schritt).split('.')[1] || '').length;
    const aus = el('output', { for: id });
    const e = el('input', { id, type: 'range', min: String(min), max: String(max), step: String(schritt) });
    let v;
    const zeige = () => { aus.textContent = Mathe.de(v, Number.isInteger(Math.round(v * 1e6) / 1e6 / schritt) ? stellen : Math.max(stellen, 3)); };
    const los = () => { v = +e.value; zeige(); bei(v); };
    /* setze übernimmt auch Werte zwischen zwei Schritten, etwa eine Nullstelle */
    const setze = x => { v = x; e.value = x; zeige(); };
    setze(wert);
    e.addEventListener('input', los);
    const knopf = (z, text, fn) => el('button.schritt', { type: 'button', 'aria-label': text, onclick: () => { fn(); los(); } }, z);
    const node = el('div.regler', {}, el('label', { for: id, html: formel(name + '=') }), aus, knopf('−', 'einen Schritt kleiner', () => e.stepDown()), e, knopf('+', 'einen Schritt größer', () => e.stepUp()));
    return { node, get wert() { return v; }, setze, bereich: (a, b) => { e.min = a; e.max = b; if (v < a || v > b) setze(Math.max(a, Math.min(b, v))); } };
  }

  /* Drei ganze Zahlen zum Klicken, etwa die Koordinaten eines Vektors */
  function vektorfeld(name, wert, bei, max = 6) {
    const v = [...wert], aus = [];
    const zeige = () => aus.forEach((o, i) => { o.textContent = Mathe.de(v[i]); });
    const node = el('div.vektorfeld', { role: 'group', 'aria-label': name.replace(/[\\{}$]|vec|text/g, ' ') }, el('span.vname', { html: formel(name) }), [0, 1, 2].map(i => el('div.zahlrad', {},
      el('button', { type: 'button', 'aria-label': `Koordinate ${i + 1} kleiner`, onclick: () => { v[i] = Math.max(-max, v[i] - 1); zeige(); bei([...v]); } }, '−'),
      aus[i] = el('output', {}),
      el('button', { type: 'button', 'aria-label': `Koordinate ${i + 1} größer`, onclick: () => { v[i] = Math.min(max, v[i] + 1); zeige(); bei([...v]); } }, '+'))));
    zeige();
    return { node, get wert() { return [...v]; }, setze: x => { x.forEach((q, i) => { v[i] = q; }); zeige(); } };
  }

  /* Missionstafel: Aufträge, deren Bedingungen sich beim Einstellen selbst abhaken.
     Mission: { id, titel, text, bed: [[Text, Prüfung]], erkl }. pruefe(...w) reicht w an die Prüfungen weiter */
  function missionstafel(MIS, { wahl, ende, ort }) {
    let m = null, zeilen, erg;
    const auftrag = el('div.auftrag', { hidden: true }), liste = el('ul.missionen'), ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
    const male = () => liste.replaceChildren(...MIS.map(q => el('li', {}, el('button.mission' + (m === q ? '.aktiv' : ''), {
      type: 'button', 'aria-pressed': String(m === q),
      onclick: () => { setze(q); wahl(q); auftrag.scrollIntoView({ block: 'nearest', behavior: ruhig() ? 'auto' : 'smooth' }); },
    }, el('i.haken' + (Stand.s.missionen[q.id] ? '.voll' : ''), { 'aria-label': Stand.s.missionen[q.id] ? 'geschafft' : 'offen' }), el('span', {}, q.titel), ort ? el('small', {}, ort(q)) : null))));
    function setze(q) {
      m = q; auftrag.hidden = !q; auftrag.replaceChildren();
      if (q) auftrag.append(el('h2', {}, q.titel), satz('p', q.text), zeilen = el('ul.bedingungen', {}, q.bed.map(([t]) => satz('li', t))), erg = el('div.ergebnis', { role: 'status' }),
        el('button.link', { type: 'button', onclick: () => { setze(null); ende(); } }, 'Auftrag beenden'));
      male();
    }
    function pruefe(...w) {
      if (!m) return;
      const ok = m.bed.map(([, g]) => !!g(...w));
      ok.forEach((o, i) => { zeilen.children[i].className = o ? 'ja' : 'nein'; });
      if (!ok.every(Boolean) || erg.hasChildNodes()) return;
      const neu = !Stand.s.missionen[m.id];
      erg.append(el('p.handschrift', {}, neu ? '+12 Punkte. ' + spruch('lob') : 'Immer noch richtig.'), satz('p', m.erkl));
      if (neu) { const id = m.id; feiere(Stand.buche(12, s => { s.missionen[id] = 12; })); male(); }
    }
    male();
    return { auftrag, liste, setze, pruefe, get aktiv() { return m; } };
  }

  /* Rotstift-Kommentare an den Rand, ohne direkte Wiederholung */
  const SPRUCH = {
    lob: ['Sitzt.', 'Sauber!', 'Astrein.', 'Glatte Sache.', 'Da gibt es nichts zu meckern. Ich hab gesucht.', 'Lernkurve: streng monoton steigend.', 'Stimmt genau.', 'So schreibt man das hin.', 'Das rahme ich mir ein.', 'Zwei Haken, weil einer zu wenig wäre.', 'Bienchen in Sichtweite.', 'Globales Maximum!'],
    knapp: ['Mit Anlauf, aber drin.', 'Beim zweiten Mal sitzt es.', 'Na also.', 'Geht doch!', 'Umweg genommen, Ziel erreicht.', 'Ankommen zählt auch.'],
    nochmal: ['Hm. Schau noch mal hin.', 'Knapp vorbei ist auch ein Punkt, nur nicht auf dem Graphen.', 'Erst Vorzeichen prüfen, dann den Rechner beschimpfen.', 'Da steckt noch der Wurm drin.', 'Fast. Leider gibt es auf fast keine Punkte.', 'Ein Versuch noch.', 'Rechnung oder Tippfehler?'],
    trost: ['Lokales Minimum. Ab hier geht es aufwärts.', 'Lies die Lösung, dann hol dir die nächste.', 'Kein Drama, nur ein Sattelpunkt.', 'Abhaken, weiter.', 'Aus dem Fehler lernt man mehr als aus dem Haken.', 'Der Stift ist rot, nicht böse.'],
    rot: ['Erwischt!', 'Adlerauge.', 'Den Rotstift darfst du behalten.', 'Kommissar Rotstift hat den Fall gelöst.', 'Genau da ist es passiert.'],
  };
  const vorige = {};
  function spruch(art) {
    const l = SPRUCH[art].filter(s => s !== vorige[art]);
    return vorige[art] = l[Math.floor(Math.random() * l.length)];
  }

  const kopf = (titel, text) => el('header.seitenkopf', {}, el('h1', { tabindex: '-1' }, titel), text ? satz('p', text) : null);
  /* 15 Karokästchen für die Notenpunkte */
  function kaestchen(np) {
    return el('div.kaestchen', { role: 'img', 'aria-label': np + ' von 15 Notenpunkten' }, Array.from({ length: 15 }, (_, i) => el('i' + (i < np ? '.voll' : ''))));
  }

  return { el, tx, satz, formel, Felder, meldung, feiere, punkteText, biene, regler, vektorfeld, missionstafel, spruch, kopf, kaestchen };
})();
