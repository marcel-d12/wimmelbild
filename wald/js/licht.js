'use strict';
/* Licht: Die gebaute Szene bleibt ungefärbt im Speicher. Aus Uhrzeit, Wetter und Lampen wird das sichtbare Bild
   laufend in Kästchen von 64 x 64 Pixeln neu beleuchtet. So wandern Schatten über den Tag, abends gehen Lampen an. */
const Licht = (() => {
  const { W, H, OX, OY } = Orte, n = W * H, HW = W >> 1, HH = H >> 1, KA = 64;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const klemm = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, misch = (a, b, k) => a + (b - a) * k;
  /* Stützstellen: Minute | Umgebungslicht | Sonne | Himmel oben, mitte, unten */
  const TAG = [
    [300, [.30, .37, .66], [0, 0, 0], [0x1b2458, 0x3c4688, 0x8a6f9e]], [340, [.44, .44, .66], [.22, .10, .08], [0x34458a, 0x7d7bb4, 0xf0a988]], [385, [.52, .52, .64], [.62, .40, .22], [0x4f7cc0, 0x9db9dc, 0xffd9a8]],
    [500, [.56, .60, .69], [.62, .54, .40], [0x4c94d8, 0x93c6ea, 0xe4f1ea]], [780, [.58, .63, .70], [.60, .57, .47], [0x3f8edb, 0x86c2ee, 0xd8eef0]], [1020, [.57, .60, .67], [.62, .53, .37], [0x4a90d6, 0x9ac6e8, 0xf0ecd0]],
    [1150, [.52, .50, .60], [.68, .43, .20], [0x4f7ec4, 0xb9b4cf, 0xffcf8e]], [1230, [.45, .40, .60], [.50, .20, .09], [0x3f5aa4, 0xc08aa8, 0xff9c66]], [1262, [.36, .35, .62], [.12, .04, .03], [0x2a3a80, 0x7a639c, 0xd87f7c]],
    [1305, [.26, .32, .60], [0, 0, 0], [0x18235c, 0x2f3d7c, 0x5a578e]], [1440, [.22, .28, .55], [0, 0, 0], [0x0f1740, 0x202c62, 0x3c4278]]];
  // Sonnenstände: Uhrzeit und Richtung zur Sonne in Kacheln je Pixel Höhe. Osten ist rechts, Süden vorne, Westen links
  const SONNE = [[375, 1, -.75, 13], [480, 1, -.25, 22], [600, .95, .25, 36], [780, .55, .55, 62], [960, .2, .95, 38], [1080, -.3, 1, 22], [1210, -.75, 1, 12]].map(([m, x, y, h]) => { const l = Math.hypot(x, y), t = Math.tan(h * Math.PI / 180); return { m, dx: x / l, dy: y / l, dz: 39 * t, w: [0, 0, 0].map((_, i) => i) }; });   // dz: Pixel Höhe je Kachel Strecke
  const SEITE = SONNE.map(s => { const c = Math.cos(Math.atan(s.dz / 39)), q = Math.sin(Math.atan(s.dz / 39)); return [.62 + .55 * q, .45 + 1.05 * Math.max(0, s.dy * c), .5 + 1.35 * Math.max(0, s.dx * c), .95]; });   // Helligkeit von Oberseite, linker, rechter Fläche, Rundem
  /* Lichtgruppen: Name -> Helligkeit(tag, minute) von 0 bis 1 */
  const zw = (m, a, b, r = 8) => klemm((m - a) / r) * klemm((b - m) / r);
  const GRUPPEN = {
    haus: (d, m) => Math.max(zw(m, 318, 400), d === 5 ? Math.max(zw(m, 1130, 1243, 1), 0) : zw(m, 1215, 1385)),                    // Samstag 20:43 fällt der Strom aus
    kerze: (d, m) => d === 5 ? zw(m, 1248, 1440, 6) : 0, laterne: (d, m) => d === 5 && m > 1243 ? 0 : Math.max(zw(m, 1225, 1500, 15), 1 - klemm((m - 330) / 15)),
    feuer: (d, m) => d === 5 ? 0 : d === 6 ? zw(m, 1170, 1430) : zw(m, 1096, 1345) * (.4 + .6 * klemm((m - 1150) / 80)), fest: (d, m) => d === 6 ? zw(m, 1185, 1425) : d === 4 ? zw(m, 1230, 1330) : 0,
    zelt: (d, m) => d === 5 ? 0 : zw(m, 1255, 1395), technik: () => 1, kocher: (d, m) => zw(m, 400, 440, 3),
  };
  const gruppe = (name, fn) => { GRUPPEN[name] = fn; };
  let an = new Float32Array(32), T = null, S = null, lampen = [], hoehe, hell;
  let col, dep, id, face, art, sch, lit, stempel, epoche = 1, kw = Math.ceil(W / KA), kh = Math.ceil(H / KA);
  const rgb = c => [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255];

  /* Einmalig nach dem Bauen: Flächenarten, Schattenkarten, Lampenfelder */
  function vorbereiten(t, h, schon) {
    ({ col, dep, id, face } = t); hoehe = h; art = new Uint8Array(n); lit = new Uint32Array(n); stempel = new Float64Array(kw * kh); const fl = PX.flags;
    for (let i = 0; i < n; i++) { if (!id[i]) continue; const f = fl[id[i]], a = f & PX.GLOW || face[i] === PX.LIT ? 3 : f & PX.WASSER ? 5 : f & PX.IN ? 2 : f & PX.FAR ? 4 : 1, s = face[i] === 1 || face[i] === 5 ? 0 : face[i] === 2 ? 1 : face[i] === 3 ? 2 : 3; art[i] = a | s << 4; }
    lampen = Kit.lights.map(l => {
      const X = (l.x - l.y) * 32 + OX, Y = (l.x + l.y) * 16 - l.z + OY, r = l.r * 46, x0 = Math.max(0, X - r >> 1), x1 = Math.min(HW, X + r >> 1), y0 = Math.max(0, Y - r >> 1), y1 = Math.min(HH, Y + r >> 1), w = Math.max(0, x1 - x0), hh = Math.max(0, y1 - y0), f = new Uint8Array(w * hh), q = 1 / (l.r * l.r), drin = innen(l.x, l.y);
      for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { const i = (y + y0) * 2 * W + (x + x0) * 2; if (!id[i]) continue; const sy = (y + y0) * 2 - OY + .5, s = (dep[i] + sy) / 64, D = ((x + x0) * 2 - OX + .5) / 32, a = (s + D) / 2, b = (s - D) / 2, z = 16 * s - sy; if (drin !== !!(fl[id[i]] & PX.IN) && (drin ? a < Orte.haus.x1 && b < Orte.haus.y1 : 1)) continue; const u = a - l.x, v = b - l.y, e = (z - l.z) / 39, d = (u * u + v * v + e * e) * q; if (d < 1) f[y * w + x] = 255 * (1 - d) * (1 - d); }
      return Object.assign(l, { x0, y0, x1, y1, w, f, rgb: rgb(l.c).map(v => v * l.p), gi: PX.gnr(l.g), ph: (l.x * 7 + l.y * 3) % 6.28 });
    });
    sch = schon || new Uint8Array(HW * HH);
  }
  const innen = (x, y) => x > Orte.haus.x0 - .1 && x < Orte.haus.x1 + .05 && y > Orte.haus.y0 - .1 && y < Orte.haus.y1 + .05;
  // Strahl zur Sonne durch die Höhenkarte: 1 = im Schatten
  function strahl(x, y, z, s) {
    const { hoch, tief, laubH, laubT, HN, H0, HR } = hoehe, st = .22; let px = x + s.dx * .16, py = y + s.dy * .16, pz = z + 2 + s.dz * .16, d = .16;
    while (pz < 470 && d < 26) { const a = (px - H0) * HR | 0, b = (py - H0) * HR | 0; if (a < 0 || b < 0 || a >= HN || b >= HN) return 0; const q = b * HN + a; if (hoch[q] > pz + 1 && tief[q] < pz + 6 || laubH[q] > pz + 1 && laubT[q] < pz + 6) return 1; const e = st + d * .03; px += s.dx * e; py += s.dy * e; pz += s.dz * e; d += e; } return 0;
  }
  // Schatten für alle sieben Sonnenstände, zeilenweise als Generator, damit das Bild schon vorher zu sehen ist
  function* schatten(erst = 3) {
    const folge = [erst, ...SONNE.keys()].filter((v, i, a) => a.indexOf(v) === i), fl = PX.flags;
    for (const k of folge) { const s = SONNE[k], bit = 1 << k; for (let y = 0; y < HH; y++) { for (let x = 0; x < HW; x++) { const i = y * 2 * W + x * 2, f = art[i] & 15; if (f !== 1 && f !== 5) continue; if ((art[i] >> 4) === 1 && s.dy < 0 || (art[i] >> 4) === 2 && s.dx < 0) { sch[y * HW + x] |= bit; continue; } const sy = y * 2 - OY + .5, q = (dep[i] + sy) / 64, D = (x * 2 - OX + .5) / 32; if (strahl((q + D) / 2, (q - D) / 2, 16 * q - sy, s)) sch[y * HW + x] |= bit; } if (y % 16 === 15) yield; } epoche++; }
  }
  function stand(m) { let i = 0; while (i < SONNE.length - 2 && SONNE[i + 1].m <= m) i++; const k = klemm((m - SONNE[i].m) / (SONNE[i + 1].m - SONNE[i].m)); return { i, j: i + 1, k }; }

  /* Lichtstimmung für Tag und Minute berechnen; wird jedes Bild aufgerufen. Blitze hellen erst das fertige Bild auf (bild.js), sonst blieben helle Kästchen stehen */
  function setze(tag, min, sek) {
    let i = 0; while (i < TAG.length - 2 && TAG[i + 1][0] <= min) i++; const a = TAG[i], b = TAG[i + 1], k = klemm((min - a[0]) / (b[0] - a[0])), w = Wetter.at(tag, min), tr = w.wolken * w.wolken, dunkel = klemm((w.wolken - .7) / .3), fr = c => rgb(c);
    const amb = [0, 1, 2].map(j => misch(a[1][j], b[1][j], k) * (1 - .30 * dunkel) + [.02, .02, .03][j] * tr), son = [0, 1, 2].map(j => misch(a[2][j], b[2][j], k) * (1 - .9 * tr) * (1 - .5 * w.nebel));
    const grau = [.42, .45, .52].map(v => v * (.35 + amb[1])), him = [0, 1, 2].map(q => { const A = fr(a[3][q]), B = fr(b[3][q]); return [0, 1, 2].map(j => klemm(misch(misch(A[j], B[j], k), grau[j] * (1 + q * .22), dunkel * .85 + w.nebel * .35))); });
    const nacht = klemm((.44 - amb[1]) / .14);
    T = { tag, min, w, amb, son, him, nacht, st: stand(min), dunst: him[2].map((v, j) => misch(v, him[1][j], .4)), innen: [.40, .37, .43].map((v, j) => v * .72 + [.36, .34, .27][j] * klemm((amb[1] + son[1] * .5 - .3) / .5)) };
    for (let g = 0; g < PX.gruppen.length; g++) { const fn = GRUPPEN[PX.gruppen[g]]; an[g] = fn ? fn(tag, min) : 0; }
    S = sek; return T;
  }
  function himmel(x, y) { const t = klemm((y + 20) / 380), e = (BAY[(y & 3) * 4 + (x & 3)] / 16 - .5) * .05, s = Math.floor(klemm(t + e, 0, .999) * 26); if (stufeT !== T) { stufeT = T; const [a, b, c] = T.him; for (let q = 0; q < 26; q++) { const k = q / 26, m = k < .55 ? [0, 1, 2].map(j => misch(a[j], b[j], k / .55)) : [0, 1, 2].map(j => misch(b[j], c[j], (k - .55) / .45)); stufen[q] = (0xff000000 | m[2] * 255 << 16 | m[1] * 255 << 8 | m[0] * 255) >>> 0; } } return stufen[s]; }
  const stufen = new Uint32Array(26); let stufeT = null;

  const LR = new Float32Array(1024), LG = new Float32Array(1024), LB = new Float32Array(1024);
  function kachel(kx, ky) {                               // ein Kästchen neu beleuchten
    const X0 = kx * KA, Y0 = ky * KA, X1 = Math.min(W, X0 + KA), Y1 = Math.min(H, Y0 + KA), { amb, son, st, innen: IA, dunst, w } = T, A = SEITE[st.i], B = SEITE[st.j], sw = [0, 1, 2, 3].map(q => misch(A[q], B[q], st.k)), ba = 1 << st.i, bb = 1 << st.j, k = st.k; let lamp = 0;
    for (const l of lampen) { const p = an[l.gi]; if (p < .02 || l.x1 * 2 <= X0 || l.x0 * 2 >= X1 || l.y1 * 2 <= Y0 || l.y0 * 2 >= Y1) continue; if (!lamp) { LR.fill(0); LG.fill(0); LB.fill(0); lamp = 1; } const hx = X0 >> 1, hy = Y0 >> 1, [r, g, b] = l.rgb; for (let y = Math.max(l.y0, hy), ye = Math.min(l.y1, hy + 32); y < ye; y++) for (let x = Math.max(l.x0, hx), xe = Math.min(l.x1, hx + 32); x < xe; x++) { const v = l.f[(y - l.y0) * l.w + x - l.x0]; if (!v) continue; const q = v / 255 * p, i = (y - hy) * 32 + x - hx; LR[i] += r * q; LG[i] += g * q; LB[i] += b * q; } }
    const nb = w.nebel, a0 = amb[0], a1 = amb[1], a2 = amb[2], s0 = son[0], s1 = son[1], s2 = son[2], i0 = IA[0], i1 = IA[1], i2 = IA[2], d0 = dunst[0] * 255, d1 = dunst[1] * 255, d2 = dunst[2] * 255, grp = PX.grp;
    for (let y = Y0; y < Y1; y++) { let i = y * W + X0; const hr = (y >> 1) * HW, by = (y & 3) * 4; for (let x = X0; x < X1; x++, i++) {
      const q = art[i], a = q & 15; if (!a) { lit[i] = himmel(x, y); continue; }
      const f = col[i]; let r = f >> 16 & 255, g = f >> 8 & 255, b = f & 255, R, G, Bl;
      if (a === 3) { const p = an[grp[id[i]]], o = 1 - p; r *= a0 * o + p; g *= a1 * o + p; b *= a2 * o + p; }
      else {
        if (a === 2) { R = i0; G = i1; Bl = i2; } else if (a === 4) { R = a0 + s0 * .5; G = a1 + s1 * .5; Bl = a2 + s2 * .5; }
        else { const m = sch[hr + (x >> 1)], s = sw[q >> 4] * ((m & ba ? 0 : 1 - k) + (m & bb ? 0 : k)); R = a0 + s0 * s; G = a1 + s1 * s; Bl = a2 + s2 * s; }
        if (lamp) { const j = (y - Y0 >> 1) * 32 + (x - X0 >> 1); R += LR[j]; G += LG[j]; Bl += LB[j]; }
        const e = (BAY[by + (x & 3)] - 7.5) / 16 * .9 + .5; r *= (R * 24 + e | 0) / 24; g *= (G * 24 + e | 0) / 24; b *= (Bl * 24 + e | 0) / 24;      // Licht in 24 Stufen, gerastert
      }
      if (a !== 3 && a !== 2) { const s = (dep[i] + y - OY) / 64, h = .85 - s * .0085; let d = a === 4 ? .30 + (6 - s) * .05 : (14 - s) * .012; d = a === 4 ? d < .12 ? .12 : d > .72 ? .72 : d : d < 0 ? 0 : d > .14 ? .14 : d; let v = d + nb * (h < .08 ? .08 : h > .85 ? .85 : h); if (v > .92) v = .92; if (v > .01) { r += (d0 - r) * v; g += (d1 - g) * v; b += (d2 - b) * v; } }
      lit[i] = (0xff000000 | (b > 255 ? 255 : b) << 16 | (g > 255 ? 255 : g) << 8 | (r > 255 ? 255 : r)) >>> 0;
    } }
  }
  /* Sichtbaren Ausschnitt auffrischen: die ältesten Kästchen zuerst. alles = sofort komplett (nach Sprüngen). Kästchen, die nur ein
     altes Licht tragen, warten nach frist Millisekunden auf das nächste Bild; ganz unbeleuchtete kommen immer sofort dran */
  let zaehler = 0; const male = i => { kachel(i % kw, i / kw | 0); stempel[i] = epoche * 1e7 + ++zaehler; };
  function auffrischen(x, y, w, h, menge, alles, frist = 1e9) {
    if (alles) { epoche++; frist = 1e9; } const a = Math.max(0, x / KA | 0), b = Math.max(0, y / KA | 0), c = Math.min(kw - 1, (x + w - 1) / KA | 0), d = Math.min(kh - 1, (y + h - 1) / KA | 0), l = [], alt = epoche * 1e7, t0 = performance.now();
    for (let j = b; j <= d; j++) for (let i = a; i <= c; i++) { const q = j * kw + i, s = stempel[q]; if (!s || s < alt && performance.now() - t0 < frist) male(q); else l.push(q); }
    if (menge >= l.length) menge = l.length; if (menge) { l.sort((p, q) => stempel[p] - stempel[q]); for (let q = 0; q < menge; q++) male(l[q]); }
  }
  /* Kästchen irgendwo auf der Karte nachziehen: erst alles Veraltete, vom Blickpunkt nach außen, sonst menge Stück der Reihe nach. Liefert true, solange Veraltetes übrig ist */
  function neben(x, y, menge, ms = 0) {
    const alt = epoche * 1e7, t0 = performance.now(), l = []; for (let i = 0; i < stempel.length; i++) if (stempel[i] < alt) l.push(i);
    if (!l.length) { while (menge--) { let m = 0; for (let i = 1; i < stempel.length; i++) if (stempel[i] < stempel[m]) m = i; male(m); } return false; }
    const f = i => Math.hypot((i % kw + .5) * KA - x, ((i / kw | 0) + .5) * KA - y); l.sort((p, q) => f(p) - f(q)); let n = 0; do male(l[n++]); while (n < l.length && (ms ? performance.now() - t0 < ms : n < menge)); return n < l.length;
  }
  /* Licht für bewegte Figuren an einer Stelle: Faktoren für Rot, Grün, Blau */
  function bei(x, y, z, drin = innen(x, y)) {
    const { amb, son, st, innen: IA } = T; let r, g, b, v = 0;
    if (drin) { r = IA[0] + .06; g = IA[1] + .06; b = IA[2] + .06; } else { if (son[0] > .02) { v = (strahl(x, y, z + 30, SONNE[st.i]) ? 0 : 1 - st.k) + (strahl(x, y, z + 30, SONNE[st.j]) ? 0 : st.k); } r = amb[0] + .04 + son[0] * v * .95; g = amb[1] + .04 + son[1] * v * .95; b = amb[2] + .04 + son[2] * v * .95; }
    for (const l of lampen) { const p = an[l.gi]; if (p < .02 || innen(l.x, l.y) !== drin) continue; const d = ((x - l.x) ** 2 + (y - l.y) ** 2 + ((z + 30 - l.z) / 39) ** 2) / (l.r * l.r); if (d < 1) { const q = (1 - d) * (1 - d) * p; r += l.rgb[0] * q; g += l.rgb[1] * q; b += l.rgb[2] * q; } }
    const f = q => q > 1.05 ? 1.05 + (q - 1.05) * .3 : q; const o = [f(r), f(g), f(b)]; o.sonne = v; if (!drin && T.w.nebel > .02) { o.nebel = T.w.nebel * klemm(.85 - (x + y) * .0085, .08, .85); o.dunst = T.dunst; } return o;
  }
  const helligkeit = g => { const i = PX.gruppen.indexOf(g); return i < 0 ? (GRUPPEN[g] ? GRUPPEN[g](T.tag, T.min) : 0) : an[i]; };
  return { vorbereiten, schatten, setze, auffrischen, neben, bei, gruppe, helligkeit, innen, SONNE, BAY, zw, get lit() { return lit; }, get T() { return T; }, get art() { return art; }, get sch() { return sch; }, get lampen() { return lampen; }, neu: () => epoche++ };
})();
