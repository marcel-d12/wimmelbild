// Die Tiere des Forsts. Wer ein eigenes `loop` hat, lebt in seinem eigenen Rhythmus
// (wie bei floor796): Diese Abläufe wiederholen sich unabhängig vom Tag der Menschen.

const reh = { charakter: ['scheu', 'aufmerksam', 'mögen Mundharmonika'], taetigkeiten: ['äsen morgens auf der Rehwiese', 'kommen abends zum Teich'] };

export const eila = {
  id: 'eila', name: 'Eila', art: 'reh', aussehen: {},
  profil: {
    ...reh, typ: 'Ricke (Reh), Mutter', alter: '6 Jahre',
    aussehen: 'Rotbraunes Sommerfell, ein heller Fleck am Hals, sehr große Ohren.',
    lore: 'Eila kennt den Wildwechsel länger als Jorin die Hütte. Seit die Wildbrücken über die alte Autobahn gebaut wurden, wandert ihre Familie bis zum Fluss. Abends kommt sie zum Teich, wenn Jorin spielt. Das Wurzelnetz meldet ihr Kommen immer drei Minuten vorher – Moos sagt Jorin dann Bescheid, damit er leiser spielt.',
    gedanken: [
      { von: 80, bis: 150, wetter: 'regen', text: 'Regen. Unter die Fichten. Das Kleine auch.' },
      { von: 0, bis: 150, wetter: 'nebel', text: 'Nebel. Nebel ist gut. Nebel versteckt.' },
      { von: 0, bis: 600, text: 'Ruhig. Wasser. Der Mann mit dem Pfeifding ist harmlos.' },
    ],
  },
  tempo: 1.3,
  start: { pos: [10, 34], versteckt: true, blick: 'O' },
  // Regen: Unterstand unter den Fichten am Wiesenrand. Nebel: wagt sich näher an die Hütte.
  tagesablauf: ({ wetter }) => [
    { t: '0:40', versteckt: false, geh: wetter.id === 'nebel' ? [25, 38] : [22, 35], taetigkeit: wetter.id === 'nebel' ? 'Äst im Nebel nah an der Hütte' : 'Äst auf der Rehwiese' },
    { t: wetter.id === 'nebel' ? '0:56' : '0:52', blick: 'SO', tu: 'grasen' },
    ...(wetter.id === 'regen' ? [
      { t: '1:32', geh: [15, 34], taetigkeit: 'Stellt sich unter den Fichten unter (Regen)' },
      { t: '1:42', blick: 'O', tu: 'stehen', denk: 'Regen. Unter die Fichten. Das Kleine auch.', blase: 3 },
      { t: '2:00', tu: 'grasen' },
    ] : [
      { t: '1:44', tu: 'stehen', blick: 'O', denk: wetter.id === 'nebel' ? 'Axt. Wo? Nebel verschluckt alles.' : 'Axt. Weit weg. Gut.', blase: 3 },
      { t: '1:50', tu: 'grasen' },
    ]),
    { t: '2:30', geh: [10, 34], taetigkeit: 'Zurück ins Dickicht' },
    { t: '2:42', versteckt: true },
    { t: '6:50', versteckt: false, geh: [22, 42], taetigkeit: 'Kommt zum Teich' },
    { t: '7:08', blick: 'S', tu: 'grasen', taetigkeit: 'Trinkt und äst am Ufer' },
    { t: '7:44', geh: [10, 34], taetigkeit: 'Zurück in den Wald' },
    { t: '8:02', versteckt: true },
  ],
};
export const tau = {
  id: 'tau', name: 'Tau', art: 'reh', aussehen: { kitz: true },
  profil: {
    ...reh, typ: 'Kitz (Reh)', alter: '3 Monate',
    aussehen: 'Klein, gepunktet, Beine viel zu lang für den Rest.',
    lore: 'Tau ist in diesem Frühjahr geboren, im Farn hinter dem Teich. Moos hat die Geburt als Erste bemerkt und dem Netz einen ganzen Tag lang keine anderen Nachrichten geschickt.',
    gedanken: [
      { von: 80, bis: 150, wetter: 'regen', text: 'Wasser von OBEN? Warum von oben?' },
      { von: 0, bis: 150, wetter: 'nebel', text: 'Wo ist die Wiese hin? Und Mama? Ah. Da.' },
      { von: 0, bis: 600, text: 'Was ist das? Und das? Und DAS?' },
    ],
  },
  tempo: 1.3,
  start: { pos: [10, 35], versteckt: true, blick: 'O' },
  tagesablauf: ({ wetter }) => [
    { t: '0:42', versteckt: false, geh: wetter.id === 'nebel' ? [26, 39] : [24, 36], taetigkeit: 'Folgt Mama auf die Wiese' },
    { t: wetter.id === 'nebel' ? '1:00' : '0:56', blick: 'SW', tu: 'grasen' },
    { t: '1:20', geh: [26, 37], taetigkeit: 'Beschnuppert den Pilzsensor' },
    { t: '1:23', blick: [27, 37], tu: 'grasen', denk: 'Es blinkt. Warum blinkt es?', blase: 3.5 },
    ...(wetter.id === 'regen' ? [
      { t: '1:33', geh: [15, 35], taetigkeit: 'Folgt Mama unter die Fichten (Regen)' },
      { t: '1:44', blick: 'O', tu: 'stehen', denk: 'Wasser von OBEN? Warum von oben?', blase: 3 },
      { t: '1:58', tu: 'grasen' },
    ] : [
      { t: '1:50', geh: [23, 36] },
      { t: '1:54', tu: 'grasen' },
    ]),
    { t: '2:31', geh: [10, 35] },
    { t: '2:44', versteckt: true },
    { t: '6:52', versteckt: false, geh: [23, 42], taetigkeit: 'Folgt Mama zum Teich' },
    { t: '7:10', blick: 'SO', tu: 'grasen' },
    { t: '7:45', geh: [10, 35] },
    { t: '8:03', versteckt: true },
  ],
};

export const knopf = {
  id: 'knopf', name: 'Knopf', art: 'hase', aussehen: {},
  loop: 140,
  profil: {
    typ: 'Feldhase', alter: '2 Jahre',
    charakter: ['nervös', 'gefräßig', 'hält das Hochbeet für ein Buffet'],
    aussehen: 'Sandbraun, ein Ohr immer halb geknickt.',
    taetigkeiten: ['hoppelt alle paar Minuten zum Hochbeet', 'klaut Bohnen', 'versteckt sich im Farn'],
    lore: 'Knopf und Jorin führen einen stillen Krieg um das Hochbeet. Jorin hat zwei Reihen Bohnen extra für Knopf gepflanzt. Knopf frisst trotzdem die anderen. Knopf lebt nach seiner eigenen Uhr: Alle 2 Minuten 20 beginnt seine Runde von vorn, egal was die Menschen tun.',
    gedanken: [{ von: 0, bis: 600, text: 'Bohne. Bohne. Fuchs? Nein. Bohne.' }],
  },
  tempo: 2,
  start: { pos: [30, 37], blick: 'SO', taetigkeit: 'Sichert im Farn' },
  tagesablauf: [
    { t: '0:12', geh: [32, 42], taetigkeit: 'Bohnen klauen' },
    { t: '0:17', blick: [32, 40], tu: 'sitzen' },
    { t: '0:48', geh: [29, 43], taetigkeit: 'Schreck! Ab durch die Mitte' },
    { t: '0:52', blick: 'O', tu: 'sitzen' },
    { t: '1:14', geh: [32, 42], taetigkeit: 'Bohnen klauen (zweiter Gang)' },
    { t: '1:18', blick: [32, 40], tu: 'sitzen' },
    { t: '1:52', geh: [30, 37], taetigkeit: 'Sichert im Farn' },
    { t: '1:57', blick: 'SO', tu: 'sitzen' },
  ],
};

export const pieps = {
  id: 'pieps', name: 'Pieps', art: 'hoernchen', aussehen: {},
  profil: {
    typ: 'Eichhörnchen', alter: '3 Jahre',
    charakter: ['flink', 'vergesslich', 'sammelt alles, was rund ist'],
    aussehen: 'Fuchsrot mit buschigem Schwanz und Pinselohren. Die linke Backe ist fast immer voll.',
    taetigkeiten: ['wohnt in der alten Eiche am Südweg', 'hebt auf, was Wanderer verlieren', 'vergräbt Vorräte und findet sie nie wieder'],
    lore: 'Die Forstleute sagen, die Hälfte aller jungen Eichen im Forst habe Pieps gepflanzt: vergraben und vergessen. Das Wurzelnetz führt Pieps deshalb offiziell als „freie Mitarbeiterin, Abteilung Aufforstung“. Was Mira auf dem Südweg aus der Tasche fällt, gehört nach altem Brauch Pieps.',
    gedanken: [
      { von: 0, bis: 195, text: 'Nuss, Nuss, Eichel, Nuss. Wo war die Eichel?' },
      { von: 195, bis: 250, text: 'ROT. RUND. MEINS.' },
      { von: 250, bis: 600, text: 'Apfel versteckt. Irgendwo. Ganz sicher.' },
    ],
  },
  tempo: 2.6,
  start: { pos: [41, 61], versteckt: true, blick: 'W', taetigkeit: 'In der Eiche' },
  tagesablauf: [
    { t: '0:50', versteckt: false, tu: 'schnueffeln', dauer: 8, taetigkeit: 'Morgenkontrolle der Vorräte' },
    { t: '0:58', geh: [43, 63] },
    { t: '1:01', tu: 'fressen', dauer: 10 },
    { t: '1:11', geh: [41, 61] },
    { t: '1:14', versteckt: true, taetigkeit: 'In der Eiche' },
    // 3:16 – 4:20: Begegnung „Der verlorene Apfel“
    { t: '6:00', versteckt: false, geh: [43, 63], taetigkeit: 'Sucht eine vergrabene Eichel' },
    { t: '6:03', tu: 'schnueffeln', dauer: 14, denk: 'Hier? Nein. Hier? Nein.', blase: 3 },
    { t: '6:17', geh: [41, 61] },
    { t: '6:20', versteckt: true, taetigkeit: 'In der Eiche' },
  ],
};

const sau = {
  charakter: ['gesellig', 'neugierig', 'gräbt gern um'],
  taetigkeiten: ['wühlen in der Suhle', 'lockern den Waldboden', 'ziehen nachts bis zur Wildbrücke'],
};
export const borste = {
  id: 'borste', name: 'Borste', art: 'wildschwein', aussehen: {},
  loop: 230,
  profil: {
    ...sau, typ: 'Wildschwein (Bache)', alter: '7 Jahre',
    aussehen: 'Dunkles, struppiges Fell, eine graue Schnauze und sehr kluge kleine Augen.',
    lore: 'Früher galten Wildschweine als Plage. Heute bezahlt die Genossenschaft sie in Eicheln: Wo Borste wühlt, keimen im Jahr darauf dreimal so viele Bäume. Die Suhle im Nordosten ist im Kataster des Wurzelnetzes als „Arbeitsplatz, Abteilung Bodenlockerung“ eingetragen.',
    gedanken: [{ von: 0, bis: 600, text: 'Wurzel. Wurm. Wurzel. Kinder zählen: eins, zwei. Gut.' }],
  },
  tempo: 1.2,
  start: { pos: [62, 24], blick: 'SW', taetigkeit: 'Wühlt in der Suhle' },
  tagesablauf: [
    { t: '0:00', tu: 'wuehlen' },
    { t: '0:40', geh: [64, 26], taetigkeit: 'Wühlt in der Suhle' },
    { t: '0:44', tu: 'wuehlen' },
    { t: '1:20', geh: [58, 30], taetigkeit: 'Zieht zum Pilzsensor' },
    { t: '1:37', tu: 'schnueffeln', dauer: 14, denk: 'Riecht nach Mensch. Und nach Pilz. Mehr nach Pilz.', blase: 4 },
    { t: '1:52', geh: [60, 23] },
    { t: '2:08', tu: 'wuehlen' },
    { t: '3:20', geh: [62, 24] },
    { t: '3:24', blick: 'SW', tu: 'wuehlen' },
  ],
};
const frischling = (id, name, versatz, text) => ({
  id, name, art: 'wildschwein', aussehen: { frischling: true },
  loop: 230,
  profil: {
    ...sau, typ: 'Frischling (Wildschwein)', alter: '4 Monate',
    aussehen: 'Hellbraun mit Längsstreifen, wie ein kleines Stück Waldboden auf vier Beinen.',
    lore: 'Einer von zwei Frischlingen aus Borstes Wurf. Folgt der Mutter überallhin, meistens mit etwas Verspätung.',
    gedanken: [{ von: 0, bis: 600, text }],
  },
  tempo: 1.6,
  start: { pos: [62 + versatz[0], 24 + versatz[1]], blick: 'SW', taetigkeit: 'Folgt Mama' },
  tagesablauf: [{ t: '0:00', folge: 'borste', versatz, taetigkeit: 'Folgt Mama' }],
});
export const mux = frischling('mux', 'Mux', [1, 1], 'Mama hat was. Ich will auch was.');
export const fips = frischling('fips', 'Fips', [-1, 1], 'Matsch! Matsch! Matsch!');

export const uhla = {
  id: 'uhla', name: 'Uhla', art: 'eule', aussehen: {},
  profil: {
    typ: 'Waldohreule', alter: '9 Jahre',
    charakter: ['lautlos', 'geduldig', 'hält Drohnen für sehr langsame, sehr dumme Vögel'],
    aussehen: 'Rindenbraunes Gefieder, orange Augen, zwei Federohren, die nichts hören und trotzdem alles mitkriegen.',
    taetigkeiten: ['schläft tagsüber in der Eulen-Eiche', 'jagt nachts über dem Hof', 'erschreckt Moos'],
    lore: 'Seit nachts im ganzen Land die Straßenlaternen nur noch leuchten, wenn jemand kommt, ist es im Forst wieder richtig dunkel. Für Uhla ist das die beste Nachricht des Jahrhunderts. Sie dreht jede Nacht dieselbe Runde über Hütte, Hof und Teich.',
    gedanken: [
      { von: 470, bis: 532, wetter: 'regen', text: 'Nasse Federn sind laute Federn. Ich warte, bis es aufhört.' },
      { von: 0, bis: 30, text: 'Genug gejagt. Die Sonne kommt.' },
      { von: 30, bis: 470, text: '(schläft in der Eulen-Eiche)' },
      { von: 470, bis: 545, text: 'Das blinkende Ding auf dem Dach zittert wieder. Gut.' },
      { von: 545, bis: 600, text: 'Zwei große Käfer mit Lichtern. Sie tragen Holz. Die Frau mit dem Stirnlicht ist leise. Ich mag sie.' },
    ],
  },
  tempo: 3.2,
  start: { pos: [45, 41], hoehe: 36, tu: 'sitzen', blick: 'W', taetigkeit: 'Sitzt auf dem Vogelhaus' },
  // Bei Regen (bis 1:26 Uhr) bleibt Uhla in der Eiche und fliegt eine kurze Runde danach
  tagesablauf: ({ wetter }) => wetter.regnet('8:10') ? [
    { t: '0:06', geh: [26, 28], flieg: true, hoehe: 150, taetigkeit: 'Fliegt heim zur Eulen-Eiche' },
    { t: '0:14', tu: 'schlafen', versteckt: true, taetigkeit: 'Schläft in der Eulen-Eiche' },
    { t: '7:55', versteckt: false, tu: 'sitzen', taetigkeit: 'Wartet in der Eulen-Eiche, bis der Regen aufhört' },
    { t: '8:52', geh: [22, 44], flieg: true, hoehe: 90, taetigkeit: 'Nachtrunde nach dem Regen' },
    { t: '8:59', geh: [43, 36], flieg: true, hoehe: 100, taetigkeit: 'Kreist über der Hütte' },
    { t: '9:08', geh: [45, 41], flieg: true, hoehe: 36, taetigkeit: 'Sitzt auf dem Vogelhaus' },
    { t: '9:12', blick: 'W', tu: 'sitzen' },
    // 9:05 – 9:58: Die Abhol-Karawane lädt unter dem Vogelhaus (begegnungen/karawane.js)
    { t: '9:17', blick: [47, 43] },
    { t: '9:27', denk: 'Große Käfer tragen Bäume weg. Zu groß zum Fressen.', blase: 4 },
    { t: '9:48', denk: 'Das blinkende Ding fliegt weg. Gut.', blase: 3 },
    { t: '9:54', blick: 'W' },
  ] : [
    { t: '0:06', geh: [26, 28], flieg: true, hoehe: 150, taetigkeit: 'Fliegt heim zur Eulen-Eiche' },
    { t: '0:14', tu: 'schlafen', versteckt: true, taetigkeit: 'Schläft in der Eulen-Eiche' },
    { t: '7:55', versteckt: false, tu: 'sitzen', taetigkeit: 'Wacht auf' },
    { t: '8:10', geh: [22, 44], flieg: true, hoehe: 90, taetigkeit: 'Nachtrunde über dem Teich' },
    { t: '8:17', geh: [36, 52], flieg: true, hoehe: 70 },
    { t: '8:24', geh: [52, 42], flieg: true, hoehe: 110, taetigkeit: 'Nachtrunde über der Wechselparzelle' },
    { t: '8:31', geh: [43, 36], flieg: true, hoehe: 100, taetigkeit: 'Kreist über der Hütte' },
    { t: '8:36', geh: [38, 40], flieg: true, hoehe: 95 },
    { t: '8:40', geh: [45, 41], flieg: true, hoehe: 36, taetigkeit: 'Sitzt auf dem Vogelhaus' },
    { t: '8:45', blick: 'W', tu: 'sitzen' },
    // 9:05 – 9:58: Die Abhol-Karawane lädt unter dem Vogelhaus (begegnungen/karawane.js)
    { t: '9:17', blick: [47, 43] },
    { t: '9:27', denk: 'Große Käfer tragen Bäume weg. Zu groß zum Fressen.', blase: 4 },
    { t: '9:48', denk: 'Das blinkende Ding fliegt weg. Gut.', blase: 3 },
    { t: '9:54', blick: 'W' },
  ],
};

export const graf = {
  id: 'graf', name: 'Graf Grau', art: 'reiher', aussehen: {},
  loop: 170,
  profil: {
    typ: 'Graureiher', alter: '11 Jahre',
    charakter: ['würdevoll', 'unbeweglich', 'nachtragend'],
    aussehen: 'Grau, lang und dünn wie ein Regenschirm. Ein schwarzer Federstrich über dem Auge.',
    taetigkeiten: ['steht am Südufer', 'fischt', 'ignoriert den Fuchs'],
    lore: 'Seit der Teich dank der Biber das ganze Jahr Wasser führt, sind die Rotfedern zurück, und mit ihnen der Graf. Die Kinder aus Lindmoor behaupten, er bewege sich nur, wenn niemand hinsieht. Sein Tag dauert knapp drei Minuten, dann fängt er von vorn an.',
    gedanken: [{ von: 0, bis: 600, text: 'Fisch. … … … Fisch.' }],
  },
  tempo: .7,
  start: { pos: [20, 56], blick: 'N', taetigkeit: 'Steht am Südufer' },
  tagesablauf: [
    { t: '0:00', blick: 'N', tu: 'fischen', taetigkeit: 'Fischt am Südufer' },
    { t: '1:00', geh: [24, 56], taetigkeit: 'Schreitet das Ufer ab' },
    { t: '1:08', blick: 'N', tu: 'fischen' },
    { t: '2:20', geh: [20, 56] },
    { t: '2:28', blick: 'N', tu: 'stehen' },
  ],
};

export const bertha = {
  id: 'bertha', name: 'Bertha', art: 'biber', aussehen: {},
  loop: 200,
  profil: {
    typ: 'Biber, Wasserbaumeisterin', alter: '5 Jahre',
    charakter: ['fleißig', 'stur', 'baut grundsätzlich ohne Genehmigung'],
    aussehen: 'Dunkelbraun und rund, mit orangefarbenen Schneidezähnen und einer Kelle als Schwanz.',
    taetigkeiten: ['schwimmt zwischen Burg und Ostufer', 'nagt an der Uferbirke', 'hält den Teich voll'],
    lore: 'Als die Sommer trockener wurden, hat Lindmoor nicht mehr Brunnen gebohrt, sondern Biber eingeladen. Berthas Damm hält den Teich auch im August voll. Im Haushalt der Gemeinde steht sie als „Wasserwirtschaft, eine Stelle, bezahlt in Weidenzweigen“.',
    gedanken: [{ von: 0, bis: 600, text: 'Der Ast da. Der muss da weg. Der muss da hin.' }],
  },
  tempo: 1.1,
  start: { pos: [15, 46], blick: 'O', taetigkeit: 'Vor der Burg' },
  tagesablauf: [
    { t: '0:00', tu: 'schwimmen', blick: 'O' },
    { t: '0:10', geh: [25, 46], flieg: true, als: 'schwimmen', taetigkeit: 'Schwimmt zum Ostufer' },
    { t: '0:20', geh: [26, 44], flieg: true, taetigkeit: 'Nagt an der Uferbirke' },
    { t: '0:24', blick: [26, 42], tu: 'nagen' },
    { t: '1:30', geh: [25, 46], flieg: true, traegt: 'ast' },
    { t: '1:34', geh: [15, 46], flieg: true, als: 'schwimmen', taetigkeit: 'Bringt einen Ast zur Burg' },
    { t: '1:44', blick: [14, 45], tu: 'nagen', dauer: 30, traegt: null, taetigkeit: 'Flickt die Burg' },
    { t: '2:14', tu: 'schwimmen', blick: 'O', taetigkeit: 'Dreht eine Runde' },
  ],
};
