// Neue Arten für das Dorf Lindmoor: Bäckerroboter Krume, Hühner, Katze, Storch.
// Wie in tiere.js: 4 Ansichten (vorne = Gesicht zum Betrachter), gespiegelt für links.
// Alle Bewegungen laufen in mehreren Phasen (mindestens 4 Bilder pro Zyklus).
import { canvas, px, rect, line, ellipse, blob, outline, shade } from '../engine/pixel.js';
import { P as F } from './farben.js';

const stufe = (k, n) => Math.round(Math.max(0, Math.min(1, k)) * n) / n;
const welle = (t, T, ph = 0) => .5 + .5 * Math.sin((t / T) * Math.PI * 2 + ph);

// =====================================================================
// Krume, der Bäckerroboter
// =====================================================================
const EMAIL = ['#8a8270', '#b8ae96', '#ddd4bc', '#f2ead8', '#fffaf0'];
const ROT = ['#5a1a22', '#8f2830', '#c43f3a', '#e5683f'];
const METALL = ['#2a2a38', '#45465a', '#6a6f86', '#9aa2b8', '#d0d8e4'];

// Hand relativ zur Schulter (Bild nach rechts gewandt)
function krumeHand(st) {
  if (typeof st === 'number') return [9 + st * 1, 5 + st * 7];              // 0 = vorn, 1 = tief (Kneten)
  if (Array.isArray(st)) { const a = krumeHand(st[0]), b = krumeHand(st[1]); return [a[0] + (b[0] - a[0]) * st[2], a[1] + (b[1] - a[1]) * st[2]]; }
  switch (st) {
    case 'vorn': return [9, 5];
    case 'weit': return [14, 3];
    case 'tief': return [10, 12];
    case 'hoch': return [3, -12];
    case 'winken': return [8, -10];
    case 'brust': return [5, 3];
    default: return [1, 13];
  }
}
export function krumeBild(pose) {
  const cv = canvas(44, 58), g = cv.g;
  const bx = 18, by = 54, v = pose.vorne;
  const b = pose.bob || 0;
  // ---- Fahrwerk: drei Allseitenräder unter einer runden Plattform
  ellipse(g, bx, by - 3, 10, 3.6, METALL[1]); ellipse(g, bx, by - 4, 9, 3, METALL[2]);
  for (const [dx, dy] of [[-6, -1], [5, 0]]) {
    ellipse(g, bx + dx, by - 1 + dy, 2.6, 2.2, '#1b1a24');
    const k = (pose.w || 0);
    px(g, bx + dx - 1 + (k % 2), by - 2 + dy + (k > 1 ? 1 : 0), METALL[3]);
  }
  // ---- Rumpf: emaillierter Zylinder, links hell, rechts dunkel
  const top = by - 31 + b, bot = by - 5;
  for (let dx = -8; dx <= 8; dx++) {
    const k = (dx + 8) / 16;
    const c = k < .15 ? EMAIL[4] : k < .45 ? EMAIL[3] : k < .8 ? EMAIL[2] : EMAIL[1];
    rect(g, bx + dx, top + Math.round(Math.abs(dx) * .12), 1, bot - top, c);
  }
  ellipse(g, bx, top, 8.5, 2.6, EMAIL[4]); ellipse(g, bx, bot, 8.5, 2.4, EMAIL[1]);
  rect(g, bx - 8, bot - 3, 17, 2, METALL[2]);
  if (v) {
    // Schürze (rot, abwaschbar) mit Ähren-Logo, darauf Mehl
    for (let y = top + 9; y < bot - 3; y++) { const w = 6 + Math.round((y - top - 9) * .15); rect(g, bx - w + 2, y, w * 2 - 1, 1, y < top + 11 ? ROT[1] : ROT[2]); px(g, bx + w, y, ROT[1]); }
    line(g, bx + 1, top + 13, bx + 1, top + 20, F.gold[3]); for (let i = 0; i < 3; i++) { px(g, bx, top + 14 + i * 2, F.gold[4]); px(g, bx + 2, top + 14 + i * 2, F.gold[3]); }
    for (const [dx, dy] of [[-4, 16], [3, 22], [-2, 25], [5, 14]]) px(g, bx + dx, top + dy, '#fffaf0');
    rect(g, bx + 5, top + 4, 2, 2, '#6cf08a');
  } else {
    // Rücken: Lüftungsschlitze, Akkuklappe, Schürzenschleife
    for (let i = 0; i < 4; i++) rect(g, bx - 4, top + 6 + i * 3, 9, 1, EMAIL[1]);
    rect(g, bx - 3, top + 19, 7, 6, EMAIL[2]); rect(g, bx - 3, top + 19, 7, 1, EMAIL[4]); px(g, bx, top + 22, '#6cf08a');
    rect(g, bx - 8, top + 10, 17, 1, ROT[2]); ellipse(g, bx - 2, top + 11, 2.5, 1.6, ROT[2]); ellipse(g, bx + 2, top + 11, 2.5, 1.6, ROT[1]);
  }
  // ---- Arme (zwei Gelenke, Silikongreifer)
  const arm = (st, sx, sy, hinten) => {
    const [hx0, hy0] = krumeHand(st);
    const hx = sx + hx0 * (v ? 1 : .7), hy = sy + hy0;
    const ex = (sx + hx) / 2 - 2, ey = (sy + hy) / 2 + 2;
    const C = hinten ? METALL[1] : METALL[3], C2 = hinten ? METALL[0] : METALL[2];
    line(g, sx, sy, Math.round(ex), Math.round(ey), C); line(g, sx + 1, sy, Math.round(ex) + 1, Math.round(ey), C2);
    line(g, Math.round(ex), Math.round(ey), Math.round(hx), Math.round(hy), C); line(g, Math.round(ex) + 1, Math.round(ey), Math.round(hx) + 1, Math.round(hy), C2);
    ellipse(g, ex, ey, 1.4, 1.4, METALL[4]);
    rect(g, hx - 1, hy - 1, 3, 3, hinten ? '#3a6a6a' : '#5fb4b0'); px(g, hx + 2, hy, '#3a6a6a');
    return [hx, hy];
  };
  // Trägt Krume etwas (Brotkorb, Kuchen), halten beide Greifer es vor dem Bauch
  const tr = pose.traegt && (pose.a === 'g' || pose.a === 's' || pose.a === 'd');
  const hL = arm(tr ? 'brust' : pose.armL ?? 'unten', bx - 7, top + 5, true);
  const hR = arm(tr ? 'brust' : pose.armR ?? 'unten', bx + 7, top + 5, false);
  if (tr) {
    const x = Math.round((hL[0] + hR[0]) / 2) + 2, y = Math.round(Math.max(hL[1], hR[1])) + 1;
    rect(g, x - 7, y - 4, 14, 5, F.holzHell[2]); for (let i = 0; i < 14; i += 2) px(g, x - 7 + i, y - 3, F.holzHell[1]); rect(g, x - 7, y - 4, 14, 1, F.holzHell[3]);
    for (let i = 0; i < 4; i++) ellipse(g, x - 5 + i * 3.4, y - 5, 2, 1.4, ['#c98a3c', '#e0b060', '#9c6a33', '#f4d890'][i]);
  }
  // Werkzeug / Last in der vorderen Hand
  if (pose.werk === 'schieber') {
    line(g, Math.round(hR[0]) - 8, Math.round(hR[1]) + 2, Math.round(hR[0]) + 12, Math.round(hR[1]) - 2, F.holz[3]);
    rect(g, Math.round(hR[0]) + 11, Math.round(hR[1]) - 4, 7, 2, F.holzHell[3]);
    if (pose.last) { ellipse(g, hR[0] + 14, hR[1] - 6, 3.5, 2, '#c98a3c'); px(g, hR[0] + 13, hR[1] - 7, '#f4d890'); }
  }
  if (pose.werk === 'brot') { ellipse(g, hR[0] + 1, hR[1] - 2, 3.5, 2, '#c98a3c'); px(g, hR[0], hR[1] - 3, '#f4d890'); px(g, hR[0] + 2, hR[1] - 1, '#9c6a33'); }
  if (pose.werk === 'teig') { blob(g, (hL[0] + hR[0]) / 2 + 2, Math.max(hL[1], hR[1]) + 2, 5, 2.4, ['#c8b48a', '#e2d2ac', '#f4ead2', '#fffaf0']); }
  // ---- Hals und Kopf
  const kx = bx + (pose.kopf || 0) * (v ? 1 : -1), ky = top - 3 + (pose.nick || 0);
  rect(g, bx - 2, top - 3, 5, 4, METALL[2]); rect(g, bx - 2, top - 3, 1, 4, METALL[3]);
  // Kopf: abgerundeter Kasten
  const k0 = ky - 13;
  for (let dx = -7; dx <= 7; dx++) {
    const k = (dx + 7) / 14;
    const r = Math.abs(dx) > 5 ? 2 : Math.abs(dx) > 6 ? 3 : 0;
    rect(g, kx + dx, k0 + r, 1, 13 - r * 2, k < .2 ? EMAIL[4] : k < .55 ? EMAIL[3] : k < .85 ? EMAIL[2] : EMAIL[1]);
  }
  // Staubschutzhaube aus Baumwolle (wie eine flache Bäckermütze)
  blob(g, kx - 1, k0 - 1, 8, 3.6, ['#c8c0b0', '#e8e2d6', '#f8f4ec', '#ffffff']);
  rect(g, kx - 7, k0 + 1, 14, 1, '#d8d0c0');
  if (v) {
    // Display-Gesicht
    rect(g, kx - 4, k0 + 3, 10, 7, '#1b2030'); rect(g, kx - 4, k0 + 3, 10, 1, '#2a3248');
    const A = '#7ff7e6';
    const au = pose.auge || 'normal';
    const ex1 = kx - 2 + (au === 'links' ? -1 : au === 'rechts' ? 1 : 0), ex2 = ex1 + 5, ey = k0 + 5;
    if (au === 'zu') { rect(g, ex1, ey + 1, 2, 1, A); rect(g, ex2, ey + 1, 2, 1, A); }
    else if (au === 'kneif') { px(g, ex1, ey, A); px(g, ex1 + 1, ey + 1, A); px(g, ex1, ey + 2, A); px(g, ex2 + 1, ey, A); px(g, ex2, ey + 1, A); px(g, ex2 + 1, ey + 2, A); }
    else if (au === 'froh') { px(g, ex1, ey + 1, A); px(g, ex1 + 1, ey, A); px(g, ex1 + 2, ey + 1, A); px(g, ex2 - 1, ey + 1, A); px(g, ex2, ey, A); px(g, ex2 + 1, ey + 1, A); }
    else if (au === 'gross') { rect(g, ex1, ey - 1, 2, 3, A); rect(g, ex2, ey - 1, 2, 3, A); px(g, ex1, ey - 1, '#ffffff'); px(g, ex2, ey - 1, '#ffffff'); }
    else if (au === 'laden') { rect(g, kx - 2, ey, 7, 3, '#2a3248'); rect(g, kx - 2, ey, 1 + (pose.ladung || 0) * 2, 3, '#6cf08a'); px(g, kx + 5, ey + 1, A); }
    else { rect(g, ex1, ey, 2, 2, A); rect(g, ex2, ey, 2, 2, A); px(g, ex1, ey, '#ffffff'); px(g, ex2, ey, '#ffffff'); }
    if (au !== 'laden') {
      const m = pose.mund || 0;
      if (m === 1) rect(g, kx, k0 + 8, 3, 1, A); else if (m === 2) { rect(g, kx, k0 + 8, 3, 1, A); px(g, kx + 1, k0 + 9, A); } else { px(g, kx, k0 + 8, A); px(g, kx + 1, k0 + 9, A); px(g, kx + 2, k0 + 8, A); }
    }
    if (pose.rot) { px(g, kx - 4, k0 + 8, '#ff7a9a'); px(g, kx + 5, k0 + 8, '#ff7a9a'); }
    // Mehlsensor („die Nase“): optischer Staubsensor mit Druckluftdüse
    rect(g, kx + 7, k0 + 5, 3, 3, METALL[2]); rect(g, kx + 9, k0 + 5, 1, 3, METALL[1]); px(g, kx + 10, k0 + 6, pose.duese ? '#ffffff' : '#2a2a38');
    px(g, kx + 7, k0 + 4, '#fffaf0');
  } else {
    rect(g, kx - 3, k0 + 4, 7, 4, EMAIL[2]); for (let i = 0; i < 3; i++) px(g, kx - 2 + i * 2, k0 + 6, EMAIL[1]);
  }
  // Antenne mit Status-LED
  line(g, kx + 4, k0 - 3, kx + 5, k0 - 7, METALL[2]); px(g, kx + 5, k0 - 8, pose.led === 0 ? '#2a5a3a' : '#6cf08a');
  outline(cv, .55);
  return cv;
}
const kSt = (t) => { const u = t % 6.4; return u < 2 ? 'normal' : u < 2.12 ? 'zu' : u < 3.6 ? 'rechts' : u < 4.8 ? 'normal' : u < 4.92 ? 'zu' : 'links'; };
export const KRUME_ANIMS = {
  stehen: (t) => ({ a: 's', auge: kSt(t), led: Math.floor(t * 2) % 4 === 0 ? 0 : 1 }),
  gehen: (t) => { const f = Math.floor(t * 8) % 4; return { a: 'g', w: f, bob: f % 2, armL: [0, 'unten', .6], armR: [0, 'unten', .6], auge: 'normal' }; },
  // Kneten: beide Greifer drücken abwechselnd in den Teig (6 Stufen pro Arm, 1,6 s pro Zyklus)
  kneten: (t) => ({ a: 'k', armL: stufe(welle(t, 1.6), 5), armR: stufe(welle(t, 1.6, Math.PI), 5), werk: 'teig', auge: (t % 7) < 3 ? 'froh' : kSt(t), bob: Math.floor(t / .8) % 2 }),
  // Einschießen: Schieber aufnehmen, Brot in den Ofen schieben, zurückziehen, absetzen (4 s)
  einschiessen: (t) => {
    const u = t % 4;
    let k;
    if (u < 1) k = stufe(u, 4) * .5;
    else if (u < 2.2) k = .5 + stufe((u - 1) / 1.2, 4) * .5;
    else if (u < 3.3) k = 1 - stufe((u - 2.2) / 1.1, 4) * .7;
    else k = .3 - stufe((u - 3.3) / .7, 3) * .3;
    return { a: 'e', armL: ['brust', 'vorn', k], armR: ['vorn', 'weit', k], werk: 'schieber', last: u > .6 && u < 2.2, auge: k > .7 ? 'gross' : 'normal', bob: u > 1.6 && u < 2.2 ? 1 : 0 };
  },
  // Niesen: Der Mehlsensor ist zugesetzt, der Roboter pustet ihn mit Druckluft frei (5 s)
  niesen: (t) => {
    const u = t;
    if (u < .4) return { a: 'n', auge: 'normal', kopf: 0, armL: 'unten', armR: 'unten' };
    if (u < .8) return { a: 'n', auge: 'kneif', kopf: -1, nick: -1, armL: 'unten', armR: [0, 'unten', .5] };
    if (u < 1.2) return { a: 'n', auge: 'kneif', kopf: -2, nick: -2, armL: [0, 'unten', .5], armR: 'brust' };
    if (u < 1.35) return { a: 'n', auge: 'zu', kopf: 2, nick: 2, armL: 'vorn', armR: 'brust', duese: true, bob: 1 };
    if (u < 1.7) return { a: 'n', auge: 'zu', kopf: 1, nick: 1, armL: [0, 'unten', .5], armR: 'brust', duese: true };
    if (u < 2.6) return { a: 'n', auge: 'gross', kopf: 0, armL: 'unten', armR: [0, 'unten', .5] };
    return { a: 'n', auge: 'froh', rot: true, kopf: 0, armL: 'unten', armR: Math.floor(u * 2) % 3 === 0 ? 'brust' : [0, 'unten', .5] };
  },
  reichen: (t) => ({ a: 'r', armR: 'vorn', armL: [0, 'unten', .4], werk: 'brot', auge: 'froh', mund: Math.floor(t * 4) % 3 }),
  geben: (t) => ({ a: 'r', armR: [0, 'vorn', stufe(Math.min(1, t / .8), 4)], armL: 'unten', werk: t < 1.4 ? 'brot' : null, auge: 'froh' }),
  reden: (t) => ({ a: 'd', auge: kSt(t) === 'zu' ? 'zu' : 'normal', mund: [0, 1, 2, 1][Math.floor(t * 6) % 4], armR: [0, 'brust', stufe(welle(t, 2.2), 3)], armL: 'unten' }),
  winken: (t) => ({ a: 'w', armR: ['hoch', 'winken', stufe(welle(t, .9), 4)], armL: 'unten', auge: 'froh', mund: 1 }),
  laden: (t) => ({ a: 'l', auge: 'laden', ladung: Math.floor(t * 1.5) % 4, led: Math.floor(t) % 2 }),
  pruefen: (t) => ({ a: 'p', auge: ['links', 'normal', 'rechts', 'normal'][Math.floor(t * 1.3) % 4], armR: ['brust', 'vorn', stufe(welle(t, 2), 3)], armL: 'unten', mund: 1 }),
};

// =====================================================================
// Hühner
// =====================================================================
const HUHN_FARBEN = {
  braun: ['#4a2210', '#7a3a1a', '#b0602a', '#d88a44', '#f2c07a'],
  weiss: ['#8a8478', '#bab4a6', '#e2ded2', '#f6f2ea', '#ffffff'],
  schwarz: ['#141218', '#24222e', '#3a3848', '#565a70', '#8a90a8'],
};
export function huhnBild(pose, look) {
  const cv = canvas(18, 16), g = cv.g;
  const C = HUHN_FARBEN[look?.farbe] || HUHN_FARBEN.braun;
  const bx = 8, by = 14, f = pose.f || 0;
  const sitz = pose.a === 'sitzen';
  // Beine
  if (!sitz) {
    const s = pose.a === 'gehen' ? [1, 0, -1, 0][f] : pose.a === 'scharren' ? [0, -2, -1, 0][f] : 0;
    line(g, bx - 1, by - 4, bx - 1 + s, by, '#e0a128'); line(g, bx + 1, by - 4, bx + 1 - s, by, '#c08018');
    px(g, bx - 2 + s, by, '#e0a128'); px(g, bx + 2 - s, by, '#c08018');
  }
  const dy = sitz ? 3 : 0;
  // Schwanz und Körper
  ellipse(g, bx - 5, by - 9 + dy, 2, 3, C[1]); px(g, bx - 6, by - 12 + dy, C[0]);
  ellipse(g, bx, by - 6 + dy, 5.5, 3.6, C[2]); ellipse(g, bx - 1, by - 7 + dy, 4, 2, C[3]);
  line(g, bx - 3, by - 6 + dy, bx + 2, by - 5 + dy, C[1]);
  // Kopf: oben, halb oder am Boden (Picken)
  const kp = [[4, -10], [5, -8], [6, -5], [6, -3]][pose.kopf || 0];
  const hx = bx + kp[0] + (pose.a === 'gehen' ? [0, 1, 0, -1][f] : 0), hy = by + kp[1] + dy;
  line(g, bx + 3, by - 8 + dy, hx, hy + 1, C[2]);
  ellipse(g, hx, hy, 2, 2, C[3]);
  px(g, hx, hy - 2, '#d6303a'); px(g, hx - 1, hy - 2, '#d6303a'); px(g, hx + 1, hy - 3, '#e8483a');
  px(g, hx + 2, hy, '#e0a128'); px(g, hx + 3, hy + (pose.kopf >= 2 ? 1 : 0), '#e0a128');
  px(g, hx + 1, hy + 2, '#d6303a');
  if (pose.vorne) px(g, hx + 1, hy - 1, pose.blink ? C[1] : '#1b1030');
  outline(cv, .5); return cv;
}
export const HUHN_ANIMS = {
  stehen: (t) => ({ a: 's', kopf: (t % 3.3) < 1.6 ? 0 : 1, blink: (t % 2.9) < .15 }),
  gehen: (t) => ({ a: 'gehen', f: Math.floor(t * 7) % 4, kopf: 0 }),
  // Picken: Kopf in 4 Stufen runter und wieder hoch, dazwischen Umschauen
  picken: (t) => { const u = t % 4.2; if (u > 3.2) return { a: 's', kopf: 0, blink: u > 4 }; return { a: 'p', kopf: [0, 1, 2, 3, 3, 2, 1, 1][Math.floor(u * 6) % 8] }; },
  scharren: (t) => ({ a: 'scharren', f: Math.floor(t * 5) % 4, kopf: Math.floor(t * 5) % 8 < 4 ? 2 : 1 }),
  sitzen: (t) => ({ a: 'sitzen', kopf: (t % 5) < 3 ? 0 : 1, blink: (t % 4) < 2 }),
};

// =====================================================================
// Katze
// =====================================================================
const KATZE = { schwarz: ['#0e0c14', '#1c1a26', '#2e2c3c', '#46465a', '#6a6a82'], grau: ['#3a3a44', '#5a5a66', '#80808e', '#a8a8b6', '#d0d0dc'] };
export function katzeBild(pose, look) {
  const cv = canvas(26, 20), g = cv.g;
  const C = KATZE[look?.farbe] || KATZE.schwarz;
  const W = '#f6f2ea';
  const bx = 12, by = 17, f = pose.f || 0;
  const a = pose.a;
  const schw = pose.schwanz || 0; // 0..3 Phasen
  if (a === 'liegen' || a === 'schlafen') {
    // Kugel mit Schwanz um die Pfoten, Atmen in Phasen
    const atem = pose.atem || 0;
    ellipse(g, bx, by - 3 - atem * .5, 7, 3.4 + atem * .4, C[2]); ellipse(g, bx - 1, by - 4 - atem * .5, 5, 2, C[3]);
    line(g, bx - 6, by - 1, bx + 4, by - 1, C[2]); px(g, bx + 5, by - 1, W);
    ellipse(g, bx + 6, by - 4, 3, 2.6, C[2]);
    px(g, bx + 5, by - 7 - (pose.ohr ? 1 : 0), C[1]); px(g, bx + 7, by - 7, C[1]); px(g, bx + 5, by - 6, C[3]);
    rect(g, bx + 6, by - 2, 2, 1, W); rect(g, bx + 3, by - 1, 2, 1, W);
    if (pose.vorne) { const au = a === 'schlafen' || pose.blink ? C[0] : '#c8e040'; px(g, bx + 6, by - 4, au); px(g, bx + 8, by - 4, au); }
    outline(cv, .5); return cv;
  }
  if (a === 'sitzen' || a === 'putzen') {
    // Schwanz um die Füße, Spitze zuckt
    line(g, bx - 4, by - 1, bx + 3, by - 1, C[2]); px(g, bx + 4, by - 2 - (schw % 2), C[3]); px(g, bx + 4 + (schw > 1 ? 1 : 0), by - 3 - (schw % 2), W);
    ellipse(g, bx, by - 5, 4, 5, C[2]); ellipse(g, bx + 1, by - 5, 2, 3.4, C[3]);
    ellipse(g, bx + 2, by - 4, 1.6, 2.4, W);
    rect(g, bx + 1, by - 1, 2, 1, W); rect(g, bx + 3, by - 1, 2, 1, W);
    const hy = by - 11 + (a === 'putzen' && pose.p > 1 ? 1 : 0);
    ellipse(g, bx + 2, hy, 3.4, 3, C[2]);
    px(g, bx, hy - 3, C[1]); px(g, bx, hy - 4, C[1]); px(g, bx + 4, hy - 3, C[1]); px(g, bx + 4, hy - 4 - (pose.ohr ? 1 : 0), C[1]); px(g, bx + 1, hy - 3, C[3]);
    px(g, bx + 3, hy + 1, W); px(g, bx + 2, hy + 2, W);
    if (pose.vorne) { const au = pose.blink ? C[0] : '#c8e040'; px(g, bx + 1, hy - 1, au); px(g, bx + 4, hy - 1, au); px(g, bx + 3, hy + 1, '#e88aa0'); }
    if (a === 'putzen') { const py = [by - 3, by - 6, by - 8, by - 7][pose.p || 0]; rect(g, bx + 4, py, 2, 2, W); line(g, bx + 3, by - 4, bx + 4, py + 1, C[2]); }
    outline(cv, .5); return cv;
  }
  // stehen / gehen
  const tx = [[-6, -12], [-7, -13], [-8, -12], [-7, -11]][schw];
  line(g, bx - 6, by - 7, bx - 8, by - 9, C[2]); line(g, bx - 8, by - 9, bx + tx[0] + 1, by + tx[1], C[2]); px(g, bx + tx[0] + 1, by + tx[1] - 1, C[3]);
  const s = a === 'gehen' ? [1, 0, -1, 0][f] : 0;
  const bein = (x, o, c) => { rect(g, x + o, by - 5, 2, 5, c); px(g, x + o, by - 1, W); px(g, x + o + 1, by - 1, W); };
  bein(bx - 5, s, C[1]); bein(bx + 3, -s, C[1]);
  ellipse(g, bx - 1, by - 7, 6.5, 2.8, C[2]); ellipse(g, bx - 2, by - 8, 5, 1.4, C[3]);
  bein(bx - 3, -s, C[2]); bein(bx + 5, s, C[2]);
  const hx = bx + 6, hy = by - 10 + (a === 'gehen' ? [0, 0, 1, 0][f] : 0);
  ellipse(g, hx, hy, 3.2, 2.8, C[2]); px(g, hx - 2, hy - 3, C[1]); px(g, hx - 2, hy - 4, C[1]); px(g, hx + 1, hy - 3, C[1]); px(g, hx + 1, hy - 4, C[1]);
  px(g, hx + 2, hy + 1, W); px(g, hx + 3, hy, W); ellipse(g, hx + 4, hy - 3 + 4, 1, 1, W);
  if (pose.vorne) { const au = pose.blink ? C[0] : '#c8e040'; px(g, hx, hy - 1, au); px(g, hx + 2, hy - 1, au); }
  outline(cv, .5); return cv;
}
export const KATZE_ANIMS = {
  stehen: (t) => ({ a: 'stehen', schwanz: Math.floor(t * 2.5) % 4, blink: (t % 3.6) < .15 }),
  gehen: (t) => ({ a: 'gehen', f: Math.floor(t * 7) % 4, schwanz: Math.floor(t * 3.5) % 4 }),
  sitzen: (t) => ({ a: 'sitzen', schwanz: [0, 1, 2, 1][Math.floor(t * 2) % 4] * ((t % 5) < 2.5 ? 1 : 0), blink: (t % 4.1) < .2, ohr: (t % 6.3) < .3 }),
  putzen: (t) => ({ a: 'putzen', p: [0, 1, 2, 3, 2, 1][Math.floor(t * 4) % 6], blink: true }),
  liegen: (t) => ({ a: 'liegen', atem: [0, 1, 2, 1][Math.floor(t * 1.6) % 4], blink: (t % 3) < 1.6, ohr: (t % 5.5) < .25 }),
  schlafen: (t) => ({ a: 'schlafen', atem: [0, 1, 2, 1][Math.floor(t * 1.2) % 4], ohr: (t % 7) < .2 }),
};

// =====================================================================
// Storch
// =====================================================================
export function storchBild(pose) {
  const cv = canvas(40, 46), g = cv.g;
  const W = ['#8a8aa0', '#c8c8d8', '#ececf4', '#ffffff'], S = '#1b1a24', R = '#e04a2a', R2 = '#b03420';
  const bx = 18, by = 43, f = pose.f || 0;
  if (pose.a === 'fliegen') {
    // Flügelschlag in 4 Phasen, Hals gestreckt, Beine nach hinten
    const fl = [-9, -3, 4, -3][f];
    const y = by - 22;
    line(g, bx - 6, y + 1, bx - 16, y + 3, R2); line(g, bx - 6, y + 2, bx - 16, y + 4, R);
    for (const [dx, d] of [[-1, 1], [1, 0]]) {
      for (let i = 0; i < 12; i++) { const yy = y - 1 + Math.round(fl * i / 12) * d + (d ? 0 : 0); px(g, bx - 4 + i, yy + (d ? 0 : 1), i > 7 ? S : W[2]); px(g, bx - 4 + i, yy + 1 + (d ? 0 : 1), i > 7 ? S : W[1]); }
    }
    ellipse(g, bx, y, 6, 2.6, W[2]); ellipse(g, bx - 1, y - 1, 4, 1.2, W[3]);
    line(g, bx + 5, y - 1, bx + 12, y - 3, W[2]); ellipse(g, bx + 13, y - 3, 1.8, 1.6, W[3]);
    line(g, bx + 14, y - 3, bx + 21, y - 2, R);
    if (pose.vorne) px(g, bx + 13, y - 4, S);
    // zweiter Flügel (vorn)
    for (let i = 0; i < 13; i++) { const yy = y + Math.round(fl * i / 13); px(g, bx - 5 + i, yy, i > 8 ? S : W[3]); px(g, bx - 5 + i, yy + 1, i > 8 ? S : W[2]); }
    outline(cv, .5); return cv;
  }
  const nest = pose.a === 'sitzen';
  const s = pose.a === 'gehen' ? [2, 1, -1, 1][f] : 0;
  if (!nest) {
    line(g, bx - 1, by - 15, bx - 1 + s, by, R2); line(g, bx + 1, by - 15, bx + 1 - s, by, R);
    px(g, bx - 2 + s, by, R2); px(g, bx + 2 - s, by, R);
    if (pose.a === 'gehen' && f === 0) { line(g, bx + 1, by - 15, bx + 4, by - 9, R); line(g, bx + 4, by - 9, bx + 3, by - 4, R); }
  }
  const ny = nest ? by - 8 : by - 18;
  ellipse(g, bx, ny, 7, 4, W[2]); ellipse(g, bx - 1, ny - 1, 5, 2.4, W[3]);
  // schwarze Schwungfedern
  for (let i = 0; i < 9; i++) px(g, bx - 7 + i, ny + 2 - Math.floor(i / 4), S); line(g, bx - 8, ny + 1, bx - 3, ny + 3, S);
  // Hals und Kopf: normal, picken (runter) oder klappern (Kopf auf den Rücken)
  const p = pose.kopf || 0;
  let hx, hy, sx, sy;
  if (pose.a === 'klappern') { hx = bx - 2 + [0, -1, -2, -1][p], hy = ny - 9 + [0, 1, 2, 1][p]; }
  else { hx = bx + 6 + p * 2, hy = ny - 10 + p * 6; }
  line(g, bx + 4, ny - 2, hx, hy + 1, W[2]); line(g, bx + 5, ny - 2, hx + 1, hy + 1, W[1]);
  ellipse(g, hx, hy, 2, 1.8, W[3]);
  if (pose.a === 'klappern') { const auf = pose.auf ? 2 : 0; line(g, hx, hy - 1, hx - 2, hy - 9, R); line(g, hx + 1, hy - 1, hx + 1 + auf, hy - 9, R2); }
  else { const d = p >= 2 ? 3 : 1; line(g, hx + 1, hy, hx + 8, hy + d, R); line(g, hx + 1, hy + 1, hx + 7, hy + d + 1, R2); }
  if (pose.vorne) px(g, hx + 1, hy - 1, S);
  outline(cv, .5); return cv;
}
export const STORCH_ANIMS = {
  stehen: (t) => ({ a: 'stehen', kopf: (t % 4) < 3 ? 0 : 1 }),
  gehen: (t) => ({ a: 'gehen', f: Math.floor(t * 3) % 4, kopf: Math.floor(t * 3) % 4 === 1 ? 1 : 0 }),
  picken: (t) => { const u = t % 3.4; return { a: 'picken', kopf: u < 2 ? [0, 1, 2, 3, 3, 2][Math.floor(u * 3)] : 0 }; },
  klappern: (t) => { const u = t % 4; return { a: 'klappern', kopf: u < .6 ? Math.floor(u * 5) : 3, auf: u > .6 && Math.floor(t * 12) % 2 === 0 }; },
  fliegen: (t) => ({ a: 'fliegen', f: Math.floor(t * 4) % 4 }),
  sitzen: (t) => ({ a: 'sitzen', kopf: (t % 6) < 4 ? 0 : 1 }),
};
