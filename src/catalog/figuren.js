// Figuren-Baukasten. Menschen werden aus Teilen zusammengesetzt (wie bei Habbo):
// Körperform, Haut, Frisur, Bart, Oberteil, Hose, Kopfbedeckung, Extras.
// Tiere und Maschinen sind eigene "Arten" mit eigenen Zeichenfunktionen.
//
// Jede Art liefert: pose(anim, sekunden) -> Pose (diskret, für den Bild-Cache)
// und zeichne(look, pose, vorne) -> Pixelbild nach rechts schauend.

import { canvas, px, rect, line, ellipse, blob, shade, ramp, outline, flipped, sprite, mix } from '../engine/pixel.js';
import { P as F, HAUT, STOFF, HAAR } from './farben.js';

const W = 30, H = 42, AX = 15, AY = 39; // Leinwand der Menschen, Anker = Fußpunkt

const KOERPER = {
  normal: { bein: 8, rumpf: 9, breit: 8, kopfB: 8, kopfH: 8 },
  kraeftig: { bein: 8, rumpf: 10, breit: 10, kopfB: 9, kopfH: 8 },
  schmal: { bein: 9, rumpf: 9, breit: 7, kopfB: 8, kopfH: 8 },
  klein: { bein: 6, rumpf: 8, breit: 8, kopfB: 8, kopfH: 8 },
  kind: { bein: 5, rumpf: 6, breit: 7, kopfB: 8, kopfH: 7 },
};

export const BAUKASTEN = {
  koerper: Object.keys(KOERPER),
  haut: Object.keys(HAUT),
  frisuren: ['kurz', 'wuschel', 'lang', 'zopf', 'dutt', 'locken', 'glatze', 'zoepfe'],
  baerte: ['keiner', 'stoppel', 'kurz', 'voll', 'schnurr'],
  oberteile: ['hemd', 'kariert', 'pullover', 'jacke', 'weste', 'kleid', 'mantel'],
  hosen: ['hose', 'latzhose', 'rock', 'shorts'],
  kopf: ['keine', 'muetze', 'strohhut', 'kapuze', 'stirnband', 'filzhut'],
  extras: ['brille', 'schal', 'rucksack', 'ohrring', 'sommersprossen', 'tasche'],
  stoffe: Object.keys(STOFF),
  haarfarben: Object.keys(HAAR),
};

const stoff = (n) => ramp(STOFF[n] || n || '#888888');
const haar = (n) => ramp(HAAR[n] || n || '#5a3a22');

// ---------------- Posen der Menschen ----------------
// Eine Pose: { beine, armL, armR, bob, blink, werkzeug, key }
function P(o) {
  const p = { beine: 'steh', armL: 'unten', armR: 'unten', bob: 0, blink: false, werkzeug: null, mund: false, ...o };
  p.key = [p.beine, p.armL, p.armR, p.bob, p.blink ? 1 : 0, p.werkzeug || '', p.mund ? 1 : 0].join('.');
  return p;
}
const blinkAt = (t) => (t % 4.3) < 0.14;
export const MENSCH_ANIMS = {
  stehen: (t) => P({ blink: blinkAt(t), bob: (t % 3) < 1.5 ? 0 : 0 }),
  gehen: (t) => {
    const f = Math.floor(t * 7) % 4;
    return P({ beine: ['a', 'steh', 'b', 'steh'][f], armL: ['vor', 'unten', 'zurueck', 'unten'][f], armR: ['zurueck', 'unten', 'vor', 'unten'][f], bob: f % 2 ? 1 : 0 });
  },
  hacken: (t) => {
    const k = (t % 1.3) / 1.3;
    if (k < 0.45) return P({ armL: 'oben', armR: 'oben', werkzeug: 'axt-oben' });
    if (k < 0.62) return P({ armL: 'vorn', armR: 'vorn', werkzeug: 'axt-vorn', bob: 1 });
    return P({ armL: 'vorn', armR: 'vorn', werkzeug: 'axt-vorn', blink: true });
  },
  spalten: (t) => MENSCH_ANIMS.hacken(t),
  trinken: (t) => P({ armR: (t % 3) < 2 ? 'mund' : 'vorn', werkzeug: 'becher', blink: (t % 3) < 2 }),
  strecken: (t) => P({ armL: 'oben', armR: 'oben', blink: true, bob: Math.floor(t * 2) % 2 }),
  sitzen: (t) => P({ beine: 'sitz', armL: 'knie', armR: 'knie', blink: blinkAt(t) }),
  essen: (t) => P({ beine: 'sitz', armL: 'knie', armR: (t % 2.4) < 0.8 ? 'mund' : 'knie', werkzeug: 'brot', mund: (t % 2.4) < 1.2 }),
  spielen: (t) => P({ beine: 'sitz', armL: 'mund', armR: 'mund', werkzeug: 'harmonika', blink: true, bob: Math.floor(t * 2.5) % 2 }),
  schnitzen: (t) => P({ beine: 'sitz', armL: 'schoss', armR: Math.floor(t * 3) % 2 ? 'schoss' : 'knie', werkzeug: 'schnitz' }),
  hocken: (t) => P({ beine: 'hocke', armL: 'tief', armR: Math.floor(t * 2) % 2 ? 'tief' : 'vorn', blink: blinkAt(t) }),
  pflanzen: (t) => P({ beine: 'hocke', armL: 'tief', armR: Math.floor(t * 2) % 2 ? 'tief' : 'vorn', werkzeug: 'schaufel' }),
  sammeln: (t) => P({ beine: 'hocke', armL: 'knie', armR: Math.floor(t * 1.5) % 2 ? 'tief' : 'vorn' }),
  beruehren: (t) => P({ armR: 'vorn', blink: true }),
  pruefen: (t) => P({ armR: Math.floor(t) % 2 ? 'vorn' : 'mund', armL: 'unten', blink: blinkAt(t) }),
  winken: (t) => P({ armR: Math.floor(t * 4) % 2 ? 'oben' : 'winken', mund: true }),
  geben: (t) => P({ armL: 'vorn', armR: 'vorn', mund: true }),
  reichen: (t) => P({ beine: 'sitz', armL: 'knie', armR: 'vorn', werkzeug: 'brot', mund: true }),
  reden: (t) => P({ armR: Math.floor(t * 1.6) % 3 === 0 ? 'vorn' : 'unten', mund: Math.floor(t * 5) % 2 === 0, blink: blinkAt(t) }),
  lachen: (t) => P({ armL: 'unten', armR: 'bauch', mund: true, blink: true, bob: Math.floor(t * 6) % 2 }),
  lesen: (t) => P({ beine: 'sitz', armL: 'schoss', armR: 'schoss', werkzeug: 'buch', blink: blinkAt(t) }),
  schlafen: (t) => P({ beine: 'sitz', armL: 'knie', armR: 'knie', blink: true, bob: Math.floor(t / 1.5) % 2 }),
};

// ---------------- Menschen zeichnen ----------------
function zeichneMensch(look, pose, vorne) {
  const cv = canvas(W, H);
  const g = cv.g;
  const K = KOERPER[look.koerper] || KOERPER.normal;
  const sk = HAUT[look.haut] || HAUT.hell;
  const top = look.oberteil || {}, hose = look.hose || {}, kopf = look.kopf || {};
  const T = stoff(top.farbe || 'rot'), T2 = stoff(top.farbe2 || 'schwarz');
  const Hs = stoff(hose.farbe || 'nacht');
  const Hr = haar(look.haar?.farbe || 'braun');
  const schuh = stoff(look.schuhe || 'braun');
  const extras = new Set((look.extras || []).map(e => e.split(':')[0]));
  const extraFarbe = (n, def) => { const e = (look.extras || []).find(x => x.startsWith(n + ':')); return stoff(e ? e.split(':')[1] : def); };

  const cx = AX;
  const sitz = pose.beine === 'sitz', hocke = pose.beine === 'hocke';
  const drop = sitz ? K.bein - 3 : hocke ? K.bein - 4 : 0;
  const bob = pose.bob;
  const footY = AY;
  const legTop = footY - K.bein + drop + bob;
  const torsoB = legTop; // untere Rumpfkante
  const torsoT = torsoB - K.rumpf;
  const headB = torsoT + 1;
  const headT = headB - K.kopfH;
  const tl = cx - Math.floor(K.breit / 2), tr = tl + K.breit - 1; // Rumpf x-Bereich
  const hl = cx - Math.floor(K.kopfB / 2), hr = hl + K.kopfB - 1;
  const lw = Math.max(2, Math.floor((K.breit - 1) / 2));

  // Ärmelfarbe
  const arm = top.stil === 'weste' ? T2 : T;

  // --- Rucksack hinten (vorne sieht man nur Riemen) ---
  if (extras.has('rucksack') && !vorne) {
    const R = extraFarbe('rucksack', 'gruen');
    rect(g, tl, torsoT + 1, K.breit, K.rumpf - 1, R[2]); rect(g, tl, torsoT + 1, K.breit, 1, R[3]); rect(g, tl + 1, torsoT + 4, K.breit - 2, 3, R[1]);
  }
  // --- lange Haare hinter dem Körper ---
  const stil = look.haar?.stil || 'kurz';
  if (vorne && (stil === 'lang')) rect(g, hl - 1, headT + 2, K.kopfB + 2, K.kopfH + 4, Hr[1]);

  // --- Beine ---
  const legsCol = (hose.stil === 'rock' || hose.stil === 'shorts' || top.stil === 'kleid') ? sk : Hs;
  const drawLeg = (x0, dx, lift, shade_) => {
    if (sitz) {
      // Oberschenkel nach vorn, Unterschenkel nach unten
      rect(g, x0, legTop, lw + 3, 3, legsCol[shade_ ? 1 : 2]);
      rect(g, x0 + 3, legTop + 2, lw, footY - legTop - 3, legsCol[shade_ ? 1 : 2]);
      rect(g, x0 + 3, footY - 1, lw + 1, 2, schuh[1]);
      return;
    }
    if (hocke) {
      rect(g, x0, legTop, lw, 2, legsCol[2]);
      rect(g, x0 + 2, legTop + 1, lw, footY - legTop - 1, legsCol[shade_ ? 1 : 2]);
      rect(g, x0 + 2, footY - 1, lw + 1, 2, schuh[1]);
      return;
    }
    const y1 = footY - 2 - lift;
    rect(g, x0 + dx, legTop, lw, y1 - legTop, legsCol[shade_ ? 1 : 2]);
    if (!shade_) rect(g, x0 + dx, legTop, 1, y1 - legTop, legsCol[3]);
    rect(g, x0 + dx, y1, lw + 1, 2, schuh[shade_ ? 0 : 1]);
    px(g, x0 + dx + lw, y1, schuh[2]);
  };
  const L0 = cx - lw, R0 = cx;
  const bl = pose.beine;
  drawLeg(R0, bl === 'a' ? -1 : bl === 'b' ? 1 : 0, bl === 'b' ? 1 : 0, true);
  drawLeg(L0, bl === 'a' ? 1 : bl === 'b' ? -1 : 0, bl === 'a' ? 1 : 0, false);
  // Shorts/Rock oben am Bein
  if (hose.stil === 'shorts') rect(g, L0 - (sitz ? 0 : 0), legTop, lw * 2 + 1 + (sitz ? 3 : 0), 3, Hs[2]);

  // --- hinterer Arm (links im Bild) ---
  const armLen = K.rumpf - 1;
  const drawArm = (side, st) => {
    const x = side < 0 ? tl - 2 : tr + 1;
    const y = torsoT + 1;
    const C = side < 0 ? arm[1] : arm[2];
    const hand = (hx, hy) => rect(g, hx, hy, 2, 2, side < 0 ? sk[1] : sk[2]);
    switch (st) {
      case 'oben': rect(g, x, headT - 4, 2, y - headT + 5, C); hand(x, headT - 6); break;
      case 'winken': rect(g, x, headT - 3, 2, y - headT + 4, C); hand(x + side, headT - 5); break;
      case 'vorn': rect(g, x, y, 2, 4, C); rect(g, side < 0 ? x : x, y + 3, 5, 2, C); hand(x + 5, y + 3); break;
      case 'mund': rect(g, x, y, 2, 3, C); rect(g, x - (side < 0 ? -1 : 2), y + 1, 3, 2, C); hand(cx + 2, headB - 3); break;
      case 'knie': rect(g, x, y, 2, armLen - 1, C); hand(x + (side < 0 ? 1 : 0), y + armLen - 1); break;
      case 'schoss': rect(g, x, y, 2, 4, C); rect(g, x + (side < 0 ? 0 : -3), y + 4, 4, 2, C); hand(cx + (side < 0 ? -1 : 1), y + 5); break;
      case 'bauch': rect(g, x, y, 2, 4, C); hand(cx, torsoB - 4); break;
      case 'tief': rect(g, x, y, 2, 3, C); rect(g, x + 1, y + 3, 3, 2, C); hand(x + 4, y + 5); break;
      case 'vor': rect(g, x + 1, y, 2, armLen, C); hand(x + 1, y + armLen); break;
      case 'zurueck': rect(g, x - 1, y, 2, armLen, C); hand(x - 1, y + armLen); break;
      default: rect(g, x, y, 2, armLen, C); hand(x, y + armLen);
    }
  };
  drawArm(-1, pose.armL);

  // --- Rumpf ---
  const torso = (col, colD, colL) => {
    rect(g, tl, torsoT, K.breit, K.rumpf, col);
    rect(g, tr, torsoT, 1, K.rumpf, colD);
    rect(g, tl, torsoT, 1, K.rumpf, colL);
  };
  if (top.stil === 'kleid' || top.stil === 'mantel') {
    const len = top.stil === 'kleid' ? 5 : 6;
    torso(T[2], T[1], T[3]);
    for (let i = 0; i < len; i++) rect(g, tl - Math.floor(i / 2), torsoB + i, K.breit + Math.floor(i / 2) * 2, 1, i === len - 1 ? T[1] : T[2]);
    if (top.stil === 'mantel') { rect(g, cx + (vorne ? 1 : 0), torsoT + 1, 1, K.rumpf + len - 1, T[0]); }
  } else torso(T[2], T[1], T[3]);
  if (top.stil === 'kariert') {
    for (let y = torsoT; y < torsoB; y++) for (let x = tl; x <= tr; x++) {
      if ((x - tl) % 3 === 1 || (y - torsoT) % 3 === 1) px(g, x, y, ((x - tl) % 3 === 1 && (y - torsoT) % 3 === 1) ? T2[1] : x === tr ? T2[1] : T2[2]);
    }
  }
  if (top.stil === 'pullover') { rect(g, tl, torsoB - 1, K.breit, 1, T[1]); for (let x = tl; x <= tr; x += 2) px(g, x, torsoB - 1, T[3]); }
  if (top.stil === 'jacke' && vorne) { rect(g, cx, torsoT + 1, 2, K.rumpf - 1, T2[2]); px(g, cx + 2, torsoT + 3, T[4]); px(g, cx + 2, torsoT + 6, T[4]); }
  if (top.stil === 'weste') { rect(g, tl, torsoT, K.breit, K.rumpf, T[2]); if (vorne) rect(g, cx, torsoT + 1, 2, K.rumpf - 2, T2[2]); rect(g, tr, torsoT, 1, K.rumpf, T[1]); }
  if (top.stil === 'hemd' && vorne) { px(g, cx + 1, torsoT + 3, T[0]); px(g, cx + 1, torsoT + 5, T[0]); px(g, cx + 1, torsoT + 7, T[0]); }
  // Gürtel / Hosenbund
  if (!(top.stil === 'kleid' || top.stil === 'mantel')) {
    if (hose.stil === 'rock') { for (let i = 0; i < 4; i++) rect(g, tl - (i > 1 ? 1 : 0), torsoB - 1 + i, K.breit + (i > 1 ? 2 : 0), 1, Hs[i === 3 ? 1 : 2]); }
    else rect(g, tl, torsoB - 1, K.breit, 1, Hs[1]);
  }
  if (hose.stil === 'latzhose') {
    rect(g, tl + 1, torsoT + 4, K.breit - 2, K.rumpf - 4, Hs[2]);
    if (vorne) { rect(g, tl + 1, torsoT, 1, 4, Hs[2]); rect(g, tr - 1, torsoT, 1, 4, Hs[2]); px(g, tl + 1, torsoT + 4, F.gold[3]); px(g, tr - 1, torsoT + 4, F.gold[3]); }
    else { line(g, tl + 1, torsoT, tr - 1, torsoT + 4, Hs[1]); line(g, tr - 1, torsoT, tl + 1, torsoT + 4, Hs[1]); }
  }
  if (extras.has('rucksack') && vorne) { const R = extraFarbe('rucksack', 'gruen'); rect(g, tl + 1, torsoT, 1, 5, R[1]); rect(g, tr - 1, torsoT, 1, 5, R[1]); }
  if (extras.has('tasche')) { const R = extraFarbe('tasche', 'leder'); line(g, tl, torsoT, tr, torsoB - 2, R[1]); rect(g, tr - 1, torsoB - 3, 4, 4, R[2]); }

  // --- Kopf ---
  const skin = sk;
  rect(g, hl, headT, K.kopfB, K.kopfH, skin[2]);
  px(g, hl, headT, null);
  g.clearRect(hl, headT, 1, 1); g.clearRect(hr, headT, 1, 1); g.clearRect(hl, headB - 1, 1, 1); g.clearRect(hr, headB - 1, 1, 1);
  rect(g, hr, headT + 1, 1, K.kopfH - 2, skin[1]);
  rect(g, hl, headT + 1, 1, K.kopfH - 3, skin[3]);
  if (vorne) {
    const ey = headT + Math.round(K.kopfH * 0.5);
    const e1 = cx - 1, e2 = cx + 2;
    if (pose.blink) { px(g, e1, ey, skin[0]); px(g, e2, ey, skin[0]); }
    else { px(g, e1, ey, '#1b1030'); px(g, e2, ey, '#1b1030'); px(g, e1, ey - 1, skin[3]); }
    px(g, cx + 1, ey + 1, skin[1]); // Nase
    px(g, e1 - 1, ey + 1, '#ff9aa0'); px(g, e2 + 1, ey + 1, '#ff9aa0');
    if (pose.mund) px(g, cx + 1, ey + 3, '#7a2030');
    else px(g, cx + 1, ey + 2, skin[0]);
    // Ohr
    px(g, hl, ey, skin[1]);
    if (extras.has('sommersprossen')) { px(g, e1, ey + 2, skin[0]); px(g, e2 + 1, ey + 2, skin[0]); px(g, e1 + 1, ey + 2, skin[1]); }
    if (extras.has('brille')) { rect(g, e1 - 1, ey - 1, 3, 3, '#2a2a3a'); rect(g, e2 - 1, ey - 1, 3, 3, '#2a2a3a'); px(g, e1, ey, '#bfe8ff'); px(g, e2, ey, '#bfe8ff'); px(g, cx + 1, ey - 1, '#2a2a3a'); }
    // Bart
    const bart = look.bart || 'keiner';
    const B = Hr;
    if (bart === 'voll') { rect(g, hl + 1, ey + 1, K.kopfB - 1, headB - ey - 1, B[1]); rect(g, hl + 2, ey + 2, K.kopfB - 3, headB - ey, B[2]); px(g, cx + 1, ey + 2, pose.mund ? '#7a2030' : B[0]); rect(g, cx - 1, headB, 4, 2, B[2]); px(g, cx, headB + 1, B[3]); }
    if (bart === 'kurz') { rect(g, hl + 1, ey + 2, K.kopfB - 1, headB - ey - 2, B[2]); px(g, cx + 1, ey + 2, pose.mund ? '#7a2030' : B[1]); }
    if (bart === 'stoppel') for (let x = hl + 1; x < hr; x++) for (let y = ey + 2; y < headB; y++) if ((x + y) % 2) px(g, x, y, skin[1]);
    if (bart === 'schnurr') rect(g, cx - 1, ey + 2, 4, 1, B[1]);
  } else {
    if (extras.has('ohrring')) px(g, hl, headT + 5, F.gold[3]);
  }
  if (extras.has('ohrring') && vorne) px(g, hl, headT + 6, F.gold[3]);

  // --- Frisur ---
  const hairTop = () => { rect(g, hl, headT - 1, K.kopfB, 3, Hr[2]); rect(g, hl + 1, headT - 2, K.kopfB - 2, 1, Hr[2]); rect(g, hl + 1, headT - 2, 3, 1, Hr[3]); px(g, hl + 2, headT - 1, Hr[4]); };
  if (stil !== 'glatze') {
    if (vorne) {
      hairTop();
      if (stil === 'kurz' || stil === 'zopf' || stil === 'dutt' || stil === 'zoepfe') { rect(g, hl, headT + 2, 2, 3, Hr[1]); rect(g, hr - 1, headT + 2, 1, 1, Hr[2]); }
      if (stil === 'wuschel') { for (let x = hl - 1; x <= hr + 1; x += 2) px(g, x, headT - 2 - (x % 3 === 0 ? 1 : 0), Hr[2]); rect(g, hl - 1, headT, 2, 4, Hr[1]); rect(g, hr - 1, headT + 2, 2, 1, Hr[2]); }
      if (stil === 'lang') { rect(g, hl - 1, headT, 2, K.kopfH + 3, Hr[2]); rect(g, hr, headT + 1, 2, 3, Hr[1]); }
      if (stil === 'locken') { blob(g, cx, headT + 1, K.kopfB / 2 + 2, 4, Hr, {}); rect(g, hl - 2, headT + 2, 3, 6, Hr[1]); for (let y = headT + 2; y < headT + 8; y += 2) px(g, hl - 2, y, Hr[3]); }
      if (stil === 'dutt') { ellipse(g, cx - 1, headT - 3, 2.5, 2.2, Hr[2]); px(g, cx - 2, headT - 4, Hr[4]); }
      if (stil === 'zopf') { rect(g, hl - 1, headT + 3, 2, K.kopfH + 3, Hr[1]); for (let y = headT + 4; y < headB + 3; y += 2) px(g, hl - 1, y, Hr[3]); }
      if (stil === 'zoepfe') { rect(g, hl - 2, headT + 3, 2, 8, Hr[2]); rect(g, hr + 1, headT + 3, 2, 8, Hr[1]); px(g, hl - 2, headT + 10, STOFF.rot); px(g, hr + 1, headT + 10, STOFF.rot); }
    } else {
      rect(g, hl, headT - 1, K.kopfB, K.kopfH - 1, Hr[2]); rect(g, hl + 1, headT - 2, K.kopfB - 2, 1, Hr[2]);
      rect(g, hr - 1, headT, 2, K.kopfH - 2, Hr[1]); rect(g, hl + 1, headT - 1, 3, 1, Hr[3]);
      if (stil === 'lang' || stil === 'zopf') rect(g, hl, headB - 2, K.kopfB, stil === 'lang' ? 6 : 2, Hr[2]);
      if (stil === 'zopf') { rect(g, cx - 1, headB, 2, 7, Hr[1]); for (let y = headB + 1; y < headB + 7; y += 2) px(g, cx - 1, y, Hr[3]); }
      if (stil === 'zoepfe') { rect(g, hl - 1, headT + 3, 2, 8, Hr[2]); rect(g, hr, headT + 3, 2, 8, Hr[1]); }
      if (stil === 'dutt') ellipse(g, cx, headT - 2, 2.5, 2.2, Hr[2]);
      if (stil === 'locken') blob(g, cx, headT + 2, K.kopfB / 2 + 2, 5, Hr, {});
      if (stil === 'wuschel') for (let x = hl - 1; x <= hr + 1; x += 2) px(g, x, headT - 2, Hr[2]);
    }
  } else if (vorne) { rect(g, hl, headT + 2, 1, 3, Hr[1]); }

  // --- Kopfbedeckung ---
  const KC = stoff(kopf.farbe || 'rot');
  switch (kopf.stil) {
    case 'muetze': rect(g, hl - 1, headT - 3, K.kopfB + 2, 4, KC[2]); rect(g, hl - 1, headT, K.kopfB + 2, 1, KC[1]); for (let x = hl; x < hr + 1; x += 2) px(g, x, headT - 2, KC[3]); ellipse(g, cx, headT - 4, 1.8, 1.5, KC[4]); break;
    case 'strohhut': rect(g, hl - 3, headT, K.kopfB + 6, 1, F.gold[3]); rect(g, hl - 2, headT + 1, K.kopfB + 4, 1, F.gold[2]); rect(g, hl + 1, headT - 3, K.kopfB - 2, 3, F.gold[3]); rect(g, hl + 1, headT - 1, K.kopfB - 2, 1, KC[2]); break;
    case 'filzhut': rect(g, hl - 2, headT, K.kopfB + 4, 1, KC[1]); rect(g, hl, headT - 3, K.kopfB, 3, KC[2]); rect(g, hl, headT - 1, K.kopfB, 1, KC[0]); px(g, hr, headT - 3, F.laub[3]); px(g, hr + 1, headT - 4, F.laub[2]); break;
    case 'kapuze': rect(g, hl - 1, headT - 2, K.kopfB + 2, 3, KC[2]); rect(g, hl - 1, headT, 2, K.kopfH, KC[1]); if (!vorne) rect(g, hl - 1, headT - 2, K.kopfB + 2, K.kopfH + 1, KC[2]); else rect(g, hr, headT, 2, K.kopfH - 1, KC[1]); break;
    case 'stirnband': rect(g, hl, headT + 1, K.kopfB, 1, KC[2]); if (!vorne) { px(g, hl - 1, headT + 2, KC[2]); px(g, hl - 2, headT + 3, KC[1]); } break;
  }
  if (extras.has('schal')) { const S = extraFarbe('schal', 'gelb'); rect(g, tl, torsoT, K.breit, 2, S[2]); rect(g, tl, torsoT + 1, K.breit, 1, S[1]); if (vorne) rect(g, tl + 1, torsoT + 2, 2, 4, S[2]); }

  // --- vorderer Arm + Werkzeug ---
  const handR = drawArmFront(g, pose, tr, torsoT, armLen, headT, headB, cx, arm, sk);
  zeichneWerkzeug(g, pose, { tr, tl, torsoT, torsoB, headT, headB, cx, footY, handR });

  outline(cv, 0.6);
  return cv;
}

function drawArmFront(g, pose, tr, torsoT, armLen, headT, headB, cx, arm, sk) {
  const x = tr + 1, y = torsoT + 1;
  const C = arm[2];
  const hand = (hx, hy) => { rect(g, hx, hy, 2, 2, sk[2]); return [hx, hy]; };
  switch (pose.armR) {
    case 'oben': rect(g, x, headT - 4, 2, y - headT + 5, C); return hand(x, headT - 6);
    case 'winken': rect(g, x + 1, headT - 3, 2, y - headT + 4, C); return hand(x + 2, headT - 5);
    case 'vorn': rect(g, x, y, 2, 4, C); rect(g, x, y + 3, 5, 2, C); return hand(x + 5, y + 3);
    case 'mund': rect(g, x, y, 2, 3, C); rect(g, x - 2, y + 1, 3, 2, C); return hand(cx + 2, headB - 3);
    case 'knie': rect(g, x, y, 2, armLen - 1, C); return hand(x, y + armLen - 1);
    case 'schoss': rect(g, x, y, 2, 4, C); rect(g, x - 3, y + 4, 4, 2, C); return hand(cx + 1, y + 5);
    case 'bauch': rect(g, x, y, 2, 3, C); rect(g, x - 3, y + 3, 4, 2, C); return hand(cx - 1, y + 4);
    case 'tief': rect(g, x, y, 2, 3, C); rect(g, x + 1, y + 3, 3, 2, C); return hand(x + 4, y + 5);
    case 'vor': rect(g, x + 1, y, 2, armLen, C); return hand(x + 1, y + armLen);
    case 'zurueck': rect(g, x - 1, y, 2, armLen, C); return hand(x - 1, y + armLen);
    default: rect(g, x, y, 2, armLen, C); return hand(x, y + armLen);
  }
}

function zeichneWerkzeug(g, pose, k) {
  const [hx, hy] = k.handR;
  switch (pose.werkzeug) {
    case 'axt-oben': {
      line(g, hx, hy + 1, hx - 6, hy - 4, F.holz[3]); line(g, hx + 1, hy + 1, hx - 5, hy - 4, F.holz[1]);
      rect(g, hx - 9, hy - 7, 4, 4, F.stein[3]); px(g, hx - 9, hy - 7, F.stein[4]); rect(g, hx - 9, hy - 4, 4, 1, F.stein[1]);
      break;
    }
    case 'axt-vorn': {
      line(g, hx, hy, hx + 6, hy + 4, F.holz[3]); line(g, hx, hy + 1, hx + 6, hy + 5, F.holz[1]);
      rect(g, hx + 5, hy + 3, 3, 5, F.stein[3]); px(g, hx + 7, hy + 7, F.stein[4]); rect(g, hx + 5, hy + 7, 3, 1, F.stein[1]);
      break;
    }
    case 'becher': rect(g, hx, hy - 3, 3, 3, F.tuerkis[2]); px(g, hx + 1, hy - 3, F.wasser[4]); break;
    case 'brot': rect(g, hx - 1, hy - 2, 4, 3, F.holzHell[3]); px(g, hx, hy - 2, F.holzHell[4]); break;
    case 'harmonika': rect(g, hx - 3, hy - 1, 6, 2, F.stein[4]); px(g, hx - 2, hy, '#1b1030'); px(g, hx, hy, '#1b1030'); break;
    case 'schnitz': rect(g, hx - 1, hy - 3, 2, 3, F.holzHell[3]); px(g, hx + 2, hy - 1, F.stein[4]); break;
    case 'schaufel': line(g, hx, hy, hx + 3, hy + 5, F.holz[2]); rect(g, hx + 2, hy + 5, 3, 2, F.stein[3]); break;
    case 'buch': rect(g, hx - 4, hy - 2, 7, 3, F.dach[2]); rect(g, hx - 1, hy - 2, 1, 3, F.weiss[3]); break;
  }
}

// ---------------- getragene Dinge ----------------
export function zeichneTraglast(g, was, x, y) {
  // (x, y) = Punkt vor dem Bauch der Figur in Welt-Pixeln
  switch (was) {
    case 'holz':
      for (let i = 0; i < 3; i++) { rect(g, x - 6, y - 2 - i * 3, 12, 3, F.rinde[2 + (i % 2)]); ellipse(g, x + 6, y - 1 - i * 3, 1.5, 1.5, F.holzHell[3]); }
      break;
    case 'buendel':
      for (let i = 0; i < 4; i++) rect(g, x - 5, y - 2 - i * 2, 10, 2, F.holzHell[2 + (i % 2)]);
      rect(g, x - 1, y - 9, 2, 9, F.stoffSchnur || '#8f2830');
      break;
    case 'korb': case 'pilzkorb':
      rect(g, x - 5, y - 4, 10, 5, F.holzHell[2]); for (let i = 0; i < 10; i += 2) px(g, x - 5 + i, y - 3, F.holzHell[1]);
      line(g, x - 4, y - 4, x, y - 9, F.holzHell[1]); line(g, x, y - 9, x + 4, y - 4, F.holzHell[1]);
      if (was === 'pilzkorb') { ellipse(g, x - 2, y - 5, 2, 1.3, F.pilz[2]); ellipse(g, x + 2, y - 5, 2, 1.3, '#c48a4a'); px(g, x - 2, y - 6, '#fff'); }
      break;
    case 'setzling':
      rect(g, x - 3, y - 3, 6, 4, F.erde[2]); rect(g, x, y - 10, 1, 7, F.rinde[2]); ellipse(g, x, y - 9, 3, 3, F.nadel[3]);
      break;
    case 'kanne':
      rect(g, x - 3, y - 5, 6, 6, F.tuerkis[2]); line(g, x + 3, y - 4, x + 6, y - 7, F.tuerkis[1]);
      break;
    case 'brot':
      ellipse(g, x, y - 2, 4, 2.5, F.holzHell[3]); px(g, x - 1, y - 3, F.holzHell[4]);
      break;
    case 'glas':
      rect(g, x - 2, y - 5, 5, 6, '#ffd14a'); rect(g, x - 2, y - 6, 5, 1, F.stein[3]); px(g, x - 1, y - 4, '#fff6b0');
      break;
  }
}

// ---------------- Tiere ----------------
function fuchsBild(pose) {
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
const FUCHS_ANIMS = {
  stehen: (t) => ({ a: 'stehen', f: 0, blink: (t % 3.7) < .15 }),
  gehen: (t) => ({ a: 'gehen', f: Math.floor(t * 8) % 2 }),
  sitzen: (t) => ({ a: 'sitzen', f: 0, blink: (t % 3.1) < .15 }),
  liegen: (t) => ({ a: 'liegen', f: 0, blink: (t % 5) < 4 }),
  schlafen: (t) => ({ a: 'liegen', f: 0, blink: true }),
  schnueffeln: (t) => ({ a: Math.floor(t * 2) % 3 ? 'schnueffeln' : 'stehen', f: 0 }),
};

function rehBild(pose, look) {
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
const REH_ANIMS = {
  stehen: (t) => ({ a: 'stehen', f: 0 }),
  gehen: (t) => ({ a: 'gehen', f: Math.floor(t * 6) % 2 }),
  grasen: (t) => ({ a: (t % 5) < 3.8 ? 'grasen' : 'stehen', f: 0 }),
};

function drohneBild(pose) {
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
const DROHNE_ANIMS = {
  stehen: (t) => ({ a: 'schweben', f: Math.floor(t * 12) % 2, blink: (t % 3.3) < .2 }),
  gehen: (t) => ({ a: 'schweben', f: Math.floor(t * 12) % 2 }),
  schweben: (t) => ({ a: 'schweben', f: Math.floor(t * 12) % 2, blink: (t % 3.3) < .2 }),
  scannen: (t) => ({ a: 'scannen', f: Math.floor(t * 12) % 2 }),
  giessen: (t) => ({ a: 'giessen', f: Math.floor(t * 12) % 2 }),
  laden: (t) => ({ a: 'laden', f: 0, blink: true }),
  vorlesen: (t) => ({ a: 'schweben', f: Math.floor(t * 12) % 2, blink: (t % 2) < .2 }),
};

function hasenBild(pose) {
  const cv = canvas(14, 12), g = cv.g;
  const C = ['#4a3a30', '#7a6250', '#a68a70', '#cdb59a', '#f2e6d6'];
  const bx = 7, by = 10;
  const hop = pose.a === 'gehen' && pose.f ? 2 : 0;
  ellipse(g, bx - 1, by - 3 - hop, 3.5, 2.5, C[2]); ellipse(g, bx - 4, by - 3 - hop, 1.3, 1.3, '#fff');
  ellipse(g, bx + 2, by - 5 - hop, 2, 1.8, C[3]); rect(g, bx + 1, by - 10 - hop, 1, 4, C[2]); rect(g, bx + 2, by - 9 - hop, 1, 3, C[3]);
  px(g, bx + 3, by - 5 - hop, '#1b1030');
  outline(cv, .6); return cv;
}
const HASE_ANIMS = { stehen: (t) => ({ a: 'stehen', f: 0 }), gehen: (t) => ({ a: 'gehen', f: Math.floor(t * 5) % 2 }), sitzen: (t) => ({ a: 'stehen', f: 0 }) };

// ---------------- Registry ----------------
export const ARTEN = {
  mensch: { anims: MENSCH_ANIMS, bild: (look, pose, vorne) => zeichneMensch(look, pose, vorne), groesse: [W, H], anker: [AX, AY], bauch: [AX + 4, AY - 16], kopf: [AX, AY - 30] },
  fuchs: { anims: FUCHS_ANIMS, bild: (look, pose, vorne) => fuchsBild({ ...pose, vorne }), anker: [13, 18], bauch: [18, 10], kopf: [18, 4] },
  reh: { anims: REH_ANIMS, bild: (look, pose, vorne) => rehBild({ ...pose, vorne }, look), anker: [15, 31], bauch: [20, 18], kopf: [22, 6] },
  drohne: { anims: DROHNE_ANIMS, bild: (look, pose, vorne) => drohneBild({ ...pose, vorne }), anker: [11, 19], bauch: [11, 18], kopf: [11, 4], schwebt: true },
  hase: { anims: HASE_ANIMS, bild: (look, pose) => hasenBild(pose), anker: [7, 10], bauch: [8, 6], kopf: [9, 0] },
};

const cache = new Map();
export function figurSprite(fig, anim, t, face) {
  const art = ARTEN[fig.art] || ARTEN.mensch;
  const fn = art.anims[anim] || art.anims.stehen;
  const pose = fn(Math.max(0, t));
  const vorne = face[0] === 'S';
  const flip = face[1] === 'W';
  const pkey = pose.key || JSON.stringify(pose);
  const key = `${fig.id}|${pkey}|${vorne ? 1 : 0}|${flip ? 1 : 0}`;
  let s = cache.get(key);
  if (!s) {
    let cv = art.bild(fig.aussehen || {}, pose, vorne);
    if (flip) cv = flipped(cv);
    const [ax, ay] = art.anker;
    s = sprite(cv, flip ? cv.w - 1 - ax : ax, ay);
    s.pose = pose;
    cache.set(key, s);
  }
  return s;
}
export const clearFigurCache = () => cache.clear();

// Vorlagen (Presets): Figuren müssen nicht jedes Mal neu gebaut werden.
// vorlage('waldarbeiter', { haar: { farbe: 'rot' } }) -> komplettes Aussehen
export const VORLAGEN = {
  waldarbeiter: { koerper: 'kraeftig', haut: 'rosig', haar: { stil: 'kurz', farbe: 'braun' }, bart: 'voll', oberteil: { stil: 'kariert', farbe: 'rot', farbe2: 'schwarz' }, hose: { stil: 'hose', farbe: 'nacht' }, schuhe: 'leder', kopf: { stil: 'keine' } },
  sammlerin: { koerper: 'schmal', haut: 'oliv', haar: { stil: 'zopf', farbe: 'kastanie' }, bart: 'keiner', oberteil: { stil: 'jacke', farbe: 'senf', farbe2: 'creme' }, hose: { stil: 'rock', farbe: 'petrol' }, schuhe: 'braun', kopf: { stil: 'keine' }, extras: ['tasche:leder'] },
  dorfkind: { koerper: 'kind', haut: 'braun', haar: { stil: 'locken', farbe: 'schwarz' }, oberteil: { stil: 'pullover', farbe: 'gelb' }, hose: { stil: 'shorts', farbe: 'blau' }, schuhe: 'rot' },
  forscherin: { koerper: 'normal', haut: 'hell', haar: { stil: 'dutt', farbe: 'blond' }, oberteil: { stil: 'weste', farbe: 'moos', farbe2: 'weiss' }, hose: { stil: 'hose', farbe: 'braun' }, schuhe: 'anthrazit', extras: ['brille', 'rucksack:orange'] },
  gaertner: { koerper: 'normal', haut: 'dunkel', haar: { stil: 'glatze', farbe: 'grau' }, bart: 'kurz', oberteil: { stil: 'hemd', farbe: 'creme' }, hose: { stil: 'latzhose', farbe: 'petrol' }, kopf: { stil: 'strohhut', farbe: 'rot' } },
};
export function vorlage(name, aenderungen = {}) {
  const base = structuredClone(VORLAGEN[name] || VORLAGEN.waldarbeiter);
  for (const [k, v] of Object.entries(aenderungen)) base[k] = (v && typeof v === 'object' && !Array.isArray(v)) ? { ...(base[k] || {}), ...v } : v;
  return base;
}
