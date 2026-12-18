// Suchspiel am Jenaer Markt (Aufbau wie src/world/suchen.js)
export const SUCHAUFTRAEGE = [
  { id: 'j-brille', text: 'Wer setzt Hanfried die Brille auf?', hinweis: 'Jede Nacht eine neue. Nummer 211.', tipp: 'Mitten in der Nacht, gegen halb drei, vor dem Denkmal.', ziel: { figur: 'levin', taetigkeit: 'Lichtbrille' } },
  { id: 'j-fegewerk', text: 'Der Roboter, der die Brille abnimmt', hinweis: 'Er bringt sie ins Fundbüro. Abgeholt wurde noch keine.', tipp: 'Morgens um sechs am Hanfried.', ziel: { figur: 'fegewerk', zeit: ['0:20', '0:34'] } },
  { id: 'j-ohne-ki', text: 'Der Mann ohne KI', hinweis: 'Er hat sie 2037 abgeschaltet. Er findet trotzdem den Weg.', tipp: 'Am roten Stand, tagsüber.', ziel: { figur: 'juri' } },
  { id: 'j-stumm', text: 'Das Mädchen mit der stummen KI', hinweis: 'Tag vier von sieben.', tipp: 'Kommt nachmittags mit der Saalbahn.', ziel: { figur: 'malu' } },
  { id: 'j-redner', text: 'Alle drei Reden auf der Agora', hinweis: 'Für, sehr für und gegen die Zweite Stimme.', tipp: 'Ab 15 Uhr auf der Bühne im Westen des Platzes.', ziel: { figuren: ['ilse', 'felix', 'juri'], taetigkeit: 'Redet auf der Agora' }, anzahl: 'alle' },
  { id: 'j-brot', text: 'Zwei Leute, die sich ein Brot teilen', hinweis: 'Ihre KIs hätten es nie geteilt.', tipp: 'Mittags am Brotkiosk.', ziel: { figuren: ['tomasz', 'gerda'], traegt: 'brot' }, anzahl: 'alle' },
  { id: 'j-kapsel', text: 'Jemand kommt aus dem Boden', hinweis: 'Ebene −1.', tipp: 'Gegen Mittag, ein Deckel im Pflaster westlich vom Hanfried.', ziel: { figur: 'nesrin', taetigkeit: 'Kapselschacht' } },
  { id: 'j-staende', text: 'Die vier Stände zum Volksentscheid', hinweis: 'Grün, weiß, rot, silbern.', ziel: { typ: 'fraktionsstand' }, anzahl: 'alle' },
  { id: 'j-farm', text: 'Die rosa Farm', hinweis: 'Pflanzen brauchen nur Rot und Blau.', tipp: 'Nachts, ganz oben.', ziel: { item: 'lichtturm', nacht: true } },
  { id: 'j-saeule', text: 'Ein Kind, das die ABBE-Säule etwas fragt', hinweis: 'Frage Nummer 313.', tipp: 'Vormittags, mitten auf dem Platz.', ziel: { figur: 'ida', zeit: ['3:00', '3:12'] } },
  { id: 'j-k7', text: 'Der Brotbote aus der Röhre', hinweis: '48 Saalebrote, gemeldet.', tipp: 'Frühmorgens und gegen Mittag am Kiosk.', ziel: { figur: 'k7' } },
  { id: 'j-bahn', text: 'Die Saalbahn am Halt Markt', hinweis: 'Fahrerlos. Gleis zählt mit.', ziel: { figuren: ['saal12-mitte', 'saal9-mitte'], taetigkeit: 'Hält in' } },
];
