import { vorlage } from '../../catalog/figuren.js';
import { ratPlatz, ratImSaal } from '../begegnungen/dorf-dorfrat.js';
import { klo } from './bedarf.js';

// Yusuf Demir, Reparateur im Reparatur-Café „Zweites Leben“.
// Orte: Werkbank (52..53, 93) -> davor (52, 94) · Abholregal (52, 96), davor (53, 96)
// Café-Stuhl (55, 96) · Kammer: Bett (57, 93), Tür (55, 94) · Haustür (53, 98)
export default {
  id: 'yusuf',
  name: 'Yusuf Demir',
  art: 'mensch',
  aussehen: vorlage('forscherin', {
    koerper: 'normal', haut: 'oliv',
    haar: { stil: 'locken', farbe: 'schwarz' }, bart: 'kurz',
    oberteil: { stil: 'weste', farbe: 'orange', farbe2: 'anthrazit' }, hose: { stil: 'latzhose', farbe: 'blau' },
    kopf: { stil: 'stirnband', farbe: 'rot' },
    extras: ['brille'],
  }),
  profil: {
    typ: 'Reparateur im Reparatur-Café „Zweites Leben“',
    alter: 44,
    charakter: ['geduldig', 'redet mit Geräten', 'kann nichts wegwerfen', 'erklärt gern, auch ungefragt', 'lacht über seine eigenen Witze zuerst'],
    aussehen: 'Schwarze Locken unter einem roten Stirnband, kurzer Bart, Brille mit Lupenaufsatz. Orange Weste über anthrazitfarbenem Hemd, blaue Latzhose mit 14 Taschen.',
    taetigkeiten: ['repariert alles, was Strom hat oder hatte', 'bildet Jonte zum Elektroniker aus', 'wartet Krume, Bruno und die Lastenräder der Genossenschaft', 'kocht den besten Kaffee in Lindmoor (sagt er)'],
    lore: 'Yusuf kam 2031 als Ingenieur für Windkraft nach Lindmoor und blieb, weil die Sparkasse leer stand. Seit dem Recht auf Reparatur (2030) muss sich jedes Gerät öffnen lassen und Ersatzteile gibt es 20 Jahre lang. Yusuf hat daraus ein Café gemacht: Man bringt etwas Kaputtes, trinkt Kaffee und schaut zu, wie es wieder heil wird. Bezahlt wird in Dorfstunden oder in Eiern. Seine persönliche KI heißt Ampere. Ampere kennt den Inhalt jeder Schublade im Ersatzteilregal und jedes Schaltbild seit 1960. Krume ist seine liebste Patientin: Er hat ihr 2036 den Mehlsensor eingebaut, und er findet, dass das Niesen ein Feature ist.',
    gedanken: [
      { von: 0, bis: 40, text: 'Zzz … Kondensator … 470 Mikrofarad … zzz.' },
      { von: 40, bis: 68, text: 'Erst Kaffee, dann Bremse. Ohne Kaffee bremst nichts.' },
      { von: 68, bis: 120, text: 'Eine Bremse, die nicht bremst, ist keine Bremse. Sondern eine Meinung.' },
      { von: 120, bis: 146, text: 'Bernds Radio kann nur Radio. Ich liebe es.' },
      { von: 146, bis: 198, text: 'Lastenrad 2: fertig. Hannes Wasserkocher: zum vierten Mal fertig.' },
      { von: 198, bis: 262, text: 'Krume. Wieder Roggen in der Optik. Ein Vorfilter, und gut ist.' },
      { von: 262, bis: 340, text: 'Lindengrün? Hauptsache, die Fledermäuse sehen sie.' },
      { von: 340, bis: 420, text: 'Jonte lernt schnell. Schneller als ich damals. Sag ich ihm aber nicht.' },
      { von: 420, bis: 520, text: 'Ein Abend unter der Linde ist besser als jedes Display.' },
      { von: 262, bis: 340, wetter: 'regen', text: 'Rat im Saal. Ich hab trotzdem einen Schraubenzieher dabei. Man weiß ja nie.' },
      { von: 420, bis: 520, wetter: 'regen', text: 'Regen auf dem Café-Dach. Das beste Rauschen. Und ich kenne mich mit Rauschen aus.' },
      { von: 0, bis: 68, wetter: 'nebel', text: 'Nebel. Die Solardächer schlafen noch. Ich auch, fast.' },
      { von: 340, bis: 420, wetter: 'wind', text: 'Sieben Beaufort. Jetzt hört man, ob ein Lager lügt.' },
      { von: 520, bis: 600, text: 'Zzz … Schaltplan … zzz.' },
    ],
  },
  ki: { name: 'Ampere' },
  tempo: 1.5,
  start: { pos: [57, 93], hoehe: 9, tu: 'bettschlaf', blick: 'S', taetigkeit: 'Schläft' },
  kleider: { regen: { kopf: { stil: 'kapuze', farbe: 'anthrazit' }, oberteil: { stil: 'jacke', farbe: 'orange', farbe2: 'anthrazit' } } },
  // Regen: mit Kapuze ins Lindenhaus, abends im Café statt unter der Linde. Wind: mit Jonte am Windbuckel.
  tagesablauf: (ctx) => {
    const { wetter } = ctx;
    const regen = wetter.id === 'regen', nebel = wetter.id === 'nebel', wind = wetter.id === 'wind';
    const saal = ratImSaal(ctx);
    return [
    { t: '0:40', hoehe: 0, geh: [56, 94], taetigkeit: 'Steht auf', welt: [{ item: 'bett-yusuf', zustand: 'leer' }, { item: 'cafe', zustand: 'licht' }] },
    { t: '0:42', blick: 'S', tu: 'strecken', dauer: 3 },
    { t: '0:45', ki: `Guten Morgen, Yusuf. ${wetter.vorhersage()}. Offen: Lastenrad 2 (Bremse). Fertig zum Abholen: Bernds Radio, Hannes Wasserkocher.`, blase: 6 },
    { t: '0:45.5', ...klo('cafe', 2) },
    { t: '0:51.5', geh: [55, 96], taetigkeit: 'Frühstück im eigenen Café' },
    { t: '0:55', blick: 'O', tu: 'essen', hoehe: 7, dauer: 12 },
    { t: '1:07', hoehe: 0, geh: [52, 94], taetigkeit: 'Repariert die Bremse von Lastenrad 2', welt: { item: 'cafe', zustand: 'dunkel' } },
    { t: '1:11', blick: 'N', tu: 'schrauben', dauer: 47 },
    { t: '1:20', denk: 'Eine Bremse, die nicht bremst, ist keine Bremse. Sondern eine Meinung.', blase: 4.5 },
    // 2:00 – 2:26: Begegnung „Bernd holt sein Radio ab“
    { t: '2:27', geh: [52, 94], taetigkeit: 'Lötet an einer Platine' },
    { t: '2:30', blick: 'N', tu: 'schrauben', dauer: 46 },
    { t: '2:50', ki: 'Hefe von der Backstube fragt: Hast du gegen Mittag Zeit für Krume?', blase: 4.5 },
    { t: '2:56', sag: 'Für Krume immer. Ampere, leg den Sinterfilter raus.', blase: 4 },
    // 3:18 – 3:30: Begegnung „Lene holt den Wasserkocher“, 3:30 – 4:22: „Krume beim Reparatur-Café“
    ...(saal ? [
      // Der Weg ins Lindenhaus ist weiter: Er setzt sich erst während der Begrüßung (siehe Begegnung)
      { t: '4:23', geh: ratPlatz(ctx, 'yusuf'), kleid: 'regen', taetigkeit: 'Mit Kapuze zum Dorfrat ins Lindenhaus' },
    ] : [
      { t: '4:23', geh: ratPlatz(ctx, 'yusuf'), taetigkeit: 'Zum Dorfrat unter der Linde' },
      { t: '4:36', blick: 'SW', tu: 'sitzen', hoehe: 7 },
    ]),
    // 4:40 – 5:40: Begegnung „Der Dorfrat tagt unter der Linde“
    ...(wind ? [
      // Windtag: Lager-Check unter Last, mit Jonte auf dem Windbuckel
      { t: '5:41', hoehe: 0, geh: [18, 102], taetigkeit: 'Hört mit Jonte die Kleinwindräder ab' },
      { t: '6:02', blick: [17, 101], tu: 'pruefen', dauer: 24 },
      { t: '6:08', sag: 'Hör mal, Jonte. So klingt ein gesundes Lager bei sieben Beaufort.', blase: 4 },
      { t: '6:30', sag: 'Gut gehört. Morgen löten wir.', blase: 3 },
      { t: '6:44', geh: [45, 105], taetigkeit: 'Abends unter der Linde' },
      { t: '7:08', blick: 'SW', tu: 'sitzen', hoehe: 7 },
    ] : [
      { t: '5:41', hoehe: 0, ...klo(saal ? 'lindenhaus' : 'cafe', 2.5) },
      { t: saal ? '5:48' : '5:52.5', geh: [52, 94], taetigkeit: 'Zeigt Jonte, wie man eine Akkuzelle misst', ...(saal ? { kleid: null } : {}) },
      { t: saal ? '6:14' : '5:56', blick: 'N', tu: 'schrauben', dauer: saal ? 26 : 44 },
      { t: '6:08', sag: 'Erst messen, dann schrauben. Nie andersrum, Jonte.', blase: 4 },
      { t: '6:30', sag: regen ? 'Gut gemacht. Und hör mal: 18:24, da ist er wieder. Morgen löten wir.' : 'Gut gemacht. Morgen löten wir.', blase: 3.5 },
      ...(regen ? [
        // Ab 18:24 regnet es: Der Abend findet im Café statt
        { t: '6:44', geh: [55, 96], taetigkeit: 'Abends im Café, draußen regnet es', welt: { t: '6:45', item: 'cafe', zustand: 'licht' } },
        { t: '6:47', blick: 'O', tu: 'sitzen', hoehe: 7 },
      ] : [
        { t: '6:44', geh: [45, 105], taetigkeit: 'Abends unter der Linde' },
        { t: '6:57', blick: 'SW', tu: 'sitzen', hoehe: 7 },
      ]),
    ]),
    { t: '7:18', tu: 'sitzlachen', hoehe: 7, dauer: 4 },
    { t: '7:22', tu: 'essen', hoehe: 7, dauer: 13, taetigkeit: 'Abendbrot: Brot aus dem Gemeinschaftskühlschrank' },
    ...(regen ? [
      { t: '7:40', tu: 'lesen', hoehe: 7, dauer: 51, taetigkeit: 'Liest im Café' },
    ] : [
      { t: '7:40', hoehe: 0, geh: [55, 96], taetigkeit: 'Liest im Café', welt: { t: '7:52', item: 'cafe', zustand: 'licht' } },
      { t: '7:53', blick: 'O', tu: 'lesen', hoehe: 7, dauer: 38 },
    ]),
    { t: '8:32', hoehe: 0, ...klo('cafe', 2.5, 'Geht schlafen') },
    { t: '8:36.5', geh: [57, 93] },
    { t: '8:42', hoehe: 9, blick: 'S', tu: 'bettschlaf', taetigkeit: 'Schläft', welt: [{ item: 'bett-yusuf', zustand: 'belegt' }, { item: 'cafe', zustand: 'dunkel' }] },
    ];
  },
};
