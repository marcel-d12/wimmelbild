// Items für Lindmoor neu: Straße und Grundstück (Zäune, Hecken, Mülltonnen, Gullys, Schilder, Laternen),
// die alte Tankstelle, der Friedhof, die Brücke, der Biergarten, der Holzhof-Kran und Gewächshäuser aus Glas.
// Gleicher Stil wie items.js: alles aus 3D-Bausteinen (formen.js) plus Pixel-Details.
// Wird in items.js in den Katalog ITEMS eingemischt.

import { P as F } from './farben.js';
import { px, rect, poly, line, blob, ellipse, shade } from '../engine/pixel.js';
import { baue } from '../engine/formen.js';

const L = (g, a, b, c) => line(g, Math.round(a[0]), Math.round(a[1]), Math.round(b[0]), Math.round(b[1]), c);
const GLASWAND = 44;          // Gewächshäuser sind niedriger als Wohnhäuser
const ALU = '#c4ccd6', ALU_D = '#7c8696';

// ---------------------------------------------------------------- Gewächshaus aus Glas
function glaswand(g, P, o) {
  const d = o.daten || {}, niedrig = o.zustand.startsWith('niedrig'), lit = o.zustand.endsWith('licht');
  const xr = d.w || d.o, yr = d.n || d.s || !xr;
  const xa = d.w ? 0 : .4, xb = d.o ? 1 : .6, ya = d.n ? 0 : .4, yb = d.s ? 1 : .6;
  const H = niedrig ? 8 : GLASWAND;
  const t = [];
  // Sockel aus Klinker, darauf Glas im Alurahmen
  if (xr) t.push({ box: [xa, .4, 0, xb - xa, .2, 8], farbe: '#a8563a', oben: '#c87a5a' });
  if (yr) t.push({ box: [.4, ya, 0, .2, yb - ya, 8], farbe: '#a8563a', oben: '#c87a5a' });
  baue(g, P, t, 0, 1, 1);
  if (niedrig) return;
  const glas = lit ? 'rgba(255,150,220,0.42)' : 'rgba(190,232,236,0.38)';
  if (xr) {
    poly(g, [P(xa, .5, 8), P(xb, .5, 8), P(xb, .5, H), P(xa, .5, H)], glas);
    L(g, P(xa, .5, H), P(xb, .5, H), ALU); L(g, P(xa, .5, 26), P(xb, .5, 26), ALU_D);
    if (!d.w) L(g, P(xa, .5, 8), P(xa, .5, H), ALU); L(g, P(.5, .5, 8), P(.5, .5, H), ALU);
    L(g, P(xa + .1, .5, 30), P(xa + .3, .5, 40), 'rgba(255,255,255,0.7)');
  }
  if (yr) {
    poly(g, [P(.5, yb, 8), P(.5, ya, 8), P(.5, ya, H), P(.5, yb, H)], glas);
    L(g, P(.5, ya, H), P(.5, yb, H), ALU); L(g, P(.5, ya, 26), P(.5, yb, 26), ALU_D);
    L(g, P(.5, .5, 8), P(.5, .5, H), ALU);
  }
}
function glastuer(g, P, o) {
  const d = o.daten || {}, niedrig = o.zustand.startsWith('niedrig');
  const H = niedrig ? 8 : GLASWAND;
  const x = d.achse === 'x';
  baue(g, P, x ? [{ box: [0, .4, 0, .08, .2, H], farbe: ALU_D }, { box: [.92, .4, 0, .08, .2, H], farbe: ALU_D }, { box: [0, .4, 0, 1, .2, 1], farbe: '#6a6a6a' }]
    : [{ box: [.4, 0, 0, .2, .08, H], farbe: ALU_D }, { box: [.4, .92, 0, .2, .08, H], farbe: ALU_D }, { box: [.4, 0, 0, .2, 1, 1], farbe: '#6a6a6a' }], 0, 1, 1);
  if (!niedrig) { if (x) L(g, P(0, .5, H), P(1, .5, H), ALU); else L(g, P(.5, 0, H), P(.5, 1, H), ALU); }
}
export function glasdach(o) {
  const { A, B } = o, hh = Math.round(B * 3.2), z0 = GLASWAND, m = B / 2;
  return {
    name: o.name, kategorie: 'Gebäude', beschreibung: o.beschreibung, vorschau: 'dunkel',
    groesse: [A, B], hoch: z0 + hh + 10, rand: 8, blockiert: false, zustaende: ['dunkel', 'licht'], istDach: true,
    licht: (z) => z === 'licht' ? [{ gx: A / 2, gy: B / 2, z: 30, r: 30 + A * 4, farbe: '255,120,210', staerke: .55 }] : [],
    zeichne: (g, P, oo) => {
      const lit = oo.zustand === 'licht';
      const glas = lit ? 'rgba(255,160,225,0.34)' : 'rgba(200,236,240,0.30)';
      poly(g, [P(0, 0, z0), P(A, 0, z0), P(A, m, z0 + hh), P(0, m, z0 + hh)], 'rgba(170,215,225,0.25)');   // hintere Dachseite
      poly(g, [P(0, B, z0), P(A, B, z0), P(A, m, z0 + hh), P(0, m, z0 + hh)], glas);                       // vordere Dachseite
      poly(g, [P(A, 0, z0), P(A, B, z0), P(A, m, z0 + hh)], glas);                                        // Giebel
      for (let x = 0; x <= A + .01; x += 1) { L(g, P(x, B, z0), P(x, m, z0 + hh), ALU); L(g, P(x, 0, z0), P(x, m, z0 + hh), ALU_D); }
      L(g, P(0, m, z0 + hh), P(A, m, z0 + hh), '#e8eef4'); L(g, P(0, B, z0), P(A, B, z0), ALU); L(g, P(A, 0, z0), P(A, B, z0), ALU);
      L(g, P(A, m, z0), P(A, m, z0 + hh), ALU);
      // Lüftungsklappen, offen
      for (let x = 1.2; x < A - .5; x += 3) { poly(g, [P(x, m + .1, z0 + hh), P(x + .8, m + .1, z0 + hh), P(x + .8, m + .9, z0 + hh - 2), P(x, m + .9, z0 + hh - 2)], 'rgba(230,245,250,0.7)'); }
    },
  };
}

// ---------------------------------------------------------------- Grundstück
// Zaun entlang x (r = 0) oder y (r = 1) durch die Kachelmitte. variante: 0 Latten weiß, 1 Holz, 2 Stabmatten, 3 Feldsteinmauer
function zaunTeile(v, tor) {
  if (v === 3) return [{ box: [0, .3, 0, 1, .4, 14], farbe: '#8a8478', oben: '#a8a296', muster: 'stein' }];
  if (v === 2) return [
    { box: [.02, .45, 0, .06, .1, 26], farbe: '#2e3a34' }, { box: [.92, .45, 0, .06, .1, 26], farbe: '#2e3a34' },
    { flaeche: [[0, .5, 2], [1, .5, 2], [1, .5, 24], [0, .5, 24]], farbe: 'rgba(50,70,60,0.45)' },
    { box: [0, .48, 23, 1, .04, 2], farbe: '#3e4c44' }, { box: [0, .48, 12, 1, .04, 1], farbe: '#3e4c44' },
  ];
  const c = v === 0 ? '#f2eee2' : '#9a6a3a', c2 = v === 0 ? '#c8c2b0' : '#6e4428';
  const t = [{ box: [0, .46, 6, 1, .08, 2], farbe: c2 }, { box: [0, .46, 15, 1, .08, 2], farbe: c2 }];
  if (tor) t.push({ box: [0, .44, 0, .08, .12, 22], farbe: c2 }, { box: [.92, .44, 0, .08, .12, 22], farbe: c2 });
  for (let x = .08; x < .98; x += .18) t.push({ box: [x, .47, 0, .08, .06, v === 0 ? 19 : 18], farbe: c, oben: shade(c, .2) });
  return t;
}
const zaun = (name, beschreibung, tor) => ({
  name, kategorie: 'Grundstück', beschreibung, varianten: 4,
  groesse: [1, 1], hoch: 28, rand: 4, blockiert: !tor, drehbar: true,
  zeichne: (g, P, o) => { baue(g, P, zaunTeile(o.variante, tor), o.r, 1, 1); if (tor && o.variante < 2) { const [x, y] = P(.5, .5, 21); px(g, x, y, F.gold[3]); } },
});

// ---------------------------------------------------------------- Tankstelle
function zapfsaeule(g, P, o) {
  baue(g, P, [
    { box: [.2, .3, 0, .6, .4, 3], farbe: '#8a8a8a' },
    { box: [.28, .34, 3, .44, .32, 34], farbe: '#f2f0f5', oben: '#d8d6dc' },
    { box: [.28, .34, 26, .44, .32, 4], farbe: '#c8383c' },
    { box: [.26, .32, 37, .48, .36, 3], farbe: '#c8383c' },
  ], o.r, 1, 1);
  // eingefrorene Anzeige und ein Schlauch, an dem eine Luftpumpe hängt
  const [x, y] = P(.5, .66, 22);
  rect(g, x - 4, y - 3, 8, 5, '#1e2a24'); px(g, x - 3, y - 2, '#7aff9a'); px(g, x - 1, y - 2, '#7aff9a'); px(g, x + 1, y - 2, '#7aff9a'); px(g, x + 2, y - 2, '#7aff9a');
  const [hx, hy] = P(.72, .5, 18); L(g, [hx, hy], [hx + 4, hy + 10], '#22202c'); L(g, [hx + 4, hy + 10], [hx + 1, hy + 14], '#22202c');
  const [bx, by] = P(.5, .7, 6); blob(g, bx, by, 3, 2, ['#2c6226', '#468a30', '#70b23c'], { rand: o.rand }); px(g, bx - 1, by - 2, '#ffd23f'); px(g, bx + 2, by - 1, '#ff5a7a');
}
function tankdach(g, P, o) {
  const A = 5, B = 4, z = 68;
  baue(g, P, [
    { box: [1.4, 1.85, 0, .2, .3, z], farbe: '#e8e6ea' }, { box: [3.4, 1.85, 0, .2, .3, z], farbe: '#e8e6ea' },
    { box: [0, 0, z, A, B, 9], farbe: '#f2f0f5', oben: '#3b4a5e' },
    { box: [0, 0, z + 2, A, B, 3], farbe: '#c8383c', ohneDeckel: true },
  ], 0, A, B);
  // Solarmodule auf dem Dach (seit 2035)
  for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) poly(g, [P(.3 + i * 1.12, .3 + k * 1.15, z + 10), P(1.3 + i * 1.12, .3 + k * 1.15, z + 10), P(1.3 + i * 1.12, 1.3 + k * 1.15, z + 10), P(.3 + i * 1.12, 1.3 + k * 1.15, z + 10)], k % 2 ? '#1f3470' : '#24408a');
  // Lichtband unter dem Dach
  L(g, P(.2, B, z + 1), P(A - .2, B, z + 1), '#fff2c0');
  // Beschriftung vorn: „PAKETE · LADEN · PENDEL“
  const [x, y] = P(A / 2, B, z + 6);
  for (let i = -18; i <= 18; i += 3) px(g, Math.round(x + i), Math.round(y + i * .5 - 1), '#ffffff');
}
function preismast(g, P, o) {
  baue(g, P, [
    { box: [.35, .35, 0, .3, .3, 70], farbe: '#e8e6ea' },
    { box: [.15, .4, 70, .7, .2, 46], farbe: '#f2f0f5' },
    { box: [.15, .4, 108, .7, .2, 8], farbe: '#c8383c' },
  ], 0, 1, 1);
  const zeile = (z, farbe) => { const [x, y] = P(.5, .6, z); rect(g, Math.round(x) - 7, Math.round(y) - 1, 14, 5, '#1e1f28'); for (let i = 0; i < 4; i++) rect(g, Math.round(x) - 5 + i * 3, Math.round(y), 2, 3, farbe); };
  zeile(98, '#ffb347'); zeile(88, '#ffb347'); zeile(78, '#7aff9a');
}

// Daten für die Tafel des Preismasts (src/anzeigen.js, art 'preis'): oben die eingefrorenen Preise von 2035,
// darunter Tobis kleines Zusatzdisplay mit drei Seiten (Laden, Pakete, Hain). Alles hängt nur an Uhrzeit und Wetter.
// Werte springen in Zehn-Minuten-Schritten, damit die Tafel nicht dauernd neu gebaut wird; die Uhr läuft trotzdem.
const PAKET_KURVE = [[0, 7], [1, 8], [4.5, 26], [8, 25], [10, 15], [12, 11], [14.4, 10], [14.5, 8], [18, 6], [21, 5], [24, 7]];
const LADEPLAN = [   // [ab Uhr, Ladepunkt 1, Ladepunkt 2]: wer gerade hängt
  [0, 'lieferrobo', 'pendel'], [5, 'pendel', null], [7, 'lastenrad', 'pendel'], [10, 'lieferrobo', null],
  [12, 'pendel', 'lastenrad'], [17, null, 'lastenrad'], [20, 'lieferrobo', 'pendel'],
];
const LADER = {   // Name, langsam kW, schnell kW, Akku in kWh
  pendel: ['Pendel', 11, 50, 90], lieferrobo: ['Lieferroboter', 3.7, 3.7, 12], lastenrad: ['Lastenrad', .6, .6, 2.4],
};
const HAIN_NOTIZEN = [
  'Nachts lade ich langsam. Dann bleibt mehr im Speicher für den Morgen.',
  'Die Lieferroboter füllen die Fächer zwischen eins und halb fünf. Sie klingeln nicht, versprochen.',
  'Super 2,19 stimmt seit 2035 nicht mehr. Ich lasse es stehen. Menschen mögen Dinge, die sich nicht ändern.',
  'Wer was bestellt hat, weiß nur die Station. Gitte, das gilt auch für dich.',
  'Unter dem Dach ist es trocken, auch ohne Benzin. Bitte trotzdem nicht auf den Zapfsäulen sitzen.',
  'Eisautomat: Waldmeister ist aus. Nachschub kommt mit dem nächsten Pendel.',
  'Ich lade nie zwei gleichzeitig schnell. Ines hat das so eingestellt. Ich finde es auch vernünftig.',
  'Die Ziffern blinken nachts, seit Tobi sie umprogrammieren wollte. Ich habe beschlossen, das Kunst zu nennen.',
];
function preismastAnzeige(W, wetter, t, uhr) {
  uhr = uhr || wetter?.uhr(t) || '12:00';
  const [hh, mm] = uhr.split(':').map(Number);
  const m10 = Math.floor(mm / 10) * 10, h = hh + m10 / 60;            // auf zehn Minuten gerundet
  const nacht = hh >= 22 || hh < 5;
  const w = W || { wolken: 0, regen: 0, nebel: 0 };
  // Sonne auf dem Dach: 12 Module, 24 kW Spitze, Sonnenaufgang 5:50, Untergang 20:40 (Mitte August)
  const sonne = Math.max(0, Math.sin(Math.PI * (h - 5.85) / 14.8)) ** 1.3;
  const kw = 24 * sonne * (1 - .72 * w.wolken) * (1 - .5 * w.regen) * (1 - .45 * w.nebel);
  // Quartierspeicher: tagsüber voll gesonnt, nachts entladen
  const speicher = Math.round(h < 6 ? 62 - h * 5 : h < 16 ? 32 + (h - 6) * 6.5 * (1 - .4 * w.wolken) : h < 21 ? 97 - (h - 16) * 3 : 82 - (h - 21) * 4);
  // Wer lädt: nie zwei schnell (der erste bekommt den Vorrang)
  const plan = LADEPLAN.filter(p => p[0] <= h).pop();
  let schnellVergeben = nacht;   // nachts lädt alles langsam
  const punkte = [plan[1], plan[2]].map((typ, i) => {
    if (!typ) return { nr: i + 1, frei: true };
    const [name, lang, schnell, akku] = LADER[typ];
    const darfSchnell = !schnellVergeben && schnell > lang;
    if (darfSchnell) schnellVergeben = true;
    const p = darfSchnell ? schnell : lang;
    const seit = h - plan[0] + i * .3;
    const voll = Math.min(100, Math.round(18 + i * 7 + seit * p / akku * 100 * .25));
    if (voll >= 100) return { nr: i + 1, wer: name, kw: '0,2', modus: 'voll', voll };
    return { nr: i + 1, wer: name, kw: p.toFixed(1).replace('.', ','), modus: darfSchnell ? 'schnell' : 'langsam', voll };
  });
  // Paketfächer: Füllstand über den Tag, welche Fächer belegt sind, steht fest (verstreut, nicht der Reihe nach)
  let belegt = 0;
  for (let i = 1; i < PAKET_KURVE.length; i++) {
    const [h0, n0] = PAKET_KURVE[i - 1], [h1, n1] = PAKET_KURVE[i];
    if (h < h1) { belegt = Math.round(n0 + (n1 - n0) * (h - h0) / (h1 - h0)); break; }
  }
  const rang = Array.from({ length: 30 }, (_, i) => i).sort((a, b) => ((a * 37 + 11) % 30) - ((b * 37 + 11) % 30));
  const faecher = Array(30).fill(false);
  for (let k = 0; k < belegt; k++) faecher[rang[k]] = true;
  faecher[3] = h < 14.4;     // Fach 4: Finns Kabel (holt er um 14:20)
  const finnText = h < 14.3 ? 'Fach 4 · Finn · Kabel und Mate · abholbereit' : h < 14.5 ? 'Fach 4 · Finn ist gerade da' : 'Fach 4 · Finn · abgeholt 14:20 (eins war für Pit Sander)';
  return {
    art: 'preis', uhr, nacht,
    preise: [
      { sorte: 'Super E10', wert: '219', neun: true, alt: true, sprich: 'Super E10, 2 Euro 19 und 9 Zehntel' },
      { sorte: 'Diesel', wert: '207', neun: true, alt: true, sprich: 'Diesel, 2 Euro 07 und 9 Zehntel' },
      { sorte: 'Strom', wert: 'frei', sprich: 'Strom frei' },
    ],
    stand: 'Letzte Preisänderung 14.03.2035, 6:02',
    laden: {
      punkte, kw: kw.toFixed(1).replace('.', ','), sonne: Math.min(1, kw / 24), speicher: Math.max(5, Math.min(99, speicher)),
      preis: '0,00 €/kWh', hinweis: kw > 1 ? 'Bezahlt vom Dach. Was übrig ist, geht in den Quartierspeicher.' : 'Die Sonne schläft. Geladen wird aus dem Quartierspeicher, langsam.',
    },
    pakete: { faecher, belegt: faecher.filter(Boolean).length, gekuehlt: 30, naechste: h >= 1 && h < 4.5 ? 'Lieferroboter füllen gerade' : 'Nächste Lieferung ab 1:00', finn: finnText },
    hain: HAIN_NOTIZEN[(Math.floor(h / 3) + (nacht ? 0 : 1)) % HAIN_NOTIZEN.length],
  };
}

// ---------------------------------------------------------------- Friedhof
function grabstein(g, P, o) {
  const v = o.variante;
  const t = [{ box: [.15, .25, 0, .7, .6, 3], farbe: '#5a4a3a', oben: '#4a6a30' }];   // Grabbeet
  if (v === 0) t.push({ box: [.25, .2, 0, .5, .12, 22], farbe: '#9da3b8', oben: '#c4c8d4' });
  else if (v === 1) t.push({ box: [.44, .2, 0, .12, .12, 26], farbe: '#5a3626' }, { box: [.28, .2, 16, .44, .12, 4], farbe: '#5a3626' });
  else if (v === 2) t.push({ box: [.2, .18, 0, .6, .16, 16], farbe: '#3a3b52', oben: '#55576e' });
  else t.push({ box: [.3, .2, 0, .4, .14, 18], farbe: '#d6cfc0', oben: '#ece6d8' });
  baue(g, P, t, o.r, 1, 1);
  const [x, y] = P(.5, .6, 3);
  for (let i = 0; i < 5; i++) px(g, x - 4 + i * 2, y + (i % 2), ['#ff5a7a', '#ffd23f', '#ffffff', '#9a6bff', '#ff8a3a'][(i + v) % 5]);
  if (v % 2 === 0) { const [kx, ky] = P(.62, .55, 3); rect(g, kx, ky - 3, 2, 3, '#c43f3a'); px(g, kx, ky - 4, '#ffd23f'); }   // Grablicht
}

// ---------------------------------------------------------------- Holzhof-Kran
function kran(g, P, o) {
  const H = 132;
  const t = [
    { box: [.2, .2, 0, 1.6, 1.6, 8], farbe: '#9c9a93', oben: '#b0aea6' },
    { box: [.75, .75, 8, .5, .5, H], farbe: '#e0a128' },
    { box: [.55, .55, H + 8, .9, .9, 16], farbe: '#e8e6ea', oben: '#e0a128' },          // Kabine
    { box: [-1.6, .85, H + 18, 2.6, .3, 5], farbe: '#e0a128' },                         // Ausleger nach hinten
    { box: [-1.6, .8, H + 12, .6, .4, 8], farbe: '#6a6a6a' },                            // Gegengewicht
  ];
  baue(g, P, t, 0, 2, 2);
  // Gittermast
  for (let z = 14; z < H; z += 10) { L(g, P(.75, 1.25, z), P(1.25, 1.25, z + 10), '#a8681a'); L(g, P(1.25, 1.25, z), P(1.25, .75, z + 10), '#a8681a'); }
  // Kabinenfenster und Haken
  const [x, y] = P(1.45, 1.1, H + 18); rect(g, Math.round(x) - 3, Math.round(y) - 4, 7, 6, '#9fd4ec'); px(g, Math.round(x) - 2, Math.round(y) - 3, '#e4f4f8');
  const [kx, ky] = P(1.6, 1, H + 18); L(g, [kx, ky], [kx, ky + 40], '#3a3a4a'); rect(g, Math.round(kx) - 2, Math.round(ky) + 40, 4, 3, '#c8383c');
}

export const STRASSEN_ITEMS = {
  glaswand: { name: 'Glaswand', kategorie: 'Gebäude', groesse: [1, 1], hoch: GLASWAND + 6, rand: 4, blockiert: true, zustaende: ['hoch', 'hoch-licht', 'niedrig', 'niedrig-licht'], zeichne: glaswand },
  glastuer: { name: 'Glastür', kategorie: 'Gebäude', groesse: [1, 1], hoch: GLASWAND + 6, rand: 4, blockiert: false, zustaende: ['hoch', 'hoch-licht', 'niedrig', 'niedrig-licht'], zeichne: glastuer },

  zaun: zaun('Gartenzaun', 'Jeder Zaun in Lindmoor ist anders. Hain hat einmal vorgeschlagen, alle gleich zu streichen. Der Dorfrat hat das einstimmig abgelehnt, es war die schnellste Abstimmung seit 2032.'),
  gartentor: zaun('Gartentor', 'Quietscht. Das ist hier eine Art Klingel.', true),
  hecke: {
    name: 'Hecke', kategorie: 'Grundstück', beschreibung: 'Liguster und Hainbuche. Darin wohnen mehr Spatzen als Menschen in Lindmoor.', varianten: 2,
    groesse: [1, 1], hoch: 30, rand: 6, blockiert: true,
    zeichne: (g, P, o) => {
      const c = o.variante ? ['#1d4a24', '#2f6e2c', '#4f9638', '#7cbc46'] : ['#1a3d1e', '#2c6226', '#468a30', '#70b23c'];
      baue(g, P, [{ box: [.05, .05, 0, .9, .9, 20], farbe: c[1], oben: c[2] }], 0, 1, 1);
      const [x, y] = P(.5, .5, 14);
      blob(g, x, y - 4, 11, 7, c, { rand: o.rand, rough: .5 });
      for (let i = 0; i < 6; i++) px(g, Math.round(x - 8 + o.rand() * 16), Math.round(y - 9 + o.rand() * 9), c[3]);
    },
  },
  muelltonnen: {
    name: 'Mülltonnen', kategorie: 'Grundstück', beschreibung: 'Grau, blau, braun, gelb. Jede Tonne meldet ihren Füllstand an Hain, der Sammelroboter kommt nur, wenn mindestens drei im Dorf voll sind. Seitdem trennt Lindmoor sorgfältiger, weil man sieht, wer schlampt.',
    groesse: [2, 1], hoch: 30, rand: 6, blockiert: true, drehbar: true, schatten: [16, 5],
    zeichne: (g, P, o) => {
      const farben = ['#4a4d58', '#2f5fb3', '#7a4a2a', '#e0b828'];
      baue(g, P, farben.map((c, i) => ({ box: [.05 + i * .48, .2, 0, .42, .6, 20], farbe: c, oben: shade(c, .15) })).concat(farben.map((c, i) => ({ box: [.03 + i * .48, .17, 20, .46, .66, 2], farbe: shade(c, -.2) }))), o.r, 2, 1);
      for (let i = 0; i < 4; i++) { const [x, y] = P(.26 + i * .48, .82, 16); px(g, x, y, '#7aff9a'); }
    },
  },
  gully: {
    name: 'Gully', kategorie: 'Straße', beschreibung: 'Darunter läuft das Regenwasser in den Lindbach, vorher durch einen Filter aus Pflanzenkohle. Am Deckel steht „Lindmoor 1911“. Der Deckel ist von 2038, die Gießerei hat die Jahreszahl auf Wunsch nachgemacht.',
    groesse: [1, 1], hoch: 4, rand: 2, blockiert: false, flach: true,
    zeichne: (g, P) => {
      poly(g, [P(.3, .3, 0), P(.7, .3, 0), P(.7, .7, 0), P(.3, .7, 0)], '#2a2b33');
      for (let k = .36; k < .7; k += .08) L(g, P(.33, k, 0), P(.67, k, 0), '#5a5c66');
    },
  },
  poller: {
    name: 'Poller', kategorie: 'Straße', beschreibung: 'Ab hier nur Forstroboter, Lastenräder und Füße.',
    groesse: [1, 1], hoch: 20, rand: 4, blockiert: true,
    zeichne: (g, P) => baue(g, P, [{ zyl: [.5, .5, 0, .13, 14], farbe: '#c8c6c0' }, { zyl: [.5, .5, 8, .14, 3], farbe: '#c8383c' }], 0, 1, 1),
  },
  schild: {
    name: 'Schild', kategorie: 'Straße', beschreibung: 'Ein Straßenschild.', varianten: 6,
    groesse: [1, 1], hoch: 52, rand: 6, blockiert: true,
    zeichne: (g, P, o) => {
      baue(g, P, [{ box: [.46, .46, 0, .08, .08, 44], farbe: '#9da3b8' }], 0, 1, 1);
      const [x, y] = P(.5, .5, 40);
      const v = o.variante;
      if (v === 0) { rect(g, x - 9, y - 4, 18, 6, '#22202c'); rect(g, x - 8, y - 3, 16, 4, '#f2f0f5'); for (let i = 0; i < 6; i++) px(g, x - 6 + i * 2, y - 2, '#22202c'); }        // Straßenname
      else if (v === 1) { rect(g, x - 10, y - 6, 20, 10, '#1e1f28'); rect(g, x - 9, y - 5, 18, 8, '#f0cf3a'); for (let i = 0; i < 6; i++) px(g, x - 6 + i * 2, y - 2, '#22202c'); for (let i = 0; i < 4; i++) px(g, x - 4 + i * 2, y + 1, '#22202c'); }   // Ortsschild
      else if (v === 2) { rect(g, x - 5, y - 6, 10, 10, '#2f5fb3'); poly(g, [[x - 3, y + 2], [x + 3, y + 2], [x, y - 4]], '#f2f0f5'); px(g, x, y - 1, '#22202c'); }   // Fußgängerüberweg
      else if (v === 3) { ellipse(g, x, y - 1, 5.5, 5.5, '#c8383c'); ellipse(g, x, y - 1, 4, 4, '#f2f0f5'); px(g, x - 1, y - 2, '#22202c'); px(g, x + 1, y - 2, '#22202c'); px(g, x - 1, y, '#22202c'); px(g, x + 1, y, '#22202c'); }   // Tempo 30
      else if (v === 4) { rect(g, x - 5, y - 6, 10, 10, '#2f5fb3'); rect(g, x - 1, y - 4, 3, 7, '#f2f0f5'); rect(g, x - 3, y - 4, 7, 2, '#c8383c'); }   // Sackgasse
      else { ellipse(g, x, y - 1, 5.5, 5.5, '#3f8f3e'); ellipse(g, x, y - 1, 4.2, 4.2, '#f0cf3a'); rect(g, x - 2, y - 3, 1, 5, '#3f8f3e'); rect(g, x + 1, y - 3, 1, 5, '#3f8f3e'); rect(g, x - 1, y - 1, 2, 1, '#3f8f3e'); }   // Haltestelle
    },
  },
  pendelhalt: {
    name: 'Pendel-Haltestelle', kategorie: 'Straße',
    beschreibung: 'Hier halten die Pendel, kleine fahrerlose Busse für acht Leute. Man bestellt nicht, man stellt sich einfach hin: Hain sieht, wer wartet, und schickt einen. Nachts dauert es länger, weil Hain dann Strom spart.',
    groesse: [3, 1], hoch: 60, rand: 8, blockiert: false, schatten: [26, 8], versatz: .3, drehbar: true,
    zeichne: (g, P, o) => {
      baue(g, P, [
        { flaeche: [[.1, .12, 2], [2.9, .12, 2], [2.9, .12, 46], [.1, .12, 46]], farbe: 'rgba(170,210,220,0.55)' },
        { box: [.03, .03, 0, .08, .08, 50], farbe: '#3b4a5e' }, { box: [2.89, .03, 0, .08, .08, 50], farbe: '#3b4a5e' },
        { box: [.3, .18, 0, .08, .3, 6], farbe: '#3b4a5e' }, { box: [2.6, .18, 0, .08, .3, 6], farbe: '#3b4a5e' },
        { box: [.2, .15, 6, 2.6, .38, 2], farbe: '#b07d44', oben: '#d3a865' },
        { box: [-.05, -.05, 50, 3.1, 1, 3], farbe: '#3b4a5e', oben: '#3f8f3e' },
        { box: [2.4, .12, 26, .5, .05, 16], farbe: '#1e1f28' },
      ], o.r, 3, 1);
      if (!(o.r & 1)) { const [x, y] = P(2.65, .17, 34); for (let i = 0; i < 3; i++) rect(g, Math.round(x) - 5, Math.round(y) - 4 + i * 3, 9, 1, i ? '#ffb347' : '#7aff9a'); }
    },
  },
  tankdach: {
    name: 'Alte Tankstelle', kategorie: 'Straße',
    beschreibung: 'Bis 2035 die Tankstelle von Lindmoor, die letzte zwischen Jena und Moorbach. Heute: Paketstation, Ladesäulen, Pendel-Haltestelle und ein Automat mit Eis. Das Dach blieb, weil man darunter so gut trocken steht. Oben liegen jetzt Solarmodule, und der Preismast zeigt seit sieben Jahren denselben Preis.',
    groesse: [5, 4], hoch: 92, rand: 10, blockiert: false, versatz: -4.5, schatten: [40, 14],
    zeichne: tankdach,
  },
  zapfsaeule: {
    name: 'Zapfsäule', kategorie: 'Straße',
    beschreibung: 'Die letzte Zapfsäule im Landkreis. Seit 2035 kommt hier kein Benzin mehr heraus, sondern Luft für Lastenradreifen. Die Anzeige ist bei 2,19 stehen geblieben, und niemand will sie reparieren, nicht einmal Yusuf.',
    groesse: [1, 1], hoch: 44, rand: 6, blockiert: true, drehbar: true, zeichne: zapfsaeule,
  },
  preismast: {
    name: 'Preismast', kategorie: 'Straße',
    beschreibung: '„Super 2,19 · Diesel 2,07 · Strom frei“. Die ersten beiden Zeilen sind von 2035 und stimmen nicht mehr, weil es nichts mehr zu kaufen gibt. Die dritte stimmt seit 2036. Tobi hat versucht, die Ziffern umzuprogrammieren, und es nur geschafft, dass sie nachts blinken.',
    groesse: [1, 1], hoch: 122, rand: 10, blockiert: true, schatten: [8, 4], zeichne: preismast,
    // Anklicken öffnet die Tafel: alte Preise in Segmentziffern, darunter Laden, Pakete und Hain (src/anzeigen.js)
    anzeige: preismastAnzeige,
  },
  paketstation: {
    name: 'Paketstation', kategorie: 'Straße',
    beschreibung: 'Dreißig Fächer, jedes mit Kühlung. Die Lieferroboter füllen sie nachts, morgens holt das Dorf ab. Finn kommt fast jeden Tag, meistens wegen Kabeln. Wer was bestellt hat, weiß nur die Station, sagt Hain. Gitte glaubt das nicht.',
    groesse: [3, 1], hoch: 52, rand: 6, blockiert: true, drehbar: true, schatten: [24, 6],
    zeichne: (g, P, o) => {
      baue(g, P, [{ box: [.05, .1, 0, 2.9, .8, 46], farbe: '#e0a128', oben: '#c88a20' }, { box: [0, .05, 46, 3, .9, 3], farbe: '#3b4a5e' }], o.r, 3, 1);
      if (o.r & 1) return;
      for (let c = 0; c < 6; c++) for (let r = 0; r < 4; r++) { const [x, y] = P(.15 + c * .45, .9, 6 + r * 10); poly(g, [[x, y], [x + 6, y + 3], [x + 6, y - 5], [x, y - 8]], shade('#e0a128', r % 2 ? -.12 : -.05)); px(g, Math.round(x + 4), Math.round(y - 2), '#5a3a10'); }
      const [x, y] = P(2.75, .9, 30); rect(g, Math.round(x) - 2, Math.round(y) - 6, 5, 8, '#1e1f28'); px(g, Math.round(x), Math.round(y) - 4, '#7aff9a');
    },
  },
  grabstein: {
    name: 'Grab', kategorie: 'Friedhof', beschreibung: 'Ein Grab auf dem Friedhof von Lindmoor.', varianten: 4,
    groesse: [1, 1], hoch: 30, rand: 4, blockiert: true, drehbar: true, zeichne: grabstein,
  },
  glockenstuhl: {
    name: 'Glockenstuhl', kategorie: 'Friedhof',
    beschreibung: 'Ein Gerüst aus Eichenbalken mit einer Glocke von 1784. Sie läutet nur noch zu Beerdigungen und zum Lindenfest, von Hand. Hanne hat das Seil, und niemand sonst darf ziehen.',
    groesse: [1, 1], hoch: 72, rand: 10, blockiert: true, schatten: [8, 4],
    zeichne: (g, P) => {
      baue(g, P, [
        { box: [.12, .12, 0, .14, .14, 60], farbe: '#5a3626' }, { box: [.74, .12, 0, .14, .14, 60], farbe: '#5a3626' },
        { box: [.12, .74, 0, .14, .14, 60], farbe: '#5a3626' }, { box: [.74, .74, 0, .14, .14, 60], farbe: '#5a3626' },
        { dach: [0, 0, 60, 1, 1, 10], achse: 'x', farbe: '#4b4c66', giebel: '#5a3626' },
      ], 0, 1, 1);
      const [x, y] = P(.5, .5, 44); poly(g, [[x - 4, y + 6], [x + 4, y + 6], [x + 2, y - 3], [x - 2, y - 3]], '#a8681a'); rect(g, x - 5, y + 5, 10, 2, '#e0a128'); px(g, x - 1, y - 1, '#ffd14a');
    },
  },
  gelaender: {
    name: 'Brückengeländer', kategorie: 'Straße', beschreibung: 'Die Lindbachbrücke von 1928, 2033 verbreitert. Unten am Pfeiler steht der Hochwasserstand von 2027, eine Handbreit über dem Gras.',
    groesse: [1, 1], hoch: 26, rand: 4, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => baue(g, P, [
      { box: [0, .35, 0, 1, .3, 6], farbe: '#9c9a93', oben: '#b0aea6' },
      { box: [.05, .44, 6, .08, .12, 14], farbe: '#3b4a5e' }, { box: [.55, .44, 6, .08, .12, 14], farbe: '#3b4a5e' },
      { box: [0, .42, 19, 1, .16, 2], farbe: '#3b4a5e' }, { box: [0, .46, 12, 1, .08, 1], farbe: '#3b4a5e' },
    ], o.r, 1, 1),
  },
  biertisch: {
    name: 'Biertisch', kategorie: 'Biergarten', beschreibung: 'Tisch und zwei Bänke aus Kiefer, seit 1994 jedes Frühjahr neu geölt. Die Kerben in der Tischplatte sind Skatrunden. Kalle sagt, jede Kerbe ist ein Grand mit Vieren.',
    groesse: [2, 1], hoch: 24, rand: 6, blockiert: true, drehbar: true, schatten: [18, 6], versatz: .4,
    zeichne: (g, P, o) => baue(g, P, [
      { box: [.1, .05, 6, 1.8, .18, 2], farbe: '#9a6a3a', oben: '#c8955a' }, { box: [.2, .1, 0, .06, .08, 6], farbe: '#3a3a4a' }, { box: [1.74, .1, 0, .06, .08, 6], farbe: '#3a3a4a' },
      { box: [.1, .77, 6, 1.8, .18, 2], farbe: '#9a6a3a', oben: '#c8955a' }, { box: [.2, .82, 0, .06, .08, 6], farbe: '#3a3a4a' }, { box: [1.74, .82, 0, .06, .08, 6], farbe: '#3a3a4a' },
      { box: [.3, .45, 0, .08, .1, 12], farbe: '#3a3a4a' }, { box: [1.6, .45, 0, .08, .1, 12], farbe: '#3a3a4a' },
      { box: [.05, .3, 12, 1.9, .4, 2], farbe: '#a8743e', oben: '#d4a060' },
    ], o.r, 2, 1),
  },
  sonnenschirm: {
    name: 'Sonnenschirm', kategorie: 'Biergarten', beschreibung: 'Werbung für eine Brauerei aus Moorbach, die es seit 2031 nicht mehr gibt. Ruben findet, der Schirm hält noch.', varianten: 2,
    groesse: [1, 1], hoch: 54, rand: 18, blockiert: true,
    zeichne: (g, P, o) => {
      baue(g, P, [{ box: [.46, .46, 0, .08, .08, 42], farbe: '#e8e6ea' }], 0, 1, 1);
      const [x, y] = P(.5, .5, 42), c = o.variante ? ['#a3263f', '#c8383c', '#e8605a'] : ['#2f6e2c', '#3f8f3e', '#6ab04c'];
      poly(g, [[x - 22, y + 4], [x, y - 8], [x + 22, y + 4], [x, y + 10]], c[1]);
      poly(g, [[x - 22, y + 4], [x, y - 8], [x, y + 10]], c[2]);
      for (let i = -20; i <= 20; i += 4) px(g, x + i, y + 4 + (Math.abs(i) < 2 ? 5 : 0), '#f2f0f5');
    },
  },
  fahrradbuegel: {
    name: 'Fahrradbügel', kategorie: 'Straße', beschreibung: 'Zum Anschließen. Seit es die Lastenrad-Station gibt, schließt hier niemand mehr etwas an, außer Tobi sein Roboterfahrrad.',
    groesse: [1, 1], hoch: 18, rand: 4, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => baue(g, P, [{ box: [.15, .46, 0, .06, .08, 12], farbe: '#9da3b8' }, { box: [.79, .46, 0, .06, .08, 12], farbe: '#9da3b8' }, { box: [.15, .46, 12, .7, .08, 2], farbe: '#9da3b8' }], o.r, 1, 1),
  },
  briefkasten: {
    name: 'Briefkasten', kategorie: 'Straße', beschreibung: 'Wird jeden Dienstag geleert, von einem Menschen. Die Post sagt, aus Tradition. Bernd schreibt jede Woche einen Brief, damit es so bleibt.',
    groesse: [1, 1], hoch: 30, rand: 4, blockiert: true,
    zeichne: (g, P) => { baue(g, P, [{ box: [.45, .45, 0, .1, .1, 14], farbe: '#3a3a4a' }, { box: [.3, .3, 14, .4, .4, 12], farbe: '#f0cf3a', oben: '#e0b828' }], 0, 1, 1); const [x, y] = P(.5, .7, 22); rect(g, x - 2, y, 4, 1, '#22202c'); },
  },
  schuppen: {
    name: 'Gartenschuppen', kategorie: 'Grundstück', beschreibung: 'Rasenmäher (Roboter, kaputt), Rasenmäher (mit Hand, benutzt), Gießkannen, Gummistiefel, ein Wespennest.', varianten: 3,
    groesse: [2, 2], hoch: 50, rand: 8, blockiert: true, drehbar: true, schatten: [18, 8],
    zeichne: (g, P, o) => {
      const c = ['#7a4a2a', '#5f8a2c', '#3b5a7a'][o.variante];
      baue(g, P, [
        { box: [.1, .1, 0, 1.8, 1.8, 28], farbe: c, muster: 'bretter' },
        { dach: [0, 0, 28, 2, 2, 14], achse: 'x', farbe: '#4b4c66', giebel: c },
        { box: [.6, 1.88, 0, .8, .04, 24], farbe: shade(c, -.3) },
      ], o.r, 2, 2);
    },
  },
  container: {
    name: 'Werkstattcontainer', kategorie: 'Holzhof', beschreibung: 'Werkbank, Kettenöl, ein Wasserkocher und ein Kalender von 2034, den Kalle nicht abnimmt. Auf dem Kalender ist der Tag eingekreist, an dem das Sägewerk Moorbach seine Leute entlassen hat.',
    groesse: [3, 2], hoch: 44, rand: 6, blockiert: true, drehbar: true, schatten: [24, 10],
    zeichne: (g, P, o) => {
      baue(g, P, [{ box: [.05, .05, 0, 2.9, 1.9, 36], farbe: '#2f6e8a', oben: '#3b7a96' }], o.r, 3, 2);
      if (o.r & 1) return;
      for (let x = .2; x < 2.9; x += .2) L(g, P(x, 1.95, 2), P(x, 1.95, 34), '#26586e');
      const [x, y] = P(2.2, 1.95, 20); rect(g, Math.round(x) - 4, Math.round(y) - 6, 7, 6, '#9fd4ec');
    },
  },
  kran: {
    name: 'Kran am Holzhof', kategorie: 'Holzhof',
    beschreibung: 'Ein Ladekran von 2019, den die Genossenschaft 2034 gebraucht gekauft hat, als die Roboter des Sägewerks Moorbach einen neuen bekamen. Er hat noch eine Kabine mit Sitz und Hebeln. Kalle Strunk ist der Einzige im Dorf, der ihn fahren kann, und er bringt es gerade Jonte bei.',
    groesse: [2, 2], hoch: 175, rand: 60, blockiert: true, schatten: [30, 10], zeichne: kran,
  },
  schaukel: {
    name: 'Schaukel', kategorie: 'Schule', beschreibung: 'Die Schaukel der Dorfschule. Lene hält den Rekord im Weitspringen, Tobi den im Hochschaukeln, und Hanne hat beides verboten.',
    groesse: [2, 1], hoch: 40, rand: 6, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => {
      baue(g, P, [
        { box: [.05, .4, 0, .1, .2, 34], farbe: '#9a6a3a' }, { box: [1.85, .4, 0, .1, .2, 34], farbe: '#9a6a3a' },
        { box: [0, .42, 34, 2, .16, 3], farbe: '#9a6a3a' },
        { box: [.4, .38, 8, .4, .24, 2], farbe: '#c8383c' }, { box: [1.2, .38, 8, .4, .24, 2], farbe: '#2f5fb3' },
      ], o.r, 2, 1);
      for (const x of [.42, .78, 1.22, 1.58]) L(g, P(x, .5, 10), P(x, .5, 34), '#5a5c66');
    },
  },
};
