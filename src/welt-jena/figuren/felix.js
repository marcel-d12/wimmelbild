import { vorlage } from '../../catalog/figuren.js';
import { STAENDE, TUEREN, LICHTTURM_TUER } from '../karte.js';

// Felix Aurand, 46, Physiker im Lichtturm, bekanntester Kopf der Kuratoren. Arbeitet nachts,
// kommt mittags heraus, isst in der Kantine, betreut den Stand und redet als Zweiter auf der Agora.
const [kx, ky] = STAENDE.kuratoren;
export const FELIX_WARTEN = [18, 15];   // östlich der Bühne, auf dem Pflaster
export default {
  id: 'felix',
  name: 'Felix Aurand',
  art: 'mensch',
  aussehen: vorlage('forscherin', {
    koerper: 'schmal', haut: 'rosig',
    haar: { stil: 'kurz', farbe: 'hellblond' }, bart: 'kurz',
    oberteil: { stil: 'hemd', farbe: 'weiss' }, hose: { stil: 'hose', farbe: 'anthrazit' },
    kopf: { stil: 'keine' }, schuhe: 'anthrazit',
    extras: ['brille'],
  }),
  profil: {
    typ: 'Physiker im Lichtturm, Kurator',
    alter: 46,
    charakter: ['freundlich', 'ungeduldig mit Gefühlen in Debatten', 'glaubt an Zahlen wie andere an Gott', 'gießt heimlich Blumen in der Turmfarm'],
    aussehen: 'Schmal, hellblonde kurze Haare, Bart, weißes Hemd mit hochgekrempelten Ärmeln, dunkle Hose. Eine dünne Brille, die keine Lichtbrille ist. Darauf legt er Wert.',
    taetigkeiten: ['verteilt nachts die Rechenlast im Lichtturm', 'betreut mittags den Stand der Kuratoren', 'spricht auf der Agora gegen „halbe Lösungen“'],
    lore: 'Felix ist in Lobeda aufgewachsen und hat am Abbe-Zentrum Physik studiert. Seit 2037 arbeitet er im Lichtturm in der Lastverteilung: Er sorgt dafür, dass ABBE ihre Rechenzeit gerecht verteilt, zwischen Bahn, Krankenhaus, Wetter und Stadtrat. Er hat gesehen, wie oft ABBE recht hatte, wenn Menschen sich stritten, und wie viel es gekostet hat, bis sie es zugaben. Deshalb ist er Kurator: Die Menschen sollen sagen, was sie wollen, und ABBE soll rechnen, wie man hinkommt. Seine KI heißt Prisma. Er hat sie so eingestellt, dass sie ihm nie schmeichelt. Was er nicht erzählt: Manche Rechenaufträge im Lichtturm haben keine Absender. Er hat einmal nachgefragt. Die Antwort kam nicht von ABBE.',
    gedanken: [
      { von: 0, bis: 200, text: 'Last bei 71 Prozent. Die Wetter-KI rechnet wieder doppelt. Ich lass sie.' },
      { von: 200, bis: 238, text: 'Linsenbraten. Wird von Woche zu Woche besser. Wer optimiert das eigentlich?' },
      { von: 238, bis: 290, text: 'Lass rechnen. Zwei Worte, und trotzdem missverstehen sie es alle.' },
      { von: 290, bis: 333, text: 'Nicht belehren. Nicht belehren. Nicht belehren.' },
      { von: 333, bis: 366, text: 'Er hat keine KI und redet besser als ich. Das ärgert mich mehr, als es sollte.' },
      { von: 366, bis: 600, text: 'Auftrag 88-Ost wieder ohne Absender. 4 Prozent der Nacht. Ich frage nicht mehr.' },
    ],
  },
  ki: { name: 'Prisma' },
  tempo: 1.6,
  start: { pos: LICHTTURM_TUER, versteckt: true, blick: 'SO', taetigkeit: 'Arbeitet im Lichtturm (Lastverteilung)' },
  tagesablauf: ({ wetter }) => {
    const regen = wetter.id === 'regen';
    return [
      { t: 198, versteckt: false, blick: 'SO', taetigkeit: 'Kommt zur Mittagspause aus dem Lichtturm' },
      { t: 199, tu: 'strecken', dauer: 2.5 },
      { t: 202, geh: TUEREN.kantine, taetigkeit: 'Geht in die Kantine Zur Linse' },
      { t: 220, versteckt: true, taetigkeit: 'Isst in der Kantine (Linsenbraten, Turmsalat)' },
      { t: 238, versteckt: false, geh: [kx, ky - 1], taetigkeit: 'Betreut den Stand der Kuratoren' },
      { t: 248, blick: 'SW', tu: 'stehen' },
      { t: 252, tu: 'reden', dauer: 4, sag: 'Lass rechnen! Sie entscheidet nicht für dich. Sie rechnet, was du willst.', blase: 4.5 },
      { t: 262, ki: 'Felix, drei Leute sind stehen geblieben. Zwei davon sind Touristen aus Erfurt.', blase: 4 },
      { t: 268, tu: 'lachen', dauer: 2, sag: 'Erfurt zählt auch, Prisma.', blase: 3 },
      { t: 275, geh: FELIX_WARTEN, taetigkeit: 'Wartet neben der Agora auf seinen Auftritt', ...(regen ? { schirm: 'weiss' } : {}) },
      { t: 293, blick: 'W', tu: 'stehen' },
      // 4:55 – 6:06: Begegnung „Agora“
      { t: 367, geh: LICHTTURM_TUER, taetigkeit: 'Zurück in den Lichtturm', ...(regen ? { schirm: 'weiss' } : {}) },
      { t: 381, versteckt: true, taetigkeit: 'Arbeitet im Lichtturm (Lastverteilung, Nachtschicht)', ...(regen ? { schirm: null } : {}) },
    ];
  },
};
