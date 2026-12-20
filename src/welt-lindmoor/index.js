// Szene „Lindmoor neu“: das neu gebaute Dorf mit Straßen unter dem Lindmoorer Forst.
// Im Aufbau (siehe docs/LINDMOOR-NEU.md). Aufruf im Browser: #neu
// Abschnitt 1: Straßen, Grundstücke und Häuser. Figuren kommen in Abschnitt 3.

import { GROESSE, PLATZIERT, HAEUSER, EFFEKTE, boden, gruen } from './karte.js';
import { TAG, uhrBei } from '../world/tag.js';
import { wetterFuer } from '../world/wetter.js';

// Lichter: Laternen gehen morgens aus und abends an (wie am Jenaer Markt)
const morgens = 38, abends = 432;
const LICHTER = PLATZIERT.filter(p => /laterne-/.test(p.id || ''));
const weltEreignisse = LICHTER.flatMap((p, i) => [{ t: morgens + (i % 5) * .7, item: p.id, zustand: 'aus' }, { t: abends + (i % 7) * .9, item: p.id, zustand: 'an' }]);

export default {
  kopf: { titel: 'Lindmoor, 2042', untertitel: 'Die Woche vor der Abstimmung. Das Dorf im Aufbau: Straßen, Grundstücke und Häuser' },
  loop: 600,
  groesse: GROESSE,
  start: [36, 112],
  boden,
  items: [...PLATZIERT, ...gruen()],
  haeuser: HAEUSER,
  effekte: EFFEKTE,
  figuren: [],
  begegnungen: [],
  weltEreignisse,
  suchauftraege: [],
  ortswissen: '',
  varianten: 4,
  kontext: (k) => ({ k, wetter: wetterFuer(k, TAG) }),
  tag: TAG,
  gruesse: { fremde: true, uhr: uhrBei, kennen: () => true },
};
