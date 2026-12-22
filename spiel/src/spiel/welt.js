// Simulation: Räume, Figuren mit Tagesplänen, Tiere, Wege zwischen den Orten.
import { Raum, weg, daneben } from '../gfx/raum.js';
import { RAEUME } from '../welt/raeume.js';
import { FIGUREN, MASCHINEN, TIERE } from '../welt/figuren.js';
import { S, fuhrnacht } from './zustand.js';

export const RI = { '1,0': 0, '1,1': 1, '0,1': 2, '-1,1': 3, '-1,0': 4, '-1,-1': 5, '0,-1': 6, '1,-1': 7 };
export const richtung = (dx, dy) => RI[Math.sign(Math.round(dx)) + ',' + Math.sign(Math.round(dy))] ?? 1;
/** Blickrichtung von a nach b, feiner als nur die Vorzeichen */
export const zuBlick = (ax, ay, bx, by) => { const w = Math.atan2(by - ay, bx - ax) * 180 / Math.PI; return ((Math.round(w / 45) % 8) + 8) % 8; };

export const raeume = {};
export const wesen = [];
export let ich = null, kiesel = null, kiepe = null;
export const raum = () => raeume[S.d.ort];

const mach = (o) => ({ x: 0, y: 0, raum: null, weg: [], ri: 1, pose: 'steh', t: Math.random() * 9, tempo: 2.1, soll: null, warte: 0, ...o });
export function baueRaeume() { for (const k in RAEUME) raeume[k] = new Raum(RAEUME[k]); }
export function baueWesen() {
  wesen.length = 0;
  ich = mach({ id: 'ich', name: S.d.name, look: S.d.look, raum: S.d.ort, x: S.d.x, y: S.d.y, ri: S.d.ri, tempo: 3.5 }); wesen.push(ich);
  kiesel = mach({ id: 'kiesel', name: 'Kiesel', wesen: 'kiesel', raum: S.d.ort, x: S.d.x - 0.7, y: S.d.y + 0.5, folgt: 1 }); wesen.push(kiesel);
  for (const [id, f] of Object.entries(FIGUREN)) wesen.push(mach({ id, name: f.name, look: f.look, plan: f, mensch: 1, tempo: id === 'lene' ? 2.8 : id === 'bernd' || id === 'tilde' ? 1.8 : 2.3 }));
  for (const [id, m] of Object.entries(MASCHINEN)) { const p = m.plan[0]; wesen.push(mach({ id, name: m.name, wesen: m.wesen, maschine: 1, raum: p[1], x: p[2], y: p[3], ri: p[4], pose: p[5], heimX: p[2], heimY: p[3], umher: m.umher || 0, tempo: 1.2 })); }
  for (const t of TIERE) wesen.push(mach({ id: t.id + (t.nr || ''), art: t.id, wesen: t.id, tier: 1, raum: t.raum, x: t.x, y: t.y, heimX: t.x, heimY: t.y, umher: t.r, posen: t.pose, pose: t.pose[0], ri: t.ri ?? Math.floor(Math.random() * 8), tempo: t.id === 'huhn' ? 1.3 : 2.6 }));
  kiepe = mach({ id: 'kiepe', name: 'Kiepe', wesen: 'kiepe', raum: null, tempo: 1.1, maschine: 1 }); wesen.push(kiepe);
}

// ---------- Tagespläne ----------
const PLATZ = { ines: [6, 2, 1], gerold: [10, 2, 2], pit: [8, 6, 4], yusuf: [8, 5, 4], jorin: [5, 5, 0], mira: [5, 4, 0], tilde: [5, 6, 0], bernd: [8, 4, 4], lene: [7, 9, 6] };
const FEST = { ines: [12, 10, 5, 'tanz'], gerold: [8, 10, 0, 'sitz'], pit: [12, 7, 3, 'red'], yusuf: [9, 10, 6, 'tanz'], jorin: [7, 6, 0, 'steh'], mira: [8, 6, 3, 'red'], tilde: [5, 4, 0, 'sitz'], bernd: [11, 12, 6, 'sitz'], lene: [9, 7, 1, 'tanz'] };
export function planHeute(id) {
  const f = FIGUREN[id], t = f.tage?.[S.d.tag]; let p = t === 'nacht' ? f.nacht : Array.isArray(t) ? t : f.plan;
  if (S.d.tag === 6) {
    const s = PLATZ[id], q = FEST[id]; p = p.filter(e => e[0] < 800 && e[0] !== 'heim');
    p = [...p, [850, 'saal', s[0], s[1], s[2], id === 'gerold' ? 'steh' : id === 'lene' ? 'steh' : 'sitz', 'wartet im Ratssaal auf die Abstimmung'], [1000, 'platz', q[0], q[1], q[2], q[3], 'feiert Lindenfest'], [1350, 'heim']];
  }
  return p;
}
export function sollVon(w) { const p = planHeute(w.id), m = S.d.min; let e = null; for (const q of p) if (q[0] <= m) e = q; return e && e[1] !== 'heim' ? { raum: e[1], x: e[2], y: e[3], ri: e[4], pose: e[5], tut: e[6], k: e[0] } : { raum: 'heim', k: 'h' }; }
const heim = (w) => w.plan.heim;
/** Alle sofort dorthin, wo sie laut Plan sein sollen (nach dem Schlafen, beim Laden) */
export function setzeAlle() {
  for (const w of wesen) if (w.mensch) { const s = sollVon(w); w.soll = s; w.weg = []; if (s.raum === 'heim') w.raum = null; else { w.raum = s.raum; [w.x, w.y] = [s.x, s.y]; an(w); } FIGUREN[w.id]._tut = s.tut; }
  kiepe.raum = null;
}
export function an(w) { const s = w.soll; if (!s) return; const sitz = raeume[s.raum].sitze.get(s.x + ',' + s.y); w.ri = sitz ? sitz.ri : s.ri; w.pose = s.pose; w.da = true; }
const naechster = (von, nach) => { const off = [[von, null]], da = new Set([von]); while (off.length) { const [r, e] = off.shift(); if (r === nach) return e; for (const t of RAEUME[r].tore) if (!da.has(t.nach)) { da.add(t.nach); off.push([t.nach, e || t]); } } return null; };

function lauf(w, dt) {
  if (!w.weg.length) return false; const [zx, zy] = w.weg[0], dx = zx - w.x, dy = zy - w.y, d = Math.hypot(dx, dy), s = w.tempo * dt;
  if (d > 0.01) w.ri = richtung(dx * 3, dy * 3); w.pose = 'geh';
  if (d <= s) { w.x = zx; w.y = zy; w.weg.shift(); if (!w.weg.length) w.pose = 'steh'; } else { w.x += dx / d * s; w.y += dy / d * s; }
  return true;
}
const zu = (w, x, y) => { const R = raeume[w.raum]; let p = weg(R, Math.round(w.x), Math.round(w.y), x, y); if (!p) { const n = daneben(R, x, y, 1, 1, Math.round(w.x), Math.round(w.y)); p = n && weg(R, Math.round(w.x), Math.round(w.y), ...n); } return p; };

export function schritt(dt, hook) {
  for (const w of wesen) {
    w.t += dt;
    if (w === ich) { const lief = w.weg.length; lauf(w, dt); if (lief && !w.weg.length) hook.angekommen(); if (w.poseBis && w.t > w.poseBis) { w.poseBis = 0; if (w.pose === 'wink' || w.pose === 'tanz') w.pose = 'steh'; } continue; }
    if (w === kiesel) {
      w.raum = ich.raum; const a = (ich.ri * 45 + 130) * Math.PI / 180, zx = ich.x + Math.cos(a) * 0.85, zy = ich.y + Math.sin(a) * 0.85, k = 1 - Math.exp(-dt * 3.6); w.x += (zx - w.x) * k; w.y += (zy - w.y) * k;
      w.ri = Math.hypot(zx - w.x, zy - w.y) > 0.3 ? zuBlick(w.x, w.y, zx, zy) : ich.weg.length ? ich.ri : 1; continue;
    }
    if (w.haelt > 0) { w.haelt -= dt; if (w.pose === 'geh') w.pose = 'steh'; continue; }
    if (w.mensch) {
      const s = sollVon(w);
      if (!w.soll || s.k !== w.soll.k || s.raum !== w.soll.raum) { w.soll = s; w.da = false; w.weg = []; w.warte = Math.random() * 1.5; FIGUREN[w.id]._tut = s.raum === 'heim' ? 'geht nach Hause' : s.tut; }
      if (w.da) continue; if (w.warte > 0) { w.warte -= dt; continue; } if (lauf(w, dt)) continue;
      const h = heim(w);
      if (!w.raum) { if (s.raum === 'heim') { w.da = true; continue; } w.raum = h[0]; w.x = h[1]; w.y = h[2]; }
      const zielR = s.raum === 'heim' ? h[0] : s.raum;
      if (w.raum === zielR) {
        const [zx, zy] = s.raum === 'heim' ? [h[1], h[2]] : [s.x, s.y];
        if (Math.round(w.x) === zx && Math.round(w.y) === zy) { if (s.raum === 'heim') { w.raum = null; w.da = true; } else an(w); continue; }
        const p = zu(w, zx, zy); if (p && p.length) w.weg = p; else if (p) { if (s.raum === 'heim') { w.raum = null; w.da = true; } else { w.pose = s.pose === 'sitz' || s.pose === 'tipp' || s.pose === 'esse' ? 'steh' : s.pose; w.ri = s.ri; w.da = true; } } else { w.x = zx; w.y = zy; if (s.raum !== 'heim') an(w); }
      } else {
        const t = naechster(w.raum, zielR), tk = t.t[Math.floor(t.t.length / 2)];
        if (Math.round(w.x) === tk[0] && Math.round(w.y) === tk[1]) { w.raum = t.nach; [w.x, w.y, w.ri] = t.an; w.warte = 0.25; hook.tuer?.(w); } else { const p = zu(w, ...tk); if (p && p.length) w.weg = p; else { w.raum = t.nach; [w.x, w.y, w.ri] = t.an; } }
      }
      continue;
    }
    if (w === kiepe) {
      if (fuhrnacht()) { if (!w.raum) { w.raum = 'forst'; w.x = 9; w.y = 8; w.weg = []; w.runde = 0; } if (!lauf(w, dt)) { const z = w.runde++ % 2 ? [9, 8] : [11, 0]; w.weg = weg(raeume.forst, Math.round(w.x), Math.round(w.y), ...z) || []; w.haelt = 3; } } else w.raum = null; continue;
    }
    if (w.umher !== undefined && raeume[w.raum]) {
      if (lauf(w, dt)) continue; w.warte -= dt; if (w.warte > 0) continue; w.warte = 2 + Math.random() * 6;
      if (w.tier) w.pose = w.posen[Math.floor(Math.random() * w.posen.length)]; if (w.pose === 'geh' || w.maschine) {
        if (!w.umher) { w.pose = w.id === 'krume' ? 'werk' : 'steh'; continue; } w.pose = 'steh'; const x = Math.round(w.heimX + (Math.random() - 0.5) * 2 * w.umher), y = Math.round(w.heimY + (Math.random() - 0.5) * 2 * w.umher);
        if (raeume[w.raum].frei(x, y) && !(w.raum === ich.raum && Math.round(ich.x) === x && Math.round(ich.y) === y)) { const p = weg(raeume[w.raum], Math.round(w.x), Math.round(w.y), x, y); if (p && p.length < 14) w.weg = p; }
      }
    }
  }
}
/** Steht auf einer Kachel jemand still? */
export const besetzt = (x, y) => wesen.some(w => w !== ich && w !== kiesel && w.raum === ich.raum && !w.weg.length && Math.round(w.x) === x && Math.round(w.y) === y);
export const abstand = (a, b) => a.raum === b.raum ? Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) : 99;
