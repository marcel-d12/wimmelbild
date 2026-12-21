import { vorlage } from '../../catalog/figuren.js';
import { STAENDE, TUEREN, KIOSK_KUNDE } from '../karte.js';

// Tomasz Wilk, 52, Meister im Reparaturhaus. Bringt morgens einen Roboterarm in die Bibliothek der Dinge,
// feilscht mittags (über seine KI Basar) um das letzte Saalebrot und schaut nachmittags der Agora zu.
export const TOMASZ_AGORA = [17, 18];
const [ax, ay] = STAENDE.mitsprache;
export default {
  id: 'tomasz',
  name: 'Tomasz Wilk',
  art: 'mensch',
  aussehen: vorlage('waldarbeiter', {
    koerper: 'normal', haut: 'hell',
    haar: { stil: 'glatze', farbe: 'grau' }, bart: 'voll',
    oberteil: { stil: 'kariert', farbe: 'blau', farbe2: 'nacht' }, hose: { stil: 'latzhose', farbe: 'grau' },
    kopf: { stil: 'muetze', farbe: 'orange' }, schuhe: 'anthrazit',
    extras: ['tasche:leder'],
  }),
  profil: {
    typ: 'Meister im Reparaturhaus',
    alter: 52,
    charakter: ['ruhig', 'gerecht', 'misstraut allem, was man nicht aufschrauben kann', 'hat eine Schwäche für alte Frauen mit Hüten'],
    aussehen: 'Glatze unter einer orangen Strickmütze, grauer Vollbart, blau karierte Arbeitshemd, graue Latzhose voller Taschen, in jeder ein Schraubendreher.',
    taetigkeiten: ['repariert alles, was sich öffnen lässt', 'bringt Leihgeräte in die Bibliothek der Dinge', 'bildet Lehrlinge aus, menschliche und andere'],
    lore: 'Tomasz kam 2019 aus Wrocław nach Jena, als Mechatroniker bei einem Zulieferer, der 2031 zumachte. Statt umzuschulen, hat er mit drei Kollegen das Reparaturhaus gegründet, ein Jahr nach dem Recht auf Reparatur. Heute hat es drei Etagen. Seine Verhandlungs-KI heißt Basar und ist auf „hart“ eingestellt, weil Tomasz selbst zu weich ist. Er weiß das und schämt sich ein bisschen dafür. Zur Zweiten Stimme sagt er: Mir ist egal, wer abstimmt, solange man es aufschrauben kann.',
    gedanken: [
      { von: 0, bis: 90, text: 'Zzz … Lager 3, das Kugellager … zzz.' },
      { von: 90, bis: 150, text: 'Roboterarm Nummer 12 zurück. Der Greifer hakt. Hab ihn gerichtet, ohne zu fragen.' },
      { von: 150, bis: 222, text: 'Ein Saalebrot für den Feierabend. Basar wird wieder übertreiben.' },
      { von: 222, bis: 260, text: 'Die alte Dame wollte das Brot mehr als ich. Das sieht man, dafür braucht man keine KI.' },
      { von: 260, bis: 296, text: 'Der Zimmermann will eine Unterschrift. Ich unterschreibe nichts, was ich nicht reparieren kann.' },
      { von: 296, bis: 366, text: 'Alle drei haben ein bisschen recht. Das ist das Schlimmste an Politik.' },
      { von: 366, bis: 600, text: 'Werkbank 4, der Staubsauger von Frau Möbius. Morgen. Oder jetzt.' },
    ],
  },
  ki: { name: 'Basar' },
  tempo: 1.5,
  start: { pos: TUEREN.reparaturhaus, versteckt: true, blick: 'SO', taetigkeit: 'Im Reparaturhaus' },
  tagesablauf: ({ wetter }) => {
    const regen = wetter.id === 'regen';
    return [
      { t: 88, versteckt: false, taetigkeit: 'Bringt einen Roboterarm in die Bibliothek der Dinge', traegt: 'schrauber' },
      { t: 89, geh: TUEREN.bibliothek },
      { t: 121, versteckt: true },
      { t: 128, versteckt: false, traegt: null, geh: [ax + 1, ay + 1], taetigkeit: 'Schaut beim Stand der Mitsprachler vorbei' },
      { t: 135, blick: 'NO', tu: 'stehen' },
      { t: 137, tu: 'reden', dauer: 4, sag: 'Wer repariert ABBE, wenn sie kaputtgeht? Sie selbst?', blase: 4 },
      { t: 148, tu: 'nicken', dauer: 3, sag: 'Hm. Ich schau mir das an. Mit dem Schraubendreher.', blase: 3.5 },
      { t: 153, geh: TUEREN.reparaturhaus, taetigkeit: 'Zurück ins Reparaturhaus' },
      { t: 183, versteckt: true, taetigkeit: 'Repariert einen Staubsaugerroboter' },
      { t: 194, versteckt: false, geh: [KIOSK_KUNDE[0] - 1, KIOSK_KUNDE[1]], taetigkeit: 'Holt sich ein Brot zum Feierabend', ...(regen ? { kleid: 'regen' } : {}) },
      // 3:42 – 4:12: Begegnung „Das letzte Saalebrot“
      // 4:10 – 4:27: Begegnung „Unterschrift“
      { t: 270, geh: TOMASZ_AGORA, traegt: 'brot', taetigkeit: 'Schaut der Agora zu' },
      { t: 294, blick: 'NO', tu: 'stehen' },
      { t: 336, tu: 'nicken', dauer: 3 },
      { t: 356, tu: 'stehen', denk: 'Alle drei haben ein bisschen recht. Das ist das Schlimmste an Politik.', blase: 4 },
      { t: 368, geh: TUEREN.reparaturhaus, taetigkeit: 'Zurück ins Reparaturhaus' },
      { t: 390, versteckt: true, traegt: null, taetigkeit: 'Repariert noch den Staubsauger von Frau Möbius', ...(regen ? { kleid: null } : {}) },
    ];
  },
};
