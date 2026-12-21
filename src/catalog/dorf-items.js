// Items des Dorfs Lindmoor: Häuser (Wand, Tür, Dach), Platz, Markt, Garten, Energie,
// Messtechnik und die Einrichtung von Backstube, Reparatur-Café, Lindenhaus und Wohnhäusern.
// Gleicher Stil wie items.js: alles aus 3D-Bausteinen (formen.js) plus Pixel-Details.
// Wird in items.js in den Katalog ITEMS eingemischt.

import { P as F } from './farben.js';
import { px, rect, poly, line, blob, ellipse, shade, mix } from '../engine/pixel.js';
import { baue } from '../engine/formen.js';
import { laubbaum, holzscheibe, lastenrad } from './items.js';

const WANDH = 56; // wie bei der Hütte: Menschen sind etwa 46 hoch, Türen 51
const L = (g, a, b, c) => line(g, Math.round(a[0]), Math.round(a[1]), Math.round(b[0]), Math.round(b[1]), c);
const BALKEN = '#5a3626', BALKEN_H = '#7a4c32';
const LINDE = ['#1d4a24', '#2f6e2c', '#4f9638', '#7cbc46', '#b6dc6a'];
const GLAS = (lit) => lit ? '#ffcf6a' : F.solar[2];
const GLANZ = (lit) => lit ? '#fff1b0' : F.solar[4];

// Bestandsfunk von Lindmoor (Vorrat): was es gerade gibt, nach Uhrzeit im Loop (t in Sekunden, 0 = 5:30 Uhr)
function bestand(t) {
  const brot = t < 37 ? 'Brot: 212 im Ofen' : t < 430 ? `Brot: ${Math.max(14, Math.round(212 - (t - 37) * .52))} von 212 bei Krume & Korn` : 'Brot: 14 übrig, im Gemeinschaftskühlschrank, gratis';
  const eier = t < 82 ? 'Eier: noch im Hühnermobil' : `Eier: ${Math.max(0, 11 - Math.floor((t - 82) / 30))} am Stand`;
  const holz = t < 60 ? 'Holz: Nachtfuhre unterwegs' : 'Holz am Holzhof: 18,4 Raummeter';
  const leih = t > 120 && t < 220 ? 'Leihgeräte: Lastenrad 2 in Reparatur' : 'Leihgeräte: alle da';
  return [brot, eier, holz, leih].join(', ');
}
function spur(t) {
  if (t < 75 || t > 480) return 'Uhla jagt, 2 Rehe am Teich, 1 Mensch ohne Eintrag am Messknoten 0417 (gelöscht 05:31)';
  if (t < 200) return 'Rehe an der Rehwiese, Funke am Hof, Bertha baut';
  return 'Wildschweine in der Suhle, Graf Grau am Teich, Störche über dem Garten';
}

function nasszelle(g, P, o, oeffentlich) {
  const zu = o.zustand === 'besetzt';
  const wand = oeffentlich ? '#7fb8a8' : '#e8d8bc', h = oeffentlich ? 40 : 34;
  const t = [
    { box: [.08, .08, 0, .84, .84, h], farbe: wand, oben: oeffentlich ? F.solar[2] : '#d8c6a6' },
    // Tür vorn (+y), mit Griff
    { box: [.3, .9, 1, .4, .05, h - 8], farbe: zu ? '#8a5a3a' : '#3a2a24', oben: '#6a4a34' },
    { punkt: [.62, .97, h / 2 - 2], farbe: '#e8e0c0' },
    // Lampe über der Tür: grün frei, rot besetzt
    { box: [.44, .94, h - 5, .12, .05, 3], farbe: zu ? '#e04040' : '#40d070' },
    // Lüftungsgitter oben rechts
    { box: [.92, .3, h - 10, .04, .3, 5], farbe: '#9a9a9a' },
  ];
  if (oeffentlich) {
    t.push({ box: [.02, .02, h, .96, .96, 3], farbe: F.solar[1], oben: F.solar[3] });   // Solardach
    t.push({ box: [.92, .55, 18, .05, .3, 12], farbe: '#2a3040', oben: '#2a3040' });     // Diagnose-Display
    t.push({ box: [.93, .6, 26, .04, .1, 2], farbe: '#50e080' });
    t.push({ box: [.92, .1, 30, .05, .35, 6], farbe: '#f0f0f0', oben: '#f0f0f0' });       // Schild WC
  }
  baue(g, P, t, o.r, 1, 1);
}

// ---------------------------------------------------------------- Häuser
// Wand: Holzständer mit Strohlehm, Kalkputz in Erdfarben (daten.farbe), Fensterläden (daten.akzent)
function dorfwand(g, P, o) {
  const d = o.daten || {}, niedrig = o.zustand.startsWith('niedrig'), lit = o.zustand.endsWith('licht');
  const H = niedrig ? 9 : WANDH;
  const putz = d.farbe || '#e8c88a', akzent = d.akzent || '#3f8f5a';
  const xr = d.w || d.o, yr = d.n || d.s || !xr;
  const xa = d.w ? 0 : .3, xb = d.o ? 1 : .7, ya = d.n ? 0 : .3, yb = d.s ? 1 : .7;
  const t = [];
  if (xr) t.push({ box: [xa, .3, 0, xb - xa, .4, H], farbe: putz, oben: niedrig ? BALKEN_H : shade(putz, .2) });
  if (yr) t.push({ box: [.3, ya, 0, .4, yb - ya, H], farbe: putz, oben: niedrig ? BALKEN_H : shade(putz, .2) });
  baue(g, P, t, 0, 1, 1);
  // Sockel aus Feldstein (spritzwassergeschützt)
  if (xr) { poly(g, [P(xa, .7, 0), P(xb, .7, 0), P(xb, .7, 5), P(xa, .7, 5)], F.stein[2]); L(g, P(xa, .7, 5), P(xb, .7, 5), F.stein[1]); }
  if (yr) { poly(g, [P(.7, yb, 0), P(.7, ya, 0), P(.7, ya, 5), P(.7, yb, 5)], F.stein[1]); L(g, P(.7, yb, 5), P(.7, ya, 5), F.stein[0]); }
  // Fachwerk: Schwelle, Rähm, Pfosten, Riegel, Streben
  const zR = H - 2, zM = Math.round(H * .5);
  if (xr) {
    L(g, P(xa, .7, 6), P(xb, .7, 6), BALKEN);
    if (!niedrig) {
      L(g, P(xa, .7, zR), P(xb, .7, zR), BALKEN); L(g, P(xa, .7, zR - 1), P(xb, .7, zR - 1), BALKEN_H);
      L(g, P(.5, .7, 6), P(.5, .7, zR), BALKEN);
      if (!d.fenster) {
        L(g, P(xa, .7, zM), P(xb, .7, zM), BALKEN);
        if (o.rand() < .5) L(g, P(Math.max(xa, .02), .7, 7), P(.48, .7, zM - 1), BALKEN); else L(g, P(.52, .7, 7), P(Math.min(xb, .98), .7, zM - 1), BALKEN);
      }
    }
  }
  if (yr) {
    L(g, P(.7, ya, 6), P(.7, yb, 6), BALKEN);
    if (!niedrig) {
      L(g, P(.7, ya, zR), P(.7, yb, zR), BALKEN); L(g, P(.7, ya, zR - 1), P(.7, yb, zR - 1), BALKEN_H);
      L(g, P(.7, .5, 6), P(.7, .5, zR), BALKEN);
      if (!d.fenster) {
        L(g, P(.7, ya, zM), P(.7, yb, zM), BALKEN);
        if (o.rand() < .5) L(g, P(.7, Math.max(ya, .02), 7), P(.7, .48, zM - 1), BALKEN); else L(g, P(.7, .52, 7), P(.7, Math.min(yb, .98), zM - 1), BALKEN);
      }
    }
  }
  if (!d.fenster || niedrig) return;
  const z0 = 22, z1 = 44;
  if (xr) {
    poly(g, [P(.16, .7, z0 - 2), P(.84, .7, z0 - 2), P(.84, .7, z1 + 2), P(.16, .7, z1 + 2)], BALKEN);
    poly(g, [P(.22, .7, z0), P(.78, .7, z0), P(.78, .7, z1), P(.22, .7, z1)], GLAS(lit));
    poly(g, [P(.26, .7, z1 - 8), P(.4, .7, z1 - 8), P(.4, .7, z1 - 2), P(.26, .7, z1 - 2)], GLANZ(lit));
    L(g, P(.5, .7, z0), P(.5, .7, z1), BALKEN); L(g, P(.22, .7, (z0 + z1) / 2), P(.78, .7, (z0 + z1) / 2), BALKEN);
    // Fensterläden, aufgeklappt
    for (const [a, b] of [[.0, .15], [.85, 1]]) {
      poly(g, [P(a, .74, z0 - 2), P(b, .74, z0 - 2), P(b, .74, z1 + 2), P(a, .74, z1 + 2)], akzent);
      for (let z = z0; z < z1; z += 4) L(g, P(a + .02, .74, z), P(b - .02, .74, z), shade(akzent, -.3));
    }
    // Blumenkasten
    poly(g, [P(.15, .8, z0 - 7), P(.85, .8, z0 - 7), P(.85, .8, z0 - 2), P(.15, .8, z0 - 2)], F.holz[1]);
    for (let i = 0; i < 6; i++) { const [x, y] = P(.2 + i * .12, .8, z0 - 1); px(g, x, y - 1, ['#ff5a7a', '#ffd23f', '#9a6bff', '#ffffff'][(i + (d.farbe || '').length) % 4]); px(g, x, y, F.laub[2]); px(g, x + 1, y, F.laub[3]); }
    if (lit) poly(g, [P(.22, .7, z1 - 3), P(.32, .7, z1 - 3), P(.32, .7, z0 + 3), P(.22, .7, z0 + 3)], shade(akzent, .2));
  }
  if (yr) {
    poly(g, [P(.7, .84, z0 - 2), P(.7, .16, z0 - 2), P(.7, .16, z1 + 2), P(.7, .84, z1 + 2)], BALKEN);
    poly(g, [P(.7, .78, z0), P(.7, .22, z0), P(.7, .22, z1), P(.7, .78, z1)], GLAS(lit));
    poly(g, [P(.7, .74, z1 - 8), P(.7, .6, z1 - 8), P(.7, .6, z1 - 2), P(.7, .74, z1 - 2)], GLANZ(lit));
    L(g, P(.7, .5, z0), P(.7, .5, z1), BALKEN); L(g, P(.7, .78, (z0 + z1) / 2), P(.7, .22, (z0 + z1) / 2), BALKEN);
    for (const [a, b] of [[.0, .15], [.85, 1]]) {
      poly(g, [P(.74, b, z0 - 2), P(.74, a, z0 - 2), P(.74, a, z1 + 2), P(.74, b, z1 + 2)], shade(akzent, -.15));
      for (let z = z0; z < z1; z += 4) L(g, P(.74, b - .02, z), P(.74, a + .02, z), shade(akzent, -.4));
    }
  }
}

function dorftuer(g, P, o) {
  const d = o.daten || {}, niedrig = o.zustand.startsWith('niedrig'), lit = o.zustand.endsWith('licht');
  const H = niedrig ? 9 : WANDH, TH2 = WANDH - 5;
  const putz = d.farbe || '#e8c88a', akzent = d.akzent || '#21909a';
  const t = [];
  if (d.achse === 'x') {
    t.push({ box: [0, .3, 0, .12, .4, H], farbe: BALKEN }, { box: [.88, .3, 0, .12, .4, H], farbe: BALKEN });
    if (!niedrig) t.push({ box: [0, .3, TH2, 1, .4, H - TH2], farbe: putz, oben: shade(putz, .2) }, { box: [0, .29, TH2 - 1, 1, .42, 2], farbe: BALKEN });
    t.push({ box: [.84, .7, 0, .07, .62, niedrig ? 9 : TH2 - 2], farbe: akzent });
    if (!niedrig) t.push({ box: [.91, .85, TH2 - 18, .02, .3, 10], farbe: lit ? '#ffe9a0' : '#bfe8ff' }, { box: [.91, 1.18, 22, .03, .06, 2], farbe: F.gold[3] });
    if (!niedrig && d.haustuer) t.push({ box: [-.05, .7, TH2 + 1, 1.1, .3, 2], farbe: shade(akzent, -.2) }); // Vordach
  } else {
    t.push({ box: [.3, 0, 0, .4, .12, H], farbe: BALKEN }, { box: [.3, .88, 0, .4, .12, H], farbe: BALKEN });
    if (!niedrig) t.push({ box: [.3, 0, TH2, .4, 1, H - TH2], farbe: putz, oben: shade(putz, .2) }, { box: [.29, 0, TH2 - 1, .42, 1, 2], farbe: BALKEN });
    t.push({ box: [.7, .84, 0, .62, .07, niedrig ? 9 : TH2 - 2], farbe: akzent });
    if (!niedrig && d.haustuer) t.push({ box: [.7, -.05, TH2 + 1, .3, 1.1, 2], farbe: shade(akzent, -.2) });
  }
  t.push({ box: [.1, .1, 0, .8, .8, 1], farbe: F.holzHell[1] });
  baue(g, P, t, 0, 1, 1);
}

// Dach für ein Dorfhaus mit Grundfläche A × B. First entlang x, die sichtbare Dachseite zeigt nach +y.
//  deckung: 'ziegel' | 'schiefer' | 'gruen' ; solar: [x0, x1] (Module auf der Vorderseite)
export function dorfdach(o) {
  const { A, B } = o;
  const hh = Math.round(B * 4.6);
  return {
    name: o.name, kategorie: 'Gebäude', beschreibung: o.beschreibung, vorschau: 'licht',
    groesse: [A, B], hoch: WANDH + hh + 50, rand: 16, blockiert: false, zustaende: ['dunkel', 'licht'], istDach: true,
    licht: (z) => z === 'licht' ? [
      { gx: A + .2, gy: B * .5, z: 32, r: 52, farbe: '255,190,90', staerke: .85 },
      { gx: A * .3, gy: B + .2, z: 32, r: 44, farbe: '255,190,90', staerke: .75 },
      { gx: A * .75, gy: B + .2, z: 32, r: 44, farbe: '255,190,90', staerke: .75 },
    ] : [],
    zeichne: (g, P, oo) => zeichneDach(g, P, oo, o, hh),
  };
}
function zeichneDach(g, P, oo, o, hh) {
  const { A, B } = o;
  const z0 = WANDH - 1, ov = .4, mitte = B / 2;
  const lit = oo.zustand === 'licht';
  const zVon = (y) => z0 + (B + ov - y) / (mitte + ov) * hh;
  const Q = (x, y, dz = 1) => P(x, y, zVon(y) + dz);
  const teile = [];
  if (o.schornstein) {
    const [sx, sy] = o.schornstein;
    teile.push({ box: [sx, sy, z0 + 8, .7, .7, hh + 14], farbe: o.schornsteinFarbe || '#a8563a', muster: 'stein', ebene: -5 },
      { box: [sx - .1, sy - .1, z0 + hh + 22, .9, .9, 3], farbe: F.stein[1], ebene: -4 });
  }
  const deck = o.deckung || 'ziegel';
  const grund = deck === 'gruen' ? '#4f7a34' : deck === 'schiefer' ? '#4b4c66' : (o.farbe || '#b4483a');
  teile.push({ dach: [-ov, -ov, z0, A + 2 * ov, B + 2 * ov, hh], achse: 'x', farbe: grund, giebel: o.giebel || '#e8c88a', ebene: 0 });
  baue(g, P, teile, 0, A, B);
  // Deckung der sichtbaren Dachseite
  const n = Math.round((mitte + ov) / .32);
  for (let r = 0; r < n; r++) {
    const y = B + ov - r * (mitte + ov) / n, y2 = y - (mitte + ov) / n;
    if (deck === 'gruen') {
      for (let x = -ov + (r % 2) * .25; x < A + ov - .1; x += .5) {
        const [px0, py0] = Q(x + .1, y - .1);
        const h = (Math.sin(x * 7.1 + r * 3.3) + 1) / 2;
        blob(g, px0, py0, 3.4, 2, h > .7 ? ['#3f6a2a', '#5f9a3a', '#9ac85a'] : h > .3 ? ['#4a7a30', '#6aa640', '#a8d060'] : ['#6a5a2a', '#9a8a3a', '#c8b850'], { rand: oo.rand, rough: .4 });
        if (h > .8) px(g, px0, py0 - 2, ['#ffd23f', '#ff7ab0', '#ffffff'][r % 3]);
      }
      continue;
    }
    const c1 = deck === 'schiefer' ? (r % 2 ? '#3a3b52' : '#44455e') : shade(grund, r % 2 ? -.12 : -.04);
    const c2 = deck === 'schiefer' ? '#6f7290' : shade(grund, .18);
    L(g, Q(-ov, y, 0), Q(A + ov, y, 0), c1);
    for (let x = -ov + (r % 2) * .25; x < A + ov; x += .5) L(g, Q(x, y, 0), Q(x, y2, 0), c2);
  }
  // First, Ortgang
  L(g, P(-ov, mitte, z0 + hh + 1), P(A + ov, mitte, z0 + hh + 1), '#3e2418');
  L(g, P(-ov, mitte, z0 + hh + 2), P(A + ov, mitte, z0 + hh + 2), deck === 'gruen' ? '#8a6a4a' : shade(grund, .3));
  // Giebel: Fachwerk und rundes Fenster
  const gb = shade(o.giebel || '#e8c88a', -.3);
  for (const k of [.38, .7]) L(g, P(A + ov, B + ov - (mitte + ov) * k, z0 + hh * k), P(A + ov, -ov + (mitte + ov) * k, z0 + hh * k), BALKEN);
  L(g, P(A + ov, mitte, z0), P(A + ov, mitte, z0 + hh), BALKEN);
  L(g, P(A + ov, mitte - B * .3, z0), P(A + ov, mitte, z0 + hh * .38), BALKEN); L(g, P(A + ov, mitte + B * .3, z0), P(A + ov, mitte, z0 + hh * .38), BALKEN);
  { const [x, y] = P(A + ov, mitte, z0 + hh * .55); ellipse(g, x, y, 4, 4, BALKEN); ellipse(g, x, y, 2.6, 2.6, lit ? '#ffcf6a' : F.solar[2]); px(g, x - 1, y - 1, lit ? '#fff1b0' : F.solar[4]); }
  L(g, P(A + ov, B + ov, z0), P(A + ov, mitte, z0 + hh), shade(gb, .5)); L(g, P(A + ov, -ov, z0), P(A + ov, mitte, z0 + hh), gb);
  // Regenrinne (führt zur Zisterne)
  L(g, P(-ov, B + ov, z0 - 1), P(A + ov, B + ov, z0 - 1), F.stein[3]); L(g, P(-ov, B + ov, z0 - 2), P(A + ov, B + ov, z0 - 2), F.stein[1]);
  L(g, P(A + ov, B + ov, z0 - 2), P(A + ov, B + ov, 2), F.stein[2]);
  // Solarmodule
  if (o.solar) {
    const [sx0, sx1] = o.solar, sy0 = B + ov - .5, sy1 = mitte + .8, cols = Math.max(2, Math.round((sx1 - sx0) / 1.25)), rows = 2;
    poly(g, [Q(sx0 - .12, sy0 + .12, 2), Q(sx1 + .12, sy0 + .12, 2), Q(sx1 + .12, sy1 - .12, 2), Q(sx0 - .12, sy1 - .12, 2)], '#aeb8c6');
    poly(g, [Q(sx0 - .12, sy0 + .12, 0), Q(sx1 + .12, sy0 + .12, 0), Q(sx1 + .12, sy0 + .12, 2), Q(sx0 - .12, sy0 + .12, 2)], '#6a7486');
    for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
      const x0 = sx0 + c * (sx1 - sx0) / cols + .05, x1 = sx0 + (c + 1) * (sx1 - sx0) / cols - .05;
      const y0 = sy0 - r * (sy0 - sy1) / rows - .05, y1 = sy0 - (r + 1) * (sy0 - sy1) / rows + .05;
      poly(g, [Q(x0, y0, 2), Q(x1, y0, 2), Q(x1, y1, 2), Q(x0, y1, 2)], '#16254f');
      for (let i = 1; i < 5; i++) { const yy = y0 + (y1 - y0) * i / 5; L(g, Q(x0, yy, 2), Q(x1, yy, 2), i % 2 ? '#1f3470' : '#24408a'); }
      for (let i = 1; i < 3; i++) { const xx = x0 + (x1 - x0) * i / 3; L(g, Q(xx, y0, 2), Q(xx, y1, 2), '#0f1a3a'); }
      poly(g, [Q(x0 + .1, y1 + .3, 2), Q(x0 + .4, y1 + .08, 2), Q(x0 + .55, y1 + .08, 2), Q(x0 + .1, y1 + .45, 2)], '#3f6fc4');
    }
  }
  // Dachfenster
  if (o.dachfenster) for (const fx of o.dachfenster) {
    const x0 = fx, x1 = fx + .9, y0 = mitte + 1.6, y1 = mitte + .5;
    poly(g, [Q(x0, y0, 2), Q(x1, y0, 2), Q(x1, y1, 2), Q(x0, y1, 2)], BALKEN);
    poly(g, [Q(x0 + .1, y0 - .1, 3), Q(x1 - .1, y0 - .1, 3), Q(x1 - .1, y1 + .1, 3), Q(x0 + .1, y1 + .1, 3)], lit ? '#ffcf6a' : '#6fb4d8');
  }
  // Moospolster und Schwalbennester unter der Traufe
  if (o.moos) for (const [gx, gy] of o.moos) { const [x, y] = Q(gx, gy); blob(g, x, y, 4, 2, F.moos, { rand: oo.rand, rough: .5 }); }
  if (o.nester) for (const gx of o.nester) { const [x, y] = P(gx, B + ov, z0 - 3); ellipse(g, x, y, 2.5, 2, '#8a6a4a'); px(g, x, y - 1, '#2a1a20'); }
  if (o.schornstein) { const [sx, sy] = o.schornstein; const [x, y] = P(sx + .35, sy + .35, z0 + hh + 25); ellipse(g, x, y, 3, 1.5, '#1b1030'); }
  if (o.schild) {
    // Schild an der Giebelseite
    const [x, y] = P(A + ov, mitte, z0 + 6);
    rect(g, x - 11, y - 4, 22, 7, BALKEN); rect(g, x - 10, y - 3, 20, 5, o.schild);
    for (let i = 0; i < 6; i++) px(g, x - 7 + i * 3, y - 1, '#fff8e0');
  }
}

// ---------------------------------------------------------------- Helfer für Möbel
const brot = (g, x, y, c = '#c98a3c') => { ellipse(g, x, y, 2.6, 1.6, c); px(g, x - 1, y - 1, shade(c, .4)); px(g, x + 1, y, shade(c, -.3)); };

// Alter Lindenstamm: kurz, dick, mit Wurzelanlauf, gedrehter Borke und drei Hauptästen
function lindenstamm(g, P, H, R, r) {
  const [x, y] = P(.5, .5, 0);
  // Wurzelanlauf: flache Buckel, die ins Pflaster laufen
  for (const [dx, dy, rx, ry] of [[-17, 1, 7, 3], [16, 2, 7, 3], [-6, 4, 6, 2.5], [8, 4, 6, 2.5], [0, 2, 9, 3]]) blob(g, x + dx, y + dy - 1, rx, ry, [R[0], R[1], R[2], R[2], R[3]], { rand: r });
  for (let i = 0; i < H; i++) {
    const w = 19 + 12 * Math.exp(-i / 5) + (i > H - 10 ? (i - (H - 10)) * 1.2 : 0);
    const sx = Math.sin(i / 11) * 1.5;
    const x0 = Math.round(x + sx - w / 2), x1 = Math.round(x + sx + w / 2);
    for (let xx = x0; xx <= x1; xx++) {
      const k = (xx - x0) / Math.max(1, x1 - x0); // 0 = links (Licht), 1 = rechts (Schatten)
      let c = k < .12 ? R[3] : k < .4 ? R[2] : k < .78 ? R[1] : R[0];
      // Borkenrippen, leicht gedreht
      const rippe = Math.floor((xx - x + i * .18 + 40) / 3.2) % 3;
      if (rippe === 0 && k > .06 && k < .94) c = k < .5 ? R[1] : R[0];
      if (rippe === 1 && k < .35 && ((i + xx) % 5 === 0)) c = R[4];
      px(g, xx, y - i, c);
    }
  }
  // Astloch und Maserknolle
  ellipse(g, x + 6, y - 30, 2.5, 3.5, R[0]); px(g, x + 5, y - 32, R[2]);
  blob(g, x - 8, y - 22, 3, 2.5, [R[1], R[2], R[2], R[3], R[3]], { rand: r });
  // drei Hauptäste in die Krone
  const top = y - H + 2;
  for (const [dx, dy, w, c] of [[-26, -40, 7, 2], [24, -44, 7, 1], [2, -58, 6, 2], [-12, -60, 4, 1], [14, -62, 4, 0]]) {
    for (let k = 0; k < w; k++) {
      const f = k - w / 2;
      line(g, Math.round(x + f * 1.4), top, Math.round(x + dx + f * .6), Math.round(top + dy), k < w / 3 ? R[Math.min(4, c + 1)] : k > w * .7 ? R[0] : R[c]);
    }
  }
}

export const DORF_ITEMS = {
  dorfwand: {
    name: 'Fachwerkwand', kategorie: 'Gebäude',
    beschreibung: 'Holzständer aus dem Lindmoorer Forst, gefüllt mit Strohlehm, gedämmt mit Hanf. Der Kalkputz ist mit Erdpigmenten gefärbt: Jedes Haus hat seine Farbe, so hat es der Dorfrat 2035 beschlossen (nach 41 Minuten Diskussion).',
    groesse: [1, 1], hoch: 64, rand: 4, blockiert: true, zustaende: ['hoch', 'hoch-licht', 'niedrig', 'niedrig-licht'],
    zeichne: dorfwand,
  },
  dorftuer: {
    name: 'Tür', kategorie: 'Gebäude', beschreibung: 'Massivholz, geölt. In Lindmoor schließt niemand ab, aber jede Tür hat eine Klingel, die die KI des Hauses ansagt.',
    groesse: [1, 1], hoch: 64, rand: 6, blockiert: false, zustaende: ['hoch', 'hoch-licht', 'niedrig', 'niedrig-licht'],
    zeichne: dorftuer,
  },

  // ---------------------------------------------------------------- Bad
  // Nasszelle: gedrucktes Mini-Bad (Toilette, Waschbecken) mit Tür und Besetzt-Lampe.
  // zustand 'besetzt': Tür zu, Lampe rot (die Figur ist dann versteckt). Die Tür zeigt bei r = 0 nach +y.
  nasszelle: {
    name: 'Nasszelle', kategorie: 'Wohnen',
    beschreibung: 'Ein Mini-Bad aus dem Lehmdrucker der Genossenschaft (2035): Trenntoilette, Waschbecken, Lüfter mit Wärmetauscher, alles in einem Stück gedruckt und in zwei Stunden eingebaut. Seit dem Umbauprogramm von 2036 hat jedes Haus in Lindmoor eins. Die Lampe über der Tür ist grün, wenn frei, und rot, wenn besetzt. Die Toilette misst nichts und meldet nichts: In Lindmoor hat der Dorfrat das 2037 so beschlossen.',
    groesse: [1, 1], hoch: 50, rand: 4, blockiert: true, drehbar: true, zustaende: ['frei', 'besetzt'],
    zeichne: (g, P, o) => nasszelle(g, P, o, false),
  },
  diagnoseklo: {
    name: 'Öffentliche Toilette (Diagnose-Toilette)', kategorie: 'Dorf',
    beschreibung: 'Seit dem Gesundheitsgesetz von 2036 hat jeder öffentliche Platz eine Diagnose-Toilette. Sie misst bei jedem Besuch Zucker, Entzündungswerte und Erreger und meldet anonym an die Gesundheits-KI des Landkreises. So erkennt man eine Grippewelle zwei Wochen früher. Das grüne Lämpchen heißt „alles in Ordnung“, ein gelbes heißt „bitte bei der Hausärztin melden“. Wer genau hinsieht, findet auf dem Typenschild keinen Hersteller, nur eine Stiftungsnummer.',
    groesse: [1, 1], hoch: 58, rand: 4, blockiert: true, drehbar: true, zustaende: ['frei', 'besetzt'],
    zeichne: (g, P, o) => nasszelle(g, P, o, true),
  },

  // ---------------------------------------------------------------- Platz
  dorflinde: {
    name: 'Die Dorflinde', kategorie: 'Dorf',
    beschreibung: 'Eine Sommerlinde, gepflanzt 1822, Stammumfang 5,8 Meter. Unter ihr tagt der Dorfrat, im Juni feiert Lindmoor hier das Lindenfest. Seit 2034 hat sie einen Saftfluss-Fühler am Stamm: Die Werte zeigt die Anzeige am Lindenhaus, damit jeder sieht, wie es ihr im Sommer geht.',
    groesse: [1, 1], hoch: 260, rand: 84, blockiert: true, schatten: [64, 26], baum: true,
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      // Steinkranz: hintere Hälfte vor dem Stamm malen, vordere danach
      const kranz = (vorn) => { for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2; if ((Math.sin(a) > 0) !== vorn) continue; blob(g, x + Math.cos(a) * 23, y + 1 + Math.sin(a) * 10, 2.8, 2, F.stein, { rand: o.rand }); } };
      kranz(false);
      laubbaum(g, P, o, LINDE, {
        scale: 2, stamm: 26, krone: 60, stammFn: lindenstamm,
        blobs: [[-20, 10, 16, 12], [20, 10, 16, 12], [0, -12, 20, 15], [-9, 16, 16, 11], [10, 17, 15, 10], [-2, 2, 18, 13], [13, -7, 14, 11], [-13, -6, 14, 11], [-26, 0, 10, 9], [26, -1, 10, 9], [0, -24, 13, 9]],
        punkte: { n: 70, farben: ['#f4eea0', '#e6e07a', '#fffbd0'] },
      });
      kranz(true);
      // Saftfluss-Fühler und Messingschild
      rect(g, x - 2, y - 34, 4, 3, '#4f6b5a'); px(g, x - 1, y - 33, '#7af09a'); line(g, x + 2, y - 32, x + 7, y - 24, '#2a2a30');
      rect(g, x - 4, y - 18, 7, 4, F.gold[2]); rect(g, x - 3, y - 17, 5, 2, F.gold[3]);
      // Herz in der Rinde
      px(g, x - 4, y - 40, F.rinde[0]); px(g, x - 2, y - 40, F.rinde[0]); px(g, x - 5, y - 39, F.rinde[0]); px(g, x - 1, y - 39, F.rinde[0]); px(g, x - 4, y - 38, F.rinde[0]); px(g, x - 2, y - 38, F.rinde[0]); px(g, x - 3, y - 37, F.rinde[0]);
    },
  },
  dorfbank: {
    name: 'Bank unter der Linde', kategorie: 'Dorf', beschreibung: 'Eichenholz von der Sturmeiche 2029, die Füße aus alten Eisenbahnschienen. Jede Bank hat ein Namensschild von den Kindern der Dorfschule.',
    groesse: [2, 1], hoch: 26, rand: 6, blockiert: true, drehbar: true, schatten: [18, 6], versatz: .6,
    zeichne: (g, P, o) => baue(g, P, [
      { box: [.15, .3, 0, .1, .45, 7], farbe: '#4b4c66' }, { box: [1.75, .3, 0, .1, .45, 7], farbe: '#4b4c66' },
      { box: [.05, .25, 7, 1.9, .55, 2], farbe: '#b07d44', oben: '#d3a865' },
      { box: [.15, .15, 7, .1, .1, 14], farbe: '#4b4c66' }, { box: [1.75, .15, 7, .1, .1, 14], farbe: '#4b4c66' },
      { box: [.05, .12, 12, 1.9, .08, 3], farbe: '#b07d44' }, { box: [.05, .12, 17, 1.9, .08, 3], farbe: '#b07d44' },
      { box: [.85, .2, 14, .3, .02, 2], farbe: '#f0cf3a' },
    ], o.r, 2, 1),
  },
  trinkbrunnen: {
    name: 'Trinkwasserstelle', kategorie: 'Dorf',
    beschreibung: 'Aufgestellt 2037. Das Wasser kommt aus der Lindmoorer Quelle, wird mit UV-Licht entkeimt und läuft nur, wenn jemand die Hand unter den Sensor hält. Unten eine Schale für Hunde, Katzen und durstige Hühner.',
    groesse: [1, 1], hoch: 40, rand: 6, blockiert: true, bilder: { standard: 4 }, schatten: [9, 4],
    zeichne: (g, P, o) => {
      baue(g, P, [
        { zyl: [.5, .55, 0, .4, 4], farbe: F.stein[2], oben: F.wasser[3], ring: F.wasser[2] },
        { box: [.38, .25, 0, .24, .24, 30], farbe: '#9da3b8', muster: 'stein' },
        { box: [.34, .21, 30, .32, .32, 3], farbe: F.stein[1] },
        { box: [.4, .48, 22, .05, .14, 2], farbe: F.stein[3] },
      ], 0, 1, 1);
      const [x, y] = P(.45, .62, 22);
      // Wasserstrahl, der in die Schale plätschert
      for (let i = 0; i < 5; i++) { const k = ((o.frame + i * .8) % 4) / 4; px(g, x + Math.round(k * 2), y + Math.round(k * 17), i % 2 ? '#a5e6f4' : '#ffffff'); }
      const [sx, sy] = P(.5, .62, 4); for (let i = 0; i < 3; i++) px(g, sx - 3 + ((o.frame + i * 2) % 7), sy - (i % 2), '#e8fbff');
      // Schild mit Tropfen
      const [bx, by] = P(.62, .37, 18); rect(g, bx - 1, by - 5, 6, 6, '#2e86bf'); px(g, bx + 2, by - 4, '#fff'); px(g, bx + 1, by - 3, '#fff'); px(g, bx + 3, by - 3, '#fff'); px(g, bx + 2, by - 2, '#fff');
    },
  },
  marktstand: {
    name: 'Marktstand', kategorie: 'Dorf', varianten: 3,
    beschreibung: 'Der Lindmoorer Dorfmarkt, jeden Tag ab acht. Preisschilder gibt es keine: Die Fürsprecher-KIs der Kundschaft handeln jeden Preis mit Vorrat aus, minutengenau, bezahlt wird in digitalen Euro oder Lindmoor-Talern. Was abends übrig ist, meldet Vorrat in den Bestandsfunk, der Rest geht in den Gemeinschaftskühlschrank.',
    groesse: [2, 1], hoch: 46, rand: 8, blockiert: true, drehbar: true, schatten: [20, 7],
    // Bei Regen spannt Hanne durchsichtige Planen vor und neben die Stände
    zustaende: ['offen', 'plane'],
    info: { plane: 'Heute mit Regenplanen: durchsichtig, aus alten Gewächshausfolien, mit Druckknöpfen an der Markise.' },
    zeichne: (g, P, o) => {
      const markise = [['#e2762e', '#f6e9c8'], ['#2fb3b0', '#f6e9c8'], ['#7448a8', '#f0cf3a']][o.variante];
      const t = [
        { box: [.08, .1, 0, .08, .08, 36], farbe: F.holz[1] }, { box: [1.84, .1, 0, .08, .08, 36], farbe: F.holz[1] },
        { box: [.08, .82, 0, .08, .08, 30], farbe: F.holz[1] }, { box: [1.84, .82, 0, .08, .08, 30], farbe: F.holz[1] },
        { box: [.05, .2, 0, 1.9, .65, 13], farbe: F.holzHell[2], muster: 'bretter' },
        { box: [.02, .17, 13, 1.96, .72, 2], farbe: F.holzHell[3] },
      ];
      // Ware
      if (o.variante === 0) { // Gemüse
        t.push({ box: [.15, .25, 15, .5, .4, 4], farbe: F.holz[2] }, { box: [.75, .25, 15, .5, .4, 4], farbe: F.holz[2] }, { box: [1.35, .25, 15, .5, .4, 4], farbe: F.holz[2] });
        for (let i = 0; i < 6; i++) t.push({ zyl: [.25 + (i % 3) * .14, .35 + Math.floor(i / 3) * .18, 19, .07, 2], farbe: '#d6303a' });
        for (let i = 0; i < 3; i++) t.push({ zyl: [.88 + i * .12, .45, 19, .1, 3], farbe: '#70b23c', oben: '#aad65c' });
        for (let i = 0; i < 5; i++) t.push({ box: [1.4 + i * .08, .3, 19, .05, .3, 1], farbe: '#e2762e' });
      } else if (o.variante === 1) { // Eier und Honig
        t.push({ box: [.2, .3, 15, .6, .35, 2], farbe: '#c9b48a' });
        for (let i = 0; i < 6; i++) t.push({ zyl: [.28 + (i % 3) * .2, .38 + Math.floor(i / 3) * .16, 17, .05, 3], farbe: i % 2 ? '#f6ecd8' : '#e8c8a0' });
        for (let i = 0; i < 4; i++) t.push({ zyl: [1.05 + i * .2, .45, 15, .08, 7], farbe: F.gold[3], oben: '#f2e6c8' });
      } else { // Dinge und Bücher
        for (let i = 0; i < 5; i++) t.push({ box: [.15 + i * .13, .3, 15, .1, .4, 6 + (i % 3) * 2], farbe: ['#c43f3a', '#21909a', '#e0a128', '#6a4bb0', '#3f8f3e'][i] });
        t.push({ box: [.95, .3, 15, .35, .3, 7], farbe: '#9da3b8', oben: '#d2d8e0' }, { box: [1.02, .35, 22, .2, .05, 1], farbe: '#2a2a3a' });
        t.push({ zyl: [1.6, .45, 15, .12, 10], farbe: '#e8c84a' }, { zyl: [1.6, .45, 25, .2, 4], farbe: '#f2e6c8' });
      }
      // Markise in Streifen, schräg nach vorn
      for (let i = 0; i < 8; i++) {
        const x0 = -.05 + i * 2.1 / 8, x1 = x0 + 2.1 / 8;
        t.push({ flaeche: [[x0, -.05, 40], [x1, -.05, 40], [x1, 1.1, 31], [x0, 1.1, 31]], farbe: markise[i % 2], ebene: 9 });
      }
      if (o.zustand === 'plane') {
        const folie = 'rgba(214,236,246,0.5)';
        t.push({ flaeche: [[-.06, 1.12, 31], [2.06, 1.12, 31], [2.06, 1.12, 13], [-.06, 1.12, 13]], farbe: folie, ebene: 10 });
        t.push({ flaeche: [[2.08, -.05, 40], [2.08, 1.1, 31], [2.08, 1.1, 10], [2.08, -.05, 10]], farbe: folie, ebene: 10.1 });
        t.push({ flaeche: [[-.08, -.05, 40], [-.08, 1.1, 31], [-.08, 1.1, 10], [-.08, -.05, 10]], farbe: folie, ebene: 1 });
        for (const gx of [.4, 1, 1.6]) t.push({ linie: [[gx, 1.13, 30], [gx, 1.13, 14]], farbe: 'rgba(255,255,255,0.75)', ebene: 10.2 });
      }
      baue(g, P, t, o.r, 2, 1);
      // Volant an der Markise und Kreidetafel
      for (let i = 0; i < 8; i++) {
        const k = o.r & 1;
        const [a, b] = k ? [P(1.1, -.05 + i * 2.1 / 8, 31), P(1.1, -.05 + (i + 1) * 2.1 / 8, 31)] : [P(-.05 + i * 2.1 / 8, 1.1, 31), P(-.05 + (i + 1) * 2.1 / 8, 1.1, 31)];
        if (o.r === 0) poly(g, [a, b, [b[0], b[1] + 3], [a[0], a[1] + 3]], shade(markise[i % 2], -.15));
      }
      if (o.r === 0) { const [x, y] = P(1, .9, 6); rect(g, x - 6, y - 5, 12, 7, '#2a3a30'); for (let i = 0; i < 4; i++) px(g, x - 4 + i * 3, y - 3 + (i % 2), '#f6f0e0'); }
    },
  },
  dorfanzeige: {
    name: 'Dorfanzeige: Hain, die Dorf-KI', kategorie: 'Technik 2042',
    beschreibung: 'E-Papier, braucht nur Strom, wenn sich etwas ändert. Aufgestellt 2036, programmiert von der Dorfschule. Seit 2040 spricht hier Hain, die Dorf-KI von Lindmoor, mit ihren drei Unter-KIs: Wolke rechnet aus den Hausstationen das Wetter, Spur beobachtet über Kameras und Mikrofone die Tiere im Forst, Vorrat sendet die Bestände des Dorfs in den Bestandsfunk. Alles, was hier steht, kann jede persönliche KI mitlesen: Brot, Eier, Holz, Strom, freie Leihgeräte. Menschen streamen nicht, Dinge schon. Ob Spur dabei Menschen filmt, darüber streitet der Dorfrat seit einem Jahr.',
    groesse: [1, 1], hoch: 44, rand: 6, blockiert: true, bilder: { standard: 4 }, schatten: [8, 4],
    licht: () => [{ gx: .5, gy: .5, z: 26, r: 12, farbe: '220,255,240', staerke: .4 }],
    // Rechts oben ein Wettersymbol fürs Wetter, das gerade ist (Sonne, Regen, Nebel, Wind)
    // 'sturm': Hain meldet Sturm (W.hain, im neuen Lindmoor in den Fuhrnächten), auch wenn draußen alles still ist
    zustaende: ['sonne', 'regen', 'nebel', 'wind', 'sturm'],
    wetterZustand: (W) => W.hain === 'sturm' ? 'sturm' : W.regen > .15 ? 'regen' : W.nebel > .3 ? 'nebel' : W.wind > .5 ? 'wind' : 'sonne',
    infoJetzt: (W, wetter, t, uhr) => {
      if (!W) return '';
      if (W.hain === 'sturm') return `Hain, Stand ${uhr}. Wolke: STURMWARNUNG, Böen bis 80 km/h. Bitte bleiben Sie in den Häusern. Vorrat (Bestandsfunk): ${bestand(t)}.`;
      const jetzt = W.regen > .15 ? 'Regen' : W.nebel > .3 ? 'Nebel' : W.wind > .5 ? 'windig' : W.wolken > .4 ? 'bewölkt' : 'sonnig';
      // Tagesprognose wie in Ines' Energiebilanz am Abend (dorf-ines.js)
      const [sonne, wind] = { sonne: [412, 96], regen: [61, 240], nebel: [330, 96], wind: [380, 690] }[wetter.id] || [412, 96];
      return `Hain, Stand ${uhr}. Wolke: jetzt ${jetzt}, ${wetter.vorhersage()}. Vorrat (Bestandsfunk): ${bestand(t)}. Strom heute erwartet: ${sonne} kWh Sonne, ${wind} kWh Wind. Spur: ${spur(t)}. ${wetter.plan.anzeigeFuss || 'Lindenfest: noch 19 Tage'}.`;
    },
    // Für die Tafel im Info-Fenster (src/anzeigen.js): E-Papier mit den drei Unter-KIs
    anzeige: (W, wetter, t, uhr) => {
      if (!W) return null;
      const sturm = W.hain === 'sturm';
      const jetzt = sturm ? 'STURMWARNUNG, Böen bis 80 km/h' : W.regen > .15 ? 'Regen' : W.nebel > .3 ? 'Nebel' : W.wind > .5 ? 'windig' : W.wolken > .4 ? 'bewölkt' : 'sonnig';
      const [sonne, wind] = { sonne: [412, 96], regen: [61, 240], nebel: [330, 96], wind: [380, 690] }[wetter.id] || [412, 96];
      return {
        art: 'hain', uhr, titel: 'Hain · Dorf-KI Lindmoor',
        felder: [
          { titel: 'Wolke', unter: 'Wetter', text: sturm ? `${jetzt}. Bitte bleiben Sie in den Häusern.` : `Jetzt ${jetzt}. ${wetter.vorhersage()}.` },
          { titel: 'Vorrat', unter: 'Bestandsfunk', text: bestand(t) },
          { titel: 'Strom heute', unter: 'erwartet', text: `${sonne} kWh Sonne · ${wind} kWh Wind`, balken: [Math.min(1, sonne / 450), Math.min(1, wind / 700)] },
          { titel: 'Spur', unter: 'Tiere und Wege', text: spur(t) },
        ],
        fuss: wetter.plan.anzeigeFuss || 'Lindenfest: noch 19 Tage',
      };
    },
    zeichne: (g, P, o) => {
      baue(g, P, [
        { box: [.3, .35, 0, .4, .3, 4], farbe: F.stein[2] },
        { box: [.42, .45, 4, .16, .1, 18], farbe: F.stein[1] },
        { box: [.1, .4, 20, .8, .2, 18], farbe: '#2a3a30' },
        { flaeche: [[.15, .6, 22], [.85, .6, 22], [.85, .6, 36], [.15, .6, 36]], farbe: '#e8efe4' },
        { box: [.06, .36, 38, .88, .28, 2], farbe: '#3f8f5a' },
      ], 0, 1, 1);
      // Balken: Sonne, Wind, Speicher (wechseln langsam)
      const balken = [[.22, 33, 6 + o.frame % 2, '#f0a028'], [.22, 30, 3, '#2fb3b0'], [.22, 27, 4 + (o.frame > 1 ? 1 : 0), '#3f8f3e']];
      for (const [gx, z, n, c] of balken) for (let i = 0; i < n; i++) { const [x, y] = P(gx + i * .07, .6, z); px(g, x, y, c); px(g, x, y - 1, c); }
      const [x, y] = P(.75, .6, 25); px(g, x, y, '#c43f3a'); px(g, x + 1, y, '#c43f3a'); px(g, x, y - 1, '#c43f3a');
      // Wettersymbol
      const [wx, wy] = P(.72, .6, 34), f = o.frame || 0;
      if (o.zustand === 'regen') { rect(g, wx - 2, wy, 5, 2, '#7a7d8c'); rect(g, wx - 1, wy - 1, 3, 1, '#7a7d8c'); px(g, wx - 1, wy + 3 + (f % 2), '#2f86d0'); px(g, wx + 1, wy + 3 + ((f + 1) % 2), '#2f86d0'); }
      else if (o.zustand === 'nebel') { for (let i = 0; i < 3; i++) rect(g, wx - 2 + ((i + f) % 2), wy + i * 2, 4, 1, '#9da3b8'); }
      else if (o.zustand === 'sturm') { for (let i = 0; i < 3; i++) { rect(g, wx - 3, wy + i * 2, 4 + (i === 1 ? 1 : 0), 1, '#c43f3a'); px(g, wx + 1 + (i === 1 ? 1 : 0), wy + i * 2 - 1 + ((f + i) % 2), '#c43f3a'); } rect(g, wx + 3, wy - 1, 1, 3, f % 2 ? '#c43f3a' : '#7a2420'); px(g, wx + 3, wy + 3, '#c43f3a'); }
      else if (o.zustand === 'wind') { for (let i = 0; i < 3; i++) { rect(g, wx - 2, wy + i * 2, 3 + (i === 1 ? 1 : 0), 1, '#2fb3b0'); px(g, wx + 1 + (i === 1 ? 1 : 0), wy + i * 2 - 1 + ((f + i) % 2), '#2fb3b0'); } }
      else { rect(g, wx - 1, wy, 3, 3, '#f0a028'); for (const [dx, dy] of [[-2, 1], [2, 1], [0, -1], [0, 3]]) px(g, wx + dx, wy + dy, f % 2 ? '#f0cf3a' : '#f0a028'); }
    },
  },

  // ---------------------------------------------------------------- Garten und Tiere
  gemuesebeet: {
    name: 'Beet im Gemeinschaftsgarten', kategorie: 'Dorf', varianten: 3,
    beschreibung: 'Jeder in Lindmoor hat zwei Stunden Gartendienst in der Woche. Die Bodenfeuchte misst ein Fühler im Beet, gegossen wird mit Regenwasser aus der Zisterne unter dem Platz.',
    groesse: [2, 1], hoch: 26, rand: 6, blockiert: true,
    zeichne: (g, P, o) => {
      baue(g, P, [{ box: [0, .05, 0, 2, .9, 5], farbe: F.holz[2], oben: F.erde[1], muster: 'bretter' }], 0, 2, 1);
      const r = o.rand;
      for (let i = 0; i < 7; i++) {
        const [x, y] = P(.18 + i * .27, .5, 5);
        if (o.variante === 0) { blob(g, x, y - 2, 3.2, 2.4, ['#2a5a4a', '#3f7a64', '#6aa68a', '#a8d8b8'], { rand: r }); }
        else if (o.variante === 1) { line(g, x, y, x, y - 13, F.holz[3]); for (let k = 0; k < 4; k++) px(g, x + (k % 2 ? 1 : -1), y - 3 - k * 3, F.laub[2 + (k % 2)]); px(g, x + 1, y - 6, '#d6303a'); px(g, x - 1, y - 9, '#e2762e'); }
        else { if (i % 2) { line(g, x, y, x, y - 15, F.holz[2]); for (let k = 0; k < 5; k++) px(g, x + (k % 2 ? 1 : -1), y - 2 - k * 3, F.laub[3]); } else ellipse(g, x, y - 2, 3, 2.2, '#e2762e'); }
      }
      // Bodenfeuchte-Fühler
      const [sx, sy] = P(1.9, .2, 5); rect(g, sx, sy - 7, 1, 7, F.stein[3]); px(g, sx, sy - 8, '#5ff0d8');
    },
  },
  huehnermobil: {
    name: 'Hühnermobil „Gackerburg“', kategorie: 'Dorf',
    beschreibung: 'Ein Hühnerstall auf Rädern, gebaut 2036 im Reparatur-Café aus einem alten Bauwagen. Alle zwei Wochen wird er auf frisches Gras gerollt, damit der Boden sich erholt. Das Solarmodul öffnet morgens die Klappe und schließt sie bei Dämmerung, wenn alle drin sind (der Chip zählt mit).',
    groesse: [2, 2], hoch: 50, rand: 8, blockiert: true, schatten: [24, 10],
    zeichne: (g, P, o) => {
      baue(g, P, [
        { box: [.2, .3, 6, 1.6, 1.3, 20], farbe: '#c8503c', muster: 'bretter' },
        { box: [.15, .25, 4, 1.7, 1.4, 2], farbe: F.stein[1] },
        { dach: [.05, .15, 26, 1.9, 1.6, 10], achse: 'x', farbe: '#3f8f5a', giebel: '#e8c88a' },
        { flaeche: [[.3, 1.6, 30], [1.7, 1.6, 30], [1.7, 1.05, 35], [.3, 1.05, 35]], farbe: '#16254f', ebene: 9 },
        { box: [1.3, 1.6, 6, .3, .02, 8], farbe: '#2a1a10' },
        { flaeche: [[1.3, 1.6, 6], [1.6, 1.6, 6], [1.6, 2, 0], [1.3, 2, 0]], farbe: F.holzHell[2], ebene: 10 },
      ], 0, 2, 2);
      for (const [gx, gy] of [[.35, 1.6], [1.65, 1.6]]) { const [x, y] = P(gx, gy, 4); ellipse(g, x, y, 4, 4, '#22202c'); ellipse(g, x, y, 2.4, 2.4, F.stein[3]); px(g, x, y, F.stein[1]); }
      const [x, y] = P(.6, 1.6, 18); rect(g, x - 2, y - 3, 5, 4, '#f2f0f5'); px(g, x, y - 2, '#c43f3a');
    },
  },
  kompost: {
    name: 'Kompost', kategorie: 'Dorf', beschreibung: 'Drei Kammern: frisch, halb, fertig. Ein Fühler misst die Temperatur, bei 65 Grad ist alles in Ordnung und Lene darf das Thermometer ablesen.',
    groesse: [1, 1], hoch: 22, rand: 4, blockiert: true,
    zeichne: (g, P, o) => {
      baue(g, P, [{ box: [.1, .1, 0, .8, .8, 12], farbe: F.holz[2], muster: 'bretter', oben: F.erde[1] }], 0, 1, 1);
      const [x, y] = P(.5, .5, 12); blob(g, x, y - 1, 6, 3, F.erde, { rand: o.rand, rough: .4 }); px(g, x - 2, y - 3, '#e2762e'); px(g, x + 2, y - 2, F.laub[3]); px(g, x, y - 3, '#f0cf3a');
      const [tx, ty] = P(.85, .3, 12); rect(g, tx, ty - 8, 1, 8, F.stein[3]); rect(g, tx - 1, ty - 9, 3, 2, '#c43f3a');
    },
  },
  storchenmast: {
    name: 'Storchenmast', kategorie: 'Dorf',
    beschreibung: 'Ein alter Strommast, den man 2033 nicht mehr brauchte. Oben ein Wagenrad als Nestunterlage. Seit 2034 brütet hier ein Storchenpaar, seit 2035 immer dieselben zwei: Klapper und Adele. Eine Kamera im Nest überträgt in die Dorfschule, nachts mit Infrarot, damit es die Störche nicht stört.',
    groesse: [1, 1], hoch: 96, rand: 14, blockiert: true, schatten: [10, 4],
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      for (let i = 0; i < 74; i++) { rect(g, x - 2, y - i, 2, 1, F.holz[i % 7 ? 2 : 1]); px(g, x, y - i, F.holz[1]); }
      rect(g, x - 4, y - 2, 8, 2, F.stein[1]);
      ellipse(g, x, y - 74, 13, 4, F.holz[1]); ellipse(g, x, y - 75, 11, 3, F.holz[2]);
      blob(g, x, y - 79, 14, 5, F.rinde, { rand: o.rand, rough: .5 });
      for (let i = 0; i < 14; i++) { const a = o.rand() * 6.28; line(g, x + Math.cos(a) * 10, y - 79 + Math.sin(a) * 3, x + Math.cos(a) * 16, y - 80 + Math.sin(a) * 4, F.rinde[2 + (i % 2)]); }
      ellipse(g, x, y - 82, 8, 2, F.rinde[1]);
      rect(g, x + 2, y - 70, 3, 2, '#2a2a3a'); px(g, x + 3, y - 70, '#c43f3a');
    },
  },
  obstbaum: {
    name: 'Apfelbaum', kategorie: 'Natur', varianten: 2,
    beschreibung: 'Streuobst: Alte Sorten wie Kaiser Wilhelm und Goldparmäne, gepflanzt vom Großvater von Bernd. Wer pflückt, schreibt es in die Dorf-App, damit nichts verdirbt.',
    groesse: [1, 1], hoch: 110, rand: 34, blockiert: true, schatten: [26, 11], baum: true,
    zeichne: (g, P, o) => laubbaum(g, P, o, F.laub, { scale: .78, stamm: 34, krone: 66, punkte: { n: 24, farben: o.variante ? ['#ffd14a', '#e0a128'] : ['#d6303a', '#ff6b5a'] } }),
  },

  // ---------------------------------------------------------------- Energie und Verkehr
  kleinwindrad: {
    name: 'Kleinwindrad', kategorie: 'Technik 2042',
    beschreibung: 'Eins von drei Windrädern der Energiegenossenschaft Lindmoor, je 10 kW, 2034 aufgestellt. Die Flügel sind aus Hanffaser und Bio-Harz und lassen sich nach 25 Jahren kompostieren. Bei Fledermausflug (Radar am Mast) bremst es von allein. Über die Farbe der neuen Flügel streitet das Dorf seit drei Wochen im Lindmoor-Funk.',
    groesse: [1, 1], hoch: 112, rand: 24, blockiert: true, bilder: { standard: 8 }, schatten: [10, 4], wind: true,
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      baue(g, P, [{ box: [.2, .2, 0, .6, .6, 4], farbe: '#9a9488', oben: '#b8b2a4' }, { box: [.58, .26, 4, .16, .12, 9], farbe: '#e8ecf0', oben: '#ffffff' }], 0, 1, 1);
      // Rohrmast, nach oben schlanker: links Licht, rechts Schatten
      const MAST = ['#8f8aa0', '#b8b4c6', '#ddd9e6', '#f3f0f7', '#ffffff'];
      for (let i = 0; i < 80; i++) {
        const w = 4 - Math.floor(i / 30), x0 = x - Math.floor(w / 2);
        for (let k = 0; k < w; k++) px(g, x0 + k, y - 4 - i, MAST[k === 0 ? 3 : k === w - 1 ? 1 : (k === 1 ? 4 : 2)]);
      }
      for (const z of [26, 54]) { px(g, x - 2, y - z, '#8f8aa0'); px(g, x + 1, y - z, '#8f8aa0'); }   // Flanschringe
      const hy = y - 84;
      // Gondel: liegender Zylinder mit Rundung, Windfahne hinten
      for (let k = 0; k < 6; k++) rect(g, x - 5, hy - 3 + k, 12, 1, MAST[[4, 3, 3, 2, 1, 0][k]]);
      ellipse(g, x + 7, hy - .5, 1.5, 3, MAST[1]);
      line(g, x + 7, hy, x + 12, hy - 2, F.stein[2]); poly(g, [[x + 11, hy - 7], [x + 16, hy - 5], [x + 16, hy + 1], [x + 11, hy]], F.weiss[3]); line(g, x + 11, hy - 7, x + 11, hy, F.weiss[1]);
      px(g, x + 1, hy - 4, '#c43f3a'); px(g, x + 2, hy - 4, '#ff6a5a');
      // Rotor: drei Flügel, 8 Bilder pro Umdrehung (15° Schritte über 120°)
      const a0 = o.frame / 8 * Math.PI * 2 / 3;
      for (let k = 0; k < 3; k++) {
        const a = a0 + k * Math.PI * 2 / 3;
        for (let r = 3; r < 21; r++) {
          const w = r < 8 ? 1.6 : 1.1 - (r - 8) * .03;
          const bx = x - 5 + Math.cos(a) * r * .55, by = hy + Math.sin(a) * r;
          px(g, bx, by, r < 18 ? F.weiss[4] : '#c43f3a');
          if (w > 1) px(g, bx + 1, by, F.weiss[2]);
        }
      }
      // Nabe (Spinner) mit Glanzlicht
      ellipse(g, x - 6, hy, 2.6, 2.8, F.weiss[2]); ellipse(g, x - 6.5, hy - .5, 1.4, 1.6, F.weiss[3]); px(g, x - 7, hy - 1, '#ffffff'); px(g, x - 5, hy + 2, F.weiss[0]);
    },
  },
  lastenradstation: {
    name: 'Lastenrad-Station', kategorie: 'Technik 2042',
    beschreibung: 'Drei Lastenräder für alle, mit Solardach und Ladebügeln. Ausleihen per Handy oder per Zuruf an die Stations-KI „Speiche“. Seit 2033 hat Lindmoor kein eigenes Auto mehr; für Schweres gibt es den Genossenschafts-Transporter mit Wasserstoff.',
    groesse: [3, 1], hoch: 50, rand: 8, blockiert: true, schatten: [30, 8],
    licht: () => [{ gx: 1.5, gy: .9, z: 34, r: 18, farbe: '170,240,255', staerke: .4 }],
    zeichne: (g, P, o) => {
      baue(g, P, [
        { box: [.1, .1, 0, .1, .1, 38], farbe: F.stein[2] }, { box: [2.8, .1, 0, .1, .1, 38], farbe: F.stein[2] },
        { box: [.1, .8, 0, .1, .1, 34], farbe: F.stein[2] }, { box: [2.8, .8, 0, .1, .1, 34], farbe: F.stein[2] },
        { flaeche: [[-.05, -.05, 40], [3.05, -.05, 40], [3.05, 1.05, 34], [-.05, 1.05, 34]], farbe: '#aeb8c6', ebene: 8 },
        { flaeche: [[.05, .02, 40.5], [2.95, .02, 40.5], [2.95, .98, 34.8], [.05, .98, 34.8]], farbe: '#16254f', ebene: 9 },
        { box: [.4, .15, 0, .12, .12, 14], farbe: '#3a3a4a' }, { box: [1.4, .15, 0, .12, .12, 14], farbe: '#3a3a4a' }, { box: [2.4, .15, 0, .12, .12, 14], farbe: '#3a3a4a' },
      ], 0, 3, 1);
      for (let c = 1; c < 6; c++) L(g, P(.05 + c * .48, .02, 40.5), P(.05 + c * .48, .98, 34.8), '#2a4a8a');
      L(g, P(.05, .5, 37.7), P(2.95, .5, 37.7), '#0f1a3a');
      // zwei Lastenräder (kompakte Long Johns, wie Jorins Rad), davor die vorderen Pfosten
      lastenrad(g, P, { a: 3, b: 1, x0: .12, y0: .52, s: .64, farbe: '#e2762e', inhalt: 'plane' });
      lastenrad(g, P, { a: 3, b: 1, x0: 1.42, y0: .52, s: .64, farbe: '#2fb3b0', inhalt: 'leer' });
      baue(g, P, [{ box: [.1, .8, 0, .1, .1, 34], farbe: F.stein[2] }, { box: [2.8, .8, 0, .1, .1, 34], farbe: F.stein[2] }], 0, 3, 1);
      for (const gx of [.46, 1.46, 2.46]) { const [x, y] = P(gx, .2, 13); px(g, x, y, '#6cf08a'); }
    },
  },
  quartierspeicher: {
    name: 'Quartierspeicher', kategorie: 'Technik 2042',
    beschreibung: 'Ein Container voller Akkus aus 48 alten Elektroautos, „Second Life“ seit 2034. 420 kWh: genug, um ganz Lindmoor durch eine windstille Nacht zu bringen. Die Anzeige zeigt den Füllstand, die Lüftung läuft nur, wenn es wärmer als 25 Grad ist.',
    groesse: [2, 1], hoch: 40, rand: 6, blockiert: true, bilder: { standard: 4 }, schatten: [20, 7],
    licht: () => [{ gx: 1.9, gy: .5, z: 18, r: 10, farbe: '108,240,138', staerke: .5 }],
    zeichne: (g, P, o) => {
      baue(g, P, [
        { box: [.05, .1, 0, 1.9, .8, 3], farbe: F.stein[1] },
        { box: [.08, .12, 3, 1.84, .76, 24], farbe: '#6a9a7a', oben: '#8ab89a' },
        { box: [.05, .1, 27, 1.9, .8, 2], farbe: '#4a7a5a' },
        { box: [.3, .25, 29, .4, .3, 3], farbe: F.stein[2] }, { box: [1.2, .25, 29, .4, .3, 3], farbe: F.stein[2] },
      ], 0, 2, 1);
      for (let i = 1; i < 12; i++) L(g, P(.08 + i * .153, .88, 4), P(.08 + i * .153, .88, 26), '#4f7a5e');
      // Lüftungsgitter, Füllstandsanzeige, Aufkleber
      const [vx, vy] = P(1.92, .3, 10); for (let i = 0; i < 4; i++) L(g, [vx, vy - i * 2], [vx + 4, vy - i * 2 - 2], '#3a5a48');
      const [ax, ay] = P(1.92, .62, 12); rect(g, ax, ay - 9, 3, 9, '#12202a'); const n = 6 + (o.frame % 2); for (let i = 0; i < n; i++) px(g, ax + 1, ay - 1 - i, i > 6 ? '#f0cf3a' : '#6cf08a');
      const [kx, ky] = P(.5, .88, 16); rect(g, kx - 3, ky - 4, 7, 5, '#f0cf3a'); px(g, kx, ky - 3, '#22202c'); px(g, kx, ky - 2, '#22202c'); px(g, kx - 1, ky - 1, '#22202c');
    },
  },
  ladesaeule: {
    name: 'Ladesäule', kategorie: 'Technik 2042', beschreibung: 'Lädt Lastenräder, Rollstühle und Krume. Der Strom kommt aus dem Quartierspeicher, das Kabel ist aus recyceltem Kupfer aus dem alten Ortsnetz.',
    groesse: [1, 1], hoch: 34, rand: 6, blockiert: true, bilder: { standard: 4 },
    licht: () => [{ gx: .5, gy: .5, z: 22, r: 10, farbe: '127,247,230', staerke: .5 }],
    zeichne: (g, P, o) => {
      baue(g, P, [{ box: [.3, .3, 0, .4, .3, 26], farbe: '#e8e4d8', oben: '#f6f2e8' }, { box: [.28, .28, 26, .44, .34, 2], farbe: '#21909a' }], 0, 1, 1);
      const [x, y] = P(.5, .6, 18); rect(g, x - 2, y - 4, 5, 4, '#12202a'); px(g, x - 1 + (o.frame % 3), y - 2, '#7ff7e6');
      line(g, x + 3, y + 2, x + 6, y + 10, '#22202c'); line(g, x + 6, y + 10, x + 2, y + 12, '#22202c');
    },
  },

  // ---------------------------------------------------------------- Messtechnik
  pegelmesser: {
    name: 'Pegelmessstelle Lindbach', kategorie: 'Technik 2042',
    beschreibung: 'Misst alle zehn Minuten Wasserstand, Temperatur und Trübung des Lindbachs per Radar von oben, ohne das Wasser zu berühren. Seit 2038 warnt sie Lindmoor zwei Stunden vor jedem Hochwasser. Die Schwalben mögen den Mast.',
    groesse: [1, 1], hoch: 54, rand: 8, blockiert: true, bilder: { standard: 4 }, schatten: [7, 3],
    licht: () => [{ gx: .5, gy: .5, z: 34, r: 8, farbe: '127,247,230', staerke: .4 }],
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      rect(g, x - 3, y - 2, 7, 3, F.stein[1]);
      rect(g, x, y - 44, 2, 42, F.stein[3]); px(g, x + 1, y - 44, F.stein[1]);
      // Ausleger mit Radarsensor über dem Wasser
      line(g, x + 1, y - 40, x + 11, y - 36, F.stein[2]); rect(g, x + 9, y - 37, 5, 4, '#e8e4d8'); px(g, x + 11, y - 33, '#21909a');
      rect(g, x - 5, y - 30, 6, 8, '#4f6b5a'); px(g, x - 4, y - 28, ['#7af09a', '#2a5a3a', '#7af09a', '#7af09a'][o.frame]);
      poly(g, [[x - 9, y - 48], [x - 1, y - 51], [x - 1, y - 46], [x - 9, y - 43]], F.solar[2]);
      // Pegellatte rot-weiß
      for (let i = 0; i < 8; i++) rect(g, x + 4, y - 2 - i * 2, 2, 2, i % 2 ? '#f2f0f5' : '#c43f3a');
    },
  },

  // ---------------------------------------------------------------- Backstube
  backofen: {
    name: 'Holzbackofen', vorschau: 'an', kategorie: 'Backstube',
    beschreibung: 'Ein Etagen-Backofen aus Schamotte, gebaut 2034. Geheizt wird mit Restholz aus dem Lindmoorer Forst (auch mit Jorins Fichtenspitzen). Der Rauch geht durch einen Elektrofilter und einen Wärmetauscher; die Abwärme heizt im Winter das Lindenhaus.',
    groesse: [2, 1], hoch: 54, rand: 6, blockiert: true, drehbar: true, zustaende: ['aus', 'an'], bilder: { an: 4 },
    licht: (z) => z === 'an' ? [{ gx: 1, gy: 1.1, z: 12, r: 40, farbe: '255,140,60', staerke: .8, flacker: true }] : [],
    zeichne: (g, P, o) => {
      const an = o.zustand === 'an';
      baue(g, P, [
        { box: [.05, .1, 0, 1.9, .85, 30], farbe: '#a8563a', muster: 'stein' },
        { box: [.02, .07, 30, 1.96, .91, 3], farbe: F.stein[2] },
        { box: [.7, .3, 33, .5, .4, 16], farbe: F.stein[2], muster: 'stein' },
        { box: [.3, .95, 15, 1.4, .02, 11], farbe: '#3a3a4a' },
        { box: [.3, .95, 3, 1.4, .02, 9], farbe: '#2a1a14' },
      ], o.r, 2, 1);
      if (o.r === 0) {
        poly(g, [P(.4, .97, 17), P(1.6, .97, 17), P(1.6, .97, 24), P(.4, .97, 24)], an ? [F.glut[3], F.glut[2], F.glut[3], F.glut[4]][o.frame] : '#2a2030');
        L(g, P(.4, .97, 25), P(1.6, .97, 25), F.stein[4]);
        for (let i = 0; i < 4; i++) holzscheibe(g, ...P(.5 + i * .3, .97, 6 + (i % 2) * 3), 1.6);
        const [tx, ty] = P(1.8, .97, 22); ellipse(g, tx, ty, 2.5, 2.5, '#f2f0f5'); px(g, tx, ty, '#c43f3a'); px(g, tx + 1, ty - 1, '#c43f3a');
      }
    },
  },
  teigtisch: {
    name: 'Teigtisch', kategorie: 'Backstube',
    beschreibung: 'Buchenplatte, 2 Meter, mit einer Delle vom vielen Kneten. Darauf Roggensauerteig „Gertrud“, geboren 1998, älter als Krume, Tilde und die Stille Wende.',
    groesse: [2, 1], hoch: 26, rand: 6, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => {
      baue(g, P, [
        { box: [.1, .15, 0, .1, .1, 14], farbe: F.holz[1] }, { box: [1.8, .15, 0, .1, .1, 14], farbe: F.holz[1] }, { box: [.1, .75, 0, .1, .1, 14], farbe: F.holz[1] }, { box: [1.8, .75, 0, .1, .1, 14], farbe: F.holz[1] },
        { box: [.05, .1, 14, 1.9, .8, 3], farbe: F.holzHell[3], oben: '#f2e6c8' },
        { box: [.1, .2, 2, 1.8, .6, 2], farbe: F.holz[2] },
        { zyl: [1.55, .5, 17, .22, 4], farbe: '#c9954a', oben: '#e8d4a8' },
        { zyl: [1.15, .45, 17, .12, 3], farbe: '#c9954a', oben: '#e8d4a8' },
        { box: [.25, .35, 17, .6, .08, 2], farbe: F.holzHell[2] },
      ], o.r, 2, 1);
      const [x, y] = P(.7, .55, 17); blob(g, x, y - 2, 6, 3, ['#c8b48a', '#e2d2ac', '#f4ead2', '#fffaf0'], { rand: o.rand });
      for (let i = 0; i < 8; i++) px(g, x - 9 + Math.floor(o.rand() * 18), y + Math.floor(o.rand() * 4) - 1, '#fffaf0');
    },
  },
  mehlsaecke: {
    name: 'Mehlsäcke', kategorie: 'Backstube',
    beschreibung: 'Roggen, Dinkel, Emmer aus der Mühle Lindmoor, die seit 2033 wieder mit Wasserkraft mahlt. Die Säcke sind aus Hanf und gehen zurück zur Mühle.',
    groesse: [1, 1], hoch: 24, rand: 6, blockiert: true,
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      // drei Hanfsäcke: zwei stehen, einer liegt quer davor
      const sack = (cx, by, w, h, c, schrift) => {
        const R = [shade(c, -.45), shade(c, -.25), c, shade(c, .2)];
        for (let i = 0; i < h; i++) {
          const k = i / h, hw = w / 2 * (k < .75 ? 1 - k * .08 : (1 - (k - .75) * 2.4)) + (i < 2 ? -1 : 0);
          for (let xx = Math.round(cx - hw); xx <= Math.round(cx + hw); xx++) { const q = (xx - (cx - hw)) / (2 * hw || 1); px(g, xx, by - i, q < .2 ? R[3] : q < .65 ? R[2] : q < .88 ? R[1] : R[0]); }
        }
        rect(g, cx - 1, by - h - 2, 3, 2, R[1]); px(g, cx, by - h - 3, R[2]); // Zipfel
        line(g, Math.round(cx - w * .3), by - h + 2, Math.round(cx + w * .3), by - h + 2, '#8a6a4a'); // Kordel
        if (schrift) { rect(g, Math.round(cx - 2), by - Math.round(h * .5), 4, 1, '#c43f3a'); rect(g, Math.round(cx - 1), by - Math.round(h * .5) + 2, 3, 1, '#c43f3a'); }
        for (let i = 2; i < h - 3; i += 3) px(g, Math.round(cx + w * .3), by - i, R[0]);
      };
      sack(x - 5, y - 1, 9, 15, '#e8dcc0', true);
      sack(x + 5, y, 9, 13, '#d8c8a0', true);
      // liegender Sack
      blob(g, x, y + 3, 8, 3.5, [shade('#f0e6cc', -.4), shade('#f0e6cc', -.2), '#f0e6cc', '#fffaf0'], { rand: o.rand });
      line(g, x + 6, y + 1, x + 6, y + 5, '#8a6a4a');
      for (let i = 0; i < 6; i++) px(g, x - 9 + i * 3, y + 6 + (i % 2), '#fffaf0');
    },
  },
  ladentheke: {
    name: 'Ladentheke', kategorie: 'Backstube',
    beschreibung: 'Vorne Glas, hinten ein Tablet für die Lindmoor-Taler. Wer kein Geld hat, schreibt an. Kinder zahlen mit einem Witz. Tilde bewertet die Witze streng.',
    groesse: [2, 1], hoch: 30, rand: 6, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => {
      baue(g, P, [
        { box: [0, .1, 0, 2, .8, 18], farbe: '#e8c88a', muster: 'bretter' },
        { box: [0, .05, 18, 2, .9, 2], farbe: F.holz[1], oben: F.holzHell[1] },
        { box: [.1, .6, 4, 1.8, .32, 13], farbe: '#bfe8ff', oben: '#e8f8ff' },
        { box: [1.5, .2, 20, .3, .25, 1], farbe: '#2a2a3a', oben: '#7fe0ff' },
        { zyl: [.3, .4, 20, .08, 3], farbe: F.gold[3] },
      ], o.r, 2, 1);
      if (o.r === 0) for (let i = 0; i < 5; i++) { const [x, y] = P(.3 + i * .34, .92, 10); brot(g, x, y, ['#c98a3c', '#9c6a33', '#e0b060'][i % 3]); const [x2, y2] = P(.45 + i * .3, .92, 6); brot(g, x2, y2, '#b07a3c'); }
    },
  },
  brotregal: {
    name: 'Brotregal', kategorie: 'Backstube',
    beschreibung: 'Morgens um acht voll, mittags leer. Die Schilder hat Lene gemalt: „Krumes Kruste“, „Dinkel Dinkel“, „Das Runde“.',
    groesse: [1, 1], hoch: 30, rand: 4, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => {
      // niedrige Auslage, damit man vom Platz aus in den Laden sieht
      const t = [{ box: [.1, .1, 0, .8, .45, 24], farbe: F.holz[2], muster: 'bretter' }];
      for (let r = 0; r < 3; r++) t.push({ box: [.1, .1, 3 + r * 8, .8, .5, 1], farbe: F.holzHell[2] });
      baue(g, P, t, o.r, 1, 1);
      for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) { const [x, y] = P(.25 + k * .25, .55, 6 + r * 8); brot(g, x, y, ['#c98a3c', '#9c6a33', '#e0b060', '#b07a3c'][(r + k) % 4]); }
    },
  },
  ladepad: {
    name: 'Krumes Ladeplatz', kategorie: 'Backstube', beschreibung: 'Eine Induktionsplatte im Boden. Krume parkt hier in den Pausen und nachts und lädt aus dem Quartierspeicher. Das Pad ist mit Mehl bestäubt, egal wie oft Tilde wischt.',
    groesse: [1, 1], hoch: 4, rand: 4, blockiert: false, flach: true,
    licht: () => [{ gx: .5, gy: .5, z: 1, r: 12, farbe: '127,247,230', staerke: .4 }],
    zeichne: (g, P, o) => {
      poly(g, [P(.1, .1, 0), P(.9, .1, 0), P(.9, .9, 0), P(.1, .9, 0)], '#3a3a4a');
      poly(g, [P(.2, .2, 1), P(.8, .2, 1), P(.8, .8, 1), P(.2, .8, 1)], '#4b4c66');
      const [x, y] = P(.5, .5, 1); ellipse(g, x, y, 6, 3, '#21909a'); ellipse(g, x, y, 4, 2, '#4b4c66'); px(g, x, y, '#7ff7e6');
      for (let i = 0; i < 5; i++) px(g, x - 8 + i * 4, y + 2 - (i % 2) * 3, '#fffaf0');
    },
  },

  // ---------------------------------------------------------------- Reparatur-Café
  werkbank: {
    name: 'Werkbank', kategorie: 'Reparatur-Café',
    beschreibung: 'Schraubstock, Lötstation, Lupenlampe und 214 Schraubendreher, nach Farbe sortiert. Über der Bank hängt das Motto des Cafés: „Kaputt ist nur ein Zwischenstand.“',
    groesse: [2, 1], hoch: 48, rand: 6, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => {
      const t = [
        { box: [.1, .2, 0, .1, .1, 15], farbe: F.holz[1] }, { box: [1.8, .2, 0, .1, .1, 15], farbe: F.holz[1] }, { box: [.1, .75, 0, .1, .1, 15], farbe: F.holz[1] }, { box: [1.8, .75, 0, .1, .1, 15], farbe: F.holz[1] },
        { box: [.05, .15, 15, 1.9, .75, 3], farbe: '#c98a3c', oben: '#e6bf6e' },
        { box: [.05, .05, 18, 1.9, .08, 26], farbe: '#c9954a', muster: 'bretter' },
        { box: [.2, .4, 18, .3, .25, 5], farbe: '#4b4c66' }, { box: [.25, .35, 23, .2, .35, 2], farbe: '#6f7290' },
        { box: [1.2, .35, 18, .35, .25, 3], farbe: '#2a2a3a', oben: '#c43f3a' },
        { zyl: [1.75, .3, 18, .05, 16], farbe: F.stein[3] }, { zyl: [1.62, .45, 33, .1, 3], farbe: '#f0cf3a' },
      ];
      for (let i = 0; i < 7; i++) t.push({ box: [.25 + i * .22, .14, 30 + (i % 2) * 4, .04, .02, 8], farbe: ['#c43f3a', '#21909a', '#e0a128', '#6a4bb0', '#3f8f3e', '#e2762e', '#2f5fb3'][i] });
      baue(g, P, t, o.r, 2, 1);
    },
  },
  teileregal: {
    name: 'Ersatzteilregal', kategorie: 'Reparatur-Café',
    beschreibung: 'Schubladen voller Schrauben, Federn, Zahnräder und Platinen aus 30 Jahren Elektroschrott. Eine KI kennt den Inhalt jeder Schublade, Yusuf kennt ihn trotzdem besser.',
    groesse: [1, 1], hoch: 48, rand: 4, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => {
      const t = [{ box: [.1, .1, 0, .8, .5, 40], farbe: '#4b4c66' }];
      for (let r = 0; r < 6; r++) for (let k = 0; k < 3; k++) t.push({ box: [.14 + k * .25, .6, 3 + r * 6, .21, .03, 5], farbe: ['#c43f3a', '#21909a', '#e0a128', '#3f8f3e', '#e2762e', '#6a4bb0'][(r + k * 2) % 6] });
      baue(g, P, t, o.r, 1, 1);
    },
  },
  cafetisch: {
    name: 'Cafétisch', kategorie: 'Reparatur-Café',
    beschreibung: 'Wer wartet, bis sein Toaster repariert ist, bekommt Kaffee aus dem Dorf-Röster und Streuselkuchen von Tilde. Die Tischplatte war früher eine Kabeltrommel.',
    groesse: [1, 1], hoch: 22, rand: 6, blockiert: true,
    zeichne: (g, P, o) => baue(g, P, [
      { zyl: [.5, .5, 0, .2, 2], farbe: F.stein[1] }, { zyl: [.5, .5, 2, .05, 11], farbe: F.stein[2] },
      { zyl: [.5, .5, 13, .4, 2], farbe: '#c98a3c', oben: '#e6bf6e' },
      { zyl: [.38, .4, 15, .07, 3], farbe: '#f2f0f5', oben: '#6b4122' }, { zyl: [.62, .58, 15, .07, 3], farbe: '#e86a4a', oben: '#6b4122' },
      { box: [.45, .6, 15, .15, .12, 2], farbe: '#e0b060', oben: '#f4d890' },
    ], 0, 1, 1),
  },

  // ---------------------------------------------------------------- Lindenhaus und Wohnen
  ratstisch: {
    name: 'Der lange Tisch', kategorie: 'Lindenhaus',
    beschreibung: 'Hier sitzt der Dorfrat, wenn es regnet. Jeder hat eine Stimme, auch die Kinder ab zehn. Die KI des Hauses schreibt mit und fasst am Ende zusammen, aber abstimmen dürfen nur Menschen.',
    groesse: [3, 1], hoch: 24, rand: 6, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => baue(g, P, [
      { box: [.15, .15, 0, .1, .1, 13], farbe: F.holz[1] }, { box: [2.75, .15, 0, .1, .1, 13], farbe: F.holz[1] }, { box: [.15, .75, 0, .1, .1, 13], farbe: F.holz[1] }, { box: [2.75, .75, 0, .1, .1, 13], farbe: F.holz[1] },
      { box: [.05, .08, 13, 2.9, .84, 2], farbe: F.holzHell[2], oben: F.holzHell[3] },
      { box: [.4, .3, 15, .3, .4, 1], farbe: '#f2f0f5' }, { box: [1.3, .4, 15, .4, .3, 1], farbe: '#2a2a3a', oben: '#7fe0ff' },
      { zyl: [2.3, .5, 15, .12, 6], farbe: '#e8f0f0', oben: '#70b23c' }, { zyl: [.95, .6, 15, .06, 3], farbe: '#e86a4a' },
    ], o.r, 3, 1),
  },
  dingeregal: {
    name: 'Bibliothek der Dinge', kategorie: 'Lindenhaus',
    beschreibung: 'Warum soll jeder Haushalt eine Bohrmaschine haben, die er zwölf Minuten im Leben benutzt? Hier leiht man Bohrmaschine, Waffeleisen, Zelt, Leiter, Nähmaschine und Schlitten. Seit 2034. Ausleihe per Handy oder bei Hanne.',
    groesse: [1, 1], hoch: 48, rand: 4, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => baue(g, P, [
      { box: [.1, .1, 0, .8, .5, 40], farbe: F.holz[2], muster: 'bretter' },
      { box: [.1, .1, 13, .8, .55, 1], farbe: F.holzHell[2] }, { box: [.1, .1, 26, .8, .55, 1], farbe: F.holzHell[2] },
      { box: [.2, .4, 1, .25, .2, 8], farbe: '#2f5fb3' }, { box: [.55, .4, 1, .25, .2, 10], farbe: '#e8e4d8' },
      { box: [.2, .4, 14, .3, .2, 6], farbe: '#f0cf3a' }, { box: [.25, .45, 20, .06, .06, 4], farbe: '#2a2a3a' }, { box: [.6, .35, 14, .22, .25, 5], farbe: '#4b4c66' },
      { zyl: [.35, .4, 27, .12, 9], farbe: '#3f8f3e' }, { box: [.6, .4, 27, .2, .2, 11], farbe: '#c43f3a' },
    ], o.r, 1, 1),
  },
  pilzregal: {
    name: 'Pilz-Trockenregal', kategorie: 'Wohnen',
    beschreibung: 'Miras Darre: Gitter aus Holz, darunter ein kleiner Lüfter mit Solarstrom. Es riecht nach Steinpilz bis auf die Straße. Ganz oben das Notizbuch Nr. 23 über das Pilznetz im Forst.',
    groesse: [1, 1], hoch: 46, rand: 4, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => {
      const t = [{ box: [.1, .1, 0, .08, .08, 38], farbe: F.holz[1] }, { box: [.82, .1, 0, .08, .08, 38], farbe: F.holz[1] }, { box: [.1, .5, 0, .08, .08, 38], farbe: F.holz[1] }, { box: [.82, .5, 0, .08, .08, 38], farbe: F.holz[1] }];
      for (let r = 0; r < 4; r++) t.push({ box: [.1, .1, 6 + r * 9, .8, .48, 1], farbe: '#d3a865' });
      for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) t.push({ zyl: [.2 + k * .2, .32, 7 + r * 9, .07, 1], farbe: ['#c48a4a', '#e8c8a0', '#a06a3a'][(r + k) % 3] });
      t.push({ box: [.3, .2, 39, .4, .3, 2], farbe: F.dach[2] });
      baue(g, P, t, o.r, 1, 1);
    },
  },
  mikroskop: {
    name: 'Arbeitstisch mit Mikroskop', kategorie: 'Wohnen',
    beschreibung: 'Ein Mikroskop von 1987 vom Flohmarkt, daneben ein Tablet mit der Myzelkarte des Forsts. Hier zeichnet Mira die Pilzfäden ein, die die Sensoren gefunden haben.',
    groesse: [1, 1], hoch: 34, rand: 6, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => baue(g, P, [
      { box: [.12, .12, 0, .1, .1, 13], farbe: F.holz[1] }, { box: [.78, .12, 0, .1, .1, 13], farbe: F.holz[1] }, { box: [.12, .78, 0, .1, .1, 13], farbe: F.holz[1] }, { box: [.78, .78, 0, .1, .1, 13], farbe: F.holz[1] },
      { box: [.02, .02, 13, .96, .96, 2], farbe: '#a0622b', oben: '#c98a3c' },
      { box: [.25, .25, 15, .25, .25, 2], farbe: '#2a2a3a' }, { box: [.32, .3, 17, .1, .1, 10], farbe: '#2a2a3a' }, { box: [.28, .36, 25, .08, .2, 3], farbe: '#4b4c66' },
      { box: [.55, .5, 15, .35, .3, 1], farbe: '#2a2a3a', oben: '#6cf0a8' },
    ], o.r, 1, 1),
  },
};
