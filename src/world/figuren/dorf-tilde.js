import { vorlage } from '../../catalog/figuren.js';
import { ratPlatz, ratImSaal } from '../begegnungen/dorf-dorfrat.js';
import { klo } from './bedarf.js';

// Tilde Brack, Bäckermeisterin der Backstube „Krume & Korn“ am Lindenplatz.
// Orte (Kacheln): Teigtisch (44, 94) -> davor (44, 95) · Ofen (41..42, 94) -> davor (41..42, 95)
// Ladentheke (41..42, 96), Kunden stehen auf (41..42, 97) · Haustür (42, 99) · Hocker (44, 100)
// Kammer mit Bett (47, 97), Tür (46, 96)
export default {
  id: 'tilde',
  name: 'Tilde Brack',
  art: 'mensch',
  aussehen: vorlage('gaertner', {
    koerper: 'kraeftig', haut: 'hell',
    haar: { stil: 'dutt', farbe: 'grau' }, bart: 'keiner',
    oberteil: { stil: 'hemd', farbe: 'weiss' }, hose: { stil: 'hose', farbe: 'karmin' },
    kopf: { stil: 'kochmuetze', farbe: 'weiss' }, schuhe: 'anthrazit',
    extras: ['brille'],
  }),
  profil: {
    typ: 'Bäckermeisterin der Backstube „Krume & Korn“',
    alter: 58,
    charakter: ['brummig', 'herzlich', 'zählt alles doppelt', 'bewertet Kinderwitze streng', 'traut KIs, aber nicht beim Aufstehen'],
    aussehen: 'Kräftig, graue Haare im Dutt unter einer hohen weißen Bäckermütze, runde Brille mit Mehl auf den Gläsern. Weißes Hemd, rote Bäckerhose.',
    taetigkeiten: ['backt mit Krume jeden Tag rund 200 Brote', 'heizt um vier Uhr den Holzbackofen an', 'führt den Sauerteig „Gertrud“ (geboren 1998)', 'sitzt im Dorfrat', 'trinkt um halb zehn ihren ersten Kaffee auf dem Hocker vor der Tür'],
    lore: 'Tilde hat 1991 ihren Meister gemacht und die Backstube 2009 von ihrem Vater übernommen. 2034, als die Genossenschaft Bäckerroboter verlieh, wollte sie keinen. Dann kam Krume, und nach einer Woche hat Tilde ihr eine Schürze genäht. Krume knetet nachts, Tilde backt ab vier, und gemeinsam sind sie schneller als Tildes Vater mit drei Gesellen. Ihre persönliche KI heißt Hefe. Hefe nimmt Bestellungen aus Moorbach an und erinnert Tilde daran, sich hinzusetzen. Das Holz für den Ofen ist Restholz aus dem Lindmoorer Forst, auch von Jorins Wechselparzelle. Tilde hat Jorin noch nie gesehen, aber sie mag sein Holz.',
    gedanken: [
      { von: 0, bis: 60, text: 'Gertrud ist heute gut gelaunt. Ein Sauerteig mit Laune, wer hätte das gedacht.' },
      { von: 60, bis: 88, text: 'Erst die Kundschaft, dann der Kaffee. Wie immer.' },
      { von: 88, bis: 115, text: 'Wenn Krume noch einmal niest, nenne ich sie Pfeffer.' },
      { von: 115, bis: 150, text: 'Erster Kaffee. Um halb zehn. Was für ein Leben.' },
      { von: 150, bis: 280, text: 'Streuselkuchen für den Dorfrat. Mit extra Streuseln, dann streiten sie weniger.' },
      { von: 280, bis: 340, text: 'Lindengrün. Wie sollen die Fledermäuse das sehen?' },
      { von: 340, bis: 430, text: 'Der Ofen ist aus, die Theke ist sauber. Morgen wieder um vier.' },
      { von: 430, bis: 470, text: 'Ins Bett. Bäcker gehen schlafen, wenn andere ins Kino gehen.' },
      { von: 470, bis: 570, text: 'Zzz … Roggen … sechzig zu vierzig … zzz.' },
      { von: 115, bis: 150, wetter: 'regen', text: 'Kaffee in der Ladentür. Regen bis 10:06, sagt Hefe. Dann der Hocker.' },
      { von: 340, bis: 430, wetter: 'regen', text: 'Ladentür statt Hocker. Der Regen riecht nach Roggen. Oder ich.' },
      { von: 0, bis: 115, wetter: 'nebel', text: 'Nebel. Bei Nebel kaufen sie mehr Brötchen. Ist so.' },
      { von: 115, bis: 150, wetter: 'wind', text: 'Der Wind trägt den Brotduft bis Moorbach. Beste Werbung.' },
      { von: 570, bis: 600, text: 'Vier Uhr. Ofen an. Guten Morgen, Gertrud.' },
    ],
  },
  ki: { name: 'Hefe' },
  tempo: 1.3,
  start: { pos: [44, 95], tu: 'kneten', blick: 'N', taetigkeit: 'Knetet den Roggenteig' },
  // Regen: Kaffee und Feierabend in der Ladentür (42, 98), mit rotem Schirm zum Dorfrat ins Lindenhaus.
  tagesablauf: (ctx) => {
    const { wetter } = ctx;
    const regen = wetter.id === 'regen', nebel = wetter.id === 'nebel', wind = wetter.id === 'wind';
    const saal = ratImSaal(ctx);
    return [
    { t: '0:04', ...klo('backstube', 3, 'Knetet den Roggenteig') },
    { t: '0:12', geh: [44, 95] },
    { t: '0:19', blick: 'N', tu: 'kneten', denk: 'Gertrud ist heute gut gelaunt.', blase: 3.5 },
    { t: '0:37', geh: [43, 96], taetigkeit: 'Stellt die ersten Körbe ins Brotregal' },
    { t: '0:39', blick: 'S', tu: 'geben', dauer: 3 },
    { t: '0:44', geh: [42, 95], taetigkeit: 'Prüft den Ofen' },
    { t: '0:46', blick: [42, 94], tu: 'pruefen', dauer: 4, sag: 'Zweihundertvierzig Grad. Gut gemacht, Krume.', blase: 3.5 },
    { t: '0:48', ki: regen ? `Guten Morgen, Tilde. 212 Brote bestellt, 14 für Moorbach. Regen ab ${wetter.uhr('1:30')}, Jonte nimmt die Plane mit.`
      : nebel ? 'Guten Morgen, Tilde. 212 Brote bestellt, 14 für Moorbach. Nebel bis 10:22, Jonte fährt mit Licht und Weste.'
      : wind ? 'Guten Morgen, Tilde. 212 Brote bestellt, 14 für Moorbach. Gegenwind auf der Moorbacher Straße, Jonte braucht zehn Minuten länger.'
      : 'Guten Morgen, Tilde. 212 Brote bestellt, 14 für Moorbach. Jonte holt um zehn nach neun.', blase: 5 },
    { t: '0:51', geh: [43, 96], taetigkeit: 'Öffnet den Laden' },
    { t: '0:54', blick: 'SW', welt: { item: 'backstube', zustand: 'dunkel' } },
    // 1:00 – 1:14: Begegnung „Brötchen für den Weg“ (Mira)
    { t: '1:15', blick: 'SW', tu: 'stehen', taetigkeit: 'Steht hinter der Theke' },
    // 1:26 – 1:52: Begegnung „Krume niest“ (Lene)
    { t: '1:53', tu: 'reden', dauer: 3, blick: [42, 97], sag: 'Vierzehn für Moorbach, Jonte. Der Korb steht bereit.', blase: 3.5 },
    { t: '1:57', tu: 'geben', dauer: 2, blick: [42, 97] },
    ...(regen ? [
      // Es regnet bis 10:06: Kaffee in der Ladentür
      { t: '2:00', geh: [42, 98], taetigkeit: 'Erster Kaffee in der Ladentür (es regnet)' },
      { t: '2:04', blick: 'S', tu: 'trinken', dauer: 6 },
      { t: '2:10', denk: 'Kaffee in der Tür. Und der Regen hört um 10:06 auf. Sagt Hefe. Sagt Bernd.', blase: 4.5, tu: 'stehen' },
    ] : [
      { t: '2:00', geh: [44, 100], taetigkeit: 'Erster Kaffee auf dem Hocker vor der Tür' },
      { t: '2:07', blick: 'SW', tu: 'sitzen', hoehe: 5 },
      { t: '2:10', tu: 'essen', hoehe: 5, dauer: 11, taetigkeit: 'Frühstück auf dem Hocker: Kaffee und das krumme Brot vom Morgen', denk: wind ? 'Erster Kaffee. Der Wind kühlt ihn schneller als ich trinke.' : 'Erster Kaffee. Um halb zehn. Was für ein Leben.', blase: 4 },
    ]),
    { t: '2:24', hoehe: 0, geh: [42, 95], taetigkeit: 'Der Ofen darf ausgehen' },
    { t: '2:31', blick: [42, 94], tu: 'pruefen', dauer: 4, welt: { item: 'backofen', zustand: 'aus' } },
    { t: '2:35', blick: 'S', tu: 'reden', dauer: 4, sag: 'Streusel für den Dorfrat? Krume bringt ihn zur Sitzung.', blase: 4 },
    { t: '2:46', geh: [44, 95], taetigkeit: 'Knetet Streuselkuchen für den Dorfrat' },
    { t: '2:49', blick: 'N', tu: 'kneten', dauer: 24 },
    { t: '3:14', geh: [41, 97], taetigkeit: 'Wischt Mehl von der Theke' },
    { t: '3:19', blick: 'N', tu: 'waschen', dauer: 19 },
    { t: '3:40', geh: [42, 95], taetigkeit: 'Kuchen in den Ofen (Resthitze)' },
    { t: '3:44', blick: [42, 94], tu: 'pruefen', dauer: 6 },
    { t: '3:50.5', ...klo('backstube', 2.5, 'Wartet auf den Kuchen') },
    { t: '3:59', blick: 'S', tu: 'trinken', dauer: 4, taetigkeit: 'Ein Glas Wasser, wartet auf den Kuchen' },
    ...(saal ? [
      // Der Rat tagt im Lindenhaus, der Weg ist weiter: früher los, mit Schirm
      { t: '4:12', geh: ratPlatz(ctx, 'tilde'), schirm: 'rot', taetigkeit: 'Mit rotem Schirm zum Dorfrat ins Lindenhaus' },
      { t: '4:14', denk: 'Ob Krume schon repariert ist? Sie niest sonst den Dorfrat voll.', blase: 4 },
      { t: '4:38', blick: 'S', tu: 'sitzen', hoehe: 7, schirm: null },
    ] : [
      { t: '4:14', denk: 'Ob Krume schon repariert ist? Sie niest sonst den Dorfrat voll.', blase: 4 },
      { t: '4:24', geh: ratPlatz(ctx, 'tilde'), taetigkeit: 'Zum Dorfrat unter der Linde' },
      { t: '4:38', blick: 'SW', tu: 'sitzen', hoehe: 7 },
    ]),
    // 4:40 – 5:40: Begegnung „Der Dorfrat tagt unter der Linde“
    { t: '5:41', hoehe: 0, geh: [42, 95], taetigkeit: 'Feierabend in der Backstube' },
    { t: saal ? '6:00' : '5:55', blick: 'S', tu: 'waschen', dauer: saal ? 19 : 24, taetigkeit: 'Putzt Theke und Teigtisch' },
    ...(regen ? [
      // Ab 18:24 regnet es: Feierabend in der Ladentür
      { t: '6:20', geh: [42, 98], taetigkeit: 'Steht abends in der Ladentür und schaut dem Regen zu' },
      { t: '6:30', blick: 'S', tu: 'stehen' },
      { t: '6:58', tu: 'lachen', dauer: 3 },
      { t: '7:01', tu: 'stehen' },
    ] : [
      { t: '6:20', geh: [44, 100], taetigkeit: 'Sitzt abends auf dem Hocker' },
      { t: '6:30', blick: 'SW', tu: 'sitzen', hoehe: 5 },
      { t: '6:32', tu: 'essen', dauer: 12, taetigkeit: 'Abendbrot auf dem Hocker' },
      { t: '6:58', tu: 'lachen', dauer: 3, hoehe: 5 },
      { t: '7:01', tu: 'sitzen', hoehe: 5 },
    ]),
    { t: '7:16', hoehe: 0, geh: [46, 97], taetigkeit: 'Geht schlafen' },
    { t: '7:26', welt: { item: 'backstube', zustand: 'licht' }, blick: 'S', tu: 'waschen', dauer: 6, taetigkeit: 'Zähne putzen' },
    { t: '7:32', ...klo('backstube', 2) },
    { t: '7:35', geh: [47, 97] },
    { t: '7:37.5', hoehe: 9, blick: 'S', tu: 'liegen', taetigkeit: 'Liest noch eine Seite', welt: { item: 'bett-tilde', zustand: 'belegt' } },
    { t: '7:44', tu: 'bettschlaf', taetigkeit: 'Schläft', welt: { item: 'backstube', zustand: 'dunkel' } },
    // vier Uhr: aufstehen, Ofen anheizen, kneten
    { t: '9:30', ki: 'Vier Uhr, Tilde. Krume hat den Vorteig fertig.', blase: 4, welt: { item: 'backstube', zustand: 'licht' } },
    { t: '9:33', hoehe: 0, ...klo('backstube', 3, 'Heizt den Holzbackofen an'), welt: { item: 'bett-tilde', zustand: 'leer' } },
    { t: '9:37.5', geh: [42, 95] },
    { t: '9:43', blick: [42, 94], tu: 'hocken', dauer: 2.8, welt: { t: '9:44', item: 'backofen', zustand: 'an' } },
    { t: '9:46', geh: [44, 95], taetigkeit: 'Knetet den Roggenteig' },
    { t: '9:48', blick: 'N', tu: 'kneten' },
    ];
  },
};
