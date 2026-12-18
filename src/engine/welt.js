// Baut aus der Weltbeschreibung eine lauffähige Welt:
// Item-Instanzen, Kollisionsgitter, Bild-Caches, Boden-Bild und kompiliertes Drehbuch.

import { canvas, sprite, rng, hash, TW, TH, poly, line, px, bayer, outline } from './pixel.js';
import { toScreen, toGrid } from './iso.js';
import { ITEMS } from '../catalog/items.js';
import { P as F } from '../catalog/farben.js';
import { compile, link, itemStateAt } from './drehbuch.js';

export function baueWelt(def) {
  const [W, H] = def.groesse;
  const items = [];
  const blocked = new Uint8Array(W * H);
  let uid = 0;
  for (const p of def.items) {
    const it = ITEMS[p.item];
    if (!it) { console.warn('Unbekanntes Item', p.item); continue; }
    const inst = {
      uid: uid++, id: p.id || `${p.item}@${p.pos.join(',')}`, typ: p.item, def: it, pos: p.pos,
      variante: (p.variante ?? 0) % (it.varianten || 1),
      seed: hash(p.pos.join(',')) % 4,
      start: p.zustand ?? (it.zustaende ? it.zustaende[0] : 'standard'),
      name: p.name || it.name, beschreibung: p.beschreibung || it.beschreibung,
    };
    const [a, b] = it.groesse;
    inst.key = p.pos[0] + a / 2 + p.pos[1] + b / 2; // Tiefensortierung
    items.push(inst);
    if (it.blockiert) for (let i = 0; i < a; i++) for (let k = 0; k < b; k++) {
      const x = p.pos[0] + i, y = p.pos[1] + k;
      if (x >= 0 && y >= 0 && x < W && y < H) blocked[y * W + x] = 1;
    }
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (def.boden(x, y) === 'wasser') blocked[y * W + x] = 1;
  const grid = { w: W, h: H, blocked };
  const comp = link(compile(def, grid));
  const byId = new Map(items.map(i => [i.id, i]));
  const welt = { def, W, H, items, byId, grid, comp, boden: baueBoden(def) };
  welt.zustand = (inst, t) => itemStateAt(comp, inst.id, t, inst.start);
  return welt;
}

// ---------- Item-Bilder ----------
const itemCache = new Map();
export function itemSprite(inst, zustand, frame = 0) {
  const it = inst.def;
  const key = `${inst.typ}|${inst.variante}|${inst.seed}|${zustand}|${frame}`;
  let s = itemCache.get(key);
  if (s) return s;
  const [a, b] = it.groesse;
  const m = it.rand ?? 8;
  const w = (a + b) * TW / 2 + m * 2;
  const h = (a + b) * TH / 2 + it.hoch + m;
  const cv = canvas(w, h);
  const nx = b * TW / 2 + m, ny = it.hoch;
  const P = (gx, gy, z = 0) => [nx + (gx - gy) * TW / 2, ny + (gx + gy) * TH / 2 - z];
  it.zeichne(cv.g, P, { variante: inst.variante, zustand, frame, rand: rng(hash(inst.typ) + inst.variante * 977 + inst.seed * 131 + 7) });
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
function baueBoden(def) {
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
  const sand = rgb('#d8c48a'), sandD = rgb('#a89060');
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
    } else {
      const v = 2.2 + (nb - .5) * 2.2 + (fine - .5) * 1.0 + (bayer(pxl, py) - .5) * 1.0;
      c = G[Math.max(1, Math.min(4, Math.round(v)))];
      if (fine > .9 && n2(sx, sy) > .6) c = G[0];
    }
    const i = (py * cv.w + pxl) * 4;
    d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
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
