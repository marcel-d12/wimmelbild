// Die Tiere von Lindmoor. Alle leben nach ihrer eigenen Uhr (`loop`), unabhängig vom Tag der Menschen.
// Hühnermobil (53..54, 117..118) · Storchenmast mit Nest (62, 120), Nest in 76 px Höhe
// Socke, die Dorfkatze, schläft am liebsten auf den warmen Steinen an der Ostecke der Backstube (49, 99).
// Bei Regen (Tag 2) gehen die Hennen ins Hühnermobil und Socke unter den Dachvorsprung (siehe wetter-hilfe.js).
import { unterschlupf, unterschlupfAktiv, unterschlupfStart } from './wetter-hilfe.js';

const huhn = {
  charakter: ['laut', 'neugierig', 'halten das Hühnermobil für ihr Eigentum'],
  taetigkeiten: ['scharren in der Wiese ums Hühnermobil', 'picken Schnecken aus dem Gemeinschaftsgarten', 'legen Eier (meistens)'],
};
const hennenLore = 'Die drei Hennen wohnen im Hühnermobil der Dorfgemeinschaft, einem Stall auf Rädern, der jede Woche ein Stück weiterrollt, damit die Wiese sich erholt. Das Mobil hat ein Solardach, eine automatische Klappe (öffnet bei Sonnenaufgang, schließt bei Dunkelheit) und eine Waage unter den Sitzstangen. Wer frisst wie viel, weiß der Stall. Die Hühner sind keine Legehybride, sondern Bielefelder Kennhühner, eine alte Rasse: weniger Eier, längeres Leben.';

const henne = (id, name, farbe, start, wege, aussehenText, eigen, text, stall) => ({
  id, name, art: 'huhn', aussehen: { farbe },
  // An Regentagen kein eigener Loop: Dann läuft der Tag mit Schauern, und die Hennen gehen ins Hühnermobil
  loop: (ctx) => unterschlupfAktiv(ctx, 150) ? undefined : 150,
  profil: { ...huhn, typ: 'Haushuhn (Bielefelder Kennhuhn)', alter: eigen.alter, aussehen: aussehenText, lore: eigen.lore + ' ' + hennenLore, gedanken: [{ von: 0, bis: 600, wetter: 'regen', text: 'Wasser von oben. Unerhört. Ich geh rein.' }, { von: 0, bis: 600, text }] },
  tempo: 1.1,
  start: { pos: start, blick: 'SW', tu: 'picken', taetigkeit: 'Pickt im Gras' },
  startFuer: (ctx) => unterschlupfStart(ctx, 150, wege, { pos: start, blick: 'SW', tu: 'picken', taetigkeit: 'Pickt im Gras' }),
  tagesablauf: (ctx) => unterschlupf(ctx, 150, wege, { ort: stall, text: 'Läuft bei Regen ins Hühnermobil', drin: 'Sitzt im trockenen Hühnermobil', versteckt: true, raus: 'Kommt nach dem Schauer wieder heraus' }),
});

export const frieda = henne('frieda', 'Frieda', 'braun', [55, 116], [
  { t: '0:00', tu: 'picken' },
  { t: '0:18', geh: [55, 120], taetigkeit: 'Scharrt nach Würmern' },
  { t: '0:24', blick: 'SW', tu: 'scharren' },
  { t: '0:46', geh: [52, 120] },
  { t: '0:52', blick: 'W', tu: 'picken', taetigkeit: 'Kontrolliert den Kompost' },
  { t: '1:20', geh: [57, 117] },
  { t: '1:27', blick: 'SO', tu: 'stehen', taetigkeit: 'Wacht' },
  { t: '1:34', tu: 'picken' },
  { t: '2:12', geh: [55, 116] },
  { t: '2:18', blick: 'SW', tu: 'picken' },
], 'Rotbraun mit goldenem Halskragen und einem sehr strengen Blick.', { alter: '3 Jahre', lore: 'Frieda ist die Chefin. Sie legt fast jeden Tag ein Ei und lässt das alle wissen.' }, 'Mein Hof. Meine Wiese. Mein Wurm.', [55, 117]);

export const kluck = henne('kluck', 'Kluck', 'weiss', [56, 118], [
  { t: '0:00', tu: 'scharren' },
  { t: '0:22', geh: [57, 115], taetigkeit: 'Pickt im Gras' },
  { t: '0:28', blick: 'SW', tu: 'picken' },
  { t: '1:02', geh: [55, 120] },
  { t: '1:08', blick: 'O', tu: 'sitzen', taetigkeit: 'Sonnenbad' },
  { t: '1:44', tu: 'stehen' },
  { t: '1:48', geh: [56, 118] },
  { t: '1:53', blick: 'SW', tu: 'scharren', taetigkeit: 'Scharrt nach Würmern' },
], 'Weiß, etwas rundlich, mit einem zu großen roten Kamm.', { alter: '2 Jahre', lore: 'Kluck gackert bei jedem Ei so laut, dass die Stallwaage die Erschütterung misst. Lene hat daraus eine Statistik gemacht.' }, 'Ei! Ei! Hat jemand das Ei gesehen? Ich hab ein Ei gelegt!', [55, 118]);

export const paula = henne('paula', 'Paula', 'schwarz', [52, 118], [
  { t: '0:00', tu: 'sitzen', taetigkeit: 'Döst im Schatten' },
  { t: '0:40', tu: 'stehen' },
  { t: '0:44', geh: [51, 116], taetigkeit: 'Schaut in den Garten' },
  { t: '0:50', blick: 'W', tu: 'picken' },
  { t: '1:25', geh: [53, 120] },
  { t: '1:31', blick: 'SO', tu: 'scharren' },
  { t: '1:58', geh: [52, 118] },
  { t: '2:04', blick: 'SW', tu: 'sitzen', taetigkeit: 'Döst im Schatten' },
], 'Schwarz mit grünem Schimmer, sehr ruhig, meistens im Schatten.', { alter: '5 Jahre', lore: 'Paula ist die älteste und legt nur noch selten. Bernd nennt sie „unbezahlbar“. Im Dorfrat 2041 wurde einstimmig beschlossen, dass Paula bis zum Ende ihrer Tage bleibt.' }, 'Sonne. Schatten. Sonne. Schatten. Gut so.', [52, 117]);

export const socke = {
  id: 'socke', name: 'Socke', art: 'katze', aussehen: { farbe: 'schwarz' },
  loop: (ctx) => unterschlupfAktiv(ctx, 240) ? undefined : 240,
  profil: {
    typ: 'Dorfkatze', alter: '8 Jahre',
    charakter: ['gehört niemandem', 'gehört allen', 'liegt immer dort, wo gerade jemand hinwill', 'mag Krume, weil sie warm ist'],
    aussehen: 'Schwarz mit einer weißen Pfote (daher der Name) und einem Knick im linken Ohr.',
    taetigkeiten: ['schläft an der Ostecke der Backstube, wo die Abwärme des Ladeplatzes durch die Wand kommt', 'kontrolliert den Lindenplatz', 'jagt Mäuse im Gemeinschaftsgarten (ohne Erfolg)'],
    lore: 'Socke kam 2036 mit einem Gemüsekarton aus Moorbach und ist geblieben. Sie trägt ein Halsband mit Ortungschip, das Ines gebaut hat, weil Socke einmal drei Tage in der Backstube eingesperrt war und sehr zufrieden wieder herauskam. Die Vogelschutzregel des Dorfs gilt auch für sie: In der Brutzeit trägt das Halsband ein buntes Kragenband, das Vögel von Weitem sehen.',
    gedanken: [
      { von: 0, bis: 600, text: 'Warm. Hier ist es warm. Ich bleibe. Für immer. Oder bis Mittag.' },
    ],
  },
  tempo: 1.4,
  start: { pos: [49, 99], blick: 'SW', tu: 'schlafen', taetigkeit: 'Schläft vor der Backstube' },
  startFuer: (ctx) => unterschlupfStart(ctx, 240, SOCKE, { pos: [49, 99], blick: 'SW', tu: 'schlafen', taetigkeit: 'Schläft vor der Backstube' }),
  tagesablauf: (ctx) => unterschlupf(ctx, 240, SOCKE, { ort: [49, 99], text: 'Flüchtet vor dem Regen unter den Dachvorsprung der Backstube', drin: 'Liegt trocken unter dem Dachvorsprung der Backstube', tu: 'liegen', blick: 'SW', raus: 'Streckt die Pfote in den Regen. Nein. Doch. Raus.', weg: 22 }),
};
const SOCKE = [
    { t: '0:00', tu: 'schlafen' },
    { t: '0:50', tu: 'putzen', dauer: 8, taetigkeit: 'Putzt sich' },
    { t: '0:58', tu: 'stehen' },
    { t: '1:01', geh: [45, 106], taetigkeit: 'Kontrolliert den Lindenplatz' },
    { t: '1:10', blick: 'S', tu: 'sitzen' },
    { t: '1:30', geh: [42, 117], taetigkeit: 'Lauert im Gemeinschaftsgarten' },
    { t: '1:42', blick: 'O', tu: 'sitzen', denk: 'Maus. Da war eine Maus. Bestimmt.', blase: 3 },
    { t: '2:10', tu: 'liegen', taetigkeit: 'Liegt zwischen den Beeten' },
    { t: '2:40', tu: 'putzen', dauer: 6 },
    { t: '2:46', geh: [47, 110], taetigkeit: 'Streift über den Platz' },
    { t: '2:58', blick: 'SW', tu: 'sitzen' },
    { t: '3:12', geh: [49, 99], taetigkeit: 'Zurück zu den warmen Steinen' },
    { t: '3:24', blick: 'SW', tu: 'liegen' },
    { t: '3:34', tu: 'schlafen', taetigkeit: 'Schläft vor der Backstube' },
];


const storch = {
  charakter: ['würdevoll', 'laut (aber ohne Stimme)', 'kommen jedes Jahr wieder'],
  taetigkeiten: ['brüten auf dem Nest am Storchenmast', 'suchen Frösche und Mäuse an Bach und Wiese', 'klappern zur Begrüßung'],
};
export const klapper = {
  id: 'klapper', name: 'Klapper', art: 'storch', aussehen: {}, feinversatz: [5, -1],
  loop: 180,
  profil: {
    ...storch, typ: 'Weißstorch (Männchen)', alter: '11 Jahre',
    aussehen: 'Weiß mit schwarzen Schwingen, roter Schnabel, rote Beine. Am rechten Bein ein Ring mit Sender.',
    lore: 'Klapper trägt seit 2033 einen Solar-Sender von 20 Gramm am Bein. Jeder in Lindmoor kann auf der Dorfanzeige sehen, wo er im Winter ist: meistens im Tschad, einmal bis Südafrika. Seit der Bach 2030 renaturiert wurde und die Wiesen nicht mehr gespritzt werden, gibt es genug Frösche. Das Nest wiegt inzwischen über 300 Kilo, der Mast wurde 2039 deshalb verstärkt.',
    gedanken: [{ von: 0, bis: 600, text: 'Frosch. Nest. Adele. Frosch. Nest. Adele.' }],
  },
  tempo: 1.1,
  start: { pos: [62, 120], hoehe: 76, blick: 'SW', tu: 'stehen', taetigkeit: 'Steht auf dem Nest' },
  tagesablauf: [
    { t: '0:00', tu: 'stehen', hoehe: 76 },
    { t: '0:10', tu: 'klappern', dauer: 8, taetigkeit: 'Klappert zur Begrüßung' },
    { t: '0:18', tu: 'stehen' },
    { t: '0:24', geh: [57, 123], flieg: true, als: 'fliegen', hoehe: 0, taetigkeit: 'Fliegt zum Bach' },
    { t: '0:36', blick: 'SW', tu: 'picken', taetigkeit: 'Sucht Frösche am Bach' },
    { t: '1:00', geh: [52, 122], taetigkeit: 'Stakst am Ufer entlang' },
    { t: '1:12', blick: 'W', tu: 'picken' },
    { t: '1:40', tu: 'stehen' },
    { t: '1:46', geh: [62, 120], flieg: true, als: 'fliegen', hoehe: 76, taetigkeit: 'Fliegt zurück zum Nest' },
    { t: '2:02', blick: 'SW', tu: 'klappern', dauer: 8, taetigkeit: 'Klappert mit Adele' },
    { t: '2:10', tu: 'stehen', taetigkeit: 'Steht auf dem Nest' },
  ],
};
export const adele = {
  id: 'adele', name: 'Adele', art: 'storch', aussehen: {}, feinversatz: [-5, 1],
  loop: 180,
  profil: {
    ...storch, typ: 'Weißstorch (Weibchen)', alter: '9 Jahre',
    aussehen: 'Etwas kleiner als Klapper, Schnabel ein wenig heller. Kein Sender, dafür ein sehr strenger Blick.',
    lore: 'Adele kam 2035 und hat Klapper sofort aus seinem Nest geworfen, um es umzubauen. Seitdem brüten die beiden jedes Jahr hier, diesen Sommer drei Junge, die schon ausgeflogen sind. Im Lindmoor-Funk hieß sie fünf Jahre lang nur „die Neue“, bis Lene ihr 2040 einen Namen gab: Adele, wie ihre Urgroßmutter in Lagos.',
    gedanken: [{ von: 0, bis: 600, text: 'Das Nest ist schief. Klapper, das Nest ist schief.' }],
  },
  tempo: 1.1,
  start: { pos: [62, 120], hoehe: 76, blick: 'SO', tu: 'sitzen', taetigkeit: 'Sitzt im Nest' },
  tagesablauf: [
    { t: '0:00', tu: 'sitzen', hoehe: 76 },
    { t: '0:10', tu: 'klappern', dauer: 8, taetigkeit: 'Klappert zurück' },
    { t: '0:18', tu: 'sitzen', taetigkeit: 'Sitzt im Nest' },
    { t: '1:00', tu: 'stehen', taetigkeit: 'Bessert das Nest aus' },
    { t: '1:05', tu: 'picken', dauer: 10 },
    { t: '1:15', tu: 'stehen' },
    { t: '1:20', tu: 'sitzen', taetigkeit: 'Sitzt im Nest' },
    { t: '2:02', blick: 'NO', tu: 'klappern', dauer: 8, taetigkeit: 'Klappert mit Klapper' },
    { t: '2:10', blick: 'SO', tu: 'sitzen', taetigkeit: 'Sitzt im Nest' },
  ],
};
