// Die Welt: hier wird alles zusammengesteckt.
// Neue Figur: Datei in figuren/ anlegen und unten eintragen.
// Neue Begegnung: Datei in begegnungen/ anlegen und unten eintragen.

import { GROESSE, PLATZIERT, boden, wald } from './karte.js';
import jorin from './figuren/jorin.js';
import moos from './figuren/moos.js';
import mira from './figuren/mira.js';
import funke from './figuren/funke.js';
import knopf from './figuren/knopf.js';
import { eila, tau } from './figuren/rehe.js';
import miraPilze from './begegnungen/mira-pilze.js';
import funkeBrot from './begegnungen/funke-brot.js';

export default {
  titel: 'Lindmoorer Forst, 2042',
  untertitel: 'Ein Tag im Leben von Jorin Holt, Holzfäller',
  loop: 600, // Sekunden (10 Minuten)
  groesse: GROESSE,
  boden,
  items: [...PLATZIERT, ...wald()],
  figuren: [jorin, moos, mira, funke, knopf, eila, tau],
  begegnungen: [miraPilze, funkeBrot],
  weltEreignisse: [],

  // Tageslicht über den Loop: t (Sekunden) -> Uhrzeit und Lichtstimmung
  tag: [
    { t: 0, uhr: 5.5, farbe: '20,24,70', dunkel: 0.55 },
    { t: 30, uhr: 6.5, farbe: '255,120,150', dunkel: 0.22 },
    { t: 70, uhr: 8, farbe: '255,240,220', dunkel: 0 },
    { t: 360, uhr: 17, farbe: '255,240,220', dunkel: 0 },
    { t: 400, uhr: 19, farbe: '255,140,60', dunkel: 0.16 },
    { t: 440, uhr: 20.5, farbe: '90,50,140', dunkel: 0.42 },
    { t: 480, uhr: 22, farbe: '14,18,60', dunkel: 0.62 },
    { t: 560, uhr: 27.5, farbe: '14,18,60', dunkel: 0.62 },
    { t: 600, uhr: 29.5, farbe: '20,24,70', dunkel: 0.55 },
  ],
};
