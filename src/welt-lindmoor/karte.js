// Lindmoor neu: Karte 80 × 180 Kacheln. Oben (y < 78) liegt unverändert der Lindmoorer Forst mit
// Jorins Hütte (aus world/karte.js), darunter das neue Dorf mit echten Straßen.
//
// Orientierung: x wächst nach rechts unten, y nach links unten. Der Betrachter steht im Süden/Osten (+x, +y).
//   Dorfstraße (Nord–Süd): Gehwege x 40–41 und 46–47, Fahrbahn x 42–45, von y 86 (Waldrand) bis 166 (Bahnhalt)
//   Lindenstraße (West–Ost): Gehwege y 118 und 123, Fahrbahn y 119–122, über die ganze Breite
//   Kirchgasse: Kopfsteinpflaster y 90–92, von der Dorfstraße nach Westen zu Gut Brack, Friedhof und Haus Hollmann
//   Am Anger: Fahrbahn y 100–102 von der Dorfstraße nach Osten, Gehwege y 99 und 103, Wendeplatz im Osten
//   Lindenplatz: x 20–39, y 102–117 · Mühlweg (Kies) y 143–144 nach Osten zum Holzhof
//   Lindbach um y 147, Brücke der Dorfstraße · Bahnhalt Lindmoor: Bahnsteig y 170–172, Gleis y 173
//
// Häuser stehen in haeuser.js, Dinge im Freien unten in PLATZIERT.

import { ITEMS } from '../catalog/items.js';
import { boden as forstBoden, PLATZIERT as FORST_PLATZIERT, wald as forstWald, EFFEKTE as FORST_EFFEKTE } from '../world/karte.js';
import { baueHaus } from '../world/haus.js';
import { HAEUSER, imHaus, im } from './haeuser.js';
import { EINRICHTUNG } from './einrichtung.js';

export const GROESSE = [80, 180];
const [W, H] = GROESSE;
export const DORF_Y = 78;                 // ab hier beginnt das neue Dorf
export const GLEIS_Y = 173;
export { HAEUSER };

const hash2 = (x, y, s = 0) => { let h = Math.imul(x + 31, 374761393) ^ Math.imul(y + 17, 668265263) ^ Math.imul(s + 1, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// ---------- Boden: wird in eine Tabelle gemalt (spätere Schichten übermalen frühere) ----------
const G = Array.from({ length: H }, () => new Array(W).fill('gras'));
const male = (x0, y0, x1, y1, art) => { for (let y = Math.max(DORF_Y, y0); y <= Math.min(H - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) G[y][x] = art; };
const malePunkte = (pkt, art) => { for (const [x, y] of pkt) if (y >= DORF_Y && y < H && x >= 0 && x < W) G[y][x] = art; };
const linie = (punkte) => { const out = []; for (let i = 1; i < punkte.length; i++) { const [x0, y0] = punkte[i - 1], [x1, y1] = punkte[i]; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2; for (let k = 0; k <= n; k++) out.push([Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n)]); } return out; };

export const bachY = (x) => 147.4 + Math.sin(x * .09 + .4) * 1.1;
const istBach = (x, y) => Math.abs(y + .5 - bachY(x + .5)) < 1.1;

// Waldrand: der Forst reicht bis y 83 und franst aus; im Westen ein Streifen Wald bis zum Windbuckel
for (let y = DORF_Y; y < 86; y++) for (let x = 0; x < W; x++) if (y < 80 + hash2(x, y, 2) * 5) G[y][x] = 'wald';
for (let y = 86; y < 100; y++) for (let x = 0; x < 3; x++) if (hash2(x, y, 3) < .7) G[y][x] = 'wald';
// Wiesen und Felder
male(0, 93, 6, 117, 'lichtung');                 // Windbuckel im Westen
male(17, 93, 21, 99, 'lichtung');                // Obstwiese hinter der Backstube
male(0, 150, 39, 161, 'acker'); male(48, 150, 57, 161, 'acker');
male(58, 150, 79, 168, 'lichtung');              // Ostwiese mit Wetterstation und Storch
male(0, 175, 79, 179, 'acker');                  // hinter dem Gleis
male(0, 162, 33, 168, 'gras'); male(54, 162, 57, 168, 'gras');
// Gärten (Beete) und Höfe
male(12, 136, 22, 145, 'gras');                  // Gemeinschaftsgarten (Beete sind Items)
male(64, 134, 79, 142, 'beton');                 // Holzhof
male(3, 89, 16, 89, 'pflaster');                 // Hof vor Gut Brack
male(48, 104, 61, 117, 'beton');                 // Vorplatz der alten Tankstelle
male(61, 104, 68, 104, 'weg');                   // Zugang Hain-Haus
// Lindbach
for (let y = 140; y < 156; y++) for (let x = 0; x < W; x++) if (istBach(x, y)) G[y][x] = 'wasser';
// Wege aus Kies
malePunkte(linie([[42, 78], [42, 85]]), 'weg'); malePunkte(linie([[43, 78], [43, 85]]), 'weg');   // Forstweg zum Wald (Südweg zu Jorin)
male(48, 143, 79, 144, 'weg');                   // Mühlweg
male(24, 143, 39, 144, 'weg');                   // Ufer am Biergarten
male(11, 124, 12, 135, 'weg');                   // Pfad zu Okafors
malePunkte(linie([[60, 88], [58, 84], [60, 79]]), 'weg');   // Miras Abkürzung in den Wald (ihre Pilzrunde)
male(18, 88, 30, 88, 'weg'); male(21, 80, 21, 87, 'weg'); male(27, 80, 27, 87, 'weg');   // Friedhofswege
male(30, 136, 31, 142, 'weg');                   // durch den Biergarten
male(60, 133, 61, 134, 'weg'); male(66, 133, 67, 133, 'weg');
// Lindenplatz (Kopfstein)
male(20, 102, 39, 117, 'pflaster');
male(20, 100, 21, 101, 'pflaster');
// Kirchgasse (Kopfstein, Sackgasse)
male(4, 90, 39, 92, 'pflaster');
// ---- Straßen: erst Gehwege, dann Fahrbahn darüber, dann Zebrastreifen
male(40, 86, 41, 166, 'gehweg'); male(46, 86, 47, 166, 'gehweg');     // Dorfstraße
male(0, 118, 79, 118, 'gehweg'); male(0, 123, 79, 123, 'gehweg');     // Lindenstraße
male(48, 99, 73, 99, 'gehweg'); male(48, 103, 73, 103, 'gehweg');     // Am Anger
male(42, 86, 45, 166, 'fahrbahn');
male(0, 119, 79, 122, 'fahrbahn');
male(48, 100, 77, 102, 'fahrbahn'); male(73, 97, 78, 105, 'fahrbahn'); // Am Anger mit Wendeplatz
male(42, 113, 45, 114, 'zebra');                 // über die Dorfstraße, Platz <-> Tankstelle
male(33, 119, 34, 122, 'zebra');                 // über die Lindenstraße, Platz <-> Gasthaus
// Bahnhalt: Vorplatz, Bahnsteig, Gleis
male(34, 162, 53, 169, 'pflaster');
male(30, 170, 57, 172, 'bahnsteig');
male(0, GLEIS_Y, 79, GLEIS_Y, 'gleis');
male(0, 174, 79, 174, 'gras');
// Häuser: Dielen (Gewächshäuser: Beete)
for (const h of HAEUSER) male(h.pos[0], h.pos[1], h.pos[0] + h.groesse[0] - 1, h.pos[1] + h.groesse[1] - 1, h.art === 'glas' ? 'acker' : 'dielen');

export function boden(x, y) {
  if (y < DORF_Y) return forstBoden(x, y);
  return G[y]?.[x] ?? 'gras';
}
const strasse = (b) => b === 'fahrbahn' || b === 'zebra' || b === 'gehweg' || b === 'beton' || b === 'pflaster' || b === 'bahnsteig' || b === 'gleis';

// ---------- Dinge im Dorf ----------
const P = [];
const setze = (item, pos, extra = {}) => P.push({ item, pos, ...extra });
const reihe = (item, x0, y0, x1, y1, extra = {}, schritt = 1) => { for (let y = y0; y <= y1; y += schritt) for (let x = x0; x <= x1; x += schritt) setze(item, [x, y], extra); };

// --- Straßenmöbel
let nl = 0;
const lat = (x, y) => setze('stadtlaterne', [x, y], { id: 'laterne-' + (++nl) });
for (const y of [89, 97, 105, 128, 136, 152, 160]) lat(40, y);
for (const y of [93, 110, 131, 139, 155, 163]) lat(47, y);
for (const x of [5, 13, 22, 50, 58, 66, 74]) lat(x, 118);
for (const x of [9, 17, 44 + 13, 64, 72]) lat(x, 123);
for (const x of [56, 64]) lat(x, 99);
for (const [x, y] of [[42, 90], [45, 106], [42, 130], [45, 140], [42, 158], [45, 92], [42, 108]]) setze('gully', [x, y]);
for (const [x, y] of [[12, 119], [28, 122], [60, 119], [72, 122], [6, 122], [52, 119]]) setze('gully', [x, y]);
setze('schild', [40, 85], { variante: 1, name: 'Ortsschild', beschreibung: '„Lindmoor, Gemeinde Moorbach, Saale-Holzland-Kreis“. Darunter ein kleineres Schild: „Waldgebiet. Forstroboter haben Vorfahrt.“' });
setze('schild', [1, 117], { variante: 1, name: 'Ortsschild', beschreibung: '„Lindmoor“. Auf der Rückseite: „Jena 15 km“. Jemand hat mit Edding „Abstimmung 10.8.!“ daruntergeschrieben, und Hanne hat es stehen lassen.' });
setze('schild', [79, 124], { variante: 1, name: 'Ortsschild', beschreibung: '„Lindmoor“. Von hier sind es 11 Kilometer nach Moorbach. Die Pendel fahren die Strecke in zwölf Minuten, Jonte mit dem Lastenrad in 31.' });
setze('schild', [41, 112], { variante: 2, name: 'Fußgängerüberweg' }); setze('schild', [46, 115], { variante: 2, name: 'Fußgängerüberweg' });
setze('schild', [35, 118], { variante: 2, name: 'Fußgängerüberweg' }); setze('schild', [32, 123], { variante: 2, name: 'Fußgängerüberweg' });
setze('schild', [46, 88], { variante: 3, name: 'Tempo 30', beschreibung: 'Gilt seit 2031 im ganzen Dorf. Die Pendel fahren ohnehin nur 25, und die Lastenräder halten sich nie daran.' });
setze('schild', [40, 93], { variante: 0, name: 'Straßenschild „Kirchgasse“', beschreibung: '„Kirchgasse – Sackgasse – Friedhof, Gut Brack“.' });
setze('schild', [47, 98], { variante: 4, name: 'Straßenschild „Am Anger“', beschreibung: '„Am Anger“. Der Anger war die Dorfwiese, auf der die Gänse liefen. Heute stehen dort drei Häuser und die alte Tankstelle.' });
setze('schild', [39, 117], { variante: 0, name: 'Straßenschild „Lindenstraße / Dorfstraße“', beschreibung: 'Die einzige Kreuzung in Lindmoor. Eine Ampel gab es nie. Es gab einmal eine Petition für eine Ampel, 2019, mit vier Unterschriften.' });
setze('poller', [42, 85]); setze('poller', [45, 85]);
setze('schild', [44, 84], { variante: 0, name: 'Wegweiser am Waldrand', beschreibung: '„Lindmoorer Forst · Hütte Holt 1,7 km · Pilzkreis · Wildbrücke“. Darunter: „Forstweg. Nur Forstroboter, Lastenräder und Füße.“' });
setze('briefkasten', [41, 116]);
setze('fahrradbuegel', [24, 124]); setze('fahrradbuegel', [26, 124]); setze('fahrradbuegel', [38, 102], { r: 1 });
// Bank und Trinkwasser an der Pendel-Haltestelle
setze('pendelhalt', [47, 107], { id: 'pendelhalt-tankstelle', r: 1 });
setze('schild', [46, 106], { variante: 5, name: 'Haltestelle „Lindmoor Mitte“', beschreibung: 'Pendel nach Moorbach, Bahnhalt und Jena. Man wartet nicht lange. Hain sieht, wer hier steht.' });
// Brücke über den Lindbach
for (let y = 144; y <= 150; y++) if (istBach(40, y) || istBach(41, y) || istBach(46, y) || istBach(47, y)) { setze('gelaender', [40, y], { r: 1 }); setze('gelaender', [47, y], { r: 1 }); }

// --- Lindenplatz
setze('dorflinde', [29, 110], { id: 'dorflinde' });
setze('dorfbank', [27, 107], { id: 'bank-nord', name: 'Bank „Bienenkönigin“', beschreibung: 'Namensschild von Lene, 9: „Hier sitzt die Bienenkönigin (Opa Bernd)“.' });
setze('dorfbank', [26, 110], { id: 'bank-west', r: 3, name: 'Bank „Ruhe bitte“', beschreibung: 'Das Schild haben die Kinder 2040 für Bernd gemalt, weil er hier jeden Mittag schläft.' });
setze('trinkbrunnen', [32, 114]);
setze('marktstand', [22, 112], { id: 'stand-gemuese', variante: 0, name: 'Gemüsestand', beschreibung: 'Tomaten, Salat und Möhren aus dem Gemeinschaftsgarten und Gurken aus Imkes Gewächshaus. Den Preis handeln die Fürsprecher aus.' });
setze('marktstand', [34, 104], { id: 'stand-eier', variante: 1, name: 'Eier und Honig', beschreibung: 'Eier vom Hühnermobil, Honig von Jorins Bienen. Bernd schreibt die Preise trotzdem mit Bleistift ins Heft. „Falls der Strom ausfällt.“' });
setze('marktstand', [36, 108], { id: 'stand-dinge', r: 1, variante: 2, name: 'Tauschregal', beschreibung: 'Bücher, Toaster, Spielzeug: Was repariert ist und keiner mehr braucht, kommt hierher. Nimm eins, bring eins.' });
setze('dorfanzeige', [21, 104], { id: 'dorfanzeige', name: 'Dorfanzeige Hain', beschreibung: 'Die Anzeige von Hain, der Dorf-KI. Wetter, Bestandsfunk, Pendel, und seit einer Woche oben in Grün: „Abstimmung über Hains Stimme im Dorfrat: Sonntag, 10. August, 15 Uhr, Lindenhaus“.' });
for (const [i, [x, y]] of [[23, 103], [38, 104], [23, 116], [38, 116]].entries()) setze('laterne', [x, y], { id: 'platz-laterne-' + i });
setze('blumen', [24, 103], { variante: 1 }); setze('blumen', [37, 103], { variante: 2 }); setze('blumen', [20, 108], { variante: 3 }); setze('blumen', [20, 114], { variante: 0 });
setze('diagnoseklo', [39, 110], { id: 'klo-platz', r: 3, zustand: 'frei' });
setze('muelltonnen', [30, 102], { name: 'Mülleimer am Platz' });

// --- Kirchgasse: Gut Brack, Friedhof, Haus Hollmann
setze('zaun', [3, 89], { r: 0, variante: 3 }); setze('zaun', [16, 89], { r: 0, variante: 3 });
setze('lastenrad', [8, 89], { name: 'Lastenrad der Genossenschaft', beschreibung: 'Mit dem Logo der Forstgenossenschaft. Gerold fährt es nicht, Wanda jeden Tag.' });
setze('muelltonnen', [10, 89], { r: 0 });
setze('obstbaum', [1, 91]); setze('obstbaum', [1, 88], { variante: 1 });
setze('kleinwindrad', [3, 96]); setze('kleinwindrad', [2, 104]); setze('kleinwindrad', [4, 112]);
// Friedhofsmauer und Gräber
for (let x = 18; x <= 30; x++) if (x !== 21 && x !== 27) setze('zaun', [x, 89], { r: 0, variante: 3 });
for (let y = 79; y <= 88; y++) { setze('zaun', [17, y], { r: 1, variante: 3 }); setze('zaun', [31, y], { r: 1, variante: 3 }); }
const GRAEBER = [
  [[25, 81], 0, 'Grab Marianne Kowalczyk', '„Marianne Kowalczyk, 1965–2034. Sie wusste, wann es regnet.“ Bernd kommt jeden Sonntag, setzt sich auf die Mauer und erzählt ihr das Wetter der Woche.'],
  [[25, 83], 2, 'Grab Alwin Holt', '„Alwin Holt, 1951–2030, Förster.“ Jorins Großvater. Auf dem Grab wächst eine kleine Fichte, die niemand gepflanzt hat.'],
  [[25, 85], 3, 'Grab Familie Brack', '„Familie Brack“. Sieben Namen, der letzte: Helene Brack, 1979–2035, Gerolds Frau. Daneben ist Platz frei. Gerold hat ihn 2041 reservieren lassen.'],
  [[29, 81], 1, 'Grab Familie Voss', 'Rubens Vater, Henning Voss, 1969–2031. Hanne gießt jeden Mittwoch, auch wenn es regnet.'],
  [[29, 83], 0, 'Grab ohne Namen', 'Ein Stein ohne Namen, nur eine Jahreszahl: 2027. Lindmoor erzählt sich verschiedene Geschichten darüber. Keine stimmt.'],
  [[29, 85], 2, 'Grab Familie Strunk', 'Kalles Eltern. Die Blumen sind aus Plastik. Kalle sagt, die echten hätten die Rehe gefressen.'],
  [[23, 87], 3, 'Grab Familie Sander', 'Nicht Pits Familie, eine ältere Sander-Linie. Imke pflegt es trotzdem, „damit es nicht so allein ist“.'],
  [[19, 87], 1, 'Grab Familie Hollmann', 'Gittes Mann, Konrad Hollmann, 1971–2036. Er war Lehrer in Jena. Gitte ist seinetwegen aufs Dorf gezogen, nachdem er gestorben war.'],
];
for (const [pos, v, name, beschreibung] of GRAEBER) setze('grabstein', pos, { variante: v, name, beschreibung });
for (const [x, y] of [[28, 79], [25, 79], [29, 87], [19, 79], [30, 81]]) setze('grabstein', [x, y], { variante: (x + y) % 4 });
setze('glockenstuhl', [18, 85], { id: 'glocke' });
setze('dorfbank', [28, 87], { r: 1, name: 'Bank auf dem Friedhof', beschreibung: 'Sonntags sitzt hier Bernd. An anderen Tagen niemand, nur Socke, die Katze.' });
setze('laubbaum', [18, 80], { variante: 3, name: 'Friedhofslinde', beschreibung: 'Die kleine Schwester der Dorflinde, 1850 gepflanzt.' });
// Haus Hollmann: Rosengarten
for (let x = 32; x <= 39; x++) if (x !== 35) setze('zaun', [x, 89], { r: 0, variante: 0 });
setze('gartentor', [35, 89], { r: 0, variante: 0 });
for (const [x, y, v] of [[33, 88, 0], [34, 88, 1], [36, 88, 2], [37, 88, 3], [38, 88, 1], [39, 88, 0]]) setze('blumen', [x, y], { variante: v, name: 'Rose', beschreibung: 'Jede Rose hat ein Namensschild. Diese heißt „Indizienkette“.' });
setze('muelltonnen', [30, 85], { r: 1 });

// --- Backstube und Café (Rückseite an der Kirchgasse)
setze('regentank', [21, 94], { name: 'Zisterne der Backstube' });
setze('muelltonnen', [24, 93], { r: 0 });
setze('obstbaum', [18, 95]); setze('obstbaum', [20, 98], { variante: 1 }); setze('obstbaum', [17, 98]);
setze('ladesaeule', [38, 92], { name: 'Ladesäule am Café', beschreibung: 'Hier lädt Yusuf reparierte Akkus für den ersten Test.' });
setze('muelltonnen', [32, 92], { r: 0 });
setze('hocker', [29, 102], { name: 'Tildes Hocker' });
setze('cafetisch', [33, 102]); setze('stuhl', [32, 102], { r: 1 }); setze('stuhl', [34, 102], { r: 3 });
setze('cafetisch', [37, 103], { name: 'Schachtisch vor dem Café', beschreibung: 'Hier spielen Gitte und Yusuf jeden Nachmittag um drei. Gitte gewinnt, Yusuf repariert hinterher die Figuren, die sie vor Freude umwirft.' });
setze('stuhl', [36, 103], { r: 3 }); setze('stuhl', [38, 103], { r: 1 });

// --- Lindenhaus: Schulhof
setze('schaukel', [9, 115]); setze('schaukel', [13, 115]);
setze('hochbeet', [16, 115], { name: 'Hochbeet der Dorfschule', beschreibung: 'Kürbisse mit Namen. Der größte heißt „Bernd“.' });
setze('bienenstock', [7, 116], { name: 'Bienenkorb der Dorfschule' });
setze('vogelhaus', [18, 116], { name: 'Schwalbenhotel' });
setze('muelltonnen', [7, 98], { r: 0 });
setze('fahrradbuegel', [19, 115], { r: 1 }); setze('fahrradbuegel', [19, 114], { r: 1 });

// --- Am Anger: Mira, Kalle, Wiebke
const vorgarten = (x0, x1, y, tor, variante) => { for (let x = x0; x <= x1; x++) setze(x === tor ? 'gartentor' : 'zaun', [x, y], { r: 0, variante }); };
vorgarten(48, 56, 98, 52, 1); vorgarten(57, 65, 98, 60, 0); vorgarten(66, 72, 98, 71, 2);
for (let y = 86; y <= 97; y++) { setze('hecke', [57, y], { variante: 1 }); setze('hecke', [66, y]); }
setze('pilzregal', [50, 94], { name: 'Miras Trockenregal', beschreibung: 'Hier trocknen Steinpilze, Maronen und ein Pilz, den Mira noch nicht bestimmen konnte. Sie nennt ihn „Hans“.' });
setze('gemuesebeet', [53, 95], { variante: 1 }); setze('obstbaum', [55, 94], { variante: 1 });
setze('kompost', [49, 96]); setze('muelltonnen', [53, 97], { r: 0 });
setze('schubkarre', [62, 95]); setze('totholz', [63, 96], { name: 'Holzhaufen', beschreibung: 'Kalles Brennholz. Er hackt es selbst, mit der Hand. Ein Holzspalter steht daneben, unbenutzt.' }); setze('muelltonnen', [62, 97], { r: 0 });
setze('schuppen', [58, 95], { variante: 0, name: 'Kalles Schuppen', beschreibung: 'Darin: ein Moped von 1997, ohne Benzin, poliert.' });
setze('waescheleine', [68, 95]); setze('blumen', [72, 95], { variante: 2 }); setze('muelltonnen', [70, 97], { r: 0 });
setze('regentank', [74, 93]);
// Wendeplatz und Wiese im Osten
setze('obstbaum', [79, 95]); setze('obstbaum', [76, 90], { variante: 1 }); setze('obstbaum', [78, 108]);

// --- Alte Tankstelle
setze('tankdach', [50, 109], { id: 'tankdach' });
setze('zapfsaeule', [51, 111], { id: 'zapfsaeule-1' }); setze('zapfsaeule', [53, 111], { id: 'zapfsaeule-2' });
setze('preismast', [48, 116], { id: 'preismast' });
setze('paketstation', [55, 104], { id: 'paketstation', r: 1 });
setze('ladesaeule', [58, 108], { name: 'Ladesäule', beschreibung: 'Für Pendel, Lieferroboter und Lastenräder. Hain verteilt den Strom so, dass nie zwei gleichzeitig schnell laden. Ines hat das so eingestellt, sagt sie.' });
setze('ladesaeule', [58, 111], { name: 'Ladesäule' });
setze('muelltonnen', [49, 108], { r: 0 });
setze('quartierspeicher', [58, 114]);
// Hain-Haus und Gewächshaus
setze('hecke', [62, 104]); setze('hecke', [62, 105]); setze('hecke', [62, 108]); setze('hecke', [62, 109]);
setze('wetterstation', [66, 112], { name: 'Wetterstation Lindmoor', beschreibung: 'Die offizielle Station des Dorfs, Teil des Wetterdienstes und Hains Augen in den Himmel. Bernd liest sie jeden Morgen ab, obwohl sie das allein kann. „Kontrolle“, sagt er, und schreibt es in sein Heft. In elf von zwanzig Nächten stimmt sein Heft nicht mit Hain überein.' });
setze('kleinwindrad', [73, 113]);

// --- Gasthaus und Biergarten
for (const [x, y, r] of [[26, 138, 0], [26, 140, 0], [33, 138, 0], [33, 140, 0], [36, 138, 0], [36, 140, 0], [26, 142, 0], [36, 142, 0]]) setze('biertisch', [x, y], { r });
setze('sonnenschirm', [29, 139]); setze('sonnenschirm', [35, 141], { variante: 1 }); setze('sonnenschirm', [29, 142], { variante: 1 });
setze('laubbaum', [23, 143], { variante: 5, name: 'Kastanie im Biergarten', beschreibung: 'Gepflanzt 1890, als das Gasthaus eröffnet hat. Im Herbst sammelt Lene die Kastanien und verkauft sie am Tauschregal für nichts.' });
setze('hecke', [39, 137]); setze('hecke', [39, 138]); setze('hecke', [39, 140]); setze('hecke', [39, 141]); setze('hecke', [39, 142]);
setze('muelltonnen', [22, 135], { r: 1 }); setze('muelltonnen', [22, 131], { r: 1, name: 'Mülltonnen des Gasthauses' });
setze('lastenrad', [37, 124], { name: 'Rubens Lastenrad', beschreibung: 'Für Getränke aus Moorbach. Ruben könnte sie liefern lassen. Er fährt lieber selbst, sagt, es sei wegen der Bewegung.' });
// Gesundheitsstation
setze('ladesaeule', [21, 124], { name: 'Ladesäule an der Praxis', beschreibung: 'Reserviert für den Rettungswagen. Er war dieses Jahr zweimal hier.' });
setze('hecke', [12, 134]); setze('hecke', [22, 126]); setze('hecke', [22, 128]);
// Voss und Okafor
vorgarten(3, 10, 124, 5, 0);
setze('muelltonnen', [7, 133], { r: 0 }); setze('schuppen', [1, 133], { variante: 2 });
setze('fahrradbuegel', [9, 133]);
setze('hecke', [3, 134]); setze('hecke', [4, 134]); setze('hecke', [6, 134]); setze('hecke', [9, 134]); setze('hecke', [10, 134]);
setze('huehnermobil', [5, 144], { id: 'huehnermobil' });
setze('muelltonnen', [1, 140], { r: 1 }); setze('regentank', [2, 136]);
// Gemeinschaftsgarten
for (const [x, y, v] of [[13, 137, 0], [16, 137, 1], [19, 137, 2], [13, 139, 2], [16, 139, 0], [19, 139, 1], [13, 141, 1], [16, 141, 2], [19, 141, 0]]) setze('gemuesebeet', [x, y], { variante: v });
setze('kompost', [22, 144]); setze('regentank', [12, 144], { name: 'Gartenzisterne' }); setze('bienenstock', [14, 145]); setze('bienenstock', [16, 145]);

// --- Bernd, Sander, Hofladen
vorgarten(49, 55, 124, 51, 0);
setze('dorfbank', [52, 133], { name: 'Bernds Gartenbank', beschreibung: 'Von hier sieht Bernd über die Ostwiese bis zur Wetterstation. Wenn er hier sitzt, schreibt er.' });
setze('gemuesebeet', [49, 134], { variante: 2 }); setze('obstbaum', [59, 141]); setze('muelltonnen', [56, 125], { r: 1 });
setze('hecke', [57, 125]); setze('hecke', [57, 126]); setze('hecke', [57, 129]); setze('hecke', [57, 130]); setze('hecke', [57, 131]);
setze('lastenradstation', [48, 142], { id: 'lastenradstation' });
vorgarten(59, 67, 124, 62, 1);
setze('muelltonnen', [65, 133], { r: 0 }); setze('schuppen', [68, 133], { variante: 1, name: 'Gärtnerschuppen' });
setze('hochbeet', [65, 136]); setze('hochbeet', [65, 138]);
setze('schild', [63, 134], { variante: 0, name: 'Schild „Hofladen“', beschreibung: '„Hofladen Sander. Offen, wenn offen ist.“' });
// Holzhof
setze('holzhof', [73, 135], { id: 'holzhof' });
setze('kran', [69, 135], { id: 'kran' });
setze('container', [74, 139], { id: 'container' });
setze('quartierspeicher', [65, 141]);
setze('ladesaeule', [64, 139], { name: 'Ladesäule am Holzhof', beschreibung: 'Hier laden Kiepe und Kraxe, die Tragroboter der Genossenschaft, zwischen den Fuhren.' });
setze('nasszelle', [79, 140], { id: 'bad-holzhof', r: 1, zustand: 'frei', name: 'Nasszelle am Holzhof' });

// --- Bach, Felder, Wiese
setze('pegelmesser', [52, 146]); setze('storchenmast', [70, 158], { id: 'storchenmast' });
for (const x of [6, 15, 26, 52, 61, 68, 77]) setze('schilf', [x, Math.round(bachY(x) + 1.6)]);
for (const x of [3, 19, 33, 58, 73]) setze('schilf', [x, Math.round(bachY(x) - 1.8)]);
setze('obstbaum', [62, 152]); setze('obstbaum', [66, 163], { variante: 1 }); setze('obstbaum', [76, 151]);

// --- Bahnhalt Lindmoor
setze('wartehalle', [38, 170], { id: 'wartehalle', name: 'Wartehalle Lindmoor' });
setze('abfahrtsanzeige', [42, 170], { id: 'abfahrtsanzeige' });
setze('lademast', [44, 172], { id: 'lademast' });
setze('haltschild', [36, 171], { id: 'haltschild' });
setze('dorfbank', [47, 170], { id: 'bank-bahn', name: 'Bank am Bahnsteig', beschreibung: '„Für Leute, die zu früh sind (Opa Bernd)“, steht auf dem Schild der Dorfschule.' });
setze('pendelhalt', [49, 166], { id: 'pendelhalt-bahn', name: 'Pendel-Haltestelle „Lindmoor Bahnhalt“' });
setze('fahrradbuegel', [35, 167]); setze('fahrradbuegel', [36, 167]); setze('fahrradbuegel', [37, 167]);
setze('lastenrad', [35, 165]);
setze('stadtbaum', [34, 162]); setze('stadtbaum', [53, 162], { variante: 1 });
setze('dorfbank', [37, 163], { r: 0 }); setze('trinkbrunnen', [44, 168]);
setze('schild', [41, 167], { variante: 0, name: 'Bahnhalt Lindmoor', beschreibung: 'Seit 2041 hier, 300 Meter näher am Dorf als der alte Halt Lindmoor Süd. Die Dorfschule hat abgestimmt, wie die Wartehalle aussieht. Hain hat mitgezählt, durfte aber nicht mitstimmen.' });
for (let x = 0; x < W; x++) if (hash2(x, 175, 4) < .5 && (x < 30 || x > 57)) setze('busch', [x, 175], { variante: Math.floor(hash2(x, 175, 5) * 3) });

// Häuser
const HAUS_ITEMS = HAEUSER.flatMap(h => baueHaus(h, h.plan));

export const PLATZIERT = [
  ...FORST_PLATZIERT.filter(p => p.pos[1] < DORF_Y - 1),
  ...HAUS_ITEMS,
  ...EINRICHTUNG,
  ...P,
];

// ---------- Grün aus Regeln: Waldrand, Gras und Blumen, wo nichts steht ----------
export function gruen() {
  const belegt = new Set();
  for (const p of PLATZIERT) {
    if (p.pos[1] < DORF_Y - 2) continue;
    const [ga, gb] = ITEMS[p.item]?.groesse || [1, 1], [a, b] = (p.r || 0) & 1 ? [gb, ga] : [ga, gb];
    for (let i = -1; i <= a; i++) for (let k = -1; k <= b; k++) belegt.add((p.pos[0] + i) + ',' + (p.pos[1] + k));
  }
  const out = forstWald().filter(p => p.pos[1] < DORF_Y - 1);
  for (let y = DORF_Y - 1; y < H; y++) for (let x = 0; x < W; x++) {
    const b = boden(x, y), k = x + ',' + y;
    if (strasse(b) || b === 'wasser' || b === 'dielen' || b === 'weg' || belegt.has(k) || imHaus(x, y)) continue;
    const r = hash2(x, y), r2 = hash2(x, y, 9);
    if (b === 'wald') {
      const item = r2 < .4 ? 'tanne' : r2 < .7 ? 'kiefer' : r2 < .85 ? 'laubbaum' : 'birke';
      if (r < .55) out.push({ item, pos: [x, y], variante: Math.floor(hash2(x, y, 3) * 12) });
      else if (r < .75) out.push({ item: 'busch', pos: [x, y], variante: Math.floor(r2 * 3) });
      else if (r < .9) out.push({ item: 'farn', pos: [x, y], variante: r2 < .5 ? 0 : 1 });
      continue;
    }
    if (b === 'acker') continue;
    if (b === 'lichtung') { if (r < .16) out.push({ item: 'blumen', pos: [x, y], variante: Math.floor(r2 * 4) }); else if (r < .24) out.push({ item: 'gras', pos: [x, y], variante: Math.floor(r2 * 3) }); continue; }
    if (r < .05) out.push({ item: 'gras', pos: [x, y], variante: Math.floor(r2 * 3) });
    else if (r < .075) out.push({ item: 'blumen', pos: [x, y], variante: Math.floor(r2 * 4) });
  }
  return out;
}

// Effekte: aus dem Forst die nördlichen, dazu das Dorf
const oben = (l) => (l || []).filter(e => (Array.isArray(e) ? e[1] : e.pos?.[1] ?? 0) < DORF_Y);
export const EFFEKTE = {
  rauch: oben(FORST_EFFEKTE.rauch),
  schmetterlinge: [...oben(FORST_EFFEKTE.schmetterlinge), [33, 88], [36, 88], [16, 139], [19, 141], [3, 100], [5, 108], [66, 160], [70, 155], [26, 84]],
  libellen: [...oben(FORST_EFFEKTE.libellen), [30, 147], [55, 147], [68, 148]],
  gluehwuermchen: [...oben(FORST_EFFEKTE.gluehwuermchen), [30, 142, 6], [66, 158, 7], [4, 104, 5], [24, 84, 4]],
  schwalben: [[30, 98, 7], [44, 128, 8], [66, 140, 7]],
  nebel: [...oben(FORST_EFFEKTE.nebel), [20, 147, 6], [40, 148, 6], [62, 147, 6], [10, 156, 6], [30, 158, 6], [68, 160, 7], [4, 104, 5], [24, 84, 5], [44, 176, 6]],
  froesche: [...oben(FORST_EFFEKTE.froesche), [30, 145], [45, 149], [58, 146], [66, 149]],
  schnecken: [...oben(FORST_EFFEKTE.schnecken), [14, 138], [18, 140], [53, 95], [50, 134]],
  wuermer: [...oben(FORST_EFFEKTE.wuermer), [16, 138], [20, 140], [54, 96], [50, 135], [28, 109], [32, 111]],
};

// Kontrollkarte für die Konsole: node -e "import('./src/welt-lindmoor/karte.js').then(m => console.log(m.ascii(78)))"
export function ascii(y0 = DORF_Y, y1 = H) {
  const z = { wasser: '~', weg: ':', dielen: '#', gras: '.', lichtung: ',', wald: ' ', pflaster: '+', acker: '=', gleis: '-', bahnsteig: '_', fahrbahn: 'o', zebra: 'z', gehweg: '-', beton: 'b' };
  const g = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => z[boden(x, y)] ?? '?'));
  for (const p of PLATZIERT) { const c = { dorfwand: 'H', dorftuer: 'd', glaswand: 'G', glastuer: 'd', zaun: '|', gartentor: 'g', hecke: 'h', stadtlaterne: 'l', laterne: 'l', obstbaum: 'A', laubbaum: 'O', muelltonnen: 'm', grabstein: 't', schild: 's' }[p.item]; if (c && g[p.pos[1]]?.[p.pos[0]]) g[p.pos[1]][p.pos[0]] = c; }
  return g.slice(y0, y1).map((r, i) => String(y0 + i).padStart(3) + ' ' + r.join('')).join('\n');
}
export { im };
