'use strict';
/* Alles Feste auf der Lichtung: Holzplatz, Garten, Feuerstelle, Tafel, Bienen, Hochsitz, Wetterstation, Messknoten,
   Dorfanzeige, Wegweiser, Fuchsbau, Wegelaternen. Was sich im Lauf der Woche ändert, steht in zeitdinge.js. */
const Platz = (() => {
  const { obj, put, top, sideY, sideX, slope, box, lathe, ball, line, leaf, foliage, vine, frond, sprite, rnd, hash, noise, mul, mix, text, info, NOLINE, FLOOR, GLOW, LAUB } = PX, { block, light, halo, planks, vplank, grain, frame } = Kit;
  const HOLZ = 0xb9803f, HELL = 0xd9a865, GRAU = 0x9a8a74, DUNKEL = 0x6e4a2c, EISEN = 0x4a5160, RINDE = 0x6b4a30, SCHNITT = 0xe2b878, STROH = 0xe6c56a, MOOS = 0x6f9a3e, ERDE = 0x5d4029;
  const klemm = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;

  /* ---------- Formen, die px.js nicht hat ---------- */
  // Beliebige gewölbte Fläche: P(u, v) -> [x, y, z] für u, v in 0..1, Farbe tex(u, v, z). Helligkeit folgt der Neigung wie bei box()
  function flaeche(P, nu, nv, tex, o = {}) {
    const e = .004, sh = o.sh || 1;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const u = i / nu, v = j / nv, p = P(u, v), c = typeof tex === 'function' ? tex(u, v, p) : tex; if (c < 0) continue;
      let k = 1; if (!o.flach) { const a = P(Math.min(1, u + e), v), b = P(Math.max(0, u - e), v), q = P(u, Math.min(1, v + e)), r = P(u, Math.max(0, v - e)), ax = a[0] - b[0], ay = a[1] - b[1], az = (a[2] - b[2]) / 39, bx = q[0] - r[0], by = q[1] - r[1], bz = (q[2] - r[2]) / 39; let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const l = Math.hypot(nx, ny, nz) || 1; if (nx + ny + nz * .8 < 0) { nx = -nx; ny = -ny; nz = -nz; } nx /= l; ny /= l; nz /= l; k = .5 + .52 * Math.max(0, nz) + .34 * Math.max(0, ny) + .06 * Math.max(0, nx) - .12 * Math.max(0, -nx); }
      put(Math.floor((p[0] - p[1]) * 32), Math.floor((p[0] + p[1]) * 16 - p[2]), Math.round(48 * (p[0] + p[1]) + p[2]), mul(c, k * sh), o.face || 4);
    }
  }
  const huegel = (x0, y0, x1, y1, h, tex, o) => flaeche((u, v) => { const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * v; return [x, y, h(x, y)]; }, Math.ceil((x1 - x0) * 76), Math.ceil((y1 - y0) * 76), (u, v, p) => p[2] <= .3 ? -1 : tex(p[0], p[1], p[2]), o);
  const rinde = c => (a, t) => { const q = hash(Math.floor(a * 5), Math.floor(t * 2.2 + hash(Math.floor(a * 5), 3) * 3)); return q < .2 ? mul(c, .72) : q > .85 ? mul(c, 1.16) : c; };
  const ringe = (c, r) => (a, b) => { const k = Math.hypot(a, b); return k > 1 ? -1 : k > .86 ? mul(RINDE, .8) : k < .14 ? mul(c, .72) : (k * r | 0) % 2 ? mul(c, .9) : hash((Math.atan2(b, a) * 5) | 0, r) < .12 ? mul(c, .82) : c; };
  // Liegender Stamm entlang x oder y; r in Pixeln
  function stamm(ax, a0, a1, q, z, r, c = RINDE, o = {}) {
    const R = r / 39, tex = o.tex || rinde(c), n = Math.ceil(r * 8.4), m = Math.ceil((a1 - a0) * 38);
    for (let i = 0; i <= m; i++) for (let j = 0; j < n; j++) { const a = a0 + (a1 - a0) * i / m, t = j / n * 6.2832, s = q + Math.cos(t) * R, zz = z + r + Math.sin(t) * r, x = ax === 'x' ? a : s, y = ax === 'x' ? s : a, k = tex(a, t, i / m); if (k < 0) continue; put(Math.floor((x - y) * 32), Math.floor((x + y) * 16 - zz), Math.round(48 * (x + y) + zz), mul(k, .74 + .34 * Math.max(0, Math.sin(t)) + (Math.cos(t) > .3 ? .02 : 0)), 4); }
    const e = o.ende || ringe(SCHNITT, r * .55), f = (u, v, W, H) => e((u - W / 2) / (W / 2), (v - H / 2) / (H / 2));
    ax === 'x' ? sideX(q - R, q + R, a1 + .01, z, z + 2 * r, f, 3, .86) : sideY(q - R, q + R, a1 + .01, z, z + 2 * r, f, 2, .98);
  }
  const balken = (a, b, c, w = 3) => line(...a, ...b, (t, k) => k === 0 ? mul(c, 1.2) : k >= w - 1 && w > 2 ? mul(c, .66) : hash(t * 40 | 0, k) < .1 ? mul(c, .85) : c, 0, w, 8, 1);
  function klotz(x, y, z, r, h, o = {}) { obj(o.f || 0); lathe(x, y, z, h, t => r * (1 + (1 - t) ** 3 * .16), (dx, t, i) => { const q = hash(Math.floor(dx * 9 + 20), Math.floor(i / 7) + (x * 7 | 0)); return q < .24 ? mul(o.c || RINDE, .72) : q > .84 ? mul(o.c || RINDE, 1.18) : o.moos && t > .55 && noise(dx * 4 + x, i / 5) > .55 ? MOOS : o.c || RINDE; }, (dx, dy) => { const c = ringe(o.s || SCHNITT, 9)(dx, dy); return c < 0 ? RINDE : c; }); }
  const stein = (x, y, z, r, c = 0x9b978e, sq = .8) => { obj(); lathe(x, y, z, r * 46 * sq, t => r * Math.sqrt(Math.max(.05, 1 - (t * 1.04) ** 2)), (dx, t, i) => noise(dx * 3 + x * 9, i / 3) > .66 ? mul(c, .84) : hash(dx * 9 | 0, i, x * 9 | 0) < .07 ? mul(c, 1.14) : c, mul(c, 1.12)); };
  const BL = [['.ooo.', 'ohcco', 'ocyco', 'occdo', '.ooo.'], ['.o.o.', 'ohoco', 'oyyyo', 'ocodo', '.o.o.'], ['.oo.', 'ohco', 'occo', 'ocdo', '.oo.']];
  const blume = (x, y, h, c, k = 0, z = 0) => { obj(NOLINE); line(x, y, z, x, y, z + h, (t, q) => t < .3 ? 0x2f6428 : 0x4c8f3a); const [X, Y, D] = Kit.scr(x, y, z + h * .45); put(X + 1, Y, D + 3, 0x5fa345, 9); put(X + 2, Y - 1, D + 3, 0x4c8f3a, 9); sprite(x, y, z + h - 2, BL[k % 3], { o: mul(c, .42), c, h: mix(c, 0xffffff, .4), y: 0xffd34d, d: mul(c, .78) }, 5); };
  const schrift = (t, W, H, oy = 0, s = 1, hang = 1) => { const f = text(t, s, hang); return (u, v) => f(u - Math.floor((W - f.w + s) / 2), H - 1 - v - oy); };
  const gras = (x, y, n = 5, h = 9, c = 0x4f8f35) => { obj(NOLINE); for (let i = 0; i < n; i++) { const a = (i / (n - 1 || 1) - .5) * 9; let px = (x - y) * 32 + a * .3; const S = x + y; for (let q = 0; q < h * (.7 + hash(i, x * 9 | 0) * .4); q++) put(Math.round(px + a * (q / h) ** 1.6), Math.round(S * 16 - q), Math.round(48 * S + q + 2), mul(c, .55 + q / h * .7), 9); } };
  const pilz = (x, y, c, s = 1) => { obj(); lathe(x, y, 0, 5 * s, .03 * s, 0xf0e4cc); lathe(x, y, 4 * s, 5 * s, t => .1 * s * Math.sqrt(1 - t * t * .9), c, mul(c, 1.1)); };

  /* ---------- Bausteine, die auch zeitdinge.js benutzt ---------- */
  function tafel(cx, cy, l = 1.85) {                      // lange Festtafel mit zwei Bänken, Mitte cx, cy
    const b = [0xc79050, 0xb9803f, 0xd09c5c];
    for (const s of [-.92, .92]) { obj(); for (const x of [-l + .3, l - .42]) { box(cx + x, cy + s - .13, 0, cx + x + .12, cy + s + .13, 15, mul(DUNKEL, 1.15)); } box(cx - l + .05, cy + s - .19, 15, cx + l - .05, cy + s + .19, 19, planks(b, 6, 60), mul(HOLZ, .92)); }
    obj(); for (const x of [-l + .4, -.06, l - .52]) { balken([cx + x, cy - .28, 0], [cx + x + .04, cy + .1, 28], DUNKEL, 3); balken([cx + x, cy + .3, 0], [cx + x + .04, cy - .1, 28], mul(DUNKEL, 1.15), 3); box(cx + x - .03, cy - .3, 25, cx + x + .1, cy + .3, 28, DUNKEL); }
    obj(); box(cx - l, cy - .37, 28, cx + l, cy + .37, 32, planks(b, 6, 74), (u, v) => v < 1 ? mul(HOLZ, .7) : HOLZ);
  }
  function kerbholz(x, y, z, l, w, h, c = HOLZ) { box(x, y, z, x + l, y + w, z + h, planks([c, mul(c, 1.08)], 6, 80), grain(c), ringe(SCHNITT, 5) && mul(c, 1.2)); }

  /* ---------- Holzplatz ---------- */
  function* holzplatz() {
    // festgetretenes Sägemehl
    obj(NOLINE | FLOOR); top(15, 39.4, 25, 45, .6, (u, v) => { const x = 15 + u / 32, y = 39.4 + v / 32, d = Math.min(...[[22, 42.4, 1.5], [19.6, 43.4, 1.25], [16.8, 40, 1.2]].map(([a, b, r]) => Math.hypot(x - a, (y - b) * 1.15) / r)); const n = noise(x * 5, y * 5) * .5 + hash(u | 0, v | 0) * .65; return n > d * .98 - .02 ? [0xe3bd7c, 0xd4a862, 0xf0d296, 0xc99a55][(hash(u | 0, v | 0, 4) * 4) | 0] : -1; });
    info('Sägebock', 'Zwei Kreuze aus Lärche, eine Kerbe pro Winter. Es sind siebzehn.'); const X = 22, Y = 42.55;
    obj(); for (const x of [-.72, .62]) { balken([X + x, Y - .4, 0], [X + x, Y + .42, 42], HOLZ, 4); balken([X + x, Y + .4, 0], [X + x, Y - .42, 42], HELL, 4); } balken([X - .7, Y, 11], [X + .68, Y, 11], mul(HOLZ, .85), 3);
    obj(); stamm('x', X - 1.15, X + 1.1, Y, 24, 8, 0x9a7a56, { tex: (a, t) => { const q = hash(Math.floor(a * 7), Math.floor(t * 2)); return q < .1 ? 0x4a3a2c : q < .3 ? 0xc9b698 : Math.abs(a - X - .52) < .02 ? 0x4a2f1c : 0xdccdb2; } }); block(X - 1.15, Y - .35, X + 1.1, Y + .35);
    for (const [a, b] of [[20.7, 42.9], [23.5, 42.1]]) { obj(); stamm('y', b, b + .36, a, 0, 6); }
    info('Spänehaufen', 'Riecht nach Harz und Sommer. Der Hase schläft hier mittags, wenn keiner sägt.');
    const sp = (x, y) => 25 * Math.max(0, 1 - Math.hypot((x - 23.1) / .95, (y - 43.6) / .85) ** 1.35) + noise(x * 9, y * 9) * 2 - 1; obj(); huegel(22, 42.6, 24.2, 44.6, sp, (x, y) => [0xe9c484, 0xd9ab63, 0xf5dba2, 0xc8954f, 0xe3b974][(hash(x * 26 | 0, y * 26 | 0) * 5) | 0]); obj(); balken([23.0, 43.6, 18], [23.5, 43.2, 58], HOLZ, 2); obj(); box(22.86, 43.62, 14, 23.1, 43.72, 26, EISEN); block(22.4, 43.1, 23.9, 44.2);
    yield;
    info('Hackklotz', 'Ein Stück der alten Dorfulme. Hat mehr Schläge eingesteckt als der Gemeinderat.');
    klotz(19.9, 43.4, 0, .36, 20, { c: 0x5f4430 }); obj(); lathe(19.86, 43.36, 20, 10, .07, 0x59616e, 0x8d96a5); block(19.55, 43.05, 20.25, 43.75);
    for (const [x, y, a] of [[20.6, 44.0, 0], [20.9, 43.2, 1], [19.5, 44.3, 1], [20.3, 42.6, 0], [18.7, 44.5, 0]]) { obj(); const t = (u, v, W, H) => { const k = (u / W - .5) * 2; return v > H * (1 - k * k * .9) ? -1 : v > H * .84 ? RINDE : SCHNITT; }; a ? (box(x, y, 0, x + .22, y + .4, 7, 0xd9a865, (u, v) => ringe(SCHNITT, 5)(u / 7 * 1.6 - .8, v / 8), HELL)) : box(x, y, 0, x + .42, y + .2, 7, 0xe6bd82, 0xd29a55, 0xefcd96); }
    // Handkarren mit Scheiten
    info('Handkarren', 'Bruno zieht ihn nicht. Er findet, einen Karren zieht man selbst.');
    obj(); box(16.2, 43.6, 12, 17.5, 44.4, 15, planks([0x8a5f3a, 0x7a5232], 6, 50), 0x7a5232); box(16.2, 43.6, 15, 17.5, 43.66, 24, 0x9a6a40, vplank(0x9a6a40, 7)); box(16.2, 44.34, 15, 17.5, 44.4, 22, 0xb07a48, vplank(0x9a6a40, 7)); balken([16.2, 43.8, 14], [15.3, 43.8, 24], DUNKEL, 2); balken([16.2, 44.3, 14], [15.3, 44.3, 24], DUNKEL, 2);
    for (let i = 0; i < 4; i++) { obj(); stamm('y', 43.7, 44.28, 16.42 + i * .28, 15 + (i % 2) * 1, 5, [RINDE, 0x8a6a4a][i % 2]); } for (let i = 0; i < 3; i++) { obj(); stamm('y', 43.72, 44.3, 16.56 + i * .28, 24, 5, 0x7a5638); }
    obj(); sideY(16.55, 17.15, 44.47, 0, 19, (u, v, W, H) => { const a = (u - W / 2) / (W / 2), b = (v - H / 2) / (H / 2), k = Math.hypot(a, b), w = Math.abs(Math.atan2(b, a) % .785); return k > 1 ? -1 : k > .76 ? 0x3a3f4a : k < .22 ? 0x59616e : w < .14 || w > .65 ? 0xb98a52 : -1; }, 9, 1); block(16.1, 43.5, 17.6, 44.5);
    // Langholz am linken Rand
    info('Langholz', 'Fichte aus dem Sturmwurf vom Februar. Jeder Stamm hat eine Nummer und eine Pflanzstelle im Nordhang.');
    for (const [y, z, x0, x1, c] of [[41.5, 0, 11.2, 14.6, 0x7a5238], [42.15, 0, 11.0, 14.3, 0x6b4a30], [42.8, 0, 11.3, 14.7, 0x7d583c], [41.82, 13, 11.1, 14.5, 0x6f4c33], [42.47, 13, 11.4, 14.4, 0x80593c]]) { obj(); stamm('x', x0, x1, y, z, 10.5, c, { ende: (a, b) => { const k = ringe(SCHNITT, 6)(a, b); return k > 0 && Math.abs(a + b * .2) < .1 && Math.abs(b) < .4 ? 0xd8483a : k; } }); }
    obj(); balken([14.9, 41.3, 0], [14.9, 41.3, 26], HOLZ, 3); balken([14.9, 43.15, 0], [14.9, 43.15, 22], HOLZ, 3); block(10.8, 41.1, 15.0, 43.2);
    yield;
    // Überdachtes Holzlager
    info('Holzlager', 'Fünf Tage vorgesägt. Linde rechnet jeden Abend aus, wie weit das reicht. Diesen Winter bis zum 11. März.'); const a = 14.9, b = 18.7, c = 38.0, d = 39.1;
    obj(); box(a, c, 0, b, d, 4, 0x7a6248, 0x6a533b); for (const x of [a, 16.75, b - .12]) box(x, c, 4, x + .12, c + .12, 62, 0x8a6238); obj(NOLINE); sideY(a, b, c + .05, 6, 60, (u, v) => v % 11 < 2 ? 0x5a4430 : v % 11 > 9 ? 0x9a7a55 : 0x7d6246, 2, .7);
    scheite(a + .14, b - .16, d - .02, 4, 0, 3);
    obj(); for (const x of [a, b - .12]) box(x, d - .1, 4, x + .12, d + .02, 74, HOLZ, 0xa8743c); box(a - .05, d - .12, 72, b + .05, d + .03, 78, HOLZ); balken([a + .06, d, 58], [a + .5, d, 74], HOLZ, 2); balken([b - .06, d, 58], [b - .5, d, 74], HOLZ, 2);
    obj(); const f = 14.5, z0 = 64 - f * (c - .2); slope(a - .28, c - .2, b + .28, d + .42, z0, 0, f, (u, v, W, H) => { const r = Math.floor(v / 9), k = Math.floor((u + (r & 1) * 6) / 12), q = v - r * 9; if (q > 7.6 || (u + (r & 1) * 6) % 12 < 1) return 0x4d3c2e; const m = noise(u / 13 + 3, v / 9); return m > .62 ? (hash(u | 0, v | 0) < .3 ? 0x86ad4a : MOOS) : [0x8b6b4c, 0x7d5f43, 0x97775a][(hash(k, r) * 3) | 0]; });
    box(a - .28, d + .38, 64 + f * (d + .42 - c + .2) - 4, b + .28, d + .42, 64 + f * (d + .42 - c + .2) - .5, 0x8a6a48, 0x8a6a48); obj(); slope(16.1, 38.2, 17.6, 39.2, z0 + 3, 0, f, (u, v, W, H) => u < 1 || v < 1 || u > W - 1 || v > H - 1 ? 0xaab4c0 : u % 12 < 1.7 || v % 10 < 1.7 ? 0x7e93b8 : (u + v) % 22 < 4 ? 0x466aa8 : 0x2b4377); block(a - .1, c - .2, b + .1, d + .1);
    // Helm und Handschuhe am Pfosten
    obj(); balken([b + .05, d + .05, 50], [b + .22, d + .05, 52], EISEN, 1); lathe(b + .2, d + .08, 40, 10, t => .15 * Math.sqrt(1 - t * t * .9), (dx, t) => t < .16 ? 0xc05a1c : 0xe8772e, 0xf09040);
    yield;
    // Ladestation von Bruno
    info('Brunos Ladeplatte', 'Hier steht Bruno nachts und träumt von nichts. Sagt er. Die Lampe geht trotzdem manchmal an.');
    obj(NOLINE | FLOOR); top(12.6, 37.3, 14.3, 38.9, 1, (u, v, W, H) => { const m = Math.min(u, v, W - u, H - v); return m < 1.2 ? 0x3a3f4a : m < 5 ? ((u + v) % 10 < 5 ? 0xf0b82e : 0x33363f) : m < 6 ? 0x3a3f4a : (Math.hypot(u - W / 2, v - H / 2) < 9 && Math.hypot(u - W / 2, v - H / 2) > 7) ? 0xf0b82e : (u % 8 < 1 || v % 8 < 1) ? 0x626a76 : 0x7a828f; });
    obj(); box(13.1, 36.75, 0, 13.75, 37.1, 4, 0x59616e); box(13.2, 36.8, 4, 13.65, 37.05, 58, 0xe4ddcb, (u, v, W, H) => v > H - 8 && v < H - 3 && u > 3 && u < W - 3 ? 0x2a3140 : v < 3 ? 0xf0b82e : 0xe4ddcb); obj(NOLINE | GLOW, 'technik'); sideY(13.3, 13.55, 37.06, 48, 51, 0x7dffb0, 2, 1); obj(); slope(12.95, 36.6, 13.95, 37.3, 60 - 12 * 36.6, 0, 12, (u, v, W, H) => u < 1 || v < 1 || u > W - 1 || v > H - 1 ? 0xaab4c0 : u % 8 < 1 || v % 8 < 1 ? 0x7e93b8 : 0x2b4377);
    obj(); line(13.6, 37.1, 34, 13.9, 37.5, 2, 0x24262e, 12, 2); halo(13.4, 37.2, 50, 13, 0x7dffb0, .3, 'technik'); block(13.05, 36.6, 13.8, 37.1); gras(12.9, 37.0); obj(); const h = [' b b ', 'bbbbb', ' bbb ', '  b  ']; sprite(13.4, 37.12, 24, h, { b: 0xe0584a }, 5);   // Herzchen, das Runa mit sieben gemalt hat
    info(null);
  }
  // Scheitholz: q Reihen ab Reihe r0, Stirnseiten nach vorne links
  function scheite(x0, x1, y, z, r0, r1, seite = 0) { const r = 5; for (let q = r0; q < r1; q++) for (let x = x0 + (q & 1 ? .16 : 0), i = 0; x + 2 * r / 39 < x1 + .02; x += .27 + hash(q, i) * .05, i++) { obj(); const s = r - hash(i, q, 3) * .9; stamm('y', y - (seite || .62), y - hash(i, q) * .07, x + r / 39, z + q * 8.6, s, [RINDE, 0x7d5a3c, 0xcbb89a, 0x5c4130][(hash(i, q, 5) * 4) | 0], { ende: hash(i, q, 8) < .35 ? (a, b) => { const k = Math.hypot(a, b); return k > 1 || b < -.35 ? -1 : k > .86 || b < -.2 ? RINDE : 0xe9c48a; } : ringe([SCHNITT, 0xd9a865, 0xeccb92][(hash(i, q, 2) * 3) | 0], 4) }); } }

  /* ---------- Garten ---------- */
  function zaun(ax, a0, a1, q, h = 25) { obj(); const t = (u, v) => { const k = Math.floor(u / 7), f = u - k * 7, H = h - 3 + hash(k, q * 9 | 0) * 5; if (f < 4.2) { const s = f < 1 || f > 3.2 ? 2.4 : 0; return v > H - s ? -1 : f < 1 ? 0xd9b684 : hash(k, 2, Math.floor(v / 5)) < .15 ? 0x9b7a50 : v < 5 && hash(k, v | 0) < .4 ? MOOS : [0xb8925f, 0xc49e6b, 0xad8654][(hash(k, 7) * 3) | 0]; } return (v > 6 && v < 9) || (v > 16 && v < 19) ? 0x94704a : -1; }; ax === 'x' ? sideY(a0, a1, q, 0, h + 4, t, 9, .94) : sideX(a0, a1, q, 0, h + 4, t, 9, .8); for (const p of [a0, a1]) { const x = ax === 'x' ? p : q, y = ax === 'x' ? q : p; obj(); box(x - .07, y - .07, 0, x + .07, y + .07, h + 5, 0xc9a26c, 0x9a7348); } ax === 'x' ? block(a0, q - .1, a1, q + .1) : block(q - .1, a0, q + .1, a1); }
  function beet(x0, y0, x1, y1, sp = 9) { obj(); box(x0, y0, 0, x1, y1, 7, (u, v, W, H) => Math.min(u, v, W - u, H - v) < 2 ? 0xb58a55 : (v % sp) < 2 ? mul(ERDE, .74) : hash(u | 0, v | 0) < .08 ? 0x8a6a48 : hash(u | 0, v | 0, 3) < .2 ? mul(ERDE, .88) : ERDE, planks([0x9a7043, 0xa87c4c], 7, 60)); block(x0, y0, x1, y1); }
  function sonnenblume(x, y, h, k = 1) {
    obj(LAUB); line(x, y, 0, x, y, h, (t, q) => q ? 0x3a742f : 0x5b9a3f, 0, 2); for (let i = 0; i < 4; i++) { const s = i & 1 ? 1 : -1; frond(x, y, h * (.2 + i * .17), s * 11, 5, 7, 2.6, i & 1 ? 0x4f9a3c : 0x3f8434, 12); }
    obj(LAUB); const [X, Y, D] = Kit.scr(x, y, h), R = Math.round(8 * k); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i, j * 1.1), a = Math.atan2(j, i); if (d > R - 1.6 + Math.cos(a * 9) * 1.5) continue; put(X + i, Y + j, D + 9, d < R * .42 ? (((i + j) & 1) ? 0x5a3417 : 0x7a4a22) : d < R * .5 ? 0x3f2411 : (Math.floor(a * 4.3) & 1) ? 0xf2a91e : 0xffcf38, 9); }
  }
  function kuerbis(x, y, z, r, c = 0xe8822a) { obj(); lathe(x, y, z, r * 58, t => r * Math.sqrt(Math.max(.1, 1 - (2 * t - 1) ** 2 * .92)), (dx) => { const q = Math.abs(Math.sin(Math.asin(klemm(dx, -1, 1)) * 5)); return q < .28 ? mul(c, .72) : q > .85 ? mul(c, 1.12) : c; }, mul(c, .85)); obj(); line(x, y, z + r * 56, x + .05, y - .04, z + r * 58 + 6, 0x5f7a30, 0, 2); }
  const blatt = (x, y, z, r, c) => { const [X, Y, D] = Kit.scr(x, y, z); for (let j = -r; j <= r; j++) for (let i = -r * 1.6 | 0; i <= r * 1.6; i++) { const a = Math.atan2(j, i / 1.6), d = Math.hypot(i / 1.6, j); if (d > r * (.86 + .16 * Math.cos(a * 5))) continue; put(X + i, Y + j, D + 3, d > r * .8 ? mul(c, .5) : i === 0 || Math.abs(j - i * .4) < .6 && i > 0 || Math.abs(j + i * .4) < .6 && i < 0 ? mul(c, 1.3) : j < 0 ? mul(c, 1.08) : mul(c, .86), 9); } };
  function* garten() {
    const x0 = 4.4, x1 = 10.4, y0 = 34.35, y1 = 39.0;
    obj(NOLINE | FLOOR); top(x0, y0, x1, y1, .5, (u, v) => { const n = noise(u / 9, v / 9), k = hash(u | 0, v | 0); return k < .06 ? 0xb79a6c : n > .64 && k < .7 ? 0x7a9a4a : k > .93 ? 0x8f7048 : n < .3 ? 0x96754c : 0xa28256; });
    info('Gartenzaun', 'Hält Rehe ab. Den Hasen nicht. Der Hase weiß das.'); zaun('y', y0, y1, x0); zaun('x', x0, 6.9, y0);
    info('Sonnenblumen', 'Svea hat jedes Jahr sieben gesät. Jorin sät jedes Jahr sieben.'); for (const [i, x] of [4.75, 5.25, 5.8, 6.4].entries()) sonnenblume(x, 34.62 + (i & 1) * .16, 62 + hash(i, 5) * 22, .92 + hash(i, 6) * .2);
    yield;
    // Tomaten
    info('Tomaten', 'Drei Sorten: Ochsenherz, Schwarze Krim und eine, die Juri mal ausgespuckt hat.'); beet(7.3, 34.6, 9.9, 35.55);
    for (let i = 0; i < 5; i++) { const x = 7.6 + i * .5, y = 35.1 + (i & 1) * .12; obj(); lathe(x, y, 7, 48, .022, 0xc9a26c); obj(LAUB); foliage(x, y, 27, 9, 19, 46, [0x3f8a3a, 0x347a36, 0x59a043, 0x4a9440]); for (let k = 0; k < 6; k++) { obj(); const c = [0xe2402c, 0xe2402c, 0xf0912c, 0xa8c040, 0x8c2a3a][(hash(i, k) * 5) | 0], X = (x - y) * 32 + (hash(k, i, 1) - .5) * 15, Y = (x + y) * 16 - 16 - hash(k, i, 2) * 26, D = 48 * (x + y) + 40 + 16; [' cc ', 'chcc', 'cccd', ' cd '].forEach((r, j) => { for (let q = 0; q < 4; q++) if (r[q] !== ' ') put(Math.round(X) + q, Math.round(Y) + j, D, r[q] === 'h' ? mix(c, 0xffffff, .6) : r[q] === 'd' ? mul(c, .7) : c, 9); }); } }
    // Bohnenstangen
    info('Bohnenstangen', 'Feuerbohnen. Tilde behauptet, ihre Bienen hätten einen Vertrag mit ihnen.'); beet(4.8, 35.15, 6.9, 35.95); const S = [5.85, 35.55, 92];
    for (const [x, y] of [[5.05, 35.3], [5.6, 35.25], [6.2, 35.25], [6.7, 35.35], [5.05, 35.8], [5.6, 35.85], [6.2, 35.85], [6.7, 35.75]]) { obj(); line(x, y, 6, S[0] + (S[0] - x) * .12, S[1], S[2], 0xa9855a, 0, 2); obj(LAUB); for (let t = 0; t < .93; t += .035) { const px = x + (S[0] - x) * t * 1.08, py = y + (S[1] - y) * t, z = 7 + t * 84, [X, Y, D] = Kit.scr(px, py, z); leaf(X + ((rnd() * 9) | 0) - 4, Y, D + 4, [0x4f9a3c, 0x3d8636, 0x66ad48][(rnd() * 3) | 0], (rnd() * 3) | 0); if (rnd() < .2) { const c = rnd() < .7 ? 0xe8452f : 0xfff0e0; put(X + 3, Y + 2, D + 7, c, 9); put(X + 4, Y + 2, D + 7, c, 9); put(X + 3, Y + 3, D + 7, mul(c, .8), 9); } else if (rnd() < .14) for (let q = 0; q < 7; q++) put(X - 3, Y + q + 2, D + 7, 0x9cc95a, 9); } }
    yield;
    // Kürbisse
    info('Kürbisse', 'Der große heißt Gerold. Das weiß Gerold nicht.'); beet(4.8, 37.25, 7.35, 38.6, 40);
    for (const [x, y, r, c] of [[5.35, 37.65, .22, 0xe8822a], [6.65, 37.75, .15, 0xf0a23a], [5.9, 38.25, .31, 0xea7a22], [6.95, 38.3, .14, 0x8fa648], [5.05, 38.3, .13, 0xf0a23a]]) kuerbis(x, y, 7, r, c); for (let i = 0; i < 15; i++) { obj(LAUB); const x = 5 + hash(i, 1) * 2.2, y = 37.4 + hash(i, 2) * 1.1; line(x, y, 7, x, y, 13 + i % 3 * 2, 0x5b8f3c); blatt(x, y, 15 + i % 3 * 2, 4 + i % 2, [0x4c8f3a, 0x5fa345, 0x3f7f36][i % 3]); } for (const [x, y] of [[6.3, 37.5], [5.6, 38.0]]) { blume(x, y, 19, 0xffc22e, 0); }
    // Salat, Möhren, Kohl
    info('Gemüsebeet', 'Salat, Möhren, Rotkohl. Die angeknabberte Reihe gehört offiziell dem Hasen, so steht es bei Hain im Protokoll.'); beet(7.65, 37.25, 10.0, 38.6, 14);
    const kopf = (x, y, g, h) => { obj(); for (const [a, b, z, r, f] of [[-.1, -.1, 9, 5, .74], [.13, -.06, 9, 5, .72], [-.13, .08, 9, 5, .84], [.08, .12, 8, 5, .8], [0, 0, 12, 5, 1], [-.02, .02, 15, 4, 1.16], [.02, .04, 17, 2, 1.3]]) blatt(x + a, y + b, 7 + (z - 7) * h, r, mul(g, f)); };
    for (let i = 0; i < 5; i++) { const x = 7.92 + i * .45, y = 37.52; if (i === 4) { obj(NOLINE); lathe(x, y, 7, 3, .05, 0xcfe0a0, 0xf0f4d0); continue; } kopf(x, y, i === 3 ? 0xb05a80 : i === 1 ? 0xa8d860 : 0x8ec850, .8); }
    for (let i = 0; i < 8; i++) { const x = 7.85 + i * .28, y = 37.95; obj(LAUB); for (let k = 0; k < 5; k++) frond(x, y, 7, (k - 2) * 3, 10, 2, 1, k & 1 ? 0x5fae43 : 0x4a9738, 8); obj(); lathe(x, y, 6, 3, .04, 0xf08a2c); }
    for (let i = 0; i < 4; i++) { const x = 8 + i * .55, y = 38.3, c = i & 1 ? 0x7d4a86 : 0x74b38a; kopf(x, y, c, .7); obj(); lathe(x, y, 11, 8, t => .13 * Math.sqrt(Math.max(.1, 1 - (2 * t - 1) ** 2)), (dx, t) => Math.abs((dx * 2.4 + 9) % 1 - .5) < .1 ? mul(c, 1.4) : c, mul(c, 1.2)); }
    obj(); balken([7.72, 37.32, 7], [7.72, 37.32, 20], HELL, 1); box(7.6, 37.33, 16, 7.86, 37.36, 23, HELL, 0xf0e2c0); sprite(7.73, 37.37, 17, ['o  ', ' og', 'oog'], { o: 0xf08a2c, g: 0x4a9738 }, 4);
    // Vogelscheuche
    info('Vogelscheuche', 'Trägt Bernds alte Uniformjacke vom Wetterdienst. Die Vögel grüßen sie.'); { const x = 4.95, y = 36.55; obj(); lathe(x, y, 0, 40, .035, 0x8a6238); block(x - .3, y - .3, x + .3, y + .3); obj(); for (let i = 0; i < 9; i++) line(x + (i - 4) * .04, y, 27, x + (i - 4) * .065, y, 18 + hash(i, 1) * 5, STROH);
      const j = 0x3d5a86; obj(); lathe(x, y, 27, 27, t => .2 - t * .035, (dx, t) => Math.abs(dx - .1) < .06 ? mul(j, .6) : t < .08 ? mul(j, .7) : dx > .24 && dx < .42 && (t * 9 | 0) % 3 === 1 ? 0xf2c84a : t > .82 && dx > -.1 && dx < .3 ? 0xf0e2c0 : hash(dx * 8 | 0, t * 12 | 0) < .06 ? mul(j, 1.2) : j, 0x2c4266); box(x + .02, y + .17, 34, x + .16, y + .2, 40, 0xa8623a);
      obj(); box(x - .62, y - .06, 45, x + .62, y + .06, 53, mul(j, 1.12), (u, v, W) => u < 3 || u > W - 3 ? 0xf2c84a : (u + v) % 9 < 1 ? mul(j, .8) : j); obj(); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) line(x + s * .62, y, 46 + i * 1.2, x + s * (.74 + hash(i, s + 3) * .08), y, 41 + i * 2.6, STROH); for (const s of [-.17, .17]) { obj(); box(x + s - .06, y - .1, 53, x + s + .06, y + .1, 55, 0xf2c84a); }
      obj(); Kit.orb(x, y, 54, .19, 0xe2c896); sprite(x + .03, y, 60, ['x   x ', '      ', '  o   ', ' v v v', '  v v '], { x: 0x2a2320, o: 0xe8822a, v: 0x7a4a2a }, 24); obj(); lathe(x, y, 69, 2, .33, STROH, (dx, dy) => (Math.atan2(dy, dx) * 6 | 0) & 1 ? STROH : mul(STROH, .85)); lathe(x, y, 71, 9, t => .18 - t * .05, (dx, t) => t < .3 ? 0xb5402f : (dx * 6 | 0) & 1 ? STROH : mul(STROH, .88), mul(STROH, 1.08));
      obj(); sprite(x - .5, y, 53, [' bb    ', 'bxbbb  ', 'yrrbbbb', ' rrrb  ', '  l    '], { b: 0x7a6248, r: 0xe8723a, x: 0x17110f, y: 0x4a3a28, l: 0x4a3a28 }, 12); }
    // Zaun vorne, Tor steht offen; Kompost
    info('Gartentor', 'Klemmt seit 2039. Seitdem ist es immer offen.'); zaun('y', y0, 35.75, x1); zaun('y', 37.0, y1, x1); obj(); balken([x1, 35.75, 0], [x1, 35.75, 32], 0x9a7348, 4); obj(); const tt = (u, v, W, H) => { const f = u % 7; return f < 4 && v < H - (f < 1 || f > 3 ? 2 : 0) ? (f < 1 ? 0xd9b684 : 0xb8925f) : (v > 5 && v < 9) || (v > 16 && v < 20) || Math.abs(v - 6 - u * .5) < 1.6 ? 0x94704a : -1; }; sideY(x1 + .06, x1 + 1.0, 35.72, 2, 27, tt, 9, .95); block(x1, 35.55, x1 + 1, 35.8); zaun('x', x0, x1, y1, 22);
    info('Kompost', 'Wärmster Platz im Garten. Ein Igel hat ein Zimmer gebucht, ab Oktober.'); obj(); const K = [10.95, 38.05, 12.15, 39.1]; box(K[0] + .05, K[1] + .05, 0, K[2] - .05, K[3] - .05, 17, (u, v) => { const k = hash(u / 2 | 0, v / 2 | 0); return k < .1 ? 0x8ec850 : k < .15 ? 0xe8822a : k < .2 ? 0xf0e2c0 : k < .5 ? 0x4f3a24 : k < .7 ? 0x6f7a34 : 0x5d4029; }, 0x4a3420); huegel(K[0] + .1, K[1] + .1, K[2] - .1, K[3] - .1, (x, y) => 17 + 9 * Math.max(0, 1 - Math.hypot((x - 11.5) / .5, (y - 38.55) / .45) ** 2), (x, y) => { const k = hash(x * 14 | 0, y * 14 | 0); return k < .14 ? 0x9cc95a : k < .2 ? 0xe2402c : k < .27 ? 0xf5e2b0 : k < .5 ? 0x6f7a34 : k < .75 ? 0x5d4029 : 0x7a5a36; });
    obj(); const lt = (u, v) => v % 7 < 4.6 ? (v % 7 < 1 ? 0x7a5836 : 0xa27a4c) : -1; sideY(K[0], K[2], K[3], 0, 21, lt); sideX(K[1], K[3], K[2], 0, 21, lt); for (const [x, y] of [[K[0], K[3]], [K[2], K[3]], [K[2], K[1]]]) { obj(); box(x - .06, y - .06, 0, x + .06, y + .06, 25, 0xb58a55, 0x8a6238); } block(...K); obj(); balken([12.0, 38.6, 12], [12.5, 38.1, 62], 0xb58a55, 2);
    info('Gießkanne', 'Fasst zehn Liter. Piet hat mittwochs immer eine sehr ähnliche am Haken.'); obj(); lathe(10.05, 36.0, 0, 13, t => .15 - t * .02, 0x5f9a94, 0x3f6f6a); line(10.15, 36.1, 4, 10.45, 36.4, 15, 0x5f9a94, 0, 2); line(9.95, 35.95, 12, 10.1, 36.05, 12, 0x3f6f6a, -8);
    info(null);
  }

  /* ---------- Feuerstelle ---------- */
  function* feuerstelle() {
    const { x, y } = Orte.get('feuer');
    obj(NOLINE | FLOOR); top(x - 1.35, y - 1.35, x + 1.35, y + 1.35, .5, (u, v, W, H) => { const d = Math.hypot(u / W - .5, v / H - .5) * 2, k = hash(u | 0, v | 0); return d > .72 + k * .28 ? -1 : d < .42 ? (k < .3 ? 0x4a4542 : k < .6 ? 0x5a5450 : k < .92 ? 0x6b6560 : 0x2a2624) : k < .2 ? 0x9a8260 : k < .5 ? 0x86704f : 0x8f7856; });
    info('Feuerstelle', 'Hier wird entschieden, was am Tisch nicht entschieden wird.');
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + .2; if (Math.sin(a) + Math.cos(a) < 0) stein(x + Math.cos(a) * .72, y + Math.sin(a) * .72, 0, .16 + hash(i, 3) * .05, [0x9b978e, 0x86827b, 0xaaa498][i % 3]); }
    obj(); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .5, X = x + Math.cos(a) * .48, Y = y + Math.sin(a) * .48; line(X, Y, 1, x - Math.cos(a) * .05, y - Math.sin(a) * .05, 21, (t, k) => { const c = t > .45 ? 0x2a2422 : 0x5c4130; return k === 0 ? mul(c, 1.35) : k > 3 ? mul(c, .65) : hash(t * 9 | 0, k, i) < .2 ? 0x8a8580 : c; }, 0, 5); } stamm('x', x - .5, x + .45, y + .15, 0, 4, 0x3a302a, { ende: (a, b) => Math.hypot(a, b) > 1 ? -1 : 0x5a4a3e });
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + .2; if (Math.sin(a) + Math.cos(a) >= 0) stein(x + Math.cos(a) * .72, y + Math.sin(a) * .72, 0, .16 + hash(i, 3) * .05, [0x9b978e, 0x86827b, 0xaaa498][i % 3]); }
    block(x - .85, y - .85, x + .85, y + .85); light(x, y, 26, 7.4, 0xff9444, 1.25, 'feuer'); light(x, y, 8, 2.6, 0xffc060, .7, 'feuer'); halo(x, y, 22, 74, 0xff9040, .4, 'feuer');
    yield;
    const spruch = ['Eingeritzt: S + J, 2009.', 'Bernds Platz. Steht auch dran, von unten.', 'Hat eine Kuhle. Die ist von Piet.', 'Wackelt. Wer ihn erwischt, muss singen.', 'Eine Birke, der einzige helle Stamm. Den wollen immer die Kinder.', 'Von hier sieht man die Eiche am besten.', 'Mit Kissen. Tilde hat es vergessen, dann hat es gewohnt.', 'Moos an der Nordseite, wie es sich gehört.'];
    for (let i = 0; i < 8; i++) { const p = Orte.get('feuer.' + (i + 1)); info('Sitzstamm ' + (i + 1), spruch[i]); klotz(p.x, p.y, 0, .27 + hash(i, 4) * .03, 19, { moos: i === 7 || i === 2, c: i === 4 ? 0xe0d8c8 : [RINDE, 0x7a5a40, 0x5c4432][i % 3], s: [SCHNITT, 0xd4a468, 0xe9c890][i % 3] }); if (i === 4) { for (const [a, b] of [[-5, 5], [2, 9], [5, 3], [-2, 14]]) { const [X, Y, D] = Kit.scr(p.x + .13, p.y + .13, b); for (let q = 0; q < 4; q++) put(X + a + q, Y, D + 14, 0x3a3230, 9); } } if (i === 6) { obj(); box(p.x - .19, p.y - .19, 19, p.x + .19, p.y + .19, 22, Kit.plaid(0xc9463a, 0xe9b44a), 0xb23a30); } block(p.x - .2, p.y - .2, p.x + .2, p.y + .2); }
    info('Feuerholz und Löscheimer', 'Erst der Eimer, dann das Streichholz. Regel eins an dieser Stelle, seit 1987.');
    for (let i = 0; i < 5; i++) { obj(); stamm('x', 30.1 + (i > 2 ? .12 : 0), 30.75 + (i > 2 ? .12 : 0), 33.6 + (i % 3) * .28 + (i > 2 ? .14 : 0), i > 2 ? 9 : 0, 5, [RINDE, 0x7d5a3c, 0xcbb89a][i % 3]); } obj(); lathe(31.2, 34.1, 0, 14, t => .13 + t * .04, (dx, t) => t > .86 ? 0xd05a48 : 0xb8443a, (dx, dy) => Math.hypot(dx, dy) > .82 ? 0xd05a48 : dx < -.1 && dy < 0 ? 0xbfe0f0 : 0x6fa6c4); block(30, 33.4, 31.4, 34.4);
    obj(); for (const [a, b] of [[0, 0], [.07, .03], [.13, -.02]]) line(35.05 + a, 32.5 + b, 0, 35.2 + a * 2, 32.35 + b, 44, 0xb08a5a); sprite(35.36, 32.3, 41, ['ww', 'wx'], { w: 0xfff4ea, x: 0xe6c9a8 }, 4); info(null);
  }

  /* ---------- Anzeige und Wegweiser ---------- */
  function anzeige() {
    const x = 23.62, X = 23.86, y0 = 32.86, y1 = 33.94; info('Dorfanzeige', 'Hier spricht Hain, die KI von Lindmoor. Protokolle, Wetter, Fundsachen. Die Fundsachenliste wird diese Woche ungewöhnlich lang.');
    obj(NOLINE | FLOOR); top(23.3, 32.6, 24.5, 34.2, .5, (u, v) => (u % 16 < 1 || (v + (u / 16 | 0) * 9) % 18 < 1) ? 0x8a8272 : hash(u / 16 | 0, (v + (u / 16 | 0) * 9) / 18 | 0) < .3 ? 0xb5ac9a : hash(u | 0, v | 0) < .08 ? 0x9a9384 : 0xc3baa7);
    obj(); box(x - .08, y0 - .06, 0, X + .08, y1 + .06, 6, 0x9b978e, 0x8a867d); obj(); box(x, y0, 6, X, y1, 92, HELL, grain(0xb9803f), (u, v, W, H) => { if (u < 3 || u >= W - 3 || v < 24 || v > H - 5) return v > 5 && v < 20 && u > 5 && u < W - 5 ? ((v % 5) < 1 ? 0x7d5530 : 0xc99355) : grain(0xc99355)(v, u); return 0x18231f; });
    obj(NOLINE | GLOW, 'technik'); sideX(y0 + .1, y1 - .1, X + .02, 31, 86, 0x1c3a34, 3, 1);
    obj(); for (const [q, w] of [[y0 + .12, 0], [y1 - .16, 0]]) box(x + .08, q, 92, x + .14, q + .06, 100, DUNKEL); obj(); slope(23.3, y0 - .2, 24.2, y1 + .2, 98 - 23.3 * 11, 11, 0, (u, v, W, H) => u < 1 || v < 1 || u > W - 1.5 || v > H - 1.5 ? 0xb9c2cc : u % 10 < 1 || v % 11 < 1 ? 0x7e93b8 : (u + v) % 26 < 5 ? 0x4a70b0 : 0x2b4377); sideX(y0 - .2, y1 + .2, 24.2, 98 + .9 * 11 - 3, 98 + .9 * 11, 0x8a94a0);
    // Zettel mit Reißzwecken: 2042, und trotzdem hängt einer Papier auf
    obj(); sideX(33.1, 33.42, X + .03, 12, 26, (u, v, W, H) => v > H - 3 && Math.abs(u - W / 2) < 1 ? 0xd8483a : v % 3 < 1 && u > 1 && u < W - 2 ? 0x8a8478 : 0xfff6dc, 9, .95); obj(); sideX(33.48, 33.74, X + .03, 14, 25, (u, v, W, H) => v > H - 3 && Math.abs(u - W / 2) < 1 ? 0x3a7394 : (v > 3 && v < 7 && u > 2 && u < 6) ? 0x222230 : 0xf4d968, 9, .95);
    light(24.5, 33.4, 50, 2.1, 0x8fe8c8, .5, 'technik'); halo(X, 33.4, 58, 34, 0x7fe0c0, .16, 'technik'); block(23.45, 32.7, 24.0, 34.1); gras(23.5, 34.15, 6, 8); blume(23.4, 34.2, 11, 0xffffff, 0); info(null);
  }
  function wegweiser() {
    const x = 25.4, y = 38.2; info('Wegweiser', 'Lindmoor 1,2 km, Moorbach 3 km, Jena 15 km, Bahn um die Ecke. Sabine und Klaus haben ihn fünfmal gelesen. Er hielt dabei die Karte falsch herum.');
    klotz(x, y, 0, .17, 9, { c: 0x5c4432, moos: 1 }); obj(); lathe(x, y, 6, 92, .062, (dx, t) => hash(dx * 5 | 0, t * 14 | 0) < .2 ? 0x8a6238 : 0xa87845, 0xc99a5c); lathe(x, y, 98, 6, t => .1 * (1 - t) + .02, 0xb5402f); block(x - .2, y - .2, x + .2, y + .2);
    // Schilder: Richtung, Höhe, Text oben, Text unten, Farbe
    const schild = (ax, s, z, a, b, c, L = 1.28) => { obj(); const H = 18, t = (u, v, W) => { const k = s > 0 ? u : W - u, sp = W - 7 + Math.abs(v - H / 2) * -1 + H / 2 - .5; if (k > sp) return -1; const hg = ax === 'x' ? 1 : -1, f = schrift(a, W - 4, H, 3, 1, hg), g = schrift(b, W - 4, H, 10, 1, hg), uu = s > 0 ? u : u - 4; if (f(uu, v) || g(uu, v)) return 0x3a2417; return v > H - 1.5 ? mul(c, 1.2) : v < 1 ? mul(c, .7) : hash(u / 9 | 0, v / 4 | 0) < .12 ? mul(c, .92) : c; };
      if (ax === 'x') { const A = s > 0 ? [x - .12, x - .12 + L] : [x + .12 - L, x + .12]; sideY(A[0], A[1], y + .1, z, z + H, t, 2, 1); top(A[0] + (s < 0 ? .2 : 0), y + .04, A[1] - (s > 0 ? .2 : 0), y + .1, z + H, mul(c, 1.25)); } else { const A = s > 0 ? [y - .12, y - .12 + L] : [y + .12 - L, y + .12]; sideX(A[0], A[1], x + .1, z, z + H, (u, v, W) => t(W - u < 0 ? 0 : u, v, W), 3, .92); top(x + .04, A[0] + (s < 0 ? .2 : 0), x + .1, A[1] - (s > 0 ? .2 : 0), z + H, mul(c, 1.25)); } };
    // auf sideX läuft u von links nach rechts, links ist +y
    schild('x', 1, 78, 'MOORBACH', '3 KM', 0xe4c184, 1.34); schild('y', -1, 62, 'BAHN', '0,8 KM', 0xd9b271, 1.0); schild('y', 1, 44, 'LINDMOOR', '1,2 KM', 0xe4c184, 1.34); schild('x', -1, 28, 'JENA', '15 KM', 0xd9b271, .98);
    obj(); sideY(x + .1, x + 1.06, y + .14, 58, 68, (u, v, W, H) => { const f = schrift('FEST SO', W, H, 2); return f(u, v) ? 0xffffff : v > H - 1 || v < 1 ? 0xf0c84a : 0x4c8a4a; }, 9, 1);
    gras(x - .15, y + .25, 7, 11); gras(x + .3, y - .02, 5, 8); blume(x + .28, y + .16, 14, 0xe8564a, 0); blume(x - .3, y + .1, 11, 0x7f8ee0, 1); blume(x + .12, y + .32, 10, 0xffe27a, 0); info(null);
  }

  /* ---------- Wetterstation und Messknoten ---------- */
  function station() {
    const x = 22.6, y = 15.6; info('Wetterstation', 'Bernd liest um 7:00 ab, mit Bleistift. Hain misst um 6:59 und sagt nichts. Meistens.');
    obj(); for (const [a, b] of [[-.42, .1], [.4, .1], [0, -.4]]) line(x, y, 34, x + a, y + b, 0, 0x8a94a0, 0, 2); lathe(x, y, 0, 90, .036, (dx, t) => (t * 90 | 0) % 24 < 1 ? 0x7a8490 : 0xd4dae0); obj(); box(x - .5, y - .03, 88, x + .5, y + .03, 91, 0xb9c2cc, 0x8a94a0);
    // Wetterhütte mit Lamellen
    obj(); const z = 36, w = .32, L = (u, v, W, H) => u < 2 || u > W - 2 || v < 2 || v > H - 2 ? 0xffffff : v % 4 < 1 ? 0x9fb0bc : v % 4 < 2 ? 0xd4dfe6 : 0xf4f8fa; box(x - w, y - w, z, x + w, y + w, z + 22, 0xffffff, L, L); obj(); box(x - w - .07, y - w - .07, z + 22, x + w + .07, y + w + .07, z + 25, (u, v) => hash(u / 3 | 0, v / 3 | 0) < .12 ? 0xc4d0c0 : 0xf2f6f8, 0xc9d4dc); obj(); lathe(x + .1, y + w + .02, z + 7, 7, .03, 0xc9a23a);
    obj(); slope(x - .22, y - .62, x + .22, y - .2, 72 - 18 * (y - .62), 0, 18, (u, v, W, H) => u < 1 || v < 1 || u > W - 1 || v > H - 1 ? 0xb9c2cc : u % 7 < 1 || v % 7 < 1 ? 0x7e93b8 : 0x2b4377);
    block(x - .36, y - .4, x + .36, y + .36);
    info('Regenmesser', 'Ein Glas, ein Strich, ein Bleistift. Am Samstag hat es nicht gereicht.'); obj(); box(23.2, 15.35, 0, 23.27, 15.42, 24, HOLZ); lathe(23.24, 15.46, 17, 17, t => .055 + (t > .8 ? .045 : 0), (dx, t) => t < .3 ? 0x7fb8d8 : (t * 17 | 0) % 4 < 1 ? 0x5a6a74 : 0xdcecf2, 0xa8c4d0); block(23.1, 15.3, 23.4, 15.6);
    info('Bernds Kladde', 'Band 41. Jeden Morgen eine Zeile, auch am 14. September 2029. Da steht nur: klar.'); obj(); box(21.75, 15.35, 0, 21.83, 15.43, 30, HOLZ); box(21.55, 15.2, 30, 22.05, 15.6, 32, HELL, HOLZ); obj(); box(21.62, 15.24, 32, 21.98, 15.54, 34, (u, v, W) => Math.abs(u - W / 2) < .8 ? 0xc9bfa6 : v % 3 < 1 && u % 6 > 1 ? 0x8a94a8 : 0xfff8e4, 0x3a5a80); obj(); line(21.7, 15.5, 35, 21.9, 15.42, 35, 0xf0b82e); block(21.55, 15.2, 22.05, 15.6); gras(22.3, 15.95, 5, 8); gras(23.05, 15.75, 6, 9);
    // Messknoten
    const a = 25.8, b = 12.4; info('Messknoten 0417', 'Hört den Wurzeln zu. Svea hat ihn vor vierzehn Jahren nach einem Schaltplan aus dem Internet gelötet und beschriftet, Linde pflegt ihn bis heute.');
    stein(a + .3, b + .22, 0, .15); stein(a - .28, b + .18, 0, .11, 0x86827b); obj(); box(a - .06, b - .06, 0, a + .06, b + .06, 12, 0x8a6238); obj(); box(a - .24, b - .14, 12, a + .24, b + .14, 34, 0x8fb06a, (u, v, W, H) => { const f = schrift('0417', W, H, 12); return f(u, v) ? 0xffffff : u < 1 || u >= W - 1 || v < 1 || v > H - 2 ? 0x54703c : v > H - 9 && v < H - 3 && u > 2 && u < W - 2 ? (u % 3 < 1 ? 0x24302a : 0x3a5a48) : noise(u / 3, v / 3) > .7 ? 0x9cba6a : 0x6f8f4e; }, 0x6f8f4e); obj(); box(a - .28, b - .18, 34, a + .28, b + .18, 36, (u, v) => u % 8 < 1 || v % 7 < 1 ? 0x7e93b8 : 0x2b4377, 0xb9c2cc);
    obj(); line(a + .18, b, 36, a + .18, b, 58, 0x59616e); lathe(a + .18, b, 57, 4, .035, 0xe8564a); obj(); line(a - .1, b + .1, 8, a - .5, b + .55, 0, 0x33363f, 5, 1); line(a + .1, b + .1, 8, a + .7, b + .3, 0, 0x33363f, 5, 1); halo(a + .18, b, 59, 9, 0xff6a50, .3, 'technik'); light(a, b + .3, 24, 1.2, 0x9fe8b0, .35, 'technik'); block(a - .3, b - .2, a + .3, b + .2); gras(a - .3, b + .2, 6, 10); pilz(a + .46, b + .1, 0xc9653f); pilz(a + .58, b + .2, 0xd87a4a, .7); info(null);
  }

  /* ---------- Bienen und Honig ---------- */
  const KASTEN = [[12.9, 13.5, 0x4f8fc4, 'Kasten Blau', 'Das ruhige Volk. Tilde sagt: Akademiker.'], [14.6, 13.35, 0xf0bc3a, 'Kasten Gelb', 'Das fleißige Volk. 31 Kilo Lindenhonig bis Juli.'], [16.3, 13.2, 0xe0705a, 'Kasten Rot', 'Das schwierige Volk. Tilde mag es am liebsten.']];
  function* bienen() {
    for (const [i, [x, y, c, n, t]] of KASTEN.entries()) {
      info(n, t); const w = .34, z = 11 + i % 2; obj(); for (const [a, b] of [[-w, -w], [w - .1, -w], [-w, w - .1], [w - .1, w - .1]]) box(x + a, y + b, 0, x + a + .1, y + b + .1, z, DUNKEL); obj(); box(x - w - .06, y - w, z, x + w + .06, y + w + .2, z + 3, 0xc99a5c, 0x9a7043);
      const S = i === 1 ? 3 : 2, f = (k, m) => (u, v, W, H) => { const q = v < 1 ? mul(c, .55) : v > H - 1.5 ? mul(c, 1.25) : u < 1 || u >= W - 1 ? mul(c, .86) : hash(u / 5 | 0, v / 3 | 0, i) < .07 ? mul(c, .92) : c; if (!k && m && v < 4 && v > 0 && Math.abs(u - W / 2) < 7) return 0x2a1c14; if (k && Math.abs(u - W / 2) < 4 && v > 8 && v < 11) return mul(c, .5); if (!k && !m) return q; const a = u - W / 2, b = v - 12; if (!k && m && i === 0 && Math.hypot(a, b) < 4) return Math.hypot(a, b) < 1.4 ? 0xffd34d : (Math.atan2(b, a) * 2.2 | 0) & 1 ? 0xffffff : 0xe4ecf4; if (!k && m && i === 1 && Math.abs(a) + Math.abs(b) < 4.5) return 0xfff2c8; if (!k && m && i === 2 && Math.abs(a) < 4 && b < 3 - Math.abs(Math.abs(a) - 2) && b > Math.abs(a) - 4) return 0xffe0d0; return q; };
      for (let k = 0; k < S; k++) { obj(); box(x - w, y - w, z + 3 + k * 17, x + w, y + w, z + 20 + k * 17, c, f(k, 1), f(k, 0)); } const h = z + 3 + S * 17; obj(); box(x - w - .05, y - w - .05, h, x + w + .05, y + w + .05, h + 4, (u, v) => hash(u / 4 | 0, v / 4 | 0) < .1 ? 0x9aa6a0 : (u | 0) % 11 < 1 ? 0x9aa4ae : 0xc4ccd4, 0x8a94a0); stein(x + (i - 1) * .06, y, h + 4, .13, 0x8a867d); block(x - w - .05, y - w, x + w + .05, y + w + .1); gras(x - .4, y + .42, 6, 9); gras(x + .42, y + .3, 5, 8);
    } yield;
    info('Bienenweide', 'Phacelia, Borretsch, Klee. Hier hat Tilde Vorfahrt.'); for (let i = 0; i < 64; i++) { const x = 11.9 + hash(i, 1) * 5.4, y = 13.95 + hash(i, 2) * .75 - (i % 4 === 0 ? 1.7 : 0); if (y > 13.4 && Math.min(Math.abs(x - 13.75), Math.abs(x - 15.45)) < .34) continue; blume(x, y, 8 + hash(i, 3) * 9, [0x8a7ee0, 0xffffff, 0xf0a0c0, 0x6f9ae8, 0xffd34d][i % 5], i % 3); if (i % 4 === 0) gras(x + .1, y, 4, 7); }
    info('Smoker und Imkerhut', 'Tilde pustet dreimal, sagt Guten Morgen und nimmt erst dann den Deckel ab.'); klotz(12.0, 14.4, 0, .2, 14, { c: 0x7a5a40 }); obj(); lathe(12.0, 14.4, 14, 10, .09, 0xb9c2cc, 0x8a94a0); lathe(12.0, 14.4, 24, 6, t => .09 * (1 - t) + .02, 0xd4dae0); box(12.07, 14.4, 15, 12.21, 14.54, 23, 0x8a5229); block(11.8, 14.2, 12.25, 14.6);
    // Honigregal
    const x = 18.5, y0 = 14.0, y1 = 15.6, X = 19.05; info('Tildes Honigregal', 'Lindenblüte, Waldtracht, Klee. Sechs Euro das Glas, Ehrlichkeit inbegriffen.');
    obj(); box(x, y0, 0, X, y1, 24, HELL, 0xa87845, (u, v, W, H) => { if (u < 2 || u > W - 2 || v > H - 2 || Math.abs(u - W / 2) < 1) return 0xc99355; const r = Math.floor(v / 6), a = (u + (r & 1) * 5) % 10, b = v % 6; return b < 1 || (a < 1) ? 0xb9803f : hash((u + (r & 1) * 5) / 10 | 0, r) < .35 ? 0xf0b82e : 0xe0a03a; }); obj(); box(x, y0, 24, x + .06, y1, 76, 0x8a6238, 0x8a6238, vplank(0xb58a55, 8)); for (const y of [y0, y1 - .07]) box(x, y, 24, X, y + .07, 76, 0xc99a5c, 0xa87845, 0xc99a5c); obj(); box(x + .05, y0 + .07, 47, X, y1 - .07, 50, 0xd9a865, HOLZ, 0xc99355);
    obj(); slope(x - .12, y0 - .16, X + .07, (y0 + y1) / 2, 80 - 24 * (y0 - .16), 0, 24, schindel(0xa8503a)); slope(x - .12, (y0 + y1) / 2, X + .07, y1 + .16, 80 + 24 * (y1 + .16), 0, -24, schindel(0xb8583e)); sideX(y0 - .1, y1 + .1, X + .04, 76, 98, (u, v, W, H) => v > (1 - Math.abs(u - W / 2) / (W / 2)) * H ? -1 : v % 8 < 1 ? 0x9a7043 : 0xc99a5c, 3, .9);
    obj(); sideX(y0 + .02, y1 - .02, X + .1, 70, 86, (u, v, W, H) => { const f = schrift('HONIG', W, H, 3, 2, -1); return f(u, v) ? 0x4a2a12 : u < 1 || v < 1 || u > W - 1 || v > H - 1 ? 0xb9781e : 0xffd860; }, 3, 1);
    info('Kasse des Vertrauens', 'Geht immer auf. Manchmal ist sogar mehr drin als weg.'); obj(); box(X - .3, 15.68, 0, X - .2, 15.78, 26, DUNKEL); box(X - .42, 15.62, 26, X - .06, 15.92, 41, (u, v, W, H) => Math.abs(v - H / 2) < 1 && u > 2 && u < W - 2 ? 0x2a1c14 : 0x6f9a8a, 0x4f7a6c, (u, v, W, H) => { const a = Math.abs(u - W / 2), b = v - 7; return a < 4 && b < 4 - Math.abs(a - 2) && b > a - 4 ? 0xf0e2c0 : 0x5a8a7a; }); block(x, y0, X + .1, y1 + .3); info(null);
  }
  const schindel = c => (u, v) => { const r = Math.floor(v / 7), o = (u + (r & 1) * 4) % 8, q = v - r * 7; return q > 6 || o < 1 ? mul(c, .62) : hash((u + (r & 1) * 4) / 8 | 0, r) < .2 ? mul(c, .85) : hash((u + (r & 1) * 4) / 8 | 0, r, 4) < .15 ? mul(c, 1.15) : c; };

  /* ---------- Hochsitz ---------- */
  function* hochsitz() {
    const { x: ox, y: oy } = Orte.get('hochsitz.oben'), x0 = ox - 1.15, x1 = ox + 1.55, y0 = oy - 1.35, y1 = oy + .85, Z = Weg.ebene[2], lx = Orte.get('hochsitz.unten').x, C = 0x9a7348;
    info('Hochsitz', 'Früher wurde hier gezielt, heute gezählt. Kiki kommt um halb sieben und sieht alles. Gefragt hat sie noch keiner.');
    const bein = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([a, b], i) => [a, b, a + (a < ox ? -.22 : .22), b + (b < oy ? -.15 : .22)]);
    obj(); for (const [a, b, c, d] of bein.slice(0, 2)) balken([c, d, 0], [a, b, Z - 4], mul(C, .8), 5); balken([bein[0][2] + .05, bein[0][3], 14], [x1 - .06, y0, Z - 20], mul(C, .68), 3); balken([bein[1][2], bein[1][3], 14], [x0 + .06, y0, Z - 20], mul(C, .68), 3); obj(); balken([bein[2][2], bein[2][3], 14], [x0, y0, Z - 20], mul(C, .8), 3); balken([bein[1][2], bein[1][3], 14], [x1, y1, Z - 20], mul(C, .8), 3); balken([bein[3][2], bein[3][3], 14], [x1, y0, Z - 20], mul(C, .74), 3);
    obj(); for (const [a, b, c, d] of bein.slice(2)) balken([c, d, 0], [a, b, Z - 4], C, 5); obj(); balken([x0 - .1, y1 + .1, 58], [x1 + .1, y1 + .1, 58], mul(C, 1.1), 4); balken([bein[2][2], bein[2][3], 14], [x0 + .3, y1, Z - 8], C, 3); balken([bein[3][2], bein[3][3], 14], [x1 - .3, y1, Z - 8], C, 3); for (const [a, b, c, d] of bein) { block(c - .1, d - .1, c + .1, d + .1); gras(c, d + .1, 7, 12); }
    obj(); box(x0 - .08, y0 - .06, Z - 6, x1 + .08, y1 + .08, Z, planks([0xb58a55, 0xa87c4c, 0xc49a63], 8, 60), (u, v) => u % 24 < 5 ? 0x6e4a2c : 0x8a6238, (u, v) => u % 20 < 4 ? 0x6e4a2c : 0x8a6238);
    yield;
    // Rückwände mit Zeichnungen
    obj(); sideY(x0, x1, y0 + .06, Z, Z + 60, vplank(0xa87c4c, 8), 2, .86); box(x0, y0, Z + 60, x1, y0 + .06, Z + 62, 0xc49a63); sideX(y0, y0 + 1.1, x0 + .06, Z, Z + 60, vplank(0x9a7043, 8), 3, .8); box(x0, y0, Z + 60, x0 + .06, y0 + 1.1, Z + 62, 0xc49a63);
    info('Vogelzeichnungen', 'Von links: Kauz, Eisvogel, Elster. Unter der Elster stehen Uhrzeiten. Sehr viele Uhrzeiten.');
    const blaetter = [[.2, 37, ['  bb  ', ' bwwb ', ' bwwb ', 'bbyybb', 'bccccb', 'bcbbcb', ' bccb ', '  yy  '], { b: 0x7a5a40, w: 0x2a2320, y: 0xd8a02c, c: 0xc9a880 }], [.66, 41, ['      tt', '    tttt', 'kkkttwt ', '   ooott', '   ooot ', '    ot  '], { t: 0x2f8fc4, k: 0x3a3a44, w: 0xffffff, o: 0xf08a3a }], [1.14, 36, ['kk       ', 'kkk      ', 'ykkwwk   ', ' kwwwkbb ', '  wwkkkbb', '   l   kk'], { k: 0x22242c, w: 0xf4f4f0, b: 0x3a6aa8, y: 0x4a4a54, l: 0x4a3a28 }], [1.72, 40, ['g   g', ' g g ', '  g  ', ' g g ', 'g   g'], { g: 0xb5402f }]];
    for (const [a, z, r, p] of blaetter) { obj(); const w = .36, h = 19; sideY(x0 + a, x0 + a + w, y0 + .09, Z + z - 9, Z + z - 9 + h, (u, v, W, H) => v > H - 2.5 && Math.abs(u - W / 2) < 1 ? 0xd8483a : v < 6 && v > 1 && (v | 0) % 2 && u > 2 && u < W - 2 ? 0x9a948a : 0xfff6dc, 9, .98); Kit.decal('y', x0 + a + w / 2, y0 + .1, Z + z - 2, r, p, 4); }
    // Sitzbank, Polster, Ablage
    info('Kikis Bank', 'Drei Polster übereinander. Elfeinhalb Stunden sind elfeinhalb Stunden.'); obj(); box(ox - .24, oy - .8, Z, ox + .22, oy + .62, Z + 15, 0xb58a55, vplank(0x8a6238, 7), vplank(0x9a7043, 7)); obj(); box(ox - .22, oy - .34, Z + 15, ox + .22, oy + .34, Z + 20, Kit.plaid(0x7a5aa8, 0xb28ad0), 0x6a4a96); obj(); lathe(ox, oy - .6, Z + 15, 12, .055, (dx, t) => t > .75 ? 0xd4dae0 : 0x3f7a5a, 0xb9c2cc); lathe(ox + .12, oy - .5, Z + 15, 5, .05, 0xe8c04a, 0x5a3418);
    // Brüstung vorne mit Lücke für die Leiter, rechts mit Ablage
    info('Fernglas-Ablage', 'Eine Leiste, genau so breit wie zwei Ellenbogen. Das Notizbuch heißt „Elster, Bd. 3“.');
    obj(); const g = (a0, a1, ax, q) => { for (const h of [14, 29]) ax === 'x' ? box(a0, q - .04, Z + h, a1, q + .04, Z + h + 4, 0xc49a63, 0xa87c4c) : box(q - .04, a0, Z + h, q + .04, a1, Z + h + 4, 0xc49a63, 0xa87c4c, 0x9a7043); }; g(x0, lx - .4, 'x', y1); g(lx + .4, x1, 'x', y1); g(y0, y1, 'y', x1); obj(); for (const p of [x0, lx - .4, lx + .4]) box(p - .05, y1 - .05, Z, p + .05, y1 + .05, Z + 34, C); box(x1 - .1, y0 + .1, Z + 33, x1 + .16, y1 - .5, Z + 36, 0xd9a865, HOLZ); obj(); box(x1 - .06, oy - .5, Z + 36, x1 + .12, oy - .14, Z + 38, 0xf4ecd8, 0x7a5aa8); obj(); box(x1 - .06, oy + .1, Z + 36, x1 + .1, oy + .18, Z + 42, 0x2f3a34); box(x1 - .06, oy + .24, Z + 36, x1 + .1, oy + .32, Z + 42, 0x2f3a34); sideX(oy + .1, oy + .18, x1 + .11, Z + 37, Z + 41, 0x8fc4e0, 9, 1);
    // Tarnnetz mit Federn
    obj(LAUB); for (let i = 0; i < 74; i++) { const y = y0 + .05 + rnd() * (y1 - y0 - .1), z = Z + 28 - rnd() ** 2 * 26, [X, Y, D] = Kit.scr(x1 + .06, y, z); leaf(X, Y, D + 3, [0x6f8a3e, 0x8a7a44, 0x55743a, 0x9a8a52][(rnd() * 4) | 0], (rnd() * 3) | 0); }
    yield;
    // Dach auf vier Stangen
    info('Hochsitz', 'Früher wurde hier gezielt, heute gezählt. Kiki kommt um halb sieben und sieht alles. Gefragt hat sie noch keiner.');
    const zd = y => 100 + (y - y0) * 9; obj(); for (const [a, b] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) box(a - .05, b - .05, Z, a + .05, b + .05, Z + zd(b), C, mul(C, .94)); obj(); const a0 = Z + 100 - 9 * y0; slope(x0 - .25, y0 - .2, x1 + .3, y1 + .28, a0, 0, 9, (u, v) => { const r = Math.floor(v / 8), k = Math.floor((u + (r & 1) * 5) / 10), q = v - r * 8, f = (u + (r & 1) * 5) % 10; if (q > 7 || f < 1) return 0x4a3a2a; const m = noise(u / 12 + 9, v / 10 + 2); return m > .6 ? (hash(u | 0, v | 0) < .3 ? 0x86ad4a : MOOS) : [0x8b6b4c, 0x7d5f43, 0x9a7a5a][(hash(k, r) * 3) | 0]; });
    const zv = Z + 100 + 9 * (y1 + .28 - y0); obj(); sideY(x0 - .25, x1 + .3, y1 + .28, zv - 5, zv - .2, 0x8a6238); sideX(y0 - .2, y1 + .28, x1 + .3, zv - 26, zv, (u, v, W, H) => { const z = (W - u) / 32 * 9 + 26 - W / 32 * 9; return v <= z && v > z - 5 ? 0x7a5632 : -1; });
    // Windspiel aus Federn und Muscheln
    info('Mauserfedern', 'Gefunden, nicht gerupft. Darauf legt Kiki Wert.'); obj(); for (let i = 0; i < 5; i++) { const x = x0 + .15 + i * .2, l = 13 + (i * 7) % 9, zt = zv - 5; line(x, y1 + .3, zt, x, y1 + .3, zt - l, 0xd9cfb8); sprite(x, y1 + .3, zt - l - 7, [' a ', 'aab', 'aab', 'aab', ' b '], [{ a: 0x3a6aa8, b: 0x22242c }, { a: 0xf4f0e4, b: 0xb5a88c }, { a: 0x8a6a4a, b: 0x5a4430 }, { a: 0xe8a23a, b: 0x9a5a20 }, { a: 0x6fa3b8, b: 0x3a5a70 }][i], 3); }
    // Leiter
    info('Leiter', 'Zwölf Sprossen. Die siebte quietscht, das ist die Klingel.'); obj(); const yo = y1 + .06, yu = Orte.get('hochsitz.unten').y - .02; for (const s of [-.24, .22]) balken([lx + s, yu, 0], [lx + s, yo, Z + 16], 0xc49a63, 3); for (let i = 1; i < 12; i++) { const t = i / 12.4, y = yu + (yo - yu) * t; line(lx - .24, y, t * (Z + 16), lx + .24, y, t * (Z + 16), i === 7 ? 0xe0b878 : 0xa87c4c, 0, 1); line(lx - .24, y, t * (Z + 16) - 1, lx + .24, y, t * (Z + 16) - 1, 0x7a5632, 0, 1); }
    Weg.boden.push([x0 + .1, y0 + .3, x1 - .1, y1 + .05, 2]); Weg.treppen.push({ a: [lx, yu + .05, 0], b: [lx, y1 - .2, 2], art: 'leiter' }); info(null);
  }

  /* ---------- Fuchsbau ---------- */
  function* fuchsbau() {
    const { x, y } = Orte.get('bau'), h = (a, b) => { const d = Math.hypot((a - x) / 1.75, (b - y) / 1.35); return d >= 1 ? 0 : 36 * (1 - d * d) ** .8 + noise(a * 4, b * 4) * 3 * (1 - d); };
    info('Fuchsbau', 'Funke und drei Welpen. Laut Detektivklub „streng geheim“, laut Pfotenabdrücken eher nicht.');
    obj(NOLINE | FLOOR); top(x - .4, y + .8, x + 2.2, y + 2.6, .5, (u, v, W, H) => { const d = Math.hypot(u / W - .36, (v / H - .3)) * 1.9, k = hash(u | 0, v | 0); return d + k * .35 > .95 ? -1 : k < .1 ? 0xa88458 : k < .4 ? 0x7a5a3a : 0x8a6844; });
    const loch = (a, b, z) => { const t = (a - x) - (b - y) * 1.0, v = (a - x) + (b - y); return v > .3 && ((t - .12) / .56) ** 2 + ((z - 9) / 12) ** 2; };
    obj(); huegel(x - 1.8, y - 1.4, x + 1.8, y + 1.4, h, (a, b, z) => { const l = loch(a, b, z), k = hash(a * 30 | 0, b * 30 | 0); if (l !== false && l < 1) return l < .72 ? 0x120c0a : 0x2c1c12; if (l !== false && l < 1.75 + k * .6) return k < .2 ? 0x9a744a : 0x7a5636; const n = noise(a * 3.4, b * 3.4); return n + z * .008 > .5 ? [0x6f9a3e, 0x5f8c38, 0x7fae48, 0x5a8234][(k * 4) | 0] : k < .15 ? 0x8a6844 : k < .5 ? 0x6b4b2e : 0x765436; });
    yield;
    // alter Stumpf obenauf, Wurzeln greifen über das Loch
    klotz(x - .1, y - .15, 32, .4, 24, { c: 0x5f4632, moos: 1, s: 0xb08a5c }); for (const [a, b, c, d, w] of [[.2, .2, 1.05, -.2, 5], [.15, .3, .75, .55, 6], [0, .3, .1, 1.0, 5], [-.3, .2, -.7, .85, 4], [.3, 0, .9, -.75, 3]]) { obj(); for (let t = 0; t <= 1; t += .012) { const q = t + Math.sin(t * 7 + a * 9) * .05, X = x + a + (c - a) * q, Y = y + b + (d - b) * t, z = Math.max(h(X, Y), 0) + 3 - t * 2, R = Math.max(1, w * (1 - t * .7)), [sx, sy, D] = Kit.scr(X, Y, z); for (let i = 0; i < R; i++) for (let j = 0; j < R; j++) put(sx + i - (R >> 1), sy + j - (R >> 1), D + 8, mul(0x7a5a40, j < 1 ? 1.25 : j > R - 2 ? .62 : hash(t * 40 | 0, i) < .2 ? .8 : 1), 9); } }
    for (const [a, b, c, s] of [[-.75, .55, 0xc9463a, 1.1], [-.6, .7, 0xd8584a, .8], [-1.2, .5, 0xe0c090, .8]]) { const z = h(x + a, y + b); obj(); lathe(x + a, y + b, z, 5 * s, .03, 0xf4ead4); lathe(x + a, y + b, z + 4 * s, 5 * s, t => .11 * s * Math.sqrt(1 - t * t * .9), (dx, t, i) => (i + (dx * 4 | 0)) % 3 === 0 ? 0xfff4ea : c, mul(c, 1.1)); }
    obj(LAUB); foliage(x - 1.25, y + .3, 24, 10, 7, 30, [0x4f8f3a, 0x3f7f36, 0x66a347]); foliage(x + 1.1, y - .6, 20, 9, 7, 26, [0x4f8f3a, 0x3f7f36, 0x66a347]); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; if (a > .05 && a < 1.5) continue; gras(x + Math.cos(a) * 1.6, y + Math.sin(a) * 1.25, 5, 8 + i % 3 * 2); }
    info('Knochen', 'Frisch poliert. Von drei Milchgebissen gleichzeitig.'); const KN = ['.oo.....oo.', 'owwo...owwo', 'owwwooowwwo', '.owwwwwwwo.', 'owwwdddwwdo', 'owdo...owdo', '.oo.....oo.'], kn = { o: 0x4a3a2a, w: 0xf6eedc, d: 0xc9bda0 }; obj(NOLINE); sprite(x + 1.6, y + 1.35, 0, KN, kn, 6); obj(NOLINE); sprite(x + .2, y + 2.0, 0, ['.o...o.', 'owo.owo', 'owwwwdo', 'odo.odo', '.o...o.'], kn, 6);
    info('Verlorener Handschuh', 'Links, Größe 10, Arbeitsleder. Jorin sucht ihn seit Mai. Den Welpen passt er.'); obj(NOLINE); sprite(x + 2.15, y + .75, 0, ['..kk.kk.kk...', '.koOkoOkoOk..', '.kookookook..', '.kooooooook..', '.kooooooookkk', '..kooooooooOk', '..kddooooookk', '..kgggggkkk..', '..kgGggGk....', '...kkkkk.....'], { o: 0xd99a3a, O: 0xf0b85a, d: 0xa8702a, g: 0x4a6a8a, G: 0x6a90b0, k: 0x3a2417 }, 6);
    info('Honigpapier', 'Klebt noch. Ein Beweisstück, das niemand gesichert hat.'); obj(NOLINE); sprite(x + 1.0, y + 2.1, 0, ['..kkk...', '.kpppkk.', 'kppggppk', 'kpgGgpdk', '.kpppdk.', '..kkkk..'], { k: 0x5a4a32, p: 0xf6ecd0, g: 0xe8a82c, G: 0xffd060, d: 0xcabf9e }, 5);
    block(x - 1.55, y - 1.2, x + .6, y + .6); block(x + .5, y - 1, x + 1.4, y + .1); block(x - 1, y + .5, x + .1, y + 1);
    info('Detektivklub „Lichtung Süd“', 'Zwei Mitglieder, ein Stempel, null gelöste Fälle. Bis Mittwoch.'); { const a = 35.9, b = 9.5; obj(); balken([a, b, 0], [a, b, 27], HOLZ, 2); obj(); sideY(a - .4, a + .4, b + .06, 17, 34, (u, v, W, H) => { const f = schrift('GEHEIM', W, H, 3), c = Math.hypot(u - W / 2 + 2, v - 5), k = Math.abs((u - W / 2 - 1.5) + (v - 2.5)) < 1 && u > W / 2 + 0 && u < W / 2 + 5; return f(u, v) ? 0xb5402f : c < 3.6 && c > 2.2 || k ? 0x3a2417 : c <= 2.2 ? 0xbfe0f0 : u < 1 || v < 1 || u > W - 1 || v > H - 1 ? 0xb08a5a : 0xe9cfa0; }, 2, 1); top(a - .4, b, a + .4, b + .06, 34, 0xf4deb4); gras(a, b + .1, 7, 10); gras(a - .3, b + .06, 5, 8); }
    info(null);
  }

  /* ---------- Wegelaternen ---------- */
  const LATERNEN = [[23.7, 22.4, 0], [22.8, 37.4, 0], [31.2, 25.6, 1], [40.6, 31.2, 1], [25.2, 16.8, 0], [36.4, 17.6, 1], [28.0, 36.8, 0], [39.6, 15.8, 0]];
  function laterne(x, y, d) {
    info('Wegelaterne', 'Lädt tagsüber, leuchtet nachts, dimmt für die Falter. Die Falter haben eine Petition gestartet.'); const C = 0x8a6238, ex = x + (d ? 0 : .42), ey = y + (d ? .42 : 0);
    stein(x + .16, y + .1, 0, .1); obj(); box(x - .08, y - .08, 0, x + .08, y + .08, 104, 0xc49a63, (u, v) => hash(u / 2 | 0, v / 13 | 0) < .16 ? mul(C, .8) : v < 6 ? 0x5a4a38 : C); obj(); d ? box(x - .04, y, 96, x + .04, ey + .08, 100, 0xb58a55, C) : box(x, y - .04, 96, ex + .08, y + .04, 100, 0xb58a55, C); balken([x, y, 82], [x + (ex - x) * .8, y + (ey - y) * .8, 96], C, 2); obj(); lathe(x, y, 104, 3, .2, 0x59616e, (dx, dy) => Math.abs(dx % .4) < .06 || Math.abs(dy % .5) < .08 ? 0x7e93b8 : 0x2b4377);
    obj(); line(ex, ey, 96, ex, ey, 92, EISEN); lathe(ex, ey, 87, 6, t => .16 * (1 - t) + .02, EISEN); obj(NOLINE | GLOW, 'laterne'); lathe(ex, ey, 74, 13, t => .1 + Math.sin(t * 3.1) * .025, (dx, t) => Math.abs(Math.abs(dx) - .55) < .1 ? 0x59512f : t > .3 && t < .7 && Math.abs(dx) < .3 ? 0xfffbe0 : 0xffdf90, 0xffe9ad); obj(); lathe(ex, ey, 71, 3, .12, EISEN); halo(ex, ey, 80, 46, 0xffc06a, .46, 'laterne'); light(ex, ey, 50, 4.3, 0xffb85c, .9, 'laterne'); block(x - .12, y - .12, x + .12, y + .12); gras(x - .1, y + .1, 6, 9); gras(x + .2, y, 4, 7); info(null);
  }

  function* bauen() {
    yield* holzplatz(); yield; yield* garten(); yield; yield* feuerstelle(); yield;
    info('Festtafel', 'Gesa hat sie Montag früh aufgebockt. Bis Sonntag wird hier gegessen, gestritten und abgestimmt.'); tafel(26.8, 24.3); info(null); for (const y of [24.3, 28.1]) { block(24.95, y - .37, 28.65, y + .37); block(25.0, y - 1.11, 28.6, y - .73); block(25.0, y + .73, 28.6, y + 1.11); }
    anzeige(); wegweiser(); station(); yield; yield* bienen(); yield; yield* hochsitz(); yield; yield* fuchsbau(); yield; for (const l of LATERNEN) laterne(...l);
    // Bühne: der Platz ist die ganze Woche belegt, begehbar über die Treppe vorne
    const B = Platz.B; block(B.x0 - .1, B.y0 - .25, B.x1 + .1, B.y0 + .4); block(B.x0 - .1, B.y0, B.x0 + .15, B.y1); block(B.x1 - .15, B.y0, B.x1 + .1, B.y1); block(B.x0, B.y1 - .15, B.tx0, B.y1 + .1); block(B.tx1, B.y1 - .15, B.x1, B.y1 + .1);
    Weg.hoehen.push([B.x0, B.y0, B.x1, B.y1, B.h, 0, 2], [B.tx0, B.y1, B.tx1, B.y1 + .5, B.h / 2, 0, 2]); block(30.2, 21.4, 33.6, 22.4); info(null);
  }
  const B = { x0: 34.2, y0: 21.2, x1: 39.4, y1: 24.9, h: 12, tx0: 36.3, tx1: 37.3 };
  return { bauen, B, LATERNEN, KASTEN, flaeche, huegel, stamm, balken, klotz, stein, blume, gras, pilz, tafel, scheite, schrift, ringe, rinde, schindel, kerbholz, sonnenblume, kuerbis, HOLZ, HELL, DUNKEL, EISEN, RINDE, SCHNITT, STROH, klemm };
})();
