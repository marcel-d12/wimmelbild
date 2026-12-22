// Szene „Lindmoor neu“: das neu gebaute Dorf mit Straßen unter dem Lindmoorer Forst.
// Im Aufbau (siehe docs/LINDMOOR-NEU.md). Aufruf im Browser: #neu
// Abschnitt 1: Straßen, Grundstücke und Häuser. Abschnitt 2: Einrichtung. Abschnitt 3: Figuren und Grundtag.
// Abschnitt 4: Ein Durchlauf ist ein Wochentag (Montag 4. bis Sonntag 10. August 2042), siehe woche.js.
// Abschnitt 5: Entdecken. Beziehungsnetz, Fundstücke und Spurs Archiv (beziehungen.js, fundstuecke.js, spur.js),
// gespielt von src/entdecken.js.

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
import { paul, sanne } from './figuren/gaeste.js';
import { BAHN_FIGUREN } from './bahn.js';
import { WOCHE_WETTER, FAELLT, TAGE, MO, DO, parzellenZustand, tagName, tagKurz, tobiBeiMira } from './woche.js';
import { FAEDEN, ROH } from './faeden.js';
import { mitWoche } from './gedanken.js';
import { BEZIEHUNGEN, ART, STUFEN, NETZ_LAGE, GEHEIMNIS_DURCH, GEHEIMNIS_TEXT } from './beziehungen.js';
import { FUNDSTUECKE, FUND_ITEMS, fundStart } from './fundstuecke.js';
import { SPUR, ORT, SPUR_NAME, SPUR_UNTER, SPUR_GRUSS, spurNah } from './spur.js';

// Lichter: Laternen gehen morgens aus und abends an (wie am Jenaer Markt)
const morgens = 38, abends = 432;
const LICHTER = PLATZIERT.filter(p => /laterne-/.test(p.id || ''));
const weltEreignisse = LICHTER.flatMap((p, i) => [{ t: morgens + (i % 5) * .7, item: p.id, zustand: 'aus' }, { t: abends + (i % 7) * .9, item: p.id, zustand: 'an' }]);

const FORST = [jorin, moos, bruno, funke, pieps, eila, tau, knopf, borste, mux, fips, uhla, graf, bertha];
// Reihenfolge zählt für Blicke auf andere Figuren: wer angeschaut wird, steht weiter vorn
const DORF = [gerold, wanda, gitte, mira, tobi, kalle, wiebke, tilde, krume, finn, yusuf, selma, hanne, ines, lene, adomeit,
  ruben, aurel, bernd, jonte, pit, imke, kiepe, kraxe, paul, sanne, ...BAHN_FIGUREN];

export default {
  kopf: { titel: 'Lindmoor, 2042', untertitel: 'Die Woche vor der Abstimmung. Ein Tag im Dorf: Arbeit, Homeoffice, Essen, Pausen, Begegnungen' },
  loop: 600,
  groesse: GROESSE,
  start: [36, 112],
  boden,
  items: [...PLATZIERT, ...gruen(), ...FUND_ITEMS],
  // Jorins Hütte im Forst ist auch ein Haus: Dach abnehmbar, Wände werden niedrig, Figuren drinnen sichtbar
  haeuser: [HUETTE, ...HAEUSER],
  effekte: EFFEKTE,
  // Gedanken je Wochentag und „Heute, …“ im Steckbrief (gedanken.js)
  figuren: [...FORST, ...DORF].map(mitWoche),
  // Montag geht Mira nach den Pilzen nicht zu Jorin, sondern ins Gasthaus (faeden.js: „Das Tablett“)
  begegnungen: [miraPilze, jorinKueche, { ...apfel, wenn: (ctx) => ctx.k !== MO && (!apfel.wenn || apfel.wenn(ctx)) }, funkeBrot,
    ...ALLTAG.filter(b => /^f-/.test(b.id)), ...FAEDEN],
  weltEreignisse,
  suchauftraege: [],
  ortswissen: '',
  // Sieben Durchläufe: die Woche bis zur Abstimmung. Montag bis Samstag fällt Jorin eine Fichte der
  // Wechselparzelle (FAELLT in woche.js), am Sonntag ist er im Dorf.
  varianten: 7,
  kontext: (k) => {
    const p = FAELLT[k] ?? 0;
    return { k, tag: TAGE[k], faellt: FAELLT[k] != null, baum: FAELLT[k] != null ? 'parzelle-' + p : null, baumPos: PARZELLE[p], nr: 312 + p, wetter: wetterFuer(k, TAG, WOCHE_WETTER) };
  },
  startZustaende: ({ k }) => ({
    ...Object.fromEntries(PARZELLE.map((_, i) => ['parzelle-' + i, parzellenZustand(i, k)])),
    // Tobi wacht Montag bis Donnerstag bei Mira auf, Freitag bis Sonntag bei Ruben
    'bett-tobi-mira': tobiBeiMira(k) || k === DO ? 'belegt' : 'leer',
    'bett-tobi': tobiBeiMira(k) || k === DO ? 'leer' : 'belegt',
    // Aurel kommt Montag mit dem Zug, ab Dienstag wacht er in Zimmer 1 auf
    'bett-aurel': k === MO ? 'leer' : 'belegt',
    // Fundstücke liegen nur an ihren Tagen herum (fundstuecke.js)
    ...fundStart(k),
  }),
  // Tagesanzeige: „Mittwoch, 6. August 2042 · Regen · noch 4 Tage bis zur Abstimmung“
  tagName: (k, wetter) => tagName(k, wetter),
  tagKurz: (k, wetter) => tagKurz(k, wetter),
  tag: TAG,
  // Abschnitt 5: Entdecken (src/entdecken.js). Die Szenen sind die Fäden der Woche (k = Wochentag) und Miras
  // tägliche Pilze bei Jorin (k: null, jeden Tag).
  entdecken: {
    szenen: [
      ...ROH.map(d => ({ id: d.id, titel: d.titel, beschreibung: d.beschreibung, k: d.k, t: d.t, wer: d.wer })),
      { id: 'mira-pilze', titel: miraPilze.titel, beschreibung: miraPilze.beschreibung, k: null, t: 154, wer: ['mira', 'jorin'] },
    ],
    beziehungen: BEZIEHUNGEN, art: ART, stufen: STUFEN, lage: NETZ_LAGE, geheimnisDurch: GEHEIMNIS_DURCH, geheimnisText: GEHEIMNIS_TEXT,
    fundstuecke: FUNDSTUECKE,
    spur: { name: SPUR_NAME, unter: SPUR_UNTER, gruss: SPUR_GRUSS, szenen: SPUR, ort: ORT, nah: spurNah },
    tage: TAGE, datum: (k) => `${4 + k}. August`,
  },
  gruesse: { fremde: true, uhr: uhrBei, kennen: () => true },
};
