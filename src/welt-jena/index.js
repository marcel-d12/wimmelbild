// Szene 2: Der Jenaer Markt, 2042. Gleicher Tag wie in Lindmoor (gleiche Uhr, gleiches Wetter),
// zehn Minuten Loop, vier Durchläufe mit vier Wettern. Aufruf im Browser: #jena
//
// Neue Figur: Datei in figuren/ anlegen und unten eintragen. Begegnungen in begegnungen/.

import { GROESSE, PLATZIERT, EFFEKTE, boden, park } from './karte.js';
import { BAHN_FIGUREN } from './bahn.js';
import { TAG, uhrBei } from '../world/tag.js';
import { wetterFuer } from '../world/wetter.js';
import { FIGUREN } from './figuren/index.js';
import { BEGEGNUNGEN } from './begegnungen/index.js';
import { SUCHAUFTRAEGE } from './suchen.js';
import { ORTSWISSEN } from './wissen.js';

// Lichter: Laternen und Fenster gehen morgens aus und abends an, die Turmfarm leuchtet nachts rosa
const morgens = 38, abends = 432;
const LICHTER = PLATZIERT.filter(p => /^laterne-/.test(p.id || '') || p.zustand === 'nacht');
const weltEreignisse = LICHTER.flatMap((p, i) => {
  const an = p.item === 'stadtlaterne' ? 'an' : 'nacht', aus = p.item === 'stadtlaterne' ? 'aus' : 'tag';
  return [{ t: morgens + (i % 5) * .7, item: p.id, zustand: aus }, { t: abends + (i % 7) * .9, item: p.id, zustand: an }];
});

export default {
  kopf: { titel: 'Jenaer Markt, 2042', untertitel: 'Ein Tag in Jena, vier Monate vor dem Volksentscheid über die Zweite Stimme' },
  loop: 600,
  groesse: GROESSE,
  start: [30, 26],
  boden,
  items: [...PLATZIERT, ...park()],
  haeuser: [],
  effekte: EFFEKTE,
  figuren: [...FIGUREN, ...BAHN_FIGUREN],
  begegnungen: BEGEGNUNGEN,
  weltEreignisse,
  suchauftraege: SUCHAUFTRAEGE,
  ortswissen: ORTSWISSEN,
  varianten: 4,
  kontext: (k) => ({ k, wetter: wetterFuer(k, TAG) }),
  tag: TAG,
  // Grüßen im Vorbeigehen: In der Stadt grüßt man nur, wen man kennt.
  gruesse: { fremde: false, uhr: uhrBei, kennen: (a, b) => KENNT.has(a.id + ',' + b.id) || KENNT.has(b.id + ',' + a.id) },
};

// Wer kennt wen? Die Stammgäste des Markts kennen sich alle, dazu einzelne Paare.
const STAMM = ['gerda', 'tomasz', 'ilse', 'juri', 'aylin', 'nesrin', 'katrin', 'ida'];
const KENNT = new Set([
  ...STAMM.flatMap(a => STAMM.map(b => a + ',' + b)),
  'felix,ilse', 'felix,juri', 'felix,nesrin', 'aylin,mats', 'katrin,mats', 'malu,levin', 'ole,tomasz', 'selma,ilse', 'hanna,nesrin',
]);
