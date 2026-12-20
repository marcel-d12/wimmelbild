// Die Häuser von Lindmoor (neu): Lage, Grundriss, Farben, Dach und eine Beschreibung.
// W = Wand, F = Fenster, d = Zimmertür, T = Haustür, . = Boden. Erste Zeile und erste Spalte sind die
// Rückwände (bleiben hoch, wenn man hineinschaut), alle anderen Wände werden dann niedrig.
// Der Betrachter schaut von +x/+y (rechts unten): Häuser nördlich einer Straße zeigen ihre Fassade,
// Häuser südlich davon ihren Garten. art: 'glas' baut ein Gewächshaus.
//
// räume: benannte Bereiche im Haus [x0, y0, x1, y1] (relativ), für Einrichtung und Tagesabläufe.

export const HAEUSER = [
  // ------------------------------------------------ Nördlich der Kirchgasse (am Waldrand)
  {
    id: 'gutbrack', pos: [3, 80], groesse: [14, 9], farbe: '#e8dcc4', akzent: '#2e4a3a',
    name: 'Gut Brack mit Genossenschaftsbüro',
    beschreibung: 'Das größte Haus in Lindmoor, seit 1872 im Besitz der Bracks. Links wohnen Gerold Brack und seine Tochter Wanda, rechts ist das Büro der Forstgenossenschaft Lindmoorer Forst eG. Hier wird entschieden, wer Holz, Roboter und Land bekommt. Gerolds Büro hat als einziges Fenster im Dorf Vorhänge.',
    dach: { deckung: 'schiefer', giebel: '#e8dcc4', solar: [7.6, 13.4], schornstein: [2.2, 1.2], moos: [[.6, 8.2], [5.2, 8.6]] },
    lichtInnen: [[3, 2, 40], [7, 2, 24], [11, 2, 40], [4, 6, 50], [10.5, 6, 50]],
    plan: [
      'WWWWWWWWWWWWWW',
      'W....W..W....F',
      'F....W..W....W',
      'W....W..W....F',
      'WWdWWWdWWWdWWW',
      'F......W.....W',
      'W......d.....F',
      'F......W.....W',
      'WWWTWWWWWWTWWW',
    ],
    raeume: { gerold: [1, 1, 4, 3], bad: [6, 1, 7, 3], wanda: [9, 1, 12, 3], stube: [1, 5, 6, 7], buero: [8, 5, 12, 7] },
  },
  {
    id: 'kapelle', pos: [19, 80], groesse: [6, 7], farbe: '#f2ece0', akzent: '#6a3a2a',
    name: 'Friedhofskapelle St. Nikolai',
    beschreibung: 'Eine kleine Kapelle von 1784, das älteste Gebäude von Lindmoor. Gottesdienst ist einmal im Monat, ein Pfarrer aus Moorbach kommt mit dem Pendel. Sonst sitzt hier, wer seine Ruhe will. Am Sonntag nach der Abstimmung ist hier eine Taufe angemeldet, aber das weiß noch niemand.',
    dach: { deckung: 'schiefer', giebel: '#f2ece0', moos: [[.4, 6.4], [4.6, 6.8]] },
    lichtInnen: [[3, 3.5, 40]],
    plan: ['WWWWWW', 'F....F', 'W....W', 'F....F', 'W....W', 'F....F', 'WWTWWW'],
  },
  {
    id: 'hollmann', pos: [32, 80], groesse: [8, 8], farbe: '#d8c0d8', akzent: '#5a3a6a',
    name: 'Haus Hollmann mit Rosengarten',
    beschreibung: 'Hier wohnt Gitte Hollmann, pensionierte Kommissarin aus Jena, seit 2038. Vom Schreibtisch am Ostfenster sieht sie die halbe Dorfstraße. Im Garten stehen 41 Rosen, jede mit Namensschild. Eine heißt „Akte 17“.',
    dach: { deckung: 'ziegel', farbe: '#8a3a3a', giebel: '#d8c0d8', solar: [.5, 4.2], schornstein: [6.2, 1.2] },
    lichtInnen: [[2, 2, 40], [5.5, 3.5, 50], [2.5, 5.5, 40]],
    plan: ['WWWWWWWW', 'W...W..F', 'F...d..F', 'W...W..W', 'WWdWW..F', 'W......F', 'F......W', 'WWWTWWWW'],
    raeume: { schlafen: [1, 1, 3, 3], arbeit: [5, 1, 6, 4], wohnen: [1, 5, 6, 6] },
  },

  // ------------------------------------------------ Am Lindenplatz
  {
    id: 'backstube', pos: [22, 94], groesse: [9, 8], farbe: '#f0c070', akzent: '#c43f3a', licht: 'licht',
    name: 'Backstube „Krume & Korn“',
    beschreibung: 'Die Dorfbäckerei, seit 1911 am Lindenplatz. Tilde Brack backt hier mit Krume, dem Bäckerroboter der Genossenschaft. Hinten die Backstube mit dem Holzofen, vorn der Laden, rechts Tildes Kammer, damit sie um vier Uhr nicht weit hat.',
    dach: { deckung: 'ziegel', farbe: '#b4483a', giebel: '#f0c070', solar: [.6, 5.6], schornstein: [1.2, 1.1], nester: [2.5, 6.5, 8.2], schild: '#c43f3a' },
    lichtInnen: [[3, 2, 50], [6, 2, 40], [2.5, 5.5, 40], [6.5, 5.5, 30]],
    plan: ['WWWWWWWWW', 'W.......W', 'F.......F', 'W.......W', 'WWdWWWWdW', 'W....W..F', 'F....W..W', 'WWTWFWWFW'],
    raeume: { backstube: [1, 1, 7, 3], laden: [1, 5, 4, 6], kammer: [6, 5, 7, 6] },
  },
  {
    id: 'cafe', pos: [31, 93], groesse: [9, 9], farbe: '#8fd0c8', akzent: '#e2762e',
    name: 'Reparatur-Café „Zweites Leben“',
    beschreibung: 'Früher die Sparkasse, seit 2032 Werkstatt und Café. Yusuf Demir repariert hier Toaster, Radios, Lastenräder und manchmal Krume. Hinten, mit eigener Tür zur Dorfstraße, wohnt Finn Albers zur Miete und arbeitet an drei Bildschirmen. Das Haus gehört der Genossenschaft.',
    dach: { deckung: 'schiefer', giebel: '#8fd0c8', solar: [.6, 5.2], schornstein: [6, 1.2], moos: [[.3, 7.4], [7.4, 7.9]], schild: '#e2762e', dachfenster: [5.6] },
    lichtInnen: [[2, 2, 36], [6, 2, 40], [2, 6, 44], [6, 6, 50]],
    plan: ['WWWWWWWWW', 'W...W...F', 'F...d...W', 'W...W...T', 'WWWWWWWWW', 'W...W...F', 'F...d...W', 'W...W...F', 'WWFWWTWFW'],
    raeume: { finnSchlafen: [1, 1, 3, 3], finnArbeit: [5, 1, 7, 3], werkstatt: [1, 5, 3, 7], cafe: [5, 5, 7, 7] },
  },
  {
    id: 'lindenhaus', pos: [7, 100], groesse: [13, 14], farbe: '#e8a0a8', akzent: '#3f8f5a',
    name: 'Lindenhaus mit Dorfschule',
    beschreibung: 'Das alte Rathaus, seit 2033 Gemeinschaftshaus. Vorn der Saal für den Dorfrat, in dem am Sonntag abgestimmt wird. Links das Klassenzimmer der Dorfschule (sieben Kinder, eine Lehrerin aus Moorbach, zwei Lern-KIs), hinten die Bibliothek der Dinge und die Wohnung der Hausmeisterin Hanne Voss.',
    dach: { deckung: 'gruen', giebel: '#e8a0a8', schornstein: [10.2, 1.2], dachfenster: [2, 6, 9.5] },
    lichtInnen: [[2.5, 2.5, 40], [8.5, 2.5, 50], [3, 9, 56], [9, 9, 70]],
    plan: [
      'WWWWWWWWWWWWW',
      'W....W......F',
      'F....W......W',
      'W....d......F',
      'W....W......W',
      'WWWWWWWWdWWWW',
      'W....W......W',
      'F....W......F',
      'W....d......T',
      'F....W......W',
      'W....W......F',
      'F....W......W',
      'W....W......F',
      'WWWFWWWFWWFWW',
    ],
    raeume: { hanne: [1, 1, 4, 4], bibliothek: [6, 1, 11, 4], schule: [1, 6, 4, 12], saal: [6, 6, 11, 12] },
  },

  // ------------------------------------------------ Am Anger (Seitenstraße im Nordosten)
  {
    id: 'mira', pos: [49, 86], groesse: [7, 7], farbe: '#b8d870', akzent: '#7448a8',
    name: 'Miras Haus',
    beschreibung: 'Das nördlichste Haus der Dorfstraße, so nah am Wald wie möglich. Drinnen riecht es nach Steinpilz. Tobi wohnt die halbe Woche hier, die andere Hälfte bei seinem Vater Ruben am anderen Ende des Dorfs.',
    dach: { deckung: 'ziegel', farbe: '#7a4a34', giebel: '#b8d870', solar: [.5, 4.5], schornstein: [5.2, 1] },
    lichtInnen: [[2, 2, 36], [5, 2, 36], [3.5, 4.5, 50]],
    plan: ['WWWWWWW', 'W..W..F', 'F..W..W', 'WdWWWdW', 'W.....F', 'F.....W', 'WWWTWWW'],
    raeume: { schlafen: [1, 1, 2, 2], tobi: [4, 1, 5, 2], wohnen: [1, 4, 5, 5] },
  },
  {
    id: 'kalle', pos: [58, 88], groesse: [7, 7], farbe: '#c8c0b0', akzent: '#3a4a5a',
    name: 'Kalles Haus',
    beschreibung: 'Kalle Strunk wohnt hier allein, seit Wiebke 2036 ausgezogen ist. Das Haus hat als einziges in Lindmoor keine Sprachsteuerung. Die Klingel ist eine Glocke an einer Schnur.',
    dach: { deckung: 'ziegel', farbe: '#6a5a4a', giebel: '#c8c0b0', schornstein: [1.2, 1.2] },
    lichtInnen: [[2, 2, 36], [5, 2, 30], [3.5, 4.5, 50]],
    plan: ['WWWWWWW', 'W..W..F', 'F..W..W', 'WdWWWdW', 'F.....W', 'W.....F', 'WWTWWWW'],
    raeume: { schlafen: [1, 1, 2, 2], kammer: [4, 1, 5, 2], wohnen: [1, 4, 5, 5] },
  },
  {
    id: 'wiebke', pos: [67, 87], groesse: [7, 7], farbe: '#f0b8a0', akzent: '#2f7d7d',
    name: 'Wiebkes Haus',
    beschreibung: 'Wiebke Stamer arbeitet nachts und schläft tagsüber. Die Fensterläden sind deshalb bis zum Nachmittag zu, und am Gartentor hängt ein Schild: „Tagschläferin. Klingeln nur bei Feuer.“',
    dach: { deckung: 'ziegel', farbe: '#a84a3a', giebel: '#f0b8a0', solar: [2.2, 6.4], schornstein: [5.4, 1.2] },
    lichtInnen: [[2, 2, 36], [5, 2, 30], [3.5, 4.5, 50]],
    plan: ['WWWWWWW', 'F..W..W', 'W..W..F', 'WdWWWdW', 'W.....F', 'F.....W', 'WWWWTWW'],
    raeume: { schlafen: [1, 1, 2, 2], buero: [4, 1, 5, 2], wohnen: [1, 4, 5, 5] },
  },
  {
    id: 'kiosk', pos: [49, 104], groesse: [6, 4], farbe: '#f2f0f5', akzent: '#c8383c',
    name: 'Kassenhaus der alten Tankstelle',
    beschreibung: 'Früher die Kasse, mit Kaugummi, Zeitungen und Scheibenwischern. Heute Warteraum für das Pendel, mit Kaffeeautomat, Leihschirmen und einem Regal „Zu verschenken“. Nachts ist es der einzige beleuchtete Raum an der Dorfstraße.',
    dach: { deckung: 'gruen', giebel: '#f2f0f5' },
    lichtInnen: [[3, 2, 40]],
    plan: ['WWWWWW', 'F....W', 'W....F', 'WFTWFW'],
  },
  {
    id: 'hainhaus', pos: [63, 105], groesse: [5, 5], farbe: '#a8c8d8', akzent: '#21909a', licht: 'licht',
    name: 'Hain-Haus',
    beschreibung: 'Ein Rechenhäuschen aus Lärchenholz. Darin steht Hain, die Dorf-KI von Lindmoor: zwei Serverschränke, ein Notstromspeicher und ein Stuhl für Ines, die Treuhänderin. Die Abwärme heizt das Gewächshaus nebenan, in dem im August Tomaten und im Januar Erdbeeren wachsen.',
    dach: { deckung: 'gruen', giebel: '#a8c8d8' },
    lichtInnen: [[2.5, 2.5, 40]],
    plan: ['WWTWW', 'W...F', 'F...W', 'W...F', 'WWWWW'],
  },
  {
    id: 'hain-glas', pos: [69, 105], groesse: [7, 5], art: 'glas',
    name: 'Gewächshaus am Hain-Haus',
    beschreibung: 'Wird mit der Abwärme von Hain geheizt. Die Kinder der Dorfschule haben ausgerechnet: Jede Frage, die jemand Hain stellt, macht eine Erdbeere ein bisschen süßer. Hain hat das nicht bestritten.',
    plan: ['WWWWWWW', 'W.....W', 'T.....W', 'W.....W', 'WWWWWWW'],
  },

  // ------------------------------------------------ Südlich der Lindenstraße, Westen
  {
    id: 'gasthaus', pos: [24, 125], groesse: [16, 12], farbe: '#f2e0a8', akzent: '#7a3a2a', licht: 'licht',
    name: 'Gasthaus „Zum Lindbach“',
    beschreibung: 'Seit 1890 Gasthaus, seit 2037 von Ruben Voss geführt, finanziert mit einem Kredit von Gerold Brack. Vorn zur Lindenstraße die drei Gästezimmer, dahinter die Gaststube mit Tresen und Stammtisch, links die Küche. Durch die Hintertür geht es in den Biergarten am Lindbach. Mittagstisch für das halbe Dorf, abends Stammtisch.',
    dach: { deckung: 'ziegel', farbe: '#9a3a2a', giebel: '#f2e0a8', solar: [7, 15.4], schornstein: [2.2, 1.2], nester: [3, 9, 12.5], schild: '#7a3a2a', dachfenster: [2.5, 5.5] },
    lichtInnen: [[2, 2, 30], [6, 2, 30], [10, 2, 30], [13.5, 2, 30], [2.5, 7.5, 50], [10, 7.5, 80]],
    plan: [
      'WWWTWWWWWWWWWWWW',
      'W...W...W...W..W',
      'F...W...W...W..F',
      'W...W...W...W..W',
      'WWdWWWdWWWdWWdWW',
      'W..............F',
      'WWWWdW.........W',
      'W....d.........F',
      'W....W.........W',
      'F....W.........F',
      'W....W.........W',
      'WWFWWWWFWWTWWFWW',
    ],
    raeume: { flur: [1, 1, 3, 3], zimmer1: [5, 1, 7, 3], zimmer2: [9, 1, 11, 3], zimmer3: [13, 1, 14, 3], gang: [1, 5, 5, 5], kueche: [1, 7, 4, 10], gaststube: [6, 5, 14, 10] },
  },
  {
    id: 'gesundheit', pos: [13, 126], groesse: [9, 8], farbe: '#f2f0f5', akzent: '#3f8f3e',
    name: 'Gesundheitsstation Lindmoor',
    beschreibung: 'Die Praxis von Dr. Selma Haug, Dorfärztin. Wartezimmer, Sprechzimmer, Behandlungsraum, ein kleines Labor und der Aktenschrank, der als einziger im Dorf ein echtes Schloss hat. Die Diagnose-Toiletten des Dorfs melden hierher, aber nur, wenn jemand zustimmt.',
    dach: { deckung: 'ziegel', farbe: '#7a7d8c', giebel: '#f2f0f5', solar: [.6, 8.2] },
    lichtInnen: [[2, 2, 40], [6, 2, 40], [2, 5.5, 30], [6, 5.5, 40]],
    plan: ['WWTWWWWWW', 'W...W...F', 'F...d...W', 'W...W...F', 'WWdWWWWdW', 'W...W...W', 'F...W...F', 'WWWWWWWWW'],
    raeume: { warten: [1, 1, 3, 3], sprech: [5, 1, 7, 3], labor: [1, 5, 3, 6], behandlung: [5, 5, 7, 6] },
  },
  {
    id: 'voss', pos: [3, 126], groesse: [8, 7], farbe: '#e8c88a', akzent: '#2f5fb3',
    name: 'Haus Voss',
    beschreibung: 'Ruben Voss wohnt hier mit seinem Sohn Tobi, wenn Tobi nicht gerade bei seiner Mutter Mira am anderen Ende der Dorfstraße ist. Im Flur hängt ein Foto von 2028: Ruben, Mira und ein Baby. Ruben sieht darauf sehr glücklich aus und ein bisschen erschrocken.',
    dach: { deckung: 'ziegel', farbe: '#b4483a', giebel: '#e8c88a', solar: [.6, 4.6], schornstein: [6.2, 1.2] },
    lichtInnen: [[2, 2, 40], [5.5, 2, 30], [4.5, 5, 30]],
    plan: ['WWTWWWWW', 'W...W..F', 'F...d..W', 'W...W..F', 'WWWdWWWW', 'W......W', 'WWWWFWWW'],
    raeume: { wohnen: [1, 1, 3, 3], tobi: [5, 1, 6, 3], ruben: [1, 5, 6, 5] },
  },
  {
    id: 'okafor', pos: [3, 136], groesse: [8, 7], farbe: '#a8c8f0', akzent: '#e0a128',
    name: 'Haus Okafor',
    beschreibung: 'Hier wohnen Ines Okafor, die Energiewartin des Dorfs und Treuhänderin von Hain, und ihre Tochter Lene. Am Gartentor hängt ein Schild: „Strom: 6,2 kWp. Hühner: zu viele. Klingeln: Lene macht auf.“',
    dach: { deckung: 'ziegel', farbe: '#c86a3a', giebel: '#a8c8f0', solar: [.5, 7.3], schornstein: [1.2, 1.2] },
    lichtInnen: [[1.5, 2, 30], [5, 2, 40], [4.5, 5, 30]],
    plan: ['WWWWWTWW', 'W..W...F', 'F..d...W', 'W..W...W', 'WWWWWdWW', 'W......F', 'WWWFWWWW'],
    raeume: { ines: [1, 1, 2, 3], wohnen: [4, 1, 6, 3], lene: [1, 5, 6, 5] },
  },

  // ------------------------------------------------ Südlich der Lindenstraße, Osten
  {
    id: 'bernd', pos: [49, 125], groesse: [7, 7], farbe: '#f2e0b8', akzent: '#2f5fb3',
    name: 'Bernds Häuschen',
    beschreibung: 'Bernd Kowalczyk, 79, wohnt hier seit 1989, seit 2040 mit seinem Enkel Jonte. Das Haus war das erste in Lindmoor mit Solardach (2009, „damals haben alle gelacht“). Vom Gartentor aus sieht Bernd die Wetterstation auf der Wiese, und er schaut jeden Morgen um halb sieben nach.',
    dach: { deckung: 'schiefer', giebel: '#f2e0b8', solar: [.6, 6.3], schornstein: [5.3, 1.2], moos: [[.4, 6.9], [3.2, 7.1], [6.5, 6.6]] },
    lichtInnen: [[3.5, 2, 50], [1.5, 4.5, 30], [4.5, 4.5, 30]],
    plan: ['WWTWWWW', 'W.....F', 'F.....W', 'WdWWWdW', 'W..W..F', 'F..W..W', 'WWWWWWW'],
    raeume: { stube: [1, 1, 5, 2], bernd: [1, 4, 2, 5], jonte: [4, 4, 5, 5] },
  },
  {
    id: 'sander', pos: [59, 125], groesse: [9, 8], farbe: '#d8e8b0', akzent: '#a3263f',
    name: 'Haus Sander (Gärtnerei)',
    beschreibung: 'Imke und Pit Sander wohnen hier seit 2040 zur Miete, bei der Genossenschaft. Vorn die Wohnküche, hinten links das Schlafzimmer mit einer Wiege, die Pit selbst gebaut hat, rechts Pits Arbeitszimmer. Er arbeitet von hier für ABBE, die Stadt-KI von Jena, und betreut nebenbei Hain.',
    dach: { deckung: 'ziegel', farbe: '#a84a3a', giebel: '#d8e8b0', solar: [.6, 8.4], schornstein: [1.2, 1.2] },
    lichtInnen: [[4.5, 1.5, 50], [2, 5, 30], [6, 5, 40]],
    plan: ['WWWTWWWWW', 'W.......F', 'F.......W', 'WWdWWWdWW', 'W...W...F', 'F...W...W', 'W...W...F', 'WWWWWWWWW'],
    raeume: { wohnen: [1, 1, 7, 2], schlafen: [1, 4, 3, 6], pit: [5, 4, 7, 6] },
  },
  {
    id: 'sander-glas', pos: [69, 125], groesse: [9, 6], art: 'glas',
    name: 'Gewächshaus der Gärtnerei Sander',
    beschreibung: 'Tomaten, Paprika, Gurken, Basilikum und eine Bananenstaude, die Imke „das Experiment“ nennt. Die Bewässerung steuert Hain, das Pflücken macht Imke, im achten Monat schwanger, im Sitzen.',
    plan: ['WWWWWWWWW', 'W.......W', 'W.......W', 'T.......W', 'W.......W', 'WWWWWWWWW'],
  },
  {
    id: 'hofladen', pos: [59, 135], groesse: [6, 4], farbe: '#e8c070', akzent: '#3f8f3e',
    name: 'Hofladen Sander',
    beschreibung: 'Gemüse, Eier, Honig und Imkes Chutneys. Hier zahlt man nicht über die Fürsprecher, sondern in eine Holzkasse. Imke sagt, das sei ein Experiment über Vertrauen. Es fehlt nie Geld. Manchmal ist zu viel drin.',
    dach: { deckung: 'gruen', giebel: '#e8c070', schild: '#3f8f3e' },
    lichtInnen: [[3, 2, 40]],
    plan: ['WWTWWW', 'F....F', 'W....W', 'WFWWFW'],
  },
];

export const HAUS = Object.fromEntries(HAEUSER.map(h => [h.id, h]));
// Kachel relativ zum Haus -> absolute Kachel
export const im = (id, x, y) => [HAUS[id].pos[0] + x, HAUS[id].pos[1] + y];
export const imHaus = (x, y) => HAEUSER.find(h => x >= h.pos[0] && y >= h.pos[1] && x < h.pos[0] + h.groesse[0] && y < h.pos[1] + h.groesse[1]) || null;
