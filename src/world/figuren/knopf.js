export default {
  id: 'knopf', name: 'Knopf', art: 'hase', aussehen: {},
  profil: {
    typ: 'Feldhase', alter: '2 Jahre',
    charakter: ['nervös', 'gefräßig', 'hält das Hochbeet für ein Buffet'],
    aussehen: 'Sandbraun, ein Ohr immer halb geknickt.',
    taetigkeiten: ['hoppelt durch den Garten', 'klaut Bohnen', 'versteckt sich vor Funke'],
    lore: 'Knopf und Jorin führen einen stillen Krieg um das Hochbeet. Jorin hat zwei Reihen Bohnen extra für Knopf gepflanzt. Knopf frisst trotzdem die anderen.',
    gedanken: [{ von: 0, bis: 600, text: 'Bohne. Bohne. Fuchs? Nein. Bohne.' }],
  },
  tempo: 1.8,
  start: { pos: [9, 10], versteckt: true },
  tagesablauf: [
    { t: '0:25', versteckt: false, tu: 'stehen', taetigkeit: 'Frühstück suchen' },
    { t: '0:50', geh: [7, 12] },
    { t: '1:30', geh: [10, 10] },
    { t: '2:10', geh: [7, 14], taetigkeit: 'Bohnen klauen' },
    { t: '3:20', geh: [8, 12] },
    { t: '4:25', geh: [10, 9], taetigkeit: 'Versteckt sich vor Funke' },
    { t: '5:15', geh: [7, 14], taetigkeit: 'Bohnen klauen (zweiter Gang)' },
    { t: '6:30', geh: [9, 10], taetigkeit: 'Ab ins Versteck' },
    { t: '6:36', versteckt: true },
  ],
};
