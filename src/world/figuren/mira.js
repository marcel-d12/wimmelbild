import { vorlage } from '../../catalog/figuren.js';

export default {
  id: 'mira',
  name: 'Mira Feldmoos',
  art: 'mensch',
  aussehen: vorlage('sammlerin', {
    haar: { stil: 'zopf', farbe: 'rot' },
    kopf: { stil: 'filzhut', farbe: 'gruen' },
    extras: ['sommersprossen', 'tasche:leder', 'ohrring'],
  }),
  profil: {
    typ: 'Pilzsammlerin und Myzel-Kartografin aus Lindmoor',
    alter: 38,
    charakter: ['herzlich', 'laut', 'neugierig', 'kann nicht still sitzen', 'verliert ständig etwas aus ihrer Tasche'],
    aussehen: 'Roter Zopf, Sommersprossen, grüner Filzhut mit Fasanenfeder (gefunden, nicht gerupft). Senfgelbe Jacke, Petrolrock, Ledertasche voller Notizbücher und Äpfel.',
    taetigkeiten: ['kartiert das Pilznetz im Forst', 'wartet die Pilzsensoren des Wurzelnetzes', 'tauscht Pilze gegen Feuerholz', 'singt falsch, aber gern'],
    lore: 'Mira ist eine der „Übersetzerinnen“ von Lindmoor: Sie liest die Pilzfäden, die das Wurzelnetz als Ohren benutzt, und meldet der KI, wenn ein Sensor zuwächst. In Lindmoor wird nichts mehr gekauft, was sich tauschen lässt, also tauscht Mira Pilze gegen Holz. Jeden Tag läuft sie den Pilzkreis ab und macht einen Umweg über Jorins Hütte. Sie sagt, wegen des Holzes. Moos hat ausgerechnet, dass der Umweg 1,7 Kilometer lang ist.',
    gedanken: [
      { von: 0, bis: 128, text: '(unterwegs von Lindmoor, außer Sicht)' },
      { von: 128, bis: 156, text: 'Er wird sich freuen. Er wird es nicht zeigen, aber er wird sich freuen.' },
      { von: 156, bis: 188, text: 'Frag ihn wegen dem Lindenfest. Frag ihn. Frag ihn jetzt.' },
      { von: 188, bis: 215, text: 'Hab ihn nicht gefragt. Morgen. Ganz bestimmt morgen.' },
      { von: 215, bis: 290, text: 'Sensor 14 meldet nichts mehr. Bestimmt wieder eine Schnecke drauf.' },
      { von: 290, bis: 600, text: '(unterwegs zurück nach Lindmoor)' },
    ],
  },
  tempo: 1.6,
  start: { pos: [42, 79], versteckt: true, traegt: 'pilzkorb', blick: 'N', taetigkeit: 'Unterwegs von Lindmoor' },
  tagesablauf: [
    // 2:08 – 3:16: Begegnung „Mira bringt Pilze“, 3:16 – 4:20: „Der verlorene Apfel“
    { t: '4:21', blick: 'O', tu: 'lachen', dauer: 3, sag: 'Na also. Sensor 14 hört wieder zu.', blase: 3.5 },
    { t: '4:25', geh: [60, 70], taetigkeit: 'Zurück nach Lindmoor' },
    { t: '4:33', geh: [60, 79] },
    { t: '4:40', versteckt: true, taetigkeit: 'Unterwegs nach Lindmoor' },
    // Für den nächsten Loop wieder an den Start (außer Sicht)
    { t: '9:00', traegt: 'pilzkorb', geh: [42, 79], flieg: true, tempo: 20 },
  ],
};
