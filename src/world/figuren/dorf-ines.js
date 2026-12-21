import { vorlage } from '../../catalog/figuren.js';
import { ratPlatz, ratImSaal } from '../begegnungen/dorf-dorfrat.js';
import { klo } from './bedarf.js';

// Ines Okafor, Energiewartin von Lindmoor und Gärtnerin, Mutter von Lene.
// Orte: Bett (27, 115) · Küche (29..31, 119) -> davor (30, 118) · Stuhl (27, 119) am Tisch (28, 119)
// Gemüsestand (38..39, 113): Verkäuferin steht dahinter auf (39, 112) · Garten: (40, 119)
// Quartierspeicher (54..55, 108) -> davor (54, 109) · Haustür (32, 118), davor (33, 118)
export default {
  id: 'ines',
  name: 'Ines Okafor',
  art: 'mensch',
  aussehen: vorlage('gaertner', {
    koerper: 'schmal', haut: 'dunkel',
    haar: { stil: 'zoepfe', farbe: 'schwarz' }, bart: 'keiner',
    oberteil: { stil: 'hemd', farbe: 'gelb' }, hose: { stil: 'latzhose', farbe: 'gruen' },
    kopf: { stil: 'stirnband', farbe: 'tuerkis' }, schuhe: 'braun',
    extras: ['ohrring', 'tasche:orange'],
  }),
  profil: {
    typ: 'Energiewartin und Gärtnerin',
    alter: 39,
    charakter: ['schnell', 'praktisch', 'neckt gern', 'rechnet im Kopf in Kilowattstunden', 'kann Zucchini nicht mehr sehen'],
    aussehen: 'Schwarze Zöpfe unter einem türkisen Stirnband, gelbes Hemd, grüne Latzhose mit Erde an den Knien, orange Werkzeugtasche.',
    taetigkeiten: ['wartet Quartierspeicher, Windräder und Solardächer', 'leitet den Gemeinschaftsgarten', 'führt den Gemüsestand auf dem Dorfmarkt', 'bringt Jonte bei, wie ein Speicher atmet'],
    lore: 'Ines ist 2035 mit Lene aus Hamburg nach Lindmoor gezogen, als die Genossenschaft eine Energiewartin suchte. Lindmoor erzeugt im Jahr mehr Strom, als es braucht: Solardächer, drei Kleinwindräder und den Quartierspeicher aus alten Autoakkus. Den Rest bekommt Moorbach. Ines kennt jede Zelle des Speichers mit Nummer. Ihre persönliche KI heißt Volta und ist sehr direkt. Mira ist ihre beste Freundin, und Ines findet, dass Mira Jorin endlich zum Lindenfest einladen sollte. Sie sagt es ihr jeden Tag.',
    gedanken: [
      { von: 0, bis: 25, text: 'Zzz … Zelle 31 … zzz.' },
      { von: 25, bis: 52, text: 'Sonne ab halb acht. Heute wird der Speicher voll.' },
      { von: 52, bis: 78, text: 'Gießen mit Regenwasser. Die Zisterne piept, also ist noch genug da.' },
      { von: 78, bis: 150, text: 'Wenn Mira ihn heute nicht fragt, frag ich ihn. Mit dem Lastenrad. Persönlich.' },
      { von: 150, bis: 235, text: 'Zelle 31 ist zwei Grad wärmer. Das ist kein Drama, aber ein Hinweis.' },
      { von: 235, bis: 280, text: 'Jonte hat ein gutes Händchen. Und null Geduld. Wie ich mit siebzehn.' },
      { von: 280, bis: 340, text: 'Lindengrün. Ich hab für Weiß gestimmt. Fledermäuse sehen Helles besser.' },
      { von: 340, bis: 400, text: 'Tomaten. Schon wieder Tomaten. Ich liebe diesen Garten.' },
      { von: 400, bis: 500, text: 'Heute 412 kWh Sonne. Lindmoor hat 31 Prozent mehr erzeugt als gebraucht.' },
      { von: 25, bis: 78, wetter: 'regen', text: 'Kein Gießen heute. Der Himmel übernimmt, ab 8:28, sagt Volta.' },
      { von: 400, bis: 500, wetter: 'regen', text: 'Wenig Sonne, viel Wind, volle Zisternen. Auch eine Bilanz.' },
      { von: 25, bis: 78, wetter: 'nebel', text: 'Tau auf jedem Blatt. Gießen kann ich mir sparen.' },
      { von: 150, bis: 235, wetter: 'wind', text: 'Sieben Beaufort. Die Kleinwindräder singen. Ich hör mal nach, ob richtig.' },
      { von: 500, bis: 600, text: 'Zzz … Kilowattstunden … zzz.' },
    ],
  },
  ki: { name: 'Volta' },
  tempo: 1.5,
  start: { pos: [27, 115], hoehe: 9, tu: 'bettschlaf', blick: 'S', taetigkeit: 'Schläft' },
  kleider: { regen: { kopf: { stil: 'kapuze', farbe: 'tuerkis' }, oberteil: { stil: 'jacke', farbe: 'orange', farbe2: 'senf' } } },
  // Regen: Zisterne prüfen statt gießen, Cape, Abend zu Hause. Nebel: kein Gießen. Wind: Windräder auf dem Windbuckel.
  tagesablauf: (ctx) => {
    const { wetter } = ctx;
    const regen = wetter.id === 'regen', nebel = wetter.id === 'nebel', wind = wetter.id === 'wind';
    const saal = ratImSaal(ctx);
    return [
    { t: '0:25', hoehe: 0, geh: [28, 116], taetigkeit: 'Steht auf', welt: [{ item: 'bett-ines', zustand: 'leer' }, { item: 'okafor', zustand: 'licht' }] },
    { t: '0:27', blick: 'S', tu: 'strecken', dauer: 3 },
    { t: '0:30', ki: regen ? `Guten Morgen, Ines. Speicher 81 Prozent. ${wetter.vorhersage()}. Wenig Sonne, aber Wind. Zelle 31 ist etwas warm.`
      : nebel ? `Guten Morgen, Ines. Speicher 81 Prozent. ${wetter.vorhersage()}. Zelle 31 ist etwas warm.`
      : wind ? 'Guten Morgen, Ines. Speicher 81 Prozent, Westwind sechs bis sieben. Die Kleinwindräder laufen am Limit. Zelle 31 ist etwas warm.'
      : 'Guten Morgen, Ines. Speicher 81 Prozent, Sonne ab halb acht. Zelle 31 ist etwas warm.', blase: regen ? 6.5 : 5 },
    { t: '0:32.5', ...klo('okafor', 3) },
    { t: '0:36', geh: [30, 118], taetigkeit: 'Macht Frühstück' },
    { t: '0:40', blick: [30, 119], tu: 'kochen', dauer: 6 },
    ...(regen ? [
      // Gießen fällt aus: Sie prüft die Gartenzisterne, die gleich vollläuft
      { t: '0:47', geh: [37, 118], taetigkeit: 'Prüft die Gartenzisterne (Gießen fällt aus)', kleid: 'regen', welt: { item: 'okafor', zustand: 'dunkel' } },
      { t: '1:00', blick: [37, 119], tu: 'pruefen', dauer: 12, sag: 'Gießen fällt aus. Ab 8:28 gießt der Himmel.', blase: 3.5 },
    ] : nebel ? [
      { t: '0:47', geh: [40, 119], taetigkeit: 'Schaut nach dem Garten (Gießen fällt aus, alles ist taunass)', welt: { item: 'okafor', zustand: 'dunkel' } },
      { t: '1:00', blick: [40, 120], tu: 'beruehren', dauer: 6, denk: 'Tau auf jedem Blatt. Der Nebel gießt mit.', blase: 4 },
      { t: '1:06', tu: 'stehen', blick: 'O' },
    ] : [
      { t: '0:47', geh: [40, 119], taetigkeit: 'Gießt den Gemeinschaftsgarten', welt: { item: 'okafor', zustand: 'dunkel' } },
      { t: '1:00', blick: [40, 120], tu: 'giessen', dauer: 12 },
    ]),
    { t: '1:13', geh: [39, 112], taetigkeit: 'Gemüsestand auf dem Dorfmarkt' },
    // 1:20 – 1:44: Begegnung „Markt“ (Mira)
    { t: '1:45', blick: 'SW', tu: 'stehen', taetigkeit: 'Verkauft Gemüse' },
    { t: '1:58', tu: 'winken', dauer: 2, sag: 'Jonte! Fahr vorsichtig, die Bremse ist neu!', blase: 3.5 },
    { t: '2:10', tu: 'reden', dauer: 4, sag: regen ? 'Zwei Salat gegen ein Glas Honig? Abgemacht. Der Salat ist frisch gewaschen.' : 'Zwei Salat gegen ein Glas Honig? Abgemacht.', blase: 3.5 },
    ...(wind ? [
      // Windtag: Die Kleinwindräder laufen am Limit, Ines hört sie ab
      { t: '2:30', geh: [20, 99], taetigkeit: 'Prüft die Kleinwindräder auf dem Windbuckel' },
      { t: '2:50', blick: [19, 97], tu: 'pruefen', dauer: 18 },
      { t: '2:53', ki: 'Windrad zwei: 410 Umdrehungen pro Minute, Lager ruhig. Ertrag heute dreimal so hoch wie gestern.', blase: 5 },
      { t: '2:59', sag: 'Hört sich gesund an. Laut, aber gesund.', blase: 3.5 },
    ] : [
      { t: '2:30', geh: [54, 109], taetigkeit: 'Wartet den Quartierspeicher', ...(regen ? { kleid: null } : {}) },
      { t: '2:45', blick: [54, 108], tu: 'pruefen', dauer: 26 },
      { t: '2:52', ki: 'Zelle 31: 2,1 Grad über dem Durchschnitt. Kontakt prüfen?', blase: 4 },
      { t: '2:57', sag: 'Machen wir nachher mit Jonte. Er soll das lernen.', blase: 3.5 },
    ]),
    ...(wind ? [] : [{ t: '3:11.5', ...klo('platz', 2.5) }]),
    { t: wind ? '3:12' : '3:19', geh: [27, 119], taetigkeit: 'Mittagessen zu Hause' },
    { t: wind ? '3:37' : '3:43', blick: 'O', tu: 'essen', hoehe: 7, dauer: wind ? 13 : 7.5 },
    { t: '3:51', hoehe: 0, geh: [54, 109], taetigkeit: 'Repariert mit Jonte Zelle 31' },
    { t: '4:13', blick: [54, 108], tu: 'pruefen', dauer: saal ? 7 : 13 },
    { t: '4:16', sag: 'Siehst du? Grüner Belag am Kontakt. Reinigen, nicht schütteln.', blase: 4 },
    { t: saal ? '4:21' : '4:27', geh: ratPlatz(ctx, 'ines'), taetigkeit: saal ? 'Zum Dorfrat im Lindenhaus (Cape)' : 'Zum Dorfrat unter der Linde', ...(saal ? { kleid: 'regen' } : {}) },
    { t: '4:39', blick: saal ? 'N' : 'SO', tu: 'sitzen', hoehe: 7, ...(saal ? { kleid: null } : {}) },
    // 4:40 – 5:40: Begegnung „Der Dorfrat tagt unter der Linde“
    { t: '5:41', hoehe: 0, geh: [46, 119], taetigkeit: 'Erntet Tomaten im Garten' },
    { t: saal ? '5:56' : '5:52', blick: [46, 120], tu: 'sammeln', dauer: saal ? 26 : 30 },
    { t: '6:22', traegt: 'gemuese', geh: [30, 118], taetigkeit: 'Kocht Abendessen' },
    { t: '6:38', blick: [30, 119], traegt: null, tu: 'kochen', dauer: 16, welt: { item: 'okafor', zustand: 'licht' } },
    ...(regen ? [
      // Lene macht bei Regen am Küchentisch Hausaufgaben, Ines muss sie nicht abholen
      { t: '6:55', blick: [27, 119], tu: 'stehen', taetigkeit: 'Schaut Lene bei den Hausaufgaben zu' },
      { t: '7:08', blick: [27, 119], tu: 'reden', dauer: 3, sag: 'Lene! Zähneputzen!', blase: 3 },
    ] : [
      { t: '6:55', geh: [42, 109], taetigkeit: 'Holt Lene unter der Linde ab' },
      { t: '7:08', blick: [41, 108], tu: 'reden', dauer: 3, sag: 'Lene! Zähneputzen!', blase: 3 },
    ]),
    { t: '7:15', tu: 'lachen', dauer: 2, sag: 'Drei. Und keine Verhandlung.', blase: 3 },
    { t: '7:20', geh: [27, 119], taetigkeit: 'Macht die Energiebilanz des Tages' },
    { t: '7:34', blick: 'O', tu: 'lesen', hoehe: 7, dauer: 46 },
    { t: '8:00', ki: regen ? 'Heute: 61 kWh Sonne, 240 kWh Wind. Knapp genug, der Speicher hat ausgeglichen. 19 Liter Regen auf den Quadratmeter.'
      : nebel ? 'Heute: 330 kWh Sonne, der Morgen fehlte. 96 kWh Wind. 18 Prozent mehr erzeugt als gebraucht.'
      : wind ? 'Heute: 380 kWh Sonne, 690 kWh Wind. Rekord für September. Moorbach bedankt sich.'
      : 'Heute: 412 kWh Sonne, 96 kWh Wind. 31 Prozent mehr erzeugt als gebraucht. Der Rest ging nach Moorbach.', blase: 6 },
    { t: '8:21', hoehe: 0, ...klo('okafor', 2.5, 'Geht schlafen') },
    { t: '8:26.5', geh: [27, 115] },
    { t: '8:28.5', hoehe: 9, blick: 'S', tu: 'doomscrollen', taetigkeit: 'Schaut noch einmal auf den Speicher', welt: { item: 'bett-ines', zustand: 'belegt' } },
    { t: '8:40', tu: 'bettschlaf', taetigkeit: 'Schläft', welt: { item: 'okafor', zustand: 'dunkel' } },
    ];
  },
};
