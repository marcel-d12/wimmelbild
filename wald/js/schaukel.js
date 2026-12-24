'use strict';
/* Schaukel an der Eiche: Ein Pendel, eine Formel. Aus dem Winkel folgen Brett, Seile, wer darauf sitzt, wer schubst, der Schatten und das Nicken des Astes.
   Geschwungen wird entlang der y-Achse (nach links vorn und zurück). Leer pendelt sie im Wind; nach dem Absteigen schwingt sie aus.
   Wer verfolgt wird, bleibt für die Kamera an seinem Platz stehen: Das Pendeln steckt im Bild der Figur (ruck), nicht in ihrer Lage, sonst schaukelte die ganze Lichtung. */
const Schaukel = (() => {
  const { put, obj, model, mul, mix, hash, NOLINE } = PX, { sin, cos, round, floor, min, max, abs, PI } = Math, TAU = PI * 2, klemm = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, weich = k => { k = klemm(k); return k * k * (3 - 2 * k); };
  const X = 32.95, Y = 11.75, RUHE = 24, LANG = 195, TAKT = 3.6, W = TAU / TAKT;      // Ruhelage des Bretts, Höhe, Seillänge in Pixeln (39 Pixel sind eine Kachel), Sekunden je Schwung
  const AST = [[-.29, 212, 240], [.29, 228, 250]], VORN = Y + .55;                    // Seilenden am Ast: Versatz, Unterkante und Oberkante des Astes
  Object.assign(Orte.get('schaukel'), { x: X, y: VORN, z: 0, dir: 1 }); Object.assign(Orte.get('schaukel.hinter'), { x: X, y: Y - 1.15, dir: 1 }); Kit.block(32.6, 11.4, 33.3, 12.1);

  /* ---------- Wann sitzt wer darauf? ---------- */
  let plan = { tag: -1 };
  function belegt(d) {                                    // Abschnitte 'schaukelt' des Tages; neu lesen, wenn Buch.pruefen die Bahnen verworfen hat
    if (plan.tag === d && (!plan.bahn || Buch.bahn(plan.id, d) === plan.bahn)) return plan.l; plan = { tag: d, l: [] };
    for (const id of Buch.folge) { if (Buch.figuren[id].art !== 'mensch') continue; const b = Buch.bahn(id, d); for (const [i, s] of b.entries()) if (s.typ === 'tun' && s.tun && s.tun.name === 'schaukelt') { plan.l.push({ id, t0: s.t0, t1: b[i + 1] ? b[i + 1].t0 : Buch.DAUER, opt: s.opt, kind: istKind(id) }); plan.bahn = b; plan.id = id; } }
    return plan.l;
  }
  const istKind = id => { const f = Buch.figuren[id], a = typeof f.aussehen === 'function' ? f.aussehen(0, 720) : f.aussehen; return !!(a && a.kid); };
  const SITZT = 1.5, AB = 1.7;                            // so lange dauern Hinsetzen und Absteigen
  // Ausschlag zur Zeit u nach der Ankunft, D Sekunden insgesamt: anschwingen, halten, ausschwingen
  function weite(s, u) { const D = s.t1 - s.t0, voll = s.opt.weite || (s.opt.sanft ? .17 : s.kind ? .34 : .26), auf = min(13, D * .38), ab = min(9, D * .3); return .02 + (voll - .02) * min(.22 + .78 * weich((u - SITZT) / auf), weich((D - AB - u) / ab)); }
  function winkel(s, u) { const D = s.t1 - s.t0, a0 = weite(s, SITZT); if (u < SITZT) return -a0 * weich((u - .7) / (SITZT - .7)); if (u < D - AB) return -weite(s, u) * cos(W * (u - SITZT)); return -weite(s, D - AB) * cos(W * (D - AB - SITZT)) * (1 - weich((u - D + AB) / AB)); }
  // Zustand des Pendels: Winkel (vorn positiv), Winkelgeschwindigkeit, Durchhang des Astes, Drehung um die eigene Achse
  function pendel(tag, t, wind) {
    let th = 0, wer = null, ruhe = 1; for (const s of belegt(tag)) { const u = t - s.t0; if (u >= 0 && t < s.t1) { wer = s; th += winkel(s, u); ruhe *= 1 - weich(u / .9); } else if (t >= s.t1 && t - s.t1 < 40) { const v = t - s.t1; th += .11 * Math.exp(-v / 7) * sin(W * v); ruhe *= weich(v / 9); } }
    const q = TAU / Buch.DAUER, w = .014 + wind * .1 + wind * wind * .07, wind1 = sin(q * 251 * t) * (.72 + .28 * sin(q * 37 * t)) + .3 * sin(q * 173 * t + 1) * wind;      // ganze Schwingungen je Tag, damit um Mitternacht nichts springt
    th += w * wind1 * ruhe; return { th, wer, dreh: ruhe * sin(q * 61 * t) * (.25 + wind * 1.3), wind, ruhe };
  }
  function lage(p, v) {                                   // Bildpunkt und Tiefe der Brettmitte; v: Tempo für den Zug am Ast
    const sitz = p.wer ? 1 : 0, zug = sitz ? .8 + 9 * v * v : v * v * 3, y = Y + LANG / 39 * sin(p.th), z = RUHE + LANG * (1 - cos(p.th)) - min(2.6, zug); return { y, z, zug: min(2.6, zug), X: round((X - y) * 32), Y: round((X + y) * 16 - z), d: round(48 * (X + y) + z) };
  }
  let merk = {}; const jetzt = T => { if (merk.t === T.t && merk.tag === T.tag) return merk; const w = T.w ? T.w.wind : Wetter.at(T.tag, Buch.uhr(T.t)).wind, p = pendel(T.tag, T.t, w), q = pendel(T.tag, max(0, T.t - .05), w), v = (p.th - q.th) / .05; return merk = { t: T.t, tag: T.tag, p, v, l: lage(p, v) }; };
  const NULL = [round((X - Y) * 32), round((X + Y) * 16 - RUHE), round(48 * (X + Y) + RUHE)];

  /* ---------- Brett: neigt sich mit den Seilen ---------- */
  const bretter = {}, HB = .47, TB = .155;
  function brett(k) {                                     // k: Höhenunterschied in Pixeln je Kachel nach vorn
    return bretter[k] || (bretter[k] = model(80, 60, 40, 30, () => {
      obj(); const holz = (u, v) => { const r = hash(floor(u / 6), v / 2 | 0, 3); return u < 1.4 || u > 28.6 ? 0x8a5a30 : abs(u - 3.5) < 1.2 && abs(v - 5) < 1.2 || abs(u - 26.5) < 1.2 && abs(v - 5) < 1.2 ? 0x3a2417 : v < 1.2 ? 0xe6b878 : u > 9 && u < 21 && v > 2.5 && v < 7.5 ? (r < .3 ? 0xe3b679 : 0xdba968) : r < .2 ? 0xa87440 : 0xc98f54; };      // in der Mitte blank gesessen
      PX.slope(-HB, -TB, HB, TB, 0, 0, k, holz); PX.sideY(-HB, HB, TB, k * TB - 4, k * TB, u => u % 9 < 1 ? 0x7a4e2a : 0xa06c3a); PX.sideX(-TB, TB, HB, -8, 8, (u, v, B) => { const z = v - 8, o = k * (TB - u / 32); return z < o && z > o - 4 ? ((z - o | 0) & 1 ? 0xc99a62 : 0xb98348) : -1; });
    }));
  }
  Ding.neu({ id: 'schaukel', x: X, y: Y, z: RUHE, name: 'Die Schaukel', text: T => T.tag * 1440 + T.min < 1440 + 930 ? 'Jorin hat sie vor über zwanzig Jahren gebaut. Zehn Sommer hat niemand darauf gesessen. Die Seile prüft er trotzdem jedes Frühjahr.' : 'Zehn Sommer lang hat er nur die Seile geprüft. Seit dieser Woche knarzt der Ast wieder.',
    bild(T, d) { const { p, l } = jetzt(T), s = brett(klemm(round(39 * Math.tan(p.th)), -16, 16)); if (s.ax0 === undefined) { s.ax0 = s.ax; s.ay0 = s.ay; } s.ax = s.ax0 - l.X + NULL[0]; s.ay = s.ay0 - l.Y + NULL[1]; d.bias = l.d - NULL[2]; return s; }, effekt: seile });

  /* ---------- Seile, Ast, Schatten, Blätter ---------- */
  const toenen = (c, L) => { const f = (s, i) => min(255, (c >> s & 255) * L[i]) | 0; return f(16, 0) << 16 | f(8, 1) << 8 | f(0, 2); };
  const SEIL = [0xeccf96, 0xd9b678, 0xb08a52, 0xcaa668], ZWEIG = ['..kk...', '.kabk..', 'kabbck.', '.kbbcck', 'kabbck.', '.kccckk', '..kkabk', '....kck', '.....k.'], GR = { k: 0x16301c, a: 0x7fb04c, b: 0x55893e, c: 0x3a6c36 };
  function seile(T, P) {
    const [ax, ay] = P.scr(X, Y, 110), b = P.blick; if (ax < b.x - 180 || ax > b.x + b.w + 180 || ay < b.y - 190 || ay > b.y + b.h + 190) return;
    const { p, v, l } = jetzt(T), L = Licht.bei(X, Y, 100), F = SEIL.map(c => toenen(c, L)), DU = toenen(0x2c1f14, L), { OX, OY } = Orte, Bx = l.X + OX, By = l.Y + OY, gibt = round(l.zug * .5), sitz = p.wer, u = sitz ? T.t - sitz.t0 : 0, haelt = sitz && u > .5 && u < sitz.t1 - sitz.t0 - .5;
    if (Licht.T.son[0] > .05) P.schatten(X, l.y, 0, sitz && u > 1 ? 17 : 14, .24 - (l.z - RUHE) * .003); else P.schatten(X, l.y, 0, 14, .13);
    // Seile laufen Zeile für Zeile, damit sie nie dicker oder dünner werden. Der Bauch bleibt hinter der Bewegung zurück; ohne Last hängt er tiefer
    const bauch = sitz ? -v * 5 : -v * 16 + sin(T.t * .9) * (1 + p.wind * 5) * p.ruhe;
    AST.forEach(([o, unten, oben], i) => {
      const e = (o < 0 ? -1 : 1) * .39, [tx, ty] = P.scr(X + o, Y, unten - gibt), ex = Bx + e * 32 + p.dreh * (i ? 1 : -1), ey = By + e * 16, n = max(1, round(ey - ty)), griff = sitz ? sitz.kind ? 16 : 21 : 0, dN = 48 * (X + Y + e) + 14, zurueck = i ? 34 : 0;
      for (let j = 0; j <= n; j++) { const t = j / n, x = round(tx + (ex - tx) * t - bauch * sin(PI * t) * (.5 + .5 * t)), y = round(ty) + j, h = n - j; if (haelt && i && abs(h - griff) < 4) continue; const d = dN + (l.y - Y) * 48 * t + (h + RUHE) + zurueck, q = (j + (i ? 2 : 0)) & 3; P.dot(x - 1, y, d - 1, DU, .85); P.dot(x + 2, y, d - 1, DU, .85); P.dot(x, y, d, F[q]); P.dot(x + 1, y, d, F[(q + 1) & 3]); }
      for (let j = 0; j < 4; j++) for (let k = -1; k < 3; k++) P.dot(round(ex) + k, round(ey) + 4 + j, dN + (l.y - Y) * 48 + 10, j === 3 || k === -1 || k === 2 ? DU : F[(j + k) & 3]);      // Knoten unter dem Brett
      // zweimal um den Ast gelegt, mit einem Stück Fahrradschlauch als Schoner
      const hoch = oben - unten + 4; for (let w = 0; w < 2; w++) for (let j = -1; j <= hoch; j++) { const t = j / hoch, x = round(tx - 3 + w * 4 + t * 3 + sin(t * PI) * -1.5), y = round(ty) + 1 - j + (w === 1 ? 1 : 0) + (j < 3 ? 0 : gibt); P.dot(x - 1, y, 48 * (X + Y) + 270, DU, .8); P.dot(x + 2, y, 48 * (X + Y) + 270, DU, .8); if (j < 0 || j >= hoch) { P.dot(x, y, 48 * (X + Y) + 270, DU); P.dot(x + 1, y, 48 * (X + Y) + 270, DU); continue; } P.dot(x, y, 48 * (X + Y) + 271, mul(F[(j + w) & 3], t > .75 ? 1.08 : t < .25 ? .72 : .95)); P.dot(x + 1, y, 48 * (X + Y) + 271, mul(F[(j + w + 1) & 3], t < .25 ? .66 : .86)); }
    });
    // Zweige am Ast nicken mit, wenn unten jemand zieht
    const G = {}; for (const k in GR) G[k] = toenen(GR[k], L); [[-.62, 206, 0], [.02, 219, 1], [.66, 240, 2]].forEach(([o, z, i]) => { const [zx, zy] = P.scr(X + o, Y, z), nick = l.zug * (1.1 + i * .3) + sin(T.t * (1.3 + i * .4) + i * 2) * (.6 + p.wind * 2), kipp = v * 2.2 + sin(T.t * 1.1 + i) * p.wind * 2; ZWEIG.forEach((r, j) => { for (let k = 0; k < 7; k++) if (r[k] !== '.') P.dot(round(zx + (i === 1 ? 6 - k : k) - 3 + kipp * j / 8), round(zy + j + nick * min(1, j / 5)), 48 * (X + Y) + 262, G[r[k]]); }); });
    // ab und zu löst sich ein Blatt
    const per = sitz ? 5.3 : 19, z = T.t / per, k = floor(z), f = (z - k) * per / 5; if (f < 1.25 && typeof Luft !== 'undefined' && Luft.blatt) { const h0 = 206, h = max(0, h0 * (1 - f * (.75 + .25 * f))), am = f < 1 ? 1 : 0, sx = (hash(k, 5) - .5) * 70, [qx, qy] = P.scr(X, Y + (hash(k, 6) - .5) * 1.4, h), s = sin(f * 15) * (6 + 5 * f); Luft.blatt(P, qx + sx + s - p.wind * f * 60, qy + abs(cos(f * 15)) * 3, 48 * (X + Y) + h + 60, k & 7, am ? floor(f * 17 + 4 + sin(f * 15) * 2) : 2, L, klemm((1.25 - f) * 5)); }
  }

  /* ---------- Beine, die schwingen ----------
     Leute zeichnet im Sitzen senkrechte Unterschenkel. Hier werden sie unterhalb des Knies abgenommen und im gewünschten Winkel neu gezeichnet. */
  const K = 0x17110f, varianten = new WeakMap();
  function beine(s, o, w, flip) {
    const m = flip ? -1 : 1, kid = o.kid ? 1 : 0, lang = 14 - kid * 6 + (o.gr || 0) * .5, breit = 46, hoehe = 44, nw = s.w + breit * 2, nh = s.h + 20, col = new Int32Array(nw * nh).fill(-1), dep = new Int16Array(nw * nh), teil = new Uint8Array(nw * nh), ax = s.ax + breit, ay = s.ay, schnitt = o.kleid || o.rock ? -7 : -11;
    const A = (w * 10) * PI / 180, si = sin(A), co = cos(A), schuh = o.stiefel || o.shoes || 0x4a3426; let nr = 0;
    const punkt = (x, y, c, d) => { x = round(ax + m * (x - 34)); y = round(ay + y); if (x < 1 || y < 1 || x >= nw - 1 || y >= nh - 1) return; const i = y * nw + x; col[i] = c; teil[i] = nr; dep[i] = d; };
    const rund = (x, y, rx, ry, fn, d) => { for (let b = Math.ceil(y - ry); b < y + ry; b++) for (let a = Math.ceil(x - rx); a < x + rx; a++) { const p = (a + .5 - x) / rx, q = (b + .5 - y) / ry; if (p * p + q * q <= 1.08) punkt(a, b, fn(p, q), d); } };
    const stoff = t => o.stiefel && t > .3 ? (t < .42 ? mul(o.stiefel, 1.25) : o.stiefel) : o.kurz ? (o.socken && t > .55 ? o.socken : t < .06 ? o.legs : o.skin) : o.legs, b0 = o.kurz ? 7.4 : 8, b1 = o.schlag ? 11 : o.stiefel ? 8.2 : o.kurz ? 6.2 : 7.2;
    for (const [kx, ky, k, dd, vor] of [[48, -18, .8, 2, -.12], [39, -14, 1, 14, .06]]) {                   // fernes, dann nahes Bein, leicht versetzt
      const a = A + vor * si * 2, sx = sin(a), cy = cos(a), fx = kx + sx * lang * .95, fy = ky + cy * lang + sx * lang * .3, n = Math.ceil(lang * 1.6); nr++;
      for (let i = 0; i <= n; i++) { const t = i / n, r = (b0 + (b1 - b0) * t) / 2, c = mul(stoff(t), k); rund(kx + (fx - kx) * t, ky + (fy - ky) * t, r, r, p => p > .4 ? mul(c, .8) : c, -round(ky + (fy - ky) * t) + dd); }
      nr++; const qx = fx + cy * 2.2 + sx * 2, qy = fy + 2.4 - sx * 2.2; rund(qx, qy, 5.7 - abs(sx), 3.4 + abs(sx) * 1.3, (p, q) => mul(schuh, k * (q > .45 ? .62 : p < -.1 && q < -.2 ? 1.22 : 1)), -round(qy) + dd);
    }
    const innen = col.slice(); for (let y = 1; y < nh - 1; y++) for (let x = 1; x < nw - 1; x++) { const i = y * nw + x, p = teil[i]; if (!p) { const j = teil[i - 1] ? i - 1 : teil[i + 1] ? i + 1 : teil[i - nw] ? i - nw : teil[i + nw] ? i + nw : 0; if (j) { innen[i] = K; dep[i] = dep[j]; } } else { const a = teil[i + m], b = teil[i + nw]; if (a && a !== p || b && b !== p) innen[i] = mul(col[i], .5); } }
    for (let j = 0; j < s.h; j++) { if (j - s.ay > schnitt) break; for (let i = 0; i < s.w; i++) { const c = s.col[j * s.w + i]; if (c < 0) continue; const q = j * nw + i + breit; if (c === K && j - s.ay > schnitt - 5 && teil[q] && innen[q] !== K) continue; innen[q] = c; dep[q] = s.dep[j * s.w + i]; } }
    return { w: nw, h: nh, ax, ay, ax0: ax, ay0: ay, col: innen, dep, self: null };
  }
  let lehn = 0; const get0 = Leute.get; Leute.get = (o, st) => {        // ruck: Versatz in Bildpunkten, pendelbein: Winkel der Unterschenkel in Zehngradschritten
    lehn = st.lean || 0; const s = get0(o, st); let r = st.ruck, b = st.pendelbein; if (st.matte && (st.pose === 'lieg' || st.pose === 'sit') && Teich.wiege) { const q = Teich.wiege(Bild.T, 1); r = [q[0], q[1]]; } if (!s || !r && b === undefined) return s;
    let v = varianten.get(s); if (!v) varianten.set(s, v = {}); const k = b === undefined ? 'x' : b, q = v[k] || (v[k] = b === undefined ? Object.assign({}, s, { ax0: s.ax, ay0: s.ay }) : beine(s, o, b, (st.dir & 3) === 1 || (st.dir & 3) === 2)); q.ax = q.ax0 - (r ? r[0] : 0); q.ay = q.ay0 - (r ? r[1] : 0); return q;
  };

  /* ---------- Tätigkeiten ---------- */
  // Hände an den Seilen: folgt aus der Lage der Seile, nicht aus der des Körpers. f ist der Winkel in 1/32
  Leute.ARM.seil = (f, e) => { const g = f / 32 * 1.02, H = e.kid ? 16 : 21, x = 34 - g * H - lehn, a = e.kid ? 18 : 24; return { n: [x - 12.5, 6 - H + a], ne: [x - 19, 13], f: [x + 12, -6 - H + a], fe: [x + 17, 5] }; };
  Leute.ARM.schubs = f => { const k = [0, .5, 1, .8, 1.5, 2.2, 2.7, 1.4][klemm(f | 0, 0, 7)]; return k < 1 ? { n: [26 + k * 18, 18 - k * 14], f: [46 + k * 6, 18 - k * 17] } : { n: [42 + (k - 1) * 7, 4 - (k - 1)], ne: [31, 11 - k], f: [51 + (k - 1) * 5, 1 - (k - 1)], ux: (k - 1) * 4, uy: 0 }; };
  const ORT = [round((X - VORN) * 32), round((X + VORN) * 16), round(48 * (X + VORN))];
  Buch.tu('schaukelt', 'schaukelt', (t, opt, f, s, d) => {
    if (!s) return { pose: 'sit', arm: 'seil', f: 0 }; const tg = s.t0 + t, { p, v, l } = jetzt({ tag: d, t: tg }), kind = istKind(f.id), seg = belegt(d).find(q => q.id === f.id && q.t0 === s.t0) || { opt, kind, t0: s.t0, t1: s.t1 }, D = seg.t1 - seg.t0, A = weite(seg, t), c = W * (t - SITZT), sanft = opt.sanft ? .3 : 1;
    const sitzt = weich((t - .7) / .7) * weich((D - .5 - t) / .8); if (sitzt < .4) return { pose: 'stand', arm: t < D / 2 ? t > .35 ? 'ruecken' : 'down' : 'down', f: 0, dir: 1, mouth: 2, ruck: [round(-sitzt * (ORT[0] - l.X)), round(-sitzt * 6)], bias: 20 };
    const schwung = klemm(A / .2), vv = klemm(v / (A * W + .01), -1, 1), tilt = p.th * 1.02, w = t < SITZT || t > D - AB ? 0 : schwung * sanft * (.5 + 4.6 * sin(c + .45)), hoch = p.th > A * .7 && schwung > .8;
    return { pose: 'sit', arm: 'seil', item: 0, f: round(p.th * 32), lean: klemm(round(-tilt * 20 - schwung * sanft * 2.6 * vv), -11, 9), pendelbein: klemm(round(w), -4, 5), ruck: [l.X - ORT[0], l.Y + 17 - ORT[1]], bias: l.d - ORT[2] + 6, dir: 1, fliegt: 1, ohnepack: 1, gaze: opt.sanft ? 0 : p.th < -A * .5 && schwung > .6 ? 0 : hoch ? 1 : 0, joy: !opt.sanft && kind && hoch ? 1 : 0, mouth: !opt.sanft && kind && schwung > .7 ? 6 : 2, sleep: opt.sanft && floor(c / TAU) % 3 === 1 ? 1 : 0 };
  });
  Buch.tu('schubst', 'gibt Schwung', (t, opt, f, s, d) => {
    if (!s) return { arm: 'down' }; const tg = s.t0 + t, S = belegt(d).find(q => tg < q.t1 && tg > q.t0 - 60), ort = Orte.get('schaukel.hinter').y, u = S ? tg - S.t0 : -1, D = S ? S.t1 - S.t0 : 0; if (u < SITZT - .4 || u > D - AB - 2) { const r = Buch.tun.steht.fn(t, { item: 0 }, f); if (u > 0) r.arm = 'down'; return r; }
    // hinter dem weitesten Punkt des Rückschwungs stehen; der wandert mit dem Ausschlag, also gehen die Füße mit
    const c = (u - SITZT) / TAKT, n = floor(c), q = c - n, platz = k => Math.min(ort, Y - LANG / 39 * sin(weite(S, SITZT + k * TAKT)) - .74), a = platz(max(0, n)), e = platz(n + 1), k = weich((q - .3) / .4), y = a + (e - a) * k, fern = weite(S, u) < .06, geht = !fern && abs(e - a) > .05 && q > .3 && q < .7;
    if (geht) return { pose: 'walk', arm: 'down', f: ((floor((e < a ? 1 - k : k) * abs(e - a) * 8) % 8) + 8) & 7, dy: y - ort, dir: 1, mouth: 2 };
    const w = q > .72 ? min(3, (q - .72) / .28 * 4) : q < .13 ? 4 + q / .13 * 3 : q < .22 ? 7 : -1; return { pose: 'stand', arm: fern || w < 0 ? 'down' : 'schubs', f: w < 0 ? 0 : floor(w), dy: y - ort, dir: 1, mouth: 2, joy: !opt.sanft && q > .3 && n % 3 === 1 ? 1 : 0, gaze: q > .25 && q < .6 && !opt.sanft ? 1 : 0 };
  });
  return { pendel, jetzt, belegt, weite, X, Y };
})();
