'use strict';
/* Zeichenfläche für Funktionsgraphen: Karo, Achsen, Kurven, Punkte, Ablesen mit Maus, Finger, Tastatur. */
class Plot {
  /* opt: fest = ohne Verschieben und Ablesen, hoehe = Seitenverhältnis über CSS */
  constructor(box, opt = {}) {
    this.box = box;
    this.opt = opt;
    this.inhalt = { kurven: [], punkte: [], spur: [], flaeche: null, linien: [] };
    this.zeiger = null;
    box.classList.add('plot');
    this.c = document.createElement('canvas');
    this.c.setAttribute('role', 'img');
    this.c.setAttribute('aria-label', opt.name || 'Koordinatensystem mit Funktionsgraph');
    box.append(this.c);
    if (!opt.fest) {
      this.tip = document.createElement('div');
      this.tip.className = 'ablesen';
      this.tip.hidden = true;
      const knoepfe = document.createElement('div');
      knoepfe.className = 'zoom';
      for (const [z, name, fn] of [['+', 'Vergrößern', () => this.zoom(1.35)], ['−', 'Verkleinern', () => this.zoom(1 / 1.35)], ['⌂', 'Ausgangsansicht', () => this.zurueck()]]) {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = z; b.title = name; b.setAttribute('aria-label', name);
        b.addEventListener('click', fn);
        knoepfe.append(b);
      }
      box.append(this.tip, knoepfe);
      this.c.tabIndex = 0;
      this.bedienung();
    }
    this.sicht = [-6, 6, -4, 4];
    this.beob = new ResizeObserver(() => this.groesse());
    this.beob.observe(box);
    this.groesse();
    document.fonts?.ready.then(() => this.male());
  }

  ansicht(x0, x1, y0, y1, frei = false) {
    this.sicht = [x0, x1, y0, y1];
    this.frei = frei;
    this.zurueck();
  }
  zurueck() {
    const [x0, x1, y0, y1] = this.sicht;
    this.mx = (x0 + x1) / 2; this.my = (y0 + y1) / 2;
    this.sx = this.w / (x1 - x0); this.sy = this.h / (y1 - y0);
    if (!this.frei) this.sx = this.sy = Math.min(this.sx, this.sy);
    this.bewegt = false;
    this.male();
    this.opt.beiAnsicht?.();
  }
  groesse() {
    const r = this.box.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const alt = this.w;
    this.w = r.width; this.h = r.height;
    const d = window.devicePixelRatio || 1;
    this.c.width = Math.round(this.w * d); this.c.height = Math.round(this.h * d);
    this.g = this.c.getContext('2d');
    this.g.setTransform(d, 0, 0, d, 0, 0);
    if (!alt || !this.bewegt) this.zurueck(); else this.male();
  }
  X(x) { return this.w / 2 + (x - this.mx) * this.sx; }
  Y(y) { return this.h / 2 - (y - this.my) * this.sy; }
  x(p) { return this.mx + (p - this.w / 2) / this.sx; }
  y(p) { return this.my - (p - this.h / 2) / this.sy; }
  bereich() { return [this.x(0), this.x(this.w), this.y(this.h), this.y(0)]; }
  zeige(inhalt) { Object.assign(this.inhalt, inhalt); this.male(); }

  zoom(k, px = this.w / 2, py = this.h / 2) {
    const x = this.x(px), y = this.y(py);
    const s = Math.min(Math.max(this.sx * k, 0.5), 5000);
    this.sy *= s / this.sx; this.sx = s;
    this.mx = x - (px - this.w / 2) / this.sx;
    this.my = y + (py - this.h / 2) / this.sy;
    this.bewegt = true;
    this.male();
    this.opt.beiAnsicht?.();
  }

  bedienung() {
    const c = this.c, finger = new Map();
    let zuletzt = null;
    const ort = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    c.addEventListener('pointerdown', e => {
      finger.set(e.pointerId, ort(e));
      if (e.pointerType === 'mouse') { c.setPointerCapture(e.pointerId); zuletzt = ort(e); }
      else this.lese(ort(e)[0]);
    });
    c.addEventListener('pointermove', e => {
      const p = ort(e);
      if (e.pointerType === 'mouse') {
        if (zuletzt && e.buttons) {
          this.mx -= (p[0] - zuletzt[0]) / this.sx; this.my += (p[1] - zuletzt[1]) / this.sy;
          zuletzt = p; this.bewegt = true;
          this.opt.beiAnsicht?.();
        }
        this.lese(p[0]);
        return;
      }
      if (!finger.has(e.pointerId)) return;
      if (finger.size === 2) {
        const andere = [...finger].find(([id]) => id !== e.pointerId)[1], alt = finger.get(e.pointerId);
        const d0 = Math.hypot(alt[0] - andere[0], alt[1] - andere[1]), d1 = Math.hypot(p[0] - andere[0], p[1] - andere[1]);
        this.mx -= (p[0] - alt[0]) / 2 / this.sx; this.my += (p[1] - alt[1]) / 2 / this.sy;
        if (d0 > 10) this.zoom(d1 / d0, (p[0] + andere[0]) / 2, (p[1] + andere[1]) / 2);
      } else this.lese(p[0]);
      finger.set(e.pointerId, p);
    });
    const weg = e => { finger.delete(e.pointerId); zuletzt = null; };
    c.addEventListener('pointerup', weg);
    c.addEventListener('pointercancel', weg);
    c.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && document.activeElement !== c) this.lese(null); });
    c.addEventListener('blur', () => this.lese(null));
    c.addEventListener('wheel', e => {
      if (document.activeElement !== c && !e.ctrlKey) return;
      e.preventDefault();
      this.zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12, ...ort(e));
    }, { passive: false });
    c.addEventListener('keydown', e => {
      const schritt = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (schritt) {
        e.preventDefault();
        const [st] = this.teilung(this.sx);
        const x = this.zeiger ?? this.mx;
        this.lese(this.X(Math.round(x / (st / 10) + schritt) * (st / 10)));
      } else if (e.key === '+') this.zoom(1.2);
      else if (e.key === '-') this.zoom(1 / 1.2);
    });
  }

  lese(px) {
    this.zeiger = px === null ? null : this.x(px);
    if (px !== null) { // auf Zehntel der Teilung einrasten
      const f = this.teilung(this.sx)[0] / 20;
      this.zeiger = Math.round(this.zeiger / f) * f;
    }
    this.male();
    this.opt.beiZeiger?.(this.zeiger);
    const k = this.inhalt.kurven.filter(k => k.name);
    const eigen = this.zeiger === null ? null : this.opt.tipp?.(this.zeiger); // eigener Text, etwa für Säulen
    if (this.zeiger === null || (!k.length && !eigen)) { this.tip.hidden = true; return; }
    this.tip.hidden = false;
    this.tip.replaceChildren();
    const kopf = document.createElement('div');
    kopf.textContent = eigen || 'x = ' + Mathe.de(this.zeiger, 3);
    this.tip.append(kopf);
    for (const q of k) {
      const z = document.createElement('div');
      const strich = document.createElement('i');
      strich.style.background = 'var(' + q.farbe + ')';
      const b = document.createElement('b');
      const y = q.f(this.zeiger);
      b.textContent = Number.isFinite(y) ? Mathe.de(y, 3) : 'nicht definiert';
      z.append(strich, b, ' ' + q.name + '(x)');
      this.tip.append(z);
    }
    const x = this.X(this.zeiger), rechts = x > this.w - 170;
    this.tip.style.left = rechts ? 'auto' : x + 12 + 'px';
    this.tip.style.right = rechts ? this.w - x + 12 + 'px' : 'auto';
  }

  teilung(s) {
    const roh = 46 / s, p = 10 ** Math.floor(Math.log10(roh));
    for (const [m, t] of [[1, 5], [2, 4], [5, 5], [10, 5]]) if (m * p >= roh) return [m * p, t];
    return [10 * p, 5];
  }

  male() {
    const g = this.g;
    if (!g || !this.sx) return;
    const { w, h } = this;
    const css = getComputedStyle(this.box), F = n => css.getPropertyValue(n).trim();
    const schrift = css.fontFamily;
    g.clearRect(0, 0, w, h);
    const [x0, x1, y0, y1] = this.bereich();
    const [tx, ux] = this.teilung(this.sx), [ty, uy] = this.teilung(this.sy);

    /* Karo */
    const linien = (st, wo, von, bis, senk) => {
      g.beginPath();
      for (let k = Math.ceil(von / st); k * st <= bis; k++) {
        const p = Math.round(wo(k * st)) + 0.5;
        if (senk) { g.moveTo(p, 0); g.lineTo(p, h); } else { g.moveTo(0, p); g.lineTo(w, p); }
      }
      g.stroke();
    };
    const X = v => this.X(v), Y = v => this.Y(v);
    g.lineWidth = 1;
    g.strokeStyle = F('--karo');
    linien(tx / ux, X, x0, x1, true); linien(ty / uy, Y, y0, y1, false);
    g.strokeStyle = F('--karo-stark');
    linien(tx, X, x0, x1, true); linien(ty, Y, y0, y1, false);

    /* Achsen */
    const ax = Math.round(Math.min(Math.max(Y(0), 0), h)) + 0.5, ay = Math.round(Math.min(Math.max(X(0), 0), w)) + 0.5;
    g.strokeStyle = g.fillStyle = F('--achse');
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(0, ax); g.lineTo(w, ax); g.moveTo(ay, h); g.lineTo(ay, 0);
    g.stroke();
    g.beginPath();
    g.moveTo(w, ax); g.lineTo(w - 9, ax - 4.5); g.lineTo(w - 9, ax + 4.5);
    g.moveTo(ay, 0); g.lineTo(ay - 4.5, 9); g.lineTo(ay + 4.5, 9);
    g.fill();
    g.font = '13px ' + schrift;
    g.fillStyle = F('--tinte-2');
    const st = v => Math.max(0, -Math.floor(Math.log10(v) + 1e-9));
    g.textAlign = 'center'; g.textBaseline = 'top';
    const ty0 = Math.min(ax + 5, h - 17), belegt = [];
    for (let k = Math.ceil(x0 / tx); k * tx <= x1; k++) if (k && X(k * tx) > 14 && X(k * tx) < w - 24) { g.fillText(Mathe.de(k * tx, st(tx)), X(k * tx), ty0); belegt.push([X(k * tx) - 9, ty0 - 1, 18, 15]); }
    g.textBaseline = 'middle';
    const links = ay > 44;
    g.textAlign = links ? 'right' : 'left';
    for (let k = Math.ceil(y0 / ty); k * ty <= y1; k++) if (k && Y(k * ty) > 16 && Y(k * ty) < h - 12) { g.fillText(Mathe.de(k * ty, st(ty)), links ? ay - 6 : ay + 7, Y(k * ty)); belegt.push([links ? ay - 28 : ay + 5, Y(k * ty) - 8, 24, 16]); }
    g.textAlign = 'right'; g.fillText(this.opt.achsen?.[0] || 'x', w - 5, ax > 20 ? ax - 13 : ax + 14);
    g.textAlign = 'left'; g.fillText(this.opt.achsen?.[1] || 'y', ay + 9 < w - 10 ? ay + 9 : ay - 16, 8);

    const I = this.inhalt;
    if (I.koerper) this.koerper(I.koerper, F);
    if (I.flaeche) this.flaeche(I.flaeche, F, schrift);
    /* Rechtecke der Unter- und Obersumme */
    for (const r of I.rechtecke || []) {
      const x = X(r.a), y = Math.min(Y(r.y), Y(0)), b = X(r.b) - x, hoehe = Math.abs(Y(r.y) - Y(0));
      g.globalAlpha = r.nurRand ? 1 : 0.3; g.fillStyle = g.strokeStyle = F(r.farbe); g.lineWidth = 1.2;
      if (!r.nurRand) g.fillRect(x, y, b, hoehe);
      g.globalAlpha = 1; g.strokeRect(x, y, b, hoehe);
    }
    /* Säulen eines Histogramms, Breite 1 */
    for (const b of I.balken || []) {
      const px = X(b.x - 0.5), br = X(b.x + 0.5) - px, luft = br > 6 ? 1 : 0, y = Y(b.y);
      if (px + br < 0 || px > w || Y(0) - y < 0.4) continue;
      g.fillStyle = F(b.farbe || '--f0'); g.globalAlpha = b.blass ? 0.45 : 1;
      g.beginPath(); g.roundRect(px + luft, y, br - 2 * luft, Y(0) - y, [Math.min(4, br / 4), Math.min(4, br / 4), 0, 0]); g.fill();
      g.globalAlpha = 1;
    }
    /* Ortskurve als Punktspur */
    if (I.spur.length) {
      g.fillStyle = F('--marker-tinte');
      for (const p of I.spur) { g.beginPath(); g.arc(X(p.x), Y(p.y), 2, 0, 7); g.fill(); }
    }
    /* Hilfslinien */
    for (const l of I.linien) {
      g.strokeStyle = F(l.farbe || '--tinte-2'); g.lineWidth = l.dick || 1.5;
      g.setLineDash(l.strich || [6, 5]);
      g.beginPath();
      if (l.x !== undefined) { g.moveTo(X(l.x), 0); g.lineTo(X(l.x), h); }
      else { const a = l.von ?? x0, b = l.bis ?? x1; g.moveTo(X(a), this.klemme(Y(l.m * a + l.n))); g.lineTo(X(b), this.klemme(Y(l.m * b + l.n))); }
      g.stroke(); g.setLineDash([]);
    }
    /* Kurven */
    for (const k of I.kurven) {
      g.strokeStyle = F(k.farbe); g.lineWidth = k.dick || 2.5; g.lineJoin = 'round';
      g.globalAlpha = k.blass ? 0.35 : 1;
      g.setLineDash(k.strich || []);
      g.beginPath();
      let offen = false, vor = 0;
      const a = Math.max(0, k.von === undefined ? 0 : X(k.von)), ende = Math.min(w, k.bis === undefined ? w : X(k.bis));
      for (let p = a; p <= ende + 0.5; p++) {
        const q = Math.min(p, ende), y = Y(k.f(this.x(q)));
        if (!Number.isFinite(y)) { offen = false; continue; }
        const yy = this.klemme(y);
        if (!offen || (Math.abs(yy - vor) > h * 1.5)) { g.moveTo(q, yy); offen = true; } else g.lineTo(q, yy);
        vor = yy;
      }
      g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
      if (k.name) this.kurvenname(k, F, schrift, belegt);
    }
    /* Punkte */
    const viele = I.punkte.length > 9;
    for (const p of I.punkte) {
      const px = X(p.x), py = Y(p.y);
      if (px < -5 || px > w + 5 || py < -5 || py > h + 5) continue;
      if (p.waagerecht) { g.strokeStyle = F(p.farbe || '--rot'); g.lineWidth = 2; g.beginPath(); g.moveTo(px - 26, py); g.lineTo(px + 26, py); g.stroke(); }
      g.beginPath(); g.arc(px, py, 6.5, 0, 7); g.fillStyle = F('--papier'); g.fill();
      g.beginPath(); g.arc(px, py, 4.5, 0, 7); g.fillStyle = F(p.farbe || '--tinte'); g.fill();
      belegt.push([px - 7, py - 7, 14, 14]);
    }
    if (!viele) for (const p of I.punkte) if (p.text) this.beschrifte(p, F, schrift, belegt);
    /* Ablesestrich */
    if (this.zeiger !== null) {
      const px = X(this.zeiger);
      g.strokeStyle = F('--tinte-2'); g.lineWidth = 1;
      g.beginPath(); g.moveTo(px, 0); g.lineTo(px, h); g.stroke();
      for (const k of I.kurven) if (k.name) {
        const y = Y(k.f(this.zeiger));
        if (!Number.isFinite(y) || y < -9 || y > h + 9) continue;
        g.beginPath(); g.arc(px, y, 6, 0, 7); g.fillStyle = F('--papier'); g.fill();
        g.beginPath(); g.arc(px, y, 4, 0, 7); g.fillStyle = F(k.farbe); g.fill();
      }
    }
  }
  /* Fläche zwischen f und g (sonst x-Achse) von a bis b. Oberhalb blau mit Plus, unterhalb rot mit Minus; einfarbig: ohne Vorzeichen */
  flaeche({ f, g: u, a, b, einfarbig }, F, schrift) {
    const g = this.g, l = Math.min(a, b), r = Math.max(a, b), n = 300, unten = u || (() => 0), P = [];
    if (r - l < 1e-9) return;
    for (let i = 0; i <= n; i++) { const x = l + (r - l) * i / n, y = f(x), v = unten(x); if (Number.isFinite(y) && Number.isFinite(v)) P.push([this.X(x), this.klemme(this.Y(y)), this.klemme(this.Y(v))]); }
    for (const vz of [1, -1]) {
      g.beginPath();
      P.forEach(([x, y, v], i) => { const q = vz > 0 ? Math.min(y, v) : Math.max(y, v); i ? g.lineTo(x, q) : g.moveTo(x, q); });
      for (let i = P.length - 1; i >= 0; i--) g.lineTo(P[i][0], P[i][2]);
      g.globalAlpha = 0.26; g.fillStyle = F(vz > 0 || einfarbig ? '--f0' : '--rot'); g.fill(); g.globalAlpha = 1;
    }
    if (einfarbig) return;
    g.font = '700 22px ' + schrift; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < P.length;) { // ein Zeichen je zusammenhängendem Stück
      const s = P[i][1] < P[i][2] ? 1 : -1; let j = i, best = i, sum = 0, mx = 0;
      while (j < P.length && (P[j][1] < P[j][2] ? 1 : -1) === s) { const d = Math.abs(P[j][1] - P[j][2]); sum += d; mx += d * j; j++; }
      if (sum) best = Math.round(mx / sum); // Schwerpunkt des Stücks
      const y0 = Math.max(0, Math.min(this.h, P[best][1])), h = Math.abs(y0 - P[best][2]);
      if (P[Math.min(j, P.length - 1)][0] - P[i][0] > 26 && h > 30) { g.fillStyle = F(s > 0 ? '--f0' : '--rot'); g.fillText(s > 0 ? '+' : '−', Math.max(P[i][0] + 12, Math.min(P[j - 1][0] - 12, P[best][0])), P[best][2] + (y0 - P[best][2]) * 0.45); }
      i = j;
    }
  }
  /* Rotationskörper als Schrägansicht: Mantel mit Glanz, vorn die Schnittfläche. g = innerer Radius */
  koerper({ f, g: innen, a, b }, F) {
    const g = this.g, l = Math.min(a, b), r = Math.max(a, b), n = 200, R = [], y0 = this.Y(0);
    for (let i = 0; i <= n; i++) { const x = l + (r - l) * i / n, y = Math.abs(f(x)); R.push([this.X(x), Number.isFinite(y) ? Math.min(y * this.sy, 2 * this.h) : 0, innen ? Math.min(Math.abs(innen(x)) * this.sy, 2 * this.h) : 0]); }
    const max = Math.max(...R.map(q => q[1]), 1), farbe = F('--f0'), flach = 0.22;
    const v = g.createLinearGradient(0, y0 - max, 0, y0 + max);
    v.addColorStop(0, farbe); v.addColorStop(0.35, F('--glanz')); v.addColorStop(1, farbe);
    const ell = ([x, q], rad = q) => g.ellipse(x, y0, Math.max(rad * flach, 0.01), Math.max(rad, 0.01), 0, 0, 2 * Math.PI);
    g.globalAlpha = 0.8; g.fillStyle = v;
    g.beginPath(); ell(R[0]); g.fill();
    g.beginPath(); R.forEach(([x, q], i) => i ? g.lineTo(x, y0 - q) : g.moveTo(x, y0 - q)); for (let i = n; i >= 0; i--) g.lineTo(R[i][0], y0 + R[i][1]); g.fill();
    g.globalAlpha = 0.35; g.strokeStyle = farbe; g.lineWidth = 1;
    for (let i = 0; i <= n; i += 20) { g.beginPath(); g.ellipse(R[i][0], y0, Math.max(R[i][1] * flach, 0.01), Math.max(R[i][1], 0.01), 0, -Math.PI / 2, Math.PI / 2); g.stroke(); }
    g.globalAlpha = 1; g.fillStyle = F('--papier'); g.beginPath(); ell(R[n]); g.fill();
    g.globalAlpha = 0.55; g.fillStyle = farbe; g.beginPath(); ell(R[n]); if (innen) ell(R[n], R[n][2]); g.fill('evenodd');
    g.globalAlpha = 1; g.strokeStyle = farbe; g.lineWidth = 2; g.beginPath(); ell(R[n]); g.stroke();
    if (innen) { g.beginPath(); ell(R[n], R[n][2]); g.stroke(); }
  }
  klemme(y) { return Math.max(-2 * this.h, Math.min(3 * this.h, y)); }

  frei_(r, belegt) {
    return r[0] > 2 && r[1] > 2 && r[0] + r[2] < this.w - 2 && r[1] + r[3] < this.h - 2 &&
      !belegt.some(b => r[0] < b[0] + b[2] && b[0] < r[0] + r[2] && r[1] < b[1] + b[3] && b[1] < r[1] + r[3]);
  }
  schreibe(text, r, F, farbe) {
    const g = this.g;
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = F('--papier');
    g.strokeText(text, r[0], r[1] + r[3] / 2);
    g.fillStyle = farbe; g.fillText(text, r[0], r[1] + r[3] / 2);
  }
  beschrifte(p, F, schrift, belegt) {
    const g = this.g;
    g.font = '600 14px ' + schrift;
    const b = g.measureText(p.text).width, px = this.X(p.x), py = this.Y(p.y);
    if (px < 0 || px > this.w || py < 0 || py > this.h) return;
    const oben = [px - b / 2, py - 28, b, 18], unten = [px - b / 2, py + 12, b, 18];
    const seiten = [[px + 11, py - 22, b, 18], [px + 11, py + 6, b, 18], [px - b - 11, py - 22, b, 18], [px - b - 11, py + 6, b, 18]];
    const wahl = (p.unten ? [unten, ...seiten, oben] : [oben, ...seiten, unten]).find(r => this.frei_(r, belegt));
    if (!wahl) return;
    belegt.push(wahl);
    this.schreibe(p.text, wahl, F, F('--tinte'));
  }
  kurvenname(k, F, schrift, belegt) {
    const g = this.g;
    g.font = 'italic 700 17px ' + schrift;
    const b = g.measureText(k.name).width;
    if (k.nameBei !== undefined) { // feste Stelle, etwa am Hochpunkt
      const r = [this.X(k.nameBei) - b / 2, this.Y(k.f(k.nameBei)) - 26, b, 20]; belegt.push(r); this.schreibe(k.name, r, F, F(k.farbe)); return;
    }
    for (let p = this.w - 60; p > 30; p -= 14) {
      if (this.x(p) < (k.von ?? -Infinity) || this.x(p) > (k.bis ?? Infinity)) continue;
      const y = this.Y(k.f(this.x(p)));
      if (!Number.isFinite(y) || y < 24 || y > this.h - 24) continue;
      for (const r of [[p + 8, y - 24, b, 20], [p - b - 10, y - 24, b, 20], [p + 8, y + 5, b, 20]]) if (this.frei_(r, belegt)) {
        belegt.push(r);
        this.schreibe(k.name, r, F, F(k.farbe));
        return;
      }
    }
  }
}
