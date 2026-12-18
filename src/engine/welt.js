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
  welt.zustand = (inst, t) => itemStateAt(welt.comp, inst.id, t, welt.startZ[inst.id] ?? inst.start);
  // Figuren mit eigener Loop-Länge laufen unabhängig vom Tag (wie bei floor796)
  welt.figurZeit = (c, t, T) => c.fig.loop ? T : t;
  welt.inHaus = (gx, gy) => welt.haeuser.find(h => gx >= h.pos[0] && gy >= h.pos[1] && gx < h.pos[0] + h.groesse[0] && gy < h.pos[1] + h.groesse[1]) || null;
  return welt;
}

// ---------- Item-Bilder ----------
const itemCache = new Map();
export function itemSprite(inst, zustand, frame = 0) {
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
  s = sprite(cv, nx, ny);
  itemCache.set(key, s);
  return s;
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
  const Pf = ['#5a5448', '#8a8274', '#a49c8a', '#bcb39e', '#d4cbb4'].map(rgb);
  const wasserPixel = [];
  for (let py = 0; py < cv.h; py++) for (let pxl = 0; pxl < cv.w; pxl++) {
    const sx = pxl + minX + .5, sy = py + minY + .5;
    const [gx, gy] = toGrid(sx, sy);
    if (gx < 0 || gy < 0 || gx >= W || gy >= H) continue;
    const j = (n2(gx * 3, gy * 3) - .5) * 0.5;
    const t0 = terr(Math.floor(gx), Math.floor(gy));
    const tj = terr(Math.floor(gx + j), Math.floor(gy - j)) || t0;
    let c;
    const nb = n1(gx * 1.3, gy * 1.3), fine = n3(sx * .35, sy * .7);
    if (t0 === 'wasser' || tj === 'wasser') {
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
    } else if (tj === 'acker') {
      // Acker: Furchen entlang x, darauf junge Gerste
      const fu = (gy * 2.5) % 1;
      const v = (fu < .45 ? 1 : 3) + (nb - .5) * 1.2 + (bayer(pxl, py) - .5) * .8;
      c = E[Math.max(0, Math.min(4, Math.round(v)))];
      if (fu > .55 && fu < .8 && fine > .45) c = Li[fine > .8 ? 3 : 2];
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
  return { c: cv.c, x: minX, y: minY, wasser: wasserPixel };
}
