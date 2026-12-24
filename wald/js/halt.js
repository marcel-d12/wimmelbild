'use strict';
/* Haltepunkt der Waldbahn und Nebelfänger, siehe WELT-2042.md.
   Den Fahrplan schreibt niemand von Hand: Er entsteht aus den Bahnen aller, die über rand.rechts kommen und gehen. Dazwischen fahren Kapseln ohne Bekannte.
   Wo die Kapsel ist, wie weit die Tür offen steht und wer drinnen sitzt, ist eine reine Funktion von Tag und Zeit. */
const Halt = (() => {
  const { obj, put, top, sideY, sideX, slope, box, lathe, line, sprite, model, hash, noise, mul, mix, info, NOLINE, FLOOR, GLOW, LAUB } = PX, { block, light, halo, planks, vplank, grain } = Kit;
  const { sin, cos, abs, min, max, floor, round, ceil, exp, PI } = Math, klemm = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, weich = k => { k = klemm(k); return k * k * (3 - 2 * k); }, zw = (a, b, k) => a + (b - a) * k;
  const HOLZ = 0xb9803f, HELL = 0xd9a865, DUNKEL = 0x6e4a2c, STAHL = 0x8b97a3, EISEN = 0x4a5160, CREME = 0xf4ead2, LACK = 0xe8dcc0, GRUEN = 0x2f6a4c, NACHTBLAU = 0x16283a;
  const B = { x0: 62, y0: 13, x1: 65.4, y1: 22, h: 12 }, SX = 66.4, TUER = 18, TIEF = 20;      // Bahnsteig, Schiene, Türmitte, Schienenhöhe am Bahnsteig
  // Draußen hängt die Schiene auf 36 Pixeln, damit die Rehe durchkommen. Am Bahnsteig senkt sie sich, sonst müsste man in die Kapsel klettern
  const sz = y => TIEF + 16 * (1 - weich((y - 4) / 6.5) * weich((31 - y) / 6.5));
  // Plätze, die zu dem passen, was hier gebaut ist: vor der Tafel, vor den Plakaten

  // Pixelschrift wie PX.text, aber mit breitem M und W, sonst liest man MOORBACH als Noorbach. zeig(c, r): Punkt gesetzt?; heb[c]: Versatz der Spalte zur Buchstabenmitte, damit jeder Buchstabe auf schrägen Wänden gerade steht
  const BREIT = { M: ['1...1', '11.11', '1.1.1', '1...1', '1...1'], W: ['1...1', '1...1', '1.1.1', '11.11', '1...1'] };
  const wort = (t, g = 1) => { const c = []; for (const e of t) { const b = BREIT[e], n = b ? 5 : 3, f = b ? 0 : PX.text(e, 1); for (let i = 0; i < n * g; i++) c.push([0, 1, 2, 3, 4].map(j => b ? b[j][i / g | 0] === '1' : f(i / g | 0, j)).concat((i - (n * g - 1) / 2) / 2)); for (let i = 0; i < g; i++) c.push(null); } c.length -= g; return { w: c.length, zeig: (i, j) => { const s = c[i]; return !!s && j >= 0 && j < 5 * g && s[j / g | 0]; }, heb: i => c[i] ? c[i][5] : 0 }; };
  // Schrift für sideY (hang 1) und sideX (hang -1), mittig, oy Pixel unter der Oberkante
  const anWand = (t, W, H, oy, g = 1, hang = 1) => { const s = wort(t, g), l = floor((W - s.w) / 2); return (u, v) => { const i = floor(u) - l; return s.zeig(i, floor(H - 1 - v - oy + hang * s.heb(i) + .01)); }; };

  /* ---------- Schiene ---------- */
  const PFEILER = [5.2, 9.4, 13.4, 22.4, 26.8, 31.2, 35.6, 40, 44.4, 48.8];
  function schiene() {
    info('Schiene der Waldbahn', 'Lärche und Stahl, gerade hoch genug, dass die Rehe drunter durchkommen. Nur am Bahnsteig duckt sie sich, damit niemand klettern muss.');
    for (const y of PFEILER) { const z = sz(y); obj(); lathe(SX, y, 0, 4, .2, 0xa9a596, 0xbdb8a8); lathe(SX, y, 4, max(2, z - 15), .085, (dx, t) => hash(floor(dx * 4), floor(t * 9)) < .18 ? mul(HELL, .84) : HELL); lathe(SX, y, max(5, z - 13), 7, t => .09 + t * .1, STAHL); block(SX - .15, y - .15, SX + .15, y + .15); Platz.gras(SX + .18, y + .12, 6, 9); Platz.gras(SX - .2, y + .2, 4, 6); }
    obj(); for (let y = 2.5; y < 52; y += 1 / 64) { const z = sz(y), k = floor(y * 32), st = floor(y / 2.2) !== floor((y + 1 / 24) / 2.2);
      for (let j = 0; j < 8; j++) { const zz = z - j, q = SX + .11, S = q + y; put(floor((q - y) * 32), floor(S * 16 - zz), round(48 * S + zz), st ? 0x5a4a3a : j < 2 ? 0xa3adb6 : j > 6 ? 0x7a5632 : hash(k >> 3, j) < .16 ? 0x9a6c3a : 0xb07c46, 3); }
      for (let x = SX - .11; x < SX + .11; x += 1 / 64) { const S = x + y, m = abs(x - SX); put(floor((x - y) * 32), floor(S * 16 - z), round(48 * S + z), m < .03 ? 0x59646f : st ? 0x7d8892 : 0xc3ccd2, 1); } }
    obj(NOLINE | GLOW, 'technik'); for (let y = 2.7; y < 52; y += 1.1) { const S = SX + y + .115; put(floor((SX + .115 - y) * 32), floor(S * 16 - sz(y) + 4), round(48 * S + sz(y)) + 2, 0x6fe0c0, 9); }
  }

  /* ---------- Bahnsteig ---------- */
  function velo(x, y, c, korb) {                          // Rad entlang y, Vorderrad links vorn
    obj(NOLINE); const w = (yy, r) => { for (let a = 0; a < 6.28; a += .05) { const p = yy + cos(a) * r / 32, z = r + sin(a) * r + 1, S = x + p; put(floor((x - p) * 32), floor(S * 16 - z), round(48 * S + z), 0x24262c, 9); if (r > 8) { const q = yy + cos(a) * (r - 1.4) / 32, u = r + sin(a) * (r - 1.4) + 1, R = x + q; put(floor((x - q) * 32), floor(R * 16 - u), round(48 * R + u) - 1, 0x9aa4ae, 9); } } }; w(y - .36, 10.5); w(y + .36, 10.5);
    const l = (a, b, d, e, k = c, n = 2) => line(x, y + a, b, x, y + d, e, k, 0, n, 9, 3); l(-.36, 12, -.02, 12); l(-.02, 12, -.12, 27); l(-.36, 12, -.12, 24); l(-.02, 12, .24, 26); l(-.12, 24, .24, 26); l(.24, 31, .36, 12, mul(c, .8)); l(.24, 31, .16, 34, 0x30333a, 1); l(-.2, 29, -.05, 29, 0x4a2f1f, 2); l(-.02, 12, .05, 8, 0x59616e, 1);
    if (korb) { obj(); box(x - .12, y + .3, 24, x + .12, y + .5, 33, 0x9a7044, (u, v) => (floor(u / 2) + floor(v / 2)) & 1 ? 0xc49a63 : 0x9a7044); }
  }
  const PLAKAT = o => (u, v, W, H) => { const x = floor(u), y = H - 1 - floor(v), z = o.z.map(([t, oy, c]) => [anWand(t, W, H, oy), c]); if (x < 1 || y < 1 || x > W - 2 || y > H - 2) return mul(o.g, .8); for (const [f, c] of z) if (f(u, v)) return c; return o.bild(x - W / 2 + .5, y - o.my, x, y) || (y > o.fuss ? o.f : o.g); };
  function* steig() {
    const { x0, y0, x1, y1, h } = B;
    info('Haltepunkt Lindmoorer Forst', 'Der kleinste Halt der Strecke. Hier steigen am Tag ein paar Leute um und manchmal ein Dachs.');
    obj(); const p = planks([0xc49a63, 0xb98c55, 0xcda56e, 0xb58a52], 7, 109); top(x0, y0, x1, y1, h, (u, v) => { const r = 108.8 - u; if (r < 11 && r > 3) return floor(u) % 4 < 2 && floor(v) % 4 < 2 ? 0xfff6dc : 0xe2d3ac; return p(u, v); });      // vorn fühlbare Noppen für alle, die mit den Füßen sehen
    sideY(x0, x1, y1, 0, h, (u, v) => v > 8 ? HOLZ : floor(u) % 27 < 4 ? DUNKEL : v < 2 ? 0x2c3a20 : 0x3a2c20); sideX(y0, y1, x1, 0, h, (u, v) => v > 8 ? 0xc08a4a : floor(u) % 32 < 4 ? 0x8a6238 : v < 2 ? 0x2c3a20 : 0x43331f);
    for (let i = 0; i < 26; i++) { const y = y0 + .2 + i * .34; if (hash(i, 8) < .7) Platz.gras(x1 + .08 + hash(i, 1) * .16, y, 4, 5 + hash(i, 2) * 7, hash(i, 3) < .5 ? 0x4f8f35 : 0x6a9f42); if (i < 10 && i > 3) Platz.gras(x0 + i * .33, y1 + .08 + hash(i, 4) * .1, 4, 5 + hash(i, 5) * 6); } Platz.blume(65.62, 14.3, 12, 0xf2c14a, 1); Platz.blume(65.66, 20.6, 10, 0xe8e0f4, 0); Platz.blume(64.7, 22.2, 13, 0x9a6ad0, 2);
    info('Stufe', 'Aus einem einzigen Balken. In der Mitte schon ein bisschen ausgetreten, dabei ist sie erst sechs Jahre alt.'); obj(); box(61.35, 17.3, 0, 62, 18.85, 6, planks([0xcda56e, 0xc09258], 10, 200), 0xa87840, 0x9a6c3a); obj(); box(62.05, 22, 0, 63.25, 22.6, 6, planks([0xcda56e, 0xc09258], 10, 200), 0xa87840, 0x9a6c3a);
    Weg.hoehen.push([x0, y0, x1 + .1, y1, h, 0], [x1 + .1, 17.2, 66.6, 18.8, h, 0], [61.35, 17.3, 62, 18.85, 6, 0], [62.05, 22, 63.25, 22.6, 6, 0]);
    block(61.85, y0, 62, 17.3); block(61.85, 18.85, 62, y1); block(x0, 12.85, 65.6, 13); block(x1, y0, 65.65, 17.3); block(x1, 18.7, 65.65, y1); block(63.25, y1, 65.65, 22.15); block(66.15, 17.2, 66.65, 18.8);      // Kanten: rauf und runter nur über Stufen und Tür
    yield;
    /* Wetterschutz: steht hinten auf drei Stützen und kragt über die Bank, vorn ist er offen */
    info('Unterstand', 'Drei Stützen, ein Dach, keine Tür. Bei Regen rückt man zusammen, und meistens kommt dabei ein Gespräch heraus.');
    obj(); sideX(13.3, 17.1, 62.16, h + 4, h + 58, (u, v, W, H) => { const q = v % 9; return q < 2.4 ? -1 : q < 3.4 ? 0x9a6c3a : q > 8 ? 0xe0b57a : hash(floor(u / 11), floor(v / 9)) < .14 ? 0xb88850 : 0xcb9c60; }, 3, .8);
    for (const y of [13.25, 15.2, 17.12]) { obj(); box(62.06, y - .07, h, 62.2, y + .07, 118, HELL, mul(HOLZ, 1.05), HELL); Platz.balken([62.2, y, 88], [63.2, y, 117], HOLZ, 3); }
    const f = anWand('LINDMOORER FORST', 144, 15, 2.5, 2, -1); obj(); box(61.8, 12.95, 114, 63.5, 17.45, 121, 0x5c7f3a, 0x8a6238, 0x8a6238);
    info('Lindmoorer Forst', 'Die Buchstaben hat Jorin gesägt, das zweite R hängt ein bisschen tiefer. Sagt er. Sonst sieht es keiner.');
    obj(); box(63.5, 12.95, 112, 63.56, 17.45, 127, 0x3f7d5c, 0x234f39, (u, v, W, H) => f(u, v) ? CREME : u < 1 || v < 1 || u > W - 1 || v > H - 1 ? 0x4b8a68 : GRUEN);
    info('Gründach', 'Oben Gras, dazwischen Solar. Auf dem Dach nistet seit Mai eine Bachstelze, sie hat als Einzige einen festen Fahrplan.');
    obj(); top(61.8, 12.95, 63.5, 17.45, 122, (u, v) => { const n = noise(u / 9 + 3, v / 9) + hash(u | 0, v | 0) * .3; return n > .85 ? 0x86ad4a : n > .5 ? 0x6b9440 : 0x557d36; }); sideY(61.8, 63.5, 17.45, 121, 124, u => hash(u | 0) < .5 ? 0x5a7f38 : 0x476a2e);
    for (let i = 0; i < 34; i++) { const x = 61.95 + hash(i, 21) * 1.45, y = 13.1 + hash(i, 22) * 4.2; if (x > 62.05 && x < 63.1 && (y > 13.35 && y < 15 || y > 15.35 && y < 17.05)) continue; const s = Orte.scr(x, y, 123); obj(NOLINE); for (let q = 0; q < 4; q++) for (let k = 0; k < 4 + hash(i, q) * 5; k++) put(s[0] - Orte.OX + q * 2 - 3 + round((q - 1.5) * k / 8), s[1] - Orte.OY - k, s[2] + k + 2, mul(hash(i, q, 3) < .5 ? 0x6f9f42 : 0x9ab552, .6 + k * .08), 9); if (hash(i, 9) < .4) { put(s[0] - Orte.OX, s[1] - Orte.OY - 7, s[2] + 12, [0xf7d14a, 0xf4f0ff, 0xd87aa8][i % 3], 9); put(s[0] - Orte.OX + 1, s[1] - Orte.OY - 7, s[2] + 12, 0xfff2c0, 9); } }
    for (const y of [13.4, 15.4]) { obj(); const zf = 126, kx = -13; slope(62.1, y, 63.05, y + 1.55, zf - kx * 63.05, kx, 0, (u, v, W, H) => u < 1 || v < 1 || u > W - 1 || v > H - 1 ? 0xb9c4cc : floor(u) % 10 < 1 || floor(v) % 12 < 1 ? 0x4a6a9a : (u + v) % 31 < 3 ? 0x4b74b8 : 0x223f74); sideX(y, y + 1.55, 63.05, 123, 126, 0x7d8892); sideY(62.1, 63.05, y + 1.55, 122, 139, (u, v, W) => v < (W - u) / 32 * 13 + 4 && v > (W - u) / 32 * 13 + 2 ? 0x9aa6b0 : u < 2 && v < 15 ? 0x7d8892 : -1); }
    info('Unterstand', 'Drei Stützen, ein Dach, keine Tür. Bei Regen rückt man zusammen, und meistens kommt dabei ein Gespräch heraus.'); obj(NOLINE | GLOW, 'laterne'); sideX(13.7, 16.8, 63.4, 110, 112, 0xffe7ae, 9, 1); halo(63.3, 15.2, 108, 54, 0xffc06a, .3, 'laterne'); light(63.2, 15.2, 78, 3.9, 0xffbe70, .8, 'laterne');
    info('Wartebank', 'Drei Plätze. Emil sitzt immer in der Mitte, dann ist links und rechts noch jemand möglich.');
    obj(); for (const y of [14.2, 15.5, 16.85]) { box(62.5, y, h, 62.62, y + .12, h + 14, DUNKEL); box(63.08, y, h, 63.2, y + .12, h + 14, DUNKEL); } box(62.4, 14.05, h + 14, 63.3, 17.1, h + 18, (u, v) => { const q = floor(u) % 7; return q < 1 ? 0x8a6238 : hash(floor(u / 7), floor(v / 26)) < .3 ? 0xd9aa6c : 0xcf9c5c; }, 0xa86e3c, 0xb67c46); obj(); for (const z of [28, 38]) box(62.34, 14.05, h + z, 62.44, 17.1, h + z + 6, 0xdcae72, 0xa86e3c, 0xc9965a); block(62.05, 13.95, 63.25, 17.15);
    info('Parkscheibe', 'Hat Emil 2039 an die Stütze geschraubt. Sie steht auf Viertel nach zehn, und noch nie ist jemand aufgeschrieben worden.'); obj(); sideX(17.0, 17.36, 62.24, 58, 72, (u, v, W, H) => { const r = Math.hypot(u - W / 2, v - 5); return u < 1 || v < 1 || u > W - 1 || v > H - 1 ? 0xf4f6fa : r < 3.4 ? (r < 1 ? 0x2a4a9a : 0xf8f8f4) : v > 9 && v < 12 && abs(u - W / 2) < 2.4 ? 0xffffff : 0x2f62b8; }, 9, 1);
    yield;
    /* Paketfächer */
    info('Paketfächer', 'Neun Klappen. Die KIs machen untereinander aus, was wo hineinkommt. Fach sieben klemmt, dort liegt seit Juni ein Glas Gurken für niemanden.');
    const fach = [0xe0a34a, 0x3f8f86, 0xe9dcc0, 0x3f8f86, 0xe9dcc0, 0xd9694a, 0xe9dcc0, 0xe0a34a, 0x3f8f86]; obj(); box(62.95, 12.98, h, 64.75, 13.28, h + 62, 0x9fb2ac, (u, v, W, H) => { const a = (u - 2) / ((W - 4) / 3), b = (v - 5) / ((H - 8) / 3); if (a < 0 || b < 0 || a >= 3 || b >= 3) return v < 5 ? 0x4a5a5a : 0x6f8a86; const i = floor(a) + (2 - floor(b)) * 3, p = (a % 1) * (W - 4) / 3, q = (b % 1) * (H - 8) / 3; return p < 1 || q < 1 ? 0x33443f : q > 16.5 ? mul(fach[i], 1.14) : p > 12 && p < 15 && q > 7 && q < 10 ? 0x3a4448 : i === 6 && p + q > 25 ? mul(fach[i], .55) : fach[i]; }, 0x55706c);
    obj(NOLINE | GLOW, 'technik'); for (let i = 0; i < 9; i++) { const x = 63.13 + (i % 3) * .565, z = h + 21 + (2 - (i / 3 | 0)) * 18; const S = x + 13.29; for (let k = 0; k < 2; k++) put(floor((x - 13.29) * 32) + k, floor(S * 16 - z), round(48 * S + z) + 3, i === 6 ? 0xff7a5a : i === 1 || i === 5 ? 0xffd860 : 0x7af0b0, 9); }
    info('Landefleck für Paketdrohnen', 'Ein Filzkreis, damit es nachts nicht klappert.'); obj(); lathe(63.85, 13.13, h + 62, 2, .2, 0xd0643f, (dx, dy) => { const q = Math.hypot(dx, dy); return q > .7 ? 0xd0643f : q > .45 ? 0xfff2d8 : 0xd0643f; }); block(62.9, 12.95, 64.8, 13.3);
    info('Lavendelkübel', 'Der alte Entwerter-Kasten der Strecke. Seit nichts mehr entwertet wird, wächst etwas darin.'); obj(); box(64.85, 13.08, h, 65.25, 13.46, h + 14, 0x4a3524, 0xe0862f, 0xe0862f); for (let i = 0; i < 13; i++) { const x = 64.9 + hash(i, 31) * .3, y = 13.12 + hash(i, 32) * .3, l = 14 + hash(i, 33) * 9; obj(NOLINE); line(x, y, h + 13, x + (hash(i, 34) - .5) * .22, y, h + 13 + l, t => t > .55 ? (hash(i, t * 20 | 0) < .5 ? 0x8f6fd0 : 0xb79aea) : 0x5f8a56, 0, t => 1, 9); } block(64.85, 13.05, 65.25, 13.45);
    /* Abfahrtstafel: Gehäuse. Die Anzeige selbst malt tafel() */
    info('Abfahrtstafel', T => { const n = naechste(T); return 'Hier spricht Sieben. ' + (n ? n.da ? 'Die Kapsel steht da, und sie hat es nicht eilig.' : 'Die nächste Kapsel hält um ' + n.uhr + ' Uhr, Richtung ' + n.ziel + '.' : 'Heute kommt keine Kapsel mehr. Die erste morgen früh wartet, bis jemand wach ist.'); });
    obj(); for (const y of [19.16, 20.8]) { box(62.08, y - .05, h, 62.2, y + .05, 52, STAHL, 0x7d8892, 0xaab4bc); } obj(); box(62.04, 19.0, 50, 62.24, 20.95, 112, 0x3f7d5c, 0x234f39, (u, v, W, H) => u < 2 || v < 2 || u >= W - 2 || v >= H - 2 ? (v >= H - 2 ? 0x4b8a68 : GRUEN) : NACHTBLAU); obj(); box(61.96, 18.92, 112, 62.42, 21.03, 115, 0x7a9f48, 0x8a6238, 0xb58548); obj(); lathe(62.15, 19.98, 115, 5, t => .1 * (1 - t * .4), 0xe9dcc0, 0xfff6dc); halo(62.4, 19.98, 82, 34, 0x7fe8c8, .16, 'laterne'); light(62.7, 19.98, 70, 1.7, 0x7fd8c0, .4, 'laterne'); block(62, 18.95, 62.35, 21);
    yield;
    /* Laterne vorn am Eck */
    info('Bahnsteiglaterne', 'Sie wird heller, sobald jemand auf den Bahnsteig tritt. Die Fledermäuse haben sie als Restaurant eingetragen.');
    const lx = 65.12, ly = 21.72; obj(); box(lx - .06, ly - .06, h, lx + .06, ly + .06, 112, HELL, HOLZ, mul(HELL, .95)); obj(); box(lx - .05, ly - .5, 108, lx + .05, ly + .04, 112, HELL, HOLZ); obj(); lathe(lx, ly - .42, 101, 6, t => .15 * (1 - t) + .02, EISEN); obj(NOLINE | GLOW, 'laterne'); lathe(lx, ly - .42, 88, 13, t => .1 + sin(t * 3.1) * .025, (dx, t) => t > .3 && t < .7 && abs(dx) < .3 ? 0xfffbe0 : 0xffdf90, 0xffe9ad); obj(); lathe(lx, ly - .42, 85, 3, .12, EISEN); halo(lx, ly - .42, 95, 46, 0xffc06a, .46, 'laterne'); light(lx - .2, ly - .4, 62, 4.3, 0xffb85c, .9, 'laterne'); block(lx - .1, ly - .1, lx + .1, ly + .1);
    /* Plakatwand: zwei Lager, eine Wand */
    info('Plakatwand', 'Am 4. Oktober stimmt das Land ab, ob KIs wie Hain in den Gemeinderäten eine beratende Stimme bekommen. Hanne hat beide Plakate selbst angeklebt, gleich hoch, mit der Wasserwaage.');
    const px = 58.5, py = 19.5; obj(); for (const x of [px, px + 2.06]) box(x, py - .06, 0, x + .1, py + .06, 86, HELL, HOLZ, HELL); obj(); box(px + .1, py - .05, 16, px + 2.06, py + .04, 82, HELL, vplank(0xb98c55, 9), HOLZ); obj(); box(px - .1, py - .16, 86, px + 2.26, py + .18, 89, 0x7a9f48, 0x8a6238, 0x8a6238);
    const kopf = anWand('ZWEITE STIMME', 62, 9, 2); obj(); sideY(px + .11, px + 2.05, py + .05, 71, 80, (u, v) => kopf(u, v) ? CREME : 0x5a3f2a, 2, 1);
    info('Plakat: Ja', '„Hain kennt jeden Kanaldeckel und hat noch nie jemanden unterbrochen. Lasst ihn wenigstens mitreden.“'); obj(); sideY(px + .16, px + 1.03, py + .06, 20, 68, PLAKAT({ g: 0x2f8f88, f: 0x1d5650, my: 19, fuss: 35, z: [['EINE', 3, 0xfff4d8], ['MEHR', 29, 0xfff4d8], ['JA', 39, 0xffe08a]], bild: (x, y) => { const r = Math.hypot(x / 9, y / 6.4); return r < 1 ? (y > -1.5 && y < .5 && [-4, 0, 4].some(q => abs(x - q) < 1.2) ? 0x2f8f88 : 0xfff4d8) : y > 4 && y < 9 && x > -6 && x < -5 + (9 - y) ? 0xfff4d8 : 0; } }), 9, 1);
    info('Plakat: Nein', '„Wer mitreden will, muss auch dafür geradestehen können. Eine KI kann man nicht abwählen und nicht beim Bäcker zur Rede stellen.“'); obj(); sideY(px + 1.12, px + 1.99, py + .06, 20, 68, PLAKAT({ g: 0xf6e8c8, f: 0x8a2f24, my: 20, fuss: 35, z: [['SELBST', 3, 0x8a2f24], ['REDEN', 29, 0x8a2f24], ['NEIN', 39, 0xffe08a]], bild: (x, y) => { const a = abs(x); return y > -9 && y < -2 && a < 4.2 && Math.hypot(x, (y + 5.4) * 1.1) < 4 ? (y > -4.6 && y < -3.4 && a < 1.6 ? 0x8a2f24 : 0xd98a5a) : y >= -1 && y < 7 && a < 3 + (y + 1) * .75 && a < 7.5 ? 0xc9442f : 0; } }), 9, 1); info(null); block(px, py - .1, px + 2.16, py + .1); Platz.gras(px + .1, py + .1, 6, 9); Platz.gras(px + 2.1, py + .12, 6, 10); Platz.gras(px + 1, py + .12, 5, 6);
    yield;
    /* Räder */
    info('Fahrradständer', 'Drei Räder, zwei Schlösser, ein Diebstahl seit 2036. Das Rad kam am nächsten Tag geputzt zurück.'); obj(); for (const x of [59.45, 60.05, 60.65, 61.2]) { Platz.balken([x, 15.95, 0], [x, 15.95, 15], STAHL, 2); Platz.balken([x, 16.25, 0], [x, 16.25, 15], STAHL, 2); Platz.balken([x, 15.95, 15], [x, 16.25, 15], 0xaab4bc, 2); } velo(59.75, 15.9, 0xd0483a); velo(60.35, 15.82, 0x3f9a8a, 1); velo(60.95, 15.94, 0xe8b23a); block(59.3, 15.2, 61.3, 16.6); info(null);
  }

  /* ---------- Nebelfänger ---------- */
  const NETZ = [[50.5, 6.6], [51.75, 5.2], [53.0, 3.8]], NL = 2.4, NU = 27, NO = 112, ZX = 53.4, ZY = 6.9;
  const LITER = [38, 21, 214, 46, 19, 12, 132];           // Ernte des Morgens, passend zum Nebel des Tages
  function nebelbau() {
    const text = T => 'Ein Netz, so fein, dass der Nebel nicht merkt, dass er hängen bleibt. ' + (T.min < 600 ? 'Es tropft noch, bisher ' + round(LITER[T.tag] * klemm((T.min - 270) / 330)) + ' Liter.' : 'Heute früh waren es ' + LITER[T.tag] + ' Liter.');
    for (const [x, y] of [...NETZ].reverse()) {
      info('Nebelfänger', text); for (const a of [x, x + NL]) { Platz.stein(a, y, 0, .13, 0xa9a596, .5); obj(); lathe(a, y, 2, 118, t => .055 - t * .015, (dx, t) => hash(floor(dx * 3), floor(t * 14)) < .16 ? mul(HELL, .85) : HELL); } obj(); box(x, y - .03, NO + 2, x + NL, y + .03, NO + 5, 0xe0b67c, HOLZ, HOLZ); obj(NOLINE); line(x, y, 116, x - .75, y - .5, 1, 0xd9d2bc); line(x + NL, y, 116, x + NL + .75, y + .45, 1, 0xd9d2bc);
      obj(); for (let u = 0; u <= 1; u += 1 / 160) { const X = x + .05 + (NL - .1) * u, z = 24 - u * 4; for (const [dy, j, c] of [[-.07, 0, 0x7d8892], [0, -2, 0xa9dcea], [.07, 0, 0xc3ccd2], [.07, -1, 0xaab4bc], [.07, -2, 0x8b97a3], [.07, -3, 0x6f7a86]]) { const S = X + y + dy; put(floor((X - y - dy) * 32), floor(S * 16 - z - j), round(48 * S + z + j), c, 9); } }      // Rinne mit Gefälle nach rechts
      if (y < 6) { obj(); lathe(x + NL + .02, y + .02, 0, 21, .05, STAHL, 0x59646f); } block(x - .1, y - .12, x + NL + .1, y + .12); for (let i = 0; i < 6; i++) Platz.gras(x + .15 + i * .42, y + .12 + hash(i, x) * .2, 5, 7 + hash(i, y) * 8, 0x3f8a3a);      // unter den Netzen wächst es am besten
    }
    info('Zisterne', T => 'Fasst zweitausend Liter. Heute ' + LITER[T.tag] + ' aus der Luft, abgeholt von Ennos Herde, einem Reh und Tildes Gießkanne.'); obj(); lathe(ZX, ZY, 0, 20, t => .42 + .015 * sin(t * 18), (dx, t) => floor(t * 3.99) !== floor(t * 3.99 + .22) ? 0x59646f : floor((dx + 1) * 7) & 1 ? 0xb5834a : 0xc8975c, (dx, dy) => { const q = Math.hypot(dx, dy); return q > .84 ? 0x8a6238 : q > .76 ? 0x35506a : dy < -.2 ? 0x5fa3b8 : 0x7cc0cc; });
    obj(); box(ZX + .1, ZY + .4, 7, ZX + .17, ZY + .52, 10, 0xe3b04b); lathe(ZX + .13, ZY + .5, 9, 3, .06, 0xb5402f, 0xe05a48); obj(NOLINE); sideY(ZX - .22, ZX - .16, ZY + .43, 3, 17, (u, v) => v < 11 ? 0x7ce0f0 : 0xe8f4f4, 9, 1); Platz.gras(ZX + .3, ZY + .4, 6, 8); Platz.gras(ZX - .4, ZY + .3, 5, 7); block(ZX - .35, ZY - .35, ZX + .35, ZY + .3); info(null);
  }
  const netze = {}, STUFEN = 14;                          // Netzbilder je Bauch und Welle, erst gezeichnet, wenn sie gebraucht werden
  const falte = (u, v, b, w) => sin(PI * u) * (sin(PI * v) * .62 + .5 * v * v) * b + sin(u * 11 + v * 5 - w * PI / 4) * b * .09 * sin(PI * u);
  function netzbild(n, w) {
    const k = n * 8 + w; return netze[k] || (netze[k] = model(130, 150, 30, 118, () => { obj(NOLINE); const b = n / STUFEN * 1.05;
      for (let i = 1; i < 76; i++) for (let j = 0; j < NO - NU; j++) { const m = (i + j) % 4 === 0, q = (i - j + 400) % 4 === 0, rand = j < 2 || j > NO - NU - 3 || i < 3 || i > 73; if (!m && !q && !rand) continue; const u = i / 76, v = 1 - j / (NO - NU), y = falte(u, v, b, w), h = (falte(u + .03, v, b, w) - y) * 5 + (y - falte(u, v - .03, b, w)) * 5, X = u * NL, S = X + y, z = NU + j; put(floor((X - y) * 32), floor(S * 16 - z), round(48 * S + z), rand ? 0xe9e2cc : mul(m && q ? 0xf2fafa : 0xc4dcdc, klemm(.92 - h * 1.5, .46, 1.14)), 9); } }));
  }
  const wind = (T, i) => { const w = T.w.wind; return { n: klemm(2 + w * 11 * (.78 + .16 * sin(T.t * 1.3 + i * 1.7) + .1 * sin(T.t * 2.9 + i)) + .5 * sin(T.t * .8 + i), 0, STUFEN), w: T.t * 2.2 + i }; };      // gleiches Tempo bei jedem Wind, sonst sprängen die Wellen
  NETZ.forEach(([x, y], i) => Ding.neu({ id: 'nebel.netz.' + i, x, y, z: 0, name: 'Nebelfänger', text: T => T.w.nebel > .3 ? 'An jedem Knoten hängt eine Perle. Zusammen sind sie ein Glas Wasser, und gleich das nächste.' : 'Ein Netz, so fein, dass der Nebel nicht merkt, dass er hängen bleibt.', licht: () => Licht.bei(54.6, 7.6, 90), bild: T => { const q = wind(T, i); return netzbild(round(q.n), ((floor(q.w) % 8) + 8) % 8); } }));
  function nebel(T, P) {
    const b = P.blick, o = P.scr(53, 5, 60); if (o[0] < b.x - 150 || o[0] > b.x + b.w + 150 || o[1] < b.y - 130 || o[1] > b.y + b.h + 130) return;
    const nass = max(klemm(T.w.nebel * 1.6), .55 * klemm((600 - T.min) / 90), T.w.regen), tropf = max(nass, .12 * klemm((690 - T.min) / 60)), glitz = klemm((T.min - 600) / 60) * klemm((1080 - T.min) / 90) * (1 - T.w.wolken) + .5 * klemm((T.min - 380) / 60) * klemm((620 - T.min) / 60) * (1 - T.w.wolken), t = T.t, hell = klemm(Licht.T.amb[1] + Licht.T.son[1] * .5, .3, 1);
    NETZ.forEach(([x, y], i) => { const q = wind(T, i), B = q.n / STUFEN * 1.05, pt = (u, v) => { const f = falte(u, v, B, q.w); return P.scr(x + u * NL, y + f, NO - v * (NO - NU)); };
      if (nass > .03) for (let k = 0; k < 70; k++) { if (hash(k, i, 1) > nass * 1.15) continue; const [X, Y, d] = pt(.05 + hash(k, i, 2) * .9, .04 + hash(k, i, 3) * .9), a = .7 + .3 * sin(t * 1.4 + k), h = max(.72, hell); P.dot(X, Y, d + 3, mul(0xffffff, h), a); P.dot(X + 1, Y, d + 3, mul(0xc8ecf6, h), a); P.dot(X, Y + 1, d + 3, mul(0x8ec4da, h), a); P.dot(X + 1, Y + 1, d + 3, mul(0x6ea8c4, h), a); }
      if (glitz > .03) for (let k = 0; k < 26; k++) { const s = sin(t * (.9 + hash(k, i, 5)) + hash(k, i, 6) * 6.3); if (s < .82) continue; const a = (s - .82) / .18 * glitz, [X, Y, d] = pt(.05 + hash(k, i, 7) * .9, .04 + hash(k, i, 8) * .9); P.dot(X, Y, d + 3, 0xffffff, a); if (a > .45) for (const [m, n] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) P.add(X + m, Y + n, 0xfff2c0, a * .5, d + 3); }
      for (let k = 0; k < 9; k++) { if (hash(k, i, 11) > tropf) continue; const p = (t / (3.4 + hash(k, i, 12) * 2) + hash(k, i, 13)) % 1, u = .06 + hash(k, i, 14) * .88; if (p < .82) { const [X, Y, d] = pt(u, .25 + .75 * (p / .82) ** 1.6); P.dot(X, Y, d + 4, mul(0xe8fbff, hell), .9); P.dot(X, Y - 1, d + 4, mul(0xbfe4ee, hell), .5); } else { const f = (p - .82) / .18, [X, Y, d] = P.scr(x + u * NL, y, NU - 4 * f * f); P.dot(X, Y, d + 4, mul(0xe8fbff, hell), .9); } } });      // rinnt am Netz herab und fällt in die Rinne
    if (tropf > .05) for (let k = 0; k < 3; k++) { if (k / 3 > tropf) continue; const p = (t * .8 + k * .37) % 1, [X, Y, d] = P.scr(50.5 + NL - .02, 6.68, 20 - 5 * p * p); P.dot(X, Y, d + 6, 0xdff8ff, .9 * hell); }      // Überlauf in die Zisterne
    const p = (t * .8) % 1, [X, Y, d] = P.scr(ZX - .1, ZY - .05, 20); if (tropf > .05) for (let a = 0; a < 6.28; a += .5) P.dot(X + cos(a) * p * 9, Y + sin(a) * p * 4, d + 4, 0xe8fbff, (1 - p) * .5 * hell);
  }

  /* ---------- Fahrplan ---------- */
  const V = 5.4, TB = 4.2, OBEN = 2.4, UNTEN = 50.5;      // Reisetempo in Kacheln je Sekunde, Bremsdauer, Ränder außerhalb des Bildes
  const strecke = u => u < TB ? V * TB * ((u / TB) ** 3 - (u / TB) ** 4 / 2) : V * (u - TB / 2), dauer = s => s / V + TB / 2;      // weich angefahren; rückwärts gelesen ist es das Bremsen
  const HIN = d => dauer(d > 0 ? TUER - OBEN : UNTEN - TUER), WEG = d => dauer(d > 0 ? UNTEN - TUER : TUER - OBEN);
  const SITZE = [[-.375, -1.1875, 1], [.375, -1.25, 1], [-.375, 1.125, 3], [.375, 1.0625, 3], [.375, 0, 0], [-.25, -.625, 0]], FENSTERPLATZ = [1, 0, 3, 2, 4, 5];
  let plan = {};
  function fahrten(d) {
    if (plan.tag === d && Buch.bahn(plan.wer, d) === plan.bahn) return plan.l;
    const ev = []; let wer = Buch.folge[0]; for (const id of Buch.folge) { const f = Buch.figuren[id]; if (f.art === 'stimme' || f.flug) continue; const b = Buch.bahn(id, d); for (let i = 0; i < b.length; i++) { const s = b[i]; if (s.typ !== 'tun' || !s.ort || s.ort.name !== 'rand.rechts') continue; if (s.t0 > .5) { ev.push({ t: s.t0, id, ein: 1, item: s.opt.traegt }); wer = id; } if (b[i + 1]) { ev.push({ t: b[i + 1].t0, id, ein: 0, item: b[i + 1].opt.traegt }); wer = id; } } }
    ev.sort((a, b) => a.t - b.t); const l = []; let g = null; for (const e of ev) { if (g && e.t - g.e[g.e.length - 1].t < 24) g.e.push(e); else l.push(g = { e: [e] }); }      // was nah beieinander liegt, wird ein Halt
    l.forEach((r, i) => { r.halt = 1; r.d = hash(d, i, 41) < .6 ? 1 : -1; r.ts = r.e[0].t - 3.8; r.td = r.e[r.e.length - 1].t + 3.2; r.a = r.ts - HIN(r.d); r.b = r.td + WEG(r.d); r.gaeste = []; for (const e of r.e) { const g = r.gaeste.find(q => q.id === e.id && q.bis > 1e5); if (e.ein) r.gaeste.push({ id: e.id, von: e.t, bis: 1e6, item: e.item }); else if (g) g.bis = e.t; else r.gaeste.push({ id: e.id, von: -1e6, bis: e.t, item: e.item }); } });
    // Dazwischen Kapseln ohne Bekannte: manche halten kurz, manche rauschen durch. Im Sturm am Samstag ruht der Betrieb
    for (let k = 0; k < 21; k++) { const h = hash(d, k, 42), t = 16 + k * 42 + h * 20, m = Buch.uhr(t), r = { halt: hash(d, k, 43) < .6 ? 1 : 0, d: hash(d, k, 44) < .5 ? 1 : -1, gaeste: [] }; if (m > 1385 || d === 5 && m > 1008 && m < 1365) continue; if (r.halt) { r.ts = t; r.td = t + 5 + hash(d, k, 45) * 4; r.a = r.ts - HIN(r.d); r.b = r.td + WEG(r.d); } else { r.a = t; r.b = t + (UNTEN - OBEN) / V; } if (r.a < 0 || r.b > Buch.DAUER || l.some(q => r.a < q.b + 3 && q.a - 3 < r.b)) continue; l.push(r); }
    l.sort((a, b) => a.a - b.a); l.forEach((r, i) => { const m = Buch.uhr(max(0, r.a)), n = floor(hash(d, i, 46) * (m < 390 || m > 1290 ? 1.6 : 3.6)); r.ziel = r.d > 0 ? 'MOORBACH' : hash(d, i, 47) < .7 ? 'JENA' : 'LEIPZIG'; const f0 = floor(hash(d, i, 48) * FREMDE.length); for (let k = 0; k < n; k++) r.gaeste.push({ fremd: (f0 + k * 3) % FREMDE.length, von: -1e6, bis: 1e6 });
      const frei = FENSTERPLATZ.map(() => -1e7); r.gaeste.sort((a, b) => (a.fremd === undefined ? 0 : 1) - (b.fremd === undefined ? 0 : 1) || a.von - b.von); r.gaeste = r.gaeste.filter(g => { const s = frei.findIndex(e => e <= g.von); if (s < 0) return false; frei[s] = g.bis + 1; g.sitz = FENSTERPLATZ[s]; return true; }); });
    plan = { tag: d, wer, bahn: Buch.bahn(wer, d), l }; return l;
  }
  let merk = {};
  function lage(T) {                                      // Wo ist die Kapsel? y in Kacheln, z Höhe über der Schiene am Bahnsteig, tuer 0 bis 1
    if (merk.t === T.t && merk.tag === T.tag) return merk.k; const t = T.t, r = fahrten(T.tag).find(r => t >= r.a && t <= r.b); let k = null;
    if (r) { let y, still = 0, v = V; if (!r.halt) y = r.d > 0 ? OBEN + V * (t - r.a) : UNTEN - V * (t - r.a); else if (t < r.ts) { y = TUER - r.d * strecke(r.ts - t); v = (strecke(r.ts - t + .05) - strecke(r.ts - t)) * 20; } else if (t > r.td) { y = TUER + r.d * strecke(t - r.td); v = (strecke(t - r.td + .05) - strecke(t - r.td)) * 20; } else { const u = t - r.ts; still = 1; v = 0; y = TUER + r.d * .07 * exp(-2.2 * u) * sin(u * 5.2); }
      const nach = r.halt && t > r.ts ? 2.4 * exp(-1.9 * (t - r.ts)) * sin((t - r.ts) * 7) : 0; y = round(y * 32) / 32; k = { r, y, v, still, d: r.d, z: sz(y) - TIEF + .7 * sin(t * 1.9) + nach + .5 * sin(t * 5.3) * v / V, tuer: r.halt ? weich((t - r.ts - .5) / 1) * (1 - weich((t - r.td + 1.4) / 1)) : 0 }; }
    merk = { t: T.t, tag: T.tag, k }; return k;
  }
  function naechste(T) { const l = fahrten(T.tag), r = l.find(r => r.halt && r.td - .5 > T.t); if (!r) return null; const m = Buch.uhr(r.ts); return { r, da: r.ts <= T.t, min: max(1, ceil((r.ts - T.t) / Buch.DAUER * (Buch.BIS - Buch.VON))), uhr: Buch.uhrzeit(max(0, r.ts)), ziel: r.ziel[0] + r.ziel.slice(1).toLowerCase() }; }

  /* ---------- Die Kapsel ----------
     Ein Ei mit flachen Seiten. Je Bildpunkt wird der Blickstrahl mit der Hülle geschnitten: Der vordere Treffer ergibt Rumpf, Fenster und Dach, der hintere die Innenwand.
     Glas ist kein Teil der Bilder, es wird am Ende halb durchscheinend über alles gelegt, was dahinter sitzt. */
  const AX = .8, AY = 1.86, ZM = 59, AZ = 50, BODEN = 12, SIMS = 41, STURZ = 91;
  const form = (x, y, z) => abs(x / AX) ** 2.7 + abs(y / AY) ** 3 + abs((z - ZM) / AZ) ** 2.9;
  // Die Hülle ist nach außen gewölbt: erst den innersten Punkt des Strahls suchen, dann halbieren, bis der Rand gefunden ist. Jeder Strahl nur einmal
  const strahlen = [new Map(), new Map()]; function treffer(sx, sy, vorn) { const m = strahlen[vorn], k = sy * 256 + sx; let q = m.get(k); if (q === undefined) m.set(k, q = suche(sx, sy, vorn)); return q; }
  function suche(sx, sy, vorn) {
    const D = (sx + .5) / 32, bei = i => { const z = vorn ? 110 - i * .25 : 8 + i * .25, S = (sy + .5 + z) / 16; return form((S + D) / 2, (S - D) / 2, z); }; let a = 0, b = 400; while (b - a > 2) { const u = a + ((b - a) / 3 | 0), v = b - ((b - a) / 3 | 0); if (bei(u) <= bei(v)) b = v; else a = u; if (b - a < 3) break; }
    let i = a; for (let n = a + 1; n <= b; n++) if (bei(n) < bei(i)) i = n; if (bei(i) > 1) return null; let raus = -1; while (i - raus > 1) { const n = raus + i >> 1; if (bei(n) <= 1) i = n; else raus = n; }
    const z = vorn ? 110 - i * .25 : 8 + i * .25, S = (sy + .5 + z) / 16, x = (S + D) / 2, y = (S - D) / 2; let nx = Math.sign(x) * 2.7 * abs(x / AX) ** 1.7 / AX, ny = Math.sign(y) * 3 * abs(y / AY) ** 2 / AY, nz = Math.sign(z - ZM) * 2.9 * abs((z - ZM) / AZ) ** 1.9 / AZ * 39; const l = Math.hypot(nx, ny, nz) || 1; return { x, y, z, nx: nx / l, ny: ny / l, nz: nz / l, d: round(48 * S + z) };
  }
  const glanz = q => floor(klemm(.62 * abs(q.nx) + .84 * abs(q.ny) + (q.nz > 0 ? 1.1 * q.nz : .25 * q.nz), .4, 1.04) * 12 + .5) / 12;
  // Rahmen zwischen den Scheiben: seitlich neben der Tür und vor den Rundungen
  const rahmen = q => { const a = abs(q.y), b = abs(q.x); return a > 1.3 && a < 1.38 && b > .6 || a < 1.3 && abs(a - .5) < .035 || q.z < SIMS || q.z > STURZ; };
  let glas = null, rumpf = null; const umriss = new Uint8Array(180 * 184); const kabinen = [];
  const jedes = fn => { for (let sy = -150; sy < 34; sy++) for (let sx = -90; sx < 90; sx++) fn(sx, sy); };
  function bauKapsel() {
    const name = wort('SIEBEN'), zahl = wort('7', 2), sonne = (x, y) => abs(x) < .4 && abs(y) < 1.12; glas = [];
    rumpf = model(190, 200, 95, 158, () => { obj(); jedes((sx, sy) => { const q = treffer(sx, sy, 1); if (!q) return; umriss[(sy + 150) * 180 + sx + 90] = 1; const k = glanz(q), { x, y, z } = q;
      if (!rahmen(q)) { const sp = (sx * .5 + sy + 400) % 46, a = sp < 7 ? .3 : sp > 10 && sp < 12 ? .24 : z > 85 ? .2 : .09; glas.push(sx, sy, q.d, sp < 12 ? 0xffffff : 0xcdf0e6, a); return; }
      let c; if (z > STURZ) { c = z < STURZ + 2.5 ? 0x3f8a64 : LACK; if (z > 100 && sonne(x, y)) c = abs(abs(x) - .4) < .03 || abs(abs(y) - 1.12) < .03 ? 0xb9c4cc : floor((y + 2) * 32) % 9 < 1 || floor((x + 2) * 32) % 9 < 1 ? 0x4a6a9a : 0x223f74; }
      else if (z >= SIMS) c = CREME; else if (z > SIMS - 3) c = CREME; else if (z < 17) c = 0x3a444c; else { c = GRUEN; if (z < 21) c = 0x24543c; const i = sx - 12, m = sx + 8, n = sy + .5 + m * .5 + 2, r = Math.hypot(m, n);      // Name und Nummer liegen in Bildpunkten auf dem Rumpf, sonst verzerrt sie die Wölbung
        if (name.zeig(i, floor(sy + 20 + (i - 11 - name.heb(i) * 2) * .5))) { put(sx, sy, q.d, CREME, 4); return; } if (r < 8.4 && x > .4) { put(sx, sy, q.d, r > 7.4 ? 0x24543c : zahl.zeig(sx + 11, sy + 6) ? GRUEN : CREME, 4); return; } }
      put(sx, sy, q.d, mul(c, k * (z > STURZ && q.nz > .55 && q.nz < .72 ? 1.12 : 1)), z > STURZ ? 5 : 4); }); });
    for (let i = 0; i < glas.length; i += 5) { const q = (glas[i + 1] + 150) * 180 + glas[i] + 90; if (!(umriss[q - 1] && umriss[q + 1] && umriss[q - 180] && umriss[q + 180])) { glas[i + 3] = 0x20382f; glas[i + 4] = .8; } }      // dunkler Rand, wo das Glas selbst der Umriss ist
    for (let n = 0; n <= 10; n++) kabinen.push(model(190, 200, 95, 158, () => { const o = n / 10 * .43; obj(); jedes((sx, sy) => { const q = treffer(sx, sy, 0), v = q && treffer(sx, sy, 1); if (!q) return; const { x, y, z } = q; if (z < BODEN) { const S = (sy + .5 + BODEN) / 16, D = (sx + .5) / 32, a = (S + D) / 2, b = (S - D) / 2; if (form(a, b, BODEN) > 1) return; put(sx, sy, round(48 * S + BODEN) + (a > -.2 ? 26 : 0), floor((b + 3) * 32) % 8 < 1 ? 0x8a6238 : 0xc79a5e, 1); return; }
        if (z > STURZ) { put(sx, sy, q.d, abs(x + .1) < .12 && abs(y) < 1.3 ? 0xfff4cc : 0xe6dcc4, abs(x + .1) < .12 && abs(y) < 1.3 ? PX.LIT : 4); return; }
        const seite = x < -.55, tuer = seite && abs(y) < .46; if (seite) { const a = y < 0 ? y + o : y - o; if (tuer && abs(y) < o) return;      // offen: nichts malen, dahinter liegt der Bahnsteig
          if (y < 0 ? a > -.46 && a <= 0 : a < .46 && a >= 0) { const e = abs(a); if (e < .04 || e > .4 || z < 40 || z > 80) { put(sx, sy, q.d + 2, e < .02 ? 0x5a6a66 : mul(CREME, .9), 3); return; } if (!tuer) return; return; } }
        if (abs(abs(y) - .5) < .04 && seite || abs(abs(y) - 1.34) < .04) { put(sx, sy, q.d, 0xd8ccb0, 4); return; } if (z < SIMS) { put(sx, sy, q.d, z > SIMS - 2 ? 0xf0e4c8 : floor((x - y + 9) * 16) % 6 < 1 ? 0xa87c4c : 0xc99c62, 4); } }); 
      const sitz = (y0, y1, l) => { obj(); box(-.5, y0, SIMS - 9, .5, y1, SIMS - 6, (u, v) => floor(u) % 16 < 1 ? 0x35604a : 0x5f9a72, 0x4a7a5c, 0x4a7a5c); obj(); l < 0 ? box(-.46, y0 - .02, SIMS - 6, .46, y0 + .07, SIMS + 12, 0x7ab58a, 0x5f9a72) : box(-.46, y1 - .07, SIMS - 6, .46, y1 + .02, SIMS + 10, 0x7ab58a, 0x5f9a72); }; sitz(-1.42, -1.0, -1); sitz(.96, 1.36, 1);
      obj(NOLINE); for (const y of [-.52, .52]) line(-.6, y, BODEN, -.6, y, 90, 0xe3b04b, 0, 2, 9, 4); }));
  }
  // Rucksäcke und Schuhe sollen nicht aus der Kapsel ragen: Bild auf ihren Umriss beschneiden; auf den Plätzen gemerkt
  function drin(s, x, y, fest) {
    const ox = round((x - y) * 32), oy = round((x + y) * 16) - BODEN + 2, k = ox + ',' + oy, m = s.inKapsel || (s.inKapsel = {}); if (m[k]) return m[k];
    const col = s.col.slice(); for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const X = i - s.ax + ox + 90, Y = j - s.ay + oy + 150; if (X < 0 || Y < 0 || X >= 180 || Y >= 184 || !umriss[Y * 180 + X]) col[j * s.w + i] = -1; }
    const r = Object.assign({}, s, { col, v0: null, v1: null, inKapsel: null }); if (fest) m[k] = r; return r;
  }
  const FREMDE = [
    { key: 'gast0', skin: 0xf0c49a, hair: 0x7a4a2a, style: 'bob', fem: 1, wimper: 1, top: 0xc9605a, kragen: 0xfff2e0, legs: 0x46506a, shoes: 0x3a2620 }, { key: 'gast1', skin: 0x9a6440, hair: 0x201818, style: 'kurz', beard: 0x201818, top: 0x3f7f9a, legs: 0x5a5044, shoes: 0x2a2a34 },
    { key: 'gast2', skin: 0xf4cfae, hair: 0xe4e0da, style: 'dutt', fem: 1, falten: 1, glasses: 0x5a4a6a, top: 0x8f6fb0, halstuch: 0xf2c14a, legs: 0x5a5a6a, shoes: 0x4a3a30 }, { key: 'gast3', skin: 0xe8b48a, hair: 0x2a2a3a, style: 'wild', top: 0xe8b23a, legs: 0x3f5a6a, shoes: 0xd0483a },
    { key: 'gast4', skin: 0x6e4630, hair: 0x181214, style: 'locken', fem: 1, wimper: 1, top: 0x5fa88a, legs: 0xe0d4b8, shoes: 0x8a5a34 }, { key: 'gast5', skin: 0xf2c8a4, hair: 0xc9803a, style: 'kurz', kid: 1, top: 0xe0704a, legs: 0x4a6a9a, shoes: 0xf4f0e4 },
    { key: 'gast6', skin: 0xeabf98, hair: 0x9a9690, style: 'kranzhaar', falten: 1, schnauz: 0xb5b0a8, hat: 'schieber', hatc: 0x4a5a4a, top: 0x6a7a5a, legs: 0x4a4038, shoes: 0x2f2620 }];
  const GESTE = ['down', 'lies', 'handy', 'down', 'kinn', 'down', 'down'];
  function kapsel(T, P) {
    const k = lage(T); if (!k) return; const [X, Y, D] = P.scr(SX, k.y, k.z), b = P.blick; if (X < b.x - 110 || Y < b.y - 60 || X > b.x + b.w + 110 || Y > b.y + b.h + 150) return;
    const t = T.t, r = k.r, nacht = Licht.helligkeit('laterne'), Li = innenlicht(T); P.schatten(SX + .1, k.y, 0, 60 - k.z * .3, .2); P.schatten(SX + .1, k.y, 0, 44, .12);
    const leute = []; for (const g of r.gaeste) {
      const f = g.id && Buch.figuren[g.id]; if (f && f.art !== 'mensch') continue; const o = f ? typeof f.aussehen === 'function' ? f.aussehen(T.tag, T.min) : f.aussehen : FREMDE[g.fremd], [a, c, dir] = SITZE[g.sitz], rein = t - g.von, raus = g.bis - t; if (rein < 0 || raus <= 0) continue;
      const w = Math.hypot(a + .5, c), dw = max(.35, w / 1.5), st = { dir, pose: 'sit', arm: f ? 'down' : GESTE[g.fremd], f: f ? 0 : floor(t * 1.2 + g.fremd * 3) & 7, blink: (t * .33 + g.sitz * .7) % 1 > .97 ? 1 : 0 }; let x = a, y = c;
      if (g.sitz > 3) st.pose = 'stand'; if (rein < dw || raus < dw) { const q = (rein < dw ? rein : raus) / dw; x = zw(-.5, a, q); y = zw(0, c, q); st.pose = 'walk'; st.arm = 'down'; st.f = Leute.schritt(o, q * w); const vx = (a + .5) * (rein < dw ? 1 : -1), vy = c * (rein < dw ? 1 : -1); st.dir = abs(vx) > abs(vy) ? (vx > 0 ? 0 : 2) : vy > 0 ? 1 : 3; if (g.item) st.item = g.item; }
      else if (f && r.halt && t > r.td - 1.6 && t < r.td + 2.6 && (dir === 1 || dir === 0)) { st.arm = 'wink'; st.f = floor(t * 7) & 7; }      // zum Abschied
      const s = Leute.get(o, st); if (s) leute.push([s, x, y, st.pose !== 'walk']); }
    leute.sort((p, q) => p[1] + p[2] - q[1] - q[2]); for (const [s, x, y, fest] of leute) P.blit(drin(s, x, y, fest), SX + x, k.y + y, BODEN - 2 + k.z, Li, 4);
    if (nacht > .05) P.glow(X, Y - 62, 52, 0xffc878, .2 * nacht, D + 40); const am = klemm(Licht.T.amb[1] + Licht.T.son[1] * .6, .3, 1), wm = mix(0x9fd4d0, 0xffd890, nacht);
    for (let i = 0; i < glas.length; i += 5) P.dot(X + glas[i], Y + glas[i + 1], D + glas[i + 2], glas[i + 4] > .7 ? glas[i + 3] : glas[i + 4] > .23 ? mul(0xffffff, am) : wm, glas[i + 4] > .7 ? .8 : glas[i + 4] * (glas[i + 4] > .23 ? .35 + .65 * am : 1));
    // Vorn weiß, hinten rot: Zu sehen ist nur das Ende, das zum unteren Rand zeigt
    const vor = k.d > 0, c = vor ? 0xfff4cc : 0xff5a44; for (const q of [-.4, .4]) { const [u, v, w] = P.scr(SX + q, k.y + 1.72, 30 + k.z); for (let j = -2; j <= 1; j++) for (let i = -2; i <= 2; i++) if (abs(i) + abs(j + .5) < 3.4) P.dot(u + i, v + j, w + 22, abs(i) + abs(j + .5) < 2 ? mix(c, 0xffffff, vor ? .7 : .25) : c); P.glow(u, v, vor ? 10 + 12 * nacht : 8, c, vor ? .25 + .4 * nacht : .25 + .2 * nacht, w + 8); }
    if (vor && nacht > .1) for (let i = 1; i < 6; i++) { const y = k.y + 1.6 + i * .8, [u, v, w] = P.scr(SX, y, sz(y)); P.glow(u, v, 14 + i * 5, 0xffe9b0, .2 * nacht * (1 - i / 7), w - 26); }
    if (k.tuer > .02) { const [u, v, w] = P.scr(SX - .5, k.y, 96 + k.z), p = .6 + .4 * sin(t * 6); for (let i = -4; i < 4; i++) P.dot(u + i, v - 4 + (-i >> 1) + 2, w + 40, 0x8affc0, k.tuer * p); P.glow(u, v - 3, 9, 0x6fffb0, .35 * k.tuer * p, w); }      // grünes Licht über der offenen Tür
  }
  // Licht über die ganze Länge gemittelt: So gleitet die Kapsel in den Schatten eines Baums, statt auf einen Schlag dunkel zu werden
  let hell = {}; function aussenlicht(T) {
    if (hell.t === T.t && hell.tag === T.tag) return hell.o; const y = lage(T).y, o = [0, 0, 0]; let q; for (let i = 0; i < 8; i++) { q = Licht.bei(SX + (i & 1 ? .5 : -.4), y - 1.75 + i * .5, (i * 5 % 8) * 7 - 15); for (let j = 0; j < 3; j++) o[j] += q[j] / 8; } if (q.nebel) { o.nebel = q.nebel; o.dunst = q.dunst; } hell = { t: T.t, tag: T.tag, o }; return o;
  }
  function innenlicht(T) { const L = aussenlicht(T), n = Licht.helligkeit('laterne'), w = [1.02, .9, .7]; const o = [0, 1, 2].map(i => min(1.1, max(L[i], .55 * L[i] + w[i] * n * .8, w[i] * .3 + L[i] * .75))); if (L.nebel) { o.nebel = L.nebel * .7; o.dunst = L.dunst; } return o; }
  const drinnen = T => { const k = lage(T); if (!k) return ''; const l = k.r.gaeste.filter(g => T.t >= g.von && T.t < g.bis), n = l.filter(g => g.id).map(g => Buch.figuren[g.id].name.split(' ')[0]), f = l.length - n.length, z = ['', 'jemand', 'zwei Leute', 'drei Leute', 'vier Leute', 'fünf Leute'][f] || 'einige Leute', namen = [...n, ...(f ? [z + ' aus ' + (k.d > 0 ? 'Jena' : 'Moorbach')] : [])]; return !namen.length ? 'Gerade ist sie leer und fährt trotzdem gern.' : 'Drinnen: ' + (namen.length > 1 ? namen.slice(0, -1).join(', ') + ' und ' + namen[namen.length - 1] : namen[0]) + '.'; };
  const KT = { name: 'Sieben, Kapsel der Waldbahn', text: T => 'Sechs Plätze, keine Fahrkarten, kein Fahrer. Sie kommt, wenn man kommt. ' + drinnen(T) };

  /* ---------- Anzeige auf der Tafel ---------- */
  const UNTEN_TXT = ['KOSTET NICHTS', 'KEIN GEDRÄNGE', 'BLEIB SITZEN', 'KOSTET NICHTS', 'MOND: WETTER', 'KOSTET NICHTS'];
  const worte = {}, SEG = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111];      // Segmente a bis g je Ziffer
  function tafel(T, P) {
    const b = P.blick, x = 62.25, yl = 20.885, W = 58, H = 57, X0 = round((x - yl) * 32) + Orte.OX, o = P.scr(x, 20, 80); if (o[0] < b.x - 40 || o[0] > b.x + b.w + 40 || o[1] < b.y - 50 || o[1] > b.y + b.h + 50) return;
    const pix = (u, v, c, a = 1) => { if (u < 0 || v < 0 || u >= W || v >= H) return; const y = yl - (u + .5) / 32, h = 109 - v; P.dot(X0 + u, round((x + y) * 16 - h) + Orte.OY, 48 * (x + y) + h + 5, c, a); };
    const txt = (s, v, c, a = 1) => { const f = worte[s] || (worte[s] = wort(s)), l = (W - f.w + 1) >> 1; for (let i = 0; i < f.w; i++) for (let j = 0; j < 5; j++) if (f.zeig(i, j)) pix(l + i, v + j + f.heb(i), c, a); };
    const uhr = (s, v, c) => { let l = (W - [...s].reduce((q, e) => q + (e === ':' ? 4 : 8), -2)) >> 1; for (const e of s) { if (e === ':') { for (const j of [3, 7]) { pix(l, v + j, c); pix(l + 1, v + j, c); } l += 4; continue; } const g = SEG[+e]; for (let i = 0; i < 6; i++) for (let j = 0; j < 11; j++) { const li = i < 2, re = i > 3; if (j < 2 && g & 1 || j > 8 && g & 8 || (j === 5) && g & 64 || li && j < 6 && g & 32 || re && j < 6 && g & 2 || li && j > 4 && g & 16 || re && j > 4 && g & 4) pix(l + i, v + j + (i - 2.5) / 2, c); } l += 8; } };
    const n = naechste(T), z = P.zeit, WARM = 0xffd070, GR = 0x8ff0c8, WE = 0xf4fff4, sturm = T.tag === 5 && T.min > 1012 && T.min < 1365 && !(n && n.min < 25); uhr(Buch.uhrzeit(T.t), 4, WE); for (let i = 3; i < W - 3; i++) pix(i, 17, 0x3f6a7a);
    const rede = Buch.zeilenTag(T.tag).some(l => l.wer === 'sieben' && l.t0 <= T.t && l.t1 >= T.t);
    if (sturm) { txt('STURMPAUSE', 22, 0xff9a6a); txt('BLEIB DRINNEN', 31, WARM); } else if (!n) { txt('FEIERABEND', 22, WARM); txt('BIS MORGEN', 31, GR); }
    else { txt(n.r.ziel, 21, WARM); const da = n.da, bald = !da && n.r.ts - T.t < 5; txt(da ? T.t > n.r.td - 1.6 ? 'TÜR GEHT ZU' : n.r.td - n.r.ts > 14 ? 'WARTET GERN' : 'STEHT HIER' : bald ? 'FÄHRT EIN' : n.min > 59 ? 'UM ' + n.uhr : 'IN ' + n.min + ' MIN', 30, bald && sin(z * 7) < 0 ? 0x4f9a80 : GR); }
    for (let i = 3; i < W - 3; i++) pix(i, 39, 0x24485a);
    if (rede) for (let i = 0; i < 13; i++) { const h = 1 + abs(sin(z * 7 + i * 1.3) + sin(z * 4.3 + i * .7)) * 2.6; for (let j = -h | 0; j <= h; j++) { pix(4 + i * 4, 47 + j, GR); pix(5 + i * 4, 47 + j, 0x4fb090); } }      // Sieben spricht
    else { const s = z / 5, i = floor(s) % UNTEN_TXT.length, p = s % 1; txt(UNTEN_TXT[i], 44, 0xbfe0f0, min(1, p * 8, (1 - p) * 8)); }
    const kp = lage(T); { const v = 53, u = q => round(4 + (q - OBEN) / (UNTEN - OBEN) * (W - 9)); for (let i = 3; i < W - 3; i += 2) pix(i, v, 0x3f6a7a); const h = u(TUER); pix(h, v - 1, WARM); pix(h, v, WARM); pix(h, v + 1, WARM); if (kp) for (let i = -1; i < 2; i++) { pix(u(kp.y) + i, v, WE); pix(u(kp.y) + i, v - 1, GR); } }      // kleiner Streckenplan mit der Kapsel darauf
  }
  function kante(T, P) {                                  // Lichterkette in der Bahnsteigkante, läuft der Kapsel entgegen
    const n = naechste(T), k = lage(T), nah = k && k.r.halt ? klemm(1 - abs(k.y - TUER) / 14) : 0, nacht = Licht.helligkeit('laterne'); if (nah < .03 && nacht < .05) return; const f = k ? k.d : 1;
    for (let i = 0; i < 27; i++) { const y = 13.2 + i / 3, l = k && k.still ? 1 : klemm(sin(i * .7 * f - T.t * 7) * 2), a = max(nah * (.25 + .75 * l), nacht * .22), [X, Y, d] = P.scr(65.41, y, 10); P.dot(X, Y, d + 3, 0x9affd0, a); P.dot(X + 1, Y, d + 3, 0x9affd0, a * .8); if (a > .3) P.glow(X, Y, 4, 0x5fe0a8, a * .3, d - 4); }
  }

  function* bauen() { schiene(); yield; yield* steig(); yield; nebelbau(); info(null); }
  function init() {
    bauKapsel(); const lz = { x: SX, y: T => lage(T).y, z: T => lage(T).z, wann: T => !!lage(T) };
    Ding.neu(Object.assign({ id: 'sieben.innen', bild: T => kabinen[round(lage(T).tuer * 10)], licht: innenlicht }, lz, KT)); Ding.neu(Object.assign({ id: 'sieben', bild: () => rumpf, licht: aussenlicht }, lz, KT));
  }
  const zeichnen = (T, P) => { nebel(T, P); kante(T, P); tafel(T, P); kapsel(T, P); };
  return { bauen, init, zeichnen, fahrten, lage, naechste, sz, B };
})();
