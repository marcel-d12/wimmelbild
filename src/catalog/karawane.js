// Die Abhol-Karawane der Forstgenossenschaft: Lastenroboter „Kiepe“ und „Kraxe“ (Art 'lastrobo')
// und ihr Stützpunkt im Dorf, der Holzhof (Trockenlager mit Solardach).
//
// Die Lastenroboter sind Brunos große Cousinen: sechs Beine statt Ketten, damit der Waldboden nicht
// verdichtet, eine flache Ladefläche mit vier Rungen, vorn ein kleiner Sensorkopf mit Bernsteinauge.
// Gezeichnet werden sie als echter Quader im Iso-Raster (formen.js), in zwei Ansichten:
//   vorne  (SO): Fahrtrichtung +x, Kopf rechts unten   ·  gespiegelt = SW (Fahrtrichtung +y)
//   hinten (NO): Fahrtrichtung -y, Kopf rechts oben    ·  gespiegelt = NW (Fahrtrichtung -x)
// Ladung (Schritt `traegt`): null | 'h1' (halb) | 'h2' (voll), dazu 'p' = Plane darüber (Regen),
// 'g' = Spanngurte (trocken), z.B. 'h2p'. Positionslichter: gedämpft bernstein vorn, rot hinten;
// der Renderer legt nachts einen schwachen Schein darum (siehe beleuchtung() in render.js),
// mit `kleid: 'nebel'` ein helles Nebellicht nach vorn.

import { canvas, px, rect, line, ellipse, blob, outline, shade, poly } from '../engine/pixel.js';
import { baue } from '../engine/formen.js';
import { P as F } from './farben.js';

const M = ['#22232e', '#3b3d4e', '#5d6278', '#8d95ab', '#c8d0dc'];
const LACK = '#4f6b5a', LACK_H = '#6f907a';          // Genossenschaftsgrün wie der Messknoten
const H = F.holzHell;
const AMBER = '#ffb347', AMBER_D = '#a8661c', ROTL = '#e84a3a', ROTL_D = '#7a2420';
const PLANE = '#3f6b48', PLANE_H = '#5e8f62', PLANE_D = '#2a4a32';
const GURT = '#e2762e';

const stufe = (k, n) => Math.round(Math.max(0, Math.min(1, k)) * n) / n;

// Lastenroboter: pose = { a, f, hip, licht, led, eye, bob, vorne }, traegt = 'h2p' usw.
export function lastroboterBild(pose, traegt) {
  const cv = canvas(66, 58), g = cv.g;
  const ax = 33, ay = 46;
  const v = pose.vorne;
  // Roboter-Koordinaten (u = vorwärts, w = seitlich, + ist die dem Betrachter zugewandte Seite) -> Gitter
  const G = v ? (u, w) => [u, w] : (u, w) => [w, -u];
  const P = (gx, gy, z) => [ax + (gx - gy) * 16, ay + (gx + gy) * 8 - z];
  const Q = (u, w, z) => P(...G(u, w), z);
  // Quader in Roboter-Koordinaten -> Quader im Gitter
  const box = (u0, w0, z, du, dw, h, farbe, extra = {}) => {
    const [gx0, gy0] = v ? [u0, w0] : [w0, -(u0 + du)];
    const [bw, bd] = v ? [du, dw] : [dw, du];
    return { box: [gx0, gy0, z, bw, bd, h], farbe, ...extra };
  };
  const hip = pose.hip ?? 13, bob = pose.bob || 0;
  const z0 = hip + bob;                       // Unterkante Rumpf
  const lvl = traegt ? +traegt[1] || 0 : 0, plane = traegt?.includes('p'), gurt = traegt?.includes('g');

  // ---- Beine: drei Paare, Dreifußgang (zwei Gruppen im Gegentakt), Gelenk mit türkisem Licht
  const BEINE = [[.46, 1, 0], [-.04, 1, 1], [-.54, 1, 0], [.46, -1, 1], [-.04, -1, 0], [-.54, -1, 1]];
  const bein = (u, s, gr, nah) => {
    let du = 0, lift = 0;
    if (pose.a === 'gehen') { const ph = pose.f / 6 * Math.PI * 2 + gr * Math.PI; du = Math.sin(ph) * .11; lift = Math.max(0, Math.cos(ph)) * 3; }
    const kniend = hip < 9;
    const hipP = Q(u, s * .3, z0 + 2), knie = Q(u + du * .5, s * (kniend ? .66 : .54), z0 + (kniend ? 4 : 1) + lift * .4), fuss = Q(u + du, s * .5, lift);
    const c1 = nah ? M[3] : M[1], c2 = nah ? M[2] : M[0];
    const R = (p) => p.map(Math.round);
    line(g, ...R(hipP), ...R(knie), c1); line(g, R(hipP)[0] + 1, R(hipP)[1], R(knie)[0] + 1, R(knie)[1], c2);
    line(g, ...R(knie), ...R(fuss), c1); line(g, R(knie)[0] + 1, R(knie)[1], R(fuss)[0] + 1, R(fuss)[1], c2);
    // breiter Gummifuß (bodenschonend)
    const [fx, fy] = R(fuss); rect(g, fx - 1, fy - 1, 4, 2, nah ? '#2a2a34' : '#1b1a24'); px(g, fx, fy - 1, nah ? M[2] : M[1]);
    px(g, R(knie)[0], R(knie)[1], nah ? '#7ff7e6' : '#2f8a86');
  };
  for (const [u, s, gr] of BEINE) if (s < 0) bein(u, s, gr, false);

  // ---- Rumpf, Ladefläche, Kopf, Ladung (als 3D-Bausteine, Tiefensortierung macht formen.js)
  const t = [];
  t.push(box(-.72, -.34, z0, 1.24, .68, 3, M[1]));                                  // Fahrgestell
  t.push(box(-.7, -.33, z0 + 3, 1.2, .66, 5, LACK, { oben: LACK_H }));              // Rumpf (Genossenschaftsgrün)
  t.push(box(-.74, -.36, z0 + 8, 1.3, .72, 1, H[1], { oben: H[2] }));               // Ladefläche aus Lärchenholz
  for (const [u, w] of [[-.7, -.33], [-.7, .27], [.45, -.33], [.45, .27]]) t.push(box(u, w, z0 + 9, .06, .06, lvl ? 11 : 7, M[2])); // Rungen
  t.push(box(.54, -.24, z0 + 2, .26, .48, 10, M[2], { oben: M[3] }));               // Sensorkopf
  t.push(box(.58, -.2, z0 + 12, .18, .4, 2, M[1], { oben: M[2] }));                 // Kopfdeckel
  if (lvl > 0) {
    // Stämme, je Lage drei nebeneinander (Rinde oben und an der Seite)
    for (let l = 0; l < lvl; l++) for (let k = 0; k < 3; k++) {
      const w = -.3 + k * .2 + (l % 2) * .03;
      t.push(box(-.66, w, z0 + 9 + l * 4, 1.12, .18, 4, F.rinde[2 + ((k + l) % 2)], { oben: F.rinde[3 + ((k + l) % 2)] }));
    }
  }
  if (plane && lvl > 0) t.push(box(-.72, -.35, z0 + 9, 1.18, .7, lvl * 4 + 2, PLANE, { oben: PLANE_H }));
  // Gepäck statt Holz (traegt: 'koffer'): ein Reisekoffer, mit einem Gurt an den Rungen
  if (traegt === 'koffer') t.push(box(-.42, -.22, z0 + 9, .62, .42, 6, '#4a5a7a', { oben: '#6a7a9a' }));
  baue(g, P, t, 0, 1, 1);

  // Stirnholz der Stämme an der sichtbaren Schmalseite (vorne: Fahrtrichtung, hinten: Heck)
  if (lvl > 0 && !plane) {
    const uEnd = v ? .46 : -.66;
    for (let l = 0; l < lvl; l++) for (let k = 0; k < 3; k++) {
      const w = -.3 + k * .2 + (l % 2) * .03 + .09;
      const [x, y] = Q(uEnd, w, z0 + 11 + l * 4).map(Math.round);
      ellipse(g, x, y, 1.6, 1.6, H[3]); px(g, x, y, H[1]);
    }
  }
  // Gurte bzw. Planenschnüre quer über die Ladung
  if (lvl > 0 && (gurt || plane)) {
    const zt = z0 + 9 + lvl * 4 + (plane ? 2 : 0);
    for (const u of [-.4, .22]) {
      const a = Q(u, .36, z0 + 8).map(Math.round), b = Q(u, .36, zt).map(Math.round), c = Q(u, -.36, zt).map(Math.round);
      const col = plane ? PLANE_D : GURT;
      line(g, ...a, ...b, col); line(g, ...b, ...c, col);
    }
    if (plane) { const [x, y] = Q(-.1, .36, z0 + 12).map(Math.round); px(g, x, y, '#cfe0a0'); px(g, x + 1, y, '#cfe0a0'); }
  }
  // Seitenbeschriftung, Moospolster (wie bei Bruno), Holzleiste
  {
    const [x, y] = Q(-.3, .33, z0 + 5).map(Math.round);
    const [x2, y2] = Q(.3, .33, z0 + 5).map(Math.round);
    line(g, x, y, x2, y2, H[3]);
    const [sx, sy] = Q(-.05, .33, z0 + 7).map(Math.round);
    for (let i = 0; i < 4; i++) px(g, sx + i * (v ? 1 : -1), sy + (v ? -i * .5 : -i * .5), '#e8e2c8');
    if (!lvl && traegt !== 'koffer') { const [mx, my] = Q(-.4, 0, z0 + 9).map(Math.round); blob(g, mx, my, 4, 1.6, F.moos, { rough: .4 }); }
  }
  // Kopf: Auge und Positionslichter (gedämpft), Antenne mit Ahornkeimling (Familienähnlichkeit zu Bruno)
  {
    const L = pose.licht;
    if (v) {
      // Front des Kopfes zeigt nach rechts unten (u = .8)
      const [ex, ey] = Q(.8, -.02, z0 + 8).map(Math.round);
      rect(g, ex - 2, ey - 1, 4, 2, '#1b1a24'); px(g, ex - 1, ey - 1, pose.eye === 0 ? '#6a4a1a' : AMBER); px(g, ex, ey - 1, pose.eye === 2 ? '#fff0c0' : AMBER);
      for (const w of [-.18, .16]) { const [lx, ly] = Q(.8, w, z0 + 4).map(Math.round); px(g, lx, ly, L ? AMBER : AMBER_D); }
    } else {
      // Heck mit Rücklichtern zeigt nach links unten (u = -.74)
      for (const w of [-.24, .2]) { const [lx, ly] = Q(-.74, w, z0 + 5).map(Math.round); px(g, lx, ly, L ? ROTL : ROTL_D); px(g, lx, ly + 1, L ? ROTL_D : M[0]); }
      const [ex, ey] = Q(.8, .24, z0 + 8).map(Math.round); px(g, ex, ey, L ? AMBER : AMBER_D);
    }
    const [ax2, ay2] = Q(.62, -.14, z0 + 14).map(Math.round);
    line(g, ax2, ay2, ax2 - 1, ay2 - 5, M[1]); px(g, ax2 - 1, ay2 - 6, F.laub[3]); px(g, ax2 - 2, ay2 - 6, F.laub[4]);
    // Status-LED: grün beim Laden (pulsierend), sonst türkis
    const [lx, ly] = Q(.66, .2, z0 + 13).map(Math.round);
    px(g, lx, ly, pose.a === 'laden' ? ['#1f5a32', '#3a9a52', '#6cf08a', '#3a9a52'][pose.led || 0] : ['#2f8a86', '#7ff7e6', '#c8fff8', '#7ff7e6'][pose.led || 0]);
  }
  for (const [u, s, gr] of BEINE) if (s > 0) bein(u, s, gr, true);
  outline(cv, .55);
  return cv;
}

// Bewegungen: alle in mehreren Phasen (mind. 4 Bilder), Übergänge in Stufen statt Sprüngen
const led = (t, T = 1.6) => Math.floor((t % T) / T * 4);
const auge = (t) => { const u = t % 5.3; return u < .12 ? 0 : u > 2.4 && u < 2.6 ? 2 : 1; };
const HOCH = 13, TIEF = 5;
export const LASTROBO_ANIMS = {
  stehen: (t) => ({ a: 'stehen', hip: HOCH, licht: true, led: led(t), eye: auge(t), bob: Math.floor(t / 1.8) % 4 === 3 ? -1 : 0 }),
  // Dreifußgang: sechs Bilder pro Doppelschritt, der Rumpf wippt mit
  gehen: (t) => { const f = Math.floor(t * 9) % 6; return { a: 'gehen', f, hip: HOCH, licht: true, led: led(t, .8), eye: 1, bob: f % 3 === 1 ? -1 : 0 }; },
  // Absenken zum Beladen: in fünf Stufen über 2,4 s, dann tief bleiben
  absenken: (t) => ({ a: 'knien', hip: Math.round(HOCH - (HOCH - TIEF) * stufe(t / 2.4, 5)), licht: true, led: led(t), eye: auge(t) }),
  aufrichten: (t) => ({ a: 'stehen', hip: Math.round(TIEF + (HOCH - TIEF) * stufe(t / 2.4, 5)), licht: true, led: led(t), eye: auge(t) }),
  knien: (t) => ({ a: 'knien', hip: TIEF, licht: true, led: led(t), eye: auge(t) }),
  // Beladen: tief, bei jedem Ablegen federt der Rumpf in vier Stufen nach (2,5 s Takt)
  beladen: (t) => { const u = t % 2.5; return { a: 'knien', hip: TIEF, licht: true, led: led(t, .8), eye: 1, bob: u > 1.6 && u < 1.8 ? -1 : u > 1.8 && u < 2 ? -2 : u > 2 && u < 2.2 ? -1 : 0 }; },
  // Laden am Holzhof: abgesenkt, Positionslichter aus, Lade-LED pulsiert grün
  laden: (t) => ({ a: 'laden', hip: TIEF, licht: false, led: led(t, 2.4), eye: 0 }),
  pruefen: (t) => ({ a: 'stehen', hip: HOCH, licht: true, led: led(t, .6), eye: (Math.floor(t * 3) % 4) === 0 ? 2 : 1 }),
};

// ---------------------------------------------------------------- Holzhof der Genossenschaft
const LL = (g, a, b, c) => line(g, Math.round(a[0]), Math.round(a[1]), Math.round(b[0]), Math.round(b[1]), c);
export const KARAWANE_ITEMS = {
  holzhof: {
    name: 'Holzhof der Forstgenossenschaft', kategorie: 'Technik 2042',
    beschreibung: 'Das Trockenlager der Forstgenossenschaft Lindmoor (2035): offener Schuppen aus Lärchenholz, Solardach mit 18 kWp, darunter Bauholz aus den Wechselparzellen des Forsts, nach Jahrgang und Fichtennummer sortiert. Hier laden tagsüber die Lastenroboter Kiepe und Kraxe. Was trocken ist, geht als Bauholz ins Sägewerk Moorbach, die Reste als Brennholz an die Backstube und an Bernds Kachelofen. Jeder Stamm hat eine Nummer, die Moos nachts im Netz verbucht.',
    groesse: [5, 3], hoch: 56, rand: 8, blockiert: true, schatten: [44, 12],
    licht: () => [{ gx: 2.5, gy: 3.1, z: 14, r: 12, farbe: '108,240,138', staerke: .35 }],
    zeichne: (g, P, o) => {
      const t = [];
      // Pfosten (Lärche), hinten höher: Pultdach fällt nach vorn (Süden) ab
      for (const gx of [.1, 1.6, 3.1, 4.8]) { t.push({ box: [gx, .1, 0, .12, .12, 46], farbe: F.holz[2] }); t.push({ box: [gx, 2.75, 0, .12, .12, 36], farbe: F.holz[2] }); }
      // Rückwand aus Brettern (Wetterschutz)
      t.push({ box: [.1, .05, 0, 4.82, .08, 40], farbe: F.holz[1], muster: 'bretter' });
      // drei Stapel Bauholz, Stirnseite zum Betrachter
      for (let i = 0; i < 3; i++) t.push({ box: [.35 + i * 1.5, .4, 0, 1.25, 2.1, 18 + (i === 1 ? 8 : i * 3)], farbe: F.rinde[2], oben: F.rinde[3], muster: 'stamm' });
      // Ladesäule für die Lastenroboter
      t.push({ box: [2.35, 2.75, 0, .2, .18, 14], farbe: '#3a3a4a', oben: '#5a5a6a' });
      baue(g, P, t, 0, 5, 3);
      // Solardach
      poly(g, [P(-.05, -.05, 50), P(5.05, -.05, 50), P(5.05, 3.05, 40), P(-.05, 3.05, 40)], '#aeb8c6');
      poly(g, [P(.05, .02, 50.5), P(4.95, .02, 50.5), P(4.95, 2.98, 40.6), P(.05, 2.98, 40.6)], '#16254f');
      for (let c = 1; c < 10; c++) LL(g, P(.05 + c * .49, .02, 50.5), P(.05 + c * .49, 2.98, 40.6), '#2a4a8a');
      LL(g, P(.05, 1, 47.2), P(4.95, 1, 47.2), '#0f1a3a'); LL(g, P(.05, 2, 43.9), P(4.95, 2, 43.9), '#0f1a3a');
      LL(g, P(-.05, 3.05, 40), P(5.05, 3.05, 40), '#d2d8e0');
      // Schild „Forstgenossenschaft Lindmoor · Trockenlager“ am vorderen Balken
      const [sx, sy] = P(1.8, 3.08, 36);
      rect(g, sx - 9, sy - 2, 18, 5, '#efe2c0'); rect(g, sx - 9, sy - 2, 18, 1, '#ffffff');
      for (let i = 0; i < 6; i++) px(g, sx - 7 + i * 3, sy, '#3f6b48');
      for (let i = 0; i < 4; i++) px(g, sx - 6 + i * 4, sy + 2, '#7a4a2a');
      // Ladeanzeige an der Säule
      const [lx, ly] = P(2.45, 2.85, 10);
      px(g, lx, ly, '#6cf08a'); px(g, lx + 1, ly, '#2a5a3a');
      // Kreidezettel mit Fichtennummern an einem Stapel
      const [kx, ky] = P(.9, 2.52, 12);
      rect(g, kx - 2, ky - 3, 4, 4, '#f2f0f5'); px(g, kx - 1, ky - 2, '#26335e'); px(g, kx + 1, ky - 1, '#26335e');
    },
  },
};
