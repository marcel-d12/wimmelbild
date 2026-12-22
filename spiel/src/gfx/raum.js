// Ein Raum: Boden, Wände und Dinge werden einmal in ein großes Bild mit Tiefe gebacken. Danach kostet er pro Frame fast nichts.
import { K, backe, box, dreh, dunkler, heller, mische, pack, rgb, zufall, schieb } from './bake.js';
import { DINGE, H } from './moebel.js';

export const WAND = 118;
// ---------- Böden: (x, y in Weltpixeln, kx, ky Kachel) -> Farbe ----------
const Z = (a, b, c) => zufall(Math.floor(a), Math.floor(b), c);
const kante = (x, y) => { const a = ((x % K) + K) % K, b = ((y % K) + K) % K; return a < 1 || b < 1; };
const wiese = (x, y, a, b, c) => { const f = Z(x / 34, y / 34, 1) * 0.5 + Z(x / 11, y / 11, 2) * 0.5; let q = mische(a, b, f > 0.62 ? 0.55 : f > 0.36 ? 0.25 : 0); const t = Z(x / 2, y, 3); if (t > 0.94) q = heller(q, 0.16); else if (t < 0.06) q = dunkler(q, 0.13); return q; };
export const BOEDEN = {
  g: (x, y) => { const q = wiese(x, y, 0x6fae48, 0x5f9c40); return kante(x, y) ? dunkler(q, 0.05) : Z(x / 2, y / 2, 9) > 0.9965 ? [0xf4f1ea, 0xf0bf43, 0xe67fa5][Math.floor(Z(x / 2, y / 2, 4) * 3)] : q; },
  f: (x, y) => { const q = wiese(x, y, 0x55883d, 0x47743a); return Z(x / 2, y / 2, 5) > 0.975 ? 0x7a5a38 : q; },
  w: (x, y) => { const t = Z(x / 2, y / 2, 6); return t > 0.93 ? 0xa88a5e : t < 0.08 ? 0xd9bd8b : mische(0xc9a873, 0xbb9763, Z(x / 14, y / 14, 7)); },
  p: (x, y) => { const r = Math.floor(y / 8), o = (r % 2) * 5, a = Math.floor((x + o) / 10.67), u = (x + o) - a * 10.67, v = y - r * 8; if (u < 1.1 || v < 1.1) return 0x8d8474; const t = Z(a, r, 8); return mische(0xc8bda6, 0xaca08b, Math.round(t * 4) / 4); },
  s: (x, y) => { const t = Z(x / 2, y / 2, 11); return kante(x, y) ? 0x63616d : t > 0.93 ? 0x7c7a86 : t < 0.07 ? 0x65636f : 0x6e6c78; },
  b: (x, y) => kante(x, y) ? 0x9a958c : (Z(x / 2, y / 2, 12) > 0.94 ? 0xaea99f : 0xbbb6ab),
  h: (x, y) => { const r = Math.floor(x / 8), v = Math.floor((y + zufall(r, 1) * 90) / 48); if (((x % 8) + 8) % 8 < 1 || ((y + zufall(r, 1) * 90) % 48) < 1) return 0x7a4c2a; const t = zufall(r, v, 2); const m = Z(x, y / 11, 3); return mische(mische(0xb67a42, 0x9c6334, Math.round(t * 3) / 3), 0x6b4022, m > 0.86 ? 0.2 : 0); },
  d: (x, y) => { const a = Math.floor(x / 16), b = Math.floor(y / 16), alt = (Math.floor(a / 2) + Math.floor(b / 2)) % 2, q = alt ? x : y, r = Math.floor(q / 8); if (((q % 8) + 8) % 8 < 1) return 0x5a3a28; return mische(0x8a5a3a, 0x6f4630, zufall(r, alt ? b : a, 5)); },
  k: (x, y) => { const a = Math.floor(x / 16), b = Math.floor(y / 16); if (((x % 16) + 16) % 16 < 1 || ((y % 16) + 16) % 16 < 1) return 0xb9b0a0; return (a + b) % 2 ? 0xf1ead9 : 0xcf6a52; },
  e: (x, y) => { const t = Z(x / 3, y / 3, 14); return kante(x, y) ? 0x59616c : t > 0.95 ? 0x8b949e : 0x717a85; },
  r: (x, y) => { const t = Z(x / 3, y / 3, 15); return t > 0.7 ? 0x9f9788 : t < 0.25 ? 0x7f776a : 0x8f8779; },
};
const WASSER = (x, y) => { const t = Math.sin(x * 0.1 + Math.sin(y * 0.06) * 2) + Math.sin(y * 0.13 + x * 0.04); return Z(x / 5, y / 1.5, 9) > 0.965 ? 0xa9e4ec : t > 0.9 ? 0x4aa9c4 : t > -0.9 ? 0x419dbb : 0x3a92b2; };

const lagerDing = new Map();
/** Sprite eines Dings mit Drehung (0..3) und Farbe */
export function dingSprite(id, dr = 0, f, bild = 0) {
  const k = id + '|' + dr + '|' + f + '|' + bild; let s = lagerDing.get(k); if (s) return s;
  const d = DINGE[id], b = d.b || 1, t = d.t || 1; let P = d.bau(f, bild);
  if (dr) { P = dreh(P, 'z', dr * 90, [0, 0, 0]); const [dx, dy] = dr === 1 ? [t * K, 0] : dr === 2 ? [b * K, t * K] : [0, b * K]; P = schieb(P, dx, dy); }
  s = backe(P); lagerDing.set(k, s); return s;
}
export const masse = (id, dr = 0) => { const d = DINGE[id]; return dr % 2 ? [d.t || 1, d.b || 1] : [d.b || 1, d.t || 1]; };

export class Raum {
  constructor(def) {
    this.def = def; this.id = def.id;
    this.karte = def.karte.map(z => z.split('')); this.H = this.karte.length; this.B = Math.max(...this.karte.map(z => z.length));
    this.dinge = def.dinge.map(d => Array.isArray(d) ? { id: d[0], x: d[1], y: d[2], dr: d[3] || 0, ...(d[4] || {}) } : { ...d });
    this.gebacken = false; this.wegNeu();
  }
  boden(x, y) { const z = this.karte[y]; const c = z && z[x]; return c && c !== ' ' ? c : null; }
  wegNeu() {
    const { B, H } = this; this.block = new Uint8Array(B * H); this.sitze = new Map();
    for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) { const c = this.boden(x, y); if (!c || c === '~') this.block[y * B + x] = 1; }
    for (const d of this.dinge) {
      const K2 = DINGE[d.id]; if (!K2) throw new Error('Unbekanntes Ding ' + d.id);
      const [b, t] = masse(d.id, d.dr);
      if (d.id === 'steg') this.block[d.y * B + d.x] = 0;
      if (K2.sitz) for (let j = 0; j < t; j++) for (let i = 0; i < b; i++) this.sitze.set((d.x + i) + ',' + (d.y + j), { z: K2.sitz[0], ri: (K2.sitz[1] + d.dr * 2) % 8, ding: d });
      if (K2.frei || d.frei) continue;
      if (K2.sitz) { for (let j = 0; j < t; j++) for (let i = 0; i < b; i++) this.block[(d.y + j) * B + d.x + i] = 2; continue; }
      for (let j = 0; j < t; j++) for (let i = 0; i < b; i++) if (d.y + j < H && d.x + i < B && d.y + j >= 0 && d.x + i >= 0) this.block[(d.y + j) * B + d.x + i] = 1;
    }
  }
  frei(x, y) { return x >= 0 && y >= 0 && x < this.B && y < this.H && this.block[y * this.B + x] === 0; }
  begehbar(x, y) { return x >= 0 && y >= 0 && x < this.B && y < this.H && this.block[y * this.B + x] !== 1; }

  backe() {
    const { B, H, def } = this, W = def.innen ? WAND : 0;
    // Bildrahmen
    const hoch = def.innen ? W + 14 : (def.hoch ?? 170);
    this.ox = H * K + 20; this.oy = hoch + 10; this.w = (B + H) * K + 40; this.h = (B + H) * K / 2 + this.oy + 34;
    const n = this.w * this.h, { w, h, ox, oy } = this;
    const px = this.px = new Uint32Array(n), z = this.z = new Int16Array(n).fill(-32000), em = this.em = new Uint8Array(n), ids = this.ids = new Uint16Array(n);
    const bodenPix = this.bodenPix = new Uint8Array(n);
    const c = (f, l = 1) => { const q = rgb(f); return pack(q[0] * l, q[1] * l, q[2] * l); };
    const kachel = (x, y) => this.boden(Math.floor(x / K), Math.floor(y / K));
    // ausgefranste Ränder zwischen Naturböden
    const weich = (x, y) => { const k0 = kachel(x, y); if (!k0 || !'gfwp'.includes(k0)) return k0; const a = (Z(x / 3, y / 3, 21) - 0.5) * 9, b = (Z(x / 3, y / 3, 22) - 0.5) * 9; const k1 = kachel(x + a, y + b); return k1 && 'gfwp'.includes(k1) ? k1 : k0; };
    if (this.basis) { px.set(this.basis[0]); z.set(this.basis[1]); em.set(this.basis[2]); bodenPix.set(this.basis[3]); }
    else for (let sy = 0; sy < h; sy++) for (let sx = 0; sx < w; sx++) {
      const X = sx - ox + 0.5, Y = sy - oy + 0.5, i = sy * w + sx;
      let x = Y + X / 2, y = Y - X / 2;
      const k0 = kachel(x, y);
      if (k0 === '~') {                              // Wasser liegt 6 Pixel tiefer, davor sieht man das Ufer
        const x2 = x - 6, y2 = y - 6;
        if (kachel(x2, y2) === '~') { px[i] = c(WASSER(x2, y2)); z[i] = x2 + y2 - 6; bodenPix[i] = 2; }
        else { px[i] = c(Z(x / 2, y / 2, 3) > 0.7 ? 0x6b4a30 : 0x7f5a3a, kachel(x2, y) === '~' ? 0.95 : 0.75); z[i] = x + y - 9; bodenPix[i] = 2; }
        continue;
      }
      if (k0) { const f = BOEDEN[weich(x, y)] || BOEDEN.g; px[i] = c(f(x, y)); z[i] = x + y; bodenPix[i] = 1; continue; }
      // Sockel der Bodenplatte
      for (let q = 1; q <= 22; q++) { const kx = x - q, ky = y - q; if (!kachel(kx, ky)) continue; const links = !kachel(kx, ky + 1.01); const nat = 'gfw~'.includes(kachel(kx, ky)); const f = q < 5 ? (nat ? 0x5a8a3c : def.innen ? 0x6b4a34 : 0x9a9488) : q < 6 ? 0x3a2a22 : (Z((links ? x : y) / 3, q / 2, 4) > 0.8 ? 0x5f4433 : 0x74543c); px[i] = c(f, links ? 0.9 : 0.68); z[i] = kx + ky - q; if (q === 22 || (!kachel(x - q - 1, y - q - 1) && q === 1)) px[i] = c(0x1c1420); break; }
    }
    // Wände
    if (def.innen && !this.basis) this.waende(c);
    if (def.eigen && !this.basis) this.basis = [px.slice(), z.slice(), em.slice(), bodenPix.slice()];   // Boden und Wände bleiben, nur Möbel ändern sich
    // Dinge
    this.anim = []; this.lichter = [];
    const schatten = new Uint8Array(B * K * H * K);
    this.dinge.forEach((d, di) => {
      const D = DINGE[d.id], [b, t] = masse(d.id, d.dr);
      if (D.licht) { let [lx, ly, lz, lr] = D.licht; for (let r = 0; r < d.dr; r++) { const mb = (r % 2 ? D.t || 1 : D.b || 1); [lx, ly] = [(r % 2 ? D.b || 1 : D.t || 1) * K - ly, lx]; } this.lichter.push([d.x * K + lx, d.y * K + ly, (d.z || 0) + lz, lr]); }
      const s = dingSprite(d.id, d.dr, d.f, 0);
      if (!D.flach && !D.wand && !d.z) this.wirf(s, d, schatten, D.bilder ? 0.6 : 1);
      if (D.bilder) { this.anim.push({ d, n: D.bilder, di }); return; }
      this.lege(s, d.x * K, d.y * K, d.z || 0, di + 1);
    });
    for (let i = 0; i < n; i++) if (bodenPix[i] === 1) { const S = z[i], sx = (i % w) - ox + 0.5; const x = Math.floor((S + sx) / 2), y = Math.floor((S - sx) / 2); if (x >= 0 && y >= 0 && x < B * K && y < H * K && schatten[y * B * K + x] && !ids[i]) { const p = px[i]; px[i] = pack((p & 255) * 0.74, ((p >> 8) & 255) * 0.77, ((p >> 16) & 255) * 0.86); } }
    for (const l of def.licht || []) this.lichter.push(l);
    this.lampen();
    this.lit = new Uint32Array(px); this.gebacken = true; this.litZeile = 0;
  }
  /** Ergebnis von backe() aus dem Hintergrundarbeiter übernehmen */
  uebernimm(d) { Object.assign(this, d.felder); this.anim = d.anim.map(([di, n]) => ({ d: this.dinge[di], n, di })); this.lit = new Uint32Array(this.px); this.litZeile = 0; this.gebacken = true; }
  lege(s, wx, wy, wz, id) {
    const { px, z, em, ids, w, h } = this, X = wx - wy + this.ox - s.ox, Y = (wx + wy) / 2 - wz + this.oy - s.oy, D = wx + wy + wz;
    for (let y = 0; y < s.h; y++) { const yy = Y + y; if (yy < 0 || yy >= h) continue; for (let x = 0; x < s.w; x++) { const q = y * s.w + x; if (!s.px[q]) continue; const xx = X + x; if (xx < 0 || xx >= w) continue; const i = yy * w + xx, d = s.z[q] + D; if (d < z[i]) continue; px[i] = s.px[q]; z[i] = d; em[i] = s.em[q]; ids[i] = id; } }
  }
  // Schatten: jedes sichtbare Pixel des Dings wird entlang der Sonne auf den Boden geworfen
  wirf(s, d, S, staerke) {
    const BW = this.B * K, BH = this.H * K;
    for (let y = 0; y < s.h; y += 1) for (let x = 0; x < s.w; x++) {
      const i = y * s.w + x; if (!s.px[i]) continue;
      const sx = x - s.ox + 0.5, sy = y - s.oy + 0.5, sum = (s.z[i] + sy) * 2 / 3, zz = sum / 2 - sy; if (zz < 1) continue;
      const wx = (sum + sx) / 2 + d.x * K + zz * 0.42, wy = (sum - sx) / 2 + d.y * K - zz * 0.12;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const u = Math.floor(wx + a), v = Math.floor(wy + b); if (u >= 0 && v >= 0 && u < BW && v < BH) S[v * BW + u] = 1; }
    }
  }
  waende(c) {
    const { B, H, def } = this, D = 9, t = def.tapete, sockel = 12;
    const muster = (achse) => (a, w) => {                   // a = Position entlang der Wand in px, w = Höhe
      for (const f of (def.fenster || [])) if (f[0] === achse) { const m = f[1] * K + 16, br = f[2] || 13, un = 40, ho = 44, x = a - m; if (Math.abs(x) < br + 3 && w > un - 3 && w < un + ho + 3) { if (Math.abs(x) > br || w < un || w > un + ho) return [H.weiss, w < un ? 0.12 : 0]; if (Math.abs(x) < 1 || Math.abs(w - un - ho * 0.62) < 1) return H.weiss; return [w < un + 14 + Math.sin(a * 0.3) * 3 ? 0x8cc67a : (x + w) % 17 < 4 ? 0xd3f0f6 : 0x9bd4e8, 0.05, 128]; } }
      if (w > WAND - 5) return [heller(def.holz ?? H.nuss, 0.1), 0];
      if (w < sockel) return [def.holz ?? H.nuss, w > sockel - 2 ? 0.14 : 0];
      return t(a, w);
    };
    const P = [], tuer = def.tuer;
    const wandBox = (achse) => {
      const L = (achse === 'x' ? H : B) * K, m = muster(achse);
      const p = achse === 'x' ? box(-D, -D, -22, D, L + D, WAND + 22, 0xd9c7a8, {}) : box(-D, -D, -22, L + D, D, WAND + 22, 0xd9c7a8, {});
      p.glatt = 1; p.g = 5;
      p.tex = (u, v, w, s) => {
        const a = (achse === 'x' ? v + (L + D) / 2 - D : u + (L + D) / 2 - D), hh = w + (WAND + 22) / 2 - 22;
        if (s === 4) return dunkler(def.holz ?? H.nuss, 0.25);
        const vorn = achse === 'x' ? s === 0 : s === 2;
        if (!vorn || hh < 0) return [dunkler(def.holz ?? H.nuss, 0.2), 0];
        if (tuer && tuer[0] === achse) { const x = a - tuer[1] * K - 16; if (Math.abs(x) < 14 && hh < 84) return -1; if (Math.abs(x) < 17 && hh < 87) return [def.holz ?? H.nuss, 0.1]; }
        const q = m(a, hh); if (achse === 'x') { if (Array.isArray(q)) return [q[0], (q[1] || 0) + 0.12, q[2]]; return [q, 0.12]; } return q;
      };
      return p;
    };
    P.push(wandBox('x'), wandBox('y'));
    if (tuer) { const a = tuer[1] * K; P.push(tuer[0] === 'x' ? box(-D - 3, a, -6, 3, 32, 96, 0x2a2230, { ohneKante: 1, tex: (u, v, w, s) => w > 30 - Math.abs(v) ? [0x3f5f72, 0] : [0x2a3a4a, 0] }) : box(a, -D - 3, -6, 32, 3, 96, 0x2a2230, { tex: (u, v, w) => w > 30 - Math.abs(u) ? [0x3f5f72, 0] : [0x2a3a4a, 0] })); }
    const s = backe(P); this.lege(s, 0, 0, 0, 0);
  }
  lampen() {
    const { w, h, z, ox, oy } = this, L = this.lamp = new Uint8Array(w * h);
    for (const [lx, ly, lz, r] of this.lichter) {
      const cx = lx - ly + ox, cy = (lx + ly) / 2 - lz + oy, R = r * 1.45;
      for (let y = Math.max(0, cy - R | 0); y < Math.min(h, cy + R); y++) for (let x = Math.max(0, cx - R | 0); x < Math.min(w, cx + R); x++) {
        const i = y * w + x; if (z[i] < -30000) continue;
        const sx = x - ox, sy = y - oy, S = (z[i] + sy) * 2 / 3, zz = S / 2 - sy, wx = (S + sx) / 2, wy = (S - sx) / 2;
        const d = Math.hypot(wx - lx, wy - ly, (zz - lz) * 0.8) / r; if (d >= 1) continue;
        const v = Math.round((1 - d) * (1 - d) * 7) / 7 * 255; L[i] = Math.min(255, L[i] + v);
      }
    }
  }
}

/** Weg suchen (8 Richtungen, keine Ecken schneiden). Ziel darf ein Sitz sein. */
export function weg(raum, ax, ay, bx, by, sperre) {
  const { B, H } = raum; if (ax === bx && ay === by) return [];
  const N = B * H, von = new Int32Array(N).fill(-1), g = new Float32Array(N).fill(1e9), zu = new Uint8Array(N), start = ay * B + ax, ziel = by * B + bx;
  if (ziel < 0 || ziel >= N) return null;
  const ok = (x, y) => (x >= 0 && y >= 0 && x < B && y < H) && (y * B + x === ziel ? raum.block[ziel] !== 1 : raum.block[y * B + x] === 0 || (y * B + x === start)) && !(sperre && sperre(x, y) && y * B + x !== ziel);
  if (!ok(bx, by)) return null;
  g[start] = 0; const off = [start]; const hh = (i) => { const dx = Math.abs(i % B - bx), dy = Math.abs((i / B | 0) - by); return Math.max(dx, dy) + 0.41 * Math.min(dx, dy); };
  while (off.length) {
    let bi = 0; for (let i = 1; i < off.length; i++) if (g[off[i]] + hh(off[i]) < g[off[bi]] + hh(off[bi])) bi = i;
    const c = off.splice(bi, 1)[0]; if (c === ziel) break; if (zu[c]) continue; zu[c] = 1;
    const x = c % B, y = c / B | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (!ok(nx, ny)) continue;
      if (dx && dy && (!ok(nx, y) || !ok(x, ny) || ny * B + nx === ziel && raum.block[ziel] === 2)) continue;
      const i = ny * B + nx, q = g[c] + (dx && dy ? 1.41 : 1) + (raum.boden(nx, ny) === 'w' || raum.boden(nx, ny) === 'p' ? 0 : 0.08);
      if (q < g[i]) { g[i] = q; von[i] = c; off.push(i); }
    }
  }
  if (von[ziel] < 0) return null;
  const p = []; for (let c = ziel; c !== start; c = von[c]) p.unshift([c % B, c / B | 0]); return p;
}
/** Nächste freie Kachel neben einem Ziel */
export function daneben(raum, zx, zy, b = 1, t = 1, ax = zx, ay = zy) {
  let best = null, bd = 1e9;
  for (let y = zy - 1; y <= zy + t; y++) for (let x = zx - 1; x <= zx + b; x++) {
    if (x >= zx && x < zx + b && y >= zy && y < zy + t) continue; if (!raum.frei(x, y)) continue;
    const ecke = (x < zx || x >= zx + b) && (y < zy || y >= zy + t) ? 0.7 : 0, p = weg(raum, ax, ay, x, y); if (!p) continue;
    const d = p.length + ecke; if (d < bd) { bd = d; best = [x, y]; }
  }
  return best;
}
