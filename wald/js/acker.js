'use strict';
/* Der Acker, siehe WELT-2042.md. Teil 1: Beete, Pflanzen, Bauwagen, Tank, Schild (fest, im Standbild).
   Teil 2: Glasdächer, live als durchsichtiger Farbhauch darübergelegt, damit man Menschen und Roboter darunter sieht.
   Teil 3: die Herde. Distel ist eine Figur mit Tagesplan, die elf anderen fahren nach einem Tagesprogramm, das einmal je Tag vorausgerechnet wird
           (programm(tag) -> Abschnitte je Roboter). Jede Lage ist damit eine reine Funktion der Zeit. Teil 4: Nest, Plane, Kreis. */
const Acker = (() => {
  const { obj, put, top, sideY, sideX, box, lathe, line, leaf, foliage, frond, sprite, rnd, hash, noise, mul, mix, info, NOLINE, FLOOR, GLOW, LAUB } = PX, { block, planks, vplank, grain } = Kit, { balken, blume, schrift, stein, klotz, flaeche, gras, stamm } = Platz;
  const TAU = Math.PI * 2, PI = Math.PI, sin = Math.sin, cos = Math.cos, klemm = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, weich = k => k * k * (3 - 2 * k), zw = (a, b, t) => weich(klemm((t - a) / (b - a))), misch = (a, b, k) => a + (b - a) * k;
  const HOLZ = 0xb9803f, HELL = 0xd9a865, DUNKEL = 0x6e4a2c, EISEN = 0x4a5160, STROH = 0xe6c56a;

  /* ================= Lage ================= */
  const X0 = 55.4, X1 = 62.8, XE = 63.25;                // Beete von X0 bis X1, XE: Fahrspur am rechten Feldrand
  // [y von, y bis, Pflanze]. Dazwischen schmale Fahrspuren (SPUR) und zwei breite Gassen für Menschen (y 31.6 und 36.4)
  const BEETE = [[29.2, 29.9, 'hirse'], [30.5, 31.1, 'kicher'], [32.1, 32.9, 'mangold'], [33.5, 34.3, 'kicher'], [34.9, 35.85, 'mangold'], [36.95, 37.7, 'kicher'], [38.3, 39.1, 'mangold'], [39.7, 40.5, 'kicher'], [41.1, 41.8, 'blueh']];
  const SPUR = [30.2, 33.2, 34.6, 38.0, 39.4, 40.8], GASSE = [31.6, 36.4];
  const xvon = y => y > 40.9 ? X0 + .55 : y > 39.5 ? X0 + .25 : X0;      // links unten läuft der Pfad vorbei
  const WAGEN = { x0: 60.6, x1: 63.5, y0: 24.7, y1: 26 }, MITTE = [61.4, 26.35], RK = 1.92, NEST = [61.35, 36.42], TANK = [55.35, 25.65];

  /* ================= Teil 1: Festes ================= */
  function boden() {
    info('Beete', 'Schwarze Erde, zwei Sommer lang nur gemulcht. Gift braucht hier keiner mehr, seit zwölf kleine Roboter jede Pflanze persönlich kennen.');
    obj(NOLINE | FLOOR); top(54.6, 28.5, 64.2, 42.4, .7, (u, v) => {
      const x = 54.6 + u / 32, y = 28.5 + v / 32, n = noise(x * 3.1, y * 3.1), h = hash(u | 0, v | 0), ra = Math.min(x - xvon(y) + .28, X1 + .22 - x, y - 28.98, 42.02 - y); if (ra < n * .3 - .02) return x > X1 && x < 63.6 && y < 41.4 && n * .7 + h * .5 > .62 ? 0x8f7350 : -1;
      for (const g of GASSE) if (Math.abs(y - g) < .5) { const t = Math.abs(y - g); return t > .4 ? 0x5a4029 : n + h * .35 > .72 ? -1 : t < .26 ? (h < .2 ? 0xb1946a : 0xa48559) : (h < .3 ? 0x8a6b47 : 0x967750); }      // Gasse: ausgetreten, Gras kommt durch
      for (const s of SPUR) { const t = Math.abs(y - s); if (t < .3) return t > .11 && t < .2 ? ((u * 1.2 | 0) % 4 < 1 ? 0x5c422c : 0x6e5136) : h < .12 ? 0x9a7a52 : 0x7d5e3f; }                // Fahrspur mit zwei Radabdrücken
      const b = BEETE.find(q => y >= q[0] - .1 && y <= q[1] + .1); if (!b) return 0x6a4c31; const k = (y - b[0]) / (b[1] - b[0]), w = sin(klemm(k) * PI); return h < .06 ? 0x8a6846 : h > .95 ? 0x3a271a : mix(0x432c1c, 0x68492f, klemm(w * .8 + (n - .5) * .5));
    });
    obj(NOLINE); for (const b of BEETE) if (b[2] !== 'blueh') line(xvon(b[0]) + .05, b[0] + .08, 1.5, X1 + .1, b[0] + .08, 1.5, t => (t * 90 | 0) % 6 ? 0x2a2a2e : 0x6a7a8a, 0, 1, 8, 0);      // Tropfschlauch
  }
  const STIEL = [0xe0407a, 0xf2b52e, 0xe85a30, 0xf3ecd8];
  const PFL = {
    kicher(x, y) { obj(); foliage(x, y, 8, 10, 7, 24, [0x7aa552, 0x5f8a40, 0x93b866, 0x6a9648]); obj(NOLINE); const [X, Y, D] = Kit.scr(x, y, 8); for (let i = 0; i < 6; i++) { const a = X + (rnd() - .5) * 17 | 0, b = Y + (rnd() - .5) * 11 | 0, d = D + 16; if (rnd() < .3) { put(a, b, d, 0xf0e2fa, 9); put(a + 1, b, d, 0xc7a2de, 9); } else { put(a, b, d, 0xdbe6a2, 9); put(a + 1, b, d, 0xc3d483, 9); put(a, b + 1, d, 0xa9bd66, 9); put(a + 1, b + 1, d, 0x7f9648, 9); } } },
    mangold(x, y, i) { const c = STIEL[(hash(i, 3, x | 0) * 4) | 0]; obj(); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + rnd(), dx = cos(a) * (5 + rnd() * 4), up = 11 + rnd() * 6 - sin(a) * 3; line(x, y, 1, x + dx / 64 * .7, y - dx / 64 * .7, up * .55, mul(c, .8 + rnd() * .3), 0, 2, 8, 6); frond(x + dx / 64 * .5, y - dx / 64 * .5, up * .45, dx * .75, up * .66, 5 + sin(a) * 4, 3.4, [0x4c9040, 0x3c7c38, 0x68a84a][k % 3], 11); } },
    hirse(x, y, i) { obj(LAUB); const bx = (x - y) * 32, S = x + y; for (let k = 0; k < 4; k++) { const h = 27 + rnd() * 12, w = (rnd() - .5) * 9, o = (rnd() - .5) * 9, sd = rnd() < .5 ? -1 : 1; for (let q = 0; q < h; q++) put(Math.round(bx + o + w * (q / h) ** 2), Math.round(S * 16 - q), Math.round(48 * S + q + k), q % 9 < 1 ? 0x6f8a3a : 0x9aae52, 9); frond(x + o / 64, y - o / 64, h * .3, sd * 11, 12, 9, 1.4, 0x7fa148, 11); frond(x + o / 64, y - o / 64, h * .55, -sd * 9, 9, 8, 1.2, 0x8fae50, 9);
        for (let q = 0; q < 12; q++) { const t = q / 12, X = Math.round(bx + o + w + sd * (t * 7)), Y = Math.round(S * 16 - h - 3 + (t * 2.1 - .5) ** 2 * 5), r = q > 9 ? 1 : 2; for (let j = -r; j <= r; j++) put(X, Y + j, Math.round(48 * S + h + 6 + k), Math.abs(j) === r ? 0x8a5a26 : (q + j) & 1 ? 0xe2b050 : 0xc98f38, 9); } } },
    blueh(x, y, i) { if (i % 3 === 2) gras(x, y, 5, 9, 0x6f9a3e); else blume(x, y, 7 + hash(i, 5) * 9, [0xe0483a, 0x4f74d8, 0xf6f2e6, 0xf2c14a, 0xe88ab0, 0x8a62c8][(hash(i, 9) * 6) | 0], i % 3); },
  };
  const NAMEN = { hirse: ['Hirse', 'Braucht ein Drittel vom Wasser, das der Weizen wollte. Der Weizen ist nach Norden gezogen.'], kicher: ['Kichererbsen', 'Wachsen seit dem heißen Sommer 2034 auch in Thüringen. In jeder Hülse sitzen zwei und verstehen sich.'], mangold: ['Mangold', 'Stiele in vier Farben. Mira sagt, sie schmecken alle gleich. Lotte sagt, das stimmt nicht.'], blueh: ['Blühstreifen', 'Gehört den Hummeln. Die Roboter fahren außen herum, das haben sie sich selbst beigebracht.'] };
  function* pflanzen() {
    let i = 0; for (const [y0, y1, art] of BEETE) {
      info(...NAMEN[art]); const l = y1 - y0, zwei = l > .65 && art !== 'hirse', dx = { kicher: .5, mangold: .47, hirse: .27, blueh: .2 }[art];
      for (let x = xvon(y0) + .12; x < X1; x += dx) for (const q of art === 'blueh' ? [.15, .5, .85] : zwei ? [.24, .78] : [.5]) { i++; const px = x + (q > .5 ? dx / 2 : 0) + (hash(i, 1) - .5) * .1, py = y0 + l * q + (hash(i, 2) - .5) * .06; if (px > X1 || Math.abs(px - NEST[0]) < .42 && Math.abs(py - NEST[1]) < .75) continue; PFL[art](px, py, i); }
      yield;
    }
    for (const [a, b] of [[29.2, 31.1], [32.1, 35.85], [36.95, 41.8]]) block(a > 36 ? X0 + .3 : X0, a, X1, b);
  }
  function feigen() {                                    // Spalier entlang y, von vorne rechts zu sehen
    const x = 63.88, a = 38.6, b = 41.3; info('Feigenspalier', 'Drei Feigenbäume an fünf Drähten. Im Januar 2039 hat Enno sie mit seinem eigenen Bettzeug zugedeckt.');
    for (const y of [a, (a + b) / 2, b]) { obj(); box(x - .05, y - .05, 0, x + .05, y + .05, 62, HELL, HOLZ, 0xa87440); } obj(NOLINE); for (let z = 14; z < 62; z += 11) line(x + .02, a, z, x + .02, b, z, 0xb8c0c8, 0, 1);
    for (const y of [39.0, 40.0, 40.95]) { obj(); balken([x + .06, y, 0], [x + .06, y + .03, 50], 0x8a7a68, 3); for (const [z, s] of [[16, -.45], [20, .46], [33, -.4], [36, .44], [48, .3], [49, -.3]]) balken([x + .06, y + .02, z - 5], [x + .07, y + s, z], 0x9a8a76, 2); for (let i = 0; i < 34; i++) { const v = y + (hash(i, 1, y * 9 | 0) - .5) * 1.05, z = 11 + Math.floor(hash(i, 2, y * 9 | 0) * 4.4) * 11 + hash(i, 4, y * 9 | 0) * 8; feigenblatt(x + .1, v, z, i); } for (let i = 0; i < 5; i++) { obj(NOLINE); sprite(x + .12, y + (hash(i, 5, y * 7 | 0) - .5) * .8, 14 + hash(i, 6, y * 7 | 0) * 36, ['.k.', 'kvk', 'vlv', 'kvk'], { k: 0x3a2246, v: 0x6a3f7a, l: 0x9a6aac }, 10); } }
    block(x - .06, a, x + .06, b); info(null);
  }
  const BL = ['...##....', '.##aa#.#.', '#aa#ab#b#', '#aaabbab#', '.#ababb#.', '#aabbabb#', '.##bab##.', '...#c#...', '....#....'];
  const feigenblatt = (x, y, z, i) => { obj(); const c = [0x4f8a3c, 0x5f9a44, 0x3f7836][i % 3]; sprite(x, y, z - 3, BL, { '#': mul(c, .45), a: mul(c, 1.25), b: c, c: mul(c, .8) }, 6); };

  function bauwagen() {
    const { x0, x1, y0, y1 } = WAGEN, B = 0x5b93a6, B2 = 0x4c8296, W = 0xf2e8d2, H = 93; info('Bauwagen des Feldhirten', 'Baujahr 1987, gehörte dem Straßenbau, als es noch Straßen zu bauen gab. Drinnen: ein Bett, ein Kocher, elf Ersatzräder und das Radio mit dem Mondwetter.');
    for (const x of [x0 + .38, x1 - .38]) for (const y of [y0 + .05, y1 - .02]) { obj(); sideY(x - .34, x + .34, y, 0, 22, (u, v) => { const a = u - 10.9, b = v - 11, r = Math.hypot(a, b); return r > 10.6 ? -1 : r > 7.6 ? 0x33302e : r > 6.4 ? 0x8a3f2c : r < 2 ? 0xe0b048 : Math.abs(sin(Math.atan2(b, a) * 3)) < .32 ? 0xc85a3a : 0x5a2f22; }); }
    obj(); box(x0, y0, 14, x1, y1, 19, 0x5a4a3a, 0x4a3a2c, 0x3f3226);
    obj(); box(x0, y0, 19, x1, y1, H, W, (u, v, w, h) => v > h - 3 || v < 3 ? W : u < 2 || u > w - 2 ? W : u % 7 < 1 ? mul(B, .72) : u % 7 < 2 ? mul(B, 1.14) : hash(u / 7 | 0, v / 11 | 0) < .12 ? mul(B, .92) : B, (u, v, w, h) => v > h - 3 || v < 3 || u < 2 || u > w - 2 ? W : u % 7 < 1 ? mul(B2, .72) : B2);
    sideX(y0, y1, x1, H, H + 17, (u, v, w) => v < 16 * sin(klemm(u / w) * PI) ? (u % 7 < 1 ? mul(B2, .72) : v > 16 * sin(klemm(u / w) * PI) - 2 ? W : B2) : -1);
    // Tür mit Herz, Klappe im oberen Teil offen, dahinter dunkel mit einer Tasse am Haken
    obj(); sideY(61.05, 61.75, y1 + .02, 19, 84, (u, v, w, h) => u < 2 || u > w - 2 || v > h - 2 ? W : v > 31 ? (Math.hypot(u - 15, v - 46) < 2.6 ? 0xe8564a : v > 56 ? 0x4a382c : 0x2a201a) : v > 29 ? 0xe8c48c : [[-1.6, 1], [1.6, 1]].some(([a, b]) => Math.hypot(u - w / 2 - a, v - 17 - b) < 2.4) || Math.abs(u - w / 2) + Math.abs(v - 15.4) * .9 < 3.4 && v < 17 ? 0xe8564a : u % 6 < 1 ? 0xa86f3a : 0xcf9450);
    obj(); sideY(62.1, 63.0, y1 + .02, 46, 74, (u, v, w, h) => u < 2 || v < 2 || u > w - 2 || v > h - 2 || Math.abs(u - w / 2) < 1 ? W : v > h - 7 - Math.abs((u % 6) - 3) * .4 || u < 6 || u > w - 6 ? (u % 4 < 1 ? 0xd8a23a : 0xf0c860) : u + v < w ? 0x9fcfdc : 0x6fa4b8); box(62.06, y1, 42, 63.04, y1 + .14, 46, 0xc8935a, 0xa87440); for (let i = 0; i < 8; i++) blume(62.13 + i * .115, y1 + .1, 4 + hash(i, 3) * 4, [0xe8564a, 0xffffff, 0xf0a0c0][i % 3], i % 3, 44);
    obj(); sideX(y0 + .34, y0 + .96, x1 + .02, 48, 72, (u, v, w, h) => u < 2 || v < 2 || u > w - 2 || v > h - 2 || Math.abs(v - h / 2) < 1 ? W : u + v < 24 ? 0x8fc0d0 : 0x5f94a8);
    obj(); flaeche((u, v) => [x0 - .13 + (x1 - x0 + .26) * u, y0 - .12 + (y1 - y0 + .24) * v, H + 1 + 17 * sin(PI * (v * .94 + .03))], 230, 110, (u, v) => { const p = u * 3.98, q = p % 1; return v < .03 || v > .97 || u > .994 ? 0xe8e4d8 : v > .3 && v < .86 && q > .07 ? (q > .95 || q < .11 || v > .83 || v < .33 ? 0xa8b4c0 : (q * 6 % 1) < .13 || (v * 14 % 1) < .12 ? 0x4a6aa8 : 0x24386e) : u * 90 % 5 < 1 ? 0x9a9c94 : 0xb8bab0; });
    obj(); lathe(x0 + .42, y0 + .34, H + 8, 24, .055, 0x59616e); lathe(x0 + .42, y0 + .34, H + 32, 5, t => .15 * (1 - t) + .02, 0x3a404a);
    obj(); balken([x1, 25.35, 15], [x1 + .6, 25.35, 7], EISEN, 3); klotz(x1 + .57, 25.35, 0, .13, 7);
    info('Die Stufe', 'Ennos Arbeitsplatz. Von hier sieht man jede Reihe. Sein Vater sagt, genau das sei das Problem.');
    obj(); box(61.0, y1 + .02, 11, 61.8, y1 + .62, 17, planks([0xc79050, 0xb9803f], 7, 50), HOLZ); for (const x of [61.03, 61.68]) box(x, y1 + .5, 0, x + .09, y1 + .6, 11, DUNKEL); obj(); box(61.05, y1 + .64, 3, 61.75, y1 + .92, 7, planks([0xc79050, 0xb9803f], 7, 50), HOLZ, 0x9a6a38); box(61.1, y1 + .7, 0, 61.7, y1 + .85, 3, DUNKEL);
    info('Laterne am Bauwagen', 'Brennt auch, wenn Enno längst zu Hause ist. Die Herde schläft dann ruhiger, sagt er.');
    const lx = 60.86, ly = y1 + .16; obj(); balken([lx, y1, 80], [lx, ly + .02, 80], EISEN, 2); obj(NOLINE | GLOW, 'laterne'); lathe(lx, ly, 65, 11, t => .075 + sin(t * 3.1) * .025, (dx, t) => Math.abs(dx) < .35 ? 0xfffbe0 : 0xffdf90, 0xffe9ad); obj(); lathe(lx, ly, 76, 4, t => .13 * (1 - t) + .02, EISEN); lathe(lx, ly, 63, 2, .1, EISEN); Kit.halo(lx, ly, 70, 44, 0xffc06a, .46, 'laterne'); Kit.light(lx + .1, ly + .6, 52, 4.4, 0xffb85c, .95, 'laterne');
    info('Milchkanne', 'Voll Wasser, seit es keine Milchlaster mehr gibt. Wer durstig ist, trinkt.'); obj(); lathe(62.86, 26.3, 0, 20, t => t < .68 ? .13 : .13 - (t - .68) * .22, (dx, t) => t > .9 || Math.abs(t - .1) < .05 ? 0x9aa4ae : 0xc8d0d6, 0x8a949e); obj(NOLINE); line(62.78, 26.36, 14, 62.78, 26.36, 18, 0x6a747e);
    block(x0, y0, x1, y1 + .05); block(x1, 25.2, x1 + .65, 25.5);
    // Ladebogen: elf Kupferkissen im Boden, hier steht die Herde mittags und nachts
    info('Ladebogen', 'Elf Kupferkissen im Halbkreis. Strom kommt vom Wagendach. Jeder hat sein Kissen, und wehe, einer steht auf dem falschen.');
    obj(NOLINE | FLOOR); top(59, 26.3, 63.8, 28.7, .8, (u, v) => { const x = 59 + u / 32 - MITTE[0], y = 26.3 + v / 32 - MITTE[1], r = Math.hypot(x, y), a = Math.atan2(y, x), t = Math.abs(r - RK); if (a < .12 || a > PI - .12 || t > .3 + noise(x * 5, y * 5) * .04) return -1; const k = (a - A0) / DA, q = Math.abs(k - Math.round(k)) * DA * RK, e = Math.hypot(q, t); return t > .265 ? 0x5a4a38 : e < .2 ? (e < .05 || Math.abs((e * 32) % 2.6) < 1.1 ? 0xd08a4a : 0x8a5230) : Math.abs((u + v) % 7) < 1 ? 0x7a6a54 : hash(u | 0, v | 0) < .12 ? 0x8a7a62 : 0x948468; });
    info(null);
  }
  function beiwerk() {
    const [tx, ty] = TANK; info('Wassertank', 'Dreitausend Liter, morgens aus den Nebelnetzen am Waldrand. Zugeteilt sind dem Acker zweitausend. Den Rest nennt Enno Tau.');
    obj(); lathe(tx, ty, 0, 7, .74, 0x8a7a66, 0x9a8a74); for (let i = 0; i < 3; i++) { obj(); lathe(tx, ty, 7 + i * 19, 19, .62, (dx, t, j) => j % 6 < 1 ? 0x86a89a : j % 6 < 2 ? 0xc4dcd0 : 0xa6c6b8); } obj(); lathe(tx, ty, 64, 9, t => .66 - t * .5, 0x8fb0a2, 0xb8d4c8); lathe(tx, ty, 73, 4, .12, 0x59616e, 0x8a949e);
    obj(); Kit.decal('y', tx + .16, ty + .62, 14, Array.from({ length: 42 }, (_, i) => i === 0 || i === 41 ? 'kkkkk' : i < 15 ? 'kwwwk' : i === 15 ? 'khhhk' : i % 8 === 3 ? 'kbbkk' : 'kbbbk'), { k: 0x3a4652, w: 0xeaf4f4, h: 0xffffff, b: 0x4a9ad0 }, 6);
    obj(); balken([tx - .2, ty + .6, 12], [tx - .2, ty + .86, 12], 0xc08a3a, 3); line(tx - .2, ty + .86, 13, tx - .2, ty + .86, 7, 0xe0b048, 0, 2); obj(); Kit.pot(tx - .2, ty + .92, 0, .16, 9, 0x7a8a96); obj(NOLINE); for (let i = 0; i <= 40; i++) { const t = i / 40; put(...Kit.scr(tx + .5 + t * .1, ty + .4 + t * 3.2, 1.5), 0x2a2a2e, 8); }
    block(tx - .6, ty - .6, tx + .6, ty + .6); gras(tx + .62, ty + .3, 6, 9); gras(tx - .55, ty + .62, 5, 8);
    // Schild
    { const x = 55.0, y = 28.7; info('Das Schild am Acker', 'Die ersten beiden Zeilen sind von der Gemeinde. Die dritte hat Piet mit Kreide dazugeschrieben, und Enno hat sie lackiert, damit sie hält.');
      obj(); for (const q of [x - .5, x + .5]) box(q - .05, y - .05, 0, q + .05, y + .05, 52, HELL, HOLZ, 0xa87440); obj(); const A = schrift('DER ACKER', 48, 28, 3), C = schrift('ZWÖLF JÄTEN', 48, 28, 11), D = schrift('EINER GUCKT', 48, 28, 19); box(x - .75, y + .05, 24, x + .75, y + .11, 52, HELL, (u, v) => u < 1 || v < 1 || u > 47 || v > 27 ? 0x5a3f26 : A(u, v) ? 0xfff6dc : C(u, v) ? 0xf6d888 : D(u, v) ? 0xf4f4f0 : v % 9 < 1 ? 0x2f5f4a : 0x3a7358, 0x5a3f26); block(x - .5, y - .1, x + .5, y + .1); gras(x - .5, y + .1, 5, 8); gras(x + .55, y + .08, 6, 9); }
    // Vogelscheuche ohne Aufgabe
    { const x = 58.7, y = 42.45; info('Vogelscheuche ohne Aufgabe', 'Die Krähen zählen heute Käfer für die Roboter und bekommen Hirse dafür. Enno hat sie behalten. Sie hört gut zu und trägt seine alten Kopfhörer.');
      obj(); lathe(x, y, 0, 44, .035, 0x8a6238); balken([x - .62, y, 43], [x + .62, y, 45], 0x8a6238, 3); obj(); for (let i = 0; i < 11; i++) line(x + (i - 5) * .035, y + .02, 20, x + (i - 5) * .06, y + .03, 10 + hash(i, 1) * 5, STROH);
      const K = 0xd8763a; obj(); lathe(x, y, 18, 31, t => .235 - t * .07, (dx, t, i) => t > .93 ? 0xf0d9a0 : Math.abs(dx + .1) < .08 ? mul(K, .7) : (dx > .2 && dx < .62 && t > .3 && t < .52) ? 0x4f8f7c : i % 9 === 8 && Math.abs(dx + .1) < .2 ? 0xfff0c0 : K, 0xc26a34); for (const s of [-1, 1]) { obj(); for (let i = 0; i < 6; i++) line(x + s * .14, y + .02, 46 - i * 1.6, x + s * .56, y + .02, 45 - i, i === 0 ? mul(K, 1.15) : i > 4 ? mul(K, .7) : K, 0, 1); obj(NOLINE); for (let i = 0; i < 5; i++) line(x + s * .56, y + .02, 44 - i, x + s * (.68 + hash(i, s + 3) * .06), y + .03, 40 - i * 1.5, STROH); }
      obj(); lathe(x, y, 49, 15, t => .125 * Math.sqrt(1 - (t * 1.7 - .85) ** 2 * .8), (dx, t) => (Math.abs(Math.abs(dx) - .4) < .14 && Math.abs(t - .58) < .06) ? 0x3a2417 : Math.abs(t - .32 - dx * dx * .3) < .04 && Math.abs(dx) < .5 ? 0x8a3a2a : 0xe6cfa0); obj(); for (const s of [-1, 1]) lathe(x + s * .13, y + .02 + s * -.1, 53, 7, .045, 0x3a3f4a, 0xe8564a);
      obj(); lathe(x, y, 61, 2, .27, (dx, t) => (dx * 14 | 0) & 1 ? 0xd9b45a : STROH, (dx, dy) => (Math.atan2(dy, dx) * 6 | 0) & 1 ? 0xd9b45a : 0xf0d684); lathe(x, y, 63, 8, t => .14 - t * .05, (dx, t) => t < .28 ? 0x3a6a94 : STROH, 0xf0d684);
      obj(); sprite(x + .52, y - .02, 47, ['..kkk...', '.kwkkoo.', '.kkkkk..', 'kkbkkk..', 'kkkbkkk.', '.kkkkkkk', '...o.kkk', '..oo....'], { k: 0x23252e, b: 0x4a5270, w: 0xffffff, o: 0xd8963a }, 12); block(x - .25, y - .2, x + .25, y + .2); gras(x - .2, y + .1, 6, 9); gras(x + .2, y + .14, 5, 7); }
    // Erntekisten am Feldrand
    info('Erntekisten', 'Wer hungrig ist, nimmt sich was und sagt der Kiste Bescheid. Sie zählt laut mit.'); for (const [x, y, c, z] of [[63.45, 32.6, 0x8a5fa0, 0], [63.45, 33.25, 0x6a9a48, 0], [63.45, 32.95, 0xd8a23a, 13]]) { obj(); box(x - .22, y - .26, z, x + .22, y + .26, z + 12, (u, v, w, h) => u < 2 || v < 2 || u > w - 2 || v > h - 2 ? HELL : mul(c, .7 + hash(u / 3 | 0, v / 3 | 0, z) * .6), (u, v) => v % 6 < 1 ? 0x7a5028 : 0xc48f52, (u, v) => v % 6 < 1 ? 0x6a4522 : 0xb07c44); } block(63.2, 32.3, 63.7, 33.5);
    info(null);
  }

  /* ================= Teil 2: Glasdächer =================
     Drei Bahnen zu je vier Scheiben auf schlanken Stützen, vorne tiefer als hinten. Rahmen und Zellstreifen sind Punkte mit fester Farbe,
     das Glas dazwischen nur ein Hauch. Die Scheiben liegen nicht im Standbild, sonst würden sie als feste Wand gelten und schwere Schatten werfen. */
  const GX0 = 55.1, GX1 = 63.1, GB = (GX1 - GX0) / 4, GH = 148, GN = -13, GT = 2.3, BAHN = [30.8, 34.0, 38.7];
  function stuetzen() {
    info('Solardach', 'Glas mit schmalen Zellstreifen. Oben wird Strom geerntet, unten Mittagessen. Im August verkauft Lindmoor beides.');
    for (const y of BAHN) for (const x of [GX0 + GB * .5, GX0 + GB * 2, GX1 - GB * .5]) { obj(); box(x - .055, y - .055, 0, x + .055, y + .055, GH - 7, 0xe2d2b0, 0xc9b48c, 0xb09a72); box(x - .08, y - .08, 0, x + .08, y + .08, 5, 0x6a747e, 0x59616e, 0x4a515c); }
  }
  let scheiben = null; const TON = [], ton = new Int32Array(64);      // Farben der Punkte, je Scheibe einmal je Bild beleuchtet
  function glasBauen() {
    scheiben = []; const { OX, OY } = Orte;
    BAHN.forEach((ym, b) => { for (let i = 0; i < 4; i++) {
      const x0 = GX0 + i * GB + .03, x1 = GX0 + (i + 1) * GB - .03, y0 = ym - GT / 2, y1 = ym + GT / 2, W = (x1 - x0) * 32, H = (y1 - y0) * 32, zu = y => GH + (y - ym) * GN, fest = [], klar = [], q = 32 - GN, a = GH - ym * GN;
      let xa = 1e9, xe = -1e9, ya = 1e9, ye = -1e9; const setz = (sx, sy, d, c, al) => { (al === 256 ? fest : klar).push([sx + OX, sy + OY, d, c, al]); xa = Math.min(xa, sx + OX); xe = Math.max(xe, sx + OX); ya = Math.min(ya, sy + OY); ye = Math.max(ye, sy + OY); };
      for (let sy = Math.floor((x0 + y0) * 16 - zu(y0)) - 1; sy <= (x1 + y1) * 16 - zu(y1) + 6; sy++) for (let sx = Math.floor((x0 - y1) * 32) - 1; sx <= (x1 - y0) * 32 + 1; sx++) {
        const D = (sx + .5) / 32, y = (sy + .5 - 16 * D + a) / q, x = D + y, d = Math.round(48 * (x + y) + zu(y)); if (x < x0 || x >= x1 || y < y0 || y >= y1) {      // untere Kante des Rahmens, drei Punkte dick
          for (let k = 1; k <= 3; k++) { const Y = (sy - k + .5 - 16 * D + a) / q, X = D + Y; if (X >= x0 && X < x1 && Y >= y0 && Y < y1) { setz(sx, sy, Math.round(48 * (X + Y) + zu(Y)) - 1, k === 3 ? 0x2c3640 : 0x8494a2, 256); break; } } continue; }
        const u = (x - x0) * 32, v = (y - y0) * 32; let c, al = 256; if (u < 2 || v < 2 || u > W - 2 || v > H - 2) c = u < 1 || v < 1 ? 0xeaf2f6 : 0xb4c2cc; else { const r = (u - 2) % 10, m = Math.abs(v - H / 2) < 1; if (m) c = 0xa8b8c4; else if (r > 6) { c = (v % 8) < 1 ? 0x5a7cc0 : 0x2c4a8e; al = 70; } else { c = 0xc4e6f0; al = 26; } }
        setz(sx, sy, d, c, al);
      }
      const f = [...fest, ...klar.filter(p => p[4] === 70)].map(([X, Y, d, c, al]) => { let k = TON.findIndex(t => t[0] === c); if (k < 0) k = TON.push([c, al]) - 1; return [X, Y, d, k]; });
      // Glanz: Glaspunkte nach ihrer Schräge sortiert, je Bild wird nur der Streifen angefasst, der gerade leuchtet
      const g = klar.map(([X, Y, d]) => [X, Y, d, Math.floor(X + Y * .8) % 520]).sort((a, b) => a[3] - b[3]), ab = new Int32Array(521); for (const p of g) ab[p[3] + 1]++; for (let k = 0; k < 520; k++) ab[k + 1] += ab[k];
      scheiben.push({ f: new Int32Array(f.flat()), g: new Int32Array(g.map(p => p.slice(0, 3)).flat()), ab, x: (x0 + x1) / 2, y: ym, xa, xe, ya, ye, n: i + b * 5 });
    } });
  }
  function zeichnen(T, P) {
    if (!scheiben) glasBauen(); const { x: bx, y: by, w, h } = P.blick, buf = P.buf, zb = P.zb, son = Licht.T.son[0], gl = 86 + 70 * son | 0, A = son > .05 ? gl : 46;
    for (const s of scheiben) {
      if (s.xe < bx || s.xa > bx + w || s.ye < by || s.ya > by + h) continue; const li = Licht.bei(s.x, s.y, GH), nk = 1 - (li.nebel || 0) * .8, r = li[0] * nk, g = li[1] * nk, b = li[2] * nk, f = s.f, q = s.g, voll = v => v > 255 ? 255 : v | 0;
      TON.forEach(([c, al], k) => { const m = al / 256; ton[k * 4] = voll((c >> 16) * r) * m; ton[k * 4 + 1] = voll((c >> 8 & 255) * g) * m; ton[k * 4 + 2] = voll((c & 255) * b) * m; ton[k * 4 + 3] = 256 - al; });
      for (let n = 0, e = f.length; n < e; n += 4) {
        const X = f[n] - bx, Y = f[n + 1] - by; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const i = Y * w + X, d = f[n + 2]; if (d < zb[i]) continue; const k = f[n + 3] << 2, m = ton[k + 3];
        if (m === 0) { zb[i] = d; buf[i] = 0xff000000 | ton[k + 2] << 16 | ton[k + 1] << 8 | ton[k]; } else { const o = buf[i] | 0; buf[i] = 0xff000000 | ((o >> 16 & 255) * m >> 8) + ton[k + 2] << 16 | ((o >> 8 & 255) * m >> 8) + ton[k + 1] << 8 | ((o & 255) * m >> 8) + ton[k]; }
      }
      const R = voll(196 * r + 70) * A >> 8, G = voll(230 * g + 74) * A >> 8, U = voll(240 * b + 70) * A >> 8, M = 256 - A, w0 = Math.floor(P.zeit * 9 + s.n * 97) % 520;
      for (let t = 0; t < 26; t++) { if (t > 14 && t < 21) continue; const z = (t - w0 + 520) % 520; for (let n = s.ab[z] * 3, e = s.ab[z + 1] * 3; n < e; n += 3) { const X = q[n] - bx, Y = q[n + 1] - by; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const i = Y * w + X; if (q[n + 2] < zb[i]) continue; const o = buf[i] | 0; buf[i] = 0xff000000 | ((o >> 16 & 255) * M >> 8) + U << 16 | ((o >> 8 & 255) * M >> 8) + G << 8 | ((o & 255) * M >> 8) + R; } }
    }
  }

  /* ================= Teil 3: die Herde ================= */
  // Reihenfolge: 0 ist Distel. c Deckel, s Streifen, b Blütenart, dazu eine Eigenheit
  const HERDE = [
    ['Distel', 0xe6ecdc, 0x9a5ac8, 'Leitroboter'],
    ['Klette', 0xe8dcc4, 0x8a5a48, 'Bleibt gern an Leuten hängen. Enno hat sie einmal bis zum Teich hinter sich hergezogen, ohne es zu merken.'],
    ['Quecke', 0xdde6c4, 0x7f9a3e, 'Kommt überall durch und überall wieder. Lässt sich nicht abschalten, nur überreden.'],
    ['Melde', 0xe4e0d0, 0x5f8a6a, 'Meldet alles. Käfer, Wolken, Spaziergänger. Meistens stimmt es.'],
    ['Vogelmiere', 0xf4f0e2, 0x6fae5a, 'Die Kleinste. Die Meisen fahren auf ihr mit und steigen am Ende der Reihe aus.'],
    ['Winde', 0xf0e6ec, 0xe08ab0, 'Fährt nie ganz gerade. Trifft trotzdem jedes Unkraut.'],
    ['Hirtentäschel', 0xe2e8d4, 0xc8a24a, 'Hebt alles auf, was herumliegt, und legt es Enno vor die Stufe. Gestern war es ein Milchzahn.'],
    ['Kamille', 0xf6f2e2, 0xf0b82e, 'Beruhigt die anderen. Keiner weiß, wie sie das macht. Sie fährt nur daneben her.'],
    ['Giersch', 0xdce4d8, 0x4f7f5a, 'Sein linkes Hinterrad ist ein Einmachglasdeckel. Er besteht darauf.'],
    ['Löwenzahn', 0xf4ecc8, 0xf2b01e, 'Früh auf, spät im Bett. Fährt nach der Sonne, auch wenn die Reihe woanders langgeht.'],
    ['Schachtelhalm', 0xd8e2da, 0x3f7a6a, 'Das älteste Modell. Erzählt gern von früher, also von 2036.'],
    ['Mohn', 0xf0e4d8, 0xd8402e, 'Schläft im Stehen, im Fahren und beim Jäten. Jätet dabei erstaunlich genau.']];
  const A0 = .24, DA = (PI - .48) / 10, platz = i => { const a = A0 + (i - 1) * DA; return [MITTE[0] + cos(a) * RK, MITTE[1] + sin(a) * RK, a + PI]; };      // Ladekissen 1 bis 11, Blick zur Stufe
  const REVIER = [0, 0, 1, 2, 3, 4, 5, 0, 1, 2, 3, 4], DHEIM = [62.35, 26.75, 1], DPLANE = [62.35, 28.3, 3], fachPlane = n => [60.45 + (n % 4) * .62, 27.2 + (n / 4 | 0) * .56, -PI / 2];

  /* Aussehen. kurs 0..31, st: f Radphase 0..5, nick, roll, lid 0 wach 1 schmal 2 zu, bl Blüte 0..4 offen, nei Neigung der Antenne, kr: Kraut in der Schale */
  let BA = null; const FUSS = 5.4;
  const BLUETE = {                                       // zeichnet die Blüte um (0, 0, 0), o: 0 zu .. 1 offen
    0: (B, o) => { B.teil(); B.ei(0, 0, 0, 2.6, 2.6, 2.5, (a, b, c) => (Math.floor(a * 3 + 9) + Math.floor(b * 3 + c * 3 + 9)) & 1 ? 0x6f9a5a : 0x4f7a48); B.teil(); for (let i = 0; i < 9; i++) { const w = i / 9 * TAU, r = (i % 3 ? 3.2 : 1.2) * (.35 + .65 * o); B.glied([cos(w) * 1, sin(w) * 1, 1.6], [cos(w) * r, sin(w) * r, 5 + (i % 3 ? 0 : 1)], .9, .8, i & 1 ? 0xb06ae0 : 0x8a48c0); } },
    1: (B, o) => { B.teil(); B.ei(0, 0, .5, 3, 3, 3, 0x8a5a48); for (let i = 0; i < 14; i++) { const w = i * 2.4, h = 1 - i / 7; B.strich([cos(w) * 2.4, sin(w) * 2.4, h * 2.6 + .5], [cos(w) * (3 + o * 1.6), sin(w) * (3 + o * 1.6), h * 3.8 + 1], i & 1 ? 0xc84a90 : 0x6a4034); } },
    2: (B, o) => { B.teil(); for (let i = 0; i < 6; i++) B.glied([0, (i & 1 ? 1 : -1) * .7, i * 1.5 - 1], [0, (i & 1 ? 1 : -1) * (1.2 + o * 1.5), i * 1.5 + 1.4], 1, .5, i & 1 ? 0xb8c860 : 0x90a848); },
    3: (B, o) => { B.teil(); for (let i = 0; i < 7; i++) { const w = i * 2.4; B.ei(cos(w) * 1.7 * o, sin(w) * 1.7 * o, i * 1.1 - 1, 1.5, 1.5, 1.3, i & 1 ? 0x9ac8a0 : 0x6fa07a); } },
    4: (B, o) => { B.teil(); for (let i = 0; i < 5; i++) { const w = i / 5 * TAU; B.ei(cos(w) * 2.6 * (.4 + .6 * o), sin(w) * 2.6 * (.4 + .6 * o), 1.5 * (1 - o), 1.7, 1.5, .9, 0xffffff); } B.teil(); B.ei(0, 0, .8, 1.1, 1.1, 1.1, 0xe8d060); },
    5: (B, o) => { B.teil(); for (let i = 0; i < 4; i++) B.walze(0, 0, i * 1.2 - 1, .9 + i * (.35 + .75 * o), 1.4, 2, (a, b, c) => Math.abs(sin(Math.atan2(b, a) * 2.5)) < .3 ? 0xffffff : i > 2 ? 0xf0a0c4 : 0xf8dcea); },
    6: (B, o) => { B.teil(); for (let i = 0; i < 5; i++) { const w = i * 2.5; B.glied([0, 0, i * 1.4 - 2], [cos(w) * 3 * (.4 + .6 * o), sin(w) * 3 * (.4 + .6 * o), i * 1.4 - 1], .5, 1.3, t => t > .5 ? 0xe4c25a : 0x7f9a4e); } B.ei(0, 0, 5.4, 1.4, 1.4, 1, 0xffffff); },
    7: (B, o) => { B.teil(); for (let i = 0; i < 9; i++) { const w = i / 9 * TAU, r = 3.8 * (.35 + .65 * o); B.glied([cos(w), sin(w), .4], [cos(w) * r, sin(w) * r, 2.4 * (1 - o) - .6], .95, .85, i & 1 ? 0xffffff : 0xe8ecf0); } B.teil(); B.ei(0, 0, 1, 1.9, 1.9, 1.6, 0xf4bc28); },
    8: (B, o) => { B.teil(); for (let i = 0; i < 7; i++) { const w = i / 6 * TAU, r = i < 6 ? 3.6 * (.3 + .7 * o) : 0; B.strich([0, 0, -2], [cos(w) * r, sin(w) * r, 1.6], 0x5f8a4a); B.ei(cos(w) * r, sin(w) * r, 2, 1.4, 1.4, 1, i & 1 ? 0xf4f6ea : 0xffffff); } },
    9: (B, o) => { B.teil(); B.ei(0, 0, -.6, 2, 2, 1.6, 0x6f9a44); B.teil(); B.ei(0, 0, 1, 1.6 + 2.4 * o, 1.6 + 2.4 * o, 2.2, (a, b) => Math.hypot(a, b) < .4 ? 0xe89a18 : (Math.floor(Math.atan2(b, a) * 4 + 20) & 1) ? 0xffd83a : 0xf4bc20); },
    10: (B, o) => { B.teil(); for (let k = 0; k < 4; k++) { const r = (3.6 - k * .7) * (.3 + .7 * o); for (let i = 0; i < 7; i++) { const w = i / 7 * TAU + k * .4; B.strich([0, 0, k * 2.2 - 3], [cos(w) * r, sin(w) * r, k * 2.2 - 1.6], k & 1 ? 0x5fa884 : 0x3f8a6a); } } B.ei(0, 0, 6, 1.1, 1.1, 1.8, 0xc8a46a); },
    11: (B, o) => { B.teil(); for (let i = 0; i < 4; i++) { const w = i / 4 * TAU + .4; B.ei(cos(w) * 1.9 * (.4 + .6 * o), sin(w) * 1.9 * (.4 + .6 * o), .8 + (1 - o), 2.4, 2.4, 1.6 + (1 - o) * 1.2, i & 1 ? 0xe84a34 : 0xd03624); } B.teil(); B.ei(0, 0, 2, 1.2, 1.2, 1, 0x2a2030); },
  };
  function koerper(k, i, st) {
    const B = BA, [, C, S] = HERDE[i], p = (st.f || 0) / 6 * TAU / 3, klein = i === 4 ? .9 : i === 0 ? 1.12 : 1;
    return B.hol('feld' + i + ',' + k + ',' + B.schl(st), () => B.forme(64, 72, 32, 52, k / 2, () => {
      for (const s of [-1, 1]) for (const a of [-9.6, 0, 9.6]) { const deckel = i === 8 && s > 0 && a < 0; B.teil(); B.walze(a, s * 8.8, 4.1, 4.1, 3, 1, (x, y, z) => { const r = Math.hypot(x, z), w = Math.atan2(z, x) - p; return deckel ? (r > .84 ? 0xb08a30 : (Math.floor(w * 3 + 60) & 1) && r > .6 ? 0xf0cc60 : 0xe0b440) : r > .66 ? (Math.floor(w * 4.78 + 60) & 1 ? 0x3a3c42 : 0x565a62) : r < .24 ? 0xf0f0e8 : Math.abs(sin(w * 1.5)) < .42 ? S : 0xd8d8cc; }); }
      B.lage(0, 0, FUSS, 0, (st.nick || 0) * .05, (st.roll || 0) * .05, () => {
        B.teil(); B.kasten(-11, -6.6, -1.4, 11, 6.6, 2, 0x4a4e55);
        // Schale hinten für gezupftes Kraut
        B.teil(); B.kasten(-13.4, -5.6, 1, -6, 5.6, 8, (a, b, c) => c > .97 ? (Math.abs(a) > .75 || Math.abs(b) > .82 ? 0xc89a5a : 0x3a2c1e) : (Math.floor(c * 3 + 5) + Math.floor((Math.abs(a) > .98 ? b : a) * 4 + 8)) & 1 ? 0xd8a860 : 0xb8884a); for (let q = 0; q < Math.min(5, st.kr || 0); q++) { B.teil(); B.glied([-9.6 + hash(q, 3) * 2, hash(q, 4) * 7 - 3.5, 7], [-11 + hash(q, 5) * 5, hash(q, 6) * 11 - 5.5, 10.5], 1.3, .7, q & 1 ? 0x6fa84a : 0x4f8a3c); }
        B.teil(); B.rund(1.6, 0, 6, 10.6 * klein, 7.8 * klein, 5.6, 3.4, (a, b, c) => { if (c > .5 && Math.abs(a + .12) < .62 && Math.abs(b) < .74) return Math.abs(a + .12) > .54 || Math.abs(b) > .65 ? 0xb8c4cc : Math.abs((a + 2) * 4 % 1) < .16 || Math.abs((b + 2) * 3.4 % 1) < .16 ? 0x4a6cae : 0x26407c; if (c > .06 && c < .34) return S; if (i === 1 && a < 0 && b > .4 && c < 0) return 0xc85a48; return c < -.6 ? mul(C, .72) : C; });
        for (const s of [-1, 1]) B.punkt(12.2, s * 3.1, 5.6, st.lid === 2 ? ['...', 'ddd'] : st.lid === 1 ? ['kkk', 'eee'] : ['kek', 'eee', 'kek'], { k: 0x24343c, e: 0xc8fff0, d: 0x3a5a58 }, 8, st.lid === 2 ? 0 : 1);
        if (i === 9) { B.teil(); B.ei(9.5, 0, .4, 2, 2, 2, 0xf0c848); } if (i === 3) { B.teil(); B.glied([-2, 5, 11], [-2, 5, 15], .8, .8, 0x59616e); B.ei(-2, 5, 15.6, 1.4, 1.4, 1.2, 0xff8a3a, 1); }
        const n = (st.nei || 0), h = 13 + (i === 10 ? 3 : i === 0 ? 4 : 0), o = (st.bl === undefined ? 4 : st.bl) / 4, zu = (1 - o) * 3, X = -4 - n * .9 + zu, Z = 11 + h - Math.abs(n) * .3 - zu * 1.2; B.teil(); B.glied([-3.4, 0, 11], [-3.6 - n * .3, 0, 11 + h * .55], .8, .7, 0x6a8a4a); B.glied([-3.6 - n * .3, 0, 11 + h * .55], [X, 0, Z], .7, .6, 0x7a9a54); if (i !== 2) { B.teil(); B.ei(-5.2 - n * .2, 1.6, 11 + h * .5, 2, 1, .8, 0x7fae4e); }
        B.lage(X, 0, Z + 1.4, 0, -n * .06 + (1 - o) * .7, 0, () => BLUETE[i](B, o));
      });
    }, { lz: 2 }));
  }

  /* Greifer: zwei dünne Arme, live gezeichnet, damit sie wirklich weich laufen. zi: Ziele beider Hände im Modell, auf: Öffnung der Finger, kraut 0..1 */
  const RUHR = [[13, -5.4, 9.4], [13, 5.4, 9.4]], LANG = 10.4;
  function arme(P, x, y, z, k, a, nick = 0) {
    const [X, Y, D] = P.scr(x, y, z), H = BA.hell(P, x, y, z), pkt = p => { const q = BA.stelle(k, p[0], p[1], p[2], nick * .05, 0, [0, 0, FUSS]); return [X + q[0], Y + q[1], D + q[2]]; }, L = [];
    a.zi.forEach((Z, i) => { const s = i ? 1 : -1, S = [8.4, s * 6.4, 10.4], d = Z.map((v, j) => v - S[j]), n = Math.hypot(...d) || 1, l = Math.min(LANG * 2 - .4, n), E = S.map((v, j) => v + d[j] / n * l), h = Math.sqrt(Math.max(0, LANG * LANG - l * l / 4)), M = [(S[0] + E[0]) / 2, (S[1] + E[1]) / 2 + s * h * .45, (S[2] + E[2]) / 2 + h * .85], A = pkt(S), B = pkt(M), C = pkt(E); L.push([[...A, .9, 0x8a949e], [...B, .8, 0x8a949e]], [[...B, .8, 0xe0b048], [...C, .6, 0xe0b048]]); const f = .8 + (a.auf[i] || 0) * 1.4; for (const q of [-1, 1]) { const F = pkt([E[0] + 1.6, E[1] + q * f, E[2] - 2.6]); L.push([[...C, .3, 0x59616e], [...F, .2, 0x59616e]]); } if (a.kraut && a.hand === i) { const w = pkt([E[0] + 1.6, E[1], E[2] - 2.6]); a.wo = w; } });
    Roboter.gliedLive(P, H, L); if (a.wo) { const [u, v, d] = a.wo, G = [H(0x7fc050), H(0x4f8f38), H(0xe8dcc0)]; for (const [i, j, c] of [[0, 0, 1], [-1, -1, 0], [1, -1, 0], [-2, -2, 0], [2, -2, 1], [0, -2, 0], [0, -3, 1], [0, 1, 2], [0, 2, 2], [-1, 3, 2]]) P.dot(u + i, v + j, d + 16, G[c]); }
  }
  /* Einmal jäten: v Sekunden seit Anfang, D Dauer, h Zufall. Hinschauen, greifen, zupfen (es gibt einen Ruck), nach hinten in die Schale, zurück */
  function jaet(v, D, h) {
    const hand = h < .5 ? 0 : 1, s = hand ? 1 : -1, e = Math.min(1, (D - .1) / 3), Z = [15 + h * 5, s * (6 + ((h * 7) % 1) * 7), 3.2], HOCH = [15, s * 9, 17], SCH = [-7.4, s * 3, 19]; v /= e; const R = RUHR[hand], weg = [[0, R], [.55, [Z[0], Z[1], 10]], [.85, Z], [1.15, Z], [1.38, [Z[0] - 1, Z[1], 8]], [1.7, HOCH], [2.3, SCH], [2.5, SCH], [3, R]];
    let i = 0; while (i < weg.length - 2 && weg[i + 1][0] <= v) i++; const a = weg[i], b = weg[i + 1], k = zw(a[0], b[0], v), p = a[1].map((q, j) => misch(q, b[1][j], k)), zi = [RUHR[0], RUHR[1]].map(q => q.slice()); zi[hand] = p; const o = 1 - hand; zi[o][2] += sin(v * 3) * .8;
    const auf = [0, 0]; auf[hand] = zw(.3, .7, v) - zw(.95, 1.1, v) + zw(2.32, 2.45, v) - zw(2.6, 2.9, v); const ruck = v > 1.38 ? Math.exp(-(v - 1.38) * 3.4) * sin((v - 1.38) * 13) : 0;
    return { zi, auf, hand, kraut: v > 1.12 && v < 2.38 ? 1 : 0, nick: -1.6 * (zw(.3, .8, v) - zw(1.2, 1.4, v)) + ruck * 2.4, nei: -1.4 * (zw(.3, .8, v) - zw(1.2, 1.5, v)) + ruck * 3.2, lid: v > 1.02 && v < 1.36 ? 1 : 0 };
  }
  const RUH = t => ({ zi: [[RUHR[0][0], RUHR[0][1], RUHR[0][2] + sin(t * 1.7) * .5], [RUHR[1][0], RUHR[1][1], RUHR[1][2] + sin(t * 1.7 + 1) * .5]], auf: [0, 0] });

  /* ---------- Tagesprogramm der elf ----------
     Abschnitte: { a: art, t0, t1, … }. Alle nehmen dieselbe Straße (Spur, rechter Feldrand, Tor, Bogen) im selben Tempo und passieren das Tor im festen Abstand, deshalb fährt nie einer in den anderen */
  const V = 1.15, TOR = [XE, 28.55], TA = Math.atan2(TOR[1] - MITTE[1], TOR[0] - MITTE[0]), ABST = 1.35, dw = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
  const laenge = p => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };
  const bogen = i => { const a = A0 + (i - 1) * DA, l = [], n = 10; for (let k = 0; k <= n; k++) { const w = TA + (a - TA) * k / n; l.push([MITTE[0] + cos(w) * (RK + .55), MITTE[1] + sin(w) * (RK + .55)]); } l.push(platz(i).slice(0, 2)); return l; };
  const drehzeit = d => Math.abs(d) < .06 ? 0 : .3 + Math.abs(d) / PI * 1.2;
  const tage = {}; let rech = 0;
  function programm(d) {
    if (tage[d]) return tage[d]; const s = z => Buch.sek(z), R = HERDE.map((_, i) => { if (!i) return null; const p = platz(i); return { i, segs: [], x: p[0], y: p[1], k: p[2], t: 0, sp: SPUR[REVIER[i]], vor: hash(i, 7) < .5 ? 1 : -1, nr: 0 }; });
    if (d === 6) programm(5).forEach((l, i) => { if (!i) return; const e = l[l.length - 1]; Object.assign(R[i], { x: e.x1, y: e.y1, k: e.k1, fach: e.fach }); });
    const steh = (r, bis, a, o = {}) => { if (bis <= r.t) return; r.segs.push(Object.assign({ a, t0: r.t, t1: bis, x0: r.x, y0: r.y, x1: r.x, y1: r.y, k0: r.k, k1: r.k }, o)); r.t = bis; };
    const dreh = (r, k) => { const q = dw(r.k, k), z = drehzeit(q); if (z) steh(r, r.t + z, 'dreh', { k1: r.k + q }); r.k += q; };
    const dauer = (p, rk) => laenge(p) / V + .6, fahr = (r, p, o = {}) => { const L = laenge(p), c = [0]; for (let i = 1; i < p.length; i++) c.push(c[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const e = p[p.length - 1], f = p[p.length - 2], t1 = r.t + L / V + .6, k = Math.atan2(e[1] - f[1], e[0] - f[0]) + (o.rueck ? PI : 0); r.segs.push(Object.assign({ a: 'fahrt', t0: r.t, t1, p, c, L, x1: e[0], y1: e[1], k0: r.k, k1: k }, o)); r.x = e[0]; r.y = e[1]; r.k = k; r.t = t1; };
    const winkel = p => Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]);
    // vom Schlafplatz oder vom Fach unter der Plane auf die Reihe
    const hinaus = (ab, ein) => { const l = R.slice(1); l.sort((a, b) => ein ? b.fach - a.fach : a.i <= 4 && b.i > 4 ? -1 : b.i <= 4 && a.i > 4 ? 1 : Math.abs(A0 + (a.i - 1) * DA - TA) - Math.abs(A0 + (b.i - 1) * DA - TA)); let tor = ab;
      const plan = l.map(r => { r.ziel = 56 + hash(r.i, d, 3) * 6; const rein = [[XE, r.sp], [r.ziel, r.sp]]; if (ein) { const q = [r.x, 28.8], z1 = dauer([[r.x, r.y], q]), kz = drehzeit(PI / 2); return { r, vorTor: z1 + kz + .3 + (Math.hypot(TOR[0] - q[0], TOR[1] - q[1])) / V, teile: [[[r.x, r.y], q], [q, TOR, ...rein]] }; } const p = bogen(r.i).reverse(), g = [...p, ...rein], w = drehzeit(dw(r.k, winkel(g))); return { r, vorTor: w + .3 + laenge([...p.slice(0, -1), TOR]) / V, teile: [g] }; });
      plan.forEach((q, n) => { tor = Math.max(tor + (n ? (ein ? (q.r.fach % 4 === 3 ? 3.6 : 1.9) : ABST) : 0), ab + q.vorTor); q.tor = tor; }); plan.forEach(q => { steh(q.r, q.tor - q.vorTor, 'wach'); if (ein) { fahr(q.r, q.teile[0], { rueck: 1 }); dreh(q.r, 0); fahr(q.r, q.teile[1]); } else { dreh(q.r, winkel(q.teile[0])); fahr(q.r, q.teile[0]); } }); };
    const jaeten = (r, bis) => { r.vor = cos(r.k) > 0 ? 1 : -1; for (;;) { const h = n => hash(r.i * 31 + r.nr, n, d + 5); r.nr++; const J = 3 + h(1) * 1.1; if (r.t + J + 3 > bis) { steh(r, bis, 'schaut'); return; } if (h(4) < .12) steh(r, r.t + 1.6 + h(5) * 1.6, 'schaut'); else steh(r, r.t + J, 'jaet', { h: h(2) }); const w = .45 + h(3) * .6; if (r.x + r.vor * w > X1 - .15 || r.x + r.vor * w < X0 + .35 + (r.sp > 40 ? .35 : r.sp > 39 ? .15 : 0)) { r.vor *= -1; dreh(r, r.vor > 0 ? 0 : PI); } fahr(r, [[r.x, r.y], [r.x + r.vor * w, r.y]]); } };
    const heim = (ab, plane) => { const l = R.slice(1).map(r => ({ r, p: [[r.x, r.y], [XE, r.sp], TOR] })); l.forEach(q => { q.vorTor = drehzeit(dw(q.r.k, 0)) + .3 + laenge(q.p) / V; }); l.sort((a, b) => a.vorTor - b.vorTor); let tor = ab; l.forEach((q, n) => { tor = Math.max(tor + (n ? ABST : 0), ab + q.vorTor); const r = q.r; steh(r, tor - q.vorTor, 'schaut'); dreh(r, 0); if (plane) { const f = fachPlane(n); r.fach = n; fahr(r, [...q.p, [f[0], 28.8], [f[0], f[1]]]); } else fahr(r, [...q.p, ...bogen(r.i).slice(1)]); }); };
    // Der Tag
    if (d === 6) { R.slice(1).forEach(r => steh(r, s('8:12'), 'schlaf', { plane: 1 })); hinaus(s('8:14'), 1); } else { R.slice(1).forEach(r => steh(r, s('6:20') + hash(r.i, 2) * 3, 'schlaf')); hinaus(s('6:28')); }
    if (d === 4) for (const r of R.slice(1)) { jaeten(r, s('9:58')); const w = Math.atan2(NEST[1] - r.y, NEST[0] - r.x), alt = r.k; steh(r, s('10:00') + hash(r.i, 6) * 1.6, 'schaut'); dreh(r, w); steh(r, s('11:00') + hash(r.i, 8) * 2, 'nest'); dreh(r, alt); r.k = Math.abs(dw(r.k, 0)) < 1 ? 0 : PI; }
    R.slice(1).forEach(r => jaeten(r, s('11:38'))); heim(s('11:40')); R.slice(1).forEach(r => steh(r, s('13:16') + hash(r.i, 2) * 2, 'laden')); hinaus(s('13:20'));
    const fe = d === 5 ? '17:00' : '17:44'; R.slice(1).forEach(r => jaeten(r, s(fe))); heim(s(fe), d === 5); R.slice(1).forEach(r => steh(r, Buch.DAUER + 1, 'schlaf', d === 5 ? { plane: 1, fach: r.fach } : {}));
    return tage[d] = R.map(r => r && r.segs);
  }
  // Lage eines Roboters ohne Ausweichen
  function roh(i, d, t) {
    const l = programm(d)[i]; let a = 0, b = l.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (l[m].t0 <= t) a = m; else b = m - 1; } const s = l[a], v = t - s.t0, D = s.t1 - s.t0, k = klemm(v / D);
    if (s.a !== 'fahrt') return { s, v, D, x: s.x0, y: s.y0, k: s.k0 + (s.k1 - s.k0) * weich(k), rad: s.a === 'dreh' ? weich(k) * (s.k1 - s.k0) * 5 : 0, tempo: 0 };
    // gleichmäßige Fahrt mit Anfahren und Abbremsen über je 0.6 Sekunden, Strecke so gewählt, dass alle in der Mitte genau V fahren
    const q = .6, w = v < q ? V * v * v / 2 / q : v > D - q ? s.L - V * (D - v) ** 2 / 2 / q : V * (v - q / 2), L = klemm(w, 0, s.L), bei = u => { u = klemm(u, 0, s.L); let j = 1; while (j < s.c.length - 1 && s.c[j] < u) j++; const e = s.c[j] > s.c[j - 1] ? (u - s.c[j - 1]) / (s.c[j] - s.c[j - 1]) : 1; return [misch(s.p[j - 1][0], s.p[j][0], e), misch(s.p[j - 1][1], s.p[j][1], e)]; };
    const r = Math.min(.34, L, s.L - L), A = bei(L - r), B = bei(L + r), M = bei(L); let w2 = r > .02 ? Math.atan2(B[1] - A[1], B[0] - A[0]) + (s.rueck ? PI : 0) : L < s.L / 2 ? s.k0 : s.k1; return { s, v, D, x: (A[0] + B[0] + 2 * M[0]) / 4, y: (A[1] + B[1] + 2 * M[1]) / 4, k: w2, rad: (s.rueck ? -1 : 1) * L * 11, tempo: v < q ? v / q : v > D - q ? (D - v) / q : 1, brems: v > D - q ? 1 : 0 };
  }
  const merk = {};
  function lage(i, T) {                                  // mit Ausweichen und Haltung, je Bild nur einmal gerechnet
    const m = merk[i]; if (m && m.t === T.t && m.tag === T.tag) return m; const z = roh(i, T.tag, T.t), sp = SPUR[REVIER[i]], j = HERDE.findIndex((_, n) => n && n !== i && REVIER[n] === REVIER[i]), drin = (q) => klemm(1 - Math.abs(q.y - sp) / .25) * klemm((X1 + .5 - q.x) / .5);
    let dy = 0; if (j > 0) { const p = roh(j, T.tag, T.t), a = drin(z) * drin(p); if (a > 0) dy = (i < j ? -1 : 1) * .24 * weich(klemm((1.45 - Math.abs(p.x - z.x)) / .8)) * a; }
    const s = z.s, v = z.v, o = { t: T.t, tag: T.tag, x: z.x, y: z.y + dy, z: 0, k: z.k, a: s.a, s, tempo: z.tempo, bl: 4, lid: 0, nick: 0, nei: 0, roll: 0, arm: RUH(T.t + i), plane: s.plane, rad: z.rad };
    if (s.a === 'jaet') { const q = jaet(v, z.D, s.h); o.arm = q; o.nick = q.nick; o.nei = q.nei; o.lid = q.lid; } else if (s.a === 'fahrt') { const b = z.brems ? -(1 - z.tempo) : (1 - z.tempo); o.nick = (v < .6 ? 1.2 * sin(klemm(v / .6) * PI) : z.brems ? -1.2 * sin(z.tempo * PI) : 0) + sin(z.rad * 1.3 + i) * .35; o.nei = z.tempo * 2 + sin(T.t * 7 + i) * .7; }
    else if (s.a === 'schaut' || s.a === 'nest') { const u = (T.t * .4 + hash(i, 3) * 5) % 2.4; o.nei = sin(T.t * 1.3 + i) * .8; o.lid = u < .08 ? 1 : 0; if (s.a === 'nest') { o.nick = -1.1 * zw(0, 1, v) * zw(0, 1, z.D - v); o.nei -= 1.4; } } else if (s.a === 'laden') { o.lid = v > .8 && z.D - v > .8 ? 1 : 0; o.nei = sin(T.t * 1.6 + i) * .7; o.ladet = zw(0, 1, v) * zw(0, 1, z.D - v); }
    else if (s.a === 'schlaf') { const ein = s.t0 > 1 ? v : 9, aus = s.t1 < Buch.DAUER ? s.t1 - T.t : 9, e = Math.min(ein, aus); o.bl = 4 * (1 - zw(.4, 2.4, e)); o.lid = e > 1.8 ? 2 : e > .9 ? 1 : 0; o.nick = -1 * zw(.6, 2.4, e) + sin(T.t * 1.2 + i * 1.7) * .25; o.nei = -2.4 * zw(.4, 2.4, e) + sin(T.t * 1.2 + i * 1.7) * .4; o.ladet = .35 * zw(1, 3, e); o.traum = zw(2, 5, e); }
    if (s.a === 'wach') o.lid = v % 1.7 < .1 ? 1 : 0; if (i === 11 && o.lid === 0 && Math.sin(T.t * .7) > .2) o.lid = 1; if (i === 5) o.k += sin(z.rad * .25) * .12 * z.tempo;
    o.kr = s.a === 'schlaf' || s.a === 'laden' ? 0 : 2 + ((T.t / 40 + i) % 4 | 0); return merk[i] = o;
  }
  const fass = (i, o) => koerper(((Math.round(o.k / TAU * 32) % 32) + 32) % 32, i, { f: ((Math.floor(o.rad || 0) % 6) + 6) % 6, nick: Math.round(o.nick || 0), roll: Math.round(o.roll || 0), lid: o.lid || 0, bl: Math.round(o.bl === undefined ? 4 : o.bl), nei: Math.round(o.nei || 0), kr: o.kr || 0 });
  // Ladelicht unter dem Bauch, nachts ein ruhiges Atmen in den Augen
  function schein(P, o, i, T) { const [X, Y, D] = P.scr(o.x, o.y, 0); if (o.ladet > .02) { const p = .5 + .5 * sin(T.t * 1.9 - i * .5), n = Licht.T.nacht; P.glow(X, Y - 2, 12, o.traum ? 0x8ad8ff : 0xffb85a, o.ladet * (.16 + .3 * p) * (.55 + .7 * n), D - 6); } if (o.traum > .1 && Licht.T.nacht > .2) { const q = BA.stelle(o.k, 12.6, 0, 11), p = .5 + .5 * sin(T.t * .9 + i); P.glow(X + q[0], Y + q[1], 4, 0xc8fff0, .3 * p * o.traum, D + q[2]); } }
  const TUT = { jaet: 'Zupft gerade etwas aus, das hier nicht hingehört.', fahrt: 'Fährt zur nächsten Pflanze.', dreh: 'Wendet.', laden: 'Mittagspause auf dem Kupferkissen.', schlaf: 'Schläft, die Blüte ist zu.', schaut: 'Schaut sich um.', wach: 'Wartet, bis die Reihe an ihm ist.', nest: 'Steht still und schaut zum Nest.' };

  /* ---------- Distel als Figur ---------- */
  const ZUPF = 3.7, SCHRITT = [0, .62, 1.24, .62, 0, -.62, -1.24, -.62];
  function distelTat(name, text, fn) { const alt = Buch.tun[name]; Buch.tu(name, alt ? alt.text : text, (t, o, f, s, d) => { if (f.id !== 'distel') return alt ? alt.fn(t, o, f, s, d) : { pose: 'knie', arm: 'pflanz', f: Math.floor(t * 4) & 7, look: 1 }; if (s.dEnde === undefined) { const l = Buch.bahn('distel', d), i = l.indexOf(s), n = l[i + 1]; s.dEnde = i >= 0 && n ? n.t0 : 1e4; } return fn(t, o, f, s, s.t0 <= 0 ? 1e3 : t, s.dEnde >= Buch.DAUER ? 1e3 : s.dEnde - s.t0 - t); }); if (alt && alt.roh) Buch.tun[name].roh = (t, o, f, s, d) => (f.id === 'distel' ? Buch.tun[name].fn : alt.roh)(t, o, f, s, d); }
  const steht = t => ({ q: { nei: sin(t * 1.3) * 1, ky: 0, lid: (t * .4 + .3) % 2 < .06 ? 1 : 0, arm: RUH(t) } }), KD = s => (s.ort.dir | 0) * PI / 2;
  function dJaetet(t, o, f, s, seit, rest, pflanzt) {     // jätet sich in kleinen Schritten die Gasse hinauf und wieder zurück
    const an = Math.min(zw(0, 1.4, seit), zw(0, 1.4, rest)), j = Math.floor(t / ZUPF), v = t - j * ZUPF, a = SCHRITT[j & 7], b = SCHRITT[j + 1 & 7], vz = Math.sign(b - a), vor = j ? Math.sign(a - SCHRITT[(j + 7) & 7]) : 1, w = KD(s), k = zw(3.05, 3.65, v), weg = misch(a, b, k) * an, dr = zw(2.95, 3.35, v), h = hash(j, 9, 4), q = jaet(Math.min(v, 2.95), 3, h);
    const kn = vor > 0 ? 0 : PI, kb = vz > 0 ? 0 : PI; return { dx: cos(w) * weg, dy: sin(w) * weg, kurs: w + (misch(kn, kb, dr)) * an, q: { rad: weg * 11, nick: q.nick * an, nei: q.nei * an, lid: q.lid, arm: an > .5 ? pflanzt ? Object.assign(q, { kraut: v > .1 && v < 1 ? 1 : 0 }) : q : RUH(t), kr: 3 } };
  }
  const dSchlaf = (t, o, f, s, a, b) => { const e = Math.min(a, b); return { q: { bl: 4 * (1 - zw(.4, 2.4, e)), lid: e > 1.8 ? 2 : e > .9 ? 1 : 0, nick: -zw(.6, 2.4, e) + sin(t * 1.2) * .25, nei: -2.4 * zw(.4, 2.4, e) + sin(t * 1.2) * .4, arm: RUH(t), ladet: .35 * zw(1, 3, e), traum: zw(2, 5, e) } }; };
  function figur() {
    Buch.figur({ id: 'distel', name: 'Distel', art: 'maschine', wesen: 'distel', tempo: 1.15, schatten: 11, rolle: 'Leitroboter der Feldherde', bio: 'Kniehoch, sechs Räder, zwei feine Greifer, eine Antenne wie eine Distelblüte. Distel sagt den elf anderen, wo die nächste Reihe beginnt, und kennt jede Kichererbse am Klang. Sprechen kann er nicht. Enno behauptet, das sei der Grund, warum sie sich so gut verstehen.', satz: 'Es gibt Dinge, für die steht keine Regel im Feld.', will: 'Dass Enno merkt, wofür er da ist.' });
    distelTat('steht', 'steht da', steht); distelTat('wartet', 'wartet', steht); distelTat('jaetet', 'jätet', (t, o, f, s, a, b) => dJaetet(t, o, f, s, a, b)); distelTat('pflanzt', 'pflanzt', (t, o, f, s, a, b) => dJaetet(t, o, f, s, a, b, 1)); distelTat('schlaeft', 'schläft', dSchlaf);
    distelTat('laedt', 'lädt', (t, o, f, s, a, b) => ({ q: { nei: sin(t * 1.6) * .8, lid: 1, arm: RUH(t), ladet: Math.min(zw(0, 1, a), zw(0, 1, b)) } }));
    distelTat('nickt', 'nickt', t => { const v = t % 3.4, k = v < 1.7 ? Math.max(0, sin(v * 7.4)) : 0; return { q: { nick: -k * 2, nei: -k * 2.4 + sin(t) * .5, lid: k > .7 ? 1 : 0, arm: RUH(t) } }; });
    distelTat('schaut', 'schaut', t => ({ q: { nick: -1.1, nei: -1.4 + sin(t * 1.1) * .8, lid: (t * .4) % 2 < .06 ? 1 : 0, arm: RUH(t) } }));
    distelTat('jubelt', 'freut sich', t => { const v = t % 5, k = klemm(v / 2.6); return { kurs: weich(k) * TAU + PI / 4, q: { rad: weich(k) * 16, nei: sin(t * 9) * 2, nick: Math.abs(sin(t * 6)) * 1.2, arm: { zi: [[6, -11, 24 + sin(t * 9) * 2], [6, 11, 24 - sin(t * 9) * 2]], auf: [1, 1] } } }; });
    Wesen.distel = (z, T) => { const q = z.q || {}, k = Wesen.kurs(z), o = Object.assign({}, q, { x: z.x, y: z.y, k, rad: z.geht ? (z.strecke || 0) * 11 : q.rad || 0 }); if (z.geht) { o.nei = 2 + sin(T.t * 7) * .7; o.nick = sin((z.strecke || 0) * 14) * .35; o.kr = 2; o.arm = RUH(T.t); o.bl = 4; o.lid = 0; } z.kurs = k; const alt = z.effekt; z.effekt = (T, P, z) => { arme(P, z.x, z.y, z.z, k, o.arm || RUH(T.t), o.nick); schein(P, o, 0, T); if (alt) alt(T, P, z); }; return fass(0, o); };
    // Grundplan, nur für Tage, an denen das Drehbuch keinen eigenen hat
    const G = (l, t) => ({ text: t }), nacht = ['5:00', DHEIM, 'schlaeft', { text: 'schläft neben der Stufe, die Blüte zu' }], heim = ['18:14', DHEIM, 'steht', { text: 'zählt durch. Elf, und er' }], schlaf = ['18:40', null, 'schlaeft', { text: 'schläft neben der Stufe, die Blüte zu' }], mittag = [['12:00', DHEIM, 'laedt', { text: 'lädt' }], ['13:30', 'acker.reihe.4', 'jaetet', { text: 'jätet einzeln, von links nach rechts' }]];
    Buch.plan('distel', 4, Buch.plaene.distel && Buch.plaene.distel[4] || [nacht, ['6:20', null, 'steht'], ['6:40', 'acker.reihe.1', 'jaetet', { text: 'jätet einzeln, von links nach rechts' }], ['9:56', [60.6, 36.4, 0], 'schaut', { text: 'steht vor einem Nest. Keine Regel passt' }], ['11:06', 'acker.reihe.3', 'jaetet', { text: 'jätet um das Nest herum weiter' }], ...mittag, heim, schlaf]);
    Buch.plan('distel', 5, Buch.plaene.distel && Buch.plaene.distel[5] || [nacht, ['6:20', null, 'steht'], ['6:40', 'acker.reihe.2', 'jaetet', { text: 'jätet einzeln. Der Wind macht ihn schneller' }], ...mittag, ['16:56', [64.1, 29.7, 2], 'steht', { text: 'zählt die Herde durchs Tor' }], ['17:44', DPLANE, 'steht', { text: 'steht als Letzter vor der Plane' }], ['18:10', null, 'schlaeft', { versteckt: 1 }]]);
    Buch.plan('distel', 6, Buch.plaene.distel && Buch.plaene.distel[6] || [['5:00', DPLANE, 'schlaeft', { versteckt: 1 }], ['8:01', null, 'steht'], ['8:12', 'acker.reihe.2', 'jaetet', { text: 'schaut nach, was der Sturm übrig gelassen hat' }], ...mittag, heim, schlaf]);
    Buch.plan('distel', 'alle', [nacht, ['6:20', null, 'steht', { text: 'wartet, bis alle wach sind' }], ['6:40', 'acker.reihe.1', 'jaetet', { text: 'jätet einzeln, von links nach rechts' }], ['9:20', 'acker.reihe.3', 'jaetet', { text: 'jätet einzeln, von links nach rechts' }], ...mittag, ['15:40', 'acker.reihe.2', 'jaetet', { text: 'jätet, was die anderen übersehen haben. Es ist nichts' }], heim, schlaf]);
  }

  /* ================= Teil 4: Nest, Kreis, Plane ================= */
  const M = (w, h, ax, ay, fn) => { let s; return () => s || (s = PX.model(w, h, ax, ay, () => { PX.reseed(w * 31 + h * 7 + ax); fn(); })); };
  function nest() {
    const [nx, ny] = NEST, ab = Ding.ab(4, '5:00');
    const kreis = Array.from({ length: 13 }, (_, n) => M(80, 60, 40, 30, () => { obj(NOLINE | FLOOR); const bis = (n + 1) / 13 * TAU; for (let i = 0; i < 260; i++) { const a = i / 260 * TAU; if (a > bis) break; const w = a + 2, r = .52 + sin(w * 3) * .012; for (const [q, c] of [[0, 0x3a2616], [-.028, 0x4a3220], [.03, 0xc8a878]]) { const [X, Y, D] = Kit.scr(cos(w) * (r + q), sin(w) * (r + q) * .92, 1); put(X, Y, D + 1, c, 1); } } }));
    Ding.neu({ id: 'nestkreis', x: nx, y: ny, boden: 1, wann: Ding.ab(4, '10:00'), bild: T => kreis[T.tag > 4 ? 12 : klemm((T.t - Buch.sek('10:00')) / 4.5 * 13 | 0, 0, 12)](), name: 'Ein Kreis im Boden', text: 'Mit dem Hirtenstab gezogen. Alles außen herum wird geerntet, alles innen nicht.' });
    Ding.neu({ id: 'nest', x: nx, y: ny, wann: ab, bild: M(50, 40, 25, 26, () => { obj(NOLINE); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = .13 + hash(i, 1) * .1, b = a + .8 + hash(i, 2); line(cos(a) * r, sin(a) * r, 1 + hash(i, 3) * 2, cos(b) * r, sin(b) * r, 1 + hash(i, 4) * 2, [0xc8a860, 0xa8884a, 0xe0c684, 0x8a6a38][i & 3]); } obj(NOLINE); sprite(0, .04, 0, ['.....sksksks.....', '..sskeeeeeeekss..', '.skeewweeewweeks.', '.seewwwbewwbwees.', 'sskeewbeweewweess', '.skeeeewwweeeeks.', '..sskeewbweekss..', '.s..ssssksss..s..'], { e: 0x4a3626, w: 0xeef0e0, b: 0xa89a80, s: 0xd8b870, k: 0x8a6a38 }, 8); }), name: 'Lerchennest', text: 'Vier gesprenkelte Eier, mitten im Weg. Zwölf Roboter haben deswegen angehalten, ohne dass es ihnen jemand gesagt hat.' });
    // Die Lerche: sitzt meistens, morgens steigt sie singend auf und kommt nach einer Weile wieder
    const L = { k: 0x3a2a1c, b: 0xa8865a, h: 0xcaa878, d: 0x7a5c3a, w: 0xf2e6cc, o: 0xd89a4a, a: 0x14100c }, sitzt = [['...kk.....', '..khhk....', '..kahkkk..', 'ookwhbdbkk', '..kwwbdbdk', '...kwwwkk.'], ['...kk.....', '..khhk....', '..khakkk..', '..kwhbdbkk', '..koobdbdk', '...kwwwkk.'], ['..........', '...kkk....', '..khhkkk..', 'ookahbdbkk', '..kwwbdbdk', '...kwwwkk.']].map(r => M(24, 20, 12, 14, () => { obj(NOLINE); sprite(0, 0, 0, r, L, 6); })), flug = [['k........k', '.kbk..kbk.', '..kbkkbk..', '..khhhdk..', '...kwwkk..'], ['..........', 'kkk....kkk', '.kbbkkbbk.', '..khhhdk..', '...kwwkk..'], ['..........', '..........', '..khhhdk..', '.kbkwwkbk.', 'kk......kk']].map(r => M(24, 20, 12, 10, () => { obj(NOLINE); sprite(0, 0, 0, r, L, 6); }));
    const oben = T => { const s = Buch.sek, p = T.tag === 4 ? [[s('6:10'), 34], [s('9:52'), 60], [s('14:10'), 30]] : [[s('6:30'), 34], [s('11:20'), 30], T.tag === 5 ? [1e4, 1] : [s('16:00'), 30]]; for (const [a, d] of p) if (T.t >= a && T.t < a + d) { const v = T.t - a, k = Math.min(zw(0, 7, v), zw(0, 5, d - v)); return { k, v }; } return null; };
    const fx = T => { const o = oben(T); return o ? [nx + sin(o.v * .9) * 1.6 * o.k, ny - .8 * o.k + cos(o.v * .7) * .9 * o.k, 6 + 235 * o.k + sin(o.v * 2.3) * 7 * o.k] : [nx, ny, 5]; };
    Ding.neu({ id: 'lerche', x: T => fx(T)[0], y: T => fx(T)[1], z: T => fx(T)[2], bias: 8, wann: ab, bild: T => { const o = oben(T); if (o) return flug[[0, 1, 2, 1][Math.floor(o.v * 16) & 3]](); const u = T.t % 9; return sitzt[u < 2 ? 1 : u > 8.7 || u > 4 && u < 4.12 ? 2 : 0](); }, name: 'Feldlerche', text: T => oben(T) ? 'Singt so hoch, dass man sie nur hört. Unten warten zwölf und ein Hirt.' : 'Sitzt und rührt sich nicht. Sie hat die Roboter gesehen. Die Roboter haben sie gesehen. Mehr war nicht nötig.' });
  }
  function plane() {                                     // von Samstag 18:00 bis Sonntag 8:05 über der Herde, wird von links nach rechts ausgerollt
    const px0 = 59.95, px1 = 62.85, py0 = 26.92, py1 = 28.78, N = 18, C = 0xd8963a, bild = Array.from({ length: N + 1 }, (_, n) => M(260, 190, 120, 95, () => {
      const bis = px0 + (px1 - px0) * n / N, hoehe = (x, y) => { let h = 24; for (let i = 0; i < 12; i++) { const f = fachPlane(i), e = Math.hypot(f[0] - x, f[1] - y); h = Math.max(h, 24 + 13 * Math.max(0, 1 - (e / .27) ** 1.5)); } const r = Math.min(x - px0, px1 - x, y - py0, py1 - y); return h * Math.min(1, Math.sqrt(klemm(r / .2)) + .02); };
      obj(); if (n) flaeche((u, v) => { const x = px0 + (bis - px0) * u, y = py0 + (py1 - py0) * v; return [x - 61.4, y - 27.85, hoehe(x, y)]; }, Math.ceil((bis - px0) * 86) + 1, 200, (u, v) => { const x = px0 + (bis - px0) * u, y = py0 + (py1 - py0) * v, r = Math.min(x - px0, px1 - x, y - py0, py1 - y); return r < .035 ? 0x8a5a24 : x > 61.9 && x < 62.35 && y > 28.2 && y < 28.55 ? (x < 61.94 || x > 62.31 || y < 28.23 || y > 28.52 ? 0xf2e2c0 : 0x4f8f9a) : Math.abs((x - px0) % .97 - .48) < .012 ? mul(C, .78) : C; }, { face: 1 });
      if (n < N) { obj(); stamm('y', py0 - 27.85, py1 - 27.85, bis - 61.4, n ? 14 : 2, 7 - n / N * 4.5, C, { tex: (a, t) => Math.sin(t * 2 + a * 3) > .8 ? mul(C, .82) : C, ende: (a, b) => { const r = Math.hypot(a, b); return r > 1 ? -1 : (r * 5 | 0) & 1 ? mul(C, .7) : mul(C, 1.12); } }); }
      if (n === N) for (const [x, y, a, b] of [[px0, py1, -.35, .3], [px1, py1, .3, .35], [px1, py0, .35, -.12], [px0, py0, -.35, -.1]]) { obj(NOLINE); line(x - 61.4, y - 27.85, 3, x + a - 61.4, y + b - 27.85, 1, 0xf2ead0); obj(); lathe(x + a - 61.4, y + b - 27.85, 0, 6, .03, 0x9aa4ae, 0xd8e0e6); }
    }));
    const auf = Buch.sek('18:00'), ab = Buch.sek('8:01'), stand = T => T.tag === 5 ? klemm((T.t - auf) / 6) : 1 - klemm((T.t - ab) / 6);
    Ding.neu({ id: 'plane', x: 61.4, y: 27.85, bias: 4, wann: T => T.tag === 5 && T.t >= auf || T.tag === 6 && T.t < ab + 6, bild: T => bild[Math.round(weich(stand(T)) * N)](), name: 'Plane', text: 'Darunter stehen zwölf Feldroboter und hören dem Regen zu. Der Knopf in der Ecke ist von Ennos altem Mantel.',
      effekt: (T, P) => { const g = T.w.regen; if (g < .1 || stand(T) < 1) return; for (let i = 0; i < 40 * g; i++) { const v = P.zeit * 2.6 + hash(i, 1), n = Math.floor(v), e = v - n; if (e > .4) continue; const x = px0 + .2 + hash(i, n, 3) * 2.5, y = py0 + .2 + hash(i, n, 4) * 1.4, [X, Y, D] = P.scr(x, y, 27); for (const s of [-1, 1]) P.add(X + s * (1 + e * 7), Y - 3 - sin(e / .4 * PI) * 3, 0xbcd0e8, .5 * (1 - e / .4), D + 20); } } });
  }
  function herde() {
    const verdeckt = T => T.tag === 5 && T.t > Buch.sek('18:00') + 6 || T.tag === 6 && T.t < Buch.sek('8:01');
    for (let i = 1; i < 12; i++) Ding.neu({ id: 'feld.' + i, x: T => lage(i, T).x, y: T => lage(i, T).y, wann: T => !verdeckt(T), bild: T => fass(i, lage(i, T)), name: HERDE[i][0], text: T => HERDE[i][3] + ' ' + TUT[lage(i, T).a],
      effekt: (T, P) => { const o = lage(i, T), [X, Y] = P.scr(o.x, o.y, 0), B = P.blick; if (X < B.x - 40 || Y < B.y - 20 || X > B.x + B.w + 40 || Y > B.y + B.h + 60) return; P.schatten(o.x, o.y, 0, 12, .3); if (o.a !== 'schlaf') arme(P, o.x, o.y, 0, o.k, o.arm, Math.round(o.nick)); schein(P, o, i, T); } });
  }

  function* bauen() { boden(); yield; yield* pflanzen(); stuetzen(); feigen(); yield; bauwagen(); beiwerk(); yield; }
  function init() { BA = Object.assign({}, Bau); BA.strich = Bau.strich; figur(); nest(); plane(); herde(); }
  return { bauen, init, zeichnen, lage, programm, HERDE, NEST, DHEIM, DPLANE };
})();
