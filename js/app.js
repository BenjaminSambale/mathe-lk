'use strict';
/* Seiten, Navigation, Aufgabenblatt */
(() => {
  const { el, tx, satz, kopf, kaestchen, Felder, regler, spruch, meldung } = UI;
  const R = String.raw, haupt = document.getElementById('inhalt');
  const thema = id => Aufgaben.themen.find(t => t.id === id);
  const stoff = () => Aufgaben.themen.filter(t => Stand.dran(t.id));
  const w = Aufgaben.w;

  /* ---------- Aufgabenblatt mit Korrekturrand ---------- */
  function blatt(a, beiFertig, knopfText = 'Nächste Aufgabe') {
    let teile = 3, versuche = 0, fertig = false, felder = null, gewaehlt = -1;
    const rand = el('div.rand', {}, el('span.moeglich', {}, a.punkte + ' P.')), rueck = el('div.rueck', { role: 'status' });
    const pruefen = el('button.knopf.haupt', { type: 'button', onclick: los }, 'Prüfen');
    const tipp = a.tipp ? el('button.knopf', { type: 'button', onclick: () => { teile = Math.max(1, teile - 1); tipp.disabled = true; rueck.replaceChildren(satz('p.tipp', a.tipp)); } }, 'Tipp') : null;
    const zeig = el('button.link', { type: 'button', onclick: () => { teile = 0; ende(false); } }, 'Lösung ansehen');
    const knoepfe = el('div.knopfreihe', {}, pruefen, tipp, zeig);
    const main = el('div.bogen');
    main.append(el('p.leise', {}, [a.thema.name, ['leicht', 'mittel', 'schwer'][a.stufe - 1], a.rot ? 'Fehlersuche' : a.cas ? 'mit CAS' : 'ohne Hilfsmittel'].join(', ')), satz('p.aufgabe', a.text));
    let plot = null;
    if (a.bild) {
      const box = el('div.bild');
      main.append(box);
      plot = new Plot(box, { fest: true, name: 'Graph von ' + a.bild.name, achsen: a.bild.achsen });
      plot.ansicht(...a.bild.sicht, a.bild.frei);
      const { f, balken, flaeche, mehr = [], von, bis, farbe, name, nameBei } = a.bild;
      plot.zeige({
        kurven: [...(f ? [{ f, farbe, name, nameBei, dick: 3, von, bis }] : []), ...mehr.map(k => ({ dick: 3, ...k }))],
        balken: balken?.map((y, x) => ({ x, y })), flaeche: flaeche ? { f, ...flaeche } : null,
      });
    }
    let zeilen = [];
    if (a.rot) {
      const g = el('div.zeilen', { role: 'radiogroup', 'aria-label': 'Zeilen der Rechnung' });
      zeilen = a.zeilen.map((z, i) => el('label.rechenzeile', {}, el('input', { type: 'radio', name: 'zeile', onchange: () => { gewaehlt = i; zeilen.forEach(q => q.classList.remove('daneben')); } }), el('span.nr', {}, String(i + 1)), el('span', { html: tx(z) })));
      g.append(...zeilen); main.append(g);
    } else { felder = new Felder(a.felder, los); main.append(felder.node); }
    main.append(knoepfe, rueck);

    function los() {
      if (fertig) return;
      let ok;
      if (a.rot) { if (gewaehlt < 0) { rueck.replaceChildren(el('p', {}, 'Tipp die Zeile an, in der etwas schiefgeht.')); return; } ok = gewaehlt === a.falsch; } else ok = felder.pruefe(a.pruef);
      if (ok === null) return;
      if (ok) return ende(true);
      versuche++; teile = Math.max(0, teile - 1);
      if (versuche >= 2) { teile = 0; return ende(false); }
      if (a.rot) zeilen[gewaehlt].classList.add('daneben');
      rueck.replaceChildren(el('p.handschrift', {}, spruch('nochmal')), el('p.leise', {}, a.rot ? 'Diese Zeile ist in Ordnung (oder nur ein Folgefehler). Noch ein Versuch.' : 'Noch ein Versuch.'));
    }
    function ende(ok) {
      fertig = true;
      const p = ok ? a.punkte * teile / 3 : 0;
      const e = Stand.wertung(a.thema.id, ok ? teile / 3 : 0, p, s => { if (a.rot && ok) s.rot++; });
      UI.feiere(e);
      felder?.sperre(!ok);
      if (a.rot) zeilen.forEach((z, i) => { z.querySelector('input').disabled = true; if (i === a.falsch) z.classList.add('fehler'); });
      knoepfe.remove();
      rand.replaceChildren(el('span.punkte', {}, ok ? '+' + p : '0'), ...(e.bonus ? [el('span.serie', {}, `+${e.bonus} Serie`)] : []), el('span.spruch', {}, spruch(!ok ? 'trost' : a.rot ? 'rot' : teile === 3 ? 'lob' : 'knapp')));
      node.classList.add(ok ? 'geloest' : 'daneben');
      const weiter = el('button.knopf.haupt', { type: 'button', onclick: () => beiFertig() }, knopfText);
      rueck.replaceChildren(el('div.loesungstext', {}, el('b', {}, a.rot ? `Fehler in Zeile ${a.falsch + 1}. ` : ok ? 'Richtig. ' : 'Lösung. '), el('span', { html: tx(a.loesung) })), weiter);
      weiter.focus({ preventScroll: true });
      node.ergebnis?.(ok ? teile / 3 : 0);
    }
    const node = el('article.blatt', {}, main, rand);
    node.fokus = () => felder?.fokus();
    node.ab = () => plot?.beob.disconnect();
    return node;
  }

  /* ---------- Welche Aufgabe als Nächstes ---------- */
  const STUFEN = np => np < 5 ? [1, 1, 2] : np < 10 ? [1, 2, 2, 3] : [2, 3, 3];
  function zieh(liste, stufe) {
    const s = stufe || null, t = l => l.length ? l : liste;
    return Aufgaben.neu(t(liste.filter(([th, g]) => s ? g[0] === s : STUFEN(Stand.np(th.id)).includes(g[0]))));
  }
  /* Je wichtiger das Thema und je weniger Notenpunkte, desto größer der Bedarf */
  const bedarf = t => t.gewicht * (16 - Stand.np(t.id));

  /* ---------- Stoffauswahl ---------- */
  /* Kurzfassung: vollständige Blöcke mit Namen, angefangene mit Anzahl */
  function stoffText() {
    const teile = Aufgaben.BLOECKE.map(b => [b, b.themen.filter(Stand.dran).length]).filter(([, n]) => n);
    if (teile.length === Aufgaben.BLOECKE.length && teile.every(([b, n]) => n === b.themen.length)) return 'alles bis zum Abitur';
    return teile.map(([b, n]) => n === b.themen.length ? b.name : `${b.name} (${n} von ${b.themen.length})`).join('; ');
  }
  const stoffZeile = () => el('p.stoffzeile', {}, el('b', {}, 'Dein Stoff: '), stoffText() + '. ', el('a', { href: '#/stoff' }, 'Ändern'));

  function stoffSeite() {
    const setze = l => { if (!l.length) { meldung('Ein Thema muss bleiben', 'Ganz ohne Mathe geht es hier nicht.'); male(); return; } Stand.setze('stoff', Aufgaben.themen.map(t => t.id).filter(id => l.includes(id))); male(); };
    const box = el('div.stoffwahl'), zahl = el('p.leise', { role: 'status' });
    function male() {
      const s = Stand.s.stoff;
      zahl.textContent = `${s.length} von ${Aufgaben.themen.length} Themen ausgewählt, wird automatisch gespeichert`;
      box.replaceChildren(...[...new Set(Aufgaben.BLOECKE.map(b => b.gebiet))].map(g => el('section.karte', {}, el('h2', {}, g), Aufgaben.BLOECKE.filter(b => b.gebiet === g).map(b => {
        const n = b.themen.filter(id => s.includes(id)).length, kopfbox = el('input', { type: 'checkbox', checked: n === b.themen.length, onchange: e => setze(e.target.checked ? [...s, ...b.themen] : s.filter(id => !b.themen.includes(id))) });
        kopfbox.indeterminate = n > 0 && n < b.themen.length;
        return el('fieldset', {}, el('legend', {}, el('label.schalter', {}, kopfbox, el('b', {}, b.name))), b.themen.map(id => el('label.schalter', {}, el('input', { type: 'checkbox', checked: s.includes(id), 'data-id': id, onchange: e => { setze(e.target.checked ? [...s, id] : s.filter(x => x !== id)); box.querySelector(`[data-id=${id}]`)?.focus(); } }), el('span', {}, thema(id).name))));
      }))));
    }
    haupt.append(kopf('Was hattet ihr schon?', 'Der Lehrplan schreibt keine Reihenfolge vor, jede Schule macht es etwas anders. Hak ab, was dran war. Empfehlungen, Rotstift und Probe-LK richten sich danach.'),
      el('div.knopfreihe', {}, el('button.knopf', { type: 'button', onclick: () => setze(Aufgaben.BLOECKE[0].themen) }, 'Nur Ableitung und Kurven'), el('button.knopf', { type: 'button', onclick: () => setze(Aufgaben.themen.map(t => t.id)) }, 'Alles'), el('a.knopf.haupt', { href: '#/' }, 'Fertig')), zahl, box);
    male();
  }

  /* ---------- Labore ---------- */
  const LABORE = [['kurven', 'Kurvenlabor', () => Labor], ['flaechen', 'Flächenlabor', () => Flaechen], ['raum', 'Raumlabor', () => Raum], ['zufall', 'Zufallslabor', () => Zufall]];
  function laborSeite(art = 'kurven') {
    const l = LABORE.find(q => q[0] === art);
    if (!l) return fehlt();
    haupt.append(el('header.seitenkopf.laborkopf', {}, el('h1', { tabindex: '-1' }, l[1]),
      el('div.auswahl', { role: 'navigation', 'aria-label': 'Labore' }, LABORE.map(([k, t]) => el('a' + (k === art ? '.aktiv' : ''), { href: '#/labor/' + k, 'aria-current': k === art ? 'page' : null }, t.replace(/s?labor$/, ''))))));
    return l[2]().seite(haupt);
  }

  /* ---------- Seiten ---------- */
  function uebersicht() {
    const s = Stand.s, r = Stand.rang(), sortiert = stoff().sort((a, b) => bedarf(b) - bedarf(a)), dran = sortiert[0], neu = !s.punkte;
    const plotBox = el('div.heldplot'), fall = el('p.fall');
    const reg = regler({ name: 'a', min: -2, max: 4, schritt: 0.1, wert: 1.5 }, zeig);
    haupt.append(el('section.held', {},
      el('div', {}, el('h1', { tabindex: '-1' }, 'Dreh am Parameter.'), satz('p', 'Das hier ist $f_a(x)=x^3-3ax$. Ein Buchstabe entscheidet, ob es Hoch- und Tiefpunkt gibt oder keinen von beiden.'),
        reg.node, fall,
        el('div.knopfreihe', {}, el('a.knopf.haupt', { href: '#/thema/' + dran.id }, neu ? 'Los geht’s: ' + dran.name : 'Weiter mit: ' + dran.name), el('a.knopf', { href: '#/labor' }, 'Ins Kurvenlabor'))),
      plotBox));
    const plot = new Plot(plotBox, { fest: true, name: 'Graph der Schar x³ − 3ax' });
    plot.ansicht(-3.6, 3.6, -5, 5);
    function zeig(a) {
      const f = x => x ** 3 - 3 * a * x, q = Math.sqrt(Math.abs(a)), da = a > 0.001, null_ = Math.abs(a) < 0.001;
      plot.zeige({ kurven: [{ f, farbe: '--f0', dick: 3.5 }], punkte: da ? [{ x: -q, y: f(-q), text: 'H', waagerecht: true }, { x: q, y: f(q), text: 'T', unten: true, waagerecht: true }] : null_ ? [{ x: 0, y: 0, text: 'S', waagerecht: true }] : [] });
      fall.innerHTML = tx(da ? R`$a>0$: Hochpunkt bei $x=-\sqrt{a}\approx${Mathe.deTex(-q, 2)}$, Tiefpunkt bei $x\approx${Mathe.deTex(q, 2)}$.` : null_ ? '$a=0$: Hoch- und Tiefpunkt sind zu einem Sattelpunkt verschmolzen.' : '$a<0$: Der Graph steigt überall, Extrempunkte gibt es nicht.');
    }
    zeig(1.5);

    const zeile = (t, gross) => el('a.thema' + (gross ? '.gross' : ''), { href: '#/thema/' + t.id }, el('h3', {}, t.name), t.stolper ? el('p', {}, t.stolper) : null, el('div.np', {}, kaestchen(Stand.np(t.id)), el('span', {}, Stand.np(t.id) + ' NP')));
    const oben = sortiert.slice(0, 5), rest = stoff().filter(t => !oben.includes(t)), offen = Aufgaben.themen.filter(t => !Stand.dran(t.id));
    haupt.append(
      el('section.werkzeuge', { 'aria-label': 'Üben' }, [
        ['#/diskussion', 'Kurvendiskussion', 'Sieben Schritte, 21 Punkte, am Ende zeichnet sich der Graph.'],
        ['#/rekon', 'Rekonstruktion', 'Steckbriefe lösen. Mit Fahndungsplakat.'],
        ['#/rotstift', 'Rotstift', 'Finde den Fehler in der Rechnung. Endlich mal andersrum.'],
        ['#/runde', 'Probe-LK', 'Sechs gemischte Aufgaben, Note am Schluss.'],
      ].map(([h, t, p]) => el('a.werkzeug', { href: h }, el('h2', {}, t), el('p', {}, p)))),
      el('section', {}, stoffZeile(), el('h2', {}, 'Hier holst du gerade am meisten raus'), el('div.themen', {}, oben.map(t => zeile(t, true)))),
      rest.length ? el('section', {}, el('h2', {}, 'Der Rest von deinem Stoff'), el('div.themen', {}, rest.map(t => zeile(t)))) : '',
      offen.length ? el('section', {}, el('h2', {}, 'Noch nicht dran'), el('p.leise', {}, 'Reinschauen geht jederzeit. In Rotstift und Probe-LK kommen diese Themen erst, wenn du sie zu deinem Stoff nimmst.'), el('div.themen.klein', {}, offen.map(t => zeile(t)))) : '',
    );
    if (!neu) haupt.querySelector('.held > div').prepend(el('p.stand', {}, `${UI.punkteText(s.punkte)}, Rang „${r.name}“` + (r.naechster ? `, noch ${r.fehlt} bis „${r.naechster}“` : '')));
    return () => plot.beob.disconnect();
  }

  function themaSeite(id) {
    const t = thema(id);
    if (!t) return fehlt();
    let stufe = 0, akt;
    const box = el('div'), np = el('div.np.breit'), alle = t.gen.map(g => [t, g]);
    const zeigNp = () => np.replaceChildren(kaestchen(Stand.np(id)), el('span', {}, `${Stand.np(id)} von 15 Notenpunkten (aus den letzten 8 Aufgaben)`));
    const neu = () => { akt?.ab(); akt = blatt(zieh(alle, stufe), neu); akt.ergebnis = zeigNp; box.replaceChildren(akt); akt.fokus(); };
    const da = [1, 2, 3].filter(s => t.gen.some(g => g[0] === s));
    haupt.append(kopf(t.name, t.stolper), np,
      el('details.merkzettel', {}, el('summary', {}, 'Merkzettel'), el('ul', {}, t.merk.map(m => satz('li', m)))),
      el('div.auswahl', { role: 'group', 'aria-label': 'Schwierigkeit' }, [0, ...da].map(s => el('button' + (s ? '' : '.aktiv'), { type: 'button', 'aria-pressed': String(!s), onclick: e => { stufe = s; for (const b of e.currentTarget.parentNode.children) { const an = b === e.currentTarget; b.classList.toggle('aktiv', an); b.setAttribute('aria-pressed', String(an)); } neu(); } }, ['passend', 'leicht', 'mittel', 'schwer'][s]))),
      box);
    if (id === 'rek') haupt.append(el('p.hinweis', {}, 'Ganze Steckbriefe mit Gleichungssystem gibt es unter ', el('a', { href: '#/rekon' }, 'Rekonstruktion'), '.'));
    if (id === 'krit' || id === 'ewachs') haupt.append(el('p.hinweis', {}, 'Alle Schritte am Stück übst du in der ', el('a', { href: '#/diskussion' }, 'Kurvendiskussion'), '.'));
    const lab = LABORE.find(([k]) => ({ kurven: ['sym', 'mono', 'schar', 'trig'], flaechen: ['int', 'flae', 'rotk', 'stamm'], raum: ['vek', 'ger', 'ebene', 'lage', 'abst'], zufall: ['bin', 'sig', 'norm'] })[k].includes(id));
    if (lab) haupt.append(el('p.hinweis', {}, 'Zum Ausprobieren: ', el('a', { href: '#/labor/' + lab[0] }, lab[1]), '.'));
    if (!Stand.dran(id)) haupt.append(el('p.hinweis', {}, 'Dieses Thema gehört noch nicht zu deinem Stoff. ', el('button.link', { type: 'button', onclick: e => { Stand.setze('stoff', Aufgaben.themen.map(t => t.id).filter(x => x === id || Stand.dran(x))); e.target.parentNode.textContent = 'Gehört jetzt zu deinem Stoff.'; } }, 'Dazunehmen')));
    zeigNp(); neu();
    return () => akt?.ab();
  }

  function rotstift() {
    const alle = Aufgaben.alle((t, g) => g[2] === 'rot' && Stand.dran(t.id)), box = el('div'), zahl = el('p.leise');
    const zeig = () => { zahl.textContent = `Bisher gefunden: ${Stand.s.rot}`; };
    const neu = () => {
      const m = Math.max(...alle.map(([t]) => bedarf(t))), l = alle.filter(([t]) => Math.random() < 0.35 + 0.65 * bedarf(t) / m), b = blatt(Aufgaben.neu(l.length > 5 ? l : alle), neu);
      b.ergebnis = zeig; box.replaceChildren(b);
    };
    haupt.append(kopf('Rotstift', 'Jede Rechnung enthält genau einen ersten Fehler, alles danach sind Folgefehler. Solche Fehler passieren wirklich, auch den Besten. Tipp die Zeile an.'), stoffZeile(), zahl, box);
    zeig(); neu();
  }

  function runde() {
    const N = 6, erg = [];
    const box = el('div'), leiste = el('ol.rundenleiste', { 'aria-label': 'Fortschritt der Runde' }, Array.from({ length: N }, (_, i) => el('li', {}, String(i + 1))));
    haupt.append(kopf('Probe-LK', 'Sechs Aufgaben quer durch deinen Stoff. Themen mit wenig Notenpunkten kommen öfter dran.'), stoffZeile(), leiste, box);
    const topf = [];
    { let l = []; while (topf.length < N) { if (!l.length) l = stoff(); const s = l.reduce((a, t) => a + bedarf(t), 0); let r = Math.random() * s, i = 0; while ((r -= bedarf(l[i])) > 0 && i < l.length - 1) i++; topf.push(l.splice(i, 1)[0]); } }
    const neu = () => {
      const i = erg.length;
      if (i === N) return schluss();
      [...leiste.children].forEach((li, k) => { li.classList.toggle('jetzt', k === i); });
      const t = topf[i], b = blatt(zieh(t.gen.map(g => [t, g])), neu, i === N - 1 ? 'Auswertung' : 'Nächste Aufgabe');
      b.ergebnis = a => { erg.push([t, a]); leiste.children[i].className = a === 1 ? 'gut' : a ? 'halb' : 'offen'; };
      box.replaceChildren(b); b.fokus();
    };
    const schluss = () => {
      const a = erg.reduce((s, [, x]) => s + x, 0) / N, np = Math.round(15 * a), e = Stand.buche(np, s => { s.runden++; });
      UI.feiere(e);
      const schwach = erg.filter(([, x]) => x < 1).map(([t]) => t);
      const note = np >= 13 ? 'sehr gut' : np >= 10 ? 'gut' : np >= 7 ? 'befriedigend' : np >= 5 ? 'ausreichend' : np >= 1 ? 'mangelhaft' : 'ungenügend';
      box.replaceChildren(el('div.karte.zeugnis', {}, el('p.note', {}, String(np)), el('div', {}, el('h2', {}, `${np} Notenpunkte, ${note}`),
        el('p', {}, np >= 13 ? 'Den Zettel kannst du an den Kühlschrank hängen.' : np >= 7 ? 'Ordentlich. Ein paar Punkte lagen noch auf der Straße.' : 'Heute war die Aufgabe steiler als du. Morgen ist der Anstieg derselbe, aber du kennst ihn.'),
        el('p', {}, `Dafür gibt es ${UI.punkteText(np)} extra.`),
        schwach.length ? el('div', {}, el('p', {}, 'Hier lohnt sich Nacharbeit:'), el('ul', {}, schwach.map(t => el('li', {}, el('a', { href: '#/thema/' + t.id }, t.name))))) : null,
        el('div.knopfreihe', {}, el('button.knopf.haupt', { type: 'button', onclick: () => zeige() }, 'Neue Runde'), el('a.knopf', { href: '#/' }, 'Zur Übersicht')))));
      box.querySelector('button').focus({ preventScroll: true });
    };
    neu();
  }

  /* Punkte der letzten 14 Tage als Säulen */
  function lernkurve() {
    const tage = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); return [d, Stand.s.tage[Stand.heute(d)] || 0]; });
    const max = Math.max(...tage.map(t => t[1]), 1), kurz = d => d.getDate() + '.' + (d.getMonth() + 1) + '.', lang = d => d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
    const ansage = el('p.leise', { 'aria-live': 'polite' }, `Bester Tag: ${UI.punkteText(Math.max(...tage.map(t => t[1])))}`), normal = ansage.textContent;
    return el('div.lernkurve', {}, el('div.saeulen', {}, tage.map(([d, p], i) => {
      const text = `${lang(d)}: ${UI.punkteText(p)}`, sag = () => { ansage.textContent = text; }, weg = () => { ansage.textContent = normal; };
      return el('button.saeule', { type: 'button', 'aria-label': text, onmouseenter: sag, onfocus: sag, onclick: sag, onmouseleave: weg, onblur: weg },
        el('span.wert', {}, p && p === max ? String(p) : ''), el('i', { style: `height:${p ? Math.max(3, Math.round(100 * p / max)) : 0}%` }), el('span.tag', {}, i % 3 === 1 || i === 13 ? kurz(d) : ''));
    })), ansage);
  }

  function fortschritt() {
    const s = Stand.s, r = Stand.rang(), n = Stand.tageAmStueck();
    const meld = el('p.meldung', { role: 'status' });
    const datei = el('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async e => {
      const f = e.target.files[0]; if (!f) return;
      try { Stand.uebernehme(await f.text()); zeige(); meldung('Lernstand geladen'); } catch (err) { meld.textContent = err.message; }
      e.target.value = '';
    } });
    const sichern = () => {
      const a = el('a', { href: URL.createObjectURL(new Blob([Stand.datei()], { type: 'application/json' })), download: `mathe-lk-stand-${Stand.heute()}.json` });
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    };
    const loeschen = el('button.link.gefahr', { type: 'button', onclick: () => {
      if (loeschen.dataset.sicher) { Stand.loesche(); zeige(); meldung('Alles auf Anfang'); return; }
      loeschen.dataset.sicher = 'ja'; loeschen.textContent = 'Wirklich alles löschen? Noch einmal tippen.';
      setTimeout(() => { delete loeschen.dataset.sicher; loeschen.textContent = 'Fortschritt löschen'; }, 5000);
    } }, 'Fortschritt löschen');
    haupt.append(kopf('Fortschritt'),
      el('section.karte.rang', {}, el('div', {}, el('p.grosszahl', {}, String(s.punkte)), el('p', {}, s.punkte === 1 ? 'Punkt' : 'Punkte')),
        el('div.weit', {}, el('h2', {}, r.name), el('div.balken', { role: 'img', 'aria-label': r.naechster ? `Noch ${r.fehlt} Punkte bis zum nächsten Rang` : 'Höchster Rang' }, el('i', { style: `width:${Math.round(r.anteil * 100)}%` })),
          el('p', {}, r.naechster ? `Noch ${r.fehlt} Punkte bis „${r.naechster}“.` : 'Mehr geht nicht. Du bist nach oben unbeschränkt.'), el('p', {}, n > 1 ? `${n} Tage am Stück geübt.` : n === 1 ? 'Heute oder gestern geübt. Morgen wird daraus eine Serie.' : 'Heute noch nicht geübt.'))),
      el('section', {}, el('h2', {}, 'Punkte der letzten 14 Tage'), lernkurve()),
      el('section', {}, el('h2', {}, 'Notenpunkte'), el('table.notenliste', {}, el('tbody', {}, Aufgaben.themen.filter(t => Stand.dran(t.id) || s.themen[t.id]).map(t => el('tr', {}, el('th', { scope: 'row' }, el('a', { href: '#/thema/' + t.id }, t.name)), el('td', {}, kaestchen(Stand.np(t.id))), el('td.zahl', {}, String(Stand.np(t.id)))))))),
      el('section', {}, el('h2', {}, 'Bienchen'), el('ul.bienchen', {}, Stand.BIENCHEN.map(([id, name, text]) => { const d = s.bienchen[id]; return el('li' + (d ? '.da' : ''), {}, el('span', { html: UI.biene }), el('b', {}, name), el('p', {}, text), d ? el('small', {}, d.split('-').reverse().map(Number).join('.')) : null); }))),
      el('section', {}, el('h2', {}, 'Sichern'), el('p', {}, Stand.speicherbar ? 'Dein Fortschritt wird automatisch in diesem Browser gespeichert. Für ein anderes Gerät oder zur Sicherheit gibt es ihn als Datei.' : 'Dieser Browser speichert gerade nichts (privates Fenster?). Sichere deinen Fortschritt als Datei, bevor du die Seite schließt.'),
        el('div.knopfreihe', {}, el('button.knopf', { type: 'button', onclick: sichern }, 'Als Datei sichern'), el('button.knopf', { type: 'button', onclick: () => datei.click() }, 'Aus Datei laden'), datei, loeschen), meld),
      el('section', {}, el('h2', {}, 'Ansicht'), el('div.auswahl', { role: 'group', 'aria-label': 'Ansicht' }, [['auto', 'wie das Gerät'], ['heft', 'Heft (hell)'], ['tafel', 'Tafel (dunkel)']].map(([k, t]) => el('button' + (s.ansicht === k ? '.aktiv' : ''), { type: 'button', 'aria-pressed': String(s.ansicht === k), onclick: () => { Stand.setze('ansicht', k); zeige(); } }, t)))),
    );
  }

  function fehlt() { haupt.append(kopf('Diese Seite gibt es nicht'), el('p', {}, el('a', { href: '#/' }, 'Zur Übersicht'))); }

  /* ---------- Navigation ---------- */
  const SEITEN = { '': uebersicht, labor: laborSeite, stoff: stoffSeite, diskussion: () => Diskussion.seite(haupt), rekon: () => Rekon.seite(haupt), rotstift, runde, fortschritt, thema: themaSeite };
  let raeum = null, erste = true;
  function zeige() {
    const [, s = '', arg] = (location.hash || '#/').split('/');
    raeum?.(); haupt.replaceChildren();
    raeum = (Object.hasOwn(SEITEN, s) ? SEITEN[s] : fehlt)(arg) || null;
    document.querySelectorAll('nav a').forEach(a => { a.getAttribute('href') === '#/' + s ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
    const h = haupt.querySelector('h1');
    document.title = (s && h ? h.textContent + ' · ' : '') + 'Mathe-LK';
    if (!erste) { scrollTo(0, 0); h?.focus({ preventScroll: true }); }
    erste = false;
  }
  function rahmen() {
    const s = Stand.s, a = document.documentElement;
    document.getElementById('punkte').textContent = UI.punkteText(s.punkte);
    if (a.dataset.ansicht !== s.ansicht) { a.dataset.ansicht = s.ansicht; }
  }
  Stand.beiAenderung(rahmen);
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => zeige());
  addEventListener('hashchange', zeige);
  rahmen(); zeige();
})();
