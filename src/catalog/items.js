// Der Item-Katalog: wiederverwendbare Objekte, die auf dem Gitter platziert werden.
// Jedes Item zeichnet sich selbst per Code als Pixel-Art. Neue Items einfach unten anhängen.
//
// Felder:
//   name, beschreibung       erscheinen beim Anklicken (wie bei Habbo)
//   groesse: [a, b]          Grundfläche in Kacheln (a entlang Gitter-x, b entlang Gitter-y)
//   hoch                     Pixel über der Grundfläche, die das Bild braucht
//   blockiert                ob Figuren hindurchlaufen können (true/false)
//   varianten                Anzahl zufälliger Varianten (gleiches Item, anderes Aussehen)
//   zustaende                mögliche Zustände; Drehbuch kann sie über die Zeit wechseln
//   bilder: { zustand: n }   Anzahl Animationsbilder (fps = 6)
//   licht(zustand)           Lichtquellen für die Nacht
//   zeichne(g, P, o)         malt das Item. P(gx, gy, z) rechnet Gitter -> Pixel im Bild

import { P as F } from './farben.js';
import { px, rect, poly, line, blob, ellipse, bayer, shade, mix, ramp } from '../engine/pixel.js';
import { baue, dreh } from '../engine/formen.js';
import { DORF_ITEMS } from './dorf-items.js';
import { KARAWANE_ITEMS } from './karawane.js';
import { BAHN_ITEMS } from './bahn.js';
import { STADT_ITEMS } from './stadt.js';
import { STRASSEN_ITEMS } from './strasse.js';
import { EINRICHTUNG } from './einrichtung.js';
import { FUNDSACHEN } from './fundsachen.js';

const SCH = F.schatten;

// ---------- Hilfen für Bäume ----------
// Schatten werden in den Boden "eingebrannt" (siehe welt.js), nicht ins Item-Bild.
function schatten() { }
export function stamm(g, P, h, w = 3, r = F.rinde, rand = Math.random) {
  const [x, y] = P(.5, .5, 0);
  const x0 = x - Math.floor(w / 2);
  for (let i = 0; i < h; i++) {
    const verj = i > h * .7 ? 1 : 0;
    for (let k = verj; k < w - verj; k++) {
      let c = k === verj ? r[3] : k >= w - 1 - verj ? r[0] : k === w - 2 - verj ? r[1] : r[2];
      if (((i * 7 + k * 3) % 9 === 0) && k > verj) c = r[0];
      if (((i * 5 + k) % 13 === 0) && k === verj + 1) c = r[4];
      px(g, x0 + k, y - i, c);
    }
  }
  // Wurzeln
  for (const [dx, l, c] of [[-2, 3, r[2]], [w + 1, 3, r[1]], [-1, 2, r[3]], [w, 2, r[0]]]) for (let i = 0; i < l; i++) px(g, x0 + dx + (dx < 0 ? i : -i) * 0, y - i + 1 - (Math.abs(dx) > 1 ? 0 : 0), c);
  px(g, x0 - 1, y, r[2]); px(g, x0 - 2, y + 1, r[2]); px(g, x0 + w, y, r[1]); px(g, x0 + w + 1, y + 1, r[0]);
}
function nadelkegel(g, cx, top, bottom, halfW, R, rand) {
  for (let y = top; y <= bottom; y++) {
    const k = (y - top) / Math.max(1, bottom - top);
    const hw = Math.max(0.6, halfW * Math.pow(k, 0.85)) + (rand() - 0.5) * 2.2;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const nx = (x + .5 - cx) / Math.max(1, hw);
      if (Math.abs(nx) > 1) continue;
      let b = (1 - nx) * 0.5 * 1.3 + (1 - k) * 0.3 - 0.2;
      b = b * (R.length - 1) + (bayer(x, y) - .5) * 1.1;
      if (k > 0.82) b -= 1.3;               // dunkle Unterseite jeder Etage
      px(g, x, y, R[Math.max(0, Math.min(R.length - 1, Math.round(b)))]);
    }
    // gezackte Astspitzen am unteren Rand
    if (k > .9 && rand() < .5) px(g, Math.round(cx + (rand() < .5 ? -hw - 1 : hw + 1)), y, R[1]);
  }
}
function kiefer(g, P, o, R = F.nadel, scale = 1) {
  const r = o.rand;
  const h = Math.round((128 + o.variante * 18) * scale);
  const stammH = Math.round(h * 0.34);
  stamm(g, P, stammH + 6, Math.max(3, Math.round(5 * scale)), F.rinde, r);
  const [cx, by] = P(.5, .5, 0);
  const tiers = Math.max(3, Math.round(7 * Math.min(1, scale + .2)));
  const kroneTop = by - h, kroneBot = by - stammH;
  for (let i = 0; i < tiers; i++) {
    const k = i / (tiers - 1);
    const top = kroneTop + k * (kroneBot - kroneTop) * 0.78;
    const bottom = top + (kroneBot - kroneTop) * (0.2 + 0.1 * k) + 4 * scale;
    const hw = (6 + k * 19) * scale;
    nadelkegel(g, cx + .5 + Math.round((r() - .5) * 2), Math.round(top), Math.round(bottom), hw, R, r);
  }
  for (let i = 0; i < 14 * scale; i++) px(g, cx - 3 - Math.floor(r() * 8 * scale), by - stammH - 6 - Math.floor(r() * (h - stammH - 10)), R[4]);
}
// Blautanne: viele kurze, hängende Zweigetagen mit gezacktem Rand, silbrig-blaue Spitzen.
// Varianten: 0 klassisch, 1 schlank und hoch, 2 breit mit Doppelspitze, 3 alt mit Lücke und trockenem Ast.
const BLAU = ['#0e2a36', '#1a4552', '#2c6670', '#4c8e92', '#93c8c2'];
function blautanne(g, P, o) {
  const r = o.rand, v = o.variante;
  const h = [150, 172, 140, 164][v] + Math.round(r() * 8), breit = [21, 15, 26, 22][v];
  const [cx, by] = P(.5, .5, 0);
  const stammH = v === 3 ? 30 : 16;
  stamm(g, P, stammH + 10, v === 2 ? 6 : 5, ['#2a2030', '#4a3a3a', '#6a5448', '#8a7058', '#a88c6c'], r);
  if (v === 3) { line(g, cx + 2, by - 22, cx + 12, by - 27, F.rinde[1]); line(g, cx + 12, by - 27, cx + 15, by - 25, F.rinde[1]); px(g, cx + 9, by - 28, F.rinde[2]); }
  const n = Math.round((h - stammH) / 9);
  const etage = (mx, top, hw, hoehe, luecke) => {
    for (let y = 0; y <= hoehe; y++) {
      const k = y / hoehe;
      const w = hw * (0.18 + 0.82 * k);
      for (let x = Math.floor(-w - 2); x <= Math.ceil(w + 2); x++) {
        // gezackter unterer Rand: einzelne Zweige hängen tiefer
        const zacke = Math.cos((x + mx * 3) * 1.15) * 1.6 + Math.cos(x * 0.5 + top) * 1.1;
        if (Math.abs(x) > w + (k > .7 ? zacke * .5 : 0)) continue;
        if (y > hoehe - 2 + zacke) continue;
        if (luecke && x > 1 && x < w * .7 && k > .35) continue;
        const nx = x / Math.max(1, w);
        let b = 2.1 - nx * 1.5 - k * 1.5 + (bayer(mx + x, top + y) - .5) * 1.2;
        if (k < .22) b += 1.2;                       // helle Oberkante
        if (y >= hoehe - 3 + zacke) b -= 1.2;        // Schatten unter der Etage
        px(g, mx + x, top + y, BLAU[Math.max(0, Math.min(4, Math.round(b)))]);
      }
    }
    // silbrige Triebspitzen
    for (let i = 0; i < hw / 3; i++) px(g, mx - Math.round(r() * hw * .8), top + 2 + Math.floor(r() * hoehe * .6), BLAU[4]);
  };
  for (let i = n - 1; i >= 0; i--) {
    const k = i / (n - 1); // 0 = oben
    const top = by - h + 6 + Math.round(k * (h - stammH - 16));
    const hw = 3 + (breit - 3) * Math.pow(k, 0.8) + (r() - .5) * 2;
    etage(cx + Math.round((r() - .5) * 1.6), top, hw, 12 + Math.round(k * 5), v === 3 && i === Math.round(n * .55));
  }
  // Spitze
  for (let i = 0; i < 9; i++) px(g, cx, by - h + i - 3, i < 3 ? BLAU[4] : BLAU[3]);
  px(g, cx - 1, by - h + 3, BLAU[2]); px(g, cx + 1, by - h + 4, BLAU[1]);
  if (v === 2) { for (let i = 0; i < 7; i++) px(g, cx + 4, by - h + 5 + i, BLAU[3]); px(g, cx + 3, by - h + 10, BLAU[2]); }
}
// Waldkiefer als Schirmkiefer: langer, oben fuchsroter Stamm und lockere Schirmkrone.
function schirmkiefer(g, P, o) {
  const r = o.rand, v = o.variante;
  const h = 150 + (v === 3 ? 14 : 0) + Math.round(r() * 10);
  const [x0, by] = P(.5, .5, 0);
  const schief = v === 3 ? 7 : 2;
  const R = ['#3a2228', '#6a3a2c', '#9a5a34', '#c8803e', '#e8a85a'];
  let tx = x0;
  for (let i = 0; i < h - 18; i++) {
    const k = i / (h - 18);
    tx = x0 + Math.round(Math.sin(k * 2.2) * schief);
    const w = k < .12 ? 6 : k < .6 ? 5 : 4;
    for (let q = 0; q < w; q++) {
      const oben = k > .45; // oben löst sich die Borke: Spiegelrinde
      let c = q === 0 ? (oben ? R[4] : F.rinde[3]) : q >= w - 1 ? (oben ? R[1] : F.rinde[0]) : (oben ? R[2 + ((i + q) % 5 === 0 ? 1 : 0)] : F.rinde[2]);
      if (!oben && (i * 3 + q * 5) % 7 === 0) c = F.rinde[0];
      px(g, tx - Math.floor(w / 2) + q, by - i, c);
    }
    if (k > .5 && k < .8 && i % 17 === 5) { const d = i % 2 ? 1 : -1; line(g, tx, by - i, tx + d * 9, by - i - 5, R[1]); }
  }
  px(g, x0 - 4, by + 1, F.rinde[2]); px(g, x0 + 3, by + 1, F.rinde[0]);
  const top = by - h + 18;
  for (const [dx, dy, rx, ry] of [[-13, 6, 13, 7], [12, 4, 14, 7], [0, -4, 16, 9], [-6, -10, 10, 6], [8, -11, 9, 5], [18, 10, 8, 5], [-19, 11, 7, 4]]) {
    line(g, tx, top + 14, tx + dx, top + dy + 3, R[1]);
    blob(g, tx + dx, top + dy, rx, ry, F.nadel, { rand: r, rough: .55, dither: 1.2 });
  }
}
export function laubbaum(g, P, o, R = F.laub, opts = {}) {
  const r = o.rand;
  const s = (opts.scale || 1);
  const rinde = opts.rinde || F.rinde;
  const stH = Math.round((opts.stamm || 46) * s);
  if (opts.stammFn) opts.stammFn(g, P, stH, rinde, r); else stamm(g, P, stH, opts.stammBreite || Math.max(3, Math.round(5 * s)), rinde, r);
  const [cx, by] = P(.5, .5, 0);
  const cy = by - (opts.krone || 82) * s;
  // Äste
  if (!opts.stammFn) for (const [dx, dy, c] of [[-10, 10, 2], [11, 8, 1], [-4, -4, 2], [6, -2, 1]]) {
    line(g, cx, by - stH + 6, cx + dx * s, cy + dy * s, rinde[c]); line(g, cx + 1, by - stH + 6, cx + dx * s + 1, cy + dy * s, rinde[c]);
  }
  const blobs = opts.blobs || [[-14, 8, 15, 12], [14, 8, 15, 12], [0, -10, 18, 14], [-7, 14, 14, 10], [8, 15, 13, 9], [-2, 2, 16, 12], [10, -6, 12, 10], [-11, -4, 12, 10]];
  for (const [dx, dy, rx, ry] of blobs) blob(g, cx + dx * s + (r() - .5) * 3, cy + dy * s, rx * s, ry * s, R, { rand: r, rough: 0.28, speckle: 0.07 });
  // Löcher im Laub (Himmel scheint durch) und dunkle Tiefe
  for (let i = 0; i < 6; i++) { const a = r() * 6.28, d = .6 * r(); blob(g, cx + Math.cos(a) * d * 22 * s, cy + 6 * s + Math.sin(a) * d * 12 * s, 3 * s, 2 * s, [R[0], R[0], R[1]], { rand: r }); }
  if (opts.punkte) for (let i = 0; i < opts.punkte.n; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r());
    px(g, cx + Math.cos(a) * d * 26 * s, cy + Math.sin(a) * d * 20 * s - 2, opts.punkte.farben[i % opts.punkte.farben.length]);
  }
}

export function blumen(g, P, o, farben, n = 7) {
  const r = o.rand;
  for (let i = 0; i < n; i++) {
    const gx = .15 + r() * .7, gy = .15 + r() * .7;
    const [x, y] = P(gx, gy, 0);
    px(g, x, y, F.gras[1]); px(g, x, y - 1, F.gras[2]);
    const c = farben[Math.floor(r() * farben.length)];
    px(g, x, y - 2, c); px(g, x - 1, y - 2, shade(c, -.2)); px(g, x + 1, y - 2, shade(c, .2)); px(g, x, y - 3, shade(c, .35));
    px(g, x, y - 2, '#fff3a0');
  }
}

export function holzscheibe(g, x, y, rr = 2) {
  ellipse(g, x, y, rr, rr * 0.9, F.holzHell[3]);
  px(g, x, y, F.holz[2]);
  if (rr > 2) { px(g, x - 1, y, F.holzHell[2]); px(g, x + 1, y, F.holzHell[2]); }
}

// Liegender Stamm entlang Gitter-x von (x0..x1) bei gy, Radius in px
function liegenderStamm(g, P, x0, x1, gy, rad, R = F.rinde) {
  for (let z = 0; z <= rad * 2; z++) {
    const k = z / (rad * 2);
    const c = k > .75 ? R[3] : k > .4 ? R[2] : k > .15 ? R[1] : R[0];
    line(g, ...P(x0, gy, z).map(Math.round), ...P(x1, gy, z).map(Math.round), c);
  }
  // Stirnseite
  const [ex, ey] = P(x1, gy, rad);
  ellipse(g, ex + 1, ey, rad * 0.8, rad, F.holzHell[3]);
  px(g, ex + 1, ey, F.holz[2]);
  // Rindenstriche
  for (let i = 1; i < 6; i++) { const t = x0 + (x1 - x0) * i / 6; const [lx, ly] = P(t, gy, rad + 1); px(g, lx, ly, R[0]); }
}

// ---------- Blockhaus: Wände ohne Nähte ----------
const WANDH = 56; // Wandhöhe in Pixeln: Menschen sind etwa 46 hoch
const LN = (g, a, b, c) => line(g, Math.round(a[0]), Math.round(a[1]), Math.round(b[0]), Math.round(b[1]), c);

// Jedes Wandstück ist ein eigenes Bild mit dunkler Kontur. Wo die Wand im Nachbarstück weitergeht,
// würde diese Kontur als senkrechte Naht zwischen zwei Kacheln stehen. Ein hauchdünner, fast
// durchsichtiger Streifen über die Kachelkante verhindert sie (die Kontur entsteht nur an harten Kanten).
// seiten: welche Enden weitergehen { w, o, n, s }; box wie bei baue(); dicke in Kacheln.
export function nahtlos(g, P, box, farbe, seiten, dicke = .07) {
  const [x, y, z, w, d, h] = box, t = [];
  if (seiten.w) t.push({ box: [x - dicke, y, z, dicke, d, h], farbe });
  if (seiten.o) t.push({ box: [x + w, y, z, dicke, d, h], farbe });
  if (seiten.n) t.push({ box: [x, y - dicke, z, w, dicke, h], farbe });
  if (seiten.s) t.push({ box: [x, y + d, z, w, dicke, h], farbe });
  if (!t.length) return;
  g.save(); g.globalAlpha = .3; baue(g, P, t, 0, 1, 1); g.restore();
}

// Rundholz: Fugen zwischen den Stämmen auf den sichtbaren Seiten eines Quaders (+y und +x),
// oben je eine helle Kante, dazu ein paar Äste und Risse. vorne/rechts: welche Seiten Fugen bekommen.
function rundholz(g, P, [x0, y0, z, w, d, h], o, { vorne = true, rechts = true, farbe = F.holz[2] } = {}) {
  const x1 = x0 + w, y1 = y0 + d;
  const L = shade(farbe, .02), R = shade(farbe, -.24);
  for (let k = z + 4; k < z + h; k += 4) {
    if (vorne) { LN(g, P(x0, y1, k), P(x1, y1, k), shade(L, -.38)); LN(g, P(x0, y1, k + 1), P(x1, y1, k + 1), shade(L, .16)); }
    if (rechts) { LN(g, P(x1, y1, k), P(x1, y0, k), shade(R, -.38)); LN(g, P(x1, y1, k + 1), P(x1, y0, k + 1), shade(R, .12)); }
  }
  // Maserung: kurze dunkle Striche und Astlöcher, zufällig je Stück
  const n = Math.round(h / 9);
  for (let i = 0; i < n; i++) {
    const k = z + 2 + Math.floor(o.rand() * (h / 4 - 1)) * 4, u = .08 + o.rand() * .84;
    if (vorne && w > .2) { const [a, b] = P(x0 + u * w, y1, k); px(g, a, b, shade(L, -.25)); px(g, a + 1, b, shade(L, -.25)); if (o.rand() < .3) px(g, a, b - 1, shade(L, -.45)); }
    else if (rechts && d > .2) { const [a, b] = P(x1, y0 + u * d, k); px(g, a, b, shade(R, -.25)); px(g, a + 1, b, shade(R, -.25)); }
  }
}

// Vorköpfe: An Ecken und Wandanschlüssen kreuzen sich die Stämme und stehen ein Stück über,
// abwechselnd die der x-Wand (nach +x) und der y-Wand (nach +y). Stirnholz mit Jahresringen.
function vorkoepfe(g, P, H, nachX, nachY) {
  const STIRN = '#e2b46a', RING = '#b5843f', KERN = '#8a5a2c';
  for (let i = 1; (i + 1) * 4 <= H + 1; i++) {
    const z = i * 4;
    if (i % 2 === 0 && nachX) {
      baue(g, P, [{ box: [.7, .32, z, .15, .36, 4], farbe: F.holz[2] }], 0, 1, 1);
      const [cx, cy] = P(.85, .5, z + 2);
      ellipse(g, cx, cy, 2.3, 1.9, STIRN); px(g, cx, cy, KERN); px(g, cx - 1, cy - 1, RING); px(g, cx + 1, cy + 1, RING);
    }
    if (i % 2 === 1 && nachY) {
      baue(g, P, [{ box: [.32, .7, z, .36, .15, 4], farbe: F.holz[2] }], 0, 1, 1);
      const [cx, cy] = P(.5, .85, z + 2);
      ellipse(g, cx, cy, 2.3, 1.9, STIRN); px(g, cx, cy, KERN); px(g, cx + 1, cy - 1, RING); px(g, cx - 1, cy + 1, RING);
    }
  }
}

// Feldsteinsockel außen ums Haus: deckt den Streifen Dielenboden, der sonst neben der Wand hervorschaut.
// rand = { n, s, w, o }: an welchen Seiten das Stück die Außenkante des Hauses ist.
function sockel(g, P, d, rand, o) {
  const FS = 5, t = [], naht = [];
  const xa = d.w || rand.w ? 0 : .3, xb = d.o || rand.o ? 1 : .7, ya = d.n || rand.n ? 0 : .3, yb = d.s || rand.s ? 1 : .7;
  if (rand.n) t.push({ box: [xa, 0, 0, xb - xa, .3, FS] });
  if (rand.w) t.push({ box: [0, ya, 0, .3, yb - ya, FS] });
  if (rand.s) t.push({ box: [xa, .7, 0, xb - xa, .3, FS], seiten: { w: xa === 0, o: xb === 1 } });
  if (rand.o) t.push({ box: [.7, ya, 0, .3, yb - ya, FS], seiten: { n: ya === 0, s: yb === 1 } });
  baue(g, P, t.map(s => ({ ...s, farbe: F.stein[2], oben: F.stein[3] })), 0, 1, 1);
  for (const s of t) if (s.seiten) nahtlos(g, P, s.box, F.stein[2], s.seiten);
  // Fugen zwischen den Feldsteinen
  for (const s of t) {
    const [x, y, , w, dd] = s.box;
    if (y === .7 && dd === .3) for (let u = x + .12 + o.rand() * .1; u < x + w - .05; u += .22 + o.rand() * .1) LN(g, P(u, 1, 1), P(u, 1, FS - 1), F.stein[1]);
    if (x === .7 && w === .3) for (let u = y + .12 + o.rand() * .1; u < y + dd - .05; u += .22 + o.rand() * .1) LN(g, P(1, u, 1), P(1, u, FS - 1), shade(F.stein[1], -.1));
  }
}

function blockwand(g, P, o) {
  const d = o.daten || {}, niedrig = o.zustand.startsWith('niedrig'), lit = o.zustand.endsWith('licht');
  const H = niedrig ? 9 : WANDH, rand = d.rand || {};
  const xr = d.w || d.o, yr = d.n || d.s;
  const xBox = xr || !yr, yBox = yr;
  const xa = d.w ? 0 : .3, xb = d.o ? 1 : .7, ya = d.n ? 0 : .3, yb = d.s ? 1 : .7;
  const W = F.holz[2], OBEN = F.holzHell[2];
  // hinterer Sockel zuerst, dann die Wandstücke in Tiefenfolge, der vordere Sockel zuletzt
  if (rand.n || rand.w) sockel(g, P, d, { n: rand.n, w: rand.w }, o);
  const stuecke = [];
  if (xBox) stuecke.push({ box: [xa, .3, 0, xb - xa, .4, H], seiten: { w: d.w, o: d.o }, rechts: !d.o && !(yBox && d.s) });
  if (yBox) stuecke.push({ box: [.3, ya, 0, .4, yb - ya, H], seiten: { n: d.n, s: d.s }, vorne: !d.s });
  stuecke.sort((p, q) => (p.box[0] + p.box[3] / 2 + p.box[1] + p.box[4] / 2) - (q.box[0] + q.box[3] / 2 + q.box[1] + q.box[4] / 2));
  for (const s of stuecke) {
    baue(g, P, [{ box: s.box, farbe: W, oben: OBEN }], 0, 1, 1);
    nahtlos(g, P, s.box, W, s.seiten);
    rundholz(g, P, s.box, o, { vorne: s.vorne ?? true, rechts: s.rechts ?? true });
  }
  vorkoepfe(g, P, H, xBox && !d.o && (yBox || !d.w), yBox && !d.s && (xBox || !d.n));
  if (rand.s || rand.o) sockel(g, P, d, { s: rand.s, o: rand.o }, o);
  else {
    // innen: dunkle Schwelle statt Feldstein
    if (xBox) LN(g, P(xa, .7, 1), P(xb, .7, 1), F.holz[0]);
    if (yBox) LN(g, P(.7, yb, 1), P(.7, ya, 1), F.holz[0]);
  }
  if (d.fenster && !niedrig) {
    const glas = lit ? '#ffcf6a' : F.solar[2], hell = lit ? '#fff1b0' : F.solar[4];
    const z0 = 22, z1 = 46;
    if (xr) {
      poly(g, [P(.1, .7, z0 - 2), P(.9, .7, z0 - 2), P(.9, .7, z1 + 2), P(.1, .7, z1 + 2)], F.holz[0]);
      poly(g, [P(.17, .7, z0), P(.83, .7, z0), P(.83, .7, z1), P(.17, .7, z1)], glas);
      poly(g, [P(.21, .7, z1 - 9), P(.38, .7, z1 - 9), P(.38, .7, z1 - 2), P(.21, .7, z1 - 2)], hell);
      LN(g, P(.5, .7, z0), P(.5, .7, z1), F.holz[0]);
      LN(g, P(.17, .7, (z0 + z1) / 2), P(.83, .7, (z0 + z1) / 2), F.holz[0]);
      // Fensterbank und Blumenkasten
      LN(g, P(.08, .74, z0 - 2), P(.92, .74, z0 - 2), F.holzHell[3]);
      poly(g, [P(.1, .78, z0 - 7), P(.9, .78, z0 - 7), P(.9, .78, z0 - 2), P(.1, .78, z0 - 2)], F.holz[1]);
      for (let i = 0; i < 6; i++) { const [x, y] = P(.16 + i * .13, .78, z0 - 1); px(g, x, y - 1, ['#ff5a7a', '#ffd23f', '#9a6bff'][i % 3]); px(g, x, y, F.laub[2]); px(g, x + 1, y, F.laub[3]); }
      if (lit) { poly(g, [P(.17, .7, z1 - 3), P(.3, .7, z1 - 3), P(.3, .7, z0 + 3), P(.17, .7, z0 + 3)], '#e86a4a'); } // Vorhang
    }
    if (yr) {
      poly(g, [P(.7, .9, z0 - 2), P(.7, .1, z0 - 2), P(.7, .1, z1 + 2), P(.7, .9, z1 + 2)], F.holz[0]);
      poly(g, [P(.7, .83, z0), P(.7, .17, z0), P(.7, .17, z1), P(.7, .83, z1)], glas);
      poly(g, [P(.7, .79, z1 - 9), P(.7, .62, z1 - 9), P(.7, .62, z1 - 2), P(.7, .79, z1 - 2)], hell);
      LN(g, P(.7, .5, z0), P(.7, .5, z1), F.holz[0]);
      LN(g, P(.7, .83, (z0 + z1) / 2), P(.7, .17, (z0 + z1) / 2), F.holz[0]);
      LN(g, P(.74, .92, z0 - 2), P(.74, .08, z0 - 2), F.holzHell[2]);
      if (lit) { poly(g, [P(.7, .83, z1 - 3), P(.7, .72, z1 - 3), P(.7, .72, z0 + 3), P(.7, .83, z0 + 3)], '#e86a4a'); }
    }
  }
}

// ---------- Lastenrad (Long John): Fahrer hinten, Ladekiste tief zwischen Lenker und kleinem Vorderrad ----------
// Wird vom Lastenrad und von der Lastenrad-Station benutzt. Radkoordinaten: u längs (0 = hinten, 2 = vorne),
// v quer (-.5 .. .5), z in Pixeln. Lage in der Grundfläche: x = x0 + u·s, y = y0 + v·s; r dreht wie baue().
export function lastenrad(g, P, { r = 0, a = 2, b = 1, x0 = 0, y0 = .5, s = 1, farbe = '#2fb3b0', kiste = F.holzHell[2], inhalt = 'holz', rand = Math.random } = {}) {
  const D = dreh(r, a, b);
  const Q = (u, v, z) => { const [x, y] = D.f(x0 + u * s, y0 + v * s); return P(x, y, z * s); };
  const B = (u, v, z, du, dv, dz) => [x0 + u * s, y0 + v * s, z * s, du * s, dv * s, dz * s];
  const tiefe = (u, v) => { const [x, y] = D.f(x0 + u * s, y0 + v * s); return x + y; };
  const RAH = farbe, RAH_D = shade(farbe, -.35), RAH_H = shade(farbe, .3);
  const rohr = (p, q, c = RAH, dick = true) => { LN(g, p, q, c); if (dick) LN(g, [p[0], p[1] + 1], [q[0], q[1] + 1], shade(c, -.25)); };
  // Rad im Rahmen-Ebene v = 0: Reifen, Felge, geschlossene Radabdeckung (2042: Aero-Scheibe), Nabe
  const rad = (uc, zc, ru, rz, motor) => {
    const ring = (k, c) => poly(g, Array.from({ length: 28 }, (_, i) => { const w = i / 28 * Math.PI * 2; return Q(uc + Math.cos(w) * ru * k, 0, zc + Math.sin(w) * rz * k); }), c);
    ring(1, '#2a2833'); ring(.84, '#d8e0e8'); ring(.74, '#8796aa');
    for (let i = 0; i < 7; i++) { const w = Math.PI * (.6 + i * .06); const [x, y] = Q(uc + Math.cos(w) * ru * .5, 0, zc + Math.sin(w) * rz * .5); px(g, x, y, '#c4d0dc'); }
    const [hx, hy] = Q(uc, 0, zc);
    if (motor) { ellipse(g, hx, hy, 2 * s, 1.8 * s, '#4a5262'); px(g, hx, hy, RAH_H); } else { px(g, hx, hy, '#c9d2dc'); px(g, hx + 1, hy, '#6a7c92'); }
  };
  const RH = { u: .42, z: 7.5, ru: .3, rz: 7.5 }, VR = { u: 1.7, z: 5.5, ru: .22, rz: 5.5 };
  const teile = [];
  // Hinterrad mit Nabenmotor, Schutzblech
  teile.push({ t: tiefe(RH.u, 0), f: () => {
    rad(RH.u, RH.z, RH.ru, RH.rz, true);
    for (let i = 0; i <= 10; i++) { const w = Math.PI * (.12 + i * .07); const [x, y] = Q(RH.u + Math.cos(w) * .35, 0, RH.z + Math.sin(w) * 9); px(g, x, y, '#2a2a36'); px(g, x, y + 1, '#55556a'); }
  } });
  // Rahmen: Hinterbau, Sitzrohr, Oberrohr, Unterrohr, lange tiefe Ladeschiene bis zum Vorderrad
  teile.push({ t: tiefe(.8, 0) + .01, f: () => {
    const AX = Q(RH.u, 0, RH.z), TL = Q(.8, 0, 6), SK = Q(.68, 0, 21), LK = Q(1.0, 0, 24), LU = Q(1.02, 0, 15), VK = Q(1.63, 0, 12);
    rohr(AX, TL, RAH_D, false); rohr(AX, SK, RAH_D, false);
    rohr(TL, SK, RAH, false); rohr(SK, LK); rohr(LU, TL);
    rohr(TL, Q(1.0, 0, 6));
    rohr(LK, LU, RAH_H, false);                                 // Steuerrohr
    // Akku im Rahmendreieck, Kette, Ständer
    poly(g, [Q(.74, 0, 9), Q(.9, 0, 15), Q(.86, 0, 17), Q(.7, 0, 11)], '#2a2d38'); { const [x, y] = Q(.8, 0, 13); px(g, x, y, '#6cf08a'); }
    LN(g, Q(RH.u, 0, RH.z + 1), Q(.8, 0, 7), '#77778a');
    LN(g, TL, Q(.72, -.12, 0), '#3a3a4a'); LN(g, TL, Q(.88, .12, 0), '#3a3a4a');
    // Sattelstütze, Sattel, Gepäckträger mit Kiste
    rohr(SK, Q(.64, 0, 25), '#3a3a4a', false);
    LN(g, Q(.56, 0, 25), Q(.72, 0, 26), '#5a3a2a'); { const [x, y] = Q(.6, 0, 25); px(g, x, y - 1, '#8a5a3e'); }
    LN(g, Q(.2, 0, 16), Q(.62, 0, 17), '#3a3a4a'); LN(g, Q(.2, 0, 16), AX, '#3a3a4a');
  } });
  // Vorderrad mit Gabel
  teile.push({ t: tiefe(VR.u, 0), f: () => { rad(VR.u, VR.z, VR.ru, VR.rz, false); rohr(Q(1.63, 0, 12), Q(VR.u, 0, VR.z), RAH); } });
  // Lenker (quer) mit Display
  teile.push({ t: tiefe(.98, 0) + .02, f: () => {
    rohr(Q(1.0, 0, 24), Q(.96, 0, 28), '#3a3a4a', false);
    LN(g, Q(.93, -.22, 28), Q(.93, .22, 28), '#6a6a7e');
    for (const v of [-.22, .22]) { const [x, y] = Q(.91, v, 28); px(g, x, y, '#1d1b26'); px(g, x - 1, y, '#1d1b26'); }
    const [dx, dy] = Q(.97, 0, 29); px(g, dx, dy - 1, '#12202a'); px(g, dx + 1, dy - 1, '#7ff7e6');
  } });
  // Ladekiste: Boden, vier Wände mit Rand, Inhalt, Licht vorne
  teile.push({ t: tiefe(1.22, 0), f: () => {
    // Ladeschiene, vorderes Steuerrohr und Lenkstange liegen unter der Kiste: zuerst malen
    const TL = Q(.8, 0, 6), VK = Q(1.63, 0, 12);
    rohr(TL, Q(1.62, 0, 6)); rohr(Q(1.62, 0, 6), VK, RAH, false); LN(g, Q(1.02, 0, 15), VK, '#55556a');
    const W = kiste, ob = shade(kiste, .3);
    const kasten = [
      { box: B(1.02, -.21, 7, .44, .42, 1), farbe: shade(W, -.3) },
      { box: B(1.02, -.21, 7, .03, .42, 9), farbe: W, oben: ob }, { box: B(1.43, -.21, 7, .03, .42, 9), farbe: W, oben: ob },
      { box: B(1.02, -.21, 7, .44, .03, 9), farbe: W, oben: ob }, { box: B(1.02, .18, 7, .44, .03, 9), farbe: W, oben: ob },
    ];
    if (inhalt === 'holz') kasten.push({ box: B(1.08, -.15, 8, .26, .1, 5), farbe: F.rinde[2], oben: F.holzHell[3] }, { box: B(1.08, -.03, 8, .26, .1, 5), farbe: F.rinde[1], oben: F.holzHell[3] }, { box: B(1.1, -.1, 13, .24, .1, 4), farbe: F.rinde[2], oben: F.holzHell[3] }, { zyl: [x0 + 1.36 * s, y0 + .09 * s, 8 * s, .05 * s, 8 * s], farbe: '#e8a828', oben: '#f4f0e0' });
    if (inhalt === 'plane') kasten.push({ box: B(1.03, -.2, 15, .42, .4, 2), farbe: '#3f8f5a', oben: '#56a670' });
    baue(g, P, kasten, r, a, b);
    // Leisten auf der sichtbaren Längsseite und Logo
    const seite = (r & 3) === 0 || (r & 3) === 3 ? .21 : -.21;
    LN(g, Q(1.03, seite, 12), Q(1.45, seite, 12), shade(W, -.25));
    const [lx, ly] = Q(1.24, seite, 10); px(g, lx, ly, shade(farbe, .1)); px(g, lx + 1, ly, shade(farbe, .1)); px(g, lx, ly - 1, RAH_H);
    // Scheinwerfer vorne an der Kiste
    const [sx, sy] = Q(1.46, 0, 13); px(g, sx, sy, '#fff8d0'); px(g, sx + 1, sy, '#ffe9a0');
  } });
  teile.sort((p, q) => p.t - q.t);
  for (const t of teile) t.f();
}

// ---------- Rotoren in echter Iso-Perspektive ----------
// Senkrechtes Helix-Windrad: drei verdrehte Flügel um eine senkrechte Achse. Jeder Flügel ist ein Band aus
// kleinen Vierecken, alle nach Tiefe sortiert (hinten dunkel, vorne hell, Licht von links), die Achse dazwischen.
// (cx, cy) = Fußpunkt der Achse im Bild, z0..z1 = Höhe des Rotors, R = Radius in Pixeln, phase = Drehung.
export function helixRotor(g, cx, cy, z0, z1, R, phase, { twist = 2.3, sehne = .42, achse = '#c9d2dc', farben = ['#7d8499', '#a9b1c3', '#d2d8e3', '#eef1f6', '#ffffff'] } = {}) {
  const N = Math.max(12, Math.round((z1 - z0) / 1.5)), stuecke = [];
  const pkt = (w, z) => [cx + Math.cos(w) * R, cy - z + Math.sin(w) * R * .5];
  for (let k = 0; k < 3; k++) for (let i = 0; i < N; i++) {
    const t0 = i / N, t1 = (i + 1) / N, za = z0 + (z1 - z0) * t0, zb = z0 + (z1 - z0) * t1;
    const wa = phase + k * 2.094 + t0 * twist, wb = phase + k * 2.094 + t1 * twist;
    const vorn = Math.sin(wa + sehne / 2);
    // Helligkeit: nach außen gewandte Fläche, Licht von links oben; hinten sieht man die dunkle Innenseite
    let h = 2 + vorn * 1.1 - Math.cos(wa + sehne / 2) * 1.2;
    if (vorn < -.15) h -= 1.3;
    stuecke.push({ tiefe: vorn, pts: [pkt(wa, za), pkt(wa + sehne, za), pkt(wb + sehne, zb), pkt(wb, zb)], farbe: farben[Math.max(0, Math.min(4, Math.round(h)))] });
  }
  // Streben oben und unten
  for (let k = 0; k < 3; k++) for (const [z, t] of [[z0, 0], [z1, 1]]) {
    const w = phase + k * 2.094 + t * twist + sehne / 2;
    stuecke.push({ tiefe: Math.sin(w) * .5, linie: [[cx, cy - z], pkt(w, z)], farbe: '#8c93a8' });
  }
  stuecke.push({ tiefe: 0, achse: true });
  stuecke.sort((a, b) => a.tiefe - b.tiefe);
  for (const st of stuecke) {
    if (st.achse) { rect(g, cx - 1, cy - z1 - 2, 3, z1 - z0 + 4, achse); rect(g, cx + 1, cy - z1 - 2, 1, z1 - z0 + 4, shade(achse, -.3)); px(g, cx - 1, cy - z1 - 2, shade(achse, .3)); }
    else if (st.linie) LN(g, st.linie[0], st.linie[1], st.farbe);
    else poly(g, st.pts, st.farbe);
  }
}

// Schalenkreuz-Anemometer: drei Arme mit Halbkugel-Schalen, in Iso-Ellipse um die Nabe (cx, cy)
function schalenkreuz(g, cx, cy, R, phase) {
  const arme = [0, 1, 2].map(k => { const w = phase + k * 2.094; return { w, x: cx + Math.cos(w) * R, y: cy + Math.sin(w) * R * .5, t: Math.sin(w) }; });
  arme.sort((a, b) => a.t - b.t);
  const nabe = () => { rect(g, cx - 1, cy - 1, 3, 2, '#d8e0e8'); px(g, cx - 1, cy - 1, '#ffffff'); };
  let nabeGemalt = false;
  for (const a of arme) {
    if (!nabeGemalt && a.t > 0) { nabe(); nabeGemalt = true; }
    LN(g, [cx, cy], [a.x, a.y], '#9da3b8');
    // Schale: offen in Drehrichtung, vorne heller
    const offen = Math.cos(a.w + 1.57) > 0;
    ellipse(g, a.x, a.y, 2, 1.7, a.t > 0 ? '#e04a3a' : '#a8342a');
    px(g, Math.round(a.x) + (offen ? 1 : -1), Math.round(a.y), offen ? '#5a1a18' : '#ff8a70');
    px(g, Math.round(a.x) - 1, Math.round(a.y) - 1, '#ffb0a0');
  }
  if (!nabeGemalt) nabe();
}

// ---------- Der Katalog ----------

// Messwerte einer Wetterstation, passend zum Wetter des Tages (Text fürs Info-Fenster)
export function messwerte(W, wetter, t, uhr) {
  if (!W) return '';
  const tag = Math.max(0, Math.sin(Math.max(0, Math.min(1, (t - 20) / 430)) * Math.PI));
  const temp = 11 + tag * 11 - W.regen * 4 - W.nebel * 3 - W.wolken * 3 - W.wind * 1.5;
  const bft = Math.round(W.boe * 7.5);
  const feuchte = Math.round(Math.min(99, 55 + W.nass * 22 + W.regen * 30 + W.nebel * 40 + W.wolken * 8 - tag * 15 * (1 - W.regen)));
  const sicht = W.nebel > .05 ? Math.max(60, Math.round((1 - W.nebel) * 900 + 80)) + ' m' : W.regen > .1 ? Math.round(12 - W.regen * 8) + ' km' : '40 km';
  const teile = [`${uhr}: ${temp.toFixed(1).replace('.', ',')} °C`, `Wind ${bft} Bft aus West${bft >= 4 ? ', Böen ' + Math.min(8, bft + 2) : ''}`, `Luftfeuchte ${feuchte} %`, `Sicht ${sicht}`];
  if (W.regen > .05) teile.push(`Regen ${(W.regen * 9).toFixed(1).replace('.', ',')} mm/h`);
  return `Misst gerade: ${teile.join(' · ')}. Vorhersage heute: ${wetter.vorhersage()}. Morgen: ${wetter.morgen().vorhersage()}.`;
}

export const ITEMS = {

  kiefer: {
    name: 'Waldkiefer', kategorie: 'Natur',
    beschreibung: 'Harzig, geduldig und älter als jeder Mensch hier. Das Wurzelnetz kennt jede Kiefer beim Namen.',
    groesse: [1, 1], hoch: 190, rand: 40, blockiert: true, varianten: 4, schatten: [26, 11], baum: true,
    zeichne: (g, P, o) => o.variante >= 2 ? schirmkiefer(g, P, o) : kiefer(g, P, o),
  },
  tanne: {
    name: 'Blautanne', kategorie: 'Natur',
    beschreibung: 'Silbrig-blaue Nadeln, Etage über Etage. Dunkel, dicht, ein bisschen verschlossen. Rotkehlchen lieben sie trotzdem.',
    groesse: [1, 1], hoch: 200, rand: 34, blockiert: true, varianten: 4, schatten: [26, 11], baum: true,
    zeichne: (g, P, o) => blautanne(g, P, o),
  },
  laubbaum: {
    name: 'Sommerlinde', kategorie: 'Natur',
    beschreibung: 'Im Juni summt sie wie ein Bienenstock. Ihre Blätter sind Jorins liebster Tee.',
    groesse: [1, 1], hoch: 150, rand: 40, blockiert: true, varianten: 3, schatten: [32, 13], baum: true,
    zeichne: (g, P, o) => laubbaum(g, P, o, o.variante === 2 ? F.herbst : F.laub, { scale: 1 + o.variante * 0.07 }),
  },
  eiche: {
    name: 'Großmutter-Eiche', kategorie: 'Natur',
    beschreibung: 'Über 300 Jahre alt. Im Wurzelnetz hat sie ein eigenes Postfach: Wer etwas über den Wald wissen will, fragt zuerst sie.',
    groesse: [1, 1], hoch: 190, rand: 60, blockiert: true, schatten: [48, 20], baum: true,
    zeichne: (g, P, o) => laubbaum(g, P, o, F.laub, { scale: 1.45, stammBreite: 11, stamm: 44 }),
  },
  birke: {
    name: 'Silberbirke', kategorie: 'Natur',
    beschreibung: 'Weiße Rinde, schwarze Striche – wie ein Barcode, sagt Moos. Jorin findet das unromantisch.',
    groesse: [1, 1], hoch: 150, rand: 30, blockiert: true, varianten: 2, schatten: [20, 9], baum: true,
    zeichne: (g, P, o) => {
      laubbaum(g, P, o, F.birke, { scale: 0.85, stamm: 90, krone: 118, stammBreite: 4, rinde: F.weiss, blobs: [[-8, 6, 11, 12], [8, 4, 11, 12], [0, -12, 12, 13], [0, 14, 11, 10], [-4, 26, 8, 8], [6, 24, 8, 7]] });
      const [x, y] = P(.5, .5, 0);
      for (let i = 4; i < 70; i += 5) { px(g, x - 1 + (i % 3), y - i, '#2a2530'); px(g, x + (i % 2), y - i - 1, '#2a2530'); }
    },
  },
  bluetenbaum: {
    name: 'Glimmerkirsche', kategorie: 'Natur',
    beschreibung: 'Eine Kirsche aus der Neuzucht von 2036. Ihre Blüten leuchten nachts ganz leise – für die Nachtfalter.',
    groesse: [1, 1], hoch: 110, rand: 34, blockiert: true, varianten: 2, schatten: [24, 10], baum: true,
    licht: () => [{ gx: .5, gy: .5, z: 60, r: 34, farbe: '255,140,200', staerke: 0.35 }],
    zeichne: (g, P, o) => laubbaum(g, P, o, F.bluete, { scale: .72, punkte: { n: 26, farben: ['#ffffff', '#fff3a0'] } }),
  },

  faellbaum: {
    name: 'Fichte', kategorie: 'Natur',
    beschreibung: 'Eine Fichte aus der Wechselparzelle: Hier fällt Jorin jeden Tag einen Baum, und der Myzel-Dünger lässt die Setzlinge in wenigen Wochen hochschießen.',
    groesse: [1, 1], hoch: 200, rand: 60, blockiert: true, schatten: [24, 10], baum: true,
    zustaende: ['setzling', 'jung', 'halb', 'steht', 'markiert', 'gefaellt', 'stumpf'],
    vorschau: 'markiert',
    info: {
      setzling: 'Ein frischer Setzling mit Nummernschild. Das Myzel um seine Wurzeln leuchtet nachts schwach türkis.',
      jung: 'Ein paar Wochen alt und schon kniehoch. Myzel-Dünger „Humusfaktor“ von der Genossenschaft Lindmoor.',
      halb: 'Schon so hoch wie Jorin. In zwei Wochen ist er erwachsen genug für das Wurzelnetz.',
      steht: 'Ausgewachsen und gesund. Irgendwann gibt ihn das Wurzelnetz frei.',
      markiert: 'Ein Lichtband von Moos markiert sie: „Freigegeben. Danke, alte Freundin.“',
      gefaellt: 'Liegt jetzt im Moos. Bruno holt das Holz.',
      stumpf: 'Ein frischer Stumpf. Heute Abend kommt hier ein Setzling hin.',
    },
    zeichne: (g, P, o) => {
      const z = o.zustand;
      const R = ['#162a22', '#24402c', '#3a5c36', '#567a40', '#7f9a54'];
      if (z === 'steht' || z === 'markiert') {
        kiefer(g, P, { ...o, variante: 1 }, R, 1.02);
        if (z === 'markiert') { const [x, y] = P(.5, .5, 0); for (let i = -4; i <= 4; i++) { px(g, x + i, y - 16 + Math.round(i * 0.3), '#7ff7e6'); px(g, x + i, y - 17 + Math.round(i * 0.3), '#c8fff6'); } }
        return;
      }
      if (z === 'jung' || z === 'halb') { kiefer(g, P, { ...o, variante: 0 }, F.nadel, z === 'jung' ? .25 : .5); return; }
      const [x, y] = P(.5, .5, 0);
      if (z === 'setzling') {
        ellipse(g, x, y, 6, 3, F.erde[1]); ellipse(g, x, y - .5, 4.5, 2, F.erde[2]);
        px(g, x - 3, y + 1, '#5ff0d8'); px(g, x + 4, y, '#5ff0d8');
        rect(g, x, y - 10, 1, 10, F.rinde[2]);
        nadelkegel(g, x + .5, y - 18, y - 4, 5, F.nadel, o.rand);
        rect(g, x + 5, y - 7, 1, 7, F.holzHell[2]); rect(g, x + 3, y - 10, 6, 4, F.holzHell[4]); px(g, x + 4, y - 8, F.holz[1]); px(g, x + 6, y - 8, F.holz[1]);
        return;
      }
      for (let i = 0; i < 6; i++) rect(g, x - 4, y - i, 9, 1, i === 5 ? F.holzHell[3] : [F.rinde[1], F.rinde[2], F.rinde[2], F.rinde[3]][i % 4]);
      ellipse(g, x, y - 6, 4.5, 2, F.holzHell[3]); px(g, x, y - 6, F.holz[2]); px(g, x - 2, y - 6, F.holzHell[2]);
      if (z === 'gefaellt') liegenderStamm(g, P, 1.1, 3.6, .6, 5, ['#2b3a2a', F.rinde[1], F.rinde[2], F.rinde[3], F.rinde[4]]);
    },
    licht: (z) => z === 'markiert' ? [{ gx: .5, gy: .5, z: 16, r: 18, farbe: '127,247,230', staerke: .6 }] : z === 'setzling' ? [{ gx: .5, gy: .5, z: 2, r: 12, farbe: '95,240,216', staerke: .4 }] : [],
  },

  setzling: {
    name: 'Setzling', vorschau: 'gepflanzt', kategorie: 'Natur',
    beschreibung: 'Für jeden gefällten Baum pflanzt Jorin einen neuen. Dieser hier ist eine Weißtanne mit Namen „Nummer 312“.',
    groesse: [1, 1], hoch: 20, rand: 6, blockiert: false, zustaende: ['leer', 'gepflanzt'],
    zeichne: (g, P, o) => {
      if (o.zustand === 'leer') return;
      const [x, y] = P(.5, .5, 0);
      ellipse(g, x, y, 4, 2, F.erde[1]); ellipse(g, x, y - .5, 3, 1.4, F.erde[2]);
      rect(g, x, y - 7, 1, 7, F.rinde[2]);
      nadelkegel(g, x + .5, y - 12, y - 3, 3.5, F.nadel, o.rand);
      // Schildchen
      rect(g, x + 3, y - 5, 1, 5, F.holzHell[2]); rect(g, x + 2, y - 7, 4, 3, F.holzHell[4]); px(g, x + 3, y - 6, F.holz[1]);
    },
  },

  busch: {
    name: 'Beerenbusch', kategorie: 'Natur', beschreibung: 'Brombeeren für alle. Die Füchse waren zuerst da, sagt die Gemeinderegel.',
    groesse: [1, 1], hoch: 22, rand: 6, blockiert: true, varianten: 3,
    zeichne: (g, P, o) => {
      schatten(g, P, .5, .5, 9, 4);
      const [x, y] = P(.5, .5, 0);
      blob(g, x - 3, y - 6, 6, 5, F.laub, { rand: o.rand, rough: .3, speckle: .05 });
      blob(g, x + 4, y - 5, 5, 4, F.laub, { rand: o.rand, rough: .3 });
      blob(g, x, y - 9, 6, 5, F.laub, { rand: o.rand, rough: .3 });
      const beere = ['#6a2bb0', '#d6304a', '#2a3db0'][o.variante % 3];
      for (let i = 0; i < 7; i++) px(g, x - 7 + Math.floor(o.rand() * 14), y - 13 + Math.floor(o.rand() * 10), beere);
    },
  },
  farn: {
    name: 'Farn', kategorie: 'Natur', beschreibung: 'Schon die Dinosaurier fanden ihn hübsch.',
    groesse: [1, 1], hoch: 14, rand: 6, blockiert: false, varianten: 2,
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      const R = F.grasKuehl;
      for (let k = 0; k < 6; k++) {
        const a = -Math.PI / 2 + (k - 2.5) * 0.42;
        for (let i = 0; i < 9; i++) {
          const xx = x + Math.cos(a) * i, yy = y + Math.sin(a) * i * 0.8 + (i * i) * 0.06;
          px(g, xx, yy, R[2 + (i % 2)]);
          if (i % 2 && i < 8) { px(g, xx - 1, yy, R[1]); px(g, xx + 1, yy - 1, R[3]); }
        }
      }
    },
  },
  blumen: {
    name: 'Wildblumen', kategorie: 'Natur', beschreibung: 'Ausgesät von den Bestäuber-Drohnen der Gemeinde. Die Bienen bedanken sich.',
    groesse: [1, 1], hoch: 6, rand: 4, blockiert: false, varianten: 4,
    zeichne: (g, P, o) => blumen(g, P, o, [['#ff6b8a', '#ffd23f', '#fff'], ['#8a6bff', '#5ad1ff', '#fff'], ['#ff8c3a', '#ff4f6d', '#ffe680'], ['#e85bd6', '#ffffff', '#ffd23f']][o.variante]),
  },
  pilze: {
    name: 'Fliegenpilze', kategorie: 'Natur', beschreibung: 'Hübsch, giftig und Teil des Wurzelnetzes. Nachts glimmen ihre Punkte.',
    groesse: [1, 1], hoch: 12, rand: 6, blockiert: false, varianten: 2,
    licht: () => [{ gx: .5, gy: .5, z: 4, r: 9, farbe: '255,120,90', staerke: .3 }],
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      const spots = o.variante ? [[-4, 1, 3], [3, 0, 4], [0, 3, 2]] : [[-3, 0, 4], [3, 2, 3]];
      for (const [dx, dy, s] of spots) {
        rect(g, x + dx, y + dy - s - 1, 1, s + 1, F.weiss[3]); rect(g, x + dx + 1, y + dy - s - 1, 1, s + 1, F.weiss[1]);
        blob(g, x + dx + .8, y + dy - s - 2, s * .9 + 1, s * .55 + .7, F.pilz, { rand: o.rand });
        px(g, x + dx, y + dy - s - 3, '#fff'); px(g, x + dx + 2, y + dy - s - 2, '#fff');
      }
    },
  },
  stein: {
    name: 'Findling', kategorie: 'Natur', beschreibung: 'Die Gletscher haben ihn hier vergessen. Das Moos hat ihn adoptiert.',
    groesse: [1, 1], hoch: 18, rand: 6, blockiert: true, varianten: 2,
    zeichne: (g, P, o) => {
      schatten(g, P, .5, .5, 10, 4);
      const [x, y] = P(.5, .5, 0);
      blob(g, x, y - 5, 9 + o.variante * 2, 7, F.stein, { rand: o.rand, rough: .15 });
      blob(g, x - 3, y - 10, 5, 2.5, F.moos, { rand: o.rand, rough: .4 });
    },
  },
  baumstumpf: {
    name: 'Alter Stumpf', kategorie: 'Natur', beschreibung: 'Hier sitzt Funke gern und denkt über Mäuse nach.',
    groesse: [1, 1], hoch: 12, rand: 6, blockiert: true,
    zeichne: (g, P, o) => {
      schatten(g, P, .5, .5, 8, 3);
      const [x, y] = P(.5, .5, 0);
      for (let i = 0; i < 6; i++) rect(g, x - 4, y - i, 9, 1, [F.rinde[1], F.rinde[2], F.rinde[3]][i % 3]);
      ellipse(g, x, y - 6, 4.5, 2, F.holzHell[3]); ellipse(g, x, y - 6, 2, 1, F.holzHell[2]);
      blob(g, x - 3, y - 2, 2.5, 2, F.moos, { rand: o.rand });
    },
  },

  // ---------- Bauten und Möbel ----------
  holzstapel: {
    name: 'Holzstapel', vorschau: 'n6', kategorie: 'Möbel', beschreibung: 'Ordentlich geschichtet, Rinde nach oben. Jorin sagt: Ein Stapel ist ein Versprechen an den Winter.',
    groesse: [1, 2], hoch: 40, rand: 6, blockiert: true, zustaende: ['n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6'], schatten: [16, 7],
    info: { n0: 'Fast leer. Zeit, dass Bruno Nachschub bringt.', n6: 'Voll bis oben. Holz für sechs Wochen Winter.' },
    zeichne: (g, P, o) => {
      const n = +String(o.zustand).slice(1) || 0;
      // Unterlage und Stützpfosten
      line(g, ...P(.2, 0, 1).map(Math.round), ...P(.2, 2, 1).map(Math.round), F.holz[1]); line(g, ...P(.8, 0, 1).map(Math.round), ...P(.8, 2, 1).map(Math.round), F.holz[1]);
      for (const gy of [0.06, 1.94]) { const a = P(1, gy, 0), b = P(1, gy, 34); line(g, a[0], a[1], b[0], b[1], F.holz[1]); line(g, a[0] + 1, a[1], b[0] + 1, b[1], F.holz[3]); }
      const rows = 1 + n; // unterste Reihe liegt immer
      for (let r = 0; r < rows; r++) {
        // Scheite: Oberseite (Rinde) und Stirnseite (helle Scheibe)
        const z = 2 + r * 5;
        const voll = r < rows - 1 || n > 0;
        const cnt = r === rows - 1 && n > 0 ? 4 + (n % 2) : 6;
        for (let k = 0; k < cnt; k++) {
          const gy = .18 + k * .3 + (r % 2) * .12;
          if (gy > 1.86) continue;
          const A = P(.1, gy, z + 4), B = P(1, gy, z + 4);
          line(g, Math.round(A[0]), Math.round(A[1]), Math.round(B[0]), Math.round(B[1]), F.rinde[2 + (k % 2)]);
          line(g, Math.round(A[0]), Math.round(A[1]) + 1, Math.round(B[0]), Math.round(B[1]) + 1, F.rinde[1]);
          const [x, y] = P(1, gy, z + 2);
          holzscheibe(g, x, y, 2.4);
        }
      }
    },
  },

  hackklotz: {
    name: 'Hackklotz', vorschau: 'axt', kategorie: 'Möbel', beschreibung: 'Der Klotz ist aus der Buche, die 2033 im Sturm fiel. Die Axt heißt „Gerda“.',
    groesse: [1, 1], hoch: 20, rand: 6, blockiert: true, zustaende: ['axt', 'leer'],
    zeichne: (g, P, o) => {
      schatten(g, P, .5, .5, 8, 3);
      const [x, y] = P(.5, .5, 0);
      for (let i = 0; i < 7; i++) rect(g, x - 4, y - i, 9, 1, [F.rinde[2], F.rinde[1], F.rinde[3]][i % 3]);
      ellipse(g, x, y - 7, 4.5, 2, F.holzHell[3]); px(g, x - 1, y - 7, F.holzHell[1]); px(g, x + 1, y - 8, F.holzHell[1]);
      // Späne
      for (let i = 0; i < 5; i++) px(g, x - 7 + Math.floor(o.rand() * 14), y + Math.floor(o.rand() * 3) - 1, F.holzHell[4]);
      if (o.zustand === 'axt') {
        line(g, x + 1, y - 8, x + 5, y - 16, F.holz[3]); line(g, x + 2, y - 8, x + 6, y - 16, F.holz[1]);
        rect(g, x - 1, y - 10, 4, 3, F.stein[3]); px(g, x - 1, y - 10, F.stein[4]); rect(g, x - 1, y - 8, 4, 1, F.stein[1]);
      }
    },
  },

  lagerfeuer: {
    name: 'Feuerstelle', vorschau: 'brennt', kategorie: 'Möbel', beschreibung: 'Ein Steinkreis mit 40 Jahren Geschichten. Abends spielt Jorin hier Mundharmonika.',
    groesse: [1, 1], hoch: 26, rand: 8, blockiert: true, zustaende: ['aus', 'brennt', 'glut'], bilder: { brennt: 4, glut: 2 },
    licht: (z) => z === 'brennt' ? [{ gx: .5, gy: .5, z: 6, r: 70, farbe: '255,150,60', staerke: 1, flacker: true }] : z === 'glut' ? [{ gx: .5, gy: .5, z: 2, r: 24, farbe: '255,90,40', staerke: .6 }] : [],
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * Math.PI * 2;
        const sx = x + Math.cos(a) * 8, sy = y + Math.sin(a) * 4;
        blob(g, sx, sy - 1, 2.2, 1.8, F.stein, { rand: o.rand });
      }
      ellipse(g, x, y, 6, 2.6, '#2a1a18');
      // Scheite
      line(g, x - 4, y + 1, x + 3, y - 2, F.rinde[2]); line(g, x - 3, y - 2, x + 4, y + 1, F.rinde[3]);
      if (o.zustand === 'aus') { px(g, x, y - 1, '#555'); return; }
      if (o.zustand === 'glut') {
        for (let i = 0; i < 8; i++) px(g, x - 4 + ((i * 3 + o.frame) % 8), y - 1 + (i % 3) - 1, F.glut[2 + ((i + o.frame) % 2)]);
        return;
      }
      const f = o.frame;
      const flamme = (dx, hgt, w, ph) => {
        for (let yy = 0; yy < hgt; yy++) {
          const k = yy / hgt;
          const hw = w * (1 - k) * (0.8 + 0.3 * Math.sin((yy + f * 2 + ph) * 1.3));
          const sway = Math.sin((yy * .5 + f * 1.7 + ph)) * k * 2;
          for (let xx = -Math.ceil(hw); xx <= Math.ceil(hw); xx++) {
            const c = Math.abs(xx) / Math.max(1, hw) + k * 0.6;
            const col = c < .45 ? F.glut[4] : c < .8 ? F.glut[3] : c < 1.15 ? F.glut[2] : F.glut[1];
            px(g, x + dx + xx + sway, y - 1 - yy, col);
          }
        }
      };
      flamme(-2, 11 + (f % 2) * 2, 3, 0); flamme(2, 9 + ((f + 1) % 3), 2.5, 2); flamme(0, 15 + (f % 3), 3.3, 4);
      px(g, x - 3 + f, y - 20 - f, F.glut[3]); px(g, x + 3 - f, y - 22 + f, F.glut[4]);
    },
  },

  bank: {
    name: 'Baumstammbank', kategorie: 'Möbel', beschreibung: 'Halber Stamm, zwei Klötze. Bequemer als sie aussieht.',
    groesse: [2, 1], hoch: 14, rand: 6, blockiert: true,
    zeichne: (g, P, o) => {
      poly(g, [P(0, 0, 0), P(2, 0, 0), P(2, 1, 0), P(0, 1, 0)], SCH);
      for (const gx of [.3, 1.7]) { const [x, y] = P(gx, .5, 0); for (let i = 0; i < 5; i++) rect(g, x - 2, y - i, 5, 1, F.rinde[1 + i % 2]); }
      liegenderStamm(g, P, .05, 1.95, .5, 2.5);
      line(g, ...P(.05, .5, 7).map(Math.round), ...P(1.95, .5, 7).map(Math.round), F.holzHell[3]);
      line(g, ...P(.05, .45, 7).map(Math.round), ...P(1.95, .45, 7).map(Math.round), F.holzHell[4]);
    },
  },

  brunnen: {
    name: 'Regentonne mit Pumpe', kategorie: 'Möbel', beschreibung: 'Filtert Regenwasser durch Kohle und Moos. Schmeckt nach Wald, sagt Jorin.',
    groesse: [1, 1], hoch: 30, rand: 6, blockiert: true,
    zeichne: (g, P, o) => {
      schatten(g, P, .5, .5, 8, 3);
      const [x, y] = P(.5, .5, 0);
      for (let i = 0; i < 14; i++) {
        const c = i % 5 === 1 || i % 5 === 2 ? F.stein[2] : F.holz[2 + (i % 2)];
        rect(g, x - 5, y - i, 11, 1, c); px(g, x - 5, y - i, F.holz[3]); px(g, x + 5, y - i, F.holz[1]);
      }
      ellipse(g, x, y - 14, 5.5, 2.5, F.holz[1]); ellipse(g, x, y - 14, 4.5, 1.8, F.wasser[2]); px(g, x - 2, y - 15, F.wasser[4]);
      // Pumpe
      rect(g, x + 4, y - 24, 2, 12, F.tuerkis[1]); rect(g, x + 1, y - 24, 5, 2, F.tuerkis[2]); line(g, x + 5, y - 24, x + 9, y - 28, F.stein[3]);
    },
  },

  bienenstock: {
    name: 'Bienenkorb', kategorie: 'Möbel', beschreibung: 'Ein Volk Dunkle Bienen. Sie zahlen Miete in Honig, Jorin zahlt in Lindenblüten.',
    groesse: [1, 1], hoch: 26, rand: 6, blockiert: true, bilder: { standard: 4 },
    zeichne: (g, P, o) => {
      schatten(g, P, .5, .5, 7, 3);
      const [x, y] = P(.5, .5, 0);
      rect(g, x - 1, y - 6, 3, 6, F.holz[1]); rect(g, x - 5, y - 7, 11, 2, F.holz[2]);
      for (let i = 0; i < 5; i++) { const w = 6 - Math.abs(i - 1.5) * 1.2; ellipse(g, x, y - 10 - i * 3, w, 1.8, F.gold[i % 2 ? 2 : 3]); }
      rect(g, x - 1, y - 11, 3, 2, '#2a1a10');
      for (let i = 0; i < 3; i++) { const a = o.frame * 1.6 + i * 2.1; px(g, x + Math.cos(a) * 7, y - 14 + Math.sin(a * 1.3) * 5, '#1a1010'); px(g, x + Math.cos(a) * 7 + 1, y - 14 + Math.sin(a * 1.3) * 5, F.gold[3]); }
    },
  },

  hochbeet: {
    name: 'Hochbeet', kategorie: 'Möbel', beschreibung: 'Kürbis, Bohnen, Ringelblumen. Das Beet gießt sich selbst – wenn Moos daran denkt.',
    groesse: [2, 1], hoch: 20, rand: 6, blockiert: true,
    zeichne: (g, P, o) => {
      const cols = { top: F.erde[2], left: F.holz[3], right: F.holz[2] };
      poly(g, [P(0, 1, 0), P(2, 1, 0), P(2, 1, 7), P(0, 1, 7)], cols.left);
      poly(g, [P(2, 1, 0), P(2, 0, 0), P(2, 0, 7), P(2, 1, 7)], cols.right);
      poly(g, [P(0, 0, 7), P(2, 0, 7), P(2, 1, 7), P(0, 1, 7)], F.erde[1]);
      line(g, ...P(0, 1, 4).map(Math.round), ...P(2, 1, 4).map(Math.round), F.holz[1]);
      for (let i = 0; i < 5; i++) {
        const [x, y] = P(.25 + i * .38, .5, 8);
        if (i === 1) { blob(g, x, y - 1, 3, 2.5, F.herbst, { rand: o.rand }); px(g, x, y - 4, F.laub[2]); }
        else { line(g, x, y, x, y - 6, F.laub[2]); px(g, x - 1, y - 3, F.laub[3]); px(g, x + 1, y - 5, F.laub[3]); px(g, x, y - 7, i % 2 ? '#ffb02e' : '#ff6b8a'); }
      }
    },
  },

  laterne: {
    name: 'Solarlaterne', vorschau: 'an', kategorie: 'Möbel', beschreibung: 'Leuchtet nur, wenn jemand in der Nähe ist – und nie in die Augen der Eulen.',
    groesse: [1, 1], hoch: 30, rand: 6, blockiert: true, zustaende: ['aus', 'an'],
    licht: (z) => z === 'an' ? [{ gx: .5, gy: .5, z: 22, r: 40, farbe: '170,240,255', staerke: .7 }] : [],
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      rect(g, x - 2, y - 2, 5, 2, F.stein[1]);
      rect(g, x, y - 22, 1, 20, F.stein[2]); px(g, x + 1, y - 22, F.stein[1]);
      rect(g, x - 2, y - 27, 5, 5, o.zustand === 'an' ? '#c8f6ff' : F.tuerkis[1]);
      rect(g, x - 3, y - 28, 7, 1, F.solar[2]); rect(g, x - 2, y - 29, 5, 1, F.solar[3]);
    },
  },

  wegweiser: {
    name: 'Wegweiser', kategorie: 'Möbel', beschreibung: '„Dorf Lindmoor 3 km · Pilzkreis 400 m · Hier: Ruhe“',
    groesse: [1, 1], hoch: 28, rand: 8, blockiert: true,
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      rect(g, x, y - 24, 2, 24, F.holz[2]); px(g, x + 1, y - 24, F.holz[1]);
      poly(g, [[x - 9, y - 22], [x + 6, y - 22], [x + 9, y - 20], [x + 6, y - 18], [x - 9, y - 18]], F.holzHell[3]);
      poly(g, [[x - 7, y - 15], [x + 8, y - 15], [x + 8, y - 11], [x - 7, y - 11], [x - 10, y - 13]], F.holzHell[2]);
      for (let i = 0; i < 4; i++) { px(g, x - 6 + i * 3, y - 20, F.holz[0]); px(g, x - 4 + i * 3, y - 13, F.holz[0]); }
    },
  },

  schubkarre: {
    name: 'Schubkarre', kategorie: 'Möbel', beschreibung: 'Holzrad, Weidenkorb, null Elektronik. „Manches muss nicht schlau sein“, sagt Jorin.',
    groesse: [1, 1], hoch: 16, rand: 8, blockiert: true,
    zeichne: (g, P, o) => {
      schatten(g, P, .5, .5, 9, 3);
      const [x, y] = P(.5, .5, 0);
      poly(g, [[x - 7, y - 10], [x + 5, y - 10], [x + 3, y - 4], [x - 5, y - 4]], F.holzHell[2]);
      for (let i = 0; i < 4; i++) line(g, x - 6 + i, y - 9 + i * 1.5, x + 4 - i * .5, y - 9 + i * 1.5, F.holzHell[1 + (i % 2) * 2]);
      ellipse(g, x + 6, y - 3, 3, 3, F.holz[1]); px(g, x + 6, y - 3, F.holz[3]);
      line(g, x - 6, y - 5, x - 10, y - 1, F.holz[2]); line(g, x - 4, y - 4, x - 7, y, F.holz[1]);
      // Holzscheite darin
      holzscheibe(g, x - 2, y - 11, 2); holzscheibe(g, x + 2, y - 11, 2);
    },
  },

  vogelhaus: {
    name: 'Vogelhaus', kategorie: 'Möbel', beschreibung: 'Untermieter: eine Kohlmeisenfamilie. Kündigungsfrist: nie.',
    groesse: [1, 1], hoch: 34, rand: 8, blockiert: true,
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      rect(g, x, y - 22, 2, 22, F.holz[2]); px(g, x + 1, y - 22, F.holz[1]);
      rect(g, x - 4, y - 31, 10, 9, F.tuerkis[2]); rect(g, x + 3, y - 31, 3, 9, F.tuerkis[1]);
      poly(g, [[x - 6, y - 31], [x + 1, y - 37], [x + 8, y - 31]], F.dach[2]);
      ellipse(g, x, y - 27, 1.5, 1.5, '#1b1030');
    },
  },

  schilf: {
    name: 'Schilf', kategorie: 'Natur', beschreibung: 'Hier wohnen Libellen, Frösche und ein sehr lauter Teichrohrsänger.',
    groesse: [1, 1], hoch: 24, rand: 8, blockiert: false, varianten: 2,
    // Die Halme wiegen sich: Die Bilder laufen mit der Windphase (bei Flaute langsam, bei Wind schnell),
    // bei Böen schwingen sie weiter aus. Die Schräglage im Sturm kommt zusätzlich aus wetter-render.js.
    zustaende: ['ruhig', 'wind'], bilder: { ruhig: 6, wind: 6 }, wind: true,
    wetterZustand: (W) => W.boe > .42 ? 'wind' : 'ruhig',
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      const amp = o.zustand === 'wind' ? 3.6 : 1.6, w = o.frame / 6 * Math.PI * 2;
      const halme = [];
      for (let i = 0; i < 11; i++) {
        const dx = Math.round((o.rand() - .5) * 18), h = 9 + Math.floor(o.rand() * 12);
        halme.push({ dx, h, yy: y + Math.round((o.rand() - .5) * 5), ph: o.rand() * 6.28, kolben: o.rand() < .3, blatt: o.rand() < .45, lehn: (o.rand() - .5) * 2 });
      }
      halme.sort((a, b) => a.yy - b.yy);  // hintere Halme zuerst
      for (const [i, s] of halme.entries()) {
        const aus = amp * (s.h / 20) * Math.sin(w + s.ph) + s.lehn;   // Auslenkung der Spitze
        const bx = x + s.dx, mx = bx + Math.round(aus * .35), tx = bx + Math.round(aus);
        const c = F.grasKuehl[2 + (i % 2)], c2 = F.grasKuehl[1 + (i % 2)];
        line(g, bx, s.yy, mx, s.yy - Math.round(s.h * .5), c2);
        line(g, mx, s.yy - Math.round(s.h * .5), tx, s.yy - s.h, c);
        // ein schräges Blatt, das mitschwingt
        if (s.blatt) { const by = s.yy - Math.round(s.h * .35), d = i % 2 ? 1 : -1; line(g, bx + Math.round(aus * .2), by, bx + d * 4 + Math.round(aus * .6), by - 5, F.grasKuehl[3]); }
        // Rohrkolben
        if (s.kolben) { rect(g, tx, s.yy - s.h - 4, 2, 4, F.rinde[2]); px(g, tx, s.yy - s.h - 4, F.rinde[3]); px(g, tx + Math.sign(aus || 1), s.yy - s.h - 6, c); }
      }
    },
  },
  seerose: {
    name: 'Seerose', kategorie: 'Natur', beschreibung: 'Ein Frosch namens Pelle hat Hausrecht.',
    groesse: [1, 1], hoch: 6, rand: 4, blockiert: true,
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      ellipse(g, x - 3, y, 4, 2, F.laub[2]); ellipse(g, x + 4, y + 1, 3, 1.5, F.laub[3]);
      px(g, x - 3, y - 1, '#ffd0e6'); px(g, x - 2, y - 1, '#ff8ac0'); px(g, x - 3, y - 2, '#fff');
    },
  },
  gras: {
    name: 'Hohes Gras', kategorie: 'Natur', beschreibung: 'Grashüpferland.',
    groesse: [1, 1], hoch: 10, rand: 4, blockiert: false, varianten: 3,
    zeichne: (g, P, o) => {
      for (let i = 0; i < 14; i++) {
        const [x, y] = P(.15 + o.rand() * .7, .15 + o.rand() * .7, 0);
        const h = 3 + Math.floor(o.rand() * 5);
        line(g, x, y, x + (o.rand() < .5 ? -1 : 1), y - h, F.gras[2 + (i % 3 === 0 ? 1 : 0) + (i % 5 === 0 ? 1 : 0)]);
      }
    },
  },
  hocker: {
    name: 'Hockerstumpf', kategorie: 'Möbel', beschreibung: 'Ein Stück Buche zum Draufsitzen. Jorin hat drei davon – einer ist immer für Besuch.',
    groesse: [1, 1], hoch: 10, rand: 6, blockiert: false,
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      ellipse(g, x, y + 1, 6, 2.5, SCH);
      for (let i = 0; i < 4; i++) rect(g, x - 4, y - i, 9, 1, [F.rinde[1], F.rinde[2], F.rinde[3], F.rinde[2]][i]);
      ellipse(g, x, y - 4, 4.5, 1.8, F.holzHell[3]); ellipse(g, x, y - 4, 2, .8, F.holzHell[2]);
    },
  },
  fuchsbau: {
    name: 'Fuchsbau', kategorie: 'Natur', beschreibung: 'Funkes Zuhause. Drei Ausgänge, zwei davon geheim. Betreten verboten – auch für Drohnen.',
    groesse: [1, 1], hoch: 14, rand: 8, blockiert: false,
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      blob(g, x, y - 2, 12, 6, F.erde, { rand: o.rand, rough: .2 });
      blob(g, x - 4, y - 6, 5, 2.5, F.moos, { rand: o.rand, rough: .4 });
      ellipse(g, x + 2, y - 1, 4, 3, '#1b1020'); ellipse(g, x + 2, y, 3, 1.5, '#2a1a20');
      px(g, x + 7, y - 2, F.weiss[3]); px(g, x + 8, y - 3, F.weiss[2]);
    },
  },
  // ---------- Hausbau: Wände, Türen, Dach ----------
  wand: {
    name: 'Blockhauswand', kategorie: 'Gebäude', beschreibung: 'Rundholz aus dem eigenen Forst, mit Hanf und Lehm gedämmt. Hält im Winter 21 Grad ohne einen Tropfen Öl.',
    groesse: [1, 1], hoch: 64, rand: 6, blockiert: true, zustaende: ['hoch', 'hoch-licht', 'niedrig', 'niedrig-licht'],
    zeichne: blockwand,
  },
  tuer: {
    name: 'Tür', kategorie: 'Gebäude', beschreibung: 'Petrolblau gestrichen, nie abgeschlossen. Wer hier draußen wohnt, hat nichts zu verstecken – außer dem guten Honig.',
    groesse: [1, 1], hoch: 64, rand: 6, blockiert: false, zustaende: ['hoch', 'hoch-licht', 'niedrig', 'niedrig-licht'],
    zeichne: (g, P, o) => {
      const d = o.daten || {}, niedrig = o.zustand.startsWith('niedrig'), rand = d.rand || {};
      const H = niedrig ? 9 : WANDH, TH2 = WANDH - 5; // Türöffnung: höher als jeder Mensch
      const W = F.holz[2], x = d.achse === 'x';
      // Steinstufe vor der Haustür (außen), Schwelle innen
      if (rand.s && x) { baue(g, P, [{ box: [-.02, .7, 0, 1.04, .34, 4], farbe: F.stein[2], oben: F.stein[3] }], 0, 1, 1); nahtlos(g, P, [0, .7, 0, 1, .3, 4], F.stein[2], { w: 1, o: 1 }); }
      if (rand.o && !x) { baue(g, P, [{ box: [.7, -.02, 0, .34, 1.04, 4], farbe: F.stein[2], oben: F.stein[3] }], 0, 1, 1); nahtlos(g, P, [.7, 0, 0, .3, 1, 4], F.stein[2], { n: 1, s: 1 }); }
      const t = [];
      const sturz = x ? [0, .3, TH2, 1, .4, H - TH2] : [.3, 0, TH2, .4, 1, H - TH2];
      if (x) {
        t.push({ box: [0, .3, 0, .12, .4, H], farbe: F.holz[1] }, { box: [.88, .3, 0, .12, .4, H], farbe: F.holz[1] });
        // offener Türflügel mit Fensterchen und Griff
        t.push({ box: [.86, .7, 0, .07, .62, niedrig ? 9 : TH2 - 2], farbe: F.tuerkis[2] });
        if (!niedrig) t.push({ box: [.93, .9, TH2 - 16, .02, .26, 9], farbe: '#bfe8ff' }, { box: [.93, 1.2, 24, .03, .06, 2], farbe: F.gold[3] });
      } else {
        t.push({ box: [.3, 0, 0, .4, .12, H], farbe: F.holz[1] }, { box: [.3, .88, 0, .4, .12, H], farbe: F.holz[1] });
        t.push({ box: [.7, .86, 0, .62, .07, niedrig ? 9 : TH2 - 2], farbe: F.tuerkis[2] });
      }
      t.push({ box: [.1, .1, 0, .8, .8, 1], farbe: F.holzHell[1] });
      baue(g, P, t, 0, 1, 1);
      if (!niedrig) {
        baue(g, P, [{ box: sturz, farbe: W, oben: F.holzHell[2] }], 0, 1, 1);
        rundholz(g, P, sturz, o, x ? { rechts: false } : { vorne: false });
        nahtlos(g, P, sturz, W, x ? { w: 1, o: 1 } : { n: 1, s: 1 });
      }
      // Pfosten auch unten nahtlos an die Nachbarwand
      nahtlos(g, P, x ? [0, .3, 0, 1, .4, Math.min(H, TH2)] : [.3, 0, 0, .4, 1, Math.min(H, TH2)], F.holz[1], x ? { w: 1, o: 1 } : { n: 1, s: 1 });
    },
  },
  huettendach: {
    name: 'Jorins Hütte', vorschau: 'licht', kategorie: 'Gebäude',
    beschreibung: 'Blockhaus von 1968, 2033 saniert: Holzschindeln, ein Solarfeld mit 12 Modulen (4,8 kW), Dachfenster, Regenrinne zum Tank. Drinnen: Wohnküche mit Holzofen, Bad mit Komposttoilette und Badezuber, Schlafkammer. Fahr mit der Maus darüber oder nimm das Dach ab, um hineinzusehen.',
    groesse: [11, 9], hoch: 150, rand: 16, blockiert: false, zustaende: ['dunkel', 'licht'], istDach: true,
    licht: (z) => z === 'licht' ? [{ gx: 11.2, gy: 6.5, z: 32, r: 60, farbe: '255,190,90', staerke: .9 }, { gx: 2.5, gy: 9.2, z: 32, r: 46, farbe: '255,190,90', staerke: .8 }, { gx: 8.5, gy: 9.2, z: 32, r: 46, farbe: '255,190,90', staerke: .8 }, { gx: 11.2, gy: 1.5, z: 32, r: 40, farbe: '255,190,90', staerke: .6 }] : [],
    zeichne: (g, P, o) => {
      const A = 11, B = 9, z0 = WANDH - 1, hh = 42, ov = .4, mitte = B / 2;
      const zVon = (y) => z0 + (B + ov - y) / (mitte + ov) * hh;
      const Q = (x, y, dz = 1) => P(x, y, zVon(y) + dz);
      const L = (a, b, c) => line(g, ...a.map(Math.round), ...b.map(Math.round), c);
      baue(g, P, [
        { box: [1.5, 1.3, z0 + 14, .8, .8, 52], farbe: F.stein[2], muster: 'stein', ebene: -5 },
        { box: [1.4, 1.2, z0 + 66, 1, 1, 3], farbe: F.stein[1], ebene: -4 },
        { box: [1.6, 1.4, z0 + 69, .6, .6, 4], farbe: F.stein[3], ebene: -3 },
        { dach: [-ov, -ov, z0, A + 2 * ov, B + 2 * ov, hh], achse: 'x', farbe: '#7a4a34', giebel: F.holz[2], ebene: 0 },
      ], 0, A, B);
      // Holzschindeln: versetzte Reihen
      for (let r = 0; r < 14; r++) {
        const y = B + ov - r * (mitte + ov) / 14;
        L(Q(-ov, y, 0), Q(A + ov, y, 0), r % 2 ? '#5e3626' : '#69402c');
        for (let x = -ov + (r % 2) * .3; x < A + ov; x += .6) { const a = Q(x, y, 0), b = Q(x, y - (mitte + ov) / 14, 0); L(a, b, '#8a5a3e'); }
      }
      // First und Ortgang
      L(P(-ov, mitte, z0 + hh + 1), P(A + ov, mitte, z0 + hh + 1), '#3e2418'); L(P(-ov, mitte, z0 + hh + 2), P(A + ov, mitte, z0 + hh + 2), '#a8744e');
      // Giebel: Bretter, rundes Fenster, Windbretter
      for (let z = z0 + 4; z < z0 + hh; z += 4) { const k = (z - z0) / hh; L(P(A + ov, B + ov - (mitte + ov) * k, z), P(A + ov, -ov + (mitte + ov) * k, z), F.holz[0]); }
      { const [x, y] = P(A + ov, mitte, z0 + 16); ellipse(g, x, y, 5, 5, F.holz[0]); ellipse(g, x, y, 3.4, 3.4, o.zustand === 'licht' ? '#ffcf6a' : F.solar[2]); px(g, x - 1, y - 1, o.zustand === 'licht' ? '#fff1b0' : F.solar[4]); }
      L(P(A + ov, B + ov, z0), P(A + ov, mitte, z0 + hh), '#e8d2a0'); L(P(A + ov, -ov, z0), P(A + ov, mitte, z0 + hh), '#c9a870');
      // Solarfeld: 6 × 2 Module in einem Alurahmen, mit Zellraster und Glanz
      const sx0 = 1.3, sx1 = 8.9, sy0 = 8.7, sy1 = 5.5, cols = 6, rows = 2;
      poly(g, [Q(sx0 - .12, sy0 + .12, 2), Q(sx1 + .12, sy0 + .12, 2), Q(sx1 + .12, sy1 - .12, 2), Q(sx0 - .12, sy1 - .12, 2)], '#aeb8c6');
      poly(g, [Q(sx0 - .12, sy0 + .12, 0), Q(sx1 + .12, sy0 + .12, 0), Q(sx1 + .12, sy0 + .12, 2), Q(sx0 - .12, sy0 + .12, 2)], '#6a7486');
      for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
        const x0 = sx0 + c * (sx1 - sx0) / cols + .05, x1 = sx0 + (c + 1) * (sx1 - sx0) / cols - .05;
        const y0 = sy0 - r * (sy0 - sy1) / rows - .05, y1 = sy0 - (r + 1) * (sy0 - sy1) / rows + .05;
        poly(g, [Q(x0, y0, 2), Q(x1, y0, 2), Q(x1, y1, 2), Q(x0, y1, 2)], '#16254f');
        // Zellen: dunklere und hellere Streifen
        for (let i = 1; i < 6; i++) { const yy = y0 + (y1 - y0) * i / 6; L(Q(x0, yy, 2), Q(x1, yy, 2), i % 2 ? '#1f3470' : '#24408a'); }
        for (let i = 1; i < 3; i++) { const xx = x0 + (x1 - x0) * i / 3; L(Q(xx, y0, 2), Q(xx, y1, 2), '#0f1a3a'); }
        // Spiegelung des Himmels
        poly(g, [Q(x0 + .1, y1 + .35, 2), Q(x0 + .45, y1 + .08, 2), Q(x0 + .62, y1 + .08, 2), Q(x0 + .1, y1 + .5, 2)], '#3f6fc4');
        const [hx, hy] = Q(x0 + .16, y1 + .2, 2); px(g, hx, hy, '#bfe0ff');
      }
      // Kabelkanal zum Wechselrichter und Dachfenster
      L(Q(sx1 + .12, sy0, 1), Q(A + ov - .1, sy0, 1), '#3a3a4a');
      { const x0 = 9.4, x1 = 10.4, y0 = 7.6, y1 = 6.2; poly(g, [Q(x0, y0, 2), Q(x1, y0, 2), Q(x1, y1, 2), Q(x0, y1, 2)], F.holz[0]); poly(g, [Q(x0 + .1, y0 - .12, 3), Q(x1 - .1, y0 - .12, 3), Q(x1 - .1, y1 + .12, 3), Q(x0 + .1, y1 + .12, 3)], o.zustand === 'licht' ? '#ffcf6a' : '#6fb4d8'); const [x, y] = Q(x0 + .25, y1 + .35, 3); px(g, x, y, '#ffffff'); px(g, x + 1, y, '#ffffff'); }
      // Moospolster
      for (const [gx, gy] of [[.2, 8.9], [.5, 6.6], [10.7, 8.95], [.3, 5.2], [10.6, 5.3], [9.6, 8.6]]) { const [x, y] = Q(gx, gy); blob(g, x, y, 5, 2.4, F.moos, { rand: o.rand, rough: .5 }); }
      // Regenrinne mit Fallrohr an der Westecke (läuft in den Regentank)
      L(P(-ov, B + ov, z0 - 1), P(A + ov, B + ov, z0 - 1), F.stein[3]); L(P(-ov, B + ov, z0 - 2), P(A + ov, B + ov, z0 - 2), F.stein[1]);
      // Lade-Landeplatz für Moos auf dem First (Mittagsladung in der Sonne)
      { const [x, y] = P(8, mitte, z0 + hh + 2); rect(g, x - 6, y - 1, 13, 3, F.stein[1]); rect(g, x - 5, y - 2, 11, 1, F.tuerkis[3]); px(g, x - 5, y - 3, '#7ff7e6'); px(g, x + 5, y - 3, '#7ff7e6'); }
      // Rauchfang oben offen
      { const [x, y] = P(1.9, 1.7, z0 + 73); ellipse(g, x, y, 3, 1.5, '#1b1030'); }
    },
  },

  // ---------- Möbel für drinnen (drehbar: richtung 0..3) ----------
  bett: {
    name: 'Jorins Bett', kategorie: 'Wohnen', beschreibung: 'Kiefernholz, Schafwolldecke, ein Kissen zu viel. Auf dem Nachttisch lädt das Handy – offiziell „nur als Wecker“.',
    groesse: [1, 2], hoch: 26, rand: 6, blockiert: false, drehbar: true, zustaende: ['leer', 'belegt'],
    zeichne: (g, P, o) => {
      const b = o.zustand === 'belegt';
      baue(g, P, [
        { box: [.05, .05, 0, .9, 1.9, 6], farbe: F.holz[2], muster: 'bretter' },
        { box: [.05, 0, 0, .9, .12, 16], farbe: F.holz[1] },
        { box: [.1, .12, 6, .8, 1.8, 3], farbe: '#f2f0f5' },
        { box: [.18, .16, 9, .64, .4, 3], farbe: '#ffffff' },
        { box: [.08, .62, 8, .84, 1.3, b ? 6 : 3], farbe: '#c8383c', oben: '#d9544f' },
        { box: [.08, .62, 8, .84, .12, b ? 7 : 4], farbe: '#f2e6c8' },
      ], o.r, 1, 2);
    },
  },
  nachttisch: {
    name: 'Nachttisch mit Ladeschale', kategorie: 'Wohnen', beschreibung: 'Hier liegt das Handy. Die Ladeschale holt ihren Strom vom Dach.',
    groesse: [1, 1], hoch: 20, rand: 4, blockiert: true, drehbar: true, zustaende: ['aus', 'an'],
    licht: (z) => z === 'an' ? [{ gx: .5, gy: .5, z: 14, r: 26, farbe: '255,200,120', staerke: .7 }] : [],
    zeichne: (g, P, o) => baue(g, P, [
      { box: [.2, .2, 0, .6, .6, 10], farbe: F.holz[2], muster: 'bretter' },
      { zyl: [.42, .42, 10, .08, 5], farbe: F.stein[2] }, { zyl: [.42, .42, 15, .16, 4], farbe: o.zustand === 'an' ? '#ffe9a0' : F.gold[2] },
      { box: [.55, .5, 10, .16, .24, 1], farbe: '#2a2a3a', oben: '#7fe0ff' },
    ], o.r, 1, 1),
  },
  ofen: {
    name: 'Holzofen', vorschau: 'an', kategorie: 'Wohnen', beschreibung: 'Speckstein, Baujahr 2034, Feinstaubfilter aus Pilzmyzel. Verbrennt nur, was der Wald hergibt. Die Asche geht ins Hochbeet.',
    groesse: [1, 1], hoch: 50, rand: 4, blockiert: true, drehbar: true, zustaende: ['aus', 'an'],
    licht: (z) => z === 'an' ? [{ gx: .7, gy: .7, z: 8, r: 34, farbe: '255,140,60', staerke: .8, flacker: true }] : [],
    zeichne: (g, P, o) => {
      baue(g, P, [
        { box: [.15, .15, 0, .7, .7, 22], farbe: F.stein[1], muster: 'stein' },
        { box: [.1, .1, 22, .8, .8, 2], farbe: F.stein[2] },
        { zyl: [.35, .35, 24, .12, 24], farbe: F.stein[1] },
      ], o.r, 1, 1);
      const an = o.zustand === 'an';
      // Feuerklappe auf den sichtbaren Seiten
      poly(g, [P(.3, .85, 5), P(.7, .85, 5), P(.7, .85, 15), P(.3, .85, 15)], '#1b1030');
      poly(g, [P(.36, .85, 7), P(.64, .85, 7), P(.64, .85, 13), P(.36, .85, 13)], an ? F.glut[3] : '#2a2030');
      if (an) { const [x, y] = P(.5, .85, 9); px(g, x, y, F.glut[4]); px(g, x - 1, y + 1, F.glut[2]); }
    },
  },
  kueche: {
    name: 'Küchenzeile', kategorie: 'Wohnen', beschreibung: 'Induktionsfeld, Spülstein, Wasser aus dem Regentank. Im Regal: Honig, Pilze, Brot aus Lindmoor.',
    groesse: [3, 1], hoch: 44, rand: 4, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => baue(g, P, [
      { box: [0, .1, 0, 3, .75, 16], farbe: F.holzHell[2], muster: 'bretter' },
      { box: [0, .05, 16, 3, .85, 2], farbe: F.stein[3] },
      { box: [.2, .25, 18, .7, .5, 1], farbe: '#2a2a3a', oben: '#3a3a4a' },
      { zyl: [.4, .5, 19, .1, 5], farbe: F.dach[2] },
      { box: [1.25, .25, 17, .7, .5, 1], farbe: F.stein[1], oben: F.wasser[2] },
      { zyl: [1.6, .2, 18, .03, 7], farbe: F.stein[3] },
      { box: [2.2, .2, 18, .6, .5, 4], farbe: F.holzHell[3], oben: '#c98a3c' },
      { zyl: [2.75, .7, 18, .08, 6], farbe: F.gold[3] },
      { box: [0, 0, 28, 3, .25, 2], farbe: F.holz[2] },
      { zyl: [.4, .12, 30, .08, 5], farbe: F.gold[3] }, { zyl: [.9, .12, 30, .08, 4], farbe: F.pilz[2] }, { zyl: [1.5, .12, 30, .08, 6], farbe: F.tuerkis[2] }, { zyl: [2.2, .12, 30, .08, 4], farbe: F.laub[3] }, { zyl: [2.7, .12, 30, .08, 5], farbe: F.violett[3] },
    ], o.r, 3, 1),
  },
  tisch: {
    name: 'Esstisch', kategorie: 'Wohnen', beschreibung: 'Eine Platte aus der Sturmbuche von 2033. Darauf: eine Tasse Lindenblütentee und der halbfertige Holzfuchs.',
    groesse: [1, 1], hoch: 22, rand: 6, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => baue(g, P, [
      { box: [.12, .12, 0, .1, .1, 12], farbe: F.holz[1] }, { box: [.78, .12, 0, .1, .1, 12], farbe: F.holz[1] }, { box: [.12, .78, 0, .1, .1, 12], farbe: F.holz[1] }, { box: [.78, .78, 0, .1, .1, 12], farbe: F.holz[1] },
      { box: [.02, .02, 12, .96, .96, 2], farbe: F.holzHell[2], oben: F.holzHell[3] },
      { zyl: [.35, .4, 14, .08, 3], farbe: F.tuerkis[2], oben: '#d9c27a' },
      { box: [.6, .55, 14, .16, .1, 3], farbe: '#e86a24' },
    ], o.r, 1, 1),
  },
  stuhl: {
    name: 'Stuhl', kategorie: 'Wohnen', beschreibung: 'Selbst gezimmert. Knarzt beim Hinsetzen in D-Dur.',
    groesse: [1, 1], hoch: 26, rand: 4, blockiert: false, drehbar: true,
    zeichne: (g, P, o) => baue(g, P, [
      { box: [.25, .25, 0, .08, .08, 9], farbe: F.holz[1] }, { box: [.67, .25, 0, .08, .08, 9], farbe: F.holz[1] }, { box: [.25, .67, 0, .08, .08, 9], farbe: F.holz[1] }, { box: [.67, .67, 0, .08, .08, 9], farbe: F.holz[1] },
      { box: [.22, .22, 9, .56, .56, 2], farbe: F.holzHell[2] },
      { box: [.22, .22, 11, .56, .08, 12], farbe: F.holz[2] },
    ], o.r, 1, 1),
  },
  toilette: {
    name: 'Komposttoilette', kategorie: 'Wohnen', beschreibung: 'Kein Wasser, kein Geruch, viel Sägemehl. Nach einem Jahr wird daraus Erde für die Glimmerkirschen. Kreislauf ist hier kein Schlagwort.',
    groesse: [1, 1], hoch: 28, rand: 4, blockiert: false, drehbar: true,
    zeichne: (g, P, o) => baue(g, P, [
      { box: [.2, .15, 0, .6, .7, 11], farbe: F.holzHell[2], muster: 'bretter' },
      { box: [.2, .15, 11, .6, .2, 12], farbe: F.holzHell[1] },
      { zyl: [.5, .58, 11, .2, 1], farbe: '#f2f0f5', ring: '#2a2030' },
      { box: [.82, .3, 0, .14, .3, 7], farbe: F.stein[2], oben: F.holzHell[4] },
    ], o.r, 1, 1),
  },
  waschtisch: {
    name: 'Waschtisch mit Dusche', kategorie: 'Wohnen', beschreibung: 'Regenwasser, vom Solardach erwärmt. Das Abwasser läuft durch ein Schilfbeet zurück in den Teich.',
    groesse: [1, 1], hoch: 44, rand: 4, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => baue(g, P, [
      { box: [.2, .15, 0, .6, .5, 14], farbe: F.holzHell[2] },
      { box: [.15, .1, 14, .7, .6, 2], farbe: '#f2f0f5', oben: F.wasser[3] },
      { zyl: [.5, .18, 16, .03, 6], farbe: F.stein[3] },
      { zyl: [.2, .2, 0, .03, 38], farbe: F.stein[3] }, { box: [.2, .18, 37, .3, .06, 1], farbe: F.stein[3] }, { zyl: [.5, .22, 34, .1, 2], farbe: F.stein[2] },
      { box: [.3, .08, 22, .4, .04, 10], farbe: '#bfe8ff', oben: F.stein[3] },
    ], o.r, 1, 1),
  },
  regal: {
    name: 'Bücherregal', kategorie: 'Wohnen', beschreibung: 'Papierbücher. Jorin sagt, die brauchen kein Update. Ganz unten: „Maschinenbau II“, lange nicht geöffnet.',
    groesse: [1, 1], hoch: 44, rand: 4, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => {
      const t = [{ box: [.1, .1, 0, .8, .35, 36], farbe: F.holz[2] }];
      for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) t.push({ box: [.14 + k * .15, .45, 3 + r * 11, .12, .1, 7 + ((k * 3 + r) % 3)], farbe: ['#c43f3a', '#21909a', '#e0a128', '#6a4bb0', '#3f8f3e', '#efe2c0'][(k + r * 2) % 6] });
      baue(g, P, t, o.r, 1, 1);
    },
  },
  teppich: {
    name: 'Flickenteppich', kategorie: 'Wohnen', beschreibung: 'Gewebt aus alten Flanellhemden. Man erkennt das Muster wieder.',
    groesse: [2, 2], hoch: 2, rand: 2, blockiert: false, flach: true,
    zeichne: (g, P, o) => {
      poly(g, [P(.1, .1, 0), P(1.9, .1, 0), P(1.9, 1.9, 0), P(.1, 1.9, 0)], '#a3263f');
      poly(g, [P(.25, .25, 0), P(1.75, .25, 0), P(1.75, 1.75, 0), P(.25, 1.75, 0)], '#c8383c');
      for (let i = 0; i < 6; i++) line(g, ...P(.3 + i * .28, .3, 0).map(Math.round), ...P(.3 + i * .28, 1.7, 0).map(Math.round), i % 2 ? '#e2762e' : '#22202c');
      poly(g, [P(.8, .8, 0), P(1.2, .8, 0), P(1.2, 1.2, 0), P(.8, 1.2, 0)], '#f0cf3a');
    },
  },

  // ---------- Technik 2042 ----------
  wetterstation: {
    name: 'Wetterstation', kategorie: 'Technik 2042', beschreibung: 'Misst Wind, Regen, Bodenfeuchte und Pollen und meldet alles ans Wurzelnetz. Jedes Haus hat eine – zusammen sind sie das genaueste Wettermodell, das es je gab.',
    groesse: [1, 1], hoch: 76, rand: 12, blockiert: true, bilder: { standard: 4 }, schatten: [8, 4], wind: true,
    licht: () => [{ gx: .5, gy: .5, z: 26, r: 10, farbe: '127,247,230', staerke: .5 }],
    // Was die Station gerade misst (passt zum Wetter des Tages)
    infoJetzt: (W, wetter, t, uhr) => messwerte(W, wetter, t, uhr),
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      baue(g, P, [
        { box: [.18, .18, 0, .64, .64, 3], farbe: '#9a9488', oben: '#b8b2a4' },                  // Betonsockel
        { box: [.6, .24, 3, .2, .16, 12], farbe: '#e8ecf0', oben: '#ffffff' },                    // Datenlogger-Schrank
        { zyl: [.45, .45, 3, .035, 62], farbe: '#b8c0cc' },                                     // Mast
        { box: [.38, .5, 30, .04, .04, 2], farbe: F.stein[2] },                                  // Ausleger zur Messhütte
        // Messhütte (Wetterhütte mit Lamellen) zwei Meter über dem Gras
        { box: [.16, .52, 28, .3, .3, 13], farbe: '#f3f0f7', oben: '#ffffff' },
        { dach: [.13, .49, 41, .36, .36, 4], achse: 'x', farbe: '#e8e4ee', giebel: '#d8d4e0' },
        // Regenmesser auf eigenem Arm
        { box: [.5, .5, 40, .22, .03, 2], farbe: F.stein[2] },
        { zyl: [.76, .54, 38, .075, 9], farbe: F.tuerkis[3], oben: '#12202a' },
      ], 0, 1, 1);
      // Lamellen der Messhütte, Tür-Riegel
      for (let z = 30; z < 40; z += 2) { LN(g, P(.16, .82, z), P(.46, .82, z), '#c9c5d4'); LN(g, P(.46, .82, z), P(.46, .52, z), '#b0acbe'); }
      { const [a, b] = P(.31, .82, 34); px(g, a, b, '#8f8aa0'); }
      // Anzeige am Schrank
      { const [a, b] = P(.8, .32, 11); rect(g, a, b - 3, 3, 3, '#12202a'); px(g, a + 1, b - 2, '#7ff7e6'); px(g, a + 1, b - 3, o.frame % 2 ? '#7ff7e6' : '#3a8a80'); }
      // Solarmodul am Mast, nach Süden geneigt
      LN(g, P(.47, .45, 52), P(.62, .38, 52), F.stein[2]);
      poly(g, [P(.56, .52, 49), P(.9, .52, 49), P(.9, .24, 56), P(.56, .24, 56)], '#aeb8c6');
      poly(g, [P(.58, .5, 49.5), P(.88, .5, 49.5), P(.88, .26, 55.5), P(.58, .26, 55.5)], F.solar[1]);
      LN(g, P(.73, .5, 49.5), P(.73, .26, 55.5), F.solar[0]); LN(g, P(.59, .38, 52.5), P(.87, .38, 52.5), F.solar[0]);
      { const [a, b] = P(.62, .3, 55); px(g, a, b, F.solar[4]); px(g, a + 1, b, F.solar[3]); }
      // Querarm oben: Windfahne an einem Ende, Schalenkreuz auf der Mastspitze
      const [mx, my] = P(.45, .45, 65);
      LN(g, P(.45, .45, 65), P(.2, .45, 65), '#9da3b8');
      { const [a, b] = P(.2, .45, 65); LN(g, [a, b], [a, b - 5], '#9da3b8'); LN(g, [a - 5, b - 7], [a + 4, b - 3], '#6f7290'); poly(g, [[a + 3, b - 5], [a + 7, b - 3], [a + 3, b - 1]], F.gold[3]); poly(g, [[a - 7, b - 9], [a - 4, b - 7], [a - 6, b - 5]], F.gold[2]); }
      LN(g, [mx, my], [mx, my - 4], '#c9d2dc');
      schalenkreuz(g, mx, my - 5, 7, o.frame * Math.PI * 2 / 3 / 4);
      // Pollenfalle (kleiner Trichter) und Funkantenne
      { const [a, b] = P(.45, .45, 58); rect(g, a + 2, b - 1, 3, 2, '#f0c020'); px(g, a + 3, b - 2, '#fff2a6'); }
      void x; void y;
    },
  },
  windrad: {
    name: 'Flüsterwindrad', kategorie: 'Technik 2042', beschreibung: 'Ein senkrechtes Windrad, so leise wie ein Blatt. Fledermäuse können es orten, Vögel umfliegen es. Lädt nachts den Erdspeicher.',
    groesse: [1, 1], hoch: 104, rand: 16, blockiert: true, bilder: { standard: 6 }, schatten: [9, 4], wind: true,
    zeichne: (g, P, o) => {
      baue(g, P, [
        { box: [.22, .22, 0, .56, .56, 4], farbe: '#9a9488', oben: '#b8b2a4' },                  // Fundament
        { box: [.56, .26, 4, .18, .14, 10], farbe: '#e8ecf0', oben: '#ffffff' },                 // Wechselrichter
        { zyl: [.5, .5, 4, .07, 52], farbe: '#d8dee6' },                                        // Mast, unten breiter
        { zyl: [.5, .5, 56, .05, 6], farbe: '#b8c0cc' },
        { zyl: [.5, .5, 60, .1, 4], farbe: '#6f7290', oben: '#9da3b8' },                         // Generatorgehäuse
      ], 0, 1, 1);
      const [x, y] = P(.5, .5, 0);
      { const [a, b] = P(.74, .33, 10); px(g, a, b - 1, '#6cf08a'); px(g, a, b - 3, '#3a3a4a'); }
      // Rotor: 120° Symmetrie, 6 Bilder pro Drittel-Umdrehung
      helixRotor(g, x, y, 65, 98, 10, o.frame / 6 * 2.094, { sehne: .75, twist: 2.1 });
      // Kappe mit Fledermaus-Radar
      ellipse(g, x, y - 99, 3, 1.5, '#6f7290'); px(g, x, y - 101, '#e04a3a'); px(g, x - 1, y - 100, '#9da3b8');
    },
  },
  regentank: {
    name: 'Regenwassertank', kategorie: 'Technik 2042', beschreibung: '2.000 Liter vom Solardach, gefiltert durch Kohle und Moos. Die Anzeige leuchtet grün, solange genug für Mensch, Beet und Bienen da ist. Das Sichtglas an der Seite zeigt, wie voll er ist.',
    groesse: [1, 1], hoch: 46, rand: 6, blockiert: true, schatten: [13, 6],
    zustaende: ['f1', 'f2', 'f3', 'f4', 'f5'], vorschau: 'f3',
    // Füllstand folgt dem Regen des Tages (siehe src/world/wetter.js, Wert „tank“)
    wetterZustand: (W) => 'f' + Math.max(1, Math.min(5, 1 + Math.round(W.tank * 4))),
    info: { f1: 'Füllstand: fast leer. Zeit für Regen.', f2: 'Füllstand: etwa ein Drittel.', f3: 'Füllstand: halb voll.', f4: 'Füllstand: gut drei Viertel.', f5: 'Füllstand: voll. Der Überlauf geht in den Teich.' },
    zeichne: (g, P, o) => {
      baue(g, P, [{ zyl: [.5, .5, 0, .4, 34], farbe: F.tuerkis[2], oben: F.tuerkis[1] }, { zyl: [.5, .5, 34, .3, 3], farbe: F.tuerkis[1] }], 0, 1, 1);
      const [x, y] = P(.5, .5, 0);
      for (const z of [8, 18, 28]) for (let dx = -12; dx <= 12; dx++) px(g, x + dx, y - z + Math.round(Math.sqrt(Math.max(0, 1 - (dx / 13) ** 2)) * 6), F.tuerkis[0]);
      // Sichtglas: Wasserstand in fünf Stufen
      const n = +String(o.zustand || 'f3').slice(1) || 3, hoch = 3 + n * 4;
      rect(g, x + 2, y - 30, 4, 24, '#12202a'); rect(g, x + 3, y - 7 - hoch, 2, hoch, '#5fc8f0'); px(g, x + 3, y - 7 - hoch, '#d8f6ff');
      rect(g, x - 9, y - 16, 2, 10, '#12202a'); rect(g, x - 9, y - 6 - Math.min(10, 2 + n * 2), 2, Math.min(10, 2 + n * 2), n <= 1 ? '#f0a028' : '#6cf08a');
      line(g, x + 6, y - 36, x + 12, y - 44, F.stein[3]);
      rect(g, x + 9, y + 1, 3, 2, F.stein[3]);
    },
  },
  vordach: {
    name: 'Vordach', kategorie: 'Gebäude', versatz: -1.6,
    beschreibung: 'Ein Schindeldach auf zwei Pfosten über der Haustür, mit Regenrinne zum Tank. Darunter die Bank, auf der Jorin bei Regen sitzt und so tut, als würde er nicht auf den Regen warten.',
    groesse: [4, 1], hoch: 56, rand: 6, blockiert: false, zustaende: ['hoch', 'hoch-licht', 'niedrig', 'niedrig-licht'],
    // Gehört zur Hütte (daten.haus): Schaut man hinein, bleiben nur die Pfostenstümpfe, sonst verdeckt es die Küche
    zeichne: (g, P, o) => {
      if (String(o.zustand).startsWith('niedrig')) {
        baue(g, P, [{ box: [.06, .84, 0, .1, .1, 9], farbe: F.holz[2] }, { box: [3.84, .84, 0, .1, .1, 9], farbe: F.holz[2] }], 0, 4, 1);
        return;
      }
      baue(g, P, [
        { box: [.06, .84, 0, .1, .1, 44], farbe: F.holz[2] }, { box: [3.84, .84, 0, .1, .1, 44], farbe: F.holz[2] },
        { box: [.02, .8, 0, .18, .18, 3], farbe: F.stein[2] }, { box: [3.8, .8, 0, .18, .18, 3], farbe: F.stein[2] },
        { box: [.02, .8, 42, 3.96, .14, 3], farbe: F.holz[1] },
        { flaeche: [[-.08, -.02, 52], [4.08, -.02, 52], [4.08, 1.08, 44], [-.08, 1.08, 44]], farbe: F.holz[2], ebene: 9 },
        { flaeche: [[-.08, 1.08, 44], [4.08, 1.08, 44], [4.08, 1.08, 42], [-.08, 1.08, 42]], farbe: F.holz[0], ebene: 9.5 },
        { linie: [[-.08, 1.1, 42], [4.08, 1.1, 42]], farbe: F.stein[3], ebene: 9.6 },
      ], 0, 4, 1);
      // Schindelreihen
      for (let r = 1; r < 4; r++) {
        const gy = r * .27, z = 52 - r * 2.2;
        for (let i = 0; i < 26; i++) { const [x, y] = P(-.04 + i * .16, gy, z); px(g, Math.round(x), Math.round(y), F.holz[1]); if (i % 2) px(g, Math.round(x) + 1, Math.round(y), F.holz[3]); }
      }
      const [rx, ry] = P(4.08, 1.1, 42); rect(g, rx - 1, ry, 2, 6, F.stein[3]);
    },
  },
  waescheleine: {
    name: 'Wäscheleine', kategorie: 'Möbel', vorschau: 'voll',
    beschreibung: 'Zwei Pfosten, ein Hanfseil, zwölf Holzklammern. Jorin wäscht, wenn das Netz Wind ansagt: „Windtag ist Waschtag.“ In zwei Stunden ist alles trocken, ganz ohne Trockner.',
    groesse: [3, 1], hoch: 44, rand: 10, blockiert: false, zustaende: ['leer', 'voll', 'voll-wind'], bilder: { voll: 4, 'voll-wind': 4 }, schatten: [24, 5],
    // Bei Böen flattert die Wäsche waagerecht
    wetterZustand: (W, wetter, z) => z === 'voll' && W.boe > .45 ? 'voll-wind' : z,
    zeichne: (g, P, o) => {
      baue(g, P, [{ box: [.05, .45, 0, .1, .1, 34], farbe: F.holz[2], muster: 'stamm' }, { box: [2.85, .45, 0, .1, .1, 34], farbe: F.holz[2], muster: 'stamm' }], 0, 3, 1);
      const seil = (u) => { const [x, y] = P(.1 + u * 2.8, .5, 33); return [x, y + Math.sin(u * Math.PI) * 3]; };
      for (let i = 0; i < 40; i++) { const [x, y] = seil(i / 40); px(g, Math.round(x), Math.round(y), F.holzHell[1]); }
      if (o.zustand === 'leer') return;
      const wind = o.zustand === 'voll-wind', f = o.frame || 0;
      // Wäschestücke: [Position auf dem Seil, Breite, Länge, Farbe, Farbe2]
      const stuecke = [[.12, 7, 10, '#c8383c', '#22202c'], [.32, 6, 8, '#f2f0f5', '#cfd3e0'], [.48, 3, 5, '#e0a128', '#b87a18'], [.58, 3, 5, '#3f8f3e', '#2a6a2a'], [.74, 8, 12, '#1f7d7d', '#155a5a'], [.9, 5, 7, '#efe2c0', '#c9b48a']];
      stuecke.forEach(([u, b, l, c1, c2], i) => {
        const [x0, y0] = seil(u), x = Math.round(x0), y = Math.round(y0);
        px(g, x, y - 1, F.holzHell[3]); px(g, x + b - 1, y - 1, F.holzHell[3]);
        // Flattern: vier Phasen; bei Wind wehen die Stücke fast waagerecht nach rechts
        const ph = (f + i) % 4;
        for (let k = 0; k < l; k++) {
          const q = k / l;
          const dx = wind ? Math.round(q * l * .9 + [0, 1, 2, 1][ph] * q * 2) : Math.round([0, .6, 1, .6][ph] * q * 2);
          const dy = wind ? Math.round(k * .35 + [0, -1, 0, 1][(ph + k) % 4] * q) : k;
          for (let j = 0; j < b; j++) px(g, x + j + dx, y + dy + (wind ? Math.round(j * .1) : 0), (j === b - 1 || k === l - 1) ? c2 : c1);
        }
      });
    },
  },
  lastenrad: {
    name: 'Lastenrad', kategorie: 'Technik 2042', beschreibung: 'Jorins einziges Fahrzeug, ein Long John: vorne tief die Ladekiste, hinten der Nabenmotor, der Akku im Rahmen. Mit Rückenwind schafft es die 3 km nach Lindmoor in neun Minuten – mit 80 Kilo Honig, Holz oder Mira vorne drin.',
    groesse: [2, 1], hoch: 34, rand: 8, blockiert: true, schatten: [18, 6], drehbar: true,
    licht: () => [{ gx: 1.5, gy: .5, z: 15, r: 8, farbe: '255,240,200', staerke: .35 }],
    zeichne: (g, P, o) => lastenrad(g, P, { r: o.r, a: 2, b: 1 }),
  },
  pilzsensor: {
    name: 'Myzel-Sensor', kategorie: 'Technik 2042', beschreibung: 'Ein Ohr des Wurzelnetzes. Der Stab steckt im Pilzgeflecht und übersetzt dessen Signale. Leuchtet türkis, wenn der Wald „spricht“.',
    groesse: [1, 1], hoch: 20, rand: 8, blockiert: false, bilder: { standard: 4 },
    licht: () => [{ gx: .5, gy: .5, z: 12, r: 14, farbe: '95,240,216', staerke: .55 }],
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      rect(g, x, y - 12, 1, 12, F.stein[3]); rect(g, x + 1, y - 12, 1, 12, F.stein[1]);
      const hell = o.frame === 1 || o.frame === 2;
      ellipse(g, x + .5, y - 14, 3.4, 2.2, hell ? '#c8fff6' : '#5ff0d8'); rect(g, x - 2, y - 13, 6, 1, '#1f8a80');
      px(g, x - 3, y, '#5ff0d8'); px(g, x + 4, y + 1, hell ? '#c8fff6' : '#5ff0d8');
    },
  },
  wurzelknoten: {
    name: 'Wurzelnetz-Messknoten 0417', kategorie: 'Technik 2042',
    beschreibung: 'Aufgestellt im Mai 2032 von der Forstgenossenschaft Lindmoor und der Uni Freiburg. Bäume und Pilzfäden leiten schwache elektrische Signale, wenn sie Durst haben oder befallen sind. Die gelben Sonden im Boden messen diese Spannungen (Millionstel Volt), dazu Saftfluss, Bodenfeuchte und Temperatur. Der Kasten rechnet daraus aus, wie es den 4.000 Bäumen im Umkreis geht, und funkt es ans Wurzelnetz. Mehr „spricht“ der Wald nicht. Aber es reicht, um zu wissen, welcher Baum gehen darf.',
    groesse: [1, 1], hoch: 62, rand: 14, blockiert: true, bilder: { standard: 4 }, schatten: [9, 4],
    licht: () => [{ gx: .5, gy: .5, z: 20, r: 9, farbe: '120,240,150', staerke: .35 }],
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      baue(g, P, [
        { box: [.25, .25, 0, .5, .5, 5], farbe: '#9a9488', oben: '#b8b2a4' },                        // Betonsockel
        { box: [.3, .3, 5, .4, .4, 20], farbe: '#4f6b5a', oben: '#6a8a74' },                          // Gerätekasten (lackiert)
        { box: [.28, .28, 25, .44, .44, 2], farbe: '#3a4f44' },
        { zyl: [.5, .5, 27, .03, 26], farbe: F.stein[3] },                                           // Mast
        { flaeche: [[.15, .75, 40], [.85, .75, 40], [.85, .35, 50], [.15, .35, 50]], farbe: '#16254f' }, // kleines Solarmodul
        { linie: [[.15, .75, 40], [.85, .75, 40]], farbe: '#aeb8c6' }, { linie: [[.5, .75, 40], [.5, .35, 50]], farbe: '#24408a' },
      ], 0, 1, 1);
      // Antenne, Status-LED, Typenschild
      line(g, x, y - 53, x, y - 60, F.stein[4]); px(g, x, y - 61, '#e04a3a');
      px(g, x - 4, y - 14, ['#7af09a', '#7af09a', '#2a5a3a', '#7af09a'][o.frame]); px(g, x - 2, y - 14, '#2a5a3a');
      rect(g, x - 5, y - 11, 6, 4, '#e8e2c8'); px(g, x - 4, y - 10, '#3a3a3a'); px(g, x - 2, y - 10, '#3a3a3a'); px(g, x - 3, y - 8, '#3a3a3a');
      // Sonden im Boden mit gelben Kappen, Kabel zum Kasten
      for (const [dx, dy] of [[-13, 2], [-8, 7], [12, 5], [14, -2], [3, 9]]) { line(g, x + Math.sign(dx) * 5, y + 1, x + dx, y + dy, '#2a2a30'); rect(g, x + dx, y + dy - 4, 1, 4, F.stein[3]); px(g, x + dx, y + dy - 5, '#f0c020'); }
    },
  },
  bienenstand: {
    name: 'Bienenstand', kategorie: 'Möbel', beschreibung: 'Zwei Magazinbeuten unter einem kleinen Dach, mit dem Flugloch nach Südosten zur Morgensonne und zur Blumenwiese. Ein Volk Dunkle Bienen, ein Volk aus Lindmoor. Sie zahlen Miete in Honig, Jorin zahlt in Lindenblüten.',
    groesse: [2, 1], hoch: 40, rand: 8, blockiert: true, bilder: { standard: 4 }, schatten: [18, 7],
    zeichne: (g, P, o) => {
      baue(g, P, [
        { box: [.05, .2, 0, .08, .08, 30], farbe: F.holz[1] }, { box: [1.87, .2, 0, .08, .08, 30], farbe: F.holz[1] }, { box: [.05, .75, 0, .08, .08, 26], farbe: F.holz[1] }, { box: [1.87, .75, 0, .08, .08, 26], farbe: F.holz[1] },
        { box: [.1, .25, 6, 1.8, .55, 2], farbe: F.holz[2] },
        { box: [.22, .3, 8, .62, .45, 7], farbe: '#e8c84a' }, { box: [.22, .3, 15, .62, .45, 6], farbe: '#f2e6c8' }, { box: [.2, .28, 21, .66, .49, 2], farbe: F.stein[3] },
        { box: [1.14, .3, 8, .62, .45, 7], farbe: '#6fb4d8' }, { box: [1.14, .3, 15, .62, .45, 6], farbe: '#e8c84a' }, { box: [1.12, .28, 21, .66, .49, 2], farbe: F.stein[3] },
        { flaeche: [[-.05, .95, 27], [2.05, .95, 27], [2.05, .1, 33], [-.05, .1, 33]], farbe: F.holz[3] },
      ], 0, 2, 1);
      for (const gx of [.53, 1.45]) { const [x, y] = P(gx, .75, 9); rect(g, x - 2, y, 4, 1, '#2a1a10'); }
      for (let i = 0; i < 6; i++) { const a = o.frame * 1.6 + i * 1.9; const [x, y] = P(.5 + (i % 2) * .9, .9, 12); px(g, x + Math.cos(a) * 8, y + Math.sin(a * 1.3) * 5, '#1a1010'); px(g, x + Math.cos(a) * 8 + 1, y + Math.sin(a * 1.3) * 5, F.gold[3]); }
    },
  },
  haengematte: {
    name: 'Hängematte am Teich', vorschau: 'belegt', kategorie: 'Möbel', beschreibung: 'Zwischen zwei Pfosten gespannt, mit Blick aufs Wasser. Gewebt aus alten Kletterseilen. Hier liegt Jorin nach dem Mittag und hört den Fröschen zu. Offiziell „Waldbeobachtung“.',
    groesse: [2, 1], hoch: 44, rand: 10, blockiert: false, zustaende: ['leer', 'belegt'], schatten: [18, 5],
    // Das Tuch ist eine durchhängende Mulde: längs hängt es zur Mitte durch, quer ist es eine Rinne.
    // Von oben sieht man in die hintere Hälfte hinein (Innenseite, gestreift) und auf die Außenseite der vorderen.
    // Liegt jemand darin (zustand 'belegt'), malt die Hängematte die Decke über dem Körper, die Figur nur den Kopf.
    zeichne: (g, P, o) => {
      const b = o.zustand === 'belegt';
      const X0 = .1, X1 = 1.5, ZE = 27, SAG = b ? 12 : 9, QUER = b ? 4.5 : 3.2;
      const sn = (u) => Math.sin(Math.PI * Math.max(0, Math.min(1, u)));
      const zl = (u) => ZE - SAG * sn(u);                       // Höhe der Saumkanten
      const breit = (u) => .38 * Math.pow(sn(u), .5);           // halbe Breite quer (Kacheln)
      const punkt = (u, v) => P(X0 + u * (X1 - X0), .5 + v * breit(u), zl(u) - QUER * Math.pow(sn(u), .8) * (1 - v * v));
      const STREIF = ['#e8734a', '#f2e6c8', '#2fa39a', '#f2e6c8', '#e8734a', '#f2e6c8', '#2fa39a', '#f2e6c8'];
      const NU = 30, NV = 8;
      const pfosten = (x) => {
        baue(g, P, [{ box: [x - .05, .45, 0, .1, .1, 35], farbe: F.holz[2] }, { box: [x - .065, .435, 35, .13, .13, 2], farbe: F.holz[1] }, { box: [x - .08, .42, 0, .16, .16, 2], farbe: F.erde ? F.erde[1] : F.holz[0] }], 0, 2, 1);
      };
      const seile = (xp, u) => { const [gx, gy] = punkt(u, 0); for (const dv of [-.05, 0, .05]) LN(g, P(xp, .5 + dv, 32), [gx, gy], dv ? '#bfa57a' : '#e2cc9c'); };
      const quad = (u0, u1, v0, v1, farbe) => poly(g, [punkt(u0, v0), punkt(u1, v0), punkt(u1, v1), punkt(u0, v1)], farbe);
      // hinterer Pfosten mit Abspannung, Seile zum hinteren Ende
      pfosten(-.1); seile(-.1, 0);
      // hintere Hälfte: Innenseite, längs gestreift, zur Mitte hin etwas im Schatten
      for (let j = 0; j < NV / 2; j++) for (let i = 0; i < NU; i++) {
        const v0 = -1 + j * 2 / NV, v1 = v0 + 2 / NV;
        quad(i / NU, (i + 1) / NU, v0, v1, shade(STREIF[j], j === NV / 2 - 1 ? -.12 : .04));
      }
      // Körper unter der Wolldecke
      if (b) {
        // Füße hinten (kleines x), der Kopf liegt vorne bei u ≈ 0,85: den malt die Figur (Jorin liegt auf 32,51)
        for (let i = 0; i <= 26; i++) {
          const u = .1 + i / 26 * .64, k = Math.sin(Math.PI * (u - .1) / .64);
          const [x, y] = punkt(u, 0), hb = 2.5 + 3.5 * Math.sqrt(k);
          ellipse(g, x, y - 1 - hb * .7, 4, hb * .75, '#3f8f3e');
          ellipse(g, x - 1, y - 1 - hb * 1.05, 2.4, hb * .4, '#56a650');
        }
        // Karomuster auf der Decke und Socken am Fußende
        for (const u of [.28, .44, .6]) { const [x, y] = punkt(u, 0); LN(g, [x, y - 8], [x + 1, y - 3], '#2f6e2c'); }
        const [fx, fy] = punkt(.1, 0); rect(g, fx - 2, fy - 6, 3, 2, '#c8383c'); px(g, fx - 3, fy - 5, '#c8383c'); px(g, fx - 1, fy - 6, '#e86a6a');
      }
      // vordere Hälfte: Außenseite des Tuchs (dunkler)
      for (let j = NV / 2; j < NV; j++) for (let i = 0; i < NU; i++) {
        const v0 = -1 + j * 2 / NV, v1 = v0 + 2 / NV;
        quad(i / NU, (i + 1) / NU, v0, v1, shade(STREIF[j], -.22 - (j - NV / 2) * .04));
      }
      // Säume: hinten dunkel, vorne mit Lichtkante
      for (let i = 0; i < NU; i++) {
        LN(g, punkt(i / NU, -1), punkt((i + 1) / NU, -1), '#8a3a24');
        LN(g, punkt(i / NU, 1), punkt((i + 1) / NU, 1), '#fff1d0');
      }
      // vorderer Pfosten zuletzt (steht vor dem Tuchende)
      seile(1.9, 1); pfosten(1.9);
    },
  },
  drohnennest: {
    name: 'Moos’ Nest', kategorie: 'Wohnen', beschreibung: 'Ein Wandbord mit Ladespule, ausgepolstert mit einem alten Wollpullover. Moos sagt „Dockingstation“. Jorin sagt „Körbchen“. Nachts schläft Moos hier, weil draußen Uhla jagt.',
    groesse: [1, 1], hoch: 34, rand: 4, blockiert: true, drehbar: true,
    licht: () => [{ gx: .5, gy: .5, z: 18, r: 12, farbe: '127,247,230', staerke: .5 }],
    zeichne: (g, P, o) => baue(g, P, [
      { box: [.15, .15, 0, .7, .5, 14], farbe: F.holz[2], muster: 'bretter' },
      { box: [.1, .1, 14, .8, .6, 2], farbe: F.holzHell[2] },
      { zyl: [.5, .4, 16, .26, 3], farbe: '#b8443c', oben: '#d9605a', ring: '#3a3a4a' },
      { zyl: [.5, .4, 19, .1, 1], farbe: F.tuerkis[3] },
      { box: [.15, .12, 16, .08, .08, 12], farbe: F.stein[3] }, { box: [.12, .1, 27, .14, .12, 3], farbe: '#7ff7e6' },
      { box: [.3, .7, 0, .4, .1, 5], farbe: F.holz[1] },
    ], o.r, 1, 1),
  },
  sessel: {
    name: 'Ohrensessel', kategorie: 'Wohnen', beschreibung: 'Vom Großvater geerbt, zweimal neu bezogen. Die linke Armlehne hat eine Mulde genau in Tassengröße.',
    groesse: [1, 1], hoch: 30, rand: 4, blockiert: false, drehbar: true,
    zeichne: (g, P, o) => baue(g, P, [
      { box: [.12, .12, 0, .76, .76, 8], farbe: '#3f7a5a' },
      { box: [.12, .12, 8, .76, .2, 16], farbe: '#356a4c' },
      { box: [.12, .3, 8, .16, .58, 6], farbe: '#356a4c' }, { box: [.72, .3, 8, .16, .58, 6], farbe: '#356a4c' },
      { box: [.3, .34, 8, .4, .5, 2], farbe: '#e8c84a' },
    ], o.r, 1, 1),
  },
  wanne: {
    name: 'Badezuber', kategorie: 'Wohnen', beschreibung: 'Lärchenholz, innen geölt. Das Wasser wärmt tagsüber das Dach, abends reicht es für genau ein Bad und ein halbes Hörbuch.',
    groesse: [1, 1], hoch: 22, rand: 6, blockiert: true,
    zeichne: (g, P, o) => {
      baue(g, P, [{ zyl: [.5, .5, 0, .44, 14], farbe: F.holzHell[2], oben: '#7fc4e0', ring: '#a5e0f0' }], 0, 1, 1);
      const [x, y] = P(.5, .5, 0);
      for (const dy of [4, 10]) for (let dx = -9; dx <= 9; dx++) px(g, x + dx, y - dy + Math.round(Math.sqrt(Math.max(0, 81 - dx * dx)) * .5), F.stein[1]);
      px(g, x - 3, y - 15, '#ffffff'); px(g, x + 2, y - 13, '#e8f8ff');
    },
  },
  schrank: {
    name: 'Kleiderschrank', kategorie: 'Wohnen', beschreibung: 'Sieben Flanellhemden, alle rot-schwarz. Jorin findet, das spart Entscheidungen.',
    groesse: [1, 1], hoch: 50, rand: 4, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => baue(g, P, [
      { box: [.1, .1, 0, .8, .5, 40], farbe: F.holz[2], muster: 'bretter' }, { box: [.08, .08, 40, .84, .54, 2], farbe: F.holz[1] },
      { box: [.48, .6, 4, .04, .02, 32], farbe: F.holz[0] }, { box: [.4, .6, 20, .04, .03, 3], farbe: F.gold[3] }, { box: [.56, .6, 20, .04, .03, 3], farbe: F.gold[3] },
    ], o.r, 1, 1),
  },
  garderobe: {
    name: 'Garderobe', kategorie: 'Wohnen', beschreibung: 'Regenjacke, Imkerhut, Stirnlampe. Darunter die Stiefel, immer ein bisschen zu dreckig für drinnen.',
    groesse: [1, 1], hoch: 44, rand: 4, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => baue(g, P, [
      { box: [.15, .12, 30, .7, .06, 3], farbe: F.holz[1] },
      { box: [.2, .16, 14, .2, .1, 17], farbe: '#e0a128' }, { box: [.5, .16, 18, .22, .1, 13], farbe: '#3f7a5a' },
      { box: [.2, .2, 0, .18, .3, 6], farbe: '#3a2a20' }, { box: [.45, .2, 0, .18, .3, 6], farbe: '#3a2a20' },
      { zyl: [.72, .2, 33, .12, 3], farbe: '#f2e6c8' },
    ], o.r, 1, 1),
  },
  totholz: {
    name: 'Totholz', kategorie: 'Natur', beschreibung: 'Eine abgestorbene Fichte, die stehen bleiben darf. In einem toten Baum leben mehr Arten als in einem lebenden: Spechte, Käfer, Pilze, Fledermäuse. Das Wurzelnetz führt sie als „Mehrfamilienhaus“.',
    groesse: [1, 1], hoch: 120, rand: 20, blockiert: true, varianten: 2, schatten: [8, 4], baum: true,
    zeichne: (g, P, o) => {
      const r = o.rand, h = 80 + o.variante * 26;
      const G = ['#3a3440', '#5a5258', '#7c7470', '#a09888', '#c4bca8'];
      stamm(g, P, h, 5, G, r);
      const [x, y] = P(.5, .5, 0);
      for (let i = 0; i < 6; i++) { const yy = y - 26 - i * (h - 34) / 6, d = i % 2 ? 1 : -1, l = 6 + r() * 9; line(g, x, yy, x + d * l, yy - 3 - r() * 4, G[1 + i % 2]); if (r() < .5) line(g, x + d * l, yy - 4, x + d * (l + 3), yy - 8, G[1]); }
      px(g, x, y - h, G[3]); px(g, x + 1, y - h - 1, G[2]); px(g, x - 1, y - h - 2, G[2]);
      ellipse(g, x, y - h * .6, 1.6, 2.2, '#1b1020');                                   // Spechthöhle
      for (const dy of [18, 30]) { ellipse(g, x - 4, y - dy, 3, 1.4, '#e8a85a'); px(g, x - 5, y - dy - 1, '#f6d090'); } // Zunderschwamm
    },
  },

  steg: {
    name: 'Steg', kategorie: 'Möbel', beschreibung: 'Drei Bretter über dem Wasser. Hier sitzt Jorin sonntags und tut so, als würde er angeln.',
    groesse: [1, 1], hoch: 8, rand: 4, blockiert: false, flach: true, drehbar: true, begehbar: true,
    zeichne: (g, P, o) => baue(g, P, [
      { box: [.1, .1, 0, .08, .08, 4], farbe: F.holz[0] }, { box: [.82, .82, 0, .08, .08, 4], farbe: F.holz[0] },
      { box: [0, .08, 4, 1, .26, 1], farbe: F.holzHell[2] }, { box: [0, .37, 4, 1, .26, 1], farbe: F.holzHell[3] }, { box: [0, .66, 4, 1, .26, 1], farbe: F.holzHell[2] },
    ], o.r, 1, 1),
  },
  biberburg: {
    name: 'Biberburg', kategorie: 'Natur', beschreibung: 'Gebaut von Bertha. Seit die Biber zurück sind, trocknet der Teich auch im August nicht mehr aus – die billigste Wasserwirtschaft der Region.',
    groesse: [1, 1], hoch: 18, rand: 8, blockiert: true,
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      blob(g, x, y - 4, 13, 8, F.erde, { rand: o.rand, rough: .25 });
      for (let i = 0; i < 16; i++) { const a = o.rand() * 6.28, d = o.rand() * 10; line(g, x + Math.cos(a) * d, y - 4 + Math.sin(a) * d * .5, x + Math.cos(a) * d + (o.rand() - .5) * 8, y - 6 + Math.sin(a) * d * .5 - o.rand() * 3, F.rinde[1 + i % 3]); }
      ellipse(g, x + 5, y, 3, 1.6, '#1b1020');
    },
  },
  apfel: {
    name: 'Angebissener Apfel', kategorie: 'Kleinkram', beschreibung: 'Mira hat ihn fallen lassen. Lange liegt er hier nicht.',
    groesse: [1, 1], hoch: 6, rand: 3, blockiert: false, zustaende: ['weg', 'da'], vorschau: 'da',
    zeichne: (g, P, o) => { if (o.zustand !== 'da') return; const [x, y] = P(.5, .5, 0); ellipse(g, x, y - 2, 2.4, 2.2, '#d6303a'); px(g, x - 1, y - 3, '#ff8a8a'); px(g, x + 1, y - 2, '#fff4d0'); px(g, x, y - 5, F.rinde[2]); px(g, x + 1, y - 5, F.laub[3]); },
  },
};

// Das Dorf Lindmoor bringt eigene Items mit (siehe dorf-items.js)
Object.assign(ITEMS, DORF_ITEMS);
// Der Holzhof der Forstgenossenschaft (siehe karawane.js)
Object.assign(ITEMS, KARAWANE_ITEMS);
// Halt Lindmoor Süd und die Holzlandbahn (siehe bahn.js)
Object.assign(ITEMS, BAHN_ITEMS);
// Stadt-Baukasten für Jena (siehe stadt.js)
Object.assign(ITEMS, STADT_ITEMS);
Object.assign(ITEMS, STRASSEN_ITEMS);
Object.assign(ITEMS, EINRICHTUNG);
// Fundstücke für „Entdecken“ im neuen Lindmoor (siehe fundsachen.js)
Object.assign(ITEMS, FUNDSACHEN);

// Kategorien für den Katalog im Admin-Tool
export const KATEGORIEN = [...new Set(Object.values(ITEMS).map(i => i.kategorie))];
