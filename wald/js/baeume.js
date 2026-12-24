'use strict';
/* Bäume: ein kleiner Baumpinsel (Äste, Borke, Kronen aus einzelnen Blättern, Nadelbäume), daraus wenige Dutzend Vorlagen,
   die vielfach gestempelt werden. Dazu die alte Eiche, die Buche und der Eichenast, die sich am Samstag ändern.
   Vorlage = Blatt mit Fußpunkt: Farbe, Tiefe und Teil (1 Holz, 2 Laub, 3 Aufgesetztes ohne Kontur, 4 Aufgesetztes mit Kontur). */
const Baeume = (() => {
  const { obj, put, hash, noise, mul, mix, NOLINE, LAUB, FAR, FLOOR } = PX, klemm = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  let saat = 1; const zuf = () => { saat = (saat + 0x6D2B79F5) | 0; let t = Math.imul(saat ^ saat >>> 15, 1 | saat); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, saeen = s => { saat = s >>> 0; for (let i = 0; i < 4; i++) zuf(); };

  /* ---------- Baumpinsel ---------- */
  const blatt = (w, h, ax, ay) => ({ w, h, ax, ay, col: new Int32Array(w * h).fill(-1), dep: new Int16Array(w * h).fill(-32000), part: new Uint8Array(w * h) });
  function setz(L, X, Y, d, c, p) { X = Math.round(X) + L.ax; Y = Math.round(Y) + L.ay; if (X < 0 || Y < 0 || X >= L.w || Y >= L.h) return; const i = Y * L.w + X; if (d < L.dep[i]) return; L.dep[i] = d; L.col[i] = c; L.part[i] = p; }
  const pro = (a, b, z) => [(a - b) * 32, (a + b) * 16 - z, 48 * (a + b) + z];
  const malen = (L, X, Y, c, p) => { X = Math.round(X) + L.ax; Y = Math.round(Y) + L.ay; if (X < 0 || Y < 0 || X >= L.w || Y >= L.h) return; const i = Y * L.w + X; if (L.col[i] < 0) return; L.col[i] = typeof c === 'function' ? c(L.col[i]) : c; if (p) L.part[i] = p; };   // nur auf schon Bemaltes
  const schritte = (a, b, c, d) => Math.max(2, Math.ceil(Math.max(Math.hypot(c[0] - b[0], c[1] - b[1]), Math.hypot(c[0] - a[0], c[1] - a[1]) * .6, Math.hypot(d[0] - b[0], d[1] - b[1]) * .6) * 1.7));   // ungleich lange Abschnitte laufen schneller, dort dichter tasten
  // Ast oder Stamm entlang von Punkten [gx, gy, z, radius] (Kacheln vom Fuß, z und r in Pixeln)
  function ast(L, pts, borke, p = 1, vor = 0) {
    const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), P = pts.map(q => [...pro(q[0], q[1], q[2]), q[3]]); let u = 0;
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], n = schritte(a, b, c, d); let lx, ly;
      for (let k = 0; k <= n; k++) {
        const t = k / n, X = cr(a[0], b[0], c[0], d[0], t), Y = cr(a[1], b[1], c[1], d[1], t), D = cr(a[2], b[2], c[2], d[2], t), r = Math.max(.5, b[3] + (c[3] - b[3]) * t);
        const e = .02, tx = cr(a[0], b[0], c[0], d[0], t + e) - X, ty = cr(a[1], b[1], c[1], d[1], t + e) - Y, l = Math.hypot(tx, ty) || 1, nx = -ty / l, ny = tx / l; if (lx !== undefined) u += Math.hypot(X - lx, Y - ly); lx = X; ly = Y;
        const m = Math.ceil(r * 1.7); for (let j = -m; j <= m; j++) { const v = j / m, hl = -(nx * v * .62 + ny * v * .78), w = Math.sqrt(1 - v * v), s = .80 + hl * .34 + w * .12; setz(L, X + nx * v * r, Y + ny * v * r, D + w * r * .9 + vor, mul(borke(u, v, r, X + nx * v * r, Y + ny * v * r), Math.round(s * 11) / 11), p); }
      }
    }
  }
  const BORKE = {
    eiche: (u, v, r, X, Y) => { const n = noise(v * r / 3.6 + noise(u / 11, 3) * 2.6 + 50, u / 15 + 9), q = noise(v * r / 2.1 + 90, u / 6); let c = n < .30 ? 0x4b3a2e : n < .40 ? 0x67513e : n > .74 ? 0xa58d6c : n > .6 ? 0x917858 : 0x7d654b; if (q > .8) c = mul(c, .82); const m = noise(X / 9 + 7, Y / 11 + 3) + (Y + 40) * .006 - X * .003; return m > .92 && Y > -120 ? (n < .4 ? 0x46592c : m > 1.08 ? 0x7f9a45 : 0x637d38) : c; },
    buche: (u, v, r) => { const n = noise(v * 3 + 9, u / 26), q = noise(v * 2 + 40, u / 3.2); return q > .86 ? 0x7d7a72 : n > .66 ? 0xb4b0a4 : n < .3 ? 0x8f8c84 : 0xa29e93; },
    birke: (u, v, r) => { const k = Math.floor(u / 5), h = hash(k, 7), s = hash(k, 3) * 2 - 1, d = Math.abs(v - s); return h < .5 && d < .25 + h && u % 5 < 1.6 ? 0x3a3734 : u < 26 && noise(v * 3 + 5, u / 6) > .5 ? 0x55504a : noise(v * 2, u / 9) > .7 ? 0xd9d2c2 : 0xf0eadc; },
    kiefer: (u, v, r) => { const n = noise(v * r / 3 + 20, u / 7), hoch = klemm((u - 90) / 70); return mix(n < .34 ? 0x4e3b32 : n > .66 ? 0x9a7a62 : 0x7b5e4c, n < .3 ? 0x9a5228 : n > .62 ? 0xe09552 : 0xc67539, hoch); },
    fichte: (u, v, r) => { const n = noise(v * r / 2 + 20, u / 4); return n < .35 ? 0x4a3329 : n > .68 ? 0x8a6650 : 0x6b4c3b; },
    ahorn: (u, v, r) => { const n = noise(v * r / 2.6 + 20, u / 12); return n < .32 ? 0x51473c : n > .7 ? 0x94887a : 0x74695c; },
  };
  /* Krone: puffs [gx, gy, z, r, rz]. Aus Kugeln entsteht ein Lichtfeld, darauf liegen einzelne Blätter in sechs Tönen */
  const BLATT = { rund: [['##.', '###', '.#.'], ['.##', '##.'], ['.#.', '###'], ['##', '##'], ['###', '.##']], klein: [['##', '.#'], ['#.', '##'], ['##'], ['.#', '##'], ['#', '#']], gross: [['.##.', '####', '.##.'], ['##..', '####', '..#.'], ['.##', '###', '##.'], ['###.', '.###']], nadel: [['#.#', '.#.', '#.#'], ['#..#', '.##.'], ['.#.', '#.#', '.#.'], ['##.', '..#'], ['..#', '##.']] };
  function krone(L, puffs, o) {
    const { w, h } = L, n = w * h, li = new Float32Array(n).fill(-9), bd = new Int16Array(n).fill(-32000), pal = o.pal, N = pal.length, G = BLATT[o.form || 'rund'], gap = o.gap || 3, p = o.part || 2, zs = puffs.map(q => q[2]), z0 = Math.min(...zs), zh = Math.max(1, Math.max(...zs) - z0), s0 = o.saat || 1;
    if (o.kinder !== 0) { const kl = []; puffs.forEach((q, k) => { const rz = q[4] || q[3] * .82, m = o.kinder || (q[3] > 30 ? 5 : q[3] > 18 ? 3 : 0); for (let i = 0; i < m; i++) { const a = (i + hash(k, i, s0)) / m * 6.283, e = .58 + hash(i, k, 7) * .3, f = .34 + hash(k, i, 3) * .16, X = Math.cos(a) * q[3] * e, Y = Math.sin(a) * rz * e; kl.push([q[0] + X / 64 + .22, q[1] - X / 64 + .22, q[2] + Y + 7, q[3] * f, rz * f]); } }); L.puffs = (L.puffs || []).concat(puffs); puffs = puffs.concat(kl); } else L.puffs = (L.puffs || []).concat(puffs);
    puffs.forEach((q, k) => {
      const [X, Y, D] = pro(q[0], q[1], q[2]), r = q[3], rz = q[4] || r * .82, cx = X + L.ax, cy = Y + L.ay, glob = ((q[2] - z0) / zh - .5) * (o.stufe === undefined ? .2 : o.stufe) + (hash(k, s0, 4) - .5) * .1, R = r * 1.18, RZ = rz * 1.18;
      for (let y = Math.max(0, Math.floor(cy - RZ)); y <= Math.min(h - 1, cy + RZ); y++) for (let x = Math.max(0, Math.floor(cx - R)); x <= Math.min(w - 1, cx + R); x++) {
        const nx = (x + .5 - cx) / r, ny = -(y + .5 - cy) / rz, a = Math.atan2(ny, nx), rr = 1 + (noise(a * 2.6 + 20 + k * 3.7, s0) - .5) * .3 + (noise(a * 9 + 40 + k, s0 + 5) - .5) * .16, q2 = 1 - (nx * nx + ny * ny) / (rr * rr); if (q2 <= 0) continue; const nz = Math.sqrt(q2), d = D + nz * r * .8, i = y * w + x; if (d <= bd[i]) continue;
        bd[i] = d; li[i] = .45 + ny * .38 - nx * .17 + nz * .13 + glob;
      }
    });
    const sch = li.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (li[i] < -5) continue; let s = 0; for (const [a, b, g] of [[-1, 3, .1], [-3, 7, .1], [-5, 12, .07], [2, 5, .05]]) { const X = x + a, Y = y - b; if (X < 0 || Y < 0 || X >= w) continue; if (bd[Y * w + X] > bd[i] + 5) s += g; } sch[i] = li[i] - s; }
    const luecke = (x, y) => o.licht && noise(x / 9 + s0 * 5, y / 7) > 1 - o.licht;
    for (let i = 0; i < n; i++) if (li[i] > -5) { const x = i % w, y = i / w | 0; if (luecke(x, y)) continue; if (bd[i] >= L.dep[i]) { L.dep[i] = bd[i]; L.part[i] = p; L.col[i] = pal[klemm(Math.floor(sch[i] * N * 1.02 - .9), 0, N - 2)]; } }
    const lagen = Array.from({ length: N }, () => []);
    for (let y = 0; y < h; y += gap) for (let x = 0; x < w; x += gap) { const a = hash(x, y, s0), b = hash(y, x, s0 + 3), X = Math.floor(x + a * gap * 1.5), Y = Math.floor(y + b * gap * 1.5); if (X >= w || Y >= h) continue; const i = Y * w + X; if (li[i] < -5 || luecke(X, Y)) continue; const t = Math.floor(klemm(sch[i] * N * 1.02 + (hash(X, Y, 9) - .5) * 1.25, 0, N - .01)); lagen[t].push(X, Y, bd[i]); if (hash(X, Y, 11) < .5) for (const [a, b] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) { const j = i + a + b * w; if (li[j] < -5 && hash(X + a, Y + b, 12) < .6) lagen[t].push(X + a * .7 | 0, Y + b * .7 | 0, bd[i]); } }
    for (let t = 0; t < N; t++) for (let j = 0; j < lagen[t].length; j += 3) {
      const X = lagen[t][j], Y = lagen[t][j + 1], d = lagen[t][j + 2], g = G[(hash(X, Y, 2) * G.length) | 0]; let c = pal[t]; if (o.bunt && hash(X, Y, 5) < o.bunt[1]) c = o.bunt[0][(hash(X, Y, 6) * o.bunt[0].length) | 0];
      for (let b = 0; b < g.length; b++) for (let a = 0; a < g[b].length; a++) if (g[b][a] === '#') { const x = X + a - 1, y = Y + b - 1; if (x < 0 || y < 0 || x >= w || y >= h) continue; const i = y * w + x; if (d < L.dep[i] - 14) continue; L.dep[i] = Math.max(L.dep[i], d); L.col[i] = c; L.part[i] = p; }
    }
  }
  // Kronen werfen ihren Schatten als lockere Raumkörper: nur in die Höhenkarte schreiben, nichts malen (Zielbreite kurz 0)
  function kronenschatten(puffs, x, y, id, flip, weit) {
    const T = PX.T, w = T.w; T.w = 0; puffs.forEach((q, k) => { const vz = flip ? -1 : 1, g = (hash(k, 77) - .5) * weit * q[3] / 16, m = (q[0] - q[1]) / 2 * vz, n = (q[0] + q[1]) / 2, cx = x + n + m + g, cy = y + n - m + g, R = q[3] / 45 * .95, rz = (q[4] || q[3] * .8) * .62; for (let a = -R; a <= R; a += .125) for (let b = -R; b <= R; b += .125) { const e = 1 - (a * a + b * b) / R / R; if (e <= 0 || noise((cx + a) * 2.1 + 60, (cy + b) * 2.1 + 60) < .30) continue; const X = cx + a, Y = cy + b; for (const v of [-1, 1]) { const Z = q[2] + v * rz * Math.sqrt(e); if (Z > 4) put(Math.round((X - Y) * 32), Math.round((X + Y) * 16 - Z), Math.round(48 * (X + Y) + Z), 0, 9, id); } } }); T.w = w;
  }
  // stempelfolge merkt sich je Aufruf, welche Teile neue Nummern bekamen. Der Trockenlauf vergibt sie damit genauso, ohne zu malen
  const LEER = {}; let stempelfolge = [], naechster = 0;
  // Vorlage auf die Szene stempeln. o: f Flaggen, dz Tiefenversatz, ton Funktion(Farbe), info [Name, Text], flip
  function stempel(L, x, y, o = {}) {
    const X0 = Math.round((x - y) * 32), Y0 = Math.round((x + y) * 16 - (o.z || 0)), D0 = Math.round(48 * (x + y) + (o.z || 0)) + (o.dz || 0), f = o.f || 0, { w, h, ax, ay, col, dep, part } = L, ids = [0, 0, 0, 0, 0, 0], ton = o.ton; if (o.info) PX.info(...o.info);
    const T = PX.T, rs = o.rs || 14, neu = p => ids[p] = obj(f | (p === 2 ? LAUB : p === 3 ? NOLINE : p === 5 ? LAUB | NOLINE : 0));
    if (L === LEER) { for (const p of stempelfolge[naechster++] || '') neu(+p); if (o.info) PX.info(null); return; } let teile = '';
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i, c = col[k]; if (c < 0) continue; const p = part[k]; T.model = o.flach || p === 2 && L.puffs || p !== 2 && (Math.abs(i - ax) > rs && j < ay - 12 || j < ay - 170) ? 1 : 0; put(X0 + (o.flip ? ax - i : i - ax), Y0 + j - ay, D0 + dep[k], ton ? ton(c) : c, p === 2 || p === 5 ? 9 : 4, ids[p] || (teile += p, neu(p))); }
    T.model = 0; stempelfolge.push(teile); if (o.info) PX.info(null); if (L.puffs && !(f & FAR)) kronenschatten(L.puffs, x, y, ids[2], o.flip, o.weit || 1);
  }
  // Vorlage als bewegliches Sprite (für Ding.neu), mit Kontur; wieg > 0 liefert acht Phasen im Wind
  function alsSprite(L, wieg = 0) {
    const mach = ph => PX.model(L.w + 12, L.h, L.ax + 6, L.ay, () => { const id1 = PX.id, id2 = obj(LAUB), id3 = obj(NOLINE); for (let j = 0; j < L.h; j++) { const hoeh = klemm((L.ay - j) / 300), v = wieg ? Math.round(Math.sin(ph / 8 * 6.283 + j * .05) * wieg * hoeh) : 0; for (let i = 0; i < L.w; i++) { const k = j * L.w + i; if (L.col[k] < 0) continue; const p = L.part[k]; PX.put(i - L.ax + (p === 2 ? v : 0), j - L.ay, L.dep[k], L.col[k], p === 2 ? 9 : 4, p === 2 ? id2 : p === 3 ? id3 : id1); } } });
    if (!wieg) return mach(0); const l = []; return ph => l[ph] || (l[ph] = mach(ph));
  }

  /* ---------- Farben ---------- */
  const PAL = {
    eiche: [0x1b3524, 0x28502f, 0x3a6c36, 0x55893e, 0x78a64a, 0xa3c462], buche: [0x1c4029, 0x2b5f35, 0x40803d, 0x60a048, 0x88bb58, 0xb6d678], birke: [0x33552f, 0x4a7538, 0x6a9743, 0x8fb551, 0xb6ce68, 0xdbe48e],
    fichte: [0x10292b, 0x183d37, 0x235242, 0x346b4c, 0x4d875a, 0x78a970], kiefer: [0x1c3a34, 0x29553f, 0x3d734d, 0x588f58, 0x82ac66, 0xaeca80], ahorn: [0x27451f, 0x3a6228, 0x558031, 0x78a03d, 0xa0bd52, 0xcbd878], eber: [0x24482f, 0x356637, 0x4d8542, 0x6da34f, 0x95bd62, 0xbfd884], busch: [0x1f4028, 0x2e5b31, 0x44793a, 0x629645, 0x89b356, 0xb1cd72],
  };

  /* ---------- die alte Eiche ---------- */
  const HOEHLE = [-19, -151];                             // Höhle: Schirmversatz zum Stammfuß
  /* Holzrelief: Stränge verschmelzen zu einer einzigen knorrigen Oberfläche. Erst Tiefe sammeln und glätten, dann aus den Neigungen Licht rechnen,
     Risse laufen den Strängen nach. strang: Punkte [gx, gy, z, r] */
  const EHOLZ = [0x2c2018, 0x453224, 0x604832, 0x7d6243, 0x9b7e57, 0xb89a6e, 0xd6bb8a], MOOS = [0x24351f, 0x324722, 0x435c2a, 0x587432, 0x708c3c, 0x8aa449, 0xa3b95a];
  const crom = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  function holz(L, straenge, o = {}) {
    const { w, h } = L, n = w * h, D = new Float32Array(n).fill(-9e4), U = new Float32Array(n), V = new Float32Array(n), ton = o.ton || EHOLZ;
    straenge.forEach((pts, si) => {
      const P = pts.map(q => [...pro(q[0], q[1], q[2]), q[3]]); let u = si * 57, lx, ly;
      for (let i = 0; i < P.length - 1; i++) {
        const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], m = schritte(a, b, c, d);
        for (let k = 0; k <= m; k++) {
          const t = k / m, X = crom(a[0], b[0], c[0], d[0], t), Y = crom(a[1], b[1], c[1], d[1], t), dd = crom(a[2], b[2], c[2], d[2], t), r = Math.max(.6, crom(a[3], b[3], c[3], d[3], t)), e = .02, tx = crom(a[0], b[0], c[0], d[0], t + e) - X, ty = crom(a[1], b[1], c[1], d[1], t + e) - Y, l = Math.hypot(tx, ty) || 1, nx = -ty / l, ny = tx / l; if (lx !== undefined) u += Math.hypot(X - lx, Y - ly); lx = X; ly = Y;
          const rr = r * (1 + (noise(u / 13, si * 3.1) - .5) * .16), q = Math.ceil(rr * 1.7);
          for (let j = -q; j <= q; j++) { const v = j / q, x = Math.round(X + nx * v * rr) + L.ax, y = Math.round(Y + ny * v * rr) + L.ay; if (x < 0 || y < 0 || x >= w || y >= h) continue; const g = y * w + x, z = dd + Math.sqrt(1 - v * v) * rr * 1.05; if (z > D[g]) { D[g] = z; U[g] = u; V[g] = v * rr; } }
        }
      }
    });
    let A = D; for (let q = 0; q < (o.glatt || 3); q++) { const B = A.slice(); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, a = A[i]; if (a < -8e4) continue; let s = a * 2, m = 2; for (const j of [i - 1, i + 1, i - w, i + w]) if (Math.abs(A[j] - a) < 16) { s += A[j]; m++; } B[i] = s / m; } A = B; }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, a = A[i]; if (a < -8e4 || a < L.dep[i]) continue; const nb = j => Math.abs(A[j] - a) < 30 ? A[j] : a, gx = (nb(i + 1) - nb(i - 1)) / 2, gy = (nb(i + w) - nb(i - w)) / 2 + 1; let vor = 0; for (const j of [i - 1, i + 1, i - w, i + w, i - 2, i + 2]) if (A[j] - a > 9) vor = 1;
      const u = U[i], v = V[i], X = x - L.ax, Y = y - L.ay, wob = noise(u / 19, v / 14) * 7, k1 = Math.abs(noise((v + wob) / 3.6 + 40, u / 20) - .5), k2 = noise((v + wob) / 2.2 + 90, u / 7);
      let t = 3.1 + klemm(gx * .95, -1.7, 1.5) + klemm(gy * .55, -1.1, 1.6) + (k2 - .5) * 1.3 - vor * 1.6; if (o.rinde === 0) { t += .5 - (k2 - .5) * .7; if (noise(v / 5 + 20, u / 3) > .86) t -= 1.2; } else if (k1 < .045) t -= 1.9; else if (k1 < .085) t -= .9; else if (k1 > .27) t += .6;
      const mo = noise(X / 10 + 7, Y / 12 + 3) + klemm((Y + 46) / 90, -.5, .5) - X * .0022 + klemm(gy * .1, 0, .22), pal = o.moos !== 0 && mo > .97 ? MOOS : ton; if (pal === MOOS) t += .3;
      L.dep[i] = Math.round(a); L.part[i] = 1; L.col[i] = pal[Math.round(klemm(t, 0, 6))];
    }
  }
  function eicheStamm() {
    const S = [], W = [[-2.6, 1.7, 17, 44], [-1.9, 1.5, 15, 40], [3.0, 2.2, 19, 52], [2.5, 2.5, 19, 46], [-.95, 1.7, 16, 40], [-.3, 2.3, 20, 52], [1.95, 2.0, 21, 56], [.3, 2.5, 20, 48], [1.2, 2.05, 20, 52], [.75, 1.9, 15, 36], [1.6, 1.7, 14, 34]];
    W.forEach(([a, len, r, h], i) => { const c = Math.cos(a), s = Math.sin(a), k = (hash(i, 4) - .5) * 1.1, p = (f, q, z, m) => [c * len * f - s * k * q, s * len * f + c * k * q, z, r * m]; S.push([p(.2, 0, h + 46, .9), p(.36, 0, h * .8, 1.02), p(.55, .06, h * .36, .86), p(.74, .3, 9, .58), p(.9, .2, 3, .34), p(1.08, .5, 0, .14)]); if (i % 2) S.push([p(.6, .1, h * .26, .5), p(.82, -.25, 4, .32), p(1.0, -.6, 0, .12)]); });
    S.push([[0, 0, -6, 58], [.02, 0, 24, 53], [.08, -.02, 58, 46], [-.02, 0, 92, 44], [-.08, .02, 128, 46], [0, 0, 166, 52], [.02, 0, 200, 52], [.05, -.05, 238, 36]]);
    // Stränge, die sich um den Stamm drehen und in die Äste laufen
    S.push([[.15, 1.12, 10, 20], [.0, 1.0, 58, 17], [-.35, .82, 108, 15], [-.8, .8, 160, 18], [-1.35, .9, 204, 18]], [[1.1, .55, 8, 20], [.86, .5, 60, 17], [.7, .34, 112, 16], [.95, .05, 170, 19], [1.6, -.55, 214, 17]], [[.75, .95, 10, 17], [.62, .78, 54, 13], [.42, .74, 100, 14], [.22, .62, 148, 16], [.35, .35, 200, 21], [.45, .1, 246, 17], [.5, -.1, 290, 6]], [[-.62, 1.15, 10, 18], [-.66, .9, 58, 13], [-.72, .66, 104, 12], [-.98, .5, 150, 16], [-1.4, .4, 200, 16]], [[1.15, -.1, 20, 15], [.95, -.2, 70, 12], [1.0, -.35, 118, 12], [1.15, -.6, 160, 12], [1.7, -1.2, 204, 8]]);
    for (const [a, b, z, r] of [[.95, .15, 96, 15], [.75, .25, 84, 12], [-.55, .75, 82, 11], [.1, 1.0, 34, 12], [-.95, .6, 134, 12]]) S.push([[a, b, z - 6, r * .8], [a + .06, b + .06, z, r], [a, b, z + 7, r * .75]]);   // Beulen
    return S;
  }
  // Fugen zwischen Wülsten: wo die Tiefe springt, wird der hintere Pixel dunkel
  function kanten(L) { const { w, h, dep, part, col } = L, d0 = dep.slice(); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (part[i] !== 1) continue; let s = 0; for (const j of [i - 1, i + 1, i - w, i + w]) if (part[j] === 1) s = Math.max(s, d0[j] - d0[i]); if (s > 7) col[i] = mul(col[i], .5); else if (s > 4) col[i] = mul(col[i], .72); } }
  const EK = { pal: PAL.eiche, form: 'gross', gap: 4 };
  const EAESTE = [
      [[-.2, .2, 196, 30], [-1.3, .7, 250, 22], [-2.6, 1.5, 306, 15], [-3.5, 1.9, 350, 9], [-4.0, 2.2, 380, 4]], [[.1, 0, 210, 34], [.0, -.3, 290, 24], [-.4, -.5, 370, 16], [-.2, -.6, 450, 8], [-.5, -.8, 505, 3]],
      [[.3, 0, 200, 30], [1.4, -.8, 250, 23], [2.5, -1.7, 300, 16], [3.1, -2.4, 352, 9], [3.6, -2.7, 392, 4]], [[.2, .1, 150, 12], [.75, -.3, 178, 24], [1.8, -1.3, 212, 18], [3.1, -2.6, 232, 13], [4.1, -3.6, 240, 8], [4.7, -4.1, 262, 4]],
      [[.2, .2, 160, 8], [.45, .5, 206, 17], [1.0, 1.2, 254, 14], [1.8, 1.5, 300, 10], [2.2, 1.6, 340, 5]], [[-1.3, .7, 250, 14], [-1.5, 1.6, 290, 10], [-1.6, 2.2, 320, 5]], [[1.4, -.8, 250, 14], [1.6, -.2, 300, 10], [1.9, .2, 340, 5]], [[-2.6, 1.5, 306, 10], [-3.6, 2.6, 304, 7], [-4.3, 3.3, 300, 3]],
      [[2.5, -1.7, 300, 11], [3.8, -2.9, 306, 7], [4.4, -3.6, 306, 3]], [[0, -.3, 290, 14], [1.0, -1.0, 362, 10], [1.6, -1.6, 420, 5]], [[-.2, -.4, 330, 13], [-1.4, .3, 392, 9], [-1.9, .7, 438, 4]]];
  function eiche() {
    const L = blatt(640, 660, 320, 580); holz(L, [...eicheStamm(), ...EAESTE]);
    saeen(1630); const P = []; const pf = (X, z, r, g = 0) => { const a = X / 64; P.push([a + g, -a + g, z + g * 32, r, r * .8]); };   // X auf dem Schirm, Höhe, Größe, g = nach vorn
    // äußere Kuppel, von hinten nach vorn
    for (const [X, z, r] of [[-60, 500, 46], [10, 520, 50], [80, 498, 46], [-130, 462, 48], [148, 462, 48], [-190, 412, 48], [208, 414, 46], [-236, 356, 44], [246, 358, 42], [-262, 300, 36], [262, 300, 36], [-100, 420, 60], [90, 430, 60], [0, 440, 66], [-170, 350, 58], [176, 356, 56], [-80, 350, 60], [80, 356, 60], [0, 360, 58]]) pf(X, z, r, -.5);
    for (const [X, z, r] of [[-30, 474, 38], [46, 480, 36], [-98, 442, 36], [112, 446, 36], [-160, 396, 36], [168, 398, 38], [-214, 340, 34], [218, 344, 34], [-246, 286, 28], [250, 288, 28], [0, 416, 40], [-66, 392, 38], [66, 398, 38], [-128, 338, 38], [130, 344, 38], [-190, 292, 32], [196, 296, 32], [-26, 344, 36], [40, 340, 36]]) pf(X, z, r, .7);
    for (const [X, z, r] of [[-92, 316, 34], [88, 322, 34], [-150, 278, 29], [154, 284, 30], [-4, 316, 34], [-52, 292, 28], [48, 296, 28], [-206, 262, 24], [214, 266, 25], [-112, 268, 24], [112, 272, 25], [258, 262, 24], [-240, 262, 20], [240, 236, 22], [205, 236, 17], [268, 240, 17]]) pf(X, z, r, 1.4);
    for (const q of P) { const t = klemm((q[2] - 300) / 220, 0, 1), g = (hash(q[3], q[2] | 0) - .4) * 1.2 * (1 - t * .6); q[0] += g; q[1] += g; q[2] += g * 32; q[3] *= .94 + zuf() * .14; q[2] += (zuf() - .5) * 8; }
    krone(L, P, Object.assign({ saat: 5, stufe: .3 }, EK));
    // Trockene Zöpfe ragen aus der Krone: 412 Jahre hinterlassen Spuren
    for (const l of [[[-.5, -.7, 520, 5], [-.9, -.6, 560, 3], [-.8, -.8, 586, 1]], [[-.7, -.65, 540, 3], [-1.2, -.3, 562, 1]], [[1.9, -1.4, 470, 4], [2.5, -1.6, 510, 3], [2.6, -2.0, 530, 1]], [[2.4, -1.6, 502, 2], [2.9, -1.7, 512, 1]]]) ast(L, l, (u, v) => noise(u / 5, v * 2) > .6 ? 0xb8a78e : 0x9a8a74, 1, 0);
    beschlag(L); return L;
  }
  // Kleinigkeiten am Stamm: Marke, Herzen, Nistkasten, Spalt, Baumpilze, Efeu
  function bild(L, x, y, rows, pal, p = 3) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = pal[r[i]]; if (c !== undefined) malen(L, x + i, y + j, c, p); } }); }
  const drauf = (L, X, Y, c, p, dd = 3) => { const x = Math.round(X) + L.ax, y = Math.round(Y) + L.ay; if (x < 0 || y < 0 || x >= L.w || y >= L.h) return; const i = y * L.w + x; L.dep[i] = Math.max(L.dep[i], -20000) + dd; L.col[i] = typeof c === 'function' ? c(L.col[i]) : c; L.part[i] = p; };
  function beschlag(L) {
    // verwitterte Marke "Nr. 1"
    bild(L, -16, -92, ['..kkkkkkkkkkkkkkkk..', '.khhhhhhhhhhhhhhggk.', 'khggggggggggggggggsk', 'kgkgggkgggggggggkgsk', 'kgkkggkgkgkgggkkkgsk', 'kgkgkgkgkkgggggkkgsk', 'kgkggkkgkggggggkkrsk', 'kgkgggkgkgkggggkkrsk', 'kggggggggggggggggrsk', '.kssssssssssssrrssk.', '..kkkkkkkkkkkkkkkk..'], { k: 0x26302d, h: 0xb9c9b8, g: 0x8ea595, s: 0x6d8275, r: 0x9a6a44 }); for (const x of [-14, 1]) malen(L, x, -91, 0xe3e6d4);
    // Herz mit S + J, vernarbt und lange her
    const rk = 0x35241a, hw = 0xe0bd85, H = ['...kkk...kkk...', '..khhhk.khhhk..', '.khhhhhkhhhhhk.', '.khhhhhhhhhhhk.', 'khkkhhhhhhhkkhk', 'khkhhhhkhhhhkhk', 'khhkhhkkkhhhkhk', '.kkkhhhkhhhkkk.', '.khhhhhhhhhhhk.', '..khhhhhhhhhk..', '...khhhhhhhk...', '....khhhhhk....', '.....khhhk.....', '......khk......', '.......k.......']; bild(L, 13, -90, H, { k: rk, h: hw });
    const [hx, hy] = HOEHLE; for (let j = -15; j <= 15; j++) { const b = 3.4 * Math.sqrt(1 - (j / 15.5) ** 2) + Math.sin(j * .5) * .6, m = Math.sin(j * .28) * 2; for (let i = -8; i <= 8; i++) { const d = Math.abs(i - m); if (d < b) malen(L, hx + i, hy + j, d < b - 1 ? 0x100a08 : 0x271a14); else if (d < b + 2.8) malen(L, hx + i, hy + j, c => mul(mix(c, 0xa98c66, .5), i < m ? .8 : 1.15)); } }
    // Nistkasten, windschief, mit Moos auf dem Dach
    ['.......mMMmm.........', '....mMMmmmMMMmm......', '..mMmmmddmmmmMMmmm...', 'krrrrrrrrrrrrrrrrrrk.', '.kkkkkkkkkkkkkkkkkkk.', '..klbbblbbblbbbldsk..', '..klbbblbkkkbbbldsk..', '..klbbbbkoookbbldsk..', '..klbbbkoooookbldsk..', '..klbbbkoooookbldsk..', '..klbbbbkoookbbldsk..', '..klbbblbkkkbbbldsk..', '..klbbblbbblbbbldsk..', '..klbbblbbkbbbbldsk..', '..klbbblbkkkkbbldsk..', '..klbbblbbblbbbldsk..', '..klbbbgbbblbbbldsk..', '..klbbggbbblbbbldsk..', '..kkkkkkkkkkkkkkkkk..', '....ssssssssssss.....'].forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = { k: 0x2f2119, b: 0xa5835c, l: 0xbd9b70, d: 0x8a6a48, r: 0x7a5a3e, o: 0x120d0a, m: 0x6d8a3c, M: 0xa0bd55, g: 0x8aa04a }[r[i]]; if (c !== undefined) drauf(L, 22 + i, -140 + j + (i >> 3), c, 3); else if (r[i] === 's') drauf(L, 22 + i, -140 + j + (i >> 3), c => mul(c, .6), 1, 0); } });
    // Baumpilze, übereinander wie kleine Regale
    for (const [x, y, b] of [[-44, -50, 12], [-39, -37, 9], [-46, -64, 9], [-38, -72, 6]]) for (let j = -5; j <= 4; j++) for (let i = -b; i <= b; i++) { const oben = j <= 0, e = (i / b) ** 2 + (oben ? (j / 5.4) ** 2 : (j / 4.4) ** 2); if (e >= 1) continue; const q = Math.hypot(i / b, (j - 2) / 7); drauf(L, x + i, y + j, j > 1 ? (j > 3 || e > .8 ? 0xa98a60 : 0xe9d9b4) : j > 0 ? 0xfff2d2 : q > .82 ? 0xf2c98a : q > .62 ? 0xcf8a48 : q > .42 ? 0xa9622f : 0x7c4524, 4); }
    // Efeu klettert rechts, links ein junger Trieb
    for (const [x0, y0, len, s, m] of [[45, 4, 116, 1, 3], [-49, -2, 44, -1, 2]]) { let x = x0, y = y0; for (let k = 0; k < len; k += 2) { y -= 2; x += Math.sin(k * .13 + x0) * 1.1 - s * .16; drauf(L, x, y, 0x4a3320, 1, 0); for (let q = -m; q <= m; q++) if (hash(k, x0, q) < .5 * (1 - k / len) + .24) { const f = 1.2 - hash(k, q, 2) * .5, c = PAL.busch[2 + (hash(k, q, x0) * 3 | 0)], X = x + q * 2.6, Y = y + hash(k, 3, q) * 3; for (const [a, b, g] of [[0, 0, 1.25], [1, 0, 1.05], [2, 0, .8], [-1, 0, 1.1], [0, 1, .9], [1, 1, .72], [0, -1, 1.2]]) drauf(L, X + a, Y + b, mul(c, g * f), 5, 5); drauf(L, X, Y + 2, mul(c, .5), 5, 4); drauf(L, X + 1, Y + 2, mul(c, .5), 5, 4); } } }
  }
  /* Der große Ast: am Baum mit Laub, später am Boden */
  const ASTHOLZ = [[[-.1, .5, 150, 12], [-.45, .7, 172, 22], [-1.3, 1.45, 194, 18], [-2.4, 2.5, 204, 13], [-3.4, 3.4, 222, 8], [-4.1, 4.0, 236, 3]], [[-1.7, 1.8, 200, 9], [-2.4, 2.2, 232, 6], [-2.9, 2.6, 256, 3]], [[-2.4, 2.5, 204, 8], [-3.0, 3.3, 198, 5], [-3.6, 4.0, 206, 2]]];
  const ASTLAUB = [[-3.9, 3.8, 252, 30, 24], [-3.1, 2.9, 262, 32, 26], [-2.4, 2.3, 264, 28, 22], [-4.2, 4.1, 222, 24, 18], [-3.5, 3.6, 232, 27, 19], [-2.8, 3.0, 244, 24, 17], [-3.3, 3.8, 212, 17, 12]];
  function astUnten() {                                   // liegt von (0,0) = Bruchstelle nach links vorn
    const L = blatt(330, 170, 290, 110), B = BORKE.eiche, hell = (u, v) => noise(v * 4 + 5, u / 9) > .55 ? 0xe8c48c : 0xcf9d62;
    ast(L, [[0, 0, 16, 17], [-1.1, .9, 20, 15], [-2.2, 1.7, 26, 12], [-3.2, 2.4, 34, 7], [-3.9, 3.0, 44, 3]], B); ast(L, [[-1.5, 1.2, 24, 9], [-2.0, .7, 52, 6], [-2.6, .8, 72, 3]], B); ast(L, [[-2.2, 1.7, 26, 8], [-2.4, 2.6, 24, 5], [-2.8, 3.3, 10, 3]], B);
    for (const [a, b, z, r] of [[.42, -.1, 26, 5], [.5, -.25, 16, 6], [.35, .1, 9, 5], [.6, -.3, 21, 3]]) ast(L, [[-.05, .02, 16, 12], [a * .6, b * .6, z, r], [a, b, z + 3, 1]], hell, 1, 8); kanten(L);
    krone(L, [[-3.6, 2.6, 58, 32, 25], [-2.9, 1.9, 66, 30, 24], [-3.9, 3.3, 34, 28, 20], [-3.2, 2.7, 40, 28, 21], [-2.7, 1.2, 74, 23, 18], [-2.9, 3.2, 18, 24, 15], [-3.4, 3.7, 16, 20, 13]], Object.assign({ saat: 21 }, EK)); return L;
  }
  function hoehleOffen() {                                // aufgerissener Stamm: heller Splitter, dahinter der dunkle Hohlraum
    const L = blatt(90, 110, 45, 60); for (let j = -52; j <= 24; j++) for (let i = -30; i <= 24; i++) {
      const riss = j < -14 ? Math.max(0, 1 - (-14 - j) / 38) * 15 : 0, mx = j < -14 ? -(-14 - j) * .32 : 0, d = Math.hypot(i / 14, j / 19), rand = d + (noise(i / 3 + 9, j / 5) - .5) * .28;
      if (rand < .82) setz(L, i, j, 40, d > .62 && j > 6 ? (noise(i / 2.4, j / 2) > .55 ? 0x6b4528 : 0x4c2f1d) : d > .66 ? 0x2c1c14 : 0x130c0a, 1);
      else if (rand < 1.22 || (j < -8 && Math.abs(i - mx) < riss * (.8 + noise(i / 2, j / 9) * .5))) setz(L, i, j, 38, noise(i / 1.9 + 4, j / 12) > .62 ? 0xf0cf98 : noise(i / 1.7, j / 14) < .34 ? 0xa8743f : 0xd9a868, 1);
    }
    for (const [x, y, l] of [[-13, 12, 16], [-6, 17, 12], [10, 13, 14], [3, 18, 9]]) for (let k = 0; k < l; k++) setz(L, x + Math.sin(k * .3) * 1.5, y + k, 42, k & 2 ? 0xc48a4c : 0xe6bd80, 1);
    for (const [x, y] of [[-3, 11], [4, 12]]) { setz(L, x, y, 44, 0xfff3c0, 3); setz(L, x + 1, y, 44, 0xd8dfe6, 3); setz(L, x, y + 1, 44, 0xb8a26a, 3); }   // da blitzt etwas
    return L;
  }

  /* ---------- Vorlagen des Waldes ---------- */
  function laubbaum(art, s, h, br, o = {}) {              // h Höhe, br halbe Kronenbreite
    saeen(s * 977 + h); const ax = Math.ceil(br * 1.35) + 6, L = blatt(ax * 2, h + 40, ax, h + 26), B = BORKE[o.borke || art] || BORKE.ahorn, r = o.r || h * .034 + 2, zk = h * (o.frei || .34), sch = (zuf() - .5) * .35;
    for (let i = 0; i < 5; i++) { const a = i * 1.256 + zuf(); ast(L, [[0, 0, r * 2.6, r * .5], [Math.cos(a) * r / 32 * 1.1, Math.sin(a) * r / 32 * 1.1, 3, r * .34], [Math.cos(a) * r / 32 * 2, Math.sin(a) * r / 32 * 2, 0, 1]], B); }
    ast(L, [[0, 0, -2, r * 1.25], [0, 0, h * .06, r], [sch * .3, -sch * .3, zk, r * .82], [sch, -sch, h * .68, r * .5], [sch * .8, -sch * .8, h * .93, 1.5]], B);
    const P = [], n = o.n || 13; for (let i = 0; i < n; i++) { const f = i / (n - 1), z = zk + (h - zk) * (.10 + .80 * f), form = (o.form2 || (t => Math.sin(Math.PI * (.16 + t * .78)) ** .7))(f), wo = (i % 2 ? 1 : -1) * (.35 + zuf() * .55) * form * br * .72, R = br * (.36 + .16 * zuf()) * (.62 + form * .5), g = (zuf() - .35) * .9; if (Math.abs(wo) > br * .22 && i < n - 3) ast(L, [[sch * f, -sch * f, z - R * .9, r * .34], [sch * f + wo / 128, -sch * f - wo / 128, z - R * .5, r * .24], [wo / 64, -wo / 64, z, 1]], B); P.push([wo / 64 + g, -wo / 64 + g, z + g * 32, R, R * (o.flach || .8)]); if (i % 3 === 0) P.push([-wo * .5 / 64 - .4, wo * .5 / 64 - .4, z - 12, R * 1.05, R * .85]); }
    kanten(L); krone(L, P, { pal: PAL[o.pal || art], form: o.blatt || 'rund', gap: o.gap || 3, saat: s, stufe: .26, licht: o.licht, bunt: o.bunt });
    if (o.beeren) { const l = []; for (let k = 0; k < o.beeren; k++) { const X = (zuf() - .5) * br * 1.7, Y = -zk - zuf() * (h - zk) * .86, i = (Math.round(Y) + L.ay) * L.w + Math.round(X) + L.ax; if (L.part[i] === 2) l.push([X, Y, L.dep[i]]); } for (const [X, Y, d] of l) for (const [a, b, c] of [[0, 0, 0xf06a3c], [1, 0, 0xd8402c], [2, 0, 0xc23326], [0, 1, 0xd8402c], [1, 1, 0xb52a22], [2, 1, 0x8f1f1c], [1, 2, 0x9c241e], [-1, 1, 0xc23326]]) setz(L, X + a, Y + b, d + 9, c, 2); }
    return L;
  }
  function fichte(s, h, br, pal = PAL.fichte) {
    saeen(s * 313 + h); const L = blatt(br * 2 + 24, h + 24, br + 12, h + 12), T = Math.round(h / 13), r = h * .022 + 2; ast(L, [[0, 0, -2, r * 1.3], [0, 0, h * .1, r], [0, 0, h * .6, r * .5], [0, 0, h * .98, .5]], BORKE.fichte);
    for (let l = 0; l < T; l++) {
      const f = l / (T - 1), zt = h * (.10 + .88 * Math.pow(f, .92)), R = br * Math.pow(1 - f, .82) * (.86 + zuf() * .26) + 4.5, n = Math.round(8 + R * .26), az = Array.from({ length: n }, (_, i) => (i + zuf() * .8) / n * 6.283).sort((a, b) => Math.sin(a) - Math.sin(b));
      for (const a of az) {
        const cx = Math.cos(a), sn = Math.sin(a), rr = R * (.78 + zuf() * .3), dr = rr * (.34 + zuf() * .14), m = Math.ceil(rr * 1.05), heb = rr * .1; const hell = .34 + f * .14 + sn * .12 - cx * .10;
        for (let i = 0; i <= m; i++) {
          const t = i / m, zz = zt - dr * Math.sin(t * 1.75) + heb * t * t * 1.6, X = cx * rr * t, Y = -zz + sn * rr * t * .5, d = zz + sn * rr * t * 1.5 + l * 1.5, br2 = (1 - t * .75) * (3.4 + R * .055) + 1, L0 = hell + t * .30;
          for (let k = 0; k < br2; k++) { const q = k / br2, tn = klemm(Math.floor((L0 - q * .42 + (hash(X | 0, Y + k | 0, s) - .5) * .2) * 6), 0, 5); setz(L, X + (cx > 0 ? -1 : 1) * k * .35, Y + k, d - k * .25, pal[tn], 2); }
          if (i % 3 === 0 && t > .15) for (const e of [-1, 1]) for (let k = 1; k < 3 + (1 - t) * 3; k++) setz(L, X + e * k, Y - k * .15 + k * .5, d + .5, pal[klemm(Math.floor((L0 + .06 - k * .05) * 6), 0, 5)], 2);
        }
      }
    }
    for (let y = h * .5; y < h * 1.0; y++) { const b = br * Math.pow(1 - y / h, .82) * .5 + 1.6 + Math.sin(y * .9) * .8; for (let i = -b | 0; i <= b; i++) setz(L, i, -y, y + 1, pal[hash(i, y | 0, s) < .3 ? 2 : i < 0 ? 1 : 0], 2); }
    for (let k = 0; k < 13; k++) setz(L, 0, -h - k + 7, h + 40, pal[k > 8 ? 4 : 2], 2); for (const [a, b] of [[-1, 2], [1, 2], [-2, 4], [2, 4], [-1, 6], [1, 6]]) setz(L, a, -h - 3 + b, h + 40, pal[3], 2);
    if (s % 2) for (let k = 0; k < 16; k++) { const X = Math.round((zuf() - .5) * br * .7), Y = Math.round(-h * (.66 + zuf() * .24)), q = (Y + L.ay) * L.w + X + L.ax; if (L.part[q] !== 2 || Math.abs(X) < 4) continue; for (let j = 0; j < 8; j++) for (let i = 0; i < 3; i++) if (!(j > 5 && i !== 1)) drauf(L, X + i, Y + j, mul(j & 1 ? 0x8f5e34 : 0xb07c44, i === 2 ? .7 : 1), 2, 2); }   // Zapfen
    return L;
  }
  function kiefer(s, h, br) {
    saeen(s * 71 + h); const ax = br + 34, L = blatt(ax * 2, h + 50, ax, h + 34), B = BORKE.kiefer, r = h * .026 + 3, k = (zuf() - .5) * .9; ast(L, [[0, 0, -2, r * 1.25], [0, 0, h * .08, r], [k * .5, -k * .5, h * .42, r * .82], [k * .2, -k * .2, h * .7, r * .6], [k, -k, h * .94, 3]], B);
    for (const [z, l, e] of [[.36, .5, 1], [.45, .4, -1], [.52, .35, 1]]) ast(L, [[k * .4, -k * .4, h * z, 2.4], [k * .4 + e * l * .6, -k * .4 - e * l * .6, h * z + 5, 1.6], [k * .4 + e * l, -k * .4 - e * l, h * z + 1, .8]], () => 0x7a6656);
    const P = []; for (let i = 0; i < 9; i++) { const f = i / 8, z = h * (.60 + .38 * f), wo = (i % 2 ? 1 : -1) * br * (1 - f * .72) * (.45 + zuf() * .4), R = br * (.36 + zuf() * .14) * (1 - f * .25), g = (zuf() - .4) * .7; ast(L, [[k * .5, -k * .5, z - 20, r * .4], [wo / 110, -wo / 110, z - 12, r * .3], [wo / 64, -wo / 64, z, 1.4]], B); P.push([wo / 64 + g, -wo / 64 + g, z + g * 32, R, R * .5]); if (i & 1) P.push([wo * .3 / 64, -wo * .3 / 64, z + 8, R * .9, R * .45]); } P.push([k, -k, h * .98, br * .4, br * .24]);
    kanten(L); krone(L, P, { pal: PAL.kiefer, form: 'nadel', gap: 3, saat: s, stufe: .16 }); return L;
  }
  function busch(s, br, h, o = {}) {
    saeen(s * 19 + br); const L = blatt(br * 3 + 16, h * 2 + 30, br * 1.5 + 8 | 0, h * 1.6 + 16 | 0), P = []; const n = o.n || 7; for (let i = 0; i < n; i++) { const f = i / (n - 1), X = (f - .5) * 1.5 * br, R = br * (.34 + zuf() * .16), g = (zuf() - .3) * .4; P.push([X / 64 + g, -X / 64 + g, R * .7 + Math.sin(f * 3.14) * h * .5 * (.6 + zuf() * .5), R, R * .85]); } P.push([0, 0, h * .5, br * .5, h * .42], [.2, .2, h * .3, br * .5, h * .34]);
    krone(L, P, { pal: o.pal || PAL.busch, form: o.blatt || 'rund', gap: 3, saat: s, stufe: .2, bunt: o.bunt }); if (o.beeren) for (let k = 0; k < 60; k++) { const X = (zuf() - .5) * br * 2, Y = -zuf() * h * 1.2, i = (Math.round(Y) + L.ay) * L.w + Math.round(X) + L.ax; if (L.part[i] === 2) { const c = o.beeren[(zuf() * o.beeren.length) | 0], d = L.dep[i] + 4; setz(L, X, Y, d, mul(c, 1.45), 2); setz(L, X + 1, Y, d, c, 2); setz(L, X, Y + 1, d, c, 2); setz(L, X + 1, Y + 1, d, mul(c, .65), 2); } }
    return L;
  }
  /* ---------- Vorlagen ---------- */
  const gelb = [[0xe8c84a, 0xd9b23c], .05], birke = (s, h, b) => laubbaum('birke', s, h, b, { blatt: 'klein', r: h / 48, frei: .34, licht: .16, bunt: gelb });
  const VOR = {
    f1: () => fichte(1, 390, 76), f2: () => fichte(2, 345, 66), f3: () => fichte(3, 300, 58), f4: () => fichte(4, 372, 64), f5: () => fichte(5, 250, 52), f6: () => fichte(6, 170, 42), f7: () => fichte(7, 118, 33),
    k1: () => kiefer(1, 385, 80), k2: () => kiefer(2, 340, 68), k3: () => kiefer(3, 362, 74), b1: () => laubbaum('buche', 1, 375, 98, { n: 15 }), b2: () => laubbaum('buche', 2, 325, 88), b3: () => laubbaum('buche', 3, 350, 92, { n: 14 }),
    w1: () => birke(1, 330, 62), w2: () => birke(2, 285, 54), w3: () => birke(3, 310, 58), w4: () => birke(4, 150, 32), a1: () => laubbaum('ahorn', 1, 355, 92, { blatt: 'gross' }), a2: () => laubbaum('ahorn', 2, 310, 84, { blatt: 'gross' }),
    e1: () => laubbaum('eber', 1, 210, 60, { borke: 'ahorn', beeren: 70 }), e2: () => laubbaum('eber', 2, 170, 48, { borke: 'ahorn', beeren: 50 }),
    s1: () => busch(1, 44, 42), s2: () => busch(2, 58, 50), s3: () => busch(3, 36, 30), s4: () => busch(4, 50, 40, { pal: PAL.ahorn, blatt: 'gross' }), h1: () => busch(5, 48, 46, { beeren: [0x2c1c38, 0x3a2348, 0x5a2a4a] }), j1: () => busch(6, 40, 26, { beeren: [0x2c1c38, 0x8a2040, 0xc03048] }), j2: () => busch(7, 54, 28, { beeren: [0x2c1c38, 0x8a2040, 0xc03048] }), r1: () => busch(8, 42, 40, { beeren: [0xe0452c, 0xf06a34] }),
  };
  const TEXT = {
    f: ['Fichte', 'Riecht nach Harz und Regen von vorgestern. Unter ihr bleibt es auch im August kühl.'], k: ['Kiefer', 'Abends glüht der Stamm rot, als hätte jemand Licht angelassen.'], b: ['Buche', 'Glatte Rinde, viel Schatten. Wer hier Namen einritzt, bekommt es mit Jorin zu tun.'], w: ['Birke', 'Wächst schneller, als Hanne Protokolle schreibt. Die ersten gelben Blätter sind schon da.'],
    a: ['Bergahorn', 'Im Herbst der Lauteste von allen, jetzt noch ganz bescheiden grün.'], e: ['Eberesche', 'Die Beeren sind reif. Die Drosseln haben bereits einen Termin gemacht.'], s: ['Haselstrauch', 'Die Nüsse sind noch grün. Das Eichhörnchen prüft das täglich nach.'], h: ['Holunder', 'Tilde macht daraus Saft, Ole behauptet, es sei Wein.'], j: ['Brombeeren', 'Die besten hängen immer eine Armlänge zu tief im Gestrüpp.'], r: ['Hundsrose', 'Hagebutten. Juri weiß, wie man daraus Juckpulver macht. Leider.'],
  };
  /* ---------- Wo was steht: Schirmlage X, Y des Fußpunkts ---------- */
  const plan = (() => {
    const l = [], { OX, OY } = Orte, dazu = (X, Y, a, o = {}) => { const S = (Y - OY) / 16, D = (X - OX) / 32; l.push(Object.assign({ x: (S + D) / 2, y: (S - D) / 2, X, Y, a, flip: hash(X, Y) < .5 }, o)); };
    const wahl = (X, Y, i) => { const n = noise(X / 230 + 3, Y / 160 + 8), h = hash(i, Y | 0, 4), eiche = X > 1500 && X < 2090, t = eiche ? ['f1', 'f4', 'f2', 'f1', 'k1', 'f4'] : n < .36 ? ['f1', 'f2', 'f4', 'f3', 'k2', 'f1'] : n < .52 ? ['k1', 'k2', 'k3', 'f2', 'w1', 'f4'] : n < .68 ? ['b1', 'b2', 'b3', 'a1', 'w3', 'f4'] : ['w1', 'w2', 'w3', 'b2', 'f3', 'a2']; return t[(h * 6) | 0]; };
    const reihe = (Y, von, bis, st, o = {}) => { let i = 0; for (let X = von; X <= bis; X += st) { i++; const x = Math.round(X + (hash(i, Y, 1) - .5) * st * .55), y = Math.round(Y + (hash(i, Y, 2) - .5) * (o.streu || 14)); if ((o.ohne || []).some(([a, b]) => x > a && x < b)) continue; dazu(x, y, wahl(x, y, i), o); } };
    const lue = [1175, 1500];
    // Schneise rechts: hier lief früher eine Stromleitung, jetzt sieht man hindurch bis ins Tal
    const sn = [[2768, 3078]], sv = [[2744, 3104]];
    reihe(604, -40, 3240, 58, { fern: .34, ohne: [lue, ...sn] }); reihe(640, -20, 3240, 66, { fern: .17, ohne: [[1160, 1530], ...sn] }); reihe(676, -40, 3240, 84, { fern: .06, ohne: [[1140, 1580], ...sv] });
    reihe(718, -20, 1090, 104, {}); reihe(716, 1650, 3240, 112, { ohne: [[2020, 2215], ...sv] }); reihe(752, 620, 1000, 128, {}); reihe(764, -30, 430, 112, {}); reihe(812, 10, 400, 120, {}); reihe(866, -40, 330, 112, {}); reihe(922, 0, 200, 104, {}); reihe(985, -30, 110, 96, {});
    reihe(764, 2250, 3240, 118, { ohne: sv }); reihe(822, 2230, 3240, 126, { ohne: sv }); reihe(874, 2300, 3240, 120, { ohne: [[2310, 2430], ...sv] }); reihe(930, 2600, 3240, 112, { ohne: sv }); reihe(990, 2680, 3240, 118, { ohne: sv }); reihe(1052, 3090, 3240, 104, {}); reihe(1118, 3130, 3240, 96, {});
    for (const [X, Y, a] of [[2516, 938, 'b2'], [2556, 1010, 'f2'], [2500, 1072, 'w1'], [2620, 1090, 'k2'], [20, 1050, 'e1'], [2387, 1255, 'w4'], [2440, 900, 'f4'],
      // Lücke zum Dorf: nur Niedriges
      [1196, 640, 'f5'], [1168, 676, 'f3'], [1232, 632, 'f7'], [1252, 664, 'e2'], [1300, 622, 'f7'], [1352, 648, 'w4'], [1392, 616, 'f7'], [1478, 622, 'f6'], [1512, 660, 'f5'], [1548, 640, 'f3'], [1572, 690, 'e1'], [1628, 706, 'b2'], [1216, 706, 's2'], [1290, 684, 's1'], [1350, 690, 's3'], [1400, 634, 's3'], [1556, 726, 'h1'], [1180, 724, 'e2'],
      // vorn und an den Seiten: junge Bäume, Büsche, Brombeeren
      [18, 1240, 'f6'], [52, 1330, 'j2'], [16, 1420, 'h1'], [30, 1566, 'f6'], [74, 1650, 'j1'], [12, 1716, 'e2'], [40, 1840, 's2'], [14, 1930, 'f6'], [70, 2010, 'j2'], [150, 2062, 's2'], [262, 2080, 'j2'], [380, 2048, 's3'], [236, 2046, 'f7'], [676, 2076, 'j1'], [780, 2060, 'r1'], [900, 2086, 's1'], [1050, 2064, 'j2'], [1130, 2090, 's3'],
      [1370, 2084, 'r1'], [1470, 2066, 'j1'], [1610, 2082, 's4'], [210, 1392, 'j1'], [90, 1500, 's3'], [2420, 1500, 's1'],
      [22, 2058, 'w2'], [98, 2104, 'f5'], [170, 1960, 's3'], [392, 1800, 'j1'], [606, 1994, 's1'], [770, 2050, 'j2'], [1010, 1846, 'h1'], [1088, 2034, 'r1'], [1500, 1900, 's3'], [1392, 1930, 'f7'],
      // Schneise: am Boden nur Niedriges, an den Seiten junge Birken und Ebereschen
      [2776, 634, 'f7'], [2816, 624, 's2'], [2862, 640, 's1'], [2908, 626, 'j2'], [2950, 642, 's3'], [2996, 628, 's2'], [3046, 640, 'f7'], [2790, 700, 'w4'], [3064, 716, 'e2'], [2766, 800, 'f6'], [3092, 836, 'f7'], [2758, 912, 'h1'], [3078, 960, 'w4'], [2742, 1004, 's4'], [3060, 1070, 'j1'], [2700, 1112, 's2'], [3022, 1140, 's1'],
      // Waldsaum rechts oben und Einzelne in der Wiese
      [3196, 1226, 'f2'], [3168, 1318, 'e1'], [3118, 1190, 'w3'], [3080, 1262, 's2'], [3204, 1408, 'b2'], [3140, 1396, 'j2'], [2600, 1180, 's3'], [2572, 1262, 'j2'], [2648, 1440, 'w4'], [2690, 1462, 'j1'], [3040, 1432, 's3'],
      // rechts der Waldbahn: Wald, der nach vorn höher wird. Kein Wipfel ragt über die Schiene
      [3190, 1668, 'j2'], [3120, 1700, 's2'], [3198, 1780, 'f5'], [3168, 1836, 'e1'], [3204, 1876, 'f3'], [3010, 1842, 's1'], [3140, 1908, 'w2'], [2952, 1902, 'e2'], [3190, 1960, 'k2'], [3080, 2006, 'e1'], [2984, 2016, 'f5'], [2880, 1962, 'w4'], [2836, 2004, 'f5'], [3150, 2058, 'f1'], [3036, 2110, 'a2'], [2926, 2068, 'f2'], [2816, 2090, 'w2'], [2782, 2064, 'e2'], [2684, 2096, 's4'], [2620, 2064, 's2'], [2560, 2096, 'e2'], [2660, 1968, 'j2'], [2500, 2060, 'f7'], [2420, 2092, 's1'], [2330, 2070, 'j1'], [2250, 2094, 's2'], [2160, 2084, 'r1'], [2872, 1812, 'j1'],
      [2200, 760, 's2'], [2036, 742, 's4'], [2470, 1010, 's1'], [2220, 850, 'j1'], [2492, 1160, 'h1'], [130, 1022, 's2'], [240, 940, 'h1'], [40, 1094, 'j1'], [1640, 760, 's1'], [1700, 790, 'j2'], [1950, 780, 's3'], [1580, 780, 'r1'], [1100, 760, 's2'], [2330, 900, 's3']]) dazu(X, Y, a, { boden: 'fkbwae'.includes(a[0]) && !'f7 w4'.includes(a) ? 2 : 1.1 });
    return l.sort((a, b) => a.Y - b.Y);
  })();
  const lager = {}, holen = (k, fn) => PX.leer ? LEER : lager[k] || (lager[k] = fn());   // im Trockenlauf werden die Vorlagen gar nicht erst gemalt
  /* ---------- Buche und Eichenast: was der Samstag ändert ---------- */
  function buchenStamm(rest) {                            // liegt vom Stumpf (0,0) nach links vorn; rest 2 = ganze Krone, 1 = halb zersägt, 0 = nur noch Stamm
    const L = blatt(560, 330, 470, 180), B = BUHOLZ, S = [[[-.35, .8, 20, 21], [-.9, 1.9, 21, 20], [-1.7, 3.7, 20, 17], [-2.4, 5.2, 22, 13], [-2.9, 6.3, 26, 8], [-3.2, 7.1, 30, 4]]], zw = [[[-1.5, 3.3, 24, 9], [-2.4, 3.7, 44, 6], [-3.2, 4.0, 62, 3]], [[-2.0, 4.3, 24, 8], [-1.5, 5.0, 46, 5], [-1.2, 5.6, 66, 3]], [[-2.3, 5.0, 24, 8], [-3.4, 5.4, 34, 5], [-4.0, 5.6, 48, 2]], [[-2.7, 5.8, 26, 7], [-2.2, 6.8, 30, 4], [-1.9, 7.4, 36, 2]]];
    zw.forEach((z, i) => S.push(rest === 2 || rest === 1 && i > 1 ? z : [z[0], [z[0][0] * .75 + z[1][0] * .25, z[0][1] * .75 + z[1][1] * .25, z[0][2] + 7, z[0][3] * .8]])); holz(L, S, { ton: B, moos: 0, glatt: 4, rinde: 0 });
    const hell = (u, v) => noise(v * 3 + 5, u / 7) > .5 ? 0xf0d29c : 0xd9a868; for (const [a, b, z, r] of [[.2, -.3, 34, 6], [.1, -.1, 14, 7], [.35, -.55, 22, 5], [-.1, .05, 40, 4], [.3, -.2, 8, 4]]) ast(L, [[-.45, 1.0, 20, 15], [a * .5 - .2, b * .5 + .4, z, r], [a, b, z + 2, .8]], hell, 1, 6);
    if (rest) { const P = [[-3.3, 4.1, 66, 38, 30], [-3.9, 5.6, 54, 40, 32], [-1.2, 5.6, 72, 36, 29], [-2.6, 5.4, 70, 42, 34], [-3.2, 6.8, 46, 44, 34], [-2.0, 7.2, 42, 38, 28], [-2.9, 7.7, 30, 38, 28], [-4.1, 6.5, 26, 34, 24], [-2.0, 6.3, 60, 38, 30], [-2.4, 4.5, 74, 28, 23]]; krone(L, rest === 2 ? P : P.filter((q, i) => [1, 4, 6, 7].includes(i)), { pal: PAL.buche, form: 'rund', gap: 3, saat: 31, stufe: .2 }); }
    if (rest < 2) for (const [x, y, n] of rest ? [[-.6, 4.8, 3]] : [[-.6, 4.8, 6], [-3.9, 4.6, 4]]) for (let k = 0; k < n; k++) { const q = k < 3 ? k : k - 2.5, z = k < 3 ? 7 : 19, [X, Y, D] = pro(x + q * .42, y - q * .42 * 0, z); for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) { const e = Math.hypot(i, j) / 7; if (e <= 1) setz(L, X + i, Y + j, D + 20, e > .85 ? 0x8f8c84 : Math.floor(e * 5) & 1 ? 0xd9b27c : 0xf0d29c, 4); } }
    return L;
  }
  const BUHOLZ = [0x4d4a48, 0x66625e, 0x7f7b75, 0x98948c, 0xaeaaa0, 0xc4c0b5, 0xdad6ca];
  function buchenStumpf() {
    const L = blatt(130, 130, 65, 92), S = []; for (let i = 0; i < 8; i++) { const a = i * .8 + .3, c = Math.cos(a), s = Math.sin(a); S.push([[c * .3, s * .3, 26, 13], [c * .75, s * .75, 7, 9], [c * 1.35, s * 1.35, 0, 1.5]]); } holz(L, [...S, [[0, 0, 0, 25], [0, 0, 20, 21], [0, 0, 34, 20]]], { ton: BUHOLZ, rinde: 0 });
    for (let i = -20; i <= 20; i++) { const h = 12 + hash(i >> 2, 3) * 30 * (1 - Math.abs(i) / 26) + hash(i, 4) * 6, u = Math.sqrt(Math.max(0, 1 - (i / 20.5) ** 2)) * 8 + noise(i / 2.4, 5) * 16 - 7; for (let j = -u; j < h; j++) { const t = j / h; setz(L, i, -36 - j, 60 + j, t > .62 + hash(i, 7) * .2 ? 0x241c1a : t > .4 ? 0x5a3a26 : noise(i / 1.6, j / 12) > .5 ? 0xe0b070 : 0xc08a4c, 1); } } for (let j = -40; j < 6; j++) for (let i = -24; i < 24; i++) if (noise(i / 5 + 3, j / 9) > .6 + (j + 40) * .006) malen(L, i, j, c => mul(mix(c, 0x1c1614, .7), .9)); return L;
  }
  function gedreht(L, w) {                                // ganze Vorlage um den Fußpunkt kippen (nur für den Augenblick des Falls)
    const R = 430, N = blatt(R + 130, R + 90, R, R - 6), c = Math.cos(w), s = Math.sin(w); for (let y = 0; y < N.h; y++) for (let x = 0; x < N.w; x++) { const X = x - N.ax, Y = y - N.ay, u = Math.round(X * c + Y * s) + L.ax, v = Math.round(-X * s + Y * c) + L.ay; if (u < 0 || v < 0 || u >= L.w || v >= L.h) continue; const k = v * L.w + u; if (L.col[k] < 0) continue; const i = y * N.w + x; N.col[i] = L.col[k]; N.part[i] = L.part[k]; N.dep[i] = Math.max(-Y, 3 * Y) + 60; } return N;
  }
  // Ankerpunkt eines Sprites verlegen, damit das Licht an der richtigen Stelle gemessen wird
  const verlegt = (s, dx, dy) => { s.ax += Math.round((dx - dy) * 32); s.ay += Math.round((dx + dy) * 16); const d = Math.round(48 * (dx + dy)); for (let i = 0; i < s.dep.length; i++) s.dep[i] -= d; return s; };
  const flammen = (P, x, y, z, br, h, st) => { const [X, Y, d] = P.scr(x, y, z), t = P.zeit; for (let i = -br; i <= br; i++) { const e = 1 - (i / (br + 1)) ** 2, l = h * e * (.55 + .45 * Math.sin(t * 9 + i * .9) * Math.sin(t * 6.3 + i * .37)) * st; for (let j = 0; j < l; j++) { const q = j / l, k = Math.sin(t * 11 + j * .5 + i) * q * 2; P.dot(X + i + k, Y - j, d + 60 + j, q > .74 ? 0xd8401c : q > .42 ? 0xf58a24 : q > .16 ? 0xffc83c : 0xfff2b0, q > .8 ? .6 : .92); } } P.glow(X, Y - h * .4, h * 2.2 | 0, 0xff8a30, .42 * st); for (let k = 0; k < 14 * st; k++) { const q = (t * .5 + hash(k, 3)) % 1; P.dot(X + (hash(k, 4) - .5) * br * 2 + Math.sin(q * 7 + k) * 7, Y - h * .6 - q * 110, 32000, q < .5 ? 0xffd060 : 0xf07028, 1 - q); } };
  const rauch = (P, x, y, z, st, n = 9) => { const [X, Y, d] = P.scr(x, y, z), w = P.T.w.wind; for (let k = 0; k < n; k++) { const q = (P.zeit * .11 + k / n) % 1, r = 3 + q * 9, X0 = X + Math.sin(q * 5 + k) * 5 + q * w * 60, Y0 = Y - q * 95; for (let j = -r | 0; j <= r; j++) for (let i = -r | 0; i <= r; i++) if (i * i + j * j < r * r && (i + j & 1)) P.dot(X0 + i, Y0 + j, d + 100, 0x8b8f9c, .30 * st * (1 - q)); } };
  function samstag() {
    const { x: bx, y: by } = Orte.buche, LB = laubbaum('buche', 9, 396, 108, { n: 17, r: 19, frei: .36 }), kreuz = [[-5, -5], [-4, -4], [-3, -3], [-2, -2], [-1, -1], [0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [5, -5], [4, -4], [3, -3], [2, -2], [1, -1], [-1, 1], [-2, 2], [-3, 3], [-4, 4], [-5, 5]].forEach(([a, b]) => { for (let q = 0; q < 2; q++) malen(LB, a - 3 + q, b - 78, 0xf3efe2, 3); }), steht = alsSprite(LB, 1.6), t0 = 5 * 1440 + 20 * 60 + 42, jetzt = T => T.tag * 1440 + T.min, SEK = 900 / 1140, nachSchlag = T => (jetzt(T) - t0) * SEK, name = 'Alte Buche';
    const wind = (T, n = 8) => (((Bild.P.zeit * .5 + Wetter.lauf * 1.4) * n / 5) | 0) % n, faul = fn => { let s; return () => s || (s = fn()); };
    Ding.neu({ id: 'buche.steht', x: bx, y: by, z: 0, name, text: 'Zweihundert Jahre alt und innen morsch. Jorin hat ein kleines Kreuz an den Stamm gemalt, aber bisher hat er es nicht übers Herz gebracht.', wann: T => jetzt(T) < t0, bild: T => steht(wind(T)), effekt(T, P) { if (Licht.T.son[0] > .05) P.schatten(bx, by, 0, 74, .2); P.schatten(bx, by, 0, 40, .16); } });
    const fall = {}; Ding.neu({ id: 'buche.faellt', x: bx, y: by, z: 0, bias: 20, licht: () => { const a = Licht.bei(bx, by, 60), b = Licht.bei(bx - 8, by + 3, 60); return a.map((v, i) => v * .25 + b[i] * .75); }, name, text: 'Jetzt fällt sie.', wann: T => { const s = nachSchlag(T); return s >= 0 && s < 2.1; }, bild: T => { const s = nachSchlag(T) / 2.1, k = Math.min(9, s * s * 10 | 0); return fall[k] || (fall[k] = alsSprite(gedreht(LB, -k / 9 * 1.62))); } });
    const st = faul(() => alsSprite(buchenStumpf())), [l2, l1, l0] = [2, 1, 0].map(k => faul(() => verlegt(alsSprite(buchenStamm(k)), -2.4, 5.2)));
    Ding.neu({ id: 'buche.stumpf', x: bx, y: by, z: 0, name: 'Der Stumpf der Buche', text: T => T.tag === 5 ? 'Der Blitz hat sie getroffen. Der Regen löscht, was er kann.' : 'Schwarz, zersplittert, noch warm. Zwischen den Wurzeln stehen schon Pilze, als hätten sie gewartet.', wann: T => jetzt(T) >= t0, bild: st, effekt(T, P) { const s = jetzt(T) - t0, f = klemm(s / 1.5) * klemm((19 - s) / 9); if (f > 0) { flammen(P, bx + .1, by + .1, 44, 17, 60, f); flammen(P, bx - .5, by + 1.3, 24, 9, 30, f * .9); } if (s > 4 && s < 200) rauch(P, bx, by, 60, klemm((200 - s) / 80)); } });
    Ding.neu({ id: 'buche.liegt', x: bx - 2.4, y: by + 5.2, z: 0, name: 'Die gefallene Buche', text: T => T.tag === 6 && T.min >= 960 ? 'Die Äste sind ab, die Scheite liegen gestapelt. Den Stamm nimmt Viktor mit.' : 'Eine Armlänge neben dem Zelt. Runa sagt, sie habe es kommen hören.', wann: T => nachSchlag(T) >= 2.1, bild: T => T.tag < 6 || T.min < 810 + 45 ? l2() : T.min < 960 ? l1() : l0() });
    Kit.light(bx + .6, by + .8, 60, 7, 0xff8a3a, 1.1, 'buche'); Licht.gruppe('buche', (d, m) => d === 5 ? klemm((m - 1242) / 1.5) * klemm((1261 - m) / 9) : 0); Kit.block(bx - .6, by - .6, bx + .6, by + .6);
    /* Eichenast: Unterschied zwischen der Eiche mit und ohne Ast, damit die Ansatzstelle nahtlos bleibt */
    const mit = blatt(640, 660, 320, 580), ohne = blatt(640, 660, 320, 580); holz(ohne, [...eicheStamm(), ...EAESTE]); beschlag(ohne); holz(mit, [...eicheStamm(), ...EAESTE, ...ASTHOLZ]); beschlag(mit);
    for (let i = 0; i < mit.col.length; i++) { if (mit.col[i] === ohne.col[i] || mit.col[i] < 0) { mit.col[i] = -1; mit.part[i] = 0; mit.dep[i] = -32000; } else if (ohne.col[i] >= 0) { mit.part[i] = 3; mit.dep[i] += 3; } } krone(mit, ASTLAUB, Object.assign({ saat: 11 }, EK));
    const oben = alsSprite(mit, 1.2), unten = faul(() => verlegt(alsSprite(astUnten()), -1.6, 2.2)), loch = faul(() => alsSprite(hoehleOffen())), { x: ex, y: ey } = Orte.eiche, t1 = 5 * 1440 + 20 * 60 + 50;
    Ding.neu({ id: 'eiche.ast', x: ex, y: ey, z: T => { const s = Math.max(0, (jetzt(T) - t1) * SEK); return -s * s * 260; }, name: 'Der dicke Ast', text: 'So dick wie anderswo ein ganzer Baum. Er knarrt, wenn der Wind von Westen kommt. Dahinter ist die Rinde seltsam dunkel.', wann: T => jetzt(T) < t1 + .95, bild: T => oben(wind(T)) });
    Ding.neu({ id: 'eiche.hoehle', z: 151, bias: 120, name: 'Die offene Höhle', text: T => T.tag === 6 && T.min > 700 ? 'Eine Dose, ein Glas mit einem Käfer, und alles, was die Woche über geblitzt hat. Die Alte hat gut aufgepasst.' : 'Der Ast hat ein Stück Stamm mitgenommen. Da drin glänzt etwas.', wann: T => jetzt(T) >= t1 + .3, bild: loch, x: ex - .3, y: ey + .3 });
    Ding.neu({ id: 'eiche.ast.unten', x: 26.2, y: 19.8, z: 0, name: 'Der gebrochene Ast', text: 'Eine Handbreit neben dem flachen Stein aufgeschlagen. Jorin ist zweimal um ihn herumgegangen und hat nichts gesagt.', wann: T => jetzt(T) >= t1 + .95, bild: unten, effekt(T, P) { const s = (jetzt(T) - t1 - .95) * SEK; if (s < 1.6) for (let k = 0; k < 70; k++) { const a = hash(k, 1) * 6.28, r = s * (30 + hash(k, 2) * 90), [X, Y] = P.scr(26, 19, 10); P.dot(X + Math.cos(a) * r, Y + Math.sin(a) * r * .4 - Math.sin(Math.min(1, s / 1.2) * 3.14) * 40 * hash(k, 3), 32000, [0x55893e, 0x3a6c36, 0xd9a868, 0x7d6243][k % 4], 1 - s / 1.6); } } });
  }
  /* Messkerben rechts am Stamm, unter dem Herz: die Abstände werden nach oben kleiner */
  function kerben() {
    const { x, y } = Orte.eiche, K = [[-20, 8], [-33, 7], [-43, 8], [-51, 7], [-57, 8], [-62, 9]], R = []; for (let j = 0; j < 46; j++) R.push(Array(12).fill('.'));
    K.forEach(([h, b], n) => { const j = h + 63, i0 = 1 + (n & 1); for (let i = 0; i < b; i++) { R[j][i0 + i] = i === 0 || i === b - 1 ? 'k' : 'd'; R[j + 1][i0 + i] = 'h'; } });
    PX.info('Alte Kerben', 'R, 87 Zentimeter. R, ein Meter zwölf. Bei 1,64 hört es auf.'); PX.obj(PX.NOLINE); PX.sprite(x + 23 / 64, y - 23 / 64, 18, R.map(r => r.join('')), { k: 0x3a2417, d: 0x24150e, h: 0xe6bf88 }, 135); PX.info(null);
  }
  /* ---------- Kleine Funde an den Bäumen ---------- */
  function funde() {
    const an = (X, Y) => { const S = (Y - Orte.OY) / 16, D = (X - Orte.OX) / 32; return [(S + D) / 2, (S - D) / 2]; }, haengt = (X, Y, z, rows, pal, info, bias = 40) => { PX.info(...info); obj(); PX.sprite(...an(X, Y), z, rows, pal, bias); PX.info(null); };
    const F = plan.filter(b => 'kwb'.includes(b.a[0]) && b.Y > 700), nah = (X, Y) => F.reduce((m, b) => Math.hypot(b.X - X, b.Y - Y) < Math.hypot(m.X - X, m.Y - Y) ? b : m, F[0]), k = nah(362, 806), w = nah(284, 845);
    haengt(k.X, k.Y, 66, ['wwwwwwww', 'wwwwwwww', 'yyyyyyyy', 'yyyyyyyy', 'wwwwwwww', 'wwwwwwww'], { w: 0xf4f0e2, y: 0xe8b83a }, ['Wanderzeichen', 'Gelb auf Weiß führt nach Lindmoor. Klaus folgt ihm seit Tagen, allerdings in die andere Richtung.']);
    // Papierdrachen: hängt an seiner Schnur im Wipfel, ruckt im Wind, und der Schwanz mit den Schleifen schlängelt hinterher. Die eine Nummer im Standbild bleibt belegt
    PX.info('Papierdrachen', ''); obj(); PX.info(null); const FORM = ['......rrr.......', '.....rrrry......', '....rrrryyy.....', '...rrrrryyyy....', '..rrrrrryyyyy...', '.rrrrrrryyyyyy..', 'bbbbbbbbgggggggg', '.bbbbbbbggggggg.', '..bbbbbbgggggg..', '...bbbbbggggg...', '....bbbbgggg....', '.....bbbggg.....', '......bbgg......', '.......bg.......'], DF = { r: 0xe0483a, y: 0xf5c542, b: 0x3f7fc8, g: 0x4fae7a }, drachen = {};
    const drachenbild = (p, f) => drachen[p * 20 + f] || (drachen[p * 20 + f] = PX.model(60, 70, 30, 40, () => { FORM.forEach((r, j) => { const dx = Math.round(p * (j - 3) * .13); for (let i = 0; i < 16; i++) if (r[i] !== '.') { const k = Math.abs(i - 7.5) < 1 || j === 6; PX.put(i - 8 + dx, j - 14 + Math.round((i - 8) * p * .06), 40, k ? PX.mul(DF[r[i]], .74) : j < 4 && i < 8 || i < 5 && j < 8 ? PX.mix(DF[r[i]], 0xffffff, .18) : DF[r[i]], 9); } });
      obj(PX.NOLINE); const x0 = Math.round(p * 10 * .13); for (let j = 0; j < 30; j++) { const q = j / 30, x = Math.round(x0 + p * 2.6 * Math.pow(q, 1.4) + Math.sin(f / 12 * 6.283 - j * .3) * (1 + Math.abs(p) * .5) * (.4 + q * 2)), y = j - Math.round(Math.abs(p) * q * 1.6); PX.put(x, y, 38, 0xf4ead2, 9); if (j % 8 === 6) for (const [a, b] of [[-2, -1], [-2, 0], [-2, 1], [-1, 0], [1, 0], [2, -1], [2, 0], [2, 1]]) PX.put(x + a, y + b, 39, [DF.r, DF.y, DF.b, DF.g][j >> 3], 9); } }));
    { const [x, y] = an(w.X + 14, w.Y); Ding.neu({ id: 'drachen', x, y, z: 246, bias: 60, name: 'Papierdrachen', text: 'Hängt seit Ostern in der Birke. Juri nennt das Langzeitbeobachtung.', bild: T => { const t = Bild.P.zeit, l = Wetter.lauf, k = T.w.wind; return drachenbild(klemm(Math.round(k * 4 + Math.sin(t * 1.1 + l * 3) * (.8 + k * 2.4) + Math.sin(t * 2.7 + l * 5) * k), -3, 6), Math.floor(t * 9 + l * 22) % 12); } }); }
    // Buntspecht: klopft morgens, dazwischen lauscht er
    const S = [['....kk..', '...kwwk.', '..kkrkkh', '.kkwk...', '.kwkk...', '.kkww...', '.kwkw...', '.kkrr...', '..kr....', '..k.....', '.k......'], ['....kk..', '...kwwk.', '..kkrkkh', '..kwk...', '.kwkk...', '.kkww...', '.kwkw...', '.kkrr...', '..kr....', '..k.....', '.k......'], ['...kk...', '..kwwk..', '..krkkhh', '.kkwk...', '.kwkk...', '.kkww...', '.kwkw...', '.kkrr...', '..kr....', '..k.....', '.k......'], ['..kk....', '.kwwk...', '.krkkhh.', '.kkwk...', '.kwkk...', '.kkww...', '.kwkw...', '.kkrr...', '..kr....', '..k.....', '.k......']].map(r => PX.model(24, 24, 12, 18, () => PX.sprite(0, 0, 0, r, { k: 0x22222a, w: 0xf6f2e6, r: 0xd8402c, h: 0x6a6a70 }))), [kx, ky] = an(k.X - 13, k.Y);
    Ding.neu({ id: 'specht', x: kx, y: ky, z: 124, bias: 40, name: 'Buntspecht', text: 'Zwanzig Schläge in der Sekunde und kein Kopfweh. Bernd beneidet ihn.', wann: T => T.tag !== 5 || T.min < 1080 ? T.min > 340 && T.min < 1130 && T.min % 190 < 130 : false, bild: () => { const t = Bild.P.zeit % 4.6; return S[t < 1.1 ? [0, 1, 2, 3, 2, 1][Math.floor(t * 26) % 6] : t < 2.6 ? 2 : 1]; } });
    // die Schaukel am rechten Ast steht in schaukel.js
  }
  function* bauen() {
    if (location.search.includes('schau')) { let x = 90; const z = (L, y) => { const S = (y - 330) / 16, D = (x + L.w / 2 - 1280) / 32; stempel(L, (S + D) / 2, (S - D) / 2); x += L.w * .86; }; for (const k in VOR) if (!'sjhr'.includes(k[0])) { z(VOR[k](), x > 2400 && (x = 90) ? 1100 : 1100 - (x < 0)); } return; }
    let n = 0; for (const b of plan) {
      const a = b.a[0], L = holen(b.a, VOR[b.a]), stark = 'fkbwae'.includes(a), m = new Map(), q = b.fern, blau = a === 'f' || a === 'k' ? 0x7fa6a4 : 0x9cc0a8; if (typeof Land !== 'undefined' && !b.fern && !stark && Land.drin(b.x, b.y, -.2)) continue;
      stempel(L, b.x, b.y, { f: q > .1 ? FAR : 0, flip: b.flip, info: TEXT[a], ton: q ? c => { let r = m.get(c); if (r === undefined) m.set(c, r = mix(c, blau, q)); return r; } : undefined }); const r = stark ? .42 : .7; if (!q || q < .1) Kit.block(b.x - r, b.y - r, b.x + r, b.y + r); if (++n % 24 === 0) yield;
    }
    PX.info('Die alte Eiche, Nr. 1', '412 Jahre, plus minus sechs. Jorin sagt, sie steht nicht herum. Sie steht da.'); stempel(holen('eiche', eiche), Orte.eiche.x, Orte.eiche.y, { rs: 58, weit: 3 }); PX.info(null); Kit.block(28.7, 12.7, 31.3, 15.3); yield; samstag(); funde(); kerben();
  }
  return { blatt, setz, malen, drauf, bild, ast, holz, krone, stempel, alsSprite, kanten, BORKE, PAL, laubbaum, fichte, kiefer, busch, holen, saeen, zuf, HOEHLE, plan, bauen, flammen, rauch, get folge() { return stempelfolge; }, set folge(l) { stempelfolge = l; naechster = 0; } };
})();
