// Pixel-Bäcker: Modelle aus einfachen 3D-Körpern werden per Strahl pro Pixel in kleine Bilder gebacken.
// Dazu kommen harte Farbstufen, dunkle Außenlinie, helle Kanten und Innenlinien, also klassischer Iso-Pixel-Look.
//
// Weltmaß: 1 Kachel = 32 Einheiten in x und y, z ist die Höhe. Auf dem Bild: sx = x - y, sy = (x + y) / 2 - z.
// Blickrichtung ist (1,1,1): Alles auf dieser Linie fällt auf dasselbe Pixel. Tiefe = x + y + z (größer = näher).
// Jedes Bild behält seine Tiefe pro Pixel. Dadurch verdecken sich Dinge später exakt, ohne Sortiertricks.

export const K = 32;

// ---------- Farben ----------
export const rgb = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
const cl = (v) => v < 0 ? 0 : v > 255 ? 255 : v | 0;
export const pack = (r, g, b) => (255 << 24 | cl(b) << 16 | cl(g) << 8 | cl(r)) >>> 0;
export function mische(a, b, t) {
  const A = rgb(a), B = rgb(b);
  return (Math.round(A[0] + (B[0] - A[0]) * t) << 16) | (Math.round(A[1] + (B[1] - A[1]) * t) << 8) | Math.round(A[2] + (B[2] - A[2]) * t);
}
export const dunkler = (c, t = 0.25) => mische(c, 0x1a1030, t);
export const heller = (c, t = 0.25) => mische(c, 0xfff6dc, t);
// Fester Zufall aus Zahlen, damit jedes Backen gleich aussieht
export const zufall = (a, b = 0, c = 0) => {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647 ^ 0x5bd1e995)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};

// Licht von links oben. Helligkeit 1 = Grundfarbe.
function licht(nx, ny, nz) { return 0.5 + 0.5 * nz + 0.29 * ny + 0.07 * nx; }
function farbe(c, l) {
  let r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255;
  if (l >= 1) { const t = Math.min(1, (l - 1) * 1.4); return pack(r + (255 - r) * t, g + (250 - g) * t, b + (225 - b) * t); }
  const k = 1 - l;                                     // Schatten werden kühler statt nur grauer
  return pack(r * (1 - k * 1.02), g * (1 - k * 0.98), b * (1 - k * 0.74));
}

// ---------- Körper ----------
// Gemeinsame Felder: c Mitte, R Drehmatrix Welt->lokal, col Farbe, g Gruppe (gleiche Gruppe = keine Trennlinie),
// tex(u,v,w,seite) -> Farbe | null, em 0 matt / 255 leuchtet immer / 128 Fenster (leuchtet nachts), glatt = ohne helle Kante
const I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
let zaehler = 1;
const basis = (art, c, col, o) => ({ art, c, R: I, col, g: zaehler++, em: 0, ...o });
/** Quader ab Ecke (x,y,z) mit Maßen w (x), d (y), h (z) */
export const box = (x, y, z, w, d, h, col, o) => basis('box', [x + w / 2, y + d / 2, z + h / 2], col, { h: [w / 2, d / 2, h / 2], ...o });
/** Ellipsoid um Mitte */
export const kugel = (x, y, z, rx, ry, rz, col, o) => basis('ell', [x, y, z], col, { r: [rx, ry, rz], ...o });
/** Rundlicher Quader (Superellipsoid), n = Kantigkeit */
export const klotz = (x, y, z, rx, ry, rz, col, o) => basis('sup', [x, y, z], col, { r: [rx, ry, rz], n: 3.4, ...o });
/** Stehender Zylinder oder Kegelstumpf ab Boden z, Radius unten ru, oben ro */
export const zyl = (x, y, z, ru, ro, h, col, o) => basis('zyl', [x, y, z + h / 2], col, { ru, ro, h: h / 2, qy: 1, ...o });
/** Zylinder zwischen zwei Punkten (Arme, Beine, Äste, Rohre) */
export function stab(a, b, ra, rb, col, o) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d) || 1e-6;
  const w = d.map(v => v / L);
  let u = Math.abs(w[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0];
  let v = kreuz(w, u); const lv = Math.hypot(...v); v = v.map(q => q / lv); u = kreuz(v, w);
  return basis('zyl', [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], col, { R: [...u, ...v, ...w], ru: ra, ro: rb, h: L / 2, qy: 1, ...o });
}
/** Prisma: Umriss [[a,b],…] (gegen den Uhrzeigersinn, konvex) entlang einer Achse. 'x': (y,z), 'y': (x,z), 'z': (x,y) */
export function prisma(achse, pkt, von, bis, col, o) {
  const pl = [];
  let ma = 0, mb = 0; for (const p of pkt) { ma += p[0]; mb += p[1]; } ma /= pkt.length; mb /= pkt.length;
  const setz = (a, b, t) => achse === 'x' ? [t, a, b] : achse === 'y' ? [a, t, b] : [a, b, t];
  const m = setz(ma, mb, (von + bis) / 2);
  for (let i = 0; i < pkt.length; i++) {
    const p = pkt[i], q = pkt[(i + 1) % pkt.length];
    let na = q[1] - p[1], nb = -(q[0] - p[0]); const l = Math.hypot(na, nb); na /= l; nb /= l;
    let k = na * (p[0] - ma) + nb * (p[1] - mb); if (k < 0) { na = -na; nb = -nb; k = -k; }
    pl.push([...setz(na, nb, 0), k]);
  }
  const half = (bis - von) / 2;
  pl.push([...setz(0, 0, 1), half], [...setz(0, 0, -1), half]);
  let r = 0; for (const p of pkt) r = Math.max(r, Math.hypot(p[0] - ma, p[1] - mb));
  return basis('poly', m, col, { pl, rad: Math.hypot(r, half), ...o });
}
const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

const matmul = (A, B) => { const M = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) M.push(A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]); return M; };
const mal = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
/** Dreht Körper um einen Punkt: achse 'x'|'y'|'z', Winkel in Grad. */
export function dreh(prims, achse, grad, um = [0, 0, 0]) {
  const a = grad * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  const D = achse === 'z' ? [c, -s, 0, s, c, 0, 0, 0, 1] : achse === 'x' ? [1, 0, 0, 0, c, -s, 0, s, c] : [c, 0, s, 0, 1, 0, -s, 0, c];
  const Dt = [D[0], D[3], D[6], D[1], D[4], D[7], D[2], D[5], D[8]];
  return prims.map(p => {
    const v = mal(D, [p.c[0] - um[0], p.c[1] - um[1], p.c[2] - um[2]]);
    return { ...p, c: [v[0] + um[0], v[1] + um[1], v[2] + um[2]], R: matmul(p.R, Dt) };
  });
}
export const schieb = (prims, x, y, z = 0) => prims.map(p => ({ ...p, c: [p.c[0] + x, p.c[1] + y, p.c[2] + z] }));

function radius(p) {
  if (p.art === 'box') return Math.hypot(...p.h);
  if (p.art === 'ell') return Math.max(...p.r);
  if (p.art === 'sup') return Math.hypot(...p.r) * 0.9;
  if (p.art === 'zyl') return Math.hypot(Math.max(p.ru, p.ro) * Math.max(1, p.qy), p.h);
  return p.rad;
}
// Bildrechteck eines Körpers (großzügig, für Quader genau)
function rechteck(p) {
  const sx = p.c[0] - p.c[1], sy = (p.c[0] + p.c[1]) / 2 - p.c[2];
  if (p.art === 'box') {
    const R = p.R, h = p.h; let ex = 0, ey = 0;
    for (let i = 0; i < 3; i++) { const a = R[i * 3], b = R[i * 3 + 1], c = R[i * 3 + 2]; ex += Math.abs(a - b) * h[i]; ey += Math.abs((a + b) / 2 - c) * h[i]; }
    return [sx - ex, sy - ey, sx + ex, sy + ey];
  }
  const r = radius(p);
  return [sx - r * 1.42, sy - r * 1.23, sx + r * 1.42, sy + r * 1.23];
}

/** Backt Körper zu einem Sprite. Ursprung (0,0,0) liegt im Bild bei (ox, oy). */
export function backe(prims, o = {}) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const rs = prims.map(p => { const r = rechteck(p); x0 = Math.min(x0, r[0]); y0 = Math.min(y0, r[1]); x1 = Math.max(x1, r[2]); y1 = Math.max(y1, r[3]); return r; });
  x0 = Math.floor(x0) - 2; y0 = Math.floor(y0) - 2; x1 = Math.ceil(x1) + 2; y1 = Math.ceil(y1) + 2;
  const w = x1 - x0, h = y1 - y0, n = w * h;
  const Z = new Float32Array(n).fill(-1e9), P = new Int16Array(n).fill(-1), F = new Uint8Array(n), C = new Int32Array(n), L = new Float32Array(n), E = new Uint8Array(n);

  prims.forEach((p, pi) => {
    const R = p.R, r = rs[pi];
    const dl = [R[0] + R[1] + R[2], R[3] + R[4] + R[5], R[6] + R[7] + R[8]];
    const ax = Math.max(0, Math.floor(r[0]) - x0 - 1), bx = Math.min(w, Math.ceil(r[2]) - x0 + 1);
    const ay = Math.max(0, Math.floor(r[1]) - y0 - 1), by = Math.min(h, Math.ceil(r[3]) - y0 + 1);
    const cx = p.c[0], cy = p.c[1], cz = p.c[2];
    let nl0 = 0, nl1 = 0, nl2 = 0, seite = 0, t = 0;
    const plA = p.art === 'poly' ? p.pl.map(q => q[0] * dl[0] + q[1] * dl[1] + q[2] * dl[2]) : null;
    for (let y = ay; y < by; y++) for (let x = ax; x < bx; x++) {
      const px = x + x0 + 0.5, py = y + y0 + 0.5;
      const wx = py + px / 2 - cx, wy = py - px / 2 - cy, wz = -cz;
      const o0 = R[0] * wx + R[1] * wy + R[2] * wz, o1 = R[3] * wx + R[4] * wy + R[5] * wz, o2 = R[6] * wx + R[7] * wy + R[8] * wz;
      if (p.art === 'box') {
        let hi = 1e9, lo = -1e9, f = 0; const H = p.h; let ok = true;
        for (let i = 0; i < 3; i++) {
          const oo = i === 0 ? o0 : i === 1 ? o1 : o2, d = dl[i];
          if (Math.abs(d) < 1e-7) { if (Math.abs(oo) > H[i]) { ok = false; break; } continue; }
          const a = (H[i] - oo) / d, b = (-H[i] - oo) / d;
          const u = d > 0 ? a : b, l = d > 0 ? b : a;
          if (u < hi) { hi = u; f = i * 2 + (d > 0 ? 0 : 1); }
          if (l > lo) lo = l;
        }
        if (!ok || hi <= lo) continue;
        t = hi; seite = f; nl0 = f === 0 ? 1 : f === 1 ? -1 : 0; nl1 = f === 2 ? 1 : f === 3 ? -1 : 0; nl2 = f === 4 ? 1 : f === 5 ? -1 : 0;
      } else if (p.art === 'ell') {
        const [ra, rb, rc] = p.r;
        const A = (dl[0] / ra) ** 2 + (dl[1] / rb) ** 2 + (dl[2] / rc) ** 2;
        const B = o0 * dl[0] / (ra * ra) + o1 * dl[1] / (rb * rb) + o2 * dl[2] / (rc * rc);
        const D = B * B - A * ((o0 / ra) ** 2 + (o1 / rb) ** 2 + (o2 / rc) ** 2 - 1);
        if (D < 0) continue;
        t = (-B + Math.sqrt(D)) / A; seite = 6;
        nl0 = (o0 + t * dl[0]) / (ra * ra); nl1 = (o1 + t * dl[1]) / (rb * rb); nl2 = (o2 + t * dl[2]) / (rc * rc);
      } else if (p.art === 'zyl') {
        const H = p.h, q2 = 1 / (p.qy * p.qy), k = (p.ro - p.ru) / (2 * H), r0 = (p.ro + p.ru) / 2;
        const A = dl[0] * dl[0] + dl[1] * dl[1] * q2 - k * k * dl[2] * dl[2];
        const rr = r0 + k * o2;
        const B = o0 * dl[0] + o1 * dl[1] * q2 - k * dl[2] * rr;
        const Cc = o0 * o0 + o1 * o1 * q2 - rr * rr;
        let best = -1e9; seite = 6;
        if (Math.abs(A) > 1e-9) {
          const D = B * B - A * Cc;
          if (D >= 0) { const s = Math.sqrt(D); for (const tt of [(-B + s) / A, (-B - s) / A]) { const z = o2 + tt * dl[2]; if (Math.abs(z) <= H && r0 + k * z >= 0 && tt > best) best = tt; } }
        }
        if (Math.abs(dl[2]) > 1e-7) for (const zz of [H, -H]) {
          const tt = (zz - o2) / dl[2]; if (tt <= best) continue;
          const a = o0 + tt * dl[0], b = o1 + tt * dl[1], ra = zz > 0 ? p.ro : p.ru;
          if (a * a + b * b * q2 <= ra * ra) { best = tt; seite = zz > 0 ? 4 : 5; }
        }
        if (best < -1e8) continue;
        t = best;
        if (seite === 6) { const z = o2 + t * dl[2]; nl0 = o0 + t * dl[0]; nl1 = (o1 + t * dl[1]) * q2; nl2 = -k * (r0 + k * z); } else { nl0 = nl1 = 0; nl2 = seite === 4 ? 1 : -1; }
      } else if (p.art === 'poly') {
        let hi = 1e9, lo = -1e9, f = 0, ok = true;
        for (let i = 0; i < p.pl.length; i++) {
          const q = p.pl[i], a = plA[i], rest = q[3] - (q[0] * o0 + q[1] * o1 + q[2] * o2);
          if (Math.abs(a) < 1e-7) { if (rest < 0) { ok = false; break; } continue; }
          const u = rest / a; if (a > 0) { if (u < hi) { hi = u; f = i; } } else if (u > lo) lo = u;
        }
        if (!ok || hi <= lo) continue;
        t = hi; seite = f + 10; nl0 = p.pl[f][0]; nl1 = p.pl[f][1]; nl2 = p.pl[f][2];
      } else {                                         // Superellipsoid: von vorn herantasten, dann einschachteln
        const [ra, rb, rc] = p.r, e = p.n;
        const A = (dl[0] / ra) ** 2 + (dl[1] / rb) ** 2 + (dl[2] / rc) ** 2;
        const B = (o0 * dl[0] / (ra * ra) + o1 * dl[1] / (rb * rb) + o2 * dl[2] / (rc * rc)) / A;
        const D = B * B - ((o0 / ra) ** 2 + (o1 / rb) ** 2 + (o2 / rc) ** 2 - 3) / A;
        if (D < 0) continue;
        const s = Math.sqrt(D); let a = -B + s; const ende = -B - s, st = (a - ende) / 14;
        const f = (tt) => Math.abs((o0 + tt * dl[0]) / ra) ** e + Math.abs((o1 + tt * dl[1]) / rb) ** e + Math.abs((o2 + tt * dl[2]) / rc) ** e;
        let hit = false; while (a > ende) { if (f(a - st) <= 1) { hit = true; break; } a -= st; }
        if (!hit) continue;
        let lo = a - st, hi = a; for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; if (f(m) <= 1) lo = m; else hi = m; }
        t = lo; seite = 6;
        const g = (v, rr) => Math.sign(v) * Math.abs(v / rr) ** (e - 1) / rr;
        nl0 = g(o0 + t * dl[0], ra); nl1 = g(o1 + t * dl[1], rb); nl2 = g(o2 + t * dl[2], rc);
      }
      // Tiefe: x+y+z des Treffers (Startpunkt hat z = 0, also x+y = 2*py)
      const z = 2 * py + 3 * t, i = y * w + x;
      if (z <= Z[i]) continue;
      let col = p.col, em = p.em, dl2 = 0;
      const u = o0 + t * dl[0], v = o1 + t * dl[1], ww = o2 + t * dl[2];
      if (p.tex) {
        const c = p.tex(u, v, ww, seite);
        if (c === -1) continue;                        // Loch
        if (c !== null && c !== undefined) { if (typeof c === 'object') { col = c[0] ?? col; dl2 = c[1] || 0; em = c[2] ?? em; } else col = c; }
      }
      let nx = R[0] * nl0 + R[3] * nl1 + R[6] * nl2, ny = R[1] * nl0 + R[4] * nl1 + R[7] * nl2, nz = R[2] * nl0 + R[5] * nl1 + R[8] * nl2;
      const nn = Math.hypot(nx, ny, nz) || 1; nx /= nn; ny /= nn; nz /= nn;
      let l = licht(nx, ny, nz);
      if (seite === 6) { l = l * 1.06 + 0.04; l = Math.round(l * 7) / 7; }
      l += dl2 + (p.hell || 0);
      if (em === 255) l = Math.max(l, 0.96);
      Z[i] = z; P[i] = pi; F[i] = seite; C[i] = col; L[i] = l; E[i] = em;
    }
  });

  // Kanten
  const G = (i) => P[i] < 0 ? -1 : prims[P[i]].g;
  const out = new Uint32Array(n), D = new Int16Array(n);
  const LL = new Float32Array(L);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x; if (P[i] < 0) continue;
    const p = prims[P[i]]; if (p.ohneKante) continue;
    let innen = false, kante = false;
    for (const j of [i - 1, i + 1, i - w, i + w]) {
      if (P[j] < 0) continue;
      const dz = Z[j] - Z[i];
      if (G(j) !== p.g) {
        if (dz > 5 && !prims[P[j]].ohneKante) innen = true;                              // Nachbar liegt deutlich davor: Schattenlinie
        else if (dz > 0.4 && P[i] < P[j] && !prims[P[j]].ohneKante) kante = true;
      } else if (dz > 14) innen = true;
    }
    if (innen) { L[i] = LL[i] * 0.5; E[i] = E[i] === 255 ? 255 : 0; } else if (kante) L[i] = LL[i] * 0.76;
    else if (!p.glatt && E[i] < 200 && F[i] !== 6) {
      // Helle Oberkante: Deckfläche grenzt unten an Seitenfläche desselben Körpers
      const u = i + w; if (P[u] === P[i] && F[u] !== F[i] && LL[i] > 0.93) L[i] = LL[i] + 0.16;
    }
  }
  for (let i = 0; i < n; i++) if (P[i] >= 0) { out[i] = farbe(C[i], L[i]); D[i] = Z[i]; }
  // Außenlinie
  if (o.umriss !== false) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (P[i] >= 0) continue;
    let j = -1, best = -1e9;
    if (x > 0 && P[i - 1] >= 0 && Z[i - 1] > best && !prims[P[i - 1]].ohneUmriss) { j = i - 1; best = Z[j]; }
    if (x < w - 1 && P[i + 1] >= 0 && Z[i + 1] > best && !prims[P[i + 1]].ohneUmriss) { j = i + 1; best = Z[j]; }
    if (y > 0 && P[i - w] >= 0 && Z[i - w] > best && !prims[P[i - w]].ohneUmriss) { j = i - w; best = Z[j]; }
    if (y < h - 1 && P[i + w] >= 0 && Z[i + w] > best && !prims[P[i + w]].ohneUmriss) { j = i + w; best = Z[j]; }
    if (j < 0) continue;
    const c = C[j]; out[i] = pack(((c >> 16) & 255) * 0.2 + 8, ((c >> 8) & 255) * 0.17 + 4, (c & 255) * 0.22 + 14); D[i] = best - 3;
  }
  const s = { w, h, ox: -x0, oy: -y0, px: out, z: D, em: E, P: o.mitPrims ? P : null };
  if (o.punkte) for (const q of o.punkte) punkt(s, q);
  return zuschnitt(s);
}

// Einzelne Pixel nachträglich setzen (Augen, Mund, Knöpfe): nur wenn die Stelle sichtbar ist
function punkt(s, q) {
  const sx = Math.floor(q.p[0] - q.p[1]) + s.ox, sy = Math.floor((q.p[0] + q.p[1]) / 2 - q.p[2]) + s.oy, d = q.p[0] + q.p[1] + q.p[2];
  for (const [dx, dy, col, em] of q.bild) {
    const x = sx + dx, y = sy + dy; if (x < 0 || y < 0 || x >= s.w || y >= s.h) continue;
    const i = y * s.w + x; if (!s.px[i] || s.z[i] > d + (q.tol ?? 7) || s.z[i] < d - 26) continue;
    s.px[i] = pack(...rgb(col)); if (em) s.em[i] = em;
  }
}
function zuschnitt(s) {
  let x0 = s.w, y0 = s.h, x1 = -1, y1 = -1;
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.px[y * s.w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return { w: 1, h: 1, ox: 0, oy: 0, px: new Uint32Array(1), z: new Int16Array(1), em: new Uint8Array(1) };
  const w = x1 - x0 + 1, h = y1 - y0 + 1, r = { w, h, ox: s.ox - x0, oy: s.oy - y0, px: new Uint32Array(w * h), z: new Int16Array(w * h), em: new Uint8Array(w * h) };
  for (let y = 0; y < h; y++) { const a = (y + y0) * s.w + x0; r.px.set(s.px.subarray(a, a + w), y * w); r.z.set(s.z.subarray(a, a + w), y * w); r.em.set(s.em.subarray(a, a + w), y * w); }
  return r;
}

/** Sprite als eigene Leinwand (für Menüs, Porträts, Symbole). aus = Ausschnitt [x,y,w,h] relativ zum Ursprung */
export function alsCanvas(s, faktor = 1, aus = null) {
  const [ax, ay, aw, ah] = aus || [-s.ox, -s.oy, s.w, s.h];
  const c = document.createElement('canvas'); c.width = aw; c.height = ah;
  const g = c.getContext('2d'), im = g.createImageData(aw, ah), d = new Uint32Array(im.data.buffer);
  for (let y = 0; y < ah; y++) for (let x = 0; x < aw; x++) { const u = x + ax + s.ox, v = y + ay + s.oy; if (u >= 0 && v >= 0 && u < s.w && v < s.h) d[y * aw + x] = s.px[v * s.w + u]; }
  g.putImageData(im, 0, 0);
  c.style.width = aw * faktor + 'px'; c.style.height = ah * faktor + 'px'; c.style.imageRendering = 'pixelated';
  return c;
}
