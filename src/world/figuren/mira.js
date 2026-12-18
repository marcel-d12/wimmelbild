import { vorlage } from '../../catalog/figuren.js';
import { klo } from './bedarf.js';

export default {
  id: 'mira',
  name: 'Mira Feldmoos',
  art: 'mensch',
  aussehen: vorlage('sammlerin', {
    haar: { stil: 'zopf', farbe: 'rot' },
    kopf: { stil: 'filzhut', farbe: 'gruen' },
    extras: ['sommersprossen', 'tasche:leder', 'ohrring'],
  }),
  profil: {
    typ: 'Pilzsammlerin und Myzel-Kartografin aus Lindmoor',
    alter: 38,
    charakter: ['herzlich', 'laut', 'neugierig', 'kann nicht still sitzen', 'verliert ständig etwas aus ihrer Tasche'],
    aussehen: 'Roter Zopf, Sommersprossen, grüner Filzhut mit Fasanenfeder (gefunden, nicht gerupft). Senfgelbe Jacke, Petrolrock, Ledertasche voller Notizbücher und Äpfel.',
    taetigkeiten: ['kartiert das Pilznetz im Forst', 'wartet die Pilzsensoren des Wurzelnetzes', 'tauscht Pilze gegen Feuerholz', 'singt falsch, aber gern'],
    lore: 'Mira ist eine der „Übersetzerinnen“ von Lindmoor: Sie liest die Pilzfäden, die das Wurzelnetz als Ohren benutzt, und meldet der KI, wenn ein Sensor zuwächst. Ihre Fürsprecher-KI könnte Feuerholz für 38 Cent den Scheit besorgen, geliefert von Kiepe. Mira tauscht trotzdem Pilze gegen Holz, bei Jorin. Jeden Tag läuft sie den Pilzkreis ab und macht einen Umweg über Jorins Hütte. Sie sagt, wegen des Holzes. Moos hat ausgerechnet, dass der Umweg 1,7 Kilometer lang ist.',
    gedanken: [
      { von: 0, bis: 30, text: 'Zzz … Krause Glucke … Sensor 14 … zzz.' },
      { von: 30, bis: 52, text: 'Hyphen, Hyphen, Hyphen. Das Netz ist über Nacht zwei Meter gewachsen.' },
      { von: 52, bis: 86, text: 'Brötchen für den Weg. Eins für mich, eins für den Wald, eins für … egal.' },
      { von: 86, bis: 128, text: 'Lindenfest: noch 19 Tage. Heute frag ich ihn. Ganz bestimmt.' },
      { von: 128, bis: 156, text: 'Er wird sich freuen. Er wird es nicht zeigen, aber er wird sich freuen.' },
      { von: 156, bis: 188, text: 'Frag ihn wegen dem Lindenfest. Frag ihn. Frag ihn jetzt.' },
      { von: 188, bis: 215, text: 'Hab ihn nicht gefragt. Morgen. Ganz bestimmt morgen.' },
      { von: 215, bis: 280, text: 'Sensor 14 meldet nichts mehr. Bestimmt wieder eine Schnecke drauf.' },
      { von: 280, bis: 340, text: 'Der ganze Dorfrat weiß es. Natürlich weiß es der ganze Dorfrat.' },
      { von: 340, bis: 420, text: 'Steinpilze in der Pfanne, Myzelkarte auf dem Tisch. Ein guter Abend.' },
      { von: 420, bis: 480, text: 'Morgen frag ich ihn. Wirklich. Ich schreib es mir auf.' },
      { von: 52, bis: 128, wetter: 'regen', text: 'Regen bis 10:06. Danach riecht der Wald nach Pilzen. Bester Tag der Woche.' },
      { von: 420, bis: 480, wetter: 'regen', text: 'Kein Abend unter der Linde. Dafür Sporen unterm Mikroskop. Und Tee.' },
      { von: 30, bis: 86, wetter: 'nebel', text: 'Nebel. Die Pilze lieben das. Ich liebe das.' },
      { von: 52, bis: 128, wetter: 'wind', text: 'Hut bleibt heute zu Hause. Den hab ich schon einmal aus dem Bach geholt.' },
      { von: 480, bis: 600, text: 'Zzz … Jorin … Lindenfest … Steinpilze … zzz.' },
    ],
  },
  // Miras persönliche KI heißt Morchel und kennt jeden Sensor im Forst
  ki: { name: 'Morchel' },
  tempo: 1.6,
  // Mira wohnt in Lindmoor (Miras Haus, 25..30 / 93..98). Ihr Weg zu Jorin führt über den Südweg nach Norden.
  start: { pos: [26, 94], hoehe: 9, tu: 'bettschlaf', blick: 'S', taetigkeit: 'Schläft' },
  // Regencape mit Kapuze, im Wind ein Stirnband statt des Filzhuts
  kleider: {
    regen: { kopf: { stil: 'kapuze', farbe: 'gruen' }, oberteil: { stil: 'mantel', farbe: 'gruen', farbe2: 'senf' } },
    cape: { oberteil: { stil: 'mantel', farbe: 'gruen', farbe2: 'senf' } },
    wind: { kopf: { stil: 'stirnband', farbe: 'senf' } },
  },
  tagesablauf: ({ wetter }) => {
    const regen = wetter.id === 'regen', nebel = wetter.id === 'nebel', wind = wetter.id === 'wind';
    return [
    { t: '0:30', hoehe: 0, geh: [27, 95], taetigkeit: 'Steht auf', welt: [{ item: 'bett-mira', zustand: 'leer' }, { item: 'mirahaus', zustand: 'licht' }] },
    { t: '0:32', blick: 'S', tu: 'strecken', dauer: 3 },
    { t: '0:35', ki: regen ? `Morgen, Mira. ${wetter.vorhersage()}. Und Sensor 14 am Pilzkreis meldet seit gestern Abend nichts mehr.`
      : nebel ? `Morgen, Mira. ${wetter.vorhersage()}. Sensor 14 am Pilzkreis meldet seit gestern Abend nichts mehr.`
      : wind ? 'Morgen, Mira. Böen bis sieben Beaufort, lass den Hut hier. Sensor 14 meldet seit gestern nichts mehr.'
      : 'Morgen, Mira. Sensor 14 am Pilzkreis meldet seit gestern Abend nichts mehr.', blase: regen ? 6 : 4.5 },
    { t: '0:35.5', ...klo('mira', 2.5) },
    { t: '0:39', geh: [28, 95], taetigkeit: 'Zeichnet die Myzelkarte nach' },
    { t: '0:41', blick: 'S', tu: 'pruefen', dauer: 4, sag: 'Zwei Meter in einer Nacht! Du Angeber.', blase: 3.5 },
    { t: '0:46', traegt: 'pilzkorb', geh: [41, 97], taetigkeit: regen ? 'Holt Brötchen in der Backstube (im Regencape)' : 'Holt Brötchen in der Backstube', welt: { item: 'mirahaus', zustand: 'dunkel' }, ...(regen ? { kleid: 'regen' } : wind ? { kleid: 'wind' } : {}) },
    // 1:00 – 1:14: Begegnung „Brötchen für den Weg“, 1:20 – 1:44: „Markt“
    { t: '1:14', geh: [38, 114], taetigkeit: 'Zum Gemüsestand am Lindenplatz' },
    { t: '1:45', denk: 'Lindenfest: noch 19 Tage. Heute frag ich ihn.', blase: 3.5 },
    { bis: '2:08', geh: [42, 79], taetigkeit: 'Über den Südweg in den Forst' },
    // 2:08 – 3:16: Begegnung „Mira bringt Pilze“, 3:16 – 4:20: „Der verlorene Apfel“
    { t: '4:21', blick: 'O', tu: 'lachen', dauer: 3, sag: 'Na also. Sensor 14 hört wieder zu.', blase: 3.5 },
    { t: '4:25', geh: [60, 70], taetigkeit: 'Zurück nach Lindmoor', ...(regen ? { kleid: 'regen' } : {}) },
    { t: '4:33', geh: [60, 79] },
    // 4:40 – 5:40: Begegnung „Der Dorfrat tagt unter der Linde“ (Mira kommt dazu)
    { t: '5:41', geh: [28, 95], taetigkeit: 'Nach Hause, Pilze braten', ...(regen ? { kleid: 'cape' } : {}) },
    { t: '6:00', traegt: null, blick: 'N', tu: 'kochen', dauer: 14, welt: { item: 'mirahaus', zustand: 'licht' }, ...(regen ? { kleid: null } : {}) },
    { t: '6:14', tu: 'stehessen', dauer: 9, blick: 'S', taetigkeit: 'Isst die Pilzpfanne direkt aus der Pfanne' },
    { t: '6:23', tu: 'trinken', dauer: 3, blick: 'S' },
    { t: '6:26', blick: 'S', tu: 'pruefen', dauer: 34, taetigkeit: 'Trägt die Funde in die Myzelkarte ein' },
    { t: '6:40', ki: 'Eingetragen: 14 Steinpilze, 1 Krause Glucke, 1 Sensor mit Schnecke.', blase: 4.5 },
    ...(regen ? [
      // Seit 18:24 regnet es wieder: Abend zu Hause am Mikroskop statt unter der Linde
      { t: '6:41', ki: 'Es regnet bis nach Mitternacht. Unter der Linde sitzt heute keiner.', blase: 4 },
      { t: '7:02', geh: [28, 95], taetigkeit: 'Mikroskopiert Sporen, draußen regnet es' },
      { t: '7:04', blick: [28, 96], tu: 'pruefen', dauer: 36 },
      { t: '7:22', denk: 'Morgen frag ich ihn. Wirklich. Ich schreib es mir auf.', blase: 4 },
      { t: '7:42', geh: [27, 95], taetigkeit: 'Geht schlafen' },
    ] : [
      { t: '7:02', geh: [44, 105], taetigkeit: 'Abends unter der Linde', welt: { item: 'mirahaus', zustand: 'dunkel' } },
      { t: '7:17', blick: 'SW', tu: 'sitzen', hoehe: 7 },
      { t: '7:22', denk: wind ? 'Die Linde rauscht wie ein Meer. Morgen frag ich ihn. Wirklich.' : 'Morgen frag ich ihn. Wirklich. Ich schreib es mir auf.', blase: 4 },
      { t: '7:42', hoehe: 0, geh: [27, 95], taetigkeit: 'Geht schlafen' },
    ]),
    { t: '7:58', welt: { item: 'mirahaus', zustand: 'licht' }, blick: 'S', tu: 'pruefen', dauer: 4, sag: 'Morchel, Wecker auf halb sieben.', blase: 3 },
    { t: '8:02', ki: 'Halb sieben. Und ich erinnere dich ans Lindenfest.', blase: 3.5 },
    { t: '8:02.5', ...klo('mira', 2) },
    { t: '8:05.5', geh: [26, 94] },
    { t: '8:07.5', hoehe: 9, blick: 'S', tu: 'bettschlaf', taetigkeit: 'Schläft', welt: [{ item: 'bett-mira', zustand: 'belegt' }, { item: 'mirahaus', zustand: 'dunkel' }] },
    ];
  },
};
