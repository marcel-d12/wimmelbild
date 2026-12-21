// Tiere und Maschinen. Diese Arten haben 4 Ansichten (Gesicht/Rücken, links/rechts).
import { canvas, px, rect, line, ellipse, blob, outline } from '../engine/pixel.js';
import { P as F } from './farben.js';

// ---------------- Tiere ----------------
export function fuchsBild(pose) {
  const cv = canvas(28, 22), g = cv.g;
  const O = ['#7a2e14', '#b8481c', '#e86a24', '#ff9a45', '#ffd0a0'];
  const bx = 13, by = 18;
  const step = pose.f;
  if (pose.a === 'liegen') {
    ellipse(g, bx, by - 3, 8, 3.5, O[2]); ellipse(g, bx - 1, by - 4, 6, 2, O[3]);
    ellipse(g, bx + 6, by - 2, 5, 2.4, O[1]); ellipse(g, bx + 9, by - 2, 2, 1.6, '#fff4e8');
    ellipse(g, bx - 6, by - 4, 3, 2.5, O[2]); px(g, bx - 8, by - 4, '#1b1030');
    rect(g, bx - 7, by - 8, 2, 2, O[1]); rect(g, bx - 5, by - 8, 2, 2, O[2]);
    px(g, bx - 6, by - 4, pose.blink ? O[1] : '#1b1030');
    outline(cv, .6); return cv;
  }
  const sitz = pose.a === 'sitzen';
  // Schwanz
  if (sitz) { ellipse(g, bx - 4, by - 1, 6, 2, O[2]); ellipse(g, bx - 9, by - 1, 2, 1.6, '#fff4e8'); }
  else { for (let i = 0; i < 7; i++) ellipse(g, bx - 6 - i, by - 7 + i * 0.4 + (step % 2) * (i > 3 ? 1 : 0), 2.4, 2, O[i > 5 ? 4 : 2]); px(g, bx - 13, by - 4, '#fff4e8'); }
  // Beine
  const leg = (x, off) => { rect(g, x, by - 4 + off, 2, 4 - off, '#3a1a10'); };
  if (sitz) { leg(bx + 2, 0); leg(bx + 4, 0); }
  else { leg(bx - 4 + (step % 2 ? 1 : 0), 0); leg(bx - 2 - (step % 2 ? 1 : 0), 1); leg(bx + 3 + (step % 2 ? 1 : 0), 0); leg(bx + 5 - (step % 2 ? 1 : 0), 1); }
  // Körper
  if (sitz) { ellipse(g, bx + 1, by - 6, 4, 5, O[2]); ellipse(g, bx + 3, by - 6, 2, 4, '#fff4e8'); }
  else { ellipse(g, bx, by - 7, 7, 3.4, O[2]); ellipse(g, bx - 1, by - 8, 5, 2, O[3]); ellipse(g, bx + 4, by - 5, 3, 2, '#fff4e8'); }
  // Kopf
  const hx = sitz ? bx + 4 : bx + 7, hy = sitz ? by - 12 : by - 10 + (pose.a === 'schnueffeln' ? 4 : 0);
  ellipse(g, hx, hy, 3.4, 3, O[2]); ellipse(g, hx + 3, hy + 1, 2.4, 1.4, O[3]); px(g, hx + 5, hy + 1, '#1b1030');
  ellipse(g, hx + 1, hy + 2, 2, 1, '#fff4e8');
  rect(g, hx - 2, hy - 5, 2, 3, O[1]); px(g, hx - 1, hy - 4, '#1b1030'); rect(g, hx + 1, hy - 5, 2, 3, O[2]); px(g, hx + 1, hy - 3, O[4]);
  if (pose.vorne) px(g, hx + 1, hy - 1, pose.blink ? O[1] : '#1b1030');
  outline(cv, .6); return cv;
}
export const FUCHS_ANIMS = {
  stehen: (t) => ({ a: 'stehen', f: 0, blink: (t % 3.7) < .15 }),
  gehen: (t) => ({ a: 'gehen', f: Math.floor(t * 8) % 2 }),
  sitzen: (t) => ({ a: 'sitzen', f: 0, blink: (t % 3.1) < .15 }),
  liegen: (t) => ({ a: 'liegen', f: 0, blink: (t % 5) < 4 }),
  schlafen: (t) => ({ a: 'liegen', f: 0, blink: true }),
  schnueffeln: (t) => ({ a: Math.floor(t * 2) % 3 ? 'schnueffeln' : 'stehen', f: 0 }),
};

export function rehBild(pose, look) {
  const cv = canvas(32, 34), g = cv.g;
  const kitz = look?.kitz;
  const s = kitz ? 0.7 : 1;
  const B = kitz ? ['#5a2e16', '#8a4a22', '#b86e34', '#d8955a', '#f2c890'] : ['#4a2a18', '#7a4626', '#a8683a', '#c98e58', '#ecc89a'];
  const bx = 15, by = 31;
  const f = pose.f;
  const leg = (x, off) => { rect(g, x, by - 10 * s + off, 2, 10 * s - off, B[1]); px(g, x, by - 1, '#2a1a10'); };
  leg(bx - 6 * s + (f ? 1 : 0), 0); leg(bx - 4 * s - (f ? 1 : 0), 1); leg(bx + 4 * s + (f ? 1 : 0), 0); leg(bx + 6 * s - (f ? 1 : 0), 1);
  ellipse(g, bx, by - 13 * s, 9 * s, 4.5 * s, B[2]); ellipse(g, bx - 1, by - 14 * s, 7 * s, 2.5 * s, B[3]); ellipse(g, bx + 1, by - 11 * s, 6 * s, 1.5 * s, B[4]);
  ellipse(g, bx - 9 * s, by - 15 * s, 1.5, 2, '#fff8f0');
  if (kitz) for (const [dx, dy] of [[-4, -15], [0, -16], [3, -14], [-2, -13], [5, -16]]) px(g, bx + dx, by + dy * s, '#fff4e0');
  const grasen = pose.a === 'grasen';
  const nx = bx + 7 * s, ny = by - (grasen ? 9 : 20) * s;
  line(g, bx + 6 * s, by - 15 * s, nx, ny, B[2]); line(g, bx + 7 * s, by - 15 * s, nx + 1, ny, B[2]); line(g, bx + 5 * s, by - 14 * s, nx - 1, ny + 1, B[2]);
  ellipse(g, nx + 2, ny - 1, 3 * s + 1, 2.4 * s + .6, B[2]); ellipse(g, nx + 4 * s + 1, ny, 2, 1.4, B[3]); px(g, nx + 5 * s + 2, ny, '#1b1030');
  rect(g, nx - 1, ny - 5 * s - 1, 2, 3, B[1]); rect(g, nx + 1, ny - 5 * s, 2, 3, B[3]);
  if (pose.vorne) px(g, nx + 2, ny - 1, '#1b1030');
  outline(cv, .6); return cv;
}
export const REH_ANIMS = {
  stehen: (t) => ({ a: 'stehen', f: 0 }),
  gehen: (t) => ({ a: 'gehen', f: Math.floor(t * 6) % 2 }),
  grasen: (t) => ({ a: (t % 5) < 3.8 ? 'grasen' : 'stehen', f: 0 }),
};

export function drohneBild(pose) {
  const cv = canvas(22, 22), g = cv.g;
  const bx = 11, by = 13;
  // Rotoren
  const rot = pose.f % 2;
  rect(g, bx - 9, by - 7, 6, 1, rot ? 'rgba(220,240,255,.85)' : 'rgba(220,240,255,.5)');
  rect(g, bx + 3, by - 7, 6, 1, rot ? 'rgba(220,240,255,.5)' : 'rgba(220,240,255,.85)');
  rect(g, bx - 6, by - 6, 1, 2, F.stein[1]); rect(g, bx + 5, by - 6, 1, 2, F.stein[1]);
  // Körper: runde Kapsel, oben bemoost
  blob(g, bx, by, 6, 5, F.weiss, {});
  blob(g, bx, by - 3, 6, 2.6, F.moos, { rough: .35 });
  px(g, bx - 1, by - 7, F.laub[3]); px(g, bx, by - 8, F.laub[3]); px(g, bx + 1, by - 9, F.laub[4]); px(g, bx + 2, by - 9, F.laub[3]);
  // Auge / Visier
  const eye = pose.a === 'laden' ? '#2a6a6a' : pose.a === 'scannen' ? '#ffffff' : '#7ff7e6';
  if (pose.vorne) { rect(g, bx, by, 4, 2, F.solar[0]); px(g, bx + 1 + (pose.blink ? 0 : 1), by, eye); px(g, bx + 1 + (pose.blink ? 0 : 1), by + 1, eye); }
  else rect(g, bx - 3, by + 1, 6, 1, F.solar[1]);
  // kleine Greifer
  px(g, bx - 3, by + 5, F.stein[2]); px(g, bx + 3, by + 5, F.stein[2]);
  if (pose.a === 'giessen') { px(g, bx - 1, by + 6, F.tuerkis[2]); px(g, bx, by + 6, F.tuerkis[2]); }
  outline(cv, .55);
  return cv;
}
export const DROHNE_ANIMS = {
  stehen: (t) => ({ a: 'schweben', f: Math.floor(t * 12) % 2, blink: (t % 3.3) < .2 }),
  gehen: (t) => ({ a: 'schweben', f: Math.floor(t * 12) % 2 }),
  schweben: (t) => ({ a: 'schweben', f: Math.floor(t * 12) % 2, blink: (t % 3.3) < .2 }),
  scannen: (t) => ({ a: 'scannen', f: Math.floor(t * 12) % 2 }),
  giessen: (t) => ({ a: 'giessen', f: Math.floor(t * 12) % 2 }),
  laden: (t) => ({ a: 'laden', f: 0, blink: true }),
  vorlesen: (t) => ({ a: 'schweben', f: Math.floor(t * 12) % 2, blink: (t % 2) < .2 }),
};

export function hasenBild(pose) {
  const cv = canvas(14, 12), g = cv.g;
  const C = ['#4a3a30', '#7a6250', '#a68a70', '#cdb59a', '#f2e6d6'];
  const bx = 7, by = 10;
  const hop = pose.a === 'gehen' && pose.f ? 2 : 0;
  ellipse(g, bx - 1, by - 3 - hop, 3.5, 2.5, C[2]); ellipse(g, bx - 4, by - 3 - hop, 1.3, 1.3, '#fff');
  ellipse(g, bx + 2, by - 5 - hop, 2, 1.8, C[3]); rect(g, bx + 1, by - 10 - hop, 1, 4, C[2]); rect(g, bx + 2, by - 9 - hop, 1, 3, C[3]);
  px(g, bx + 3, by - 5 - hop, '#1b1030');
  outline(cv, .6); return cv;
}
export const HASE_ANIMS = { stehen: (t) => ({ a: 'stehen', f: 0 }), gehen: (t) => ({ a: 'gehen', f: Math.floor(t * 5) % 2 }), sitzen: (t) => ({ a: 'stehen', f: 0 }) };


// ---------- Eichhörnchen ----------
export function hoernchenBild(pose) {
  const cv = canvas(18, 16), g = cv.g;
  const C = ['#4a1e10', '#7a3418', '#b85626', '#e0843e', '#ffd0a0'];
  const bx = 8, by = 14, hop = pose.a === 'gehen' && pose.f ? 2 : 0;
  // Schwanz (buschig, nach oben gebogen)
  for (let i = 0; i < 8; i++) ellipse(g, bx - 4 - Math.sin(i / 3) * 2, by - 3 - i * 1.2 - hop, 2.4 - i * .1, 1.8, C[i > 5 ? 3 : 2]);
  ellipse(g, bx, by - 4 - hop, 3, 3, C[2]); ellipse(g, bx + 1, by - 3 - hop, 1.6, 2, '#fff0dc');
  ellipse(g, bx + 2, by - 8 - hop, 2.4, 2.2, C[2]); px(g, bx + 4, by - 8 - hop, '#1b1030');
  px(g, bx + 1, by - 11 - hop, C[1]); px(g, bx + 1, by - 12 - hop, C[1]);
  if (pose.vorne) px(g, bx + 3, by - 9 - hop, '#1b1030');
  if (pose.a === 'fressen') { ellipse(g, bx + 3, by - 5, 1.5, 1.3, F.holz[2]); px(g, bx + 3, by - 6, F.holz[3]); }
  rect(g, bx - 1, by - 1, 2, 1, C[1]); rect(g, bx + 2, by - 1, 2, 1, C[1]);
  outline(cv, .6); return cv;
}
export const HOERNCHEN_ANIMS = {
  stehen: (t) => ({ a: 'stehen', f: 0 }), gehen: (t) => ({ a: 'gehen', f: Math.floor(t * 8) % 2 }),
  fressen: (t) => ({ a: 'fressen', f: 0 }), schnueffeln: (t) => ({ a: Math.floor(t * 3) % 2 ? 'fressen' : 'stehen', f: 0 }),
};

// ---------- Wildschwein (Bache und Frischlinge) ----------
export function schweinBild(pose, look) {
  const klein = look?.frischling;
  const cv = canvas(34, 24), g = cv.g;
  const s = klein ? 0.55 : 1;
  const C = klein ? ['#3a2414', '#6a4426', '#9a6a3e', '#c4955e', '#ead0a0'] : ['#1e1612', '#3a2c24', '#5a463a', '#7a6454', '#a08a78'];
  const bx = 15, by = 22, f = pose.f;
  const wuehlen = pose.a === 'wuehlen';
  const leg = (x, o) => rect(g, x, by - 5 * s - 1 + o, 2, 5 * s + 1 - o, C[0]);
  leg(bx - 6 * s + (f ? 1 : 0), 0); leg(bx - 4 * s - (f ? 1 : 0), 1); leg(bx + 4 * s + (f ? 1 : 0), 0); leg(bx + 6 * s - (f ? 1 : 0), 1);
  ellipse(g, bx, by - 9 * s, 10 * s, 5.5 * s, C[2]);
  ellipse(g, bx - 1, by - 11 * s, 8 * s, 3 * s, C[3]);
  if (!klein) for (let i = -8; i <= 6; i += 2) px(g, bx + i, by - 15 + Math.abs(i) * .15, C[1]); // Borsten
  if (klein) for (let i = 0; i < 3; i++) line(g, bx - 7 * s, by - 10 * s + i * 2, bx + 6 * s, by - 10 * s + i * 2, i % 2 ? '#e8cfa0' : C[1]);
  const hx = bx + 9 * s, hy = by - (wuehlen ? 5 : 9) * s;
  ellipse(g, hx, hy, 4.5 * s + 1, 3.6 * s + .5, C[2]);
  rect(g, hx + 3 * s, hy - 1 + (wuehlen ? 1 : 0), 4 * s + 1, 3 * s, C[3]); rect(g, hx + 7 * s, hy - 1 + (wuehlen ? 1 : 0), 1, 3 * s, '#e8a0a0');
  rect(g, hx - 2, hy - 4 * s - 2, 2, 3, C[1]);
  if (!klein) px(g, hx + 4, hy + 2, '#f2ead8');
  if (pose.vorne) px(g, hx + 1, hy - 1, '#1b1030');
  rect(g, bx - 10 * s, by - 11 * s, 2, 1, C[1]); px(g, bx - 11 * s, by - 10 * s, C[1]);
  if (wuehlen) for (let i = 0; i < 3; i++) px(g, hx + 8 * s - i * 2, by - 1, F.erde[2 + (f + i) % 2]);
  outline(cv, .6); return cv;
}
export const SCHWEIN_ANIMS = {
  stehen: (t) => ({ a: 'stehen', f: 0 }), gehen: (t) => ({ a: 'gehen', f: Math.floor(t * 7) % 2 }),
  wuehlen: (t) => ({ a: 'wuehlen', f: Math.floor(t * 4) % 2 }), schnueffeln: (t) => ({ a: 'wuehlen', f: Math.floor(t * 4) % 2 }),
  liegen: (t) => ({ a: 'wuehlen', f: 0 }),
};

// ---------- Eule ----------
export function euleBild(pose) {
  const cv = canvas(20, 20), g = cv.g;
  const C = ['#3a2a1e', '#6a5038', '#9a7a54', '#c8a878', '#f0dcb0'];
  const bx = 10, by = 18;
  if (pose.a === 'fliegen') {
    ellipse(g, bx, by - 8, 3.5, 4, C[2]);
    const up = pose.f ? -3 : 2;
    line(g, bx - 3, by - 9, bx - 9, by - 9 + up, C[2]); line(g, bx - 3, by - 8, bx - 9, by - 8 + up, C[1]);
    line(g, bx + 3, by - 9, bx + 9, by - 9 + up, C[2]); line(g, bx + 3, by - 8, bx + 9, by - 8 + up, C[1]);
    ellipse(g, bx, by - 12, 3, 2.6, C[2]);
  } else {
    ellipse(g, bx, by - 6, 5, 6, C[2]);
    for (let y = by - 9; y < by - 1; y += 2) { px(g, bx - 2, y, C[4]); px(g, bx + 1, y + 1, C[4]); }
    ellipse(g, bx, by - 13, 4.5, 4, C[2]);
    px(g, bx - 4, by - 17, C[1]); px(g, bx + 4, by - 17, C[1]); px(g, bx - 3, by - 16, C[2]); px(g, bx + 3, by - 16, C[2]);
    if (pose.vorne) {
      ellipse(g, bx - 2, by - 13, 1.8, 1.8, C[4]); ellipse(g, bx + 2, by - 13, 1.8, 1.8, C[4]);
      const auge = pose.blink ? C[1] : '#ffcc22';
      px(g, bx - 2, by - 13, auge); px(g, bx + 2, by - 13, auge);
      px(g, bx, by - 11, '#e8b040');
    }
    rect(g, bx - 2, by - 1, 1, 1, '#e8b040'); rect(g, bx + 1, by - 1, 1, 1, '#e8b040');
  }
  outline(cv, .6); return cv;
}
export const EULE_ANIMS = {
  stehen: (t) => ({ a: 'sitzen', blink: (t % 5) < .3 }), sitzen: (t) => ({ a: 'sitzen', blink: (t % 5) < .3 }),
  gehen: (t) => ({ a: 'fliegen', f: Math.floor(t * 5) % 2 }), fliegen: (t) => ({ a: 'fliegen', f: Math.floor(t * 5) % 2 }),
  schlafen: (t) => ({ a: 'sitzen', blink: true }),
};

// ---------- Graureiher ----------
export function reiherBild(pose) {
  const cv = canvas(26, 36), g = cv.g;
  const C = ['#3a4050', '#6a7486', '#9aa4b4', '#c8d0da', '#f0f4f8'];
  const bx = 12, by = 34, f = pose.f;
  line(g, bx - 1 + (f ? 1 : 0), by - 12, bx - 1 + (f ? 2 : 0), by, '#a89060'); line(g, bx + 1, by - 12, bx + 1 - (f ? 1 : 0), by, '#8a7450');
  ellipse(g, bx, by - 15, 6, 3.6, C[2]); ellipse(g, bx - 2, by - 16, 4, 2, C[1]); line(g, bx - 6, by - 14, bx - 9, by - 12, C[1]);
  const fischen = pose.a === 'fischen';
  const nx = bx + (fischen ? 8 : 4), ny = by - (fischen ? 10 : 24);
  line(g, bx + 3, by - 17, bx + 5, by - 20, C[3]); line(g, bx + 5, by - 20, nx - 1, ny + 2, C[3]); line(g, bx + 4, by - 17, nx, ny + 2, C[4]);
  ellipse(g, nx, ny, 2.4, 1.8, C[4]); line(g, nx - 2, ny - 1, nx - 5, ny + 1, '#1b1030');
  line(g, nx + 2, ny, nx + 7, ny + (fischen ? 3 : 1), '#e8b040');
  if (pose.vorne) px(g, nx + 1, ny - 1, '#1b1030');
  outline(cv, .6); return cv;
}
export const REIHER_ANIMS = {
  stehen: (t) => ({ a: 'stehen', f: 0 }), gehen: (t) => ({ a: 'gehen', f: Math.floor(t * 3) % 2 }),
  fischen: (t) => ({ a: (t % 6) < 1.2 ? 'fischen' : 'stehen', f: 0 }),
};

// ---------- Biber ----------
export function biberBild(pose) {
  const cv = canvas(26, 16), g = cv.g;
  const C = ['#2e1a0e', '#5a3418', '#8a5428', '#b47a40', '#dcae70'];
  const bx = 12, by = 13;
  if (pose.a === 'schwimmen') {
    ellipse(g, bx, by - 1, 6, 2, C[2]); ellipse(g, bx + 6, by - 2, 2.6, 2, C[2]); px(g, bx + 7, by - 3, '#1b1030');
    line(g, bx - 9, by + 1, bx + 9, by + 1, '#a5e6f4'); line(g, bx - 11 + pose.f, by + 2, bx - 6 + pose.f, by + 2, '#a5e6f4');
    outline(cv, .5); return cv;
  }
  ellipse(g, bx - 9, by - 1, 4, 1.6, '#2a2030'); for (let i = -11; i < -7; i += 2) px(g, bx + i, by - 1, '#4a4058');
  ellipse(g, bx, by - 4, 7, 4, C[2]); ellipse(g, bx - 1, by - 6, 5, 2, C[3]);
  ellipse(g, bx + 7, by - 5, 3, 2.6, C[2]); px(g, bx + 9, by - 6, '#1b1030'); rect(g, bx + 9, by - 3, 1, 2, '#fff4d0');
  rect(g, bx - 4, by - 1, 2, 1, C[0]); rect(g, bx + 3, by - 1, 2, 1, C[0]);
  if (pose.a === 'nagen') { rect(g, bx + 9, by - 6 + pose.f, 5, 2, F.rinde[2]); px(g, bx + 10, by - 2, F.holzHell[4]); }
  outline(cv, .6); return cv;
}
export const BIBER_ANIMS = {
  stehen: (t) => ({ a: 'stehen', f: 0 }), gehen: (t) => ({ a: 'stehen', f: 0 }),
  nagen: (t) => ({ a: 'nagen', f: Math.floor(t * 6) % 2 }), schwimmen: (t) => ({ a: 'schwimmen', f: Math.floor(t * 4) % 3 }),
};

// ---------- Rückeroboter Bruno ----------
export function brunoBild(pose, traegt) {
  const cv = canvas(40, 36), g = cv.g;
  const bx = 18, by = 34, f = pose.f;
  const M = ['#2a2a38', '#45465a', '#6a6f86', '#9aa2b8', '#d0d8e4'];
  const H = F.holzHell;
  // Beine (4, mit Gelenk)
  const bein = (x, ph, dunkel) => {
    const k = Math.sin(ph) * 2;
    line(g, x, by - 13, x + 2 + k, by - 7, dunkel ? M[1] : M[2]); line(g, x + 2 + k, by - 7, x + k, by - 1, dunkel ? M[1] : M[2]);
    rect(g, x + k - 1, by - 1, 3, 1, M[0]); px(g, x + 2 + k, by - 7, '#7ff7e6');
  };
  const ph = pose.a === 'gehen' ? f * Math.PI / 2 : 0;
  bein(bx - 8, ph + Math.PI, true); bein(bx + 6, ph, true);
  // Rumpf: Holzverkleidung auf Metall
  rect(g, bx - 11, by - 20, 22, 8, H[2]); rect(g, bx - 11, by - 20, 22, 1, H[4]); rect(g, bx - 11, by - 13, 22, 1, H[0]);
  for (let x = bx - 9; x < bx + 10; x += 4) rect(g, x, by - 19, 1, 6, H[1]);
  rect(g, bx + 8, by - 20, 3, 8, H[1]);
  blob(g, bx - 3, by - 21, 7, 2, F.moos, { rough: .4 });
  bein(bx - 10, ph, false); bein(bx + 8, ph + Math.PI, false);
  // Ladegestell
  line(g, bx - 10, by - 21, bx - 10, by - 25, M[2]); line(g, bx + 6, by - 21, bx + 6, by - 25, M[2]);
  if (traegt === 'holz') for (let i = 0; i < 3; i++) { rect(g, bx - 12, by - 24 - i * 3, 20, 3, F.rinde[2 + (i % 2)]); ellipse(g, bx + 8, by - 23 - i * 3, 1.5, 1.5, H[3]); }
  // Kopf mit Sensor
  rect(g, bx + 10, by - 24, 7, 6, M[2]); rect(g, bx + 10, by - 24, 7, 1, M[3]);
  if (pose.vorne) { rect(g, bx + 13, by - 22, 3, 2, M[0]); px(g, bx + 14, by - 22, pose.blink ? '#2a6a6a' : '#7ff7e6'); px(g, bx + 15, by - 22, '#7ff7e6'); }
  line(g, bx + 12, by - 24, bx + 11, by - 28, M[1]); px(g, bx + 11, by - 29, F.laub[3]);
  outline(cv, .55); return cv;
}
export const BRUNO_ANIMS = {
  stehen: (t) => ({ a: 'stehen', f: 0, blink: (t % 4) < .2 }), gehen: (t) => ({ a: 'gehen', f: Math.floor(t * 6) % 4 }),
  laden: (t) => ({ a: 'stehen', f: 0, blink: true }), abladen: (t) => ({ a: 'stehen', f: 0 }),
  saegen: (t) => ({ a: 'gehen', f: Math.floor(t * 10) % 2 * 2 }), scannen: (t) => ({ a: 'stehen', f: 0, blink: (t % .6) < .3 }),
};
