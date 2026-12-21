// 3D-Bausteine für Items: Quader, Zylinder, Satteldach, Flächen, Linien.
// Items, die aus diesen Bausteinen bestehen, lassen sich in 4 Richtungen drehen,
// und Licht und Schatten stimmen dabei immer (Licht kommt von links oben).
//
// Koordinaten: gx, gy in Kacheln innerhalb der Grundfläche (0..a, 0..b), z in Pixeln.
//   { box: [x, y, z, breite, tiefe, hoehe], farbe, oben?, muster? }
//   { zyl: [cx, cy, z, radius, hoehe], farbe, oben? }
//   { dach: [x, y, z, breite, tiefe, hoehe], achse: 'x' | 'y', farbe, giebel? }
//   { flaeche: [[x, y, z], ...], farbe }      beliebiges Vieleck (z.B. Solarmodul)
//   { linie: [[x, y, z], [x, y, z]], farbe }
//   { punkt: [x, y, z], farbe }
// Rotation r = 0..3 (je 90° im Uhrzeigersinn).

import { poly, line, px, shade, ellipse, TW, TH } from './pixel.js';

export function dreh(r, a, b) {
  // liefert (x, y) -> gedrehte Koordinaten und die neue Grundfläche
  switch (r & 3) {
    case 1: return { f: (x, y) => [b - y, x], a: b, b: a };
    case 2: return { f: (x, y) => [a - x, b - y], a, b };
    case 3: return { f: (x, y) => [y, a - x], a: b, b: a };
    default: return { f: (x, y) => [x, y], a, b };
  }
}

const LICHT = { links: 0.02, rechts: -0.24, oben: 0.16 };

export function baue(g, P, teile, r, a, b) {
  const D = dreh(r, a, b);
  const T = (x, y) => D.f(x, y);
  const liste = teile.map((t, i) => {
    let tiefe = 0, zz = 0;
    if (t.box || t.dach) { const [x, y, z, w, d] = t.box || t.dach; const [cx, cy] = T(x + w / 2, y + d / 2); tiefe = cx + cy; zz = z; }
    else if (t.zyl) { const [cx0, cy0, z] = t.zyl; const [cx, cy] = T(cx0, cy0); tiefe = cx + cy; zz = z; }
    else if (t.flaeche) { const pts = t.flaeche.map(([x, y]) => T(x, y)); tiefe = pts.reduce((s, [x, y]) => s + x + y, 0) / pts.length; zz = Math.max(...t.flaeche.map(p => p[2])); }
    else if (t.linie) { const [x, y] = T(t.linie[0][0], t.linie[0][1]); tiefe = x + y; zz = t.linie[0][2]; }
    else if (t.punkt) { const [x, y] = T(t.punkt[0], t.punkt[1]); tiefe = x + y; zz = t.punkt[2]; }
    return { t, tiefe: t.ebene ?? tiefe, zz, i };
  });
  liste.sort((p, q) => p.tiefe - q.tiefe || p.zz - q.zz || p.i - q.i);
  const Q = (x, y, z) => { const [u, v] = T(x, y); return P(u, v, z); };
  for (const { t } of liste) {
    if (t.box) quader(g, P, T, t);
    else if (t.zyl) zylinder(g, P, T, t);
    else if (t.dach) dach(g, P, T, t, r);
    else if (t.flaeche) poly(g, t.flaeche.map(([x, y, z]) => Q(x, y, z)), t.farbe);
    else if (t.linie) { const [p, q] = t.linie.map(([x, y, z]) => Q(x, y, z).map(Math.round)); line(g, p[0], p[1], q[0], q[1], t.farbe); }
    else if (t.punkt) { const [x, y] = Q(...t.punkt); px(g, x, y, t.farbe); }
  }
}

function aabb(T, x, y, w, d) {
  const c = [T(x, y), T(x + w, y), T(x, y + d), T(x + w, y + d)];
  const xs = c.map(p => p[0]), ys = c.map(p => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

function quader(g, P, T, t) {
  const [x, y, z, w, d, h] = t.box;
  const [x0, y0, x1, y1] = aabb(T, x, y, w, d);
  const f = t.farbe;
  const L = t.links || shade(f, LICHT.links), Rr = t.rechts || shade(f, LICHT.rechts), O = t.oben || shade(f, LICHT.oben);
  if (h > 0) {
    poly(g, [P(x0, y1, z), P(x1, y1, z), P(x1, y1, z + h), P(x0, y1, z + h)], L);   // Fläche +y (links unten)
    poly(g, [P(x1, y1, z), P(x1, y0, z), P(x1, y0, z + h), P(x1, y1, z + h)], Rr);  // Fläche +x (rechts unten)
  }
  if (!t.ohneDeckel) poly(g, [P(x0, y0, z + h), P(x1, y0, z + h), P(x1, y1, z + h), P(x0, y1, z + h)], O);
  if (t.muster && h > 0) muster(g, P, t.muster, x0, y0, x1, y1, z, h, L, Rr, O);
}

function muster(g, P, m, x0, y0, x1, y1, z, h, L, R, O) {
  const ln = (a, b, c) => line(g, ...a.map(Math.round), ...b.map(Math.round), c);
  if (m === 'stamm' || m === 'bretter') {
    const step = m === 'stamm' ? 4 : 3;
    for (let k = z + step; k < z + h; k += step) {
      ln(P(x0, y1, k), P(x1, y1, k), shade(L, -0.3));
      ln(P(x1, y1, k), P(x1, y0, k), shade(R, -0.3));
      if (m === 'stamm') { ln(P(x0, y1, k + 1), P(x1, y1, k + 1), shade(L, 0.15)); }
    }
    if (m === 'stamm') for (let k = z + 2; k < z + h; k += 4) { const [ex, ey] = P(x1, y1, k); ellipse(g, ex, ey, 1.4, 1.4, '#e6bf6e'); px(g, ex, ey, '#9c6a33'); }
  }
  if (m === 'stein') {
    for (let k = z + 3; k < z + h; k += 3) { ln(P(x0, y1, k), P(x1, y1, k), shade(L, -0.25)); ln(P(x1, y1, k), P(x1, y0, k), shade(R, -0.25)); }
  }
  if (m === 'fliesen') {
    for (let i = 1; i < (x1 - x0) * 4; i++) ln(P(x0 + i / 4, y0, z + h), P(x0 + i / 4, y1, z + h), shade(O, -0.12));
    for (let i = 1; i < (y1 - y0) * 4; i++) ln(P(x0, y0 + i / 4, z + h), P(x1, y0 + i / 4, z + h), shade(O, -0.12));
  }
}

function zylinder(g, P, T, t) {
  const [cx0, cy0, z, r, h] = t.zyl;
  const [cx, cy] = T(cx0, cy0);
  const [bx, by] = P(cx, cy, z);
  const rx = r * TW / 2 * Math.SQRT2, ry = r * TH / 2 * Math.SQRT2;
  const f = t.farbe;
  const ramp = [shade(f, -0.4), shade(f, -0.2), f, shade(f, 0.12), shade(f, 0.25)];
  for (let dx = Math.floor(-rx); dx <= Math.ceil(rx); dx++) {
    const k = (dx + 0.5) / rx;
    if (Math.abs(k) > 1) continue;
    const yo = ry * Math.sqrt(1 - k * k);
    const b = 2 - k * 1.9; // links hell, rechts dunkel
    g.fillStyle = ramp[Math.max(0, Math.min(4, Math.round(b + (((dx + 64) % 2) ? 0.2 : -0.2))))];
    const top = by - h + yo, bot = by + yo;
    g.fillRect(Math.round(bx + dx), Math.round(top), 1, Math.max(1, Math.round(bot - top)));
  }
  ellipse(g, bx, by - h, rx, ry, t.oben || shade(f, 0.18));
  if (t.ring) ellipse(g, bx, by - h, rx * .55, ry * .55, t.ring);
}

function dach(g, P, T, t, r) {
  const [x, y, z, w, d, h] = t.dach;
  // Achse nach Drehung bestimmen
  let achse = t.achse || 'x';
  if (r & 1) achse = achse === 'x' ? 'y' : 'x';
  const [x0, y0, x1, y1] = aabb(T, x, y, w, d);
  const f = t.farbe;
  const L = shade(f, 0.05), R = shade(f, -0.2), giebel = t.giebel || '#c9954a';
  if (achse === 'x') {
    const ym = (y0 + y1) / 2;
    poly(g, [P(x0, ym, z + h), P(x1, ym, z + h), P(x1, y0, z), P(x0, y0, z)], shade(f, -0.32));      // hinten
    poly(g, [P(x1, y1, z), P(x1, y0, z), P(x1, ym, z + h)], giebel);                                 // Giebel rechts
    poly(g, [P(x0, y1, z), P(x1, y1, z), P(x1, ym, z + h), P(x0, ym, z + h)], L);                   // vorne
    if (t.reihen) for (let i = 1; i < t.reihen; i++) { const k = i / t.reihen; line(g, ...P(x0, y1 - (y1 - ym) * k, z + h * k).map(Math.round), ...P(x1, y1 - (y1 - ym) * k, z + h * k).map(Math.round), shade(f, -0.18)); }
    line(g, ...P(x0, ym, z + h).map(Math.round), ...P(x1, ym, z + h).map(Math.round), shade(f, -0.45));
  } else {
    const xm = (x0 + x1) / 2;
    poly(g, [P(xm, y0, z + h), P(xm, y1, z + h), P(x0, y1, z), P(x0, y0, z)], shade(f, -0.32));
    poly(g, [P(x0, y1, z), P(x1, y1, z), P(xm, y1, z + h)], giebel);                                 // Giebel links
    poly(g, [P(x1, y1, z), P(x1, y0, z), P(xm, y0, z + h), P(xm, y1, z + h)], R);
    if (t.reihen) for (let i = 1; i < t.reihen; i++) { const k = i / t.reihen; line(g, ...P(x1 - (x1 - xm) * k, y0, z + h * k).map(Math.round), ...P(x1 - (x1 - xm) * k, y1, z + h * k).map(Math.round), shade(f, -0.35)); }
    line(g, ...P(xm, y0, z + h).map(Math.round), ...P(xm, y1, z + h).map(Math.round), shade(f, -0.5));
  }
}
