export default {
  id: 'funke',
  name: 'Funke',
  art: 'fuchs',
  aussehen: {},
  profil: {
    typ: 'Rotfuchs, Nachbar',
    alter: '4 Jahre',
    charakter: ['frech', 'pünktlich, wenn es Essen gibt', 'eitel auf seinen Schwanz', 'mag Moos nicht, respektiert es aber'],
    aussehen: 'Leuchtend orangefarbenes Fell, weiße Brust, schwarze Socken. Eine kleine Kerbe im linken Ohr.',
    taetigkeiten: ['patrouilliert seinen Trampelpfad am Teich', 'holt sich mittags Brot bei Jorin', 'schläft nachts an der warmen Glut'],
    lore: 'Seit 2038 stehen Füchse im Forst unter dem „Nachbarschaftsabkommen“: Niemand stellt ihnen nach, und sie lassen die Hühner von Lindmoor in Ruhe. Funke hält sich meistens daran. Jorin hat ihn als Welpen mit einer verletzten Pfote gefunden. Seitdem kommt Funke jeden Mittag vorbei und tut so, als wäre das Zufall.',
    gedanken: [
      { von: 0, bis: 60, text: '(schläft im Bau)' },
      { von: 60, bis: 130, text: 'Maus. Maus? Nein, Blatt. Blatt!' },
      { von: 130, bis: 300, text: '(döst im Bau)' },
      { von: 300, bis: 352, text: 'Brot ist kein Huhn. Aber Brot ist Brot.' },
      { von: 352, bis: 500, text: 'Der Reiher ist zu groß zum Jagen. Aber ich könnte ihn anstarren.' },
      { von: 60, bis: 130, wetter: 'regen', text: 'Nass. Nass ist schlecht. Bau ist gut.' },
      { von: 500, bis: 600, wetter: 'regen', text: 'Keine Glut. Aber ein Dach. Dach ist auch gut.' },
      { von: 60, bis: 130, wetter: 'nebel', text: 'Nebel. Niemand sieht mich. Ich sehe auch niemanden. Unentschieden.' },
      { von: 500, bis: 600, wetter: 'wind', text: '(schläft im Bau, der Wind pfeift drüber)' },
      { von: 500, bis: 600, text: 'Warm. Glut. Gut.' },
    ],
  },
  tempo: 2.2,
  start: { pos: [25, 60], versteckt: true, blick: 'SO', taetigkeit: 'Schläft im Bau' },
  // Regen: Morgenrunde kurz, nachts unter Jorins Vordach. Nebel: schleicht bis zum Hof. Wind: keine Glut, bleibt im Bau.
  tagesablauf: ({ wetter }) => {
    const regen = wetter.id === 'regen', nebel = wetter.id === 'nebel', wind = wetter.id === 'wind';
    return [
    { t: '1:00', versteckt: false, tu: 'schnueffeln', dauer: 6, taetigkeit: 'Morgenrunde' },
    { t: '1:06', geh: [29, 56] },
    ...(regen ? [
      { t: '1:10', blick: 'SO', tu: 'sitzen', dauer: 18, taetigkeit: 'Sitzt an seinem Stumpf' },
      { t: '1:29', tu: 'schnueffeln', dauer: 3, denk: 'Riecht nach Regen. Bau!', blase: 2.5 },
      { t: '1:32', geh: [25, 60], taetigkeit: 'Flüchtet vor dem Regen in den Bau' },
      { t: '1:38', versteckt: true, taetigkeit: 'Döst im Bau (draußen regnet es)' },
    ] : nebel ? [
      { t: '1:10', blick: 'SO', tu: 'sitzen', dauer: 12, taetigkeit: 'Sitzt an seinem Stumpf' },
      { t: '1:22', geh: [34, 48], taetigkeit: 'Schleicht im Nebel bis zum Hof' },
      { t: '1:31', tu: 'schnueffeln', dauer: 10, denk: 'Holzrauch. Brot? Noch nicht. Später.', blase: 3.5 },
      { t: '1:41', geh: [25, 60], taetigkeit: 'Zurück in den Bau' },
      { t: '1:56', versteckt: true, taetigkeit: 'Döst im Bau' },
    ] : [
      { t: '1:10', blick: 'SO', tu: 'sitzen', dauer: 25, taetigkeit: 'Sitzt an seinem Stumpf' },
      { t: '1:35', geh: [27, 54] },
      { t: '1:41', tu: 'schnueffeln', dauer: 8, taetigkeit: 'Starrt den Reiher an' },
      { t: '1:50', geh: [25, 60], taetigkeit: 'Zurück in den Bau' },
      { t: '1:56', versteckt: true, taetigkeit: 'Döst im Bau' },
    ]),
    // 5:05 – 5:50: Begegnung „Funke holt sich Brot“
    { t: '6:20', versteckt: false, geh: [30, 53], taetigkeit: 'Abendrunde' },
    { t: '6:27', tu: 'schnueffeln', dauer: 6 },
    { t: '6:33', geh: [25, 60] },
    { t: '6:39', versteckt: true },
    ...(regen ? [
      // Kein Feuer, aber ein trockenes Vordach
      { t: '8:20', versteckt: false, geh: [40, 41], taetigkeit: 'Schläft unter Jorins Vordach (es regnet)' },
      { t: '8:34', blick: 'S', tu: 'liegen' },
      { t: '9:16', blick: 'O', tu: 'sitzen', denk: 'Die Klapperbeine. Riechen nach Harz und Strom. Nichts zu holen.', blase: 3.5 },
      { t: '9:23', blick: 'S', tu: 'liegen' },
      { t: '9:30', geh: [25, 60], taetigkeit: 'Zurück in den Bau' },
      { t: '9:44', versteckt: true, taetigkeit: 'Schläft im Bau' },
    ] : wind ? [
      // Kein Feuer bei Sturm: Funke bleibt im Bau
    ] : [
      { t: '8:20', versteckt: false, geh: [37, 48], taetigkeit: 'Schläft an der Glut' },
      { t: '8:32', blick: 'W', tu: 'liegen' },
      { t: '9:16', blick: 'NO', tu: 'sitzen', denk: 'Die Klapperbeine. Riechen nach Harz und Strom. Nichts zu holen.', blase: 3.5 },
      { t: '9:23', blick: 'W', tu: 'liegen' },
      { t: '9:30', geh: [25, 60], taetigkeit: 'Zurück in den Bau' },
      { t: '9:42', versteckt: true, taetigkeit: 'Schläft im Bau' },
    ]),
    ];
  },
};
