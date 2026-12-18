// Reine Logik ohne Browser: macht aus der Weltbeschreibung Item-Instanzen und das
// Kollisionsgitter. Wird vom Spiel und vom Prüfskript (tools/pruefen.mjs) benutzt.

import { ITEMS } from '../catalog/items.js';

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export function baueGitter(def) {
  const [W, H] = def.groesse;
  const items = [];
  const blocked = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (def.boden(x, y) === 'wasser') blocked[y * W + x] = 1;
  let uid = 0;
  const warnungen = [];
  for (const p of def.items) {
    const it = ITEMS[p.item];
    if (!it) { warnungen.push('Unbekanntes Item: ' + p.item); continue; }
    const r = (p.r || 0) & 3;
    const [a0, b0] = it.groesse;
    const [a, b] = r & 1 ? [b0, a0] : [a0, b0];
    const inst = {
      uid: uid++, id: p.id || `${p.item}@${p.pos.join(',')}`, typ: p.item, def: it, pos: p.pos,
      r, daten: p.daten || null, innen: !!p.innen, a, b,
      variante: (p.variante ?? 0) % (it.varianten || 1),
      seed: hash(p.pos.join(',')) % 4,
      start: p.zustand ?? (it.zustaende ? it.zustaende[0] : 'standard'),
      name: p.name || it.name, beschreibung: p.beschreibung || it.beschreibung,
    };
    inst.key = p.pos[0] + a / 2 + p.pos[1] + b / 2 - (it.flach ? .6 : 0) - (it.versatz || 0); // Tiefensortierung (versatz: niedrige Sitzmöbel früher malen, damit Sitzende davor erscheinen)
    items.push(inst);
    for (let i = 0; i < a; i++) for (let k = 0; k < b; k++) {
      const x = p.pos[0] + i, y = p.pos[1] + k;
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      if (it.begehbar) blocked[y * W + x] = 0;
      else if (it.blockiert) blocked[y * W + x] = 1;
    }
  }
  return { W, H, items, grid: { w: W, h: H, blocked }, warnungen };
}

// Kontext eines Durchlaufs (z.B. welcher Baum heute dran ist)
export const kontext = (def, k) => def.kontext ? def.kontext(k) : { k };
