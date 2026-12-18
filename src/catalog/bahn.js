// Die Holzlandbahn (Linie H2, Jena-Paradies – Lindmoor Süd – Moorbach) und ihr Halt Lindmoor Süd.
//
// Die Bahn ist ein fahrerloser Akku-Triebwagen aus drei Wagenteilen (Art 'bahn'). Jeder Teil ist eine
// eigene Figur, zwei Kacheln lang, damit die Tiefensortierung im Iso-Raster stimmt (siehe world/bahn.js).
//   aussehen.teil: 'kopfW' (Führerstand-Ende Richtung Jena, -x), 'mitte' (mit Stromabnehmer), 'kopfO' (Richtung Moorbach, +x)
//   Gezeichnet wird immer dieselbe Ansicht (art.fest): Die Bahn fährt nur entlang x, vor und zurück.
// Posen: fahren (Fahrgäste in den Fenstern), halten (Türen öffnen sich, Bügel hoch), schliessen,
//        leerfahrt (ohne Licht, ohne Fahrgäste: die Betriebsfahrt in der Nacht, die nicht im Fahrplan steht).
//
// Items: Wartehalle mit Gründach, Abfahrtsanzeige (liest den Fahrplan), Haltestellenschild, Lademast
// (Ladebügel über dem Gleis) und der Steg über den Lindbach.

import { canvas, px, rect, line, poly, shade } from '../engine/pixel.js';
import { baue } from '../engine/formen.js';
import { P as F } from './farben.js';
import { H2 } from '../world/bahn-fahrplan.js';

const CREME = '#efe4c4', GRUEN = '#2e5a46', GRUEN_H = '#3f7a5c', GLAS = '#24364a', GLAS_H = '#5d7f9e';
const DACH = '#62666f', MOOS = F.moos;
const AMBER = '#ffb347';
const stufe = (k, n) => Math.round(Math.max(0, Math.min(1, k)) * n) / n;

// ------------------------------------------------------------------ Triebwagen
// pose = { tuer: 0..1, buegel: 0..1, leute: bool, licht: bool }
export function bahnBild(look, pose) {
  const cv = canvas(64, 86), g = cv.g;
  const ax = 32, ay = 70;
  // Gitter relativ zur Wagenmitte -> Pixel; Wagenteil reicht von x -1..1, y -.42..+.42
  const PF = (gx, gy, z) => [ax + (gx - gy) * 16, ay + (gx + gy) * 8 - z];
  const P = (x, y, z) => PF(x - 1, y - .42, z);
  const teil = look.teil || 'mitte';
  const cabO = teil === 'kopfO';
  const x1 = cabO ? 2 : 1.95;              // vorderes Ende (+x)
  const x0 = .05;

  // Schatten (Licht von links oben)
  g.globalAlpha = 1;
  poly(g, [P(x0 + .2, .3, 0), P(x1 + .25, .3, 0), P(x1 + .25, 1.12, 0), P(x0 + .2, 1.12, 0)], 'rgba(8,10,34,0.26)');

  const teile = [
    // Drehgestelle mit Rädern
    { box: [.2, .14, 1, .55, .56, 6], farbe: '#2a2b33' },
    { box: [1.25, .14, 1, .55, .56, 6], farbe: '#2a2b33' },
    // Schürze, Wagenkasten, Fensterband, Dach, Moos
    { box: [x0, 0, 6, x1 - x0, .84, 8], farbe: GRUEN, oben: GRUEN_H },
    { box: [x0, 0, 14, x1 - x0, .84, 22], farbe: CREME },
    { box: [x0 + .03, .04, 36, x1 - x0 - .06, .76, 2], farbe: DACH },
    { box: [x0 + .07, .08, 38, x1 - x0 - .14, .68, 3], farbe: MOOS[2], oben: MOOS[3] },
  ];
  // Faltenbalg zum Nachbarwagen
  if (!cabO) teile.push({ box: [1.95, .1, 8, .05, .64, 27], farbe: '#30313a' });
  baue(g, P, teile, 0, 2, .84);

  // Seitenfenster auf der Längsseite (y = .84, dem Betrachter zugewandt)
  const Y = .84;
  const fenster = teil === 'mitte' ? [[.12, .72], [1.28, 1.88]] : cabO ? [[.15, .62], [.72, 1.3], [1.4, 1.78]] : [[.22, .8], [.9, 1.48], [1.58, 1.88]];
  for (const [a, b] of fenster) {
    poly(g, [P(a, Y, 19), P(b, Y, 19), P(b, Y, 32), P(a, Y, 32)], GLAS);
    // Spiegelung
    const [rx, ry] = P(a + .08, Y, 30); line(g, Math.round(rx), Math.round(ry), Math.round(rx) + 3, Math.round(ry) - 2, GLAS_H);
    // Fahrgäste: Köpfe hinter der Scheibe
    if (pose.leute) {
      const n = teil === 'mitte' ? 1 : 2;
      for (let i = 0; i < n; i++) {
        const u = a + (b - a) * (.3 + i * .4);
        const [hx, hy] = P(u, Y, 25);
        const farbe = ['#3a2418', '#d8b088', '#8a5a3a', '#e0c068', '#5a3a2a'][(Math.floor(u * 7) + teil.length) % 5];
        rect(g, Math.round(hx) - 1, Math.round(hy) - 2, 3, 3, farbe);
        rect(g, Math.round(hx) - 2, Math.round(hy) + 1, 5, 3, ['#2f5fb3', '#8f2830', '#3f8f3e', '#5d6278'][(Math.floor(u * 5) + teil.length) % 4]);
      }
    }
  }
  // Türen: auf dem Mittelteil eine Doppeltür, an den Köpfen eine Einzeltür
  const tueren = teil === 'mitte' ? [[.8, 1.2]] : cabO ? [] : [[.02 + .05, .17]];
  for (const [a, b] of tueren) {
    const off = stufe(pose.tuer || 0, 3) * (b - a) / 2 * .9;
    poly(g, [P(a, Y, 7), P(b, Y, 7), P(b, Y, 34), P(a, Y, 34)], pose.tuer > .2 ? '#6a5236' : GRUEN);   // Innenraum oder Türblatt
    if (pose.tuer > .2) { const m = (a + b) / 2; poly(g, [P(m - .05, Y, 7), P(m + .05, Y, 7), P(m + .05, Y, 30), P(m - .05, Y, 30)], '#ffe2a0'); }
    // Türflügel (schieben nach außen)
    poly(g, [P(a, Y, 8), P((a + b) / 2 - off, Y, 8), P((a + b) / 2 - off, Y, 33), P(a, Y, 33)], GRUEN);
    poly(g, [P((a + b) / 2 + off, Y, 8), P(b, Y, 8), P(b, Y, 33), P((a + b) / 2 + off, Y, 33)], GRUEN);
    poly(g, [P(a + .03, Y, 20), P((a + b) / 2 - off - .02, Y, 20), P((a + b) / 2 - off - .02, Y, 31), P(a + .03, Y, 31)], GLAS);
    poly(g, [P((a + b) / 2 + off + .02, Y, 20), P(b - .03, Y, 20), P(b - .03, Y, 31), P((a + b) / 2 + off + .02, Y, 31)], GLAS);
    // grüne Türlampe, solange offen
    const [lx, ly] = P(b + .02, Y, 34); px(g, Math.round(lx), Math.round(ly), pose.tuer > .2 ? '#7ff7a0' : '#2a4a3a');
  }
  // Zierstreifen und Logo (Blatt) auf der Längsseite
  for (let x = Math.ceil(x0 * 20) / 20; x < x1; x += .05) { const [sx, sy] = P(x, Y, 15); px(g, Math.round(sx), Math.round(sy), '#c9822e'); }
  if (teil !== 'mitte') { const [lx, ly] = P(cabO ? .95 : 1.05, Y, 11); px(g, Math.round(lx), Math.round(ly), '#9ad06a'); px(g, Math.round(lx) + 1, Math.round(ly) - 1, '#9ad06a'); px(g, Math.round(lx) + 1, Math.round(ly), '#cfeaa0'); }

  // Führerstand (ohne Fahrer) an der Stirnseite +x: große Scheibe, Zielanzeige, zwei Lampen
  if (cabO) {
    poly(g, [P(2, .1, 19), P(2, .74, 19), P(2, .74, 33), P(2, .1, 33)], GLAS);
    const [ex, ey] = P(2, .3, 31); line(g, Math.round(ex), Math.round(ey), Math.round(ex) + 3, Math.round(ey) - 2, GLAS_H);
    poly(g, [P(2, .16, 34), P(2, .68, 34), P(2, .68, 36), P(2, .16, 36)], '#1a1a20');
    for (let i = 0; i < 6; i++) { const [dx, dy] = P(2, .2 + i * .08, 35); if (pose.licht !== false) px(g, Math.round(dx), Math.round(dy), AMBER); }
    for (const y of [.18, .66]) { const [hx, hy] = P(2, y, 11); rect(g, Math.round(hx), Math.round(hy) - 1, 2, 2, pose.licht === false ? '#6b6a60' : '#fff4c0'); }
  }
  // Moos: Polster, kleine Blüten
  for (let i = 0; i < 26; i++) {
    const u = x0 + .1 + ((i * 37) % 100) / 100 * (x1 - x0 - .2), v = .12 + ((i * 53) % 100) / 100 * .6;
    const [mx, my] = P(u, v, 41);
    px(g, Math.round(mx), Math.round(my) - (i % 3 === 0 ? 1 : 0), MOOS[i % 4 === 0 ? 4 : i % 2 ? 3 : 1]);
    if (i % 9 === 4) px(g, Math.round(mx), Math.round(my) - 1, i % 2 ? '#f0cf3a' : '#e8a0c0');
  }
  // Stromabnehmer (Ladebügel) auf dem Mittelteil: liegt beim Fahren, steht beim Laden am Halt
  if (teil === 'mitte') {
    const b = stufe(pose.buegel || 0, 4);
    const [fx, fy] = P(1, .42, 41).map(Math.round);
    const kh = 4 + b * 9, top = 6 + b * 14;
    const [kx, ky] = P(1.18 - b * .1, .42, 41 + kh).map(Math.round);
    const [tx, ty] = P(1, .42, 41 + top).map(Math.round);
    line(g, fx, fy, kx, ky, '#8d95ab'); line(g, kx, ky, tx, ty, '#c8d0dc');
    const [q0x, q0y] = P(1, .22, 41 + top).map(Math.round), [q1x, q1y] = P(1, .62, 41 + top).map(Math.round);
    line(g, q0x, q0y, q1x, q1y, '#c8d0dc');
    rect(g, fx - 2, fy - 1, 4, 2, '#3b3d4e');
  }
  return cv;
}

export const BAHN_ANIMS = {
  stehen: () => ({ tuer: 0, buegel: 0, leute: true, key: 'st' }),
  fahren: () => ({ tuer: 0, buegel: 0, leute: true, key: 'fa' }),
  // Türen öffnen sich in drei Stufen (0,6 s), der Ladebügel hebt sich (1,2 s)
  halten: (t) => ({ tuer: stufe(t / .6, 3), buegel: stufe((t - .3) / 1.2, 4), leute: true, key: 'ha' + stufe(t / .6, 3) + stufe((t - .3) / 1.2, 4) }),
  schliessen: (t) => ({ tuer: 1 - stufe(t / .6, 3), buegel: 1 - stufe(t / .8, 4), leute: true, key: 'sc' + stufe(t / .6, 3) + stufe(t / .8, 4) }),
  leerfahrt: () => ({ tuer: 0, buegel: 0, leute: false, licht: false, key: 'le' }),
};

// ------------------------------------------------------------------ Items am Halt
const L = (g, a, b, c) => line(g, Math.round(a[0]), Math.round(a[1]), Math.round(b[0]), Math.round(b[1]), c);

// Abfahrtsanzeige für eine oder mehrere Linien (je Gleis eine), liest die Fahrpläne aus world/bahn-fahrplan.js.
// opt = { halt: 'Lindmoor Süd', kurz: 'H2', zuege: { west: 'bahn7-mitte', ost: 'bahn4-mitte' }, hinweis }
// anzeige(): Daten für die Tafel im Info-Fenster (src/anzeigen.js zeichnet sie wie an einer echten Haltestelle).
export function abfahrtsanzeige(linien, linienName, beschreibung, plaetze = 38, opt = {}) {
  const min = (u) => { const [h, m] = u.split(':').map(Number); return h * 60 + m; };
  const naechste = (t, n) => linien.flatMap(L => L.FAHRTEN.filter(f => !f.leer).map(f => ({ ...f, gleis: L.GLEIS_Y }))).sort((a, b) => a.ab - b.ab).filter(x => x.ab >= t).slice(0, n);
  const gleisNr = Object.fromEntries([...new Set(linien.map(L => L.GLEIS_Y))].map((y, i) => [y, i + 1]));
  return {
    name: 'Abfahrtsanzeige', kategorie: 'Bahn', beschreibung,
    groesse: [1, 1], hoch: 52, rand: 6, blockiert: true, bilder: { standard: 4 }, schatten: [8, 4],
    licht: () => [{ gx: .5, gy: .5, z: 36, r: 12, farbe: '255,180,80', staerke: .45 }],
    infoJetzt: (W, wetter, t) => {
      const alle = linien.flatMap(L => L.FAHRTEN.filter(f => !f.leer)).sort((a, b) => a.ab - b.ab);
      const f = alle.filter(x => x.ab >= t).slice(0, 3);
      if (!f.length) return 'Betriebsruhe. Erste Fahrt um ' + wetter.uhr(alle[0].ab) + ' nach ' + alle[0].ziel + '.';
      const jetzt = min(wetter.uhr(t));
      return linienName + '. ' + f.map(x => {
        const d = (min(wetter.uhr(x.ab)) - jetzt + 1440) % 1440;
        return `${wetter.uhr(x.ab)} nach ${x.ziel}` + (t >= x.an ? ' (steht am Bahnsteig)' : d <= 1 ? ' (fährt ein)' : `, in ${d} min`);
      }).join(' · ') + `. Freie Plätze laut Bestandsfunk: ${plaetze}.`;
    },
    anzeige: (W, wetter, t, uhr) => {
      const jetzt = min(wetter.uhr(t));
      const f = naechste(t, 4);
      const erste = linien.flatMap(L => L.FAHRTEN.filter(x => !x.leer)).sort((a, b) => a.ab - b.ab)[0];
      return {
        art: 'abfahrt', halt: opt.halt || linienName, linie: opt.kurz || '', uhr,
        zeilen: f.map(x => {
          const d = (min(wetter.uhr(x.ab)) - jetzt + 1440) % 1440;
          return {
            linie: opt.kurz || '', ziel: x.ziel, ab: wetter.uhr(x.ab), gleis: linien.length > 1 ? gleisNr[x.gleis] : null,
            min: t >= x.an ? 'steht' : d <= 1 ? 'sofort' : d < 60 ? d + ' min' : '', blinkt: t >= x.an || d <= 1,
            figur: opt.zuege?.[x.richtung] || null,
          };
        }),
        leer: f.length ? null : `Betriebsruhe · erste Fahrt ${wetter.uhr(erste.ab)} nach ${erste.ziel}`,
        laufschrift: `Freie Plätze laut Bestandsfunk: ${plaetze} · ${opt.hinweis || 'Nahverkehr frei seit 2034'} · Bitte nicht über die Gleise laufen, auch wenn die Bahn für Rehe bremst`,
      };
    },
    zeichne: (g, P, o) => {
      baue(g, P, [
        { box: [.3, .35, 0, .4, .3, 4], farbe: F.stein[2] },
        { box: [.44, .45, 4, .12, .1, 26], farbe: '#3b3d4e' },
        { box: [.06, .38, 30, .88, .24, 16], farbe: '#1e1f28' },
        { box: [.02, .34, 46, .96, .32, 2], farbe: GRUEN },
      ], 0, 1, 1);
      // drei Zeilen in Bernstein, laufen langsam
      for (let r = 0; r < 3; r++) for (let i = 0; i < 10; i++) {
        if ((i * 7 + r * 3 + o.frame) % 9 === 0) continue;
        const [x, y] = P(.12 + i * .08, .62, 42 - r * 4); px(g, Math.round(x), Math.round(y), r === 0 ? AMBER : '#e09030');
      }
    },
  };
}

export const BAHN_ITEMS = {
  wartehalle: {
    name: 'Wartehalle Lindmoor Süd', kategorie: 'Bahn',
    beschreibung: 'Gebaut 2036 mit der Holzlandbahn: Lärchenholz, Glas, ein Gründach mit Sedum und eine Bank für sechs. An der Rückwand hängt eine Papierkarte vom Holzland, weil die Dorfschule darauf bestanden hat. Im Winter heizt die Bank mit dem Strom, den die Bahn beim Bremsen zurückgibt.',
    groesse: [3, 1], hoch: 66, rand: 8, blockiert: false, schatten: [26, 8], versatz: .3,
    zeichne: (g, P, o) => {
      baue(g, P, [
        // Rückwand aus Glas mit Holzrahmen (hinten, y = .1)
        { box: [.05, .05, 0, 2.9, .08, 4], farbe: '#8a6a44' },
        { flaeche: [[.1, .13, 4], [2.9, .13, 4], [2.9, .13, 50], [.1, .13, 50]], farbe: '#9fc3cf' },
        // Seitenwand links (x = 0) aus Glas
        { flaeche: [[.08, .13, 4], [.08, .8, 4], [.08, .8, 50], [.08, .13, 50]], farbe: '#b6d6de' },
        // Pfosten
        { box: [.03, .03, 0, .1, .1, 54], farbe: '#7a5432' }, { box: [2.87, .03, 0, .1, .1, 54], farbe: '#7a5432' },
        { box: [.03, .82, 0, .1, .1, 54], farbe: '#7a5432' }, { box: [2.87, .82, 0, .1, .1, 54], farbe: '#7a5432' },
        // Bank (Sitzhöhe 7 wie die Dorfbänke)
        { box: [.3, .2, 0, .1, .3, 6], farbe: '#4b4c66' }, { box: [2.6, .2, 0, .1, .3, 6], farbe: '#4b4c66' },
        { box: [.2, .16, 6, 2.6, .4, 2], farbe: '#b07d44', oben: '#d3a865' },
        // Dach mit Sedum
        { box: [-.05, -.05, 54, 3.1, 1.05, 3], farbe: '#6b4a2c' },
        { box: [0, 0, 57, 3, .95, 3], farbe: F.moos[2], oben: F.moos[3] },
      ], o.r, 3, 1);
      // Sedum-Blüten
      for (let i = 0; i < 22; i++) { const [x, y] = P(.15 + ((i * 41) % 100) / 100 * 2.7, .1 + ((i * 29) % 100) / 100 * .75, 60); px(g, Math.round(x), Math.round(y), i % 5 === 0 ? '#f0cf3a' : i % 7 === 0 ? '#e8a0c0' : F.moos[i % 2 ? 4 : 1]); }
      // Papierkarte an der Rückwand
      const [kx, ky] = P(2.2, .14, 40); rect(g, Math.round(kx) - 6, Math.round(ky), 10, 8, '#efe4c4'); line(g, Math.round(kx) - 5, Math.round(ky) + 5, Math.round(kx) + 2, Math.round(ky) + 2, '#2f86d0'); px(g, Math.round(kx) - 2, Math.round(ky) + 3, '#c43f3a');
      // Glanzlinien im Glas
      for (const gx of [.6, 1.6]) L(g, P(gx, .13, 20), P(gx + .25, .13, 44), '#e4f4f8');
    },
  },
  abfahrtsanzeige: abfahrtsanzeige([H2], 'Holzlandbahn H2', 'Zeigt die nächsten Fahrten der Holzlandbahn. Einen Fahrkartenautomaten gibt es nicht: Der Nahverkehr im Saale-Holzland ist seit 2034 umsonst, bezahlt aus der Abgabe auf Roboterstunden. Dafür zählt Spur jeden, der einsteigt. Anonym, sagt Hain.', 38, { halt: 'Lindmoor Süd', kurz: 'H2', zuege: { west: 'bahn7-mitte', ost: 'bahn4-mitte' }, hinweis: 'Spur zählt mit, anonym' }),
  haltschild: {
    name: 'Haltestelle Lindmoor Süd', kategorie: 'Bahn',
    beschreibung: 'Holzlandbahn H2: Jena-Paradies 31 Minuten, Moorbach 9 Minuten. Das grüne H mit dem Blatt ist seit 2036 das Zeichen für alle fahrerlosen Bahnen in Thüringen. Unten am Mast hat jemand einen Aufkleber geklebt: „Zweite Stimme: Nein“.',
    groesse: [1, 1], hoch: 58, rand: 6, blockiert: true, schatten: [6, 3],
    zeichne: (g, P) => {
      baue(g, P, [{ box: [.45, .45, 0, .1, .1, 50], farbe: '#8d95ab' }], 0, 1, 1);
      const [x, y] = P(.5, .5, 52);
      for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) if (dx * dx + dy * dy <= 36) px(g, x + dx, y + dy, dx * dx + dy * dy > 25 ? '#f0cf3a' : '#2e7a4c');
      // H
      rect(g, x - 3, y - 3, 1, 7, '#fff8e0'); rect(g, x + 2, y - 3, 1, 7, '#fff8e0'); rect(g, x - 2, y, 4, 1, '#fff8e0');
      px(g, x + 3, y - 4, '#9ad06a');
      // Namensschild
      const [nx, ny] = P(.5, .5, 40); rect(g, nx - 8, ny, 16, 5, '#2e5a46'); rect(g, nx - 7, ny + 2, 14, 1, '#efe4c4');
      // Aufkleber
      const [ax, ay] = P(.5, .5, 14); rect(g, ax, ay, 2, 3, '#c43f3a'); px(g, ax, ay + 1, '#fff');
    },
  },
  lademast: {
    name: 'Lademast', kategorie: 'Bahn',
    beschreibung: 'Die Holzlandbahn fährt mit Akkus. An jedem Halt hebt sie für ein paar Sekunden ihren Bügel an diese Schiene und lädt so viel, wie sie bis zum nächsten Halt braucht. Ein Fahrdraht über der ganzen Strecke wäre billiger gewesen. Die Störche waren dagegen.',
    groesse: [1, 1], hoch: 70, rand: 26, blockiert: true, schatten: [6, 3], varianten: 2,
    // Variante 0: Gleis liegt in +y (Gleismitte 1,5 Kacheln weiter), Variante 1: Gleis in -y (Mitte bei -0,5)
    zeichne: (g, P, o) => {
      const gegen = o.variante === 1;
      baue(g, P, [
        { box: [.35, .35, 0, .3, .3, 4], farbe: F.stein[2] },
        { box: [.42, .42, 4, .16, .16, 58], farbe: '#5d6278' },
        // Ausleger über das Gleis
        gegen ? { box: [.44, -.6, 60, .12, 1.1, 3], farbe: '#8d95ab' } : { box: [.44, .4, 60, .12, 1.3, 3], farbe: '#8d95ab' },
        // Ladeschiene quer zum Gleis
        { box: [.2, gegen ? -.55 : 1.45, 56, .6, .1, 3], farbe: '#c8a040' },
      ], 0, 1, 1);
      const [x, y] = P(.5, .45, 50); px(g, x, y, '#7ff7a0');
    },
  },
  bachbruecke: {
    name: 'Steg über den Lindbach', kategorie: 'Bahn', drehbar: true,
    beschreibung: 'Der kürzeste Weg vom Dorf zur Bahn: Eichenbohlen und ein Geländer aus alten Schienen. Gebaut 2036 an einem Wochenende von der halben Dorfschule, deshalb ist eine Bohle grün gestrichen.',
    groesse: [1, 1], hoch: 18, rand: 4, blockiert: false, flach: true, begehbar: true,
    zeichne: (g, P, o) => {
      const gruen = o.variante === 1;
      baue(g, P, [
        { box: [.12, .1, 0, .08, .08, 4], farbe: F.holz[0] }, { box: [.8, .82, 0, .08, .08, 4], farbe: F.holz[0] },
        { box: [.1, 0, 3, .8, 1, 2], farbe: '#9a7044', oben: gruen ? '#6fae48' : '#b98c58' },
        { box: [.1, .1, 5, .05, .05, 9], farbe: '#5d6278' }, { box: [.1, .9, 5, .05, .05, 9], farbe: '#5d6278' },
        { box: [.85, .1, 5, .05, .05, 9], farbe: '#5d6278' }, { box: [.85, .9, 5, .05, .05, 9], farbe: '#5d6278' },
        { box: [.1, 0, 13, .05, 1, 1], farbe: '#8d95ab' }, { box: [.85, 0, 13, .05, 1, 1], farbe: '#8d95ab' },
      ], o.r, 1, 1);
      for (let i = 1; i < 5; i++) L(g, P(.12, i * .2, 5), P(.88, i * .2, 5), '#6b4a2c');
    },
  },
};
