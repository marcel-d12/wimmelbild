import { vorlage } from '../../catalog/figuren.js';
import { klo } from './bedarf.js';

// Die Abhol-Karawane der Forstgenossenschaft Lindmoor: Nachtdisponentin Wiebke Stamer (KI „Funzel“)
// mit den Lastenrobotern Kiepe und Kraxe. Jede Nacht holen sie das Holz vom Stapel an Jorins Hof
// (deshalb ist der Stapel am Morgen wieder klein) und bringen es in den Holzhof der Genossenschaft
// am Ostrand von Lindmoor.
//
// Ablauf (die Szene am Hof steht in begegnungen/karawane.js):
//   8:16  Wiebke kommt aus Moorbach (Ostweg), weckt Kiepe und Kraxe am Holzhof
//   8:32  Abmarsch: Ostweg, Lindenplatz, Südweg nach Norden (Kiepe vorn, Kraxe, Wiebke als Letzte)
//   ~9:12 Ankunft an Jorins Hof, Beladen mit Bruno, Moos zählt, Uhla schaut zu (begegnungen/karawane.js)
//   ~9:50 Rückweg nach Süden; um 10:00 (Tagesende) sind sie auf dem Hofweg bei (40, 50..54)
//   0:00  (nächster Tag) weiter durchs Dorf, Wiebke holt bei Tilde ein warmes Brot, Abladen am Holzhof
//   ~1:25 Wiebke geht nach Moorbach (im Nebel später), die Roboter laden tagsüber am Holzhof
// Die Nacht reicht über die Tagesgrenze. Deshalb beginnt jeder Tag dort, wo die Nacht davor aufgehört
// hat (startFuer, mit dem Wetter von gestern: Plane nach dem Regentag, Nebellicht nach der Nebelnacht).
//
// Orte: Holzhof (70..74, 97..99) · Parkplätze Kiepe (71, 101), Kraxe (73, 101), Wiebke dazwischen (72, 101)
// Hof: Holzstapel (46, 42..43) · Kiepe (48, 42) · Kraxe (48, 44) · Wiebke (47, 43) · Bruno hilft von (47, 42)

export const PARK = { kiepe: [71, 101], kraxe: [73, 101], wiebke: [72, 101] };
export const HOF = { kiepe: [48, 41], kraxe: [46, 44], wiebke: [47, 43] };   // Roboter seitlich neben den Ladenden, damit man alle sieht
export const ENDE = { kiepe: [40, 52], kraxe: [40, 55], wiebke: [40, 49] };   // Stand um 10:00 (Tagesende): auf dem Rückweg Kraxe vorn, Wiebke hinten
export const BACKSTUBE = [42, 100];                                            // vor der Ladentür
export const ABMARSCH = { kiepe: '8:32', kraxe: '8:34', wiebke: '8:36' };   // Kiepe vorn, Kraxe dahinter, Wiebke als Letzte (wie eine Hirtin)

// Wetter-Kennzahlen für Nacht und Morgen
export const nacht = (wetter) => ({
  regen: wetter.id === 'regen',                    // Plane über der Ladung
  cape: wetter.regnet('8:20'),                     // beim Abmarsch regnet es noch
  nebel: wetter.neblig('9:45'),                    // Rückweg im Nebel: langsamer, Nebellicht
  wind: wetter.windig('9:30') || wetter.id === 'wind',
});
export const morgen = (wetter) => ({ nebel: wetter.neblig('0:15') });
export const TEMPO = 1.8, TEMPO_NEBEL = 1.35;

// Ladung am Tagesende: 'h2p' (Plane) nach dem Regentag, sonst 'h2g' (Spanngurte)
export const ladungNachts = (wetter) => nacht(wetter).regen ? 'h2p' : 'h2g';

const robo = (id, name, typ, charakter, aussehen, lore, gedanken) => ({
  id, name, art: 'lastrobo', aussehen: {},
  profil: { typ, alter: '3 Jahre (Baujahr 2039)', charakter, aussehen, taetigkeiten: [
    'holt nachts das Holz von den Waldpflegern ab', 'trägt bis 600 Kilogramm auf sechs Beinen', 'lädt tagsüber unter dem Solardach des Holzhofs',
    'läuft nachts mit gedämpften Lichtern, damit Eulen und Fledermäuse ungestört jagen'], lore, gedanken },
  tempo: TEMPO,
  startFuer: (ctx) => {
    const g = ctx.wetter.gestern();
    return { pos: ENDE[id], blick: 'SW', tu: 'gehen', traegt: ladungNachts(g), kleid: nacht(g).nebel ? 'nebel' : null, taetigkeit: 'Bringt die Nachtfuhre zum Holzhof', anschluss: true };
  },
  start: { pos: ENDE[id], blick: 'SW', tu: 'gehen', traegt: 'h2g', taetigkeit: 'Bringt die Nachtfuhre zum Holzhof' },
  tagesablauf: (ctx) => roboTag(id, ctx),
});

// Tagesablauf eines Lastenroboters. Die Szene am Hof (Beladen) steht in begegnungen/karawane.js.
function roboTag(id, { wetter }) {
  const m = morgen(wetter), n = nacht(wetter);
  const tm = m.nebel ? TEMPO_NEBEL : TEMPO;
  const ank = id === 'kiepe' ? (m.nebel ? '0:52' : '0:39') : (m.nebel ? '0:54' : '0:41');
  return [
    // ---- Morgen: Rest der Nachtfuhre durchs Dorf zum Holzhof
    { t: '0:00', geh: PARK[id], tempo: tm, taetigkeit: m.nebel ? 'Bringt die Nachtfuhre zum Holzhof (Nebellicht an, langsam)' : 'Bringt die Nachtfuhre zum Holzhof' },
    { t: ank, blick: 'NO', tu: 'absenken', kleid: null, taetigkeit: 'Wartet am Holzhof aufs Abladen' },
    // 0:57 – 1:24 (Nebel 1:08 – 1:35): Abladen mit Wiebke, danach laden (Begegnung „Die Nachtfuhre kommt an“)
    // 2:28 – 3:16: Kraxe: Begegnung „Yusuf ölt Kraxes Knie“
    // ---- Abend: Wiebke weckt die beiden
    { t: id === 'kiepe' ? '8:25' : '8:26', tu: 'aufrichten', taetigkeit: 'Wacht auf: Systemcheck für die Nachtfuhre' },
    { t: id === 'kiepe' ? '8:28' : '8:29', tu: 'pruefen', dauer: 2 },
    { t: ABMARSCH[id], geh: HOF[id], taetigkeit: 'Nachtfuhre: über den Südweg zu Jorins Hof' },
    // 9:05 – 9:58: Begegnung „Die Abhol-Karawane“ (Beladen am Hof)
    { bis: '10:00', geh: ENDE[id], tempo: n.nebel ? TEMPO_NEBEL : TEMPO, ...(n.nebel ? { kleid: 'nebel' } : {}), taetigkeit: n.nebel ? 'Nachtfuhre zum Holzhof (im Nebel: langsam, Nebellicht an)' : 'Nachtfuhre zum Holzhof' },
  ];
}

export const kiepe = robo('kiepe', 'Kiepe', 'Lastenroboter (KI) der Forstgenossenschaft Lindmoor',
  ['ordentlich', 'zählt ihre Schritte', 'mag keine Pfützen', 'die Ältere (um elf Minuten)'],
  'Sechs Beine, eine Ladefläche aus Lärchenholz mit vier Rungen, genossenschaftsgrün lackiert. Vorn ein kleiner Sensorkopf mit Bernsteinauge und einem Ahornkeimling auf der Antenne, wie bei Bruno.',
  'Kiepe und Kraxe sind 2039 in der Genossenschaftswerkstatt Moorbach gebaut worden, aus Teilen von zwei ausgemusterten 20-Tonnen-Harvestern: Ein Harvester ergab zwei Lastenroboter, vier Fahrradanhänger und den Ofen des Holzhofs. Sechs Beine verteilen 600 Kilogramm Last so, dass der Waldboden weniger Druck abbekommt als unter einem Reh. Nachts fahren sie mit gedämpften Positionslichtern: Seit dem Lichtschutzgesetz von 2036 ist der Wald nachts wieder dunkel, und das soll er bleiben.',
  [
    { von: 0, bis: 60, text: 'Schritt 11.402. Rechts ein Bäckerduft. Wiebke wird gleich stehen bleiben.' },
    { von: 60, bis: 480, text: 'Ladestand steigt. Sonne auf dem Dach. Ich träume von flachen Wegen.' },
    { von: 480, bis: 560, text: 'Nachtfuhre. Lichter gedimmt. Eulen haben Vorfahrt.' },
    { von: 560, bis: 600, text: 'Voll beladen. Schwerpunkt tief. Schritt für Schritt nach Hause.' },
    { von: 0, bis: 80, wetter: 'nebel', text: 'Nebel. Sichtweite 40 Meter, Nebellicht an, Tempo runter. Lieber spät als im Graben.' },
  ]);
export const kraxe = robo('kraxe', 'Kraxe', 'Lastenroboter (KI) der Forstgenossenschaft Lindmoor',
  ['neugierig', 'hat ein quietschendes Knie (links, Nummer vier)', 'grüßt jeden Baum', 'die Jüngere'],
  'Wie Kiepe: sechs Beine, Ladefläche mit Rungen, Bernsteinauge. Am linken Hinterbein ein frischer Ölfleck, seit Yusuf es geölt hat.',
  'Kraxe läuft immer hinter Kiepe, mit drei Metern Abstand, und meldet alles, was Kiepe übersieht: Kröten auf dem Weg, Igel, umgestürzte Äste. Ihr viertes Knie quietscht seit dem Frühjahr bei genau 3,2 Kilohertz. Lene behauptet, das sei ein Fis.',
  [
    { von: 0, bis: 60, text: 'Hinweg: Kiepe vorn. Rückweg: ich vorn. Kröte bei Meter 812: umgangen.' },
    { von: 60, bis: 480, text: 'Laden. Und das Knie ausruhen. Quietsch.' },
    { von: 480, bis: 560, text: 'Wir holen die Fichte. Das Netz hat sie freigegeben, der Mensch hat sie gefällt, wir tragen sie.' },
    { von: 560, bis: 600, text: 'Plane fest. Gurte fest. Knie: leise. Meistens.' },
    { von: 160, bis: 200, text: 'Yusuf kommt. Ich sage nicht, dass es weh tut. Roboter haben kein Weh. Nur Reibwerte.' },
  ]);

// Wiebke Stamer: Nachtdisponentin der Forstgenossenschaft
export const wiebke = {
  id: 'wiebke',
  name: 'Wiebke Stamer',
  art: 'mensch',
  aussehen: vorlage('waldarbeiter', {
    koerper: 'normal', haut: 'braun', bart: 'keiner',
    haar: { stil: 'dutt', farbe: 'grau' },
    kopf: { stil: 'muetze', farbe: 'anthrazit' },
    oberteil: { stil: 'jacke', farbe: 'moos', farbe2: 'gelb' }, hose: { stil: 'hose', farbe: 'anthrazit' },
    schuhe: 'braun', extras: ['rucksack:grau'],
  }),
  kleider: {
    regen: { kopf: { stil: 'kapuze', farbe: 'moos' }, oberteil: { stil: 'mantel', farbe: 'moos', farbe2: 'gelb' } },
  },
  // Stirnlampe (gedämpftes Rotlicht ist Pflicht im Nachtwald, für den Weg reicht ein schwacher Kegel)
  stirnlampe: true,
  profil: {
    typ: 'Nachtdisponentin der Forstgenossenschaft Lindmoor',
    alter: 46,
    charakter: ['leise', 'nachtaktiv aus Überzeugung', 'kennt jede Wurzel auf dem Südweg', 'redet mit den Robotern wie mit Pferden', 'trinkt Kaffee aus einer Thermoskanne von 1998'],
    aussehen: 'Graue Haare im Dutt, dunkle Mütze mit Stirnlampe, moosgrüne Arbeitsjacke mit gelben Reflexstreifen, grauer Rucksack mit Thermoskanne.',
    taetigkeiten: ['holt nachts mit Kiepe und Kraxe das Holz bei den Waldpflegern ab', 'übernimmt Brunos Schnittbericht', 'lädt mit an', 'bringt die Fuhre in den Holzhof', 'schläft tagsüber in Moorbach'],
    lore: 'Wiebke war bis 2031 Lkw-Fahrerin und fuhr Holz quer durch Europa, 140.000 Kilometer im Jahr. Nach der Stillen Wende wurden die Wege kürzer und die Lasten leichter. Heute geht sie nachts zu Fuß neben zwei Lastenrobotern her, 1,7 Kilometer hin, 1,7 zurück, und sagt, sie habe noch nie so viel vom Wald gesehen. Nachts, weil die Wege dann frei sind und der Strom aus dem Quartierspeicher am billigsten. Ihre KI heißt Funzel, weil sie nachts nie heller sein darf als nötig. Jorin hat Wiebke in elf Jahren nie getroffen. Sie kennt sein Schnarchen.',
    gedanken: [
      { von: 0, bis: 30, text: 'Noch durchs Dorf, dann abladen, dann Kaffee. Dann Bett.' },
      { von: 30, bis: 90, text: 'Tilde backt schon. Es gibt keinen besseren Geruch um sechs Uhr früh.' },
      { von: 480, bis: 540, text: 'Südweg bei Nacht. Rechts der Fuchs, links das Käuzchen, vorn die Funzel.' },
      { von: 540, bis: 600, text: 'Bruno hat wieder sauber gearbeitet. Kein Verschnitt. Der Holzfäller hat einen guten Roboter.' },
      { von: 480, bis: 540, wetter: 'regen', text: 'Regen bis 22:50, sagt Funzel. Danach Nebel. Plane ist dabei.' },
    ],
  },
  ki: { name: 'Funzel' },
  tempo: TEMPO,
  startFuer: (ctx) => ({ pos: ENDE.wiebke, blick: 'SW', tu: 'gehen', taetigkeit: 'Führt die Karawane zurück ins Dorf', anschluss: true }),
  start: { pos: ENDE.wiebke, blick: 'SW', tu: 'gehen', taetigkeit: 'Führt die Karawane zurück ins Dorf' },
  tagesablauf: ({ wetter }) => {
    const m = morgen(wetter), n = nacht(wetter);
    const tm = m.nebel ? TEMPO_NEBEL : TEMPO;
    return [
      // ---- Morgen (Rest der Nacht von gestern)
      { t: '0:00', geh: BACKSTUBE, tempo: tm, taetigkeit: m.nebel ? 'Führt die Karawane durch den Nebel ins Dorf' : 'Führt die Karawane zurück ins Dorf' },
      // 0:26 – 0:39: Begegnung „Ein warmes Brot für die Nachtschicht“ (Tilde; im Nebel bleibt Wiebke bei den Robotern)
      { t: m.nebel ? '0:44' : '0:39', geh: PARK.wiebke, tempo: tm, taetigkeit: 'Zum Holzhof, die Roboter warten schon' },
      // 0:57 – 1:24 (Nebel 1:08 – 1:35): Begegnung „Die Nachtfuhre kommt an“ (Abladen)
      { t: m.nebel ? '1:36' : '1:25', ...klo('holzhof', 2) },
      { t: m.nebel ? '1:41' : '1:30.5', geh: [79, 103], taetigkeit: 'Feierabend: nach Hause nach Moorbach' },
      { t: m.nebel ? '1:47' : '1:42', versteckt: true, taetigkeit: 'Schläft tagsüber in Moorbach' },
      // ---- Abend: zurück zum Holzhof
      { t: '8:16', versteckt: false, geh: PARK.wiebke, taetigkeit: n.cape ? 'Kommt aus Moorbach zum Holzhof (im Regencape)' : 'Kommt aus Moorbach zum Holzhof', ...(n.cape ? { kleid: 'regen' } : {}) },
      { t: '8:22', blick: 'N', tu: 'pruefen', dauer: 4, taetigkeit: 'Weckt Kiepe und Kraxe' },
      { t: '8:27', tu: 'stehessen', dauer: 7, taetigkeit: 'Isst ihr Pausenbrot, bevor es losgeht' },
      { t: '8:24', ki: n.regen ? `Guten Abend, Wiebke. Regen bis ${wetter.uhr('8:50')}, danach Nebel. Stapel Holt: 2,6 Raummeter. Die Plane liegt auf Kiepe.`
        : n.wind ? 'Guten Abend, Wiebke. Westwind, Böen bis sieben Beaufort. Stapel Holt: 2,6 Raummeter. Doppelt gurten.'
        : 'Guten Abend, Wiebke. Klare Nacht. Stapel Holt: 2,6 Raummeter, Schnittbericht liegt bei Bruno.', blase: 5 },
      { t: ABMARSCH.wiebke, geh: [47, 45], taetigkeit: 'Führt die Abhol-Karawane über den Südweg zu Jorins Hof' },
      // 9:05 – 9:58: Begegnung „Die Abhol-Karawane“
      { bis: '10:00', geh: ENDE.wiebke, tempo: n.nebel ? TEMPO_NEBEL : TEMPO, taetigkeit: n.nebel ? 'Führt die Karawane im Nebel zurück' : 'Führt die Karawane zurück ins Dorf' },
    ];
  },
};
