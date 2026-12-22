// Planer für die Tagesabläufe in Lindmoor (neu): Man schreibt Uhrzeiten und Orte, der Planer macht daraus
// Schritte fürs Drehbuch (src/engine/drehbuch.js).
//
//   plan(figur, [
//     ['6:45', O.bett, { tu: 'strecken', dauer: 2 }],        // um 6:45 im Bett: strecken
//     ['7:00', KLO.voss],                                      // um 7:00 vor dem Bad, dann 3 s (gut 7 Minuten) drin
//     ['7:20', O.kueche, { tu: 'kochen', dauer: 5 }],         // um 7:20 ANKUNFT in der Küche (losgehen rechnet das Drehbuch aus)
//     ['8:10', null, { sag: 'Tschüss!' }],                     // ohne Ort: bleibt, wo er ist
//     ['8:12', O.pult, { los: true }],                         // los: um 8:12 LOSGEHEN statt ankommen
//   ])
//
// Ein Ort ist { pos, hoehe, blick, tu, taetigkeit }: sitz(), steh() und bett() bauen ihn.
// Uhrzeiten vor 5:30 gelten als nach Mitternacht (der Loop beginnt um 5:30, siehe world/tag.js).
// Regenschirme: Hat die Figur `schirm: 'farbe'`, spannt sie ihn auf jedem Weg im Freien auf (offen ist er nur,
// solange es laut Wetterplan regnet) und klappt ihn beim Ankommen zu.

import { TAG } from '../world/tag.js';
import { EINRICHTUNG } from './einrichtung.js';
import { imHaus } from './haeuser.js';
import { PLATZIERT, GROESSE, boden, gruen } from './karte.js';
import { baueGitter } from '../engine/gitter.js';
import { findPath, pathLength } from '../engine/pfad.js';

// Der Planer rechnet Wege selbst aus (dasselbe Gitter und dieselbe Wegsuche wie das Drehbuch). So weiß er, wann
// eine Figur ankommt: Wer zu spät losgehen müsste, geht sofort los und kommt eben später an. Was der Planer dabei
// verschieben musste, steht in VERSPAETET (tools/pruefen.mjs --neu zeigt es an).
let GITTER = null;
const gitter = () => GITTER || (GITTER = baueGitter({ groesse: GROESSE, boden, items: [...PLATZIERT, ...gruen()] }).grid);
const WEGE = new Map();
export function wegDauer(von, nach, tempo) {
  const k = von.join(',') + '>' + nach.join(',');
  if (!WEGE.has(k)) {
    const pts = findPath(gitter(), [Math.floor(von[0]) + .5, Math.floor(von[1]) + .5], [nach[0] + .5, nach[1] + .5]);
    WEGE.set(k, pts ? pathLength(pts) : Math.hypot(nach[0] - von[0], nach[1] - von[1]));
  }
  return WEGE.get(k) / tempo;
}
export const VERSPAETET = [];

// Uhrzeit ('8:30' oder 8.5) -> Loop-Sekunden
export function L(u) {
  let h = typeof u === 'number' ? u : (([a, b]) => +a + (+b || 0) / 60)(String(u).split(':'));
  if (h < TAG[0].uhr - 1e-9) h += 24;
  for (let i = 1; i < TAG.length; i++) {
    const a = TAG[i - 1], b = TAG[i];
    if (h <= b.uhr + 1e-9) return Math.round((a.t + (b.t - a.t) * (h - a.uhr) / (b.uhr - a.uhr)) * 100) / 100;
  }
  return TAG[TAG.length - 1].t;
}

// Loop-Sekunden statt Uhrzeit (z. B. für Bahnzeiten aus dem Fahrplan): [S(54.5), …]
export const S = (sek) => ({ sek });
const zeitVon = (u) => (u && typeof u === 'object') ? u.sek : L(u);

// Gedanke von bis (Uhrzeiten). Über Mitternacht: g('22:00', '5:30', …) wird in zwei Stücke geteilt.
export function g(von, bis, text, extra = {}) {
  const a = L(von), b = L(bis);
  return { von: a, bis: b > a ? b : 600, text, ...extra };
}

// ---- Orte
export const sitz = (pos, blick, tu = 'sitzen', taetigkeit) => ({ pos, hoehe: 7, blick, tu, taetigkeit });
export const steh = (pos, blick, tu = 'stehen', taetigkeit) => ({ pos, hoehe: 0, blick, tu, taetigkeit });
// da(pos): Die Figur ist (durch eine Begegnung) jetzt hier, ohne dass der Planer sie hinschickt
export const da = (pos) => ({ pos, da: true });
export const bett = (pos, blick = 'S') => ({ pos, hoehe: 9, blick, tu: 'bettschlaf', taetigkeit: 'Schläft' });

// ---- Bäder: Stehplatz vor der Tür aus der Drehung der Nasszelle (Tür bei r = 0 nach +y, 1 nach −x, 2 nach −y, 3 nach +x)
const VOR = [[0, 1], [-1, 0], [0, -1], [1, 0]];
export const KLO = {};
for (const e of [...EINRICHTUNG, ...PLATZIERT]) {
  if (!e.id || !(e.item === 'nasszelle' || e.item === 'diagnoseklo')) continue;
  const [dx, dy] = VOR[(e.r || 0) % 4];
  KLO[e.id.replace(/^(bad|klo)-/, '')] = { klo: e.id, pos: [e.pos[0] + dx, e.pos[1] + dy] };
}

const BLASE = ['sag', 'denk', 'ki', 'blase'];

// Liste von Einträgen -> Schritte
export function plan(fig, liste) {
  const out = [];
  let pos = fig.start?.pos ? [...fig.start.pos] : null;
  let sitzt = (fig.start?.hoehe || 0) > 0;
  let frei = 0;                      // ab hier ist die Figur fertig mit dem, was sie gerade tut
  const tempo0 = fig.tempo || 1.6;
  const spaet = (soll, ist, was) => { if (ist > soll + 2) VERSPAETET.push({ wer: fig.id, soll, ist, was }); };
  for (const e of liste) {
    if (!e) continue;
    const [u, ort, x = {}] = e;
    const T = zeitVon(u);
    if (ort && ort.klo) {
      // Toilette: hingehen, dauer Sekunden drin, danach steht die Figur vor der Tür
      const draussen = !imHaus(...ort.pos) || (pos && !imHaus(...pos));
      const d = wegDauer(pos, ort.pos, x.tempo || tempo0);
      const los = x.los ? Math.max(T, frei) : Math.max(frei, T - d);
      spaet(x.los ? T : T - d, los, 'Klo');
      out.push({ t: los, geh: ort.pos, klo: ort.klo, dauer: x.dauer || 3, hoehe: 0, taetigkeit: x.taetigkeit,
        ...(fig.schirm && draussen ? { schirm: fig.schirm } : {}) });
      if (fig.schirm && draussen) out.push({ t: los + d + .01, schirm: null });
      pos = ort.pos; sitzt = false; frei = los + d + (x.dauer || 3) + .05;
      continue;
    }
    if (ort && ort.da) { pos = [...ort.pos]; sitzt = false; frei = Math.max(frei, T); continue; }
    const ziel = ort && ort.pos;
    if (ziel && !(pos && pos[0] === ziel[0] && pos[1] === ziel[1])) {
      const draussen = !imHaus(...ziel) || (pos && !imHaus(...pos));
      const d = wegDauer(pos, ziel, x.tempo || tempo0);
      const los = x.los ? Math.max(T, frei) : Math.max(frei, T - d);
      spaet(x.los ? T : T - d, los, 'Weg nach ' + (x.taetigkeitDort || ort.taetigkeit || ziel));
      const an = los + d;
      const geh = { t: los, geh: ziel, taetigkeit: x.taetigkeit ?? ort.taetigkeit,
        ...(sitzt ? { hoehe: 0 } : {}),
        ...(x.traegt !== undefined ? { traegt: x.traegt } : {}),
        ...(x.kleid !== undefined ? { kleid: x.kleid } : {}),
        ...(x.welt && x.weltBeimLosgehen ? { welt: x.welt } : {}),
        ...(fig.schirm && draussen ? { schirm: fig.schirm } : {}),
        ...(x.tempo ? { tempo: x.tempo } : {}),
        ...(x.flieg ? { flieg: true, als: x.als || 'stehen' } : {}) };
      if (x.unterwegs) Object.assign(geh, x.unterwegs);   // z. B. { sag: '…' } beim Losgehen
      out.push(geh);
      const h = x.hoehe ?? ort.hoehe ?? 0;
      const ankunft = { t: an, blick: x.blick ?? ort.blick, tu: x.tu ?? ort.tu ?? 'stehen', ...(h ? { hoehe: h } : {}),
        ...(fig.schirm && draussen ? { schirm: null } : {}) };
      for (const k of [...BLASE, 'dauer']) if (x[k] !== undefined) ankunft[k] = x[k];
      if (x.welt && !x.weltBeimLosgehen) ankunft.welt = x.welt;
      if (x.taetigkeitDort) ankunft.taetigkeit = x.taetigkeitDort;
      out.push(ankunft);
      pos = ziel; sitzt = h > 0 && h <= 8;
      frei = an + (x.dauer || 0) + (h && !x.hoehe ? .95 : 0) + .05;
      if (x.dann) out.push({ t: an + (x.dauer || 0), tu: x.dann });
      continue;
    }
    // am Ort bleiben
    const t = Math.max(T, frei);
    const s = { t };
    if (x.tu) s.tu = x.tu;
    if (x.blick) s.blick = x.blick;
    if (x.hoehe !== undefined) { s.hoehe = x.hoehe; sitzt = x.hoehe > 0 && x.hoehe <= 8; }
    if (x.taetigkeit) s.taetigkeit = x.taetigkeit;
    if (ort && ort.tu && !x.tu) { s.tu = ort.tu; if (ort.blick && !x.blick) s.blick = ort.blick; }
    for (const k of [...BLASE, 'welt', 'traegt', 'kleid', 'dauer', 'versteckt']) if (x[k] !== undefined) s[k] = x[k];
    out.push(s);
    frei = t + (s.tu ? (x.dauer || 0) : 0) + .05;
    if (x.dann) out.push({ t: t + (x.dauer || 0), tu: x.dann });
  }
  return out;
}

// ---- Wochentage: Grundtag plus Änderungen für einzelne Tage (k = ctx.k, 0 = Montag, siehe woche.js)
//   woche(k, grund, {
//     2: [['12:00', '14:00', [ …neue Einträge… ]]],   // am Mittwoch: Einträge von 12:00 bis vor 14:00 ersetzen
//     6: (grund) => [ … ],                              // am Sonntag: ein ganz eigener Tag
//   })
// Mehrere Fenster pro Tag gehen. Die neuen Einträge werden nach der Uhrzeit einsortiert; bei gleicher Uhrzeit
// kommt der Grundtag zuerst. Achtung: Wer ein Fenster ersetzt, muss die Figur am Ende wieder dorthin bringen,
// wo der Grundtag weitermacht (oder der nächste Eintrag mit Ort tut es).
export const zeitBei = (u) => zeitVon(u);
export function ersetze(liste, von, bis, neu = []) {
  const a = zeitVon(von), b = zeitVon(bis);
  const rest = liste.filter(e => { if (!e) return false; const t = zeitVon(e[0]); return t < a || t >= b; });
  return [...rest, ...neu.filter(Boolean)].sort((p, q) => zeitVon(p[0]) - zeitVon(q[0]));
}
export function woche(k, grund, aenderungen = {}) {
  const a = aenderungen[k];
  if (!a) return grund;
  if (typeof a === 'function') return a(grund);
  return a.reduce((liste, [von, bis, neu]) => ersetze(liste, von, bis, neu), grund);
}

// Ein Wert je Wetter: je(wetter, { regen: 'Cape', sonst: null })
export const je = (wetter, werte) => (wetter && wetter.id in werte) ? werte[wetter.id] : werte.sonst;
