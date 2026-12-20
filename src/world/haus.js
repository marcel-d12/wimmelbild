// Baut aus einem Grundriss Wände, Türen und Dach (für Jorins Hütte, die Dorfhäuser und Lindmoor neu).
// W = Wand, F = Wand mit Fenster, d = Innentür, T = Haustür, . = Boden
// Dorfhäuser bringen eigene Farben mit (h.farbe, h.akzent) und ein Dach aus dorfdach() (h.dach),
// Jorins Hütte ist ein Blockhaus. h.art = 'glas' baut ein Gewächshaus (Glaswände, Glasdach).

import { ITEMS } from '../catalog/items.js';
import { dorfdach } from '../catalog/dorf-items.js';
import { glasdach } from '../catalog/strasse.js';

export function baueHaus(h, plan) {
  const out = [];
  const [hx, hy] = h.pos;
  const glas = h.art === 'glas';
  const dorf = !!h.dach || glas;
  const farben = dorf ? { farbe: h.farbe, akzent: h.akzent } : {};
  const wand = glas ? 'glaswand' : dorf ? 'dorfwand' : 'wand', tuer = glas ? 'glastuer' : dorf ? 'dorftuer' : 'tuer';
  const fest = (x, y) => 'WFdT'.includes(plan[y]?.[x] ?? ' ');
  plan.forEach((zeile, y) => [...zeile].forEach((c, x) => {
    if (c === '.') return;
    const n = fest(x, y - 1), s = fest(x, y + 1), w = fest(x - 1, y), o = fest(x + 1, y);
    const hinten = (y === 0 && x < zeile.length - 1) || (x === 0 && y < plan.length - 1);
    const daten = { haus: h.id, vorn: !hinten, ...farben };
    if (c === 'd' || c === 'T') out.push({ item: tuer, pos: [hx + x, hy + y], daten: { ...daten, achse: (w || o) ? 'x' : 'y', haustuer: c === 'T' }, name: c === 'T' ? (h.tuerName || 'Haustür') : 'Zimmertür' });
    else out.push({ item: wand, pos: [hx + x, hy + y], daten: { ...daten, n, s, w, o, fenster: c === 'F' } });
  }));
  let dach = 'huettendach';
  if (dorf) {
    dach = 'dach-' + h.id;
    const A = h.groesse[0], B = h.groesse[1];
    ITEMS[dach] = glas ? glasdach({ A, B, name: h.name, beschreibung: h.beschreibung }) : dorfdach({ A, B, name: h.name, beschreibung: h.beschreibung, ...h.dach });
  }
  out.push({ id: h.id, item: dach, pos: [hx, hy], daten: { haus: h.id }, zustand: h.licht || 'dunkel', name: h.name, beschreibung: h.beschreibung });
  return out;
}

// Prüft einen Grundriss: alle Zeilen gleich lang, passend zur Größe, Rand nur aus Wänden und Türen
export function pruefeGrundriss(h) {
  const fehler = [];
  const [A, B] = h.groesse;
  if (h.plan.length !== B) fehler.push(`${h.id}: ${h.plan.length} Zeilen statt ${B}`);
  h.plan.forEach((z, y) => {
    if (z.length !== A) fehler.push(`${h.id}: Zeile ${y} hat ${z.length} Zeichen statt ${A}`);
    [...z].forEach((c, x) => { if ((x === 0 || y === 0 || x === A - 1 || y === B - 1) && c === '.') fehler.push(`${h.id}: Loch im Rand bei ${x},${y}`); });
  });
  return fehler;
}
