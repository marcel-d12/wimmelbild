// Das Café Immergrün: dunkles Holz, eine Galerie als zweites Stockwerk, Kreidetafel, Theke mit Kuchenvitrine,
// Kamin, Bücherwände und sehr viele Pflanzen. Gleicher Stil wie items.js (alles per Code aus 3D-Bausteinen).
//
// Zwei Ebenen: Der Boden (Höhe 0) und die Galerie (Höhe GAL). Die Galerie ist ein Podest an der Rückwand, unter
// ihr liegen Vorräte und das Büro (nicht einsehbar). Möbel oben sind dieselben Items wie unten, nur angehoben:
// oben('rundtisch') liefert den Namen eines Items, das GAL Pixel höher steht (siehe ganz unten).
//
// Wände: `cafewand` mit daten.seite 'y' (Rückwand rechts, entlang x, Fläche zeigt nach +y) oder 'x'
// (Rückwand links, entlang y, Fläche zeigt nach +x). Wände und Galerie werden vor allem anderen gemalt
// (versatz), weil nichts hinter ihnen steht.

import { px, rect, poly, line, ellipse, shade } from '../engine/pixel.js';
import { baue } from '../engine/formen.js';

export const GAL = 48;        // Höhe der Galerie in Pixeln
export const WANDH = 124;     // Höhe der Rückwände

const L = (g, a, b, c) => line(g, Math.round(a[0]), Math.round(a[1]), Math.round(b[0]), Math.round(b[1]), c);
const H = {                    // Holz, dunkel bis hell
  tief: '#24120a', dunkel: '#341b10', mittel: '#4a2817', warm: '#5e3520', hell: '#7a4a2c', kante: '#9a6a40',
};
const CREME = '#eadcc0', MESSING = '#d8a845', MESSING_D = '#9a6e24';
const BLATT = ['#1f4a2a', '#2c6a34', '#3f8a3e', '#5fae4a', '#8fd062'];

// Fläche einer Wand: u läuft entlang der Wand (0..1), z nach oben
const flaeche = (P, seite) => seite === 'x' ? (u, z) => P(1, u, z) : (u, z) => P(u, 1, z);
const viereck = (Fz, u0, z0, u1, z1) => [Fz(u0, z0), Fz(u1, z0), Fz(u1, z1), Fz(u0, z1)];

// Fensterglas je Tageszeit
function glas(g, Fz, u0, z0, u1, z1, zustand, bogen = 0) {
  const pts = [];
  pts.push(Fz(u0, z0), Fz(u1, z0));
  if (bogen) for (let i = 0; i <= 8; i++) { const k = i / 8, u = u1 - (u1 - u0) * k; pts.push(Fz(u, z1 + Math.sin(k * Math.PI) * bogen)); }
  else pts.push(Fz(u1, z1), Fz(u0, z1));
  const nacht = zustand === 'nacht', daem = zustand === 'daemmerung';
  poly(g, pts, nacht ? '#1a2246' : daem ? '#e8a27a' : '#a8d8ec');
  // unten ein Streifen Draußen: Bäume am Tag, Lichter der Stadt in der Nacht
  poly(g, viereck(Fz, u0, z0, u1, z0 + (z1 - z0) * .28), nacht ? '#121a36' : daem ? '#9a6a6a' : '#7cb87a');
  if (nacht) {
    for (let i = 0; i < 4; i++) { const [x, y] = Fz(u0 + (u1 - u0) * (.15 + i * .22), z0 + 4 + (i % 2) * 3); px(g, x, y, '#ffd27a'); }
    const [mx, my] = Fz(u0 + (u1 - u0) * .7, z1 - 6); px(g, mx, my, '#f4f0d8'); px(g, mx + 1, my, '#f4f0d8');
  } else {
    // Lichtreflexe: zwei schräge helle Striche
    for (const k of [.25, .42]) { const a = Fz(u0 + (u1 - u0) * k, z0 + (z1 - z0) * .35), b = Fz(u0 + (u1 - u0) * (k + .18), z0 + (z1 - z0) * .85); L(g, a, b, daem ? '#f8d0a8' : '#e4f6fc'); }
  }
}

function fenster(g, P, seite, u0, z0, u1, z1, zustand, bogen = 6) {
  const Fz = flaeche(P, seite);
  // Laibung (dunkel), Glas, Sprossen, Rahmen in Creme
  poly(g, viereck(Fz, u0 - .05, z0 - 3, u1 + .05, z1 + 2), H.tief);
  if (bogen) poly(g, Array.from({ length: 9 }, (_, i) => { const k = i / 8; return Fz(u1 + .05 - (u1 - u0 + .1) * k, z1 + Math.sin(k * Math.PI) * (bogen + 2)); }), H.tief);
  glas(g, Fz, u0, z0, u1, z1, zustand, bogen);
  const um = (u0 + u1) / 2;
  L(g, Fz(um, z0), Fz(um, z1 + bogen), CREME);
  for (const zz of [z0 + (z1 - z0) * .45, z1]) L(g, Fz(u0, zz), Fz(u1, zz), CREME);
  L(g, Fz(u0, z0), Fz(u0, z1), CREME); L(g, Fz(u1, z0), Fz(u1, z1), CREME);
  if (bogen) for (let i = 0; i < 8; i++) { const a = i / 8, b = (i + 1) / 8; L(g, Fz(u0 + (u1 - u0) * a, z1 + Math.sin(a * Math.PI) * bogen), Fz(u0 + (u1 - u0) * b, z1 + Math.sin(b * Math.PI) * bogen), CREME); }
  // Fensterbank
  poly(g, viereck(Fz, u0 - .08, z0 - 4, u1 + .08, z0 - 1), H.kante);
}

function wand(g, P, o) {
  const d = o.daten || {}, seite = d.seite || 'y', art = d.art || 'paneel';
  const hoch = d.hoch ?? WANDH;
  const box = seite === 'x' ? [.8, 0, 0, .2, 1, hoch] : [0, .8, 0, 1, .2, hoch];
  baue(g, P, [{ box, farbe: H.mittel, oben: H.kante }], 0, 1, 1);
  const Fz = flaeche(P, seite);
  // Fläche: oben senkrechte Bretter, unten Kassetten (Täfelung), dazwischen Leisten
  poly(g, viereck(Fz, 0, 0, 1, hoch), seite === 'x' ? '#4e2b19' : '#432415');
  for (let k = 1; k < 4; k++) L(g, Fz(k / 4, 36), Fz(k / 4, hoch - 6), seite === 'x' ? '#3c2013' : '#341b10');
  poly(g, viereck(Fz, 0, 0, 1, 34), H.dunkel);
  for (const [a, b] of [[.08, .46], [.54, .92]]) {
    poly(g, viereck(Fz, a, 6, b, 28), H.mittel);
    L(g, Fz(a, 28), Fz(b, 28), H.hell); L(g, Fz(a, 6), Fz(a, 28), H.hell);
  }
  poly(g, viereck(Fz, 0, 33, 1, 37), H.hell);               // Brüstungsleiste
  poly(g, viereck(Fz, 0, GAL - 3, 1, GAL + 1), H.warm);       // Leiste auf Galeriehöhe
  poly(g, viereck(Fz, 0, hoch - 7, 1, hoch), H.hell);         // Kranz oben
  L(g, Fz(0, hoch - 7), Fz(1, hoch - 7), H.kante);
  if (art === 'fenster') fenster(g, P, seite, .2, 44, .8, 96, o.zustand, 8);
  else if (art === 'fensterOben') fenster(g, P, seite, .22, GAL + 16, .78, GAL + 56, o.zustand, 6);
  else if (art === 'bild') {
    const v = d.bild || 0, z0 = d.z ?? 60;
    poly(g, viereck(Fz, .2, z0, .8, z0 + 26), MESSING_D);
    poly(g, viereck(Fz, .25, z0 + 3, .75, z0 + 23), ['#3a5a7a', '#7a3a2a', '#2f5a3a'][v % 3]);
    // ein kleines Motiv: Berg mit Sonne, Kranich, Teetasse
    if (v % 3 === 0) { poly(g, [Fz(.28, z0 + 4), Fz(.5, z0 + 18), Fz(.72, z0 + 4)], '#9ab8c8'); const [sx, sy] = Fz(.62, z0 + 18); px(g, sx, sy, '#ffd27a'); }
    if (v % 3 === 1) { L(g, Fz(.35, z0 + 8), Fz(.6, z0 + 18), '#f2ecd8'); L(g, Fz(.6, z0 + 18), Fz(.66, z0 + 12), '#f2ecd8'); const [kx, ky] = Fz(.62, z0 + 19); px(g, kx, ky, '#c8383c'); }
    if (v % 3 === 2) { poly(g, viereck(Fz, .4, z0 + 7, .58, z0 + 14), '#f2ecd8'); L(g, Fz(.58, z0 + 13), Fz(.64, z0 + 10), '#f2ecd8'); }
  } else if (art === 'uhr') {
    const [cx, cy] = Fz(.5, d.z ?? 70);
    ellipse(g, cx, cy, 7, 7, MESSING_D); ellipse(g, cx, cy, 6, 6, '#f2ecd8');
    line(g, Math.round(cx), Math.round(cy), Math.round(cx), Math.round(cy) - 4, '#22202c'); line(g, Math.round(cx), Math.round(cy), Math.round(cx) + 3, Math.round(cy) + 1, '#22202c');
  } else if (art === 'tuer') {
    poly(g, viereck(Fz, .18, 0, .82, 58), H.tief);
    poly(g, viereck(Fz, .22, 0, .78, 55), H.warm);
    poly(g, viereck(Fz, .3, 30, .7, 50), '#e8c890');                 // Milchglas mit warmem Licht dahinter
    const [kx, ky] = Fz(.7, 26); px(g, kx, ky, MESSING);
  }
  // Efeu wächst von oben herab
  if (d.efeu) {
    const r = o.rand;
    for (let i = 0; i < d.efeu * 14; i++) {
      const u = r(), lang = 8 + r() * 50 * (d.efeu / 2);
      const [x, y] = Fz(u, hoch - 2 - r() * lang);
      px(g, x, y, BLATT[1 + Math.floor(r() * 4)]); px(g, x + 1, y, BLATT[1 + Math.floor(r() * 3)]); px(g, x, y + 1, BLATT[0]);
    }
  }
}

// ---------------------------------------------------------------- Galerie, Treppe, Geländer
function galerie(g, P, o) {
  const [a, b] = o.daten?.groesse || [18, 4];
  baue(g, P, [{ box: [0, 0, 0, a, b, GAL], farbe: H.dunkel, oben: '#5a321c' }], 0, a, b);
  // Dielen oben
  for (let k = 1; k < b * 4; k++) { const y = k / 4; L(g, P(0, y, GAL), P(a, y, GAL), '#462616'); }
  for (let k = 0; k < b * 4; k++) for (let s = (k * 7) % 5 * .37; s < a; s += 1.7) { const y = k / 4; L(g, P(s, y, GAL), P(s, y + .25, GAL), '#3e2214'); }
  // Front (+y) und rechte Stirnseite (+x): Pfosten, Kassetten, Gesims
  const front = (Fz, len) => {
    poly(g, viereck(Fz, 0, GAL - 9, len, GAL), H.warm);
    L(g, Fz(0, GAL - 1), Fz(len, GAL - 1), H.kante);
    L(g, Fz(0, GAL - 9), Fz(len, GAL - 9), H.tief);
    for (let u = 0; u < len; u += 2) {
      poly(g, viereck(Fz, u + .25, 6, u + 1.75, GAL - 14), '#3c2013');
      L(g, Fz(u + .25, GAL - 14), Fz(u + 1.75, GAL - 14), H.mittel); L(g, Fz(u + .25, 6), Fz(u + .25, GAL - 14), H.mittel);
    }
    for (let u = 0; u <= len; u += 2) poly(g, viereck(Fz, Math.max(0, u - .08), 0, Math.min(len, u + .08), GAL - 9), H.hell);
  };
  front((u, z) => P(u, b, z), a);
  front((u, z) => P(a, b - u, z), b);
}

function stufe(g, P, o) {
  const h = o.daten?.h ?? 12;
  baue(g, P, [
    { box: [.5, .06, 0, .5, .9, h - 6], farbe: H.warm, oben: H.kante },
    { box: [0, .06, 0, .5, .9, h], farbe: H.warm, oben: H.kante },
  ], 0, 1, 1);
  for (const [x0, hh] of [[.5, h - 6], [0, h]]) { L(g, P(x0 + .5, .96, hh), P(x0 + .5, .06, hh), '#c8945a'); L(g, P(x0 + .5, .96, hh - 1), P(x0 + .5, .96, Math.max(0, hh - 6)), H.dunkel); }
  // Geländer vorn: Pfosten und schräger Handlauf
  const p0 = P(1, .92, h - 6 + 16), p1 = P(0, .92, h + 16);
  for (const k of [.2, .7]) { const x = 1 - k, zz = h - 6 + 6 * k; L(g, P(x, .92, zz), P(x, .92, zz + 15), H.kante); }
  L(g, p0, p1, H.hell); L(g, [p0[0], p0[1] + 1], [p1[0], p1[1] + 1], H.tief);
}

function gelaender(g, P, o) {
  const d = o.daten || {}, seite = d.seite || 'y', r = o.rand;
  const Fz = seite === 'x' ? (u, z) => P(.96, u, z) : (u, z) => P(u, .96, z);
  L(g, Fz(0, GAL + 1), Fz(1, GAL + 1), H.tief);
  for (let k = 0; k < 4; k++) { const u = .12 + k * .25; L(g, Fz(u, GAL + 1), Fz(u, GAL + 12), k % 2 ? H.kante : H.hell); }
  poly(g, viereck(Fz, 0, GAL + 12, 1, GAL + 14), H.hell); L(g, Fz(0, GAL + 14), Fz(1, GAL + 14), H.kante);
  // Efeu: rankt am Handlauf und hängt über die Kante herab
  if (d.efeu) {
    for (let i = 0; i < 26 * d.efeu; i++) {
      const u = r(), lang = r() < .35 ? 6 + r() * 26 * d.efeu : r() * 6;
      const zz = GAL + 13 - lang * (r() < .2 ? -.3 : 1);
      const [x, y] = Fz(u, zz);
      px(g, x, y, BLATT[1 + Math.floor(r() * 4)]); if (r() < .6) px(g, x + 1, y, BLATT[2 + Math.floor(r() * 3)]); if (r() < .4) px(g, x, y + 1, BLATT[0]);
    }
    if (d.blueten) for (let i = 0; i < 5; i++) { const [x, y] = Fz(r(), GAL + 6 - r() * 16); px(g, x, y, ['#f0a0c8', '#fff0a0', '#ffffff'][i % 3]); }
  }
}

// ---------------------------------------------------------------- Theke, Buffet, Küche
function theke(g, P, o) {
  const v = o.variante;
  baue(g, P, [
    { box: [0, .25, 0, 1, .6, 20], farbe: H.mittel, oben: H.warm },
    { box: [-.02, .2, 20, 1.04, .7, 2], farbe: '#cfc2a8', oben: '#e8dcc4' },
  ], o.r, 1, 1);
  if (!o.r) {
    // Kassetten vorn und ein Messingfuß
    const Fz = (u, z) => P(u, .85, z);
    poly(g, viereck(Fz, .12, 4, .88, 16), H.warm); L(g, Fz(.12, 16), Fz(.88, 16), H.kante); L(g, Fz(.12, 4), Fz(.12, 16), H.hell);
    L(g, Fz(0, 1), Fz(1, 1), MESSING_D);
  }
  const auf = (x, y) => P(x, y, 22);
  if (v === 1 || v === 2) {
    // Kuchenvitrine: Kuchen auf zwei Ebenen, darüber Glas (nur Kanten und Glanz)
    const kuchen = v === 1 ? [['#f6ecd8', '#c8383c'], ['#5a3420', '#f0e0c0'], ['#e8c890', '#f0a040']] : [['#f0c8d8', '#f6ecd8'], ['#e8d070', '#ffffff'], ['#7a3a2a', '#e8c890']];
    kuchen.forEach(([f, d2], i) => {
      const [x, y] = auf(.25 + i * .25, .5); ellipse(g, x, y - 2, 4, 2, '#f2f0ea'); rect(g, x - 3, y - 6, 6, 4, f); rect(g, x - 3, y - 7, 6, 1, d2);
      const [x2, y2] = P(.3 + i * .22, .45, 32); rect(g, x2 - 2, y2 - 3, 5, 3, kuchen[(i + 1) % 3][0]); px(g, x2, y2 - 4, kuchen[(i + 1) % 3][1]);
    });
    const ecken = [[.06, .32], [.94, .32], [.94, .78], [.06, .78]];
    for (const [x, y] of [ecken[1], ecken[2], ecken[3]]) L(g, auf(x, y), P(x, y, 38), '#b8d4da');
    const dach = ecken.map(([x, y]) => P(x, y, 38));
    for (let i = 0; i < 4; i++) L(g, dach[i], dach[(i + 1) % 4], i === 0 ? '#a8c4ca' : '#d8eef2');
    L(g, P(.2, .78, 25), P(.32, .78, 34), '#f4fcff');
  } else if (v === 3) {
    // Kasse: ein kleines Tablet und das Trinkgeldglas
    const [x, y] = auf(.4, .45); rect(g, x - 3, y - 9, 7, 6, '#2a2a3a'); rect(g, x - 2, y - 8, 5, 4, '#9fe0c8'); rect(g, x, y - 3, 1, 3, '#5a5c66');
    const [jx, jy] = auf(.75, .6); rect(g, jx - 2, jy - 6, 4, 6, '#d0e8ec'); px(g, jx - 1, jy - 3, MESSING); px(g, jx, jy - 2, MESSING); px(g, jx + 1, jy - 4, '#f2ecd8');
  } else if (v === 4) {
    // Kuchenglocke auf Etagere
    const [x, y] = auf(.5, .5); rect(g, x, y - 4, 1, 4, MESSING_D); ellipse(g, x, y - 4, 6, 2, '#f2f0ea'); rect(g, x - 4, y - 9, 8, 5, '#8a4a2a'); rect(g, x - 4, y - 10, 8, 1, '#f6ecd8');
    for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; px(g, x + Math.cos(a) * 6, y - 8 - Math.sin(a) * 6, '#e0f0f4'); }
    px(g, x, y - 15, '#e0f0f4');
  } else if (v === 5) {
    // Blumenvase und Menükarte
    const [x, y] = auf(.35, .5); rect(g, x - 1, y - 6, 3, 6, '#3a6a8a'); for (const [dx, dy, c] of [[-2, -9, '#f0a040'], [1, -10, '#e07aa8'], [3, -8, '#fff0a0'], [0, -7, BLATT[2]]]) px(g, x + dx, y + dy, c);
    const [mx, my] = auf(.7, .55); rect(g, mx - 2, my - 6, 5, 6, '#f2ecd8'); rect(g, mx - 1, my - 5, 3, 1, '#5a3420');
  }
}

function buffet(g, P, o) {
  const v = o.variante;
  baue(g, P, [
    { box: [0, .05, 0, 1, .6, 18], farbe: H.dunkel, oben: H.warm },
    { box: [0, .02, 18, 1, .66, 2], farbe: '#2a2a32', oben: '#3a3a44' },
  ], 0, 1, 1);
  const Fz = (u, z) => P(u, .65, z);
  poly(g, viereck(Fz, .1, 3, .9, 15), H.mittel); L(g, Fz(.5, 3), Fz(.5, 15), H.tief);
  if (v === 0) {
    // Siebträgermaschine: Kupfer und Chrom, zwei Brühgruppen, Tassen obendrauf
    baue(g, P, [{ box: [.1, .1, 20, .8, .42, 14], farbe: '#b8542e', oben: '#c8c8d0' }, { box: [.14, .06, 34, .72, .4, 1], farbe: '#d8d8e0' }], 0, 1, 1);
    for (const x0 of [.3, .62]) { const [x, y] = P(x0, .52, 24); rect(g, x - 2, y, 4, 2, '#3a3a44'); rect(g, x - 1, y + 2, 2, 2, '#2a2a32'); }
    const [mx, my] = P(.5, .52, 30); ellipse(g, mx, my, 2, 2, '#f2f0ea'); px(g, mx, my - 1, '#22202c');
    for (let i = 0; i < 4; i++) { const [x, y] = P(.2 + i * .18, .3, 35); rect(g, x - 1, y - 3, 3, 3, '#f2ecd8'); }
  } else if (v === 1) {
    // Mühle, Tassentürme, Milchkännchen
    const [x, y] = P(.25, .35, 20); rect(g, x - 2, y - 12, 5, 12, '#2a2a32'); rect(g, x - 3, y - 18, 7, 6, '#7a4a2c'); rect(g, x - 2, y - 17, 5, 2, '#a0622b');
    for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) { const [tx, ty] = P(.55 + k * .22, .32, 20 + i * 3); rect(g, tx - 2, ty - 3, 4, 3, i % 2 ? '#f2ecd8' : '#e8e0d0'); }
    const [kx, ky] = P(.85, .5, 20); rect(g, kx - 1, ky - 4, 3, 4, '#d8d8e0');
  } else if (v === 2) {
    // Sirupflaschen und Teedosen
    for (let i = 0; i < 5; i++) { const [x, y] = P(.12 + i * .18, .3, 20); const c = ['#c8383c', '#f0a040', '#7a3a8a', '#3f8a3e', '#d8a845'][i]; rect(g, x - 1, y - 9, 3, 9, c); rect(g, x, y - 11, 1, 2, c); px(g, x - 1, y - 6, '#f2ecd8'); }
  } else if (v === 3) {
    // Brotkörbe und Croissants
    for (let i = 0; i < 2; i++) { const [x, y] = P(.28 + i * .45, .35, 20); rect(g, x - 5, y - 4, 10, 4, '#b8824a'); for (let k = 0; k < 3; k++) ellipse(g, x - 3 + k * 3, y - 5, 2, 1.5, '#e8a850'); }
  }
}

function herd(g, P, o) {
  baue(g, P, [
    { box: [0, .1, 0, 2, .8, 20], farbe: '#8a8e98', oben: '#2a2a32' },
    { box: [0, .08, 20, 2, .1, 3], farbe: '#a8acb6' },
  ], 0, 2, 1);
  const Fz = (u, z) => P(u, .9, z);
  poly(g, viereck(Fz, .15, 4, .9, 15), '#3a3a44'); poly(g, viereck(Fz, 1.1, 4, 1.85, 15), '#3a3a44');
  poly(g, viereck(Fz, .2, 10, .85, 14), o.zustand === 'an' ? '#e8803a' : '#4a4a54');
  for (let i = 0; i < 4; i++) { const [x, y] = Fz(.2 + i * .48, 17.5); px(g, x, y, '#22202c'); }
  // Töpfe: großer Suppentopf, Pfanne
  const [ax, ay] = P(.5, .5, 20); rect(g, ax - 5, ay - 9, 10, 9, '#c8ccd4'); rect(g, ax - 5, ay - 10, 10, 1, '#e8ecf0'); rect(g, ax - 7, ay - 7, 2, 1, '#5a5c66'); rect(g, ax + 5, ay - 7, 2, 1, '#5a5c66');
  const [bx, by] = P(1.45, .5, 20); ellipse(g, bx, by - 1, 5, 2.4, '#2a2a32'); ellipse(g, bx, by - 2, 4, 1.8, o.zustand === 'an' ? '#e8c060' : '#3a3a44'); line(g, Math.round(bx) + 4, Math.round(by) - 1, Math.round(bx) + 10, Math.round(by) + 2, '#3a2a20');
  if (o.zustand === 'an') { const [fx, fy] = P(.5, .55, 20); px(g, fx - 3, fy + 1, '#5ab0ff'); px(g, fx + 2, fy + 1, '#5ab0ff'); }
}

function brotofen(g, P, o) {
  const an = o.zustand === 'an';
  baue(g, P, [
    { box: [.05, .05, 0, .9, .85, 46], farbe: '#9a9ea8', oben: '#7a7e88' },
    { box: [.4, .3, 46, .2, .2, 26], farbe: '#5a5c66', oben: '#3a3a44' },
  ], o.r, 1, 1);
  const Fz = (u, z) => P(.95, u, z);
  for (const z0 of [6, 22]) { poly(g, viereck(Fz, .15, z0, .8, z0 + 12), '#2a2a32'); poly(g, viereck(Fz, .22, z0 + 3, .72, z0 + 10), an ? '#f0a040' : '#3a3a44'); if (an) L(g, Fz(.25, z0 + 5), Fz(.68, z0 + 5), '#ffd27a'); }
  const [dx, dy] = Fz(.5, 40); rect(g, dx - 3, dy, 6, 2, '#2a2a32'); px(g, dx - 2, dy, an ? '#ff5a3a' : '#3a5a3a'); px(g, dx + 1, dy, '#9fe0c8');
}

function arbeitstisch(g, P, o) {
  const v = o.variante;
  baue(g, P, [
    { box: [.08, .1, 0, .06, .06, 18], farbe: '#8a8e98' }, { box: [.86, .1, 0, .06, .06, 18], farbe: '#8a8e98' },
    { box: [.08, .78, 0, .06, .06, 18], farbe: '#8a8e98' }, { box: [.86, .78, 0, .06, .06, 18], farbe: '#8a8e98' },
    { box: [.08, .1, 4, .84, .74, 2], farbe: '#6a6e78', oben: '#7a7e88' },
    { box: [.04, .06, 18, .92, .84, 3], farbe: v === 1 ? '#c8a878' : '#c8ccd4', oben: v === 1 ? '#e0c498' : '#e0e4ea' },
  ], o.r, 1, 1);
  if (v === 0) { const [x, y] = P(.5, .5, 21); ellipse(g, x, y - 1, 5, 2.5, '#f2e8d0'); ellipse(g, x - 1, y - 2, 3, 1.5, '#fbf4e4'); for (const d of [-7, 6]) px(g, x + d, y, '#f6f0e4'); }
  else if (v === 1) { const [x, y] = P(.5, .45, 21); rect(g, x - 6, y - 2, 4, 2, '#e8a850'); rect(g, x - 1, y - 2, 4, 2, '#e8a850'); rect(g, x + 4, y - 2, 4, 2, '#d89840'); rect(g, x - 3, y - 6, 3, 3, '#5a3420'); }
  // Unten: Schüsseln
  const [bx, by] = P(.5, .5, 6); rect(g, bx - 4, by - 3, 8, 3, '#d8dce4');
}

function spuele(g, P, o) {
  baue(g, P, [
    { box: [.05, .1, 0, .9, .8, 20], farbe: '#c8ccd4', oben: '#a8acb6' },
    { box: [.2, .25, 16, .6, .5, 4], farbe: '#8a8e98', oben: '#5a6a78', ohneDeckel: false },
  ], o.r, 1, 1);
  const [x, y] = P(.5, .2, 20); rect(g, x, y - 10, 1, 10, '#d8dce4'); rect(g, x, y - 10, 4, 1, '#d8dce4');
  const [tx, ty] = P(.75, .7, 20); for (let i = 0; i < 3; i++) rect(g, tx - 3, ty - 2 - i * 2, 6, 2, i % 2 ? '#f2ecd8' : '#e8e0d0');
}

// ---------------------------------------------------------------- Tische, Stühle, Sessel
const TISCH_ZUSTAENDE = ['leer', 'kaffee', 'kuchen', 'fruehstueck', 'laptop', 'buch', 'kerze', 'schach', 'tee', 'geschirr', 'suppe'];
function rundtisch(g, P, o) {
  const z = o.zustand;
  baue(g, P, [
    { zyl: [.5, .5, 0, .22, 2], farbe: H.tief }, { zyl: [.5, .5, 2, .05, 12], farbe: H.dunkel },
    { zyl: [.5, .5, 14, .42, 2], farbe: H.warm, oben: '#7a4a2c' },
  ], 0, 1, 1);
  const [x, y] = P(.5, .5, 16);
  ellipse(g, x, y, 9, 4.3, '#6e4026'); ellipse(g, x, y - .5, 8, 3.6, '#82502e');
  const tasse = (dx, dy, f = '#5a3420') => { rect(g, x + dx - 1, y + dy - 3, 3, 3, '#f2ecd8'); px(g, x + dx + 2, y + dy - 2, '#f2ecd8'); rect(g, x + dx - 1, y + dy - 3, 3, 1, f); px(g, x + dx - 2, y + dy, '#e0d8c8'); px(g, x + dx + 2, y + dy, '#e0d8c8'); };
  if (z === 'kaffee') { tasse(-3, 0); tasse(3, 1, '#c89a6a'); }
  if (z === 'tee') { rect(g, x - 2, y - 5, 5, 5, '#f2ecd8'); px(g, x + 3, y - 4, '#f2ecd8'); px(g, x - 1, y - 6, '#f2ecd8'); tasse(4, 1, '#c87a3a'); }
  if (z === 'kuchen') { tasse(-4, 0); ellipse(g, x + 3, y + 1, 3, 1.4, '#f2f0ea'); rect(g, x + 2, y - 2, 3, 2, '#e8c890'); px(g, x + 3, y - 3, '#c8383c'); }
  if (z === 'fruehstueck') { ellipse(g, x - 2, y, 4, 1.8, '#f2f0ea'); rect(g, x - 4, y - 2, 3, 2, '#e8a850'); px(g, x - 1, y - 1, '#f0d040'); px(g, x, y - 1, '#f6f0e4'); tasse(4, 0); rect(g, x + 1, y - 4, 1, 3, '#f0a040'); }
  if (z === 'laptop') { rect(g, x - 4, y - 1, 8, 2, '#9da3b0'); rect(g, x - 3, y - 7, 6, 6, '#3a3e4a'); rect(g, x - 2, y - 6, 4, 4, '#8fd4ff'); tasse(5, 1); }
  if (z === 'buch') { rect(g, x - 4, y - 1, 6, 3, '#f2ecd8'); px(g, x - 1, y - 1, '#c8b898'); rect(g, x - 4, y + 1, 6, 1, '#7a3a2a'); tasse(4, 0, '#c87a3a'); }
  if (z === 'kerze' || z === 'kaffee' && o.variante === 1) { rect(g, x, y - 5, 1, 4, '#f6f0e4'); px(g, x, y - 6, '#ffd27a'); px(g, x, y - 7, '#ff9a3a'); }
  if (z === 'schach') { for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) if ((i + k) % 2) px(g, x - 3 + i * 2 - k, y - 1 + k - i * .5, '#f2ecd8'); px(g, x - 2, y - 3, '#22202c'); px(g, x + 2, y - 2, '#f2f0ea'); px(g, x + 1, y - 4, '#22202c'); }
  if (z === 'suppe') { ellipse(g, x - 3, y, 3.4, 1.6, '#f2f0ea'); ellipse(g, x - 3, y - .5, 2.4, 1, '#a0602a'); ellipse(g, x + 3, y + 1, 3.4, 1.6, '#f2f0ea'); ellipse(g, x + 3, y + .5, 2.4, 1, '#a0602a'); rect(g, x - 1, y - 3, 3, 2, '#c89a5a'); }
  if (z === 'geschirr') { ellipse(g, x - 2, y, 3, 1.4, '#f2f0ea'); tasse(3, 0, '#e0d0b8'); px(g, x - 3, y - 1, '#c8b898'); }
}

function stuhl(g, P, o) {
  const dunkel = o.variante === 1;
  const holz = dunkel ? H.dunkel : H.warm, sitz = dunkel ? '#7a2a2a' : H.hell;
  baue(g, P, [
    { box: [.26, .26, 0, .06, .06, 8], farbe: holz }, { box: [.68, .26, 0, .06, .06, 8], farbe: holz },
    { box: [.26, .68, 0, .06, .06, 8], farbe: holz }, { box: [.68, .68, 0, .06, .06, 8], farbe: holz },
    { box: [.24, .24, 8, .52, .52, 2], farbe: sitz },
    { box: [.24, .22, 10, .06, .06, 14], farbe: holz }, { box: [.7, .22, 10, .06, .06, 14], farbe: holz },
    { box: [.24, .22, 20, .52, .06, 4], farbe: holz },
  ], o.r, 1, 1);
}

function sessel(g, P, o) {
  const c = ['#8a2a2e', '#2f5a3a', '#7a4a2a', '#2f4a6a'][o.variante];
  baue(g, P, [
    { box: [.12, .15, 0, .76, .75, 7], farbe: shade(c, -.2) },
    { box: [.12, .1, 7, .76, .22, 18], farbe: c },
    { box: [.1, .3, 7, .16, .6, 7], farbe: c }, { box: [.74, .3, 7, .16, .6, 7], farbe: c },
    { box: [.26, .32, 7, .48, .52, 2], farbe: shade(c, .15) },
    { box: [.14, .86, 0, .05, .05, 2], farbe: H.tief }, { box: [.81, .86, 0, .05, .05, 2], farbe: H.tief },
  ], o.r, 1, 1);
}

function chesterfield(g, P, o) {
  const c = ['#5a2a1e', '#2f4a3a'][o.variante];
  baue(g, P, [
    { box: [.05, .15, 0, 1.9, .75, 7], farbe: shade(c, -.2) },
    { box: [.05, .1, 7, 1.9, .22, 14], farbe: c, muster: 'bretter' },
    { box: [.02, .25, 7, .22, .65, 9], farbe: c }, { box: [1.76, .25, 7, .22, .65, 9], farbe: c },
    { box: [.28, .33, 7, .7, .52, 2], farbe: shade(c, .12) }, { box: [1.02, .33, 7, .7, .52, 2], farbe: shade(c, .12) },
    { box: [.35, .3, 9, .3, .18, 6], farbe: '#d8a845' },
  ], o.r, 2, 1);
}

function couchtisch(g, P, o) {
  baue(g, P, [
    { box: [.1, .2, 0, .06, .06, 8], farbe: H.tief }, { box: [1.84, .2, 0, .06, .06, 8], farbe: H.tief },
    { box: [.1, .74, 0, .06, .06, 8], farbe: H.tief }, { box: [1.84, .74, 0, .06, .06, 8], farbe: H.tief },
    { box: [.06, .16, 8, 1.88, .68, 3], farbe: H.warm, oben: '#82502e' },
    { box: [.2, .3, 2, 1.6, .4, 1], farbe: H.dunkel },
  ], o.r, 2, 1);
  const [x, y] = P(.6, .5, 11); rect(g, x - 4, y - 2, 7, 2, '#3a5a8a'); rect(g, x - 3, y - 4, 6, 2, '#c8383c');
  const [tx, ty] = P(1.4, .5, 11); rect(g, tx - 1, ty - 3, 3, 3, '#f2ecd8'); rect(g, tx - 1, ty - 3, 3, 1, '#c87a3a');
}

// ---------------------------------------------------------------- Kamin, Bücher, Pflanzen, Licht
function kamin(g, P, o) {
  const an = o.zustand !== 'kalt', glut = o.zustand === 'glut';
  // Kaminblock vor der linken Wand (Front nach +x), mit Schornstein bis unter die Decke
  baue(g, P, [
    { box: [0, .05, 0, .8, 1.9, 4], farbe: '#6a6460', oben: '#8a8478' },
    { box: [0, .2, 0, .6, 1.6, 38], farbe: '#8a3a2a', muster: 'stein' },
    { box: [0, .35, 44, .45, 1.3, WANDH - 48], farbe: '#7a3428', muster: 'stein' },
    { box: [0, .1, 38, .74, 1.8, 4], farbe: H.dunkel, oben: H.hell },
  ], 0, 1, 2);
  const Fz = (u, z) => P(.6, u, z);
  poly(g, [Fz(.55, 4), Fz(1.45, 4), Fz(1.45, 26), Fz(1, 32), Fz(.55, 26)], '#1a0e0a');
  // Holzscheite und Flammen (4 Bilder)
  const [hx, hy] = P(.45, 1, 4);
  rect(g, hx - 7, hy - 2, 14, 3, '#5a3420'); rect(g, hx - 5, hy - 4, 10, 2, '#6b4122');
  if (an) {
    const f = o.frame || 0, hoch = glut ? 3 : 12;
    const fl = [[-5, .8], [-2, 1], [1, .9], [4, .7], [-3, .55], [2, .6]];
    fl.forEach(([dx, k], i) => {
      const h = Math.max(1, Math.round(hoch * k * (0.75 + .25 * Math.sin(f * 1.7 + i * 2.1))));
      for (let j = 0; j < h; j++) { const c = j < h * .4 ? '#ffd27a' : j < h * .75 ? '#ff9a3a' : '#e0502a'; px(g, hx + dx + (j > h * .6 && (f + i) % 2 ? 1 : 0), hy - 4 - j, c); }
    });
    for (let i = 0; i < 6; i++) px(g, hx - 6 + i * 2.4, hy - 2, i % 2 ? '#ff6a2a' : '#ffb04a');
  }
  // Kaminsims: Uhr, zwei Kerzen, ein Foto, eine kleine Pflanze
  const S = (u) => P(.4, u, 42);
  { const [x, y] = S(1); rect(g, x - 3, y - 8, 6, 8, H.tief); ellipse(g, x, y - 5, 2.4, 2.4, '#f2ecd8'); px(g, x, y - 6, '#22202c'); }
  for (const u of [.45, 1.55]) { const [x, y] = S(u); rect(g, x, y - 6, 1, 6, '#f6f0e4'); px(g, x, y - 7, '#ffd27a'); }
  { const [x, y] = S(.7); rect(g, x - 2, y - 5, 4, 5, MESSING_D); rect(g, x - 1, y - 4, 2, 3, '#8ab0c8'); }
  { const [x, y] = S(1.35); rect(g, x - 2, y - 3, 4, 3, '#a0522d'); for (const [dx, dy] of [[-2, -5], [0, -6], [2, -5], [-1, -7], [1, -4]]) px(g, x + dx, y + dy, BLATT[2 + (dx & 1)]); }
  // Kaminbesteck
  { const [x, y] = P(.7, 1.85, 4); rect(g, x, y - 14, 1, 14, '#2a2a32'); px(g, x - 1, y - 14, '#2a2a32'); px(g, x + 1, y - 12, '#2a2a32'); }
}

function buecherwand(g, P, o) {
  const r = o.rand, hoch = o.daten?.hoch ?? 76, a = 2;
  const t = [
    { box: [0, 0, 0, a, .45, hoch], farbe: H.dunkel, oben: H.hell },
  ];
  baue(g, P, t, o.r, a, 1);
  const buecher = [];
  const boeden = Math.floor((hoch - 6) / 14);
  for (let k = 0; k < boeden; k++) {
    const z = 4 + k * 14;
    buecher.push({ box: [.04, .42, z, a - .08, .06, 2], farbe: H.hell });
    let x = .08;
    while (x < a - .12) {
      const w = .06 + r() * .06, h = 7 + Math.floor(r() * 5);
      if (r() < .1) { x += w + .05; continue; }
      const c = ['#7a2a2e', '#2f5a3a', '#2f4a6a', '#b8824a', '#5a3a6a', '#c8a050', '#3a3a44', '#8a5a32', '#a83a2a', '#e8dcc0'][Math.floor(r() * 10)];
      buecher.push({ box: [x, .2, z + 2, w, .26, h], farbe: c, oben: shade(c, .3) });
      x += w + .01;
    }
  }
  buecher.push({ box: [-.02, .4, hoch - 3, a + .04, .1, 3], farbe: H.hell });
  baue(g, P, buecher, o.r, a, 1);
  // oben: ein Globus oder eine Pflanze mit herabhängenden Ranken
  const [x, y] = P(...(o.r === 3 ? [.25, .5] : [1.5, .25]), hoch);
  if (o.variante === 1) { ellipse(g, x, y - 5, 4, 4, '#3a7ab8'); px(g, x - 1, y - 6, '#5fae4a'); px(g, x + 1, y - 4, '#5fae4a'); rect(g, x, y - 1, 1, 2, MESSING_D); }
  else { rect(g, x - 3, y - 4, 6, 4, '#a0522d'); for (let i = 0; i < 18; i++) { const dx = -6 + r() * 12, dy = -8 + r() * 20; px(g, x + dx, y + dy, BLATT[1 + Math.floor(r() * 4)]); } }
}

function pflanze(g, P, o) {
  const v = o.variante, r = o.rand;
  const [x, y] = P(.5, .5, 0);
  // Topf
  const topf = ['#a0522d', '#d8d0c0', '#3a5a4a', '#8a3a2a', '#c8a050'][v % 5];
  rect(g, x - 5, y - 9, 10, 9, topf); rect(g, x - 6, y - 10, 12, 2, shade(topf, .2)); rect(g, x + 2, y - 8, 3, 7, shade(topf, -.2));
  rect(g, x - 4, y - 10, 8, 1, '#3a2418');
  if (v === 0) {
    // Monstera: große, eingeschnittene Blätter
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * .38, len = 14 + r() * 14, bx = x + Math.cos(a) * len * .7, by = y - 12 + Math.sin(a) * len;
      line(g, x, y - 10, Math.round(bx), Math.round(by), BLATT[1]);
      ellipse(g, bx, by, 5, 3.5, BLATT[2 + (i % 2)]); px(g, bx - 1, by, BLATT[1]); px(g, bx + 2, by + 1, BLATT[0]); px(g, bx - 2, by - 1, BLATT[4]);
    }
  } else if (v === 1) {
    // Geigenfeige: hoher Stamm, große runde Blätter in Etagen
    rect(g, x, y - 46, 1, 36, '#6b4122');
    for (let i = 0; i < 12; i++) { const yy = y - 18 - i * 3.2, dx = (i % 2 ? 1 : -1) * (3 + r() * 3); ellipse(g, x + dx, yy, 3.4, 2.6, BLATT[1 + (i % 4)]); px(g, x + dx - 1, yy - 1, BLATT[4]); }
  } else if (v === 2) {
    // Kentia-Palme: lange, gebogene Wedel
    for (let i = 0; i < 7; i++) {
      const s = (i - 3) * .45, len = 22 + r() * 10;
      let px0 = x, py0 = y - 10;
      for (let k = 0; k < len; k++) {
        const q = k / len, nx = x + s * k * .9, ny = y - 10 - k * (1.1 - q * 1.2);
        line(g, Math.round(px0), Math.round(py0), Math.round(nx), Math.round(ny), BLATT[2]);
        if (k % 2 === 0 && k > 3) { px(g, nx - 1, ny + 1, BLATT[3]); px(g, nx + 1, ny + 2, BLATT[1]); }
        px0 = nx; py0 = ny;
      }
    }
  } else if (v === 3) {
    // Olivenbäumchen
    rect(g, x, y - 26, 1, 16, '#7a6a50'); line(g, x, y - 20, x - 4, y - 28, '#7a6a50');
    for (let i = 0; i < 40; i++) { const dx = -9 + r() * 18, dy = -38 + r() * 16; px(g, x + dx, y + dy, ['#8aa070', '#a8b888', '#6a8458'][i % 3]); }
  } else {
    // Farn im Korb
    for (let i = 0; i < 14; i++) { const a = -Math.PI + i / 13 * Math.PI, len = 10 + r() * 6; for (let k = 2; k < len; k++) px(g, x + Math.cos(a) * k * 1.2, y - 12 + Math.sin(a) * k * .8 + (k * k) * .04, BLATT[2 + (k % 3 ? 0 : 1)]); }
  }
}

function stehlampe(g, P, o) {
  const [x, y] = P(.5, .5, 0);
  ellipse(g, x, y, 4, 2, H.tief); rect(g, x, y - 40, 1, 40, MESSING_D);
  poly(g, [[x - 6, y - 40], [x + 6, y - 40], [x + 4, y - 48], [x - 4, y - 48]], o.zustand === 'an' ? '#f8d890' : '#c8a868');
  if (o.zustand === 'an') rect(g, x - 5, y - 41, 10, 1, '#fff4c8');
}

function teppich(g, P, o) {
  const [a, b] = o.r & 1 ? [3, 2] : [2, 3];
  const ecke = (x0, y0, x1, y1, c) => poly(g, [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], c);
  ecke(.1, .1, a - .1, b - .1, '#6a1a22'); ecke(.25, .25, a - .25, b - .25, '#8a2a2e'); ecke(.5, .5, a - .5, b - .5, '#a83a3a');
  ecke(.8, .8, a - .8, b - .8, '#d8a845');
  for (let i = 0; i < 8; i++) { const [x, y] = P(.18, .3 + i * (b - .6) / 7); px(g, x, y, '#d8a845'); const [x2, y2] = P(a - .18, .3 + i * (b - .6) / 7); px(g, x2, y2, '#d8a845'); }
}

function bruestung(g, P, o) {
  const d = o.daten || {}, seite = d.seite || 'y', r = o.rand;
  const box = seite === 'x' ? [.1, 0, 0, .26, 1, 14] : [0, .1, 0, 1, .26, 14];
  baue(g, P, [{ box, farbe: H.mittel, oben: H.hell }], 0, 1, 1);
  if (d.blumen) {
    const kasten = seite === 'x' ? [.08, .05, 14, .3, .9, 5] : [.05, .08, 14, .9, .3, 5];
    baue(g, P, [{ box: kasten, farbe: '#5a3420', oben: '#3a2418' }], 0, 1, 1);
    for (let i = 0; i < 22; i++) {
      const u = .1 + r() * .8, [x, y] = seite === 'x' ? P(.23, u, 19) : P(u, .23, 19);
      px(g, x, y - r() * 5, BLATT[1 + Math.floor(r() * 4)]);
      if (i % 3 === 0) px(g, x, y - 4 - r() * 3, ['#e07aa8', '#f0cf3a', '#ffffff', '#e2762e'][i % 4]);
    }
  }
}

function schale(g, P) {
  baue(g, P, [{ zyl: [.5, .5, 0, .16, 18], farbe: H.dunkel, oben: H.warm }], 0, 1, 1);
  const [x, y] = P(.5, .5, 18);
  ellipse(g, x, y - 1, 6, 2.6, MESSING_D); ellipse(g, x, y - 2, 5, 2, MESSING); ellipse(g, x, y - 1.5, 3.5, 1.2, '#7a5a1e');
  px(g, x - 2, y - 2, '#f2f0f5'); px(g, x + 1, y - 2, '#2a2a3a'); px(g, x, y - 1, '#f2f0f5'); px(g, x + 2, y - 1, '#e07aa8');
  // Schildchen
  rect(g, x - 3, y + 5, 6, 3, CREME); px(g, x - 1, y + 6, '#5a3420'); px(g, x + 1, y + 6, '#5a3420');
}

function kreidetafel(g, P, o) {
  const a = 3;
  const Fz = (u, z) => P(u, .04, z);
  poly(g, viereck(Fz, .08, 22, a - .08, 44), H.hell);
  poly(g, viereck(Fz, .16, 24, a - .16, 42), '#1e2a24');
  // Kreideschrift: Überschrift, Zeilen mit Preisen, kleine Zeichnungen (Tasse, Kuchen, Blatt)
  const r = o.rand;
  L(g, Fz(.6, 39), Fz(2.4, 39), '#f2ecd8'); L(g, Fz(.7, 38), Fz(2.3, 38), '#e8e0c8');
  for (let i = 0; i < 4; i++) {
    const z = 34 - i * 2.6;
    for (const [u0, u1] of [[.3, 1.3], [1.7, 2.7]]) { let u = u0; while (u < u1 - .2) { const w = .08 + r() * .22; L(g, Fz(u, z), Fz(Math.min(u1 - .2, u + w), z), i === 0 ? '#f0cf3a' : '#e8e0d0'); u += w + .06; } const [px0, py0] = Fz(u1 - .1, z); px(g, px0, py0, '#f0a0c8'); }
  }
  { const [x, y] = Fz(1.5, 27); rect(g, x - 2, y - 3, 4, 3, '#f2ecd8'); px(g, x + 2, y - 2, '#f2ecd8'); px(g, x - 1, y - 5, '#c8c0b0'); px(g, x, y - 6, '#c8c0b0'); }
  { const [x, y] = Fz(.45, 26.5); poly(g, [[x - 3, y], [x + 3, y], [x, y - 4]], '#f0a0c8'); }
  { const [x, y] = Fz(2.6, 26.5); px(g, x, y - 2, '#8fd062'); px(g, x + 1, y - 3, '#8fd062'); px(g, x - 1, y - 1, '#8fd062'); }
  // Kreideablage
  poly(g, viereck(Fz, .14, 21, a - .14, 23), H.kante);
}

function wctuer(g, P, o) {
  // Eine Tür in der Front der Galerie (die Toilette liegt unter der Galerie), mit Lampe frei/besetzt
  const Fz = (u, z) => P(u, .04, z);
  poly(g, viereck(Fz, .14, 0, .86, 36), H.tief);
  poly(g, viereck(Fz, .2, 0, .8, 33), H.hell);
  for (const [a, b] of [[4, 15], [19, 30]]) { poly(g, viereck(Fz, .28, a, .72, b), H.warm); L(g, Fz(.28, b), Fz(.72, b), H.kante); }
  const [kx, ky] = Fz(.72, 17); px(g, kx, ky, MESSING); px(g, kx - 1, ky, MESSING);
  const [sx, sy] = Fz(.5, 39); rect(g, sx - 3, sy - 2, 7, 4, CREME); px(g, sx - 1, sy, '#5a3420'); px(g, sx + 1, sy, '#5a3420');
  const [lx, ly] = Fz(.9, 30); rect(g, lx - 1, ly - 1, 2, 2, o.zustand === 'besetzt' ? '#ff4a3a' : '#5adc6a');
}

function aufsteller(g, P) {
  // Kreide-Aufsteller (A-Ständer) für die Gasse
  baue(g, P, [{ flaeche: [[.2, .45, 0], [.8, .45, 0], [.8, .5, 26], [.2, .5, 26]], farbe: H.hell }], 0, 1, 1);
  const Fz = (u, z) => P(u, .47 + z * .0015, z);
  poly(g, viereck(Fz, .26, 3, .74, 23), '#1e2a24');
  for (let i = 0; i < 4; i++) L(g, Fz(.32, 19 - i * 4), Fz(.32 + (i % 2 ? .3 : .38), 19 - i * 4), i ? '#e8e0d0' : '#8fd062');
  const [x, y] = Fz(.6, 6); px(g, x, y, '#f0a0c8'); px(g, x + 1, y - 1, '#f0a0c8');
}

function waerme(g, P) {
  // kleine Heizkörperbank unter dem Fenster (nur Holzverkleidung mit Lamellen)
  baue(g, P, [{ box: [.05, .1, 0, .3, .8, 12], farbe: H.warm, oben: H.hell }], 0, 1, 1);
}

// ---------------------------------------------------------------- Katalog
export const CAFE_ITEMS = {
  cafewand: {
    name: 'Wand', kategorie: 'Café', beschreibung: 'Dunkle Eiche, unten Kassetten, oben Bretter. 1911 für eine Buchbinderei gebaut, 2031 abgeschliffen, geölt und wieder dunkel geworden. Holz will dunkel sein, sagt Rike.',
    groesse: [1, 1], hoch: WANDH + 4, rand: 4, blockiert: true, versatz: 1000, zustaende: ['tag', 'daemmerung', 'nacht'],
    zeichne: wand,
  },
  galerie: {
    name: 'Die Galerie', kategorie: 'Café', beschreibung: 'Das obere Stockwerk, achtzehn Schritte lang. Oben darf man arbeiten, mit Laptop und KI. Unten nicht. Das ist die einzige Hausregel, die an der Wand steht.',
    groesse: [18, 4], hoch: GAL + 4, rand: 4, blockiert: true, versatz: 600,
    zeichne: galerie,
  },
  treppenstufe: {
    name: 'Treppe', kategorie: 'Café', beschreibung: 'Vierzehn Stufen, die dritte knarzt. Stammgäste treten über sie hinweg, wenn oben jemand schreibt.',
    groesse: [1, 1], hoch: GAL + 24, rand: 4, blockiert: true,
    zeichne: stufe,
  },
  galeriegelaender: {
    name: 'Geländer der Galerie', kategorie: 'Café', beschreibung: 'Gedrechselte Stäbe, ein Handlauf, auf dem man die Tasse abstellen kann (und nicht soll). Der Efeu darauf ist älter als das Café.',
    groesse: [1, 1], hoch: GAL + 18, rand: 4, blockiert: false, versatz: -.45,
    zeichne: gelaender,
  },
  theke: {
    name: 'Theke', kategorie: 'Café', beschreibung: 'Die Theke: unten Eiche, oben ein Marmor, den Rike bei einem Abriss in Weimar gerettet hat. Wer hier bestellt, redet mit einem Menschen.', varianten: 6,
    groesse: [1, 1], hoch: 44, rand: 4, blockiert: true, drehbar: true,
    zeichne: theke,
  },
  rueckbuffet: {
    name: 'Rückbuffet', kategorie: 'Café', beschreibung: 'Hinter der Theke: Siebträger, Mühle, Tassen, Sirup, Brot.', varianten: 4,
    groesse: [1, 1], hoch: 40, rand: 4, blockiert: true,
    zeichne: buffet,
  },
  cafeherd: {
    name: 'Herd', kategorie: 'Café', beschreibung: 'Sechs Flammen, Induktion, und ein Topf Linsensuppe, der seit 2031 nie ganz leer war. Mateo sagt, das sei eine Tradition. Rike sagt, das sei Hygiene-mäßig ein Gespräch wert.',
    groesse: [2, 1], hoch: 36, rand: 4, blockiert: true, zustaende: ['aus', 'an'],
    licht: (z) => z === 'an' ? [{ gx: 1, gy: .5, z: 20, r: 24, farbe: '255,170,90', staerke: .4 }] : [],
    zeichne: herd,
  },
  brotofen: {
    name: 'Backofen', kategorie: 'Café', beschreibung: 'Zwei Etagen, Stein auf dem Boden. Um fünf Uhr kommt das erste Brot heraus, um sechs der Butterkuchen.',
    groesse: [1, 1], hoch: 76, rand: 4, blockiert: true, drehbar: true, zustaende: ['aus', 'an'],
    licht: (z) => z === 'an' ? [{ gx: 1, gy: .5, z: 18, r: 30, farbe: '255,150,60', staerke: .55 }] : [],
    zeichne: brotofen,
  },
  arbeitstisch: {
    name: 'Arbeitstisch', kategorie: 'Café', beschreibung: 'Edelstahl. Hier wird Teig geknetet, Kuchen geschnitten und gestritten, wie viel Zucker in eine Zimtschnecke gehört.', varianten: 2,
    groesse: [1, 1], hoch: 32, rand: 4, blockiert: true, drehbar: true,
    zeichne: arbeitstisch,
  },
  spuele: {
    name: 'Spüle', kategorie: 'Café', beschreibung: 'Die Spülmaschine daneben ist ein Roboterarm namens Klaus. Er spült, er sortiert, er hört Radio. Er redet nicht. Das hat Rike so bestellt.',
    groesse: [1, 1], hoch: 34, rand: 4, blockiert: true, drehbar: true,
    zeichne: spuele,
  },
  rundtisch: {
    name: 'Bistrotisch', kategorie: 'Café', beschreibung: 'Rund, aus dunklem Holz, ein bisschen wackelig. Unter jedem klebt ein gefalteter Bierdeckel. Jeder Tisch hat eine Nummer, keiner eine Bestell-Säule.', varianten: 2,
    groesse: [1, 1], hoch: 30, rand: 4, blockiert: true, zustaende: TISCH_ZUSTAENDE,
    licht: (z) => z === 'kerze' ? [{ gx: .5, gy: .5, z: 22, r: 18, farbe: '255,200,120', staerke: .55, flacker: true }] : [],
    zeichne: rundtisch,
  },
  bistrostuhl: {
    name: 'Bugholzstuhl', kategorie: 'Café', beschreibung: 'Wiener Kaffeehausstuhl, gebogen über Dampf. Rike hat 40 Stück auf einer Auktion ersteigert, gegen ein Möbelhaus-Bot, das nur 39 wollte.', varianten: 2,
    groesse: [1, 1], hoch: 28, rand: 4, blockiert: false, drehbar: true, versatz: .6,
    zeichne: stuhl,
  },
  ohrensessel: {
    name: 'Ohrensessel', kategorie: 'Café', beschreibung: 'Samt, abgewetzt an genau den Stellen, wo Menschen sich festhalten, wenn ein Buch spannend wird.', varianten: 4,
    groesse: [1, 1], hoch: 30, rand: 4, blockiert: false, drehbar: true, versatz: .55,
    zeichne: sessel,
  },
  chesterfield: {
    name: 'Chesterfield-Sofa', kategorie: 'Café', beschreibung: 'Leder, Knöpfe, ein Kissen in Senfgelb. Hier wird nicht gearbeitet, auch nicht oben.', varianten: 2,
    groesse: [2, 1], hoch: 28, rand: 4, blockiert: false, drehbar: true, versatz: .5,
    zeichne: chesterfield,
  },
  couchtisch: {
    name: 'Couchtisch', kategorie: 'Café', beschreibung: 'Darauf: ein Bildband über Moose, eine Tasse, ein Kreuzworträtsel aus Papier, halb gelöst. 14 waagerecht: „Ort, der nie schließt (10)“.',
    groesse: [2, 1], hoch: 20, rand: 4, blockiert: true, drehbar: true,
    zeichne: couchtisch,
  },
  kamin: {
    name: 'Kamin', kategorie: 'Café', beschreibung: 'Ein echter Kamin, Buche aus dem Stadtwald. Er brennt von Oktober bis April und in jeder Augustnacht, in der jemand darum bittet. Die Uhr auf dem Sims geht zwölf Minuten vor, seit 2031. Niemand stellt sie.',
    groesse: [1, 2], hoch: WANDH + 4, rand: 6, blockiert: true, zustaende: ['an', 'glut', 'kalt'], bilder: { an: 4, glut: 2 },
    licht: (z) => z === 'kalt' ? [] : [{ gx: 1.2, gy: 1, z: 12, r: z === 'glut' ? 34 : 64, farbe: '255,140,60', staerke: z === 'glut' ? .5 : .9, flacker: true }],
    zeichne: kamin,
  },
  buecherwand: {
    name: 'Bücherwand', kategorie: 'Café', beschreibung: 'Bücher zum Leihen, ohne Ausweis und ohne Frist. Wer eins mitnimmt, stellt eins zurück. Ganz oben: die Bücher, die Prof. Wendt in 61 Jahren nicht zu Ende gelesen hat. Er sagt, die seien für später.', varianten: 2,
    groesse: [2, 1], hoch: 90, rand: 4, blockiert: true, drehbar: true,
    zeichne: buecherwand,
  },
  kuebelpflanze: {
    name: 'Kübelpflanze', kategorie: 'Café', beschreibung: 'Eine der 64 Pflanzen im Immergrün. Jede hat einen Namen und einen Paten unter den Stammgästen. Gegossen werden sie trotzdem von Jola.', varianten: 5,
    groesse: [1, 1], hoch: 56, rand: 8, blockiert: true,
    zeichne: pflanze,
  },
  stehlampe: {
    name: 'Stehlampe', kategorie: 'Café', beschreibung: 'Messing und ein Schirm aus Pergament. Warmes Licht, 2200 Kelvin, mit Absicht zu schwach zum Arbeiten.',
    groesse: [1, 1], hoch: 52, rand: 6, blockiert: true, zustaende: ['an', 'aus'],
    licht: (z) => z === 'an' ? [{ gx: .5, gy: .5, z: 44, r: 40, farbe: '255,200,120', staerke: .75 }] : [],
    zeichne: stehlampe,
  },
  teppich: {
    name: 'Teppich', kategorie: 'Café', beschreibung: 'Ein Perser vom Flohmarkt, mit einem Brandloch aus dem Winter 2036, über das die Katze sich immer genau legt.', drehbar: true,
    groesse: [2, 3], hoch: 2, rand: 2, blockiert: false, flach: true,
    zeichne: teppich,
  },
  bruestung: {
    name: 'Brüstung', kategorie: 'Café', beschreibung: 'Die Brüstung unter den großen Schaufenstern zur Gasse, mit Blumenkästen.',
    groesse: [1, 1], hoch: 26, rand: 4, blockiert: true,
    zeichne: bruestung,
  },
  stilleschale: {
    name: 'Die Stille Schale', kategorie: 'Café', beschreibung: 'Eine Messingschale am Eingang. Wer unten sitzen will, legt seinen Knopf hinein: das Ohrstück, mit dem die eigene KI spricht. Oben darf man ihn behalten. Auf dem Schildchen steht: „Hier redet nur, wer einen Mund hat.“',
    groesse: [1, 1], hoch: 26, rand: 6, blockiert: true,
    zeichne: schale,
  },
  kreidetafel: {
    name: 'Kreidetafel', kategorie: 'Café', beschreibung: 'Heute: Linsensuppe (seit 2031) · Butterkuchen · Zimtschnecke nach Streit · Kaffee „Schicht“ (doppelt, schwarz, für die Nacht) · Tee „Immergrün“. Ganz unten, klein: „Preise werden nicht verhandelt. Auch nicht von Ihrer KI.“',
    groesse: [3, 1], hoch: 48, rand: 2, blockiert: false, versatz: .4,
    zeichne: kreidetafel,
  },
  wctuer: {
    name: 'Toilette', kategorie: 'Café', beschreibung: 'Die einzige Toilette des Hauses, unter der Galerie. Auf der Tür ein Schild: „Bitte nicht länger als ein Kapitel“. Prof. Wendt hält sich nicht daran.',
    groesse: [1, 1], hoch: 44, rand: 2, blockiert: true, zustaende: ['frei', 'besetzt'],
    zeichne: wctuer,
  },
  aufsteller: {
    name: 'Aufsteller', kategorie: 'Café', beschreibung: 'Café Immergrün · geöffnet: immer · Heute: Butterkuchen. Mit Kreide darunter, in einer anderen Schrift: „Auch nachts. Gerade nachts.“',
    groesse: [1, 1], hoch: 30, rand: 4, blockiert: true,
    zeichne: aufsteller,
  },
  heizbank: {
    name: 'Fensterbank', kategorie: 'Café', beschreibung: 'Warm im Winter. Die Katze weiß das.',
    groesse: [1, 1], hoch: 16, rand: 4, blockiert: true,
    zeichne: waerme,
  },
};

// Möbel auf der Galerie: dasselbe Item, GAL Pixel höher. oben('rundtisch') -> 'rundtisch@oben'.
export function oben(name) {
  const k = name + '@oben';
  if (!CAFE_ITEMS[k]) {
    const b = CAFE_ITEMS[name];
    CAFE_ITEMS[k] = {
      ...b, hoch: b.hoch + GAL, blockiert: false,
      zeichne: (g, P, o) => b.zeichne(g, (x, y, z = 0) => P(x, y, z + GAL), o),
      ...(b.licht ? { licht: (z) => b.licht(z).map(l => ({ ...l, z: l.z + GAL })) } : {}),
    };
  }
  return k;
}
