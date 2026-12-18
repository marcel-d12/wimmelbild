// Jorin bringt Miras Pilze in die Küche und geht dann zum Hackklotz.
export default {
  id: 'pilze-wegbringen',
  titel: 'Pilze in die Küche',
  beschreibung: 'Jorin trägt den Pilzkorb in die Hütte und stellt ihn neben den Herd.',
  still: true, // kein eigener Stern in der Zeitleiste
  zeit: ['3:16', '3:31'],
  ablauf: {
    jorin: [
      { t: '3:16', geh: [39, 39], taetigkeit: 'Bringt die Pilze in die Küche' },
      { t: '3:21', blick: [39, 38], tu: 'geben', dauer: 2 },
      { t: '3:22', traegt: null },
      { t: '3:23', geh: [43, 46], taetigkeit: 'Zum Hackklotz' },
    ],
  },
};
