// Fundsachen für „Entdecken“ (Lindmoor neu): kleine Dinge, die nur an bestimmten Tagen herumliegen und die man
// anklicken kann (Wetterheft, Zettel, Lohnzettel, Zählstreifen). Gleicher Stil wie items.js.
//
// Zustände: 'weg' (nicht da, malt nichts und ist nicht anklickbar), 'da' (liegt da und blinkt kurz auf, damit
// man es findet), 'ruhig' (schon gefunden: liegt da, blinkt nicht mehr). Welcher Tag 'da' ist, steht in
// src/welt-lindmoor/fundstuecke.js; 'ruhig' setzt src/entdecken.js, sobald das Stück im Archiv ist.
// daten.z: Höhe in Pixeln, auf der das Ding liegt (Bank 9, Tisch 14, Teigtisch 17, Boden 0).
// Wird in items.js in den Katalog ITEMS eingemischt.

import { px, rect, line } from '../engine/pixel.js';

// Ein kurzes Aufblitzen (zwei von sechs Bildern): ein Kreuz aus hellen Pixeln über dem Ding
function blitz(g, x, y, frame) {
  if (frame === 0) { px(g, x, y - 1, '#ffffff'); px(g, x - 1, y, '#bff8ff'); px(g, x + 1, y, '#bff8ff'); px(g, x, y + 1, '#bff8ff'); px(g, x, y, '#ffffff'); }
  else if (frame === 1) { for (const [dx, dy] of [[0, -2], [0, 2], [-2, 0], [2, 0]]) px(g, x + dx, y + dy, '#7fe8f0'); px(g, x, y, '#ffffff'); }
}

function zeichne(g, P, o) {
  if (o.zustand === 'weg') return;
  const z = o.daten?.z ?? 0, v = o.variante;
  const [cx, cy] = P(.5, .5, z).map(Math.round);
  if (v === 0) {
    // Wetterheft: grüner Pappdeckel, aufgeschlagen, mit Bleistift
    rect(g, cx - 5, cy - 2, 5, 4, '#f4ecd8'); rect(g, cx, cy - 2, 5, 4, '#fffdf6');
    line(g, cx - 5, cy + 2, cx + 4, cy + 2, '#2f6e3c'); px(g, cx - 6, cy + 1, '#2f6e3c'); px(g, cx + 5, cy + 1, '#2f6e3c');
    for (let i = 0; i < 3; i++) { line(g, cx - 4, cy - 1 + i, cx - 2, cy - 1 + i, '#8a8a9a'); line(g, cx + 1, cy - 1 + i, cx + 3 - (i % 2), cy - 1 + i, '#8a8a9a'); }
    line(g, cx + 2, cy + 3, cx + 6, cy + 1, '#e0a128'); px(g, cx + 6, cy + 1, '#3a3a4a');
  } else if (v === 1 || v === 2) {
    // Zettel: weiß (Liste) oder gelb (Lohnzettel), leicht schief, mit Zeilen
    const papier = v === 1 ? '#fffdf6' : '#f6e08a', schrift = v === 1 ? '#6a5a4a' : '#7a6420';
    for (let i = 0; i < 4; i++) line(g, cx - 3 + (i > 1 ? 1 : 0), cy - 2 + i, cx + 3 + (i > 1 ? 1 : 0), cy - 2 + i, papier);
    px(g, cx - 2, cy - 1, schrift); px(g, cx - 1, cy - 1, schrift); px(g, cx + 1, cy - 1, schrift);
    px(g, cx - 1, cy + 1, schrift); px(g, cx + 1, cy + 1, schrift); px(g, cx + 2, cy + 1, schrift);
    if (v === 2) px(g, cx + 3, cy - 2, '#c43f3a');   // roter Stempel in der Ecke
  } else {
    // Zählstreifen von Moos: ein kleines Ausgabegerät mit eingerolltem Thermopapier und grüner Leuchte
    rect(g, cx - 3, cy - 4, 6, 4, '#3a4a5e'); rect(g, cx - 2, cy - 4, 4, 1, '#55657a');
    px(g, cx + 2, cy - 3, '#6cf08a');
    for (let i = 0; i < 4; i++) line(g, cx - 2 + i, cy + i - 1, cx + 1 + i, cy + i - 1, i === 3 ? '#e8e4d8' : '#fbf8ee');
    px(g, cx, cy, '#8a8a9a'); px(g, cx + 2, cy + 1, '#8a8a9a');
  }
  if (o.zustand === 'da') blitz(g, cx + (v === 0 ? 4 : 3), cy - (v === 3 ? 7 : 5), o.frame);
}

export const FUNDSACHEN = {
  fundsache: {
    name: 'Fundstück', kategorie: 'Entdecken',
    beschreibung: 'Etwas, das hier nicht immer liegt. Anklicken, dann landet es in Spurs Archiv.',
    groesse: [1, 1], hoch: 30, rand: 6, blockiert: false, varianten: 4, versatz: -.3,
    zustaende: ['weg', 'da', 'ruhig'], vorschau: 'ruhig', bilder: { da: 6 },
    fund: true,
    zeichne,
  },
};
