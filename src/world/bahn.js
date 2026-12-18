// Halt Lindmoor Süd: das Bindeglied zwischen Dorf und Stadt.
// Südlich des Lindbachs, hinter den Äckern, liegt das Gleis der Holzlandbahn (Reihe 140, quer über die
// ganze Karte, im Westen verschwindet es im Wald Richtung Jena, im Osten Richtung Moorbach).
// Vom Garten führt ein Weg über den Steg am Lindbach (44, 124..125) und durch die Felder zum Bahnsteig.
//
//   Bahnsteig (37..51, 137..139) · Wartehalle (39..41, 137) · Abfahrtsanzeige (43, 137) · Lademast (44, 139)
//   Haltestellenschild (37, 138) · Bank (47..48, 137) · Hecke südlich des Gleises (Reihe 142)
//
// Die Bahn selbst: drei Wagenteile als eigene Figuren (kopfW, mitte, kopfO), jeweils 2 Kacheln lang.
// Ihre Fahrten kommen aus dem Fahrplan (bahn-fahrplan.js).

import { FAHRTEN, GLEIS_Y, HALT, RAND_W, fahrtTeil } from './bahn-fahrplan.js';

export const BAHNSTEIG = { x0: 37, x1: 51, y0: 137, y1: 139 };
export const istBahnsteig = (x, y) => x >= BAHNSTEIG.x0 && x <= BAHNSTEIG.x1 && y >= BAHNSTEIG.y0 && y <= BAHNSTEIG.y1;
export const ZUGANG = [[44, 122], [44, 136]];           // Weg vom Garten über den Steg zum Bahnsteig
export const WARTEN = [[40, 137], [41, 137]];          // Sitzplätze in der Wartehalle (Höhe 7)
export const EINSTIEG = [[43, 139], [45, 139]];        // vor den Türen des Mittelteils

const hash2 = (x, y, s = 0) => { let h = Math.imul(x + 31, 374761393) ^ Math.imul(y + 17, 668265263) ^ Math.imul(s + 1, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

export const BAHN_PLATZIERT = [
  { id: 'steg-lindbach-1', item: 'bachbruecke', pos: [44, 124], variante: 0 },
  { id: 'steg-lindbach-2', item: 'bachbruecke', pos: [44, 125], variante: 1 },
  { id: 'wartehalle', item: 'wartehalle', pos: [39, 137] },
  { id: 'abfahrtsanzeige', item: 'abfahrtsanzeige', pos: [43, 137] },
  { id: 'lademast', item: 'lademast', pos: [44, 139] },
  { id: 'haltschild', item: 'haltschild', pos: [37, 138] },
  { id: 'bank-bahn', item: 'dorfbank', pos: [47, 137], name: 'Bank am Bahnsteig', beschreibung: 'Die Kinder der Dorfschule haben auch hier ein Schild gemacht: „Für Leute, die zu früh sind (Opa Bernd)“.' },
  // Hecke südlich des Gleises: nur Niedriges, damit die Bahn sichtbar bleibt
  ...Array.from({ length: 68 }, (_, i) => 12 + i).filter(x => hash2(x, 142, 4) < .55).map(x => ({ item: 'busch', pos: [x, 142], variante: Math.floor(hash2(x, 142, 5) * 3) })),
  ...Array.from({ length: 68 }, (_, i) => 12 + i).filter(x => hash2(x, 136, 6) < .25 && (x < 42 || x > 46)).map(x => ({ item: 'blumen', pos: [x, 136], variante: Math.floor(hash2(x, 136, 7) * 4) })),
];

// ------------------------------------------------------------------ die drei Wagenteile
const TEILE = { kopfW: -2, mitte: 0, kopfO: 2 };
const NAMEN = { kopfW: 'Wagen Jena', mitte: 'Mittelwagen', kopfO: 'Wagen Moorbach' };
// Zwei Züge, damit keiner am Kartenrand in einer Sekunde wendet: Zug 7 fährt nach Jena, Zug 4 nach Moorbach.
const ZUG = { west: '7', ost: '4' };

function tagesablaufTeil(teil, richtung) {
  const dx = TEILE[teil];
  const steps = [];
  let frei = 0;   // ab hier darf der nächste Schritt beginnen
  for (const f of FAHRTEN.filter(f => f.richtung === richtung)) {
    const pts = fahrtTeil(f, dx);
    if (pts.length < 2) continue;
    const ziel = f.leer ? 'Betriebsfahrt (nicht im Fahrplan)' : `Fährt nach ${f.ziel}`;
    const als = f.leer ? 'leerfahrt' : 'fahren';
    // versteckt an den Rand springen, wo die Fahrt beginnt
    steps.push({ t: Math.max(frei, pts[0][0] - .5), geh: [pts[0][1], GLEIS_Y], flieg: true, tempo: 500, versteckt: true });
    steps.push({ t: pts[0][0], versteckt: false, tu: als, taetigkeit: ziel });
    for (let i = 1; i < pts.length; i++) {
      const [t0, x0] = pts[i - 1], [t1, x1] = pts[i];
      if (x1 === x0) {
        // Halt am Bahnsteig: Türen auf, Bügel hoch, kurz vor der Abfahrt wieder zu
        steps.push({ t: t0, tu: 'halten', taetigkeit: `Hält in Lindmoor Süd und lädt (nach ${f.ziel})` });
        steps.push({ t: t1 - .8, tu: 'schliessen', taetigkeit: `Türen schließen (nach ${f.ziel})` });
        continue;
      }
      steps.push({ t: t0, geh: [x1, GLEIS_Y], flieg: true, als, tempo: Math.abs(x1 - x0) / (t1 - t0), ...(i > 1 && pts[i - 2][1] === x0 ? { taetigkeit: ziel } : {}) });
    }
    const tEnde = pts[pts.length - 1][0];
    steps.push({ t: tEnde, versteckt: true, taetigkeit: f.leer ? 'Unterwegs, nirgends verzeichnet' : `Unterwegs nach ${f.ziel}` });
    frei = tEnde + .01;
  }
  // zurück an den Anfang (Loop)
  steps.push({ t: frei + .5, geh: [RAND_W, GLEIS_Y], flieg: true, tempo: 500 });
  return steps;
}

const bahnProfil = (teil) => ({
  typ: 'Fahrerloser Akku-Triebwagen, Holzlandbahn H2',
  alter: '6 Jahre (gebaut 2036 in Moorbach)',
  charakter: ['pünktlich auf die Sekunde', 'leise', 'grüßt jede Fahrgast-KI mit Namen', 'bremst für Rehe, Hasen und Lene'],
  aussehen: 'Drei Wagenteile in Creme und Waldgrün mit kupferfarbenem Zierstreifen, auf dem Dach ein Moospolster, das im Sommer kühlt und Feinstaub bindet. Vorn eine große Scheibe ohne Fahrer, darüber die Zielanzeige in Bernstein.',
  taetigkeiten: ['pendelt zwischen Jena-Paradies und Moorbach', 'lädt an jedem Halt über den Bügel', 'meldet freie Plätze in den Bestandsfunk'],
  lore: teil === 'mitte'
    ? 'Die Holzlandbahn verlängert seit 2036 die Jenaer Saalbahn bis Moorbach. Gefahren wird sie von ABBE, der Stadt-KI von Jena, über eine Unter-KI namens Weiche. Weiche spricht mit den persönlichen KIs der Fahrgäste: Wer einsteigt, ist angemeldet, bevor er sitzt. Fahrkarten gibt es seit 2034 nicht mehr, der Nahverkehr wird aus der Abgabe auf Roboterstunden bezahlt. Dafür zählt Spur, die Tier-KI von Lindmoor, jeden, der am Halt Lindmoor Süd ein- und aussteigt. Anonym, sagt Hain. Die Zahlen stehen offen im Bestandsfunk, unter „Personen“.'
    : 'Der Wagen hat einen Führerstand, aber seit der ersten Fahrt hat niemand darin gesessen. Die Kinder der Dorfschule winken trotzdem. Das Moos auf dem Dach kommt aus dem Lindmoorer Forst: Mira hat es 2036 ausgesucht, weil es Trockenheit aushält. Im Sommer blüht es gelb.',
  gedanken: teil === 'mitte' ? [
    { von: 0, bis: 600, text: 'Weiche: 38 Plätze frei. Nächster Halt in 9 Minuten. Fahrgast in Wagen 2 hat seine KI stummgeschaltet. Vermerkt.' },
  ] : [
    { von: 0, bis: 600, text: 'Weiche: Gleis frei bis Moorbach. Ein Reh am Kilometer 14,2, Tempo gesenkt.' },
  ],
});

const teilFigur = (teil, richtung) => ({
  id: `bahn${ZUG[richtung]}-${teil.toLowerCase()}`,
  name: `Holzlandbahn H2, Zug ${ZUG[richtung]}, ${NAMEN[teil]}`,
  art: 'bahn',
  aussehen: { teil },
  profil: bahnProfil(teil),
  ki: { name: 'Weiche' },
  start: { pos: [RAND_W, GLEIS_Y], versteckt: true, blick: 'SO', tu: 'fahren', taetigkeit: richtung === 'west' ? 'Unterwegs, kommt aus Moorbach' : 'Unterwegs, kommt aus Jena' },
  tagesablauf: () => tagesablaufTeil(teil, richtung),
});

export const BAHN_FIGUREN = ['west', 'ost'].flatMap(r => ['kopfW', 'mitte', 'kopfO'].map(t => teilFigur(t, r)));
export { HALT };
