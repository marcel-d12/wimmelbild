'use strict';
/* Menschliche Tätigkeiten: Buch.tu(name, Beschreibung, (t, opt, fig) -> Haltung). Alles hängt nur von t ab, damit Springen und Vorspulen stimmen.
   Haltung: arm (siehe ARM in leute.js), item, f (Phase 0 bis 7), pose nur wenn die Tätigkeit sie erzwingt, dazu Mimik (mouth, joy, sleep, look, sad, wow, zorn, gaze, nod, atem).
   opt.item überschreibt den Gegenstand (0 = keiner), opt.text die Beschreibung, opt.farbe Farbe oder Wäsche, opt.pose die Pose, opt.fang den Fang beim Angeln.
   Wer etwas mitgebracht hat (opt.traegt) und nur dasteht, behält es in der Hand; mit item: 0 legt er es ab.
   effekt(T, P, z): sparsame Teilchen; hp() rechnet Figurenpixel in Szenenpixel um. */
(() => {
  const { hash, mix } = PX, sin = Math.sin, TAU = 6.2832, fl = Math.floor;
  const ph = (t, s, n = 8) => fl((((t / s) % 1) + 1) % 1 * n), eigen = f => hash((f && f.id || 'x').length, (f && f.id || 'x').charCodeAt(0), (f && f.id || 'xx').charCodeAt((f && f.id || 'xx').length - 1));
  // Ablauf aus Abschnitten [Dauer, (u, k) => Haltung]; u = Sekunden im Abschnitt, k = Nummer des Durchgangs
  const folge = (t, l) => { const g = l.reduce((a, e) => a + e[0], 0), k = fl(t / g); let u = t - k * g; for (const [d, fn] of l) { if (u < d) return typeof fn === 'function' ? fn(u, k) : fn; u -= d; } return {}; };
  const einmal = (u, d, n = 8) => Math.min(n - 1, fl(u / d * n));

  /* ---------- Teilchen ---------- */
  const AYP = { sit: -41, floor: -29, knie: -36, lieg: -16 };
  const hp = (P, z, x, y) => { const [X, Y, d] = P.scr(z.x, z.y, z.z || 0), v = z.dir & 3, s = v === 1 || v === 2 ? -1 : 1, h = (AYP[z.pose] || -44) + y - (v > 1 ? Math.max(0, x - 38) * .55 : 0); return [X + s * (x - 34), Y + h, d - h + 6, s]; };
  const teilchen = (T, n, rate, fn) => { for (let i = 0; i < n; i++) { const a = T.t * rate + i / n, k = fl(a); fn(a - k, hash(i, k, 3), hash(i, k, 7), i); } };
  const NOTE = [['..##', '..#.', '..#.', '###.', '##..'], ['.####', '.#..#', '.#..#', '##.##', '##.##']];
  const E = {
    spaene: (x, y, c = 0xecc98e) => (T, P, z) => { const [X, Y, d] = hp(P, z, x, y); teilchen(T, 9, 1.5, (a, p, q) => P.dot(X + (p - .5) * 9, Y + a * a * 24 - q * 3, d, a > .7 ? mix(c, 0x9a7a4a, .4) : c, 1 - a * .5)); },
    splitter: (x, y, c = 0xe3b878) => (T, P, z) => { const [X, Y, d] = hp(P, z, x, y), s = Math.min(1, (z.schlag || 0)); for (let i = 0; i < 7; i++) { const w = 3.4 + hash(i, 5) * 2.6, r = s * (10 + hash(i, 6) * 12); P.dot(X + Math.cos(w) * r, Y + sin(w) * r * .8 + s * s * 14, d, i & 1 ? c : 0xb5834a, 1 - s * .7); } },
    dampf: (x, y, n = 6, st = .34) => (T, P, z) => { const [X, Y, d] = hp(P, z, x, y); teilchen(T, n, .42, (a, p, q) => { const u = X + (p - .5) * 8 + sin(a * 5 + q * 6) * 3, v = Y - a * 24, k = st * sin(a * 3.14); for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1], a > .4 ? [-1, 0] : [0, 0], a > .4 ? [0, -1] : [0, 0]]) P.dot(u + i, v + j, d, 0xffffff, k); }); },
    funken: (x, y) => (T, P, z) => { if (!(z.schlag >= 0 && z.schlag < 1)) return; const [X, Y, d] = hp(P, z, x, y); for (let i = 0; i < 5; i++) { const w = 3.5 + i * .55, r = 3 + z.schlag * 11; P.dot(X + Math.cos(w) * r, Y + sin(w) * r, d, i & 1 ? 0xffe27a : 0xffb03a, 1 - z.schlag); } },
    noten: (x, y, c = 0xfff4d0, n = 2) => (T, P, z) => { const [X, Y, d] = hp(P, z, x, y); teilchen(T, n, .3, (a, p, q, i) => { const g = NOTE[p > .5 ? 1 : 0], u = Math.round(X + (q - .5) * 22 + sin(a * 6 + p * 5) * 4), v = Math.round(Y - a * 32), k = Math.min(1, a * 6, (1 - a) * 3), f = i & 1 ? mix(c, 0xffb860, .5) : c; g.forEach((r, j) => { for (let b = 0; b < r.length; b++) if (r[b] === '#') { P.dot(u + b + 1, v + j + 1, d, 0x1a1410, k * .55); P.dot(u + b, v + j, d + 1, f, k); } }); }); },
    seifen: (x, y) => (T, P, z) => { const [X, Y, d] = hp(P, z, x, y); teilchen(T, 5, .36, (a, p, q) => { const u = X + (p - .5) * 16 + sin(a * 7 + q * 9) * 2, v = Y - a * 20, k = Math.min(1, (1 - a) * 3) * .8; for (const [i, j, c] of q > .5 ? [[1, 0, 0xffffff], [2, 0, 0xcfeaff], [0, 1, 0xcfeaff], [3, 1, 0xa8d8f8], [0, 2, 0xf8d0f0], [3, 2, 0xcfeaff], [1, 3, 0xa8d8f8], [2, 3, 0xcfeaff]] : [[0, 0, 0xffffff], [1, 0, 0xcfeaff], [0, 1, 0xcfeaff], [1, 1, 0xa8d8f8]]) P.dot(u + i, v + j, d, c, k); }); },
    wasser: (x, y, tief = 34) => (T, P, z) => { const [X, Y, d, s] = hp(P, z, x, y); teilchen(T, 14, 1.7, (a, p, q) => { P.dot(X + s * (a * 8 + (p - .5) * 5), Y + a * a * tief + a * 3, d, q > .6 ? 0xe8fbff : 0x8fd0ee, .85); }); },
    staub: (x, y, c, n = 9, tief = 30, rate = 1.1) => (T, P, z) => { const [X, Y, d, s] = hp(P, z, x, y); teilchen(T, n, rate, (a, p, q) => P.dot(X + s * a * 9 + (p - .5) * 14, Y + a * a * tief, d, c, (1 - a) * .8)); },
    schlaf: (x, y) => (T, P, z) => { const [X, Y, d] = z.pose === 'lieg' ? hp(P, z, 24, (z.dir & 3) > 1 ? 6 : -18) : hp(P, z, x, y); teilchen(T, 2, .22, (a, p) => { const u = Math.round(X + a * 9 + sin(a * 7) * 2), v = Math.round(Y - a * 20), n = a > .45 ? 4 : 3, k = Math.min(1, a * 5, (1 - a) * 3) * .9; for (let i = 0; i < n; i++) { P.dot(u + i, v, d + 60, 0xffffff, k); P.dot(u + i, v + n, d + 60, 0xffffff, k); P.dot(u + n - 1 - i, v + i, d + 60, 0xdfe8ff, k); } }); },
    bienen: (x, y) => (T, P, z) => { const [X, Y, d] = hp(P, z, x, y); for (let i = 0; i < 6; i++) { const a = T.t * (1.1 + hash(i, 3) * .9) + i * 2.1, u = X + sin(a) * (12 + i * 3) + sin(a * 2.7) * 3, v = Y + sin(a * 1.4 + i) * 12; P.dot(u, v, d + 8, 0xf2b52e, 1); P.dot(u + 1, v, d + 8, 0x2a1c10, 1); P.dot(u, v - 1, d + 8, 0xf4faff, .7); } },
    schein: (x, y, r, c, a) => (T, P, z) => { const [X, Y, d] = hp(P, z, x, y), g = typeof Licht !== 'undefined' && Licht.helligkeit ? Math.max(.12, Licht.helligkeit('laterne')) : .5; P.glow(X, Y, r, c, a * g * (.9 + .1 * sin(T.t * 7)), d - 40); },
    blitz: (x, y) => (T, P, z) => { const [X, Y, d] = hp(P, z, x, y); if (z.schlag < .5) P.glow(X, Y, 16, 0xffffff, .8 * (1 - z.schlag * 2), d); },
  };
  const mehr = (...l) => (T, P, z) => { for (const e of l) if (e) e(T, P, z); };
  // Laterne und Kerze leuchten auch beim Gehen (bild.js ruft das auf)
  Leute.schein = z => z.item === 'laterne' ? E.schein(z.geht || z.arm !== 'leucht' ? 21 : 54, z.arm === 'leucht' ? 8 : 28, 42, 0xffa844, .75) : z.item === 'kerze' ? E.schein(41, -4, 28, 0xffb04a, .6) : null;

  /* ---------- Ruhe ---------- */
  // Dastehen ohne Langeweile: atmen, Haltung wechseln, umsehen, manchmal am Kopf kratzen
  const HALT = ['down', 'huefte', 'verschr', 'down', 'ruecken', 'taschen', 'down', 'verschr'], KIND = ['down', 'ruecken', 'down', 'huefte', 'down', 'ruecken', 'taschen', 'down'];
  const atem = (t, f) => ({ atem: ph(t + eigen(f) * 3, 3.4) > 3 ? 1 : 0 });
  const hat = opt => opt.item !== undefined ? opt.item : opt.traegt || 0;
  function ruhe(t, opt, f, o = {}) {
    const e = eigen(f), u = t + e * 37, k = fl(u / 12), v = u - k * 12, i = hat(opt), H = f && f.aussehen && f.id && /^(kind|lotte|juri)/.test(f.id) ? KIND : HALT, r = Object.assign({ f: ph(t, 2.4) }, atem(t, f), o);
    if (i) { r.arm = 'down'; r.item = i; } else r.arm = H[fl(hash(k, fl(e * 99)) * 8)];
    if (!i && hash(k, 5, fl(e * 50)) > .86 && v > 4 && v < 6.4) { r.arm = 'kratz'; r.f = ph(v, .8); } r.gaze = v > 7 && v < 9 ? (hash(k, 9) > .5 ? 1 : 2) : 0; return r;
  }
  const tu = (name, text, fn) => Buch.tu(name, text, (t, opt = {}, f, s) => { const r = fn(t, opt, f, s) || {}; if (opt.item !== undefined) r.item = opt.item; if (opt.pose) r.pose = opt.pose; if (opt.arm) r.arm = opt.arm; if (opt.farbe) r.farbe = opt.farbe; for (const k of ['sad', 'zorn', 'wow', 'joy', 'eilig', 'shawl', 'throw', 'schleier', 'mouth']) if (opt[k] !== undefined) r[k] = opt[k]; if (!r.effekt && (r.item === 'laterne' || r.item === 'kerze')) r.effekt = Leute.schein(r); return r; });

  tu('steht', 'steht da', ruhe);
  tu('wartet', 'wartet', (t, o, f) => folge(t + eigen(f) * 9, [[9, () => ruhe(t, o, f)], [2.4, u => hat(o) ? ruhe(t, o, f) : ({ arm: 'halt', look: 1, f: 0 })], [7, () => ruhe(t, o, f, { gaze: 2 })], [3, u => hat(o) ? ruhe(t, o, f) : { arm: 'verschr', look: 1, nod: ph(u, 1) > 4 ? 1 : 0 }]]));
  tu('schaut', 'schaut sich um', (t, o, f) => Object.assign(ruhe(t, o, f), { gaze: [0, 1, 1, 0, 2, 2, 0, 1][fl(t / 1.7) & 7] }, fl(t / 5) % 4 === 2 && !hat(o) ? { arm: 'such', f: ph(t, 4) } : {}));
  tu('sitzt', 'sitzt', (t, o, f) => { const i = hat(o); return Object.assign({ arm: i ? 'down' : ['schoss', 'down', 'schoss', 'verschr'][fl(t / 13 + eigen(f) * 8) & 3], item: i, f: ph(t, 3), gaze: fl(t / 4 + eigen(f) * 5) % 5 === 3 ? 1 : 0 }, atem(t, f)); });
  tu('ruht', 'ruht sich aus', (t, o, f) => Object.assign({ arm: 'schoss', f: ph(t, 4), sleep: fl(t / 7) % 3 ? 1 : 0, mouth: 2 }, atem(t, f)));
  tu('schlaeft', 'schläft', (t, o, f) => Object.assign({ arm: 'schoss', f: ph(t, 4.4), sleep: 1, mouth: ph(t, 4.4) > 5 ? 3 : 0, tilt: 2, effekt: E.schlaf(48, -22) }, atem(t, f)));
  tu('gaehnt', 'gähnt', (t, o, f) => folge(t, [[2.6, u => { const k = einmal(u, 2.6); return { arm: 'gaehn', f: k, mouth: k > 1 && k < 6 ? 7 : 0, sleep: k > 1 && k < 6 ? 1 : 0 }; }], [2.4, u => { const k = einmal(u, 2.4); return { arm: 'streck', f: k, sleep: k > 2 && k < 6 ? 1 : 0 }; }], [3, u => u < 1.4 ? { arm: 'augen', f: ph(u, .6), sleep: 1 } : ruhe(t, o, f, { look: 1 })]]));
  tu('redet', 'redet', (t, o, f) => { const i = hat(o); return Object.assign({ arm: i ? 'down' : fl(t / 6) % 3 === 2 ? 'huefte' : 'rede', item: i, f: i ? ph(t, 3) : ph(t, 3.4, 16), mouth: 2, nod: ph(t, 5) === 3 ? 1 : 0 }, atem(t, f)); });
  tu('hoertzu', 'hört zu', (t, o, f) => { const k = ph(t + eigen(f) * 4, 5, 20); return ruhe(t, o, f, { nod: k === 4 || k === 7 ? 1 : k === 5 || k === 8 ? 2 : 0, gaze: 0, mouth: fl(t / 6) % 3 === 1 ? 2 : 0 }); });
  tu('lacht', 'lacht', (t, o, f) => folge(t, [[2.6, u => ({ arm: 'lach', f: ph(u, .5), joy: 1, mouth: 6 })], [2, u => Object.assign(ruhe(t, o, f), { arm: hat(o) ? 'down' : 'huefte', mouth: 2, joy: u < 1 ? 1 : 0 })], [1.6, u => ({ arm: 'lach', f: ph(u, .5), joy: 1, mouth: 6 })], [2.4, () => ruhe(t, o, f, { mouth: 2 })]]));
  tu('winkt', 'winkt', (t, o, f) => folge(t, [[3.2, u => ({ arm: 'wave', f: ph(u, .8), mouth: 2, joy: u > 2 ? 1 : 0 })], [1.6, () => ruhe(t, o, f, { mouth: 2 })]]));
  tu('zeigt', 'zeigt etwas', (t, o, f) => folge(t, [[3.4, u => ({ arm: 'zeig', f: ph(u, 1.2), gaze: 1 })], [1.8, u => ({ arm: 'rede', f: ph(u, 3, 16) })], [2.6, u => ({ arm: 'zeigrunter', f: ph(u, 1.2), look: 1 })], [2, () => ruhe(t, o, f)]]));
  tu('nickt', 'nickt', (t, o, f) => ruhe(t, o, f, { nod: [0, 1, 2, 1, 0, 1, 2, 1, 0, 0, 0, 0][ph(t, 2.6, 12)], mouth: 2, gaze: 0 }));
  tu('gruebelt', 'grübelt', (t, o, f) => { const i = hat(o); return folge(t + eigen(f) * 6, [[7, u => i ? ruhe(t, o, f, { look: 1 }) : ({ arm: 'kinn', f: ph(u, 2), look: u < 4 ? 1 : 0, gaze: u > 4 ? 1 : 0 })], [2, u => i ? ruhe(t, o, f) : ({ arm: 'kratz', f: ph(u, .8) })], [4, () => ruhe(t, o, f, { look: 1, gaze: 0 })]]); });
  tu('sucht', 'sucht etwas', (t, o, f) => folge(t, [[3, u => ({ arm: 'such', f: ph(u, 3), gaze: u > 1.6 ? 2 : 0 })], [3.2, u => ({ pose: 'buecken', arm: 'zeigrunter', f: ph(u, 1.2), look: 1 })], [2.4, u => ({ arm: 'kratz', f: ph(u, .8) })], [3.6, u => ({ pose: 'knie', arm: 'streichel', f: ph(u, 1.2), look: 1 })]]));
  tu('versteckt', 'versteckt sich', (t, o, f) => folge(t, [[4, u => ({ pose: 'floor', arm: 'schoss', f: 0, look: 1, dz: 0 })], [2.4, u => ({ pose: 'knie', arm: 'such', f: ph(u, 2.4), wow: 1 })], [3, () => ({ pose: 'floor', arm: 'schoss', joy: 1, mouth: 2, f: 0 })]]));

  /* ---------- Alltag ---------- */
  tu('trinkt', 'trinkt etwas', (t, o, f) => folge(t + eigen(f) * 4, [[3, u => { const k = einmal(u, 3); return { arm: 'trink', item: 'mug', f: k, sleep: k > 2 && k < 6 ? 1 : 0, effekt: E.dampf(43, k > 1 && k < 7 ? -6 : 2, 3, .22) }; }], [6, u => Object.assign({ arm: 'halt', item: 'mug', f: ph(u, 3), mouth: u < 1.4 ? 2 : 0, gaze: u > 4 ? 1 : 0, effekt: E.dampf(42, 2, 3, .22) }, atem(t, f))]]));
  tu('isst', 'isst', (t, o, f) => { const b = o.item === 'brot' || o.item === 'kuchen' && 0, i = o.item === undefined ? 'teller' : o.item; return folge(t, [[2, u => { const k = einmal(u, 2); return { arm: b ? 'beiss' : 'iss', item: i, f: k, mouth: k > 2 && k < 6 ? 1 : 0 }; }], [2.6, u => ({ arm: b ? 'beiss' : 'iss', item: i, f: 0, mouth: [0, 3, 0, 2][ph(u, .7, 4)], nod: ph(u, .7, 4) === 1 ? 1 : 0 })]]); });
  tu('liest', 'liest', (t, o, f) => { const i = o.item || 'buch', s = i !== 'buch'; return folge(t + eigen(f) * 5, [[7, u => Object.assign({ arm: 'lies', item: i, f: 0, look: 1 }, atem(t, f))], [1.1, u => ({ arm: 'lies', item: i, f: s ? 0 : einmal(u, 1.1), look: 1 })], [5, (u, k) => ({ arm: 'lies', item: i, f: 0, look: u < 3.4 ? 1 : 0, mouth: k % 3 === 1 && u > 3 ? 2 : 0 })], [1.1, u => ({ arm: 'lies', item: i, f: s ? 0 : einmal(u, 1.1), look: 1 })]]); });
  tu('schreibt', 'schreibt', t => folge(t, [[6, u => ({ arm: 'schreib', item: 'stift', f: ph(u, 1), look: 1 })], [1.8, () => ({ arm: 'schreib', item: 'stift', f: 7, gaze: 1 })], [4, u => ({ arm: 'schreib', item: 'stift', f: ph(u, 1), look: 1 })], [2.6, u => ({ arm: 'kinn', f: ph(u, 2), gaze: 1 })]]));
  tu('notiert', 'notiert etwas', (t, o, f) => folge(t + eigen(f) * 3, [[4.4, u => ({ arm: 'notier', item: 'klemmbrett', f: ph(u, .9), look: 1 })], [2.4, u => ({ arm: 'notier', item: 'klemmbrett', f: 6, gaze: u > 1 ? 1 : 0 })]]));
  tu('tablet', 'schaut aufs Tablet', (t, o, f) => folge(t + eigen(f) * 3, [[3.4, u => ({ arm: 'tipp', item: 'tablet', f: ph(u, 1.7), look: 1 })], [2.6, u => Object.assign({ arm: 'tipp', item: 'tablet', f: 7, look: u < 1.6 ? 1 : 0 }, atem(t, f))]]));
  tu('handy', 'schaut aufs Handy', (t, o, f) => folge(t + eigen(f) * 3, [[4, u => ({ arm: 'handy', item: 'handy', f: ph(u, 1.2), look: 1 })], [2, () => Object.assign({ arm: 'handy', item: 'handy', f: 0, look: 1, mouth: 2 }, atem(t, f))]]));
  tu('foto', 'macht ein Foto', (t, o) => folge(t, [[2, () => ({ arm: 'halt', item: 'kamera', f: 0, look: 1 })], [2.4, () => ({ arm: 'knips', item: 'kamera', f: 0 })], [.7, u => ({ arm: 'knips', item: 'kamera', f: 0, schlag: u / .7, effekt: E.blitz(52, -8) })], [1.6, () => ({ arm: 'halt', item: 'kamera', f: 0, look: 1, mouth: 2 })]]));
  tu('streichelt', 'streichelt', t => ({ pose: 'knie', arm: 'streichel', f: ph(t, 1.3), look: 1, mouth: 2, joy: fl(t / 4) % 3 === 2 ? 1 : 0 }));
  tu('umarmt', 'umarmt jemanden', t => ({ arm: 'umarm', f: ph(t, 3), sleep: 1, mouth: 2 }));
  tu('klatscht', 'klatscht', (t, o, f) => ({ arm: 'klatsch', f: ph(t + eigen(f), .62), mouth: 2, joy: fl(t / 3 + eigen(f) * 4) % 3 === 1 ? 1 : 0 }));
  tu('jubelt', 'jubelt', (t, o, f) => ({ arm: 'jubel', f: ph(t + eigen(f), .8), joy: 1, mouth: 6 }));
  tu('prostet', 'prostet', (t, o, f) => folge(t, [[2.4, u => ({ arm: 'prost', item: 'mug', f: einmal(u, 2.4), mouth: u > .5 ? 6 : 2, joy: u > .8 ? 1 : 0 })], [2.6, u => ({ arm: 'trink', item: 'mug', f: einmal(u, 2.6), sleep: u > 1 && u < 2 ? 1 : 0 })], [3, () => Object.assign({ arm: 'halt', item: 'mug', f: 0, mouth: 2 }, atem(t, f))]]));
  tu('tanzt', 'tanzt', (t, o, f) => { const w = t / 2.4, k = fl(w), d = o.dir === undefined ? 0 : o.dir; if (o.paar || o.walzer) { const s = o.fuehrt === 0 ? Math.PI : 0, a = t * .9 + s; return { arm: 'walzer', f: ph(t, 1.6), dir: ((d + fl(t / 1.75)) % 4 + 4) % 4, dx: Math.cos(a) * .32, dy: sin(a) * .32, mouth: 2, joy: k % 4 === 2 ? 1 : 0 }; } const drehen = k % 4 === 3, r = { arm: k % 4 === 1 ? 'schnipp' : 'tanz', f: ph(t + eigen(f), 1.2), mouth: 2, joy: k % 3 === 1 ? 1 : 0, dx: sin(t * 2.6 + eigen(f) * 6) * .12, dy: Math.cos(t * 1.3) * .08 }; if (drehen) r.dir = (d + 1 + fl((w - k) * 4)) & 3; return r; });
  tu('singt', 'singt', (t, o) => ({ vorn: 1, arm: o.item ? 'lies' : 'sing', f: o.item ? 0 : ph(t, 2.4), mouth: [1, 1, 3, 7, 7, 3, 1, 3][ph(t, 2.6)], sleep: fl(t / 3) % 4 === 2 ? 1 : 0, effekt: E.noten(46, -20) }));
  tu('pfeift', 'pfeift', (t, o, f) => Object.assign(ruhe(t, o, f), { mouth: ph(t, 1.4) === 7 ? 0 : 5, arm: hat(o) ? 'down' : 'taschen', nod: ph(t, 1.4) > 4 ? 1 : 0, gaze: fl(t / 4) & 1, effekt: E.noten(50, -14, 0xd8f4ff) }));
  tu('weint', 'weint', (t, o, f) => folge(t, [[5, u => ({ arm: 'wein', f: ph(u, 1), sad: 1, sleep: 0 })], [4, u => ({ arm: 'schoss', f: ph(u, 1), sad: 1, look: 1, mouth: 4, traene: 1 + (ph(u, 1.2, 4)) })]]));
  tu('meldet', 'meldet sich', t => ({ arm: 'melde', f: ph(t, 1.2), gaze: 1, mouth: fl(t / 2) % 3 === 1 ? 3 : 0 }));
  tu('verteilt', 'verteilt etwas', (t, o) => folge(t, [[2, u => ({ arm: 'streu', item: o.item || 'korb', f: einmal(u, 2), mouth: 2 })], [1, () => ({ arm: 'sammel', item: o.item || 'korb', f: 0, mouth: 2, joy: 1 })]]));
  tu('kniet', 'kniet', (t, o, f) => Object.assign({ pose: 'knie', arm: 'zeigrunter', item: hat(o), f: ph(t, 3), look: 1 }, atem(t, f)));
  tu('spielt', 'spielt', (t, o, f) => folge(t + eigen(f) * 5, [[4, u => ({ arm: 'wurf', item: 'ball', f: ph(u, 1), gaze: ph(u, 1) > 1 && ph(u, 1) < 6 ? 1 : 0, mouth: 2 })], [2.4, u => ({ arm: 'jubel', f: ph(u, .8), joy: 1, mouth: 6 })], [3, u => ({ arm: 'schnipp', f: ph(u, .8), mouth: 2, dx: sin(u * 4.2) * .16, dy: Math.cos(u * 4.2) * .16 })]]));

  /* ---------- Haus und Küche ---------- */
  tu('kocht', 'kocht', (t, o) => folge(t, [[5, u => ({ arm: 'ruehr', item: 'loeffel', f: ph(u, 1.4), look: 1, effekt: E.dampf(54, 8) })], [2, u => ({ arm: 'iss', item: 'schale', f: einmal(u, 2), sleep: u > 1 && u < 1.6 ? 1 : 0, effekt: E.dampf(54, 8) })], [1.6, u => ({ arm: 'streu', f: einmal(u, 1.6), effekt: mehr(E.dampf(54, 8), E.staub(56, 6, 0xfff6e0, 4, 8)) })]]));
  tu('spuelt', 'spült ab', t => folge(t, [[5, u => ({ arm: 'spuel', item: 'platte', f: ph(u, 1), look: 1, effekt: E.seifen(51, 12) })], [1.6, () => ({ arm: 'halt', item: 'platte', f: 0, effekt: E.seifen(51, 14) })]]));
  tu('waescht', 'wäscht sich', t => folge(t, [[3.4, u => { const k = ph(u, 1.7); return { arm: 'wasch', f: k, sleep: k > 2 && k < 7 ? 1 : 0, effekt: E.staub(k > 2 && k < 7 ? 40 : 50, k > 2 && k < 7 ? 0 : 12, 0x9fdcff, 5, 14) }; }], [1.8, u => ({ arm: 'augen', item: 'lappen', f: ph(u, .6), sleep: 1 })], [1.4, () => ({ arm: 'schoss', f: 0, mouth: 2 })]]));
  tu('klo', 'sitzt auf dem Klo', (t, o, f) => folge(t, [[8, u => ({ pose: 'sit', arm: 'handy', item: 'handy', f: ph(u, 1.3), look: 1 })], [4, () => Object.assign({ pose: 'sit', arm: 'schoss', f: 0, gaze: 1 }, atem(t, f))]]));
  tu('fegt', 'fegt', (t, o) => folge(t, [[6, u => ({ arm: 'feg', item: 'besen', f: ph(u, 1.3), look: 1, effekt: E.staub(58, 38, o.farbe || 0xd9c8a4, 7, 5, .8) })], [1.8, () => ({ arm: 'feg', item: 'besen', f: 0, gaze: 1 })]]));

  /* ---------- Holz und Bau ---------- */
  const stirn = u => ({ arm: 'kratz', f: ph(u, .7), sleep: u < 1 ? 1 : 0 });
  tu('saegt', 'sägt Holz', (t, o) => folge(t, [[6, u => ({ arm: 'saeg', item: 'saege', f: ph(u, .84), look: 1, effekt: E.spaene(66, 14) })], [1, () => ({ arm: 'saeg', item: 'saege', f: 2 })], [1.5, stirn], [5, u => ({ arm: 'saeg', item: 'saege', f: ph(u, .84), look: 1, effekt: E.spaene(66, 14) })], [1.4, u => ({ arm: 'zeigrunter', f: ph(u, 1), look: 1, mouth: 2 })]]));
  const HACK = [0, 0, 1, 2, 3, 4, 4, 5, 5, 4, 5, 6, 7, 8, 9, 9, 9, 0];
  const hackt = u => { const d = 2.1, v = u % d, k = einmal(v, d, HACK.length), f = HACK[k], s = (v - d * 12 / 18) / .5; return { arm: 'hack', item: 'axt', f, schlag: s, mouth: f > 5 && f < 9 ? 3 : 0, effekt: s >= 0 && s < 1 ? E.splitter(64, 27) : null }; };
  tu('hackt', 'hackt Holz', t => folge(t, [[8.4, hackt], [2, u => ({ pose: 'buecken', arm: 'sammel', item: 'log', f: 2, look: 1 })], [6.3, hackt], [1.6, stirn]]));
  tu('stapelt', 'stapelt Holz', (t, o) => folge(t, [[2.8, u => { const k = einmal(u, 2.8); return { arm: 'stapel', item: k < 7 ? o.item || o.traegt || 'log' : 0, f: k, look: k < 3 ? 1 : 0 }; }], [.7, () => ({ arm: 'huefte', f: 0 })]]));
  const schlag = (u, d, x, y) => { const v = u % d, s = (v - d * 6 / 8) / .28; return { arm: 'hammer', item: 'hammer', f: einmal(v, d), schlag: s, look: 1, effekt: s >= 0 && s < 1 ? E.funken(x, y) : null }; };
  tu('haemmert', 'hämmert', (t, o) => folge(t, [[4, u => schlag(u, .8, 62, 10)], [1.6, u => ({ arm: 'zeigrunter', f: ph(u, 1), look: 1 })], [3.2, u => schlag(u, .8, 62, 10)], [1.2, () => ({ arm: 'huefte', f: 0, mouth: 2 })]]));
  tu('misst', 'misst nach', t => folge(t, [[4, u => ({ arm: 'mess', item: 'zollstock', f: ph(u, 2), look: 1 })], [2, u => ({ arm: 'kinn', f: ph(u, 2), gaze: 1 })], [2.4, u => ({ arm: 'notier', item: 'klemmbrett', f: ph(u, .9), look: 1 })]]));
  tu('schraubt', 'schraubt', (t, o) => folge(t, [[4.4, u => ({ arm: 'schraub', item: 'schrauben', f: ph(u, 1), look: 1 })], [3, u => ({ arm: 'schraub', item: 'schrauber', f: ph(u, .7), look: 1 })], [1.6, u => ({ arm: 'kratz', f: ph(u, .8) })]]));
  tu('malt', 'malt', (t, o) => folge(t, [[5, u => ({ arm: 'mal', item: 'pinsel', f: ph(u, 1.4) })], [1.2, u => ({ arm: 'zeigrunter', item: 'pinsel', f: ph(u, 1.2), look: 1 })], [2, () => ({ arm: 'huefte', f: 0, mouth: 2, tilt: 2 })]]));
  tu('haengt', 'hängt eine Girlande auf', (t, o) => folge(t, [[4, u => ({ arm: 'haeng', item: o.item || 'girlande', f: ph(u, 1.4), gaze: 1 })], [1.6, u => ({ arm: 'vorn', item: o.item || 'girlande', f: 0, look: 1 })], [1.8, () => ({ arm: 'huefte', f: 0, gaze: 1, mouth: 2 })]]));
  tu('zeltet', 'baut das Zelt auf', t => folge(t, [[3.2, u => Object.assign({ pose: 'knie' }, schlag(u, .8, 62, 10))], [3, u => ({ arm: 'haeng', f: ph(u, 1.4), gaze: 1 })], [2.4, u => ({ pose: 'buecken', arm: 'zeigrunter', f: ph(u, 1), look: 1 })], [1.6, u => ({ arm: 'kratz', f: ph(u, .8) })], [2.6, u => ({ arm: 'lies', item: 'karte', f: 0, look: 1 })]]));

  /* ---------- Garten, Wald, Teich ---------- */
  tu('giesst', 'gießt', (t, o) => folge(t, [[5, u => ({ arm: 'giess', item: 'giesskanne', f: ph(u, 2), look: 1, effekt: E.wasser(72, 18) })], [1.2, () => ({ arm: 'henkel', item: 'giesskanne', f: 0, mouth: 2 })]]));
  tu('pflanzt', 'pflanzt', (t, o) => folge(t, [[5, u => ({ pose: 'knie', arm: 'pflanz', item: o.item || 'setzling', f: ph(u, 1.4), look: 1 })], [2, u => ({ pose: 'knie', arm: 'augen', f: ph(u, .7), sleep: 1 })]]));
  const buecke = u => { const k = einmal(u, 2.4); return { arm: 'sammel', item: 'korb', f: k, look: k > 1 && k < 6 ? 1 : 0 }; };
  tu('sammelt', 'sammelt', (t, o) => folge(t, [[2.4, buecke], [1, () => ({ arm: 'sammel', item: 'korb', f: 0, mouth: 2 })], [2.4, buecke], [1.4, () => ({ arm: 'lupe', item: 'korb', f: 0, look: 1 })]]));
  tu('erntet', 'erntet', (t, o) => folge(t, [[3.2, u => ({ arm: 'pflueck', item: 'korb', f: ph(u, 1.6), look: 1 })], [2.4, buecke]]));
  tu('imkert', 'schaut nach den Bienen', t => folge(t, [[3.4, u => ({ arm: 'smoker', item: 'smoker', f: ph(u, .9), schleier: 1, look: 1, effekt: mehr(E.dampf(62, -4, 9, .5), E.bienen(62, 6)) })], [6, u => ({ arm: 'wabe', item: 'wabe', f: ph(u, 3), schleier: 1, look: 1, effekt: E.bienen(54, 2) })], [1.6, u => ({ arm: 'streu', f: einmal(u, 1.6), schleier: 1, effekt: E.bienen(54, 2) })]]));
  tu('streut', 'streut etwas aus', (t, o) => ({ arm: 'streu', item: o.item || 'beutel', f: ph(t, 1.6), look: 1, effekt: E.staub(60, 8, o.farbe || 0xfffaf0, 14, 36, .9) }));
  tu('bindet', 'bindet einen Kranz', t => folge(t, [[6, u => ({ arm: 'kranz', item: 'kranz', f: ph(u, 1.6), look: 1 })], [1.6, () => ({ arm: 'wabe', item: 'kranz', f: 0, mouth: 2 })]]));
  tu('graebt', 'gräbt', t => folge(t, [[7.6, u => { const k = ph(u, 1.9); return { arm: 'grab', item: 'spaten', f: k, look: 1, effekt: k > 4 ? E.staub(66, 14, 0x7a5636, 8, 26, 1.2) : null }; }], [1.6, stirn]]));
  tu('bohrt', 'nimmt eine Bodenprobe', t => folge(t, [[5, u => ({ arm: 'bohr', item: 'bohrer', f: ph(u, 1.8), look: 1 })], [2.6, u => ({ pose: 'knie', arm: 'lupe', item: 'lupe', f: ph(u, 2), look: 1 })], [2, u => ({ arm: 'notier', item: 'klemmbrett', f: ph(u, .9), look: 1 })]]));
  tu('klopft', 'klopft an den Stamm', (t, o, f) => folge(t, [[2.4, u => ({ arm: 'klopf', f: ph(u, .8), gaze: 1 })], [2, () => ({ arm: 'klopf', f: 0, sleep: 1, nod: 1 })], [1.6, u => ({ arm: 'kinn', f: ph(u, 2) })]]));
  tu('horcht', 'horcht in den Stamm', t => folge(t, [[5, u => ({ arm: 'horch', item: 'stethoskop', f: ph(u, 3), sleep: 1 })], [1.4, () => ({ arm: 'horch', item: 'stethoskop', f: 0, wow: 1, mouth: 3 })]]));
  tu('leuchtet', 'leuchtet mit der Laterne', (t, o, f) => { const r = Object.assign({ arm: 'leucht', item: 'laterne', f: ph(t, 3) }, atem(t, f)); r.effekt = Leute.schein(r); return r; });
  // opt.hoch: am Seil so viele Pixel hinauf, oben arbeiten, zum Schluss wieder herunter
  tu('klettert', 'klettert', (t, o, f, s) => { if (!o.hoch) return { pose: 'leiter', dir: 3, f: ph(t, 1.6), dz: 10 + sin(t * .8) * 10 }; const auf = Math.min(1, t / 6), ab = s ? Math.max(0, Math.min(1, (s.t1 - s.t0 - t) / 4)) : 1, k = Math.min(auf, ab); return { pose: 'leiter', dir: 3, f: k < 1 ? ph(t, .9) : ph(t, 3.2), dz: o.hoch * k + (k === 1 ? sin(t * .8) * 3 : 0) }; });
  tu('fernglas', 'schaut durchs Fernglas', (t, o, f) => folge(t + eigen(f) * 5, [[6, u => Object.assign({ arm: 'glas', item: 'fernglas', f: 0 }, atem(t, f))], [2.4, u => ({ arm: 'halt', item: 'fernglas', f: 0, gaze: 1 })], [3, u => ({ arm: 'notier', item: 'klemmbrett', f: ph(u, .9), look: 1 })]]));
  tu('waesche', 'hängt Wäsche auf', (t, o) => folge(t, [[3.4, (u, k) => { const q = einmal(u, 3.4); return { arm: 'waesche', item: q < 7 ? 'waesche' : 0, f: q, farbe: [0xf4f6fb, 0xc23a2e, 0x8fb4d0, 0xf2dc9a][k & 3], gaze: q > 2 ? 1 : 0 }; }], [.8, () => ({ arm: 'down', f: 0 })]]));
  // Angeln: warten, ein Zucken, einholen, den Fang (opt.fang) zeigen. opt.bei: Sekunden bis zum Biss, danach nur noch Warten
  const rute = (o, f) => (T, P, z) => {
    const w = (38 + (f === 8 ? 8 : f === 9 ? 18 : 0)) / 57.3, [X, Y, d, s] = hp(P, z, 41 + Math.cos(w) * 50, 11 - sin(w) * 50 + (z.dir > 1 ? 14 : 0)), ex = X + s * (f === 9 ? 6 : 24), ey = P.scr(z.x, z.y, 0)[1] + ((z.dir & 3) > 1 ? -8 : 26) + (f === 8 ? 2 : sin(T.t * 1.6) * .8); for (let i = 0; i <= 40; i++) { const t = i / 40; P.dot(X + (ex - X) * t, Y + (ey - Y) * t + sin(t * 3.14) * (f > 7 ? 1 : 7), d + 40, 0xf4f8ff, .6); }
    for (const [a, b, c] of [[0, -3, 0xffffff], [0, -2, 0xffffff], [-1, -1, 0xe8483a], [0, -1, 0xe8483a], [1, -1, 0xc93a30], [-1, 0, 0xe8483a], [0, 0, 0xe8483a], [1, 0, 0xc93a30]]) P.dot(ex + a, ey + b, d + 41, c, 1); const r = (T.t * (f > 7 ? 1.6 : .4)) % 1; for (let a = 0; a < TAU; a += .3) P.dot(ex + Math.cos(a) * (3 + r * 9), ey + 1 + sin(a) * (1.4 + r * 4), d + 10, 0xeaf8ff, (1 - r) * .5);
  };
  tu('angelt', 'angelt', (t, o, f) => {
    const b = o.bei || 12, still = k => Object.assign({ arm: 'angel', item: 'angel', f: k, effekt: rute(o, k) }, atem(t, f)); if (o.fang && t >= b && t < b + 14) { const u = t - b; if (u < 1.6) return Object.assign(still(fl(u * 5) & 1 ? 8 : 0), { wow: 1, mouth: 3 }); if (u < 3.4) return Object.assign(still(fl(u * 4) & 1 ? 9 : 8), { zorn: 1, mouth: 3 }); const k = ph(u, o.fang === 'hecht' || o.fang === 'barsch' ? .8 : 3); return { arm: 'zeigfang', item: o.fang, f: k, wow: u < 5 ? 1 : 0, mouth: u < 5 ? 7 : o.fang === 'hecht' || o.fang === 'barsch' ? 6 : 4, joy: u >= 5 && (o.fang === 'hecht' || o.fang === 'barsch') ? 1 : 0, sad: u >= 5 && /stiefel|kanne/.test(o.fang) ? 1 : 0, effekt: E.staub(50, 18, 0x9fdcff, 6, 18, 1) }; }
    return folge(t, [[7, u => still(ph(u, 4))], [1.4, u => still(ph(u, .5))], [6, u => Object.assign(still(ph(u, 4)), { sleep: u > 2 && u < 4 ? 1 : 0 })]]);
  });

  /* ---------- Musik ---------- */
  tu('gitarre', 'spielt Gitarre', (t, o, f) => ({ vorn: 1, arm: 'gitarre', item: 'gitarre', f: ph(t, 1.1), sleep: fl(t / 5) % 3 === 1 ? 1 : 0, mouth: 2, effekt: E.noten(52, -16, 0xffe6a8) }));
  tu('akkordeon', 'spielt Akkordeon', t => ({ vorn: 1, arm: 'akkordeon', item: 'akkordeon', f: ph(t, 1.9), mouth: 2, joy: fl(t / 4) % 3 === 2 ? 1 : 0, effekt: E.noten(44, -18, 0xffd0c8) }));
  tu('bass', 'spielt Kontrabass', t => ({ vorn: 1, arm: 'bass', item: 'bass', f: ph(t, 1.3), sleep: fl(t / 4) & 1, nod: ph(t, .65, 4) === 1 ? 1 : 0, effekt: E.noten(60, -30, 0xe8c8a0, 1) }));
  tu('trompete', 'spielt Trompete', t => folge(t, [[5, u => ({ vorn: 1, arm: 'trompete', item: 'trompete', f: ph(u, .7), sleep: fl(u / 2) & 1, mouth: 5, effekt: E.noten(64, -10, 0xfff0a0) })], [1.2, () => ({ arm: 'henkel', item: 'trompete', f: 0, mouth: 3 })]]));
})();
