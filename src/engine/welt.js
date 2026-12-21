// Baut aus der Weltbeschreibung eine lauffähige Welt:
// Item-Instanzen, Kollisionsgitter, Bild-Caches, Boden-Bild und kompiliertes Drehbuch.

import { canvas, sprite, rng, hash, TW, TH, poly, line, px, bayer, outline } from './pixel.js';
import { toScreen, toGrid } from './iso.js';
import { ITEMS } from '../catalog/items.js';
import { P as F } from '../catalog/farben.js';
import { compile, link, itemStateAt } from './drehbuch.js';
import { baueGitter, kontext } from './gitter.js';

export function baueWelt(def) {
  const { W, H, items, grid, warnungen } = baueGitter(def);
  for (const w of warnungen) console.warn(w);
  const byId = new Map(items.map(i => [i.id, i]));
  const welt = { def, W, H, items, byId, grid, boden: baueBoden(def, items), haeuser: def.haeuser || [], loop: def.loop };
  // Jeder Durchlauf kann eine eigene Variante des Drehbuchs haben (z.B. ein anderer Baum).
  const N = def.varianten || 1;
  const varianten = new Map();
  welt.durchlauf = -1;
  // Wetter des heutigen Tags (aus ctx.wetter): welt.wetterBei(t) -> { regen, nebel, wind, nass, ... }
  welt.wetterBei = (t) => welt.ctx?.wetter ? welt.ctx.wetter.bei(t) : null;
  welt.setzeDurchlauf = (k) => {
    if (k === welt.durchlauf) return;
    welt.durchlauf = k;
    const v = ((k % N) + N) % N;
    if (!varianten.has(v)) {
      const ctx = kontext(def, v);
      varianten.set(v, { ctx, comp: link(compile(def, grid, ctx)), start: def.startZustaende ? def.startZustaende(ctx) : {} });
    }
    const va = varianten.get(v);
    welt.ctx = { ...va.ctx, k }; welt.comp = va.comp; welt.startZ = va.start;
  };
  welt.setzeDurchlauf(0);
  // Items mit wetterZustand (Regentank, Wetterstation, Dorfanzeige) richten sich nach dem Wetter
  welt.zustand = (inst, t) => inst.def.wetterZustand && welt.ctx?.wetter
    ? inst.def.wetterZustand(welt.wetterBei(t), welt.ctx.wetter, itemStateAt(welt.comp, inst.id, t, welt.startZ[inst.id] ?? inst.start))
    : itemStateAt(welt.comp, inst.id, t, welt.startZ[inst.id] ?? inst.start);
  // Figuren mit eigener Loop-Länge laufen unabhängig vom Tag (wie bei floor796)
  welt.figurZeit = (c, t, T) => c.loop !== welt.loop ? T : t;
  // Bodenart je Kachel (für Regentropfen: Spritzer, Ringe auf Wasser)
  welt.bodenArt = new Uint8Array(W * H);
  const ARTCODE = { wasser: 1, weg: 2, pflaster: 3, acker: 4, dielen: 5, wald: 6, lichtung: 7, gras: 8, gleis: 2, bahnsteig: 3, fahrbahn: 3, zebra: 3, gehweg: 3, beton: 3, fliesen: 5, parkett: 5, kacheln: 5 };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) welt.bodenArt[y * W + x] = ARTCODE[def.boden(x, y)] || 8;
  welt.artBei = (gx, gy) => (gx < 0 || gy < 0 || gx >= W || gy >= H) ? 0 : welt.bodenArt[Math.floor(gy) * W + Math.floor(gx)];
  const inHausSuche = (gx, gy) => welt.haeuser.find(h => gx >= h.pos[0] && gy >= h.pos[1] && gx < h.pos[0] + h.groesse[0] && gy < h.pos[1] + h.groesse[1]) || null;
  // Schneller Nachschlag über eine Kachelkarte (der Renderer fragt das pro Bild tausendfach).
  // Nur wenn alle Häuser auf ganzen Kacheln liegen, sonst wie früher suchen.
  const ganz = welt.haeuser.every(h => [...h.pos, ...h.groesse].every(Number.isInteger));
  if (ganz && welt.haeuser.length < 65535) {
    const karte = new Uint16Array(W * H);
    for (let i = welt.haeuser.length - 1; i >= 0; i--) {
      const h = welt.haeuser[i];
      for (let y = Math.max(0, h.pos[1]); y < Math.min(H, h.pos[1] + h.groesse[1]); y++)
        for (let x = Math.max(0, h.pos[0]); x < Math.min(W, h.pos[0] + h.groesse[0]); x++) karte[y * W + x] = i + 1;
    }
    const haeuser = welt.haeuser;
    welt.inHaus = (gx, gy) => {
      if (!(gx >= 0 && gy >= 0 && gx < W && gy < H)) return inHausSuche(gx, gy);
      const k = karte[Math.floor(gy) * W + Math.floor(gx)];
      return k ? haeuser[k - 1] : null;
    };
  } else welt.inHaus = inHausSuche;
  return welt;
}

// ---------- Item-Bilder ----------
const itemCache = new Map();
export function itemSprite(inst, zustand, frame = 0) {
  // Schneller Weg: jedes Item merkt sich seine Bilder je Zustand und Bildnummer selbst
  // (der lange Schlüssel mit JSON.stringify kostete pro Bild und Item spürbar Zeit)
  let mc = inst._bilder;
  if (!mc || mc.daten !== inst.daten || mc.r !== inst.r || mc.variante !== inst.variante || mc.def !== inst.def) {
    mc = inst._bilder = new Map();
    mc.daten = inst.daten; mc.r = inst.r; mc.variante = inst.variante; mc.def = inst.def;
  }
  const kurz = zustand + '|' + frame;
  let s = mc.get(kurz);
  if (s) return s;
  s = itemSpriteVoll(inst, zustand, frame);
  mc.set(kurz, s);
  return s;
}
function itemSpriteVoll(inst, zustand, frame) {
  const it = inst.def;
  const r = inst.r || 0;
  const key = `${inst.typ}|${inst.variante}|${inst.seed}|${zustand}|${frame}|${r}|${inst.daten ? JSON.stringify(inst.daten) : ''}`;
  let s = itemCache.get(key);
  if (s) return s;
  const [a0, b0] = it.groesse;
  const [a, b] = r & 1 ? [b0, a0] : [a0, b0];
  const m = it.rand ?? 8;
  const w = (a + b) * TW / 2 + m * 2;
  const h = (a + b) * TH / 2 + it.hoch + m;
  const cv = canvas(w, h);
  const nx = b * TW / 2 + m, ny = it.hoch;
  const P = (gx, gy, z = 0) => [nx + (gx - gy) * TW / 2, ny + (gx + gy) * TH / 2 - z];
  it.zeichne(cv.g, P, { variante: inst.variante, zustand, frame, r, daten: inst.daten, rand: rng(hash(inst.typ) + inst.variante * 977 + inst.seed * 131 + 7) });
  outline(cv, 0.6);
  s = zugeschnitten(cv, nx, ny);
  itemCache.set(key, s);
  return s;
}

// Item-Bilder haben viel leeren Rand (Platz für Höhe und Rand). Den schneiden wir ab: Das Bild sieht gleich aus,
// aber beim Zeichnen werden viel weniger (durchsichtige) Pixel bewegt. cx/cy = abgeschnitten links/oben,
// w0/h0 = Größe vorher (der Renderer braucht beides für Wind-Neigung und Durchsichtig-Werden wie bisher).
function zugeschnitten(cv, ax, ay) {
  const d = cv.g.getImageData(0, 0, cv.w, cv.h).data;
  let x0 = cv.w, y0 = cv.h, x1 = -1, y1 = -1;
  for (let y = 0; y < cv.h; y++) {
    const z = y * cv.w;
    for (let x = 0; x < cv.w; x++) if (d[(z + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
  }
  if (x1 < 0 || (x0 === 0 && y0 === 0 && x1 === cv.w - 1 && y1 === cv.h - 1)) return Object.assign(sprite(cv, ax, ay), { cx: 0, cy: 0, w0: cv.w, h0: cv.h });
  const k = canvas(x1 - x0 + 1, y1 - y0 + 1);
  k.g.globalCompositeOperation = 'copy';
  k.g.drawImage(cv.c, x0, y0, k.w, k.h, 0, 0, k.w, k.h);
  k.g.globalCompositeOperation = 'source-over';
  return Object.assign(sprite(k, ax - x0, ay - y0), { cx: x0, cy: y0, w0: cv.w, h0: cv.h });
}

// Weiße Silhouette für die Auswahl-Markierung
export function silhouette(s, col = '#ffffff') {
  if (s._sil && s._sil.col === col) return s._sil.c;
  const cv = canvas(s.w, s.h);
  cv.g.drawImage(s.img, 0, 0);
  cv.g.globalCompositeOperation = 'source-in';
  cv.g.fillStyle = col;
  cv.g.fillRect(0, 0, s.w, s.h);
  s._sil = { col, c: cv.c };
  return cv.c;
}

// ---------- Boden ----------
function noise2(seed) {
  const r = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + seed; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const s = t => t * t * (3 - 2 * t);
    const a = r(xi, yi), b = r(xi + 1, yi), c = r(xi, yi + 1), d = r(xi + 1, yi + 1);
    return a + (b - a) * s(xf) + (c - a) * s(yf) + (a - b - c + d) * s(xf) * s(yf);
  };
}

const KLIPPE = 34;
function baueBoden(def, items) {
  const [W, H] = def.groesse;
  const minX = -H * TW / 2 - 2, maxX = W * TW / 2 + 2;
  const minY = -2, maxY = (W + H) * TH / 2 + KLIPPE + 2;
  const cv = canvas(maxX - minX, maxY - minY);
  const g = cv.g;
  const img = g.createImageData(cv.w, cv.h);
  const d = img.data;
  const n1 = noise2(11), n2 = noise2(23), n3 = noise2(37);
  const terr = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? null : def.boden(x, y);
  const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const G = F.gras.map(rgb), E = F.erde.map(rgb), Wa = F.wasser.map(rgb);
  const Wb = ['#1c2a20', '#24362a', '#2e4430', '#3a5236', '#4a5a34'].map(rgb), Li = ['#3f7a3a', '#56963f', '#74b548', '#93cc58', '#b4de72'].map(rgb), Di = F.holzHell.map(rgb);
  const sand = rgb('#d8c48a'), sandD = rgb('#a89060');
  const Pa = ['#2a160e', '#4a2817', '#5a321c', '#6a3c22', '#7a4828'].map(rgb), Ka = ['#3a302c', '#2c2a2e', '#e6dcc4', '#f0e8d4'].map(rgb);
  const Pf = ['#5a5448', '#8a8274', '#a49c8a', '#bcb39e', '#d4cbb4'].map(rgb);
  const wasserPixel = [];
  // Straßen: Asphalt, Gehwegplatten mit Bordstein, Zebrastreifen, Betonplatten (Hof, Tankstelle)
  const As = ['#2e3038', '#3a3c45', '#454751', '#51535d', '#5e606a'].map(rgb), Gw = ['#6c6a66', '#8c8a84', '#a3a19a', '#b6b4ac', '#cac8bf'].map(rgb);
  const Be = ['#7e7c76', '#9c9a93', '#b0aea6', '#c2c0b8', '#d2d0c8'].map(rgb), Fl = ['#8aa8b0', '#b8d0d4', '#d8e6e6', '#eef4f2'].map(rgb);
  const MARKE = rgb('#e6e2d2'), BORD = rgb('#d0cec6'), BORD_D = rgb('#5a5852');
  const istFb = (x, y) => { const t = terr(x, y); return t === 'fahrbahn' || t === 'zebra'; };
  // Je Fahrbahn-Kachel: Richtung der Straße, Breite und Mitte des Querschnitts (für die Mittellinie)
  const fbInfo = new Map();
  const fb = (x, y) => {
    const k = x + ',' + y;
    let i = fbInfo.get(k);
    if (i) return i;
    let l = 0, r = 0, u = 0, d2 = 0;
    while (l < 12 && istFb(x - l - 1, y)) l++;
    while (r < 12 && istFb(x + r + 1, y)) r++;
    while (u < 12 && istFb(x, y - u - 1)) u++;
    while (d2 < 12 && istFb(x, y + d2 + 1)) d2++;
    const rx = l + r + 1, ry = u + d2 + 1;
    i = rx >= ry ? { achse: 'x', breite: ry, mitte: y - u + ry / 2 } : { achse: 'y', breite: rx, mitte: x - l + rx / 2 };
    i.kreuzung = rx >= 8 && ry >= 8;
    fbInfo.set(k, i);
    return i;
  };
  // Bodenart je Pixel, für den nassen Boden bei Regen (siehe baueNass)
  const art = new Uint8Array(cv.w * cv.h);
  for (let py = 0; py < cv.h; py++) for (let pxl = 0; pxl < cv.w; pxl++) {
    const sx = pxl + minX + .5, sy = py + minY + .5;
    const [gx, gy] = toGrid(sx, sy);
    if (gx < 0 || gy < 0 || gx >= W || gy >= H) continue;
    const j = (n2(gx * 3, gy * 3) - .5) * 0.5;
    const t0 = terr(Math.floor(gx), Math.floor(gy));
    const tj = terr(Math.floor(gx + j), Math.floor(gy - j)) || t0;
    let c;
    const nb = n1(gx * 1.3, gy * 1.3), fine = n3(sx * .35, sy * .7);
    const hart = t0 === 'fahrbahn' || t0 === 'zebra' || t0 === 'gehweg' || t0 === 'beton' || t0 === 'fliesen';   // Straßen haben scharfe Kanten
    if (t0 === 'wasser' || (tj === 'wasser' && !hart)) {
      // Abstand zum Ufer
      let ufer = false;
      for (const [dx, dy] of [[.18, 0], [-.18, 0], [0, .18], [0, -.18]]) if (terr(Math.floor(gx + dx), Math.floor(gy + dy)) !== 'wasser') ufer = true;
      if (t0 !== 'wasser') c = sand;
      else if (ufer) c = (bayer(pxl, py) < .5) ? sand : sandD;
      else {
        let tiefe = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (terr(Math.floor(gx + dx), Math.floor(gy + dy)) === 'wasser') tiefe++;
        const v = 1.6 - tiefe * .35 + nb * 1.2 + (bayer(pxl, py) - .5) * .8;
        c = Wa[Math.max(0, Math.min(3, Math.round(v)))];
        wasserPixel.push(pxl, py);
      }
    } else if (t0 === 'fahrbahn' || t0 === 'zebra') {
      // Asphalt mit Flicken und Rissen; Mittellinie (gestrichelt) auf Straßen ab 4 Kacheln Breite
      const kx = Math.floor(gx), ky = Math.floor(gy), i = fb(kx, ky);
      const v = 2 + (nb - .5) * 1.4 + (fine - .5) * 1.2 + (bayer(pxl, py) - .5) * .8;
      c = As[Math.max(0, Math.min(4, Math.round(v)))];
      if (n2(gx * .7 + 40, gy * .7) > .82) c = As[Math.max(0, Math.min(4, Math.round(v + .8)))];
      if (fine < .03) c = As[0];
      const q = i.achse === 'x' ? gy : gx, l = i.achse === 'x' ? gx : gy;
      if (t0 === 'zebra') { if (((l * 2) % 1) < .5 && Math.abs(q - i.mitte) < i.breite / 2 - .25) c = MARKE; }
      else if (!i.kreuzung && i.breite >= 4 && Math.abs(q - i.mitte) < .05 && (l % 2) < 1.1) c = MARKE;
    } else if (t0 === 'gehweg') {
      // Rechteckpflaster aus Beton, an der Fahrbahn ein Bordstein
      const ry = gy * 4, row = Math.floor(ry), rx = gx * 2 + (row % 2) * .5, col = Math.floor(rx);
      const fy = ry - row, fx = rx - col;
      const h = ((Math.imul(col + 51, 73856093) ^ Math.imul(row + 3, 19349663)) >>> 0) % 3;
      const v = 2 + h * .5 + (fine - .5) * .7 + (nb - .5) * .6 + (bayer(pxl, py) - .5) * .5;
      c = (fy < .12 || fx < .07) ? Gw[0] : Gw[Math.max(1, Math.min(4, Math.round(v)))];
      const kx = Math.floor(gx), ky = Math.floor(gy), ux = gx - kx, uy = gy - ky;
      const bord = (a, b) => a > .86 ? (a > .97 ? BORD_D : BORD) : null;
      if (istFb(kx + 1, ky)) c = bord(ux) || c;
      if (istFb(kx - 1, ky)) c = bord(1 - ux) || c;
      if (istFb(kx, ky + 1)) c = bord(uy) || c;
      if (istFb(kx, ky - 1)) c = bord(1 - uy) || c;
    } else if (t0 === 'beton') {
      // große Betonplatten mit Fugen und Ölflecken von früher
      const fx = (gx * .5) % 1, fy = (gy * .5) % 1;
      const v = 2.2 + (nb - .5) * 1.2 + (fine - .5) * .8 + (bayer(pxl, py) - .5) * .5;
      c = (fx < .025 || fy < .025) ? Be[0] : Be[Math.max(1, Math.min(4, Math.round(v)))];
      if (n2(gx * 1.1 + 7, gy * 1.1) > .86) c = Be[Math.max(0, Math.round(v) - 2)];
    } else if (t0 === 'fliesen') {
      const fx = (gx * 2) % 1, fy = (gy * 2) % 1;
      c = (fx < .06 || fy < .06) ? Fl[0] : Fl[(Math.floor(gx * 2) + Math.floor(gy * 2)) % 2 ? 2 : 3];
    } else if (tj === 'weg') {
      const v = 2 + (nb - .5) * 1.6 + (fine - .5) * 1.4 + (bayer(pxl, py) - .5) * .9;
      c = E[Math.max(1, Math.min(4, Math.round(v)))];
      if (fine > .88) c = rgb(F.stein[3]);
    } else if (tj === 'pflaster' || (t0 === 'pflaster' && tj !== 'weg')) {
      // Kopfsteinpflaster: versetzte Reihen, dunkle Fugen, jeder Stein etwas anders
      const ry = gy * 3.2, row = Math.floor(ry), rx = gx * 3.2 + (row % 2) * .5, col = Math.floor(rx);
      const fy = ry - row, fx = rx - col;
      const h = ((Math.imul(col + 101, 73856093) ^ Math.imul(row + 7, 19349663)) >>> 0) % 4;
      if (fy < .14 || fx < .12) c = Pf[0];
      else { const v = 1 + h * .7 + (fine - .5) * .8 + (fy < .3 ? .6 : 0) + (bayer(pxl, py) - .5) * .5; c = Pf[Math.max(1, Math.min(4, Math.round(v)))]; }
    } else if (t0 === 'gleis') {
      // Gleis entlang x: Schotter, Holzschwellen (alle 0,6 Kacheln), zwei Schienen mit Glanzkante
      const fy = gy - Math.floor(gy), sw = (gx * 1.66) % 1;
      const v = 2 + (fine - .5) * 2.2 + (nb - .5) * .8 + (bayer(pxl, py) - .5) * .8;
      c = Pf[Math.max(0, Math.min(3, Math.round(v)))];
      if (fy > .1 && fy < .9 && sw < .38) c = (fine > .7 ? Di[1] : Di[0]);
      if (Math.abs(fy - .27) < .045 || Math.abs(fy - .73) < .045) c = rgb('#4a4d5a');
      if (Math.abs(fy - .24) < .02 || Math.abs(fy - .7) < .02) c = rgb('#c8d0dc');
    } else if (t0 === 'bahnsteig') {
      // Bahnsteig: helle Betonplatten, an der Kante ein Blindenleitstreifen und eine dunkle Kante
      const fy = gy - Math.floor(gy), ry = (gy * 2) % 1, rx = (gx * 2) % 1;
      const v = 3 + (fine - .5) * .8 + (bayer(pxl, py) - .5) * .5;
      c = Pf[Math.max(2, Math.min(4, Math.round(v)))];
      if (ry < .06 || rx < .05) c = Pf[1];
      // Kante zum Gleis (Gleis in +y oder in -y daneben)
      const kx = Math.floor(gx), ky = Math.floor(gy);
      const tast = () => ((Math.floor(gx * 8) + Math.floor(gy * 8)) % 2) ? rgb('#e8d070') : rgb('#f4f0e0');
      if (terr(kx, ky + 1) === 'gleis') { if (fy > .5 && fy < .68) c = tast(); if (fy > .88) c = Pf[0]; }
      if (terr(kx, ky - 1) === 'gleis') { if (fy > .32 && fy < .5) c = tast(); if (fy < .12) c = Pf[0]; }
    } else if (tj === 'acker') {
      // Acker: Furchen entlang x, darauf junge Gerste
      const fu = (gy * 2.5) % 1;
      const v = (fu < .45 ? 1 : 3) + (nb - .5) * 1.2 + (bayer(pxl, py) - .5) * .8;
      c = E[Math.max(0, Math.min(4, Math.round(v)))];
      if (fu > .55 && fu < .8 && fine > .45) c = Li[fine > .8 ? 3 : 2];
    } else if (t0 === 'parkett') {
      // Dunkles Eichenparkett (das Café): lange Dielen entlang x, versetzte Stöße, warme Maserung
      const plank = Math.floor(gy * 4), fx = gx + ((plank * 37) % 7) / 7 * 1.7, stoss = (fx * .55) % 1;
      const v = 2 + ((plank * 5) % 3) * .35 + (fine - .5) * .9 + (n2(gx * 9, plank * 3.1) - .5) * .7;
      c = Pa[Math.max(1, Math.min(4, Math.round(v)))];
      if ((gy * 4) % 1 < .14 || stoss < .025) c = Pa[0];
    } else if (t0 === 'kacheln') {
      // Küchenboden: kleine Kacheln, schwarz und creme im Schachbrett
      const kx = Math.floor(gx * 3), ky = Math.floor(gy * 3), fx = (gx * 3) % 1, fy = (gy * 3) % 1;
      c = (fx < .08 || fy < .08) ? Ka[0] : Ka[(kx + ky) % 2 ? 1 : 2 + (fine > .7 ? 1 : 0)];
    } else if (t0 === 'dielen') {
      const fx = gx - Math.floor(gx), plank = Math.floor(gy * 3);
      const v = 2 + ((plank * 7) % 3) * .4 + (fine - .5) * .8;
      c = Di[Math.max(1, Math.min(3, Math.round(v)))];
      if ((gy * 3) % 1 < .12 || (Math.abs(fx - ((plank * 37) % 10) / 10) < .03)) c = Di[0];
    } else if (tj === 'wald') {
      const v = 2 + (nb - .5) * 2.4 + (fine - .5) * 1.2 + (bayer(pxl, py) - .5) * 1.0;
      c = Wb[Math.max(0, Math.min(4, Math.round(v)))];
      if (fine > .93) c = rgb(F.erde[2]);
    } else if (tj === 'lichtung') {
      const v = 2.2 + (nb - .5) * 2.0 + (fine - .5) * 1.0 + (bayer(pxl, py) - .5) * 1.0;
      c = Li[Math.max(0, Math.min(4, Math.round(v)))];
      if (fine > .94) c = [[255, 214, 90], [255, 250, 240], [240, 130, 170]][(pxl + py) % 3];
    } else {
      const v = 2.2 + (nb - .5) * 2.2 + (fine - .5) * 1.0 + (bayer(pxl, py) - .5) * 1.0;
      c = G[Math.max(1, Math.min(4, Math.round(v)))];
      if (fine > .9 && n2(sx, sy) > .6) c = G[0];
    }
    const i = (py * cv.w + pxl) * 4;
    d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
    art[py * cv.w + pxl] = t0 === 'wasser' || (tj === 'wasser' && !hart) ? 1 : (t0 === 'fahrbahn' || t0 === 'zebra' || t0 === 'gehweg' || t0 === 'beton') ? 3 : t0 === 'fliesen' ? 5 : tj === 'weg' || t0 === 'gleis' ? 2 : t0 === 'bahnsteig' ? 3 : (tj === 'pflaster' || (t0 === 'pflaster' && tj !== 'weg')) ? 3 : tj === 'acker' ? 4 : t0 === 'dielen' || t0 === 'parkett' || t0 === 'kacheln' ? 5 : tj === 'wald' ? 6 : 8;
  }
  g.putImageData(img, 0, 0);
  // Schlagschatten aller festen Items: Licht kommt von links oben. Überlappende
  // Schatten werden dunkler, deshalb ist es im dichten Wald deutlich düsterer.
  g.fillStyle = 'rgba(8,10,34,0.2)';
  for (const it of items) {
    const sch = it.def.schatten;
    if (!sch || it.def.zustaende) continue;
    const [x, y] = toScreen(it.pos[0] + it.a / 2, it.pos[1] + it.b / 2);
    g.beginPath(); g.ellipse(x - minX + sch[0] * .45, y - minY + sch[1] * .3, sch[0], sch[1], 0, 0, Math.PI * 2); g.fill();
  }
  // Klippen (Erdschichten) unter der Kante – die Welt schwebt wie eine Insel
  const P = (gx, gy, z) => { const [x, y] = toScreen(gx, gy, z); return [x - minX, y - minY]; };
  const schicht = (zA, zB, colL, colR) => {
    poly(g, [P(0, H, zA), P(W, H, zA), P(W, H, zB), P(0, H, zB)], colL);
    poly(g, [P(W, H, zA), P(W, 0, zA), P(W, 0, zB), P(W, H, zB)], colR);
  };
  schicht(0, -3, F.gras[1], F.gras[0]);
  schicht(-3, -12, F.erde[2], F.erde[1]);
  schicht(-12, -22, F.erde[1], F.erde[0]);
  schicht(-22, -KLIPPE, F.stein[1], F.stein[0]);
  const r = rng(7);
  for (let i = 0; i < 160; i++) {
    const links = r() < .5, u = r() * (links ? W : H), z = -4 - r() * (KLIPPE - 6);
    const [x, y] = links ? P(u, H, z) : P(W, u, z);
    const col = r() < .3 ? F.stein[3] : r() < .6 ? F.erde[3] : F.rinde[1];
    px(g, x, y, col); if (r() < .4) px(g, x + 1, y, col);
    if (r() < .15) { line(g, x, y, x + (r() - .5) * 4, y + 3 + r() * 4, F.rinde[2]); }
  }
  // Wasser im Teich: Stellen die von der Klippe abgeschnitten werden gibt es nicht
  return { c: cv.c, x: minX, y: minY, wasser: wasserPixel, art };
}

// ---------- Nasser Boden (Regen) ----------
// Eine zweite Fassung des Bodenbilds: dunkler, satter, mit Pfützen auf Wegen, Pflaster und in den
// Ackerfurchen. Der Renderer blendet sie je nach Nässe über den trockenen Boden. Gebaut wird sie
// stückweise im Hintergrund (ein paar Zeilen pro Aufruf), damit nichts ruckelt.
export function baueNass(B) {
  if (B.nass) return B.nass;
  const w = B.c.width, h = B.c.height;
  const cv = canvas(w, h);
  const src = B.c.getContext('2d').getImageData(0, 0, w, h);
  const out = cv.g.createImageData(w, h);
  const n1 = noise2(91), n2 = noise2(57);
  const pfuetzen = [];
  let zeile = 0;
  const nass = { c: cv.c, fertig: false, pfuetzen };
  nass.weiter = (zeilen = 90) => {
    if (nass.fertig) return true;
    const ende = Math.min(h, zeile + zeilen);
    const s = src.data, d = out.data, A = B.art;
    for (let py = zeile; py < ende; py++) for (let x = 0; x < w; x++) {
      const i = py * w + x, k = i * 4, a = A[i];
      let r = s[k], g = s[k + 1], b = s[k + 2];
      d[k + 3] = s[k + 3];
      if (!s[k + 3] || a === 1 || a === 5) { d[k] = r; d[k + 1] = g; d[k + 2] = b; continue; }
      const [gx, gy] = toGrid(x + B.x + .5, py + B.y + .5);
      const nz = n1(gx * 1.6, gy * 1.6), fein = n2(gx * 5, gy * 5);
      let pf = false;
      if (a === 2) pf = nz + fein * .25 > .86;                                // Kiesweg: Pfützen in den Senken
      else if (a === 3) pf = nz + fein * .2 > .9;                              // Pflaster: ein paar Pfützen
      else if (a === 4) pf = (gy * 2.5) % 1 < .4 && nz > .5;                   // Acker: Wasser in den Furchen
      else if (a === 8) pf = nz + fein * .2 > 1.06;                            // Wiese: selten
      if (pf) {
        // Pfütze spiegelt den grauen Himmel, mit einem hellen Rand oben
        const rand = A[i - w] !== undefined && (() => { const [ux, uy] = toGrid(x + B.x + .5, py - 1 + B.y + .5); return n1(ux * 1.6, uy * 1.6) + n2(ux * 5, uy * 5) * (a === 4 ? 0 : .25) <= (a === 2 ? .86 : a === 3 ? .9 : a === 4 ? .5 : 1.06); })();
        const hell = rand ? 1 : (bayer(x, py) > .82 ? .6 : 0);
        d[k] = 84 + hell * 70 + fein * 12; d[k + 1] = 98 + hell * 70 + fein * 12; d[k + 2] = 120 + hell * 62 + fein * 10;
        if ((x + py) % 7 === 0) pfuetzen.push(x, py);
        continue;
      }
      if (a === 3 && r < 100) { d[k] = 62; d[k + 1] = 66; d[k + 2] = 78; continue; } // Fugen voll Wasser
      // nass: dunkler und ein wenig kühler, Gras satter
      const f = a === 6 ? .8 : a === 8 || a === 7 ? .8 : .7;
      d[k] = r * f * .95; d[k + 1] = g * f * (a >= 6 ? 1.02 : .97); d[k + 2] = Math.min(255, b * f * 1.08 + 6);
    }
    cv.g.putImageData(out, 0, 0, 0, zeile, w, ende - zeile);
    zeile = ende;
    if (zeile >= h) { nass.fertig = true; }
    return nass.fertig;
  };
  B.nass = nass;
  return nass;
}
