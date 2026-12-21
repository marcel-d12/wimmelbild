// Szene „Lindmoor neu“: das neu gebaute Dorf mit Straßen unter dem Lindmoorer Forst.
// Im Aufbau (siehe docs/LINDMOOR-NEU.md). Aufruf im Browser: #neu
// Abschnitt 1: Straßen, Grundstücke und Häuser. Abschnitt 2: Einrichtung. Abschnitt 3: Figuren und Grundtag.

import { GROESSE, PLATZIERT, HAEUSER, EFFEKTE, boden, gruen } from './karte.js';
import { TAG, uhrBei } from '../world/tag.js';
import { wetterFuer } from '../world/wetter.js';
import { PARZELLE, HUETTE } from '../world/karte.js';

// Der Forst bleibt, wie er war: Jorin, Moos, Bruno, Funke und die Tiere
import jorin from '../world/figuren/jorin.js';
import moos from '../world/figuren/moos.js';
import bruno from '../world/figuren/bruno.js';
import funke from '../world/figuren/funke.js';
import { eila, tau, knopf, pieps, borste, mux, fips, uhla, graf, bertha } from '../world/figuren/tiere.js';
import miraPilze from '../world/begegnungen/mira-pilze.js';
import apfel from '../world/begegnungen/apfel.js';
import jorinKueche from '../world/begegnungen/jorin-kueche.js';
import funkeBrot from '../world/begegnungen/funke-brot.js';
import { ALLTAG } from '../world/begegnungen/alltag.js';

// Das Dorf
import { gerold, wanda, gitte, mira, tobi, kalle, wiebke } from './figuren/oberdorf.js';
import { tilde, krume, finn, yusuf, selma, hanne, ines, lene, adomeit } from './figuren/mitte.js';
import { ruben, aurel, bernd, jonte, pit, imke, kiepe, kraxe } from './figuren/unterdorf.js';
import { BAHN_FIGUREN } from './bahn.js';

// Lichter: Laternen gehen morgens aus und abends an (wie am Jenaer Markt)
const morgens = 38, abends = 432;
const LICHTER = PLATZIERT.filter(p => /laterne-/.test(p.id || ''));
const weltEreignisse = LICHTER.flatMap((p, i) => [{ t: morgens + (i % 5) * .7, item: p.id, zustand: 'aus' }, { t: abends + (i % 7) * .9, item: p.id, zustand: 'an' }]);

const FORST = [jorin, moos, bruno, funke, pieps, eila, tau, knopf, borste, mux, fips, uhla, graf, bertha];
// Reihenfolge zählt für Blicke auf andere Figuren: wer angeschaut wird, steht weiter vorn
const DORF = [gerold, wanda, gitte, mira, tobi, kalle, wiebke, tilde, krume, finn, yusuf, selma, hanne, ines, lene, adomeit,
  ruben, aurel, bernd, jonte, pit, imke, kiepe, kraxe, ...BAHN_FIGUREN];

export default {
  kopf: { titel: 'Lindmoor, 2042', untertitel: 'Die Woche vor der Abstimmung. Ein Tag im Dorf: Arbeit, Homeoffice, Essen, Pausen, Begegnungen' },
  loop: 600,
  groesse: GROESSE,
  start: [36, 112],
  boden,
  items: [...PLATZIERT, ...gruen()],
  // Jorins Hütte im Forst ist auch ein Haus: Dach abnehmbar, Wände werden niedrig, Figuren drinnen sichtbar
  haeuser: [HUETTE, ...HAEUSER],
  effekte: EFFEKTE,
  figuren: [...FORST, ...DORF],
  begegnungen: [miraPilze, jorinKueche, apfel, funkeBrot, ...ALLTAG.filter(b => /^f-/.test(b.id))],
  weltEreignisse,
  suchauftraege: [],
  ortswissen: '',
  // Wechselparzelle im Forst (wie im alten Lindmoor): jeden Tag fällt Jorin eine andere Fichte
  varianten: PARZELLE.length,
  kontext: (k) => ({ k, baum: 'parzelle-' + k, baumPos: PARZELLE[k], nr: 312 + k, wetter: wetterFuer(k, TAG) }),
  startZustaende: ({ k }) => Object.fromEntries(PARZELLE.map((_, i) => ['parzelle-' + i, ['steht', 'setzling', 'jung', 'halb'][(k - i + PARZELLE.length) % PARZELLE.length]])),
  tag: TAG,
  gruesse: { fremde: true, uhr: uhrBei, kennen: () => true },
};
