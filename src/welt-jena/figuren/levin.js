import { vorlage } from '../../catalog/figuren.js';
import { STAENDE, TUEREN, SITZ, klo } from '../karte.js';

// Levin Hartung, 17, Erweiterter, trägt immer eine Lichtbrille. Wohnt über der Galerie „Rechenzeit“.
// Betreut nachmittags den silbernen Stand, trifft Malu, und nachts gegen halb drei setzt er Hanfried die Brille auf.
const [ex, ey] = STAENDE.erweiterte;
export const HANFRIED_VORN = [32, 22];   // östlich vor dem Denkmal, Blick nach -x (NW)
export default {
  id: 'levin',
  name: 'Levin Hartung',
  art: 'mensch',
  aussehen: vorlage('forscherin', {
    koerper: 'schmal', haut: 'hell',
    haar: { stil: 'wuschel', farbe: 'blau' }, bart: 'keiner',
    oberteil: { stil: 'jacke', farbe: 'grau', farbe2: 'tuerkis' }, hose: { stil: 'hose', farbe: 'schwarz' },
    kopf: { stil: 'keine' }, schuhe: 'weiss',
    extras: ['brille'],
  }),
  profil: {
    typ: 'Schüler, Erweiterter',
    alter: 17,
    charakter: ['schnell', 'witzig', 'einsamer, als er zugibt', 'findet Regeln interessant, aber nicht verbindlich'],
    aussehen: 'Blau gefärbte Strubbelhaare, graue Jacke mit türkisen Nähten, die im Dunkeln leuchten. Eine Lichtbrille, die er nie abnimmt, auch nicht beim Essen.',
    taetigkeiten: ['geht aufs Abbe-Gymnasium', 'betreut nachmittags den Stand der Erweiterten', 'setzt nachts Hanfried eine Lichtbrille auf (das weiß aber niemand)'],
    lore: 'Levin trägt seit seinem zwölften Geburtstag eine Lichtbrille. Seine KI heißt Synapse und ist so eng mit ihm gekoppelt, dass er manchmal nicht weiß, welcher Gedanke von wem ist. Er findet das nicht schlimm. Die Erweiterten sagen, die Frage „Mensch oder KI?“ sei so altmodisch wie „Stadt oder Land?“. Sie stimmen am 4. Oktober ungültig. Levin wohnt mit seiner Mutter über der Galerie „Rechenzeit“. Jede Nacht gegen halb drei setzt er dem Hanfried eine ausrangierte Lichtbrille auf. Es ist Nummer 211. ABBE hat ihn bei Nummer 3 gesehen und nichts gesagt.',
    gedanken: [
      { von: 0, bis: 230, text: 'Zzz … Synapse träumt mit … zzz.' },
      { von: 230, bis: 268, text: 'Synapse sagt, heute kommen 1.400 Leute über den Markt. Drei bleiben am silbernen Stand stehen.' },
      { von: 268, bis: 300, text: 'Sie hat ihre KI ausgeschaltet. Freiwillig. Ich wusste nicht, dass das geht.' },
      { von: 300, bis: 366, text: 'Ich höre die Agora und gleichzeitig, was 8.900 Leute dazu denken. Es ist sehr laut.' },
      { von: 366, bis: 446, text: 'Halb acht am Hanfried. Synapse, nicht mitreden. Bitte.' },
      { von: 446, bis: 500, text: 'Sie hat nicht durch die Brille geschaut. Sie hat mich angeschaut. Das ist anders.' },
      { von: 500, bis: 556, text: 'Brille Nummer 211. Kamera 14 schaut woanders hin. Wie jede Nacht.' },
      { von: 556, bis: 600, text: 'Zzz … Hanfried sieht jetzt alles … zzz.' },
    ],
  },
  ki: { name: 'Synapse' },
  kleider: { ohne: { extras: [] } },   // am Hanfried nimmt er die Brille ab, für Malu
  tempo: 1.7,
  start: { pos: TUEREN.galerie, versteckt: true, blick: 'SO', taetigkeit: 'Schläft über der Galerie' },
  tagesablauf: ({ wetter }) => {
    const regen = wetter.id === 'regen';
    return [
      { t: 230, versteckt: false, taetigkeit: 'Geht zum Stand der Erweiterten' },
      { t: 231, geh: [ex, ey - 1] },
      { t: 246, blick: 'SW', tu: 'beruehren', dauer: 5, taetigkeit: 'Betreut den Stand der Erweiterten (die Punkte leuchten)' },
      { t: 252, tu: 'stehen' },
      { t: 258, ki: '1.380 Passanten, 2 am Stand, 1 davon ohne KI. Selten.', blase: 3.5 },
      // 4:28 – 4:45: Begegnung „Durch die Brille“
      { t: 300, blick: 'SW', tu: 'stehen', taetigkeit: 'Hört die Agora über Synapse, mit 8.900 anderen', ...(regen ? { schirm: 'grau' } : {}) },
      { t: 330, ki: 'Stimmung auf dem Platz: 38 Prozent Zustimmung für Brandt. Unter 25: 61.', blase: 4 },
      { t: 356, tu: 'stehen', ...(regen ? { schirm: null } : {}) },
      { t: 380, ...klo('markt', 2.5, 'Geht zum Hanfried') },
      { t: 392, geh: [ex, ey - 1], taetigkeit: 'Räumt den Stand auf' },
      { t: 406, blick: 'SW', tu: 'sammeln', dauer: 6 },
      { t: 432, geh: SITZ.hanfried[1], taetigkeit: 'Geht zum Hanfried, zu Malu' },
      // 7:26 – 7:42: Begegnung „Am Hanfried“
      { t: 463, hoehe: 0, kleid: null, geh: TUEREN.galerie, taetigkeit: 'Geht nach Hause' },
      { t: 480, versteckt: true, taetigkeit: 'Zu Hause über der Galerie' },
      // Nachts: Brille Nummer 211
      { t: 528, versteckt: false, taetigkeit: 'Schleicht über den leeren Markt', traegt: 'handy' },
      { t: 528.5, geh: HANFRIED_VORN, tempo: 1.4 },
      { t: 548, blick: 'NW', tu: 'reichen', dauer: 4, taetigkeit: 'Setzt Hanfried eine Lichtbrille auf (Nummer 211)', welt: { t: 550, item: 'hanfried', zustand: 'brille' } },
      { t: 552, traegt: null, ki: 'Kamera 14 schaut seit 40 Sekunden woanders hin. Wie jede Nacht, Levin.', blase: 4 },
      { t: 557, geh: TUEREN.galerie, tempo: 2 },
      { t: 572, versteckt: true, taetigkeit: 'Schläft über der Galerie' },
    ];
  },
};
