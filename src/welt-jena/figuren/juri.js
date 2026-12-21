import { vorlage } from '../../catalog/figuren.js';
import { STAENDE, TUEREN, RAND } from '../karte.js';

// Juri Brandt, 34, Zimmermann aus Kahla, Menschenmaß. Hat keine persönliche KI.
// Kommt morgens zu Fuß, betreut den roten Stand, redet als Letzter auf der Agora, geht abends zu Fuß heim.
const [mx, my] = STAENDE.menschenmass;
export const JURI_WARTEN = [11, 17];   // westlich vor der Bühne
export default {
  id: 'juri',
  name: 'Juri Brandt',
  art: 'mensch',
  aussehen: vorlage('waldarbeiter', {
    koerper: 'kraeftig', haut: 'oliv',
    haar: { stil: 'wuschel', farbe: 'schwarz' }, bart: 'voll',
    oberteil: { stil: 'weste', farbe: 'rot', farbe2: 'creme' }, hose: { stil: 'hose', farbe: 'schwarz' },
    kopf: { stil: 'keine' }, schuhe: 'leder',
    extras: ['tasche:leder'],
  }),
  profil: {
    typ: 'Zimmermann, Sprecher von Menschenmaß',
    alter: 34,
    charakter: ['laut', 'herzlich', 'stur', 'schreibt alles mit Bleistift', 'kann jeden Dachstuhl in Jena aus dem Kopf zeichnen'],
    aussehen: 'Breit, schwarze Locken, Vollbart, rote Zunftweste über einem cremefarbenen Hemd, Lederumhängetasche voller Flugblätter. Kein Ohrstöpsel, keine Brille, kein Ring.',
    taetigkeiten: ['betreut den Stand von Menschenmaß', 'verteilt Flugblätter auf Hanfpapier', 'baut Dachstühle, mit der Hand und mit Robotern, die er „Kollegen“ nennt'],
    lore: 'Juri ist Zimmermann. Er hat 2037 seine persönliche KI abgeschaltet, nachdem sie seiner Mutter im Pflegeheim drei Wochen lang erzählt hatte, er sei „gerade beschäftigt“, während er in Wahrheit auf dem Dach eines Kindergartens stand und gar nicht gefragt worden war. Seitdem lebt er ohne. Er findet sich zurecht, mit Papierkarten, mit Bleistift und mit Leuten, die er fragt. Menschenmaß ist gegen die Zweite Stimme: Wer nicht frieren, nicht hungern und nicht sterben kann, soll über Heizung, Brot und Krankenhäuser nicht abstimmen. Juri arbeitet trotzdem jeden Tag mit Robotern. Er sagt, das sei kein Widerspruch: Ein Hammer stimmt auch nicht ab.',
    gedanken: [
      { von: 0, bis: 95, text: 'Elf Kilometer von Kahla. Zu Fuß. Die Saale riecht nach Mai.' },
      { von: 95, bis: 180, text: '218 Flugblätter. Jedes von Hand nummeriert. Wer eins wegwirft, wirft eine Nummer weg.' },
      { von: 180, bis: 210, text: 'Das Klo am Markt misst Zucker und Eisen und meldet alles. Ich geh ins Café.' },
      { von: 210, bis: 290, text: 'Der Kurator hat ein schönes Hemd. Ich hab ein Argument.' },
      { von: 290, bis: 332, text: 'Nicht schreien, Juri. Langsam. Die Leute hören nicht zu, wenn man schreit.' },
      { von: 332, bis: 366, text: 'Eine halbe Stunde ohne Souffleur im Ohr. Das kann hier keiner mehr außer mir.' },
      { von: 366, bis: 600, text: '41 Flugblätter weg, 3 Unterschriften. Für einen Dienstag gut.' },
    ],
  },
  tempo: 1.7,
  start: { pos: RAND.west, versteckt: true, blick: 'SO', taetigkeit: 'Zu Hause in Kahla' },
  tagesablauf: ({ wetter }) => {
    const regen = wetter.id === 'regen';
    return [
      { t: 64, versteckt: false, taetigkeit: 'Kommt zu Fuß aus Kahla (11 Kilometer)' },
      { t: 65, geh: [mx, my - 1], taetigkeit: 'Baut den Stand von Menschenmaß auf' },
      { t: 96, blick: 'SW', tu: 'geben', dauer: 4 },
      { t: 101, tu: 'sammeln', dauer: 6 },
      { t: 108, tu: 'stehen', taetigkeit: 'Verteilt Flugblätter am Stand von Menschenmaß', traegt: 'karte' },
      { t: 118, tu: 'winken', dauer: 2, sag: 'Ein Flugblatt? Aus Papier. Es piept nicht.', blase: 3.5 },
      { t: 150, tu: 'reden', dauer: 4, sag: 'Lesen Sie es mit den Augen, nicht mit der Brille!', blase: 3.5 },
      { t: 180, geh: TUEREN['cafe-hegel'], traegt: null, taetigkeit: 'Geht im Café Hegel aufs Klo (dort misst niemand etwas)' },
      { t: 201, versteckt: true },
      { t: 205, versteckt: false, geh: [mx, my - 1], taetigkeit: 'Zurück am Stand' },
      { t: 227, blick: 'SW', tu: 'stehessen', dauer: 10, taetigkeit: 'Isst sein Brot von zu Hause (Schmalz, Gurke)' },
      // 4:10 – 4:27: Tomasz kommt an den Stand (Begegnung „Unterschrift“)
      { t: 268, geh: JURI_WARTEN, taetigkeit: 'Geht zur Agora', ...(regen ? { kleid: 'regen' } : {}) },
      { t: 292, blick: 'NO', tu: 'stehen' },
      // 4:55 – 6:06: Begegnung „Agora“
      { t: 367, geh: [mx, my - 1], taetigkeit: 'Zurück zum Stand' },
      { t: 388, blick: 'SW', tu: 'sammeln', dauer: 7, taetigkeit: 'Baut den Stand ab' },
      { t: 396, geh: RAND.west, taetigkeit: 'Geht zu Fuß heim nach Kahla', traegt: 'karte' },
      { t: 424, versteckt: true, traegt: null, taetigkeit: 'Zu Hause in Kahla', ...(regen ? { kleid: null } : {}) },
    ];
  },
};
