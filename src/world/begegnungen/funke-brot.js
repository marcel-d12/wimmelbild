// Begegnung: Funke kommt zur Mittagspause und bekommt Brot.
export default {
  id: 'funke-brot',
  titel: 'Funke holt sich Brot',
  beschreibung: 'Jeden Mittag erscheint Funke „zufällig“ am Feuerplatz. Jorin teilt sein Brot. Beide tun so, als wäre das nichts Besonderes.',
  zeit: ['5:03', '5:50'],
  ablauf: {
    funke: [
      { t: '5:03', versteckt: false, geh: [35, 46], taetigkeit: 'Kommt „zufällig“ vorbei' },
      { t: '5:12', blick: 'O', tu: 'sitzen' },
      { t: '5:21', tu: 'schnueffeln', dauer: 4 },
      { t: '5:25', blick: 'O', tu: 'sitzen', denk: 'Brot ist kein Huhn. Aber Brot ist Brot.', blase: 4 },
      { t: '5:40', geh: [25, 60], taetigkeit: 'Zurück in den Bau' },
      { t: '5:49', versteckt: true, taetigkeit: 'Döst im Bau' },
    ],
    jorin: [
      { t: '5:13', sag: 'Na, Funke. Wieder rein zufällig hier?', blase: 4 },
      { t: '5:19', tu: 'reichen', dauer: 2, blick: [35, 46] },
      { t: '5:21', blick: [36, 47], tu: 'essen' },
      { t: '5:30', denk: 'Der Bengel wird jedes Jahr dreister. Gut so.', blase: 4 },
    ],
  },
};
