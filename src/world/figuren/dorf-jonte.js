import { vorlage } from '../../catalog/figuren.js';
import { ratPlatz, ratImSaal } from '../begegnungen/dorf-dorfrat.js';
import { klo } from './bedarf.js';

// Jonte Kowalczyk, 17, Bernds Enkel. Azubi Energietechnik (Teilzeit), fährt Lastenrad-Touren.
// Orte: Bett (65, 97) · Lastenrad-Station (57..59, 105), davor (58, 106) · Backstube Kundenplatz (42, 97)
// Ostweg-Ende (79, 103) Richtung Moorbach · Quartierspeicher (54..55, 108), davor (55, 109)
// Café-Lerntisch: Stuhl (57, 96), Zugang über (57, 97) · an der Linde (45, 110)
export default {
  id: 'jonte',
  name: 'Jonte Kowalczyk',
  art: 'mensch',
  aussehen: vorlage('forscherin', {
    koerper: 'schmal', haut: 'rosig',
    haar: { stil: 'kurz', farbe: 'blau' },
    oberteil: { stil: 'jacke', farbe: 'nacht', farbe2: 'orange' }, hose: { stil: 'hose', farbe: 'anthrazit' },
    schuhe: 'weiss', extras: ['rucksack:orange'],
  }),
  profil: {
    typ: 'Azubi Energietechnik, Lastenrad-Bote',
    alter: 17,
    charakter: ['müde bis elf', 'hilfsbereit, wenn man ihn nicht darum bittet', 'kann jedes Akku-Datenblatt auswendig', 'redet mit seiner KI mehr als mit Menschen', 'heimlich stolz auf seinen Opa'],
    aussehen: 'Lang und dünn, blau gefärbte Haare, dunkle Jacke mit orangem Innenfutter, oranger Rucksack mit Reflektorstreifen.',
    taetigkeiten: ['fährt Tildes Brot mit dem Lastenrad nach Moorbach', 'wartet mit Ines den Quartierspeicher', 'lernt nachmittags im Reparatur-Café', 'sitzt abends unter der Linde und schreibt mit Freunden in Lagos'],
    lore: 'Jonte lebt seit 2039 bei seinem Opa Bernd, seine Mutter baut in Lagos Solarparks. Er macht eine Ausbildung zum Energietechniker bei den Stadtwerken Moorbach, zwei Tage Schule, drei Tage im Quartier. Seine KI heißt Spule, er hat sie selbst konfiguriert und behauptet, sie habe Humor. Spule erinnert ihn an Termine, erklärt Schaltpläne und sagt ihm, wenn sein Opa zu lange auf der Bank schläft. Jonte fährt jeden Vormittag mit dem E-Lastenrad die Brotlieferung über den Ostweg nach Moorbach (vierzig Laibe, elf Kilometer, null Gramm CO₂).',
    gedanken: [
      { von: 0, bis: 60, text: 'Zzz … fünf Minuten … zzz.' },
      { von: 60, bis: 110, text: 'Akku 94 Prozent. Reicht dreimal nach Moorbach.' },
      { von: 110, bis: 225, text: 'Vierzig Laibe. Wenn ich den Feldweg nehme, rieche ich sie den ganzen Weg.' },
      { von: 225, bis: 280, text: 'Zelle 14 driftet. Ines sagt, das ist normal. Spule sagt, das ist interessant.' },
      { von: 280, bis: 340, text: 'Ich hätte Orange vorgeschlagen. Orange sieht jeder Vogel.' },
      { von: 340, bis: 400, text: 'Prüfungsfrage 12: Wirkungsgrad eines Lithium-Eisenphosphat-Speichers. Weiß ich. Glaub ich.' },
      { von: 400, bis: 480, text: 'Lagos ist eine Stunde weiter. Mama hat gerade Feierabend.' },
      { von: 60, bis: 225, wetter: 'regen', text: 'Elf Kilometer im Regen. Das Cape ist dicht. Das Brot auch. Ich nicht.' },
      { von: 400, bis: 480, wetter: 'regen', text: 'Café statt Linde. Hier ist wenigstens das WLAN trocken.' },
      { von: 60, bis: 150, wetter: 'nebel', text: 'Warnweste, Licht an. Im Nebel ist man nur so sichtbar, wie man leuchtet.' },
      { von: 340, bis: 400, wetter: 'wind', text: 'Gegenwind auf dem Hinweg, Rückenwind zurück. Physik ist fair.' },
      { von: 480, bis: 600, text: 'Opa schnarcht. Spule, mach was.' },
    ],
  },
  ki: { name: 'Spule' },
  tempo: 1.6,
  start: { pos: [65, 97], hoehe: 9, tu: 'bettschlaf', blick: 'S', taetigkeit: 'Schläft' },
  kleider: {
    regen: { kopf: { stil: 'kapuze', farbe: 'nacht' }, oberteil: { stil: 'mantel', farbe: 'nacht', farbe2: 'orange' } },
    warn: { oberteil: { stil: 'weste', farbe: 'gelb', farbe2: 'orange' } },
  },
  // Regen: Lieferung im Cape, abends im Café. Nebel: Warnweste. Wind: Windräder mit Yusuf.
  tagesablauf: (ctx) => {
    const { wetter } = ctx;
    const regen = wetter.id === 'regen', nebel = wetter.id === 'nebel', wind = wetter.id === 'wind';
    const saal = ratImSaal(ctx);
    return [
    { t: '0:50', tu: 'doomscrollen', hoehe: 9, taetigkeit: 'Wacht auf (fast)' },
    { t: '0:54', ki: regen ? `Jonte. Brotlieferung um halb zehn. Regen ab ${wetter.uhr('1:30')}, das Cape liegt im Lastenrad.` : nebel ? 'Jonte. Brotlieferung um halb zehn. Nebel, Sicht achtzig Meter: Warnweste und Licht.' : wind ? 'Jonte. Brotlieferung um halb zehn. Gegenwind auf dem Ostweg, plan zehn Minuten mehr ein.' : 'Jonte. Brotlieferung um halb zehn. Dein Opa ist schon bei den Hühnern.', blase: 4.5 },
    { t: '1:00', hoehe: 0, geh: [65, 98], taetigkeit: 'Steht auf', welt: { item: 'bett-jonte', zustand: 'leer' } },
    { t: '1:02', blick: 'S', tu: 'strecken', dauer: 2 },
    { t: '1:04', ...klo('bernd', 2) },
    { t: '1:13.5', geh: [58, 106], taetigkeit: nebel ? 'Holt das Lastenrad an der Station (mit Warnweste)' : 'Holt das Lastenrad an der Station', ...(nebel ? { kleid: 'warn' } : {}) },
    { t: '1:22', blick: 'N', tu: 'pruefen', dauer: 4.5, ki: nebel ? 'Akku 94 Prozent. Licht an, Nebelmodus an.' : 'Akku 94 Prozent. Reifendruck in Ordnung.', blase: 3.5 },
    { t: '1:27', geh: [42, 97], taetigkeit: regen ? 'Holt die Brotlieferung in der Backstube (im Cape)' : 'Holt die Brotlieferung in der Backstube', ...(regen ? { kleid: 'regen' } : {}) },
    { t: '1:50', blick: 'N', tu: 'stehen' },
    { t: '1:53', tu: 'nicken', dauer: 2, sag: regen ? 'Morgen, Tilde. Die Plane ist dicht, ich auch.' : 'Morgen, Tilde.', blase: 2.5 },
    { t: '1:57', traegt: 'brotkorb', tu: 'stehen' },
    { t: '2:00', geh: [79, 103], taetigkeit: 'Fährt die Brotlieferung nach Moorbach' },
    { t: '2:22', versteckt: true, taetigkeit: 'In Moorbach: liefert Brot aus, isst in der Kantine der Berufsschule' },
    { t: '3:35', versteckt: false, traegt: null, geh: [55, 109], taetigkeit: 'Zurück aus Moorbach, zum Quartierspeicher', kleid: null },
    { t: '3:52', blick: 'N', tu: 'pruefen', dauer: 7 },
    { t: '4:00', tu: 'schrauben', dauer: 18, taetigkeit: 'Wartet mit Ines den Quartierspeicher' },
    { t: '4:10', ki: 'Zelle 14: Spannung 3,29 Volt. Im Toleranzbereich. Interessant.', blase: 4 },
    { t: '4:19', geh: [55, 110], taetigkeit: saal ? 'Zum Dorfrat ins Lindenhaus' : 'Zum Dorfrat', ...(saal ? { kleid: 'regen' } : {}) },
    ...(saal ? [{ t: '4:20', geh: ratPlatz(ctx, 'jonte') }] : [
      { t: '4:20', geh: ratPlatz(ctx, 'jonte') },
      { t: '4:27', blick: 'NW', tu: 'handy' },
    ]),
    // 4:40 – 5:40: Begegnung „Der Dorfrat tagt unter der Linde“
    ...(wind ? [
      { t: '5:41', geh: [21, 102], taetigkeit: 'Hört mit Yusuf die Kleinwindräder ab' },
      { t: '6:02', blick: [22, 101], tu: 'pruefen', dauer: 14 },
      { t: '6:20', ki: 'Windrad drei: 7,2 Kilowatt. Fast Nennleistung. Und Lenes Drache ist 22 Meter hoch, weit genug weg.', blase: 5 },
      { t: '6:45', hoehe: 0, geh: [45, 110], taetigkeit: 'Schreibt mit Freunden in Lagos, unter der Linde' },
      { t: '7:04', blick: 'SO', tu: 'handy' },
    ] : [
      { t: '5:41', geh: [57, 96], taetigkeit: 'Lernt im Reparatur-Café für die Prüfung', kleid: null },
      { t: saal ? '6:02' : '5:56', blick: 'W', tu: 'lesen', hoehe: 7 },
      { t: '6:20', ki: 'Frage 12: Wirkungsgrad eines LFP-Speichers? – Etwa 95 Prozent, Jonte.', blase: 4.5 },
      { t: '6:36', tu: 'essen', hoehe: 7, dauer: 8, taetigkeit: 'Abendbrot im Café: Yusuf hat Linsen gekocht' },
      ...(regen ? [
        // Bei Regen bleibt er im Café und schreibt von hier nach Lagos
        { t: '6:45', tu: 'sitzhandy', hoehe: 7, taetigkeit: 'Schreibt mit Freunden in Lagos, im Café (draußen regnet es)' },
      ] : [
        { t: '6:45', hoehe: 0, geh: [45, 110], taetigkeit: 'Schreibt mit Freunden in Lagos, unter der Linde' },
        { t: '7:04', blick: 'SO', tu: 'handy' },
      ]),
    ]),
    { t: '7:25', ki: 'Nachricht von Mama: Foto vom neuen Solarpark. Und: „Grüß Opa.“', blase: 4.5 },
    { t: '7:48', hoehe: 0, ...klo('bernd', 2.5, 'Geht nach Hause'), ...(regen ? { kleid: 'regen' } : {}) },
    { t: '8:08', geh: [65, 97], kleid: null },
    { t: '8:16', hoehe: 9, blick: 'S', tu: 'doomscrollen', taetigkeit: 'Scrollt im Bett', welt: { item: 'bett-jonte', zustand: 'belegt' } },
    { t: '8:30', ki: 'Jonte, es ist Mitternacht. Morgen ist Lieferung.', blase: 3.5 },
    { t: '8:45', tu: 'bettschlaf', taetigkeit: 'Schläft', welt: { item: 'bernd', zustand: 'dunkel' } },
    ];
  },
};
