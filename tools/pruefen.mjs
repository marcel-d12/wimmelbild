// Prüft das Drehbuch ohne Browser: node tools/pruefen.mjs [--ereignisse]
// Zeigt für jeden Durchlauf Warnungen (Zeitkonflikte, fehlende Wege, Loop-Brüche).
import WELT from '../src/world/index.js';
import { baueGitter, kontext } from '../src/engine/gitter.js';
import { compile, fmt } from '../src/engine/drehbuch.js';

const { grid, warnungen, items } = baueGitter(WELT);
for (const w of warnungen) console.log(w);
console.log(`${items.length} Items auf ${WELT.groesse.join('×')} Kacheln, ${WELT.figuren.length} Figuren`);
let fehler = warnungen.length;
for (let k = 0; k < (WELT.varianten || 1); k++) {
  const c = compile(WELT, grid, kontext(WELT, k));
  if (k === 0 && process.argv.includes('--ereignisse')) for (const e of c.events) console.log(fmt(e.t).padStart(5), e.wer.padEnd(14), e.text);
  console.log(c.warnungen.length ? `\nDurchlauf ${k + 1}: ${c.warnungen.length} Warnung(en):` : `Durchlauf ${k + 1}: keine Warnungen.`);
  for (const w of c.warnungen) console.log(' ', fmt(w.t).padStart(5), w.wer.padEnd(8), w.text);
  fehler += c.warnungen.length;
}
console.log(fehler ? '' : '\nDrehbuch ist sauber.');
process.exit(fehler ? 1 : 0);
