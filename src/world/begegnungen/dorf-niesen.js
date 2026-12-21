// Begegnung: Lene kauft Brötchen, Krume niest (Druckluftstoß für den Staubsensor).
// Kundenplatz (41, 97) · Tilde (42, 95) · Krume (41, 95)
export default {
  id: 'dorf-niesen',
  titel: 'Krume niest',
  beschreibung: 'Krumes optischer Mehlstaubsensor setzt sich zu, und sie bläst ihn mit einem Druckluftstoß frei. Ganz Lindmoor nennt das Niesen. Lene führt darüber Buch, Eintrag 313. Tilde lässt ihre KI beim Reparatur-Café nachfragen.',
  zeit: ['1:26', '1:52'],
  ablauf: {
    lene: [
      { t: '1:26', blick: 'N', tu: 'reden', dauer: 4, sag: 'Zwei Brötchen, bitte! Warum ist die Solarzelle so gut gelaunt?', blase: 4 },
      { t: '1:31', tu: 'stehen' },
      { t: '1:34', tu: 'reden', dauer: 2, sag: 'Sie hat immer Sonne im Herzen!', blase: 2.5 },
      { t: '1:38', tu: 'reichen', dauer: 2 },
      { t: '1:40', traegt: 'brot', tu: 'lachen', dauer: 3, sag: 'Gesundheit, Krume! Pünktchen: Eintrag 313, Stärke vier!', blase: 4 },
      { t: '1:46', tu: 'winken', dauer: 3, sag: 'Tschüss Krume!', blase: 2 },
    ],
    tilde: [
      { t: '1:27', blick: 'SW', tu: 'stehen', taetigkeit: 'Bedient Lene' },
      { t: '1:31', tu: 'reden', dauer: 2, sag: 'Na?', blase: 1.5 },
      { t: '1:36', tu: 'nicken', dauer: 2, sag: 'Drei von zehn. Wegen der Sonne.', blase: 3 },
      { t: '1:43', blick: 'W', tu: 'reden', dauer: 3, sag: 'Hefe, frag Yusuf, ob er heute Zeit für Krume hat.', blase: 4 },
      { t: '1:47', ki: 'Ich frage ihn, Tilde.', blase: 2.5 },
      { t: '1:50', blick: 'S', tu: 'stehen' },
    ],
    krume: [
      { t: '1:27', blick: 'S', tu: 'stehen' },
      { t: '1:33', tu: 'reichen', dauer: 3 },
      { t: '1:36', tu: 'geben', dauer: 2 },
      { t: '1:38', tu: 'niesen', dauer: 6, taetigkeit: 'Bläst ihren Staubsensor frei („niest“)' },
      { t: '1:44', tu: 'stehen', sag: 'Staubsensor frei. Verzeihung.', blase: 3 },
      { t: '1:50', blick: 'S', tu: 'stehen' },
    ],
  },
};
