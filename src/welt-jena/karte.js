// Der Jenaer Markt, 2042: 64×56 Kacheln.
// Im Nordwesten der Lichtturm (ABBE und die Turmfarm), an der Nordseite Rathaus und Bürgerhäuser,
// an der Westseite Apotheke, Haus der Weltbilder, Café Hegel und Reparaturhaus. Der Platz selbst ist
// seit 2036 autofrei: Agora, Hanfried, die Stände der vier Lager zum Volksentscheid, ein Brotkiosk.
// Im Süden die Saalbahn (siehe bahn.js), dahinter der Stadtpark am Löbdergraben.
//
// Orientierung:  x wächst nach rechts unten, y nach links unten. Der Betrachter steht im Süden (+x, +y),
// darum stehen alle hohen Häuser hinten (kleines x oder kleines y), und vorn bleibt es niedrig.
//
//   Lichtturm (1..6, 1..6), Tür (7, 4)  ·  Rathaus (19..30, 2..8), Tür (24, 9)
//   Agora (12..16, 13..16), Rednerplatz (14, 15)  ·  Hanfried (30..31, 22..23)
//   Stände: Mitsprache (38, 14) · Kuratoren (44, 16) · Menschenmaß (40, 28) · Erweiterte (46, 24)
//   Saalbahn: Gleis 1 Reihe 44, Gleis 2 Reihe 45, Bahnsteige 18..37 / 42..43 und 46..47

import { ITEMS } from '../catalog/items.js';
import { stadthaus } from '../catalog/stadt.js';
import { BAHN_PLATZIERT, istBahnsteig, istGleis } from './bahn.js';

export const GROESSE = [64, 56];
const [W, H] = GROESSE;

const hash2 = (x, y, s = 0) => { let h = Math.imul(x + 31, 374761393) ^ Math.imul(y + 17, 668265263) ^ Math.imul(s + 1, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// ---------- Häuser (nicht betretbar; wer hineingeht, verschwindet an der Tür) ----------
// tuer: Stehplatz vor der Tür. Nordreihe: Front nach +y, Westreihe: Front nach +x.
const HAEUSER = [
  { id: 'buchhandlung', pos: [9, 2], a: 5, b: 6, stock: 3, farbe: '#e8c9a0', akzent: '#f6efe0', dachFarbe: '#a8452e', laden: { name: 'Buchhandlung Romantik', farbe: '#7448a8' }, tuer: [11, 8],
    name: 'Buchhandlung Romantik', beschreibung: 'Seit 1991 am Markt. 2042 verkauft sie vor allem Papierbücher, und zwar mehr als 2025. Im Schaufenster: „Bücher ohne Fürsprecher. Sie verhandeln nicht, sie warten.“' },
  { id: 'brillenwerkstatt', pos: [14, 2], a: 5, b: 6, stock: 3, farbe: '#bcd3d6', akzent: '#f2f0f5', dach: 'mansard', dachFarbe: '#3b4a5e', solar: false, laden: { name: 'Lichtbrillen-Werkstatt', farbe: '#2fb3b0' }, tuer: [16, 8],
    name: 'Lichtbrillen-Werkstatt Zeiss & Söhne (Genossenschaft)', beschreibung: 'Jena hat 2031 die Lichtbrille erfunden, sagt man hier, und hat dann zugesehen, wie sie woanders gebaut wurde. Diese Werkstatt repariert sie wieder von Hand: Gläser, Lichtleiter, Kopfband. Am Fenster ein Schild: „Wir öffnen jedes Gerät. Auch Ihres.“' },
  { id: 'rathaus', pos: [19, 2], a: 12, b: 7, stock: 3, farbe: '#efe2c0', akzent: '#d9a22e', dachFarbe: '#7a3a2a', turm: { pos: [5, 2, 2], hoehe: 96 }, tuer: [24, 9],
    name: 'Rathaus Jena', beschreibung: 'Gotisch im Kern, 1380 zum ersten Mal erwähnt. Im Turm sitzt der Schnapphans, der zur vollen Stunde nach einer Kugel schnappt und sie nie bekommt. Seit 2034 hat hier ABBE ihren beratenden Sitz im Stadtrat: einen leeren Stuhl mit einem türkisen Ring auf der Lehne. Ob sie eine Stimme bekommt, entscheidet Jena am 4. Oktober.' },
  { id: 'kantine', pos: [31, 2], a: 6, b: 6, stock: 3, farbe: '#d6e8c4', akzent: '#f6efe0', dach: 'flach', laden: { name: 'Kantine Zur Linse', farbe: '#3f8f3e' }, tuer: [34, 8], licht: true,
    name: 'Kantine „Zur Linse“', beschreibung: 'Eine der 61 Stadtkantinen. Mittagessen kostet nichts, wenn man zwei Stunden im Monat mitkocht, sonst vier Euro. Das Gemüse kommt vom Lichtturm, der Linsenbraten auch. Auf der Tafel: „Heute: Saale-Forelle (Zucht), Linsen, Turmsalat.“' },
  { id: 'bibliothek', pos: [37, 2], a: 5, b: 6, stock: 3, farbe: '#e8a0a0', akzent: '#f6efe0', dach: 'flach', laden: { name: 'Bibliothek der Dinge', farbe: '#e2762e' }, tuer: [39, 8],
    name: 'Bibliothek der Dinge', beschreibung: 'Hier leiht man Bohrmaschinen, Zelte, Nähmaschinen, Akkuschrauber und seit 2040 auch Roboterarme. Das Ausleihen kostet nichts, das Zurückbringen ist Pflicht. Die Bestände stehen im Bestandsfunk, und trotzdem fragen alle an der Theke.' },
  { id: 'buergerhaus', pos: [42, 2], a: 6, b: 6, stock: 4, farbe: '#f0d48a', akzent: '#fff8e0', dachFarbe: '#a8452e', solar: true, tuer: [45, 8], licht: true,
    name: 'Bürgerhaus mit Solardach', beschreibung: 'Wohnungen über vier Etagen, das Dach voller Module. Im zweiten Stock wohnt eine Frau, die jeden Abend um acht ein Fenster öffnet und Trompete übt. Die Nachbarn haben 2039 dafür gestimmt, dass sie das darf.' },
  { id: 'galerie', pos: [48, 2], a: 5, b: 6, stock: 3, farbe: '#c4d0e8', akzent: '#f2f0f5', dach: 'mansard', dachFarbe: '#3b4a5e', laden: { name: 'Galerie Rechenzeit', farbe: '#d6303a' }, tuer: [50, 8],
    name: 'Galerie „Rechenzeit“', beschreibung: 'Zeigt Kunst, die Menschen mit KIs gemacht haben, und Kunst, die Menschen ausdrücklich ohne gemacht haben. Die zweite Sorte verkauft sich besser. Niemand weiß genau, warum.' },
  // Westreihe (Front nach +x)
  { id: 'apotheke', pos: [1, 9], a: 6, b: 7, stock: 3, farbe: '#f2f0f5', akzent: '#3f8f3e', dachFarbe: '#a8452e', front: 'x', laden: { name: 'Ratsapotheke', farbe: '#3f8f3e' }, tuer: [7, 12],
    name: 'Ratsapotheke', beschreibung: 'Seit 1650 Apotheke. Heute druckt sie Tabletten in genau der Dosis, die die Diagnose-Toiletten und die Hausärzte gemeinsam ausrechnen. Die Apothekerin sagt, sie sei jetzt hauptsächlich zum Zuhören da.' },
  { id: 'weltbilder', pos: [1, 16], a: 6, b: 8, stock: 4, farbe: '#9fc3cf', akzent: '#f6efe0', dach: 'flach', front: 'x', tuer: [7, 20], licht: true,
    name: 'Haus der Weltbilder', beschreibung: 'Früher ein Kaufhaus. Seit 2038 haben hier alle vier Lager zum Volksentscheid ihre Büros, auf vier Etagen übereinander, mit einem gemeinsamen Treppenhaus. Die Mitsprachler unten, die Kuratoren ganz oben. Man trifft sich im Aufzug. Das war Absicht.' },
  { id: 'cafe-hegel', pos: [1, 24], a: 6, b: 7, stock: 3, farbe: '#e2a46a', akzent: '#fff8e0', dachFarbe: '#7a3a2a', front: 'x', laden: { name: 'Café Hegel', farbe: '#7a4a2a' }, tuer: [7, 27], licht: true,
    name: 'Café Hegel', beschreibung: 'Hegel hat in Jena die „Phänomenologie des Geistes“ fertig geschrieben, in der Nacht, als Napoleon vor der Stadt stand. Das Café nimmt das ernst: Jeden Donnerstag streiten hier Leute über These, Antithese und die Zweite Stimme. Kaffee gibt es auch.' },
  { id: 'reparaturhaus', pos: [1, 31], a: 6, b: 8, stock: 3, farbe: '#c9b48a', akzent: '#5f8a2c', dachFarbe: '#a8452e', solar: true, front: 'x', laden: { name: 'Reparaturhaus', farbe: '#e2762e' }, tuer: [7, 35],
    name: 'Reparaturhaus', beschreibung: 'Drei Etagen voller Werkbänke. Seit dem Recht auf Reparatur von 2030 muss jedes Gerät sich öffnen lassen, auch Roboter. Unten repariert man selbst, oben reparieren Roboter für Leute, die keine Zeit haben. Die Roboter reparieren sich gegenseitig auch. Darüber wird nicht gesprochen.' },
];
export const TUEREN = Object.fromEntries(HAEUSER.map(h => [h.id, h.tuer]));
export const LICHTTURM_TUER = [7, 4];
const imHaus = (x, y) => HAEUSER.some(h => x >= h.pos[0] && y >= h.pos[1] && x < h.pos[0] + h.a && y < h.pos[1] + h.b) || (x >= 1 && x <= 6 && y >= 1 && y <= 6);

for (const h of HAEUSER) ITEMS['stadthaus-' + h.id] = stadthaus(h);

// ---------- Gelände ----------
export function boden(x, y) {
  if (istGleis(y)) return 'gleis';
  if (istBahnsteig(x, y)) return 'bahnsteig';
  if (imHaus(x, y)) return 'pflaster';
  if (y >= 48 || x >= 57) return 'gras';
  return 'pflaster';
}

// ---------- Was auf dem Platz steht ----------
export const STAENDE = {
  mitsprache: [38, 14], kuratoren: [44, 16], menschenmass: [40, 28], erweiterte: [46, 24],
};
// Publikum vor der Agora: Bänke (je 2 Sitzplätze, Blick zur Bühne nach -y)
export const AGORA_BAENKE = [[11, 19], [14, 19], [11, 21], [14, 21]];
export const SITZ = {
  agora: AGORA_BAENKE.flatMap(([x, y]) => [[x, y], [x + 1, y]]),
  hanfried: [[29, 25], [30, 25]],
  park: [[44, 50], [45, 50]],
};
export const REDNER = [14, 15];       // hinter dem Pult der Agora, Höhe 9 (Bühne ist 8 hoch; ab 9 zählt es nicht mehr als Sitz)
export const KIOSK_KUNDE = [45, 36];  // vor dem Brotkiosk (44..45, 34..35)
export const KLO = { markt: { id: 'klo-markt', stand: [53, 18] }, bahn: { id: 'klo-bahn', stand: [37, 41] } };
export const klo = (ort, dauer = 3, danach) => ({ geh: KLO[ort].stand, klo: KLO[ort].id, dauer, taetigkeit: danach });

const LATERNEN = [[9, 10], [30, 11], [52, 11], [9, 36], [26, 31], [50, 33], [17, 41], [38, 41], [55, 41]];

export const PLATZIERT = [
  { id: 'lichtturm', item: 'lichtturm', pos: [1, 1], zustand: 'nacht' },
  ...HAEUSER.map(h => ({ id: h.id, item: 'stadthaus-' + h.id, pos: h.pos, ...(h.licht ? { zustand: 'nacht' } : {}) })),
  ...BAHN_PLATZIERT,
  // Agora mit Publikum
  { id: 'agora', item: 'agora', pos: [12, 13] },
  ...AGORA_BAENKE.map(([x, y], i) => ({ id: 'agora-bank-' + i, item: 'dorfbank', pos: [x, y], r: 2, name: 'Bank vor der Agora', beschreibung: ['Hier sitzen die, die früh da sind. Meistens Rentner und Schulklassen.', 'Auf der Lehne eingeritzt: „Ich war dagegen. 2041.“ Und darunter, in anderer Schrift: „Wogegen?“', 'Die Bank ist beheizt, mit Abwärme aus dem Lichtturm. Im Winter ist sie der beliebteste Platz der Stadt.', 'Ein Schild der Stadt: „Zuhören ist auch eine Meinung.“'][i] })),
  // Hanfried und seine Bank
  { id: 'hanfried', item: 'hanfried', pos: [30, 22], zustand: 'brille' },
  { id: 'bank-hanfried', item: 'dorfbank', pos: [29, 25], name: 'Bank am Hanfried', beschreibung: 'Hanfried steht im Rücken, vor einem liegt der ganze Markt. Wer hier morgens sitzt, dreht sich trotzdem als Erstes um und schaut, ob er noch eine Brille trägt.' },
  // Stände der vier Lager
  { id: 'stand-mitsprache', item: 'fraktionsstand', pos: STAENDE.mitsprache, variante: 0, name: 'Stand der Mitsprachler', beschreibung: 'Grünes Dach, Setzlinge auf dem Tisch. Die Mitsprachler wollen ABBE eine Stimme im Stadtrat geben, die Zweite Stimme: Wer alles weiß und nichts für sich will, soll mitentscheiden dürfen. Ihr Spruch: „Sie hat recht. Lass sie mitreden.“' },
  { id: 'stand-kuratoren', item: 'fraktionsstand', pos: STAENDE.kuratoren, variante: 1, name: 'Stand der Kuratoren', beschreibung: 'Weiß, aufgeräumt, Tablets. Den Kuratoren geht die Zweite Stimme nicht weit genug: ABBE soll den Haushalt allein rechnen, Menschen sollen nur noch Ziele setzen. Ihr Spruch: „Lass rechnen.“ Ihr bekanntester Kopf ist Felix Aurand, Physiker am Lichtturm.' },
  { id: 'stand-menschenmass', item: 'fraktionsstand', pos: STAENDE.menschenmass, variante: 2, name: 'Stand von Menschenmaß', beschreibung: 'Rotes Dach, Papierflugblätter, kein einziger Bildschirm. Menschenmaß ist gegen die Zweite Stimme und gegen persönliche KIs im Rathaus überhaupt. Ihr Spruch: „Wer nicht frieren kann, soll nicht über Heizung entscheiden.“ Die Flugblätter sind auf Hanfpapier gedruckt, von Hand nummeriert.' },
  { id: 'stand-erweiterte', item: 'fraktionsstand', pos: STAENDE.erweiterte, variante: 3, name: 'Stand der Erweiterten', beschreibung: 'Silbern, mit Punkten, die leuchten, wenn man vorbeigeht. Die Erweiterten finden die ganze Abstimmung altmodisch: Mensch und KI seien längst eins, jeder mit Lichtbrille sei schon eine Zweite Stimme. Sie stimmen ungültig. Ihr Spruch: „Frag nicht, wer entscheidet. Frag, wer du bist.“' },
  // Volksentscheid
  { item: 'plakatsaeule', pos: [26, 18] }, { item: 'plakatsaeule', pos: [36, 34], variante: 1 }, { item: 'plakatsaeule', pos: [51, 29] },
  { id: 'abbesaeule', item: 'abbesaeule', pos: [33, 26] },
  { id: 'abbesaeule-bahn', item: 'abbesaeule', pos: [36, 43] },
  // Versorgung
  { id: 'brotkiosk', item: 'brotkiosk', pos: [44, 34] },
  { id: 'klo-markt', item: 'diagnoseklo', pos: [52, 18], r: 3, zustand: 'frei', name: 'Öffentliche Toilette am Markt', beschreibung: 'Eine Diagnose-Toilette wie überall seit 2036. Sie misst und meldet anonym an MERIDIAN-Gesund, die Gesundheits-KI des Landes. Wer seine persönliche KI gekoppelt hat, bekommt den Befund aufs Ohr. Wer nicht, sieht nur das Lämpchen. An der Tür klebt ein Flugblatt von Menschenmaß: „Dein Körper ist kein Datensatz.“' },
  { id: 'klo-bahn', item: 'diagnoseklo', pos: [36, 41], r: 3, zustand: 'frei', name: 'Öffentliche Toilette am Halt' },
  { item: 'trinkbrunnen', pos: [28, 30], name: 'Marktbrunnen', beschreibung: 'Saalewasser, dreifach gefiltert. Die Schale unten ist für Hunde, Tauben und Hanfrieds Fans.' },
  { item: 'kapselschacht', pos: [22, 24], id: 'schacht-1' }, { item: 'kapselschacht', pos: [36, 20], id: 'schacht-2' }, { item: 'kapselschacht', pos: [48, 38], id: 'schacht-3' },
  { item: 'lastenradstation', pos: [53, 36], name: 'Leihräder am Markt', beschreibung: 'Zwölf Lastenräder und acht normale. Wie viele gerade da sind, steht auf der ABBE-Säule. Die Räder kommen nachts von allein zurück, auf drei kleinen Robotern, die sie schieben.' },
  // Wochenmarkt: drei Stände ohne Verkäufer, bezahlt wird über die Fürsprecher
  { id: 'markt-turm', item: 'marktstand', pos: [18, 28], variante: 1, zustand: 'offen', name: 'Turmgemüse', beschreibung: 'Salat, Erdbeeren und Linsen aus der Farm im Lichtturm, heute Morgen geerntet, keine 300 Meter gefahren. Kein Verkäufer, nur eine Waage, die mit den Fürsprechern der Kundschaft redet. Ein Schild: „Wer keine KI hat, legt Geld in die Dose. Die Dose zählt nicht mit.“' },
  { id: 'markt-pilze', item: 'marktstand', pos: [18, 32], variante: 0, zustand: 'offen', name: 'Pilze aus dem Holzland', beschreibung: 'Austernpilze, Steinpilze und Morcheln aus dem Lindmoorer Forst, gesammelt von Mira Lindqvist und morgens mit der Holzlandbahn gekommen. Auf jedem Korb steht, unter welcher Fichte die Pilze gewachsen sind. Das Wurzelnetz hat es gemeldet.' },
  { id: 'markt-honig', item: 'marktstand', pos: [22, 35], variante: 2, zustand: 'offen', name: 'Saale-Honig', beschreibung: 'Honig von den Dächern der Altstadt. Die Bienen fliegen bis zu den Linden am Markt und zurück. Jedes Glas hat einen Code: Wer ihn scannt, sieht, welche Dächer die Bienen besucht haben. Kaum jemand scannt ihn.' },
  // Café Hegel: Tische draußen
  { item: 'cafetisch', pos: [9, 25], name: 'Tisch vor dem Café Hegel', beschreibung: 'Ein Bistrotisch mit zwei Tassen und einem Stück Mohnkuchen. In die Platte hat jemand geritzt: „These: Kuchen. Antithese: Diät. Synthese: halbes Stück.“' },
  { item: 'cafetisch', pos: [9, 29], name: 'Tisch vor dem Café Hegel', beschreibung: 'Hier wird donnerstags gestritten. Heute ist Dienstag, also wird nur Kaffee getrunken.' },
  { item: 'cafetisch', pos: [11, 27], name: 'Tisch vor dem Café Hegel', beschreibung: 'Die Tasse links ist noch warm. Wer hier saß, ist zur Agora gegangen und kommt vielleicht wieder.' },
  // Laternen
  ...LATERNEN.map((pos, i) => ({ id: 'laterne-' + i, item: 'stadtlaterne', pos, zustand: 'an' })),
  // Stadtlinden am Rand, wo sie nichts verdecken
  ...[[56, 24], [56, 30], [56, 36], [8, 40], [12, 41]].map(([x, y], i) => ({ item: 'stadtbaum', pos: [x, y], variante: i % 3 })),
  // Park am Löbdergraben
  { id: 'bank-park', item: 'dorfbank', pos: [44, 50], name: 'Bank im Stadtpark', beschreibung: 'Hier sitzt man mit dem Rücken zur Bahn und schaut auf die Linden. Ein Schild: „Stille Zone. Persönliche KIs bitte leise.“' },
  { item: 'dorfbank', pos: [52, 50], name: 'Bank im Stadtpark', beschreibung: 'Frisch gestrichen, mit einem Zettel: „Nicht hinsetzen. Doch, setz dich. Die Farbe ist trocken, ABBE hat gemessen.“' },
];

// Park: Bäume weiter hinten im Süden (vorn im Bild, aber unter ihnen ist nur Wiese), Büsche, Blumen
export function park() {
  const belegt = new Set(PLATZIERT.flatMap(p => [-1, 0, 1, 2].flatMap(i => [-1, 0, 1].map(k => (p.pos[0] + i) + ',' + (p.pos[1] + k)))));
  const out = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (boden(x, y) !== 'gras' || belegt.has(x + ',' + y)) continue;
    const r = hash2(x, y), r2 = hash2(x, y, 3);
    if (y === 48 || y === 49) { if (r < .35) out.push({ item: 'busch', pos: [x, y], variante: Math.floor(r2 * 3) }); continue; }
    // Hohe Bäume nur dort, wo sie weder Bahn noch Häuser verdecken (Bildspalte x - y abseits von Bahnsteig und Platz)
    const spalte = x - y;
    if (y >= 52 && r < .12 && (spalte >= 0 || spalte <= -38)) { out.push({ item: r2 < .6 ? 'laubbaum' : 'birke', pos: [x, y], variante: Math.floor(hash2(x, y, 7) * 12) }); continue; }
    if (x >= 58 && y >= 22 && y < 44 && r < .08) { out.push({ item: 'laubbaum', pos: [x, y], variante: Math.floor(hash2(x, y, 7) * 12) }); continue; }
    if (y >= 50 && r < .07) { out.push({ item: 'busch', pos: [x, y], variante: Math.floor(r2 * 3) }); continue; }
    if (r < .14) out.push({ item: 'blumen', pos: [x, y], variante: Math.floor(r2 * 4) });
    else if (r < .26) out.push({ item: 'gras', pos: [x, y], variante: Math.floor(r2 * 3) });
  }
  return out;
}

// Rand der Karte: hier kommen Leute herein und gehen wieder
export const RAND = { nordost: [55, 0], ost: [63, 26], west: [0, 41], sued: [40, 55], nord: [8, 0] };

export const EFFEKTE = {
  rauch: [],
  schmetterlinge: [[50, 52], [44, 54], [60, 20], [58, 34]],
  libellen: [],
  gluehwuermchen: [[48, 52, 6]],
  schwalben: [[30, 20], [40, 14]],
  nebel: [[20, 30, 8], [40, 20, 8], [30, 50, 8], [55, 40, 6]],
  froesche: [], schnecken: [[50, 51], [46, 53]], wuermer: [[48, 50], [42, 52]],
};

export function ascii() {
  const z = { weg: ':', gras: '.', pflaster: '+', gleis: '-', bahnsteig: '_' };
  const g = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => z[boden(x, y)] || '?'));
  for (const p of [...PLATZIERT, ...park()]) {
    const it = ITEMS[p.item]; if (!it) continue;
    const [a, b] = (p.r || 0) & 1 ? [it.groesse[1], it.groesse[0]] : it.groesse;
    const c = it.istHaus ? 'H' : { lichtturm: 'L', agora: 'A', hanfried: 'D', dorfbank: 'B', fraktionsstand: 'S', stadtbaum: 'T', laubbaum: 'T', birke: 'T', busch: 'b', stadtlaterne: 'i', brotkiosk: 'K', diagnoseklo: 'W', plakatsaeule: 'o', abbesaeule: '@', kapselschacht: '#' }[p.item];
    if (c) for (let i = 0; i < a; i++) for (let k = 0; k < b; k++) if (g[p.pos[1] + k]?.[p.pos[0] + i]) g[p.pos[1] + k][p.pos[0] + i] = c;
  }
  return g.map((r, y) => String(y).padStart(3) + ' ' + r.join('')).join('\n');
}
