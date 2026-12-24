'use strict';
/* Lichtspiele. Teil 1: Nebelland, eine Geschichte aus Licht auf der Wiese. Man sieht sie nur, wenn man einer Figur folgt, die gerade mitspielt.
   Teil 2: der Lichterschwarm, am Freitag zwölf Drohnen zur Probe, am Sonntag neunzig.
   Alle Bewegungen sind reine Funktionen der Uhr (T.t). Nur das Einblenden beim Verfolgen hängt am Betrachter. */
const Lichtspiel = (() => {
  const { W, OX, OY } = Orte, { hash, mix } = PX, { sin, cos, PI, floor, ceil, round, hypot, max, min, abs, sqrt, atan2 } = Math, TAU = PI * 2;
  const klemm = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, weich = k => { k = klemm(k); return k * k * k * (k * (k * 6 - 15) + 10); }, misch = (a, b, k) => a + (b - a) * k;
  let G = null;
  // Punkt auf einer glatten Kurve durch die Stützstellen (Catmull-Rom), u in Abschnitten
  const kurve = (p, u, j) => { const n = p.length - 1, i = min(n - 1, max(0, floor(u))), f = u - i, a = p[max(0, i - 1)][j], b = p[i][j], c = p[i + 1][j], d = p[min(n, i + 2)][j]; return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); };

  /* ================= Nebelland ================= */
  const MITTE = { x: 40.5, y: 39.2 }, MX = round((MITTE.x - MITTE.y) * 32) + OX, MG = round((MITTE.x + MITTE.y) * 16) + OY;      // Mitte des Spielfelds im Bild
  // Boden im Bild (X, G) und Höhe z: gezeigt bei X, G - z
  const tief = (g, z = 0) => 3 * (g - OY) + z;
  const FENSTER = [...[0, 1, 2, 3, 4].map(d => [d, '12:30', '13:20', 'ida tarek', d & 1]), [3, '15:00', '15:40', 'ida tarek lotte juri', 2], [6, '14:00', '14:40', 'ida tarek rosa lotte juri', 3]].map(([d, a, b, wer, art]) => ({ d, a: Buch.sek(a), b: Buch.sek(b), wer: wer.split(' '), art }));
  const FARBE = { ida: 0xff7ab8, tarek: 0x5ad8ff, rosa: 0xffd76a, lotte: 0xb58cff, juri: 0x7df0a0 };
  let ein = 0, letztes = null, grob = 0;                  // grob: langsame Geräte rastern die Dämmerung nur jeden zweiten Punkt
  // Läuft das Spiel, und spielt die verfolgte Figur mit? Verschieben die Drehbücher ein Spiel, gilt dessen eigene Zeit
  function spiel(T) {
    const id = Kamera.folgt; if (!id || !FARBE[id]) return null; const z = Buch.zustand(id, T.tag, T.t, 1); if (z.versteckt) return null; const nah = hypot(z.x - MITTE.x, z.y - MITTE.y) < 8;
    const f = FENSTER.find(f => f.d === T.tag && T.t >= f.a && T.t < f.b && f.wer.includes(id)); if (f && nah) return f;
    if (z.tunName === 'nebelspiel' && z.seg) { const a = z.seg.t0; return { d: T.tag, a, b: min(z.seg.t1, a + 40), wer: ['ida', 'tarek'], art: 1 }; } return null;
  }

  /* ---------- Der Lichtwal ---------- */
  // Wege: [X, G, z, Tempo]. Unter null schwimmt er im Boden, vor den Spielern dreht er ab und gibt Gas
  const WEG = [[2030, 1490, -80, 1.3], [1860, 1490, -76, 1.3], [1740, 1486, -34, 1.1], [1640, 1486, 44, 1], [1540, 1500, 84, .9], [1450, 1520, 72, .7], [1388, 1530, 64, .55], [1330, 1500, 86, 1.25], [1230, 1470, 98, 1.3], [1110, 1482, 72, 1], [1030, 1530, 52, .85], [1040, 1600, 44, .85], [1110, 1650, 6, 1], [1200, 1672, -60, 1.9], [1330, 1690, -66, 2.2], [1450, 1700, -44, 1.6], [1540, 1694, 38, 1], [1650, 1676, 76, .9], [1744, 1642, 84, .8], [1752, 1596, 80, .8], [1670, 1570, 66, .75], [1572, 1578, 56, .65], [1486, 1582, 52, .5], [1428, 1548, 74, 1.1], [1448, 1500, 94, 1.3], [1550, 1480, 88, 1.3], [1670, 1482, 46, 1.1], [1770, 1484, -40, 1.1], [1900, 1486, -84, 1.2], [2060, 1486, -90, 1.2]];
  const LANG = 5.7, STUFEN = 46, bahnen = {};
  function walbahn(f) {
    const key = f.d + ':' + round(f.a); if (bahnen[key]) return bahnen[key]; let w, ruhe = 0; const dauer = f.b - f.a;
    if (f.art === 3) {                                    // Sonntag: ein Bogen in der Ferne, dann ganz langsam zu Rosa
      const r = Buch.zustand('rosa', f.d, Buch.sek('14:22'), 1), da = !r.versteckt && hypot(r.x - MITTE.x, r.y - MITTE.y) < 9, X = da ? (r.x - r.y) * 32 + OX : MX, Y = da ? (r.x + r.y) * 16 + OY : MG;
      w = [[X + 700, Y - 40, -80, 1], [X + 520, Y - 40, -70, 1], [X + 400, Y - 46, 30, 1], [X + 280, Y - 60, 92, 1], [X + 130, Y - 66, 104, 1], [X - 20, Y - 60, 100, 1], [X - 150, Y - 20, 88, 1], [X - 170, Y + 50, 72, 1], [X - 60, Y + 96, 60, 1], [X + 110, Y + 104, 62, 1], [X + 260, Y + 84, 64, 1], [X + 330, Y + 40, 60, 1], [X + 270, Y + 14, 58, 1], [X + 170, Y + 14, 52, 1], [X + 72, Y + 12, 46, 1]]; ruhe = Buch.sek('14:20') - f.a;
    } else w = WEG.map(([X, g, z, v]) => [f.art === 1 ? 2 * 1345 - X : X, g, z, v]);
    const N = (w.length - 1) * 24, P = [], L = [0], V = []; for (let i = 0; i <= N; i++) { const u = i / 24; P.push([0, 1, 2].map(j => kurve(w, u, j))); V.push(max(.3, kurve(w, u, 3))); if (i) L.push(L[i - 1] + hypot((P[i][0] - P[i - 1][0]) / 45.25, (P[i][1] - P[i - 1][1]) / 22.6, (P[i][2] - P[i - 1][2]) / 39)); }
    // Zeit an jeder Stelle: Strecke durch Tempo, auf die Spieldauer gestreckt
    const Z = [0]; for (let i = 1; i <= N; i++) Z.push(Z[i - 1] + (L[i] - L[i - 1]) / V[i]); const s0 = LANG, ges = Z[N];
    const suche = (a, v) => { let i = 0, j = N; while (j - i > 1) { const m = (i + j) >> 1; if (a[m] <= v) i = m; else j = m; } return i + klemm((v - a[i]) / (a[j] - a[i] || 1)); }, wert = (a, q) => { const i = min(N - 1, floor(q)); return misch(a[i], a[i + 1], q - i); };
    const z0 = wert(Z, suche(L, s0)), strecke = t => { const u = t - f.a; if (ruhe) { const k = klemm(u / ruhe); return misch(s0, L[N], 1 - Math.pow(1 - k, 1.55)); } return wert(L, suche(Z, z0 + klemm(u / dauer) * (ges - z0))); };
    const ort = l => { const q = suche(L, klemm(l, 0, L[N])), i = min(N - 1, floor(q)), k = q - i, a = P[i], b = P[i + 1]; return [misch(a[0], b[0], k), misch(a[1], b[1], k), misch(a[2], b[2], k)]; };
    const B = { strecke, ort, ruhe: ruhe && f.a + ruhe, spritz: [], blas: [] };
    // Auf- und Abtauchen sowie Atemstöße im Voraus suchen, damit die Tropfen reine Funktionen der Zeit bleiben
    let v = -1, zuletzt = -9; for (let t = f.a; t < f.b; t += .05) { const p = ort(strecke(t)), hoch = p[2] > -8 ? 1 : -1; if (hoch !== v && t > f.a + .1) B.spritz.push([t, p[0], p[1]]); v = hoch; if ((p[2] > 46 || B.ruhe && t > B.ruhe) && t - zuletzt > 7.5) { zuletzt = t; B.blas.push(t); } } return bahnen[key] = B;
  }
  const FORM = [[0, .3], [.03, .56], [.1, .82], [.2, 1], [.36, 1], [.55, .8], [.72, .5], [.86, .26], [1, .13]], dick = s => { let i = 0; while (i < FORM.length - 2 && FORM[i + 1][0] <= s) i++; const a = FORM[i], b = FORM[i + 1], k = (s - a[0]) / (b[0] - a[0]); return misch(a[1], b[1], k * k * (3 - 2 * k) * .5 + k * .5); };
  // Rückgrat: Der Körper folgt dem Weg des Kopfes, der Schwanz schlägt
  function rueckgrat(B, t) {
    const l = B.strecke(t), a = [], still = B.ruhe ? klemm((t - B.ruhe + 3) / 5) : 0, takt = t * 2.1; for (let i = 0; i <= STUFEN; i++) { const s = i / STUFEN, p = B.ort(l - s * LANG); a.push({ X: p[0], G: p[1], z: p[2] + sin(takt - s * 3.1) * s * s * misch(19, 11, still) + sin(t * .9) * 3 * (1 - s * .5), s, r: dick(s) * 29 }); }
    for (let i = 0; i <= STUFEN; i++) { const p = a[max(0, i - 1)], q = a[min(STUFEN, i + 1)], x = (p.X - q.X) / 45.25, y = (p.G - q.G) / 22.6, n = hypot(x, y) || 1; a[i].hx = x / n; a[i].hy = y / n; } return a;
  }
  const BB = 520, BH = 360, wert = new Float32Array(BB * BH), index = new Uint8Array(BB * BH), seite = new Int8Array(BB * BH), rang = new Uint8Array(BB * BH);
  function wal(T, P, f, k) {
    const B = walbahn(f), t = T.t, a = rueckgrat(B, t), b = P.blick; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of a) { x0 = min(x0, p.X); x1 = max(x1, p.X); y0 = min(y0, p.G - p.z); y1 = max(y1, p.G - p.z); } x0 = floor(x0 - 76); y0 = floor(y0 - 76); const w = min(BB, ceil(x1 + 76 - x0)), h = min(BH, ceil(y1 + 76 - y0));
    const sicht = x0 < b.x + b.w && x0 + w > b.x && y0 < b.y + b.h + 80 && y0 + h > b.y;
    if (sicht) {
      for (let y = 0; y < h; y++) { const q = y * BB; wert.fill(0, q, q + w); rang.fill(0, q, q + w); }
      const klecks = (X, Y, r, i, rg, nx, ny) => { X -= x0; Y -= y0; const r2 = r * r; for (let y = max(0, ceil(Y - r)), ye = min(h - 1, Y + r); y <= ye; y++) { const dy = y - Y, e = sqrt(max(0, r2 - dy * dy)); for (let x = max(0, ceil(X - e)), xe = min(w - 1, X + e), q = y * BB + x; x <= xe; x++, q++) { if (rg < rang[q]) continue; const dx = x - X, v = 1 - (dx * dx + dy * dy) / r2 + .01; if (rg > rang[q] || v > wert[q]) { wert[q] = v; rang[q] = rg; index[q] = i; seite[q] = (dx * nx + dy * ny) / r * 100; } } } };
      // Flosse: Blatt aus kleinen Klecksen, sp Spannweite in Kacheln, tf Tiefe des Blatts
      const flosse = (p, i, sg, sp, tf, pfeil, schlag, hub, rg) => { for (let j = 0; j <= 12; j++) { const u = j / 12, e = sg * u * sp, X = p.X - p.hy * e * 45.25 - p.hx * pfeil * u * u * 45.25, G = p.G + p.hx * e * 22.6 - p.hy * pfeil * u * u * 22.6, z = p.z + sin(schlag - u * 1.1) * hub * u, bl = tf * (1 - u * .82) * (u < .1 ? .8 : 1); for (let c = 0; c <= 5; c++) { const v = c / 5 - .4; klecks(X - p.hx * v * bl * 45.25, G - z - p.hy * v * bl * 22.6, 3.6 - u * 1.7, i, rg, 0, 1); } } };
      const fl = t * 1.7, br = a[13], sw = a[STUFEN], vorn = br.hx > 0 ? 1 : -1;      // vorn: die Flosse auf der Seite des Betrachters
      flosse(br, 13, -vorn, 1.45, .62, .7, fl, 34, 1);
      for (let i = STUFEN; i >= 0; i--) { const p = a[i]; let nx = -p.hy * 22.6, ny = p.hx * 45.25; if (ny < 0) { nx = -nx; ny = -ny; } const n = hypot(nx, ny) || 1; klecks(p.X, p.G - p.z, p.r, i, 2, nx / n * .5, (ny / n + 1) / 2); }
      for (let j = 0; j < 7; j++) { const p = a[31 + (j >> 1)]; klecks(p.X - p.hx * 3, p.G - p.z - p.r - j * 1.1 + 3, 3.4 - j * .4, 31, 2, 0, -1); }                     // Rückenfinne
      for (const s of [-1, 1]) flosse(sw, STUFEN, s, 1.05, .55, .55, t * 2.1 - 3.6, 15, 3); flosse(br, 13, vorn, 1.6, .66, .75, fl, 38, 4);
      const auf = 1 - k;
      for (let y = 0; y < h; y++) { const Y = y0 + y; if (Y < b.y || Y >= b.y + b.h) continue; for (let x = max(0, b.x - x0), q = y * BB + x, xe = min(w, b.x + b.w - x0); x < xe; x++, q++) {
        const rg = rang[q]; if (!rg) continue; const i = index[q], p = a[i], X = x0 + x, unten = p.G + 5 - (hash(X >> 1, 7) * 7 | 0) - Y; if (unten < 0 || auf > .01 && hash(X, Y, 3) < auf * 1.05 - .05) continue;
        const rand = !(x && rang[q - 1]) || !rang[q + 1] || !(y && rang[q - BB]) || !rang[q + BB] || rang[q - 1] < rg && rg > 2 || rang[q - BB] < rg && rg > 2, v = wert[q], s = seite[q] / 100, d = tief(p.G, 4 * p.z) + 40; let c, al;
        if (unten < 2 && p.z < 60) { P.dot(X, Y, d, 0xf4ffff, .9); continue; }                       // Lichtsaum, wo er durchs Gras bricht
        if (rand) { c = rg === 1 ? 0x5f9cf0 : i < 24 ? 0x9ff4ff : 0xb9c8ff; al = rg === 1 ? .7 : .95; }
        else if (rg === 1 || rg > 2) { const rip = (x + y * 2 + i) % 5 === 0; c = rg === 1 ? 0x3a6ad0 : rip ? 0xc9fbff : 0x63c8f4; al = rg === 1 ? .5 : rip ? .8 : .66; }
        else { const bauch = s > .22, rille = bauch && i < 26 && i > 1 && floor(s * 13) % 2 === 0; c = bauch ? rille ? 0x7fd0ee : 0xe4fdff : s < -.45 ? 0x2f62d6 : s < -.12 ? 0x3f8ce8 : 0x5cbcf2; al = .55 + .28 * v; if (v < .22) { c = mix(c, 0x9ff4ff, .5); al = .8; }
          const z1 = i >> 1, z2 = floor(s * 6 + 9), m = hash(z1, z2, 4); if (!bauch && m < .2 && abs(s * 6 + 9 - z2 - .5) < .24 && (i & 1)) { c = 0xffffff; al = .45 + .5 * (.5 + .5 * sin(t * 2 + m * 60)); }                                    // Sternenrücken
          const welle = abs(((t * .42 - p.s * 1.1) % 1 + 1) % 1 - .5) * 2; if (abs(s + .02) < .09 && i > 5) { c = mix(c, 0xffffff, .35 + .6 * max(0, 1 - welle * 3)); al = .92; } }                                                                   // Seitenlinie, auf der ein Licht läuft
        P.dot(X, Y, d, c, al);
      } }
      // Auge und Maul auf der Seite des Betrachters
      { const p = a[6], q = a[1], X = p.X + p.hy * 3, Y = p.G - p.z + p.r * .22, zu = B.ruhe && t > B.ruhe ? sin(t * .7) > .75 : t % 5.3 < .16, d = tief(p.G, 4 * p.z) + 80; if (abs(p.hx) > .35 && p.z > 6) { for (let j = 0; j < 9; j++) { const u = j / 8, e = a[1 + round(u * 7)]; P.dot(e.X, e.G - e.z + e.r * (.44 - u * .02) + sin(u * 3) * 2, d, 0x1f3f9a, .75 * k); }
          if (zu) for (let i = -2; i <= 2; i++) P.dot(X + i, Y + (abs(i) < 2 ? 1 : 0), d, 0x14205a, k); else { for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (abs(i) + abs(j) < 4) P.dot(X + i, Y + j, d, 0x14205a, k); P.dot(X - 1, Y - 1, d, 0xffffff, k); P.dot(X, Y - 1, d, 0xffffff, k); P.dot(X + 1, Y + 1, d, 0x7fd8ff, k); } } if (q.z > 0) P.glow(q.X, q.G - q.z, 22, 0x8fe8ff, .22 * k, d - 60); }
      if (a[16].z > 0) P.glow(a[16].X, a[16].G - a[16].z, 58, 0x3f9cff, .2 * k, tief(a[16].G, 4 * a[16].z));
    }
    // Spur im Gras, solange er unten schwimmt: leuchtende Halme, die aufstehen und wieder verlöschen
    for (let i = 0; i <= STUFEN; i += 2) { const p = a[i]; if (p.z > 6 || p.X < b.x - 30 || p.X > b.x + b.w + 30) continue; const n = klemm(1 - (-p.z - 20) / 90) * k; for (let j = 0; j < 7; j++) { const X = p.X + (hash(i, j, floor(p.X / 24)) - .5) * 46, g = p.G + (hash(i, j + 9, floor(p.X / 24)) - .5) * 24, lh = 3 + hash(i, j, 5) * 5, h1 = sin(p.s * PI) * lh * (.7 + .3 * sin(t * 6 + j)); for (let q = 0; q < h1; q++) P.dot(X + (q > 3 ? 1 : 0), g - q, tief(g, q * 4) + 14, q > h1 - 2 ? 0xe8ffff : 0x66d4ff, .75 * n * sin(p.s * PI)); } }
    // Ein Ring läuft übers Gras, Tropfen fliegen
    for (const [t0, X, g] of B.spritz) { const e = t - t0; if (e < 0 || e > 2) continue; for (let r = 0; r < 3; r++) ring(P, X, g, (e - r * .16) * 62, 0xb8f4ff, (1 - e / 2) * .8 * k); for (let i = 0; i < 34; i++) { const v = 40 + hash(i, t0 * 9 | 0) * 72, w = hash(i, 2) * TAU, zz = v * e - 82 * e * e; if (zz < 0) continue; const px = X + cos(w) * e * 40, pg = g + sin(w) * e * 20; P.dot(px, pg - zz, tief(pg, zz * 4) + 30, i & 1 ? 0xffffff : 0x8fe8ff, k * (1 - e / 2)); if (i % 3 === 0) P.dot(px, pg - zz + 1, tief(pg, zz * 4) + 30, 0x8fe8ff, k * .5); } }
    for (const t0 of B.blas) { const e = t - t0; if (e < 0 || e > 2.4) continue; const p = rueckgrat(B, t0 + min(e, .5))[4], X = p.X, Y = p.G - p.z - p.r + 2, d = tief(p.G, p.z * 4) + 60; for (let i = 0; i < 46; i++) { const a0 = i / 46 * .55, u = e - a0; if (u < 0 || u > 1.7) continue; const h1 = 74 * (1 - Math.exp(-u * 3.2)) * (.75 + hash(i, 3) * .3) - u * u * 13, br = (hash(i, 4) - .5) * (4 + u * 34), q = (1 - u / 1.7) * k; P.dot(X + br, Y - h1, d, i % 3 ? 0xd4fbff : 0xffffff, q * .9); P.dot(X + br + 1, Y - h1, d, 0x8fe4ff, q * .6); if (i % 4 === 0) P.dot(X + br, Y - h1 + 1, d, 0x8fe4ff, q * .6); } }
  }
  // Punkt auf der Wiese: liegt über dem Gras, aber unter allen Figuren und Dingen
  const boden = (P, X, Y, c, a) => { X = floor(X); Y = floor(Y); if (P.tiefe(X, Y) === G.t.dep[Y * W + X]) P.dot(X, Y, 32000, c, a); };
  // Ring auf dem Boden (Ellipse 2 : 1)
  function ring(P, X, g, r, c, a) { if (r < 1 || a < .02) return; const n = min(150, ceil(r * 4.6)); for (let i = 0; i < n; i++) { const w = i / n * TAU, y = g + sin(w) * r * .5; P.dot(round(X + cos(w) * r), round(y), tief(y) + 26, c, a); } }

  /* ---------- Quallen, die einmal Laternen waren ---------- */
  const QF = [[0xffb040, 0xffe9a8, 0xff6fae], [0xff7ab8, 0xffe0f0, 0xb06cff], [0x5ae0d0, 0xe4fff4, 0x4a9cff], [0xffc860, 0xfff6cc, 0xff8a4a], [0xb58cff, 0xf4e8ff, 0x5ad0ff], [0xff9a70, 0xfff0d8, 0xff5f9a]];
  function quallen(T, P, k) {
    const t = T.t, b = P.blick; for (let n = 0; n < 6; n++) {
      const tk = t * .42 + hash(n, 11) * 5, q = floor(tk), u = tk - q, zug = u < .3 ? sin(u / .3 * PI / 2) : 1 - weich((u - .3) / .7), hub = u < .4 ? weich(u / .4) : 1 - weich((u - .4) / .6), w = n / 6 * TAU + t * .035;      // erst zusammenziehen, dann gleiten
      const X = MX + cos(w) * (150 + 60 * hash(n, 1)) + sin(t * .23 + n * 2) * 22, g = MG + sin(w) * (74 + 24 * hash(n, 2)) + cos(t * .19 + n) * 9, z = 52 + 34 * hash(n, 3) + hub * 13 + sin(t * .31 + n * 1.7) * 10, Y = g - z, r = 11 - zug * 3.2, hh = 12 + zug * 3.4, d = tief(g, z * 4), [c, hell, rand] = QF[n], sch = cos(t * .23 + n * 2) * 2.4; if (X < b.x - 30 || X > b.x + b.w + 30 || Y < b.y - 40 || Y > b.y + b.h + 60) continue;
      P.schatten((g - OY) / 32 + (X - OX) / 64, (g - OY) / 32 - (X - OX) / 64, 0, 10, .18 * k); P.glow(X, Y - 3, 30, c, .3 * k, d);
      for (let m = 0; m < 6; m++) { const l = 26 + hash(n, m, 5) * 16; for (let j = 0; j < l; j++) { const e = j / l, px = X + (m - 2.5) * r * (.3 - e * .06) - sch * e * e * 7 + sin(j * .21 - t * 2.6 + m * 1.3 + n) * e * 5.5, perle = (j + floor(t * 9)) % 13 === m; P.dot(px, Y + j - 1 - zug * 2 * e, d - 2, perle ? 0xffffff : m & 1 ? hell : rand, k * (perle ? .95 : .85 * (1 - e * .75))); } }
      for (let j = -hh | 0; j <= 3; j++) { const v = j < 0 ? sqrt(max(0, 1 - (j / hh) ** 2)) : 1 - j * .05, br = r * v; for (let i = -round(br); i <= round(br); i++) { const kante = abs(i) >= round(br) || j <= (-hh | 0) + 1, saum = j >= 2, rippe = abs(i / (br || 1)) * 3 % 1 < .16, kern = hypot(i, (j + 4) * 1.1) < 4.4; if (((i + 40 + n) & 3) === 0 && j === 3) continue; P.dot(X + i, Y + j, d, kante ? rand : saum ? hell : kern ? 0xffffff : rippe ? mix(c, rand, .4) : j < -hh * .55 ? mix(c, hell, .5) : c, k * (kante ? .95 : kern ? .95 : saum ? .9 : .62)); } }
      for (const [i, j, e] of [[-2, 0, 1], [-1, 0, 1], [0, 0, 1], [1, 0, 1], [2, 0, 1], [-1, -1, 0], [0, -1, 0], [1, -1, 0], [-2, -3, 0], [2, -3, 0], [-2, -4, 0], [2, -4, 0], [-1, -5, 0], [0, -5, 0], [1, -5, 0]]) P.dot(X + i, Y - hh + j, d + 1, e ? 0x4a3a5a : 0x7a6488, k * .95);      // Deckel und Henkel verraten die Laterne
    }
  }

  /* ---------- Fischschwarm zwischen den Gräsern ---------- */
  const FISCH = ['..aab....', 'a.abbbww.', 'aabbbbbwo', 'a.accbww.', '..cc.....'], FF = [{ a: 0xff6a3a, b: 0xffa53a, w: 0xffe9a0, c: 0xff7a5a }, { a: 0xff5a9a, b: 0xff8ab0, w: 0xffe4ec, c: 0xd85ad0 }];
  function fische(T, P, k, sp) {
    const t = T.t, b = P.blick; for (let s = 0; s < 2; s++) { const wo = u => { const w = u * .5 + s * 3.2; return [MX + sin(w) * (190 - s * 50) + sin(w * 2.3) * 40, MG + 8 + sin(w * 1.7 + s) * (66 - s * 14)]; };
      for (let i = 0; i < 13; i++) { const u = t * (.72 + s * .1) - i * .055 - hash(i, s) * .28, p = wo(u), v = wo(u + .05); let X = p[0] + (hash(i, s, 2) - .5) * 58 + sin(t * 1.3 + i) * 5, g = p[1] + (hash(i, s, 3) - .5) * 30; for (const m of sp) { const dx = X - m.X, dy = (g - m.g) * 2, e = hypot(dx, dy) || 1; if (e < 60) { X += dx / e * (60 - e) * .8; g += dy / e * (60 - e) * .4; } }      // vor Füßen stiebt er auseinander
        const vx = v[0] - p[0], re = vx > 0 ? 1 : -1, z = 7 + hash(i, 6) * 9 + sin(t * 2.1 + i * 1.7) * 3, Y = g - z, d = tief(g, z * 4) + 6, F = FF[s], sl = sin(t * 13 + i * 2) * 1.3; if (X < b.x - 12 || X > b.x + b.w + 12 || Y < b.y - 12 || Y > b.y + b.h + 12) continue; const kurz = klemm(abs(vx) / 4, .55, 1);
        for (let j = 0; j < 5; j++) for (let q = 0; q < 9; q++) { const c = FISCH[j][q]; if (c === '.') continue; const x = round(X + (q - 5) * re * kurz), y = round(Y + j - 2 + (q < 3 ? sl * (3 - q) / 3 : 0)); if (hash(x, floor((y + x) / 5), 8) < .15) continue; P.dot(x, y, d, c === 'o' ? 0x2a1a3a : F[c], k * (c === 'a' || c === 'c' ? .85 : .97)); } if (i % 3 === 0) P.glow(X, Y, 8, F.b, .3 * k, d); } }
  }

  /* ---------- Das gläserne Reh ---------- */
  const PLATZ = [[-150, -58], [20, -92], [176, -34], [118, 62], [-96, 78]];
  function reh(T, P, k) {
    const bau = typeof Tierbau !== 'undefined' && Tierbau.bild && Tierbau.bild.reh1; if (!bau) return; const per = 7.2, tk = T.t / per + .3, n = floor(tk), u = (tk - n) * per, A = PLATZ[n % 5], B = PLATZ[(n + 1) % 5], lauf = u > per - 2.3, f = lauf ? (u - per + 2.3) / 2.3 : 0, e = f * f * (3 - 2 * f), X = MX + misch(A[0], B[0], e), g = MG + misch(A[1], B[1], e), ganz = hypot((B[0] - A[0]) / 45.25, (B[1] - A[1]) / 22.6), weg = e * ganz, hop = lauf ? abs(sin(weg / 1.7 * PI)) * 15 * sin(f * PI) : 0, b = P.blick; if (X < b.x - 60 || X > b.x + b.w + 60 || g < b.y - 10 || g > b.y + b.h + 90) return;
    const w = atan2((B[1] - A[1]) / 16, (B[0] - A[0]) / 32) - PI / 4, vor = PLATZ[(n + 4) % 5], w0 = atan2((A[1] - vor[1]) / 16, (A[0] - vor[0]) / 32) - PI / 4, dreh = lauf ? w : u > per - 3.1 ? w0 + ((w - w0 + PI * 5) % TAU - PI) * weich((u - per + 3.1) / .8) : w0, ku = ((round(dreh / TAU * 16) % 16) + 16) % 16;
    const s = bau(ku, lauf ? { pose: 'rennt', f: floor(weg / 1.7 * 8) & 7 } : u < 3.4 ? { kopf: 'tief', kau: 1, f: floor(T.t * 2) & 1 } : { kopf: 'hoch', ohr: floor(T.t * 1.5) % 3, f: 0 }); if (!s || !s.w) return;
    P.schatten((g - OY) / 32 + (X - OX) / 64, (g - OY) / 32 - (X - OX) / 64, 0, 16, .16 * k); const bx = round(X) - s.ax, by = round(g - hop) - s.ay, d = tief(g, 0), glanz = (T.t * 26) % 150 - 30;
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const q = j * s.w + i, c = s.col[q]; if (c < 0) continue; const rand = !i || !j || i === s.w - 1 || j === s.h - 1 || s.col[q - 1] < 0 || s.col[q + 1] < 0 || s.col[q - s.w] < 0 || s.col[q + s.w] < 0, l = ((c >> 16 & 255) + (c >> 8 & 255) * 2 + (c & 255)) / 1020, licht = abs(i + j * .6 - glanz) < 3;
      P.dot(bx + i, by + j, d + s.dep[q] + 8, rand ? 0xeafff6 : licht ? 0xffffff : l < .16 ? 0x7ff0d8 : mix(0x4fd0c0, 0xf2fffb, klemm(l * 1.7 - .25)), k * (rand ? .95 : licht ? .9 : l < .16 ? .8 : .3 + l * .62)); }
    P.glow(X, g - 30 - hop, 34, 0x8ffff0, .16 * k, d); if (lauf) for (let i = 0; i < 5; i++) { const q = weg - i * .85; if (q > 0) ring(P, MX + misch(A[0], B[0], q / ganz), MG + misch(A[1], B[1], q / ganz), 3 + i * 2.4, 0x9ffff0, k * (.7 - i * .13)); }
  }

  /* ---------- Spielfeld: Dämmerung im Kreis, Punktekreis am Boden ---------- */
  function feld(T, P, f, k, sp) {
    const b = P.blick, t = T.t, u = (t - f.a) / (f.b - f.a), RX = 340, RY = 190, cy = MG - 42, kd = .36 * k, sch = grob ? 2 : 1, stark = grob ? kd * 1.6 : kd;
    // Gerastertes Dunkel um das Feld, damit Licht auch am Mittag leuchtet
    for (let Y = max(b.y, cy - RY), ye = min(b.y + b.h, cy + RY); Y < ye; Y++) { const v = (Y - cy) / RY, br = RX * sqrt(max(0, 1 - v * v)); let X = max(b.x, MX - br | 0); if (grob && (X + Y & 1)) X++; for (const xe = min(b.x + b.w, MX + br); X < xe; X += sch) { const e = (X - MX) / RX, q = (1 - e * e - v * v) * 2.6; if (q > .94 || q > Licht.BAY[(Y & 3) * 4 + (X & 3)] / 16) P.dot(X, Y, 32000, 0x1c1c5c, stark); } }
    // Punktekreis: zwölf Lampen, jede Beinahe-Begegnung zündet eine. Voll wird er nur am Sonntag
    const voll = f.art === 3, n = voll ? floor(klemm(u / .5) * 12.01) : min(11, floor(u * 13)), r = 205; for (let i = 0; i < 96; i++) { const w = i / 96 * TAU + t * .02, X = MX + cos(w) * r, g = MG + sin(w) * r * .5; if (i % 8 < 6) { for (let q = 0; q < 3; q++) { boden(P, X + q, g, 0xe4ecff, .8 * k); boden(P, X + q, g + 1, 0x8fa8ff, .45 * k); } } }
    for (let i = 0; i < 12; i++) { const w = i / 12 * TAU - PI / 2, X = round(MX + cos(w) * r), g = round(MG + sin(w) * r * .5), an = i < n, neu = an && i === n - 1 && !voll ? max(0, 1 - (u * 13 % 1) * 3) : 0, c = voll && n > 11 ? 0xffe08a : an ? 0x8ff4ff : 0x5a6ab0, d = tief(g) + 48; for (let y = -2; y <= 2; y++) for (let x = -4; x <= 4; x++) if (abs(x) + abs(y) * 2 < 5) boden(P, X + x, g + y, abs(x) + abs(y) * 2 > 3 ? c : an ? 0xffffff : 0x2c3470, k * .9); if (an) P.glow(X, g, 10 + neu * 16, c, (.3 + neu * .5) * k, d - 10); }
    for (const m of sp) { ring(P, m.X, m.g, 17 + sin(t * 3 + m.X) * 1.2, m.c, .85 * k); for (let i = 0; i < 3; i++) { const w = t * 1.1 + i * TAU / 3; P.dot(m.X + cos(w) * 22, m.g + sin(w) * 11, tief(m.g + sin(w) * 11) + 12, 0xffffff, k); P.glow(m.X + cos(w) * 22, m.g + sin(w) * 11, 4, m.c, .6 * k, tief(m.g + sin(w) * 11)); } }
    for (let i = 0; i < 44; i++) { const q = t * (.05 + hash(i, 1) * .05) + hash(i, 2), e = q % 1, X = MX + (hash(i, floor(q), 3) - .5) * 560 + sin(t * .6 + i) * 9, g = MG + (hash(i, floor(q), 4) - .5) * 260, a = sin(e * PI) * k; P.dot(X, g - e * 90, tief(g, e * 360), i % 3 ? 0xcfe8ff : 0xffd9f2, a * .85); if (i % 4 === 0) P.dot(X + 1, g - e * 90, tief(g, e * 360), 0xcfe8ff, a * .5); }
  }
  function nebelland(T, P) {
    const f = spiel(T); if (f) letztes = f; ein = klemm(ein + (f ? P.dt / 1.4 : -P.dt / .9)); if (!f && letztes && (letztes.d !== T.tag || T.t < letztes.a - 1 || T.t > letztes.b + 2)) ein = 0; if (ein <= 0 || !letztes) { grob = Bild.ms > 8; return; }
    const g = letztes, k = weich(ein) * klemm((T.t - g.a) / 1.6) * klemm((g.b - T.t) / 2.2); if (k < .01) return;
    const sp = g.wer.map(id => { const z = Buch.zustand(id, T.tag, T.t, 1); return { X: (z.x - z.y) * 32 + OX, g: (z.x + z.y) * 16 + OY, c: FARBE[id], weg: z.versteckt || hypot(z.x - MITTE.x, z.y - MITTE.y) > 9 }; }).filter(m => !m.weg);
    feld(T, P, g, k, sp); fische(T, P, k, sp); reh(T, P, k); wal(T, P, g, k); quallen(T, P, k);
  }

  /* ================= Lichterschwarm ================= */
  const SX = 1560, SY = 700, SS = 54;                     // Bildmitte des Schwarms zwischen Hütte und Eiche; SS: Tiefe der gedachten Leinwand
  const START = Array.from({ length: 90 }, (_, i) => [36.2 + (i % 10) * .42, 15.4 + floor(i / 10) * .42]);      // Startplatz auf der Wiese hinter der Bühne
  /* Ein Bild sammelt Lichter: linie verteilt n Lichter gleichmäßig auf eine glatte Kurve, punkt setzt eins. X, Y um die Bildmitte, y nach unten */
  function sammler() {
    const l = []; return { l, punkt: (x, y, c, h = 1) => l.push([x, y, c, h]), linie(p, n, c, h = 1, eckig = 0) { const m = (p.length - 1) * 8, q = [], L = [0]; for (let i = 0; i <= m; i++) { const u = i / 8, e = min(p.length - 2, floor(u)); q.push(eckig ? [misch(p[e][0], p[e + 1][0], u - e), misch(p[e][1], p[e + 1][1], u - e)] : [kurve(p, u, 0), kurve(p, u, 1)]); if (i) L.push(L[i - 1] + hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); } let j = 0; for (let i = 0; i < n; i++) { const v = i / (n - 1 || 1), z = L[m] * v; while (j < m - 1 && L[j + 1] < z) j++; const k = klemm((z - L[j]) / (L[j + 1] - L[j] || 1)); l.push([misch(q[j][0], q[j + 1][0], k), misch(q[j][1], q[j + 1][1], k), typeof c === 'function' ? c(v) : c, h]); } } };
  }
  const OR = 0xff8a2a, WS = 0xfff2dc, GOLD = 0xffd23a, NR41 = 0xffb01e;
  // Fuchs, trabt nach rechts. t = Sekunden seit Beginn der Schau. Der letzte Eintrag ist immer Nr. 41
  function fuchs(t) {
    const S = sammler(), p = t * 8.4, bob = -abs(sin(p)) * 5, w = sin(p * .5) * 9, w2 = sin(p * .5 - .9) * 15, n = sin(p) * 2;
    S.linie([[-64, -14 + bob], [-24, -26 + bob], [24, -24 + bob], [56, -40 + bob], [70, -62 + bob + n]], 9, OR); S.linie([[70, -76 + bob + n], [67, -116 + bob + n], [90, -88 + bob + n]], 6, 0xff5a1a, 1.1, 1); S.linie([[102, -90 + bob + n], [116, -118 + bob + n], [122, -80 + bob + n]], 6, 0xff5a1a, 1.1, 1);
    S.linie([[129, -68 + bob + n], [146, -52 + bob + n], [168, -42 + bob + n]], 4, OR, 1); S.punkt(178, -37 + bob + n, 0xffffff, 1.3); S.linie([[166, -29 + bob + n], [134, -24 + bob + n], [108, -12 + bob + n], [91, 10 + bob], [76, 24 + bob]], 8, WS); S.linie([[58, 25 + bob], [8, 17 + bob], [-38, 22 + bob]], 5, 0xffb066); S.punkt(114, -58 + bob + n, 0xbff4ff, 1.4);
    S.linie([[-72, -10 + bob], [-106, -44 + bob + w * .5], [-146, -58 + bob + w], [-168, -52 + bob + w2]], 7, OR); S.linie([[-182, -44 + bob + w2], [-190, -28 + bob + w2], [-178, -12 + bob + w2 * .9]], 4, WS, 1.2); S.linie([[-162, -4 + bob + w * .9], [-120, 4 + bob + w * .5], [-80, 6 + bob]], 5, 0xffa04a);
    const bein = (x, y, ph, nah) => { const q = p + ph, fx = x + cos(q) * 30, fy = 84 - max(0, -sin(q)) * 20, kx = (x + fx) / 2 + (x < 0 ? -9 : 7), ky = (y + bob + fy) / 2 - 2; S.linie([[x, y + bob], [kx, ky], [fx, fy], [fx + 8, fy + 1]], 5, u => u > .7 ? 0xff5a2a : u > .4 ? 0xff7024 : OR, nah ? 1 : .55); }; bein(66, 26, 0, 1); bein(-52, 24, PI, 1); bein(58, 26, PI, 0); bein(-60, 24, 0, 0);
    for (let i = 0; S.l.length < 89; i++) { const x = ((i * 34 - t * 96) % 380 + 380) % 380 - 190; S.punkt(x, 94 + sin(x * .035) * 3, 0x6fd06a, .75 * klemm((190 - abs(x)) / 40)); }                                                    // Wiese zieht unter ihm durch
    S.punkt(204 + sin(t * 3.1) * 10, -74 + sin(t * 4.7) * 16, NR41, 1.4); return S.l;
  }
  // Hecht mit Krone, schwimmt nach links
  const HD = [[0, 3], [.07, 7], [.17, 12], [.28, 23], [.42, 29], [.6, 28], [.74, 21], [.84, 11], [.92, 8]], hd = u => { let i = 0; while (i < HD.length - 2 && HD[i + 1][0] <= u) i++; return misch(HD[i][1], HD[i + 1][1], klemm((u - HD[i][0]) / (HD[i + 1][0] - HD[i][0]))); };
  function hecht(t) {
    const S = sammler(), w = u => sin(u * 4.4 - t * 5.2) * (3 + 19 * u * u) + sin(t * 1.4) * 4 + 12, x = u => -166 + u * 292, GR = 0x3fe0a0, HE = 0xd8ffc8, rand = s => Array.from({ length: 12 }, (_, i) => { const u = i / 11 * .92; return [x(u), w(u) + s * hd(u) * (s > 0 ? .86 : 1)]; });
    S.linie(rand(-1), 15, u => mix(0x2fd0c0, GR, u)); S.linie(rand(1), 15, HE); S.linie([[x(.02), w(.02) + 1], [x(.1), w(.1) + 4], [x(.19), w(.19) + 5]], 4, HE, .8); S.linie([[x(.31), w(.31) - 17], [x(.345), w(.345)], [x(.31), w(.31) + 17]], 4, 0x8ff0c0, .8); S.punkt(x(.2), w(.2) - 5, 0xffffff, 1.5);
    S.linie([[x(.66), w(.66) - 28], [x(.74), w(.74) - 50], [x(.83), w(.83) - 38], [x(.82), w(.82) - 14]], 6, 0xff9a4a); S.linie([[x(.7), w(.7) + 22], [x(.8), w(.8) + 40], [x(.83), w(.83) + 12]], 5, 0xff9a4a); S.linie([[x(.42), w(.42) + 26], [x(.5), w(.48) + 44], [x(.53), w(.53) + 26]], 4, 0xff9a4a);
    const e = w(1.06), a = w(.92); S.linie([[x(.92), a - 8], [x(1.0), e - 24], [x(1.12), e - 42], [x(1.05), e], [x(1.12), e + 40], [x(1.0), e + 22], [x(.92), a + 8]], 11, u => abs(u - .5) < .1 ? GR : 0xff8a3a);
    for (let i = 0; i < 6; i++) { const u = .38 + i * .085; S.punkt(x(u), w(u) + (i & 1 ? 8 : -9), 0xb8ffe0, .55 + .35 * sin(t * 3 + i * 1.9)); }
    const kx = x(.225), ky = w(.225) - 21; S.linie([[kx - 23, ky - 1], [kx - 32, ky - 34], [kx - 14, ky - 17], [kx + 1, ky - 38], [kx + 13, ky - 21], [kx + 32, ky - 42], [kx + 24, ky - 9], [kx, ky - 4], [kx - 16, ky - 1]], 14, GOLD, 1.15, 1);
    for (let i = 0; S.l.length < 89; i++) { const q = (t * (.32 + hash(i, 5) * .12) + hash(i, 6)) % 1; S.punkt(-184 - hash(i, 7) * 22 + sin(q * 9 + i) * 6, 14 - q * 112, 0x9fe8ff, sin(q * PI)); }                                                    // Blasen
    S.punkt(kx + 1, ky - 47, NR41, 1.7); return S.l;
  }
  // Elster: flattert, sieht Nr. 41 und schnappt sie. u = Sekunden seit Beginn dieses Bildes
  function elster(t, u) {
    const S = sammler(), biss = 1.9, vor = u < biss ? Math.pow(klemm((u - 1.45) / .45), 2) : 1 - weich((u - biss) / .7), stolz = weich((u - biss - .2) / .8), p = t * 7.4, fl = sin(p), fh = sin(p - .7), hy = -fl * 5 - stolz * 10, kx = vor * 20, ky = hy - vor * 15 - stolz * 9, auf = u > .9 && u < biss ? klemm((u - .9) / .4) * 9 : stolz ? 3 : 1, BL = 0x4a8cff, TU = 0x3fe0e0;
    S.linie([[88 + kx, -20 + ky], [84 + kx, -38 + ky], [66 + kx, -44 + ky], [48 + kx * .7, -36 + ky]], 7, BL, 1); S.punkt(76 + kx, -28 + ky, 0xffffff, 1.5); S.linie([[93 + kx, -28 + ky - auf * .3], [108 + kx, -27 + ky - auf * .7], [120 + kx, -22 + ky - auf * .5]], 4, 0xffe0a0); S.linie([[92 + kx, -19 + ky + auf * .4], [114 + kx, -18 + ky + auf * .7]], 3, 0xffe0a0);
    S.linie([[36, -30 + hy], [4, -26 + hy], [-34, -12 + hy]], 5, BL); S.linie([[86 + kx * .8, -8 + ky], [72 + kx * .3, 10 + hy], [40, 24 + hy], [4, 22 + hy], [-32, 6 + hy]], 10, WS, 1.1);
    const sw = sin(t * 3) * 7; S.linie([[-42, -11 + hy], [-90, -2 + hy + sw * .4], [-150, 6 + hy + sw], [-176, 13 + hy + sw * 1.2], [-150, 21 + hy + sw], [-90, 14 + hy + sw * .4], [-42, 5 + hy]], 19, v => mix(BL, TU, sin(v * PI)));
    const fluegel = (x, y, f, fg, n, h) => { const a = -f * .86 - .42, b = -fg * 1.02 - .5, A = [x - 16 + sin(a) * 8, y + hy + sin(a) * 48], sp = [A[0] - 26 + cos(b) * 6, A[1] + sin(b) * 52]; S.linie([[x + 18, y + hy], [A[0] + 24, A[1]], [sp[0] + 14, sp[1]], [sp[0] - 14, sp[1] + (f > 0 ? 8 : -8)], [A[0] - 34, A[1] + (f > 0 ? 6 : -4)], [x - 32, y + hy + 4]], n, v => v > .42 && v < .72 ? WS : v < .42 ? TU : BL, h); }; fluegel(2, -26, fl, fh, 17, 1); fluegel(20, -30, sin(p + .25), sin(p - .45), 11, .75);
    for (let i = 0; S.l.length < 89; i++) { const q = (t * .5 + i / 11) % 1; S.punkt(-188 - q * 60 - hash(i, 3) * 20, 14 + (hash(i, 4) - .5) * 50 + sin(t * 2 + i) * 5, 0x8fb8ff, (1 - q) * .6 * klemm(q * 8)); }
    // Nr. 41 trödelt, dann steckt sie im Schnabel und zappelt
    const fx = 118 + kx, fy = -20 + ky, lx = 150 + sin(t * 3.3) * 24, ly = -60 + sin(t * 5.1) * 20, k = weich((u - 1.35) / .5); S.punkt(u < biss ? misch(lx, 137, k) : fx + 3 + sin(t * 31) * 1.6 * (1 - stolz), u < biss ? misch(ly, -36, k) : fy + sin(t * 27) * 1.4 * (1 - stolz), NR41, u > biss && u < biss + .5 ? 2.6 : 1.6); return S.l;
  }
  // Eiche: aus einer Eichel. u = Sekunden seit Beginn des Bildes
  const LAUB = [0x4fd05a, 0x7be05a, 0xb6ee5a, 0x35c078, 0xffd84a];
  function eiche(t, u) {
    const S = sammler(), g = klemm((u - .25) / 2.3), st = weich(g / .55), kr = klemm((g - .22) / .78), ks = kr * kr * (3 - 2 * kr) * (1 + .09 * sin(kr * PI) * kr), wind = y => sin(t * 1.3 + y * .012) * (100 - y) * .035, F = 104, HO = 0xd88a4a;
    // alles wächst aus dem Fußpunkt: Stamm zuerst, dann drückt die Krone nach oben
    const o = (x, y) => { const k = st * klemm(1 - (F - y) / 150 * (1 - st)); return [x * misch(.12, 1, k) + wind(y) * k, F - 8 + (y - F + 8) * k]; }, kn = 1 - klemm(u / .6);
    for (const s of [-1, 1]) { S.linie([o(s * 52, 106), o(s * 27, 92), o(s * 18, 58), o(s * 17, 24), o(s * 30, 2)], 9, HO, 1.1); S.linie([o(s * 34, -10), o(s * 56, -22), o(s * 88, -30)], 4, HO, .85); S.linie([o(s * 8, -8), o(s * 18, -40), o(s * 34, -62)], 3, HO, .8); }
    const mx = wind(-40), my = F - 8 + (-40 - F + 8) * max(.02, ks), krone = (a, r) => [mx * ks + cos(a) * 128 * r * ks, my + sin(a) * 74 * r * ks + (sin(a) > .5 ? -10 * ks : 0)];
    for (let i = 0; i < 36; i++) { const a = i / 36 * TAU + .1, l = .96 + .15 * abs(sin(a * 4.5)), p = krone(a + sin(t * .9 + i) * .008, l); S.punkt(p[0], p[1], LAUB[i % 4], (1.16 + .24 * sin(t * 3.1 + i * 2.3)) * klemm(kr * 3 + .4)); }
    for (let i = 0; i < 16; i++) { const a = i * 2.39996, r = sqrt((i + .7) / 16) * .74, p = krone(a, r), fu = sin(t * (2.6 + hash(i, 4) * 2.4) + i * 1.7); S.punkt(p[0] + sin(t * 1.7 + i) * 2, p[1] + cos(t * 1.4 + i) * 2, mix(LAUB[(i * 3) % 5], 0xfff6b0, klemm(fu * 3 - 1.6)), (.6 + .8 * max(0, fu)) * klemm(kr * 3 + .4)); }
    for (let i = 0; S.l.length < 89; i++) { const q = (t * .27 + i * .37) % 1, x = (hash(i, 8) - .5) * 210, an = weich((u - 2.4) / .6); S.punkt(misch(0, x + sin(q * 8 + i) * 12, an), misch(F - 8, misch(-10, F, q), an), i & 1 ? GOLD : 0xff9a3a, misch(1, sin(q * PI), an)); }      // Blätter fallen
    const sp = krone(-PI / 2 + .12, 1.16); S.punkt(sp[0], sp[1], NR41, 1.5 + .5 * sin(t * 5)); if (kn > 0) S.l.forEach((p, i) => { p[0] += cos(i * 2.4) * sqrt(i / 89) * 10 * kn; p[1] += sin(i * 2.4) * sqrt(i / 89) * 12 * kn; }); return S.l;
  }
  // Freitag: Kreis, liegende Acht, Welle. Nr. 41 macht jedes Mal etwas anderes
  const EIS = 0x9fdcff, probe = [
    t => { const l = []; for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + t * .9; l.push([cos(a) * 74, sin(a) * 46, mix(EIS, 0xffffff, .3 + .3 * sin(a)), 1]); } const a = -t * 1.35; l.push([cos(a) * 104 + sin(t * 4) * 6, sin(a) * 58, NR41, 1.4]); return l; },
    t => { const l = []; for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + t * .85; l.push([sin(a) * 104, sin(a * 2) * 38, mix(0x8fffc8, EIS, .5 + .5 * sin(a)), 1]); } const q = t * 1.7; l.push([sin(q * .7) * 30, cos(q) * 82, NR41, 1.4]); return l; },
    t => { const l = []; for (let i = 0; i < 11; i++) { const j = i < 7 ? i : i + 1; l.push([(j - 5.5) * 22, sin(t * 2.6 - j * .55) * 24, mix(0xffb8e0, 0xb8a0ff, i / 10), 1]); } l.push([33 + sin(t * 2.1) * 26, -58 + sin(t * 3.7) * 26, NR41, 1.4]); return l; }];

  /* ---------- Ablauf: Start, Bilder, Übergänge, Landung ---------- */
  const zuordnen = (A, B) => {                             // welches Licht fliegt wohin: Tauschen, bis kaum noch jemand quer muss. Nr. 41 bleibt Nr. 41
    const n = A.length, p = Array.from({ length: n }, (_, i) => i), e = (i, j) => (A[i][0] - B[j][0]) ** 2 + (A[i][1] - B[j][1]) ** 2; for (let r = 0, m = 1; r < 30 && m; r++) { m = 0; for (let i = 0; i < n - 1; i++) for (let j = i + 1; j < n - 1; j++) if (e(i, p[j]) + e(j, p[i]) + .01 < e(i, p[i]) + e(j, p[j])) { const q = p[i]; p[i] = p[j]; p[j] = q; m = 1; } } return p;
  };
  // Zeiten in Sekunden seit a. bilder: [Form, von, bis], dazwischen fliegen alle um. nieder: Dauer der Landung
  const SCHAU = {
    6: { n: 90, a: Buch.sek('21:48'), bilder: [[fuchs, 3.1, 6.1], [hecht, 7.4, 10.4], [elster, 11.6, 15.2], [eiche, 16.3, 23.7]], nieder: 6.6, cy: SY, farbe: [0xff9a4a, 0x4fe8b0, 0x6f9cff, 0x9fe05a] },
    4: { n: 12, a: Buch.sek('21:20'), bilder: [[probe[0], 3, 7.6], [probe[1], 9, 13.4], [probe[2], 14.8, 19.2]], nieder: 4.6, cy: SY + 40, farbe: [EIS, EIS, 0xc8a8ff], heim: 1 },
  }, AST = [1700, 610];                                    // hier in der Eiche landet Nr. 41 am Freitag
  function vorbereitet(S) {
    if (S.weg) return S; const von = S.bilder.map(([f, a]) => f(a, 0)), bis = S.bilder.map(([f, a, b]) => f(b, b - a)); S.boden = Array.from({ length: S.n }, (_, i) => { const [x, y] = START[S.n > 12 ? i : i * 5 + 20]; return [(x - y) * 32 + OX - SX, (x + y) * 16 + OY - S.cy, x + y]; });
    S.weg = [zuordnen(S.boden, von[0])]; for (let i = 1; i < von.length; i++) S.weg.push(zuordnen(S.weg[i - 1].map(j => bis[i - 1][j]), von[i]));
    // Landeplätze: am Freitag zurück in die Reihe, am Sonntag irgendwo auf der Lichtung wie Glühwürmchen
    S.ziel = Array.from({ length: S.n }, (_, i) => { if (S.heim) return i < S.n - 1 ? S.boden[i] : [AST[0] - SX, AST[1] - S.cy, 46]; for (let v = 0; v < 30; v++) { const x = 25 + hash(i, v, 21) * 24, y = 12 + hash(i, v, 22) * 26; if (!Licht.innen(x, y) && hypot(x - 30, y - 14) > 1.6) return [(x - y) * 32 + OX - SX, (x + y) * 16 + OY - 7 - S.cy, x + y]; } return S.boden[i]; }); return S;
  }
  // Lage aller Lichter zur Zeit t (Sekunden seit Start): [X, Y, Farbe, Helligkeit, S]
  function lage(S, t) {
    const n = S.n, B = S.bilder, l = [], ende = B[B.length - 1][2], bild = j => B[j][0](t, max(0, t - B[j][1])); let i = 0; while (i < B.length - 1 && t >= B[i][2]) i++;
    if (t < B[0][1]) { const Z = bild(0), p = S.weg[0]; for (let q = 0; q < n; q++) { const a = S.boden[q], z = Z[p[q]], v = (floor(q / 10) * .06 + (q % 10) * .045) * (n > 12 ? 1 : 2), k = weich((t - .15 - v) / (B[0][1] - .25 - v)), m = 1 - k, sx = a[0] * .55 + z[0] * .45, sy = misch(a[1], z[1], .72); l.push([m * m * a[0] + 2 * m * k * sx + k * k * z[0], m * m * (a[1] - 3) + 2 * m * k * sy + k * k * z[1], mix(0xffffff, z[2], klemm(k * 1.6 - .4)), misch(.55, z[3], k), misch(a[2], SS, k)]); } return l; }
    if (t >= ende) { const j = B.length - 1, tt = ende + (t - ende) * .5, Z = B[j][0](tt, tt - B[j][1]), p = S.weg[j]; for (let q = 0; q < n; q++) { const z = Z[p[q]], b = S.ziel[q], letzte = q === n - 1, v = letzte ? 1.5 : hash(q, 31) * 1.3, dau = S.nieder - 1.3 - (letzte ? .3 : hash(q, 32) * 1.1), u = klemm((t - ende - v) / dau), k = S.heim ? weich(u) : u * u * (3 - 2 * u) * .75 + u * .25, sw = sin(u * PI) * 16, gl = S.heim ? 1 : misch(1, .5 + .5 * sin(t * 4.2 + q * 1.9), klemm(u * 2.4)); l.push([misch(z[0], b[0], S.heim ? k : k * k * .6 + k * .4) + sin(t * 1.9 + q) * sw, misch(z[1], b[1], k) + cos(t * 1.4 + q * 2) * sw * .5, letzte ? NR41 : S.heim ? z[2] : mix(z[2], 0xc8ff6a, klemm(u * 2)), misch(z[3], 1, klemm(u * 3)) * gl * (S.heim ? 1 - .5 * klemm(u * 3 - 2) : 1 - weich(u * 5 - 4)), misch(SS, b[2], klemm(k * 1.3 - .3))]); } return l; }
    if (t >= B[i][1]) { const Z = bild(i), p = S.weg[i]; for (let q = 0; q < n; q++) { const z = Z[p[q]]; l.push([z[0], z[1], z[2], z[3], SS]); } return l; }
    const A = B[i - 1][0](t, t - B[i - 1][1]), Z = bild(i), pa = S.weg[i - 1], pz = S.weg[i], t0 = B[i - 1][2], dau = B[i][1] - t0; for (let q = 0; q < n; q++) { const a = A[pa[q]], z = Z[pz[q]], v = hash(q, i, 41) * .28, k = weich((t - t0 - v) / (dau - .28)), bo = sin(k * PI), dx = z[0] - a[0], dy = z[1] - a[1], s = (i & 1 ? 1 : -1) * .26; l.push([a[0] + dx * k - dy * s * bo, a[1] + dy * k + dx * s * bo - bo * 14, mix(a[2], z[2], k), misch(a[3], z[3], k) * (1 - bo * .25), SS]); } return l;
  }
  function schwarm(T, P) {
    const S = SCHAU[T.tag]; if (!S) return; const t = T.t - S.a, ende = S.bilder[S.bilder.length - 1][2], ges = ende + S.nieder, b = P.blick; if (t < -40 || t > ges + 14) return; vorbereitet(S);
    if (t < 0 || t > ges) { if (t > 0 && !S.heim) return; for (let i = 0; i < S.n; i++) { if (t > 0 && i === S.n - 1) { if (sin(T.t * 6) > 0) P.glow(AST[0], AST[1], 6, NR41, .9, 32000); continue; } const [x, y] = S.boden[i], X = x + SX, Y = y + S.cy; if (X < b.x || X > b.x + b.w || Y < b.y || Y > b.y + b.h) continue; const d = tief(Y) + 8; for (let q = -2; q <= 2; q++) P.dot(X + q, Y - 2, d, abs(q) > 1 ? 0x5a6474 : 0x2a3040); P.dot(X, Y - 3, d, 0x4a5468); const an = sin(T.t * 2.4 - (x + y) * .03) > .55; P.dot(X, Y - 1, d, an ? 0xffffff : 0x4a6a9a); if (an) P.glow(X, Y - 1, 4, EIS, .5, d); } return; }
    const l = lage(S, t), v1 = lage(S, max(0, t - .07)), weit = b.w * b.h > 1.1e6, v2 = weit ? null : lage(S, max(0, t - .14)), hof = klemm((t - S.bilder[0][1] + .8) / 1.4) * klemm((ende + 1.2 - t) / 1.2);
    if (hof > .02) { let i = 0; while (i < S.bilder.length - 1 && t >= (S.bilder[i][2] + S.bilder[i + 1][1]) / 2) i++; const j = max(0, i - 1), k = i ? klemm((t - S.bilder[j][2]) / (S.bilder[i][1] - S.bilder[j][2])) : 1, c = mix(S.farbe[j], S.farbe[i], k); for (const [dx, r] of S.n > 12 ? [[-70, 104], [70, 104]] : [[0, 70]]) P.glow(SX + dx, S.cy, r, c, .13 * hof, 2700); }
    for (let i = 0; i < S.n; i++) {
      const [x, y, c, h, s] = l[i]; if (h < .03) continue; const X = x + SX, Y = y + S.cy, d = round(64 * s - (Y - OY)) + 14, g = S.n > 12 ? 1 : 1.25;
      if (X > b.x - 12 && X < b.x + b.w + 12 && Y > b.y - 12 && Y < b.y + b.h + 12) {
        for (const [v, a] of weit ? [[v1, .5]] : [[v1, .5], [v2, .25]]) { const m = min(7, hypot(v[i][0] - x, v[i][1] - y) / 2.4 | 0); for (let q = 1; q <= m; q++) P.add(misch(x, v[i][0], q / m) + SX, misch(y, v[i][1], q / m) + S.cy, c, a * h * (1 - q / m * .5) * .7, d); }      // Leuchtspur nur, wenn es schnell geht
        P.glow(X, Y, 10 * g, c, .42 * min(1.5, h), d); P.glow(X, Y, 3, c, .8 * min(1.2, h), d); const xi = round(X), yi = round(Y), kern = mix(c, 0xffffff, .72), a = min(1, h); P.dot(xi, yi, d, kern, a); P.dot(xi + 1, yi, d, kern, a); P.dot(xi, yi + 1, d, kern, a); P.dot(xi + 1, yi + 1, d, mix(c, 0xffffff, .3), a); if (h > .9) for (const [u, w] of [[-1, 0], [2, 1], [0, -1], [1, 2], [2, 0], [-1, 1], [1, -1], [0, 2]]) P.dot(xi + u, yi + w, d, c, .8); if (h > 1.3) for (const [u, w] of [[-3, 0], [4, 1], [1, -3], [0, 4]]) P.add(xi + u, yi + w, c, .8, d);
      }
      // Spiegelbild im Teich, etwas gestaucht und vom Wasser verwackelt
      if (G && s > 50 && b.x + b.w > 1760 && b.y + b.h > 1290) { const mx = 2080 + x * 1.05, my = 1432 - y * .52; for (let q = -5; q <= 5; q++) { const px = round(mx + sin(my * .16 + q * .45 + T.t * 2.3) * 2.2), py = round(my + q), j = py * W + px; if (G.t.id[j] && PX.flags[G.t.id[j]] & PX.WASSER) { const w = (1 - abs(q) / 6) * h * .8, dd = G.t.dep[j] + 2; P.add(px, py, c, w, dd); P.add(px + 1, py, c, w * .7, dd); P.add(px - 1, py, c, w * .4, dd); } } }
    }
  }

  function zeichnen(T, P) { nebelland(T, P); schwarm(T, P); }
  function init(g) {
    G = g; Orte.ort('schwarm', 31.375, 22.625, 1, { z: 420 });      // Blick in den Himmel für die Marke auf der Zeitleiste
    const m = Buch.marken[6].find(m => /schwarm/i.test(m.text)); if (m) m.wer = 'schwarm'; else Buch.marke(6, '21:48', 'Der Lichterschwarm', 'schwarm');
  }
  return { init, zeichnen, SCHAU, FENSTER };
})();
