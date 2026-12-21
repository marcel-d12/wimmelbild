import { vorlage } from '../../catalog/figuren.js';
import { TUEREN, SITZ, KIOSK_KUNDE } from '../karte.js';

// Gerda Möbius, 78, wohnt über dem Café Hegel. Vormittags auf der Bank am Hanfried,
// mittags am Brotkiosk (Begegnung „Das letzte Saalebrot“), nachmittags auf der Agora-Bank.
export default {
  id: 'gerda',
  name: 'Gerda Möbius',
  art: 'mensch',
  aussehen: vorlage('sammlerin', {
    koerper: 'klein', haut: 'rosig',
    haar: { stil: 'locken', farbe: 'grau' }, bart: 'keiner',
    oberteil: { stil: 'jacke', farbe: 'lila', farbe2: 'rosa' }, hose: { stil: 'hose', farbe: 'creme' },
    kopf: { stil: 'filzhut', farbe: 'lila' }, schuhe: 'braun',
    extras: ['ohrring', 'tasche:rosa'],
  }),
  profil: {
    typ: 'Rentnerin, früher Optikerin bei Zeiss',
    alter: 78,
    charakter: ['neugierig', 'kennt jeden', 'feilscht gern, obwohl ihre KI das besser kann', 'nennt ABBE „das Fräulein“'],
    aussehen: 'Klein, graue Locken unter einem lila Filzhut, lila Jacke mit rosa Kragen, rosa Handtasche. Perlenohrringe von ihrer Mutter.',
    taetigkeiten: ['sitzt vormittags am Hanfried und schaut, wer vorbeikommt', 'kauft jeden Tag ein Saalebrot am Kiosk', 'hört der Agora zu und ruft dazwischen'],
    lore: 'Gerda hat 41 Jahre lang Brillengläser geschliffen, erst bei Zeiss, dann in der eigenen Werkstatt am Markt, wo heute die Lichtbrillen repariert werden. Sie wohnt seit 1979 über dem Café Hegel. Ihre persönliche KI heißt Hilde, wie ihre verstorbene Schwester, und spricht auch ein bisschen so. Hilde verhandelt für sie am Brotkiosk, und Gerda redet trotzdem dazwischen. Sie ist bei der Zweiten Stimme unentschieden. Sie sagt, ABBE sei wie ein gutes Brillenglas: Man vergisst, dass es da ist, und genau das macht ihr Sorgen.',
    gedanken: [
      { von: 0, bis: 120, text: 'Zzz … Hilde, ist das Brot schon da? … zzz.' },
      { von: 120, bis: 196, text: 'Hanfried hatte heute früh wieder eine Brille auf. Ich wüsste gern, wer. Ich wüsste es gern sehr.' },
      { von: 196, bis: 252, text: 'Ein Saalebrot. Eins. Hilde soll nicht wieder für drei Cent weniger zwanzig Minuten verhandeln.' },
      { von: 252, bis: 296, text: 'Halbes Brot, ganzer Tag. Der Mann mit den Werkzeugen hat gute Manieren.' },
      { von: 296, bis: 356, text: 'Das Fräulein moderiert gut. Besser als der Bürgermeister 2029. Das ist kein Kompliment.' },
      { von: 356, bis: 600, text: 'Zu Hause. Fenster auf, Markt hören. Das ist mein Fernsehen.' },
    ],
  },
  ki: { name: 'Hilde' },
  tempo: 1.0,
  start: { pos: TUEREN['cafe-hegel'], versteckt: true, blick: 'SO', taetigkeit: 'Zu Hause über dem Café Hegel' },
  tagesablauf: ({ wetter }) => {
    const regen = wetter.id === 'regen';
    return [
      { t: 120, versteckt: false, taetigkeit: 'Kommt aus dem Haus', ...(regen ? { kleid: 'regen' } : {}) },
      { t: 121, geh: SITZ.hanfried[0], taetigkeit: 'Sitzt am Hanfried und schaut, wer vorbeikommt' },
      { t: 146, blick: 'SW', tu: 'sitzen', hoehe: 7 },
      { t: 150, ki: 'Gerda, die Brille auf dem Hanfried war heute die zweihundertelfte.', blase: 4 },
      { t: 155, tu: 'sitzreden', dauer: 3, sag: 'Und du weißt, wer es war, Hilde.', blase: 3 },
      { t: 160, ki: 'Ich weiß vieles, Gerda.', blase: 2.5 },
      { t: 172, tu: 'sitzlachen', dauer: 2 },
      { t: 196, hoehe: 0, geh: KIOSK_KUNDE, taetigkeit: 'Geht zum Brotkiosk' },
      // 3:42 – 4:12: Begegnung „Das letzte Saalebrot“
      { t: 253, geh: SITZ.agora[7], traegt: 'brot', taetigkeit: 'Holt sich einen Platz vor der Agora' },
      { t: 293, blick: 'NO', tu: 'sitzen', hoehe: 7, ...(regen ? { schirm: 'lila' } : {}) },
      { t: 309, tu: 'sitzreden', dauer: 2.5, sag: 'Lauter, Frau Wendt!', blase: 2.5 },
      { t: 340, tu: 'sitzreden', dauer: 2.5, sag: 'Jawoll! … Oder? Hilde?', blase: 2.5 },
      { t: 344, ki: 'Du warst eben noch für den Physiker, Gerda.', blase: 3 },
      { t: 357, hoehe: 0, geh: TUEREN['cafe-hegel'], taetigkeit: 'Geht nach Hause', ...(regen ? { schirm: null } : {}) },
      { t: 375, versteckt: true, traegt: null, taetigkeit: 'Zu Hause, das Fenster zum Markt offen', ...(regen ? { kleid: null } : {}) },
    ];
  },
};
