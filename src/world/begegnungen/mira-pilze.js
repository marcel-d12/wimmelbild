// Begegnung: Mira besucht Jorin, bringt Pilze, nimmt Feuerholz mit.
//
// So funktioniert eine Begegnung:
//  - zeit: [von, bis] ist das Zeitfenster. Für jede beteiligte Figur werden
//    die Schritte ihres normalen Tagesablaufs in diesem Fenster ersetzt.
//  - ablauf: pro Figur eine Liste von Schritten (gleiches Format wie im Tagesablauf).
//  - Danach macht jede Figur mit ihrem eigenen Tagesablauf weiter.
// Damit lässt sich so etwas sagen wie: "Mira besucht bei T+1:58 den Holzfäller,
// tauscht Pilze gegen Holz und geht wieder" – und beide Figuren passen sich an.

export default {
  id: 'mira-pilze',
  titel: 'Mira bringt Pilze',
  beschreibung: 'Mira kommt vom Pilzkreis, tauscht einen Korb Steinpilze gegen ein Bündel Feuerholz und traut sich wieder nicht, Jorin zum Lindenfest einzuladen.',
  zeit: ['1:56', '2:50'],
  ablauf: {
    mira: [
      { t: '1:46', versteckt: false, geh: [16, 13], taetigkeit: 'Kommt mit Pilzen vorbei' },
      { t: '1:58', blick: 'jorin', tu: 'winken', dauer: 3, sag: 'Jorin! Rate mal, was am Pilzkreis wächst!', blase: 4 },
      { t: '2:01', blick: [15, 14] },
      { t: '2:06', tu: 'reden', dauer: 6, sag: 'Steinpilze UND eine Krause Glucke. Das Myzel ist dieses Jahr in Feierlaune.', blase: 5.5 },
      { t: '2:12', tu: 'geben', dauer: 2, traegt: null },
      { t: '2:16', traegt: 'buendel' },
      { t: '2:20', tu: 'reden', dauer: 4, sag: 'Das Netz sagt, die alte Fichte war heute dran?', blase: 4 },
      { t: '2:29', tu: 'lachen', dauer: 3, sag: 'Du und deine Bäume. Bis Freitag, Holt!', blase: 4 },
      { t: '2:30', denk: 'Wieder nicht gefragt.', blase: 3 },
      { t: '2:33', geh: [29, 16], taetigkeit: 'Zurück nach Lindmoor' },
      { t: '2:44', versteckt: true, traegt: 'pilzkorb', taetigkeit: 'Unterwegs am Pilzkreis' },
    ],
    jorin: [
      { t: '1:57', geh: [15, 14], taetigkeit: 'Besuch von Mira' },
      { t: '2:00', blick: 'mira', tu: 'reden', dauer: 4, sag: 'Lass mich raten … Steinpilze?', blase: 3.5 },
      { t: '2:12', tu: 'geben', dauer: 2 },
      { t: '2:13', traegt: 'pilzkorb' },
      { t: '2:14', tu: 'reden', dauer: 2, sag: 'Pilzpfanne heute Abend. Nimm Holz mit, trocken vom letzten Jahr.', blase: 4.5 },
      { t: '2:24', tu: 'reden', dauer: 4, sag: 'Ja. Morgen früh steht eine Weißtanne an ihrer Stelle.', blase: 4.5 },
      { t: '2:33', tu: 'winken', dauer: 3 },
      { t: '2:36', geh: [13, 13], taetigkeit: 'Bringt die Pilze in die Hütte' },
      { t: '2:39', versteckt: true },
      { t: '2:44', versteckt: false, traegt: null },
    ],
  },
};
