// Der Item-Katalog: wiederverwendbare Objekte, die auf dem Gitter platziert werden.
// Jedes Item zeichnet sich selbst per Code als Pixel-Art. Neue Items einfach unten anhängen.
//
// Felder:
//   name, beschreibung       erscheinen beim Anklicken (wie bei Habbo)
//   groesse: [a, b]          Grundfläche in Kacheln (a entlang Gitter-x, b entlang Gitter-y)
//   hoch                     Pixel über der Grundfläche, die das Bild braucht
//   blockiert                ob Figuren hindurchlaufen können (true/false)
//   varianten                Anzahl zufälliger Varianten (gleiches Item, anderes Aussehen)
//   zustaende                mögliche Zustände; Drehbuch kann sie über die Zeit wechseln
//   bilder: { zustand: n }   Anzahl Animationsbilder (fps = 6)
//   licht(zustand)           Lichtquellen für die Nacht
//   zeichne(g, P, o)         malt das Item. P(gx, gy, z) rechnet Gitter -> Pixel im Bild

import { P as F } from './farben.js';
import { px, rect, poly, line, blob, ellipse, bayer, shade, mix, ramp } from '../engine/pixel.js';

const SCH = F.schatten;

// ---------- Hilfen für Bäume ----------
function schatten(g, P, gx, gy, rx, ry) {
  const [x, y] = P(gx, gy, 0);
  ellipse(g, x, y, rx, ry, SCH);
}
function stamm(g, P, h, w = 3, r = F.rinde) {
  const [x, y] = P(.5, .5, 0);
  for (let i = 0; i < h; i++) {
    for (let k = 0; k < w; k++) {
      const c = k === 0 ? r[3] : k === w - 1 ? r[1] : r[2];
      px(g, x - Math.floor(w / 2) + k, y - i, ((i * 7 + k * 3) % 11 === 0) ? r[0] : c);
    }
  }
  // Wurzelansatz
  px(g, x - Math.floor(w / 2) - 1, y, r[2]); px(g, x + Math.ceil(w / 2), y, r[1]);
}
function nadelkegel(g, cx, top, bottom, halfW, R, rand) {
  for (let y = top; y <= bottom; y++) {
    const k = (y - top) / Math.max(1, bottom - top);
    const hw = Math.max(0.6, halfW * k) + (rand() - 0.5) * 1.2;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const nx = (x + .5 - cx) / Math.max(1, hw);
      if (Math.abs(nx) > 1) continue;
      let b = (1 - nx) * 0.5 * 1.25 + (1 - k) * 0.35 - 0.15;
      b = b * (R.length - 1) + (bayer(x, y) - .5) * 1.1;
      if (k > 0.85) b -= 1;
      px(g, x, y, R[Math.max(0, Math.min(R.length - 1, Math.round(b)))]);
    }
  }
}
function kiefer(g, P, o, R = F.nadel, scale = 1) {
  const r = o.rand;
  const h = Math.round((44 + o.variante * 7) * scale);
  schatten(g, P, .5, .5, 9 * scale, 4 * scale);
  stamm(g, P, Math.round(12 * scale), 3);
  const [cx, by] = P(.5, .5, 0);
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const top = by - h + i * (h * 0.16);
    const bottom = by - 8 * scale - (tiers - 1 - i) * (h * 0.13);
    const hw = (7 + i * 3) * scale;
    nadelkegel(g, cx + .5, Math.round(top), Math.round(bottom), hw, R, r);
  }
  // Glanzlichter
  for (let i = 0; i < 6; i++) px(g, cx - 2 - Math.floor(r() * 5), by - 14 - Math.floor(r() * (h - 18)), R[4]);
}
function laubbaum(g, P, o, R = F.laub, opts = {}) {
  const r = o.rand;
  const s = opts.scale || 1;
  schatten(g, P, .5, .5, 11 * s, 5 * s);
  stamm(g, P, Math.round((opts.stamm || 16) * s), opts.stammBreite || 3, opts.rinde || F.rinde);
  const [cx, by] = P(.5, .5, 0);
  const cy = by - (opts.krone || 28) * s;
  // Äste
  line(g, cx, by - 12 * s, cx - 5 * s, cy + 6, (opts.rinde || F.rinde)[2]);
  line(g, cx + 1, by - 12 * s, cx + 5 * s, cy + 5, (opts.rinde || F.rinde)[1]);
  const blobs = opts.blobs || [[-6, 3, 8, 7], [6, 3, 8, 7], [0, -5, 10, 8], [-2, 5, 9, 6], [3, -1, 7, 6]];
  for (const [dx, dy, rx, ry] of blobs) blob(g, cx + dx * s + (r() - .5) * 2, cy + dy * s, rx * s, ry * s, R, { rand: r, rough: 0.25, speckle: 0.06 });
  if (opts.punkte) for (let i = 0; i < opts.punkte.n; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r());
    px(g, cx + Math.cos(a) * d * 12 * s, cy + Math.sin(a) * d * 9 * s - 2, opts.punkte.farben[i % opts.punkte.farben.length]);
  }
}

function blumen(g, P, o, farben, n = 7) {
  const r = o.rand;
  for (let i = 0; i < n; i++) {
    const gx = .15 + r() * .7, gy = .15 + r() * .7;
    const [x, y] = P(gx, gy, 0);
    px(g, x, y, F.gras[1]); px(g, x, y - 1, F.gras[2]);
    const c = farben[Math.floor(r() * farben.length)];
    px(g, x, y - 2, c); px(g, x - 1, y - 2, shade(c, -.2)); px(g, x + 1, y - 2, shade(c, .2)); px(g, x, y - 3, shade(c, .35));
    px(g, x, y - 2, '#fff3a0');
  }
}

function holzscheibe(g, x, y, rr = 2) {
  ellipse(g, x, y, rr, rr * 0.9, F.holzHell[3]);
  px(g, x, y, F.holz[2]);
  if (rr > 2) { px(g, x - 1, y, F.holzHell[2]); px(g, x + 1, y, F.holzHell[2]); }
}

// Liegender Stamm entlang Gitter-x von (x0..x1) bei gy, Radius in px
function liegenderStamm(g, P, x0, x1, gy, rad, R = F.rinde) {
  for (let z = 0; z <= rad * 2; z++) {
    const k = z / (rad * 2);
    const c = k > .75 ? R[3] : k > .4 ? R[2] : k > .15 ? R[1] : R[0];
    line(g, ...P(x0, gy, z).map(Math.round), ...P(x1, gy, z).map(Math.round), c);
  }
  // Stirnseite
  const [ex, ey] = P(x1, gy, rad);
  ellipse(g, ex + 1, ey, rad * 0.8, rad, F.holzHell[3]);
  px(g, ex + 1, ey, F.holz[2]);
  // Rindenstriche
  for (let i = 1; i < 6; i++) { const t = x0 + (x1 - x0) * i / 6; const [lx, ly] = P(t, gy, rad + 1); px(g, lx, ly, R[0]); }
}

// ---------- Der Katalog ----------
export const ITEMS = {

  kiefer: {
    name: 'Waldkiefer', kategorie: 'Natur',
    beschreibung: 'Harzig, geduldig und älter als jeder Mensch hier. Das Wurzelnetz kennt jede Kiefer beim Namen.',
    groesse: [1, 1], hoch: 80, rand: 14, blockiert: true, varianten: 3,
    zeichne: (g, P, o) => kiefer(g, P, o),
  },
  tanne: {
    name: 'Blautanne', kategorie: 'Natur',
    beschreibung: 'Dunkel, dicht, ein bisschen verschlossen. Rotkehlchen lieben sie trotzdem.',
    groesse: [1, 1], hoch: 84, rand: 14, blockiert: true, varianten: 3,
    zeichne: (g, P, o) => kiefer(g, P, o, F.tanne, 1.05),
  },
  laubbaum: {
    name: 'Sommerlinde', kategorie: 'Natur',
    beschreibung: 'Im Juni summt sie wie ein Bienenstock. Ihre Blätter sind Jorins liebster Tee.',
    groesse: [1, 1], hoch: 66, rand: 16, blockiert: true, varianten: 3,
    zeichne: (g, P, o) => laubbaum(g, P, o, o.variante === 2 ? F.herbst : F.laub, { scale: 1 + o.variante * 0.06 }),
  },
  birke: {
    name: 'Silberbirke', kategorie: 'Natur',
    beschreibung: 'Weiße Rinde, schwarze Striche – wie ein Barcode, sagt Moos. Jorin findet das unromantisch.',
    groesse: [1, 1], hoch: 66, rand: 14, blockiert: true, varianten: 2,
    zeichne: (g, P, o) => {
      laubbaum(g, P, o, F.birke, { scale: 0.85, stamm: 22, krone: 32, stammBreite: 2, rinde: F.weiss, blobs: [[-4, 2, 6, 6], [4, 1, 6, 6], [0, -6, 7, 7], [0, 6, 6, 5]] });
      const [x, y] = P(.5, .5, 0);
      for (let i = 3; i < 18; i += 3) px(g, x - (i % 2), y - i, '#2a2530');
    },
  },
  bluetenbaum: {
    name: 'Glimmerkirsche', kategorie: 'Natur',
    beschreibung: 'Eine Kirsche aus der Neuzucht von 2036. Ihre Blüten leuchten nachts ganz leise – für die Nachtfalter.',
    groesse: [1, 1], hoch: 62, rand: 16, blockiert: true, varianten: 2,
    licht: () => [{ gx: .5, gy: .5, z: 30, r: 22, farbe: '255,140,200', staerke: 0.35 }],
    zeichne: (g, P, o) => laubbaum(g, P, o, F.bluete, { scale: .92, punkte: { n: 14, farben: ['#ffffff', '#fff3a0'] } }),
  },

  alteFichte: {
    name: 'Die alte Fichte', vorschau: 'markiert', kategorie: 'Natur',
    beschreibung: 'Einundachtzig Jahre alt, innen faul. Das Wurzelnetz hat sie zum Fällen freigegeben – ihr Holz wärmt Jorin den Winter.',
    groesse: [1, 1], hoch: 92, rand: 40, blockiert: true,
    zustaende: ['steht', 'markiert', 'faellt', 'gefaellt', 'stumpf'],
    info: { markiert: 'Ein Lichtband von Moos markiert sie: „Freigegeben. Danke, alte Freundin.“', gefaellt: 'Liegt jetzt quer im Moos. Käfer und Pilze haben schon Pläne.', stumpf: 'Ein Stumpf mit 81 Ringen. In fünf Jahren wohnt hier eine Haselmaus.' },
    zeichne: (g, P, o) => {
      const z = o.zustand;
      if (z === 'steht' || z === 'markiert' || z === 'faellt') {
        kiefer(g, P, { ...o, variante: 2 }, ['#2b3a2a', '#3d5a35', '#5a7a3c', '#7f9a48', '#a9b864'], 1.18);
        if (z === 'markiert' || z === 'faellt') {
          const [x, y] = P(.5, .5, 0);
          for (let i = -3; i <= 3; i++) { px(g, x + i, y - 9 + Math.round(i * 0.3), '#7ff7e6'); px(g, x + i, y - 10 + Math.round(i * 0.3), '#c8fff6'); }
        }
      } else {
        schatten(g, P, .5, .5, 7, 3);
        const [x, y] = P(.5, .5, 0);
        // Stumpf
        for (let i = 0; i < 5; i++) rect(g, x - 3, y - i, 7, 1, i === 4 ? F.holzHell[3] : [F.rinde[1], F.rinde[2], F.rinde[2], F.rinde[3]][i % 4]);
        ellipse(g, x, y - 5, 3.5, 1.6, F.holzHell[3]); px(g, x, y - 5, F.holz[2]); px(g, x - 2, y - 5, F.holzHell[2]);
        if (z === 'gefaellt') liegenderStamm(g, P, 1.1, 2.9, .7, 3, ['#2b3a2a', F.rinde[1], F.rinde[2], F.rinde[3], F.rinde[4]]);
      }
    },
    licht: (z) => z === 'markiert' ? [{ gx: .5, gy: .5, z: 10, r: 14, farbe: '127,247,230', staerke: .6 }] : [],
  },

  setzling: {
    name: 'Setzling', vorschau: 'gepflanzt', kategorie: 'Natur',
    beschreibung: 'Für jeden gefällten Baum pflanzt Jorin einen neuen. Dieser hier ist eine Weißtanne mit Namen „Nummer 312“.',
    groesse: [1, 1], hoch: 20, rand: 6, blockiert: false, zustaende: ['leer', 'gepflanzt'],
    zeichne: (g, P, o) => {
      if (o.zustand === 'leer') return;
      const [x, y] = P(.5, .5, 0);
      ellipse(g, x, y, 4, 2, F.erde[1]); ellipse(g, x, y - .5, 3, 1.4, F.erde[2]);
      rect(g, x, y - 7, 1, 7, F.rinde[2]);
      nadelkegel(g, x + .5, y - 12, y - 3, 3.5, F.nadel, o.rand);
      // Schildchen
      rect(g, x + 3, y - 5, 1, 5, F.holzHell[2]); rect(g, x + 2, y - 7, 4, 3, F.holzHell[4]); px(g, x + 3, y - 6, F.holz[1]);
    },
  },

  busch: {
    name: 'Beerenbusch', kategorie: 'Natur', beschreibung: 'Brombeeren für alle. Die Füchse waren zuerst da, sagt die Gemeinderegel.',
    groesse: [1, 1], hoch: 22, rand: 6, blockiert: true, varianten: 3,
    zeichne: (g, P, o) => {
      schatten(g, P, .5, .5, 9, 4);
      const [x, y] = P(.5, .5, 0);
      blob(g, x - 3, y - 6, 6, 5, F.laub, { rand: o.rand, rough: .3, speckle: .05 });
      blob(g, x + 4, y - 5, 5, 4, F.laub, { rand: o.rand, rough: .3 });
      blob(g, x, y - 9, 6, 5, F.laub, { rand: o.rand, rough: .3 });
      const beere = ['#6a2bb0', '#d6304a', '#2a3db0'][o.variante % 3];
      for (let i = 0; i < 7; i++) px(g, x - 7 + Math.floor(o.rand() * 14), y - 13 + Math.floor(o.rand() * 10), beere);
    },
  },
  farn: {
    name: 'Farn', kategorie: 'Natur', beschreibung: 'Schon die Dinosaurier fanden ihn hübsch.',
    groesse: [1, 1], hoch: 14, rand: 6, blockiert: false, varianten: 2,
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      const R = F.grasKuehl;
      for (let k = 0; k < 6; k++) {
        const a = -Math.PI / 2 + (k - 2.5) * 0.42;
        for (let i = 0; i < 9; i++) {
          const xx = x + Math.cos(a) * i, yy = y + Math.sin(a) * i * 0.8 + (i * i) * 0.06;
          px(g, xx, yy, R[2 + (i % 2)]);
          if (i % 2 && i < 8) { px(g, xx - 1, yy, R[1]); px(g, xx + 1, yy - 1, R[3]); }
        }
      }
    },
  },
  blumen: {
    name: 'Wildblumen', kategorie: 'Natur', beschreibung: 'Ausgesät von den Bestäuber-Drohnen der Gemeinde. Die Bienen bedanken sich.',
    groesse: [1, 1], hoch: 6, rand: 4, blockiert: false, varianten: 4,
    zeichne: (g, P, o) => blumen(g, P, o, [['#ff6b8a', '#ffd23f', '#fff'], ['#8a6bff', '#5ad1ff', '#fff'], ['#ff8c3a', '#ff4f6d', '#ffe680'], ['#e85bd6', '#ffffff', '#ffd23f']][o.variante]),
  },
  pilze: {
    name: 'Fliegenpilze', kategorie: 'Natur', beschreibung: 'Hübsch, giftig und Teil des Wurzelnetzes. Nachts glimmen ihre Punkte.',
    groesse: [1, 1], hoch: 12, rand: 6, blockiert: false, varianten: 2,
    licht: () => [{ gx: .5, gy: .5, z: 4, r: 9, farbe: '255,120,90', staerke: .3 }],
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      const spots = o.variante ? [[-4, 1, 3], [3, 0, 4], [0, 3, 2]] : [[-3, 0, 4], [3, 2, 3]];
      for (const [dx, dy, s] of spots) {
        rect(g, x + dx, y + dy - s - 1, 1, s + 1, F.weiss[3]); rect(g, x + dx + 1, y + dy - s - 1, 1, s + 1, F.weiss[1]);
        blob(g, x + dx + .8, y + dy - s - 2, s * .9 + 1, s * .55 + .7, F.pilz, { rand: o.rand });
        px(g, x + dx, y + dy - s - 3, '#fff'); px(g, x + dx + 2, y + dy - s - 2, '#fff');
      }
    },
  },
  stein: {
    name: 'Findling', kategorie: 'Natur', beschreibung: 'Die Gletscher haben ihn hier vergessen. Das Moos hat ihn adoptiert.',
    groesse: [1, 1], hoch: 18, rand: 6, blockiert: true, varianten: 2,
    zeichne: (g, P, o) => {
      schatten(g, P, .5, .5, 10, 4);
      const [x, y] = P(.5, .5, 0);
      blob(g, x, y - 5, 9 + o.variante * 2, 7, F.stein, { rand: o.rand, rough: .15 });
      blob(g, x - 3, y - 10, 5, 2.5, F.moos, { rand: o.rand, rough: .4 });
    },
  },
  baumstumpf: {
    name: 'Alter Stumpf', kategorie: 'Natur', beschreibung: 'Hier sitzt Funke gern und denkt über Mäuse nach.',
    groesse: [1, 1], hoch: 12, rand: 6, blockiert: true,
    zeichne: (g, P, o) => {
      schatten(g, P, .5, .5, 8, 3);
      const [x, y] = P(.5, .5, 0);
      for (let i = 0; i < 6; i++) rect(g, x - 4, y - i, 9, 1, [F.rinde[1], F.rinde[2], F.rinde[3]][i % 3]);
      ellipse(g, x, y - 6, 4.5, 2, F.holzHell[3]); ellipse(g, x, y - 6, 2, 1, F.holzHell[2]);
      blob(g, x - 3, y - 2, 2.5, 2, F.moos, { rand: o.rand });
    },
  },

  // ---------- Bauten und Möbel ----------
  huette: {
    name: 'Jorins Hütte', vorschau: 'licht', kategorie: 'Gebäude',
    beschreibung: 'Aus eigenem Holz gebaut, mit Moos gedämmt und mit Sonne beheizt. Auf dem Dach schläft Moos an seiner Ladestation.',
    groesse: [3, 3], hoch: 74, rand: 10, blockiert: true, zustaende: ['dunkel', 'licht'],
    licht: (z) => z === 'licht' ? [{ gx: 3.1, gy: 1.5, z: 12, r: 46, farbe: '255,190,90', staerke: .9 }, { gx: 2.5, gy: 3.1, z: 12, r: 30, farbe: '255,190,90', staerke: .7 }] : [],
    zeichne: (g, P, o) => {
      const h = 26, R = 20, ov = .22;
      const W = F.holz, D = F.dach;
      // Schatten
      poly(g, [P(-.2, 3.2, 0), P(3.4, 3.4, 0), P(3.4, -.2, 0), P(-.2, -.2, 0)], SCH);
      // Steinsockel
      poly(g, [P(0, 3, 0), P(3, 3, 0), P(3, 3, 4), P(0, 3, 4)], F.stein[2]);
      poly(g, [P(3, 3, 0), P(3, 0, 0), P(3, 0, 4), P(3, 3, 4)], F.stein[1]);
      // Wände
      poly(g, [P(0, 3, 4), P(3, 3, 4), P(3, 3, h), P(0, 3, h)], W[3]);
      poly(g, [P(3, 3, 4), P(3, 0, 4), P(3, 0, h), P(3, 3, h)], W[2]);
      for (let z = 6; z < h; z += 4) {
        line(g, ...P(0, 3, z).map(Math.round), ...P(3, 3, z).map(Math.round), W[1]);
        line(g, ...P(3, 3, z).map(Math.round), ...P(3, 0, z).map(Math.round), W[0]);
        line(g, ...P(0, 3, z + 1).map(Math.round), ...P(3, 3, z + 1).map(Math.round), W[4]);
      }
      // Balkenköpfe an der Ecke
      for (let z = 6; z < h; z += 4) { const [x, y] = P(3, 3, z + 2); ellipse(g, x, y, 1.6, 1.6, F.holzHell[3]); px(g, x, y, W[1]); }
      // Tür (links/vorne, y=3)
      poly(g, [P(1.05, 3, 4), P(1.85, 3, 4), P(1.85, 3, 21), P(1.05, 3, 21)], F.tuerkis[1]);
      poly(g, [P(1.12, 3, 5), P(1.78, 3, 5), P(1.78, 3, 20), P(1.12, 3, 20)], F.tuerkis[2]);
      for (let z = 8; z < 20; z += 4) line(g, ...P(1.12, 3, z).map(Math.round), ...P(1.78, 3, z).map(Math.round), F.tuerkis[1]);
      { const [x, y] = P(1.7, 3, 12); px(g, x, y, F.gold[3]); }
      // Rundes Türfenster
      { const [x, y] = P(1.45, 3, 17); ellipse(g, x, y, 1.6, 1.6, o.zustand === 'licht' ? '#ffd56b' : F.solar[2]); }
      // Fenster rechts (x=3) und links (y=3)
      const fenster = (pts, lit) => {
        poly(g, pts.rahmen, W[0]);
        poly(g, pts.glas, lit ? '#ffcf6a' : F.solar[2]);
        if (lit) poly(g, pts.glanz, '#fff1b0'); else poly(g, pts.glanz, F.solar[3]);
      };
      const lit = o.zustand === 'licht';
      fenster({
        rahmen: [P(3, 2.25, 9), P(3, 0.85, 9), P(3, 0.85, 20), P(3, 2.25, 20)],
        glas: [P(3, 2.15, 10), P(3, 0.95, 10), P(3, 0.95, 19), P(3, 2.15, 19)],
        glanz: [P(3, 2.1, 15), P(3, 1.8, 15), P(3, 1.8, 18), P(3, 2.1, 18)],
      }, lit);
      line(g, ...P(3, 1.55, 10).map(Math.round), ...P(3, 1.55, 19).map(Math.round), W[0]);
      fenster({
        rahmen: [P(2.15, 3, 10), P(2.8, 3, 10), P(2.8, 3, 19), P(2.15, 3, 19)],
        glas: [P(2.22, 3, 11), P(2.73, 3, 11), P(2.73, 3, 18), P(2.22, 3, 18)],
        glanz: [P(2.25, 3, 15), P(2.4, 3, 15), P(2.4, 3, 17), P(2.25, 3, 17)],
      }, lit);
      // Blumenkasten
      poly(g, [P(3, 2.3, 6), P(3, 0.8, 6), P(3, 0.8, 9), P(3, 2.3, 9)], F.holz[1]);
      for (let i = 0; i < 6; i++) { const [x, y] = P(3, 2.2 - i * .25, 10 + (i % 2)); px(g, x, y, ['#ff5a7a', '#ffd23f', '#9a6bff'][i % 3]); px(g, x, y + 1, F.laub[2]); }
      // Dach: hintere Fläche, Giebel, vordere Fläche
      const zEave = h - 2, zRidge = h + R;
      poly(g, [P(-ov, 1.5, zRidge), P(3 + ov, 1.5, zRidge), P(3 + ov, -ov, zEave), P(-ov, -ov, zEave)], D[1]);
      // Schornstein (hinten)
      {
        const cx0 = .55, cy0 = .55, cz = h + 8;
        poly(g, [P(cx0, cy0 + .5, cz), P(cx0 + .5, cy0 + .5, cz), P(cx0 + .5, cy0 + .5, zRidge + 10), P(cx0, cy0 + .5, zRidge + 10)], F.stein[2]);
        poly(g, [P(cx0 + .5, cy0 + .5, cz), P(cx0 + .5, cy0, cz), P(cx0 + .5, cy0, zRidge + 10), P(cx0 + .5, cy0 + .5, zRidge + 10)], F.stein[1]);
        poly(g, [P(cx0, cy0 + .5, zRidge + 10), P(cx0 + .5, cy0 + .5, zRidge + 10), P(cx0 + .5, cy0, zRidge + 10), P(cx0, cy0, zRidge + 10)], F.stein[3]);
        poly(g, [P(cx0 + .1, cy0 + .4, zRidge + 10), P(cx0 + .4, cy0 + .4, zRidge + 10), P(cx0 + .4, cy0 + .1, zRidge + 10), P(cx0 + .1, cy0 + .1, zRidge + 10)], '#1b1030');
      }
      // Giebel
      poly(g, [P(3, 3, h), P(3, 0, h), P(3, 1.5, zRidge)], W[2]);
      for (let z = h + 3; z < zRidge; z += 4) {
        const k = (z - h) / R;
        line(g, ...P(3, 3 - 1.5 * k, z).map(Math.round), ...P(3, 1.5 * k, z).map(Math.round), W[0]);
      }
      { const [x, y] = P(3, 1.5, h + 9); ellipse(g, x, y, 2, 2, F.holz[0]); ellipse(g, x, y, 1, 1, lit ? '#ffcf6a' : F.solar[2]); }
      // vordere Dachfläche mit Schindeln
      const front = [P(-ov, 3 + ov, zEave), P(3 + ov, 3 + ov, zEave), P(3 + ov, 1.5, zRidge), P(-ov, 1.5, zRidge)];
      poly(g, front, D[2]);
      for (let i = 1; i < 6; i++) {
        const yy = 3 + ov - i * (1.5 + ov) / 6, zz = zEave + i * (zRidge - zEave) / 6;
        line(g, ...P(-ov, yy, zz).map(Math.round), ...P(3 + ov, yy, zz).map(Math.round), D[1]);
        for (let k = 0; k < 9; k++) { const [x, y] = P(-ov + (k + (i % 2) * .5) * (3 + 2 * ov) / 9, yy, zz); px(g, x, y + 1, D[3]); }
      }
      // Moos auf dem Dach
      for (const [gx, gy] of [[.3, 2.7], [.5, 2.4], [2.6, 2.8], [1.2, 1.9]]) {
        const zz = zEave + (3 + ov - gy) / (1.5 + ov) * (zRidge - zEave);
        const [x, y] = P(gx, gy, zz); blob(g, x, y, 3.5, 1.8, F.moos, { rand: o.rand, rough: .5 });
      }
      // Solarpaneel
      {
        const zOf = (yy) => zEave + (3 + ov - yy) / (1.5 + ov) * (zRidge - zEave);
        const q = [[1.7, 2.75], [2.75, 2.75], [2.75, 1.95], [1.7, 1.95]].map(([a, b]) => P(a, b, zOf(b) + 1));
        poly(g, q, F.solar[1]);
        const q2 = [[1.78, 2.68], [2.68, 2.68], [2.68, 2.02], [1.78, 2.02]].map(([a, b]) => P(a, b, zOf(b) + 1));
        poly(g, q2, F.solar[2]);
        for (const a of [2.08, 2.38]) line(g, ...P(a, 2.68, zOf(2.68) + 1).map(Math.round), ...P(a, 2.02, zOf(2.02) + 1).map(Math.round), F.solar[0]);
        line(g, ...P(1.78, 2.35, zOf(2.35) + 1).map(Math.round), ...P(2.68, 2.35, zOf(2.35) + 1).map(Math.round), F.solar[0]);
        const [x, y] = P(1.9, 2.1, zOf(2.1) + 1); px(g, x, y, F.solar[4]);
      }
      // First-Balken
      line(g, ...P(-ov, 1.5, zRidge).map(Math.round), ...P(3 + ov, 1.5, zRidge).map(Math.round), D[0]);
      // Ladestation für Moos auf dem First
      { const [x, y] = P(2.2, 1.5, zRidge + 1); rect(g, x - 3, y - 1, 7, 2, F.stein[1]); rect(g, x - 2, y - 2, 5, 1, F.tuerkis[3]); }
    },
  },

  holzstapel: {
    name: 'Holzstapel', vorschau: 'voll', kategorie: 'Möbel', beschreibung: 'Ordentlich geschichtet, Rinde nach oben. Jorin sagt: Ein Stapel ist ein Versprechen an den Winter.',
    groesse: [1, 2], hoch: 26, rand: 6, blockiert: true, zustaende: ['halb', 'voll'],
    info: { halb: 'Halb voll. Die alte Fichte wird ihn heute füllen.', voll: 'Voll bis oben. Holz für sechs Wochen Winter.' },
    zeichne: (g, P, o) => {
      poly(g, [P(0, 0, 0), P(1, 0, 0), P(1, 2, 0), P(0, 2, 0)], SCH);
      const rows = o.zustand === 'voll' ? 5 : 3;
      // Dach über dem Stapel
      for (let r = 0; r < rows; r++) for (let k = 0; k < 6; k++) {
        const gy = .2 + k * .3 + (r % 2) * .15;
        if (gy > 1.9) continue;
        const [x, y] = P(1, gy, 3 + r * 4);
        holzscheibe(g, x, y, 2.2);
      }
      // Stützpfosten vorne
      for (const gy of [0.08, 1.92]) { const a = P(1, gy, 0), b = P(1, gy, rows * 4 + 3); line(g, a[0], a[1], b[0], b[1], F.holz[1]); line(g, a[0] + 1, a[1], b[0] + 1, b[1], F.holz[3]); }
    },
  },

  hackklotz: {
    name: 'Hackklotz', vorschau: 'axt', kategorie: 'Möbel', beschreibung: 'Der Klotz ist aus der Buche, die 2033 im Sturm fiel. Die Axt heißt „Gerda“.',
    groesse: [1, 1], hoch: 20, rand: 6, blockiert: true, zustaende: ['axt', 'leer'],
    zeichne: (g, P, o) => {
      schatten(g, P, .5, .5, 8, 3);
      const [x, y] = P(.5, .5, 0);
      for (let i = 0; i < 7; i++) rect(g, x - 4, y - i, 9, 1, [F.rinde[2], F.rinde[1], F.rinde[3]][i % 3]);
      ellipse(g, x, y - 7, 4.5, 2, F.holzHell[3]); px(g, x - 1, y - 7, F.holzHell[1]); px(g, x + 1, y - 8, F.holzHell[1]);
      // Späne
      for (let i = 0; i < 5; i++) px(g, x - 7 + Math.floor(o.rand() * 14), y + Math.floor(o.rand() * 3) - 1, F.holzHell[4]);
      if (o.zustand === 'axt') {
        line(g, x + 1, y - 8, x + 5, y - 16, F.holz[3]); line(g, x + 2, y - 8, x + 6, y - 16, F.holz[1]);
        rect(g, x - 1, y - 10, 4, 3, F.stein[3]); px(g, x - 1, y - 10, F.stein[4]); rect(g, x - 1, y - 8, 4, 1, F.stein[1]);
      }
    },
  },

  lagerfeuer: {
    name: 'Feuerstelle', vorschau: 'brennt', kategorie: 'Möbel', beschreibung: 'Ein Steinkreis mit 40 Jahren Geschichten. Abends spielt Jorin hier Mundharmonika.',
    groesse: [1, 1], hoch: 26, rand: 8, blockiert: true, zustaende: ['aus', 'brennt', 'glut'], bilder: { brennt: 4, glut: 2 },
    licht: (z) => z === 'brennt' ? [{ gx: .5, gy: .5, z: 6, r: 70, farbe: '255,150,60', staerke: 1, flacker: true }] : z === 'glut' ? [{ gx: .5, gy: .5, z: 2, r: 24, farbe: '255,90,40', staerke: .6 }] : [],
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * Math.PI * 2;
        const sx = x + Math.cos(a) * 8, sy = y + Math.sin(a) * 4;
        blob(g, sx, sy - 1, 2.2, 1.8, F.stein, { rand: o.rand });
      }
      ellipse(g, x, y, 6, 2.6, '#2a1a18');
      // Scheite
      line(g, x - 4, y + 1, x + 3, y - 2, F.rinde[2]); line(g, x - 3, y - 2, x + 4, y + 1, F.rinde[3]);
      if (o.zustand === 'aus') { px(g, x, y - 1, '#555'); return; }
      if (o.zustand === 'glut') {
        for (let i = 0; i < 8; i++) px(g, x - 4 + ((i * 3 + o.frame) % 8), y - 1 + (i % 3) - 1, F.glut[2 + ((i + o.frame) % 2)]);
        return;
      }
      const f = o.frame;
      const flamme = (dx, hgt, w, ph) => {
        for (let yy = 0; yy < hgt; yy++) {
          const k = yy / hgt;
          const hw = w * (1 - k) * (0.8 + 0.3 * Math.sin((yy + f * 2 + ph) * 1.3));
          const sway = Math.sin((yy * .5 + f * 1.7 + ph)) * k * 2;
          for (let xx = -Math.ceil(hw); xx <= Math.ceil(hw); xx++) {
            const c = Math.abs(xx) / Math.max(1, hw) + k * 0.6;
            const col = c < .45 ? F.glut[4] : c < .8 ? F.glut[3] : c < 1.15 ? F.glut[2] : F.glut[1];
            px(g, x + dx + xx + sway, y - 1 - yy, col);
          }
        }
      };
      flamme(-2, 11 + (f % 2) * 2, 3, 0); flamme(2, 9 + ((f + 1) % 3), 2.5, 2); flamme(0, 15 + (f % 3), 3.3, 4);
      px(g, x - 3 + f, y - 20 - f, F.glut[3]); px(g, x + 3 - f, y - 22 + f, F.glut[4]);
    },
  },

  bank: {
    name: 'Baumstammbank', kategorie: 'Möbel', beschreibung: 'Halber Stamm, zwei Klötze. Bequemer als sie aussieht.',
    groesse: [2, 1], hoch: 14, rand: 6, blockiert: true,
    zeichne: (g, P, o) => {
      poly(g, [P(0, 0, 0), P(2, 0, 0), P(2, 1, 0), P(0, 1, 0)], SCH);
      for (const gx of [.3, 1.7]) { const [x, y] = P(gx, .5, 0); for (let i = 0; i < 5; i++) rect(g, x - 2, y - i, 5, 1, F.rinde[1 + i % 2]); }
      liegenderStamm(g, P, .05, 1.95, .5, 2.5);
      line(g, ...P(.05, .5, 7).map(Math.round), ...P(1.95, .5, 7).map(Math.round), F.holzHell[3]);
      line(g, ...P(.05, .45, 7).map(Math.round), ...P(1.95, .45, 7).map(Math.round), F.holzHell[4]);
    },
  },

  brunnen: {
    name: 'Regentonne mit Pumpe', kategorie: 'Möbel', beschreibung: 'Filtert Regenwasser durch Kohle und Moos. Schmeckt nach Wald, sagt Jorin.',
    groesse: [1, 1], hoch: 30, rand: 6, blockiert: true,
    zeichne: (g, P, o) => {
      schatten(g, P, .5, .5, 8, 3);
      const [x, y] = P(.5, .5, 0);
      for (let i = 0; i < 14; i++) {
        const c = i % 5 === 1 || i % 5 === 2 ? F.stein[2] : F.holz[2 + (i % 2)];
        rect(g, x - 5, y - i, 11, 1, c); px(g, x - 5, y - i, F.holz[3]); px(g, x + 5, y - i, F.holz[1]);
      }
      ellipse(g, x, y - 14, 5.5, 2.5, F.holz[1]); ellipse(g, x, y - 14, 4.5, 1.8, F.wasser[2]); px(g, x - 2, y - 15, F.wasser[4]);
      // Pumpe
      rect(g, x + 4, y - 24, 2, 12, F.tuerkis[1]); rect(g, x + 1, y - 24, 5, 2, F.tuerkis[2]); line(g, x + 5, y - 24, x + 9, y - 28, F.stein[3]);
    },
  },

  bienenstock: {
    name: 'Bienenkorb', kategorie: 'Möbel', beschreibung: 'Ein Volk Dunkle Bienen. Sie zahlen Miete in Honig, Jorin zahlt in Lindenblüten.',
    groesse: [1, 1], hoch: 26, rand: 6, blockiert: true, bilder: { standard: 4 },
    zeichne: (g, P, o) => {
      schatten(g, P, .5, .5, 7, 3);
      const [x, y] = P(.5, .5, 0);
      rect(g, x - 1, y - 6, 3, 6, F.holz[1]); rect(g, x - 5, y - 7, 11, 2, F.holz[2]);
      for (let i = 0; i < 5; i++) { const w = 6 - Math.abs(i - 1.5) * 1.2; ellipse(g, x, y - 10 - i * 3, w, 1.8, F.gold[i % 2 ? 2 : 3]); }
      rect(g, x - 1, y - 11, 3, 2, '#2a1a10');
      for (let i = 0; i < 3; i++) { const a = o.frame * 1.6 + i * 2.1; px(g, x + Math.cos(a) * 7, y - 14 + Math.sin(a * 1.3) * 5, '#1a1010'); px(g, x + Math.cos(a) * 7 + 1, y - 14 + Math.sin(a * 1.3) * 5, F.gold[3]); }
    },
  },

  hochbeet: {
    name: 'Hochbeet', kategorie: 'Möbel', beschreibung: 'Kürbis, Bohnen, Ringelblumen. Das Beet gießt sich selbst – wenn Moos daran denkt.',
    groesse: [2, 1], hoch: 20, rand: 6, blockiert: true,
    zeichne: (g, P, o) => {
      const cols = { top: F.erde[2], left: F.holz[3], right: F.holz[2] };
      poly(g, [P(0, 1, 0), P(2, 1, 0), P(2, 1, 7), P(0, 1, 7)], cols.left);
      poly(g, [P(2, 1, 0), P(2, 0, 0), P(2, 0, 7), P(2, 1, 7)], cols.right);
      poly(g, [P(0, 0, 7), P(2, 0, 7), P(2, 1, 7), P(0, 1, 7)], F.erde[1]);
      line(g, ...P(0, 1, 4).map(Math.round), ...P(2, 1, 4).map(Math.round), F.holz[1]);
      for (let i = 0; i < 5; i++) {
        const [x, y] = P(.25 + i * .38, .5, 8);
        if (i === 1) { blob(g, x, y - 1, 3, 2.5, F.herbst, { rand: o.rand }); px(g, x, y - 4, F.laub[2]); }
        else { line(g, x, y, x, y - 6, F.laub[2]); px(g, x - 1, y - 3, F.laub[3]); px(g, x + 1, y - 5, F.laub[3]); px(g, x, y - 7, i % 2 ? '#ffb02e' : '#ff6b8a'); }
      }
    },
  },

  laterne: {
    name: 'Solarlaterne', vorschau: 'an', kategorie: 'Möbel', beschreibung: 'Leuchtet nur, wenn jemand in der Nähe ist – und nie in die Augen der Eulen.',
    groesse: [1, 1], hoch: 30, rand: 6, blockiert: true, zustaende: ['aus', 'an'],
    licht: (z) => z === 'an' ? [{ gx: .5, gy: .5, z: 22, r: 40, farbe: '170,240,255', staerke: .7 }] : [],
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      rect(g, x - 2, y - 2, 5, 2, F.stein[1]);
      rect(g, x, y - 22, 1, 20, F.stein[2]); px(g, x + 1, y - 22, F.stein[1]);
      rect(g, x - 2, y - 27, 5, 5, o.zustand === 'an' ? '#c8f6ff' : F.tuerkis[1]);
      rect(g, x - 3, y - 28, 7, 1, F.solar[2]); rect(g, x - 2, y - 29, 5, 1, F.solar[3]);
    },
  },

  wegweiser: {
    name: 'Wegweiser', kategorie: 'Möbel', beschreibung: '„Dorf Lindmoor 3 km · Pilzkreis 400 m · Hier: Ruhe“',
    groesse: [1, 1], hoch: 28, rand: 8, blockiert: true,
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      rect(g, x, y - 24, 2, 24, F.holz[2]); px(g, x + 1, y - 24, F.holz[1]);
      poly(g, [[x - 9, y - 22], [x + 6, y - 22], [x + 9, y - 20], [x + 6, y - 18], [x - 9, y - 18]], F.holzHell[3]);
      poly(g, [[x - 7, y - 15], [x + 8, y - 15], [x + 8, y - 11], [x - 7, y - 11], [x - 10, y - 13]], F.holzHell[2]);
      for (let i = 0; i < 4; i++) { px(g, x - 6 + i * 3, y - 20, F.holz[0]); px(g, x - 4 + i * 3, y - 13, F.holz[0]); }
    },
  },

  schubkarre: {
    name: 'Schubkarre', kategorie: 'Möbel', beschreibung: 'Holzrad, Weidenkorb, null Elektronik. „Manches muss nicht schlau sein“, sagt Jorin.',
    groesse: [1, 1], hoch: 16, rand: 8, blockiert: true,
    zeichne: (g, P, o) => {
      schatten(g, P, .5, .5, 9, 3);
      const [x, y] = P(.5, .5, 0);
      poly(g, [[x - 7, y - 10], [x + 5, y - 10], [x + 3, y - 4], [x - 5, y - 4]], F.holzHell[2]);
      for (let i = 0; i < 4; i++) line(g, x - 6 + i, y - 9 + i * 1.5, x + 4 - i * .5, y - 9 + i * 1.5, F.holzHell[1 + (i % 2) * 2]);
      ellipse(g, x + 6, y - 3, 3, 3, F.holz[1]); px(g, x + 6, y - 3, F.holz[3]);
      line(g, x - 6, y - 5, x - 10, y - 1, F.holz[2]); line(g, x - 4, y - 4, x - 7, y, F.holz[1]);
      // Holzscheite darin
      holzscheibe(g, x - 2, y - 11, 2); holzscheibe(g, x + 2, y - 11, 2);
    },
  },

  vogelhaus: {
    name: 'Vogelhaus', kategorie: 'Möbel', beschreibung: 'Untermieter: eine Kohlmeisenfamilie. Kündigungsfrist: nie.',
    groesse: [1, 1], hoch: 34, rand: 8, blockiert: true,
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      rect(g, x, y - 22, 2, 22, F.holz[2]); px(g, x + 1, y - 22, F.holz[1]);
      rect(g, x - 4, y - 31, 10, 9, F.tuerkis[2]); rect(g, x + 3, y - 31, 3, 9, F.tuerkis[1]);
      poly(g, [[x - 6, y - 31], [x + 1, y - 37], [x + 8, y - 31]], F.dach[2]);
      ellipse(g, x, y - 27, 1.5, 1.5, '#1b1030');
    },
  },

  schilf: {
    name: 'Schilf', kategorie: 'Natur', beschreibung: 'Hier wohnen Libellen, Frösche und ein sehr lauter Teichrohrsänger.',
    groesse: [1, 1], hoch: 20, rand: 6, blockiert: false, varianten: 2,
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      for (let i = 0; i < 9; i++) {
        const dx = Math.round((o.rand() - .5) * 16), h = 8 + Math.floor(o.rand() * 10);
        const yy = y + Math.round((o.rand() - .5) * 4);
        line(g, x + dx, yy, x + dx + (i % 3 - 1), yy - h, F.grasKuehl[2 + (i % 2)]);
        if (i % 3 === 0) rect(g, x + dx + (i % 3 - 1), yy - h - 3, 1, 4, F.rinde[2]);
      }
    },
  },
  seerose: {
    name: 'Seerose', kategorie: 'Natur', beschreibung: 'Ein Frosch namens Pelle hat Hausrecht.',
    groesse: [1, 1], hoch: 6, rand: 4, blockiert: true,
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      ellipse(g, x - 3, y, 4, 2, F.laub[2]); ellipse(g, x + 4, y + 1, 3, 1.5, F.laub[3]);
      px(g, x - 3, y - 1, '#ffd0e6'); px(g, x - 2, y - 1, '#ff8ac0'); px(g, x - 3, y - 2, '#fff');
    },
  },
  gras: {
    name: 'Hohes Gras', kategorie: 'Natur', beschreibung: 'Grashüpferland.',
    groesse: [1, 1], hoch: 10, rand: 4, blockiert: false, varianten: 3,
    zeichne: (g, P, o) => {
      for (let i = 0; i < 14; i++) {
        const [x, y] = P(.15 + o.rand() * .7, .15 + o.rand() * .7, 0);
        const h = 3 + Math.floor(o.rand() * 5);
        line(g, x, y, x + (o.rand() < .5 ? -1 : 1), y - h, F.gras[2 + (i % 3 === 0 ? 1 : 0) + (i % 5 === 0 ? 1 : 0)]);
      }
    },
  },
  hocker: {
    name: 'Hockerstumpf', kategorie: 'Möbel', beschreibung: 'Ein Stück Buche zum Draufsitzen. Jorin hat drei davon – einer ist immer für Besuch.',
    groesse: [1, 1], hoch: 10, rand: 6, blockiert: false,
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      ellipse(g, x, y + 1, 6, 2.5, SCH);
      for (let i = 0; i < 4; i++) rect(g, x - 4, y - i, 9, 1, [F.rinde[1], F.rinde[2], F.rinde[3], F.rinde[2]][i]);
      ellipse(g, x, y - 4, 4.5, 1.8, F.holzHell[3]); ellipse(g, x, y - 4, 2, .8, F.holzHell[2]);
    },
  },
  fuchsbau: {
    name: 'Fuchsbau', kategorie: 'Natur', beschreibung: 'Funkes Zuhause. Drei Ausgänge, zwei davon geheim. Betreten verboten – auch für Drohnen.',
    groesse: [1, 1], hoch: 14, rand: 8, blockiert: false,
    zeichne: (g, P, o) => {
      const [x, y] = P(.5, .5, 0);
      blob(g, x, y - 2, 12, 6, F.erde, { rand: o.rand, rough: .2 });
      blob(g, x - 4, y - 6, 5, 2.5, F.moos, { rand: o.rand, rough: .4 });
      ellipse(g, x + 2, y - 1, 4, 3, '#1b1020'); ellipse(g, x + 2, y, 3, 1.5, '#2a1a20');
      px(g, x + 7, y - 2, F.weiss[3]); px(g, x + 8, y - 3, F.weiss[2]);
    },
  },
};

// Kategorien für den Katalog im Admin-Tool
export const KATEGORIEN = [...new Set(Object.values(ITEMS).map(i => i.kategorie))];
