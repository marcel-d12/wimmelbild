// Prüft das Drehbuch ohne Browser: node tools/pruefen.mjs [--ereignisse] [--jena | --neu | --cafe] [--gruende]
// Zeigt für jeden Durchlauf Warnungen (Zeitkonflikte, fehlende Wege, Loop-Brüche).
// --jena prüft die Szene Jenaer Markt statt Lindmoor, --neu das neu gebaute Lindmoor (src/welt-lindmoor).
const WELT = (await import(process.argv.includes('--jena') ? '../src/welt-jena/index.js' : process.argv.includes('--neu') ? '../src/welt-lindmoor/index.js' : process.argv.includes('--cafe') ? '../src/welt-cafe/index.js' : '../src/world/index.js')).default;
import { baueGitter, kontext } from '../src/engine/gitter.js';
import { compile, fmt } from '../src/engine/drehbuch.js';

const { grid, warnungen, items } = baueGitter(WELT);
for (const w of warnungen) console.log(w);
console.log(`${items.length} Items auf ${WELT.groesse.join('×')} Kacheln, ${WELT.figuren.length} Figuren`);
let fehler = warnungen.length;
for (let k = 0; k < (WELT.varianten || 1); k++) {
  const c = compile(WELT, grid, kontext(WELT, k));
  if (k === 0 && process.argv.includes('--ereignisse')) for (const e of c.events) console.log(fmt(e.t).padStart(5), e.wer.padEnd(14), e.text);
  if (k === 0) bedarf(c);
  console.log(c.warnungen.length ? `\nDurchlauf ${k + 1}: ${c.warnungen.length} Warnung(en):` : `Durchlauf ${k + 1}: keine Warnungen.`);
  for (const w of c.warnungen) console.log(' ', fmt(w.t).padStart(5), w.wer.padEnd(8), w.text);
  // Baukasten-Begegnungen, die an diesem Tag nicht passen, fallen aus (Info, keine Warnung)
  for (const a of c.ausfaelle) console.log(`  (fällt aus) ${fmt(a.t).padStart(5)} ${a.titel}${process.argv.includes('--gruende') ? ': ' + a.gruende.join('; ') : ''}`);
  fehler += c.warnungen.length;
}
if (process.argv.includes('--cafe')) {
  const { VERSPAETET } = await import('../src/welt-cafe/plan.js');
  if (VERSPAETET.length) console.log(`\nVom Planer verschoben (Weg länger als die Zeit), ${VERSPAETET.length}:`);
  for (const v of VERSPAETET) console.log(' ', v.wer.padEnd(8), `${fmt(v.soll)} -> ${fmt(v.ist)} (+${(v.ist - v.soll).toFixed(0)} s)`, v.was);
}
if (process.argv.includes('--neu')) {
  // Was der Planer (src/welt-lindmoor/plan.js) verschieben musste, weil der Weg länger war als die Zeit
  const { VERSPAETET } = await import('../src/welt-lindmoor/plan.js');
  const gesehen = new Set();
  const liste = VERSPAETET.filter(v => { const k = v.wer + v.soll + v.was; if (gesehen.has(k)) return false; gesehen.add(k); return true; });
  if (liste.length) console.log(`\nVom Planer verschoben (Weg länger als die Zeit), ${liste.length}:`);
  for (const v of liste) console.log(' ', v.wer.padEnd(8), `${fmt(v.soll)} -> ${fmt(v.ist)} (+${(v.ist - v.soll).toFixed(0)} s)`, v.was);
}
console.log(fehler ? '' : '\nDrehbuch ist sauber.');

// Bedürfnisse (Tag 1): Toilettengänge und Mahlzeiten jedes Menschen. Nur zur Übersicht, keine Warnung.
function bedarf(c) {
  const zeilen = [];
  for (const f of c.figuren.values()) {
    if ((f.fig.art || 'mensch') !== 'mensch') continue;
    const klo = f.klos.length + f.ch.taetigkeit.filter(x => /toilette/i.test(x.v) && x.v !== 'Auf der Toilette').length;
    const essen = new Set(f.segs.filter(s => s.anim === 'essen' || s.anim === 'stehessen').map(s => Math.floor(s.t0 / 60))).size
      + f.ch.taetigkeit.filter(x => /Kantine|Gasthaus/.test(x.v)).length;
    zeilen.push(`${f.id.padEnd(8)} Klo ${klo}  Mahlzeiten ${essen}`);
  }
  console.log('Bedürfnisse (Tag 1):\n  ' + zeilen.join('\n  '));
}
process.exit(fehler ? 1 : 0);
