// Begegnungen am Jenaer Markt. Während einer Begegnung gelten für die beteiligten Figuren nur die Schritte hier.
import { REDNER, SITZ } from '../karte.js';
import { FELIX_WARTEN } from '../figuren/felix.js';
import { JURI_WARTEN } from '../figuren/juri.js';
import { ALLTAG } from './alltag.js';

const VOR_BUEHNE_W = [13, 17], VOR_BUEHNE_O = [17, 15];

// ---------- Die Agora, 15:00 bis 16:45 ----------
const agora = {
  id: 'agora',
  titel: 'Agora: Die Zweite Stimme',
  beschreibung: 'Drei Reden zum Volksentscheid am 4. Oktober, je eine halbe Stunde: Ilse Wendt (Mitsprachler) will ABBE eine Stimme im Stadtrat geben, eine von 47. Felix Aurand (Kuratoren) will, dass ABBE rechnet und Menschen nur noch Ziele setzen. Juri Brandt (Menschenmaß), der keine KI hat, will gar keine Maschinenstimme. ABBE moderiert über ihre Sonde, prüft Zahlen und fasst zusammen. Abstimmen darf sie nicht.',
  zeit: ['4:55', '6:06'],
  ablauf: ({ wetter }) => {
    const regen = wetter.id === 'regen';
    return {
      sonde: [
        { t: '4:56', blick: 'NO', tu: 'stehen', taetigkeit: 'Moderiert die Agora (für ABBE)' },
        { t: '4:57', sag: 'Agora, 15 Uhr. Thema: die Zweite Stimme. Drei Reden, je eine halbe Stunde. Zuerst Ilse Wendt.', blase: 5 },
        { t: '5:15.5', sag: 'Danke, Frau Wendt. Eine Zahl dazu: Ich habe mich seit 2034 in 212 Ratsfragen geirrt. Alle stehen im Bestandsfunk. Jetzt Felix Aurand.', blase: 5.5 },
        { t: '5:31.5', sag: 'Danke, Herr Aurand. Zum Schluss Juri Brandt, Menschenmaß.', blase: 3.5 },
        { t: '5:50', tu: 'scannen', dauer: 4, sag: 'Zusammenfassung: drei Meinungen, 312 Menschen hier, 8.900 zu Hause. Die Zahlen prüfe ich. Entscheiden müsst ihr. Am 4. Oktober.', blase: 6 },
      ],
      ilse: [
        { t: '4:57.5', hoehe: 0, geh: VOR_BUEHNE_W, taetigkeit: 'Redet auf der Agora (für die Zweite Stimme)', ...(regen ? { schirm: null } : {}) },
        { t: '5:00.5', geh: REDNER, hoehe: 9 },
        { t: '5:03.5', blick: 'SW', tu: 'reden', dauer: 4, sag: 'Kant sagt: Habe Mut, dich deines eigenen Verstandes zu bedienen. Er hat nicht gesagt: nur deines eigenen.', blase: 5 },
        { t: '5:08.5', tu: 'reden', dauer: 3.5, sag: 'ABBE rechnet seit acht Jahren für uns. Sie hat sich geirrt, ja. Aber sie hat es jedes Mal zugegeben. Wer von euch kann das?', blase: 5 },
        { t: '5:13', tu: 'reden', dauer: 2.5, sag: 'Eine Stimme von 47. Keine Macht. Eine Stimme.', blase: 3 },
        { t: '5:16', geh: VOR_BUEHNE_W, hoehe: 0 },
        { t: '5:18.5', geh: SITZ.agora[0], ...(regen ? { schirm: 'petrol' } : {}) },
        { t: '5:22', blick: 'NO', tu: 'sitzen', hoehe: 7, taetigkeit: 'Hört den anderen zu' },
      ],
      felix: [
        { t: '5:16', geh: VOR_BUEHNE_O, taetigkeit: 'Redet auf der Agora (für die Kuratoren)', ...(regen ? { schirm: null } : {}) },
        { t: '5:17.5', geh: REDNER, hoehe: 9 },
        { t: '5:19.5', blick: 'SW', tu: 'reden', dauer: 4, sag: 'Frau Wendt will ihr eine Stimme geben. Ich frage: Warum nur eine? Die Statik einer Brücke bestimmen wir auch nicht zu einem 47stel.', blase: 5.5 },
        { t: '5:25', tu: 'reden', dauer: 3.5, sag: 'Ihr sagt, was ihr wollt: warm, satt, gesund, frei. ABBE rechnet, wie man hinkommt. Das ist keine Herrschaft. Das ist Arbeitsteilung.', blase: 5.5 },
        { t: '5:30', tu: 'stehen', sag: 'Lass rechnen.', blase: 2 },
        { t: '5:32', geh: VOR_BUEHNE_O, hoehe: 0 },
        { t: '5:34', geh: FELIX_WARTEN, ...(regen ? { schirm: 'weiss' } : {}) },
        { t: '5:36', blick: 'W', tu: 'stehen', taetigkeit: 'Hört Juri Brandt zu' },
        { t: '5:53', geh: [JURI_WARTEN[0] + 1, JURI_WARTEN[1]], taetigkeit: 'Geht zu Juri Brandt' },
        { t: '5:58', blick: 'juri', tu: 'reden', dauer: 3, sag: 'Gute Rede. Ohne Souffleur. Respekt.', blase: 3 },
        { t: '6:04', tu: 'nicken', dauer: 2 },
      ],
      juri: [
        { t: '5:32', geh: VOR_BUEHNE_W, taetigkeit: 'Redet auf der Agora (für Menschenmaß, ohne KI)' },
        { t: '5:33.5', geh: REDNER, hoehe: 9 },
        { t: '5:35.5', blick: 'SW', tu: 'reden', dauer: 4, sag: 'Ich hab keine KI. Ich hab trotzdem hergefunden. Mit einer Karte. Und mit euch: Ich hab gefragt.', blase: 5 },
        { t: '5:40.5', tu: 'reden', dauer: 3.5, sag: 'Wer nicht frieren kann, soll nicht über Heizung abstimmen. Sie soll rechnen. Abstimmen tun die, die frieren.', blase: 5 },
        { t: '5:45.5', tu: 'winken', dauer: 2, sag: 'Und jetzt: Wer will ein Flugblatt? Aus Papier!', blase: 3 },
        { t: '5:48', geh: VOR_BUEHNE_W, hoehe: 0 },
        { t: '5:49.5', geh: JURI_WARTEN },
        { t: '5:51', blick: 'NO', tu: 'stehen', taetigkeit: 'Hört ABBEs Zusammenfassung' },
        { t: '5:57.5', blick: 'felix', tu: 'stehen' },
        { t: '6:01.5', tu: 'lachen', dauer: 2, sag: 'Und du ohne Falten im Hemd. Auch Respekt.', blase: 3 },
      ],
    };
  },
};

// ---------- Das letzte Saalebrot (Brotkiosk, 12:20) ----------
const brot = {
  id: 'brot',
  titel: 'Das letzte Saalebrot',
  beschreibung: 'Am Brotkiosk ist nur noch ein Saalebrot da. Die Verhandlungs-KIs von Tomasz (Basar) und Gerda (Hilde) bieten im Sekundentakt gegeneinander. Tomasz bricht ab, Gerda schlägt vor zu teilen, und der Kiosk schneidet das Brot in zwei Hälften. Basar vermerkt: „Verhandlung abgebrochen wegen Mitgefühl.“',
  zeit: ['3:42', '4:10'],
  ablauf: {
    tomasz: [
      { t: '3:42', blick: 'NO', tu: 'reden', dauer: 2.5, sag: 'Ein Saalebrot, bitte.', blase: 2.5, taetigkeit: 'Kauft ein Brot am Kiosk (Basar verhandelt)' },
      { t: '3:47', ki: 'Nur noch eins da. Ich biete 3,10. Gegenangebot von „Hilde“: 3,20.', blase: 4.5 },
      { t: '3:55', ki: '3,60. Hilde: 3,70. Ich gewinne das, Tomasz.', blase: 3.5 },
      { t: '3:58.5', blick: 'gerda', tu: 'reden', dauer: 3, sag: 'Basar, stopp. Aus. Die Dame zuerst.', blase: 3 },
      { t: '4:06', blick: 'NO', tu: 'reichen', dauer: 2 },
      { t: '4:08', traegt: 'brot', tu: 'nicken', dauer: 1.5, ki: 'Verhandlung abgebrochen wegen Mitgefühl. Vermerkt.', blase: 3.5 },
    ],
    gerda: [
      { t: '3:42.5', blick: 'NO', tu: 'stehen', taetigkeit: 'Kauft ein Brot am Kiosk (Hilde verhandelt)' },
      { t: '3:44', tu: 'reden', dauer: 2, sag: 'Ein Saalebrot!', blase: 2 },
      { t: '3:51.5', ki: '3,40, Gerda. Der Herr neben dir bietet mit.', blase: 3.5 },
      { t: '4:02', blick: 'tomasz', tu: 'lachen', dauer: 2.5, sag: 'Halbe-halbe, junger Mann. Hilde, sag dem Kiosk, er soll schneiden.', blase: 4 },
      { t: '4:06', blick: 'NO', tu: 'reichen', dauer: 2 },
      { t: '4:08', traegt: 'brot', tu: 'stehen' },
    ],
  },
};

// ---------- Unterschrift (Stand von Menschenmaß, 12:50) ----------
const unterschrift = {
  id: 'unterschrift',
  titel: 'Eine Unterschrift gegen die Zweite Stimme',
  beschreibung: 'Tomasz kommt mit seinem halben Brot am roten Stand vorbei. Juri will eine Unterschrift. Tomasz unterschreibt nicht, aber er teilt sein Brot.',
  zeit: ['4:10', '4:28'],
  ablauf: {
    tomasz: [
      { t: '4:10.5', geh: [41, 29], taetigkeit: 'Bleibt am Stand von Menschenmaß stehen' },
      { t: '4:16.5', blick: 'NO', tu: 'stehen' },
      { t: '4:21', tu: 'reden', dauer: 3, sag: 'Ich unterschreib nichts, was ich nicht aufschrauben kann. Aber Brot?', blase: 3.5 },
      { t: '4:25', tu: 'reichen', dauer: 2 },
    ],
    juri: [
      { t: '4:10', blick: 'SW', tu: 'stehen', traegt: 'karte' },
      { t: '4:16.5', tu: 'reden', dauer: 3, sag: 'Unterschreiben Sie gegen die Zweite Stimme? Mit Kuli, ganz altmodisch.', blase: 4 },
      { t: '4:25.5', traegt: null, tu: 'lachen', dauer: 2, sag: 'Brot nehm ich. Danke.', blase: 2.5 },
    ],
  },
};

// ---------- Durch die Brille (Stand der Erweiterten, 13:20) ----------
const durchDieBrille = {
  id: 'brille',
  titel: 'Durch die Brille',
  beschreibung: 'Malu, die diese Woche ohne KI lebt, bleibt am silbernen Stand stehen. Levin, der seine Lichtbrille nie abnimmt, bietet ihr an, durchzuschauen. Sie lehnt ab. Er fragt, wie es sich anfühlt, ohne. Sie verabreden sich für den Abend am Hanfried.',
  zeit: ['4:28', '4:46'],
  ablauf: {
    levin: [
      { t: '4:28.5', blick: 'malu', tu: 'reden', dauer: 3, sag: 'Hi. Willst du mal durchschauen? Man sieht, was der Platz denkt.', blase: 4 },
      { t: '4:37', tu: 'stehen', sag: 'Freiwillig? Wie fühlt sich das an?', blase: 3 },
      { t: '4:44', tu: 'nicken', dauer: 2, sag: 'Halb acht am Hanfried? Ich zeig dir den Weg. Ohne Brille.', blase: 4 },
    ],
    malu: [
      { t: '4:28.5', blick: 'levin', tu: 'stehen', taetigkeit: 'Redet mit dem Jungen am silbernen Stand' },
      { t: '4:33', tu: 'reden', dauer: 3, sag: 'Nein danke. Ich hab meine KI diese Woche stumm. Schulprojekt.', blase: 3.5 },
      { t: '4:41', tu: 'lachen', dauer: 2, sag: 'Leise. Und ich verlauf mich dauernd.', blase: 3 },
    ],
  },
};

// ---------- Ilse und Malu (nach der Agora, 16:50) ----------
const ilseMalu = {
  id: 'ilse-malu',
  titel: 'Diotima und Kompass',
  beschreibung: 'Nach der Agora sitzen Ilse und Malu auf derselben Bank. Malu fragt, warum Ilses KI Diotima heißt. Ilse erzählt von der Lehrerin des Sokrates, die ihm widersprochen hat. Malu erzählt, dass ihre KI stumm ist, weil sie wissen will, wohin sie ohne läuft.',
  zeit: ['6:06', '6:32'],
  ablauf: {
    malu: [
      { t: '6:07', blick: 'ilse', tu: 'sitzreden', dauer: 3, sag: 'Warum heißt Ihre KI Diotima?', blase: 3, taetigkeit: 'Redet mit Ilse Wendt' },
      { t: '6:17', tu: 'sitzreden', dauer: 3.5, sag: 'Meine heißt Kompass. Ich hab sie stumm. Ich will wissen, wo ich ohne hinlaufe.', blase: 4.5 },
      { t: '6:26.5', tu: 'sitzlachen', dauer: 2, sag: 'Hierher, offenbar.', blase: 2.5 },
    ],
    ilse: [
      { t: '6:06.5', blick: 'malu', tu: 'sitzen', taetigkeit: 'Redet mit Malu Schäfer' },
      { t: '6:11', tu: 'sitzreden', dauer: 4, sag: 'Nach einer Lehrerin. Sokrates hat von ihr gelernt, was Liebe ist. Und sie hat ihm widersprochen.', blase: 5 },
      { t: '6:23', tu: 'sitzlachen', dauer: 2.5, sag: 'Und? Wohin?', blase: 2 },
      { t: '6:29.5', ki: 'Deine Bahn nach Nord fährt um 20:15, Ilse. Du hast Zeit.', blase: 3.5 },
    ],
  },
};

// ---------- Am Hanfried (19:50) ----------
const amHanfried = {
  id: 'hanfried',
  titel: 'Am Hanfried',
  beschreibung: 'Levin kommt zur Bank am Hanfried und nimmt zum ersten Mal seit Jahren die Lichtbrille ab. Synapse ist plötzlich still. Malu sagt, Tag vier sei der schlimmste.',
  zeit: ['7:26', '7:42'],
  ablauf: {
    levin: [
      { t: '7:26', blick: 'SW', tu: 'sitzen', hoehe: 7, taetigkeit: 'Sitzt mit Malu am Hanfried' },
      { t: '7:27', tu: 'sitzreden', dauer: 3, kleid: 'ohne', sag: 'Ohne Brille. Versprochen.', blase: 3 },
      { t: '7:34.5', tu: 'sitzreden', dauer: 3, sag: 'Synapse sagt nichts. Komisch still.', blase: 3 },
    ],
    malu: [
      { t: '7:26.5', blick: 'levin', tu: 'sitzen', hoehe: 7, taetigkeit: 'Sitzt mit Levin am Hanfried' },
      { t: '7:31', tu: 'sitzlachen', dauer: 2, sag: 'Du hast ja Augen.', blase: 2.5 },
      { t: '7:38.5', tu: 'sitzreden', dauer: 2.5, sag: 'Willkommen. Tag vier ist am schlimmsten.', blase: 3.5 },
    ],
  },
};

export const BEGEGNUNGEN = [brot, unterschrift, durchDieBrille, agora, ilseMalu, amHanfried, ...ALLTAG];
