'use strict';
/* Pixel-Renderer: isometrische Grundkörper ohne Kantenglättung.
   Jeder Pixel trägt Farbe, Tiefe, Objekt- und Flächennummer. Daraus entstehen
   die 1-Pixel-Konturen und die Verdeckung ganz von selbst.
   Kachel = 64x32 Pixel wie im Habbo Hotel. sx=(x-y)*32, sy=(x+y)*16-z, Tiefe=48(x+y)+z */
const PX = (() => {
  let T = null;                       // aktuelles Ziel
  let id = 1, seed = 7;
  // NOLINE: ohne Kontur, FLOOR: Boden (wirft keinen Schatten), GLOW: leuchtet selbst, FAR: Entferntes (weiche Kontur, Dunst),
  // IN: im Haus (kein Sonnenlicht, dafür Raumlicht), LAUB: bewegt sich im Wind, WASSER: Teichfläche mit Glitzern und Spiegelung
  const NOLINE = 1, OUT = 2, FLOOR = 4, GLOW = 8, FAR = 16, LAMP = 32, IN = 64, LAUB = 128, WASSER = 256;
  const PANE = 7, LIT = 12;           // Flächennummern: Scheiben (dahinter schneit es) und selbst Leuchtendes
  const flags = new Uint16Array(65536);
  // Höhenkarte für die Schatten: je 1/8 Kachel höchster und tiefster Punkt. Sie füllt sich beim Bauen von selbst
  const HN = 720, H0 = -10, HR = 8; let hoch = null, tief = null, laubH = null, laubT = null, standard = 0;
  const hoehen = an => { if (an) { hoch = new Int16Array(HN * HN); tief = new Int16Array(HN * HN).fill(9999); laubH = new Int16Array(HN * HN); laubT = new Int16Array(HN * HN).fill(9999); } const r = { hoch, tief, laubH, laubT, HN, H0, HR }; if (!an) hoch = tief = laubH = laubT = null; return r; };   // Laub hat eine eigene Schicht, sonst würde jeder Stein unter einer Krone zur Schattenwand
  // Vorgabe-Flaggen, die jedes folgende obj() zusätzlich bekommt (z. B. PX.IN für alles in der Hütte)
  const immer = f => { standard = f; };

  function target(w, h, ox, oy) {
    const n = w * h;
    return { w, h, ox, oy, col: new Uint32Array(n), dep: new Int16Array(n).fill(-32000), id: new Uint16Array(n), face: new Uint8Array(n) };
  }
  const use = t => { T = t; };
  // obj(Flaggen, Lichtgruppe): neues Objekt mit eigener Kontur. Leuchtendes (GLOW) hört auf seine Lichtgruppe, siehe licht.js
  const gruppen = ['haus'], grp = new Uint8Array(65536), infos = {}; let gStd = 0;
  const gnr = g => { let i = gruppen.indexOf(g); if (i < 0) i = gruppen.push(g) - 1; return i; };
  const obj = (f = 0, g) => { id++; if (id > 65000) throw new Error('zu viele Objekte'); flags[id] = f | standard; grp[id] = g === undefined ? gStd : gnr(g); if (thema) infos[id] = thema; return id; };
  // Alles, was bis zum nächsten info() gebaut wird, ist anklickbar und zeigt diesen Namen und Text. info(null) beendet das
  let thema = null; const info = (name, text) => { thema = name ? { name, text } : null; };
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const reseed = s => { seed = s >>> 0; };
  const hash = (a, b = 0, c = 0) => {
    let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const noise = (x, y) => {
    const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = t => t * t * (3 - 2 * t);
    const p = hash(a, b, 5), q = hash(a + 1, b, 5), r = hash(a, b + 1, 5), t = hash(a + 1, b + 1, 5);
    return (p + (q - p) * s(u)) * (1 - s(v)) + (r + (t - r) * s(u)) * s(v);
  };
  const mul = (c, f) => {
    let r = (c >> 16 & 255) * f, g = (c >> 8 & 255) * f, b = (c & 255) * f;
    return (r > 255 ? 255 : r | 0) << 16 | (g > 255 ? 255 : g | 0) << 8 | (b > 255 ? 255 : b | 0);
  };
  const mix = (a, b, t) => {
    const f = s => ((a >> s & 255) * (1 - t) + (b >> s & 255) * t) | 0;
    return f(16) << 16 | f(8) << 8 | f(0);
  };
  const ev = (t, u, v, w, h) => typeof t === 'function' ? t(u, v, w, h) : t;

  /* Trockenlauf: Ist die Szene schon gebacken (siehe gebacken.js), werden nur noch Objekte, Lampen, Hindernisse und Sprites angelegt,
     aber keine Pixel ins große Bild gemalt. Zufallszahlen und Nummern müssen dabei genau gleich bleiben. */
  let leer = false; const trocken = an => { leer = an; }, wach = fn => (...a) => leer && !T.model ? undefined : fn(...a);
  function put(sx, sy, d, c, face, oid) {
    if (leer && !T.model) return;
    if (hoch && !T.model && !(flags[oid || id] & (FLOOR | FAR | WASSER))) {
      const s = (d + sy) / 4, z = s - sy, m = sx / 64, a = ((s / 32 + m - H0) * HR) | 0, b = ((s / 32 - m - H0) * HR) | 0;
      if (z > 1 && a >= 0 && b >= 0 && a < HN && b < HN) { const q = b * HN + a; if (flags[oid || id] & LAUB) { if (z > laubH[q]) laubH[q] = z; if (z < laubT[q]) laubT[q] = z; } else { if (z > hoch[q]) hoch[q] = z; tief[q] = 0; } }
    }
    const X = sx + T.ox, Y = sy + T.oy;
    if (X < 0 || Y < 0 || X >= T.w || Y >= T.h) return;
    const i = Y * T.w + X;
    if (d < T.dep[i]) return;
    T.dep[i] = d; T.col[i] = c; T.id[i] = oid || id; T.face[i] = face;
  }
  // schon verdeckt oder außerhalb des Bildes? Dann muss die Textur nicht berechnet werden
  const hid = (sx, sy, d) => { if (leer && !T.model) return true; const X = sx + T.ox, Y = sy + T.oy; return X < 0 || Y < 0 || X >= T.w || Y >= T.h || d < T.dep[Y * T.w + X]; };
  const SH = [0, 1, .84, .64];        // oben, links (+y), rechts (+x)

  function top(x0, y0, x1, y1, z, tex, face = 1, sh = 1) {
    const a = Math.floor((x0 - y1) * 32) - 1, b = Math.ceil((x1 - y0) * 32) + 1;
    const c = Math.floor((x0 + y0) * 16 - z) - 1, e = Math.ceil((x1 + y1) * 16 - z) + 1;
    const W = (x1 - x0) * 32, H = (y1 - y0) * 32;
    for (let sy = Math.max(c, -T.oy); sy <= Math.min(e, T.h - T.oy); sy++) for (let sx = Math.max(a, -T.ox); sx <= Math.min(b, T.w - T.ox); sx++) {
      const S = (sy + .5 + z) / 16, D = (sx + .5) / 32, x = (S + D) / 2, y = (S - D) / 2;
      if (x < x0 || x >= x1 || y < y0 || y >= y1) continue;
      const d = Math.round(48 * S + z); if (hid(sx, sy, d)) continue;
      const k = ev(tex, (x - x0) * 32, (y - y0) * 32, W, H);
      if (k < 0) continue;
      put(sx, sy, d, mul(k, sh), face);
    }
  }
  function sideY(x0, x1, y, z0, z1, tex, face = 2, sh = SH[2]) {   // Fläche, die nach links vorne zeigt
    const W = (x1 - x0) * 32, H = z1 - z0;
    for (let sx = Math.floor((x0 - y) * 32); sx <= Math.ceil((x1 - y) * 32); sx++) {
      const x = (sx + .5) / 32 + y; if (x < x0 || x >= x1) continue;
      const S16 = (x + y) * 16;
      for (let sy = Math.floor(S16 - z1) - 1; sy <= Math.ceil(S16 - z0); sy++) {
        const z = S16 - sy - .5; if (z < z0 || z >= z1) continue;
        const d = Math.round(S16 * 3 + z); if (hid(sx, sy, d)) continue;
        const k = ev(tex, (x - x0) * 32, z - z0, W, H); if (k < 0) continue;
        put(sx, sy, d, mul(k, sh), face);
      }
    }
  }
  function sideX(y0, y1, x, z0, z1, tex, face = 3, sh = SH[3]) {   // Fläche nach rechts vorne
    const W = (y1 - y0) * 32, H = z1 - z0;
    for (let sx = Math.floor((x - y1) * 32); sx <= Math.ceil((x - y0) * 32); sx++) {
      const y = x - (sx + .5) / 32; if (y < y0 || y >= y1) continue;
      const S16 = (x + y) * 16;
      for (let sy = Math.floor(S16 - z1) - 1; sy <= Math.ceil(S16 - z0); sy++) {
        const z = S16 - sy - .5; if (z < z0 || z >= z1) continue;
        const d = Math.round(S16 * 3 + z); if (hid(sx, sy, d)) continue;
        const k = ev(tex, W - (y - y0) * 32, z - z0, W, H); if (k < 0) continue; // u läuft auf dem Schirm von links nach rechts
        put(sx, sy, d, mul(k, sh), face);
      }
    }
  }
  // Schiefe Ebene z = a + bx*x + by*y (x, y in Kacheln, z in Pixeln): Dächer, Handläufe
  function slope(x0, y0, x1, y1, a, bx, by, tex, face = 1, sh = 1) {
    const q = 32 - bx - by; if (q <= 0) return;         // vom Betrachter abgewandt
    const e = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([x, y]) => (x + y) * 16 - (a + bx * x + by * y)), W = (x1 - x0) * 32, H = (y1 - y0) * 32;
    for (let sy = Math.max(-T.oy, Math.floor(Math.min(...e)) - 1); sy <= Math.min(T.h - T.oy, Math.ceil(Math.max(...e)) + 1); sy++) for (let sx = Math.max(-T.ox, Math.floor((x0 - y1) * 32) - 1); sx <= Math.min(T.w - T.ox, Math.ceil((x1 - y0) * 32) + 1); sx++) {
      const D = (sx + .5) / 32, y = (sy + .5 - 16 * D + a + bx * D) / q, x = D + y; if (x < x0 || x >= x1 || y < y0 || y >= y1) continue;
      const d = Math.round(48 * (x + y) + a + bx * x + by * y); if (hid(sx, sy, d)) continue;
      const k = ev(tex, (x - x0) * 32, (y - y0) * 32, W, H); if (k < 0) continue;
      put(sx, sy, d, mul(k, sh), face);
    }
  }
  function box(x0, y0, z0, x1, y1, z1, t, l, r) {
    if (l === undefined) l = t; if (r === undefined) r = l;
    top(x0, y0, x1, y1, z1, t); sideY(x0, x1, y1, z0, z1, l); sideX(y0, y1, x1, z0, z1, r);
  }
  const tone = t => t < -.72 ? .84 : t < -.15 ? 1.06 : t < .4 ? .92 : t < .75 ? .74 : .6;
  // Drehkörper: r = Radius in Kacheln (Zahl oder Funktion von 0..1)
  function lathe(cx, cy, z0, h, r, tex, topc, face = 4) {
    h = Math.max(1, Math.round(h));
    const f = typeof r === 'function' ? r : () => r, B = Math.round((cx - cy) * 32 * 2) / 2, S0 = (cx + cy) * 16;
    for (let i = 0; i < h; i++) {
      const R = f(h > 1 ? i / (h - 1) : 0); if (R <= 0) continue;
      const Rn = f(Math.min(1, (i + 1) / Math.max(1, h - 1))), slope = (R - Rn) * 32;
      const rx = R * 45.25, ry = R * 22.6, z = z0 + i, last = i === h - 1;
      for (let sy = Math.floor(S0 - z - ry); sy <= S0 - z + ry; sy++) for (let sx = Math.floor(B - rx); sx <= B + rx; sx++) {
        const dx = (sx + .5 - B) / rx, dy = (sy + .5 - (S0 - z)) / ry; if (dx * dx + dy * dy > 1) continue;
        const S = (sy + .5 + z) / 16; let c;
        if (last && topc !== undefined) c = ev(topc, dx, dy, i, h);
        else { c = ev(tex, dx, i / h, i, h); if (c >= 0) c = mul(c, tone(dx) + Math.max(-.16, Math.min(.16, slope * .12))); }
        if (c < 0) continue;
        put(sx, sy, Math.round(48 * S + z), c, last && topc !== undefined ? face + 1 : face);
      }
    }
  }
  const ball = (x, y, z, r, tex, sq = 1) => { const h = r * 64 * .72 * sq * 1.2; lathe(x, y, z, h, t => r * Math.sqrt(Math.max(.05, 1 - (2 * t - 1) ** 2)), tex); };

  function line(x0, y0, z0, x1, y1, z1, c, sag = 0, w = 1, face = 8, bias = 2) {
    const a = (x0 - y0) * 32, b = (x0 + y0) * 16 - z0, e = (x1 - y1) * 32, f = (x1 + y1) * 16 - z1;
    const n = Math.ceil(Math.max(Math.abs(e - a), Math.abs(f - b), 1));
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = sag * 4 * t * (1 - t), z = z0 + (z1 - z0) * t - s, S = (x0 + y0) + (x1 + y1 - x0 - y0) * t;
      for (let k = 0; k < w; k++) put(Math.round(a + (e - a) * t) + k, Math.round(S * 16 - z), Math.round(48 * S + z) + bias, typeof c === 'function' ? c(t, k) : c, face);
    }
  }
  const LEAF = [[' ##  ', '#ab# ', '#bbb#', ' ### '], ['  ## ', ' #ab#', '#bbc#', ' ### '], [' ## ', '#ab#', '#bc#', ' ## ']];
  function leaf(sx, sy, d, c, k) {
    const L = LEAF[k % 3];
    for (let y = 0; y < L.length; y++) for (let x = 0; x < L[y].length; x++) {
      const q = L[y][x]; if (q === ' ') continue;
      put(sx + x - 2, sy + y - 2, d, q === '#' ? mul(c, .42) : q === 'a' ? mul(c, 1.35) : q === 'b' ? c : mul(c, .78), 9);
    }
  }
  const GREENS = [0x3f9a3a, 0x2f8437, 0x57ad3f, 0x2c7a46];
  function foliage(x, y, z, rx, rz, n, pal = GREENS, flower) {
    const bx = Math.round((x - y) * 32), S = x + y, pts = [];
    for (let i = 0; i < n; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()); pts.push([Math.cos(a) * r, Math.sin(a) * r, rnd()]); }
    pts.sort((p, q) => q[1] - p[1] + (p[2] - q[2]) * .5);
    pts.forEach((p, i) => {
      const zz = z + p[1] * rz, br = 1 + p[1] * .28 - p[0] * .18 + (p[2] - .5) * .2;
      const fl = flower && p[2] > .8;
      leaf(Math.round(bx + p[0] * rx), Math.round(S * 16 - zz), Math.round(48 * S + zz + (1 - p[0] ** 2 - p[1] ** 2) * rx * .7 + i * .05), mul(fl ? flower : pal[(p[2] * 97 | 0) % pal.length], fl ? 1.05 : br), (p[2] * 31) | 0);
    });
  }
  function vine(x, y, z, len, n = 1, pal = GREENS, bias = 3) {
    for (let k = 0; k < n; k++) {
      let sx = Math.round((x - y) * 32 + (rnd() - .5) * n * 5), l = len * (.5 + rnd() * .6);
      for (let i = 0; i < l; i += 3) {
        if (rnd() < .35) sx += rnd() < .5 ? -1 : 1;
        const zz = z - i; leaf(sx + (rnd() < .5 ? -2 : 2), Math.round((x + y) * 16 - zz), Math.round(48 * (x + y) + zz + bias), mul(pal[(rnd() * pal.length) | 0], .8 + rnd() * .4), (rnd() * 9) | 0);
      }
    }
  }
  // Wedel: gebogenes langes Blatt
  function frond(x, y, z, dx, up, droop, w, c, len = 22) {
    const bx = (x - y) * 32, S = x + y;
    for (let i = 0; i <= len; i++) {
      const t = i / len, px = Math.round(bx + dx * t), zz = z + up * t * 2 * (1 - t * .5) - droop * t * t;
      const ww = Math.max(1, Math.round(w * Math.sin(Math.PI * Math.min(1, t * .85 + .12))));
      for (let k = -ww; k <= ww; k++) {
        const e = Math.abs(k) === ww, cc = e ? mul(c, .42) : k < 0 ? mul(c, 1.25) : k === 0 ? mul(c, .8) : c;
        put(px, Math.round(S * 16 - zz) + k, Math.round(48 * S + zz + 4 + t * 6), cc, 9);
      }
    }
  }
  function sprite(x, y, z, rows, pal, bias = 0, face = 10) {
    const w = rows[0].length, h = rows.length, bx = Math.round((x - y) * 32 - w / 2), S = x + y;
    rows.forEach((r, j) => { for (let i = 0; i < w; i++) { const c = pal[r[i]]; if (c === undefined) continue; const zz = z + h - 1 - j; put(bx + i, Math.round(S * 16 - zz), Math.round(48 * S + zz) + bias, c, face); } });
  }

  // Konturen: außen dunkel, innen Lichtkante
  function outline(t = T, x0 = 0, y0 = 0, x1 = t.w - 1, y1 = t.h - 1) {
    const { w, h, col, dep, id: I, face: F } = t, out = col.slice();
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * w + x, a = I[i]; if (!a) continue;
      const fl = flags[a]; if (fl & NOLINE) continue;
      let edge = 0, inner = 0, hi = 0;
      for (let k = 0; k < 4; k++) {
        const nx = x + (k === 0) - (k === 1), ny = y + (k === 2) - (k === 3);
        const inb = nx >= 0 && ny >= 0 && nx < w && ny < h, j = ny * w + nx;
        if (!inb) { if (t.model) edge = 1; continue; }
        if (I[j] !== a) { if (dep[i] >= dep[j] - 1 || (flags[I[j]] & NOLINE && dep[i] >= dep[j] - 6)) edge = 1; }
        else if (F[i] < 9) {
          if (dep[i] - dep[j] > 14) inner = 1;
          else if (F[i] !== F[j] && (F[i] === 1 || F[i] === 5 || (F[i] === 2 && F[j] === 3))) hi = 1;
        }
      }
      if (edge) out[i] = mul(col[i], fl & FAR ? .5 : .26); else if (inner) out[i] = mul(col[i], fl & FAR ? .68 : .5); else if (hi) out[i] = mul(col[i], 1.22);
    }
    t.col = out;
  }
  // kleines bewegliches Objekt als Sprite mit eigener Tiefe
  function model(w, h, ax, ay, fn) {
    const old = T, st = standard; standard = 0; const t = target(w, h, ax, ay); t.model = 1; T = t; obj(); fn();
    // auf den belegten Bereich zuschneiden; col -1 = durchsichtig
    let x0 = w, x1 = -1, y0 = h, y1 = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (t.id[y * w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    outline(t, x0, y0, x1, y1); T = old; standard = st;
    if (x1 < 0) return { w: 0, h: 0, ax: 0, ay: 0, col: new Int32Array(0), dep: new Int16Array(0) };
    const W = x1 - x0 + 1, H = y1 - y0 + 1, col = new Int32Array(W * H).fill(-1), dep = new Int16Array(W * H), self = new Uint8Array(W * H); let gl = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y + y0) * w + x + x0, k = y * W + x; if (!t.id[i]) continue; col[k] = t.col[i]; dep[k] = t.dep[i]; if (flags[t.id[i]] & GLOW || t.face[i] === LIT) self[k] = gl = 1; }
    return { w: W, h: H, ax: ax - x0, ay: ay - y0, col, dep, self: gl ? self : null };
  }

  // 3x5-Pixelschrift. O und N sind eckig, sonst liest man D und ein kleines n
  const FONT = {};
  ('A:010101111101101 B:110101110101110 C:011100100100011 D:110101101101110 E:111100110100111 F:111100110100100 G:011100101101011 H:101101111101101 I:111010010010111 J:001001001101010 K:101101110101101 L:100100100100111 M:111111101101101 N:111101101101101 O:111101101101111 P:110101110100100 Q:010101101110011 R:110101110101101 S:011100010001110 T:111010010010010 U:101101101101111 V:101101101101010 W:101101101111101 X:101101010101101 Y:101101010010010 Z:111001010100111 0:111101101101111 1:010110010010111 2:110001010100111 3:110001010001110 4:101101111001001 5:111100110001110 6:011100110101010 7:111001010010010 8:010101010101010 9:010101011001110 .:000000000000010 ,:000000000010100 -:000000111000000 +:000010111010000 !:010010010000010 &:010101010101011 ::000010000010000 Ä:101010101111101 Ö:101000111101111 Ü:101000101101111 É:011100110100111 /:001001010100100').split(' ').forEach(s => { const m = s.lastIndexOf(':'); FONT[s.slice(0, m)] = s.slice(m + 1); });
  // hang: 1 auf Flächen, die nach rechts abfallen (sideY), -1 auf ansteigenden (sideX). Jeder Buchstabe steht dann gerade, sonst zerreißt ihn die Schräge
  function text(str, scale = 1, hang = 0) {   // -> Funktion (u,vVonOben) => bool, .w
    const f = (u, v) => {
      if (hang) { const z = 4 * scale; v += hang * (u - Math.floor(u / z) * z - 1.5 * scale) / 2; }
      u = Math.floor(u / scale); v = Math.floor(v / scale); if (u < 0 || v < 0 || v > 4) return false;
      const g = FONT[str[u >> 2]]; return !!g && (u & 3) < 3 && g[v * 3 + (u & 3)] === '1';
    };
    f.w = str.length * 4 * scale; return f;
  }
  return { target, use, obj, rnd, reseed, hash, noise, mul, mix, put: wach(put), top: wach(top), sideY: wach(sideY), sideX: wach(sideX), slope: wach(slope), box: wach(box), lathe: wach(lathe), ball: wach(ball), line: wach(line), leaf: wach(leaf), foliage, vine, frond: wach(frond), sprite: wach(sprite), outline, model, text, flags, NOLINE, OUT, FLOOR, GLOW, FAR, LAMP, IN, LAUB, WASSER, PANE, LIT, GREENS, hoehen, immer, info, infos, grp, gruppen, gnr, trocken, get leer() { return leer; }, get saat() { return seed; }, get T() { return T; }, get id() { return id; }, resume(i) { id = i; } };
})();
