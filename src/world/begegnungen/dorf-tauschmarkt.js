// Begegnung: Mira tauscht am Gemüsestand Pilze gegen Bohnen-Saatgut.
// Gemüsestand (38..39, 113), Ines dahinter (39, 112), Mira davor (38, 114)
export default {
  id: 'dorf-tauschmarkt',
  titel: 'Tauschmarkt am Lindenplatz',
  beschreibung: 'Auf dem Tauschmarkt gibt es keine Preise, nur Absprachen. Mira tauscht Pilze gegen Bohnen-Saatgut, und Ines hat eine Theorie, warum Miras Pilzsensor 14 seit gestern schweigt.',
  zeit: ['1:20', '1:44'],
  ablauf: {
    mira: [
      { t: '1:27', blick: [39, 112], tu: 'reden', dauer: 4, sag: 'Ines! Pfifferlinge gegen Bohnensaat? Die von der Feuerbohne.', blase: 4 },
      { t: '1:31', tu: 'geben', dauer: 2 },
      { t: '1:35', tu: 'reden', dauer: 3, sag: 'Mein Sensor 14 schweigt seit gestern. Morchel sagt: Akku voll.', blase: 4 },
      { t: '1:41', tu: 'lachen', dauer: 3, sag: 'Eine Schnecke. Natürlich.', blase: 2.5 },
    ],
    ines: [
      { t: '1:22', blick: 'mira', tu: 'stehen', taetigkeit: 'Tauscht mit Mira' },
      { t: '1:28', tu: 'nicken', dauer: 2, sag: 'Abgemacht. Die Saat ist von 2039, keimt wie verrückt.', blase: 3.5 },
      { t: '1:31', tu: 'geben', dauer: 2 },
      { t: '1:38', tu: 'reden', dauer: 3, sag: 'Akku voll und trotzdem still? Dann sitzt eine Schnecke auf dem Mikrofon.', blase: 4.5 },
      { t: '1:42', blick: 'SW', tu: 'stehen' },
    ],
  },
};
