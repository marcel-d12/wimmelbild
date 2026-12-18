// Die Karte des Lindmoorer Forsts: 80×148 Kacheln. Im Norden Wildnis mit Jorins Hütte,
// im Süden das Dorf Lindmoor (siehe dorf.js), dazwischen Wald und der Südweg,
// ganz im Süden hinter den Äckern das Gleis der Holzlandbahn mit dem Halt Lindmoor Süd (siehe bahn.js).
// Hier steht, wo was liegt. Der Wald selbst wird aus Regeln erzeugt (siehe wald()),
// damit niemand 1500 Bäume von Hand setzen muss. Alles Besondere steht in PLATZIERT.
//
// Orientierung:  x wächst nach rechts unten, y nach links unten.
//   Hütte (34..44, 32..40)  ·  Hof südlich davon  ·  Teich im Westen (um 21, 49)
//   Wechselparzelle im Osten (um 55, 41)  ·  Pilzlichtung im Südosten (60, 60)
//   Suhle der Wildschweine im Nordosten (62, 24)  ·  Rehwiese im Nordwesten (23, 35)
//   Dorf Lindmoor ab y ≈ 86, Lindenplatz um (44, 108)  ·  Halt Lindmoor Süd (37..51, 137..139), Gleis auf Reihe 140

import { ITEMS } from '../catalog/items.js';
import { dorfdach } from '../catalog/dorf-items.js';
import { BAHN_PLATZIERT, ZUGANG, istBahnsteig } from './bahn.js';
import { GLEIS_Y } from './bahn-fahrplan.js';
import { DORF_HAEUSER, DORF_PLATZIERT, DORF_WEGE, DORF_WECHSEL, DORF_EFFEKTE, dorfBoden, imDorf } from './dorf.js';

export const GROESSE = [80, 148];
const [W, H] = GROESSE;

// ---------- Jorins Hütte ----------
// W = Wand, F = Wand mit Fenster, d = Innentür, T = Haustür, . = Dielenboden
export const HUETTE = { id: 'huette', pos: [34, 32], groesse: [11, 9], lichtInnen: [[2.5, 2.5, 50], [7.5, 2.5, 50], [5, 6.2, 80]] };
const GRUNDRISS = [
  'WWWWWWWWWWW',
  'W....W....F',
  'F....W....W',
  'W....W....W',
  'WdWWWWWWdWW',
  'W.........F',
  'F.........W',
  'W.........W',
  'WWFWWWTWFWW',
];
// Baut aus einem Grundriss Wände, Türen und Dach. Dorfhäuser bringen eigene Farben mit
// (h.farbe, h.akzent) und ein Dach aus dorfdach() (h.dach), Jorins Hütte ist ein Blockhaus.
function baueHaus(h, plan) {
  const out = [];
  const [hx, hy] = h.pos;
  const dorf = !!h.dach;
  const farben = dorf ? { farbe: h.farbe, akzent: h.akzent } : {};
  const fest = (x, y) => 'WFdT'.includes(plan[y]?.[x] ?? ' ');
  plan.forEach((zeile, y) => [...zeile].forEach((c, x) => {
    if (c === '.') return;
    const n = fest(x, y - 1), s = fest(x, y + 1), w = fest(x - 1, y), o = fest(x + 1, y);
    const hinten = (y === 0 && x < zeile.length - 1) || (x === 0 && y < plan.length - 1);
    const daten = { haus: h.id, vorn: !hinten, ...farben };
    if (c === 'd' || c === 'T') out.push({ item: dorf ? 'dorftuer' : 'tuer', pos: [hx + x, hy + y], daten: { ...daten, achse: (w || o) ? 'x' : 'y', haustuer: c === 'T' }, name: c === 'T' ? 'Haustür' : 'Zimmertür' });
    else out.push({ item: dorf ? 'dorfwand' : 'wand', pos: [hx + x, hy + y], daten: { ...daten, n, s, w, o, fenster: c === 'F' } });
  }));
  let dach = 'huettendach';
  if (dorf) {
    dach = 'dach-' + h.id;
    ITEMS[dach] = dorfdach({ A: h.groesse[0], B: h.groesse[1], name: h.name, beschreibung: h.beschreibung, ...h.dach });
  }
  out.push({ id: h.id, item: dach, pos: [hx, hy], daten: { haus: h.id }, zustand: h.licht || 'dunkel', name: h.name, beschreibung: h.beschreibung });
  return out;
}
export const HAEUSER = [HUETTE, ...DORF_HAEUSER];
const imHaus = (x, y) => HAEUSER.some(h => x >= h.pos[0] && y >= h.pos[1] && x < h.pos[0] + h.groesse[0] && y < h.pos[1] + h.groesse[1]);

// ---------- Wechselparzelle: hier wird jeden Tag ein anderer Baum gefällt ----------
export const PARZELLE = [[54, 38], [57, 40], [54, 43], [57, 45]];

// ---------- Gelände ----------
const hash2 = (x, y, s = 0) => { let h = Math.imul(x + 31, 374761393) ^ Math.imul(y + 17, 668265263) ^ Math.imul(s + 1, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const ell = (x, y, cx, cy, rx, ry) => ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2;

const istTeich = (x, y) => {
  const wob = Math.sin(x * 1.1 + 1) * Math.cos(y * 1.3) * .22;
  return ell(x, y, 21.5, 49.5, 8.5, 6) + wob < 1 || ell(x, y, 15, 45.5, 4, 3) < 1;
};

// Wege (Trampelpfade): Linienzüge, die in Kacheln gerastert werden
function raster(punkte, set = new Set()) {
  for (let i = 1; i < punkte.length; i++) {
    const [x0, y0] = punkte[i - 1], [x1, y1] = punkte[i];
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
    for (let k = 0; k <= n; k++) set.add(Math.round(x0 + (x1 - x0) * k / n) + ',' + Math.round(y0 + (y1 - y0) * k / n));
  }
  return set;
}
const WEGE = new Set();
raster([[40, 41], [40, 44]], WEGE);                                   // Haustür -> Hof
raster([[40, 44], [36, 44], [31, 49], [30, 49]], WEGE);              // Hof -> Steg am Teich
raster([[40, 44], [50, 44], [52, 42]], WEGE);                         // Hof -> Wechselparzelle
raster([[40, 44], [40, 58], [43, 68], [42, 79]], WEGE);              // Hof -> Lindmoor (Süden)
for (const zug of DORF_WEGE) raster(zug, WEGE);
raster(ZUGANG, WEGE);                                                 // vom Garten über den Lindbach zur Bahn                       // Südweg weiter und Wege im Dorf
// Wildwechsel und Schleichwege: bleiben baumfrei, sehen aber aus wie Waldboden
const WECHSEL = new Set();
for (const zug of [
  [[26, 60], [29, 56], [27, 54], [30, 53], [35, 46]],                 // Funkes Trampelpfad
  [[10, 34], [14, 36], [24, 36], [22, 42]],                           // Rehe
  [[23, 42], [29, 43], [32, 42], [30, 37]],                           // Knopf
  [[40, 57], [48, 58], [59, 59], [60, 70], [60, 79]],                 // Miras Pilzrunde
  [[41, 61], [41, 59], [40, 57]], [[41, 61], [43, 63]],                                             // Pieps
  [[62, 24], [58, 30], [52, 36]],                                     // Wildschweine
  [[18, 56], [24, 57], [28, 54]],                                     // Reiher am Südufer
  ...DORF_WECHSEL,
]) raster(zug, WECHSEL);

// Offene Flächen: [cx, cy, rx, ry, art]
const FLAECHEN = [
  [40.5, 44, 11, 7, 'gras'],        // Hof
  [55.5, 41.5, 5.5, 6, 'gras'],     // Wechselparzelle
  [60, 60, 4.5, 3.5, 'lichtung'],   // Pilzlichtung
  [23, 35.5, 5, 3.5, 'lichtung'],   // Rehwiese
  [62, 24, 4.5, 4, 'gras'],         // Suhle
  [30.5, 29.5, 2.5, 2, 'gras'],     // Windrad-Hügel
  [31.5, 51, 2.6, 2.2, 'gras'],     // Hängematte am Teich
  [64.5, 47.5, 2.2, 1.8, 'gras'],   // Messknoten des Wurzelnetzes, tief im Wald
  [29.5, 41.5, 2.5, 2.2, 'lichtung'], // Blumenwiese am Bienenstand
];
function flaeche(x, y) {
  for (const [cx, cy, rx, ry, art] of FLAECHEN) if (ell(x, y, cx, cy, rx, ry) + (hash2(x, y, 5) - .5) * .25 < 1) return art;
  return null;
}
const amUfer = (x, y, d = 2) => { for (let i = -d; i <= d; i++) for (let k = -d; k <= d; k++) if (istTeich(x + i, y + k)) return true; return false; };

export function boden(x, y) {
  if (y === GLEIS_Y) return 'gleis';
  if (istBahnsteig(x, y)) return 'bahnsteig';
  if (imHaus(x, y)) return 'dielen';
  if (istTeich(x, y)) return 'wasser';
  const d = y >= 80 ? dorfBoden(x, y) : null;
  if (d === 'wasser' || d === 'pflaster') return d;
  if (WEGE.has(x + ',' + y)) return 'weg';
  if (d) return d;
  const f = flaeche(x, y);
  if (f) return f;
  if (amUfer(x, y, 2)) return 'gras';
  return 'wald';
}

// ---------- Von Hand platzierte Dinge ----------
const [hx, hy] = HUETTE.pos;
export const PLATZIERT = [
  ...baueHaus(HUETTE, GRUNDRISS),
  ...DORF_HAEUSER.flatMap(h => baueHaus(h, h.plan)),
  ...BAHN_PLATZIERT,
  ...DORF_PLATZIERT,
  // Bad
  { item: 'wanne', pos: [hx + 1, hy + 1], innen: true },
  { item: 'waschtisch', pos: [hx + 2, hy + 1], innen: true },
  { item: 'toilette', pos: [hx + 4, hy + 1], innen: true },
  // Schlafkammer
  { id: 'bett', item: 'bett', pos: [hx + 9, hy + 1], innen: true, zustand: 'belegt' },
  { id: 'nachttisch', item: 'nachttisch', pos: [hx + 8, hy + 1], innen: true },
  { item: 'regal', pos: [hx + 7, hy + 1], innen: true },
  { item: 'schrank', pos: [hx + 6, hy + 1], innen: true },
  { item: 'teppich', pos: [hx + 6, hy + 2], innen: true },
  // Wohnküche
  { item: 'kueche', pos: [hx + 2, hy + 5], innen: true },
  { item: 'regal', pos: [hx + 5, hy + 5], innen: true, name: 'Werkzeugregal', beschreibung: 'Axt-Öl, Schnitzmesser, drei halbfertige Holztiere und ein Stapel Postkarten aus Lindmoor.' },
  { item: 'garderobe', pos: [hx + 6, hy + 5], innen: true },
  { id: 'ofen', item: 'ofen', pos: [hx + 9, hy + 5], innen: true },
  { item: 'sessel', pos: [hx + 9, hy + 6], r: 1, innen: true },
  { id: 'moosnest', item: 'drohnennest', pos: [hx + 9, hy + 7], innen: true },
  { item: 'tisch', pos: [hx + 2, hy + 7], innen: true },
  { item: 'stuhl', pos: [hx + 1, hy + 7], r: 3, innen: true },
  { item: 'stuhl', pos: [hx + 3, hy + 7], r: 1, innen: true },
  { item: 'teppich', pos: [hx + 5, hy + 6], innen: true },

  // Hof
  { id: 'holzstapel', item: 'holzstapel', pos: [46, 42], zustand: 'n1' },
  { id: 'hackklotz', item: 'hackklotz', pos: [44, 46] },
  { item: 'brunnen', pos: [36, 43], name: 'Alter Brunnen', beschreibung: 'Vom Großvater gegraben. Seit es den Regentank gibt, holt Jorin hier nur noch sein Trinkwasser – aus Gewohnheit, und weil es besser schmeckt.' },
  { id: 'feuer', item: 'lagerfeuer', pos: [36, 47] },
  { item: 'hocker', pos: [36, 45] },
  { item: 'bank', pos: [37, 49] },
  { item: 'hochbeet', pos: [31, 38] },
  { item: 'hochbeet', pos: [31, 40] },
  { item: 'schubkarre', pos: [45, 44] },
  { item: 'vogelhaus', pos: [45, 41] },
  { item: 'wegweiser', pos: [41, 48], name: 'Wegweiser', beschreibung: '„Lindmoor 1,7 km · Pilzkreis · Wildbrücke“. Jemand hat mit Kreide ein Herz dazugemalt. Jorin behauptet, das war der Regen.' },
  { id: 'laterne-1', item: 'laterne', pos: [41, 43] },
  { id: 'laterne-2', item: 'laterne', pos: [38, 46] },
  { id: 'laterne-3', item: 'laterne', pos: [32, 48] },
  // Bienenstand an der Blumenwiese, Fluglöcher zur Morgensonne
  { item: 'bienenstand', pos: [29, 41] },
  { item: 'blumen', pos: [28, 42], variante: 1 }, { item: 'blumen', pos: [30, 43], variante: 2 }, { item: 'blumen', pos: [31, 42], variante: 3 }, { item: 'blumen', pos: [28, 43] },
  // Jorins Platz zum Nichtstun
  { id: 'haengematte', item: 'haengematte', pos: [31, 51] },
  // Technik 2042
  { item: 'regentank', pos: [33, 35] },
  { item: 'vordach', pos: [39, 41] },
  { id: 'bank-vordach', item: 'dorfbank', pos: [41, 41], name: 'Bank unter dem Vordach', beschreibung: 'Aus einem Brett der alten Scheune. Hier sitzt Jorin, wenn es regnet, mit Blick auf den Hof und die Regenrinne.' },
  { id: 'waescheleine', item: 'waescheleine', pos: [32, 44] },
  { item: 'wetterstation', pos: [50, 41], beschreibung: 'Steht frei auf der Wiese, zehn Meter von Haus und Bäumen entfernt, die Messhütte zwei Meter über dem Gras: So schreibt es der Wetterdienst vor, damit weder Hauswand noch Schatten die Werte verfälschen. Misst Wind, Regen, Temperatur und Pollen. Jedes Haus hat eine, zusammen sind sie das genaueste Wettermodell, das es je gab.' },
  { item: 'windrad', pos: [30, 29] },
  { item: 'lastenrad', pos: [42, 42] },
  { id: 'wurzelknoten', item: 'wurzelknoten', pos: [64, 47] },
  { item: 'pilzsensor', pos: [58, 59] }, { item: 'pilzsensor', pos: [62, 61] }, { item: 'pilzsensor', pos: [50, 37] },
  { item: 'pilzsensor', pos: [27, 37] }, { item: 'pilzsensor', pos: [30, 55] }, { item: 'pilzsensor', pos: [64, 27] },
  { item: 'pilzsensor', pos: [47, 60] }, { item: 'pilzsensor', pos: [16, 40] }, { item: 'pilzsensor', pos: [46, 26] },
  // Wechselparzelle
  ...PARZELLE.map((pos, i) => ({ id: 'parzelle-' + i, item: 'faellbaum', pos, name: 'Fichte Nr. ' + (312 + i) })),
  // Teich
  { item: 'steg', pos: [29, 49] }, { item: 'steg', pos: [28, 49] }, { item: 'steg', pos: [27, 49] },
  { id: 'biberburg', item: 'biberburg', pos: [14, 45] },
  { item: 'seerose', pos: [20, 47] }, { item: 'seerose', pos: [23, 51] }, { item: 'seerose', pos: [18, 51] }, { item: 'seerose', pos: [24, 47] }, { item: 'seerose', pos: [16, 49] },
  // besondere Bäume
  { id: 'eiche-pieps', item: 'eiche', pos: [42, 61], name: 'Pieps’ Eiche', beschreibung: 'Rund 240 Jahre alt. Im dritten Astloch von unten wohnt Pieps, das Eichhörnchen, mit einem Vorrat, der für drei Winter reicht.' },
  { id: 'eiche-uhla', item: 'eiche', pos: [26, 27], name: 'Eulen-Eiche', beschreibung: 'In der hohlen Krone schläft tagsüber Uhla, die Waldohreule. Moos macht um diesen Baum einen großen Bogen.' },
  { item: 'bluetenbaum', pos: [27, 40] }, { item: 'bluetenbaum', pos: [48, 48], variante: 1 }, { item: 'bluetenbaum', pos: [26, 33] },
  { item: 'birke', pos: [30, 46] }, { item: 'birke', pos: [26, 42], variante: 1 }, { item: 'birke', pos: [12, 50] },
  { id: 'fuchsbau', item: 'fuchsbau', pos: [25, 60] },
  { id: 'apfel', item: 'apfel', pos: [41, 58] },
  { item: 'baumstumpf', pos: [29, 57] },
];

const offen = (x, y) => imHaus(x, y) || istTeich(x, y) || !!flaeche(x, y) || imDorf(x, y);

// ---------- Der Wald (aus Regeln erzeugt) ----------
export function wald() {
  const belegt = new Set();
  for (const p of PLATZIERT) {
    // große Items (ab 6 Kacheln, z.B. der Holzhof) halten ihre ganze Grundfläche frei, sonst die Kachel und ihre Nachbarn
    const [ga, gb] = ITEMS[p.item]?.groesse || [1, 1], [a, b] = (p.r || 0) & 1 ? [gb, ga] : [ga, gb];
    const [na, nb] = a * b >= 6 ? [a + 2, b + 2] : [3, 3];
    for (let i = 0; i < na; i++) for (let k = 0; k < nb; k++) belegt.add((p.pos[0] + i - 1) + ',' + (p.pos[1] + k - 1));
  }
  const out = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = x + ',' + y;
    const b = boden(x, y);
    if (b === 'wasser' || b === 'dielen' || b === 'weg' || b === 'pflaster' || b === 'acker' || b === 'gleis' || b === 'bahnsteig') continue;
    const r = hash2(x, y), r2 = hash2(x, y, 9);
    const frei = WECHSEL.has(k);
    // Ufer: Schilf
    if (amUfer(x, y, 1)) { if (!belegt.has(k) && !frei && r < .6) out.push({ item: 'schilf', pos: [x, y], variante: r2 < .5 ? 0 : 1 }); continue; }
    if (belegt.has(k)) continue;
    // um das Haus herum bleibt es frei
    if (x >= hx - 2 && x <= hx + 12 && y >= hy - 1 && y <= hy + 10) { if (r < .05) out.push({ item: 'gras', pos: [x, y], variante: Math.floor(r2 * 3) }); continue; }
    if (b === 'wald' && !frei) {
      // Sichtschutz: Hohe Bäume direkt vor einer Lichtung (vom Betrachter aus) würden sie
      // verdecken. Dort wächst deshalb nur Niedriges, und der Wald wird erst dahinter dicht.
      let davor = 0;
      for (let d = 1; d <= 9 && !davor; d++) for (const [i, k2] of [[d, d], [d + 1, d], [d, d + 1]]) if (offen(x - i, y - k2)) { davor = d; break; }
      if (davor && davor <= 5) {
        if (r < .12) out.push({ item: 'busch', pos: [x, y], variante: Math.floor(r2 * 3) });
        else if (r < .3) out.push({ item: 'farn', pos: [x, y], variante: r2 < .5 ? 0 : 1 });
        else if (r < .36) out.push({ item: 'faellbaum', pos: [x, y], zustand: r2 < .5 ? 'jung' : 'halb', name: 'Junge Fichte', beschreibung: 'Naturverjüngung am Rand der Lichtung. Niemand hat sie gepflanzt, das Wurzelnetz hat sie trotzdem längst nummeriert.' });
        else if (r > .97) out.push({ item: 'pilze', pos: [x, y], variante: r2 < .5 ? 0 : 1 });
        continue;
      }
      // Dichte schwankt: es gibt dunkle Dickichte und lichtere Stellen
      const dichte = .31 + .17 * Math.sin(x * .23 + 1.3) * Math.cos(y * .19 - .7) + .08 * Math.sin((x + y) * .11);
      if (r < dichte * (davor ? .45 : 1)) {
        const zone = Math.sin(x * .13 + 2) + Math.cos(y * .17 + 1);
        let item = r2 < .45 ? 'tanne' : r2 < .8 ? 'kiefer' : 'laubbaum';
        if (zone > .9) item = r2 < .55 ? 'laubbaum' : r2 < .75 ? 'birke' : r2 < .82 ? 'eiche' : 'tanne';
        if (amUfer(x, y, 4)) item = r2 < .5 ? 'birke' : 'laubbaum';
        out.push({ item, pos: [x, y], variante: Math.floor(hash2(x, y, 3) * 12) });
        continue;
      }
      if (r < dichte + .05) { out.push({ item: 'busch', pos: [x, y], variante: Math.floor(r2 * 3) }); continue; }
      if (r < dichte + .14) { out.push({ item: 'farn', pos: [x, y], variante: r2 < .5 ? 0 : 1 }); continue; }
      if (r > .985) { out.push({ item: 'stein', pos: [x, y], variante: r2 < .5 ? 0 : 1 }); continue; }
      if (r > .965) { out.push({ item: 'pilze', pos: [x, y], variante: r2 < .5 ? 0 : 1 }); continue; }
      if (r > .955) { out.push({ item: 'baumstumpf', pos: [x, y] }); continue; }
      if (r > .94) out.push({ item: 'totholz', pos: [x, y], variante: r2 < .5 ? 0 : 1 });
      continue;
    }
    // offene Flächen und Wildwechsel: nur niedriges Grün, nichts versperrt den Weg
    if (b === 'lichtung') { if (r < .22) out.push({ item: 'blumen', pos: [x, y], variante: Math.floor(r2 * 4) }); else if (r < .3 && ell(x, y, 60, 60, 4.5, 3.5) < 1) out.push({ item: 'pilze', pos: [x, y], variante: r2 < .5 ? 0 : 1 }); else if (r < .4) out.push({ item: 'gras', pos: [x, y], variante: Math.floor(r2 * 3) }); continue; }
    if (imDorf(x, y)) { if (r < .05) out.push({ item: 'gras', pos: [x, y], variante: Math.floor(r2 * 3) }); else if (r < .08 && !frei) out.push({ item: 'blumen', pos: [x, y], variante: Math.floor(r2 * 4) }); continue; }
    if (r < .07) out.push({ item: 'gras', pos: [x, y], variante: Math.floor(r2 * 3) });
    else if (r < .1 && !frei) out.push({ item: 'blumen', pos: [x, y], variante: Math.floor(r2 * 4) });
    else if (frei && r < .16) out.push({ item: 'farn', pos: [x, y], variante: r2 < .5 ? 0 : 1 });
  }
  return out;
}

// Für Effekte im Renderer
export const EFFEKTE = {
  rauch: [{ wenn: 'ofen', zustand: 'an', haus: 'huette', pos: [hx + 1.9, hy + 1.7], z: 130 }, ...DORF_EFFEKTE.rauch],
  schmetterlinge: [[29, 42], [30, 43], [28, 41], [22, 35], [25, 36], [60, 60], [58, 61], [45, 47], [31, 44], [55, 42], [63, 25], [38, 50], [24, 34], ...DORF_EFFEKTE.schmetterlinge],
  libellen: [[21, 49], [17, 46], [24, 51], ...DORF_EFFEKTE.libellen],
  gluehwuermchen: [[36, 46, 9], [31, 51, 4], [22, 49, 10], [55, 41, 6], [60, 60, 5], ...DORF_EFFEKTE.gluehwuermchen],
  schwalben: DORF_EFFEKTE.schwalben,
  // Wetter: Nebelschwaden [x, y, Größe] über Wasser, Wiesen und Senken; Tiere, die bei nassem Boden herauskommen
  nebel: [[21, 49, 7], [15, 45, 4], [24, 54, 5], [23, 35, 5], [40, 46, 6], [29, 42, 3], [55, 41, 5], [60, 60, 4], [62, 24, 4],
    [41, 64, 4], [42, 74, 4], [20, 20, 6], [50, 15, 6], [70, 35, 6], [10, 65, 6], [30, 70, 5], [65, 75, 5], [8, 30, 5], [74, 55, 5], ...DORF_EFFEKTE.nebel],
  froesche: [[29, 47], [27, 52], [23, 56], [16, 52], [13, 48], [19, 43], [26, 44], [32, 50], ...DORF_EFFEKTE.froesche],
  schnecken: [[33, 42], [38, 45], [42, 47], [31, 44], [45, 45], [34, 39], [39, 49], ...DORF_EFFEKTE.schnecken],
  wuermer: [[40, 45], [37, 44], [40, 50], [40, 54], [44, 44], [47, 44], [34, 46], ...DORF_EFFEKTE.wuermer],
};

// Kleine Kontrollkarte für die Konsole: node -e "import('./src/world/karte.js').then(m => console.log(m.ascii()))"
export function ascii() {
  const z = { wasser: '~', weg: ':', dielen: '#', gras: '.', lichtung: ',', wald: ' ', pflaster: '+', acker: '=', gleis: '-', bahnsteig: '_' };
  const g = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => z[boden(x, y)]));
  for (const p of [...PLATZIERT, ...wald()]) { const c = { tanne: 'T', kiefer: 'T', laubbaum: 'O', birke: 'O', eiche: 'E', busch: 'b', schilf: '|', steg: '=', faellbaum: 'F', wand: '#', tuer: 'd', dorfwand: 'H', dorftuer: 'd', dorflinde: 'L', obstbaum: 'A', marktstand: 'M', dorfbank: 'B', wartehalle: 'W', lademast: 'I', bachbruecke: '#' }[p.item]; if (c && g[p.pos[1]]?.[p.pos[0]]) g[p.pos[1]][p.pos[0]] = c; }
  return g.map((r, y) => String(y).padStart(3) + ' ' + r.join('')).join('\n');
}
