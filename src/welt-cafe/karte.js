// Das Café Immergrün: 22×17 Kacheln. Innen x 1..18, y 1..13; Wände bei x = 0 und y = 0 (hinten),
// vorn (x = 19, y = 14) eine niedrige Brüstung mit Blumenkästen und die Tür zur Gasse (15..16, 14).
// Draußen ein Streifen Altstadtpflaster.
//
//   Galerie (Höhe GAL):   x 1..18, y 1..4, Treppe (13..16, 5) von unten rechts nach oben links, Absatz (13, 4)
//   Küche (Kacheln):      x 1..7, y 5..7, Theke davor in Reihe y = 8, Ausgang für das Personal bei x = 8
//   Kaminecke:            Kamin (1, 10..11), Sessel, Teppich, Bücherwand (1, 12..13)
//   Gasträume:            Tische T1..T7 unten, G1..G4 oben (siehe TISCHE)
//
// Orientierung: x wächst nach rechts unten, y nach links unten. Der Betrachter steht vorn (+x, +y),
// darum stehen Wände und Galerie hinten, und vorn ist alles niedrig.

import { ITEMS } from '../catalog/items.js';
import { CAFE_ITEMS, oben, GAL } from '../catalog/cafe.js';

export const GROESSE = [22, 17];
export { GAL };

export function boden(x, y) {
  if (x >= 20 || y >= 15) return 'pflaster';
  if (x >= 1 && x <= 7 && y >= 5 && y <= 7) return 'kacheln';
  return 'parkett';
}

export const PLATZIERT = [];
const setze = (item, pos, extra = {}) => { PLATZIERT.push({ item, pos, ...extra }); return extra.id; };
const O = (item) => oben(item);

// ------------------------------------------------------------------ Wände
// Rückwand rechts (y = 0): Fenster über der Galerie, Bilder, die Uhr, Efeu
const WAND_Y = { 6: 'fensterOben', 9: 'fensterOben', 12: 'fensterOben', 15: 'fensterOben', 8: 'bild', 17: 'bild', 11: 'uhr' };
setze('cafewand', [0, 0], { id: 'wand-ecke-y', daten: { seite: 'y', efeu: 2 } });
setze('cafewand', [0, 0], { id: 'wand-ecke-x', daten: { seite: 'x', efeu: 2 } });
for (let x = 1; x <= 18; x++) {
  const art = WAND_Y[x] || 'paneel';
  setze('cafewand', [x, 0], { id: art.startsWith('fenster') ? 'fenster-y' + x : undefined, zustand: 'nacht',
    daten: { seite: 'y', art, bild: x === 17 ? 1 : 0, z: art === 'uhr' ? GAL + 44 : GAL + 26, efeu: [1, 4, 13, 18].includes(x) ? 1 + (x % 2) : 0 },
    ...(art === 'uhr' ? { name: 'Bahnhofsuhr', beschreibung: 'Aus dem alten Westbahnhof. Geht genau, im Gegensatz zur Uhr auf dem Kaminsims. Rike hat beide behalten, „damit man die Wahl hat“.' } : {}),
    ...(art === 'bild' && x === 8 ? { name: 'Bild: Der Berg', beschreibung: 'Öl auf Leinwand, gemalt von einem Stammgast, der 2033 jede Nacht hier saß und nicht schlafen konnte. Er hat bezahlt, indem er es aufgehängt hat. Seit 2035 schläft er wieder. Er kommt trotzdem.' } : {}),
    ...(art === 'bild' && x === 17 ? { name: 'Bild: Der Kranich', beschreibung: 'Ein Kranich, mit Tusche, auf Papier aus der Buchbinderei, die hier früher war. Signiert mit „H.A. 1989“. Rikes Mutter hat hier gebunden.' } : {}) });
}
// Rückwand links (x = 0): oben ein Fenster, unten Küche, ein großes Fenster, Kamin, Bücher
const WAND_X = { 3: 'fensterOben', 7: 'bild', 8: 'uhr', 9: 'fenster', 13: 'fenster' };
for (let y = 1; y <= 13; y++) {
  const art = WAND_X[y] || 'paneel';
  setze('cafewand', [0, y], { id: art.startsWith('fenster') ? 'fenster-x' + y : undefined, zustand: 'nacht',
    daten: { seite: 'x', art, bild: 2, z: art === 'uhr' ? 76 : 62, efeu: [1, 4, 6, 12].includes(y) ? 1 + (y % 2) : 0 },
    ...(art === 'bild' ? { name: 'Gerahmtes Rezept', beschreibung: 'Butterkuchen nach Henrike Adler senior, handschriftlich, 1976. Mit Fettfleck. Der Fettfleck ist original.' } : {}),
    ...(art === 'uhr' ? { name: 'Küchenuhr', beschreibung: 'Tickt laut. Mateo braucht das Ticken, sagt er, sonst vergisst er den Ofen.' } : {}) });
}
export const FENSTER = PLATZIERT.filter(p => /^fenster-/.test(p.id || '')).map(p => p.id);

// ------------------------------------------------------------------ Galerie, Treppe, Geländer
setze('galerie', [1, 1], { id: 'galerie' });
const STUFEN = { 16: 12, 15: 24, 14: 36, 13: 48 };
for (const [x, h] of Object.entries(STUFEN)) setze('treppenstufe', [+x, 5], { daten: { h } });
for (let x = 1; x <= 18; x++) {
  if (x === 13) continue;   // Treppenabsatz
  setze('galeriegelaender', [x, 4], { daten: { seite: 'y', efeu: [2, 3, 5, 8, 9, 11, 15, 17].includes(x) ? 1 + (x % 2) : 0, blueten: x % 3 === 0 } });
}
for (let y = 1; y <= 4; y++) setze('galeriegelaender', [18, y], { daten: { seite: 'x', efeu: y === 2 ? 2 : 0 } });

// ------------------------------------------------------------------ Küche und Theke
setze('kuehlschrank', [1, 5], { name: 'Kühlschrank', beschreibung: 'Milch vom Gut Thalbürgel, Butter, Sahne für den Kuchen. Er meldet niemandem, was fehlt. Mateo schreibt es auf die Tür, mit Kreide.' });
setze('cafeherd', [2, 5], { id: 'herd', zustand: 'aus' });
setze('arbeitstisch', [4, 5], { variante: 0, name: 'Teigtisch', beschreibung: 'Hier knetet Mateo ab fünf Uhr den Teig für Brot, Butterkuchen und die Zimtschnecken, über die er mit Jola streitet.' });
setze('rueckbuffet', [5, 5], { id: 'siebtraeger', variante: 0, name: 'Siebträgermaschine „Berta“', beschreibung: 'Zwei Brühgruppen, Kupfer, 2019 gebaut, viermal repariert. Es gibt Kaffeeroboter, die besser sind. Rike hat einen ausprobiert. Er war besser. Sie hat ihn zurückgegeben.' });
setze('rueckbuffet', [6, 5], { variante: 1, name: 'Mühle und Tassen' });
setze('rueckbuffet', [7, 5], { variante: 3, name: 'Brot und Croissants', beschreibung: 'Was heute früh aus dem Ofen kam. Was am Abend übrig ist, holt um 22 Uhr die Tafel ab, mit einem Lastenrad, nicht mit einer Drohne.' });
setze('kreidetafel', [4, 5], { id: 'kreidetafel' });
setze('brotofen', [1, 6], { id: 'ofen', zustand: 'aus' });
setze('spuele', [1, 7], { r: 3 });
const THEKE = [0, 1, 2, 4, 3, 0, 5];
THEKE.forEach((v, i) => setze('theke', [1 + i, 8], { variante: v, ...(v === 1 ? { id: 'vitrine', name: 'Kuchenvitrine', beschreibung: 'Butterkuchen, Mohnstreusel, Käsekuchen ohne Boden, und eine Torte, deren Namen nur Mateo kennt. Wer fragt, bekommt eine Geschichte statt einer Antwort.' } : v === 3 ? { id: 'kasse', name: 'Kasse', beschreibung: 'Bezahlt wird mit dem Ring, mit der Uhr oder mit Münzen. Münzen nimmt Jola am liebsten, weil sie klingen.' } : {}) }));

// ------------------------------------------------------------------ Vor der Galerie (unten)
setze('kuebelpflanze', [8, 5], { variante: 2 });
setze('stehlampe', [9, 5], { id: 'lampe-theke', zustand: 'an' });
setze('kuebelpflanze', [10, 5], { variante: 0, name: 'Monstera „Frau Möller“', beschreibung: 'Benannt nach der Vermieterin von 2031, die das Café nicht wollte und dann jeden Sonntag kam. Die Pflanze ist ein Ableger ihrer Monstera.' });
setze('wctuer', [11, 5], { id: 'bad-cafe', zustand: 'frei' });
setze('kuebelpflanze', [12, 5], { variante: 4 });
setze('kuebelpflanze', [18, 5], { variante: 1 });

// ------------------------------------------------------------------ Kaminecke
setze('heizbank', [1, 9], { id: 'fensterbank' });
setze('kamin', [1, 10], { id: 'kamin', zustand: 'glut' });
setze('teppich', [2, 10]);
setze('ohrensessel', [3, 10], { id: 'sessel-rot', r: 1, variante: 0 });
setze('ohrensessel', [3, 11], { id: 'sessel-gruen', r: 1, variante: 1 });
setze('buecherwand', [1, 12], { r: 3, variante: 1 });
setze('stehlampe', [4, 13], { id: 'lampe-kamin', zustand: 'an' });
setze('rundtisch', [2, 12], { id: 'tk', zustand: 'kerze', variante: 1, name: 'Beistelltisch am Kamin', beschreibung: 'Darauf steht immer eine Kerze. Wer hier sitzt, sitzt nicht zum Arbeiten hier.' });

// ------------------------------------------------------------------ Tische unten (Stühle: r = 0 heißt Blick nach +y)
// Jeder Tisch: Platz des Tischs und seine Sitze [x, y, Blick]
export const TISCHE = {};
const tisch = (id, pos, sitze, extra = {}) => {
  setze(extra.oben ? O('rundtisch') : 'rundtisch', pos, { id, zustand: 'leer', variante: extra.variante || 0 });
  const R = { S: 0, W: 1, N: 2, O: 3 };   // Stuhl steht ... vom Tisch: nördlich (y-1) => Blick nach +y (r 0)
  TISCHE[id] = { pos, oben: !!extra.oben, sitze: sitze.map(([dx, dy]) => {
    const r = dy < 0 ? 0 : dx > 0 ? 1 : dy > 0 ? 2 : 3;
    const p = [pos[0] + dx, pos[1] + dy];
    setze(extra.oben ? O('bistrostuhl') : 'bistrostuhl', p, { r, variante: extra.dunkel ? 1 : 0 });
    return { pos: p, blick: pos };
  }) };
};
tisch('t1', [6, 11], [[0, -1], [1, 0], [0, 1], [-1, 0]]);
tisch('t2', [10, 7], [[0, -1], [1, 0], [-1, 0]], { dunkel: true });
tisch('t3', [9, 11], [[0, -1], [1, 0], [0, 1]]);
tisch('t4', [13, 8], [[0, -1], [1, 0], [-1, 0]], { dunkel: true });
tisch('t5', [12, 11], [[0, -1], [1, 0], [-1, 0]]);
tisch('t6', [16, 9], [[0, -1], [1, 0], [-1, 0]], { dunkel: true });
tisch('t7', [16, 12], [[0, -1], [1, 0], [-1, 0]]);
setze('kuebelpflanze', [18, 7], { variante: 0 });
setze('kuebelpflanze', [18, 13], { variante: 2 });
setze('kuebelpflanze', [13, 13], { variante: 4 });
setze('kuebelpflanze', [8, 13], { variante: 3, name: 'Olivenbäumchen „Sokrates“', beschreibung: 'Trägt jedes Jahr genau drei Oliven. Wer sie isst, muss eine Frage beantworten, die Jola stellt. Bisher hat sich niemand getraut.' });
setze('stehlampe', [18, 10], { id: 'lampe-fenster', zustand: 'an' });
setze('stilleschale', [14, 13], { id: 'stille-schale' });

// ------------------------------------------------------------------ Galerie (oben)
setze(O('buecherwand'), [1, 1], { r: 3, variante: 0, daten: { hoch: 62 } });
setze(O('buecherwand'), [2, 1], { r: 0, variante: 1, daten: { hoch: 62 } });
setze(O('ohrensessel'), [2, 3], { id: 'sessel-oben', r: 0, variante: 3 });
setze(O('stehlampe'), [4, 1], { id: 'lampe-oben', zustand: 'an' });
setze(O('kuebelpflanze'), [5, 1], { variante: 2 });
setze(O('kuebelpflanze'), [12, 1], { variante: 1 });
setze(O('kuebelpflanze'), [18, 1], { variante: 0 });
setze(O('kuebelpflanze'), [1, 4], { variante: 4 });
tisch('g1', [7, 2], [[0, -1], [1, 0]], { oben: true });
tisch('g2', [10, 2], [[0, -1], [1, 0]], { oben: true, dunkel: true });
tisch('g3', [15, 2], [[0, -1], [-1, 0]], { oben: true });
tisch('g4', [17, 3], [[0, -1]], { oben: true, dunkel: true });

// ------------------------------------------------------------------ Vorn: Brüstung, Tür, draußen
for (let x = 1; x <= 19; x++) if (x !== 15 && x !== 16) setze('bruestung', [x, 14], { daten: { seite: 'y', blumen: x % 4 !== 1 } });
for (let y = 1; y <= 13; y++) setze('bruestung', [19, y], { daten: { seite: 'x', blumen: y > 4 && y % 3 !== 0 } });
setze('stadtlaterne', [20, 15], { id: 'laterne', zustand: 'an' });
setze('fahrradbuegel', [20, 9]); setze('fahrradbuegel', [20, 11]);
setze('aufsteller', [17, 15]);
setze('kuebelpflanze', [14, 15], { variante: 3 });
setze('kuebelpflanze', [20, 5], { variante: 2 });

// Die Café-Items gehören in den Katalog, sobald alle Galerie-Varianten (oben(...)) angelegt sind
Object.assign(ITEMS, CAFE_ITEMS);

// ------------------------------------------------------------------ Orte für die Abläufe
// Personal: Stehplätze in der Küche und hinter der Theke (Blick auf das Gerät)
export const ORTE = {
  herd: { pos: [2, 6], blick: [2, 5] },
  teig: { pos: [4, 6], blick: [4, 5] },
  ofen: { pos: [2, 6], blick: [1, 6] },
  spuele: { pos: [2, 7], blick: [1, 7] },
  siebtraeger: { pos: [5, 6], blick: [5, 5] },
  muehle: { pos: [6, 6], blick: [6, 5] },
  brot: { pos: [7, 6], blick: [7, 5] },
  kasse: { pos: [5, 7], blick: [5, 8] },
  vitrine: { pos: [2, 7], blick: [2, 8] },
  theke: { pos: [6, 7], blick: [6, 8] },
  bestellen: { pos: [5, 9], blick: [5, 8] },
  bestellen2: { pos: [6, 9], blick: [6, 8] },
  kamin: { pos: [2, 11], blick: [1, 11] },
  fensterbank: { pos: [2, 9], blick: [1, 9] },
  tuerInnen: { pos: [15, 13] },
  tuerAussen: { pos: [15, 15] },
  gasse: { pos: [21, 16] },        // hier kommen alle an und gehen alle weg (versteckt)
  gasseLinks: { pos: [1, 16] },
  klo: { pos: [11, 6], klo: 'bad-cafe' },
  treppeUnten: { pos: [17, 5] },
  treppeOben: { pos: [13, 5] },
  absatz: { pos: [13, 4] },
  sesselRot: { pos: [3, 10], blick: [1, 10] },
  sesselGruen: { pos: [3, 11], blick: [1, 11] },
  sesselOben: { pos: [2, 3], blick: [2, 4] },
};
