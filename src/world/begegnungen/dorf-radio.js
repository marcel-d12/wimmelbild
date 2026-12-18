// Begegnung: Bernd holt im Reparatur-Café sein Radio ab.
// Café: Abholregal (52, 96), Yusuf (53, 95), Bernd (53, 96), Haustür (53, 98)
export default {
  id: 'dorf-radio',
  titel: 'Bernd holt sein Radio ab',
  beschreibung: 'Bernds Radio ist von 1987 und zum elften Mal repariert. Yusuf hat einen ausgetrockneten Kondensator getauscht. Bezahlt wird mit Eiern.',
  zeit: ['2:00', '2:26'],
  ablauf: {
    bernd: [
      { t: '2:00', geh: [53, 96], taetigkeit: 'Holt sein Radio im Reparatur-Café' },
      { t: '2:12', blick: 'yusuf', tu: 'reden', dauer: 3, sag: 'Na? Lebt es noch?', blase: 2.5 },
      { t: '2:20', tu: 'reichen', dauer: 2 },
      { t: '2:21', traegt: 'radio' },
      { t: '2:22', tu: 'nicken', dauer: 2, sag: 'Sechs Eier. Liegen am Stand.', blase: 3 },
      { t: '2:25', geh: [47, 102], taetigkeit: 'Zurück zum Eierstand' },
    ],
    yusuf: [
      { t: '2:02', geh: [53, 95], taetigkeit: 'Gibt Bernds Radio zurück' },
      { t: '2:05', blick: [52, 96], tu: 'sammeln', dauer: 3 },
      { t: '2:08', traegt: 'radio', blick: 'S', tu: 'stehen' },
      { t: '2:15', tu: 'reden', dauer: 4, sag: 'Elfte Reparatur. Ein Kondensator von 1987, ausgetrocknet. Jetzt hält es länger als wir.', blase: 5 },
      { t: '2:20', tu: 'geben', dauer: 2 },
      { t: '2:21', traegt: null },
      { t: '2:23', tu: 'lachen', dauer: 2 },
    ],
  },
};
