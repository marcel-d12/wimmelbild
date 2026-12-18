import { vorlage } from '../../catalog/figuren.js';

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
      { von: 520, bis: 600, text: 'Zzz … Schaltplan … zzz.' },
    ],
  },
  ki: { name: 'Ampere' },
  tempo: 1.5,
  start: { pos: [57, 93], hoehe: 9, tu: 'bettschlaf', blick: 'S', taetigkeit: 'Schläft' },
  tagesablauf: [
    { t: '0:40', hoehe: 0, geh: [56, 94], taetigkeit: 'Steht auf', welt: [{ item: 'bett-yusuf', zustand: 'leer' }, { item: 'cafe', zustand: 'licht' }] },
    { t: '0:42', blick: 'S', tu: 'strecken', dauer: 3 },
    { t: '0:45', ki: 'Guten Morgen, Yusuf. Offen: Lastenrad 2 (Bremse). Fertig zum Abholen: Bernds Radio, Hannes Wasserkocher.', blase: 5.5 },
    { t: '0:51', geh: [55, 96], taetigkeit: 'Frühstück im eigenen Café' },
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
    { t: '4:23', geh: [45, 105], taetigkeit: 'Zum Dorfrat unter der Linde' },
    { t: '4:36', blick: 'SW', tu: 'sitzen', hoehe: 7 },
    // 4:40 – 5:40: Begegnung „Der Dorfrat tagt unter der Linde“
    { t: '5:41', hoehe: 0, geh: [52, 94], taetigkeit: 'Zeigt Jonte, wie man eine Akkuzelle misst' },
    { t: '5:56', blick: 'N', tu: 'schrauben', dauer: 44 },
    { t: '6:08', sag: 'Erst messen, dann schrauben. Nie andersrum, Jonte.', blase: 4 },
    { t: '6:30', sag: 'Gut gemacht. Morgen löten wir.', blase: 3 },
    { t: '6:44', geh: [45, 105], taetigkeit: 'Abends unter der Linde' },
    { t: '6:57', blick: 'SW', tu: 'sitzen', hoehe: 7 },
    { t: '7:18', tu: 'sitzlachen', hoehe: 7, dauer: 4 },
    { t: '7:22', tu: 'sitzen', hoehe: 7 },
    { t: '7:40', hoehe: 0, geh: [55, 96], taetigkeit: 'Liest im Café', welt: { t: '7:52', item: 'cafe', zustand: 'licht' } },
    { t: '7:53', blick: 'O', tu: 'lesen', hoehe: 7, dauer: 38 },
    { t: '8:32', hoehe: 0, geh: [57, 93], taetigkeit: 'Geht schlafen' },
    { t: '8:38', hoehe: 9, blick: 'S', tu: 'bettschlaf', taetigkeit: 'Schläft', welt: [{ item: 'bett-yusuf', zustand: 'belegt' }, { item: 'cafe', zustand: 'dunkel' }] },
  ],
};
