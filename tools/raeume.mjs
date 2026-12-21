// Prüft die Häuser einer Szene: Ist jede Kachel hinter einer Tür frei, und erreicht man von der Haustür
// aus jeden freien Boden im Haus? Aufruf: node tools/raeume.mjs [szene]   (Standard: welt-lindmoor)
import { baueGitter } from '../src/engine/gitter.js';
const szene = process.argv[2] || 'welt-lindmoor';
const def = (await import(`../src/${szene}/index.js`)).default;
const { grid, items } = baueGitter(def);
const W = grid.w, frei = (x, y) => !grid.blocked[y * W + x];
let fehler = 0;
for (const h of def.haeuser) {
  if (!h.plan) continue;
  const [hx, hy] = h.pos, [A, B] = h.groesse;
  const c = (x, y) => h.plan[y]?.[x];
  const tueren = [];
  for (let y = 0; y < B; y++) for (let x = 0; x < A; x++) if ('dT'.includes(c(x, y))) tueren.push([x, y]);
  // hinter jeder Tür (beide Seiten) muss frei sein
  for (const [x, y] of tueren) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nx = x + dx, ny = y + dy;
    if (c(nx, ny) !== '.') continue;
    if (!frei(hx + nx, hy + ny)) { console.log(`${h.id}: Tür ${x},${y} zugestellt bei ${nx},${ny}`); fehler++; }
  }
  // Erreichbarkeit von den Haustüren aus
  const starts = tueren.filter(([x, y]) => c(x, y) === 'T');
  if (!starts.length) continue;
  const seen = new Set(starts.map(s => s.join(','))), q = [...starts];
  while (q.length) {
    const [x, y] = q.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
      if (seen.has(k) || nx < 0 || ny < 0 || nx >= A || ny >= B) continue;
      const z = c(nx, ny);
      if (z === '.' ? !frei(hx + nx, hy + ny) : !'dT'.includes(z)) continue;
      seen.add(k); q.push([nx, ny]);
    }
  }
  const weg = [];
  for (let y = 0; y < B; y++) for (let x = 0; x < A; x++) if (c(x, y) === '.' && frei(hx + x, hy + y) && !seen.has(x + ',' + y)) weg.push(x + ',' + y);
  if (weg.length) { console.log(`${h.id}: nicht erreichbar: ${weg.join(' ')}`); fehler++; }
  // Haustür außen: freie Kachel davor?
  for (const [x, y] of tueren.filter(([x, y]) => c(x, y) === 'T')) {
    const aussen = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x + dx, y + dy]).filter(([nx, ny]) => nx < 0 || ny < 0 || nx >= A || ny >= B);
    if (!aussen.some(([nx, ny]) => frei(hx + nx, hy + ny))) { console.log(`${h.id}: Haustür ${x},${y} außen zugestellt`); fehler++; }
  }
}
// Dinge, die sich überlappen (zwei blockierende Dinge auf einer Kachel)
const belegt = new Map();
for (const it of items) {
  if (!it.def.blockiert || it.def.flach) continue;
  for (let i = 0; i < it.a; i++) for (let k = 0; k < it.b; k++) {
    const key = (it.pos[0] + i) + ',' + (it.pos[1] + k);
    if (belegt.has(key) && !/wand|tuer/.test(it.typ + belegt.get(key)) && !['busch', 'farn', 'gras', 'blumen', 'tanne', 'kiefer', 'laubbaum', 'birke'].includes(it.typ)) { console.log(`Überlappung bei ${key}: ${belegt.get(key)} und ${it.typ}`); fehler++; }
    belegt.set(key, it.typ);
  }
}
console.log(fehler ? `${fehler} Probleme.` : 'Alle Räume erreichbar, keine Tür zugestellt.');
