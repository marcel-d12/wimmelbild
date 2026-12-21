// Die Holzlandbahn H2 am neuen Bahnhalt Lindmoor (Südende der Dorfstraße, Gleis in Reihe 173).
// Gleicher Fahrplan wie im alten Lindmoor (world/bahn-fahrplan.js), nur auf dem neuen Gleis. Die Abfahrtsanzeige
// liest die Zeiten aus H2 und zeigt deshalb dieselben Abfahrten.
//
//   Bahnsteig (30..57, 170..172) · Wartehalle (38..40, 170), Sitzplätze WARTEN · Abfahrtsanzeige (42, 170)
//   Lademast (44, 172) · Einstieg vor den Türen des Mittelwagens EINSTIEG

import { linie, H2 } from '../world/bahn-fahrplan.js';
import { bahnFiguren } from '../world/bahn.js';
import { GLEIS_Y } from './karte.js';

const fahrten = H2.FAHRTEN.map(({ richtung, an, durch, leer, ziel, halt }) => ({ richtung, an, durch, leer, ziel, halt }));
export const H2_NEU = linie({ name: 'Holzlandbahn H2', gleisY: GLEIS_Y, haltX: 44, halt: 6, randW: 1, randO: 78, fahrten });

export const WARTEN = [[39, 170], [40, 170]];
export const EINSTIEG = [[43, 172], [45, 172]];

// Ankunft (Türen auf) der k-ten Fahrt in Richtung 'west' (nach Jena, aus Moorbach kommend) oder 'ost' (nach Moorbach)
export const fahrtAn = (richtung, k) => H2_NEU.FAHRTEN.filter(f => f.richtung === richtung && !f.leer)[k].an;

export const BAHN_FIGUREN = bahnFiguren(H2_NEU, {
  prefix: 'bahn', zug: { west: '7', ost: '4' }, linienName: 'Holzlandbahn H2', haltName: 'Lindmoor',
  typ: 'Fahrerloser Akku-Triebwagen, Holzlandbahn H2', alter: '6 Jahre (gebaut 2036 in Moorbach)',
  bremstFuer: 'bremst für Rehe, Hasen und Lene',
  taetigkeiten: ['pendelt zwischen Jena-Paradies und Moorbach', 'lädt an jedem Halt über den Bügel', 'meldet freie Plätze in den Bestandsfunk'],
  loreMitte: 'Die Holzlandbahn verlängert seit 2036 die Jenaer Saalbahn bis Moorbach. Gefahren wird sie von ABBE, der Stadt-KI von Jena, über eine Unter-KI namens Weiche. Fahrkarten gibt es seit 2034 nicht mehr, der Nahverkehr wird aus der Abgabe auf Roboterstunden bezahlt. 2041 hat der Dorfrat den Halt vom Feld ans Ende der Dorfstraße verlegen lassen, mit neuer Wartehalle und einem Trinkbrunnen. Hain zählt, wer ein- und aussteigt. Anonym, sagt Hain.',
  loreKopf: 'Der Wagen hat einen Führerstand, aber seit der ersten Fahrt hat niemand darin gesessen. Die Kinder der Dorfschule winken trotzdem. Das Moos auf dem Dach kommt aus dem Lindmoorer Forst: Mira hat es 2036 ausgesucht, weil es Trockenheit aushält.',
  gedankeMitte: 'Weiche: 38 Plätze frei. Nächster Halt in 9 Minuten. Fahrgast in Wagen 2 hat seine KI stummgeschaltet. Vermerkt.',
  gedankeKopf: 'Weiche: Gleis frei bis Moorbach. Ein Reh am Kilometer 14,2, Tempo gesenkt.',
});
