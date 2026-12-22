// Start, Hauptschleife, Zeichnen und Eingabe.
import { K, backe, box, kugel, zyl, pack, zufall } from './gfx/bake.js';
import { figurSprite, POSEN } from './gfx/figur.js';
import { WESEN, wesenSprite, zugSprite } from './gfx/wesen.js';
import { dingSprite, weg } from './gfx/raum.js';
import { DINGE, pflanze } from './gfx/moebel.js';
import { Buehne, tageslicht } from './gfx/buehne.js';
import { RAEUME } from './welt/raeume.js';
import { SACHEN } from './welt/sachen.js';
import { FIGUREN } from './welt/figuren.js';
import { PLAUDEREIEN, AUFTRAEGE } from './welt/auftraege.js';
import { S, neu, speichern, laden, TAGE, datum, WETTERTEXT, wetter, regnet, fuhrnacht } from './spiel/zustand.js';
import * as F from './spiel/fenster.js';
import * as T from './spiel/ton.js';
import * as Sim from './spiel/welt.js';
import * as Ge from './spiel/geschichte.js';
import * as U from './spiel/bedienung.js';
import * as KI from './spiel/ki.js';
import { hacken } from './spiel/minispiele.js';
import { titel } from './spiel/titel.js';

const { $, h, hinweis, blase } = F, { KLANG } = T, { G } = Ge, R0 = Math.round;
const leinwand = $('#welt'), B = new Buehne(leinwand);
const ruhig = matchMedia('(prefers-reduced-motion: reduce)');
let modus = 'laden', pause = false, blende = false, zeit = 0, dann = null, torZu = null, maus = null, hover = {}, neuesLicht = true, items = [];
const R = () => Sim.raeume[S.d.ort], ich = () => Sim.ich;

// ---------- Größe ----------
function passe() {
  const dpr = devicePixelRatio || 1, w = S.d?.zoom || 0, auto = innerWidth < 700 || innerHeight < 480 ? 1.5 : innerWidth >= 1700 && innerHeight >= 900 ? 3 : 2;
  let z = Math.max(1, R0((w || auto) * dpr)); if (U.bau.an) z = Math.max(1, Math.min(z, Math.floor(innerWidth * dpr / 560)));   // beim Einrichten passt das ganze Zimmer ins Bild
  B.groesse(innerWidth, innerHeight, z, dpr); neuesLicht = true;
}
addEventListener('resize', passe);

// ---------- Räume backen ----------
const bereit = {}, arbeiter = [];
async function backeRaeume(fortschritt) {
  Sim.baueRaeume(); const rest = ['platz', 'halt', 'kammer', 'saal', 'forst', 'back', 'werk']; let fertig = 0; const melde = {};
  for (const id of rest) bereit[id] = new Promise(ja => { melde[id] = () => { fertig++; fortschritt(fertig / rest.length); ja(); }; });
  const selbst = async (id) => { if (Sim.raeume[id].gebacken) return; await new Promise(r => setTimeout(r)); Sim.raeume[id].backe(); melde[id](); };
  const schlange = rest.filter(id => id !== 'kammer'); let hilfe = false;
  try {
    for (let i = 0; i < 2; i++) { const w = new Worker(new URL('./gfx/arbeiter.js', import.meta.url), { type: 'module' }); arbeiter.push(w); }
    hilfe = await Promise.race([Promise.all(arbeiter.map(w => new Promise((ja, nein) => { w.onmessage = () => ja(true); w.onerror = nein; }))).then(() => true), new Promise(r => setTimeout(() => r(false), 2500))]);
  } catch { hilfe = false; }
  if (hilfe) { for (const w of arbeiter) { const gib = () => { const id = schlange.shift(); if (id) w.postMessage(id); else w.terminate(); }; w.onmessage = ({ data }) => { Sim.raeume[data.id].uebernimm(data); melde[data.id](); gib(); }; w.onerror = () => { for (const id of rest) selbst(id); }; gib(); } await selbst('kammer'); } else { arbeiter.forEach(w => w.terminate()); (async () => { for (const id of rest) await selbst(id); })(); }
}

// ---------- Kleine Bilder ----------
const flach = (c, d = 2) => backe([box(0, 0, 0, 32, 32, 0.6, c, { em: 255, tex: (u, v, w, s) => s === 4 && Math.max(Math.abs(u), Math.abs(v)) > 15.6 - d ? [c, 0, 255] : -1 })], { umriss: false });
const punkte = (P, c, r = 2.3) => P.map(([x, z]) => kugel(x / 2, -x / 2, z, r, r, r, c, { em: 255, g: 9 }));
let BILD;
function kleineBilder() {
  BILD = { feld: flach(0xfff3c8), gut: flach(0x7fe07a, 3), schlecht: flach(0xff6a55, 3), ziel: flach(0xf8a03c, 3),
    pfeil: backe([zyl(0, 0, 0, 0.4, 7, 9, 0xf8a03c, { em: 255 }), zyl(0, 0, 9, 3, 3, 6, 0xf8a03c, { em: 255 })]),
    ruf: backe([...punkte([[0, 0]], 0xffd23f, 2.6), ...punkte([[0, 6], [0, 8], [0, 10], [0, 12], [0, 14]], 0xffd23f, 2.8)]), frage: backe(punkte([[0, 0], [0, 6], [1.6, 8.6], [4, 10.6], [4.6, 13.4], [2.6, 16], [-0.6, 16.6], [-3.8, 15]], 0x7fe0ff, 2.4)),
    tropfen: backe([kugel(0, 0, 3, 3, 3, 3, 0x6cc8f0, { em: 255 }), zyl(0, 0, 4, 2.4, 0.3, 6, 0x6cc8f0, { em: 255 })]), reif: backe([kugel(0, 0, 3, 3, 3, 3, 0xffd23f, { em: 255 })]), zug: zugSprite() };
}
const sachBild = new Map(), sache = (id) => { let s = sachBild.get(id); if (!s) sachBild.set(id, s = backe(SACHEN[id].bild())); return s; };
const beetBild = new Map(), kraut = (s, st) => { const k = s + st; let b = beetBild.get(k); if (!b) beetBild.set(k, b = backe(pflanze(s, st))); return b; };

// ---------- Sammelstellen ----------
function itemsNeu() {
  items = []; const q = RAEUME[S.d.ort].sammel || [];
  q.forEach(([id, orte], a) => orte.forEach(([x, y], i) => { const k = `${S.d.ort}:${x},${y}`; if (zufall(S.d.tag * 31 + 7, a * 17 + i, S.d.ort.length) > (id === 'metall' ? 0.35 : 0.3) && !S.d.gesammelt[k] && R().frei(x, y)) items.push({ id, x, y, k }); }));
}
function sammle() { const x = R0(ich().x), y = R0(ich().y), i = items.findIndex(t => t.x === x && t.y === y); if (i < 0) return; const [t] = items.splice(i, 1); S.d.gesammelt[t.k] = 1; Ge.gib(t.id); if (!ich().weg.length) G.pose('buck', 0.35); speichern(); }

// ---------- Bewegung ----------
const hier = () => [R0(ich().x), R0(ich().y)];
function geh(x, y, f = null) {
  const r = R(), [ax, ay] = hier(), sitz = r.sitze.get(x + ',' + y); if (sitz && Sim.besetzt(x, y)) { KLANG.nein(); hinweis('Hier sitzt schon jemand'); return false; }
  const p = weg(r, ax, ay, x, y); if (!p) return false; dann = f; markiert = { x, y, t: 0.9 }; ich().poseBis = 0;
  if (!p.length) { if (Math.hypot(ich().x - x, ich().y - y) > 0.02) { ich().weg = [[x, y]]; } else { angekommen(); } return true; }
  ich().weg = p; return true;
}
let markiert = null;
/** Beste freie Kachel in der Nähe (bis drei Kacheln entfernt, für Leute hinter Tresen) */
function nahe(x, y, b = 1, t = 1) {
  const r = R(), [ax, ay] = hier(); let best = null, bd = 1e9;
  for (let ring = 1; ring <= 3 && !best; ring++) for (let j = y - ring; j < y + t + ring; j++) for (let i = x - ring; i < x + b + ring; i++) {
    const dx = i < x ? x - i : i >= x + b ? i - x - b + 1 : 0, dy = j < y ? y - j : j >= y + t ? j - y - t + 1 : 0; if (Math.max(dx, dy) !== ring || !r.frei(i, j)) continue;
    const da = i === ax && j === ay; if (!da && Sim.besetzt(i, j)) continue; const p = da ? [] : weg(r, ax, ay, i, j); if (!p) continue; const d = p.length + (dx && dy ? 0.8 : 0) - (i >= x && j >= y ? 0.3 : 0); if (d < bd) { bd = d; best = [i, j]; }
  }
  return best;
}
function angekommen() {
  const [x, y] = hier(), r = R(), s = r.sitze.get(x + ',' + y), w = ich(); [w.x, w.y] = [x, y];
  if (s && r.block[y * r.B + x] === 2) { w.pose = 'sitz'; w.ri = s.ri; } else w.pose = 'steh';
  sammle(); if (dann) { const f = dann; dann = null; f(); return; }
  const t = torBei(x, y); if (t && torZu !== x + ',' + y) wechsel(t);
}
const torBei = (x, y) => R().def.tore.find(t => t.t.some(k => k[0] === x && k[1] === y));
const warteKurz = (ms) => new Promise(r => setTimeout(r, ms));
async function dunkel(f) { if (blende) return; blende = true; $('#blende').classList.add('an'); await warteKurz(ruhig.matches ? 30 : 230); try { await f(); } finally { $('#blende').classList.remove('an'); blende = false; } }
async function setzeOrt(ort, x, y, ri) {
  await bereit[ort]; S.d.ort = ort; const w = ich(); w.raum = ort; w.x = x; w.y = y; w.ri = ri; w.weg = []; w.pose = 'steh'; dann = null; markiert = null; torZu = x + ',' + y; Sim.kiesel.x = x - 0.6; Sim.kiesel.y = y + 0.6; Sim.kiesel.raum = ort;
  F.blasenWeg(); U.infoWeg(); neuesLicht = true; itemsNeu(); baueTornamen(); kamera(1, true); G.leiste(); merke(); speichern(); if (!vorgewaermt[ort]) { vorgewaermt[ort] = 1; for (const q of Sim.wesen) if (q.raum === ort && q.look) figurSprite(q.look, 'steh', 0, q.ri); }
}
const vorgewaermt = {};
const wechsel = (t) => dunkel(async () => { KLANG.tuer(); await setzeOrt(t.nach, ...t.an); Ge.erledigt('ort', t.nach); });
const merke = () => { S.d.x = R0(ich().x); S.d.y = R0(ich().y); S.d.ri = ich().ri; };

// ---------- Verbindungen für die Geschichte ----------
Object.assign(G, {
  pause: (b) => { pause = b; if (b) { taste.clear(); U.infoWeg(); } else if (partner) { partner.haelt = 0.4; if (partner.da) Sim.an(partner); partner = null; } }, neuZeichnen: () => {}, leiste: U.leiste, kiesel: () => Sim.kiesel, figur: (id) => Sim.wesen.find(w => w.id === id), ortsname: (r) => U.kurzname[r], passe,
  neuLicht: () => { neuesLicht = true; }, pose: (p, d) => { const w = ich(); w.pose = p; w.t = 0; w.poseBis = d; w.zurueck = 1; }, wasser: (i) => { spritzer.push({ i, t: 0 }); },
  reise: (o) => dunkel(async () => { const t = Object.values(RAEUME).flatMap(r => r.tore).find(q => q.nach === o); S.d.min = Math.min(1435, S.d.min + 10); await setzeOrt(o, ...(o === 'platz' ? [9, 13, 1] : t.an)); Ge.erledigt('ort', o); }),
  warte: (m) => dunkel(async () => { S.d.min = Math.max(S.d.min, m); if (S.d.tag === 6 && !S.d.flags.abgestimmt) S.d.min = Math.min(S.d.min, 900); Sim.setzeAlle(); neuesLicht = true; G.leiste(); speichern(); await warteKurz(200); }),
  schlafen: () => schlafen(false),
  ratssitzung: () => { S.d.min = 900; G.leiste(); Sim.setzeAlle(); const w = ich(); w.x = 8; w.y = 3; w.weg = []; w.ri = 4; w.pose = 'sitz'; const m = G.figur('moos'); m.raum = 'saal'; m.x = 9; m.y = 7; m.weg = []; kamera(1, true); },
  nachRat: () => { const m = G.figur('moos'); m.raum = 'forst'; m.x = 9; m.y = 9; dunkel(async () => { S.d.min = Math.max(1030, S.d.min); Sim.setzeAlle(); await setzeOrt('platz', 9, 11, 1); setTimeout(() => blase(Sim.kiesel, 'Musik, Lampions, Kringel. Ich habe die Lautstärke geprüft: genau richtig zu laut.', { dauer: 7000 }), 900); }); },
});
let partner = null; const spritzer = [];

// ---------- Schlafen ----------
async function schlafen(muede) {
  const d = S.d; if (blende) return; if (d.tag === 6 && !d.flags.abgestimmt) { hinweis('Heute ist die Abstimmung. Um 15 Uhr im Ratssaal, vorher wird nicht geschlafen.'); return; }
  pause = true; F.alleZu(); F.gespraechEnde(); U.infoWeg(); const karte = $('#tageskarte'); blende = true; $('#blende').classList.add('an'); await warteKurz(400);
  const nass = wetter() === 'regen'; for (const b of d.beete) if (b) { if (b.g || nass) b.n++; b.g = 0; }
  d.tag++; d.min = 420; d.gesammelt = {}; Sim.setzeAlle(); await bereit.kammer; U.kammerLaden(); const bett = Sim.raeume.kammer.dinge.find(q => q.id === 'bett'); S.d.ort = 'kammer'; Sim.ich.raum = 'kammer'; Sim.ich.x = 2; Sim.ich.y = 4; let p = null; if (bett) p = nahe(bett.x, bett.y, bett.dr % 2 ? 3 : 2, bett.dr % 2 ? 2 : 3); await setzeOrt('kammer', ...(p || [1, 5]), 1);
  const morgen = { 1: 'Kiesel: Hain meldet für heute Nacht Sturm. Mein Barometer zuckt mit den Schultern.', 2: 'Kiesel: Es regnet. Deine Beete gießen sich heute selbst.', 3: 'Kiesel: Wieder Sturmwarnung für die Nacht. Schon wieder ein Donnerstag.', 4: 'Kiesel: Nebel über dem Lindbach. Sehr stimmungsvoll, null Sicht.', 5: 'Kiesel: Morgen ist die Abstimmung. Wen willst du heute noch sprechen?', 6: 'Kiesel: Heute um 15 Uhr. Ratssaal. Zieh etwas an, in dem man nachdenken kann.', 7: 'Kiesel: Die Probewoche ist vorbei. Du bist geblieben. Das habe ich nur zu 71 Prozent vorhergesagt.' }[d.tag];
  F.setze(karte, h('b', { text: TAGE[d.tag % 7] }), h('span', { text: `${datum(d.tag)}. ${WETTERTEXT[wetter()]}` }), muede ? h('p', { text: 'Du bist im Stehen eingeschlafen. Jemand hat dich nach Hause gebracht. Kiesel sagt nicht, wer.' }) : null, morgen ? h('p', { text: morgen }) : null, h('button.gross', { type: 'button', onclick: () => { karte.hidden = true; $('#blende').classList.remove('an'); blende = false; pause = false; KLANG.fertig(); } }, 'Aufstehen')); karte.hidden = false; karte.querySelector('button').focus(); speichern();
}

// ---------- Anklicken ----------
async function zuFigur(w) {
  U.infoWeg(); if (w === ich()) { G.pose('wink', 1.2); return; } if (w === Sim.kiesel) { Ge.redeKiesel(); return; }
  if (w.tier) { const W = WESEN[w.wesen], erst = !S.d.tiere[w.art]; S.d.tiere[w.art] = 1; if (erst) { hinweis(`Entdeckt: ${W.name}, ${W.art}`, null, 'gut'); KLANG.sammeln(); Ge.pruefe(); speichern(); } w.haelt = 3; U.info({ bild: F.wesenBild(w.wesen, 2), name: W.name, art: W.art, text: W.text }); return; }
  if (Sim.abstand(w, ich()) < 9 && w.weg.length) w.haelt = 5;
  const hin = (n) => { const x = R0(w.x), y = R0(w.y), k = nahe(x, y), rede = () => { if (w.raum !== S.d.ort) return; if (Sim.abstand(w, ich()) > 3.2 && n < 4) { hin(n + 1); return; } const a = ich(); a.ri = Sim.zuBlick(a.x, a.y, w.x, w.y); w.haelt = 1e6; partner = w; if (w.pose === 'geh') w.pose = 'steh'; if (w.mensch && w.pose !== 'sitz' && w.pose !== 'tipp' && w.pose !== 'esse') { w.ri = Sim.zuBlick(w.x, w.y, a.x, a.y); w.pose = 'red'; w.t = 0; } if (w.mensch || w.maschine) Ge.rede(w.id); }; if (!k) { rede(); return; } geh(k[0], k[1], rede); }; hin(0);
}
const einmal = (d, id, n, text) => () => { const k = `${S.d.ort}:${d.x},${d.y}`; if (S.d.gesammelt[k]) { hinweis('Hier ist heute nichts mehr zu holen'); return; } S.d.gesammelt[k] = 1; G.pose('buck', 0.6); Ge.gib(id, n); if (text) hinweis(text); speichern(); };
const NUTZEN = {
  anzeige: () => Ge.anzeige, stand: () => Ge.vorrat, hain: () => Ge.redeHain, wegweiser: () => U.karte,
  h_hain: () => () => { const k = Ge.miniBei('h_hain'); if (k) Ge.spieleMini(k); else Ge.redeHain(); },
  hackklotz: () => () => { const k = Ge.miniBei('hackklotz'); if (k) Ge.spieleMini(k); else if (S.d.gesammelt.hack) hinweis('Für heute ist genug gehackt'); else { S.d.gesammelt.hack = 1; hacken('Holz hacken', () => { Ge.gib('holz', 2); speichern(); }, () => G.pose('hack', 0.9)); } },
  beet: (d) => () => U.beet(RAEUME.halt.beete.findIndex(b => b[0] === d.x && b[1] === d.y)),
  bett: () => () => schlafen(false),
  beeren: (d) => einmal(d, 'beeren', 1), schrott: (d) => einmal(d, 'metall', 1),
  glimmer: (d) => () => { if (S.d.min < 1260) { hinweis('Bei Tageslicht glimmt hier nichts. Komm nach 21 Uhr wieder'); return; } if (Ge.erledigt('ding', 'glimmer')) { G.pose('buck', 0.6); return; } einmal(d, 'glimmerpilz', 1)(); },
  unterstand: (d) => () => { if (!Ge.erledigt('ding', 'unterstand')) zeigDing(d); }, wetter: (d) => () => { if (Ge.erledigt('ding', 'wetter')) hinweis('23,4 Grad, Wind Nord-Ost, eins'); else zeigDing(d); },
  gitarre: () => () => { [57, 60, 64, 67, 64, 60].forEach((n, i) => setTimeout(() => KLANG.sprich(i - 3), i * 180)); G.pose('red', 1.4); },
  kaffee: () => () => hinweis('Kaffee gibt es bei Tilde. Doris nimmt keine Bestellungen von Fremden'),
};
const zeigDing = (d) => { const D = DINGE[d.id]; U.info({ bild: F.dingBild(d.id, 150, d.f), name: D.name, text: D.text }); };
function zuDing(d) {
  U.infoWeg(); const D = DINGE[d.id], [b, t] = d.dr % 2 ? [D.t || 1, D.b || 1] : [D.b || 1, D.t || 1], tor = R().def.tore.find(q => q.ding === d.id);
  if (tor) { const k = tor.t[0], [x, y] = hier(); if (x === k[0] && y === k[1]) wechsel(tor); else geh(k[0], k[1], () => wechsel(tor)); return true; }
  const n = NUTZEN[d.id]; if (n) { const f = n(d), k = nahe(d.x, d.y, b, t); const los = () => { ich().ri = Sim.zuBlick(ich().x, ich().y, d.x + b / 2 - 0.5, d.y + t / 2 - 0.5); f(); }; if (k) geh(k[0], k[1], los); else zeigDing(d); return true; }
  if (D.sitz) { const p = []; for (let j = 0; j < t; j++) for (let i = 0; i < b; i++) if (!Sim.besetzt(d.x + i, d.y + j)) p.push([d.x + i, d.y + j]); if (!p.length) { hinweis('Hier sitzt schon jemand'); return true; } p.sort((a, q) => Math.hypot(a[0] - ich().x, a[1] - ich().y) - Math.hypot(q[0] - ich().x, q[1] - ich().y)); return p.some(q => geh(...q)); }
  if (D.flach || (D.frei && !D.wand)) return false; zeigDing(d); return true;
}
function klick(mx, my) {
  T.start(); if (modus !== 'spiel' || blende) return; if (F.imGespraech()) { $('#gespraech .satz')?.click(); return; } const b = B.bei(mx, my);
  if (U.bau.an) { U.bauKlick(b.kx, b.ky, b.fig >= 1000 && b.fig < 2000 ? R().dinge[b.fig - 1000] : b.ding); return; } if (F.irgendwasOffen()) { F.schliesseOberstes(); return; } if (pause) return;
  if (b.fig && b.fig < 1000) { zuFigur(Sim.wesen[b.fig - 1]); return; } if (b.fig >= 2000) { const t = items[b.fig - 2000]; if (t) { geh(t.x, t.y); return; } }
  const d = b.fig >= 1000 ? R().dinge[b.fig - 1000] : b.ding; if (d && zuDing(d)) return; U.infoWeg();
  const t = torBei(b.kx, b.ky), [x, y] = hier(); if (t && x === b.kx && y === b.ky && !ich().weg.length) { wechsel(t); return; } if (t) { if (!geh(b.kx, b.ky, () => wechsel(t))) KLANG.nein(); return; } geh(b.kx, b.ky);
}
let druck = null;
leinwand.addEventListener('pointerdown', (e) => { druck = [e.clientX, e.clientY]; if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); });
leinwand.addEventListener('pointerup', (e) => { if (druck && Math.hypot(e.clientX - druck[0], e.clientY - druck[1]) < 14) klick(e.clientX, e.clientY); druck = null; if (e.pointerType !== 'mouse') { maus = null; } });
leinwand.addEventListener('pointermove', (e) => { maus = e.pointerType === 'mouse' || U.bau.an ? [e.clientX, e.clientY] : null; }); leinwand.addEventListener('pointerleave', () => { maus = null; });

// ---------- Tasten ----------
const taste = new Set(), WEGE = { ArrowUp: [-1, -1], KeyW: [-1, -1], ArrowDown: [1, 1], KeyS: [1, 1], ArrowLeft: [-1, 1], KeyA: [-1, 1], ArrowRight: [1, -1], KeyD: [1, -1] };
addEventListener('keydown', (e) => {
  if (modus !== 'spiel') return; const feld = /INPUT|TEXTAREA/.test(document.activeElement?.tagName || '');
  if (e.key === 'Escape') { if (feld) document.activeElement.blur(); else if (!F.imGespraech() && !F.schliesseOberstes()) U.infoWeg(); return; } if (feld) return;
  if (F.imGespraech()) { const n = +e.key; if (n >= 1) $('#gespraech .wahl')?.children[n - 1]?.click?.(); return; }
  if (e.code === 'KeyR' && U.bau.an) { U.drehen(); return; } if (F.irgendwasOffen() || pause || blende) return;
  if (WEGE[e.code]) { taste.add(e.code); e.preventDefault(); return; } if (e.key === 'Enter' && document.activeElement.tagName !== 'BUTTON') { $('#chat input').focus(); e.preventDefault(); return; }
  if ((e.code === 'KeyE' || e.code === 'Space') && document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); const w = naechste(3.3); if (w) zuFigur(w); }
  const f = { KeyM: U.karte, KeyI: U.tasche, KeyQ: U.auftraege, KeyL: U.leute }[e.code]; if (f) f();
});
addEventListener('keyup', (e) => taste.delete(e.code)); addEventListener('blur', () => taste.clear());
function tasten() {
  if (!taste.size || pause || blende || F.imGespraech() || F.irgendwasOffen()) return; const w = ich(); if (w.weg.length > 1 && dann === null && w.maus) return; if (w.weg.length) return;
  let dx = 0, dy = 0; for (const c of taste) { dx += WEGE[c][0]; dy += WEGE[c][1]; } dx = Math.sign(dx); dy = Math.sign(dy); if (!dx && !dy) return; const [x, y] = hier(), r = R();
  const geht = (a, b) => r.frei(x + a, y + b) && (!a || !b || (r.frei(x + a, y) && r.frei(x, y + b))); dann = null; w.poseBis = 0;
  for (const [a, b] of [[dx, dy], ...(dx && dy ? [[dx, 0], [0, dy]] : dx ? [[dx, 1], [dx, -1]] : [[1, dy], [-1, dy]])]) if (geht(a, b)) { w.weg = [[x + a, y + b]]; if (w.pose !== 'geh') w.t = 0; U.infoWeg(); return; }
  w.ri = Sim.richtung(dx, dy); if (w.pose === 'geh') w.pose = 'steh'; const t = torBei(x, y); if (t) wechsel(t);
}
const naechste = (n) => Sim.wesen.filter(w => w !== ich() && w !== Sim.kiesel && !w.tier && w.raum === S.d.ort && Sim.abstand(w, ich()) <= n).sort((a, b) => Sim.abstand(a, ich()) - Sim.abstand(b, ich()))[0];

// ---------- Freies Sprechen ----------
$('#chat').addEventListener('submit', async (e) => {
  e.preventDefault(); const f = $('#chat input'), t = f.value.trim().slice(0, 200); if (!t || modus !== 'spiel') return; f.value = ''; T.start(); blase(ich(), t);
  if (/wink|hallo|hey|moin/i.test(t) && !ich().weg.length) G.pose('wink', 1.2); if (/tanz/i.test(t)) G.pose('tanz', 5);
  const w = naechste(5) || (S.d.ort === 'saal' ? null : Sim.kiesel), id = w ? w.id : 'hain', wer = w || { ...Sim.kiesel, id: 'hain', name: 'Hain', wesen: null, x: 1, y: 2, raum: 'saal' }; if (w && w !== Sim.kiesel) w.haelt = 9;
  const b = blase(wer, '…', { dauer: 30000 }); const setz = (s) => { b.e.querySelector('span').lastChild.textContent = s; b.h = 0; };
  const a = await KI.antworte(id, t, setz); setz(a); b.bis = performance.now() + 2600 + a.length * 65; KLANG.sprich(2);
});
$('#uhr').onclick = () => { if (modus === 'spiel' && !pause) U.ausruhen(); }; $('#ziel').onclick = () => { if (modus === 'spiel' && !pause) U.auftraege(); };

// ---------- Zeit ----------
const GEDANKEN = [[840, (d) => d.tag === 6 && !d.flags.abgestimmt, 'In einer Stunde wird abgestimmt. Der Ratssaal ist hinter der oberen Tür am Lindenhaus.'], [1200, (d) => d.tag < 7 && (d.tag === 1 || d.tag === 3), 'Hain warnt vor Sturm ab 21 Uhr. Ich messe: Windstärke null. Der Forst wäre jetzt interessant.'], [1275, () => fuhrnacht(), 'Irgendwo im Forst läuft etwas mit sechs Beinen.'], [1380, () => true, 'Es ist 23 Uhr. Dein Bett steht unterm Dach im Lindenhaus.'], [720, (d) => d.tag === 0, 'Mittag. In der Backstube sitzen jetzt viele zusammen.'], [1090, (d) => d.tag === 0, 'Abends trifft man sich unter der Linde oder am Feuer im Forst.']];
let sekunde = 0, plauder = 6, letzte = -1, schwatz = 40;
function uhrzeit(dt) {
  const d = S.d, vor = d.min; d.min += dt / 0.42 * d.tempo; if (d.tag === 6 && !d.flags.abgestimmt && d.min >= 900) d.min = 900;
  for (const [m, w, t] of GEDANKEN) if (vor < m && d.min >= m && w(d)) blase(Sim.kiesel, t, { dauer: 8000 });
  sekunde += dt; if (sekunde > 1) { sekunde = 0; Ge.pruefe(); G.leiste(); merke(); if (R0(d.min) % 30 === 0) speichern(); }
  if (d.min >= 1440) { schlafen(true); return; }
  if (d.tag === 6 && !d.flags.abgestimmt && d.min >= 890 && d.ort === 'saal' && !ich().weg.length) { Ge.rat(); return; }
  if (d.ort === 'forst' && fuhrnacht() && !d.spuren.fuhre && [Sim.kiepe, G.figur('gerold')].some(w => Sim.abstand(w, ich()) < 6.5)) { ich().weg = []; ich().pose = 'steh'; Ge.fuhreGesehen(); return; }
  plauder -= dt; if (plauder < 0) { plauder = 11 + Math.random() * 9; schwaetze(); }
}
function schwaetze() {
  const da = (id) => { const w = G.figur(id); return w && w.raum === S.d.ort && w; }, p = PLAUDEREIEN.map((q, i) => [q, i]).filter(([q, i]) => i !== letzte && da(q[0]) && da(q[1]) && Sim.abstand(da(q[0]), da(q[1])) < 5);
  if (p.length && Math.random() < 0.75) { const [q, i] = p[Math.floor(Math.random() * p.length)]; letzte = i; q[2].forEach((t, n) => setTimeout(() => { const w = da(q[n % 2]); if (w && modus === 'spiel' && !blende) blase(w, t); }, n * 2300)); plauder += q[2].length * 2.3; return; }
  const w = Sim.wesen.filter(q => q.raum === S.d.ort && (q.mensch || q.maschine) && q.id !== 'kiepe'); if (w.length && Math.random() < 0.5) { const q = w[Math.floor(Math.random() * w.length)]; const f = FIGUREN[q.id]; if (f) blase(q, f.klein[Math.floor(Math.random() * f.klein.length)]); }
}

// ---------- Zeichnen ----------
let kx = 0, ky = 0;
function kamera(dt, sofort) {
  const r = R(), w = ich(); let zx = (w.x - w.y) * K + r.ox, zy = (w.x + w.y) / 2 * K + r.oy - 14; if (F.imGespraech()) zy += B.h * 0.14;
  if (U.bau.an) { zx = r.w / 2 + (innerWidth > 700 ? B.w * 0.12 : 0); zy = r.h / 2 + (innerWidth > 700 ? 0 : B.h * 0.2); }
  const rand = (z, gr, bild) => gr <= bild ? gr / 2 : Math.max(bild / 2 - 40, Math.min(gr - bild / 2 + 40, z)); if (!U.bau.an) { zx = rand(zx, r.w, B.w); zy = rand(zy, r.h, B.h * (F.imGespraech() ? 0.6 : 1)); if (r.h <= B.h && !F.imGespraech()) zy = r.h / 2; }
  const k = sofort || ruhig.matches ? 1 : 1 - Math.exp(-dt * 6); kx += (zx - kx) * k; ky += (zy - ky) * k; B.cam = [kx, ky];
}
const bild = (w) => { const f = POSEN[w.pose]; if (w.look) return figurSprite(w.look, w.pose, Math.floor(w.t * f.tempo), w.ri); const W = WESEN[w.wesen]; return wesenSprite(w.wesen, w.pose, Math.floor(w.t * W.tempo), w.ri); };
const hoehe = (w) => { const s = R().sitze.get(R0(w.x) + ',' + R0(w.y)); return s && ['sitz', 'tipp', 'esse', 'werk', 'red'].includes(w.pose) && !w.weg.length && ['sitz', 'tipp', 'esse'].includes(w.pose) ? s.z - 17 : 0; };
const HG = [[18, 42, 52], [9, 16, 32]];
function male(dt) {
  const r = R(), d = S.d, innen = !!r.def.innen, reg = regnet() && !innen, L = tageslicht(d.min, innen, reg); B.setzeLicht(L); B.beleuchte(r, neuesLicht); neuesLicht = false;
  for (const a of r.anim) { const D = a.d; B.zeig(dingSprite(D.id, D.dr, D.f, Math.floor(zeit * (D.id === 'feuer' ? 8 : D.id === 'schilf' ? 2.5 : 6) + D.x) % a.n), D.x * K, D.y * K, D.z || 0, { id: 1000 + a.di }); }
  items.forEach((t, i) => B.zeig(sache(t.id), t.x * K, t.y * K, 1, { id: 2000 + i, eigen: 90 }));
  if (S.d.ort === 'halt') {
    d.beete.forEach((b, i) => { const [x, y] = RAEUME.halt.beete[i]; if (b) { B.zeig(kraut(b.s, U.stufe(b)), x * K, y * K, 0, { vor: 1 }); const f = U.reif(b) ? BILD.reif : b.g ? null : BILD.tropfen; if (f) B.zeig(f, x * K + 16, y * K + 16, 48 + Math.sin(zeit * 3 + i) * 2, { vor: 40 }); } });
    const m = d.min % 60, z = d.min > 330 && d.min < 1400 ? (m < 10 ? -10 + (1 - (1 - m / 10) ** 2) * 14.5 : m < 24 ? 4.5 : m < 38 ? 4.5 + ((m - 24) / 14) ** 2 * 26 : null) : null; if (z !== null) B.zeig(BILD.zug, z * K, 1 * K - 1, 3);
  }
  if (modus === 'spiel') for (const t of r.def.tore) { const m = t.t.reduce((a, q) => [a[0] + q[0] / t.t.length, a[1] + q[1] / t.t.length], [0, 0]); B.zeig(BILD.pfeil, m[0] * K + 16, m[1] * K + 16, (t.ding || innen || t.nach === 'kammer' ? 10 : 14) + Math.abs(Math.sin(zeit * 3)) * 6, { vor: 6 }); }
  Sim.wesen.forEach((w, i) => {
    if (w.raum !== d.ort || (modus === 'titel' && (w === ich() || w === Sim.kiesel))) return; const z = hoehe(w); w.z = z; const s = bild(w), W = WESEN[w.wesen];
    B.zeig(s, w.x * K + 16, w.y * K + 16, z, { id: i + 1, durch: w === ich(), eigen: W?.licht ? 170 : 40, hell: hover.fig === i + 1 ? 0.1 : 0 });
    if (modus === 'spiel' && !pause && (w.mensch || w.maschine)) { const m = marken[w.id]; if (m) B.zeig(m === '!' ? BILD.ruf : BILD.frage, w.x * K + 16, w.y * K + 16, z + s.oy + 7 + Math.sin(zeit * 4) * 2.5, { vor: 60 }); }
  });
  // Bodenfelder
  if (modus === 'spiel') {
    if (U.bau.an && U.bau.id && maus) { const { kx: x, ky: y } = B.bei(...maus); if (DINGE[U.bau.id].wand) U.bau.dr = y === 0 && x !== 0 ? 1 : 0; const ok = U.passt(U.bau.id, x, y, U.bau.dr), D = DINGE[U.bau.id], [b, t] = U.bau.dr % 2 ? [D.t || 1, D.b || 1] : [D.b || 1, D.t || 1]; for (let j = 0; j < t; j++) for (let i = 0; i < b; i++) B.zeig(ok ? BILD.gut : BILD.schlecht, (x + i) * K, (y + j) * K, 1, { vor: 2 }); B.zeig(dingSprite(U.bau.id, U.bau.dr), x * K, y * K, 2, { hell: ok ? 0.15 : -0.3 }); }
    else if (maus && !F.irgendwasOffen() && !F.imGespraech() && hover.kx !== undefined && (!hover.fig) && r.begehbar(hover.kx, hover.ky)) B.zeig(BILD.feld, hover.kx * K, hover.ky * K, 0, { vor: 1 });
    if (markiert) { markiert.t -= dt; if (markiert.t > 0) B.zeig(BILD.ziel, markiert.x * K, markiert.y * K, 0, { vor: 1 }); else markiert = null; }
  }
  teilchen(r, L, reg, innen, dt); B.male(r, pack(...HG[0].map((v, i) => v + (HG[1][i] - v) * L.nacht))); B.zeige();
}
const F_ = (r, g, b) => pack(r, g, b), LAMPION = [F_(255, 190, 90), F_(255, 120, 100), F_(130, 230, 200), F_(255, 220, 120)];
function teilchen(r, L, reg, innen, dt) {
  const t = zeit; for (let i = spritzer.length - 1; i >= 0; i--) { const s = spritzer[i]; s.t += dt; if (s.t > 1) { spritzer.splice(i, 1); continue; } const [x, y] = RAEUME.halt.beete[s.i]; for (let q = 0; q < 14; q++) B.teil(x * K + 4 + zufall(q, 1) * 24, y * K + 4 + zufall(q, 2) * 24, Math.max(8, 40 - ((s.t * 1.6 + zufall(q, 3)) % 1) * 34), F_(140, 210, 245), 2, 1); }
  if (innen) { if (L.nacht < 0.4) for (let i = 0; i < 16; i++) B.teil((zufall(i, 1) * r.B * K + t * 4) % (r.B * K), zufall(i, 2) * r.H * K, 20 + ((zufall(i, 3) * 80 + t * (2 + i % 3)) % 80), F_(255, 246, 214), 1, 1); return; }
  const wind = wetter() === 'wind' ? 3 : 1, n = 10 * wind;
  if (!ruhig.matches) for (let i = 0; i < n; i++) { const f = (t * (0.09 + zufall(i, 4) * 0.05) * wind + zufall(i, 5)) % 1; B.teil((zufall(i, 6) * r.B * K + f * 90 * wind) % (r.B * K), zufall(i, 7) * r.H * K + Math.sin(f * 14 + i) * 8, 150 * (1 - f), i % 3 ? F_(150, 200, 90) : F_(230, 190, 90), 2); }
  if (L.nacht > 0.5 && !reg) for (let i = 0; i < 34; i++) { const a = Math.sin(t * 1.7 + i * 2.1); if (a < 0) continue; B.teil(zufall(i, 8) * r.B * K + Math.sin(t * 0.6 + i) * 22, zufall(i, 9) * r.H * K + Math.cos(t * 0.5 + i * 2) * 22, 14 + zufall(i, 10) * 34 + Math.sin(t + i) * 6, F_(226, 255, 130), a > 0.7 ? 2 : 1, 1); }
  if (reg) for (let i = 0; i < 260; i++) { const f = (t * 2.1 + zufall(i, 11)) % 1, x = zufall(i, 12) * r.B * K, y = zufall(i, 13) * r.H * K, z = 190 * (1 - f); for (let q = 0; q < 5; q++) B.teil(x, y, z + q, F_(176, 208, 226), 1, 1); }
  for (const a of r.anim) if (a.d.id === 'feuer') for (let i = 0; i < 9; i++) { const f = (t * 0.7 + zufall(i, 14)) % 1; B.teil(a.d.x * K + 16 + Math.sin(t * 3 + i * 2) * 6 * f, a.d.y * K + 16 + Math.cos(t * 2 + i) * 6 * f, 16 + f * 52, f < 0.5 ? F_(255, 206, 96) : F_(240, 120, 60), f < 0.4 ? 2 : 1, 1); }
  if (S.d.ort === 'platz' && S.d.tag === 6 && S.d.flags.abgestimmt) for (let i = 0; i < 26; i++) { const a = i / 25, x = (6 + a * 7) * K, y = 13.4 * K - a * 9 * K, z = 74 - Math.sin(a * Math.PI * 3 % Math.PI) * 14; for (let q = 0; q < 4; q++) B.teil(x, y, z + q * 1.5, LAMPION[i % 4], 4, 1); }
}
// ---------- Schilder an den Türen ----------
let schilder = [];
function baueTornamen() { $('#tore').replaceChildren(...(schilder = R().def.tore.map(t => { const m = t.t[Math.floor(t.t.length / 2)], e = h('span', { text: t.text }); e.m = m; return e; }))); }
let marken = {}, tipp = '';
function overlay(jetzt) {
  for (const e of schilder) { const [x, y] = B.nachBild(e.m[0] * K + 16, e.m[1] * K + 16, 38); e.style.transform = `translate(-50%,-100%) translate(${R0(x)}px,${R0(y)}px)`; }
  F.blasenLage((w) => { if (w.id !== 'hain' && w.raum !== S.d.ort) return null; if (w.id === 'hain' && S.d.ort !== 'saal') return null; return B.nachBild(w.x * K + 16, w.y * K + 16, (w.look ? (w.look.kind ? 64 : 82) : 62) + (w.z || 0)); }, jetzt);
  const e = $('#tipp'), n = maus && !U.bau.an && !F.irgendwasOffen() && !F.imGespraech() ? (hover.fig && hover.fig < 1000 ? (Sim.wesen[hover.fig - 1].tier ? WESEN[Sim.wesen[hover.fig - 1].wesen].name : Sim.wesen[hover.fig - 1].name) : hover.fig >= 2000 ? SACHEN[items[hover.fig - 2000]?.id]?.name : hover.ding && (NUTZEN[hover.ding.id] || hover.ding.id.startsWith('h_')) ? DINGE[hover.ding.id].name : '') || '' : '';
  if (n !== tipp) { tipp = n; e.textContent = n; e.hidden = !n; } if (n) e.style.transform = `translate(${Math.min(innerWidth - 150, maus[0] + 14)}px,${maus[1] + 16}px)`; leinwand.style.cursor = n ? 'pointer' : 'default';
}

// ---------- Hauptschleife ----------
let alt = 0, zaehl = 0; const messung = { n: 0, ms: 0, max: 0 };
const vorrat = [];
function lauf(t) {
  requestAnimationFrame(lauf); if (t - alt < 14 || document.hidden) return; const dt = Math.min(0.06, (t - alt) / 1000); alt = t; zeit += dt; const a = performance.now();
  if (modus === 'spiel') {
    if (!pause && !blende && !F.imGespraech() && !F.irgendwasOffen()) uhrzeit(dt); tasten(); Sim.schritt(dt, { angekommen, tuer: (w) => { if (w.raum === S.d.ort) KLANG.tuer(); } });
    const w = ich(); if (w.weg.length || taste.size) { sammle(); const k = hier().join(); if (torZu && k !== torZu) torZu = null; } if (w.zurueck && w.poseBis && w.t > w.poseBis) { w.zurueck = 0; w.poseBis = 0; const s = R().sitze.get(hier().join()); w.pose = s && R().block[hier()[1] * R().B + hier()[0]] === 2 ? 'sitz' : 'steh'; }
    kamera(dt); if (++zaehl % 20 === 0) { marken = {}; for (const q of Sim.wesen) if (q.raum === S.d.ort && (q.mensch || q.maschine)) marken[q.id] = Ge.marke(q.id); T.atmosphaere(R().def.ton, S.d.min > 1230 || S.d.min < 330); const n = wetter() === 'nebel' && S.d.min < 660 && !R().def.innen; $('#nebel').classList.toggle('an', n); }
    T.musik(dt, S.d.min, R().def.innen);
  } else if (modus === 'titel') { S.d.min += dt / 2; if (S.d.min > 1190) S.d.min = 1190; Sim.schritt(dt, { angekommen() {} }); const r = R(); B.cam = [r.w / 2 + Math.sin(zeit * 0.08) * 120 + (innerWidth > 900 ? B.w * 0.16 : 0), r.h / 2 - 40 + Math.cos(zeit * 0.06) * 60 + (innerWidth > 900 ? 0 : B.h * 0.2)]; } else return;
  if (maus && B.R) hover = B.bei(...maus); else hover = {}; male(dt); if (modus === 'spiel') overlay(t);
  // Laufbilder der Figuren nach und nach vorbereiten, höchstens eines pro Bild
  if (performance.now() - a < 7) { if (!vorrat.length && !lauf.voll) { lauf.voll = 1; for (const w of Sim.wesen) if (w.look) for (let q = 0; q < 8; q++) for (let i = 0; i < 8; i++) vorrat.push([w.look, 'geh', i, q]); } const v = vorrat.shift(); if (v) figurSprite(...v); }
  const ms = performance.now() - a; messung.n++; messung.ms += ms; messung.max = Math.max(messung.max, ms);
}

// ---------- Start ----------
async function spielStart(w) {
  T.start(); modus = 'laden'; $('#titel').hidden = true; $('#blende').classList.add('an'); await warteKurz(250); vorrat.length = 0; lauf.voll = 0;
  if (w.d) S.d = w.d; else S.d = neu(w.name, w.look); await bereit[S.d.ort]; await bereit.kammer; U.kammerLaden(); if (S.d.kammer.length) Sim.raeume.kammer.backe();
  Sim.baueWesen(); Sim.setzeAlle(); document.body.classList.add('spielt'); passe(); U.baueLeiste(); await setzeOrt(S.d.ort, S.d.x, S.d.y, S.d.ri); torZu = null; G.leiste(); modus = 'spiel'; for (let i = 0; i < 8; i++) figurSprite(S.d.look, 'geh', i, 1);
  $('#blende').classList.remove('an'); KI.bereit(); if (w.d) { blase(Sim.kiesel, `Willkommen zurück. Es ist ${TAGE[S.d.tag % 7]}. Ich habe nichts angefasst.`); if (S.d.tag === 6 && !S.d.flags.abgestimmt && S.d.min > 900) S.d.min = 900; return; }
  S.d.min = 483; pause = true; await warteKurz(900); await Ge.sag('kiesel', `Wir sind da, ${S.d.name}. Halt Lindmoor. 200 Menschen, 74 Roboter, ein Huhn mit eigener Meinung. Ich bin Kiesel, deine persönliche KI, falls du das vor Aufregung vergessen hast.`); await Ge.sag('kiesel', 'Tipp auf den Boden, um zu gehen, und auf Leute, um zu reden. Die mit der gelben Jacke da drüben ist Ines. Sie wartet auf dich.'); F.gespraechEnde(); pause = false; Ge.pruefe(); speichern();
}
async function boot(daten) {
  passe(); const balken = $('#balken i'), mitte = (p) => { balken.style.width = R0(p * 100) + '%'; }; mitte(0.04); await warteKurz(20); backeRaeume(mitte); await bereit.platz; kleineBilder();
  S.d = neu('Titel', { top: 'shirt' }); S.d.ort = 'platz'; S.d.min = 1085; S.d.tag = 0; Sim.baueWesen(); Sim.setzeAlle(); itemsNeu(); items = []; $('#lade').hidden = true; modus = 'titel'; requestAnimationFrame(lauf);
  if (daten?.v === 1 && !laden()) { spielStart({ d: daten }); return; } spielStart(await titel());
}
window.spiel = { setzeOrt, R, S, Sim, G, Ge, U, F, B, messung, geh, zuFigur, zuDing, wechsel, get modus() { return modus; }, get pause() { return pause; }, items: () => items, schlafen };   // zum Prüfen in der Konsole
try { window.claude?.hot?.snapshot?.(() => (modus === 'spiel' ? S.d : {})); } catch { /* egal */ }
if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data ?? {});
