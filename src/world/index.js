// Die Welt: hier wird alles zusammengesteckt.
// Neue Figur: Datei in figuren/ anlegen und unten eintragen.
// Neue Begegnung: Datei in begegnungen/ anlegen und unten eintragen.

import { GROESSE, PLATZIERT, PARZELLE, HAEUSER, EFFEKTE, boden, wald } from './karte.js';
import jorin from './figuren/jorin.js';
import moos from './figuren/moos.js';
import bruno from './figuren/bruno.js';
import mira from './figuren/mira.js';
import funke from './figuren/funke.js';
import { eila, tau, knopf, pieps, borste, mux, fips, uhla, graf, bertha } from './figuren/tiere.js';
import miraPilze from './begegnungen/mira-pilze.js';
import { ALLTAG } from './begegnungen/alltag.js';
import jorinKueche from './begegnungen/jorin-kueche.js';
import apfel from './begegnungen/apfel.js';
import funkeBrot from './begegnungen/funke-brot.js';
import tilde from './figuren/dorf-tilde.js';
import krume from './figuren/dorf-krume.js';
import yusuf from './figuren/dorf-yusuf.js';
import hanne from './figuren/dorf-hanne.js';
import ines from './figuren/dorf-ines.js';
import lene from './figuren/dorf-lene.js';
import bernd from './figuren/dorf-bernd.js';
import jonte from './figuren/dorf-jonte.js';
import { frieda, kluck, paula, socke, klapper, adele } from './figuren/dorf-tiere.js';
import { kiepe, kraxe, wiebke } from './figuren/karawane.js';
import { paul, sanne } from './figuren/wanderer.js';
import { BAHN_FIGUREN } from './bahn.js';
import dorfBroetchen from './begegnungen/dorf-broetchen.js';
import dorfTauschmarkt from './begegnungen/dorf-tauschmarkt.js';
import dorfNiesen from './begegnungen/dorf-niesen.js';
import dorfRadio from './begegnungen/dorf-radio.js';
import dorfWasserkocher from './begegnungen/dorf-wasserkocher.js';
import dorfReparatur from './begegnungen/dorf-reparatur.js';
import dorfDorfrat from './begegnungen/dorf-dorfrat.js';
import { wandererRehe, wandererJorin, wandererBroetchen } from './begegnungen/wanderer.js';
import { karawaneHof, karawaneBrot, karawaneAnkunft, karawaneKnie } from './begegnungen/karawane.js';
import { wetterFuer } from './wetter.js';

// Tageslicht über den Loop (gilt für alle Szenen): siehe tag.js
import { TAG, uhrBei } from './tag.js';
export { TAG };

export default {
  titel: 'Lindmoorer Forst, 2042',
  untertitel: 'Ein Tag im Leben von Jorin Holt, Holzfäller, und dem Dorf Lindmoor',
  loop: 600, // Sekunden (10 Minuten) = ein Tag
  groesse: GROESSE,
  start: [41, 42], // Kamera beim ersten Öffnen
  boden,
  items: [...PLATZIERT, ...wald()],
  haeuser: HAEUSER,
  effekte: EFFEKTE,
  figuren: [
    jorin, moos, bruno, mira, funke, pieps, eila, tau, knopf, borste, mux, fips, uhla, graf, bertha,
    // Lindmoor (Dorf im Süden)
    tilde, krume, yusuf, hanne, ines, lene, bernd, jonte, frieda, kluck, paula, socke, klapper, adele,
    // Besucher: die Abhol-Karawane der Forstgenossenschaft (nachts)
    wiebke, kiepe, kraxe,
    // Besucher: das verirrte Wandererpaar (tagsüber)
    paul, sanne,
    // Die Holzlandbahn am Halt Lindmoor Süd (drei Wagenteile)
    ...BAHN_FIGUREN,
  ],
  begegnungen: [
    miraPilze, jorinKueche, apfel, funkeBrot,
    // Lindmoor. Reihenfolge zählt: „Wasserkocher“ vor „Reparatur“ (beide mit Yusuf, überlappend)
    dorfBroetchen, dorfTauschmarkt, dorfNiesen, dorfRadio, dorfWasserkocher, dorfReparatur, dorfDorfrat,
    // Abhol-Karawane (nachts)
    karawaneBrot, karawaneAnkunft, karawaneKnie, karawaneHof,
    // Das verirrte Wandererpaar
    wandererRehe, wandererJorin, wandererBroetchen,
    // Kleine Begegnungen aus dem Baukasten (begegnungen/alltag.js)
    ...ALLTAG,
  ],
  weltEreignisse: [],

  // ---- Durchläufe: Jeder Tag ist ein bisschen anders ----
  // Auf der Wechselparzelle stehen vier Fichten in vier Wachstumsstufen. Jeden Tag wird
  // die ausgewachsene gefällt und durch einen Setzling ersetzt, über Nacht wachsen alle
  // eine Stufe weiter. Nach vier Tagen ist der Kreis einmal herum.
  // Dazu hat jeder Tag sein eigenes Wetter (src/world/wetter.js): Tag 1 Sonne, Tag 2 Regen,
  // Tag 3 Morgennebel, Tag 4 Wind. ctx.wetter sagt den Tagesabläufen, was der Himmel vorhat.
  varianten: PARZELLE.length,
  kontext: (k) => ({ k, baum: 'parzelle-' + k, baumPos: PARZELLE[k], nr: 312 + k, wetter: wetterFuer(k, TAG) }),
  startZustaende: ({ k }) => Object.fromEntries(PARZELLE.map((_, i) => ['parzelle-' + i, ['steht', 'setzling', 'jung', 'halb'][(k - i + PARZELLE.length) % PARZELLE.length]])),

  // Tageslicht über den Loop (siehe TAG oben)
  tag: TAG,

  // Kurzes Grüßen im Vorbeigehen (src/engine/muster.js). Im Dorf grüßt jeder jeden,
  // mit Vornamen, wer sich kennt. Das Wandererpaar aus Leipzig kennt hier niemanden.
  gruesse: { fremde: true, uhr: uhrBei, kennen: (a, b) => !FREMD.has(a.id) && !FREMD.has(b.id) },
};
const FREMD = new Set(['paul', 'sanne']);
