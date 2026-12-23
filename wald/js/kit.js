'use strict';
/* Baukasten: Muster, Möbel, Pflanzen (Grundstock aus dem Weihnachtscafé Fuchsbau).
   Nebenbei sammelt er, was Licht und Leben später brauchen: Sitzplätze, Hindernisse, Lampen, Kerzen. */
const Kit = (() => {
  const { obj, rnd, hash, noise, mul, mix, put, top, sideY, sideX, slope, box, lathe, line, leaf, foliage, frond, sprite, NOLINE, GLOW, LAMP, PANE } = PX;
  const Z1 = Orte.Z1;                                    // Fußboden im Obergeschoss
  const seats = [], blocks = [], bulbs = [], lights = [], halos = [], shadows = [], steam = [], candles = [], smoke = [], hot = {};
  const lvl = z => z >= Z1 ? 1 : 0;
  const block = (x0, y0, x1, y1, l = 0) => blocks.push([x0, y0, x1, y1, l]);
  const shade = (x0, y0, x1, y1, z) => shadows.push([x0, y0, x1, y1, z]);
  const G = g => typeof g === 'string' ? g : 'haus';       // Lichtgruppe: wann eine Lampe brennt, steht in licht.js
  const light = (x, y, z, r, c, p = 1, g) => lights.push({ x, y, z, r, c, p, g: G(g) });   // r in Kacheln
  const halo = (x, y, z, r, c = 0xffb45a, p = .3, g) => halos.push({ x, y, z, r, c, p, g: G(g) });   // r in Pixeln
  const bulb = (x, y, z, c = 0xffd98a, s = 1, g) => bulbs.push({ x, y, z, c, s, p: rnd() * 6.28, g: G(g) });   // Lämpchen einer Lichterkette
  const scr = (x, y, z) => [Math.round((x - y) * 32), Math.round((x + y) * 16 - z), Math.round(48 * (x + y) + z)];
  const WOOD = 0xb9743a, HONEY = 0xd9944a, DARK = 0x6e3f26, TEAL = 0x2f7f78, CREAM = 0xf3e6cc, RED = 0xb52b30, GREEN = 0x2f6a4a, GOLD = 0xe3b04b, IRON = 0x323844;

  /* ---------- Muster ---------- */
  const planks = (cols, w = 8, len = 74) => (u, v) => {
    const r = Math.floor(v / w), o = hash(r, 3) * len, k = Math.floor((u + o) / len), f = ((u + o) % len + len) % len, q = v - r * w;
    const c = cols[(hash(r, k) * cols.length) | 0];
    if (q < 1) return mul(c, .62); if (f < 1.6) return mul(c, .6);
    if (q < 2) return mul(c, 1.13);
    if (f > 3 && f < 5 && q > 3.4 && q < 5) return mul(c, .8);
    return hash(Math.floor(u / 9), r, Math.floor(q / 2)) < .1 ? mul(c, .9) : c;
  };
  const brick = (cols, bw = 16, bh = 7, m = 0x5b3326) => (u, v) => {
    const r = Math.floor(v / bh), q = v - r * bh, o = r % 2 ? bw / 2 : 0, k = Math.floor((u + o) / bw), f = u + o - k * bw;
    if (q < 1 || f < 1) return m;
    const c = cols[(hash(k, r) * cols.length) | 0];
    return q >= bh - 1 ? mul(c, 1.2) : f >= bw - 1 || q < 2 ? mul(c, .84) : hash(Math.floor(u), Math.floor(v)) < .05 ? mul(c, .88) : c;
  };
  const BR = brick([0xa9543a, 0x9c4a33, 0xb35f41, 0x92432f, 0xa95a40]);
  const STONE = brick([0xb7b0a2, 0xa69f92, 0xc9c2b4, 0x978f83], 14, 9, 0x6a635a);
  const vplank = (c, w = 10) => (u, v) => { const q = u % w; return q < 1 ? mul(c, .55) : q < 2 ? mul(c, 1.18) : hash(Math.floor(u / w), Math.floor(v / 17)) < .25 && q > 4 && q < 6 ? mul(c, .9) : c; };
  const frame = (t, c, w = 2) => (u, v, W, H) => u < w || v < w || u >= W - w || v >= H - w ? ((u < 1 || v >= H - 1) ? mul(c, 1.25) : c) : typeof t === 'function' ? t(u, v, W, H) : t;
  const grain = c => (u, v) => { const n = noise(u / 14, v / 2.2); return n > .72 ? mul(c, 1.08) : n < .27 ? mul(c, .9) : c; };
  const plaid = (a, b, c = 0xf3e6cc, s = 8) => (u, v) => { const p = ((u % s) + s) % s, q = ((v % s) + s) % s; return p < 1 || q < 1 ? c : (p < s * .55) !== (q < s * .55) ? mix(a, b, .5) : p < s * .55 ? a : b; };
  const knit = c => (u, v) => (Math.floor(u) + (Math.floor(v / 2) & 1)) % 3 === 0 ? mul(c, .8) : (Math.floor(v) & 1) ? mul(c, 1.08) : c;

  /* ---------- Fenster ---------- */
  const night = (u, v, W, H) => {                        // Blick hinaus: Sterne, verschneite Hügel und Tannen
    const t = v / H; let c = mix(0x4d5fa6, 0x18214c, Math.min(1, t * 1.2)); if (hash(u | 0, v | 0, 9) < .012 && t > .5) c = 0xdfe8ff;
    const hill = .2 + Math.sin(u / 11 + 1) * .045 + Math.sin(u / 5) * .012;
    for (const [k, w, col] of [[0, 15, 0x3b4f8e], [7, 11, 0x24386e]]) { const i = Math.floor((u + k) / w), f = Math.abs((u + k) % w - w / 2), hh = hill + .13 + hash(i, k) * .13 - f / w * (.34 + hash(i, 2) * .1); if (t < hh) c = hh - t < .035 && f > 1 ? 0xcfdbf7 : col; }
    if (t < hill) c = t > hill - .03 ? 0xf2f6ff : t > hill - .09 ? 0xd3def6 : 0xb3c3ea;
    if (t < .04 + noise(u / 6, 2) * .06) c = 0xffffff;
    return c;
  };
  function win(ax, a, b, z, w, h, o = {}) {               // ax 'y': Wand y=b, 'x': Wand x=b; a = linke/hintere Kante
    const cols = o.cols || 2, rows = o.rows || 3, c = o.c || 0xeadcc0, E = 3;
    const pane = (u, v, W, H) => { const p = (u - E) / ((W - 2 * E) / cols), q = (v - E) / ((H - 2 * E) / rows), pw = (W - 2 * E) / cols, ph = (H - 2 * E) / rows; if (u < E || v < E || u >= W - E || v >= H - E) return -1; const fu = (p % 1) * pw, fv = (q % 1) * ph; return (fu < 1.6 && p >= 1) || (fv < 1.6 && q >= 1) ? -1 : (fu < 2 || fu > pw - 2) && fv < 5 && (fu < 1 || fv < 3) ? 0xdfe9ff : (o.view || night)(u, v, W, H); };
    const fr = (u, v, W, H) => pane(u, v, W, H) >= 0 ? -1 : u < 1 || v >= H - 1 ? mul(c, 1.12) : u >= W - 1 || v < 1 ? mul(c, .7) : (u < E || v < E || u >= W - E || v >= H - E) ? c : mul(c, .88);
    obj(o.flag || 0);
    if (ax === 'y') { sideY(a, a + w, b + .08, z, z + h, pane, PANE, 1); box(a, b, z, a + w, b + .08, z + h, c, fr, c); box(a - .08, b, z - 4, a + w + .08, b + .24, z, 0xf6ecd6, 0xd9c7a2); }
    else { sideX(a, a + w, b + .08, z, z + h, pane, PANE, 1); box(b, a, z, b + .08, a + w, z + h, c, c, fr); box(b, a - .08, z - 4, b + .24, a + w + .08, z, 0xf6ecd6, 0xd9c7a2); }
  }
  function curtains(ax, a, b, z, w, h, c = RED) {         // zwei geraffte Vorhänge an der Stange
    const fold = (u, v, W, H, s) => { const t = v / H, tie = .36, lim = W * (t > tie ? .5 + .5 * Math.pow((t - tie) / (1 - tie), .6) : .5 + .35 * (tie - t) / tie), q = s > 0 ? u : W - u; if (q > lim) return -1; if (Math.abs(t - tie) < .022) return GOLD; const f = Math.floor(q / lim * 4 * 2) % 2; return t > .95 ? mul(c, .72) : f ? mul(c, .8) : mul(c, 1.1); };
    const W = .42; obj();
    if (ax === 'y') { sideY(a - .1, a - .1 + W, b + .13, z - 6, z + h + 5, (u, v, w2, h2) => fold(u, v, w2, h2, 1), 9); sideY(a + w + .1 - W, a + w + .1, b + .13, z - 6, z + h + 5, (u, v, w2, h2) => fold(u, v, w2, h2, -1), 9); obj(); box(a - .18, b + .1, z + h + 4, a + w + .18, b + .16, z + h + 7, GOLD, 0xb98a3a); }
    else { sideX(a + w + .1 - W, a + w + .1, b + .13, z - 6, z + h + 5, (u, v, w2, h2) => fold(u, v, w2, h2, 1), 9, .74); sideX(a - .1, a - .1 + W, b + .13, z - 6, z + h + 5, (u, v, w2, h2) => fold(u, v, w2, h2, -1), 9, .74); obj(); box(b + .1, a - .18, z + h + 4, b + .16, a + w + .18, z + h + 7, GOLD, 0xb98a3a); }
  }
  function decal(ax, a, b, z, rows, pal, bias = 3) {      // Pixelbild flach an der Wand, a = Mitte
    const w = rows[0].length, h = rows.length;
    rows.forEach((r, j) => { for (let i = 0; i < w; i++) { const c = pal[r[i]]; if (c === undefined) continue; const o = (i - w / 2 + .5) / 32, x = ax === 'y' ? a + o : b, y = ax === 'y' ? b : a - o, zz = z + h - 1 - j; put(Math.floor((x - y) * 32), Math.round((x + y) * 16 - zz), Math.round(48 * (x + y) + zz) + bias, c, 10); } });
  }
  function arch(ax, a, b, z) {                            // Schwibbogen auf dem Fenstersims
    obj(NOLINE | GLOW); decal(ax, a, b + .2, z, ['...........f...........', '...........w...........', '......f...ddd...f......', '......w.dd...dd.w......', '...f...dd.....dd...f...', '...w..dd...s...dd..w...', '.....dd...sss...dd.....', 'f...dd....sss....dd...f', 'w..dd...g..n..g...dd..w', '..dd...ggg.n.ggg...dd..', '.dd...ggggrrrgggg...dd.', 'ddddddddddddddddddddddd'], { f: 0xfff4b8, w: 0xf6ecd8, d: 0xc07a3c, g: 0x2f8a4c, r: 0xc9353a, s: 0xffd34d, n: 0x7a4527 });
    const p = ax === 'y' ? [a, b + .25] : [b + .25, a]; halo(p[0], p[1], z + 6, 22, 0xffb45a, .34); light(p[0] + .2, p[1] + .2, z + 8, 1.5, 0xffb45a, .4);
  }

  /* ---------- Bilder ---------- */
  const pic = k => (u, v, W, H) => {
    if (k === 0) { const y = v / H, r = noise(u / 7, 3) * .12; return y > .3 + r + .02 ? (Math.hypot(u - W * .7, v - H * .78) < 3.5 ? 0xfff2c8 : hash(u | 0, v | 0, 2) < .03 ? 0xffffff : 0x31437f) : y > .27 + r ? 0xffffff : y > .12 ? 0xc7d4f2 : 0xe9efff; }     // Winterlandschaft
    if (k === 1) { const x = Math.abs(u - W / 2), y = v / H; return y > .16 && x < (1 - y) * W * .46 && y < .92 ? ((Math.floor(v / 4) + Math.floor(u / 3)) % 5 === 0 ? 0xffd34d : (Math.floor(v / 5) % 2 ? 0x2f7a45 : 0x276a3b)) : y <= .16 && y > .06 && x < 2 ? 0x7b4c2a : 0xf3e6cc; }      // Tanne
    if (k === 2) { const x = Math.abs(u - W / 2), y = v - H * .5; if (y > -9 && y < 0 && x < 8.5 + y * .85) return y < -6.5 && x < 1.6 ? 0x222230 : x < 2.2 + (y + 9) * .15 || y > -2 && x > 6 ? 0xe07a30 : 0xfff4e2; if (y >= 0 && y < 6 && x < 8.5) return Math.abs(x - 4.4) < 1.1 && y < 2.6 ? 0x222230 : 0xe07a30; if (y >= 6 && y < 13 && Math.abs(x - 6) < (13 - y) * .5) return y < 10 && Math.abs(x - 6) < 1 ? 0x5a2d1c : 0xc9622a; return 0xf3e6cc; }   // Fuchsporträt
    if (k === 3) { const x = u - W / 2, y = v - H * .42; if (y > 6 && y < 15 && Math.abs(x) < 9 - (y - 6)) return 0xc9353a; if (y > 4 && y <= 7 && Math.abs(x) < 9) return 0xfff8ea; return Math.abs(x) < 9 - Math.abs(y - 1) * .8 && y > -9 ? (Math.abs(Math.abs(x) - 3) < 1 && Math.abs(y - 1) < 1 ? 0x222230 : y < -3 ? 0xfff1df : 0xe8772e) : 0x24505a; }   // Fuchs mit Mütze
    return (Math.floor(u / 6) + Math.floor(v / 6)) % 2 ? RED : CREAM;
  };
  function picture(ax, a, b, z, w, h, t, c = 0xc9973f) { obj(); if (ax === 'y') box(a, b, z, a + w, b + .06, z + h, c, frame(t, c, 3)); else box(b, a, z, b + .06, a + w, z + h, c, c, frame(t, c, 3)); }

  /* ---------- Möbel ---------- */
  const oriented = (x, y, z, dir) => (a0, b0, z0, a1, b1, z1, t, s) => {    // a: Breite, b: Tiefe (hinten negativ)
    if (dir === 1) box(x + a0, y + b0, z + z0, x + a1, y + b1, z + z1, t, s); else if (dir === 3) box(x + a0, y - b1, z + z0, x + a1, y - b0, z + z1, t, s);
    else if (dir === 0) box(x + b0, y + a0, z + z0, x + b1, y + a1, z + z1, t, s); else box(x - b1, y + a0, z + z0, x - b0, y + a1, z + z1, t, s);
  };
  const placeOn = (t, x, y) => t && { x: t.x + (x - t.x) * t.k, y: t.y + (y - t.y) * t.k, z: t.z };
  function chair(x, y, z, dir, c = HONEY, seat, tbl) {
    obj(); const s = .25, d = mul(c, .82);
    for (const [a, b] of [[-s, -s], [s - .1, -s], [-s, s - .1], [s - .1, s - .1]]) box(x + a, y + b, z, x + a + .1, y + b + .1, z + 17, d);
    box(x - s - .02, y - s - .02, z + 17, x + s + .02, y + s + .02, z + 21, frame(seat || mul(c, 1.08), c, 2), c);
    const back = (x0, y0, x1, y1, hor) => {
      for (let i = 0; i < 4; i++) { const t = i / 3 * .43; box(hor ? x0 + t : x0, hor ? y0 : y0 + t, z + 20, hor ? x0 + t + .09 : x1, hor ? y1 : y0 + t + .09, z + 41, d); }
      box(x0 - .02, y0 - .02, z + 39, x1 + .02, y1 + .02, z + 46, mul(c, 1.12), grain(c));
    };
    if (dir === 0) back(x - s - .04, y - s, x - s + .06, y + s + .02); if (dir === 2) back(x + s - .06, y - s, x + s + .04, y + s + .02);
    if (dir === 1) back(x - s, y - s - .04, x + s + .02, y - s + .06, 1); if (dir === 3) back(x - s, y + s - .06, x + s + .02, y + s + .04, 1);
    shade(x - s, y - s, x + s, y + s, z); block(x - .24, y - .24, x + .24, y + .24, lvl(z));
    const q = { x, y, z, dir, l: lvl(z), table: tbl, place: placeOn(tbl, x, y) }; seats.push(q); return q;
  }
  function rtable(x, y, z, r = .46, c = WOOD, cloth) {
    obj(); lathe(x, y, z, 3, .26, 0x39465c, 0x46566f); lathe(x, y, z + 3, 25, t => .07 + (t < .15 ? .05 : 0), 0x39465c);
    if (cloth) { lathe(x, y, z + 19, 12, t => r + .05 - t * .02, dx => (Math.floor((dx + 1) * 9) & 1) ? cloth : mul(cloth, .84), cloth); }
    lathe(x, y, z + 28, 4, r, cloth || mul(c, .8), (dx, dy) => { const q = Math.hypot(dx, dy); if (cloth) return q > .9 ? CREAM : q > .78 && q < .84 ? GOLD : cloth; return q > .86 ? mul(c, 1.18) : noise(dx * 9 + dy * 9 + 40, dy * 3 + 9) > .6 ? mul(c, .92) : c; });
    shade(x - r * .8, y - r * .8, x + r * .8, y + r * .8, z); block(x - .3, y - .3, x + .3, y + .3, lvl(z));
    return { x, y, z: z + 32, k: .34 / .85 };
  }
  function set2(x, y, z, axis, c, seat, cloth) {
    const t = rtable(x, y, z, .46, c === HONEY ? WOOD : c, cloth), q = .84;
    if (axis === 'x') { chair(x - q, y, z, 0, c, seat, t); chair(x + q, y, z, 2, c, seat, t); } else { chair(x, y - q, z, 1, c, seat, t); chair(x, y + q, z, 3, c, seat, t); }
    return t;
  }
  const tufted = c => (u, v) => (Math.floor(u) % 14 === 7 && Math.floor(v) % 10 === 5) ? mul(c, .55) : mul(c, 1.05);
  function sofa(x, y, z, dir, n, c = TEAL, tbl, o = {}) {
    obj(); const L = n * .62 / 2 + .16, D = .42, hor = dir === 1 || dir === 3, l = mul(c, 1.14), d = mul(c, .9), b = oriented(x, y, z, dir), out = [];
    for (const s of [-L + .03, L - .13]) for (const q of [-D + .04, D - .14]) b(s, q, 0, s + .1, q + .1, 5, DARK);
    b(-L, -D, 4, L, D, 13, d); b(-L, -D, 13, L, -D + .2, 40, l, c); b(-L, -D, 13, -L + .16, D, 27, l, c); b(L - .16, -D, 13, L, D, 27, l, c);
    for (let i = 0; i < n; i++) {
      const a = -L + .16 + i * .62; b(a + .01, -D + .2, 13, a + .61, D + .02, 20, tufted(c), c);
      const sx = hor ? x + a + .31 : x + (dir === 0 ? .06 : -.06), sy = hor ? y + (dir === 1 ? .06 : -.06) : y + a + .31, q = { x: sx, y: sy, z, dir, l: lvl(z), soft: 1, table: tbl, place: tbl && { x: tbl.x + (sx - tbl.x) * .3, y: tbl.y + (sy - tbl.y) * .3, z: tbl.z } };
      seats.push(q); out.push(q);
    }
    if (o.throw) { obj(); const p = plaid(o.throw, mul(o.throw, .7)); b(L - .62, -D - .03, dir === 3 || dir === 2 ? 14 : 30, L - .1, -D + .23, 42, p, p); }   // Decke über der Lehne
    if (hor) { shade(x - L, y - D, x + L, y + D, z); block(x - L, y - D, x + L, y + D, lvl(z)); } else { shade(x - D, y - L, x + D, y + L, z); block(x - D, y - L, x + D, y + L, lvl(z)); }
    return out;
  }
  function armchair(x, y, z, dir, c, tbl, o = {}) {       // Ohrensessel
    obj(); const L = .46, D = .44, l = mul(c, 1.14), d = mul(c, .88), b = oriented(x, y, z, dir);
    for (const s of [-L + .03, L - .13]) for (const q of [-D + .04, D - .14]) b(s, q, 0, s + .1, q + .1, 6, DARK);
    b(-L, -D, 5, L, D, 14, d); b(-L, -D, 14, L, -D + .2, 56, (u, v) => l, tufted(c));
    b(-L, -D + .2, 14, -L + .14, -D + .42, 47, l, c); b(L - .14, -D + .2, 14, L, -D + .42, 47, l, c);
    b(-L, -D + .4, 14, -L + .17, D, 28, l, c); b(L - .17, -D + .4, 14, L, D, 28, l, c); b(-L + .17, -D + .2, 14, L - .17, D + .03, 21, tufted(c), c);
    if (o.throw) { obj(); const p = plaid(o.throw, mul(o.throw, .7)); b(L - .19, -.1, 13, L + .03, .3, 30, p, p); }
    const q = { x: x + (dir === 0 ? .05 : dir === 2 ? -.05 : 0), y: y + (dir === 1 ? .05 : dir === 3 ? -.05 : 0), z, dir, l: lvl(z), soft: 1, table: tbl, place: placeOn(tbl, x, y) }; seats.push(q);
    shade(x - L, y - L, x + L, y + L, z); block(x - .44, y - .44, x + .44, y + .44, lvl(z)); return q;
  }
  function cushion(x, y, z, c, ax = 'y') { obj(); const t = (u, v, W, H) => u < 1 || v < 1 || u > W - 1 || v > H - 1 ? mul(c, .8) : (Math.floor(u / 3) + Math.floor(v / 3)) % 2 ? c : mul(c, 1.2); ax === 'y' ? box(x - .17, y - .06, z, x + .17, y + .06, z + 12, mul(c, 1.1), t, c) : box(x - .06, y - .17, z, x + .06, y + .17, z + 12, mul(c, 1.1), c, t); }
  function lowtable(x, y, z, w, d, c = WOOD, h = 18, cloth) {
    obj(); for (const a of [-w, w - .12]) for (const b of [-d, d - .12]) box(x + a, y + b, z, x + a + .12, y + b + .12, z + h, mul(c, .8));
    box(x - w, y - d, z + h, x + w, y + d, z + h + 4, planks([c, mul(c, 1.08), mul(c, .95)], 9, 200), mul(c, .9));
    if (cloth) { obj(); box(x - w * .45, y - d - .02, z + h - 3, x + w * .45, y + d + .02, z + h + 5, cloth, cloth); }
    shade(x - w, y - d, x + w, y + d, z); block(x - w, y - d, x + w, y + d, lvl(z)); return { x, y, z: z + h + 4, k: .4 };
  }
  function pouf(x, y, z, r, h, c) { obj(); lathe(x, y, z, h, t => r * (.86 + .14 * Math.sin(t * 3.14)), (dx, t, i) => (Math.floor((dx + 1) * 8) + (i >> 1)) % 3 ? c : mul(c, .82), (dx, dy) => Math.hypot(dx, dy) < .16 ? mul(c, .7) : (Math.floor(Math.atan2(dy, dx) * 4) & 1) ? c : mul(c, 1.12)); shade(x - r * .7, y - r * .7, x + r * .8, y + r * .7, z); }
  function bench(x0, y0, x1, y1, z, h, c, cush) { obj(); box(x0, y0, z, x1, y1, z + h, c, vplank(c, 9), vplank(c, 9)); if (cush) { obj(); box(x0 + .02, y0 + .02, z + h, x1 - .02, y1 - .02, z + h + 5, plaid(cush, mul(cush, .72)), mul(cush, .9)); } }
  const books = cols => (u, v, W, H) => {
    if (u < 2 || u >= W - 2 || v >= H - 3) return mul(WOOD, .95);
    const sh = 21, r = Math.floor(v / sh), q = v - r * sh; if (q < 3) return q > 2 ? mul(WOOD, 1.2) : mul(WOOD, .8);
    let k = 0, a = 0; while (k < 90) { const w = 2 + (hash(k, r, W | 0) * 3 | 0); if (u < a + w) { const hh = 10 + hash(k, r, 7) * 7, gap = hash(k >> 3, r, 3) < .16; if (gap || q - 3 > hh) return 0x3b2117; const c = cols[(hash(k, r, 11) * cols.length) | 0]; return u < a + 1 ? mul(c, .6) : (q > hh - 1 && q < hh + 1) ? mul(c, 1.3) : c; } a += w; k++; }
    return 0x3b2117;
  };
  const BOOK = [0xb8434a, 0xd9a441, 0x3a7394, 0x4f8a6a, 0xeee0c4, 0x7a4f86, 0xc9653f, 0x2e4057, 0xb08a2a];
  const BOOKS = books(BOOK);
  function bookstack(x, y, z, n = 3) { for (let i = 0; i < n; i++) { obj(); const c = BOOK[(hash(x * 9 | 0, i, 5) * BOOK.length) | 0], o = (hash(i, y * 7 | 0) - .5) * .06; box(x - .15 + o, y - .11, z + i * 4, x + .15 + o, y + .11, z + i * 4 + 4, c, (u, v) => v > 1 && v < 3 ? 0xf3ead7 : c, c); } }
  function shelfY(x, y, z, w, items) { obj(); box(x, y, z, x + w, y + .3, z + 3, WOOD, mul(WOOD, .85)); items && items(x, y + .15, z + 3); }

  /* ---------- Teppiche ---------- */
  function rug(x0, y0, x1, y1, z, c, c2, c3) {            // Nordisches Muster mit Fransen
    top(x0, y0, x1, y1, z, (u, v, W, H) => {
      const e = Math.min(u, W - u), g = Math.min(v, H - v), m = Math.min(e, g); if (e < 3) return (Math.floor(v) & 1) ? CREAM : -1; if (m < 5) return c2; if (m < 7) return c;
      if (m < 13) return (Math.floor(u / 3) + Math.floor(v / 3)) % 2 ? c3 : c; if (m < 15) return c2;
      const p = ((u - W / 2) % 24 + 36) % 24 - 12, q = ((v - H / 2) % 24 + 36) % 24 - 12, a = Math.abs(p), b = Math.abs(q);
      return a + b < 3 ? c2 : (a < 1.2 || b < 1.2) && a + b < 9 ? c3 : Math.abs(a - b) < 1.1 && a + b < 11 ? c3 : a > 10.8 || b > 10.8 ? mul(c, .86) : c;
    });
  }
  function rrug(x, y, z, r, c, c2) { lathe(x, y, z, 1, r, c, (dx, dy) => { const q = Math.hypot(dx, dy); return q > .95 ? mul(c2, .7) : q > .86 ? c2 : q > .8 ? c : q > .52 && q < .6 ? c2 : q < .2 ? c2 : (Math.floor(q * 26) & 1) ? mul(c, .93) : c; }); }

  /* ---------- Pflanzen ---------- */
  function pot(x, y, z, r, h, c) { lathe(x, y, z, h, t => r * (.68 + .32 * t) * (t > .8 ? 1.12 : 1), (dx, t) => t > .78 ? mul(c, 1.1) : c, (dx, dy) => Math.hypot(dx, dy) > .8 ? mul(c, 1.2) : 0x3a2517); }
  function plant(x, y, z, kind, s = 1, c = 0xc4693d, noblock) {
    obj(); if (!noblock) { block(x - .25, y - .25, x + .25, y + .25, lvl(z)); shade(x - .2 * s, y - .2 * s, x + .28 * s, y + .2 * s, z); }
    const ph = 15 * s; pot(x, y, z, .2 * s, ph, c); obj();
    if (kind === 'palm') for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283, q = i % 3; frond(x, y, z + ph - 1, Math.cos(a) * (22 + q * 3) * s, (26 + q * 9) * s, (14 + (1 - q) * 9 - Math.sin(a) * 12) * s, 2.4 * s, [0x3f9a3a, 0x2f8437, 0x5cb047][q], 24 * s | 0); }
    if (kind === 'bush') foliage(x, y, z + ph + 13 * s, 15 * s, 14 * s, 130 * s);
    if (kind === 'star') foliage(x, y, z + ph + 9 * s, 14 * s, 12 * s, 74 * s, undefined, 0xd8323a);                                            // Weihnachtsstern
    if (kind === 'fern') for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; frond(x, y, z + ph, Math.cos(a) * 17 * s, 15 * s, (16 - Math.sin(a) * 9) * s, 1.4, i % 2 ? 0x4aa444 : 0x368b3c, 18 * s | 0); }
  }

  /* ---------- Tannengrün ---------- */
  const FIR = [0x34804a, 0x2a6e3f, 0x40935a, 0x25603a];
  function tuft(sx, sy, d, len, ang, c) {                 // kleines Nadelbüschel
    for (let k = -2; k <= 2; k++) { const a = ang + k * .4, l = len - Math.abs(k) * .8, cx = Math.cos(a), sn = Math.sin(a) * .85; for (let i = 0; i < l; i++) put(Math.round(sx + cx * i), Math.round(sy + sn * i), d + i * .2, mul(c, .6 + i / l * .62), 9); }
  }
  const BOW = [' ###   ### ', '#rrr# #rrr#', '#rlrr#rrlr#', '#rrrr#rrrr#', ' ###r#r### ', '  #rr#rr#  ', ' #rr# #rr# ', ' #r#   #r# ', '  #     #  '];
  function bow(x, y, z, c = 0xc9303a, bias = 12) { obj(NOLINE); sprite(x, y, z, BOW, { '#': mul(c, .38), r: c, l: mul(c, 1.35) }, bias); }
  // Girlande zwischen zwei Punkten: Tannengrün, Beeren, Lichter
  function swag(a, b, sag = 10, o = {}) {
    const A = scr(...a), B = scr(...b), len = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(4, len / 2 | 0), at = t => { const s = sag * 4 * t * (1 - t); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - s]; };
    obj(); for (let i = 0; i <= n; i++) { const [x, y, z] = at(i / n), sx = (x - y) * 32, sy = (x + y) * 16 - z, d = 48 * (x + y) + z + (o.bias || 6); for (let k = 0; k < 2; k++) tuft(sx, sy, d + k, (o.w || 5) - rnd() * 1.4, rnd() * 6.283, FIR[(i + k) % 4]); if (i % 7 === 3) { const c = 0xd23b3b; put(Math.round(sx), Math.round(sy) + 1, d + 8, c, 9); put(Math.round(sx) + 1, Math.round(sy) + 1, d + 8, mul(c, .75), 9); put(Math.round(sx), Math.round(sy), d + 8, mul(c, 1.35), 9); } }
    const m = Math.max(1, Math.round(len / (o.gap || 11))); for (let i = 0; i < m; i++) { const [x, y, z] = at((i + .5) / m); bulb(x, y, z - 1, o.cols ? o.cols[i % o.cols.length] : 0xffd98a, o.big || 1); }
    if (o.bow) bow(...a, o.bow);
  }
  function wreath(ax, a, b, z, R = 13, c) {               // Kranz an der Wand
    obj(); const w = ax === 'y' ? 1 : -1, x0 = ax === 'y' ? a : b, y0 = ax === 'y' ? b : a, [X, Y, D] = scr(x0, y0, z), n = R * 4;
    for (let i = 0; i < n; i++) { const t = i / n * 6.283, dx = Math.cos(t) * R, dy = Math.sin(t) * R; tuft(X + dx, Y - dy + dx * .5 * w, D + 8 + dy + dx * 1.5 * w, R * .42, rnd() * 6.283, FIR[i % 4]); if (i % 6 === 2) for (const [p, q, k] of [[0, 0, 1.3], [1, 0, 1], [0, 1, .9], [1, 1, .7]]) put(Math.round(X + dx) + p, Math.round(Y - dy + dx * .5 * w) + q, D + 16 + dy + dx * 1.5 * w, mul(0xd23b3b, k), 9); }
    for (let i = 0; i < 7; i++) { const t = (i + .3) / 7 * 6.283; bulb(x0 + (ax === 'y' ? Math.cos(t) * R / 32 : .05), y0 + (ax === 'y' ? .05 : -Math.cos(t) * R / 32), z + Math.sin(t) * R); }
    bow(x0 + (ax === 'y' ? 0 : .03), y0 + (ax === 'y' ? .03 : 0), z - R - 5, c);
  }
  const STAR = ['......o......', '......o......', '.....oyo.....', '.....oyo.....', '....oywyo....', 'oooyywwwyyooo', '.ooywwwwwyoo.', '...oywwwyo...', '...oywwwyo...', '..oyywyywyo..'.slice(0, 13), '..oyo...oyo..', '.oyo.....oyo.', '.oo.......oo.'];
  function star(x, y, z, bias = 90, r = 34) { obj(NOLINE | GLOW); sprite(x, y, z, STAR, { o: 0xf0a030, y: 0xffd860, w: 0xfffbe0 }, bias); halo(x, y, z + 6, r, 0xffc860, .5); }
  const HERRN = ['......o......', '......o......', '..o..oyo..o..', '...o.oyo.o...', '....oywyo....', '..ooywwwyoo..', 'ooyywwwwwyyoo', '..ooywwwyoo..', '....oywyo....', '...o.oyo.o...', '..o..oyo..o..', '......o......', '......o......'];
  function herrnhuter(x, y, z, c = 0xffd860, bias = 20) { obj(NOLINE | GLOW); line(x, y, z + 13, x, y, z + 26, 0x3a2a20); sprite(x, y, z, HERRN, { o: mul(c, .86), y: c, w: 0xfffbe0 }, bias); halo(x, y, z + 6, 26, c, .4); light(x, y, z + 4, 1.8, 0xffc070, .35); }

  // Großer Christbaum. Zweige in Etagen, von hinten nach vorn gezeichnet
  function fir(x, y, z, h, r, o = {}) {
    const bx = (x - y) * 32, S = x + y, D0 = 48 * S, T = o.tiers || 9, tips = [];
    obj(); lathe(x, y, z, h * .2, .075 * r / 46 + .03, 0x6b4226);
    obj();
    for (let l = 0; l < T; l++) {
      const f = l / (T - 1), zt = z + h * (.12 + .8 * f), R = r * Math.pow(1 - f * .95, .84) + 2.5, n = Math.round(11 + R * .7), dr = 5 + R * .2, up = h / T * .9;
      const az = Array.from({ length: n }, (_, i) => (i + rnd() * .6) / n * 6.283).sort((a, b) => Math.sin(a) - Math.sin(b));
      for (const a of az) {
        const cx = Math.cos(a), sn = Math.sin(a), rr = R * (.84 + rnd() * .22), m = Math.max(3, Math.ceil(rr * .75)), c = FIR[(rnd() * 4) | 0];
        for (let i = 1; i <= m; i++) {
          const t = i / m, q = t * rr, zz = zt + up * (1 - t) - dr * t * t + (t > .8 ? (t - .8) * 14 : 0), X = bx + cx * q, Y = S * 16 - zz + sn * q * .5, d = D0 + zz + sn * q * 1.5 + l * 2 + 12, lit = (.6 + t * .5) * (1 - cx * .16) * (sn < -.1 ? .74 : 1);
          for (const s of [-1, 1]) { const ang = Math.atan2(sn * .5 + .62, cx) + s * (.95 - t * .35), L = 4.6 - t * 1.6; for (let k = 0; k < L; k++) put(Math.round(X + Math.cos(ang) * k), Math.round(Y + Math.sin(ang) * k), d + k * .1, mul(c, lit * (.8 + k / L * .36)), 9); }
          if (o.snow && t > .45 && sn > -.3 && hash(a * 99 | 0, i, l) < o.snow) { put(Math.round(X), Math.round(Y) - 1, d + 6, 0xf4f8ff, 9); put(Math.round(X) + 1, Math.round(Y) - 1, d + 6, 0xdde8fc, 9); if (t > .7) put(Math.round(X), Math.round(Y), d + 6, 0xe8f0ff, 9); }
        }
        if (sn > -.05) tips.push([bx + cx * rr * .93, S * 16 - (zt - dr * .75) + sn * rr * .47, D0 + zt + sn * rr * 1.5 + l * 2 + 22, l, a, cx, sn, rr, zt - dr]);
      }
    }
    for (let zz = z + h * .9; zz < z + h; zz += 2) for (const a of [.6, 1.57, 2.5]) tuft(bx, S * 16 - zz, D0 + zz + 40, 4.5 - (zz - z - h * .9) / h * 24, a, FIR[zz & 3]);
    return { tips, bx, S, D0, T, x, y, z, h, r };
  }
  const BALL = [' ### ', '#aab#', '#abb#', '#bbc#', ' ### '], CANE = ['.ww.', 'r..r', 'w..w', '...r', '...w', '...r'], STROH = ['y.y.y', '.yyy.', 'yywyy', '.yyy.', 'y.y.y'];
  function trim(t, cols = [0xd0303a, 0xe3b04b, 0xd0303a, 0x4f86c6, 0xe3b04b], n = 1) {   // Kugeln, Zuckerstangen, Strohsterne, Lichter
    const dot = (X, Y, d, rows, pal) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = pal[r[i]]; if (c !== undefined) put(Math.round(X) + i - (r.length >> 1), Math.round(Y) + j, d, c, 9); } });
    obj(NOLINE); let k = 0;
    // Perlenkette: Bögen von Etage zu Etage
    for (let l = 0; l < t.T - 1; l++) { const f = l / (t.T - 1), R = t.r * Math.pow(1 - f * .95, .84) + 1, zt = t.z + t.h * (.12 + .8 * f) + t.h / t.T * .16; for (let i = 0; i <= R * 2.4; i++) { const u = -1 + i / (R * 1.2), sag = Math.abs(Math.sin((u + 1) * 3.6)) * 4, X = t.bx + u * R * .97, Y = t.S * 16 - zt + Math.sqrt(Math.max(0, 1 - u * u)) * R * .5 + sag * .8; if (i % 2 === 0) { put(Math.round(X), Math.round(Y), t.D0 + zt + Math.sqrt(Math.max(0, 1 - u * u)) * R * 1.5 + l * 2 + 24, i % 4 ? 0xf6d27a : 0xc98f35, 9); } } }
    for (const p of t.tips) { k++; if (hash(k, 7) > .62 * n) continue; const q = hash(k, 3), c = cols[(hash(k, 5) * cols.length) | 0]; if (q < .74) dot(p[0], p[1], p[2] + 6, BALL, { '#': mul(c, .4), a: mix(c, 0xffffff, .55), b: c, c: mul(c, .72) }); else if (q < .87) dot(p[0], p[1], p[2] + 6, CANE, { w: 0xffffff, r: 0xd23b3b }); else dot(p[0], p[1], p[2] + 6, STROH, { y: 0xf0cf80, w: 0xfff6d8 }); }
    // Lichter spiralförmig
    const m = Math.round(t.h * .42); for (let i = 0; i < m; i++) { const f = (i + .5) / m, R = t.r * Math.pow(1 - f * .97, .86), a = i * 2.399, cx = Math.cos(a), sn = Math.abs(Math.sin(a)); const zt = t.z + t.h * (.08 + .84 * f), X = cx * R * .9 / 32, dy = sn * R * .5; bulbs.push({ fix: [Math.round(t.bx + cx * R * .9), Math.round(t.S * 16 - zt + dy), t.D0 + zt + sn * R * 1.5 + 30], c: 0xffdf95, s: 1.5, p: hash(i, 4) * 6.28 }); }
  }

  /* ---------- Kerzen, Laternen, Lampen ---------- */
  function candle(x, y, z, h = 8, c = 0xf7f0dd, r = .045) { obj(); lathe(x, y, z, h, r, c, mul(c, 1.05)); candles.push([x, y, z + h]); }
  function lantern(x, y, z, s = 1, c = IRON) {
    const w = .13 * s; obj(); box(x - w, y - w, z, x + w, y + w, z + 3, c); obj(NOLINE | GLOW); const g = (u, v, W, H) => u < 1 || u >= W - 1 ? c : Math.abs(u - W / 2) < 1.2 && v > 3 && v < 9 ? 0xfff8d8 : Math.abs(u - W / 2) < 1.6 && v <= 3 ? 0xf7f0dd : v > 9 ? 0xffa93c : 0xffc45a; box(x - w * .8, y - w * .8, z + 3, x + w * .8, y + w * .8, z + 3 + 13 * s, 0xffc25e, g, g);
    obj(); lathe(x, y, z + 3 + 13 * s, 6, t => w * 1.35 * (1 - t) + .02, c); halo(x, y, z + 10, 24 * s, 0xffb45a, .42); light(x, y, z + 12, 1.7 * s, 0xffa850, .5);
  }
  function floorLamp(x, y, z, h = 74, c = 0xf3d9a0) { obj(); lathe(x, y, z, 3, .17, DARK); lathe(x, y, z + 3, h, .025, 0x9a6a34); obj(NOLINE | GLOW | LAMP); lathe(x, y, z + h, 15, t => .25 - t * .1, (dx, t) => t < .12 ? mul(c, .86) : c, 0xfffbe2); halo(x, y, z + h + 6, 46, 0xffc06a, .4, .12); light(x + .2, y + .2, z + h - 8, 3.1, 0xffb457, .75, .12); block(x - .15, y - .15, x + .15, y + .15, lvl(z)); }
  function tableLamp(x, y, z, c = 0xffdc9a, b = 0xc9973f, keep) { obj(); lathe(x, y, z, 11, t => .035 + (t < .25 ? .07 : 0) + (t > .3 && t < .7 ? .03 : 0), b); obj(NOLINE | GLOW | (keep ? 0 : LAMP)); lathe(x, y, z + 11, 11, t => .19 - t * .08, (dx, t) => t < .14 ? mul(c, .86) : c, 0xfffbe2); halo(x, y, z + 15, 34, 0xffc06a, .4, keep || .12); light(x + .15, y + .15, z + 12, 2.2, 0xffb457, .6, keep || .12); }
  function pendant(x, y, zc, z, c = 0x2f6a4a) { obj(NOLINE); line(x, y, zc, x, y, z + 12, 0x1d1a1a); obj(); lathe(x, y, z + 2, 11, t => .26 * Math.sqrt(1 - t * .93), c); obj(NOLINE | GLOW | LAMP); lathe(x, y, z, 2, .23, 0xfff0b8, 0xfff0b8); halo(x, y, z, 34, 0xffc06a, .38, .12); light(x, y, z - 6, 2.9, 0xffb457, .7, .12); }
  function sconce(ax, a, b, z) { const x = ax === 'y' ? a : b, y = ax === 'y' ? b : a, p = ax === 'y' ? [0, .12] : [.12, 0]; obj(); lathe(x + p[0], y + p[1], z - 5, 5, .05, 0xc9973f); obj(NOLINE | GLOW | LAMP); lathe(x + p[0], y + p[1], z, 10, t => .1 + t * .06, 0xffdf9a, 0xfffbe2); halo(x + p[0], y + p[1], z + 5, 30, 0xffc06a, .34, .12); light(x + p[0] * 3.4, y + p[1] * 3.4, z, 2.4, 0xffb457, .5, .12); }

  /* ---------- Kleinkram ---------- */
  function jar(x, y, z, c, lid = 0xc9973f, h = 10, r = .075) { obj(); lathe(x, y, z, h, r, (dx, t) => t < .75 ? c : 0xdcebe8, lid); }
  function mug(x, y, z, c = 0xc9303a, st = 1) { obj(); lathe(x, y, z, 7, t => .085 + t * .015, (dx, t) => Math.abs(t - .5) < .14 ? 0xfff8ea : c, (dx, dy) => Math.hypot(dx, dy) > .74 ? mul(c, 1.2) : dx * dx + dy * dy < .18 ? 0xfff8ea : 0x6b3d22); if (st) steam.push([x, y, z + 9]); }
  function plate(x, y, z, k = 0) { obj(); lathe(x, y, z, 2, .17, 0xdfe5ea, (dx, dy) => Math.hypot(dx, dy) > .8 ? 0xffffff : 0xeef2f4); obj(); const c = [[0xd9944a, 0xb5651d, 0xf0c98a], [0xa8642e, 0x8a4b22, 0xc98a4a]][k % 2]; for (const [a, b] of [[-.07, 0], [.06, -.05], [.03, .07]]) { lathe(x + a, y + b, z + 2, 3, .055, c[0], c[2]); } }
  function cake(x, y, z, r, h, c, tc, k = 0) {
    obj(); lathe(x, y, z, 5, t => t < .7 ? .06 : r * 1.25, 0xe9eef2, 0xffffff); obj();
    lathe(x, y, z + 5, h, r, (dx, t) => t > .78 ? tc : Math.abs(t - .4) < .1 ? tc : c, (dx, dy) => { const q = Math.hypot(dx, dy); return k && q > .55 && q < .92 && Math.floor(Math.atan2(dy, dx) * 2.2) % 2 ? 0xc9303a : tc; });
    if (k > 1) { obj(); lathe(x, y, z + 5 + h, h * .8, r * .62, (dx, t) => t > .7 ? tc : c, tc); }
  }
  function gift(x, y, z, w, d, h, c, rc = 0xf0cf80, k = 0) {
    const p = (u, v) => k === 1 ? ((u | 0) % 5 === 2 && (v | 0) % 5 === 2 ? 0xffffff : c) : k === 2 ? ((u + v) % 8 < 3 ? mul(c, 1.35) : c) : c;
    obj(); box(x - w / 2, y - d / 2, z, x + w / 2, y + d / 2, z + h, (u, v, W, H) => Math.abs(u - W / 2) < 1.6 || Math.abs(v - H / 2) < 1.6 ? rc : p(u, v), (u, v, W) => Math.abs(u - W / 2) < 1.6 ? rc : p(u, v));
    obj(NOLINE); sprite(x, y, z + h - 1, ['.##.##.', '#rr#rr#', '#r###r#', '.#r#r#.'], { '#': mul(rc, .42), r: mul(rc, 1.08) }, 6);
  }
  const SOCK = ['wwwwwwww..', 'wwwwwwww..', 'wvwvwvwv..', '.rrrrrr...', '.lrrrrd...', '.lrrrrd...', '.lrrrrd...', '.lrrrrrd..', '.lrrrrrrd.', '.rrrrrrrrd', '..rrrrrrrd', '....rrrdd.'];
  function stocking(ax, a, b, z, c) { obj(); decal(ax, a, b, z, SOCK, { w: 0xfff8ea, v: 0xdfd6c4, r: c, l: mul(c, 1.25), d: mul(c, .72) }, 5); }
  function logs(x0, y0, w, d, z, n, r = 6) { for (let q = 0; q < n; q++) for (let i = 0; i < w * 32 / r - (q & 1) - .5; i++) { obj(); const x = x0 + (i + (q & 1) * .5) * r / 32; box(x, y0, z + q * r, x + r / 32, y0 + d, z + q * r + r, 0x8a5a34, (u, v) => { const k = Math.hypot(u - r / 2, v - r / 2); return k > r / 2 ? 0x4a2a1a : k > r / 2 - 1 ? 0x6b4226 : k < 1 ? 0xb5834a : 0xe0b070; }); } }
  function basket(x, y, z, r, h, c = 0xc08a4a) { obj(); lathe(x, y, z, h, t => r * (.84 + .16 * t), (dx, t, i) => (Math.floor((dx + 1) * 7) + (i >> 1)) & 1 ? c : mul(c, .74), (dx, dy) => Math.hypot(dx, dy) > .82 ? mul(c, 1.15) : 0x4a2f1c); }
  const orb = (x, y, z, r, c) => { const h = Math.round(r * 58); lathe(x, y, z, h, t => r * Math.sqrt(Math.max(.08, 1 - (2 * t - 1) ** 2)), typeof c === 'function' ? c : (dx, t, i) => (i + Math.floor(dx * 5)) % 3 === 0 ? mul(c, .8) : c); };
  function gingerHouse(x, y, z, s = 1) {                  // Lebkuchenhaus
    const w = .24 * s, d = .2 * s, h = 13 * s, K = 34, g = 0xa9622e, ice = 0xfffaf0, dots = [0xd23b3b, 0x4fa35a, 0xf0c040, 0xe58fb0];
    obj(); box(x - w, y - d, z, x + w, y + d, z + h, g, (u, v, W, H) => v > H - 1.5 || u < 1 || u > W - 1 ? ice : Math.abs(u - W / 2) < 2 && v < H * .62 ? 0x5a2f16 : Math.abs(Math.abs(u - W / 2) - W * .3) < 1.6 && v > H * .4 && v < H * .75 ? 0xffd97a : g, (u, v, W, H) => { const e = H; return u < 1 || u > W - 1 ? ice : Math.hypot(u - W / 2, v - e * .55) < 2 ? 0xffd97a : g; });
    sideX(y - d, y + d, x + w, z + h, z + h + d * K, (u, v, W, H) => v > (1 - Math.abs(u - W / 2) / (W / 2)) * H ? -1 : g);
    obj(); slope(x - w - .04, y, x + w + .05, y + d + .05, z + h + d * K + y * K + 2, 0, -K, (u, v, W, H) => { const q = Math.floor(u / 4) + Math.floor(v / 3) * 3; return v > H - 2 ? ice : (u | 0) % 4 === 1 && (v | 0) % 3 === 1 ? dots[((q % 4) + 4) % 4] : 0xf3e2c8; });
    obj(); box(x + w * .3, y - .05, z + h + d * K * .4, x + w * .3 + .09, y + .04, z + h + d * K + 6 * s, ice, g);
  }
  function advent(x, y, z) {                               // Adventskranz mit vier Kerzen
    obj(); const [X, Y, D] = scr(x, y, z); for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283, c = Math.cos(a) * 11, s = Math.sin(a) * 5.5; tuft(X + c, Y + s - 2, D + s * 3 + 6, 4, rnd() * 6.283, FIR[i % 4]); if (i % 5 === 0) { put(Math.round(X + c), Math.round(Y + s) - 3, D + s * 3 + 12, 0xe0444a, 9); put(Math.round(X + c) + 1, Math.round(Y + s) - 3, D + s * 3 + 12, 0xa82830, 9); } }
    for (const [a, b] of [[-.17, 0], [0, -.17], [.17, 0], [0, .17]]) candle(x + a, y + b, z + 3, 9, 0xc9303a, .05);
  }
  function snowman(x, y, z) {
    const b = (z0, h, r) => lathe(x, y, z0, h, q => r * Math.sqrt(Math.max(.05, 1 - (q * 1.9 - .9) ** 2)), 0xf4f8ff);
    obj(); b(z, 23, .36); b(z + 19, 18, .27); b(z + 34, 15, .2);
    obj(); lathe(x, y, z + 32, 4, .22, 0xc9303a); hot.hat = [x, y, z + 47];
    obj(NOLINE); sprite(x, y, z + 38, ['x   x ', 'x   x ', '      ', '      '], { x: 0x222230 }, 40); hot.nase = [x, y, z + 38]; sprite(x, y, z + 17, ['xx', '  ', '  ', 'xx'], { x: 0x222230 }, 40); block(x - .4, y - .4, x + .4, y + .4); shade(x - .3, y - .3, x + .45, y + .3, z);
  }
  function lampPost(x, y, z, o = {}) {
    obj(); lathe(x, y, z, 10, t => .15 - t * .07, 0x26323f); lathe(x, y, z + 10, 86, .045, 0x31404f); lathe(x, y, z + 96, 3, .15, 0x26323f);
    obj(NOLINE | GLOW); lathe(x, y, z + 99, 15, t => .1 + t * .07, (dx, t) => Math.abs(Math.abs(dx) - .5) < .12 ? 0xb98a3a : 0xffe49a, 0xfff6cf); obj(); lathe(x, y, z + 114, 9, t => .22 * (1 - t) + .03, 0x26323f); lathe(x, y, z + 117, 6, t => .17 * (1 - t) + .02, 0xf4f8ff);
    if (o.wreath !== 0) { obj(); const [X, Y, D] = scr(x, y, z + 82); for (let i = 0; i < 20; i++) tuft(X + (rnd() - .5) * 10, Y + (rnd() - .5) * 7, D + 14, 4.5, rnd() * 6.283, FIR[i % 4]); bow(x, y, z + 72, 0xc9303a, 26); }
    halo(x, y, z + 106, 58, 0xffc06a, .5); light(x, y, z + 62, 4.6, 0xffb85c, .95); block(x - .2, y - .2, x + .2, y + .2); shade(x - .1, y - .1, x + .2, y + .1, z);
  }
  function coats(x, y, z) {
    obj(); lathe(x, y, z, 3, .24, DARK); lathe(x, y, z + 3, 76, .04, 0x8a5229); orb(x, y, z + 78, .07, 0xd29150);
    const c = (dx, dy, z0, h, r, k) => { obj(); lathe(x + dx, y + dy, z + z0, h, t => r - t * r * .55, (d, t) => Math.floor((d + 1) * 4) & 1 ? k : mul(k, .86)); };
    c(-.1, .02, 32, 36, .2, 0x3a5a80); c(.12, -.04, 36, 32, .18, 0xa8333a); c(.05, .12, 30, 36, .17, 0xc98a3a); obj(); box(x - .02, y + .24, z + 34, x + .1, y + .28, z + 66, 0xf0e2c4, (u, v) => (v >> 2) & 1 ? 0xf0e2c4 : 0x2f6a4a);
    obj(); lathe(x + .04, y + .05, z + 70, 8, t => .15 * Math.sqrt(1 - t * t * .9), 0xc9303a, 0xfff8ea); block(x - .3, y - .3, x + .3, y + .3, lvl(z)); shade(x - .2, y - .2, x + .3, y + .2, z);
    for (const [a, b, k] of [[-.34, .3, 0x6b4226], [-.16, .36, 0x6b4226], [.26, .34, 0xa8333a], [.42, .28, 0xa8333a]]) { obj(); box(x + a, y + b, z, x + a + .1, y + b + .2, z + 4, k); box(x + a, y + b, z + 4, x + a + .1, y + b + .1, z + 11, k); }
  }
  // Gedrechselte Geländerstäbe als Muster, alle 8 Pixel einer
  const baluster = (u, v) => { const p = ((u % 8) + 8) % 8, k = v > 9 && v < 14 ? 1 : 0; return p < 3 - k || p >= 5 + k ? -1 : p < 3 ? 0xfff6e2 : p < 4 ? 0xf8ebcf : p < 5 ? 0xdcc9a2 : 0xa88f68; };
  function newel(x, y, z, h) { obj(); box(x - .11, y - .11, z, x + .11, y + .11, z + h, CREAM, frame(CREAM, 0xe0cfa8, 1)); box(x - .14, y - .14, z + h, x + .14, y + .14, z + h + 3, 0xd29150, 0xb9743a); orb(x, y, z + h + 2, .13, 0xd29150); }
  // Galeriegeländer: Pfosten in gleichem Abstand, dazwischen Tannengirlanden in gleichmäßigen Bögen
  function railing(axis, a0, a1, p, z, o = {}) {
    const len = a1 - a0, n = Math.max(1, Math.round(len / 2.75)), step = len / n;
    const B = (s0, s1, w0, w1, z0, z1, t, l, r) => axis === 'x' ? box(s0, p - w1, z + z0, s1, p - w0, z + z1, t, l, r) : box(p - w1, s0, z + z0, p - w0, s1, z + z1, t, l, r);
    obj(); B(a0, a1, .02, .16, 0, 4, 0x9a5c2e);
    obj(NOLINE); axis === 'x' ? sideY(a0, a1, p - .06, z + 4, z + 28, baluster, 2, .96) : sideX(a0, a1, p - .06, z + 4, z + 28, baluster, 3, .86);
    obj(); B(a0, a1, 0, .18, 28, 33, 0xd29150, 0xb9743a);
    if (o.posts !== 0) for (let i = 0; i <= n; i++) { const s = Math.max(a0 + .1, Math.min(a1 - .1, a0 + i * step)); axis === 'x' ? newel(s, p - .09, z, 36) : newel(p - .09, s, z, 36); }
    if (o.swag === 0) return;
    const P = u => axis === 'x' ? [u, p + .05, z + 30] : [p + .05, u, z + 30];
    for (let i = 0; i < n; i++) { const k = Math.max(1, Math.round(step / 1.35)); for (let j = 0; j < k; j++) swag(P(a0 + step * (i + j / k)), P(a0 + step * (i + (j + 1) / k)), 11, { gap: 10, w: 4.6 }); }
    for (let i = 0; i <= n; i++) { const q = P(Math.max(a0 + .1, Math.min(a1 - .1, a0 + i * step))); bow(q[0], q[1], z + 23); }
  }
  return { Z1, WOOD, HONEY, DARK, TEAL, CREAM, RED, GREEN, GOLD, IRON, FIR, BOOK, BOOKS, BR, STONE, seats, blocks, bulbs, lights, halos, shadows, steam, candles, smoke, hot, lvl, block, shade, light, halo, bulb, scr, planks, brick, vplank, frame, grain, plaid, knit, night, win, curtains, decal, arch, pic, picture, oriented, chair, rtable, set2, sofa, armchair, cushion, lowtable, pouf, bench, bookstack, shelfY, rug, rrug, pot, plant, tuft, bow, swag, wreath, star, herrnhuter, fir, trim, candle, lantern, floorLamp, tableLamp, pendant, sconce, jar, mug, plate, cake, gift, stocking, logs, basket, orb, gingerHouse, advent, snowman, lampPost, coats, baluster, newel, railing };
})();
