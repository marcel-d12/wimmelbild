// Pixel-Werkzeugkasten: alles wird pixelgenau per Code in kleine Canvas gezeichnet.
// Keine Kantenglättung, nur ganze Pixel. Diese Helfer nutzen Items und Figuren.

export const TW = 32; // Kachelbreite in Pixeln (isometrisch, 2:1)
export const TH = 16; // Kachelhöhe

export function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  const g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingEnabled = false;
  return { c, g, w: c.width, h: c.height };
}

// Deterministischer Zufall (gleiches Saatkorn = gleiches Bild)
export function rng(seed = 1) {
  let s = (seed >>> 0) || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}
export function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
export const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

export function px(g, x, y, col) {
  if (!col) return;
  g.fillStyle = col;
  g.fillRect(x | 0, y | 0, 1, 1);
}
export function rect(g, x, y, w, h, col) {
  if (!col || w <= 0 || h <= 0) return;
  g.fillStyle = col;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// Konvexes/einfaches Polygon pixelgenau füllen (Scanline, Pixelmitte-Regel)
export function poly(g, pts, col) {
  if (!col) return;
  g.fillStyle = col;
  let minY = Infinity, maxY = -Infinity;
  for (const [, y] of pts) { minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
  for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
    const cy = y + 0.5;
    const xs = [];
    for (let i = 0; i < pts.length; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
      if ((y1 <= cy && y2 > cy) || (y2 <= cy && y1 > cy)) xs.push(x1 + (cy - y1) / (y2 - y1) * (x2 - x1));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const a = Math.round(xs[i]), b = Math.round(xs[i + 1]);
      if (b > a) g.fillRect(a, y, b - a, 1);
    }
  }
}

export function line(g, x0, y0, x1, y1, col) {
  x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  g.fillStyle = col;
  for (;;) {
    g.fillRect(x0, y0, 1, 1);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

// Isometrische Raute (Bodenfläche) mit Mittelpunkt oben (x,y) = obere Spitze
export function diamond(g, x, y, w, h, col) {
  poly(g, [[x, y], [x + w / 2, y + h / 2], [x, y + h], [x - w / 2, y + h / 2]], col);
}

// Iso-Quader. (x,y) = Pixelposition der vorderen unteren Ecke? Nein: Bodenecke "Süd" (unten Mitte).
// a = Ausdehnung in Gitter-x (Kacheln, nach rechts unten), b = in Gitter-y (nach links unten), hgt = Höhe in px.
export function isoBox(g, x, y, a, b, hgt, cols) {
  const ax = a * TW / 2, ay = a * TH / 2, bx = b * TW / 2, by = b * TH / 2;
  // Bodenecken relativ zur Süd-Ecke S(x,y): O = S + (ax,-ay)... Rechne vom Süd-Punkt aus
  const S = [x, y], E = [x + bx, y - by], W = [x - ax, y - ay], N = [x - ax + bx, y - ay - by];
  const up = p => [p[0], p[1] - hgt];
  // linke Seite (Front +y): W-S
  poly(g, [W, S, up(S), up(W)], cols.left);
  // rechte Seite (Front +x): S-E
  poly(g, [S, E, up(E), up(S)], cols.right);
  poly(g, [up(S), up(E), up(N), up(W)], cols.top);
}

// Farbe
export function hex(c) {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function toHex([r, g, b]) {
  const f = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return '#' + f(r) + f(g) + f(b);
}
export function mix(a, b, t) {
  const A = hex(a), B = hex(b);
  return toHex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]);
}
export const shade = (c, t) => t >= 0 ? mix(c, '#fff8e0', t) : mix(c, '#1b1030', -t);
// Farbrampe aus einer Grundfarbe: [sehr dunkel, dunkel, mittel, hell, sehr hell]
export const ramp = (c) => [shade(c, -0.55), shade(c, -0.28), c, shade(c, 0.25), shade(c, 0.5)];

// Schattierte "Kugel" (Laubkrone, Busch, Stein, Pilzhut). Licht von oben links.
export function blob(g, cx, cy, rx, ry, rampCols, opts = {}) {
  const r = opts.rand || Math.random;
  const L = [-0.55, -0.65, 0.52];
  const ll = Math.hypot(...L); L[0] /= ll; L[1] /= ll; L[2] /= ll;
  const n = rampCols.length;
  const rough = opts.rough ?? 0;
  for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
    for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
      const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
      let d = nx * nx + ny * ny;
      if (rough) d += (r() - 0.5) * rough;
      if (d > 1) continue;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      let b = nx * L[0] + ny * L[1] + nz * L[2]; // -1..1
      b = (b + 0.35) / 1.35; // 0..1
      b = b * (n - 1) + (bayer(x, y) - 0.5) * (opts.dither ?? 0.9);
      if (opts.speckle && r() < opts.speckle) b += (r() < 0.5 ? -1 : 1);
      const i = Math.max(0, Math.min(n - 1, Math.round(b)));
      px(g, x, y, rampCols[i]);
    }
  }
}

export function ellipse(g, cx, cy, rx, ry, col) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
      if (nx * nx + ny * ny <= 1) px(g, x, y, col);
    }
}

// Dunkle Kontur um alle deckenden Pixel (Habbo-artiger Look).
// Konturfarbe = abgedunkelte Nachbarfarbe, damit es nicht hart schwarz wirkt.
export function outline(cv, strength = 0.62) {
  const { c, g } = cv;
  const W = c.width, H = c.height;
  const src = g.getImageData(0, 0, W, H);
  const out = g.createImageData(W, H);
  out.data.set(src.data);
  const d = src.data;
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? -1 : (y * W + x) * 4;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = at(x, y);
    if (d[i + 3] > 40) continue;
    let best = -1;
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
      const j = at(x + dx, y + dy);
      if (j >= 0 && d[j + 3] > 200) { best = j; break; }
    }
    if (best < 0) continue;
    const k = 1 - strength;
    out.data[i] = d[best] * k * 0.9 + 18 * strength;
    out.data[i + 1] = d[best + 1] * k * 0.8 + 10 * strength;
    out.data[i + 2] = d[best + 2] * k + 34 * strength;
    out.data[i + 3] = 255;
  }
  g.putImageData(out, 0, 0);
  return cv;
}

// Horizontal spiegeln
export function flipped(cv) {
  const f = canvas(cv.w, cv.h);
  f.g.translate(cv.w, 0);
  f.g.scale(-1, 1);
  f.g.drawImage(cv.c, 0, 0);
  f.g.setTransform(1, 0, 0, 1, 0, 0);
  return f;
}

// Sprite = Canvas + Ankerpunkt (Pixel, der auf der Bodenposition sitzt) + Alpha-Maske fürs Anklicken
export function sprite(cv, ax, ay) {
  const data = cv.g.getImageData(0, 0, cv.w, cv.h).data;
  const mask = new Uint8Array(cv.w * cv.h);
  for (let i = 0; i < mask.length; i++) mask[i] = data[i * 4 + 3] > 60 ? 1 : 0;
  return { img: cv.c, w: cv.w, h: cv.h, ax, ay, mask };
}
export const hit = (s, x, y) => {
  x = Math.floor(x); y = Math.floor(y);
  return x >= 0 && y >= 0 && x < s.w && y < s.h && s.mask[y * s.w + x] === 1;
};
