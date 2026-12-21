// Suchspiel „Wo ist …?“: Aufträge wie in einem Wimmelbuch.
// Gefunden wird durch Anklicken in der Welt. Ein Auftrag ist reine Daten:
//
//   {
//     id: 'bertha',                       // eindeutig, wird im Fortschritt gespeichert
//     text: 'Bertha, die Biberin',        // was gesucht wird
//     hinweis: 'Sie baut ohne Genehmigung.', // optional: kleiner Satz unter dem Text
//     tipp: 'Am Teich im Westen …',       // optional: Hilfe in Worten (Gegend, Tageszeit), springt nicht hin
//     ziel: { ... },                      // was angeklickt werden muss (oder eine Liste von Möglichkeiten)
//     anzahl: 'alle' | 3,                 // optional: Mengenauftrag, zählt verschiedene Treffer
//   }
//
// Ziel (genau eins von item / typ / figur / figuren):
//   item: 'moosnest'          ein Item mit dieser id (siehe karte.js)
//   typ: 'pilzsensor'         jedes Item dieses Katalog-Typs
//   figur: 'funke'            eine Figur
//   figuren: ['mux', 'fips']  eine dieser Figuren (gut für Mengenaufträge)
// Bedingungen (alle optional, alle müssen stimmen):
//   zeit: ['5:03', '5:50']    nur in diesem Zeitfenster des Tages (auch Liste von Fenstern)
//   nacht: true               nur wenn es dunkel ist
//   taetigkeit: 'Bohnen'      Figur: Text der aktuellen Tätigkeit enthält das
//   anim: 'haengen'           Figur: aktuelle Animation
//   traegt: 'holz'            Figur: trägt gerade das
//   zustand: 'belegt'         Item: aktueller Zustand
//
// Ein Auftrag, dessen Ziel es in der Welt (noch) nicht gibt, wird einfach übersprungen.

export const SUCHAUFTRAEGE = [
  {
    id: 'bahn-halt',
    text: 'Die Holzlandbahn, wenn sie in Lindmoor Süd hält',
    hinweis: 'Fahrerlos, mit Moos auf dem Dach. Sie lädt, solange die Türen offen sind.',
    tipp: 'Ganz im Süden, hinter dem Lindbach und den Äckern. Die Abfahrtsanzeige am Bahnsteig sagt, wann die nächste kommt.',
    ziel: { figuren: ['bahn7-mitte', 'bahn4-mitte', 'bahn7-kopfw', 'bahn4-kopfw', 'bahn7-kopfo', 'bahn4-kopfo'], taetigkeit: 'Hält in Lindmoor Süd' },
  },
  {
    id: 'bahn-geist',
    text: 'Die Fahrt, die in keinem Fahrplan steht',
    hinweis: 'Kein Licht in den Fenstern. Kein Halt. Keine Anzeige.',
    tipp: 'Mitten in der Nacht, gegen drei Uhr, am Gleis im Süden. Sie fährt nach Westen, Richtung Jena.',
    ziel: { figuren: ['bahn7-mitte', 'bahn7-kopfw', 'bahn7-kopfo'], anim: 'leerfahrt' },
  },
  {
    id: 'bertha',
    text: 'Bertha, die Biberin',
    hinweis: 'Sie baut grundsätzlich ohne Genehmigung.',
    tipp: 'Am Teich im Westen. Sie schwimmt zwischen ihrer Burg am Westufer und der Birke am Ostufer hin und her, den ganzen Tag.',
    ziel: { figur: 'bertha' },
  },
  {
    id: 'knopf-beet',
    text: 'Knopf, wie er Bohnen klaut',
    hinweis: 'Zwei Reihen sind extra für ihn. Er frisst die anderen.',
    tipp: 'An den Hochbeeten links neben der Hütte. Knopf kommt alle paar Minuten vorbei, egal zu welcher Tageszeit.',
    ziel: { figur: 'knopf', taetigkeit: 'Bohnen' },
  },
  {
    id: 'wegweiser',
    text: 'Den Wegweiser mit dem Kreideherz',
    tipp: 'Auf dem Hof, wo der Weg nach Süden Richtung Lindmoor abgeht.',
    ziel: { item: 'wegweiser@41,48' },
  },
  {
    id: 'funke-brot',
    text: 'Funke, während er sich sein Brot holt',
    hinweis: 'Er tut so, als wäre das Zufall.',
    tipp: 'Am Feuerplatz auf dem Hof, während Jorin Mittagspause macht, am Nachmittag gegen 15 Uhr. An Regentagen sitzen beide unter dem Vordach der Hütte.',
    ziel: { figur: 'funke', zeit: ['5:03', '5:50'] },
  },
  {
    id: 'jorin-matte',
    text: 'Jorin in der Hängematte',
    hinweis: 'Offiziell „Waldbeobachtung“.',
    tipp: 'Am Ostufer des Teichs, am frühen Abend gegen 18 Uhr, nachdem Jorin nach den Bienen gesehen hat. Lange bleibt er nicht liegen. Nicht am Regentag (Tag 2): Dann ist die Hängematte nass und Jorin sitzt im Sessel am Ofen.',
    ziel: [{ figur: 'jorin', anim: 'haengen' }, { item: 'haengematte', zustand: 'belegt' }],
  },
  {
    id: 'moosnest',
    text: 'Das Ladenest von Moos',
    hinweis: 'Moos sagt „Dockingstation“. Jorin sagt „Körbchen“.',
    tipp: 'In der Hütte, in der Wohnküche rechts beim Ofen. Halte die Maus über die Hütte oder nimm mit „Dach“ das Dach ab. Tagsüber ist das Nest leer.',
    ziel: { item: 'moosnest' },
  },
  {
    id: 'bruno-holz',
    text: 'Bruno mit einer Ladung Holz',
    hinweis: 'Tragen ist das Beste.',
    tipp: 'Zwischen der Wechselparzelle im Osten und dem Holzstapel neben der Hütte, am späten Vormittag, gleich nachdem Jorin den Baum gefällt hat (etwa 11 bis 13 Uhr).',
    ziel: { figur: 'bruno', traegt: 'holz' },
  },
  {
    id: 'tau-sensor',
    text: 'Tau, das Kitz, am blinkenden Sensor',
    hinweis: 'Es blinkt. Warum blinkt es?',
    tipp: 'Auf der Rehwiese im Nordwesten, links oberhalb der Hütte, früh am Morgen, gegen 8 bis 9 Uhr (am Regentag nur bis 8:30, dann geht es mit Mama unter die Fichten). Tau ist kleiner als seine Mutter und gepunktet.',
    ziel: { figur: 'tau', zeit: ['1:20', '1:50'], taetigkeit: 'Pilzsensor' },
  },
  {
    id: 'graf',
    text: 'Graf Grau beim Fischen',
    hinweis: 'Er bewegt sich nur, wenn niemand hinsieht.',
    tipp: 'Am Südufer des Teichs. Er steht fast immer still und fischt, zu jeder Tageszeit.',
    ziel: { figur: 'graf', anim: 'fischen' },
  },
  {
    id: 'frischlinge',
    text: 'Beide Frischlinge von Borste',
    hinweis: 'Gestreift wie ein Stück Waldboden.',
    tipp: 'Bei der Suhle der Wildschweine im Nordosten, oben rechts im Wald. Sie laufen immer dicht hinter ihrer Mutter.',
    ziel: { figuren: ['mux', 'fips'] },
    anzahl: 'alle',
  },
  {
    id: 'uhla-nacht',
    text: 'Uhla, die Eule, bei Nacht',
    hinweis: 'Tagsüber schläft sie unsichtbar in der Eulen-Eiche.',
    tipp: 'Nachts über Hof, Teich und Hütte; zwischendurch sitzt sie auf dem Vogelhaus rechts neben der Hütte. Wach ist sie ab etwa 22 Uhr bis kurz vor dem Morgengrauen. Wenn es regnet, wartet sie in der Eiche, bis es aufhört.',
    ziel: { figur: 'uhla', nacht: true },
  },
  {
    id: 'knoten',
    text: 'Den Wurzelnetz-Messknoten 0417',
    hinweis: 'Er rechnet aus, wie es 4.000 Bäumen geht.',
    tipp: 'Tief im Wald östlich der Wechselparzelle, auf einer kleinen Lichtung. Achte auf ein rotes Licht an einem dünnen Mast.',
    ziel: { item: 'wurzelknoten' },
  },
  {
    id: 'mira',
    text: 'Mira Feldmoos, die Pilzsammlerin',
    hinweis: 'Ihr Umweg ist 1,7 Kilometer lang.',
    tipp: 'Nur vom späten Vormittag bis zum frühen Nachmittag im Bild: erst bei Jorin auf dem Hof, dann auf der Pilzlichtung im Südosten.',
    ziel: { figur: 'mira' },
  },
  {
    id: 'sensoren',
    text: 'Sechs Myzel-Sensoren',
    hinweis: 'Die Ohren des Wurzelnetzes. Es gibt neun, ein paar verstecken sich gut hinter Bäumen.',
    tipp: 'Sie stecken überall im Forst: an den Lichtungen, an der Suhle, an der Rehwiese, am Teich, an der Wechselparzelle. Nachts sieht man ihr Leuchten besser.',
    ziel: { typ: 'pilzsensor' },
    anzahl: 6,
  },
  // ---- Besucher: Abhol-Karawane und Wandererpaar ----
  {
    id: 'karawane',
    text: 'Die Abhol-Karawane beim Beladen',
    hinweis: 'Zwei Lastenroboter, sechs Beine, kein Laut.',
    tipp: 'Mitten in der Nacht, zwischen drei und fünf Uhr, auf Jorins Hof am Holzstapel. Sie kommen über den Südweg aus Lindmoor.',
    ziel: { figuren: ['kiepe', 'kraxe'], zeit: ['9:12', '9:50'] },
  },
  {
    id: 'wiebke-nacht',
    text: 'Wiebke mit der Stirnlampe',
    hinweis: 'Sie kennt Jorins Schnarchen, aber nicht Jorin.',
    tipp: 'Nachts: abends am Holzhof im Osten von Lindmoor, dann mit den Robotern auf dem Hof im Wald. Vor Sonnenaufgang holt sie sich bei Tilde ein Brot.',
    ziel: { figur: 'wiebke', nacht: true },
  },
  {
    id: 'holzhof',
    text: 'Den Holzhof der Genossenschaft',
    hinweis: 'Hierhin wandert der Holzstapel jede Nacht.',
    tipp: 'Am Ostrand von Lindmoor, am Ostweg. Ein offener Lärchenschuppen mit Solardach.',
    ziel: { item: 'holzhof' },
  },
  {
    id: 'yusuf-knie',
    text: 'Yusuf, wie er ein Roboterknie ölt',
    hinweis: 'Knie vier pfeift bei 3,2 Kilohertz.',
    tipp: 'Am Vormittag, kurz vor 11 Uhr, am Holzhof im Osten von Lindmoor.',
    ziel: { figur: 'yusuf', taetigkeit: 'Ölt' },
  },
  {
    id: 'paul-lotse',
    text: 'Paul, wie er seine KI nach dem Weg fragt',
    hinweis: 'Lotse hat 4,8 Sterne. Noch.',
    tipp: 'Paul ist nur tagsüber da: morgens am Holzhof im Osten von Lindmoor, dann am Waldrand, an der Rehwiese und am Wegweiser auf dem Hof.',
    ziel: { figur: 'paul', anim: 'handy' },
  },
  {
    id: 'eila-wanderer',
    text: 'Eila, wie sie zwei Wanderer mustert',
    hinweis: 'Kein Wolf. Weiter fressen.',
    tipp: 'Gegen 10 Uhr auf der Rehwiese im Nordwesten, nicht weit von der Hütte. Am Regentag steht sie unter den Fichten am Westrand der Wiese.',
    ziel: { figur: 'eila', taetigkeit: 'zwei Menschen' },
  },
  {
    id: 'sanne-karte',
    text: 'Sanne mit ihrer Papierkarte von 2019',
    hinweis: 'Mit Kaffeeflecken. Und Kompass.',
    tipp: 'Vormittags: erst am Holzhof, dann am Waldrand nördlich davon, gegen Mittag noch einmal am Wegweiser auf dem Hof.',
    ziel: { figur: 'sanne', anim: 'karte' },
  },
];
