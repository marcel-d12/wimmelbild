// Begegnung: Mira holt auf dem Weg in den Forst Brötchen in der Backstube.
// Backstube: Theke (41..42, 96), Kundenplatz (41, 97), Tilde hinter der Theke (42, 95), Krume am Ofen (41, 95)
export default {
  id: 'dorf-broetchen',
  titel: 'Brötchen für den Weg',
  beschreibung: 'Mira holt in der Backstube „Krume & Korn“ Brötchen für sich und für Jorin. Bezahlt wird in Lindmoor nicht mit Geld, sondern mit Pilzpaste. Tilde lässt den Holzfäller grüßen, dessen Buchenholz ihren Ofen heizt.',
  zeit: ['1:00', '1:14'],
  ablauf: {
    mira: [
      { t: '1:00', blick: 'N', tu: 'reden', dauer: 4, sag: 'Morgen! Zwei Roggenbrötchen. Und eins für Jorin, das große.', blase: 4 },
      { t: '1:07', tu: 'reichen', dauer: 2, taetigkeit: 'Tauscht ein Glas Pilzpaste gegen Brötchen' },
      { t: '1:10', tu: 'lachen', dauer: 3, sag: 'Grüß ihn doch selbst. Zum Lindenfest!', blase: 3.5 },
    ],
    tilde: [
      { t: '1:00', blick: 'SW', tu: 'stehen', taetigkeit: 'Bedient Mira' },
      { t: '1:04', tu: 'reden', dauer: 3, sag: 'Für den Holzfäller? Sein Buchenholz backt das beste Brot. Grüß ihn.', blase: 4 },
      { t: '1:08', tu: 'nicken', dauer: 2 },
      { t: '1:13', blick: 'S', tu: 'stehen' },
    ],
    krume: [
      { t: '1:03', blick: 'S', tu: 'stehen' },
      { t: '1:05', tu: 'reichen', dauer: 3, sag: 'Drei Brötchen. Noch warm: 61 Grad.', blase: 3 },
      { t: '1:08', tu: 'stehen' },
      { t: '1:12', blick: 'S', tu: 'winken', dauer: 2 },
    ],
  },
};
