// Szene „Café Immergrün“: ein kleines Café auf zwei Ebenen, das nie schließt. Ein Tag in zehn Minuten,
// dieselbe Uhr wie in Lindmoor (5:30 bis 5:30). Aufruf im Browser: #cafe
//
// Karte und Möbel: karte.js · Figuren: figuren.js · Planer mit Treppe und Galerie: plan.js
// Lore: docs/CAFE.md

import { GROESSE, PLATZIERT, GAL, FENSTER, boden } from './karte.js';
import { FIGUREN } from './figuren.js';
import { TAG, uhrBei } from '../world/tag.js';
import { toScreen } from '../engine/iso.js';
import { px } from '../engine/pixel.js';
import { L } from './plan.js';

// Licht im Café: Drinnen ist es nie ganz hell (warmes Dämmerlicht, damit Lampen und Kamin leuchten),
// nachts dunkelblau, morgens und abends golden. Gleiche Zeiten und Uhrzeiten wie TAG in world/tag.js.
const LICHT = [
  { farbe: '20,20,62', dunkel: .5 },
  { farbe: '110,60,80', dunkel: .32 },
  { farbe: '70,44,24', dunkel: .12 },
  { farbe: '70,44,24', dunkel: .12 },
  { farbe: '130,64,30', dunkel: .2 },
  { farbe: '44,26,66', dunkel: .38 },
  { farbe: '14,14,46', dunkel: .5 },
  { farbe: '14,14,46', dunkel: .52 },
  { farbe: '20,20,62', dunkel: .5 },
];
const CAFE_TAG = TAG.map((p, i) => ({ ...p, ...LICHT[i] }));

// Fenster: nachts dunkel, in der Dämmerung golden, am Tag hell
const weltEreignisse = [];
FENSTER.forEach((id, i) => {
  const d = i * .6;
  weltEreignisse.push({ t: L('6:15') + d, item: id, zustand: 'daemmerung' }, { t: L('7:20') + d, item: id, zustand: 'tag' },
    { t: L('18:50') + d, item: id, zustand: 'daemmerung' }, { t: L('20:40') + d, item: id, zustand: 'nacht' });
});
weltEreignisse.push({ t: L('7:30'), item: 'laterne', zustand: 'aus' }, { t: L('20:15'), item: 'laterne', zustand: 'an' });

// ---------------------------------------------------------------- eigene Effekte
const LINKS = PLATZIERT.filter(p => /^fenster-x/.test(p.id || '') && p.daten.art === 'fenster').map(p => p.pos[1]);
const DAMPF = new Set(['kaffee', 'tee', 'kuchen', 'fruehstueck', 'laptop', 'buch', 'suppe']);
const TISCH_IDS = PLATZIERT.filter(p => /rundtisch/.test(p.item) && p.id).map(p => ({ id: p.id, pos: p.pos, z: /@oben/.test(p.item) ? GAL : 0 }));

function huelle(pts) {
  pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const kreuz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const u = [], l = [];
  for (const p of pts) { while (l.length >= 2 && kreuz(l[l.length - 2], l[l.length - 1], p) <= 0) l.pop(); l.push(p); }
  for (const p of pts.slice().reverse()) { while (u.length >= 2 && kreuz(u[u.length - 2], u[u.length - 1], p) <= 0) u.pop(); u.push(p); }
  return l.slice(0, -1).concat(u.slice(0, -1));
}

function zeichneEffekte(g, t, { welt }) {
  const uhr = uhrBei(t) % 24;
  // Sonnenstrahlen durch die Fenster der linken Wand: morgens steil und kühl, nachmittags flach und golden
  const k = uhr < 7.3 || uhr > 18.6 ? 0 : Math.min(1, (uhr - 7.3) / 1.2, (18.6 - uhr) / 1.6);
  if (k > 0) {
    const tag = (uhr - 7.3) / 11.3;                       // 0 morgens, 1 abends
    const weit = 2.2 + tag * 2.6, quer = -.8 + tag * 1.8;    // wohin das Licht fällt
    const farbe = tag > .7 ? '255,190,110' : '255,232,170';
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (const y of LINKS) {
      const ecken = [[y + .2, 96], [y + .8, 96], [y + .2, 44], [y + .8, 44]];
      const pts = [];
      for (const [yy, z] of ecken) {
        pts.push(toScreen(1, yy, z));
        const s = z / 96;
        pts.push(toScreen(1 + weit * s, yy + quer * s, 0));
      }
      const h = huelle(pts);
      g.fillStyle = `rgba(${farbe},${.07 * k})`;
      g.beginPath(); h.forEach(([x, yy], i) => i ? g.lineTo(x, yy) : g.moveTo(x, yy)); g.closePath(); g.fill();
      // heller Fleck auf dem Boden
      const f = [[y + .2, 96], [y + .8, 96], [y + .8, 44], [y + .2, 44]].map(([yy, z]) => toScreen(1 + weit * z / 96, yy + quer * z / 96, 0));
      g.fillStyle = `rgba(${farbe},${.09 * k})`;
      g.beginPath(); f.forEach(([x, yy], i) => i ? g.lineTo(x, yy) : g.moveTo(x, yy)); g.closePath(); g.fill();
      // Staub im Licht
      for (let i = 0; i < 9; i++) {
        const q = ((t * .05 + i * .137) % 1), r = (i * .618) % 1;
        const z = 44 + r * 50, s = z / 96 * (1 - q);
        const [sx, sy] = toScreen(1 + weit * (1 - s) * .9 * q + .1, y + .2 + ((i * .37) % .6) + quer * q * .5, z * (1 - q * .9));
        g.fillStyle = `rgba(255,240,200,${.5 * k})`;
        g.fillRect(Math.round(sx), Math.round(sy + Math.sin(t * .8 + i) * 2), 1, 1);
      }
    }
    g.restore();
  }
  // Dampf über Tassen und Tellern, über dem Siebträger und dem Suppentopf
  const dampf = (gx, gy, z, n = 3, staerke = .45) => {
    const [x, y] = toScreen(gx, gy, z);
    for (let i = 0; i < n; i++) {
      const q = (t * .6 + i / n) % 1;
      g.fillStyle = `rgba(240,236,230,${staerke * (1 - q)})`;
      g.fillRect(Math.round(x + Math.sin(q * 6 + i * 2 + t) * 1.5), Math.round(y - q * 10), 1, 1);
    }
  };
  for (const tt of TISCH_IDS) {
    const it = welt.byId.get(tt.id);
    if (it && DAMPF.has(welt.zustand(it, t))) dampf(tt.pos[0] + .45, tt.pos[1] + .55, tt.z + 20);
  }
  const herd = welt.byId.get('herd');
  if (herd && welt.zustand(herd, t) === 'an') dampf(2.5, 5.5, 32, 5, .55);
  if (Math.floor(t / 7) % 3 === 0) dampf(5.5, 5.6, 36, 4, .5);
  // Funken aus dem Kamin
  const kamin = welt.byId.get('kamin');
  if (kamin && welt.zustand(kamin, t) === 'an') {
    for (let i = 0; i < 4; i++) {
      const q = (t * .8 + i / 4) % 1;
      const [x, y] = toScreen(1.4, 11 + Math.sin(i * 3 + t) * .2, 10 + q * 20);
      px(g, x, y, q < .5 ? '#ffd27a' : '#ff8a3a');
    }
  }
}

export default {
  kopf: { titel: 'Café Immergrün, 2042', untertitel: 'Ein Café, das nie schließt. Unten redet man mit Menschen, oben darf die KI mitreden' },
  loop: 600,
  groesse: GROESSE,
  start: [10, 8],
  minZoom: 2, minZoomHandy: 1,
  boden,
  items: PLATZIERT,
  haeuser: [],
  effekte: {},
  ebenen: [0, GAL],
  figuren: FIGUREN,
  begegnungen: [],
  weltEreignisse,
  suchauftraege: [],
  ortswissen: 'Das Café Immergrün liegt in einer Altstadtgasse, in einer früheren Buchbinderei von 1911. Es ist seit 2031 rund um die Uhr geöffnet. Unten gilt: keine KI am Tisch, die Ohrstücke kommen in die Stille Schale am Eingang. Oben auf der Galerie darf man arbeiten und mit seiner KI reden.',
  varianten: 1,
  kontext: (k) => ({ k }),
  tag: CAFE_TAG,
  gruesse: { fremde: false, uhr: uhrBei, kennen: (a, b) => STAMM.has(a.id) && STAMM.has(b.id) },
  zeichneEffekte,
};

const STAMM = new Set(['rike', 'jola', 'ole', 'mateo', 'wendt', 'tamara']);
