// Figuren-Baukasten und Registry aller Arten.
// Menschen: 8 Blickrichtungen (siehe mensch.js). Tiere/Maschinen: 4 Ansichten (siehe tiere.js).

import { canvas, px, rect, line, ellipse, flipped, sprite } from '../engine/pixel.js';
import { P as F, HAUT, STOFF, HAAR } from './farben.js';
import { zeichneMensch, MENSCH_ANIMS, KOERPER, MAX, MAY } from './mensch.js';
import * as TI from './tiere.js';
import * as DT from './dorf-tiere.js';
import { lastroboterBild, LASTROBO_ANIMS } from './karawane.js';
import { bahnBild, BAHN_ANIMS } from './bahn.js';

export { MENSCH_ANIMS };

export const BAUKASTEN = {
  koerper: Object.keys(KOERPER),
  haut: Object.keys(HAUT),
  frisuren: ['kurz', 'wuschel', 'lang', 'zopf', 'dutt', 'locken', 'glatze', 'zoepfe'],
  baerte: ['keiner', 'stoppel', 'kurz', 'voll', 'schnurr'],
  oberteile: ['hemd', 'kariert', 'pullover', 'jacke', 'weste', 'kleid', 'mantel'],
  hosen: ['hose', 'latzhose', 'rock', 'shorts'],
  kopf: ['keine', 'muetze', 'strohhut', 'kapuze', 'stirnband', 'filzhut'],
  extras: ['brille', 'schal', 'rucksack', 'ohrring', 'sommersprossen', 'tasche'],
  stoffe: Object.keys(STOFF),
  haarfarben: Object.keys(HAAR),
};

// Blickrichtungen: S = zum Betrachter, O = nach rechts, N = vom Betrachter weg
export const RICHTUNGEN = ['S', 'SO', 'O', 'NO', 'N', 'NW', 'W', 'SW'];
export const RICHTUNG_VEKTOR = { S: [0, 1], SO: [.7, .5], O: [1, 0], NO: [.7, -.5], N: [0, -1], NW: [-.7, -.5], W: [-1, 0], SW: [-.7, .5] };
const MENSCH_ANSICHT = { S: [0, false], SO: [1, false], O: [2, false], NO: [3, false], N: [4, false], NW: [3, true], W: [2, true], SW: [1, true] };
const TIER_ANSICHT = { S: 'SO', SO: 'SO', O: 'SO', NO: 'NO', N: 'NO', NW: 'NW', W: 'SW', SW: 'SW' };

// ---------------- getragene Dinge ----------------
export function zeichneTraglast(g, was, x, y) {
  // (x, y) = Punkt vor dem Bauch der Figur in Welt-Pixeln
  switch (was) {
    case 'holz':
      for (let i = 0; i < 3; i++) { rect(g, x - 6, y - 2 - i * 3, 12, 3, F.rinde[2 + (i % 2)]); ellipse(g, x + 6, y - 1 - i * 3, 1.5, 1.5, F.holzHell[3]); }
      break;
    case 'buendel':
      for (let i = 0; i < 4; i++) rect(g, x - 5, y - 2 - i * 2, 10, 2, F.holzHell[2 + (i % 2)]);
      rect(g, x - 1, y - 9, 2, 9, F.stoffSchnur || '#8f2830');
      break;
    case 'korb': case 'pilzkorb':
      rect(g, x - 5, y - 4, 10, 5, F.holzHell[2]); for (let i = 0; i < 10; i += 2) px(g, x - 5 + i, y - 3, F.holzHell[1]);
      line(g, x - 4, y - 4, x, y - 9, F.holzHell[1]); line(g, x, y - 9, x + 4, y - 4, F.holzHell[1]);
      if (was === 'pilzkorb') { ellipse(g, x - 2, y - 5, 2, 1.3, F.pilz[2]); ellipse(g, x + 2, y - 5, 2, 1.3, '#c48a4a'); px(g, x - 2, y - 6, '#fff'); }
      break;
    case 'setzling':
      rect(g, x - 3, y - 3, 6, 4, F.erde[2]); rect(g, x, y - 10, 1, 7, F.rinde[2]); ellipse(g, x, y - 9, 3, 3, F.nadel[3]);
      break;
    case 'tablett': // Tablett mit zwei Tassen und einem Stück Kuchen (Café)
      rect(g, x - 7, y - 2, 14, 2, '#3a2418'); rect(g, x - 7, y - 3, 14, 1, '#6b4426');
      rect(g, x - 5, y - 6, 3, 3, '#f2ece0'); px(g, x - 2, y - 5, '#f2ece0'); rect(g, x - 5, y - 6, 3, 1, '#5a3420');
      rect(g, x + 1, y - 6, 3, 3, '#f2ece0'); rect(g, x + 1, y - 6, 3, 1, '#c89a6a');
      rect(g, x + 5, y - 5, 2, 2, '#e8c890'); px(g, x + 5, y - 6, '#c8383c');
      break;
    case 'tasse':
      rect(g, x - 2, y - 4, 4, 4, '#f2ece0'); px(g, x + 2, y - 3, '#f2ece0'); rect(g, x - 2, y - 4, 4, 1, '#5a3420'); rect(g, x - 3, y, 6, 1, '#e0d8c8');
      break;
    case 'kuchen':
      rect(g, x - 5, y, 10, 1, '#e8e4dc'); rect(g, x - 4, y - 4, 8, 4, '#e8c890'); rect(g, x - 4, y - 5, 8, 1, '#f6ecd8'); rect(g, x - 4, y - 2, 8, 1, '#a0522d');
      px(g, x - 2, y - 6, '#c8383c'); px(g, x + 1, y - 6, '#c8383c');
      break;
    case 'buch':
      rect(g, x - 3, y - 5, 6, 6, '#2f5a3a'); rect(g, x - 3, y - 5, 1, 6, '#1f3a26'); rect(g, x + 2, y - 4, 1, 4, '#f2ecd8');
      break;
    case 'laptop':
      rect(g, x - 5, y - 2, 10, 2, '#9da3b0'); rect(g, x - 4, y - 7, 8, 5, '#3a3e4a'); rect(g, x - 3, y - 6, 6, 3, '#8fd4ff');
      break;
    case 'mehlsack':
      rect(g, x - 5, y - 7, 10, 8, '#e8dcc0'); rect(g, x - 5, y - 7, 10, 1, '#c8b890'); rect(g, x - 2, y - 4, 4, 2, '#a0522d');
      break;
    case 'kanne':
      rect(g, x - 3, y - 5, 6, 6, F.tuerkis[2]); line(g, x + 3, y - 4, x + 6, y - 7, F.tuerkis[1]);
      break;
    case 'brot':
      ellipse(g, x, y - 2, 4, 2.5, F.holzHell[3]); px(g, x - 1, y - 3, F.holzHell[4]);
      break;
    case 'radio':
      rect(g, x - 5, y - 6, 10, 7, '#a0622b'); rect(g, x - 5, y - 6, 10, 1, '#c98a3c'); rect(g, x - 4, y - 4, 4, 4, '#e8dcc0');
      for (let i = 0; i < 3; i++) px(g, x - 3 + i, y - 3 + (i % 2), '#6b4122');
      px(g, x + 2, y - 3, F.gold[3]); px(g, x + 3, y - 2, F.gold[3]); line(g, x + 3, y - 6, x + 6, y - 11, F.stein[3]);
      break;
    case 'toaster':
      rect(g, x - 4, y - 5, 9, 6, F.stein[3]); rect(g, x - 4, y - 5, 9, 1, F.stein[4]); rect(g, x - 2, y - 6, 2, 1, '#22202c'); rect(g, x + 1, y - 6, 2, 1, '#22202c'); px(g, x + 4, y - 2, '#c43f3a');
      break;
    case 'kocher':
      rect(g, x - 3, y - 6, 6, 7, '#d8dde2'); rect(g, x - 3, y - 6, 6, 1, '#f2f4f6'); rect(g, x - 4, y, 8, 1, '#2a2a3a');
      rect(g, x + 3, y - 5, 2, 1, '#2a2a3a'); rect(g, x + 4, y - 5, 1, 4, '#2a2a3a'); px(g, x - 4, y - 5, '#d8dde2'); px(g, x - 5, y - 6, '#d8dde2');
      px(g, x - 1, y - 2, '#4fc3f7'); px(g, x, y - 2, '#4fc3f7');
      break;
    case 'eier':
      rect(g, x - 5, y - 3, 10, 4, '#c9b48a'); for (let i = 0; i < 4; i++) ellipse(g, x - 3 + i * 2.2, y - 4, 1.1, 1.4, i % 2 ? '#f6ecd8' : '#e8c8a0');
      break;
    case 'sensor':
      rect(g, x - 2, y - 4, 5, 4, F.stein[2]); rect(g, x + 2, y - 3, 2, 2, F.stein[1]); px(g, x - 1, y - 3, '#7ff7e6'); line(g, x - 3, y - 1, x - 6, y + 1, '#22202c');
      break;
    case 'brotkorb':
      rect(g, x - 6, y - 4, 12, 5, F.holzHell[2]); for (let i = 0; i < 12; i += 2) px(g, x - 6 + i, y - 3, F.holzHell[1]);
      for (let i = 0; i < 3; i++) { ellipse(g, x - 3 + i * 3, y - 5, 2, 1.4, ['#c98a3c', '#9c6a33', '#e0b060'][i]); }
      break;
    case 'gemuese':
      rect(g, x - 5, y - 4, 10, 5, F.holz[2]); for (let i = 0; i < 4; i++) ellipse(g, x - 3 + i * 2, y - 5, 1.4, 1.2, i % 2 ? '#d6303a' : '#70b23c');
      break;
    case 'drachen': // Garnrolle in der Hand, der Drachen selbst fliegt (siehe Renderer)
      rect(g, x - 2, y - 3, 4, 3, F.holzHell[2]); rect(g, x - 2, y - 2, 4, 1, '#f2f0f5');
      break;
    case 'blumen':
      rect(g, x - 1, y - 3, 2, 5, F.nadel[2]); line(g, x - 1, y - 3, x - 4, y - 7, F.nadel[2]); line(g, x, y - 3, x + 3, y - 8, F.nadel[2]);
      ellipse(g, x - 4, y - 8, 1.6, 1.6, '#e8508a'); ellipse(g, x + 3, y - 9, 1.6, 1.6, '#ffd14a'); ellipse(g, x, y - 8, 1.6, 1.6, '#f2f0f5'); px(g, x, y - 8, '#ffd14a');
      rect(g, x - 2, y - 1, 4, 2, '#e8dcc0');
      break;
    case 'paket':
      rect(g, x - 5, y - 5, 10, 6, '#c9a26a'); rect(g, x - 5, y - 5, 10, 1, '#e0c08a'); rect(g, x - 1, y - 5, 2, 6, '#8f6a3a'); px(g, x + 3, y - 3, '#2a2a3a');
      break;
    case 'becher':
      rect(g, x - 5, y - 4, 3, 4, '#f2f0f5'); rect(g, x + 1, y - 4, 3, 4, '#f2f0f5'); rect(g, x - 5, y - 4, 3, 1, '#6b4122'); rect(g, x + 1, y - 4, 3, 1, '#6b4122');
      px(g, x - 4, y - 6, '#ffffff88'); px(g, x + 2, y - 7, '#ffffff88');
      break;
    case 'zettel':
      rect(g, x - 3, y - 5, 6, 7, '#f6f2e4'); for (let i = 0; i < 3; i++) rect(g, x - 2, y - 4 + i * 2, 4, 1, '#8a8aa0');
      break;
    case 'lampe':
      rect(g, x - 1, y - 2, 3, 3, F.stein[2]); rect(g, x, y - 7, 1, 5, F.stein[3]); ellipse(g, x, y - 8, 3, 2, '#e8c860'); px(g, x, y - 7, '#fff6b0');
      break;
    case 'glas':
      rect(g, x - 2, y - 5, 5, 6, '#ffd14a'); rect(g, x - 2, y - 6, 5, 1, F.stein[3]); px(g, x - 1, y - 4, '#fff6b0');
      break;
  }
}


// ---------------- Registry ----------------
export const ARTEN = {
  mensch: { anims: MENSCH_ANIMS, acht: true, bild: (look, pose, vi) => zeichneMensch(look, pose, vi), anker: [MAX, MAY], kopf: [MAX, MAY - 46], bauch: 22 },
  fuchs: { anims: TI.FUCHS_ANIMS, bild: (look, pose, vorne) => TI.fuchsBild({ ...pose, vorne }), anker: [13, 18], kopf: [18, 4] },
  reh: { anims: TI.REH_ANIMS, bild: (look, pose, vorne) => TI.rehBild({ ...pose, vorne }, look), anker: [15, 31], kopf: [22, 6] },
  drohne: { anims: TI.DROHNE_ANIMS, bild: (look, pose, vorne) => TI.drohneBild({ ...pose, vorne }), anker: [11, 19], kopf: [11, 4], schwebt: true },
  hase: { anims: TI.HASE_ANIMS, bild: (look, pose) => TI.hasenBild(pose), anker: [7, 10], kopf: [9, 0] },
  hoernchen: { anims: TI.HOERNCHEN_ANIMS, bild: (look, pose, vorne) => TI.hoernchenBild({ ...pose, vorne }), anker: [8, 14], kopf: [10, 2] },
  wildschwein: { anims: TI.SCHWEIN_ANIMS, bild: (look, pose, vorne) => TI.schweinBild({ ...pose, vorne }, look), anker: [15, 22], kopf: [24, 8] },
  eule: { anims: TI.EULE_ANIMS, bild: (look, pose, vorne) => TI.euleBild({ ...pose, vorne }), anker: [10, 18], kopf: [10, 2], schwebt: true },
  reiher: { anims: TI.REIHER_ANIMS, bild: (look, pose, vorne) => TI.reiherBild({ ...pose, vorne }), anker: [12, 34], kopf: [16, 6] },
  biber: { anims: TI.BIBER_ANIMS, bild: (look, pose, vorne) => TI.biberBild({ ...pose, vorne }), anker: [12, 13], kopf: [18, 4] },
  // Dorf Lindmoor
  krume: { anims: DT.KRUME_ANIMS, bild: (look, pose, vorne, traegt) => DT.krumeBild({ ...pose, vorne, traegt }), anker: [18, 54], kopf: [18, 2], eigeneLast: true },
  huhn: { anims: DT.HUHN_ANIMS, bild: (look, pose, vorne) => DT.huhnBild({ ...pose, vorne }, look), anker: [8, 14], kopf: [10, 3] },
  katze: { anims: DT.KATZE_ANIMS, bild: (look, pose, vorne) => DT.katzeBild({ ...pose, vorne }, look), anker: [12, 17], kopf: [14, 5] },
  storch: { anims: DT.STORCH_ANIMS, bild: (look, pose, vorne) => DT.storchBild({ ...pose, vorne }), anker: [18, 43], kopf: [22, 10] },
  // Abhol-Karawane der Forstgenossenschaft (Kiepe, Kraxe)
  lastrobo: { anims: LASTROBO_ANIMS, bild: (look, pose, vorne, traegt) => lastroboterBild({ ...pose, vorne }, traegt), anker: [33, 46], kopf: [33, 10], eigeneLast: true },
  roboter: { anims: TI.BRUNO_ANIMS, bild: (look, pose, vorne, traegt) => TI.brunoBild({ ...pose, vorne }, traegt), anker: [18, 34], kopf: [30, 6], eigeneLast: true },
  // Holzlandbahn: ein Wagenteil, immer dieselbe Ansicht (fährt nur entlang x), eigener Schatten im Bild
  bahn: { anims: BAHN_ANIMS, bild: (look, pose) => bahnBild(look, pose), anker: [32, 70], kopf: [32, 22], fest: true, keinSchatten: true },
};

const cache = new Map();
export function figurSprite(fig, anim, t, face, traegt = null) {
  const art = ARTEN[fig.art] || ARTEN.mensch;
  const fn = art.anims[anim] || art.anims.stehen;
  const pose = fn(Math.max(0, t));
  const pkey = pose.key || JSON.stringify(pose);
  face = RICHTUNG_VEKTOR[face] ? face : 'SO';
  let vi, flip, vorne;
  if (art.acht) [vi, flip] = MENSCH_ANSICHT[face];
  else if (art.fest) { vi = true; flip = false; }
  else { const f4 = TIER_ANSICHT[face]; vorne = f4[0] === 'S'; flip = f4[1] === 'W'; vi = vorne; }
  const last = art.eigeneLast ? traegt || '' : '';
  const key = `${fig.id}|${pkey}|${vi}|${flip ? 1 : 0}|${last}`;
  let s = cache.get(key);
  if (!s) {
    let cv = art.bild(fig.aussehen || {}, pose, vi, last);
    if (flip) cv = flipped(cv);
    const [ax, ay] = art.anker;
    s = sprite(cv, flip ? cv.w - 1 - ax : ax, ay);
    s.pose = pose;
    cache.set(key, s);
  }
  return s;
}
export const clearFigurCache = () => cache.clear();

// Andere Kleidung (Schritt `kleid: 'regen'`): figur.kleider[kleid] ändert das Aussehen,
// sonst gilt die Standardkleidung unten. Ergebnis wird gemerkt (eigene id für den Bild-Cache).
export const STANDARD_KLEIDER = {
  regen: { kopf: { stil: 'kapuze', farbe: 'gelb' }, oberteil: { stil: 'jacke', farbe: 'gelb', farbe2: 'senf' } },
};
export function figMitKleid(fig, kleid) {
  if (!kleid || fig.art !== 'mensch') return fig;
  if (!fig._kleider) Object.defineProperty(fig, '_kleider', { value: {}, enumerable: false });
  if (!fig._kleider[kleid]) {
    const ae = structuredClone(fig.aussehen || {});
    for (const [k, v] of Object.entries(fig.kleider?.[kleid] ?? STANDARD_KLEIDER[kleid] ?? {})) ae[k] = (v && typeof v === 'object' && !Array.isArray(v)) ? { ...(ae[k] || {}), ...v } : v;
    fig._kleider[kleid] = { ...fig, id: fig.id + '~' + kleid, aussehen: ae };
  }
  return fig._kleider[kleid];
}

// Vorlagen (Presets): Figuren müssen nicht jedes Mal neu gebaut werden.
// vorlage('waldarbeiter', { haar: { farbe: 'rot' } }) -> komplettes Aussehen
export const VORLAGEN = {
  waldarbeiter: { koerper: 'kraeftig', haut: 'rosig', haar: { stil: 'kurz', farbe: 'braun' }, bart: 'voll', oberteil: { stil: 'kariert', farbe: 'rot', farbe2: 'schwarz' }, hose: { stil: 'hose', farbe: 'nacht' }, schuhe: 'leder', kopf: { stil: 'keine' } },
  sammlerin: { koerper: 'schmal', haut: 'oliv', haar: { stil: 'zopf', farbe: 'kastanie' }, bart: 'keiner', oberteil: { stil: 'jacke', farbe: 'senf', farbe2: 'creme' }, hose: { stil: 'rock', farbe: 'petrol' }, schuhe: 'braun', kopf: { stil: 'keine' }, extras: ['tasche:leder'] },
  dorfkind: { koerper: 'kind', haut: 'braun', haar: { stil: 'locken', farbe: 'schwarz' }, oberteil: { stil: 'pullover', farbe: 'gelb' }, hose: { stil: 'shorts', farbe: 'blau' }, schuhe: 'rot' },
  forscherin: { koerper: 'normal', haut: 'hell', haar: { stil: 'dutt', farbe: 'blond' }, oberteil: { stil: 'weste', farbe: 'moos', farbe2: 'weiss' }, hose: { stil: 'hose', farbe: 'braun' }, schuhe: 'anthrazit', extras: ['brille', 'rucksack:orange'] },
  gaertner: { koerper: 'normal', haut: 'dunkel', haar: { stil: 'glatze', farbe: 'grau' }, bart: 'kurz', oberteil: { stil: 'hemd', farbe: 'creme' }, hose: { stil: 'latzhose', farbe: 'petrol' }, kopf: { stil: 'strohhut', farbe: 'rot' } },
};
export function vorlage(name, aenderungen = {}) {
  const base = structuredClone(VORLAGEN[name] || VORLAGEN.waldarbeiter);
  for (const [k, v] of Object.entries(aenderungen)) base[k] = (v && typeof v === 'object' && !Array.isArray(v)) ? { ...(base[k] || {}), ...v } : v;
  return base;
}
