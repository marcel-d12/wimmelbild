// Begegnung: Mira verliert auf dem Südweg einen Apfel, Pieps holt ihn sich.
// Ein Beispiel dafür, wie Tiere mit Dingen und Menschen zusammenspielen:
// Der Apfel ist ein Item mit den Zuständen 'weg' und 'da'.
export default {
  id: 'apfel',
  titel: 'Der verlorene Apfel',
  beschreibung: 'Mira hat wie immer zu viel in der Tasche. Auf dem Südweg fällt ihr ein Apfel heraus. Sie merkt nichts. Pieps merkt alles.',
  zeit: ['3:16', '4:21'],
  ablauf: {
    mira: [
      { t: '3:19', denk: 'Wieder nicht gefragt.', blase: 3, welt: { item: 'apfel', zustand: 'da' } },
      { t: '3:20', geh: [58, 60], taetigkeit: 'Geht zur Pilzlichtung' },
      { t: '3:36', blick: [58, 59], tu: 'hocken', dauer: 3, taetigkeit: 'Wartet Pilzsensor 14' },
      { t: '3:39', tu: 'pruefen', dauer: 14, sag: 'Na, Sensor 14? Wieder eine Schnecke auf dem Ohr?', blase: 4.5 },
      { t: '3:53', traegt: 'pilzkorb', geh: [61, 61], taetigkeit: 'Sammelt Pilze' },
      { t: '3:56', tu: 'sammeln', dauer: 12 },
      { t: '4:08', geh: [60, 62] },
      { t: '4:10', tu: 'sammeln', dauer: 10 },
    ],
    pieps: [
      { t: '3:21', versteckt: false, tu: 'schnueffeln', dauer: 4, denk: 'ROT. RUND. MEINS.', blase: 3, taetigkeit: 'Hat etwas entdeckt' },
      { t: '3:25', geh: [41, 59], taetigkeit: 'Holt sich Miras Apfel' },
      { t: '3:27', blick: [41, 58], tu: 'schnueffeln', dauer: 4 },
      { t: '3:31', tu: 'fressen', dauer: 12, welt: { item: 'apfel', zustand: 'weg' } },
      { t: '3:43', geh: [43, 63], taetigkeit: 'Vergräbt den Apfelrest' },
      { t: '3:46', tu: 'schnueffeln', dauer: 8 },
      { t: '3:54', geh: [41, 61] },
      { t: '3:57', versteckt: true, taetigkeit: 'In der Eiche' },
    ],
  },
};
