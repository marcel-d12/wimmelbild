// Planer für das Café: Man schreibt Uhrzeiten und Orte, der Planer macht Schritte fürs Drehbuch daraus.
// Er kennt die zwei Ebenen: Unten läuft man mit Wegsuche, die Treppe hinauf und auf der Galerie in geraden
// Stücken (flieg + als: 'gehen'), mit der Höhe GAL.
//
//   plan(figur, [
//     ['8:45', O.bestellen, { versteckt: false, sag: 'Wie immer, bitte.' }],   // um 8:45 ANKUNFT an der Theke
//     ['8:50', sitz('g1', 0), { tu: 'lesen', welt: { item: 'g1', zustand: 'tee' } }],   // Sitz 0 am Tisch g1 (oben)
//     ['9:30', null, { denk: '…' }],                                            // ohne Ort: bleibt, wo er ist
//     ['17:30', O.gasse, { weg: true }],                                       // geht und verschwindet
//   ])
//
// Uhrzeiten vor 5:30 gelten als nach Mitternacht (der Loop beginnt um 5:30, siehe world/tag.js).

import { TAG } from '../world/tag.js';
import { baueGitter } from '../engine/gitter.js';
import { findPath, pathLength } from '../engine/pfad.js';
import { GROESSE, PLATZIERT, boden, GAL, ORTE, TISCHE } from './karte.js';

// ---- Zeit
export function L(u) {
  if (u && typeof u === 'object') return u.sek;
  let h = typeof u === 'number' ? u : (([a, b]) => +a + (+b || 0) / 60)(String(u).split(':'));
  if (h < TAG[0].uhr - 1e-9) h += 24;
  for (let i = 1; i < TAG.length; i++) {
    const a = TAG[i - 1], b = TAG[i];
    if (h <= b.uhr + 1e-9) return Math.round((a.t + (b.t - a.t) * (h - a.uhr) / (b.uhr - a.uhr)) * 100) / 100;
  }
  return TAG[TAG.length - 1].t;
}
export const S = (sek) => ({ sek });
// Gedanke von bis (Uhrzeiten)
export function g(von, bis, text) { const a = L(von), b = L(bis); return { von: a, bis: b > a ? b : 600, text }; }

// ---- Gitter und Wege unten
let GITTER = null;
const gitter = () => GITTER || (GITTER = baueGitter({ groesse: GROESSE, boden, items: PLATZIERT }).grid);
const WEGE = new Map();
function wegUnten(von, nach) {
  const k = von.join(',') + '>' + nach.join(',');
  if (!WEGE.has(k)) {
    const pts = findPath(gitter(), [von[0] + .5, von[1] + .5], [nach[0] + .5, nach[1] + .5]);
    WEGE.set(k, pts ? pathLength(pts) : Math.hypot(nach[0] - von[0], nach[1] - von[1]));
  }
  return WEGE.get(k);
}
export const VERSPAETET = [];

// ---- Galerie: x 1..18, y 1..4. Der Gang ist Reihe 3, der Treppenabsatz (13, 4), die oberste Stufe (13, 5).
export const istOben = ([x, y]) => x >= 1 && x <= 18 && y >= 1 && y <= 4;
const BELEGT_OBEN = new Set(PLATZIERT.filter(p => /@oben$/.test(p.item) && !/stuhl/.test(p.item)).map(p => p.pos.join(',')));
const freiOben = (x, y) => x >= 1 && x <= 18 && !BELEGT_OBEN.has(x + ',' + y);
// Wegpunkte vom Gang (Reihe 3) bis zum Platz
function galeriePunkte([x, y]) {
  if (y === 3) return [[x, 3]];
  if (y === 4) return [[x, 3], [x, 4]];
  if (y === 2) return [[x, 3], [x, 2]];
  const c = [x - 1, x + 1].find(c => freiOben(c, 1) && freiOben(c, 2)) ?? x;
  return [[c, 3], [c, 2], [c, 1], [x, 1]];
}
const ABSATZ = [13, 4], STUFE_OBEN = [13, 5], STUFE_UNTEN = [17, 5];

// Weg als Liste von Stücken { ziel, flieg, hoehe, len, tempoFaktor }
function weg(von, nach) {
  const stuecke = [];
  const gerade = (a, b, extra = {}) => { if (a[0] !== b[0] || a[1] !== b[1]) stuecke.push({ ziel: b, flieg: true, len: Math.hypot(b[0] - a[0], b[1] - a[1]), ...extra }); };
  const kette = (pts) => { for (let i = 1; i < pts.length; i++) gerade(pts[i - 1], pts[i]); };
  const obenA = istOben(von), obenB = istOben(nach);
  if (!obenA && !obenB) { stuecke.push({ ziel: nach, len: wegUnten(von, nach) }); return stuecke; }
  let p = von;
  if (obenA) {
    // erst zurück auf den Gang
    const hin = [von, ...galeriePunkte(von).reverse().slice(1)];
    kette(hin); p = hin[hin.length - 1];
  } else {
    // unten zur Treppe, hinauf, auf den Absatz und den Gang
    stuecke.push({ ziel: STUFE_UNTEN, len: wegUnten(von, STUFE_UNTEN) });
    gerade(STUFE_UNTEN, STUFE_OBEN, { hoehe: GAL, tempoFaktor: .7 });
    gerade(STUFE_OBEN, ABSATZ); gerade(ABSATZ, [13, 3]);
    p = [13, 3];
  }
  if (obenB) {
    const ziel = galeriePunkte(nach);
    gerade(p, ziel[0]); kette(ziel);
  } else {
    gerade(p, [13, 3]); gerade([13, 3], ABSATZ); gerade(ABSATZ, STUFE_OBEN);
    gerade(STUFE_OBEN, STUFE_UNTEN, { hoehe: 0, tempoFaktor: .7 });
    if (nach[0] !== STUFE_UNTEN[0] || nach[1] !== STUFE_UNTEN[1]) stuecke.push({ ziel: nach, len: wegUnten(STUFE_UNTEN, nach) });
  }
  return stuecke;
}

// ---- Orte
// sitz('g1', 0): Sitz 0 am Tisch g1; Sessel und Bänke über ORTE (sitzOrt)
export const sitz = (tisch, i = 0, tu = 'sitzen', taetigkeit) => {
  const s = TISCHE[tisch].sitze[i];
  return { pos: s.pos, sitz: true, blick: s.blick, tu, taetigkeit, tisch };
};
export const sitzOrt = (o, tu = 'sitzen', taetigkeit) => ({ ...o, sitz: true, tu, taetigkeit });
export const steh = (o, tu = 'stehen', taetigkeit) => ({ ...o, tu, taetigkeit });

const BLASE = ['sag', 'denk', 'ki', 'blase'];
const basis = (pos) => istOben(pos) || (pos[0] === 13 && pos[1] === 5) ? GAL : 0;

// Liste von Einträgen -> Schritte
export function plan(fig, liste) {
  const out = [];
  let pos = [...fig.start.pos];
  let sitzt = !!fig.start.hoehe && fig.start.hoehe % GAL > 0;
  let frei = 0;
  const tempo0 = fig.tempo || 1.5;
  const spaet = (soll, ist, was) => { if (ist > soll + 2) VERSPAETET.push({ wer: fig.id, soll, ist, was }); };
  for (const e of liste) {
    if (!e) continue;
    const [u, ort, x = {}] = e;
    const T = L(u);
    const ziel = ort && ort.pos;
    if (ziel && (ziel[0] !== pos[0] || ziel[1] !== pos[1])) {
      const tempo = x.tempo || tempo0;
      const st = weg(pos, ziel).map(s => ({ ...s, dur: s.len / (tempo * (s.tempoFaktor || 1)) }));
      const d = st.reduce((a, s) => a + s.dur, 0);
      const los = x.los ? Math.max(T, frei) : Math.max(frei, T - d);
      spaet(x.los ? T : T - d, los, 'Weg nach ' + (ort.taetigkeit || ziel));
      let t = los;
      st.forEach((s, i) => {
        const schritt = { t, geh: s.ziel, ...(s.flieg ? { flieg: true, als: 'gehen' } : {}), ...(x.tempo ? { tempo: tempo * (s.tempoFaktor || 1) } : s.tempoFaktor ? { tempo: tempo * s.tempoFaktor } : {}) };
        if (s.hoehe !== undefined) schritt.hoehe = s.hoehe;
        if (i === 0) {
          if (sitzt && s.hoehe === undefined) schritt.hoehe = basis(pos);
          schritt.taetigkeit = x.taetigkeit ?? ort.taetigkeit;
          for (const k of ['traegt', 'versteckt', 'kleid']) if (x[k] !== undefined) schritt[k] = x[k];
          if (x.unterwegs) Object.assign(schritt, x.unterwegs);
        }
        out.push(schritt);
        t += s.dur;
      });
      const an = t;
      const h = ort.sitz ? basis(ziel) + 7 : undefined;
      const ankunft = { t: an, blick: x.blick ?? ort.blick, tu: x.tu ?? ort.tu ?? 'stehen', ...(h !== undefined ? { hoehe: h } : {}) };
      for (const k of [...BLASE, 'dauer']) if (x[k] !== undefined) ankunft[k] = x[k];
      if (x.welt) ankunft.welt = x.welt;
      if (x.taetigkeitDort) ankunft.taetigkeit = x.taetigkeitDort;
      if (x.abstellen !== undefined) ankunft.traegt = x.abstellen;
      if (x.weg) ankunft.versteckt = true;
      out.push(ankunft);
      if (ort.klo) out.push({ t: an + .01, klo: ort.klo, dauer: x.kloDauer || 3, taetigkeit: x.danach });
      pos = [...ziel]; sitzt = !!ort.sitz;
      frei = an + (x.dauer || 0) + (ort.sitz ? .95 : 0) + (ort.klo ? (x.kloDauer || 3) + .05 : 0) + .05;
      if (x.dann) out.push({ t: an + (x.dauer || 0), tu: x.dann });
      continue;
    }
    // am Ort bleiben
    const t = Math.max(T, frei);
    const s = { t };
    for (const k of ['tu', 'blick', 'taetigkeit', ...BLASE, 'welt', 'traegt', 'kleid', 'dauer', 'versteckt']) if (x[k] !== undefined) s[k] = x[k];
    if (ort && ort.tu && !x.tu) { s.tu = ort.tu; if (ort.blick && !x.blick) s.blick = ort.blick; }
    out.push(s);
    frei = t + (s.tu ? (x.dauer || 0) : 0) + .05;
    if (x.dann) out.push({ t: t + (x.dauer || 0), tu: x.dann });
  }
  return out;
}
export { ORTE, TISCHE };
