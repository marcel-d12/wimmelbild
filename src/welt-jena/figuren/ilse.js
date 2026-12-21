import { vorlage } from '../../catalog/figuren.js';
import { STAENDE, SITZ, klo } from '../karte.js';
import { EINSTIEG_NORD, EINSTIEG_SUED } from '../bahn.js';

// Ilse Wendt, 71, Mitsprachlerin. Kommt mit der Saalbahn aus Jena-Nord, redet als Erste auf der Agora.
// Ankunft Gleis 2 (Bahn nach Lobeda hält 3:25), Rückfahrt Gleis 1 (Bahn nach Jena-Nord hält 7:10).
const [sx, sy] = STAENDE.mitsprache;
export default {
  id: 'ilse',
  name: 'Ilse Wendt',
  art: 'mensch',
  aussehen: vorlage('sammlerin', {
    koerper: 'klein', haut: 'hell',
    haar: { stil: 'dutt', farbe: 'weiss' }, bart: 'keiner',
    oberteil: { stil: 'mantel', farbe: 'petrol' }, hose: { stil: 'rock', farbe: 'grau' },
    kopf: { stil: 'keine' }, schuhe: 'braun',
    extras: ['brille', 'tasche:senf', 'schal:rot'],
  }),
  profil: {
    typ: 'Rentnerin, früher Ethiklehrerin, Mitsprachlerin',
    alter: 71,
    charakter: ['geduldig', 'scharf', 'zitiert Kant und Kinderbücher im selben Satz', 'kann nicht still sitzen, wenn jemand Unsinn redet'],
    aussehen: 'Klein, weißer Dutt, runde Brille, petrolfarbener Mantel auch im Mai, ein roter Schal, den ihr ein Schüler 2009 gestrickt hat.',
    taetigkeiten: ['spricht auf der Agora für die Zweite Stimme', 'gibt in Jena-Nord Nachhilfe in Philosophie, umsonst', 'streitet mit ihrer KI über Platon'],
    lore: 'Ilse hat 38 Jahre lang am Gymnasium in Jena-Nord Ethik unterrichtet. 2031, im Jahr der Stillen Wende, war sie 60 und überzeugt, dass Maschinen niemals urteilen können. Dann hat ABBE 2033 die Rechendividende ausgerechnet, und Ilses Enkel konnte zum ersten Mal Zahnspange und Klassenfahrt zugleich bezahlen. Heute ist sie Mitsprachlerin: ABBE soll im Stadtrat eine Stimme bekommen, eine von 47. Ihre persönliche KI heißt Diotima, nach der Lehrerin des Sokrates. Diotima widerspricht ihr oft. Ilse sagt, das sei der Grund, warum sie ihr traut.',
    gedanken: [
      { von: 0, bis: 205, text: 'Eine halbe Stunde. Was sagt man in einer halben Stunde, das nicht schon jemand gesagt hat?' },
      { von: 205, bis: 262, text: 'Der Markt ohne Autos. Ich bin hier 1989 mit einer Kerze gestanden. Jetzt stehen hier Linden.' },
      { von: 262, bis: 300, text: 'Diotima sagt, ich soll nicht mit Kant anfangen. Ich fange mit Kant an.' },
      { von: 300, bis: 316, text: 'Langsam reden. Die hinten hören auch zu.' },
      { von: 316, bis: 350, text: 'Der Physiker will ihr alles geben. Der Zimmermann nichts. Und ich will eine Stimme. Eine.' },
      { von: 350, bis: 400, text: 'Das Mädchen hat ihre KI ausgeschaltet. Das hätte ich in ihrem Alter auch gemacht.' },
      { von: 400, bis: 600, text: 'Morgen Nachhilfe: Hannah Arendt mit der 9b. Ob die das aushält?' },
      { von: 265, bis: 345, wetter: 'regen', text: 'Es schüttet. Gut. Bei Regen bleiben nur die, die wirklich zuhören wollen.' },
    ],
  },
  ki: { name: 'Diotima' },
  tempo: 1.15,
  start: { pos: EINSTIEG_SUED[0], versteckt: true, blick: 'NO', taetigkeit: 'Unterwegs in der Saalbahn' },
  tagesablauf: ({ wetter }) => {
    const regen = wetter.id === 'regen';
    return [
      { t: 206, versteckt: false, taetigkeit: 'Steigt am Markt aus der Saalbahn', blick: 'NO' },
      { t: 207, ...klo('bahn', 3, 'Geht zum Stand der Mitsprachler') },
      { t: 222, geh: [sx, sy + 1] },
      { t: 248, blick: 'NO', tu: 'reden', dauer: 4, sag: 'Aylin! Wie viele heute?', blase: 3 },
      { t: 256, tu: 'nicken', dauer: 3 },
      { t: 260, ki: 'Ilse, du wolltest nicht mit Kant anfangen.', blase: 3.5 },
      { t: 264, tu: 'lachen', dauer: 2, sag: 'Doch, Diotima. Gerade deshalb.', blase: 3 },
      { t: 268, geh: SITZ.agora[0], taetigkeit: 'Wartet vor der Agora auf ihren Auftritt', ...(regen ? { schirm: 'petrol' } : {}) },
      { t: 294.5, blick: 'NO', tu: 'sitzen', hoehe: 7 },
      // 4:55 – 6:06: Begegnung „Agora“
      // 6:06 – 6:32: Begegnung „Ilse und Malu“
      { t: 400, hoehe: 0, geh: EINSTIEG_NORD[0], taetigkeit: 'Geht zur Saalbahn nach Jena-Nord', ...(regen ? { schirm: 'petrol' } : {}) },
      { t: 428.5, blick: 'SO', tu: 'stehen', ...(regen ? { schirm: null } : {}) },
      { t: 431, versteckt: true, taetigkeit: 'Fährt heim nach Jena-Nord' },
      { t: 440, geh: EINSTIEG_SUED[0], flieg: true, tempo: 500 },
    ];
  },
};
