// Zeigt die Zeitleiste einer Figur: node tools/segmente.mjs yusuf [tag 1..4] [von] [bis]
// Hilft beim Einfügen neuer Schritte (wann kommt die Figur wo an, wo ist Luft).
// Szene Jenaer Markt: SZENE=jena node tools/segmente.mjs ilse 1 · neues Lindmoor: SZENE=neu
const WELT = (await import(process.env.SZENE === 'jena' ? '../src/welt-jena/index.js' : process.env.SZENE === 'neu' ? '../src/welt-lindmoor/index.js' : '../src/world/index.js')).default;
import { baueGitter, kontext } from '../src/engine/gitter.js';
import { compile, fmt, zeit } from '../src/engine/drehbuch.js';
const [id, tag = 1, von = '0:00', bis = '10:00'] = process.argv.slice(2);
const { grid } = baueGitter(WELT);
const c = compile(WELT, grid, kontext(WELT, +tag - 1));
const f = c.figuren.get(id);
const t0 = zeit(von), t1 = zeit(bis);
const z = (t) => `${fmt(t)}.${String(Math.round((t % 1) * 10))}`;
for (const s of f.segs) {
  if (s.t1 < t0 || s.t0 > t1) continue;
  const wo = s.typ === 'geh' ? `${s.pts[0].map(Math.floor)} -> ${s.pts.at(-1).map(Math.floor)}` : s.pos ? `${s.pos.map(Math.floor)}` : s.ziel;
  console.log(z(s.t0).padStart(7), '-', z(s.t1).padStart(7), s.typ.padEnd(5), (s.anim || '').padEnd(12), wo);
}
for (const w of c.warnungen.filter(w => w.wer === id)) console.log('!', fmt(w.t), w.text);
