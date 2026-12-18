// Prüft das Drehbuch ohne Browser: node tools/pruefen.mjs
// Zeigt Warnungen (Zeitkonflikte, fehlende Wege, Loop-Brüche) und die Ereignisliste.
import WELT from '../src/world/index.js';
import { ITEMS } from '../src/catalog/items.js';
import { compile, fmt } from '../src/engine/drehbuch.js';

const [W, H] = WELT.groesse;
const blocked = new Uint8Array(W * H);
for (const p of WELT.items) {
  const it = ITEMS[p.item];
  if (!it) { console.log('Unbekanntes Item:', p.item); continue; }
  if (!it.blockiert) continue;
  const [a, b] = it.groesse;
  for (let i = 0; i < a; i++) for (let k = 0; k < b; k++) { const x = p.pos[0] + i, y = p.pos[1] + k; if (x < W && y < H) blocked[y * W + x] = 1; }
}
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (WELT.boden(x, y) === 'wasser') blocked[y * W + x] = 1;
const c = compile(WELT, { w: W, h: H, blocked });
if (process.argv.includes('--ereignisse')) for (const e of c.events) console.log(fmt(e.t).padStart(5), e.wer.padEnd(14), e.text);
console.log(c.warnungen.length ? `\n${c.warnungen.length} Warnung(en):` : '\nKeine Warnungen. Drehbuch ist sauber.');
for (const w of c.warnungen) console.log(' ', fmt(w.t).padStart(5), w.wer.padEnd(8), w.text);
process.exit(c.warnungen.length ? 1 : 0);
