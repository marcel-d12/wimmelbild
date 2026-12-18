// Die Karte des Lindmoorer Forsts: 80×80 Kacheln, größtenteils Wildnis.
// Hier steht, wo was liegt. Der Wald selbst wird aus Regeln erzeugt (siehe wald()),
// damit niemand 1500 Bäume von Hand setzen muss. Alles Besondere steht in PLATZIERT.
//
// Orientierung:  x wächst nach rechts unten, y nach links unten.
//   Hütte (36..44, 34..40)  ·  Hof südlich davon  ·  Teich im Westen (um 21, 49)
//   Wechselparzelle im Osten (um 55, 41)  ·  Pilzlichtung im Südosten (60, 60)
//   Suhle der Wildschweine im Nordosten (62, 24)  ·  Rehwiese im Nordwesten (23, 35)

export const GROESSE = [80, 80];
const [W, H] = GROESSE;

// ---------- Jorins Hütte ----------
// W = Wand, F = Wand mit Fenster, d = Innentür, T = Haustür, . = Dielenboden
export const HUETTE = { id: 'huette', pos: [36, 34], groesse: [9, 7], lichtInnen: [[2.5, 2, 46], [6.5, 2, 46], [4.5, 5.2, 70]] };
const GRUNDRISS = [
  'WWWWWWWWW',
  'W...W...F',
  'F...W...W',
  'WdWWWWdWW',
  'W.......F',
  'F.......W',
  'WWFWTWFWW',
];
function baueHaus(h, plan) {
  const out = [];
  const [hx, hy] = h.pos;
  const fest = (x, y) => 'WFdT'.includes(plan[y]?.[x] ?? ' ');
  plan.forEach((zeile, y) => [...zeile].forEach((c, x) => {
    if (c === '.') return;
    const n = fest(x, y - 1), s = fest(x, y + 1), w = fest(x - 1, y), o = fest(x + 1, y);
    const hinten = (y === 0 && x < zeile.length - 1) || (x === 0 && y < plan.length - 1);
    const daten = { haus: h.id, vorn: !hinten };
    if (c === 'd' || c === 'T') out.push({ item: 'tuer', pos: [hx + x, hy + y], daten: { ...daten, achse: (w || o) ? 'x' : 'y' }, name: c === 'T' ? 'Haustür' : 'Zimmertür' });
    else out.push({ item: 'wand', pos: [hx + x, hy + y], daten: { ...daten, n, s, w, o, fenster: c === 'F' } });
  }));
  out.push({ id: h.id, item: 'huettendach', pos: [hx, hy], daten: { haus: h.id }, zustand: 'dunkel' });
  return out;
}
const imHaus = (x, y) => x >= HUETTE.pos[0] && y >= HUETTE.pos[1] && x < HUETTE.pos[0] + 9 && y < HUETTE.pos[1] + 7;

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
// Wildwechsel und Schleichwege: bleiben baumfrei, sehen aber aus wie Waldboden
const WECHSEL = new Set();
for (const zug of [
  [[26, 60], [29, 56], [27, 54], [30, 53], [35, 46]],                 // Funkes Trampelpfad
  [[10, 34], [14, 36], [24, 36], [22, 42]],                           // Rehe
  [[23, 42], [29, 43], [33, 41], [31, 38]],                           // Knopf
  [[40, 57], [48, 58], [59, 59], [60, 70], [60, 79]],                 // Miras Pilzrunde
  [[41, 61], [41, 59], [40, 57]], [[41, 61], [43, 63]],                                             // Pieps
  [[62, 24], [58, 30], [52, 36]],                                     // Wildschweine
  [[18, 56], [24, 57], [28, 54]],                                     // Reiher am Südufer
]) raster(zug, WECHSEL);

// Offene Flächen: [cx, cy, rx, ry, art]
const FLAECHEN = [
  [40.5, 44, 11, 7, 'gras'],        // Hof
  [55.5, 41.5, 5.5, 6, 'gras'],     // Wechselparzelle
  [60, 60, 4.5, 3.5, 'lichtung'],   // Pilzlichtung
  [23, 35.5, 5, 3.5, 'lichtung'],   // Rehwiese
  [62, 24, 4.5, 4, 'gras'],         // Suhle
  [33, 32, 3, 2.5, 'gras'],         // Windrad-Hügel
];
function flaeche(x, y) {
  for (const [cx, cy, rx, ry, art] of FLAECHEN) if (ell(x, y, cx, cy, rx, ry) + (hash2(x, y, 5) - .5) * .25 < 1) return art;
  return null;
}
const amUfer = (x, y, d = 2) => { for (let i = -d; i <= d; i++) for (let k = -d; k <= d; k++) if (istTeich(x + i, y + k)) return true; return false; };

export function boden(x, y) {
  if (imHaus(x, y)) return 'dielen';
  if (istTeich(x, y)) return 'wasser';
  if (WEGE.has(x + ',' + y)) return 'weg';
  const f = flaeche(x, y);
  if (f) return f;
  if (amUfer(x, y, 2)) return 'gras';
  return 'wald';
}

// ---------- Von Hand platzierte Dinge ----------
const [hx, hy] = HUETTE.pos;
export const PLATZIERT = [
  ...baueHaus(HUETTE, GRUNDRISS),
  // Bad
  { item: 'toilette', pos: [hx + 3, hy + 1], innen: true },
  { item: 'waschtisch', pos: [hx + 2, hy + 1], innen: true },
  // Schlafkammer
  { id: 'bett', item: 'bett', pos: [hx + 7, hy + 1], innen: true, zustand: 'belegt' },
  { id: 'nachttisch', item: 'nachttisch', pos: [hx + 6, hy + 1], innen: true },
  { item: 'regal', pos: [hx + 5, hy + 1], innen: true },
  // Wohnküche
  { item: 'kueche', pos: [hx + 2, hy + 4], innen: true },
  { id: 'ofen', item: 'ofen', pos: [hx + 7, hy + 4], innen: true },
  { item: 'tisch', pos: [hx + 7, hy + 5], innen: true },
  { item: 'stuhl', pos: [hx + 6, hy + 5], r: 3, innen: true },
  { item: 'regal', pos: [hx + 5, hy + 4], innen: true, name: 'Werkzeugregal', beschreibung: 'Axt-Öl, Schnitzmesser, drei halbfertige Holztiere und ein Stapel Postkarten aus Lindmoor.' },

  // Hof
  { id: 'holzstapel', item: 'holzstapel', pos: [46, 42], zustand: 'n1' },
  { id: 'hackklotz', item: 'hackklotz', pos: [44, 46] },
  { item: 'brunnen', pos: [36, 43], name: 'Alter Brunnen', beschreibung: 'Vom Großvater gegraben. Seit es den Regentank gibt, holt Jorin hier nur noch sein Trinkwasser – aus Gewohnheit, und weil es besser schmeckt.' },
  { id: 'feuer', item: 'lagerfeuer', pos: [36, 47] },
  { item: 'hocker', pos: [36, 45] },
  { item: 'bank', pos: [37, 49] },
  { item: 'bienenstock', pos: [32, 43] },
  { item: 'bienenstock', pos: [32, 45] },
  { item: 'hochbeet', pos: [33, 40] },
  { item: 'hochbeet', pos: [33, 38] },
  { item: 'schubkarre', pos: [45, 44] },
  { item: 'vogelhaus', pos: [45, 41] },
  { item: 'wegweiser', pos: [41, 48], name: 'Wegweiser', beschreibung: '„Lindmoor 1,7 km · Pilzkreis · Wildbrücke“. Jemand hat mit Kreide ein Herz dazugemalt. Jorin behauptet, das war der Regen.' },
  { id: 'laterne-1', item: 'laterne', pos: [41, 43] },
  { id: 'laterne-2', item: 'laterne', pos: [38, 46] },
  { id: 'laterne-3', item: 'laterne', pos: [32, 48] },
  // Technik 2042
  { item: 'regentank', pos: [35, 37] },
  { item: 'wetterstation', pos: [46, 35] },
  { item: 'windrad', pos: [33, 32] },
  { item: 'lastenrad', pos: [42, 42] },
  { id: 'wurzelknoten', item: 'wurzelknoten', pos: [52, 40] },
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
  { id: 'eiche-uhla', item: 'eiche', pos: [30, 29], name: 'Eulen-Eiche', beschreibung: 'In der hohlen Krone schläft tagsüber Uhla, die Waldohreule. Moos macht um diesen Baum einen großen Bogen.' },
  { item: 'bluetenbaum', pos: [30, 41] }, { item: 'bluetenbaum', pos: [48, 48], variante: 1 }, { item: 'bluetenbaum', pos: [26, 33] },
  { item: 'birke', pos: [30, 46] }, { item: 'birke', pos: [26, 42], variante: 1 }, { item: 'birke', pos: [12, 50] },
  { id: 'fuchsbau', item: 'fuchsbau', pos: [25, 60] },
  { id: 'apfel', item: 'apfel', pos: [41, 58] },
  { item: 'baumstumpf', pos: [29, 57] },
];

const offen = (x, y) => imHaus(x, y) || istTeich(x, y) || !!flaeche(x, y);

// ---------- Der Wald (aus Regeln erzeugt) ----------
export function wald() {
  const belegt = new Set();
  for (const p of PLATZIERT) for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) belegt.add((p.pos[0] + i - 1) + ',' + (p.pos[1] + k - 1));
  const out = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = x + ',' + y;
    const b = boden(x, y);
    if (b === 'wasser' || b === 'dielen' || b === 'weg') continue;
    const r = hash2(x, y), r2 = hash2(x, y, 9);
    const frei = WECHSEL.has(k);
    // Ufer: Schilf
    if (amUfer(x, y, 1)) { if (!belegt.has(k) && !frei && r < .6) out.push({ item: 'schilf', pos: [x, y], variante: r2 < .5 ? 0 : 1 }); continue; }
    if (belegt.has(k)) continue;
    // um das Haus herum bleibt es frei
    if (x >= hx - 2 && x <= hx + 10 && y >= hy - 1 && y <= hy + 8) { if (r < .05) out.push({ item: 'gras', pos: [x, y], variante: Math.floor(r2 * 3) }); continue; }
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
        out.push({ item, pos: [x, y], variante: Math.floor(hash2(x, y, 3) * 3) });
        continue;
      }
      if (r < dichte + .05) { out.push({ item: 'busch', pos: [x, y], variante: Math.floor(r2 * 3) }); continue; }
      if (r < dichte + .14) { out.push({ item: 'farn', pos: [x, y], variante: r2 < .5 ? 0 : 1 }); continue; }
      if (r > .985) { out.push({ item: 'stein', pos: [x, y], variante: r2 < .5 ? 0 : 1 }); continue; }
      if (r > .965) { out.push({ item: 'pilze', pos: [x, y], variante: r2 < .5 ? 0 : 1 }); continue; }
      if (r > .955) out.push({ item: 'baumstumpf', pos: [x, y] });
      continue;
    }
    // offene Flächen und Wildwechsel: nur niedriges Grün, nichts versperrt den Weg
    if (b === 'lichtung') { if (r < .22) out.push({ item: 'blumen', pos: [x, y], variante: Math.floor(r2 * 4) }); else if (r < .3 && ell(x, y, 60, 60, 4.5, 3.5) < 1) out.push({ item: 'pilze', pos: [x, y], variante: r2 < .5 ? 0 : 1 }); else if (r < .4) out.push({ item: 'gras', pos: [x, y], variante: Math.floor(r2 * 3) }); continue; }
    if (r < .07) out.push({ item: 'gras', pos: [x, y], variante: Math.floor(r2 * 3) });
    else if (r < .1 && !frei) out.push({ item: 'blumen', pos: [x, y], variante: Math.floor(r2 * 4) });
    else if (frei && r < .16) out.push({ item: 'farn', pos: [x, y], variante: r2 < .5 ? 0 : 1 });
  }
  return out;
}

// Für Effekte im Renderer
export const EFFEKTE = {
  rauch: [{ wenn: 'ofen', zustand: 'an', haus: 'huette', pos: [hx + 1.75, hy + 1.55], z: 88 }],
  schmetterlinge: [[34, 39], [34, 41], [22, 35], [25, 36], [60, 60], [58, 61], [45, 47], [31, 44], [55, 42], [63, 25], [38, 50], [24, 34]],
  libellen: [[21, 49], [17, 46], [24, 51]],
  gluehwuermchen: [[36, 46, 9], [22, 49, 10], [55, 41, 6], [60, 60, 5]],
};

// Kleine Kontrollkarte für die Konsole: node -e "import('./src/world/karte.js').then(m => console.log(m.ascii()))"
export function ascii() {
  const z = { wasser: '~', weg: ':', dielen: '#', gras: '.', lichtung: ',', wald: ' ' };
  const g = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => z[boden(x, y)]));
  for (const p of [...PLATZIERT, ...wald()]) { const c = { tanne: 'T', kiefer: 'T', laubbaum: 'O', birke: 'O', eiche: 'E', busch: 'b', schilf: '|', steg: '=', faellbaum: 'F', wand: '#', tuer: 'd' }[p.item]; if (c && g[p.pos[1]]?.[p.pos[0]]) g[p.pos[1]][p.pos[0]] = c; }
  return g.map((r, y) => String(y).padStart(2) + ' ' + r.join('')).join('\n');
}
