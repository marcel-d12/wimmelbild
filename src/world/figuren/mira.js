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
    charakter: ['herzlich', 'laut', 'neugierig', 'kann nicht still sitzen', 'weiß alles über Pilze und fast nichts über Kochen'],
    aussehen: 'Roter Zopf, Sommersprossen, grüner Filzhut mit Fasanenfeder (gefunden, nicht gerupft). Senfgelbe Jacke, Petrolrock, Ledertasche voller Notizbücher.',
    taetigkeiten: ['kartiert das Pilznetz im Forst', 'übersetzt für das Wurzelnetz', 'tauscht Pilze gegen Feuerholz', 'singt falsch, aber gern'],
    lore: 'Mira ist eine der „Übersetzerinnen“ von Lindmoor: Sie liest die Pilzfäden, die das Wurzelnetz als Ohren benutzt, und meldet der KI, wenn ein Sensor zuwächst. Jeden Tag läuft sie den Pilzkreis ab und macht einen Umweg über Jorins Hütte. Sie sagt, wegen des Holzes. Moos hat ausgerechnet, dass der Umweg 1,7 Kilometer lang ist.',
    gedanken: [
      { von: 0, bis: 105, text: '(irgendwo am Pilzkreis, außer Sicht)' },
      { von: 105, bis: 125, text: 'Er wird sich freuen. Er wird es nicht zeigen, aber er wird sich freuen.' },
      { von: 125, bis: 155, text: 'Frag ihn wegen dem Lindenfest. Frag ihn. Frag ihn jetzt.' },
      { von: 155, bis: 170, text: 'Hab ihn nicht gefragt. Morgen. Ganz bestimmt morgen.' },
      { von: 170, bis: 600, text: '(unterwegs zurück nach Lindmoor)' },
    ],
  },
  tempo: 1.5,
  start: { pos: [29, 16], versteckt: true, traegt: 'pilzkorb', blick: 'SW', taetigkeit: 'Unterwegs am Pilzkreis' },
  tagesablauf: [],
};
