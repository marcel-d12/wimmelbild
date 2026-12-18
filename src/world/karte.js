// Die Karte: Boden (Gras, Wege, Wasser) und alle platzierten Items.
// Koordinaten sind Kacheln [x, y]. x wächst nach rechts unten, y nach links unten.
// Tipp: Im Admin-Tool zeigt "Kachel x,y" unten links, wo die Maus gerade ist.

import { rng } from '../engine/pixel.js';

export const GROESSE = [30, 30];

// --- Wege (Erde) ---
const weg = [];
const strecke = (pts) => {
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let k = 0; k <= n; k++) weg.push([Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n)]);
  }
};
strecke([[13, 13], [13, 16], [14, 19], [15, 23], [16, 26], [17, 29]]); // nach Süden: Dorf Lindmoor
strecke([[14, 13], [16, 13], [19, 14], [23, 15], [26, 16], [29, 16]]); // nach Osten: Pilzkreis
strecke([[10, 13], [12, 13]]);
strecke([[24, 21], [26, 23], [29, 25]]); // Wildwechsel der Rehe
strecke([[4, 21], [6, 19], [8, 17]]);    // Funkes Trampelpfad

// --- Teich ---
const TEICH = { cx: 21.5, cy: 19.5, rx: 2.9, ry: 2.4 };
const istTeich = (x, y) => ((x + .5 - TEICH.cx) / TEICH.rx) ** 2 + ((y + .5 - TEICH.cy) / TEICH.ry) ** 2 <= 1;

// --- Lichtung (hier wachsen keine Waldbäume) ---
const LICHTUNG = { cx: 14.5, cy: 13.5, r: 7.4 };
const inLichtung = (x, y) => Math.hypot((x + .5 - LICHTUNG.cx) * 1, (y + .5 - LICHTUNG.cy) * 1.05) < LICHTUNG.r;

// --- Von Hand platzierte Items ---
// id: eindeutiger Name (damit das Drehbuch ihn ansprechen kann)
// name/beschreibung: überschreiben die Katalogtexte für genau dieses Exemplar
export const PLATZIERT = [
  { id: 'huette', item: 'huette', pos: [12, 10], zustand: 'dunkel' },
  { id: 'holzstapel', item: 'holzstapel', pos: [15, 10], zustand: 'halb' },
  { id: 'hackklotz', item: 'hackklotz', pos: [17, 12], zustand: 'axt' },
  { id: 'schubkarre', item: 'schubkarre', pos: [18, 11] },
  { id: 'vogelhaus', item: 'vogelhaus', pos: [16, 9] },
  { id: 'tonne', item: 'brunnen', pos: [11, 12] },
  { id: 'bienen', item: 'bienenstock', pos: [8, 11] },
  { id: 'beet', item: 'hochbeet', pos: [8, 13] },
  { id: 'feuer', item: 'lagerfeuer', pos: [10, 16], zustand: 'aus' },
  { id: 'hocker-1', item: 'hocker', pos: [10, 14] },
  { id: 'hocker-2', item: 'hocker', pos: [9, 15] },
  { id: 'hocker-3', item: 'hocker', pos: [12, 17], beschreibung: 'Der Besuchshocker. Mira sagt, er wackelt. Jorin sagt, sie wackelt.' },
  { id: 'laterne-1', item: 'laterne', pos: [14, 15], zustand: 'aus' },
  { id: 'laterne-2', item: 'laterne', pos: [17, 14], zustand: 'aus' },
  { id: 'wegweiser', item: 'wegweiser', pos: [14, 18] },
  { id: 'alte-fichte', item: 'alteFichte', pos: [19, 8], zustand: 'steht' },
  { id: 'setzling', item: 'setzling', pos: [19, 9], zustand: 'leer' },
  { id: 'kirsche-1', item: 'bluetenbaum', pos: [9, 9], variante: 0 },
  { id: 'kirsche-2', item: 'bluetenbaum', pos: [18, 17], variante: 1 },
  { id: 'funkes-stumpf', item: 'baumstumpf', pos: [7, 19] },
  { id: 'fuchsbau', item: 'fuchsbau', pos: [4, 21] },
  { item: 'stein', pos: [16, 19] }, { item: 'stein', pos: [6, 15], variante: 1 },
  { item: 'busch', pos: [7, 10] }, { item: 'busch', pos: [20, 12], variante: 1 }, { item: 'busch', pos: [11, 20], variante: 2 },
  { item: 'pilze', pos: [6, 17] }, { item: 'pilze', pos: [21, 10], variante: 1 }, { item: 'pilze', pos: [8, 20] },
  { item: 'blumen', pos: [10, 11], variante: 0 }, { item: 'blumen', pos: [15, 16], variante: 1 }, { item: 'blumen', pos: [12, 19], variante: 2 },
  { item: 'blumen', pos: [17, 16], variante: 3 }, { item: 'blumen', pos: [7, 13], variante: 1 }, { item: 'blumen', pos: [19, 13], variante: 0 },
  { item: 'blumen', pos: [9, 17], variante: 2 }, { item: 'blumen', pos: [16, 8], variante: 3 },
  { item: 'farn', pos: [7, 16] }, { item: 'farn', pos: [20, 15], variante: 1 }, { item: 'farn', pos: [11, 8] },
  { item: 'gras', pos: [18, 15] }, { item: 'gras', pos: [8, 18], variante: 1 }, { item: 'gras', pos: [15, 20], variante: 2 }, { item: 'gras', pos: [21, 13] },
  { item: 'schilf', pos: [19, 18] }, { item: 'schilf', pos: [23, 21], variante: 1 }, { item: 'schilf', pos: [24, 18] },
  { item: 'seerose', pos: [21, 19] }, { item: 'seerose', pos: [22, 20] },
];

// --- Boden ---
export function boden(x, y) {
  if (istTeich(x, y)) return 'wasser';
  if (weg.some(([a, b]) => a === x && b === y)) return 'weg';
  return 'gras';
}

// --- Wald: wird deterministisch aufgefüllt (gleiche Saat = gleicher Wald) ---
export function wald() {
  const r = rng(2042);
  const [W, H] = GROESSE;
  const belegt = new Set();
  for (const p of PLATZIERT) belegt.add(p.pos.join(','));
  // Huette 3x3 + Holzstapel 1x2
  for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) belegt.add(`${12 + i},${10 + k}`);
  belegt.add('15,11'); belegt.add('9,13'); belegt.add('20,8'); belegt.add('21,8'); belegt.add('22,8');
  // Teich-Umrandung frei lassen
  const out = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const key = `${x},${y}`;
    if (belegt.has(key) || boden(x, y) !== 'gras') continue;
    const nahWeg = weg.some(([a, b]) => Math.abs(a - x) <= 1 && Math.abs(b - y) <= 1);
    const nahTeich = istTeich(x + 1, y) || istTeich(x - 1, y) || istTeich(x, y + 1) || istTeich(x, y - 1);
    if (inLichtung(x, y) || nahWeg || nahTeich) {
      // Ränder der Lichtung: ab und zu Unterholz
      if (!nahWeg && !nahTeich && r() < 0.06) out.push({ item: ['farn', 'gras', 'blumen'][Math.floor(r() * 3)], pos: [x, y], variante: Math.floor(r() * 3) });
      continue;
    }
    const v = r();
    const tiefe = Math.min(x, y, W - 1 - x, H - 1 - y);
    const dichte = tiefe < 2 ? 0.8 : 0.58;
    if (v < dichte) {
      const a = r();
      const item = a < 0.34 ? 'kiefer' : a < 0.6 ? 'tanne' : a < 0.84 ? 'laubbaum' : 'birke';
      out.push({ item, pos: [x, y], variante: Math.floor(r() * 3) });
    } else if (v < dichte + 0.18) {
      const a = r();
      out.push({ item: a < 0.35 ? 'farn' : a < 0.55 ? 'busch' : a < 0.7 ? 'pilze' : a < 0.85 ? 'gras' : 'stein', pos: [x, y], variante: Math.floor(r() * 3) });
    }
  }
  return out;
}
