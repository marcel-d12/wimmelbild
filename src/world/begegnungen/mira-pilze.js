// Begegnung: Mira besucht Jorin, bringt Pilze, nimmt Feuerholz mit.
//
// So funktioniert eine Begegnung:
//  - zeit: [von, bis] ist das Zeitfenster. Für jede beteiligte Figur werden
//    die Schritte ihres normalen Tagesablaufs in diesem Fenster ersetzt.
//  - ablauf: pro Figur eine Liste von Schritten (gleiches Format wie im Tagesablauf).
//    Wie der Tagesablauf darf auch ablauf eine Funktion des Durchlaufs sein: (ctx) => ({ ... })
//  - Danach macht jede Figur mit ihrem eigenen Tagesablauf weiter.
// Damit lässt sich so etwas sagen wie: "Mira besucht bei T+2:36 den Holzfäller,
// tauscht Pilze gegen Holz und geht wieder" – und beide Figuren passen sich an.

export default {
  id: 'mira-pilze',
  titel: 'Mira bringt Pilze',
  beschreibung: 'Mira kommt aus Lindmoor, tauscht einen Korb Steinpilze gegen ein Bündel Feuerholz und traut sich wieder nicht, Jorin zum Lindenfest einzuladen.',
  zeit: ['2:34', '3:16'],
  // Am Regentag kommt Mira im Regencape, nimmt die Kapuze ab, als der Schauer vorbei ist, und schwärmt vom Regen.
  ablauf: ({ nr, wetter }) => { const regen = wetter.id === 'regen', nebel = wetter.id === 'nebel'; return {
    mira: [
      { t: '2:08', versteckt: false, geh: [41, 46], taetigkeit: 'Kommt mit Pilzen vorbei' },
      { t: '2:36', blick: 'jorin', tu: 'winken', dauer: 3, sag: regen ? 'Jorin! Nach so einem Regen! Rate mal, was am Pilzkreis wächst!' : 'Jorin! Rate mal, was am Pilzkreis wächst!', blase: 4, ...(regen ? { kleid: 'cape' } : {}) },
      { t: '2:39', blick: [40, 46] },
      { t: '2:44', tu: 'reden', dauer: 6, sag: regen ? 'Steinpilze UND eine Krause Glucke. Der Regen hat das Myzel geweckt.' : nebel ? 'Steinpilze UND eine Krause Glucke. Im Nebel hätte ich sie fast übersehen.' : 'Steinpilze UND eine Krause Glucke. Das Myzel ist dieses Jahr in Feierlaune.', blase: 5.5 },
      { t: '2:50', tu: 'geben', dauer: 2, traegt: null },
      { t: '2:54', traegt: 'buendel' },
      { t: '2:58', tu: 'reden', dauer: 4, sag: `Das Netz sagt, heute war Nummer ${nr} dran?`, blase: 4 },
      { t: '3:07', tu: 'lachen', dauer: 3, sag: 'Du und deine Bäume. Bis morgen, Holt!', blase: 4 },
      { t: '3:11', geh: [40, 57], taetigkeit: 'Weiter zur Pilzlichtung' },
    ],
    jorin: [
      { t: '2:35', geh: [40, 46], taetigkeit: 'Besuch von Mira' },
      { t: '2:39', blick: 'mira', tu: 'reden', dauer: 4, sag: 'Lass mich raten … Steinpilze?', blase: 3.5 },
      { t: '2:50', tu: 'geben', dauer: 2 },
      { t: '2:51', traegt: 'pilzkorb' },
      { t: '2:52', tu: 'reden', dauer: 2, sag: regen ? 'Pilzpfanne heute Abend. Nimm Holz mit, trocken, es lag unterm Dach.' : 'Pilzpfanne heute Abend. Nimm Holz mit, trocken vom letzten Jahr.', blase: 4.5 },
      { t: '3:02', tu: 'reden', dauer: 4, sag: `Ja. Und heute Nachmittag steht Nummer ${nr + 4} an ihrer Stelle.`, blase: 4.5 },
      { t: '3:11', blick: 'S', tu: 'winken', dauer: 3 },
    ],
  }; },
};
