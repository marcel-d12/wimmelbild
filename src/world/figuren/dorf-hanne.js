import { vorlage } from '../../catalog/figuren.js';
import { ratPlatz, ratImSaal } from '../begegnungen/dorf-dorfrat.js';
import { klo } from './bedarf.js';

// Hanne Voss, Hausmeisterin des Lindenhauses und Moderatorin des Dorfrats.
// Orte: Bett (28, 104) · Teeküche (28..30, 108) -> davor (29, 109) · Ratstisch-Stuhl (32, 108)
// Sessel (30, 106) · Bibliothek der Dinge (32..33, 104) -> davor (33, 105) · Haustür (35, 109), davor (36, 109)
export default {
  id: 'hanne',
  name: 'Hanne Voss',
  art: 'mensch',
  aussehen: vorlage('forscherin', {
    koerper: 'schmal', haut: 'rosig',
    haar: { stil: 'kurz', farbe: 'weiss' },
    oberteil: { stil: 'mantel', farbe: 'lila', farbe2: 'creme' }, hose: { stil: 'hose', farbe: 'nacht' },
    kopf: { stil: 'keine' }, schuhe: 'rot',
    extras: ['brille', 'schal:gelb', 'ohrring'],
  }),
  profil: {
    typ: 'Hausmeisterin des Lindenhauses, Moderatorin des Dorfrats',
    alter: 61,
    charakter: ['organisiert', 'trocken', 'hat für jeden Streit eine Tasse Tee', 'schreibt Protokolle auf Papier', 'kann niemandem böse sein, außer dem Wasserkocher'],
    aussehen: 'Kurze weiße Haare, rote Brille, lila Mantel mit gelbem Schal, rote Schuhe. Am Gürtel ein Schlüsselbund mit genau drei Schlüsseln.',
    taetigkeiten: ['moderiert den Dorfrat', 'verleiht die Bibliothek der Dinge', 'fegt jeden Morgen den Lindenplatz', 'beaufsichtigt die Dorfschule im Lindenhaus', 'schaltet abends die Laternen auf Abendbetrieb'],
    lore: 'Hanne war 30 Jahre Lehrerin in Moorbach. Seit 2033 kümmert sie sich um das Lindenhaus, das alte Rathaus, das heute allen gehört. Im Dorfrat hat jeder eine Stimme, auch Kinder ab zehn. Die KI des Hauses schreibt mit und fasst zusammen, aber abstimmen dürfen nur Menschen; so steht es in der Dorfordnung von 2032, und Hanne hat sie geschrieben. Ihre persönliche KI heißt Ruth, nach ihrer Großmutter. Hannes Wasserkocher geht ungefähr alle drei Monate kaputt, weil sie ihn pfeifen lässt, bis jemand kommt. Yusuf repariert ihn jedes Mal. Es ist ihre Art, Besuch zu bekommen.',
    gedanken: [
      { von: 0, bis: 30, text: 'Zzz … Tagesordnungspunkt drei … zzz.' },
      { von: 30, bis: 62, text: 'Dorfrat heute. Windradfarbe. Gott steh uns bei.' },
      { von: 62, bis: 100, text: 'Wer fegt, denkt. Wer denkt, braucht keinen Laubbläser.' },
      { von: 100, bis: 140, text: 'Saftfluss der Linde: gut. Speicher: 78 Prozent. Panik: noch keine.' },
      { von: 140, bis: 215, text: 'Sieben Kinder, eine Lehrerin auf dem Bildschirm und ich. Das reicht für eine Schule.' },
      { von: 215, bis: 245, text: 'Mein Wasserkocher! Zum vierten Mal. Ich sollte Yusuf etwas stricken.' },
      { von: 245, bis: 280, text: 'Tee für den Rat. Mit Honig, dann wird weniger geschrien.' },
      { von: 280, bis: 340, text: 'Lindengrün, sieben zu drei. Und Bernd hat nur einmal geschnarcht.' },
      { von: 340, bis: 420, text: 'Protokoll. Auf Papier. Papier hatte noch nie einen Stromausfall.' },
      { von: 420, bis: 520, text: 'Laternen auf Abend. Die Fledermäuse danken.' },
      { von: 62, bis: 100, wetter: 'regen', text: 'Planen drauf, bevor es tropft. Bernd sagt 8:28, also ist es 8:28.' },
      { von: 245, bis: 340, wetter: 'regen', text: 'Rat im Saal. Weniger Platz, mehr Tee, gleiche Lautstärke.' },
      { von: 62, bis: 100, wetter: 'nebel', text: 'Nebel auf dem Platz. Laternen auf Nebelbetrieb, damit Jonte keinen umfährt.' },
      { von: 62, bis: 100, wetter: 'wind', text: 'Fegen bei Wind ist wie Schreiben auf Wasser. Einmal reicht heute.' },
      { von: 520, bis: 600, text: 'Zzz … Abstimmung … einstimmig … zzz.' },
    ],
  },
  ki: { name: 'Ruth' },
  tempo: 1.4,
  start: { pos: [28, 104], hoehe: 9, tu: 'bettschlaf', blick: 'S', taetigkeit: 'Schläft' },
  tagesablauf: (ctx) => {
    const { wetter } = ctx;
    const regen = wetter.id === 'regen', nebel = wetter.id === 'nebel', wind = wetter.id === 'wind';
    const saal = ratImSaal(ctx), rat = ratPlatz(ctx, 'hanne');
    const LAT = (z, t0 = 0) => [1, 2, 3, 4].map(i => ({ ...(t0 ? { t: t0 } : {}), item: 'dorf-laterne-' + i, zustand: z }));
    return [
    { t: '0:30', hoehe: 0, geh: [29, 105], taetigkeit: 'Steht auf', welt: [{ item: 'bett-hanne', zustand: 'leer' }, { item: 'lindenhaus', zustand: 'licht' }] },
    { t: '0:32', blick: 'S', tu: 'strecken', dauer: 3 },
    { t: '0:36', ki: saal ? `Guten Morgen, Hanne. ${wetter.vorhersage()}. Den Dorfrat um halb drei habe ich in den Saal verlegt. Sieben Zusagen.` : nebel ? `Guten Morgen, Hanne. ${wetter.vorhersage()}. Dorfrat um halb drei unter der Linde. Sieben Zusagen.` : 'Guten Morgen, Hanne. Dorfrat heute um halb drei unter der Linde. Sieben Zusagen, Bernd hat „vielleicht“ gesagt.', blase: 5.5 },
    { t: '0:37', ...klo('lindenhaus', 3) },
    { t: '0:42', geh: [29, 109], taetigkeit: 'Kocht Tee in der Teeküche' },
    { t: '0:53', blick: [29, 108], tu: 'kochen', dauer: 5 },
    { t: '0:58', geh: [40, 109], taetigkeit: 'Fegt den Lindenplatz', welt: { item: 'lindenhaus', zustand: 'dunkel' } },
    ...(nebel ? [{ t: '1:02', ki: 'Laternen auf Nebelbetrieb, Hanne? Sicht unter hundert Meter.', blase: 4 }, { t: '1:06', sag: 'Ja, Ruth. Bis sich das lichtet.', blase: 3, welt: [...LAT('an'), ...LAT('aus', '2:31')] }] : []),
    { t: '1:08', blick: 'SW', tu: 'fegen', dauer: regen ? 9 : 12 },
    ...(regen ? [
      // Um 8:28 kommt der Regen: Hanne zieht vorher die Planen über die Marktstände
      { t: '1:17', geh: [46, 104], taetigkeit: 'Zieht Regenplanen über die Marktstände' },
      { t: '1:25', blick: [47, 103], tu: 'reichen', dauer: 2, welt: { t: '1:26', item: 'stand-eier', zustand: 'plane' } },
      { t: '1:27', geh: [48, 108], schirm: 'lila' },
      { t: '1:32', blick: [49, 107], tu: 'reichen', dauer: 3, welt: { t: '1:34', item: 'stand-dinge', zustand: 'plane' }, sag: 'Acht Uhr achtundzwanzig. Pünktlicher als der Bus.', blase: 3.5 },
    ] : wind ? [
      { t: '1:20', tu: 'stehen', blick: 'W', denk: 'Der Wind fegt heute selbst. Einmal reicht.', blase: 4 },
    ] : [
      { t: '1:20', geh: [46, 110] },
      { t: '1:26', blick: 'SW', tu: 'fegen', dauer: 11 },
      { t: '1:30', denk: 'Wer fegt, denkt. Wer denkt, braucht keinen Laubbläser.', blase: 4 },
    ]),
    { t: '1:38', geh: [36, 110], taetigkeit: 'Liest die Dorfanzeige' },
    { t: regen ? '1:48' : '1:47', blick: [36, 111], tu: 'pruefen', dauer: regen ? 7 : 8 },
    { t: '1:50', denk: regen ? 'Regentank Lindenhaus: 61 Prozent und steigend. Lindenfest: 19 Tage.' : 'Saftfluss der Linde: gut. Speicher: 78 Prozent. Lindenfest: 19 Tage.', blase: 4.5 },
    { t: '1:56', geh: [33, 105], taetigkeit: 'Ordnet die Bibliothek der Dinge', ...(regen ? { schirm: null } : {}) },
    { t: '2:06', blick: [33, 104], tu: 'pruefen', dauer: 10 },
    { t: '2:16.5', ...klo('lindenhaus', 2) },
    { t: '2:22', geh: [42, 97], taetigkeit: 'Bestellt Kuchen für den Dorfrat' },
    { t: '2:40.5', blick: 'N', tu: 'reden', dauer: 1.3, sag: 'Tilde, hast du Streuselkuchen für den Dorfrat?', blase: 3.5 },
    { t: '2:41.8', tu: 'lachen', dauer: 1.2 },
    { t: '2:43', geh: [32, 108], taetigkeit: 'Aufsicht in der Dorfschule' },
    { t: '2:57', blick: 'S', tu: 'lesen', hoehe: 7, dauer: 41 },
    { t: '3:01', sag: 'Sehr gut, Lene. Und jetzt ab, dein Wasserkocher wartet. Ich meine: meiner.', blase: 4.5 },
    { t: '3:38', hoehe: 0, geh: [36, 109], taetigkeit: 'Wartet auf den Wasserkocher' },
    // 3:42 – 4:00: Begegnung „Lene bringt den Wasserkocher“
    { t: '4:01', geh: [29, 109], taetigkeit: 'Kocht Tee für den Dorfrat' },
    { t: '4:08', blick: [29, 108], traegt: null, tu: 'kochen', dauer: 12 },
    ...(saal ? [
      { t: '4:21', traegt: 'kanne', geh: rat, taetigkeit: 'Deckt im Saal für den Dorfrat' },
      { t: '4:30', blick: 'O', tu: 'stehen' },
    ] : [
      { t: '4:21', traegt: 'kanne', geh: rat, taetigkeit: 'Zum Dorfrat unter der Linde' },
      { t: '4:38', blick: 'N', tu: 'stehen' },
    ]),
    // 4:40 – 5:40: Begegnung „Der Dorfrat tagt unter der Linde“
    { t: '5:41', traegt: null, geh: [32, 108], taetigkeit: 'Schreibt das Protokoll' },
    { t: '5:55', blick: 'S', tu: 'essen', hoehe: 7, dauer: 10, taetigkeit: 'Spätes Mittagessen: der Rest vom Streuselkuchen' },
    { t: '6:05', tu: 'lesen', hoehe: 7, dauer: 34, taetigkeit: 'Schreibt das Protokoll' },
    { t: '6:05', ki: 'Protokoll fertig: Lindengrün, sieben zu drei. Soll ich es in den Lindmoor-Funk stellen?', blase: 5 },
    { t: '6:11', sag: 'Ja. Und schreib dazu: Bernd hat nicht geschlafen. Fast nicht.', blase: 4 },
    { t: '6:40', hoehe: 0, geh: [38, 105], taetigkeit: 'Schaltet die Laternen auf Abend' },
    { t: '6:52', blick: [38, 106], tu: 'pruefen', dauer: 3, sag: 'Ruth, Laternen auf Abendbetrieb.', blase: 3 },
    { t: '6:55', welt: LAT('an') },
    // Bei Regen plaudert sie unter dem Schirm, Tilde steht in der Ladentür
    { t: '6:57', geh: [43, 101], taetigkeit: regen ? 'Plaudert mit Tilde (unter dem Schirm)' : 'Plaudert mit Tilde vor der Backstube', ...(regen ? { schirm: 'lila' } : {}) },
    { t: '7:02', blick: 'tilde', tu: 'reden', dauer: 5, sag: regen ? 'Lindengrün! Und im Trockenen. Ruth hat den Saal schon gestern gebucht.' : 'Lindengrün! Ich habe es kommen sehen.', blase: 3.5 },
    { t: '7:06', tu: 'lachen', dauer: 3 },
    { t: '7:09', tu: 'stehen', blick: 'tilde' },
    { t: '7:30', geh: [30, 105], taetigkeit: 'Liest im Sessel', ...(regen ? { schirm: null } : {}) },
    { t: '7:46', welt: { item: 'lindenhaus', zustand: 'licht' }, blick: 'W', tu: 'lesen', hoehe: 7, dauer: 43 },
    { t: '8:30', hoehe: 0, ...klo('lindenhaus', 2.5, 'Geht schlafen') },
    { t: '8:34.5', geh: [28, 104] },
    { t: '8:37', hoehe: 9, blick: 'S', tu: 'bettschlaf', taetigkeit: 'Schläft', welt: [{ item: 'bett-hanne', zustand: 'belegt' }, { item: 'lindenhaus', zustand: 'dunkel' }] },
    { t: '9:00', welt: LAT('aus') },
    ];
  },
};
