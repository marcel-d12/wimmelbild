// Wetter im Bild: Regen, Spritzer, Ringe auf dem Wasser, nasser Boden, Nebelschwaden, Wolkenschatten,
// fliegende Blätter, Wind in Bäumen und Gras, Frösche, Schnecken und Regenwürmer.
// Alles wird nur im sichtbaren Ausschnitt gezeichnet, die Zahl der Teilchen ist begrenzt.
// W = welt.wetterBei(t) (siehe src/world/wetter.js).

import { toGrid, toScreen } from './iso.js';

// schneller, deterministischer Zufall aus zwei Zahlen (0..1)
const h2 = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

export const MAX_TROPFEN = 650;
const MAX_BLAETTER = 46;

// Weiche Wolken- und Nebelflecken: ein kleines Bild mit radialem Verlauf, gestreckt gezeichnet
const flecken = new Map();
function fleck(farbe) {
  if (flecken.has(farbe)) return flecken.get(farbe);
  const c = document.createElement('canvas'); c.width = 64; c.height = 32;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 16, 0, 32, 16, 32);
  gr.addColorStop(0, `rgba(${farbe},1)`); gr.addColorStop(.45, `rgba(${farbe},.75)`); gr.addColorStop(1, `rgba(${farbe},0)`);
  g.setTransform(1, 0, 0, .5, 0, 8); g.fillStyle = gr; g.fillRect(0, -8, 64, 64);
  flecken.set(farbe, c);
  return c;
}

// Sichtbarer Ausschnitt in Welt-Pixeln
export function ausschnitt(cvW, cvH, ox, oy, z) {
  return { x0: -ox / z, y0: -oy / z, x1: (cvW - ox) / z, y1: (cvH - oy) / z };
}

// ---------- Wind in Pflanzen ----------
const WIND_BAUM = new Set(['tanne', 'kiefer', 'laubbaum', 'birke', 'eiche', 'obstbaum', 'bluetenbaum', 'faellbaum']);
const WIND_KRAUT = new Set(['busch', 'farn', 'gras', 'schilf', 'blumen']);
// Scherung (Pixel pro Pixel Höhe), mit der ein Baum oder Busch gerade im Wind steht; 0 = ruhig
export function neigung(it, t, W) {
  if (!W || W.boe < .3) return 0;
  const baum = WIND_BAUM.has(it.typ), kraut = !baum && WIND_KRAUT.has(it.typ);
  if (!baum && !kraut) return 0;
  const amp = Math.min(1, (W.boe - .3) / .6) * (baum ? .034 : .085);
  const ph = it.pos[0] * .71 + it.pos[1] * .43;
  return amp * (.5 + .32 * Math.sin(t * (baum ? 1.1 : 2.3) + ph) + .18 * Math.sin(t * 3.7 + ph * 2));
}

// ---------- Himmel und Licht ----------
export function trueb(W) {
  if (!W) return 0;
  return Math.min(.42, W.wolken * .2 + W.regen * .17 + W.nebel * .1);
}

// ---------- Ringe auf Teich, Bach und Pfützen ----------
export function regenRinge(g, t, W, B, v) {
  if (W.regen < .03) return;
  // Alle Ringpixel werden in vier Pfade (nach Deckkraft) gesammelt und mit je einem fill() gezeichnet:
  // tausende einzelne fillRect() wären bei Zoom 1 zu langsam.
  const STUFEN = 4, pfade = Array.from({ length: STUFEN }, () => new Path2D());
  const ring = (x, y, s, a) => {
    const r = .8 + s * 3.2, P = pfade[Math.min(STUFEN - 1, Math.floor(s * STUFEN))];
    for (let k = 0; k < 8; k++) { const w = k * Math.PI / 4; P.rect(Math.round(x + Math.cos(w) * r), Math.round(y + Math.sin(w) * r * .5), 1, 1); }
  };
  g.fillStyle = '#e4f4ff';
  const wp = B.wasser, nW = wp.length / 2;
  const n = Math.round(W.regen * 170);
  for (let j = 0; j < n; j++) {
    const per = .8 + h2(j, 3) * .5, u = t / per + h2(j, 9), c = Math.floor(u), s = u - c;
    const i = Math.floor(h2(j, c) * nW);
    const x = B.x + wp[i * 2], y = B.y + wp[i * 2 + 1];
    if (x < v.x0 || x > v.x1 || y < v.y0 || y > v.y1) continue;
    ring(x, y, s, .8);
  }
  const pf = B.nass?.fertig ? B.nass.pfuetzen : null;
  if (pf && W.nass > .3) {
    const nP = pf.length / 2, m = Math.round(W.regen * W.nass * 260);
    for (let j = 0; j < m; j++) {
      const per = .7 + h2(j, 5) * .5, u = t / per + h2(j, 11), c = Math.floor(u), s = u - c;
      const i = Math.floor(h2(c, j + .5) * nP);
      const x = B.x + pf[i * 2], y = B.y + pf[i * 2 + 1];
      if (x < v.x0 || x > v.x1 || y < v.y0 || y > v.y1) continue;
      ring(x, y, s, .7);
    }
  }
  for (let k = 0; k < STUFEN; k++) { g.globalAlpha = .78 * (1 - (k + .5) / STUFEN); g.fill(pfade[k]); }
  g.globalAlpha = 1;
}

// ---------- Frösche, Schnecken, Regenwürmer (kommen bei nassem Boden heraus) ----------
export function regenTiere(g, t, W, fx, v) {
  if (W.nass < .35) return;
  const sicht = (x, y) => x > v.x0 - 10 && x < v.x1 + 10 && y > v.y0 - 10 && y < v.y1 + 10;
  (fx.froesche || []).forEach(([gx, gy], i) => {
    if (W.nass < .4 + h2(i, 1) * .35) return;
    const per = 3.5 + h2(i, 2) * 2, u = t / per + h2(i, 3), c = Math.floor(u), s = u - c;
    // abwechselnd zwischen zwei Plätzen hin und her hüpfen
    const a = c % 2, dx = .7 * (h2(i, 4) < .5 ? 1 : -1), dy = .35;
    const [x0, y0] = toScreen(gx + .5 + a * dx, gy + .5 + a * dy), [x1, y1] = toScreen(gx + .5 + (1 - a) * dx, gy + .5 + (1 - a) * dy);
    let x = x0, y = y0, hp = 0;
    if (s > .78) { const k = (s - .78) / .22; x = x0 + (x1 - x0) * k; y = y0 + (y1 - y0) * k; hp = Math.sin(k * Math.PI) * 5; }
    if (!sicht(x, y)) return;
    x = Math.round(x); y = Math.round(y - hp);
    const rechts = (a === 0) === (dx > 0);
    g.fillStyle = '#24461e'; g.fillRect(x - 2, y, 5, 1);
    g.fillStyle = '#4f9a3a'; g.fillRect(x - 2, y - 2, 5, 2);
    g.fillStyle = '#7cc45a'; g.fillRect(x - 1, y - 2, 2, 1);
    g.fillStyle = '#f0e070'; g.fillRect(rechts ? x + 2 : x - 2, y - 3, 1, 1);
    if (hp > 1) { g.fillStyle = '#4f9a3a'; g.fillRect(rechts ? x - 3 : x + 3, y, 1, 1); } // Beine gestreckt
    else if (Math.floor(t * 1.3 + i) % 5 === 0) { g.fillStyle = '#d8e8a0'; g.fillRect(rechts ? x + 2 : x - 3, y - 1, 2, 2); } // Kehle bläht sich
  });
  (fx.schnecken || []).forEach(([gx, gy], i) => {
    if (W.nass < .45 + h2(i, 7) * .3) return;
    const w = t * .012 + h2(i, 8) * 6, dir = Math.cos(w) >= 0 ? 1 : -1;
    const [x0, y0] = toScreen(gx + .5 + Math.sin(w) * .8, gy + .5 + Math.sin(w * .7) * .3);
    if (!sicht(x0, y0)) return;
    const x = Math.round(x0), y = Math.round(y0);
    g.fillStyle = '#c8b898'; g.fillRect(x - 2, y, 6, 1);
    g.fillStyle = '#9a6a34'; g.fillRect(x - 1, y - 3, 3, 3);
    g.fillStyle = '#e0b060'; g.fillRect(x, y - 2, 1, 1);
    g.fillStyle = '#c8b898'; g.fillRect(dir > 0 ? x + 3 : x - 3, y - 2 + (Math.floor(t * 2 + i) % 3 === 0 ? 1 : 0), 1, 2);
  });
  (fx.wuermer || []).forEach(([gx, gy], i) => {
    if (W.nass < .5 + h2(i, 12) * .3) return;
    const w = t * .03 + h2(i, 13) * 6;
    const [x0, y0] = toScreen(gx + .5 + Math.sin(w) * .5, gy + .5 + Math.cos(w * .8) * .4);
    if (!sicht(x0, y0)) return;
    const x = Math.round(x0), y = Math.round(y0);
    g.fillStyle = '#d07c7c';
    for (let k = 0; k < 6; k++) g.fillRect(x + k, y + Math.round(Math.sin(t * 3 + k * 1.1 + i) * .8), 1, 1);
    g.fillStyle = '#e8a0a0'; g.fillRect(x, y, 1, 1);
  });
}

// ---------- Wolkenschatten, die über den Boden ziehen ----------
export function wolkenschatten(g, t, W, v) {
  if (W.wolkenzug < .02) return;
  const img = fleck('14,22,40');
  const CW = 620, CH = 330, vx = 14 + W.wind * 34, vy = 5 + W.wind * 6;
  const offX = t * vx, offY = t * vy;
  g.imageSmoothingEnabled = true;
  g.globalAlpha = .26 * W.wolkenzug;
  const i0 = Math.floor((v.x0 - offX - 500) / CW), i1 = Math.floor((v.x1 - offX + 300) / CW);
  const j0 = Math.floor((v.y0 - offY - 250) / CH), j1 = Math.floor((v.y1 - offY + 150) / CH);
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
    if (h2(i, j) < .3) continue;
    const w = 260 + h2(j, i) * 260, h = 120 + h2(i + 7, j) * 110;
    const x = i * CW + offX + h2(i, j + 3) * CW * .5, y = j * CH + offY + h2(i + 2, j) * CH * .5;
    g.drawImage(img, x - w / 2, y - h / 2, w, h);
    g.drawImage(img, x - w * .15, y - h * .55, w * .6, h * .7);
  }
  g.globalAlpha = 1;
  g.imageSmoothingEnabled = false;
}

// ---------- Nebel: Schwaden über Wasser und Wiesen, dazu Dunst, der die Ferne weich macht ----------
export function nebelSchwaden(g, t, W, fx, v) {
  if (W.nebel < .02) return;
  const img = fleck('232,238,242');
  g.imageSmoothingEnabled = true;
  (fx.nebel || []).forEach(([gx, gy, r], i) => {
    for (let k = 0; k < 3; k++) {
      const dr = Math.sin(t * .045 + i * 1.7 + k * 2.1) * r * .35;
      const [x, y] = toScreen(gx + dr + (k - 1) * r * .35, gy - dr * .4 + (k - 1) * r * .2, 5 + k * 3);
      const w = r * 34 * (1 + .25 * Math.sin(t * .07 + i + k)), h = r * 12;
      if (x + w / 2 < v.x0 || x - w / 2 > v.x1 || y + h < v.y0 || y - h > v.y1) continue;
      g.globalAlpha = W.nebel * (.42 + .12 * Math.sin(t * .1 + i * 3 + k));
      g.drawImage(img, x - w / 2, y - h / 2, w, h);
    }
  });
  g.globalAlpha = 1;
  g.imageSmoothingEnabled = false;
}
// Bildschirm-Koordinaten (nach setTransform(1, 0, 0, 1, 0, 0)): oben (= weiter weg) dichter
export function nebelDunst(g, W, cvW, cvH) {
  if (W.nebel < .02) return;
  const gr = g.createLinearGradient(0, 0, 0, cvH);
  gr.addColorStop(0, `rgba(226,232,238,${.62 * W.nebel})`);
  gr.addColorStop(.55, `rgba(226,232,238,${.36 * W.nebel})`);
  gr.addColorStop(1, `rgba(226,232,238,${.2 * W.nebel})`);
  g.fillStyle = gr; g.fillRect(0, 0, cvW, cvH);
}

// ---------- Regen: fallende Tropfen, Spritzer am Boden, Ringe im Wasser ----------
// offen(gx, gy): liegt die Stelle in einem gerade offenen Haus? Dort regnet es nicht hinein.
export function regen(g, t, W, v, welt, offen, nacht) {
  if (W.regen < .03) return;
  const vw = v.x1 - v.x0, vh = v.y1 - v.y0;
  const n = Math.min(MAX_TROPFEN, Math.round(W.regen * vw * vh / 480));
  const schraeg = .18 + W.boe * .55, H0 = 78;
  const hell = nacht > .4 ? 'rgba(176,196,226,0.6)' : 'rgba(222,234,250,0.72)';
  const spr = nacht > .4 ? 'rgba(180,200,230,0.6)' : 'rgba(232,244,255,0.85)';
  // Striche und Spritzer in zwei Pfade sammeln, gezeichnet wird am Ende mit zwei fill()
  const PS = new Path2D(), PT = new Path2D();
  const len = W.regen > .7 ? 4 : 3;
  for (let i = 0; i < n; i++) {
    const per = .46 + h2(i, 1) * .16, u = t / per + h2(i, 2), c = Math.floor(u), s = u - c;
    const gx = v.x0 + h2(i, c) * vw, gy = v.y0 + 12 + h2(c, i + .3) * (vh + 30);
    const [tx, ty] = toGrid(gx, gy);
    if (offen(tx, ty)) continue;
    if (s < .86) {
      const hgt = H0 * (1 - s / .86);
      const x = gx - schraeg * hgt, y = gy - hgt;
      // Strich aus kleinen Stücken, schräg im Wind; bei starkem Regen länger
      for (let q = 0; q < len; q++) PS.rect(Math.round(x - schraeg * q * 2), Math.round(y - q * 2), 1, 2);
    } else {
      const k = (s - .86) / .14, art = welt.artBei(tx, ty);
      if (!art || welt.inHaus(tx, ty)) continue;
      if (art === 1) { // Wasser: kleiner Ring
        const r = 1 + k * 2.5;
        for (let q = 0; q < 6; q++) { const w = q * 1.047; PT.rect(Math.round(gx + Math.cos(w) * r), Math.round(gy + Math.sin(w) * r * .5), 1, 1); }
      } else { // Boden: zwei Spritzer springen hoch und fallen
        const hb = Math.sin(k * Math.PI) * 3;
        PT.rect(Math.round(gx - 1 - k * 2), Math.round(gy - hb), 1, 1);
        PT.rect(Math.round(gx + 1 + k * 2), Math.round(gy - hb * .8), 1, 1);
        if (k < .3) PT.rect(Math.round(gx), Math.round(gy), 1, 1);
      }
    }
  }
  g.fillStyle = hell; g.fill(PS);
  g.fillStyle = spr; g.fill(PT);
}

// ---------- Blätter im Wind ----------
export function blaetter(g, t, W, v) {
  const n = Math.min(MAX_BLAETTER, Math.round((W.boe - .42) * 110));
  if (n <= 0) return;
  const vw = v.x1 - v.x0, vh = v.y1 - v.y0;
  const FARBEN = ['#6aa63a', '#9cc23e', '#e0a128', '#c86a2a', '#8a5a2a', '#b8c84a'];
  for (let i = 0; i < n; i++) {
    const per = 5 + h2(i, 21) * 3, u = t / per + h2(i, 22), c = Math.floor(u), s = u - c;
    const x = v.x0 - 30 + h2(i, c + .7) * vw * .7 + s * vw * (.45 + W.boe * .4);
    const y = v.y0 + h2(c, i + .9) * vh + Math.sin(s * 9 + i) * 9 + s * 26;
    if (x < v.x0 - 4 || x > v.x1 + 4) continue;
    g.globalAlpha = Math.min(1, s * 6, (1 - s) * 6);
    g.fillStyle = FARBEN[i % FARBEN.length];
    const f = Math.floor(t * 9 + i * 3) % 4, X = Math.round(x), Y = Math.round(y);
    if (f === 0) g.fillRect(X, Y, 2, 1);
    else if (f === 1) { g.fillRect(X, Y, 1, 1); g.fillRect(X + 1, Y + 1, 1, 1); }
    else if (f === 2) g.fillRect(X, Y, 1, 2);
    else { g.fillRect(X + 1, Y, 1, 1); g.fillRect(X, Y + 1, 1, 1); }
  }
  g.globalAlpha = 1;
}

// ---------- Laubfall: einzelne Blätter lösen sich aus den Kronen der Laubbäume ----------
// Es ist August: normal fällt nur hin und wieder ein Blatt, bei Wind deutlich mehr. Jedes Blatt hängt nur an
// t und am Baum (kein Zustand, der sich aufsummiert), so passt es zum Zeit-Loop und zum Vor- und Zurückspulen.
// Bäume werden einmal pro Item-Liste in Kacheln von 512 Welt-Pixeln einsortiert, pro Bild werden nur die
// Kacheln im Ausschnitt angesehen. Gezeichnet wird als Schicht über den Items (vor dem Licht).
// Krone je Baumart: Mitte über dem Fuß (Pixel), halbe Breite, halbe Höhe, Plätze (gleichzeitig mögliche Blätter), Farben
const LAUB_BAUM = {
  laubbaum: { cy: 82, rx: 26, ry: 18, n: 2 }, eiche: { cy: 119, rx: 38, ry: 26, n: 3 },
  birke: { cy: 100, rx: 14, ry: 18, n: 2, farben: ['#5d9a31', '#86c23c', '#b5e05a', '#e0c840'] },
  obstbaum: { cy: 51, rx: 20, ry: 14, n: 1 }, dorflinde: { cy: 116, rx: 60, ry: 36, n: 8 },
  stadtbaum: { cy: 75, rx: 20, ry: 16, n: 1 },
  bluetenbaum: { cy: 59, rx: 18, ry: 13, n: 1, farben: ['#e57ab0', '#f7a9cf', '#ffe0ef', '#70b23c'] },
};
const LAUB_FARBEN = ['#468a30', '#70b23c', '#aad65c', '#c8b840', '#d89a34'];   // ein paar gelbe: erste Sommermüde
const HERBST_FARBEN = ['#a6432a', '#de7634', '#f4a83e', '#ffd86a'];
const MAX_LAUB = 80, LAUB_ZELLE = 512;
const laubIndex = new WeakMap();
function laubBaeume(items) {
  let ix = laubIndex.get(items);
  if (ix && ix.n === items.length) return ix;
  const zellen = new Map();
  for (const it of items) {
    const k = LAUB_BAUM[it.typ];
    if (!k) continue;
    const s = it.typ === 'laubbaum' ? 1 + (it.variante || 0) * .07 : 1;
    const [x, y] = toScreen(it.pos[0] + (it.a || 1) / 2, it.pos[1] + (it.b || 1) / 2);
    const b = { it, x, y, cy: k.cy * s, rx: k.rx * s, ry: k.ry * s, n: k.n, seed: it.pos[0] * 13.7 + it.pos[1] * 7.3,
      farben: k.farben || (it.typ === 'laubbaum' && it.variante === 2 ? HERBST_FARBEN : LAUB_FARBEN) };
    const key = Math.floor(x / LAUB_ZELLE) * 4096 + Math.floor(y / LAUB_ZELLE);
    if (!zellen.has(key)) zellen.set(key, []);
    zellen.get(key).push(b);
  }
  ix = { n: items.length, zellen };
  laubIndex.set(items, ix);
  return ix;
}
// zPx: Gerätepixel je Weltpixel (das Weltbild selbst wird in Weltpixeln gemalt, siehe render.js)
export function laubFall(g, t, W, items, v, zPx) {
  if (!W || !items) return;
  const z = zPx ?? g.getTransform().a;
  if (z < .45) return;                                  // weit weg: Blätter wären kleiner als ein Bildpunkt
  const { zellen } = laubBaeume(items);
  const boe = W.boe || 0;
  // Anteil der Plätze, an denen gerade ein Blatt fällt: windstill etwa jedes zehnte, im Sturm mehr als die Hälfte
  // (weit herausgezoomt etwas weniger: dort sind es nur noch Pünktchen, und die Obergrenze soll nicht greifen)
  const anteil = Math.min(.6, .1 + Math.max(0, boe - .15) * .8 + W.regen * .08) * Math.min(1, z / 2);
  const drift = .08 + boe * .9;                         // seitlich pro Pixel Fall (Westwind: nach rechts)
  let gezeichnet = 0;
  const cx0 = Math.floor((v.x0 - 80) / LAUB_ZELLE), cx1 = Math.floor((v.x1 + 80) / LAUB_ZELLE);
  const cy0 = Math.floor((v.y0 - 40) / LAUB_ZELLE), cy1 = Math.floor((v.y1 + 160) / LAUB_ZELLE);
  for (let cx = cx0; cx <= cx1; cx++) for (let cy = cy0; cy <= cy1; cy++) {
    const zelle = zellen.get(cx * 4096 + cy);
    if (!zelle) continue;
    for (const b of zelle) {
      if (b.x + b.rx + 60 < v.x0 || b.x - b.rx - 20 > v.x1 || b.y < v.y0 || b.y - b.cy - b.ry > v.y1) continue;
      for (let j = 0; j < b.n; j++) {
        // Ein Platz: alle `per` Sekunden ein neuer Versuch, ob dabei ein Blatt fällt, entscheidet der Zufall
        const per = 5.5 + h2(b.seed, j) * 3.5, u = t / per + h2(j + 3, b.seed), c = Math.floor(u), s = (u - c) * 1.35;   // s > 1: liegt am Boden
        if (h2(b.seed + c * .37, j + 11) > anteil) continue;
        const a = h2(c, b.seed + j), q = h2(b.seed - c, j + 5);
        const x0 = b.x + (a * 2 - 1) * b.rx * .8, y0 = b.y - b.cy + (q - .3) * b.ry;
        const yb = b.y - 3 + h2(c + j, b.seed * .5) * 9;          // landet am Fuß des Baums, etwas davor oder dahinter
        const fall = Math.max(4, yb - y0);
        const k = Math.min(1, s);
        // Blätter fallen nicht gerade: sie pendeln und treiben mit dem Wind
        const ph = a * 6.3, pendel = Math.sin(k * (7 + q * 5) + ph) * (2 + q * 2) * (1 - k * .5);
        let x = x0 + fall * k * drift * (.6 + q * .6) + pendel;
        let y = y0 + fall * (k * .82 + k * k * .18);
        if (!(x > v.x0 && x < v.x1 && y > v.y0 && y < v.y1)) continue;
        // Neigung der Krone im Wind mitnehmen (oben weht sie weiter als unten)
        if (boe > .3) x += neigung(b.it, t, W) * (b.y - y);
        const alpha = s > 1 ? (1.35 - s) / .35 : Math.min(1, k * 8);
        g.globalAlpha = alpha;
        g.fillStyle = b.farben[(c + j * 3 + (b.seed | 0)) % b.farben.length];
        const X = Math.round(x), Y = Math.round(y);
        if (s > 1) g.fillRect(X, Y, 2, 1);                       // liegt flach am Boden
        else {
          const f = (Math.floor(t * (5 + q * 5) + a * 4)) & 3;    // trudelt: Lage wechselt
          if (f === 0) g.fillRect(X, Y, 2, 1);
          else if (f === 1) { g.fillRect(X, Y, 1, 1); g.fillRect(X + 1, Y + 1, 1, 1); }
          else if (f === 2) g.fillRect(X, Y, 1, 2);
          else { g.fillRect(X + 1, Y, 1, 1); g.fillRect(X, Y + 1, 1, 1); if (q > .6) g.fillRect(X + 2, Y, 1, 1); }
        }
        if (++gezeichnet >= MAX_LAUB) { g.globalAlpha = 1; return; }
      }
    }
  }
  g.globalAlpha = 1;
}

// ---------- Regenschirm über einer Figur ----------
export function schirm(g, x, y, farbe, dir, t) {
  // (x, y) = Kopfoberkante der Figur. Kuppel aus Segmenten, abwechselnd hell und dunkel
  const cx = Math.round(x + dir * 2), cy = Math.round(y - 4 + Math.sin(t * 2.1) * .6);
  const hell = farbe, dunkel = schatten(farbe);
  for (let row = 0; row < 6; row++) {
    const w = Math.round(Math.sqrt(1 - ((5 - row) / 6) ** 2) * 13);
    for (let k = -w; k <= w; k++) { g.fillStyle = Math.floor((k + 20) / 4.4) % 2 ? dunkel : hell; g.fillRect(cx + k, cy - 5 + row, 1, 1); }
  }
  g.fillStyle = dunkel;
  for (let k = -13; k <= 13; k += 4) g.fillRect(cx + k, cy + 1, 2, 1); // Bogenkante
  g.fillStyle = '#2a2a3a';
  g.fillRect(cx, cy - 7, 1, 2);
  g.fillRect(cx, cy + 1, 1, 15);            // Stock bis zur Hand
  g.fillRect(cx + dir, cy + 16, 1, 1);      // Griff
}
function schatten(hex) {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return `rgb(${Math.round(r * .7)},${Math.round(g * .7)},${Math.round(b * .72)})`;
}

// ---------- Drachen (Lene am Windtag) ----------
export function drachen(g, x, y, t, wind) {
  // (x, y) = Hand der Figur; der Drachen steht schräg oben rechts im Wind
  const kx = Math.round(x + 34 + Math.sin(t * 1.3) * 5 * wind), ky = Math.round(y - 74 + Math.cos(t * 1.7) * 4);
  g.fillStyle = 'rgba(240,240,240,0.8)';
  for (let k = 0; k <= 20; k++) { const q = k / 20; g.fillRect(Math.round(x + (kx - x) * q + Math.sin(q * 3) * 3), Math.round(y + (ky - y) * q + Math.sin(q * Math.PI) * 6), 1, 1); }
  const F = ['#c8383c', '#f0cf3a', '#2fb3b0', '#e2762e'];
  for (let r = -5; r <= 5; r++) {
    const w = 4 - Math.abs(r) * (r < 0 ? .8 : .7);
    for (let k = -Math.round(w); k <= Math.round(w); k++) { g.fillStyle = F[(r < 0 ? 0 : 2) + (k < 0 ? 0 : 1)]; g.fillRect(kx + k, ky + r, 1, 1); }
  }
  g.fillStyle = '#22202c'; g.fillRect(kx, ky - 5, 1, 11); g.fillRect(kx - 3, ky - 1, 7, 1);
  // Schwanz mit Schleifen
  for (let k = 1; k <= 14; k++) { const sx = kx - k * 1.2, sy = ky + 5 + k * 1.1 + Math.sin(t * 6 + k * .7) * 2; g.fillStyle = k % 4 === 0 ? F[k % 3] : '#efe2c0'; g.fillRect(Math.round(sx), Math.round(sy), k % 4 === 0 ? 2 : 1, 1); }
}
