// Die Bühne setzt jedes Bild zusammen: fertiges Raumbild kopieren, bewegliche Sprites mit Tiefentest einsetzen, fertig.
import { pack } from './bake.js';

const mischT = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
// Tageslicht: Uhrzeit in Minuten -> Farbfaktoren und Nachtanteil
const LICHT = [[0, [0.36, 0.42, 0.72], 1], [290, [0.38, 0.44, 0.72], 1], [345, [0.78, 0.68, 0.78], 0.5], [400, [1.0, 0.92, 0.84], 0.05], [500, [1, 1, 1], 0], [1020, [1, 1, 1], 0], [1130, [1.04, 0.9, 0.74], 0.05], [1215, [0.86, 0.62, 0.68], 0.5], [1280, [0.46, 0.48, 0.76], 0.9], [1330, [0.36, 0.42, 0.72], 1], [1500, [0.36, 0.42, 0.72], 1]];
export function tageslicht(min, innen, regen) {
  let i = 0; while (i < LICHT.length - 2 && LICHT[i + 1][0] <= min) i++;
  const a = LICHT[i], b = LICHT[i + 1], t = Math.min(1, Math.max(0, (min - a[0]) / (b[0] - a[0])));
  let c = mischT(a[1], b[1], t); const nacht = a[2] + (b[2] - a[2]) * t;
  if (regen) c = [c[0] * 0.8, c[1] * 0.86, c[2] * 0.96];
  if (innen) c = mischT(c, [0.8, 0.74, 0.74], nacht * 0.6);
  return { c, nacht: Math.max(nacht, regen ? 0.25 : 0) };
}

export class Buehne {
  constructor(canvas) { this.canvas = canvas; this.g = canvas.getContext('2d', { alpha: false }); this.zoom = 2; this.cam = [0, 0]; this.sprites = []; this.teile = []; this.licht = { c: [1, 1, 1], nacht: 0 }; }
  groesse(breite, hoehe, zoom, dpr) {
    this.zoom = zoom; const w = Math.ceil(breite * dpr / zoom), h = Math.ceil(hoehe * dpr / zoom);
    if (w === this.w && h === this.h) return;
    this.w = w; this.h = h; this.canvas.width = w; this.canvas.height = h;
    this.canvas.style.width = w * zoom / dpr + 'px'; this.canvas.style.height = h * zoom / dpr + 'px'; this.px = zoom / dpr;
    this.im = this.g.createImageData(w, h); this.buf = new Uint32Array(this.im.data.buffer); this.zb = new Int16Array(w * h); this.treffer = new Uint16Array(w * h);
  }
  setzeLicht(l) { this.licht = l; }
  farbe(p, em, lamp) {
    const { c, nacht } = this.licht; if (em === 255) return p;
    let r = p & 255, g = (p >> 8) & 255, b = (p >> 16) & 255;
    if (em === 128 && nacht > 0) { r += (255 - r) * nacht * 0.95; g += (208 - g) * nacht * 0.9; b += (112 - b) * nacht; return pack(r, g, b); }
    const L = lamp * nacht / 255, e = em === 200 ? nacht * 0.8 : 0;
    const fr = Math.min(1.12, c[0] + L * 0.86 + e), fg = Math.min(1.06, c[1] + L * 0.62 + e), fb = Math.min(1, c[2] + L * 0.16 + e);
    return pack(r * fr, g * fg, b * fb);
  }
  /** Beleuchtetes Raumbild nachführen: jedes Mal nur ein Streifen, damit nichts ruckelt */
  beleuchte(R, alles) {
    const zeilen = alles ? R.h : Math.ceil(R.h / 24); let y = R.litZeile;
    const { c, nacht } = this.licht, neutral = nacht < 0.01 && Math.abs(c[0] - 1) + Math.abs(c[1] - 1) + Math.abs(c[2] - 1) < 0.02;
    for (let q = 0; q < zeilen; q++) {
      const a = y * R.w, b = a + R.w;
      if (neutral) R.lit.set(R.px.subarray(a, b), a); else for (let i = a; i < b; i++) if (R.px[i]) R.lit[i] = this.farbe(R.px[i], R.em[i], R.lamp[i]);
      y = (y + 1) % R.h;
    }
    R.litZeile = y;
  }
  /** s: Sprite, Weltposition in Pixeln. o: {id, durch (Umriss durch Hindernisse), hell} */
  zeig(s, x, y, z, o = {}) { this.sprites.push([s, x, y, z, o]); }
  teil(x, y, z, f, gr = 1, em = 0) { this.teile.push([x, y, z, f, gr, em]); }
  male(R, hg) {
    const { w, h, buf, zb, treffer } = this, cx = Math.round(this.cam[0]) - (w >> 1), cy = Math.round(this.cam[1]) - (h >> 1);
    this.ex = cx; this.ey = cy; this.R = R;
    buf.fill(hg); zb.fill(-32000); treffer.fill(0);
    const x0 = Math.max(0, -cx), x1 = Math.min(w, R.w - cx);
    if (x1 > x0) for (let y = Math.max(0, -cy); y < Math.min(h, R.h - cy); y++) {
      const a = (y + cy) * R.w + x0 + cx, b = a + x1 - x0, o = y * w + x0;
      for (let i = a, j = o; i < b; i++, j++) { const p = R.lit[i]; if (p) buf[j] = p; }
      zb.set(R.z.subarray(a, b), o);
    }
    for (const [s, x, y, z, o] of this.sprites) {
      const sx = Math.round(x - y) + R.ox, sy = Math.round((x + y) / 2 - z) + R.oy, X = sx - s.ox - cx, Y = sy - s.oy - cy, D = Math.round(x + y + z) + (o.vor || 0);
      if (X > w || Y > h || X + s.w < 0 || Y + s.h < 0) continue;
      const li = Math.min(R.h - 1, Math.max(0, Math.round((x + y) / 2) + R.oy)) * R.w + Math.min(R.w - 1, Math.max(0, sx)), lamp = R.lamp[li] || 0;
      const { c, nacht } = this.licht, L = Math.max(lamp, o.eigen || 0) * nacht / 255, fr = Math.min(1.12, c[0] + L * 0.86) + (o.hell || 0), fg = Math.min(1.06, c[1] + L * 0.62) + (o.hell || 0), fb = Math.min(1, c[2] + L * 0.16) + (o.hell || 0);
      const neutral = Math.abs(fr - 1) + Math.abs(fg - 1) + Math.abs(fb - 1) < 0.02;
      for (let yy = Math.max(0, -Y); yy < s.h && yy + Y < h; yy++) for (let xx = Math.max(0, -X), q = yy * s.w + xx, i = (yy + Y) * w + xx + X; xx < s.w && xx + X < w; xx++, q++, i++) {
        const p = s.px[q]; if (!p) continue; const d = s.z[q] + D;
        if (d < zb[i]) { if (o.durch && zb[i] - d > 36 && ((xx + X + yy + Y) & 1)) { const u = buf[i]; buf[i] = pack(((u & 255) + (p & 255)) / 2, (((u >> 8) & 255) + ((p >> 8) & 255)) / 2, (((u >> 16) & 255) + ((p >> 16) & 255)) / 2); if (o.id) treffer[i] = o.id; } continue; }
        zb[i] = d; const em = s.em[q];
        buf[i] = em === 255 || (em === 0 && neutral) ? p : em ? this.farbe(p, em, lamp) : pack((p & 255) * fr, ((p >> 8) & 255) * fg, ((p >> 16) & 255) * fb);
        if (o.id) treffer[i] = o.id;
      }
    }
    for (const [x, y, z, f, gr, em] of this.teile) {
      const X = Math.round(x - y) + R.ox - cx, Y = Math.round((x + y) / 2 - z) + R.oy - cy, d = x + y + z, p = em ? f : this.farbe(f, 0, 0);
      for (let b = 0; b < gr; b++) for (let a = 0; a < (gr > 1 ? gr : 1); a++) { const u = X + a, v = Y + b; if (u < 0 || v < 0 || u >= w || v >= h) continue; const i = v * w + u; if (d >= zb[i]) buf[i] = p; }
    }
    this.sprites.length = 0; this.teile.length = 0;
  }
  zeige() { this.g.putImageData(this.im, 0, 0); }
  /** Bildschirmpunkt (CSS-Pixel) -> was liegt dort */
  bei(mx, my) {
    const x = Math.floor(mx / this.px), y = Math.floor(my / this.px); if (x < 0 || y < 0 || x >= this.w || y >= this.h || !this.R) return {};
    const R = this.R, i = y * this.w + x, rx = x + this.ex, ry = y + this.ey, X = rx - R.ox + 0.5, Y = ry - R.oy + 0.5;
    const ding = rx >= 0 && ry >= 0 && rx < R.w && ry < R.h ? R.ids[ry * R.w + rx] : 0;
    return { fig: this.treffer[i], ding: ding ? R.dinge[ding - 1] : null, kx: Math.floor((Y + X / 2) / 32), ky: Math.floor((Y - X / 2) / 32) };
  }
  /** Weltpunkt -> CSS-Pixel */
  nachBild(x, y, z) { return [(x - y + this.R.ox - this.ex) * this.px, ((x + y) / 2 - z + this.R.oy - this.ey) * this.px]; }
}
