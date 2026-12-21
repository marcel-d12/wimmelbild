// Krume, der Bäckerroboter der Genossenschaft Lindmoor.
// Orte: Ofen (41..42, 94) -> davor (41, 95) · Teigtisch -> davor (45, 95) · Ladeplatz (47, 95)
// Reparatur-Café: vor der Tür (54, 100) · Lindenhaus-Teeküche: davor (29, 109)
export default {
  id: 'krume',
  name: 'Krume',
  art: 'krume',
  aussehen: {},
  profil: {
    typ: 'Bäckerroboter (KI) der Genossenschaft Lindmoor',
    alter: '8 Jahre (Baujahr 2034)',
    charakter: ['gründlich', 'höflich bis zur Verlegenheit', 'liebt den Geruch von Roggen, obwohl sie nicht riechen kann', 'entschuldigt sich nach jedem Niesen', 'zählt Brötchen und Kinderwitze'],
    aussehen: 'Ein emaillierter Zylinder auf drei Allseitenrädern, zwei Greifarme aus lebensmittelechtem Silikon, ein Display als Gesicht. Darüber eine Staubschutzhaube aus Baumwolle (Lene sagt: Bäckermütze). Rote Schürze, von Tilde genäht. An der rechten Kopfseite der Mehlsensor, den alle „die Nase“ nennen.',
    taetigkeiten: ['knetet nachts den Vorteig', 'schießt Brote in den Holzbackofen ein', 'verkauft an der Theke', 'bringt abends übrig gebliebenes Brot in den Gemeinschaftskühlschrank', 'lädt in den Pausen auf dem Ladeplatz'],
    lore: 'Krume ist kein Mensch und tut auch nicht so. Sie gehört der Genossenschaft, ist an die Backstube verliehen und arbeitet 20 Stunden am Tag. Der Strom kommt vom Dach und aus dem Quartierspeicher. In einer Backstube fliegt Mehlstaub, und Mehlstaub in der Luft ist gefährlich (er kann sogar verpuffen). Darum misst ein optischer Staubsensor an Krumes Kopf ständig die Luft. Wenn sich die Linse mit Mehl zusetzt, bläst Krume sie mit einem Druckluftstoß frei. Das klingt wie ein Niesen und sieht aus wie ein Niesen, und seit 2036 sagt ganz Lindmoor: Krume hat Schnupfen. Im Lindmoor-Funk gibt es eine eigene Rubrik dafür („Krume niest“). Am Nachmittag setzt Yusuf ihr im Reparatur-Café einen Vorfilter ein, damit es seltener passiert. Ganz weg soll es nach Lenes Willen nie gehen.',
    gedanken: [
      { von: 0, bis: 60, text: 'Brot 41 von 212. Kruste: gut. Gertrud: zufrieden.' },
      { von: 60, bis: 86, text: 'Die Kundschaft lächelt. Ich lächle auch (Display, Muster 3).' },
      { von: 86, bis: 112, text: 'Sensor 3 meldet Sichtweite 40 Prozent … 20 … 5 … ha … ha …' },
      { von: 112, bis: 205, text: 'Ladezyklus. Ich zähle in Gedanken Brötchen. Es sind sehr viele.' },
      { von: 205, bis: 262, text: 'Reparatur bei Yusuf. Er sagt, Menschen sind beim Arzt nervöser als ich.' },
      { von: 262, bis: 340, text: 'Mit Vorfilter. Die Welt ist sehr klar heute.' },
      { von: 340, bis: 440, text: 'Was übrig bleibt, wird nicht weggeworfen. Regel 1 der Backstube.' },
      { von: 440, bis: 540, text: 'Ladezyklus. Akku 34 Prozent, Geduld 100 Prozent.' },
      { von: 262, bis: 340, wetter: 'regen', text: 'Kuchen unter der Haube, ich unter keiner. Meine Dichtungen sind IP54. Ich vertraue ihnen.' },
      { von: 0, bis: 86, wetter: 'regen', text: 'Luftfeuchte 94 Prozent. Der Teig geht schneller. Gertrud weiß es schon.' },
      { von: 0, bis: 86, wetter: 'nebel', text: 'Nebel draußen, Mehlnebel drinnen. Nur einer davon ist meine Schuld.' },
      { von: 262, bis: 340, wetter: 'wind', text: 'Streusel bei Wind: Teller abdecken. Regel 7 der Backstube.' },
      { von: 540, bis: 600, text: 'Vorteig: 18 Kilo Roggen, 12 Liter Wasser, 1 Gertrud.' },
    ],
  },
  tempo: 1.2,
  start: { pos: [41, 95], tu: 'einschiessen', blick: 'N', taetigkeit: 'Schiebt Brote in den Holzbackofen' },
  tagesablauf: [
    { t: '0:26', sag: 'Roggen eingeschossen. Noch 171 Brote.', blase: 3.5 },
    { t: '0:40', geh: [45, 95], taetigkeit: 'Knetet Brötchenteig' },
    { t: '0:45', blick: 'N', tu: 'kneten', dauer: 14 },
    { t: '0:59', geh: [41, 95], taetigkeit: 'Verkauft an der Theke' },
    // 1:00 – 1:14: Begegnung „Brötchen für den Weg“
    { t: '1:15', blick: 'S', tu: 'stehen' },
    // 1:26 – 1:52: Begegnung „Krume niest“
    { t: '1:54', geh: [47, 95], taetigkeit: 'Lädt auf dem Ladeplatz' },
    { t: '2:01', blick: 'SW', tu: 'laden' },
    { t: '3:00', sag: 'Reparatur: in einer Stunde. Streuselkuchen: um halb drei.', blase: 3.5 },
    { t: '3:18', geh: [54, 100], taetigkeit: 'Fährt zum Reparatur-Café' },
    // 3:30 – 4:22: Begegnung „Krume beim Reparatur-Café“
    { t: '4:22', geh: [41, 95], taetigkeit: 'Holt den Streuselkuchen aus dem Ofen' },
    { t: '4:40', blick: 'N', tu: 'einschiessen', dauer: 8 },
    { t: '4:48', blick: 'S', tu: 'stehen', traegt: 'brotkorb' },
    // 5:00 – 5:22: (in der Begegnung „Dorfrat“) bringt den Kuchen unter die Linde
    { t: '5:24', blick: 'S', tu: 'stehen', traegt: null },
    { t: '5:30', geh: [45, 95], taetigkeit: 'Räumt den Teigtisch auf' },
    { t: '5:36', blick: 'N', tu: 'pruefen', dauer: 70 },
    { t: '6:46', traegt: 'brotkorb', geh: [29, 109], taetigkeit: 'Bringt übriges Brot in den Gemeinschaftskühlschrank' },
    { t: '7:10', blick: [29, 108], tu: 'geben', dauer: 3 },
    { t: '7:13', traegt: null, sag: 'Neun Brote, vier Brötchen. Nichts wird weggeworfen.', blase: 4 },
    { t: '7:18', geh: [47, 95], taetigkeit: 'Lädt auf dem Ladeplatz' },
    { t: '7:44', blick: 'SW', tu: 'laden' },
    // Nachtschicht
    { t: '9:02', geh: [45, 95], taetigkeit: 'Knetet den Vorteig (Nachtschicht)' },
    { t: '9:06', blick: 'N', tu: 'kneten', dauer: 40 },
    { t: '9:48', geh: [41, 95], taetigkeit: 'Schiebt Brote in den Holzbackofen' },
    { t: '9:52', blick: 'N', tu: 'einschiessen' },
  ],
};
