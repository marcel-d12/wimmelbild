'use strict';
/* Der Lindmoorer Teich: Mulde mit Ufer, Bach und Kaskade, Steg, Boot, Schilf, Seerosen, Hängematte.
   Teich.bauen() gräbt ein Höhenfeld in den Boden von land.js, Wasser.zeichnen() bewegt die Oberfläche. */
const Teich = (() => {
  const { obj, put, top, box, lathe, line, sprite, foliage, vine, model, info, hash, noise, mul, mix, sideX, NOLINE, FLOOR, WASSER, LAUB, GLOW } = PX;
  const O = Orte.teich, WZ = -7, BZ = -3, klemm = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  /* ---------- Form ---------- */
  const BACH = [[74, 7.0], [71.6, 8.5], [69, 9.9], [66.4, 10.35], [64, 10.75], [61.8, 12.0], [59.5, 13.4], [57.5, 14.5], [55.4, 15.7], [54, 16.6], [53, 17.6], [52, 18.8], [50.6, 19.6]], ALT = 6, FURT = [54, 16.6];   // kommt vom rechten Rand, unter der Waldbahn hindurch. Ab Punkt ALT der alte Lauf, Furt mit Trittsteinen
  const lang = [0]; for (let i = 1; i < BACH.length; i++) lang.push(lang[i - 1] + Math.hypot(BACH[i][0] - BACH[i - 1][0], BACH[i][1] - BACH[i - 1][1]));
  // Die Ufer wellen sich mit der Strecke. Volle Wellen vor dem alten Lauf, damit dort jeder Kiesel bleibt, wo er war
  { const welle = 2 * Math.PI / 2.3, v = Math.ceil(lang[ALT] / welle) * welle - lang[ALT]; for (let i = 0; i < lang.length; i++) lang[i] += v; }
  const KASKADE = lang[ALT] + 7.6;                       // Strecke, an der das Wasser fällt
  const teichSd = (x, y) => { const u = (x - O.x) / O.rx, v = (y - O.y) / O.ry, a = Math.atan2(v, u); return (Math.hypot(u, v) - (1 + .055 * Math.sin(2 * a + .6) + .05 * Math.sin(3 * a + 2.1) + .035 * Math.sin(5 * a + .7))) * 5.2; };
  function bach(x, y) { let b = 1e9, s = 0; for (let i = 1; i < BACH.length; i++) { const [p, q] = BACH[i - 1], [r, w] = BACH[i], vx = r - p, vy = w - q, t = klemm(((x - p) * vx + (y - q) * vy) / (vx * vx + vy * vy)), d = Math.hypot(x - p - vx * t, y - q - vy * t); if (d < b) { b = d; s = lang[i - 1] + (lang[i] - lang[i - 1]) * t; } } return [b - .46 - .1 * Math.sin(s * 2.3), s]; }
  // Karte: 16 Punkte je Kachel. sd = Abstand zur Wasserlinie (innen negativ), str = Strecke im Bach oder -1, hoe = Bodenhöhe
  const KX = 37, KY = 5, KB = 37, KH = 26, Q = 16, KN = KB * Q, KM = KH * Q; let sd, str, hoe;
  function karte() {
    if (sd) return; sd = new Float32Array(KN * KM); str = new Float32Array(KN * KM); hoe = new Float32Array(KN * KM);
    for (let j = 0; j < KM; j++) for (let i = 0; i < KN; i++) {
      const x = KX + (i + .5) / Q, y = KY + (j + .5) / Q, grob = teichSd(x, y); if (grob > 3 && (y > 18.5 || y < 8.8 - (x - 62) * .42 || x < 47)) { sd[j * KN + i] = 9; str[j * KN + i] = -1; continue; }      // weit weg vom Wasser: Rechnung sparen
      const n = (noise(x * 2.1, y * 2.1) - .5) * .34 + (noise(x * 5, y * 5) - .5) * .12, a = grob + n, [b0, s] = bach(x, y), b = b0 + n * .5, k = klemm(.5 + (b - a) / 1), d = b + (a - b) * k - k * (1 - k) * .5, q = j * KN + i;
      const imBach = b < a - .25; sd[q] = d; str[q] = imBach ? s : -1; const wl = imBach ? BZ + (WZ - BZ) * klemm((s - KASKADE) / .3) : WZ, t = klemm(d / (.34 + .3 * noise(x * .6 + 3, y * .6)));
      hoe[q] = d < 0 ? wl : wl + (1.6 - wl) * t * (2 - t) - (d > .5 ? 1.6 * klemm((d - .5) / .5) : 0);
    }
  }
  // Punkt auf der Mitte des Bachs nach q Kacheln ab dem Rand, dazu die ganze Länge und die Höhe des Wassers
  const lauf = q => { const n = lang[lang.length - 1] - lang[0]; q += lang[0]; let i = 1; while (i < BACH.length - 1 && q > lang[i]) i++; const f = (q - lang[i - 1]) / (lang[i] - lang[i - 1]), [a, b] = BACH[i - 1], [c, d] = BACH[i]; return [a + (c - a) * f, b + (d - b) * f, n, BZ + (WZ - BZ) * klemm((q - KASKADE) / .3)]; };
  const zelle = (x, y) => { const i = (x - KX) * Q | 0, j = (y - KY) * Q | 0; return x < KX || y < KY || i >= KN || j >= KM ? -1 : j * KN + i; };
  const tief = (x, y) => { karte(); const q = zelle(x, y); return q < 0 ? 9 : sd[q]; };                 // < 0: im Wasser
  const nah = (x, y) => tief(x, y) < 1.15 ? 1 : -1;                                                 // >= 0: Ufer oder Wasser, hier nichts Hohes pflanzen
  const strecke = (x, y) => { const q = zelle(x, y); return q < 0 ? -1 : str[q]; }, hoeheBei = (x, y) => { const q = zelle(x, y); return q < 0 ? 0 : hoe[q]; };

  /* ---------- Boden, Ufer, Wasser ---------- */
  function kiesel(u, v, s, cols) {                         // runde Kiesel mit Lichtkante und dunkler Fuge
    const a = Math.floor(u / s), b = Math.floor(v / s); let d1 = 99, d2 = 99, ca = 0, cb = 0, ox = 0, oy = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const p = (a + i + .2 + hash(a + i, b + j, 1) * .6) * s, q = (b + j + .2 + hash(a + i, b + j, 2) * .6) * s, d = Math.hypot(u - p, v - q); if (d < d1) { d2 = d1; d1 = d; ca = a + i; cb = b + j; ox = u - p; oy = v - q; } else if (d < d2) d2 = d; }
    const c = cols[(hash(ca, cb, 3) * cols.length) | 0]; return d2 - d1 < 1.1 ? mul(c, .56) : ox + oy < -s * .3 ? mul(c, 1.2) : ox + oy > s * .32 ? mul(c, .82) : c;
  }
  const KIES = [0xb9ae98, 0x9c9484, 0xcabfa6, 0x857f74, 0xa89a82, 0xb7a183, 0x8f9a94], TIEFE = [0x8fb48a, 0x5fa08c, 0x3b8a8c, 0x287386, 0x1e5f7a, 0x194f6c];
  const grenze = [.24, .7, 1.35, 2.2, 3.1];
  function wasserfarbe(x, y, d, sx, sy) {
    const e = (BAY[(sy & 3) * 4 + (sx & 3)] / 16 - .5) * .16, t = -d + e + (noise(x * 1.5, y * 1.5) - .5) * .5; let i = 0; while (i < 5 && t > grenze[i]) i++; let c = TIEFE[i];
    if (i < 3) { const k = kiesel(x * 32, y * 32, 6, KIES); c = mix(mul(k, .8), c, [.42, .7, .9][i]); if (noise(x * 3 + 7, y * 3) > .7) c = mix(c, 0x2f6b46, .35); }
    return c;
  }
  function graben() {
    const T = PX.T, wo = obj(NOLINE | FLOOR | WASSER), uo = obj(NOLINE | FLOOR), fl = PX.flags, G = [0x6d9a3f, 0x7dac48, 0x5c8a3a]; if (PX.leer) return;      // im Trockenlauf nur die Nummern belegen, sonst fehlt dem gebackenen Teich die Tiefe
    for (let sy = (KX + KY) * 16 - 4; sy < (KX + KB + KY + KH) * 16; sy++) { const Y = sy + T.oy; if (Y < 0 || Y >= T.h) continue;
      for (let sx = (KX - KY - KH) * 32; sx < (KX + KB - KY) * 32; sx++) { const X = sx + T.ox; if (X < 0 || X >= T.w) continue; const D = (sx + .5) / 32; let S0 = (sy + .5) / 16, q = zelle((S0 + D) / 2, (S0 - D) / 2); if (q < 0 || sd[q] > 1.5) continue;
        let S = S0 + 2 / 16, h = 0; for (let n = 0; n < 48; n++, S -= .25 / 16) { q = zelle((S + D) / 2, (S - D) / 2); if (q < 0) break; h = hoe[q]; if (16 * S - h <= sy + .5) break; } if (q < 0) continue;
        const x = (S + D) / 2, y = (S - D) / 2, d = sd[q], i = Y * T.w + X, f = fl[T.id[i]], land = T.id[i] && f & FLOOR ? T.col[i] : -1; if (d > 1.05) continue; if (d > .5 && land < 0) continue;
        let c, o = uo; const n = noise(x * 2.3 + 11, y * 2.3), r = hash(sx, sy, 4);
        if (d < 0) { o = wo; c = wasserfarbe(x, y, d, sx, sy); const s = str[q]; if (s >= 0) c = mix(c, s > KASKADE - .05 && s < KASKADE + .4 ? 0xe9f6f0 : 0x7fbcae, s > KASKADE - .05 && s < KASKADE + .4 ? .72 : .4); if (d > -.05) c = mix(c, 0xe4f3e2, .5); }
        else {
          const gras = land >= 0 ? land : mul(G[(r * 3) | 0], .9 + n * .25), kies = noise(x * .55 + 20, y * .55 + 4) + (y - O.y) * .035, t = d / .6;
          if (d < .5) {
            if (kies > .47) c = kiesel(x * 32, y * 32, kies > .66 ? 8 : 6, KIES); else { c = mix(0x6e5236, 0x8a6a42, n); if (r < .1) c = mul(c, .8); else if (r > .94) c = 0xb09a72; const w = noise(x * 9, y * 9); if (t > .4 && w > .52) c = mix(0x5e8f3c, 0x86b04a, r > .6 ? 1 : .2); }   // Schlamm mit Moospolstern
            if (d < .11) c = mul(c, .7); else if (d < .2) c = mul(c, .86);
            if (t > .55 && noise(x * 7, y * 7) > .74 - t * .28) c = mix(gras, 0x4d7a34, .3);
          } else { const p = klemm(1 - Math.abs(d - .76) / .24) * klemm(noise(x * 1.7, y * 1.7) * 1.7 - .15); c = p > .25 + r * .35 ? mix(gras, r > .5 ? 0xa98d5c : 0x98794c, .62) : gras; if (d > .98 && r > .5) continue; }   // Trampelpfad rund um den Teich
          if (land >= 0 && d > .9 && c === gras) continue;
        }
        if (!T.id[i] || f & FLOOR) T.dep[i] = -32000; put(sx, sy, Math.round(48 * S + h), c, 1, o);
      } }
  }
  // Unter Wasser: Farbe in die Wasserpixel mischen
  function uw(sx, sy, c, a = .4) { if (PX.leer) return; const T = PX.T, X = Math.round(sx) + T.ox, Y = Math.round(sy) + T.oy; if (X < 0 || Y < 0 || X >= T.w || Y >= T.h) return; const i = Y * T.w + X; if (PX.flags[T.id[i]] & WASSER) T.col[i] = mix(T.col[i], c, a); }
  const S2 = (x, y, z = WZ) => [Math.round((x - y) * 32), Math.round((x + y) * 16 - z)];
  function versunken() {
    // Fahrrad von 2019, Stämme, Findlinge und Wasserpflanzen auf dem Grund
    { const [X, Y] = S2(48.6, 23.7), rad = (cx, cy) => { for (let a = 0; a < 44; a++) { const w = a / 44 * 6.283; uw(cx + Math.cos(w) * 9, cy + Math.sin(w) * 5, 0x0e2f3c, .62); uw(cx + Math.cos(w) * 8, cy + Math.sin(w) * 4.4, 0xb8d0c4, .22); } for (let a = 0; a < 6; a++) for (let r = 0; r < 8; r += 2) uw(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .55, 0xb8d0c4, .25); }, strich = (a, b, c, d, k) => { for (let i = 0; i <= 20; i++) { uw(a + (c - a) * i / 20, b + (d - b) * i / 20, k, .55); uw(a + (c - a) * i / 20, b + 1 + (d - b) * i / 20, 0x0e2f3c, .4); } }; rad(X - 13, Y + 5); rad(X + 13, Y - 4); strich(X - 13, Y + 5, X - 5, Y - 6, 0xc05a48); strich(X - 5, Y - 6, X + 9, Y - 10, 0xc05a48); strich(X - 5, Y - 6, X, Y + 2, 0xc05a48); strich(X, Y + 2, X + 9, Y - 10, 0xc05a48); strich(X + 13, Y - 4, X + 8, Y - 13, 0xc05a48); strich(X + 5, Y - 14, X + 11, Y - 12, 0x223030); }
    for (const [x, y, l] of [[49.4, 18.6, 46], [43.4, 21.0, 38]]) { const [X, Y] = S2(x, y); for (let i = 0; i < l; i++) for (let k = -3; k <= 3; k++) uw(X + i, Y - i * .42 + k, k < -1 ? 0x9aa070 : k > 1 ? 0x12303a : 0x5c5a3c, .45); }
    for (let n = 0; n < 60; n++) { const x = O.x + (hash(n, 1, 8) - .5) * 12, y = O.y + (hash(n, 2, 8) - .5) * 9, d = tief(x, y); if (d > -.35 || d < -2.4) continue; const [X, Y] = S2(x, y); if (n % 3) { for (let k = 0; k < 7; k++) { const a = k / 7 * 3.4 - .2, L = 5 + hash(n, k) * 6; for (let i = 0; i < L; i++) uw(X + Math.cos(a) * i, Y - Math.sin(a) * i * .7, k & 1 ? 0x3d8a4e : 0x1f5f40, .5); } } else { const r = 4 + hash(n, 5) * 6; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j * 3 < r * r) uw(X + i, Y + j, j < -r * .2 && i < r * .3 ? 0xa9b5a0 : 0x3d5a58, .42); } }
  }

  /* ---------- Steine ---------- */
  function fels(x, y, z, r, h, o = {}) {                   // r halbe Breite in Pixeln, h Höhe. Kanten statt Kugel, Moos obenauf
    obj(o.f || 0); const [X, Y] = S2(x, y, z), c = o.c || [0x9a9a92, 0x8d8f8a, 0xa39c8c][hash(X, Y) * 3 | 0], s = X * 7 + Y, gr = r * .5;
    for (let j = Math.floor(-h * 1.3 - gr); j <= gr; j++) for (let i = Math.ceil(-r); i <= r; i++) {
      const u = i / r, aus = 1 + .1 * Math.sin(u * 5 + s), unten = Math.sqrt(Math.max(0, 1 - u * u)) * gr, oben = -h * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.6)), .55) * aus - unten * .25; if (j > unten || j < oben) continue;
      const v = klemm((unten - j) / (unten - oben)), k = u * .9 + (1 - v) * .75 + (noise((i + s) / 5, j / 5 + 9) - .5) * .5, moos = v > .68 - .3 * noise(i / 4 + s, 3) && o.moos !== 0; let l = k < -.25 ? 1.2 : k < .25 ? 1.04 : k < .7 ? .86 : .68;
      const q = moos ? [0x7fae44, 0x6b9a3c, 0x578536][(hash(i, j, s) * 3) | 0] : c; if (!moos && hash(i >> 1, j, 6) < .07) l *= .84; if (z < -2 && j > unten - 4 && !moos) l *= .72; const zz = v * h; put(X + i, Y + j, Math.round(3 * (Y + j) + 4 * (z + zz)) + 2, mul(q, l), 4);
    }
    if (o.blockt !== 0 && r > 9) Kit.block(x - r / 64, y - r / 64, x + r / 64, y + r / 64);
  }
  function flach(x, y, z, r, c) { obj(); const [X, Y] = S2(x, y, z), g = r * .52; for (let j = -g | 0; j <= g + 3; j++) for (let i = -r | 0; i <= r; i++) { const u = i / r, w = Math.sqrt(Math.max(0, 1 - u * u)) * g * (1 + .1 * Math.sin(u * 4 + X)); if (j > w + 3 || j < -w) continue; const n = noise((X + i) / 4, (Y + j) / 3); put(X + i, Y + j, Math.round(3 * (Y + j) + 4 * z), j > w ? mul(c, .58) : n > .68 ? 0x8aa85a : mul(c, j < -w * .4 ? 1.12 : n < .3 ? .9 : 1), j > w ? 2 : 1); } }

  /* ---------- Seerosen ---------- */
  const blaetter = [], ROSE = [0xf6a9c4, 0xfff2ee, 0xf7d765, 0xf08fb0];
  function seerosen() {
    const nester = [[43.6, 18.9, 1.5, 12], [50.4, 23.4, 1.5, 13], [47.6, 25.3, 1.25, 8], [48.2, 18.2, 1.1, 6], [41.7, 22.2, .8, 4]]; let n = 0;
    for (const [x, y, r, m] of nester) for (let i = 0, v = 0; i < m && v < 200; v++) { const a = hash(n, v, 3) * 6.283, q = Math.sqrt(hash(n, v, 4)) * r, bx = x + Math.cos(a) * q, by = y + Math.sin(a) * q * .9, R = 7 + hash(n, v, 5) * 6; if (tief(bx, by) > -.35 || blaetter.some(b => Math.hypot((b.x - b.y - bx + by) * 32, (b.x + b.y - bx - by) * 32) < b.r + R - 2)) continue; blaetter.push({ x: bx, y: by, r: R, n: n++, w: hash(n, 6) * 6.283 }); i++; }
    info('Seerosen', 'Sie gehen morgens auf und abends zu, pünktlicher als der Bus. Auf den großen Blättern sitzen Frösche und tun, als wären sie nicht da.');
    for (const b of blaetter) { obj(FLOOR); const [X, Y] = S2(b.x, b.y), g = b.r * .52, c = [0x4f9a48, 0x3f8a4a, 0x68a84a, 0x7b9f44][b.n % 4]; for (let j = -g | 0; j <= g + 1; j++) for (let i = -b.r | 0; i <= b.r; i++) { const q = Math.hypot(i / b.r, j / g), w = Math.atan2(j / g, i / b.r), e = Math.abs(((w - b.w + 9.425) % 6.283) - 3.1416); if (q > 1 || e < .28 && q > .12) { uw(X + i + 1, Y + j + 2, 0x10303a, .3); continue; } const ad = Math.abs(Math.sin(w * 4.5)) < .16 && q > .15; put(X + i, Y + j, 3 * (Y + j) + 4 * WZ + 5, mul(c, ad ? .84 : q > .82 ? 1.16 : j < 0 && i < 0 ? 1.1 : 1), 1); } }
    const bl = blaetter.filter(b => hash(b.n, 9) < .42), bild = {}; info(null);
    // Blüte: auf (0) bis Knospe (4)
    const blume = (c, p) => bild[c + '.' + p] || (bild[c + '.' + p] = model(30, 26, 15, 18, () => { obj(); const m = 1 - p / 4; for (const [n, R, H] of [[9, 8, 5], [7, 5.5, 8], [5, 3, 9]]) for (let k = 0; k < n; k++) { const a = (k + (n & 1) * .5) / n * 6.283, L = R * (.25 + .75 * m), h = H + (1 - m) * 3; for (let t = 0; t <= 1; t += .1) { const X = Math.cos(a) * L * t, Y = Math.sin(a) * L * .5 * t - h * t * (1 - .3 * t * m), D = Math.round(5 + Math.sin(a) * 4 * t + h * t - n * .3); put(Math.round(X), Math.round(Y), D + 1, mix(mul(c, .82), 0xffffff, t * .55), 9); if (t < .75) put(Math.round(X) + 1, Math.round(Y), D, c, 9); } } if (m > .4) { for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, -1], [0, 1], [1, -1]]) put(a, b - 5, 30, a + b ? 0xf2b632 : 0xffe27a, 9); } }));
    for (const b of bl) { const c = ROSE[b.n % 4], ph = hash(b.n, 12) * 40; Ding.neu({ id: 'rose' + b.n, x: b.x, y: b.y, z: WZ + 2, name: 'Seerosenblüte', text: 'Kurz nach sieben offen, um acht am Abend wieder zu. Bei Regen bleibt sie beleidigt.', bild: T => { const m = T.min, auf = klemm((m - 400 - ph) / 60) * klemm((1180 + ph - m) / 60) * (T.w.regen > .3 ? .2 : 1); return blume(c, Math.round((1 - auf) * 4)); } }); }
  }

  /* ---------- Schilf und Rohrkolben: 22 Neigungen, dazwischen wandert der Halm weich ---------- */
  const STUFEN = 22, MITTE = 7, halme = [];
  function buschbild(art, v) {
    const l = []; for (let p = 0; p < STUFEN; p++) l.push(null); const stufe = p => l[p] || (l[p] = model(130, 130, 60, 116, () => {
      obj(NOLINE); const neig = (p - MITTE) * .97; let o = 0; const punkt = (X, Y, z, k, c) => put(Math.round(X), Math.round(Y), Math.round(z * .5) + k, c, 9);
      const blatt = (bx, by, H, kipp, c, w) => { o += 2; for (let i = 0; i <= H; i++) { const t = i / H, X = bx + kipp * t * t + neig * Math.pow(t, 1.8) * H / 78, Y = by - i + Math.abs(kipp) * t * t * .35, b = t > .8 ? 1 : w; punkt(X - 1, Y, i, o, mul(c, .34)); punkt(X + b, Y, i, o, mul(c, .3)); for (let k = 0; k < b; k++) punkt(X + k, Y, i, o + 1, mul(c, (k ? .84 : 1.18) * (.62 + .45 * t))); if (i === H) punkt(X, Y - 1, i, o, mul(c, .4)); } };
      const N = art === 'jung' ? 9 : 17, H0 = art === 'jung' ? 26 : art === 'kolben' ? 58 : 66, GR = art === 'schilf' ? [0x86a84a, 0x9ab552, 0x6f9742, 0xb3b45c] : [0x4f9146, 0x68a54a, 0x3f7d40, 0x86b24e];
      for (let n = 0; n < N; n++) { const r = k => hash(n, k, v * 7 + art.length), a = n / N, bx = (r(1) - .5) * 30, by = -7 + a * 14, H = H0 * (.62 + r(2) * .5), kipp = (bx * .5 + (r(3) - .5) * 26); blatt(bx, by, H, kipp, GR[r(4) * 4 | 0], 2);
        if (art === 'kolben' && n % 3 === 1) { const h = H0 + 12 + r(5) * 16, bk = bx * .2, X = t => bx + bk * t + neig * Math.pow(t, 1.8) * h / 78; o += 2; for (let i = 0; i <= h; i++) { const t = i / h, y = by - i; const kol = i > h - 24 && i < h - 7; if (kol) { const e = i < h - 22 || i > h - 9; for (let k = -2; k <= 3; k++) punkt(X(t) + k, y, i, o + 3, k === -2 || k === 3 ? 0x2a1610 : e ? 0x5a3420 : k === -1 ? 0xa86a3e : k === 2 ? 0x5a3420 : 0x7d4a2b); } else { punkt(X(t), y, i, o + 1, i > h - 8 ? 0xc9a65c : 0x7f9f4a); punkt(X(t) + 1, y, i, o, 0x31491f); } } }
        if (art === 'schilf' && n % 3 === 0) { const h = H0 + 16 + r(5) * 18, X = t => bx + bx * .25 * t + neig * Math.pow(t, 1.8) * h / 78; o += 2; for (let i = 0; i <= h; i++) { const t = i / h, y = by - i; punkt(X(t), y, i, o + 1, 0xb3a45c); punkt(X(t) + 1, y, i, o, 0x55502a); if (i > h - 20) { const f = (h - i) / 20, b = 1 + Math.sin(f * 3) * 4; for (let k = -b; k <= b; k++) { const q = hash(k | 0, i, n); if (q < .8) punkt(X(t) + k + 2 * (1 - f) + neig * .12, y + Math.abs(k) * .8, i, o + 3, Math.abs(k) > b - 1 ? 0x5f4636 : q < .3 ? 0xd9c08c : q < .55 ? 0xa67f62 : 0xc2a072); } } } } }
    })); stufe(MITTE); PX.resume(PX.id + 24); return stufe;       // nur das gerade Bild gleich, die Neigungen bei Bedarf; die Nummern der früheren zwölf bleiben frei
  }
  function schilf() {
    const B = {}; for (const a of ['schilf', 'kolben', 'jung']) B[a] = [0, 1, 2].map(v => buschbild(a, v));
    const wo = [['schilf', 47.4, 16.9], ['schilf', 48.4, 16.7], ['schilf', 49.3, 17.0], ['kolben', 46.5, 16.9], ['kolben', 50.2, 17.5], ['schilf', 45.5, 17.0], ['jung', 44.8, 17.4], ['kolben', 42.4, 18.5], ['schilf', 41.8, 19.1], ['schilf', 41.3, 19.8], ['jung', 41.0, 20.6], ['jung', 43.1, 18.0],
      ['kolben', 52.6, 20.7], ['schilf', 52.8, 21.5], ['schilf', 52.7, 22.4], ['kolben', 52.4, 23.3], ['jung', 51.9, 24.1], ['schilf', 53.0, 20.0], ['jung', 42.6, 26.2], ['jung', 43.4, 26.5], ['jung', 49.4, 26.0], ['jung', 50.3, 25.5], ['jung', 46.0, 26.3], ['jung', 55.0, 14.9], ['kolben', 56.6, 14.2], ['jung', 55.4, 16.7], ['jung', 53.8, 18.2],
      ['jung', 60.3, 12.1], ['kolben', 61.0, 13.2], ['schilf', 62.6, 10.9], ['jung', 63.4, 11.7], ['jung', 65.0, 9.9], ['kolben', 68.0, 9.6], ['schilf', 68.7, 9.3], ['jung', 69.4, 10.4], ['kolben', 71.2, 7.9], ['schilf', 72.4, 7.4]];
    wo.forEach(([a, x, y], n) => { let d = tief(x, y); for (let k = 0; k < 14 && Math.abs(d + .12) > .12; k++) { const s = (d + .12) * .5, l = Math.hypot(O.x - x, O.y - y); if (strecke(x, y) >= 0 || x > 53.6) break; x += (O.x - x) / l * s; y += (O.y - y) / l * s; d = tief(x, y); } const g = B[a][n % 3], z = Math.round(hoeheBei(x, y)); halme.push({ x, y, z, s: g(MITTE) });
      Ding.neu({ id: 'schilf' + n, x, y, z, name: a === 'kolben' ? 'Rohrkolben' : 'Schilf', text: a === 'kolben' ? 'Lotte hält sie für Würstchen am Stiel. Juri hat es ausprobiert.' : 'Es raschelt auch, wenn kein Wind geht. Meistens ist es eine Ente.', bild: T => { const t = Bild.P.zeit, w = T.w.wind, l = Wetter.lauf, boe = Math.pow(Math.sin(t * .37 + l * .7 - (x + y) * .22) * .5 + .5, 1.6); return g(klemm(Math.round(MITTE - 1 + w * 7 * (.35 + boe) + Math.sin(t + l * 2.2 - x * .9 + y * .5) * (1.5 + w * 3.4) + Math.sin(t * 2.7 + y * 3 + x) * .8), 0, STUFEN - 1)); } }); });
  }

  /* ---------- Steg ---------- */
  const SX0 = 40.2, SX1 = 45.6, SY0 = 23.35, SY1 = 24.65, HOLZ = [0xb58a5a, 0xa67c4e, 0xc0966a, 0x9c7650, 0xb08c66];
  function pfahl(x, y, z1, o = {}) { obj(); lathe(x, y, WZ, z1 - WZ, .1, (dx, t, i) => i < 3 ? 0x3f5a3c : i < 6 && hash(i, dx * 6 | 0) < .6 ? 0x5c7f44 : Math.floor((dx + 1) * 5) % 3 ? 0x8a6a48 : 0x775a3c, (dx, dy) => Math.hypot(dx, dy) < .4 ? 0xd9b98a : 0xc6a274); if (o.seil) for (let k = 0; k < 3; k++) { lathe(x, y, z1 - 9 + k * 2, 2, .125, k & 1 ? 0xd8c49a : 0xb79f72); } }
  function steg() {
    info('Der Steg', 'Dreißig Bohlen, davon sechs neu. Wer nachts hier sitzt, hört das Dorf nicht mehr und den Teich umso besser.');
    obj(); box(SX0 + .1, SY0 + .12, 0, SX1 - .1, SY0 + .24, 3, 0x6b4e34); box(SX0 + .1, SY1 - .24, -1, SX1 - .1, SY1 - .1, 3, 0x7a5a3c, Kit.grain(0x7a5a3c));
    let n = 0; for (let x = SX0; x < SX1 - .05; x += .18, n++) { obj(); const c = HOLZ[hash(n, 3) * 5 | 0], neu = n % 5 === 3 ? 0xd2a870 : c, a = (hash(n, 7) - .5) * .1; box(x, SY0 + a * .5, 3, x + .165, SY1 + a, 5, (u, v, W, H) => (v < 3 && v > 1.4 || v > H - 3 && v < H - 1.4) && u > 2 && u < 3.4 ? 0x4a3a2c : noise(u * .9 + n * 5, v / 9) > .66 ? mul(neu, .86) : noise(v / 14, n * 3) > .7 ? mix(neu, 0x7c9a56, .35) : neu, mul(neu, .8), mul(neu, .7)); }
    obj(); box(SX0 - .36, SY0 + .1, 0, SX0 - .02, SY1 - .1, 2, (u, v) => (v % 11) < 1 ? 0x6b4e34 : 0xa98058, 0x7a5a3c);
    for (const [x, h, s] of [[40.9, 13, 0], [42.4, 12, 1], [43.9, 13, 0], [45.55, 17, 1]]) { pfahl(x, SY0 - .06, h, { seil: s }); pfahl(x, SY1 + .08, x > 45 ? 14 : h - 2, { seil: x < 41 }); }
    pfahl(45.55, SY0 - .06, 58);
    Weg.hoehen.push([SX0, SY0 - .1, SX1 + .1, SY1 + .1, 5, 0]);
    // Laterne am Pfahl
    info('Steglaterne', 'Brennt mit Sonnenstrom, sieht aber aus wie von 1912. Piet hat darauf bestanden.');
    obj(); box(45.55, SY0 - .08, 54, 46.0, SY0 - .04, 56, 0x323844); obj(NOLINE); line(45.95, SY0 - .06, 54, 45.95, SY0 - .06, 50, 0x20242c); Kit.lantern(45.95, SY0 - .06, 32, .8);
    { const l = Kit.lights[Kit.lights.length - 1], h = Kit.halos[Kit.halos.length - 1]; l.g = h.g = 'laterne'; l.r = 4.4; l.p = 1; h.r = 46; h.p = .75; const [X, Y] = S2(45.95, SY0 - .06, 0); lichter.push([X, Y + 14]); }
    // Kreidetafel: der ewige Zwischenstand
    const eins = T => T.tag === 6 && T.min >= 1052; info('Kreidetafel', T => eins(T) ? 'Kaiser 41, Piet 1. Die Eins ist frisch und ein bisschen zittrig.' : 'Kaiser 41, Piet 0. Der Hecht führt seit 2031, und Piet führt genau Buch.');
    for (const [n, w] of [['0', T => !eins(T)], ['1', eins]]) Ding.neu({ id: 'tafel' + n, x: 40.6 + 37.5 / 32, y: SY1 + .23, z: 12, bias: 6, wann: w, bild: model(12, 14, 6, 10, () => { obj(NOLINE); const e = PX.text(n); for (let v = 0; v < 5; v++) for (let u = 0; u < 3; u++) if (e(u, v)) put(u - 1, Math.round((u - 1) / 2) - 4 + v, 4 - v, 0xf2f0e2, 10); }) });
    obj(); box(40.6, SY1 + .16, 8, 42.0, SY1 + .22, 29, 0x8a5a34, (u, v, W, H) => { if (u < 2 || v < 2 || u > W - 2 || v > H - 2) return 0xa9713f; const y = H - v - 5; return tafel1(u - 4, y) || tafel2(u - 4, y - 7) ? 0xf2f0e2 : hash(u >> 1, v >> 1, 4) < .08 ? 0x3c5a4e : 0x2f4a40; }, 0x7a4e2e); obj(); box(40.67, SY1 + .12, 0, 40.75, SY1 + .17, 10, 0x7a4e2e); box(41.85, SY1 + .12, 0, 41.93, SY1 + .17, 10, 0x7a4e2e);
    // Rettungsring
    info('Rettungsring', 'Bisher nur einmal gebraucht. Von einer Ente.'); obj(); { const [X, Y] = S2(43.9, SY1 + .2, 3); for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const q = Math.hypot(i, j); if (q > 8.3 || q < 3.7) continue; const w = ((Math.atan2(j, i) + 3.93) % 1.571) < .7; put(X + i, Y + j, 3 * Y + 40, mul(w ? 0xf4efe4 : 0xd8432f, i + j < -3 ? 1.12 : i + j > 5 ? .78 : 1), 4); } }
  }
  const tafel1 = PX.text('KAISER 41', 1, 1), tafel2 = PX.text('PIET', 1, 1), lichter = [], ringe = [];
  function angelplatz() {
    const x = 45, y = 24;
    info('Piets Klappstuhl', 'Grüner Segeltuchstuhl, zweimal geflickt. Wer sich draufsetzt, bekommt keine Schelte, nur einen sehr langen Blick.');
    obj(); for (const s of [-.24, .22]) { line(x - .2, y + s, 5, x + .22, y + s, 24, 0x59636e, 0, 2); line(x + .2, y + s, 5, x - .2, y + s, 24, 0x7d8894, 0, 2); } obj(); box(x - .24, y - .27, 22, x + .26, y + .27, 25, (u, v) => (v | 0) % 8 < 2 ? 0x3f6b45 : 0x558a58, 0x3b6440); obj(); line(x - .26, y - .27, 24, x - .32, y - .27, 50, 0x59636e, 0, 2); line(x - .26, y + .27, 24, x - .32, y + .27, 50, 0x59636e, 0, 2); box(x - .34, y - .27, 34, x - .28, y + .27, 49, 0x6aa06a, 0x3b6440, (u, v, W, H) => u > 5 && u < 11 && v > 4 && v < 9 ? 0xb5764a : (u | 0) % 8 < 2 ? 0x4a7d50 : 0x639a62);
    info('Eimer', 'Darin schwimmt gerade nichts. Piet nennt das Vorfreude.'); obj(); lathe(44.35, 23.62, 5, 13, t => .15 + .05 * t, (dx, t) => t > .86 ? 0x9fb4c4 : Math.abs(t - .5) < .06 ? 0x3f6f98 : 0x5a90b8, (dx, dy) => Math.hypot(dx, dy) > .8 ? 0xc4d6e0 : dx + dy < -.4 ? 0x9fd4d8 : 0x3f8a98); obj(NOLINE); { const [X, Y] = S2(44.35, 23.62, 18); for (let i = 0; i <= 18; i++) { const w = i / 18 * 3.14; put(X + Math.round(Math.cos(w) * 9), Y + Math.round(Math.sin(w) * 5) + 1, 3 * Y + 90, 0x4a5560, 9); } }
    info('Köderdose', 'Regenwürmer, artgerecht untergebracht. Auf dem Deckel steht: KEIN KAUGUMMI.'); obj(); lathe(44.4, 24.4, 5, 5, .11, (dx, t) => t < .7 ? 0xd9a441 : 0xb5852f, (dx, dy) => Math.hypot(dx, dy) > .78 ? 0xe9c77a : hash(dx * 5 | 0, dy * 5 | 0) < .3 ? 0xd98a80 : 0x4a3222); obj(); lathe(44.13, 24.48, 5, 2, .11, 0xb5852f, 0xd9a441);
    info('Angelkoffer', 'Drei Fächer Haken, ein Fach Pfefferminz.'); obj(); box(43.35, 23.5, 5, 43.95, 23.8, 15, (u, v) => v > 4 && v < 6 && u > 6 && u < 13 ? 0x2a2a30 : 0xc8553d, (u, v, W, H) => v > H - 3 ? 0xe07a58 : (u > 4 && u < 6 || u > W - 6 && u < W - 4) && v > 5 ? 0xe3c05a : 0xb0452f, 0x96392a);
    info('Rutenhalter', 'Zwei Astgabeln, eine davon mit Glöckchen. Das Glöckchen hat noch nie geläutet.'); obj(); for (const [a, b, h] of [[45.42, 24.42, 21], [45.1, 24.5, 15]]) { line(a, b, 5, a, b, h, 0x7d5836, 0, 2); line(a, b, h, a + .07, b - .07, h + 5, 0x94693f); line(a, b, h, a - .09, b + .09, h + 5, 0x94693f); } obj(NOLINE); { const [X, Y] = S2(45.42, 24.42, 26); for (const [i, j, c] of [[-4, 0, 0x5a4210], [-3, 0, 0xf2c94c], [-2, 0, 0xc99a2e], [-4, 1, 0xf2c94c], [-3, 1, 0xf7dd80], [-2, 1, 0xc99a2e], [-3, 2, 0x5a4210]]) put(X + i, Y + j, 3 * Y + 120, c, 9); }
    info('Kescher', 'Groß genug für den Kaiser. Unbenutzt.'); obj(NOLINE); { const [X, Y] = S2(43.9, SY0, 10), d = 3 * Y + 44; for (let i = 0; i < 34; i++) { put(X - 5 + (i >> 2), Y + 6 - i, d, 0x9a6f42, 9); put(X - 4 + (i >> 2), Y + 6 - i, d, 0x5a3d22, 9); } for (let a = 0; a < 40; a++) { const w = a / 40 * 6.283; put(Math.round(X + 5 + Math.cos(w) * 7), Math.round(Y - 36 + Math.sin(w) * 9), d + 1, 0x46505c, 9); } for (let j = -8; j < 14; j++) for (let i = -6; i <= 6; i++) { const b = j < 0 ? Math.sqrt(1 - j * j / 81) * 7 : 7 * (1 - j / 15); if (Math.abs(i) < b && ((i + j & 3) === 0 || (i - j & 3) === 0)) put(X + 5 + i, Y - 36 + j, d, 0xe4e0cc, 9); } }
    info('Thermoskanne', 'Pfefferminztee mit einem Schuss, über den nicht gesprochen wird.'); obj(); lathe(44.75, 23.55, 5, 15, t => t > .75 ? .06 : .08, (dx, t) => t > .75 ? 0xc9ced2 : Math.abs(t - .3) < .08 ? 0xf0e4c4 : 0x9a3f36, 0xe2e6e8);
  }

  /* ---------- Ruderboot, wiegt sich auf dem Wasser ---------- */
  const BOOT = { x: 46.35, y: 22.4 }, name = PX.text('KAISERJÄGER');
  function bootbild() {
    return model(150, 100, 75, 60, () => {
      const L = 1.42, hb = x => { const t = x / L; return t > .15 ? .5 * Math.pow(Math.max(0, 1 - Math.pow((t - .15) / .85, 2.2)), .62) : .5 * (1 - .22 * Math.pow((.15 - t) / 1.15, 2)); }, BL = 0x3d78b4, H = 13;
      for (let z = 0; z <= H; z++) { const f = .8 + .2 * z / H; if (z === 3) obj(); top(-L, -.6, L, .6, z, (u, v) => { const x = u / 32 - L, y = v / 32 - .6, b = hb(x / f) * f, e = b - Math.abs(y), hk = x + L; if (e < 0) return -1; const rand = e < .085 || hk < .09; if (z <= 2) return z < 2 && rand ? 0x2a4a5c : (Math.floor(v / 5) & 1) ? 0x9a7046 : 0x86603a; if (!rand) return -1; if (z === H) return e < .04 || hk < .04 ? 0xe9dcc0 : 0xc99e68; const innen = e > .045 && hk > .05, ab = hash(u / 3 | 0, z >> 1, 5) < .07; return innen ? 0x7d5a38 : z > H - 3 ? 0xf0e6d0 : ab ? 0x9a8a70 : z < 3 ? 0x2f5f92 : z % 4 === 0 ? mul(BL, .84) : BL; }, z === H ? 1 : 2, z === H ? 1 : .94); }
      for (const [a, b] of [[-.95, -.68], [-.12, .12], [.62, .82]]) { obj(); const w = hb(b) * .97; box(a, -w, 8, b, w, 10, Kit.grain(0xc09058), 0x8a6238); }
      obj(NOLINE); for (let u = 0; u < 44; u++) for (let v = 0; v < 5; v++) if (name(u, v)) { const x = -.92 + u / 32, y = hb(x / .93) * .93 + .01, z = 9 - v; put(Math.floor((x - y) * 32), Math.round((x + y) * 16 - z - ((u & 3) - 1) / 2), Math.round(48 * (x + y) + z) + 6, 0xfff6de, 10); }
      obj(); line(-.8, -.3, 14, 1.0, .1, 14, 0xd9b07a, 0, 2); line(-.7, .3, 14, 1.05, -.1, 15, 0xc89a62, 0, 2); obj(); for (const [x, y] of [[-1.0, -.34], [-.95, .36]]) box(x - .2, y - .07, 13, x + .12, y + .07, 15, 0xe9dcc0, 0xd8432f);
      obj(); lathe(.4, -.2, 2, 8, .09, 0xd9d4c4, 0xf4f0e2); obj(NOLINE); line(1.35, 0, 13, 1.45, .1, 6, 0xd8c49a);
    });
  }
  // Bild verschieben: Spalte i um fy(i) nach unten oder Zeile h über dem Fußpunkt um fx(h) nach rechts
  function scheren(s, fy, fx) {
    const R = 5, w = s.w + 2 * R, h = s.h + 2 * R, col = new Int32Array(w * h).fill(-1), dep = new Int16Array(w * h), self = s.self ? new Uint8Array(w * h) : null;
    for (let j = 0; j < s.h; j++) { const dx = fx ? klemm(Math.round(fx(s.ay - j)), -R, R) : 0; for (let i = 0; i < s.w; i++) { const k = j * s.w + i; if (s.col[k] < 0) continue; const q = (j + R + (fy ? klemm(Math.round(fy(i)), -R, R) : 0)) * w + i + R + dx; col[q] = s.col[k]; dep[q] = s.dep[k]; if (self) self[q] = s.self[k]; } }
    return { w, h, ax: s.ax + R, ay: s.ay + R, col, dep, self };
  }
  function boot() {
    const b = bootbild(), lage = [], nick = p => lage[p + 3] || (lage[p + 3] = scheren(b, i => p * (i - b.ax) / 46, null)); Ding.neu({ id: 'boot', x: BOOT.x, y: BOOT.y, z: () => WZ + Math.sin(Bild.P.zeit * .8) * (.7 + Bild.T.w.wind * 1.6) + Math.sin(Bild.P.zeit * 1.9) * Bild.T.w.wind, bild: T => nick(klemm(Math.round(Math.sin(Bild.P.zeit * .8 + 1.4) * (.9 + T.w.wind * 1.6) + Math.sin(Bild.P.zeit * 1.3) * (.35 + T.w.wind)), -3, 3)), name: 'Ruderboot „Kaiserjäger“', text: 'Piets Boot. Leckt nur, wenn man darüber spricht. Den Kaiser hat es zweimal gesehen und einmal gerammt.' });
    ringe.push([BOOT.x + 1.5, BOOT.y, 7], [BOOT.x - 1.35, BOOT.y - .2, 6]); info('Tau', 'Ein Palstek. Piet kann nur den einen Knoten, den aber blind.'); obj(NOLINE); line(BOOT.x - 1.25, BOOT.y + .3, 6, 45.55, SY0 - .1, 12, t => (t * 20 | 0) & 1 ? 0xd8c49a : 0xa98f62, 3, 1, 9, 30); info(null);
  }

  /* ---------- Birken und Hängematte ---------- */
  const B1 = [54.8, 20.5], B2 = [54.8, 24.3], BIRKE = [0x8fbf4a, 0x79ad42, 0xa8cf5a, 0x679a3c, 0xb9d86a];
  function birke(x, y, h, s) {
    info('Birke', s ? 'In die Rinde hat jemand S + J geritzt, vor langer Zeit und sehr klein.' : 'Trägt eine Hängematte, vier Meisenknödel vom Winter und viel Geduld.');
    obj(); const [X, Y] = S2(x, y, 0); for (let i = -4; i < h; i++) { const t = Math.max(0, i) / h, r = i < 0 ? 8.4 * Math.sqrt(1 - i * i / 22) : 5.6 - t * 3.6 + (i < 7 ? (7 - i) * .45 : 0), bx = X + Math.sin(t * 2.4 + s) * 5 - Math.sin(s) * 5; for (let k = -Math.ceil(r); k <= r; k++) { const u = k / r; if (Math.abs(u) > 1) continue; const n = hash(i >> 1, (k + 20) / 5 | 0, s + 2), ast = hash(i / 13 | 0, s, 8) < .5 && i % 13 < 4 && Math.abs(u - .1) < .5 - Math.abs(i % 13 - 1.5) * .15; let c = i < 12 - Math.abs(u) * 4 ? (n < .5 ? 0x4a4440 : 0x8d877c) : ast ? 0x2b2826 : n < .13 ? 0x5a544e : u < -.5 ? 0xffffff : u < .25 ? 0xf0ece0 : u < .6 ? 0xcfcabd : 0xa7a396; if (i < 5 && n > .4) c = 0x6b9a3c; put(Math.round(bx + k), Y - i, Math.round(3 * Y + Math.abs(i) + 4 + (1 - Math.abs(u)) * 3), c, 4); } }
    if (s) { obj(NOLINE); const t = PX.text('S+J'); for (let v = 0; v < 5; v++) for (let u = 0; u < 11; u++) if (t(u, v)) put(X - 5 + u, Y - 60 + v, 3 * Y + 90, 0x4a3a34, 10); }
    obj(); const aeste = [[-26, h - 6, 22], [24, h + 4, 20], [-14, h + 22, 24], [14, h + 26, 20], [0, h + 44, 20], [-32, h - 26, 15], [31, h - 20, 16], [2, h + 6, 26]]; for (const [a, b] of aeste) for (let i = 0; i <= 16; i++) { const t = i / 16; put(Math.round(X + a * t), Math.round(Y - (h - 34 + (b - h + 34) * t)), 3 * Y + 60, 0xb9b4a6, 9); put(Math.round(X + a * t) + 1, Math.round(Y - (h - 34 + (b - h + 34) * t)), 3 * Y + 60, 0x6a655c, 9); }
    obj(LAUB); for (const [a, b, r] of aeste) { const k = a / 64; vine(x + k, y - k, b - 4, 34, 5, BIRKE, 40 + r); foliage(x + k, y - k, b, r, r * .72, r * 8, BIRKE); }
    Kit.block(x - .2, y - .2, x + .2, y + .2);
  }
  // Auslenkung der Hängematte in Bildpunkten: [nach rechts, nach unten, Stufe]. Fragt eine Figur danach (sie liegt also drin), schaukelt sie etwas mehr
  const MATTE = 8; let last = 0, lastZeit = -9, schwer = 0;
  function wiege(T, liegt) {
    const t = Bild.P.zeit, w = T.w.wind; if (liegt) schwer = t; const ziel = t - schwer < .3 && schwer ? 1 : 0, dt = t - lastZeit; if (dt > 0) { last += (ziel - last) * Math.min(1, dt * .8); lastZeit = t; }
    const a = (1 + last * 2.2 + w * 6) * (.68 + .32 * Math.sin(t * .31)), p = klemm(Math.round(a * Math.sin(t * 2.1 + .5 * Math.sin(t * .4)) + w * 1.5), -MATTE, MATTE); return [p, Math.round(p / 2 - p * p / 76), p];
  }
  function haengematte() {
    const [x, y0] = B1, y1 = B2[1], STR = [0xd8593f, 0xf3e2b8, 0x2f8f8a, 0xf3e2b8, 0xe8a83c, 0xf3e2b8], bilder = [];
    // Pendel um die Aufhängung: eine Stufe je Bildpunkt Auslenkung, erst bei Bedarf gezeichnet. Beim Ausschwingen hebt sich die Matte und kippt nach innen
    const bild = p => bilder[p + MATTE] || (bilder[p + MATTE] = model(260, 220, 130, 130, () => { obj(); const sw = p / 32, kipp = p / 38, heb = p * p / 76, zt = t => 60 - 38 * 4 * t * (1 - t) * (.92 + .08 * Math.sin(t * 3.14)) + heb * 4 * t * (1 - t), yy = t => (t - .5) * (y1 - y0 - .3), setz = (X, t, z, c) => put(Math.floor((X - yy(t)) * 32), Math.round((X + yy(t)) * 16 - z), Math.round(48 * (X + yy(t)) + z), c, 9);
      for (let i = 0; i <= 330; i++) { const t = i / 330, am = 4 * t * (1 - t); if (t < .15 || t > .85) { const e = t < .5 ? .15 : .85, k = Math.abs(t - e) / .15; if (i % 2) continue; for (let q = -3; q <= 3; q++) setz(q / 3 * .38 * (1 - k) + sw * am, t, zt(t) + q * 5 * (1 - k) * kipp, q % 2 ? 0xe9dcc0 : 0x8f7a55); continue; }
        for (let q = -26; q <= 26; q++) { const b = q / 26, w = .43 - .06 * Math.cos((t - .5) * 6), fr = Math.abs(q) > 24, c = fr ? (i & 3 ? 0xf3e2b8 : 0xb79f72) : STR[Math.floor((t - .15) / .7 * 24) % 6]; setz(b * w + sw * am, t, zt(t) + b * b * 11 - 2 + b * w * 39 * kipp * am, mul(c, b < -.3 ? .8 : b > .55 ? 1.12 : (i % 14) < 1 ? .86 : 1)); } }
      obj(); const t = .26, am = 4 * t * (1 - t), so = sw * am; box(-.24 + so, yy(t) - .17, zt(t) + 1, .24 + so, yy(t) + .17, zt(t) + 7, (u, v, W, H) => u < 1 || v < 1 || u > W - 1 || v > H - 1 ? 0xb9d2dc : 0xeaf3f4, 0xb9d2dc); }));
    PX.resume(PX.id + 24);                                 // so viele Nummern belegten früher die acht fertigen Bilder; das gebackene Bild rechnet damit
    Ding.neu({ id: 'haengematte', x, y: (y0 + y1) / 2, z: 0, bias: -14, bild: T => bild(wiege(T)[2]), name: 'Hängematte', text: 'Gehört allen. Steht so im Protokoll der Genossenschaft, Punkt 7, nach vierzig Minuten Aussprache.' });
    info('Vergessenes Buch', '„Der Graf im Moor“, Seite 112, Eselsohr. Liegt seit drei Sommern hier und wird immer woanders weitergelesen.'); Kit.bookstack(x + .75, 22.0, 0, 2); obj(); lathe(x + .8, 22.5, 0, 9, t => .07 + .02 * t, 0xf0b84a, (dx, dy) => Math.hypot(dx, dy) > .75 ? 0xffdf98 : 0xe88f2a);
  }

  /* ---------- Kleinkram am Ufer ---------- */
  function kleinkram() {
    info('Findlinge', 'Hat die Eiszeit hier vergessen. Auf dem größten trocknet Mira ihre Kräuter.');
    for (const [x, y, r, h] of [[44.0, 16.6, 17, 15], [43.2, 17.0, 10, 8], [51.4, 17.9, 12, 10], [52.6, 24.9, 15, 12], [51.9, 25.6, 9, 7], [40.7, 22.4, 9, 7], [45.4, 27.2, 8, 5], [48.6, 26.9, 13, 9], [49.3, 27.0, 8, 5], [55.9, 16.2, 10, 7], [53.0, 16.4, 9, 6], [41.2, 26.1, 9, 6]]) fels(x, y, hoeheBei(x, y), r, h);
    info('Bachsteine', 'Der Moorbach hat sie rund gemacht. Er hatte es nicht eilig.'); for (const [x, y, r, h] of [[60.4, 12.0, 8, 6], [61.4, 13.0, 12, 9], [62.2, 11.0, 7, 5], [63.2, 11.9, 9, 6], [64.6, 11.5, 14, 11], [65.1, 9.8, 8, 6], [68.2, 11.0, 13, 9], [69.0, 10.8, 8, 5], [69.8, 8.6, 10, 8], [71.4, 9.4, 9, 6]]) fels(x, y, hoeheBei(x, y), r, h);
    for (const [x, y, r] of [[61.6, 12.15, 4], [64.3, 10.65, 5], [64.55, 10.8, 3], [68.6, 10.05, 4], [70.4, 9.2, 5]]) fels(x, y, BZ, r, r * .8, { blockt: 0 });
    for (let n = 0; n < 90; n++) { const a = n / 90 * 6.283 + hash(n, 3), k = 1.0 + hash(n, 4) * .13, x = O.x + Math.cos(a) * O.rx * k, y = O.y + Math.sin(a) * O.ry * k, d = tief(x, y); if (d < -.25 || d > .5 || x < 45.9 && y > 23 && y < 25) continue; fels(x, y, hoeheBei(x, y), 3 + hash(n, 5) * 4, 2 + hash(n, 6) * 3, { moos: n % 3 ? 0 : 1 }); }
    // Trittsteine in der Furt, Steine an der Kaskade
    info('Trittsteine', 'Fünf Stück. Der dritte wackelt, das weiß jeder, und trotzdem.'); [-.72, -.36, 0, .36, .72].forEach((k, i) => flach(FURT[0] + k * .75, FURT[1] + k * 1.2, i === 2 ? .5 : -.5, 10 + (i % 2 ? 0 : 1), [0xa8a498, 0x9a9a94, 0xb3aa98][i % 3]));
    info('Der kleine Überlauf', 'Hier fällt der Moorbach vier Zentimeter tief. Juri nennt es den Wasserfall.'); for (const [x, y, r, h] of [[52.4, 17.5, 8, 7], [53.5, 18.2, 9, 7], [52.75, 17.8, 5, 3], [53.1, 18.0, 4, 3]]) fels(x, y, WZ + 1, r, h, { blockt: 0 });
    // Flaschenpost
    info('Flaschenpost', 'Auf dem Zettel steht: „Wer das liest, ist nah dran. Klub Lichtung Süd.“ Weiter kam die Post nicht.'); obj(); { const [X, Y] = S2(46.8, 26.2, WZ + 1); ['..........##..', '.#########gg#.', '#gwwgppppgggk#', '#ggggpyypgggk#', '.#########gg#.', '..........##..'].forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = { '#': 0x1f4a3c, g: 0x5fae8a, w: 0xd8f4e4, p: 0xf0e2b8, y: 0xc9a86a, k: 0xb5824a }[r[i]]; if (c !== undefined) put(X + i - 7, Y + j - 3, 3 * Y + 4 * WZ + 14, c, 9); } }); }
    info('Treibholz', 'Lag schon da, als der Teich noch Weiher hieß.'); obj(); { const [X, Y] = S2(50.9, 25.3, -5); for (let i = 0; i < 46; i++) { const r = 4 - i / 18, b = Y - i * .34 + Math.sin(i / 7) * 2; for (let k = -r; k <= r; k++) put(X - 20 + i, Math.round(b + k), 3 * Y + 6, k < -r * .3 ? 0xcdbb9c : k > r * .4 ? 0x7d6a50 : hash(i >> 2, k | 0) < .2 ? 0x8f7a5c : 0xad997a, 4); } for (let i = 0; i < 12; i++) { put(X + 4 + i, Y - 8 - i, 3 * Y + 8, 0xbda988, 9); put(X + 5 + i, Y - 8 - i, 3 * Y + 8, 0x7d6a50, 9); } }
    info('Stockschwämmchen', 'Mira sagt: essbar. Mira sagt auch: sicher ist nur, wer sie fragt.'); obj(); lathe(41.5, 17.4, 0, 15, t => .27 - t * .05, dx => (Math.floor((dx + 1) * 6) & 1) ? 0x7a5a3e : 0x67492f, (dx, dy) => { const q = Math.hypot(dx, dy); return (q * 9 | 0) & 1 ? 0xc79c66 : 0xdab37c; }); obj(); for (const [a, b, z, r] of [[.1, .24, 0, .09], [.22, .18, 0, .07], [.02, .3, 0, .06], [.26, .05, 4, .06], [-.05, .05, 15, .06]]) { lathe(41.5 + a, 17.4 + b, z, 6, .025, 0xf0e2c4); lathe(41.5 + a, 17.4 + b, z + 5, 5, t => r * 1.2 * Math.sqrt(1 - t * .95), (dx, t) => t < .3 ? 0xb5672c : 0xd98a3e); } Kit.block(41.2, 17.1, 41.8, 17.7);
    // Fußspuren vom Reiher im Schlamm, Muscheln
    obj(NOLINE | FLOOR); info('Spuren im Schlamm', 'Drei Zehen vorn, eine hinten: der Reiher. Daneben Größe 46: Piet.'); obj(NOLINE | FLOOR); for (let n = 0; n < 9; n++) { const y = 17.6 + n * .16; let x = 43.6 - n * .3; while (tief(x, y) < .2 + (n & 1) * .13) x -= .03; const [X, Y] = S2(x, y, hoeheBei(x, y)); for (const [i, j] of [[0, 0], [-1, -1], [-2, -2], [0, -1], [0, -2], [1, -1], [2, -2], [0, 1]]) put(X + i, Y + j, 3 * Y + 12, 0x4a3726, 9); }
    info('Teichmuschel', 'Filtert vierzig Liter am Tag und verlangt nichts dafür.'); obj(NOLINE); for (const [x, y] of [[45.0, 26.7], [47.9, 26.6], [42.9, 26.7]]) { const [X, Y] = S2(x, y, hoeheBei(x, y)); ['.###.', '#wpp#', '#pwp#', '.###.'].forEach((r, j) => { for (let i = 0; i < 5; i++) { const c = { '#': 0x4a4438, w: 0xf4eee0, p: 0xc9bfd0 }[r[i]]; if (c) put(X + i, Y + j - 3, 3 * Y + 16, c, 9); } }); }
    // Blumen und Gräser am Ufer: Sumpfdotterblumen, Vergissmeinnicht, Blutweiderich
    info('Uferblumen', 'Vergissmeinnicht, Blutweiderich, Sumpfdotterblumen. Tildes Bienen kommen dreimal täglich.');
    for (let n = 0; n < 74; n++) { const a = hash(n, 21) * 6.283, k = 1.09 + hash(n, 22) * .12, x = O.x + Math.cos(a) * O.rx * k, y = O.y + Math.sin(a) * O.ry * k, d = tief(x, y); if (d < .3 || d > .68 || x < 46 && y > 22.8 && y < 25.2 || strecke(x, y) >= 0) continue; const [X, Y] = S2(x, y, hoeheBei(x, y)), art = n % 4, D = Math.round(3 * Y + 4 * hoeheBei(x, y)); obj(NOLINE | (art === 3 ? LAUB : 0));
      for (let g = 0; g < 9; g++) { const w = -1.57 + (g / 8 - .5) * 2.2, L = 5 + hash(n, g) * (art === 3 ? 12 : 6); for (let i = 0; i < L; i++) put(Math.round(X + Math.cos(w) * i), Math.round(Y + Math.sin(w) * i), D + i + 2, mul([0x5f9a3e, 0x79ae48, 0x4a8238][g % 3], .6 + i / L * .6), 9); }
      if (art === 3) for (const o of [-5, 0, 5]) { const h = 24 + hash(n, o + 9) * 10; for (let i = 0; i < h; i++) { put(X + o, Y - i, D + i + 4, 0x5b7a3a, 9); if (i > h * .45) for (let k = -2; k <= 2; k++) if (Math.abs(k) < 2.6 * (1 - (i - h * .45) / h) + .6 && hash(k, i, n) < .85) put(X + o + k, Y - i, D + i + 6, [0xb0509a, 0xd070b8, 0x8a3a80][hash(k, i, 2) * 3 | 0], 9); } }
      else for (let g = 0; g < 7; g++) { const i = (hash(n, g, 7) - .5) * 14 | 0, j = -4 - hash(n, g, 8) * 7 | 0, c = [0xf6c93a, 0x7db4ee, 0xffffff][art]; for (const [p, q] of [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 0], [0, -1]]) put(X + i + p, Y + j + q, D + 14, p < 0 || q < 0 ? mix(c, 0xffffff, .4) : c, 9); put(X + i, Y + j, D + 15, art ? 0xf2c23a : 0xd98a1e, 9); put(X + i + 1, Y + j + 2, D + 13, mul(c, .5), 9); } }
    info(null);
  }
  // Entenhaus auf Pfählen und Messboje
  function entenhaus() {
    const x = 47.8, y = 20.2; info('Entenhaus Nr. 7', 'Nummer 1 bis 6 gibt es nicht. Hanne hat die Hausnummer vergeben, damit die Post ankommt.');
    for (const [a, b] of [[-.36, -.3], [.36, -.3], [-.36, .3], [.36, .3]]) pfahl(x + a, y + b, 3); obj(); box(x - .52, y - .44, 2, x + .78, y + .44, 5, Kit.planks([0xb58a5a, 0xa67c4e], 6, 60), 0x7a5a3c); obj(); box(x - .42, y - .34, 5, x + .42, y + .34, 21, 0xc9533f, Kit.vplank(0xc9533f, 5), (u, v, W, H) => Math.hypot(u - W / 2, Math.max(0, v - 6)) < 5.5 ? (Math.hypot(u - W / 2, Math.max(0, v - 6)) > 4.5 ? 0xf3e6cc : 0x2a1a18) : (u | 0) % 5 === 0 ? 0xa03f30 : 0xc9533f);
    sideX(y - .34, y + .34, x + .42, 21, 21 + .34 * 30, (u, v, W, H) => v > (1 - Math.abs(u - W / 2) / (W / 2)) * H ? -1 : 0xc9533f); obj(NOLINE); const sieben = PX.text('7'); for (let v = -1; v < 6; v++) for (let u = -1; u < 4; u++) { const X = x + .1 + u / 32, Y = y + .35; put(Math.floor((X - Y) * 32), Math.round((X + Y) * 16 - 16 + v), Math.round(48 * (X + Y) + 16) + 4, sieben(u, v) ? 0x2a1a18 : 0xfff6de, 10); }
    obj(); const D = (u, v) => ((v / 4 | 0) + (u / 6 | 0)) & 1 ? 0x4a5a66 : 0x586a76; PX.slope(x - .52, y, x + .56, y + .46, 21 + .34 * 30 + y * 30 + 2, 0, -30, D); PX.slope(x - .52, y - .46, x + .56, y, 21 + .34 * 30 - y * 30 + 2, 0, 30, D); obj(); box(x - .54, y - .05, 32, x + .58, y + .05, 34, 0x6d808c); ringe.push([x, y + .35, 12]);
  }
  function boje() {
    const s = [0, 1].map(an => model(40, 60, 20, 44, () => { obj(); lathe(0, 0, 0, 8, t => .2 + .06 * Math.sin(t * 3.14), (dx, t) => Math.abs(t - .5) < .16 ? 0xf6f0e0 : 0xf0b52e, 0xf7cf5e); obj(); lathe(0, 0, 8, 12, .035, 0x4a5560); obj(); box(-.13, -.13, 15, .13, .13, 17, 0x24406a, 0x3a5f94); obj(an ? GLOW : 0); lathe(0, 0, 20, 4, .055, an ? 0xff7a50 : 0x8a3a2c, an ? 0xffd0a0 : 0xa04a38); }));
    const kipp = {}, neige = (a, p) => kipp[a * 20 + p] || (kipp[a * 20 + p] = scheren(s[a], null, h => p * Math.max(0, h) / 22));
    Ding.neu({ id: 'boje', x: 49.6, y: 21.0, z: () => WZ + 1 + Math.sin(Bild.P.zeit * 1.1 + 2) * (.8 + Bild.T.w.wind * 2), bild: T => { const t = Bild.P.zeit; return neige(t % 2.4 < .25 ? 1 : 0, klemm(Math.round(Math.sin(t * 1.45) * (1.3 + T.w.wind * 2.6) + Math.sin(t * .9 + 1) * .8), -4, 4)); }, name: 'Messboje', text: T => `Wassertemperatur ${(19.4 + 2.2 * Math.sin((T.min - 640) / 1440 * 6.283) + (T.tag === 5 && T.min > 1200 ? -1.3 : 0)).toFixed(1).replace('.', ',')} Grad. Hain veröffentlicht sie stündlich, Mira steckt lieber den Zeh hinein.` }); ringe.push([49.6, 21.0, 6]);
  }

  /* ---------- Frösche ---------- */
  const FROSCH = { sitz: ['...oo..oo...', '..oGwo.Gwo..', '..oGkGGGko..', '.oGGGGGGGGo.', 'oGgGGllGGgGo', 'oGgGllllGgGo', 'ogGoollooGgo', '.oo.o..o.oo.'], quak: ['...oo..oo...', '..oGwo.Gwo..', '..oGkGGGko..', '.oGGGGGGGGo.', 'ollGGGGGGllo', 'ollllGGllllo', 'ogllollollgo', '.oo.o..o.oo.'], blinz: ['............', '..ooo..ooo..', '..oGGGGGGo..', '.oGGGGGGGGo.', 'oGgGGllGGgGo', 'oGgGllllGgGo', 'ogGoollooGgo', '.oo.o..o.oo.'],
    ab: ['....ooo.oo..', '..ooGwoGwo..', '.oGGGkGGko..', 'oGGGGGGGGo..', 'oGgGllllo...', 'ogo.oGo.oo..', 'oGo..oo.....', 'oo..........'], flug: ['......ooooo.', '...ooGGwGwo.', '.ooGGGGkGko.', 'oGgGGGllloo.', 'ogGGlllooGo.', 'ogoooo...oo.', 'oGo.........', 'oo..........'] };
  const huepfer = [];
  function froesche() {
    const gr = blaetter.filter(b => b.r > 9.2), F = [[0x6fbf3f, 0x4c9432], [0x8ab83c, 0x62902c], [0x5aa850, 0x3c7f3c]], bild = F.map(([G, g]) => { const l = {}; for (const k in FROSCH) for (const m of [0, 1]) l[k + m] = model(16, 14, 8, 11, () => { obj(NOLINE); sprite(0, 0, 0, m ? FROSCH[k].map(r => [...r].reverse().join('')) : FROSCH[k], { o: 0x1d3318, G, g, l: 0xe8f0b0, w: 0xfff6d0, k: 0x18180f }); }); return l; });
    const nutz = new Set(); let n = 0; for (const b of gr) { if (nutz.has(b.n) || n > 5) continue; const c = gr.filter(o => o !== b && !nutz.has(o.n)).sort((p, q) => Math.hypot(p.x - b.x, p.y - b.y) - Math.hypot(q.x - b.x, q.y - b.y))[0]; if (!c || Math.hypot(c.x - b.x, c.y - b.y) > 2) continue; nutz.add(b.n); nutz.add(c.n); const i = n++, per = 13 + i * 3.7, lage = () => { const z = Bild.P.zeit + i * 5.3, r = Math.floor(z / per), t = z - r * per, hin = r & 1, k = klemm(t / .55), A = hin ? b : c, B = hin ? c : b; return { t, k, x: A.x + (B.x - A.x) * k, y: A.y + (B.y - A.y) * k, h: Math.sin(k * 3.1416) * 17, m: (B.x - B.y) < (A.x - A.y) ? 1 : 0 }; }; huepfer.push(lage);
      Ding.neu({ id: 'frosch' + i, x: () => lage().x, y: () => lage().y, z: () => WZ + 2 + lage().h, bias: 14, name: ['Frosch Anton', 'Frosch Frau Doktor', 'Frosch Nummer drei', 'Laubfrosch Kermes', 'Der Dicke', 'Frosch ohne Namen'][i], text: ['Sitzt immer links. Politisch bedeutungslos, sagt Hanne.', 'Quakt nur, wenn jemand anderes dran ist.', 'Lotte hat ihn vernommen. Er schweigt.', 'Sagt gegen Abend das Wetter voraus. Bernd hört heimlich hin.', 'Hat sein Seerosenblatt schon zweimal wechseln müssen.', 'Wartet auf eine Fliege oder auf eine Prinzessin, je nachdem.'][i],
        bild: T => { const q = lage(); if (q.t < .55) return bild[i % 3][(q.k < .22 || q.k > .85 ? 'ab' : 'flug') + q.m]; const u = (Bild.P.zeit * 1.4 + i * 2.1) % 9, laut = T.min > 1150 || T.w.regen > .1; return bild[i % 3][(laut ? u % 1.5 < .55 && u < 6 : u < .4 || u > 1 && u < 1.4) ? 'quak' + q.m : u > 7.6 && u < 7.9 ? 'blinz' + q.m : 'sitz' + q.m]; } }); }
  }

  /* ---------- Wege ---------- */
  function wege() {
    const N = Orte.NETZ, nass = (x, y) => { if (tief(x, y) >= .12) return false; if (x > SX0 - .4 && x < SX1 && y > SY0 - .1 && y < SY1 + .1) return false; const u = x - FURT[0], v = y - FURT[1]; return !(Math.abs(u * .85 - v * .53) < .55 && Math.abs(u * .53 + v * .85) < 1.6); };
    for (let j = 0; j < N.n; j++) { const y = N.y0 + (j + .5) * N.c; let a = -99; for (let i = 0; i <= N.n; i++) { const x = N.x0 + (i + .5) * N.c, w = i < N.n && nass(x, y); if (w && a < -90) a = x; if (!w && a > -90) { Kit.block(a - .1, y - .1, x - N.c + .1, y + .1); a = -99; } } }
    const l = []; for (let k = 0; k <= 40; k++) { const a = -.35 + k / 40 * 5.6; let r = 1; while (teichSd(O.x + Math.cos(a) * O.rx * r, O.y + Math.sin(a) * O.ry * r) < .85) r += .02; l.push([O.x + Math.cos(a) * O.rx * r, O.y + Math.sin(a) * O.ry * r]); } l.push([53.3, 15.4], FURT, [54.7, 17.8], l[0]); Weg.pfad(l, .42);
    for (const [x, y] of [[42.4, SY1 + .1], [43.9, SY1 + .1], [45.55, SY1 + .1], [43.9, SY0 - .1], [45.55, SY0 - .1]]) ringe.push([x, y, 5]);
  }
  function* bauen() {
    karte(); info('Der Lindmoorer Teich', 'Vier Meter tief, sagt die Genossenschaft. Sieben, sagt Piet. Der Kaiser sagt nichts.'); graben(); versunken(); yield; info(null); seerosen(); kleinkram(); yield; steg(); angelplatz(); entenhaus(); yield;
    birke(...B1, 118, 0); birke(...B2, 104, 1); info(null); yield; schilf(); yield; boot(); boje(); haengematte(); froesche(); wege(); info(null);
  }
  return { bauen, tief, nah, strecke, lauf, WZ, BZ, KASKADE, ringe, lichter, halme, huepfer, S2, wiege };
})();

/* ---------- Bewegte Wasseroberfläche ----------
   Je sichtbarem Wasserpixel: Spiegelbild des Ufers (live beleuchtet aus Licht.lit), Himmelsfarbe, Wellen, Glitzern, Mondspur.
   Darüber Ringe von Regen, Fischen, Fröschen, der Schatten des Kaisers und der Lauf des Bachs. */
const Wasser = (() => {
  const { W, H, OX, OY } = Orte, klemm = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, hash = PX.hash, WZ = Teich.WZ;
  const SN = new Float32Array(1024); for (let i = 0; i < 1024; i++) SN[i] = Math.sin(i / 1024 * 6.28318);
  let wc, wa, runde = 0, zeilen = [], px, py, pd, pr, pq, pu, ps, tiefe = [], gischt = [], y0 = 0;
  function init(G) {
    const { id, dep, col } = G.t, fl = PX.flags, l = [], an = Teich.S2, spiegel = new Int32Array(W * H);
    // Spiegelbild: jeder Pixel über dem Boden wirft sein Bild um die Höhe über dem Wasser nach unten
    const X0 = 1560, Y0 = 900; for (let y = Y0; y < H; y++) for (let x = X0; x < W; x++) { const i = y * W + x; if (!id[i] || fl[id[i]] & (PX.WASSER | PX.IN)) continue; const sy = y - OY + .5, S = (dep[i] + sy) / 64, z = 16 * S - sy; if (z < -3 || z > 260) continue; const Y = Math.round(16 * S + z - 2 * WZ + OY); if (Y >= H || Y <= y) continue; for (let k = 0; k < 2; k++) { const j = (Y + k) * W + x; if (j < W * H && id[j] && fl[id[j]] & PX.WASSER) { const alt = spiegel[j]; if (alt <= 0 || dep[alt] < dep[i]) spiegel[j] = i; } } }
    // Schilf ist beweglich und fehlt im Standbild: eigene Farbe als negative Zahl
    for (const h of Teich.halme) { const [bx, by] = an(h.x, h.y, h.z), s = h.s; for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const c = s.col[j * s.w + i]; if (c < 0) continue; const X = bx + OX - s.ax + i, Y = by + OY + (s.ay - j) + 2; if (X < 0 || X >= W || Y < 0 || Y >= H) continue; const q = Y * W + X; if (id[q] && fl[id[q]] & PX.WASSER) spiegel[q] = -c - 1; } }
    zeilen = new Int32Array(H + 1); for (let y = 0; y < H; y++) { zeilen[y] = l.length; if (y >= Y0) for (let x = X0; x < W; x++) { const i = y * W + x; if (id[i] && fl[id[i]] & PX.WASSER) l.push(i); } } zeilen[H] = l.length;
    const n = l.length; wc = new Uint32Array(n); wa = new Uint8Array(n); px = new Int16Array(n); py = new Int16Array(n); pd = new Int16Array(n); pr = new Int32Array(n); pq = new Float32Array(n); pu = new Float32Array(n); ps = new Float32Array(n);
    l.forEach((i, k) => { const x = i % W, y = i / W | 0, sy = y - OY + .5, S = (dep[i] + sy) / 64, D = (x - OX + .5) / 32, u = (S + D) / 2, v = (S - D) / 2; px[k] = x; py[k] = y; pd[k] = dep[i] + 1; pr[k] = spiegel[i]; pq[k] = Teich.tief(u, v); ps[k] = Teich.strecke(u, v); pu[k] = klemm((y - 1290) / 260); if (pq[k] < -1.6 && ps[k] < 0) tiefe.push(k); if (ps[k] >= 0 && Math.abs(ps[k] - Teich.KASKADE - .3) < .16) gischt.push(k); });
  }
  // flache Ellipse als Ring auf dem Wasser
  function ring(P, X, Y, r, c, a) { const n = Math.max(8, r * 4 | 0); for (let i = 0; i < n; i++) { const w = i / n * 6.283; P.dot(Math.round(X + Math.cos(w) * r), Math.round(Y + Math.sin(w) * r * .5), 3 * (Y + Math.sin(w) * r * .5 - OY) + 4 * WZ + 6, c, a); } }
  const FISCH = ['....ss......', 't.ssgggss...', 'ttggwwgggkg.', '.tgwwwwwggo.', 't..oowwoo...', '.....o......'], FP = { s: 0x4f7a78, g: 0x86b0a4, w: 0xe8f2e4, k: 0x14202a, t: 0x5a8a80, o: 0xe08a4a };
  function zeichnen(T, P) {
    const b = P.blick; if (!px || b.x + b.w < 1700 || b.y + b.h < 1180 || b.y > 1720) return; const t = P.zeit, w = T.w, L = Licht.T, lit = Licht.lit, ya = Math.max(0, b.y), ye = Math.min(H, b.y + b.h), xa = b.x, xe = b.x + b.w, wind = w.wind, N = 1024 / 6.28318;
    const [ho, hm, hu] = L.him.map(c => c.map(v => v * 255)), sonne = L.son[0], nacht = L.nacht, tag = klemm(L.amb[1] + L.son[1] * .5), sp = [L.amb[0] + L.son[0] * .6, L.amb[1] + L.son[1] * .6, L.amb[2] + L.son[2] * .6], himA = (.20 + .12 * nacht + w.nebel * .12) * (1 + w.wolken * .2), mond = nacht * (1 - w.wolken) * (1 - w.nebel * .7), tief = L.min > 1080 || L.min < 460 ? 1 : 0;
    const lauf = Wetter.lauf, t1 = (t * .9 + lauf) * N, t2 = (t * .6 + lauf * .8) * N, b1 = (t * .3 + lauf * 1.6) * N, boe = .1 + wind * .75, t3 = t * .35 * N, rau = 1.52 - wind * .55, kamm = Math.round(hu[0] * .7 + 70 * tag) , glitz = sonne * (tief ? 1.5 : .9) * (1 - w.wolken * .8);
    const kr = klemm(hu[0] * .75 + 50 * tag, 0, 255), kg = klemm(hu[1] * .75 + 55 * tag, 0, 255), kb = klemm(hu[2] * .75 + 60 * tag, 0, 255), KC = kr << 16 | kg << 8 | kb;
    // Jeder Wasserpunkt merkt sich Farbe und Deckkraft. Auf langsamen Geräten wird je Bild nur jede zweite Zeile neu gerechnet
    const buf = P.buf, zb = P.zb, bw = b.w, ya0 = b.y, halb = Bild.lahm; runde++;
    let kr2 = rau, feld = -1; for (let y = ya; y < ye; y++) { const frisch = !halb || y + runde & 1, o = (y - ya0) * bw - xa; for (let k = zeilen[y], e = zeilen[y + 1]; k < e; k++) {
      const x = px[k]; if (x < xa || x >= xe) continue; const ziel = o + x; if (pd[k] < zb[ziel]) continue; if (frisch) { let C = 0, A = 0; punkt: { const s = ps[k];
      if (s >= 0) {                                       // Bach: Schlieren laufen mit der Strömung, Schaum an der Kaskade
        const fall = s - Teich.KASKADE, q = SN[(s * 230 - t * 620 + pq[k] * 1700) & 1023] + SN[(s * 410 - t * 900 - pq[k] * 2900) & 1023] * .8; if (fall > -.1 && fall < .55) { if (q > -.5) { C = KC; A = fall < .3 ? .62 + q * .15 : .3 + q * .15; } } else if (q > .85) { C = KC; A = q > 1.35 ? .72 : .4; } else if (q < -1) { C = 0x1c4a52; A = q < -1.4 ? .34 : .2; } break punkt; }
      const v = SN[(x * 13 + y * 41 + t1 + 260 * SN[(x * 5 - y * 9 - t3) & 1023]) & 1023] + SN[(-x * 9 + y * 67 - t2 + 190 * SN[(x * 11 + t2 * .5) & 1023]) & 1023];
      if (x >> 3 !== feld) { feld = x >> 3; const g = SN[(x * 2 + y * 5 - b1) & 1023] + SN[(x * 3 - y * 4 - b1 * .7) & 1023] * .6 - .55; kr2 = g > 0 ? rau - boe * g : rau; }      // Katzenpfoten: Böen rauen das Wasser fleckweise auf und ziehen darüber
      if (v > kr2) { const g = glitz > .1 && hash(x >> 1, y, t * 5 | 0) < .16 * glitz; C = g ? 0xfffbe6 : KC; A = g ? .95 : .42; break punkt; }
      let r, g, bl, a; const q = pr[k], kante = pq[k] > -.1;
      if (kante) { const f = SN[(x * 23 + y * 31 + t * 260) & 1023]; if (f > .2) { { C = KC; A = .3 + f * .2; } break punkt; } }
      if (q > 0) { let i = q + (v * 1.6 | 0); const c = lit[i] || lit[q]; if (c) { r = c & 255; g = c >> 8 & 255; bl = c >> 16 & 255; a = .5 - .12 * pu[k]; } else { r = hu[0]; g = hu[1]; bl = hu[2]; a = himA; } }
      else if (q < 0) { if (v > .95) break punkt; const c = -q - 1; r = (c >> 16 & 255) * sp[0]; g = (c >> 8 & 255) * sp[1]; bl = (c & 255) * sp[2]; a = .46; }
      else { const u = pu[k]; r = hu[0] + (hm[0] - hu[0]) * u; g = hu[1] + (hm[1] - hu[1]) * u; bl = hu[2] + (hm[2] - hu[2]) * u; a = himA * (1.25 - u * .4); }
      if (v < -rau) { r *= .5; g *= .6; bl *= .7; } else if (v > kr2 - .42) { r = r * 1.1 + 12 * tag; g = g * 1.1 + 14 * tag; bl = bl * 1.1 + 14 * tag; a += .1; } else if (v < -rau + .4) { r *= .8; g *= .84; bl *= .9; }
      if (mond > .1 && q === 0) { const dx = Math.abs(x - 2110 + SN[(y * 60 + t2) & 1023] * 6), br = 9 + (y - 1300) * .11 + SN[(y * 170 + t1) & 1023] * 5; if (dx < br && SN[(y * 128 + x * 5 - t * 190) & 1023] > .1 + .7 * dx / br + .25 * SN[(x * 37 + y * 90) & 1023]) { r = 235; g = 240; bl = 255; a = .52 * mond; } }
      C = (r > 255 ? 255 : r) << 16 | (g > 255 ? 255 : g) << 8 | (bl > 255 ? 255 : bl); A = a;
      } wc[k] = C; wa[k] = A * 255; }
      const a = wa[k]; if (!a) continue; const c = wc[k], q = buf[ziel], n = 255 - a; buf[ziel] = 0xff000000 | ((q >> 16 & 255) * n + (c & 255) * a) / 255 << 16 | ((q >> 8 & 255) * n + (c >> 8 & 255) * a) / 255 << 8 | ((q & 255) * n + (c >> 16 & 255) * a) / 255;
    } }
    if (!tiefe.length) return;
    // Sonnenglitzer: kleine Sterne, die auf den Wellen aufblitzen und vergehen
    if (glitz > .15) for (let i = 0, n = 46 * Math.min(1.3, glitz) * (.6 + wind); i < n; i++) { const z = t * (1.1 + hash(i, 91) * .8) + hash(i, 92) * 5, c = Math.floor(z), f = z - c, k = hash(i, c, 93) * px.length | 0, X = px[k], Y = py[k]; if (f > .55 || ps[k] >= 0 || pq[k] > -.2 || X < xa || X >= xe || Y < ya || Y >= ye) continue; const a = Math.sin(f / .55 * 3.1416), d = pd[k] + 3; P.dot(X, Y, d, 0xffffff, a); if (a > .45) for (const [u, v] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) P.dot(X + u, Y + v, d, 0xfff6d2, a * .7); if (a > .85) for (const u of [-2, 2]) P.dot(X + u, Y, d, 0xfff6d2, .5); }
    // Gischt an der Kaskade: Tropfen springen hoch und fallen in den Bach zurück
    if (gischt.length) for (let i = 0; i < 26; i++) { const z = t * (1.5 + hash(i, 94) * .7) + hash(i, 95) * 3, c = Math.floor(z), f = z - c, k = gischt[hash(i, c, 96) * gischt.length | 0], h = (5 + hash(i, c, 97) * 9) * 4 * f * (1 - f), X = px[k] + (hash(i, c, 98) - .5) * 14 * f, Y = py[k] - h; P.dot(X, Y, pd[k] + 4 * h + 6, KC, .95 - f * .4); if (i & 1) P.dot(X, Y - 1, pd[k] + 4 * h + 6, KC, .4); }
    // Blätter treiben den Bach herunter, drehen sich, ruckeln über die Kaskade und verlieren sich im Teich
    for (let i = 0; i < 9; i++) { const n = Teich.lauf(0)[2], q = ((t * (.34 + .05 * hash(i, 201)) + i * n / 9 + hash(i, 202)) % n + n) % n, [x, y, , z] = Teich.lauf(q), seit = Math.sin(q * 1.7 + i * 2) * .2, [X, Y] = Teich.S2(x + seit * .45, y + seit, z), sx = X + OX, sy = Y + OY; if (sx < xa - 4 || sx > xe + 4 || sy < ya - 4 || sy > ye + 4) continue; const a = klemm(q * 2) * klemm((n - q) * 1.4), c = PX.mul([0xe0b83c, 0xc9763a, 0x9fb04a, 0xd8d070][i & 3], klemm(tag + .12)), w = q * 2.1 + i, cx = Math.cos(w), cy = Math.sin(w) * .5, d = 3 * Y + 4 * WZ + 26; for (let k = -2; k <= 2; k++) { P.dot(sx + cx * k, sy + cy * k, d, c, a); if (Math.abs(k) < 2) P.dot(sx + cx * k, sy + cy * k + 1, d, PX.mul(c, .72), a); } }
    // Laternenlicht tanzt als Streifen auf dem Wasser
    const la = Licht.helligkeit('laterne'); if (la > .1) for (const [X, Y] of Teich.lichter) for (let j = 0; j < 46; j += 2) { const br = (3 + SN[(j * 90 + t * 420) & 1023] * 3) * (1 - j / 60), sx = X + OX + SN[(j * 60 - t * 300) & 1023] * 2.5, sy = Y + OY + 8 + j; for (let i = -br | 0; i <= br; i++) P.dot(sx + i, sy, 3 * (sy - OY) + 4 * WZ + 2, 0xffc46a, la * (.75 - j / 70)); }
    // Ringe um Pfähle und Boot
    const dkl = PX.mix(0x203848, KC, .8); for (const [x, y, r] of Teich.ringe) { const [X, Y] = Teich.S2(x, y); for (let i = 0; i < 2; i++) { const f = (t * .28 + i * .5 + x * .37) % 1; ring(P, X + OX, Y + OY, r + f * 11, dkl, (1 - f) * .42); } }
    // Fischschatten: ein Schwarm Rotaugen und der Kaiser
    for (let f = 0; f < 9; f++) {
      const g = f > 7, o = g ? 1.3 : 0, wo = q => [46.9 + Math.sin(q * 1.3 + o) * 3 + (g ? 0 : hash(f, 1) * .9), 22.2 + Math.sin(q * 1.9 + o * 2) * 1.9 + (g ? 0 : hash(f, 2) * .9)], q = g ? t * .11 : t * .16 + f * .06 + hash(f, 3) * .1, A = wo(q), B = wo(q + .02), [X, Y] = Teich.S2(A[0], A[1]), ex = ((B[0] - B[1]) - (A[0] - A[1])), ey = ((B[0] + B[1]) - (A[0] + A[1])), n = Math.hypot(ex, ey) || 1, dx = ex / n, dy = ey / n, len = g ? 74 : 13, dick = g ? 7.5 : 2, R = len;
      if (X + OX + R < xa || X + OX - R > xe || Y + OY + R < ya || Y + OY - R > ye) continue;
      for (let j = -R / 2 | 0; j <= R / 2; j++) for (let i = -R; i <= R; i++) { const u = -(i * dx + j * 2 * dy) / len + .3; if (u < 0 || u > 1) continue; const v = -i * dy + j * 2 * dx - Math.sin(t * (g ? 3.2 : 8) - u * 4.5) * u * u * (g ? 9 : 3), br = u > .84 ? (u - .84) * dick * 6.5 + .8 : Math.pow(Math.sin(Math.min(1, u * 1.1 + .1) * 3.0), .7) * dick * (1.05 - u * .55) + (g && u > .28 && u < .34 ? 4 : 0) + .6; if (Math.abs(v) > br) continue; P.dot(X + OX + i, Y + OY + j, 3 * (Y + j) + 4 * WZ + 4, g && Math.abs(v) < br * .3 && u < .8 ? 0x2f5a58 : 0x0c2434, g ? .5 : .42); }
    }
    // springende Fische: je Zeitfenster einer
    const FEN = 17, fz = Math.floor(t / FEN), ft = t - fz * FEN; if (T.w.regen < .5) { const k = tiefe[hash(fz, 77) * tiefe.length | 0], X = px[k], Y = py[k], m = hash(fz, 78) < .5 ? -1 : 1, x2 = X + m * 34; if (ft < .75) { const f = ft / .75, h = Math.sin(f * 3.1416) * 24, cx = X + (x2 - X) * f, a = (f - .5) * 2; FISCH.forEach((z, j) => { for (let i = 0; i < 12; i++) { const c = FP[z[i]]; if (c === undefined) continue; const u = (i - 6), v = j - 3 + u * a * .9; P.dot(Math.round(cx + u * m), Math.round(Y - h + v), 3 * (Y - OY) + 4 * (WZ + h) + 20, PX.mul(c, tag), 1); } }); } for (const [d, xx] of [[ft, X], [ft - .72, x2]]) if (d > 0 && d < 2.2) { for (let q = 0; q < 3; q++) { const r = d * 13 - q * 5; if (r > 1) ring(P, xx, Y, r, KC, (1 - d / 2.2) * .75); } if (d < .4) for (let q = 0; q < 9; q++) { const v = (q - 4) * 1.6, h = d * 46 * (1 - d * 2.6) * (.6 + hash(q, fz) * .6); P.dot(xx + v * d * 9, Y - h, 3 * (Y - OY) + 40, KC, .9); } } }
    for (const h of Teich.huepfer) { const q = h(); if (q.t > .5 && q.t < 1.9) { const [X, Y] = Teich.S2(q.x, q.y); ring(P, X + OX, Y + OY, 9 + (q.t - .5) * 11, KC, (1.9 - q.t) * .4); } }
    // Wasserläufer
    if (tag > .5 && w.regen < .1) for (let i = 0; i < 7; i++) { const z = t * .55 + i * 3.1, c = Math.floor(z), f = Math.min(1, (z - c) * 5), k1 = [44.6 + i % 3 * 1.7, 20.4 + (i >> 1) * 1.1], p = n => [k1[0] + (hash(i, n, 5) - .5) * 1.3, k1[1] + (hash(i, n, 6) - .5) * 1.3], A = p(c), B = p(c + 1), [X, Y] = Teich.S2(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f), d = 3 * Y + 4 * WZ + 8; for (const [a, o] of [[0, 0], [1, 0], [-2, -1], [3, -1], [-2, 1], [3, 1]]) P.dot(X + OX + a, Y + OY + o, d + o * 3, a >> 1 === 0 ? 0x1c1a18 : 0x2f3f44, a >> 1 === 0 ? 1 : .7); }
    // Regenringe
    if (w.regen > .03) { const n = w.regen * 190 | 0; for (let i = 0; i < n; i++) { const z = t * 1.7 + hash(i, 1) * 9, c = Math.floor(z), f = z - c, k = hash(i, c, 7) * px.length | 0, X = px[k], Y = py[k]; if (X < xa - 6 || X > xe + 6 || Y < ya - 4 || Y > ye + 4 || ps[k] >= 0) continue; if (f < .16) { P.dot(X, Y - 2, pd[k] + 12, KC, .9); P.dot(X - 1, Y - 1, pd[k] + 9, KC, .6); P.dot(X + 1, Y - 1, pd[k] + 9, KC, .6); } ring(P, X, Y, 1 + f * 6, KC, (1 - f) * .6); } }
  }
  return { init, zeichnen };
})();
