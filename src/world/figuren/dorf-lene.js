import { vorlage } from '../../catalog/figuren.js';
import { ratPlatz, ratImSaal } from '../begegnungen/dorf-dorfrat.js';
import { klo } from './bedarf.js';

// Lene Okafor, 9, Tochter von Ines.
// Orte: Bett (31, 115) · Küchenstuhl (27, 119) · Dorfschule im Lindenhaus: Stuhl (31, 110)
// Backstube: Kundenplatz (41, 97) · Garten bei den Hühnern (52, 116) · Storchenwiese (60, 121)
export default {
  id: 'lene',
  name: 'Lene Okafor',
  art: 'mensch',
  aussehen: vorlage('dorfkind', {
    haut: 'braun',
    haar: { stil: 'zoepfe', farbe: 'schwarz' },
    oberteil: { stil: 'kleid', farbe: 'rosa' }, hose: { stil: 'shorts', farbe: 'gelb' }, schuhe: 'gruen',
    extras: ['rucksack:tuerkis'],
  }),
  profil: {
    typ: 'Schulkind, Tierforscherin (selbst ernannt)',
    alter: 9,
    charakter: ['neugierig', 'laut', 'erzählt Witze, die nur sie versteht', 'will Störchin werden, ersatzweise Tierärztin', 'mag Krume mehr als die meisten Menschen'],
    aussehen: 'Zwei schwarze Zöpfe, rosa Kleid über gelben Shorts, grüne Turnschuhe, türkiser Rucksack mit einem Storch-Anhänger.',
    taetigkeiten: ['kauft morgens die Brötchen und bezahlt mit einem Witz', 'geht in die Dorfschule im Lindenhaus', 'bringt Reparaturen zurück, weil sie gern Botin ist', 'füttert die Hühner und sammelt Eier', 'winkt jeden Tag den Störchen'],
    lore: 'Lene kam mit zwei Jahren nach Lindmoor und kennt kein Leben ohne Krume, Störche und Solardächer. Die Dorfschule hat sieben Kinder; die Lehrerin ist per Video aus Moorbach zugeschaltet, Hanne passt auf. Lene hat eine Kinder-KI namens Pünktchen, die nur Fragen beantwortet, aber nichts für sie erledigt (so will es die Dorfordnung bis zwölf). Lene führt im Lindmoor-Funk die Rubrik „Krume niest“. Sie hat 312 Einträge. Im Dorfrat darf sie erst ab zehn abstimmen, sie sitzt aber trotzdem jedes Mal dabei, „zur Übung“.',
    gedanken: [
      { von: 0, bis: 35, text: 'Zzz … Klapper … Klapper … zzz.' },
      { von: 35, bis: 65, text: 'Heute erzähl ich Tilde den Witz mit der Solarzelle. Der ist gut.' },
      { von: 65, bis: 112, text: 'Bitte niesen, bitte niesen, bitte niesen.' },
      { von: 112, bis: 190, text: 'Eintrag 313: Krume niest, 8:40 Uhr, Stärke 4 von 5.' },
      { von: 190, bis: 242, text: 'Ich bin die Reparatur-Botin. Das ist ein richtiger Beruf. Fast.' },
      { von: 242, bis: 280, text: 'Frieda hat zwei Eier gelegt! Paula keins. Paula ist faul.' },
      { von: 280, bis: 340, text: 'Regenbogen wäre die beste Farbe. Ich darf nur noch nicht abstimmen.' },
      { von: 340, bis: 400, text: 'Klapper! Klapper! Er hat geklappert. Für mich.' },
      { von: 400, bis: 445, text: 'Noch fünf Minuten. Oder drei. Oder zehn.' },
      { von: 65, bis: 130, wetter: 'regen', text: 'Gummistiefel an. Pünktchen sagt: Pfützen ab 8:28. Ich bin bereit.' },
      { von: 400, bis: 445, wetter: 'regen', text: 'Hausaufgaben bei Regen. Der Regen macht das Zählen leichter. Tropf, tropf, tropf.' },
      { von: 340, bis: 400, wetter: 'wind', text: 'Höher! Höher! Der Drache will bis zu den Störchen.' },
      { von: 35, bis: 65, wetter: 'nebel', text: 'Nebel! Ich bin unsichtbar. Fast.' },
      { von: 445, bis: 600, text: 'Zzz … Krume … Hatschi … zzz.' },
    ],
  },
  ki: { name: 'Pünktchen' },
  tempo: 1.9,
  start: { pos: [31, 115], hoehe: 9, tu: 'bettschlaf', blick: 'S', taetigkeit: 'Schläft' },
  // Regen: gelber Regenmantel (Standard-Regenkleid), Pfützenhüpfen, Hausaufgaben drinnen.
  // Wind: Drachen auf dem Windbuckel statt Storchenbesuch.
  tagesablauf: (ctx) => {
    const { wetter } = ctx;
    const regen = wetter.id === 'regen', nebel = wetter.id === 'nebel', wind = wetter.id === 'wind';
    const saal = ratImSaal(ctx);
    return [
    { t: '0:35', hoehe: 0, geh: [30, 116], taetigkeit: 'Steht auf', welt: { item: 'bett-lene', zustand: 'leer' } },
    { t: '0:37', blick: 'S', tu: 'strecken', dauer: 3 },
    { t: '0:41', tu: 'hocken', dauer: 3, taetigkeit: 'Sucht ihren zweiten Schuh' },
    { t: '0:44', ...klo('okafor', 1.5) },
    { t: '0:51', geh: [27, 119], taetigkeit: 'Frühstückt' },
    { t: '0:55', blick: 'O', tu: 'essen', hoehe: 7, dauer: 8 },
    { t: '0:56', ki: regen ? `Guten Morgen, Lene. Regen ab ${wetter.uhr('1:30')}. Mama sagt: Regenmantel. Und Zähne.` : nebel ? 'Guten Morgen, Lene. Nebel bis 10:22. Bleib auf dem Weg. Und Mama sagt: Zähne.' : wind ? 'Guten Morgen, Lene. Viel Wind heute, Drachenwetter ab dem Nachmittag. Und Mama sagt: Zähne.' : 'Guten Morgen, Lene. Heute: Schule, Hühner, und Mama sagt: Zähne.', blase: 4.5 },
    { t: '1:03', hoehe: 0, geh: [41, 97], taetigkeit: regen ? 'Holt Brötchen in der Backstube (im Regenmantel)' : 'Holt Brötchen in der Backstube', ...(regen ? { kleid: 'regen' } : {}) },
    { t: '1:20', blick: 'N', tu: 'stehen', denk: 'Bitte niesen, bitte niesen.', blase: 3 },
    // 1:26 – 1:52: Begegnung „Krume niest“
    ...(regen ? [
      // Auf dem Weg zur Schule: jede Pfütze auf dem Lindenplatz mitnehmen
      { t: '1:52', geh: PFUETZE, taetigkeit: 'Hüpft in Pfützen' },
      { t: '2:00', tu: 'huepfen', dauer: 3.3, blick: 'SW', sag: 'Platsch! Eintrag 314: Pfütze, Stärke fünf!', blase: 3.5 },
      { t: '2:04', geh: [31, 110], taetigkeit: 'Geht zur Dorfschule im Lindenhaus' },
      { t: '2:10', traegt: null, kleid: null, blick: 'NO', tu: 'lesen', hoehe: 7, taetigkeit: 'Dorfschule: Mathe per Video aus Moorbach' },
    ] : [
      { t: '1:52', geh: [31, 110], taetigkeit: 'Geht zur Dorfschule im Lindenhaus' },
      { t: '2:08', traegt: null, blick: 'NO', tu: 'lesen', hoehe: 7, taetigkeit: 'Dorfschule: Mathe per Video aus Moorbach' },
    ]),
    { t: '2:24', tu: 'essen', hoehe: 7, dauer: 8, taetigkeit: 'Pausenbrot in der Dorfschule' },
    { t: '2:32', tu: 'lesen', hoehe: 7, taetigkeit: 'Dorfschule: Mathe per Video aus Moorbach' },
    { t: '2:40', denk: 'Sieben mal acht ist sechsundfünfzig. Sieben Hühner mal acht Eier ist Frühstück.', blase: 5 },
    { t: '2:46', hoehe: 0, ...klo('lindenhaus', 2, 'Dorfschule') },
    { t: '2:54.5', geh: [31, 110] },
    { t: '3:00.5', blick: 'NO', tu: 'lesen', hoehe: 7 },
    { t: '3:05', hoehe: 0, geh: [53, 96], taetigkeit: 'Holt Hannes Wasserkocher im Reparatur-Café' },
    // 3:18 – 4:00: Begegnung „Lene bringt den Wasserkocher“
    { t: '4:01', geh: [52, 116], taetigkeit: 'Füttert die Hühner und sammelt Eier', ...(regen ? { kleid: 'regen' } : {}) },
    { t: '4:13', blick: 'O', tu: 'sammeln', dauer: 14 },
    { t: '4:27', traegt: 'eier', geh: ratPlatz(ctx, 'lene'), taetigkeit: saal ? 'Zum Dorfrat im Lindenhaus (zur Übung)' : 'Zum Dorfrat (zur Übung)' },
    { t: '4:39', blick: saal ? 'W' : 'N', tu: 'stehen', ...(saal ? { kleid: null } : {}) },
    // 4:40 – 5:40: Begegnung „Der Dorfrat tagt unter der Linde“
    ...(wind ? [
      // Drachenwetter: auf dem Windbuckel zwischen den Kleinwindrädern
      { t: '5:41', geh: [21, 99], traegt: 'drachen', taetigkeit: 'Lässt den Drachen steigen (Windbuckel)' },
      { t: '5:58', blick: 'O', tu: 'stehen', sag: 'Er fliegt! Pünktchen, wie hoch?', blase: 3 },
      { t: '6:01', ki: 'Zweiundzwanzig Meter. Höher als die Kleinwindräder, aber weit weg von den Flügeln. Gut gemacht.', blase: 5 },
      { t: '6:10', tu: 'lachen', dauer: 3 },
      { t: '6:13', tu: 'stehen', blick: 'O' },
      { t: '6:20', geh: [41, 108], traegt: null, taetigkeit: 'Abends unter der Linde' },
      { t: '6:52', blick: 'SO', tu: 'sitzen', hoehe: 7 },
    ] : [
      { t: '5:41', geh: [60, 119], taetigkeit: 'Besucht die Störche' },
      { t: saal ? '5:58' : '5:56', blick: [62, 120], tu: 'winken', dauer: saal ? 3 : 5, sag: 'Klapper! Adele! Gute Nacht!', blase: 3 },
      { t: '6:01', tu: 'hocken', dauer: 18, taetigkeit: 'Beobachtet die Störche', denk: 'Wenn ich groß bin, werde ich Störchin.', blase: 3.5 },
      { t: '6:20', geh: [52, 116], taetigkeit: 'Sagt den Hühnern gute Nacht' },
      { t: '6:28', blick: 'O', tu: 'hocken', dauer: 8 },
      ...(regen ? [
        // Ab 18:24 regnet es wieder: Hausaufgaben am Küchentisch statt Linde
        { t: '6:37', geh: [27, 119], taetigkeit: 'Hausaufgaben am Küchentisch (draußen regnet es)', kleid: 'regen' },
        { t: '6:52', blick: 'O', tu: 'essen', hoehe: 7, dauer: 10, kleid: null, taetigkeit: 'Abendbrot am Küchentisch, dann Hausaufgaben' },
        { t: '7:02', tu: 'lesen', hoehe: 7 },
      ] : [
        { t: '6:37', geh: [41, 108], taetigkeit: 'Abends unter der Linde' },
        { t: '6:52', blick: 'SO', tu: 'essen', hoehe: 7, dauer: 10, taetigkeit: 'Isst ein Brot unter der Linde' },
      ]),
    ]),
    { t: '7:10', tu: 'sitzreden', hoehe: 7, dauer: 4, sag: regen ? 'Noch fünf Aufgaben! Dann fertig!' : 'Noch fünf Minuten!', blase: 2.5 },
    { t: '7:14', tu: regen ? 'lesen' : 'sitzen', hoehe: 7 },
    { t: '7:20', hoehe: 0, ...klo('okafor', 2.5, 'Geht schlafen') },
    { t: '7:34.5', geh: [31, 115] },
    { t: '7:42', hoehe: 9, blick: 'S', tu: 'liegen', taetigkeit: 'Fragt Pünktchen noch etwas über Störche', welt: { item: 'bett-lene', zustand: 'belegt' } },
    { t: '7:45', ki: 'Störche fliegen bis nach Afrika. Klapper war schon dreimal dort. Gute Nacht, Lene.', blase: 5 },
    { t: '7:52', tu: 'bettschlaf', taetigkeit: 'Schläft' },
    ];
  },
};
// Eine Pfütze auf dem Lindenplatz, nah am Weg zur Schule (siehe Bildschirmfoto Regentag)
const PFUETZE = [39, 110];
