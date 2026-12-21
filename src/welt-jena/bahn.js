// Saalbahn am Jenaer Markt: zwei Gleise am Südrand des Platzes, dazwischen kein Bahnsteig,
// sondern je einer außen. Gleis 1 (Reihe 44) fährt nach Jena-Nord (Richtung -x),
// Gleis 2 (Reihe 45) nach Lobeda (Richtung +x).
//
//   Bahnsteig Nord (18..36, 42..43) für Gleis 1 · Bahnsteig Süd (18..36, 46..47) für Gleis 2
//   Wartehalle (21..23, 42) · Abfahrtsanzeigen (26, 42) und (26, 47) · Lademasten (28, 43) und (28, 46)
//
// Takt 30 s (tagsüber knapp eine Stunde, im echten Jena wären es fünf Minuten: Der Loop rafft).
// Die Bahnen fahren von 5:45 bis kurz nach 22 Uhr.

import { linie } from '../world/bahn-fahrplan.js';
import { bahnFiguren } from '../world/bahn.js';
import { abfahrtsanzeige } from '../catalog/bahn.js';
import { ITEMS } from '../catalog/items.js';

const fahrtenNord = [], fahrtenSued = [];
for (let k = 0; k <= 16; k++) fahrtenNord.push({ richtung: 'west', an: 10 + 30 * k, ziel: 'Jena-Nord' });
for (let k = 0; k <= 15; k++) fahrtenSued.push({ richtung: 'ost', an: 25 + 30 * k, ziel: 'Lobeda' });

export const S1_NORD = linie({ name: 'Saalbahn 1', gleisY: 44, haltX: 28, halt: 5, randW: 0, randO: 63, fahrten: fahrtenNord });
export const S1_SUED = linie({ name: 'Saalbahn 1', gleisY: 45, haltX: 28, halt: 5, randW: 0, randO: 63, fahrten: fahrtenSued });

export const BAHNSTEIGE = [{ x0: 18, x1: 37, y0: 42, y1: 43 }, { x0: 18, x1: 37, y0: 46, y1: 47 }];
export const istBahnsteig = (x, y) => BAHNSTEIGE.some(b => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1);
export const istGleis = (y) => y === 44 || y === 45;
// Einstiege vor den Türen des Mittelteils (Mitte steht bei x = 28)
export const EINSTIEG_NORD = [[27, 43], [29, 43]];
export const EINSTIEG_SUED = [[27, 46], [29, 46]];
export const WARTEN_NORD = [[22, 42], [23, 42]];

ITEMS['anzeige-saalbahn'] = abfahrtsanzeige([S1_NORD, S1_SUED], 'Saalbahn 1, Halt Markt',
  'Saalbahn 1 zwischen Jena-Nord und Lobeda. Am Markt hält sie stündlich in jede Richtung, öfter fährt die Linie 2 am Löbdergraben. Fahrerlos seit 2035, gesteuert von ABBE über ihre Unter-KI Gleis. Bezahlt wird nichts: Der Nahverkehr ist seit 2034 frei, finanziert aus der Abgabe auf Roboterstunden. An der Anzeige klebt ein Zettel: „Gleis zählt mit. Wen eigentlich?“', 112,
  { halt: 'Markt', kurz: '1', zuege: { west: 'saal12-mitte', ost: 'saal9-mitte' }, hinweis: 'Gleis zählt mit' });

export const BAHN_PLATZIERT = [
  { id: 'wartehalle-markt', item: 'wartehalle', pos: [21, 42], name: 'Wartehalle Markt', beschreibung: 'Lärchenholz, Glas, Sedum auf dem Dach. Seit 2036 stehen solche Hallen an jedem Halt in Jena. An der Rückwand hängt ein Stadtplan aus Papier, mit einem gemalten Herz an der Stelle, wo früher das Parkhaus war.' },
  { id: 'anzeige-nord', item: 'anzeige-saalbahn', pos: [26, 42] },
  { id: 'anzeige-sued', item: 'anzeige-saalbahn', pos: [26, 47] },
  { id: 'lademast-nord', item: 'lademast', pos: [28, 43], name: 'Lademast', beschreibung: 'Hier hebt die Saalbahn den Bügel und lädt in fünf Minuten Halt so viel, wie sie bis zum nächsten Halt braucht. Der Strom kommt aus dem Wärmespeicher im Kalk und von den Dächern der Altstadt.' },
  { id: 'lademast-sued', item: 'lademast', pos: [28, 46], variante: 1, name: 'Lademast', beschreibung: 'Wie sein Zwilling auf der anderen Seite. Auf dem Fuß hat jemand mit Kreide geschrieben: „Strom ist Gemeingut. Rechenzeit auch?“' },
  { id: 'haltschild-markt', item: 'haltschild', pos: [19, 43], name: 'Haltestelle Markt', beschreibung: 'Saalbahn 1: Jena-Nord 7 Minuten, Lobeda 12 Minuten, Paradies 2 Minuten. Das grüne H mit dem Blatt kennt man in ganz Thüringen. Darunter klebt ein Aufkleber: „Zweite Stimme: Ja. Weil sie recht hat.“' },
  { id: 'bank-bahnsteig-sued', item: 'dorfbank', pos: [21, 47], r: 2, name: 'Bank am Bahnsteig', beschreibung: 'Eine Bank aus Eichenholz, die Füße aus alten Straßenbahnschienen von 1901.' },
];

const BAHN = {
  linienName: 'Saalbahn 1', haltName: 'Jena, Markt', kiName: 'Gleis',
  typ: 'Fahrerlose Saalbahn, Linie 1', alter: '7 Jahre (gebaut 2035 in Jena-Göschwitz)',
  bremstFuer: 'bremst für Tauben, Kinder und Hanfrieds Brille',
  taetigkeiten: ['fährt zwischen Jena-Nord und Lobeda', 'lädt an jedem Halt über den Bügel', 'meldet freie Plätze in den Bestandsfunk'],
  loreMitte: 'Die Saalbahn ersetzt seit 2035 die alten Straßenbahnen. Sie fährt ohne Fahrer, gesteuert von Gleis, einer Unter-KI von ABBE. Gleis spricht mit den persönlichen KIs der Fahrgäste und weiß, wer einsteigt, bevor er sitzt. Wer seine KI stummschaltet, fährt trotzdem mit, wird aber als „unbekannt, freundlich“ gezählt. Seit dem Streit um die Zweite Stimme kleben an den Fenstern Aufkleber beider Seiten, und Gleis entfernt keine davon.',
  loreKopf: 'Der Führerstand ist leer, aber nicht ungenutzt: Auf der Konsole liegen Kreidezeichnungen von Kindern, die einmal vorn sitzen durften. Das Moos auf dem Dach stammt aus dem Holzland.',
  gedankeMitte: 'Gleis: 112 Plätze frei. Drei Fahrgäste ohne KI. Freundlich, unbekannt. Vermerkt.',
  gedankeKopf: 'Gleis: Taube auf Gleis 1, Abstand 14 Meter. Sie geht nicht. Ich warte.',
};
export const BAHN_FIGUREN = [
  ...bahnFiguren(S1_NORD, { ...BAHN, prefix: 'saal', zug: { west: '12' }, richtungen: ['west'] }),
  ...bahnFiguren(S1_SUED, { ...BAHN, prefix: 'saal', zug: { ost: '9' }, richtungen: ['ost'] }),
];
