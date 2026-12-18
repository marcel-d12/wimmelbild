// Begegnung: Funke kommt zur Mittagspause und bekommt Brot.
export default {
  id: 'funke-brot',
  titel: 'Funke holt sich Brot',
  beschreibung: 'Jeden Mittag erscheint Funke „zufällig“ am Feuerplatz. Jorin teilt sein Brot. Beide tun so, als wäre das nichts Besonderes.',
  zeit: ['4:20', '5:05'],
  ablauf: {
    funke: [
      { t: '4:20', versteckt: false, geh: [9, 15], taetigkeit: 'Kommt „zufällig“ vorbei' },
      { t: '4:26', blick: 'SO', tu: 'sitzen' },
      { t: '4:36', tu: 'schnueffeln', dauer: 4 },
      { t: '4:40', blick: 'SO', tu: 'sitzen', denk: 'Brot ist kein Huhn. Aber Brot ist Brot.', blase: 4 },
      { t: '4:58', geh: [4, 21], taetigkeit: 'Zurück in den Bau' },
      { t: '5:04', versteckt: true, taetigkeit: 'Döst im Bau' },
    ],
    jorin: [
      { t: '4:28', sag: 'Na, Funke. Wieder rein zufällig hier?', blase: 4 },
      { t: '4:34', tu: 'reichen', dauer: 2, blick: [9, 15] },
      { t: '4:36', blick: [10, 16], tu: 'essen' },
      { t: '4:45', denk: 'Der Bengel wird jedes Jahr dreister. Gut so.', blase: 4 },
    ],
  },
};
