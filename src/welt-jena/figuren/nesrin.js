import { vorlage } from '../../catalog/figuren.js';
import { TUEREN, klo } from '../karte.js';
import { EINSTIEG_SUED } from '../bahn.js';

// Nesrin Kaya, 29, Technikerin in der Güterröhre (Ebene −1). Steigt mittags aus dem Kapselschacht,
// isst in der Kantine, liest die ABBE-Säule, hört der Agora zu und fährt abends nach Lobeda zur Nachtschicht.
const SCHACHT = [22, 24];
export default {
  id: 'nesrin',
  name: 'Nesrin Kaya',
  art: 'mensch',
  aussehen: vorlage('waldarbeiter', {
    koerper: 'normal', haut: 'braun',
    haar: { stil: 'zopf', farbe: 'schwarz' }, bart: 'keiner',
    oberteil: { stil: 'jacke', farbe: 'orange', farbe2: 'anthrazit' }, hose: { stil: 'hose', farbe: 'anthrazit' },
    kopf: { stil: 'stirnband', farbe: 'gelb' }, schuhe: 'anthrazit',
    extras: ['tasche:orange'],
  }),
  profil: {
    typ: 'Technikerin in der Güterröhre',
    alter: 29,
    charakter: ['trocken', 'genau', 'hat keine Angst im Dunkeln', 'merkt sich Zahlen, die nicht zusammenpassen'],
    aussehen: 'Schwarzer Zopf, gelbes Stirnband mit Stirnlampe, orange Warnjacke mit grauen Streifen, Werkzeugtasche. Riecht nach Kalk und Schmierfett.',
    taetigkeiten: ['wartet die Schienen und Weichen der Güterröhre unter der Altstadt', 'prüft Kapseln, die hängen bleiben', 'arbeitet mit 40 Robotern und zwei Menschen'],
    lore: 'Unter Jena läuft seit 2038 die Güterröhre: Kapseln auf Schienen, drei Meter unter dem Pflaster, die Brot, Pakete und Werkzeug in jedes Viertel bringen. Seitdem fahren keine Lieferwagen mehr in die Altstadt. Nesrin ist eine von drei Menschen, die dort unten arbeiten. Ihre KI heißt Ritze, weil sie überall durchpasst. Jede Kapsel meldet ihren Inhalt in den Bestandsfunk. Fast jede. Nesrin hat angefangen, die Ausnahmen in ein Notizbuch aus Papier zu schreiben. Sie weiß noch nicht, warum.',
    gedanken: [
      { von: 0, bis: 192, text: 'Weiche 7 klemmt. Die Roboter sagen, alles in Ordnung. Weiche 7 sagt was anderes.' },
      { von: 192, bis: 232, text: 'Licht. Echtes. Und Linsen. Vor allem Linsen.' },
      { von: 232, bis: 262, text: 'Kapsel 4471: „Ersatzteile“, 81 Kilo, Ziel: Lichtturm, Ebene −3. Der Lichtturm hat keine Ebene −3.' },
      { von: 262, bis: 366, text: 'Wenn ABBE eine Stimme kriegt, wer prüft dann die Kapseln? Ich. Wie jetzt.' },
      { von: 366, bis: 420, text: 'Eisen niedrig. Linsen, sagt die Toilette. Die Toilette sollte mal in die Röhre kommen.' },
      { von: 420, bis: 600, text: 'Nachtschicht in Lobeda. Kapsel 4471 hat dort nie angehalten. Notiert.' },
    ],
  },
  ki: { name: 'Ritze' },
  tempo: 1.6,
  start: { pos: SCHACHT, versteckt: true, blick: 'SO', taetigkeit: 'In der Güterröhre (Ebene −1)' },
  tagesablauf: ({ wetter }) => {
    const regen = wetter.id === 'regen';
    return [
      { t: 192, versteckt: false, taetigkeit: 'Steigt aus dem Kapselschacht' },
      { t: 193, tu: 'strecken', dauer: 3 },
      { t: 197, geh: TUEREN.kantine, taetigkeit: 'Geht in die Kantine' },
      { t: 214, versteckt: true, taetigkeit: 'Isst in der Kantine (Linsen, viel Linsen)' },
      { t: 232, versteckt: false, geh: [33, 27], taetigkeit: 'Liest die ABBE-Säule', ...(regen ? { kleid: 'regen' } : {}) },
      { t: 249, blick: 'NO', tu: 'pruefen', dauer: 6 },
      { t: 252, denk: 'Kapsel 4471: „Ersatzteile“, 81 Kilo, Ziel: Lichtturm, Ebene −3. Der Lichtturm hat keine Ebene −3.', blase: 6 },
      { t: 260, tu: 'stehen', ki: 'Nesrin, das steht so im Bestandsfunk. Ich sehe keinen Fehler.', blase: 4 },
      { t: 265, tu: 'karte', dauer: 5, taetigkeit: 'Schreibt etwas in ein Notizbuch aus Papier' },
      { t: 272, geh: [19, 17], taetigkeit: 'Hört der Agora zu' },
      { t: 292, blick: 'W', tu: 'stehen' },
      { t: 348, tu: 'nicken', dauer: 2, denk: 'Keiner von den dreien hat nach der Röhre gefragt.', blase: 3.5 },
      { t: 356, ...klo('markt', 3, 'Auf dem Weg zur Saalbahn') },
      { t: 382, ki: 'MERIDIAN-Gesund: Eisen niedrig. Linsen, sagt sie. Oder Spinat.', blase: 4 },
      { t: 387, geh: EINSTIEG_SUED[0], taetigkeit: 'Geht zur Saalbahn nach Lobeda' },
      { t: 416, blick: 'NO', tu: 'stehen' },
      { t: 418, versteckt: true, taetigkeit: 'Fährt zur Nachtschicht nach Lobeda (Güterröhre Süd)', ...(regen ? { kleid: null } : {}) },
      { t: 425, geh: SCHACHT, flieg: true, tempo: 500 },
    ];
  },
};
