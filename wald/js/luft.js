'use strict';
/* Alles, was in der Luft liegt: Regen, Nebel, Sonnenstrahlen, Rauch, Glühwürmchen, Falter, Libellen, Blätter, Blitze.
   Jede Bewegung ist eine reine Funktion von P.zeit (Animation) und T (Uhr und Wetter), es gibt keine wachsenden Listen. */
const Luft = (() => {
  const { W, H, OX, OY } = Orte, hash = PX.hash, mix = PX.mix, mul = PX.mul, klemm = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, { sin, cos, floor, round, abs, PI } = Math;
  const fenster = (m, a, b, r = 20) => klemm((m - a) / r) * klemm((b - m) / r), weich = k => k * k * (3 - 2 * k);
  let G = null, laternen = [], rausch = null;
  function init(g) { G = g; laternen = Kit.lights.filter(l => l.g === 'laterne'); rausch = new Float32Array(256 * 64); for (let y = 0; y < 64; y++) for (let x = 0; x < 256; x++) { const k = x / 256, a = PX.noise(x / 26, y / 7) * .65 + PX.noise(x / 9 + 50, y / 4) * .35, b = PX.noise((x - 256) / 26 + 0, y / 7) * .65 + PX.noise((x - 256) / 9 + 50, y / 4) * .35; rausch[y * 256 + x] = a + (b - a) * weich(k); } }
  const scr = Orte.scr, tief = (Y, z = 0) => 3 * (Y - OY) + 4 * z;     // Tiefe eines Bildpunkts, der in der Höhe z schwebt
  const drin = (P, X, Y) => { const b = P.blick; return X < b.x || Y < b.y || X >= b.x + b.w || Y >= b.y + b.h ? 0 : (Licht.art[(Y | 0) * W + (X | 0)] & 15) === 2; };
  const boden = (X, Y) => { const i = (Y | 0) * W + (X | 0), f = G && G.t.id[i] ? PX.flags[G.t.id[i]] : 0; return f & PX.FLOOR && !(f & (PX.WASSER | PX.IN | PX.FAR)); };
  const getoent = (c, L) => PX.mul(c, 1) && (klemm((c >> 16 & 255) * L[0], 0, 255) << 16 | klemm((c >> 8 & 255) * L[1], 0, 255) << 8 | klemm((c & 255) * L[2], 0, 255));
  // Zellen über den sichtbaren Ausschnitt: fn(Zellennummer, x, y); so hängt alles an der Welt und nicht am Bildschirm
  function zellen(P, g, unten, fn) { const b = P.blick, r = 40; for (let j = floor((b.y - r) / g); j <= floor((b.y + b.h + unten) / g); j++) for (let i = floor((b.x - r) / g); i <= floor((b.x + b.w + r) / g); i++) fn(j * 97 + i, i * g, j * g); }

  // Je mehr Karte zu sehen ist, desto kleiner ist ein Tropfen auf dem Schirm: Dann reicht ein Teil davon, und das Bild bleibt flüssig
  const dichte = P => { const b = P.blick; return klemm(720000 / (b.w * b.h), .42, 1); };

  /* ---------- Regen ---------- */
  function regen(T, P, t) {
    const w = T.w, r = w.regen; if (r < .02) return; const sch = .10 + w.wind * .34, n = round(r * 38 * dichte(P)), c = getoent(0xcfe2f4, Licht.T.amb.map(v => v * .9 + .42)), hell = .34 + r * .16, HOCH = 420, lang = 7 + r * 8;
    zellen(P, 150, HOCH, (k, x0, y0) => { for (let i = 0; i < n; i++) {
      const z = t * (1.75 + hash(k, i, 1) * .5) + hash(k, i, 2) * 7, q = floor(z), f = z - q, lx = x0 + hash(k * 31 + i, q, 3) * 150, ly = y0 + hash(k * 31 + i, q, 4) * 150, h = HOCH * (1 - f * 1.12);
      if (h > 0) { const Y = ly - h; if (drin(P, lx - h * sch, Y)) continue; const d = tief(ly, 0) + 4 * h; for (let j = 0; j < lang; j++) P.dot(lx - (h + j) * sch, Y - j, d, c, hell * (1 - j / lang * .7)); }
      else if (i % 2 === 0 && ly < H) {                    // Aufprall: Krönchen und Ring auf dem, was dort steht
        if (drin(P, lx, ly)) continue; const d = P.tiefe(lx, ly); if (d > 31000 || d < -9000) continue; const a = klemm(-h / (HOCH * .12)), fl = boden(lx, ly), R = 1 + a * 3.4, u = 1 - a;
        P.dot(lx - 1 - a * 2, ly - 1 - sin(a * PI) * 4, d + 20, c, .75 * u); P.dot(lx + 1 + a * 2, ly - 1 - sin(a * PI) * 3, d + 20, c, .75 * u); if (a < .5) P.dot(lx, ly - 2 - a * 6, d + 20, c, .7);
        if (fl) for (let g = 0; g < 10; g++) P.dot(round(lx + cos(g * .628) * R), round(ly + sin(g * .628) * R * .5), d + 8, c, .42 * u);
      }
    } });
    // dichte Schleier, die der Wind über die Lichtung treibt
    if (r > .5) zellen(P, 260, 380, (k, x0, y0) => { for (let i = 0; i < 9 * r; i++) { const z = t * 2.4 + hash(k, i, 40) * 9, q = floor(z), f = z - q, X = x0 + hash(k * 13 + i, q, 41) * 260 + (f - .5) * 380 * sch, Y = y0 - 380 + hash(k * 13 + i, q, 42) * 260 + f * 380, a = .17 * klemm(sin(f * PI) * 3) * klemm((r - .5) * 6); if (drin(P, X, Y)) continue; for (let j = 0; j < 20; j++) P.dot(X - j * sch, Y - j, 32000, c, a); } });
  }

  /* ---------- Nebel ---------- */
  const SCHWADEN = Array.from({ length: 46 }, (_, i) => { const wo = i < 20 ? [46.5 + (hash(i, 1) - .5) * 11, 21.5 + (hash(i, 2) - .5) * 9] : i < 34 ? [36 + (hash(i, 1) - .5) * 16, 18 + (hash(i, 2) - .5) * 14] : [14 + hash(i, 1) * 30, 4 + hash(i, 2) * 40]; return { x: wo[0], y: wo[1], rx: 80 + hash(i, 3) * 90, ry: 11 + hash(i, 4) * 13, z: 9 + hash(i, 5) * 26, v: hash(i, 6) * 256 | 0, k: i < 20 ? 1 : i < 34 ? .8 : .6 }; });
  function nebel(T, P, t) {
    const n = klemm((T.w.nebel - .07) / .42) * klemm(1.15 - T.w.wind * 2); if (n < .02) return; const L = Licht.T, c = [0, 1, 2].map(j => klemm(L.dunst[j] * .72 + L.amb[j] * .34 + L.son[j] * .12)), C = (c[0] * 255) << 16 | (c[1] * 255) << 8 | c[2] * 255, b = P.blick;
    SCHWADEN.forEach((s, i) => { const [X0, Y0] = scr(s.x, s.y, s.z), X = X0 + sin(t * .045 + i * 1.7) * 60, Y = Y0 + sin(t * .11 + i) * 3, rx = s.rx * (1 + .12 * sin(t * .08 + i)), d = tief(Y0 + s.z, 0) + s.z * 4 + 14; if (X + rx < b.x || X - rx > b.x + b.w || Y + s.ry < b.y || Y - s.ry > b.y + b.h) return; const xo = floor(t * (3 + i % 4)) + s.v;
      for (let j = -s.ry | 0; j <= s.ry; j++) { const v = j / s.ry, br = Math.sqrt(1 - v * v) * rx, yy = Y + j | 0; if (yy < b.y || yy >= b.y + b.h) continue; for (let k = Math.max(-br, b.x - X) | 0, e = Math.min(br, b.x + b.w - X); k < e; k++) { const u = k / rx, q = (1 - u * u - v * v) * 1.5 * (rausch[((j + 32 + i * 7) & 63) * 256 + ((k + xo) & 255)] * 1.5 - .12), a = floor(klemm(q) * 5) / 5; if (a > 0) P.dot(X + k, yy, d, C, a * n * s.k * .56); } }
    });
  }

  /* ---------- Sonnenstrahlen durch die Kronen, mit tanzendem Staub ---------- */
  const STRAHL = [...[-236, -196, -150, -104, 78, 118, 168, 226].map((o, i) => [Orte.eiche.x, Orte.eiche.y, o, 196 + (i * 37 % 34), 11 + i * 5 % 9, i * 2.1]), [12, 6, 0, 130, 16, 1], [13.6, 5.6, 26, 120, 10, 4], [48, 6.5, 0, 140, 15, 2], [49.4, 7.5, 24, 130, 9, 5], [6.4, 21, 0, 130, 13, 3], [55.4, 9.5, -10, 130, 13, 6]];
  function strahlen(T, P, t) {
    const m = T.min, frueh = fenster(m, 350, 590, 45), spaet = fenster(m, 1035, 1222, 45), k = Math.max(frueh, spaet) * Math.pow(1 - T.w.wolken, 1.6) * (1 + T.w.nebel * .8); if (k < .03 || T.w.regen > .05) return; const ri = frueh > spaet ? -1 : 1, c = spaet > frueh ? 0xffc070 : 0xffe2a4, b = P.blick;
    STRAHL.forEach(([x, y, o, h, br, ph], i) => { const [X0, Y0, d0] = scr(x, y, 0), X = X0 + o - ri * 24, Y = Y0 - h, len = h + 18 + i * 13 % 30, p = k * (.72 + .28 * sin(t * .33 + ph)) * (i < 8 ? 1 : .75), nei = ri * .62, d = d0 + 90; if (X + 220 < b.x || X - 220 > b.x + b.w || Y > b.y + b.h || Y + len < b.y) return;
      for (let j = Math.max(0, b.y - Y | 0); j < len; j++) { if (Y + j >= b.y + b.h) break; const f = j / len, w = br * (.55 + f * .9), v = (f < .15 ? f / .15 : 1) * (f > .7 ? (1 - f) / .3 : 1) * p * .23, xx = X + j * nei; for (let q = -w | 0; q <= w; q++) { const r = 1 - abs(q) / w, a = v * (r > .55 ? 1 : r > .25 ? .66 : .33); if (a > .008) P.add(xx + q, Y + j, c, a, d); } }
      for (let s = 0; s < 7; s++) { const z = t * .05 + hash(i, s) * 3, f = (z % 1), j = 20 + f * (len - 40), q = sin(t * .5 + s * 2 + i) * br * .8, a = p * (.5 + .5 * sin(t * 2.2 + s * 1.7 + i * 3)) * sin(f * PI); if (a > .12) P.add(X + j * nei + q, Y + j + sin(t * .8 + s) * 4, 0xfff2cc, a * .95, d); } });
  }

  /* ---------- Rauch ---------- */
  function rauch(P, x, y, z, k, wind, t, o = {}) {
    if (k < .03) return; const n = o.n || 15, hoch = o.hoch || 120; { const b = P.blick, [X, Y] = scr(x, y, z); if (X < b.x - 260 || X > b.x + b.w + 60 || Y < b.y - 30 || Y - hoch > b.y + b.h + 20) return; } const L = Licht.T, hell = [0, 1, 2].map(j => L.amb[j] * .95 + L.son[j] * .42 + .05), c1 = getoent(o.c || 0xe6e4ea, hell), c2 = getoent(mul(o.c || 0xc4c2d0, .84), hell), [X, Y, d] = scr(x, y, z), s = o.s || 1;
    for (let i = 0; i < n; i++) { const zt = t * (o.v || .16) + i / n, q = floor(zt), f = zt - q, h = hash(i, q, 9); const da = klemm((.35 + k * .75 - h) * 7); if (da <= 0) continue; const px = X + sin(f * 5 + i * 2.3 + t * .3) * (2 + f * 9) + (wind * wind * 120 + wind * 40) * f * (1 + .28 * sin(t * .8 - f * 3.4)), py = Y - f * hoch * (1 - wind * .35), r = (1.6 + f * 8.5 + h * 2) * s, a = da * k * .74 * Math.pow(1 - f, 1.25) * klemm(f * 9); for (let v = -r | 0; v <= r; v++) for (let u = -r | 0; u <= r; u++) { const e = (u * u + v * v) / r / r; if (e > 1 || e > .72 && (u + v + i & 1)) continue; P.dot(px + u, py + v, d + 60, u + v < -r * .15 ? c1 : c2, a * (e > .5 ? .7 : 1)); } }
  }
  function kochzeit(T) { const m = T.min; return T.tag === 5 ? Math.max(fenster(m, 365, 460), fenster(m, 700, 790), fenster(m, 1150, 1440, 15)) : Math.max(fenster(m, 350, 450), fenster(m, 690, 775), fenster(m, 1060, 1180), fenster(m, 1290, 1345) * .4); }
  const SCHLOT = () => Orte.schornstein || (typeof Huette !== 'undefined' && Huette.schornstein) || { x: Orte.haus.x0 + 5.4, y: Orte.haus.y0 + .4, z: 318 };

  /* ---------- Glühwürmchen, Motten ---------- */
  function gluehen(T, P, t) {
    if (T.tag === 5) return; const k = klemm((T.min - 1286) / 26) * (1 - T.w.regen); if (k > .02) { const n = [90, 90, 90, 120, 90, 0, 120][T.tag], b = P.blick;
      for (let i = 0; i < n; i++) { const g = i % 5, wo = g < 2 ? (() => { const a = hash(i, 1) * 6.283, r = 1.02 + hash(i, 2) * .22; return [46.5 + cos(a) * 6.2 * r, 21.5 + sin(a) * 4.8 * r]; })() : g === 2 ? [27.4 + (hash(i, 1) - .5) * 9, 15.4 + (hash(i, 2) - .5) * 7] : [6 + hash(i, 1) * 48, 6 + hash(i, 2) * 34]; if (Licht.innen(wo[0], wo[1])) continue;
        const x = wo[0] + sin(t * .21 + i * 2.1) * 1.1 + sin(t * .53 + i) * .35, y = wo[1] + cos(t * .17 + i * 1.3) * 1.0, z = 12 + hash(i, 3) * 42 + sin(t * .7 + i * 3) * 7, [X, Y, d] = scr(x, y, z); if (X < b.x - 9 || Y < b.y - 9 || X > b.x + b.w + 9 || Y > b.y + b.h + 9) continue; const p = (t * (.22 + hash(i, 4) * .16) + hash(i, 5)) % 1, a = k * (p < .5 ? weich(sin(p * 2 * PI)) : 0); if (a < .04) { P.dot(X, Y, d, 0x3a4424, .7 * k); continue; }
        P.glow(X, Y, 8, 0x9fe04a, a * .42, d); P.glow(X, Y, 3, 0xd8ff7a, a * .5, d); P.dot(X, Y, d, 0xf6ffc0, a); P.dot(X + 1, Y, d, 0xd6f46a, a * .8); } }
  }
  function motten(T, P, t) { const k = Licht.helligkeit('laterne') * (1 - klemm(T.w.regen * 3)) * (T.min > 1200 ? 1 : 0); if (k < .2) return; laternen.forEach((l, n) => { const [X, Y, d] = scr(l.x, l.y, l.z), b = P.blick; if (X < b.x - 40 || X > b.x + b.w + 40 || Y < b.y - 40 || Y > b.y + b.h + 40) return; for (let i = 0; i < 4; i++) { const a = t * (1.7 + i * .37) + i * 2 + n, r = 9 + 5 * sin(t * 2.3 + i * 4 + n) + i * 2, x = X + cos(a) * r + sin(t * 7 + i) * 2, y = Y + sin(a * 1.3) * r * .6 + cos(t * 6 + i * 2) * 2, f = floor(t * 14 + i) & 3, dd = d + sin(a) * 30; P.dot(x, y, dd, 0x8a7a62, k); if (f !== 2) { P.dot(x - 1, y - (f === 0 ? 1 : 0), dd, 0xf0e4c4, k); P.dot(x + 1, y - (f === 0 ? 1 : 0), dd, 0xf0e4c4, k); } if (f === 0) { P.dot(x - 2, y - 1, dd, 0xcbbd9c, k * .8); P.dot(x + 2, y - 1, dd, 0xcbbd9c, k * .8); } } }); }

  /* ---------- Falter, Bienen, Libellen ---------- */
  const FARBE = [[0xf08a2c, 0x2c1a14], [0xfbfaf0, 0x5a5a60], [0x5a9af0, 0x1c2c5a], [0xf6e25a, 0x8a7a20], [0xc8402c, 0x1c1620], [0xfbfaf0, 0xe08a30], [0x8a6ae0, 0x2a1c4a]];
  // Flügelstellungen: weit, halb, zu, halb. Je Zeile halbe Flügelbreite
  const FLUEGEL = [[3, 4, 3, 2, 3, 2], [2, 3, 2, 2, 2, 1], [1, 1, 1, 0, 1, 0], [2, 3, 2, 2, 2, 1]];
  const WIESE = [[39.8, 18.9], [44.6, 15.6], [48.4, 15.4], [51.6, 16.6], [40.6, 26.8], [43.8, 28.0], [47.6, 28.4], [51.8, 26.6], [36.4, 18.4], [35.2, 23.6], [30.2, 21.8], [23.6, 20.0], [19.0, 17.6], [16.4, 18.4], [8.6, 36.2], [10.2, 39.0], [22.8, 36.4], [28.0, 34.0], [27.0, 11.4], [44.0, 33.0], [38.6, 34.6], [33.0, 38.4], [50.4, 31.2]];
  function falter(T, P, t) {
    const w = T.w, k = fenster(T.min, 525, 1120, 40) * (1 - klemm(w.regen * 9)) * klemm((.66 - w.wind) * 5) * klemm((.9 - w.wolken) * 4); if (k < .02) return; const b = P.blick, weg = (X, Y) => X < b.x - 14 || Y < b.y - 14 || X > b.x + b.w + 14 || Y > b.y + b.h + 14, L = [0, 1, 2].map(j => Licht.T.amb[j] + Licht.T.son[j] * .8);
    for (let i = 0; i < 16; i++) { const al = klemm(k * 17 - i); if (al <= 0) break; const per = 5.2 + i % 4, z = t / per + hash(i, 1), q = floor(z), f = (z - q) * per, ziel = m => { const e = WIESE[(hash(i, floor(m / 5), 2) * WIESE.length | 0)]; return [e[0] + (hash(i, m, 3) - .5) * 2.4, e[1] + (hash(i, m, 4) - .5) * 2.2]; }, A = ziel(q), B = ziel(q + 1), flug = per - 1.5, u = weich(klemm(f / flug)), ruht = f > flug, x = A[0] + (B[0] - A[0]) * u + (ruht ? 0 : sin(t * 1.9 + i) * .3 * sin(u * PI)), y = A[1] + (B[1] - A[1]) * u + (ruht ? 0 : cos(t * 1.6 + i * 2) * .3 * sin(u * PI)); if (Licht.innen(x, y)) continue; const luft = ruht ? 0 : sin(u * PI), h = 8 + luft * 27 + klemm(luft * 3) * (sin(t * 7 + i) * 3.2 + sin(t * 3.1 + i) * 4);
      const [X, Y, d] = scr(x, y, h); if (weg(X, Y)) continue; const p = ruht ? [0, 0, 1, 2, 2, 1][floor(t * 3 + i) % 6] : sin(t * 2.3 + i * 2.7) > .62 ? 1 : floor(t * 13 + i) & 3,      // zwischen den Flügelschlägen kurz segeln
        [c, r] = FARBE[i % 7], C = getoent(c, L), R = getoent(r, L), fl = FLUEGEL[p]; for (let j = 0; j < 6; j++) for (let m = 1; m <= fl[j]; m++) { const e = m === fl[j] && fl[j] > 1 || j === 0, cc = e ? R : j > 3 ? mul(C, .82) : C; P.dot(X + m, Y + j - 3, d + 10, cc, al); P.dot(X - m, Y + j - 3, d + 10, cc, al); } for (let j = 0; j < 5; j++) P.dot(X, Y + j - 2, d + 11, 0x1c1614, al); }
    // Bienen an den Blumen
    for (let i = 0; i < 18; i++) { const e = WIESE[i % 9], q = floor(t / 2.6 + hash(i, 7)), f = klemm(((t / 2.6 + hash(i, 7)) % 1) * 2.2), a = m => [e[0] + (hash(i, m, 8) - .5) * 1.8, e[1] + (hash(i, m, 9) - .5) * 1.4], A = a(q), B = a(q + 1), [X, Y, d] = scr(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, 11 + sin(f * PI) * 9 + sin(t * 6 + i) * 1.6); if (weg(X, Y)) continue; const al = klemm(k * 5); P.dot(X, Y, d, 0xf2b824, al); P.dot(X + 1, Y, d, 0x2a1c10, al); P.dot(X + 2, Y, d, 0xf2b824, al); if (floor(t * 18 + i) & 1) P.dot(X + 1, Y - 1, d, 0xe8f4ff, .85 * al); else P.dot(X, Y - 1, d, 0xe8f4ff, .6 * al); }
  }
  const LIB = [[0x39c0c8, 0x0f4a5c], [0x4a7cf0, 0x16245c], [0xe0503a, 0x5c1a14], [0x5cd07a, 0x14482c]];
  function libellen(T, P, t) {
    const k = fenster(T.min, 500, 1170, 30) * (1 - klemm(T.w.regen * 9)) * klemm((.7 - T.w.wind) * 5) * klemm((.5 - T.w.nebel) * 4); if (k < .1) return; const b = P.blick; if (b.x + b.w < 1750 || b.y + b.h < 1150) return;
    for (let i = 0; i < 9; i++) { const per = 1.5 + i % 3 * .5, z = t / per + hash(i, 11) * 4, q = floor(z), f = weich(klemm((z - q) * per / .5)), ort = m => { const a = hash(i, m, 12) * 6.283, r = .35 + hash(i, m, 13) * .75; return [46.5 + cos(a) * 6 * r, 21.3 + sin(a) * 4.6 * r, 18 + hash(i, m, 14) * 34]; }, A = ort(q), B = ort(q + 1), [X, Y, d] = scr(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f + sin(t * 3 + i) * 1.6), dx = (B[0] - B[1]) - (A[0] - A[1]) > 0 ? 1 : -1, [c, r] = LIB[i % 4];
      for (let j = 0; j < 9; j++) P.dot(X - dx * j, Y + (j >> 2), d + 6, j === 0 ? r : j < 3 ? mul(c, .8) : j % 2 ? c : mix(c, 0xffffff, .3)); P.dot(X - dx, Y + 1, d + 6, r); const p = floor(t * 22 + i) & 3, o = [-4, -2, 1, -2][p]; for (const s of [1, 3]) for (let j = 1; j < 6; j++) { P.dot(X - dx * (s + (j >> 1)), Y + round(o * j / 5) - 1, d + 7, 0xe4f8ff, .62); if (j < 5) P.dot(X - dx * (s - (j >> 1)) , Y - round(o * j / 5), d + 5, 0xbfe4f0, .4); }
      // Schatten auf dem Wasser
      const [SX, SY] = scr(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, Teich.WZ); for (let j = 0; j < 6; j++) P.dot(SX - dx * j, SY, 3 * (SY - OY) + 4 * Teich.WZ + 3, 0x0c2434, .3); }
  }

  /* ---------- Blätter und Pollen ---------- */
  const BLATT = [['.ab.', 'abbc', '.bc.'], ['..a.', '.abc', '.bc.'], ['....', 'abbc', '....'], ['.a..', 'abb.', '..bc'], ['.a..', '.bb.', '..c.'], ['....', '.abc', 'ab..']], LAUB = [0x7fae3c, 0xa8bf4a, 0xd9b03c, 0x5f963a, 0xc98a34, 0x94b040];
  function blatt(P, X, Y, d, i, p, L, a = 1) { const c = getoent(LAUB[i % 6], L), z = BLATT[p % 6]; for (let j = 0; j < 3; j++) for (let q = 0; q < 4; q++) { const e = z[j][q]; if (e !== '.') P.dot(X + q - 2, Y + j - 1, d, e === 'a' ? mul(c, 1.25) : e === 'b' ? c : mul(c, .62), a); } }
  function blaetter(T, P, t) {
    const w = T.w.wind, L = [0, 1, 2].map(j => Licht.T.amb[j] + Licht.T.son[j] * .7 + .04), b = P.blick, dicht = .7 + w * 3.4;
    zellen(P, 230, 240, (k, x0, y0) => { for (let i = 0; i < 5; i++) { const da = klemm((dicht / 5 - hash(k, i, 21)) * 14); if (da <= 0) continue; const per = 9 + hash(k, i, 22) * 4, z = t / per + Wetter.lauf * .09 + hash(k, i, 23), q = floor(z), f = z - q, lx = x0 + hash(k, i * 13 + q, 24) * 230, ly = y0 + hash(k, i * 13 + q, 25) * 230, h = 215 * (1 - f * 1.25); if (ly > H || lx < 0 || lx >= W || ly < 480) continue; const gx = lx - klemm(h, 0, 999) * w * 1.3; if (h > 0) { if (drin(P, gx, ly - h)) continue; blatt(P, gx + sin(f * 17 + i) * (11 - w * 5), ly - h + cos(f * 17 + i) * 2.4, tief(ly, 0) + 4 * h, k + i & 7, floor(f * per * (2.6 + w * 4) + i), L, da * klemm(f * 12)); } else if (boden(lx, ly)) blatt(P, lx + sin(17 / 1.25 + i) * (11 - w * 5), ly, tief(ly, 0) + 4, k + i & 7, 2, L, da * klemm((1 - f) * 9)); } });
    // Böen als feine Striche
    if (w > .46) zellen(P, 420, 0, (k, x0, y0) => { for (let i = 0; i < 2; i++) { const z = t * .5 + hash(k, i, 35) * 5, q = floor(z), f = z - q, X = x0 - 240 + f * 480 + hash(k * 7 + i, q, 36) * 420, Y = y0 + hash(k * 7 + i, q, 37) * 420, n = 46, a = sin(f * PI) * klemm(w - .46) * .55; for (let j = 0; j < n; j++) P.add(X + j, Y + sin(j * .09 + f * 5 + i) * 4 - (j > 34 ? (j - 34) ** 2 * .06 : 0), 0xdfe9ea, a * sin(j / n * PI) * .6, 200); } });
    // vor dem Sturm: Wirbel tanzen über die Lichtung und Blätter jagen quer
    const st = klemm((w - .42) * 4), LS = L.map(v => v * 1.35); if (st > 0) {
      const WEIT = 640, je = 15 * dichte(P); for (let j = floor((b.y - 40) / 230); j <= floor((b.y + b.h + 40) / 230); j++) for (let m = floor((b.x - WEIT) / 230); m <= floor((b.x + b.w) / 230); m++) for (let i = 0; i < je; i++) { const da = klemm(st * je - i) * 1.4; if (da <= 0) break; const k = j * 97 + m, z = (t + Wetter.lauf) * (.18 + hash(k, i, 31) * .14) + hash(k, i, 32), q = floor(z), f = z - q, X = m * 230 + hash(k * 11 + i, q, 30) * 230 + f * WEIT, Y = j * 230 + hash(k * 11 + i, q, 33) * 230 + sin(f * 9 + i) * 26 - sin(f * 5 + i) * 18, a = klemm(da * klemm(f * 7) * klemm((1 - f) * 7)); if (a > .03 && X > b.x - 4 && X < b.x + b.w + 4 && !drin(P, X, Y)) blatt(P, X, Y, 3 * (Y + 90 - OY) + 240, i, floor(t * 9 + i), LS, .95 * a); }      // hängt an der Wiese, nicht am Bildschirm: Beim Schieben und Zoomen bleibt jedes Blatt, wo es ist
      if (T.w.regen < .8) for (let v = 0; v < 3; v++) { const wx = 30 + sin(t * .13 + v * 2.1) * 11, wy = 24 + cos(t * .11 + v * 1.7) * 9; if (Licht.innen(wx, wy)) continue; const [X, Y, d] = scr(wx, wy, 0); for (let i = 0; i < 26; i++) { const f = (t * .32 + hash(i, v, 34)) % 1, a = t * (5.5 - f * 2) + i * 2.4, r = 5 + f * 30, z = f * 92; blatt(P, X + cos(a) * r, Y - z + sin(a) * r * .45, d + z + sin(a) * r * 1.4, i, floor(t * 8 + i), LS, st * klemm((1 - f) * 4)); } } }
  }
  function pollen(T, P, t) {
    const k = fenster(T.min, 460, 1180, 50) * Math.pow(1 - T.w.wolken, 1.4) * (1 - klemm(T.w.regen * 5)); if (k < .1) return;
    zellen(P, 120, 60, (n, x0, y0) => { for (let i = 0; i < 3; i++) { const h = hash(n, i, 51), a = k * (.5 + .5 * sin(t * (1.1 + h) + h * 40)); if (a < .3) continue; const X = x0 + h * 120 + sin(t * .23 + h * 9) * 22 + sin(t * .7 + i) * 4, Y = y0 + hash(n, i, 52) * 120 + cos(t * .19 + h * 20) * 14; if (Y < 420 || drin(P, X, Y)) continue; P.add(X, Y, 0xfff0b8, a * .5, tief(Y, 26)); if (h > .75) P.add(X + 1, Y, 0xfff0b8, a * .3, tief(Y, 26)); } });
  }
  // Tautropfen funkeln im Gras; am Sonntag tropft es noch aus der Eiche
  function tau(T, P, t) {
    const k = fenster(T.min, 345, 540, 30) * (1 - T.w.wolken); if (k > .05) zellen(P, 90, 0, (n, x0, y0) => { for (let i = 0; i < 2; i++) { const X = x0 + hash(n, i, 61) * 90 | 0, Y = y0 + hash(n, i, 62) * 90 | 0; if (X < 0 || X >= W || Y < 0 || Y >= H || !boden(X, Y)) continue; const p = (t * .4 + hash(n, i, 63) * 5) % 2.6; if (p > .8) continue; const a = k * sin(p / .8 * PI), d = P.tiefe(X, Y) + 3; P.add(X, Y, 0xffffff, a, d); if (a > .5) for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) P.add(X + u, Y + v, 0xdff4ff, a * .55, d); } });
    if (T.tag === 6 && T.min < 570 || T.tag === 5 && T.min > 1350) for (let i = 0; i < 26; i++) { const z = t * .75 + hash(i, 64) * 7, q = floor(z), f = (z - q) * 1.5, x = 30 + (hash(i, q, 65) - .5) * 7, y = 14.6 + (hash(i, q, 66) - .5) * 7, h = 170 * (1 - f * f), [X, Y, d] = scr(x, y, Math.max(0, h)); if (f < 1) { P.dot(X, Y, d + 8, 0xdff0ff, .8); P.dot(X, Y - 1, d + 8, 0xbfd8f0, .5); } else for (const u of [-1, 1]) P.dot(X + u * (1 + (f - 1) * 6), Y - sin((f - 1) * 2 * PI) * 3, d + 14, 0xdff0ff, .7 * (1.5 - f) * 2); }
  }

  /* ---------- Blitze ---------- */
  function strich(P, x0, y0, x1, y1, seed, dick, a, d, tiefer = 0) {
    const n = Math.max(6, abs(y1 - y0) / 15 | 0); let X = x0, Y = y0; for (let i = 1; i <= n; i++) { const f = i / n, nx = x0 + (x1 - x0) * f + (i < n ? (hash(seed, i, 71) - .5) * 44 * (1 - f * .45) * (dick > 1 ? 1 : .7) : 0), ny = y0 + (y1 - y0) * f, m = Math.ceil(Math.max(abs(nx - X), ny - Y, 1)); for (let q = 0; q <= m; q++) { const px = X + (nx - X) * q / m, py = Y + (ny - Y) * q / m; for (let k = -dick; k <= dick; k++) P.dot(px + k, py, d, abs(k) === dick ? 0xa9b8ff : 0xffffff, abs(k) === dick ? a * .6 : a); } if (dick > 1 && i % 2) P.glow(nx, ny, 26, 0x8a9cff, a * .30, d); if (tiefer < 2 && i > 1 && i < n - 1 && hash(seed, i, 72) < (tiefer ? .3 : .2)) { const s = hash(seed, i, 73) < .5 ? -1 : 1, l = Math.min((y1 - y0) * (.1 + hash(seed, i, 74) * .16), 110); strich(P, nx, ny, nx + s * l * .75, ny + l, seed * 7 + i, Math.max(0, dick - 1), a * .75, d, tiefer + 1); } X = nx; Y = ny; }
  }
  function blitze(T, P, t) {
    if (T.tag !== 5) return; const s = m => (T.min - m) * 900 / 1140; for (const m of Wetter.BLITZE) { const d = s(m), buche = m === 1242; if (d < 0) continue;
      if (buche) { const { x, y } = Orte.buche, [X, Y, dt] = scr(x, y, 0);
        if (d < .85) { const a = d < .12 ? 1 : d < .22 ? .35 : d < .5 ? 1 : (1 - (d - .5) / .35); strich(P, X - 60, 0, X, Y - 205, 5, 2, a, 32000); strich(P, X, Y - 205, X + 2, Y - 10, 9, 2, a, dt + 420); P.glow(X, Y - 110, 120, 0xb0c0ff, a * .55); P.glow(X, Y - 200, 60, 0xffffff, a * .5); P.glow(X, Y - 6, 46, 0xffd0a0, a * .7); }
        if (d < 5) for (let i = 0; i < 90; i++) { const v = 60 + hash(i, 81) * 150, w = hash(i, 82) * 6.283, e = d - hash(i, 83) * .35, leb = 1.2 + hash(i, 84) * 2.6; if (e < 0 || e > leb) continue; const z = Math.max(0, 60 + hash(i, 85) * 130 + sin(w) * v * .5 * e - 95 * e * e), px = X + cos(w) * v * e * .8, am = z <= 0 ? .5 : 1; P.dot(px, Y - z + sin(w) * 9, 32000, i % 3 ? 0xffb040 : 0xfff0a0, am * (1 - e / leb)); if (i % 2) P.dot(px - cos(w), Y - z - 1 + sin(w) * 9, 32000, 0xff7a2a, .7 * am * (1 - e / leb)); }
        if (d < 130) rauch(P, x, y, 26, klemm(1 - d / 130) * .9, T.w.wind, t, { c: 0x8a8894, n: 18, hoch: 150, v: .3 }); continue; }
      if (d < .85) { const a = d < .12 ? 1 : d < .22 ? .3 : d < .4 ? .95 : 1 - (d - .4) / .45, X = 180 + hash(m, 91) * (W - 360), h = 190 + hash(m, 92) * 110; P.glow(X, 40, 110, 0x9aa8f0, a * .5, -31990); strich(P, X, 0, X + (hash(m, 93) - .5) * 150, h, m, 1, a, -31990); } }
  }

  function zeichnen(T, P) {
    const t = P.zeit, S = SCHLOT(), wind = T.w.wind; Wetter.weiter(P.dt || 0, wind);
    strahlen(T, P, t); nebel(T, P, t); rauch(P, S.x, S.y, S.z + 10, kochzeit(T), wind, t, { n: 22, hoch: 165, s: 1.55, c: 0xf0eef2 }); { const F = Orte.get('feuer'), f = Licht.helligkeit('feuer'); rauch(P, F.x, F.y, 40, Math.max(f * .85, T.tag !== 6 && T.min < 420 ? klemm((420 - T.min) / 60) * .3 : 0), wind, t, { n: 14, hoch: 130, s: .6 + .4 * klemm(f * 4) }); }
    tau(T, P, t); falter(T, P, t); libellen(T, P, t); blaetter(T, P, t); pollen(T, P, t); motten(T, P, t); gluehen(T, P, t); regen(T, P, t); blitze(T, P, t);
  }
  return { init, zeichnen, blatt };
})();
