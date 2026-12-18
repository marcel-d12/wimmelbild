// Begegnung: Lene holt Hannes Wasserkocher im Reparatur-Café und bringt ihn zum Lindenhaus.
// Café: Lene (53, 96), Yusuf (53, 95) · Lindenhaus-Tür (35, 109): Hanne (36, 109), Lene (37, 109)
// Wichtig: steht in index.js VOR „Krume beim Reparatur-Café“, das ab 3:30 Yusufs Schritte übernimmt.
export default {
  id: 'dorf-wasserkocher',
  titel: 'Lene bringt den Wasserkocher',
  beschreibung: 'Lene ist die selbst ernannte Reparatur-Botin. Sie holt Hannes Wasserkocher im Reparatur-Café (neue Heizspirale statt neues Gerät) und bringt ihn zum Lindenhaus. Ohne Wasserkocher kein Tee für den Dorfrat.',
  zeit: ['3:18', '4:00'],
  ablauf: {
    lene: [
      { t: '3:21', blick: 'N', tu: 'reden', dauer: 3, sag: 'Ich bin die Reparatur-Botin. Für Hanne!', blase: 3 },
      { t: '3:25', tu: 'reichen', dauer: 2 },
      { t: '3:26', traegt: 'kocher', tu: 'stehen' },
      { t: '3:30', geh: [37, 109], taetigkeit: 'Bringt Hanne den Wasserkocher' },
      { t: '3:43', blick: 'hanne', tu: 'reden', dauer: 3, sag: 'Lieferung! Und Yusuf sagt: kein Essig mehr.', blase: 3.5 },
      { t: '3:47', tu: 'geben', dauer: 2 },
      { t: '3:48', traegt: null },
      { t: '3:54', tu: 'winken', dauer: 3, sag: 'Botenlohn: ein Apfel. Morgen!', blase: 3 },
    ],
    yusuf: [
      { t: '3:18', geh: [53, 95], taetigkeit: 'Gibt Hannes Wasserkocher mit' },
      { t: '3:21', blick: [52, 96], tu: 'sammeln', dauer: 2 },
      { t: '3:23', traegt: 'kocher', blick: 'S', tu: 'geben', dauer: 2 },
      { t: '3:25', traegt: null, tu: 'reden', dauer: 3, sag: 'Neue Heizspirale. Sag Hanne: entkalken, nicht mit Essig kochen.', blase: 4.5 },
    ],
    hanne: [
      { t: '3:33', hoehe: 0, geh: [36, 109], taetigkeit: 'Wartet auf den Wasserkocher' },
      { t: '3:37', blick: 'O', tu: 'stehen' },
      { t: '3:44', blick: [37, 109], tu: 'lachen', dauer: 2 },
      { t: '3:47', tu: 'reichen', dauer: 2 },
      { t: '3:48', traegt: 'kocher' },
      { t: '3:50', tu: 'reden', dauer: 3, sag: 'Danke, Lene. Jetzt gibt es Tee für den Dorfrat.', blase: 3.5 },
      { t: '3:56', tu: 'winken', dauer: 2 },
    ],
  },
};
