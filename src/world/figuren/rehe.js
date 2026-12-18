const profilBasis = {
  charakter: ['scheu', 'aufmerksam', 'mögen Mundharmonika'],
  taetigkeiten: ['kommen abends zum Teich', 'äsen am Ufer'],
};
export const eila = {
  id: 'eila', name: 'Eila', art: 'reh', aussehen: {},
  profil: {
    ...profilBasis, typ: 'Ricke (Reh), Mutter', alter: '6 Jahre',
    aussehen: 'Rotbraunes Sommerfell, ein heller Fleck am Hals, sehr große Ohren.',
    lore: 'Eila kennt den Wildwechsel länger als Jorin die Hütte. Seit die Wildbrücken über die alte Autobahn gebaut wurden, wandert ihre Familie bis zum Fluss. Abends kommt sie zum Teich, wenn Jorin spielt. Das Wurzelnetz meldet ihr Kommen immer drei Minuten vorher – Moos sagt Jorin dann Bescheid, damit er leiser spielt.',
    gedanken: [{ von: 0, bis: 600, text: 'Ruhig. Wasser. Der Mann mit dem Pfeifding ist harmlos.' }],
  },
  tempo: 1.2,
  start: { pos: [29, 25], versteckt: true, blick: 'NW' },
  tagesablauf: [
    { t: '6:58', versteckt: false, geh: [24, 20], taetigkeit: 'Kommt zum Teich' },
    { t: '7:08', blick: 'SW', tu: 'grasen', taetigkeit: 'Trinkt und äst am Ufer' },
    { t: '7:44', geh: [29, 25], taetigkeit: 'Zurück in den Wald' },
    { t: '7:53', versteckt: true },
  ],
};
export const tau = {
  id: 'tau', name: 'Tau', art: 'reh', aussehen: { kitz: true },
  profil: {
    ...profilBasis, typ: 'Kitz (Reh)', alter: '3 Monate',
    aussehen: 'Klein, gepunktet, Beine viel zu lang für den Rest.',
    lore: 'Tau ist in diesem Frühjahr geboren, im Farn hinter dem Teich. Moos hat die Geburt als Erste bemerkt und dem Netz einen ganzen Tag lang keine anderen Nachrichten geschickt.',
    gedanken: [{ von: 0, bis: 600, text: 'Was ist das? Und das? Und DAS?' }],
  },
  tempo: 1.2,
  start: { pos: [29, 25], versteckt: true, blick: 'NW' },
  tagesablauf: [
    { t: '7:00', versteckt: false, geh: [24, 21], taetigkeit: 'Folgt Mama zum Teich' },
    { t: '7:10', blick: 'SO', tu: 'grasen' },
    { t: '7:22', geh: [25, 19], taetigkeit: 'Entdeckt das Schilf' },
    { t: '7:25', blick: 'SW', tu: 'grasen' },
    { t: '7:45', geh: [29, 25] },
    { t: '7:55', versteckt: true },
  ],
};
