// Freie Zeitfenster für neue Begegnungen: node tools/frei.mjs [--jena] [--tag 2] [--min 15] figur [figur2 …]
// Frei heißt: Die Figur ist nicht unterwegs und in keiner Begegnung. Eine Baukasten-Begegnung muss in einem
// freien Fenster anfangen und in einem freien Fenster enden (dazwischen darf die Figur sonst etwas tun).
// Mit mehreren Figuren: nur Fenster, in denen alle zugleich frei sind.
// --draussen lässt Zeiten weg, in denen die Figur im Haus (versteckt) ist. --still lässt auch Zeiten weg, in denen sie spricht.
const arg = process.argv.slice(2);
const opt = (n, d) => { const i = arg.indexOf(n); if (i < 0) return d; const v = arg[i + 1]; arg.splice(i, 2); return v; };
const jena = arg.includes('--jena'), neu = arg.includes('--neu'); const draussen = arg.includes('--draussen'); const still = arg.includes('--still');
const tag = +opt('--tag', 1), min = +opt('--min', 20);
const ids = arg.filter(a => !a.startsWith('--'));
const WELT = (await import(jena ? '../src/welt-jena/index.js' : neu ? '../src/welt-lindmoor/index.js' : '../src/world/index.js')).default;
import { baueGitter, kontext } from '../src/engine/gitter.js';
import { compile, link, fmt, stateAt } from '../src/engine/drehbuch.js';
const { grid } = baueGitter(WELT);
const c = link(compile(WELT, grid, kontext(WELT, tag - 1)));
const DT = .5, N = Math.floor(c.loop / DT);
const freiBei = (id) => {
  const f = c.figuren.get(id);
  if (!f) { console.log('Unbekannt:', id); process.exit(1); }
  const out = new Uint8Array(N);
  for (let i = 0; i < N; i++) {
    const t = i * DT;
    const sg = f.segs.find(s => t >= s.t0 && t < s.t1);
    const s = stateAt(f, t);
    out[i] = sg && sg.typ === 'steh' && (!still || !s.blase) && (!draussen || !s.versteckt) && !c.fenster.some(w => w.figur === id && t >= w.von - 1 && t < w.bis + 1) ? 1 : 0;
  }
  return out;
};
const fr = ids.map(freiBei);
let a = -1;
for (let i = 0; i <= N; i++) {
  const ok = i < N && fr.every(x => x[i]);
  if (ok && a < 0) a = i;
  if (!ok && a >= 0) {
    const t0 = a * DT, t1 = i * DT;
    if (t1 - t0 >= min) {
      const info = ids.map(id => { const s = stateAt(c.figuren.get(id), t0 + .1); return `${id} [${Math.floor(s.x)},${Math.floor(s.y)}]${s.hoehe > .5 ? ' sitzt' : ''}${s.versteckt ? ' drinnen' : ''} ${s.taetigkeit}`; });
      console.log(`${fmt(t0)}–${fmt(t1)} (${Math.round(t1 - t0)} s)  ${info.join('  |  ')}`);
    }
    a = -1;
  }
}
