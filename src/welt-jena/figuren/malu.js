import { vorlage } from '../../catalog/figuren.js';
import { SITZ, KIOSK_KUNDE } from '../karte.js';
import { EINSTIEG_NORD, EINSTIEG_SUED } from '../bahn.js';

// Malu Schäfer, 16, aus Lobeda. Hat diese Woche ihre KI stummgeschaltet (ein Schulprojekt, sagt sie).
// Kommt nachmittags mit der Saalbahn (Gleis 1, hält 4:10), lernt am Stand der Erweiterten Levin kennen,
// hört die Agora, redet danach mit Ilse, trifft abends Levin am Hanfried und fährt mit der letzten Bahn nach Lobeda heim (Gleis 2, hält 7:55).
export default {
  id: 'malu',
  name: 'Malu Schäfer',
  art: 'mensch',
  aussehen: vorlage('dorfkind', {
    koerper: 'schmal', haut: 'braun',
    haar: { stil: 'zoepfe', farbe: 'schwarz' },
    oberteil: { stil: 'jacke', farbe: 'senf', farbe2: 'nacht' }, hose: { stil: 'hose', farbe: 'blau' },
    kopf: { stil: 'keine' }, schuhe: 'rot',
    extras: ['rucksack:tuerkis', 'sommersprossen'],
  }),
  profil: {
    typ: 'Schülerin, 10. Klasse',
    alter: 16,
    charakter: ['neugierig', 'skeptisch gegen alle', 'schreibt Gedichte in ein Papierheft', 'lacht laut und dann verlegen'],
    aussehen: 'Schwarze Zöpfe, Sommersprossen, eine senfgelbe Jacke, die zwei Nummern zu groß ist (von ihrem Bruder), türkiser Rucksack, rote Schuhe.',
    taetigkeiten: ['geht in Lobeda in die 10. Klasse', 'macht eine Woche „ohne KI“, für ein Schulprojekt', 'schreibt auf, was sie ohne KI anders sieht'],
    lore: 'Malu ist 2026 geboren und hat nie eine Welt ohne persönliche KI gekannt. Ihre heißt Kompass und war schon da, als sie lesen lernte. Für das Schulprojekt „Eine Woche ohne“ hat sie Kompass stummgeschaltet. Es ist Tag vier. Sie hat sich zweimal in der Saalbahn verfahren, einmal mit einem Fremden geredet und ein Gedicht geschrieben, das sie niemandem zeigt. Sie weiß noch nicht, wie sie am 4. Oktober abstimmen würde. Sie darf ja auch noch nicht. Sie findet, das ist das eigentliche Problem.',
    gedanken: [
      { von: 0, bis: 250, text: 'Tag vier ohne Kompass. Ich hab heute früh die Uhr gelesen. Die analoge. Hat gedauert.' },
      { von: 250, bis: 285, text: 'Der Junge am silbernen Stand sieht durch einen hindurch. Also durch die Brille. Also: Er sieht mehr.' },
      { von: 285, bis: 366, text: 'Drei Leute, drei Welten. Und ich darf nicht mal mitstimmen.' },
      { von: 366, bis: 396, text: 'Die alte Frau hat ihre KI Diotima genannt. Ich hab meine Kompass genannt. Mit sechs.' },
      { von: 396, bis: 420, text: 'Ein Brötchen ohne Fürsprecher. Der Kiosk hat mich angestarrt. Also, der Arm.' },
      { von: 420, bis: 462, text: 'Er sagt, mit der Brille sieht man, was alle denken. Ich will das gar nicht.' },
      { von: 462, bis: 600, text: 'Kompass wieder anmachen? Noch drei Tage. Ich schaff das.' },
      { von: 285, bis: 345, wetter: 'regen', text: 'Ich hab keinen Schirm. Ohne Kompass weiß man nicht, wann es regnet. Man merkt es.' },
    ],
  },
  ki: { name: 'Kompass (stumm)' },
  tempo: 1.75,
  start: { pos: EINSTIEG_SUED[1], versteckt: true, blick: 'NO', taetigkeit: 'In Lobeda, in der Schule' },
  kleider: { regen: { kopf: { stil: 'kapuze', farbe: 'senf' } } },
  tagesablauf: ({ wetter }) => {
    const regen = wetter.id === 'regen';
    return [
      { t: 249, geh: EINSTIEG_NORD[1], flieg: true, tempo: 500 },
      { t: 251, versteckt: false, blick: 'NO', taetigkeit: 'Steigt am Markt aus der Saalbahn' },
      { t: 252, geh: [47, 25], taetigkeit: 'Schaut sich den silbernen Stand an' },
      // 4:28 – 4:45: Begegnung „Durch die Brille“
      { t: 286, geh: SITZ.agora[1], taetigkeit: 'Setzt sich vor die Agora', ...(regen ? { kleid: 'regen' } : {}) },
      { t: 308, blick: 'NO', tu: 'sitzen', hoehe: 7 },
      { t: 338, denk: 'Er hat keine KI. Wie findet der eigentlich nach Hause?', blase: 4 },
      // 4:55 – 6:06: Begegnung „Agora“ (sie sitzt nur), 6:06 – 6:32: Begegnung „Ilse und Malu“
      { t: 396, hoehe: 0, geh: KIOSK_KUNDE, taetigkeit: 'Kauft ein Brötchen am Kiosk, ohne Fürsprecher' },
      { t: 422, blick: 'NO', tu: 'reden', dauer: 3, sag: 'Ein Brötchen. Ohne Verhandeln. Was kostet es?', blase: 3.5 },
      { t: 426, tu: 'nicken', dauer: 2, denk: 'Der Arm hat gezögert. Eine ganze Sekunde.', blase: 3 },
      { t: 429, traegt: 'brot', geh: SITZ.hanfried[0], taetigkeit: 'Wartet am Hanfried auf Levin' },
      { t: 443, blick: 'SW', tu: 'essen', hoehe: 7, dauer: 3 },
      // 7:26 – 7:42: Begegnung „Am Hanfried“
      { t: 462, hoehe: 0, geh: EINSTIEG_SUED[1], traegt: null, taetigkeit: 'Läuft zur Saalbahn nach Lobeda', ...(regen ? { kleid: 'regen' } : {}) },
      { t: 477, versteckt: true, taetigkeit: 'Fährt heim nach Lobeda', ...(regen ? { kleid: null } : {}) },
    ];
  },
};
