// Einrichtung für Lindmoor neu: Arbeitsplätze (Homeoffice, Büro, Prüfplatz), Wohnen, Küche, Schule,
// Praxis, Gasthaus, Kapelle, Gewächshaus und das Hain-Haus. Gleicher Stil wie items.js.
// Drehung wie überall: r = 0 heißt „vorn ist +y“ (wer davor sitzt, sitzt auf der +y-Seite).
// Wird in items.js in den Katalog ITEMS eingemischt.

import { P as F } from './farben.js';
import { px, rect, poly, line, ellipse, shade } from '../engine/pixel.js';
import { baue } from '../engine/formen.js';

const L = (g, a, b, c) => line(g, Math.round(a[0]), Math.round(a[1]), Math.round(b[0]), Math.round(b[1]), c);
const BEIN = '#3a3a4a';

// Bildschirm als flache Tafel an der Rückseite (y klein), leuchtet, wenn an
const schirm = (x, w, z, h, an, farbe = '#7fd4ff') => [
  { box: [x, .12, z, w, .05, h], farbe: '#22202c', oben: '#2e2c3a' },
  { flaeche: [[x + .04, .17, z + 2], [x + w - .04, .17, z + 2], [x + w - .04, .17, z + h - 2], [x + .04, .17, z + h - 2]], farbe: an ? farbe : '#2a3448' },
  { box: [x + w / 2 - .04, .14, z - 4, .08, .06, 4], farbe: '#3a3a4a' },
];

function schreibtisch(g, P, o) {
  const an = o.zustand === 'an', v = o.variante;
  const holz = v === 2 ? F.holz[2] : v === 3 ? '#e8e6ea' : F.holzHell[2];
  const t = [
    { box: [.08, .1, 0, .08, .08, 15], farbe: BEIN }, { box: [1.84, .1, 0, .08, .08, 15], farbe: BEIN },
    { box: [.08, .78, 0, .08, .08, 15], farbe: BEIN }, { box: [1.84, .78, 0, .08, .08, 15], farbe: BEIN },
    { box: [.04, .06, 15, 1.92, .86, 2], farbe: holz, oben: shade(holz, .15) },
  ];
  if (v === 0) t.push(...schirm(.15, .5, 21, 13, an, '#7fd4ff'), ...schirm(.72, .56, 21, 15, an, '#ffb3e6'), ...schirm(1.35, .5, 21, 13, an, '#9affc8'));   // drei Bildschirme
  else if (v === 1) t.push(...schirm(.5, .5, 21, 13, an), ...schirm(1.08, .5, 21, 13, an, '#c8f0a0'));                                                  // zwei Bildschirme
  else if (v === 2) t.push({ box: [.2, .25, 17, .5, .35, 4], farbe: '#f2ecd8' }, { box: [.24, .3, 21, .45, .3, 3], farbe: '#e8dcc0' },                  // Akten und Leselampe
    { box: [1.6, .2, 17, .1, .1, 14], farbe: '#3a3a4a' }, { box: [1.45, .15, 31, .3, .25, 4], farbe: '#3f8f3e' });
  else if (v === 3) t.push({ box: [.3, .3, 17, .7, .45, 10], farbe: '#3a4a5e', oben: '#55657a' }, ...schirm(1.15, .5, 21, 11, an, '#b0ffd8'));           // Prüfkoffer und Laptop
  else t.push({ box: [.3, .3, 17, .5, .4, 8], farbe: '#c8c6c0' }, { box: [1.1, .25, 17, .45, .45, 12], farbe: '#e0a128' });                                // Bastelkram
  baue(g, P, t, o.r, 2, 1);
  // Tastatur, Tasse
  const [kx, ky] = P(1, .62, 17); if (v < 2 || v === 3) { rect(g, Math.round(kx) - 5, Math.round(ky) - 1, 10, 2, '#4a4a5a'); }
  const [tx, ty] = P(1.7, .6, 17); rect(g, Math.round(tx), Math.round(ty) - 3, 2, 3, v === 2 ? '#f2f0f5' : '#c8383c');
  if (v === 4) { const [rx, ry] = P(1.3, .45, 29); rect(g, Math.round(rx) - 2, Math.round(ry) - 4, 4, 4, '#9da3b8'); px(g, Math.round(rx) - 1, Math.round(ry) - 3, '#ff5a5a'); px(g, Math.round(rx) + 1, Math.round(ry) - 3, '#ff5a5a'); }
}

export const EINRICHTUNG = {
  schreibtisch: {
    name: 'Schreibtisch', kategorie: 'Arbeiten', beschreibung: 'Ein Arbeitsplatz.', varianten: 5,
    groesse: [2, 1], hoch: 40, rand: 6, blockiert: true, drehbar: true, zustaende: ['aus', 'an'],
    licht: (z) => z === 'an' ? [{ gx: 1, gy: .3, z: 26, r: 30, farbe: '150,210,255', staerke: .55 }] : [],
    zeichne: schreibtisch,
  },
  buerostuhl: {
    name: 'Bürostuhl', kategorie: 'Arbeiten', beschreibung: 'Mit fünf Rollen und einer Meinung zu jeder Sitzhaltung.',
    groesse: [1, 1], hoch: 28, rand: 4, blockiert: false, drehbar: true,
    zeichne: (g, P, o) => baue(g, P, [
      { box: [.3, .3, 0, .4, .4, 1], farbe: '#2a2a3a' }, { box: [.46, .46, 1, .08, .08, 8], farbe: '#5a5c66' },
      { box: [.22, .22, 9, .56, .56, 3], farbe: '#2f3a4a', oben: '#3a4a5e' },
      { box: [.22, .2, 12, .56, .1, 14], farbe: '#2f3a4a' },
    ], o.r, 1, 1),
  },
  sofa: {
    name: 'Sofa', kategorie: 'Wohnen', beschreibung: 'Weich, durchgesessen, mit einer Decke, die nie gefaltet ist.', varianten: 3,
    groesse: [2, 1], hoch: 26, rand: 6, blockiert: false, drehbar: true, versatz: .5,
    zeichne: (g, P, o) => {
      const c = ['#7a4a8a', '#3f7a5a', '#a86a3a'][o.variante];
      baue(g, P, [
        { box: [.05, .15, 0, 1.9, .75, 8], farbe: shade(c, -.15) },
        { box: [.05, .12, 8, 1.9, .22, 14], farbe: c },
        { box: [.05, .3, 8, .2, .6, 6], farbe: c }, { box: [1.75, .3, 8, .2, .6, 6], farbe: c },
        { box: [.28, .36, 8, .7, .5, 2], farbe: shade(c, .2) }, { box: [1.02, .36, 8, .7, .5, 2], farbe: shade(c, .2) },
        { box: [1.3, .32, 10, .35, .3, 3], farbe: '#efe2c0' },
      ], o.r, 2, 1);
    },
  },
  esstisch: {
    name: 'Esstisch', kategorie: 'Wohnen', beschreibung: 'Hier wird gegessen, gestritten und Post geöffnet.',
    groesse: [2, 1], hoch: 22, rand: 4, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => {
      baue(g, P, [
        { box: [.12, .15, 0, .08, .08, 14], farbe: F.holz[1] }, { box: [1.8, .15, 0, .08, .08, 14], farbe: F.holz[1] },
        { box: [.12, .77, 0, .08, .08, 14], farbe: F.holz[1] }, { box: [1.8, .77, 0, .08, .08, 14], farbe: F.holz[1] },
        { box: [.05, .08, 14, 1.9, .84, 2], farbe: F.holzHell[2], oben: F.holzHell[3] },
      ], o.r, 2, 1);
      const [x, y] = P(1, .5, 16); ellipse(g, x, y, 3, 1.5, '#f2f0f5'); px(g, x - 6, y - 1, '#c8383c'); px(g, x + 6, y, '#3f8f3e');
    },
  },
  kuehlschrank: {
    name: 'Kühlschrank', kategorie: 'Küche', beschreibung: 'Meldet Hain, was fehlt, aber nur, wenn man es erlaubt. Die Hälfte des Dorfs hat es erlaubt. Die andere Hälfte schreibt Zettel.',
    groesse: [1, 1], hoch: 54, rand: 4, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => {
      baue(g, P, [{ box: [.12, .12, 0, .76, .72, 48], farbe: '#e8e6ea', oben: '#f2f0f5' }, { box: [.12, .84, 30, .76, .02, 1], farbe: '#9da3b8' }], o.r, 1, 1);
      if (!o.r) { const [x, y] = P(.3, .86, 22); rect(g, Math.round(x), Math.round(y) - 6, 3, 4, '#f0cf3a'); rect(g, Math.round(x) + 5, Math.round(y) - 4, 3, 3, '#e07aa8'); }
    },
  },
  waschmaschine: {
    name: 'Waschmaschine', kategorie: 'Wohnen', beschreibung: 'Wäscht, wenn der Strom billig ist. Hain sagt Bescheid. Meistens um drei Uhr nachts, und dann schleudert sie.',
    groesse: [1, 1], hoch: 32, rand: 4, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => {
      baue(g, P, [{ box: [.12, .12, 0, .76, .72, 26], farbe: '#f2f0f5', oben: '#e8e6ea' }], o.r, 1, 1);
      if (!o.r) { const [x, y] = P(.5, .86, 12); ellipse(g, x, y, 4.5, 4, '#9da3b8'); ellipse(g, x, y, 3, 2.8, '#6fb4d8'); }
    },
  },
  buecherregal: {
    name: 'Bücherregal', kategorie: 'Wohnen', beschreibung: 'Bücher aus Papier.', varianten: 3,
    groesse: [1, 1], hoch: 56, rand: 4, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => {
      const t = [{ box: [.08, .1, 0, .84, .35, 50], farbe: o.variante === 1 ? '#e8e6ea' : F.holz[2] }];
      const farben = ['#c43f3a', '#21909a', '#e0a128', '#6a4bb0', '#3f8f3e', '#efe2c0', '#2f5fb3', '#7a4a2a'];
      for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) t.push({ box: [.12 + k * .13, .45, 3 + r * 12, .1, .08, 7 + ((k * 5 + r + o.variante) % 3)], farbe: farben[(k * 3 + r * 2 + o.variante) % 8] });
      baue(g, P, t, o.r, 1, 1);
    },
  },
  wiege: {
    name: 'Wiege', kategorie: 'Wohnen', beschreibung: 'Von Pit selbst gebaut, aus einer Birke vom Lindmoorer Forst. Das Mobile darüber hat Imke gebastelt: sieben Holzvögel, einer davon eine Drohne.',
    groesse: [1, 1], hoch: 34, rand: 6, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => {
      baue(g, P, [{ box: [.15, .2, 2, .7, .6, 12], farbe: F.holzHell[3], muster: 'bretter' }, { box: [.2, .25, 13, .6, .5, 1], farbe: '#f7a9cf' }, { box: [.46, .46, 14, .08, .08, 16], farbe: F.holzHell[2] }], o.r, 1, 1);
      const [x, y] = P(.5, .5, 30); L(g, [x - 6, y], [x + 6, y], F.holz[1]); for (const d of [-6, -2, 2, 6]) { px(g, x + d, y + 2, d === 2 ? '#3fc2c0' : '#e0a128'); px(g, x + d, y + 1, '#5a3626'); }
    },
  },
  serverschrank: {
    name: 'Serverschrank', kategorie: 'Hain', beschreibung: 'Hier rechnet Hain. Zwei Schränke, wassergekühlt, die Wärme geht ins Gewächshaus. An der Tür ein Aufkleber von Lene: „Bitte nicht ausschalten, hier wohnt jemand.“',
    groesse: [1, 1], hoch: 58, rand: 4, blockiert: true, drehbar: true, bilder: { standard: 4 },
    licht: () => [{ gx: .5, gy: .8, z: 30, r: 22, farbe: '120,220,255', staerke: .45 }],
    zeichne: (g, P, o) => {
      baue(g, P, [{ box: [.1, .1, 0, .8, .75, 52], farbe: '#22242e', oben: '#2e303c' }], o.r, 1, 1);
      if (o.r & 1) return;
      for (let r = 0; r < 8; r++) for (let k = 0; k < 4; k++) {
        const [x, y] = P(.22 + k * .16, .85, 8 + r * 5.5);
        const an = ((r * 7 + k * 3 + o.frame) % 5) < 2;
        px(g, Math.round(x), Math.round(y), an ? (k === 3 ? '#ffb347' : '#7aff9a') : '#2a5a3a');
      }
    },
  },
  aktenschrank: {
    name: 'Aktenschrank', kategorie: 'Arbeiten', beschreibung: 'Aus Stahl, mit Schloss. Papierakten sind seit 2036 wieder erlaubt, als einzige, die keine KI lesen kann, wenn sie nicht soll.',
    groesse: [1, 1], hoch: 46, rand: 4, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => {
      baue(g, P, [{ box: [.12, .12, 0, .76, .7, 40], farbe: '#7a7d8c', oben: '#9da3b8' }], o.r, 1, 1);
      if (!(o.r & 1)) for (let i = 0; i < 3; i++) { const [x, y] = P(.5, .82, 8 + i * 12); rect(g, Math.round(x) - 3, Math.round(y), 6, 1, '#4b4c66'); px(g, Math.round(x) + 5, Math.round(y) - 4, F.gold[3]); }
    },
  },
  schulpult: {
    name: 'Schulpult', kategorie: 'Schule', beschreibung: 'Ein Pult für ein Kind, mit Tablet in der Platte. Das Tablet erklärt, aber es sagt nie die Lösung. Das hat der Dorfrat 2035 so beschlossen.',
    groesse: [1, 1], hoch: 24, rand: 4, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => baue(g, P, [
      { box: [.15, .15, 0, .06, .06, 12], farbe: BEIN }, { box: [.79, .15, 0, .06, .06, 12], farbe: BEIN },
      { box: [.12, .1, 12, .76, .45, 2], farbe: '#e0b860', oben: '#f0d080' },
      { box: [.3, .2, 14, .4, .25, 1], farbe: '#22202c', oben: '#7fd4ff' },
      { box: [.3, .65, 0, .4, .3, 7], farbe: '#2f5fb3', oben: '#3f74c8' },
    ], o.r, 1, 1),
  },
  tafel: {
    name: 'Tafel', kategorie: 'Schule', beschreibung: 'Halb Kreidetafel, halb Bildschirm. Heute steht drauf: „Darf eine KI abstimmen? Schreibt auf, was ihr glaubt, und warum.“ Darunter neunzehn Antworten in Kinderschrift.',
    groesse: [2, 1], hoch: 50, rand: 6, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => {
      baue(g, P, [{ box: [.1, .1, 0, .08, .08, 44], farbe: BEIN }, { box: [1.82, .1, 0, .08, .08, 44], farbe: BEIN }, { box: [.05, .12, 18, 1.9, .06, 26], farbe: '#2a4a3a', oben: '#5a3626' }], o.r, 2, 1);
      if (o.r & 1) return;
      for (let i = 0; i < 6; i++) { const [x, y] = P(.25 + i * .25, .18, 38 - (i % 3) * 6); rect(g, Math.round(x), Math.round(y), 6, 1, '#e8e4d8'); }
    },
  },
  liege: {
    name: 'Behandlungsliege', kategorie: 'Praxis', beschreibung: 'Mit Papierrolle. Selma reißt nach jedem Patienten ein Stück ab und faltet daraus einen Vogel, den sie Kindern schenkt.',
    groesse: [2, 1], hoch: 22, rand: 4, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => baue(g, P, [
      { box: [.2, .3, 0, .1, .4, 12], farbe: '#9da3b8' }, { box: [1.7, .3, 0, .1, .4, 12], farbe: '#9da3b8' },
      { box: [.05, .15, 12, 1.9, .7, 4], farbe: '#3f8f3e', oben: '#5aae66' },
      { box: [.15, .25, 16, 1.7, .5, 1], farbe: '#f2f0f5' }, { box: [1.55, .2, 16, .35, .6, 4], farbe: '#3f8f3e' },
    ], o.r, 2, 1),
  },
  tresen: {
    name: 'Tresen', kategorie: 'Gasthaus', beschreibung: 'Eiche, 1890. Der Zapfhahn ist von 2037, die Kerben sind älter. Hinter dem Tresen hängt die Kreidetafel mit dem Mittagstisch und eine Liste, wer anschreiben darf. Gerold steht nicht drauf, er muss nicht.',
    groesse: [3, 1], hoch: 42, rand: 6, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => {
      baue(g, P, [
        { box: [.02, .2, 0, 2.96, .7, 20], farbe: '#6a3a22', muster: 'bretter' },
        { box: [0, .15, 20, 3, .8, 3], farbe: '#8a5032', oben: '#a8683e' },
        { box: [1.3, .3, 23, .14, .14, 14], farbe: '#c8d0dc' }, { box: [1.2, .3, 35, .34, .14, 3], farbe: '#c8d0dc' },
        { box: [2.3, .25, 23, .5, .4, 6], farbe: '#2a2a3a', oben: '#3a3a4a' },
      ], o.r, 3, 1);
      for (let i = 0; i < 4; i++) { const [x, y] = P(.3 + i * .18, .5, 23); rect(g, Math.round(x), Math.round(y) - 5, 2, 5, 'rgba(240,200,90,0.9)'); px(g, Math.round(x), Math.round(y) - 6, '#ffffff'); }
    },
  },
  gastroherd: {
    name: 'Großküchenherd', kategorie: 'Gasthaus', beschreibung: 'Sechs Felder, ein Kochroboterarm darüber, den Ruben „Rudi“ nennt. Rudi schneidet, Ruben würzt. So hat es Rubens Mutter Hanne verlangt, als sie ihm das Rezeptbuch gab.',
    groesse: [2, 1], hoch: 44, rand: 6, blockiert: true, drehbar: true, zustaende: ['aus', 'an'],
    zeichne: (g, P, o) => {
      const an = o.zustand === 'an';
      baue(g, P, [
        { box: [.05, .1, 0, 1.9, .8, 18], farbe: '#b8bcc8', oben: '#d0d4dc' },
        { zyl: [.5, .5, 18, .22, 8], farbe: '#8a8e9a', oben: '#5a5e6a' }, { zyl: [1.25, .45, 18, .18, 5], farbe: '#c8383c', oben: '#a3263f' },
        { box: [1.6, .1, 18, .12, .12, 20], farbe: '#5a5c66' }, { box: [1.2, .12, 36, .52, .08, 4], farbe: '#e0a128' },
      ], o.r, 2, 1);
      if (an) { const [x, y] = P(.5, .5, 28); for (let i = 0; i < 3; i++) px(g, Math.round(x) - 2 + i * 2, Math.round(y) - 2 - i * 2, '#f2f0f5'); }
    },
  },
  faesser: {
    name: 'Fässer', kategorie: 'Gasthaus', beschreibung: 'Bier aus Moorbach, Apfelsaft aus Lindmoor, ein Fass ohne Aufschrift. Wer fragt, bekommt von Ruben die Antwort: „Für besondere Abende.“',
    groesse: [1, 1], hoch: 30, rand: 4, blockiert: true,
    zeichne: (g, P) => baue(g, P, [{ zyl: [.32, .35, 0, .26, 16], farbe: '#c8d0dc', oben: '#9da3b8' }, { zyl: [.68, .65, 0, .26, 16], farbe: '#c8d0dc', oben: '#9da3b8' }, { zyl: [.4, .62, 16, .22, 12], farbe: '#8a5032', oben: '#a8683e' }], 0, 1, 1),
  },
  kirchenbank: {
    name: 'Kirchenbank', kategorie: 'Kapelle', beschreibung: 'Eiche, abgesessen. In die dritte Bank hat jemand 1962 „M + B“ geritzt. Bernd sagt, er war es nicht. Er lächelt dabei.',
    groesse: [2, 1], hoch: 26, rand: 4, blockiert: false, drehbar: true, versatz: .6,
    zeichne: (g, P, o) => baue(g, P, [
      { box: [.1, .3, 0, .08, .5, 8], farbe: '#5a3626' }, { box: [1.82, .3, 0, .08, .5, 8], farbe: '#5a3626' },
      { box: [.05, .3, 8, 1.9, .5, 2], farbe: '#7a4a2a', oben: '#9a6a3a' },
      { box: [.05, .15, 8, 1.9, .12, 14], farbe: '#6a3a22' },
    ], o.r, 2, 1),
  },
  altar: {
    name: 'Altar', kategorie: 'Kapelle', beschreibung: 'Ein schlichter Steintisch mit zwei Kerzen und einem Holzkreuz von 1784. Daneben, seit 2039, eine kleine Schale, in die man Zettel legen kann. Hanne leert sie nie.',
    groesse: [2, 1], hoch: 50, rand: 6, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => {
      baue(g, P, [{ box: [.1, .2, 0, 1.8, .6, 18], farbe: '#d6cfc0', oben: '#ece6d8' }, { box: [.95, .3, 18, .1, .1, 24], farbe: '#6a3a22' }, { box: [.8, .3, 34, .4, .1, 4], farbe: '#6a3a22' }], o.r, 2, 1);
      for (const x of [.4, 1.6]) { const [cx, cy] = P(x, .5, 18); rect(g, Math.round(cx), Math.round(cy) - 6, 2, 6, '#f2f0f5'); px(g, Math.round(cx), Math.round(cy) - 8, '#ffd23f'); }
    },
  },
  pflanzen: {
    name: 'Pflanzreihe', kategorie: 'Gewächshaus', beschreibung: 'Tomaten an Schnüren.', varianten: 4,
    groesse: [2, 1], hoch: 36, rand: 6, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => {
      const v = o.variante;
      baue(g, P, [{ box: [.05, .2, 0, 1.9, .6, 6], farbe: '#6a4a2a', oben: '#4a3220' }], o.r, 2, 1);
      const frucht = ['#d6303a', '#3f8f3e', '#e8305a', '#5aae66'][v], hoehe = [28, 22, 8, 12][v];
      for (let i = 0; i < 5; i++) {
        const [x, y] = P(.25 + i * .38, .5, 6);
        for (let k = 0; k < hoehe; k += 3) { px(g, Math.round(x) + ((k / 3) % 2 ? 1 : -1), Math.round(y) - k, F.laub[2 + ((i + k) % 2)]); px(g, Math.round(x), Math.round(y) - k - 1, F.laub[1]); }
        if (v !== 3) for (let k = 0; k < 3; k++) px(g, Math.round(x) + (k % 2 ? 2 : -2), Math.round(y) - 4 - k * hoehe / 3.5, frucht);
        if (v < 2) L(g, [x, y - hoehe], [x, y - hoehe - 6], '#e8e4d8');
      }
    },
  },
  kaffeeautomat: {
    name: 'Kaffeeautomat', kategorie: 'Arbeiten', beschreibung: 'Kaffee für das Pendel. Er fragt nie, ob man Milch will, er weiß es. Kalle hat ihn einmal angeschrien, seitdem bekommt er seinen schwarz, ohne zu fragen.',
    groesse: [1, 1], hoch: 48, rand: 4, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => {
      baue(g, P, [{ box: [.15, .15, 0, .7, .6, 42], farbe: '#3a2a24', oben: '#4a3a30' }], o.r, 1, 1);
      if (!(o.r & 1)) { const [x, y] = P(.5, .76, 28); rect(g, Math.round(x) - 3, Math.round(y) - 5, 6, 5, '#7fd4ff'); const [bx, by] = P(.5, .76, 10); rect(g, Math.round(bx) - 2, Math.round(by) - 3, 4, 3, '#f2f0f5'); }
    },
  },
  pakete: {
    name: 'Pakete', kategorie: 'Wohnen', beschreibung: 'Ungeöffnete Pakete. Auf dem obersten steht „Kabel, 30 m, Glasfaser“.', varianten: 2,
    groesse: [1, 1], hoch: 26, rand: 4, blockiert: true,
    zeichne: (g, P, o) => baue(g, P, [
      { box: [.12, .15, 0, .6, .55, 10], farbe: '#c8a068', oben: '#d8b880' },
      { box: [.3, .3, 10, .45, .45, 8], farbe: '#b8905a', oben: '#c8a068' },
      ...(o.variante ? [{ box: [.2, .4, 18, .3, .3, 5], farbe: '#e8e6ea', oben: '#f2f0f5' }] : []),
    ], 0, 1, 1),
  },
  roboterarm: {
    name: 'Roboterarm', kategorie: 'Arbeiten', beschreibung: 'Ein Leiharm aus der Bibliothek der Dinge.',
    groesse: [1, 1], hoch: 44, rand: 6, blockiert: true, drehbar: true,
    zeichne: (g, P, o) => baue(g, P, [
      { zyl: [.5, .5, 0, .3, 6], farbe: '#3a3a4a', oben: '#4a4a5a' },
      { box: [.42, .42, 6, .16, .16, 18], farbe: '#e0a128' }, { box: [.42, .3, 24, .16, .4, 4], farbe: '#e0a128' },
      { box: [.44, .15, 18, .12, .16, 8], farbe: '#c8d0dc' },
    ], o.r, 1, 1),
  },
};
