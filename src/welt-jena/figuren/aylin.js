import { vorlage } from '../../catalog/figuren.js';
import { STAENDE, TUEREN, klo } from '../karte.js';

// Aylin Demir, 38, Mitsprachlerin, betreut den grünen Stand den ganzen Tag.
const [sx, sy] = STAENDE.mitsprache;
export default {
  id: 'aylin',
  name: 'Aylin Demir',
  art: 'mensch',
  aussehen: vorlage('gaertner', {
    koerper: 'normal', haut: 'oliv',
    haar: { stil: 'lang', farbe: 'dunkelbraun' }, bart: 'keiner',
    oberteil: { stil: 'pullover', farbe: 'gruen' }, hose: { stil: 'hose', farbe: 'creme' },
    kopf: { stil: 'keine' }, schuhe: 'braun',
    extras: ['ohrring'],
  }),
  profil: {
    typ: 'Pflegerin im Uniklinikum, Mitsprachlerin',
    alter: 38,
    charakter: ['warm', 'erschöpft auf eine fröhliche Art', 'zählt alles mit', 'verschenkt Setzlinge an Leute, die widersprechen'],
    aussehen: 'Lange dunkle Haare, grüner Pullover mit Blattanstecker, helle Hose. Ein kleiner Ohrring, in dem ihre KI wohnt.',
    taetigkeiten: ['betreut den Stand der Mitsprachler', 'arbeitet Nachtschichten auf der Kinderstation', 'verschenkt Lindensetzlinge'],
    lore: 'Aylin ist in Jena-Winzerla geboren, ihre Eltern kamen aus Izmir. Sie ist Pflegerin auf der Kinderstation. 2038 hat ABBE dort die Dienstpläne übernommen, und zum ersten Mal seit zehn Jahren hatte Aylin jedes zweite Wochenende frei. Seitdem ist sie Mitsprachlerin. Sie sagt nicht, dass ABBE immer recht hat. Sie sagt, ABBE ist die Einzige im Rathaus, die nachts um drei auch noch an die Kinderstation denkt. Ihre KI heißt Hummel und zählt am Stand die Gespräche: 17 am Tag, sagt Hummel, wäre ein guter Schnitt.',
    gedanken: [
      { von: 0, bis: 100, text: 'Nach der Nachtschicht direkt zum Stand. Kaffee. Mehr Kaffee.' },
      { von: 100, bis: 200, text: 'Hummel sagt: Gespräch Nummer sechs. Der Mann mit der Mütze war Nummer vier und kommt wieder.' },
      { von: 200, bis: 296, text: 'Ilse kommt. Wenn Ilse redet, hören sogar die Kuratoren zu.' },
      { von: 296, bis: 366, text: 'Ich hör die Agora über Hummel. Ilse fängt mit Kant an. Natürlich.' },
      { von: 366, bis: 600, text: '19 Gespräche. 31 Setzlinge. Ich geh schlafen, bevor ich umfalle.' },
    ],
  },
  ki: { name: 'Hummel' },
  tempo: 1.6,
  start: { pos: TUEREN.weltbilder, versteckt: true, blick: 'SO', taetigkeit: 'Im Haus der Weltbilder (Büro der Mitsprachler)' },
  tagesablauf: ({ wetter }) => {
    const regen = wetter.id === 'regen';
    return [
      { t: 78, versteckt: false, taetigkeit: 'Kommt aus dem Haus der Weltbilder', ...(regen ? { kleid: 'regen' } : {}) },
      { t: 79, geh: [sx + 1, sy - 1], taetigkeit: 'Baut den Stand der Mitsprachler auf' },
      { t: 102, blick: 'SW', tu: 'geben', dauer: 4 },
      { t: 107, tu: 'pflanzen', dauer: 6 },
      { t: 114, tu: 'stehen', taetigkeit: 'Betreut den Stand der Mitsprachler' },
      { t: 120, tu: 'winken', dauer: 2, sag: 'Ein Setzling für Ihre Meinung? Auch für eine dagegen!', blase: 3.5 },
      { t: 142, blick: [39, 15], tu: 'reden', dauer: 5, sag: 'Sie macht Fehler, wie wir. Aber sie sagt, wo. Wer hilft ihr? Wir. Darum Mitsprache.', blase: 5 },
      { t: 158, ...klo('markt', 3, 'Kurz zur Toilette') },
      { t: 175, geh: [sx + 1, sy - 1], taetigkeit: 'Betreut den Stand der Mitsprachler' },
      { t: 186, blick: 'SW', tu: 'stehen' },
      { t: 192, ki: 'Klo meldet: Blutzucker niedrig. Du hast seit der Nachtschicht nichts gegessen, Aylin.', blase: 4.5 },
      { t: 205, tu: 'stehessen', dauer: 9, taetigkeit: 'Isst einen Börek aus der Kantine' },
      { t: 252, blick: [38, 15], tu: 'reden', dauer: 4, sag: '43 heute früh. Und zwei Kuratoren, die nur gucken wollten.', blase: 4 },
      { t: 257, tu: 'lachen', dauer: 3 },
      { t: 262, blick: 'SW', tu: 'stehen' },
      { t: 300, tu: 'stehen', taetigkeit: 'Hört die Agora über ihre KI', ...(regen ? { schirm: 'gruen' } : {}) },
      { t: 345, ki: 'Juri Brandt redet seit zwanzig Minuten frei, ohne Zettel. Applaus von 40 Prozent des Platzes.', blase: 4 },
      { t: 352, tu: 'nicken', dauer: 2, ...(regen ? { schirm: null } : {}) },
      { t: 392, tu: 'sammeln', dauer: 7, taetigkeit: 'Baut den Stand ab' },
      { t: 400, geh: TUEREN.weltbilder, taetigkeit: 'Geht nach Hause, schlafen' },
      { t: 426, versteckt: true, taetigkeit: 'Schläft (morgen wieder Nachtschicht)', ...(regen ? { kleid: null } : {}) },
    ];
  },
};
