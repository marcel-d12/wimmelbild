// Menschen aus dem Baukasten, in 8 Blickrichtungen.
// Gezeichnet werden 5 Ansichten (S, SO, O, NO, N); SW, W und NW sind gespiegelt.
// Alles ist parametrisch: Körperteile verschieben sich mit dem Drehwinkel,
// darum funktionieren jede Frisur und jedes Kleidungsstück in jeder Richtung.

import { canvas, px, rect, line, ellipse, blob, shade, ramp, outline } from '../engine/pixel.js';
import { P as F, HAUT, STOFF, HAAR } from './farben.js';

export const MW = 44, MH = 64, MAX = 22, MAY = 60; // Leinwand, Anker = Fußpunkt

export const KOERPER = {
  normal: { bein: 12, rumpf: 12, breit: 10, kopfB: 11, kopfH: 11 },
  kraeftig: { bein: 12, rumpf: 13, breit: 12, kopfB: 12, kopfH: 11 },
  schmal: { bein: 13, rumpf: 12, breit: 9, kopfB: 11, kopfH: 11 },
  klein: { bein: 9, rumpf: 11, breit: 10, kopfB: 11, kopfH: 11 },
  kind: { bein: 7, rumpf: 9, breit: 8, kopfB: 11, kopfH: 10 },
};

const stoff = (n) => ramp(STOFF[n] || n || '#888888');
const haar = (n) => ramp(HAAR[n] || n || '#5a3a22');

// ---------- Posen ----------
function Pz(o) {
  const p = { beine: 'steh', schritt: 0, armL: 'unten', armR: 'unten', bob: 0, blink: false, werkzeug: null, mund: false, ...o };
  p.key = [p.beine, p.schritt, p.armL, p.armR, p.bob, p.blink ? 1 : 0, p.werkzeug || '', p.mund ? 1 : 0, p.neig || 0, p.knick ?? ''].join('.');
  return p;
}
const blinkAt = (t) => (t % 4.3) < 0.14;
const weich = (k) => k * k * (3 - 2 * k);
const stufe = (k, n) => Math.round(Math.max(0, Math.min(1, k)) * n) / n;
export const MENSCH_ANIMS = {
  stehen: (t) => Pz({ blink: blinkAt(t) }),
  // Pfützenhüpfen: in die Hocke, abspringen (Arme hoch), landen, kurz stehen. 1,1 s pro Sprung.
  // Die Sprunghöhe (Bogen) und die Spritzer rechnet render.js aus derselben Zeit (siehe HUEPFEN).
  huepfen: (t) => {
    const u = t % 1.1;
    if (u < .18) return Pz({ beine: 'hocke', armL: 'tief', armR: 'tief', mund: true });
    if (u < .62) return Pz({ armL: 'oben', armR: 'oben', mund: true, bob: u < .3 || u > .5 ? 1 : 0 });
    if (u < .8) return Pz({ beine: 'hocke', armL: 'vorn', armR: 'vorn', mund: true, blink: true });
    return Pz({ armR: 'bauch', mund: true });
  },
  gehen: (t) => {
    const f = Math.floor(t * 7) % 4;
    return Pz({ beine: 'geh', schritt: [1, 0, -1, 0][f], armL: ['vor', 'unten', 'zurueck', 'unten'][f], armR: ['zurueck', 'unten', 'vor', 'unten'][f], bob: f % 2 ? 1 : 0 });
  },
  // Fällen: seitlicher Schlag in den Stamm. Ein Schlag dauert 1,3 s und trifft bei 0,6 s.
  // Arme und Axt werden zwischen Schlüsselstellungen überblendet (in festen Stufen, damit die Bilder im Cache bleiben).
  hacken: (t) => {
    const u = t % 1.3;
    let k, bob = 0, neig = 0, blink = false; // k: 0 = Axt steckt im Holz, 1 = ganz ausgeholt
    if (u < 0.36) k = stufe(weich(u / 0.36), 6);                    // ausholen
    else if (u < 0.5) { k = 1; neig = -1; }                         // oben kurz halten
    else if (u < 0.6) { k = stufe(1 - (u - 0.5) / 0.1, 3); neig = 1; } // Schlag
    else if (u < 0.78) { k = 0; bob = 1; neig = 2; blink = true; }  // Treffer, Körper geht mit
    else { k = 0; neig = u < 0.95 ? 1 : 0; }                        // Axt lösen
    return Pz({ armL: ['vorn', 'oben', k], armR: ['vorn', 'oben', k], werkzeug: 'axt:' + Math.round(-40 + k * 150), bob, neig, blink });
  },
  // Spalten: Scheit aufstellen (bücken), ausholen, senkrecht zuschlagen, Hälften fallen. 2,6 s pro Scheit, Treffer bei 1,75 s.
  spalten: (t) => {
    const u = t % 2.6;
    if (u < 0.35) return Pz({ beine: 'hocke', armL: 'tief', armR: 'tief', werkzeug: 'scheit' });                      // Scheit greifen
    if (u < 0.75) return Pz({ armL: ['tief', 'vorn', stufe((u - 0.35) / 0.4, 3)], armR: ['tief', 'vorn', stufe((u - 0.35) / 0.4, 3)], werkzeug: 'scheit', neig: 1 }); // aufstellen
    if (u < 0.95) return Pz({ armL: 'vorn', armR: 'vorn', werkzeug: 'axt:-40', blink: blinkAt(t) });               // Axt aufnehmen
    let k, bob = 0, neig = 0, blink = false;
    if (u < 1.45) k = stufe(weich((u - 0.95) / 0.5), 6);
    else if (u < 1.65) { k = 1; neig = -1; }
    else if (u < 1.75) { k = stufe(1 - (u - 1.65) / 0.1, 3); neig = 1; }
    else if (u < 2.0) { k = 0; bob = 1; neig = 2; blink = true; }
    else { k = stufe((u - 2.0) / 0.6 * 0.15, 2); neig = u < 2.2 ? 1 : 0; }
    return Pz({ armL: ['tief', 'oben', k], armR: ['tief', 'oben', k], werkzeug: 'axt:' + Math.round(-75 + k * 170), bob, neig, blink });
  },
  trinken: (t) => Pz({ armR: (t % 3) < 2 ? 'mund' : 'vorn', werkzeug: 'becher', blink: (t % 3) < 2 }),
  strecken: (t) => Pz({ armL: 'oben', armR: 'oben', blink: true, mund: true, bob: Math.floor(t * 2) % 2 }),
  sitzen: (t) => Pz({ beine: 'sitz', armL: 'knie', armR: 'knie', blink: blinkAt(t) }),
  // Hinsetzen und Aufstehen (t = Phase 0..1, kommt aus drehbuch.js): Knie beugen sich in Stufen,
  // der Oberkörper neigt sich nach vorn, die Arme gehen zum Abstützen nach vorn bzw. auf die Knie.
  hinsetzen: (p) => {
    const k = stufe(weich(Math.min(1, p)), 5);
    if (k >= 1) return Pz({ beine: 'sitz', armL: 'knie', armR: 'knie' });
    return Pz({ beine: 'halb', knick: k, armL: ['unten', 'vor', stufe(k * 2, 2)], armR: ['unten', 'vor', stufe(k * 2, 2)], neig: k > .15 && k < .9 ? 1 : 0 });
  },
  aufstehen: (p) => {
    p = Math.min(1, p);
    if (p < .3) return Pz({ beine: 'sitz', armL: 'knie', armR: 'knie', neig: 1 });           // Hände auf die Knie, Schwung holen
    const k = stufe(1 - weich((p - .3) / .7), 5);
    if (k <= 0) return Pz({ blink: true });
    return Pz({ beine: 'halb', knick: k, armL: ['unten', 'knie', stufe(k, 2)], armR: ['unten', 'knie', stufe(k, 2)], neig: k > .2 ? 1 : 0 });
  },
  // Im Stehen essen (Brot, Apfel, Pfanne): Hand zum Mund, kauen, Hand zurück
  stehessen: (t) => Pz({ armL: 'bauch', armR: (t % 2.6) < 0.8 ? 'mund' : 'bauch', werkzeug: 'brot', mund: (t % 2.6) < 1.3, blink: blinkAt(t) }),
  essen: (t) => Pz({ beine: 'sitz', armL: 'knie', armR: (t % 2.4) < 0.8 ? 'mund' : 'schoss', werkzeug: 'brot', mund: (t % 2.4) < 1.2 }),
  reichen: (t) => Pz({ beine: 'sitz', armL: 'knie', armR: 'vorn', werkzeug: 'brot', mund: true }),
  spielen: (t) => Pz({ beine: 'sitz', armL: 'mund', armR: 'mund', werkzeug: 'harmonika', blink: true, bob: Math.floor(t * 2.5) % 2 }),
  schnitzen: (t) => Pz({ beine: 'sitz', armL: 'schoss', armR: Math.floor(t * 3) % 2 ? 'schoss' : 'knie', werkzeug: 'schnitz' }),
  hocken: (t) => Pz({ beine: 'hocke', armL: 'tief', armR: Math.floor(t * 2) % 2 ? 'tief' : 'vorn', blink: blinkAt(t) }),
  pflanzen: (t) => Pz({ beine: 'hocke', armL: 'tief', armR: Math.floor(t * 2) % 2 ? 'tief' : 'vorn', werkzeug: 'schaufel' }),
  sammeln: (t) => Pz({ beine: 'hocke', armL: 'knie', armR: Math.floor(t * 1.5) % 2 ? 'tief' : 'vorn' }),
  beruehren: (t) => Pz({ armR: 'vorn', blink: true }),
  pruefen: (t) => Pz({ armR: Math.floor(t) % 2 ? 'vorn' : 'mund', blink: blinkAt(t) }),
  winken: (t) => Pz({ armR: Math.floor(t * 4) % 2 ? 'oben' : 'winken', mund: true }),
  geben: (t) => Pz({ armL: 'vorn', armR: 'vorn', mund: true }),
  reden: (t) => Pz({ armR: Math.floor(t * 1.6) % 3 === 0 ? 'vorn' : 'unten', mund: Math.floor(t * 5) % 2 === 0, blink: blinkAt(t) }),
  lachen: (t) => Pz({ armR: 'bauch', mund: true, blink: true, bob: Math.floor(t * 6) % 2 }),
  lesen: (t) => Pz({ beine: 'sitz', armL: 'schoss', armR: 'schoss', werkzeug: 'buch', blink: blinkAt(t) }),
  schlafen: (t) => Pz({ beine: 'sitz', armL: 'knie', armR: 'knie', blink: true, bob: Math.floor(t / 1.5) % 2 }),
  handy: (t) => Pz({ armL: 'schoss', armR: 'schoss', werkzeug: 'handy', blink: blinkAt(t) }),
  // auf Stuhl, Sessel oder Toilette: sitzen und aufs Handy schauen
  sitzhandy: (t) => Pz({ beine: 'sitz', armL: 'knie', armR: 'schoss', werkzeug: Math.floor(t * 0.9) % 3 === 0 ? 'handy-wisch' : 'handy', blink: blinkAt(t) }),
  haengen: (t) => Pz({ beine: 'liegen', blink: (t % 6) > 0.4, mund: false }),
  kochen: (t) => Pz({ armL: 'vorn', armR: Math.floor(t * 2) % 2 ? 'vorn' : 'tief', werkzeug: 'loeffel', blink: blinkAt(t) }),
  waschen: (t) => Pz({ armL: 'tief', armR: Math.floor(t * 3) % 2 ? 'tief' : 'vorn' }),
  // im Bett: nur Kopf und Arme schauen aus der Decke
  liegen: (t) => Pz({ beine: 'liegen', armL: 'unten', armR: 'unten', blink: blinkAt(t) }),
  doomscrollen: (t) => Pz({ beine: 'liegen', armR: 'handy', werkzeug: Math.floor(t * 1.3) % 4 === 0 ? 'handy-wisch' : 'handy', blink: blinkAt(t), mund: (t % 9) < 1.2 }),
  bettschlaf: (t) => Pz({ beine: 'liegen', blink: true }),
  // ---- Dorf Lindmoor ----
  // Teig kneten: beide Hände drücken abwechselnd (5 Stufen, 1,4 s pro Zyklus), der Körper geht mit
  kneten: (t) => { const w = Math.sin(t / 1.4 * Math.PI * 2); const kL = stufe(.5 + .5 * w, 4), kR = stufe(.5 - .5 * w, 4); return Pz({ armL: ['vorn', 'tief', kL], armR: ['vorn', 'tief', kR], neig: kL > .6 ? 1 : kR > .6 ? -1 : 0, blink: blinkAt(t) }); },
  // Schrauben: linke Hand hält, rechte dreht den Schraubendreher in 4 Phasen
  schrauben: (t) => Pz({ armL: 'vorn', armR: ['vorn', 'tief', [0, .34, .67, .34][Math.floor(t * 5) % 4]], werkzeug: 'schrauber', neig: 1, blink: blinkAt(t) }),
  // Gießen: Kanne anheben, kippen, halten, absetzen (3 s)
  giessen: (t) => { const u = t % 3; const k = u < .6 ? stufe(u / .6, 3) : u < 2.4 ? 1 : stufe(1 - (u - 2.4) / .6, 3); return Pz({ armL: ['unten', 'vorn', k * .5], armR: ['tief', 'vorn', k], werkzeug: k > .6 ? 'kanne-kipp' : 'kanne', blink: blinkAt(t) }); },
  // Im Sitzen reden: Hände gestikulieren in Phasen, Mund bewegt sich
  sitzreden: (t) => { const u = Math.floor(t * 1.6) % 5; return Pz({ beine: 'sitz', armL: 'knie', armR: ['knie', 'vorn', [0, .5, 1, .5, 0][u]], mund: Math.floor(t * 5) % 2 === 0, blink: blinkAt(t) }); },
  sitzlachen: (t) => Pz({ beine: 'sitz', armL: 'knie', armR: 'bauch', mund: true, blink: true, bob: [0, 1, 0, 1, 0, 0][Math.floor(t * 6) % 6] }),
  // Fegen: Besen vor und zurück (4 Phasen)
  fegen: (t) => { const k = [0, .34, .67, 1, .67, .34][Math.floor(t * 4) % 6]; return Pz({ armL: ['vor', 'tief', k], armR: ['tief', 'vor', k], werkzeug: 'besen', neig: 1 }); },
  // Zuhören / nicken: Kopf geht in Phasen leicht mit
  // Papierkarte lesen (Sanne): aufklappen und halten, drehen, in die Richtung zeigen, wieder halten (4,2 s)
  karte: (t) => {
    const u = t % 4.2;
    if (u < 1.4) return Pz({ armL: 'vorn', armR: 'vorn', werkzeug: 'karte', blink: blinkAt(t) });
    if (u < 2.6) return Pz({ armL: 'vorn', armR: 'vorn', werkzeug: 'karte-quer', neig: 1 });
    if (u < 3.4) return Pz({ armL: 'vorn', armR: ['vorn', 'oben', u < 2.9 ? .5 : .75], werkzeug: 'karte', mund: true });
    return Pz({ armL: 'vorn', armR: 'vorn', werkzeug: 'karte', blink: blinkAt(t + 1) });
  },
  nicken: (t) => Pz({ armL: 'unten', armR: 'bauch', bob: [0, 0, 1, 1, 0, 0, 0, 0][Math.floor(t * 4) % 8], blink: blinkAt(t) }),
};

// ---------- Zeichnen ----------
// vi: 0=S (Gesicht), 1=SO, 2=O (Profil rechts), 3=NO, 4=N (Rücken)
export function zeichneMensch(look, pose, vi) {
  const cv = canvas(MW, MH);
  const g = cv.g;
  const K = KOERPER[look.koerper] || KOERPER.normal;
  const sk = HAUT[look.haut] || HAUT.hell;
  const top = look.oberteil || {}, hose = look.hose || {}, kopf = look.kopf || {};
  const T = stoff(top.farbe || 'rot'), T2 = stoff(top.farbe2 || 'schwarz');
  const Hs = stoff(hose.farbe || 'nacht');
  const Hr = haar(look.haar?.farbe || 'braun');
  const SCH = stoff(look.schuhe || 'braun');
  const exList = look.extras || [];
  const ex = new Set(exList.map(e => e.split(':')[0]));
  const exFarbe = (n, d) => { const e = exList.find(x => x.startsWith(n + ':')); return stoff(e ? e.split(':')[1] : d); };
  const stil = look.haar?.stil || 'kurz';

  const f = [1, 0.71, 0, -0.71, -1][vi], s = [0, 0.71, 1, 0.71, 0][vi];
  const vorne = f > 0.1, hinten = f < -0.1, profil = vi === 2;
  const cx = MAX;
  const liegen = pose.beine === 'liegen';

  if (liegen) return zeichneLiegend(cv, look, pose, K, sk, Hr, T);

  const halb = pose.beine === 'halb', knick = halb ? (pose.knick ?? .5) : 1;
  const sitz = pose.beine === 'sitz' || halb, hocke = pose.beine === 'hocke';
  const drop = halb ? Math.round(knick * (K.bein - 5)) : sitz ? K.bein - 5 : hocke ? K.bein - 6 : 0;
  const footY = MAY;
  const legTop = footY - K.bein + drop + pose.bob;
  const torsoB = legTop + 1;
  const torsoT = torsoB - K.rumpf;
  const headB = torsoT + 1;
  const headT = headB - K.kopfH;
  const tw = Math.round(K.breit * 0.7 + K.breit * 0.3 * Math.abs(f));
  const neigX = Math.round((pose.neig || 0) * s), neigY = pose.neig > 0 && Math.abs(f) > .5 ? (f > 0 ? 1 : 0) : 0;
  const tl = cx - Math.floor(tw / 2) + Math.round(neigX / 2), tr = tl + tw - 1;
  const hw = K.kopfB - (profil ? 1 : 0);
  const hl = cx - Math.floor(hw / 2) + (profil ? 1 : 0) + neigX, hr = hl + hw - 1;
  const lw = K.breit >= 10 ? 4 : 3;
  const ey = headT + Math.round(K.kopfH * 0.55);
  const fwdX = s; // Blick nach rechts (gespiegelt für Westen)

  const armFarbe = top.stil === 'weste' ? T2 : T;

  // ---- 1. Dinge hinter dem Körper ----
  if (ex.has('rucksack') && (vorne || profil)) {
    const R = exFarbe('rucksack', 'gruen');
    const bx = profil ? tl - 3 : tl + 1;
    if (profil || vi === 1) { rect(g, bx - (vi === 1 ? 2 : 0), torsoT + 2, 4, K.rumpf - 3, R[1]); rect(g, bx - (vi === 1 ? 2 : 0), torsoT + 2, 4, 1, R[3]); }
  }
  if (stil === 'lang' && !hinten) {
    rect(g, hl - 1, headT + 2, hw + 2, K.kopfH + 5, Hr[1]);
  }

  // ---- 2. Arme vorbereiten ----
  const schulterL = vorne || hinten && vi === 4 ? [tl - 2, torsoT + 2] : profil ? [cx - 1, torsoT + 2] : [tl, torsoT + 2];
  const schulterR = vorne || vi === 4 ? [tr + 1, torsoT + 2] : profil ? [cx, torsoT + 2] : [tr - 1, torsoT + 2];
  if (vi === 4) { schulterL[0] = tl - 2; schulterR[0] = tr + 1; }
  const al = K.rumpf - 2;
  const mundP = [vi === 0 ? cx : vi === 1 ? cx + 2 : vi === 2 ? hr - 1 : cx, ey + 4];
  const hand = (st, sh, seite) => {
    if (Array.isArray(st)) { const a = hand(st[0], sh, seite), b = hand(st[1], sh, seite); return [a[0] + (b[0] - a[0]) * st[2], a[1] + (b[1] - a[1]) * st[2]]; }
    const aussen = vorne && !profil ? seite : 0;
    switch (st) {
      case 'oben': return [sh[0] + fwdX * 1 + aussen, sh[1] - al - 2];
      case 'winken': return [sh[0] + 3 * (seite || 1) + fwdX, sh[1] - al + 3];
      case 'vorn': return [sh[0] + fwdX * 7 - (vorne ? seite * 2 * (1 - s) : 0), sh[1] + 5 + Math.round(Math.abs(f) * 2)];
      case 'mund': return [mundP[0] + (seite < 0 ? -1 : 1), mundP[1]];
      case 'knie': return [sh[0] + fwdX * 4 + aussen, legTop + 1];
      case 'schoss': return [cx + fwdX * 3 + seite, legTop - 2];
      case 'bauch': return [cx + fwdX * 2, torsoB - 4];
      case 'tief': return [sh[0] + fwdX * 6 + aussen, sh[1] + al + 2];
      case 'vor': return [sh[0] + fwdX * 3 + aussen, sh[1] + al - Math.abs(f)];
      case 'zurueck': return [sh[0] - fwdX * 3 + aussen, sh[1] + al - Math.abs(f)];
      case 'handy': return [cx + fwdX * 3, torsoT + 4];
      default: return [sh[0] + aussen * 0.5, sh[1] + al];
    }
  };
  const zeichneArm = (st, sh, seite, dunkel) => {
    const [hx, hy] = hand(st, sh, seite).map(Math.round);
    const C = dunkel ? armFarbe[1] : armFarbe[2];
    const [sx, sy] = sh;
    const n = Math.max(1, Math.ceil(Math.hypot(hx - sx, hy - sy)));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(sx + (hx - sx) * i / n), y = Math.round(sy + (hy - sy) * i / n);
      g.fillStyle = i > n - 3 ? (dunkel ? sk[1] : sk[2]) : C;
      g.fillRect(x - 1, y - 1, 3, 3);
      if (i <= n - 3 && !dunkel) { g.fillStyle = armFarbe[3]; g.fillRect(x - 1, y - 1, 1, 1); }
    }
    // Manschette
    const k = Math.max(0, n - 3), mx = Math.round(sx + (hx - sx) * k / n), my = Math.round(sy + (hy - sy) * k / n);
    rect(g, mx - 1, my - 1, 3, 1, dunkel ? armFarbe[0] : armFarbe[1]);
    return [hx, hy];
  };
  // Welcher Arm liegt hinter dem Rumpf?
  const armHintenL = !vorne || vi === 1 || profil; // L ist bei SO/O/NO/N hinten
  const armHintenR = vi === 3 || (vi === 4 && (pose.armR === 'vorn' || pose.armR === 'mund' || Array.isArray(pose.armR)));
  if (armHintenL) zeichneArm(pose.armL, schulterL, -1, true);
  let handR = null;
  if (armHintenR) handR = zeichneArm(pose.armR, schulterR, 1, true);

  // ---- 3. Beine ----
  const beinFarbe = (hose.stil === 'rock' || hose.stil === 'shorts' || top.stil === 'kleid') ? sk : Hs;
  const frontL = cx - lw, frontR = cx, seitX = cx - 2;
  const baseL = Math.round(seitX + (frontL - seitX) * Math.abs(f));
  const baseR = Math.round(seitX + (frontR - seitX) * Math.abs(f)) + (profil ? 0 : 0);
  const zeichneBein = (x0, schritt, dunkel) => {
    const C = beinFarbe;
    if (sitz || hocke) {
      const lenThigh = Math.round((2 + 4 * s) * knick), y = legTop;
      rect(g, x0, y, lw + lenThigh, 4, dunkel ? C[1] : C[2]);
      rect(g, x0 + lenThigh, y + 2, lw, footY - y - 3, dunkel ? C[1] : C[2]);
      if (!dunkel) rect(g, x0 + lenThigh, y + 2, 1, footY - y - 3, C[3]);
      rect(g, x0 + lenThigh, footY - 2, lw + Math.round(2 * s), 3, SCH[dunkel ? 0 : 1]);
      rect(g, x0 + lenThigh, footY, lw + Math.round(2 * s), 1, SCH[0]);
      return;
    }
    const dx = Math.round(schritt * 3 * s), dy = Math.round(schritt * Math.abs(f) * (vorne ? 1 : -1));
    const lift = pose.beine === 'geh' && schritt === 0 ? 1 : 0;
    const yEnd = footY - 2 + dy - lift;
    // Bein als leicht schräges Band von der Hüfte zum Fuß
    const n = yEnd - legTop;
    for (let i = 0; i < n; i++) {
      const xx = x0 + Math.round(dx * i / n);
      rect(g, xx, legTop + i, lw, 1, dunkel ? C[1] : C[2]);
      if (!dunkel) px(g, xx, legTop + i, C[3]);
      else px(g, xx + lw - 1, legTop + i, C[0]);
    }
    // Hosensaum
    if (beinFarbe === Hs) rect(g, x0 + dx, yEnd - 1, lw, 1, Hs[1]);
    // Schuh: zeigt in Blickrichtung
    const vor = Math.round(2 * s);
    rect(g, x0 + dx, yEnd, lw + vor, 2, SCH[dunkel ? 1 : 2]);
    rect(g, x0 + dx, yEnd + 2, lw + vor, 1, SCH[0]);
    if (!dunkel) px(g, x0 + dx + 1, yEnd, SCH[3]);
  };
  const sL = pose.schritt, sR = -pose.schritt;
  zeichneBein(baseL, sL, profil || !vorne);
  zeichneBein(baseR, sR, false);
  if (hose.stil === 'shorts') { rect(g, Math.min(baseL, baseR), legTop, Math.abs(baseR - baseL) + lw, 4, Hs[2]); rect(g, Math.min(baseL, baseR), legTop + 3, Math.abs(baseR - baseL) + lw, 1, Hs[1]); }

  // ---- 4. Rumpf und Kleidung ----
  const rumpf = (C) => {
    rect(g, tl, torsoT, tw, K.rumpf, C[2]);
    rect(g, tl, torsoT, 1, K.rumpf, C[3]);
    rect(g, tr - 1, torsoT, 2, K.rumpf, C[1]);
    rect(g, tl, torsoT, tw, 1, C[3]);
    // Schulterrundung
    g.clearRect(tl, torsoT, 1, 1); g.clearRect(tr, torsoT, 1, 1);
  };
  rumpf(T);
  if (top.stil === 'kariert') {
    for (let y = torsoT + 1; y < torsoB; y++) for (let x = tl; x <= tr; x++) {
      const a = (x - tl + Math.round(s * 2)) % 4 === 1, b = (y - torsoT) % 4 === 2;
      if (a || b) px(g, x, y, a && b ? T2[0] : x >= tr - 1 ? T2[1] : T2[2]);
    }
  }
  if (top.stil === 'pullover') { rect(g, tl, torsoB - 2, tw, 2, T[1]); for (let x = tl; x <= tr; x += 2) px(g, x, torsoB - 2, T[3]); if (!hinten) rect(g, cx - 2 + Math.round(s * 2), torsoT, 4, 1, T[1]); }
  if (top.stil === 'weste') { if (!hinten) rect(g, cx - 1 + Math.round(s * 3), torsoT + 1, 3, K.rumpf - 3, T2[2]); }
  if (top.stil === 'jacke' && !hinten) { const x = cx - 1 + Math.round(s * 3); rect(g, x, torsoT + 1, 3, K.rumpf - 2, T2[2]); px(g, x + 3, torsoT + 3, T[4]); px(g, x + 3, torsoT + 7, T[4]); rect(g, tl + 1, torsoT + 7, 3, 2, T[1]); }
  if ((top.stil === 'hemd' || top.stil === 'kariert' || !top.stil) && !hinten) {
    const x = cx + Math.round(s * 3);
    // Kragen und Knopfleiste
    px(g, x - 1, torsoT, T[4]); px(g, x + 1, torsoT, T[4]); px(g, x, torsoT, sk[2]); px(g, x, torsoT + 1, sk[1]);
    for (let y = torsoT + 3; y < torsoB - 1; y += 3) px(g, x, y, top.stil === 'kariert' ? '#f2e6c8' : T[0]);
    if (vorne) rect(g, tl + 2, torsoT + 3, 2, 2, T[1]); // Brusttasche
  }
  if (top.stil === 'kleid' || top.stil === 'mantel') {
    const len = top.stil === 'kleid' ? 8 : 10;
    for (let i = 0; i < len; i++) {
      const w2 = Math.floor(i / 3);
      rect(g, tl - w2, torsoB + i, tw + w2 * 2, 1, i === len - 1 ? T[0] : T[2]);
      px(g, tl - w2, torsoB + i, T[3]); px(g, tr + w2, torsoB + i, T[1]);
    }
    if (top.stil === 'mantel' && !hinten) { const x = cx + Math.round(s * 3); rect(g, x, torsoT + 1, 1, K.rumpf + len - 2, T[0]); for (let y = torsoT + 3; y < torsoB + 4; y += 4) px(g, x + 1, y, F.gold[3]); }
    if (top.stil === 'kleid') rect(g, tl, torsoB - 1, tw, 1, T[1]);
  } else if (hose.stil === 'rock') {
    for (let i = 0; i < 6; i++) { const w2 = Math.floor(i / 2); rect(g, tl - w2, torsoB - 1 + i, tw + w2 * 2, 1, i === 5 ? Hs[1] : Hs[2]); }
  } else {
    rect(g, tl, torsoB - 1, tw, 2, Hs[1]);           // Gürtel
    if (!hinten) { px(g, cx + Math.round(s * 3), torsoB - 1, F.gold[3]); px(g, cx + Math.round(s * 3) + 1, torsoB - 1, F.gold[2]); }
  }
  if (hose.stil === 'latzhose') {
    rect(g, tl + 1, torsoT + 5, tw - 2, K.rumpf - 5, Hs[2]); rect(g, tl + 1, torsoT + 5, tw - 2, 1, Hs[3]);
    if (!hinten) { rect(g, tl + 2, torsoT, 2, 5, Hs[2]); rect(g, tr - 3, torsoT, 2, 5, Hs[1]); px(g, tl + 2, torsoT + 5, F.gold[3]); px(g, tr - 2, torsoT + 5, F.gold[3]); rect(g, cx - 1 + Math.round(s * 2), torsoT + 7, 3, 2, Hs[1]); }
    else { line(g, tl + 1, torsoT, tr - 1, torsoT + 5, Hs[1]); line(g, tr - 1, torsoT, tl + 1, torsoT + 5, Hs[1]); }
  }
  if (ex.has('rucksack') && hinten) {
    const R = exFarbe('rucksack', 'gruen');
    rect(g, tl, torsoT + 1, tw, K.rumpf - 1, R[2]); rect(g, tl, torsoT + 1, tw, 2, R[3]); rect(g, tl + 1, torsoT + 5, tw - 2, 4, R[1]); px(g, cx, torsoT + 7, F.gold[3]);
  } else if (ex.has('rucksack') && !profil) {
    const R = exFarbe('rucksack', 'gruen'); rect(g, tl + 1, torsoT, 2, 6, R[1]); rect(g, tr - 2, torsoT, 2, 6, R[1]);
  }
  if (ex.has('tasche')) { const R = exFarbe('tasche', 'leder'); line(g, tl, torsoT + 1, tr, torsoB - 3, R[1]); rect(g, tr - 1 + (hinten ? -tw + 2 : 0), torsoB - 4, 5, 5, R[2]); rect(g, tr - 1 + (hinten ? -tw + 2 : 0), torsoB - 4, 5, 1, R[3]); }

  // ---- 5. Kopf ----
  rect(g, hl, headT, hw, K.kopfH, sk[2]);
  rect(g, hl, headT + 1, 1, K.kopfH - 3, sk[3]);
  rect(g, hr, headT + 1, 1, K.kopfH - 2, sk[1]);
  rect(g, hl + 1, headB - 1, hw - 2, 1, sk[1]);
  for (const [x, y] of [[hl, headT], [hr, headT], [hl, headB - 1], [hr, headB - 1]]) g.clearRect(x, y, 1, 1);
  // Hals-Schatten
  rect(g, cx - 2, headB, 4, 1, sk[0]);
  // Ohren
  const ohr = (x) => { rect(g, x, ey - 1, 1, 3, sk[1]); px(g, x, ey, sk[0]); };
  if (vi === 0 || vi === 4) { ohr(hl - 1); ohr(hr + 1); }
  else if (vi === 1) ohr(hl);
  else if (vi === 2) ohr(cx - 1);
  else if (vi === 3) ohr(hr);
  if (ex.has('ohrring')) px(g, vi === 0 || vi === 4 ? hl - 1 : vi === 3 ? hr : vi === 2 ? cx - 1 : hl, ey + 2, F.gold[3]);

  // Gesicht
  if (!hinten) {
    const augen = vi === 0 ? [cx - 3, cx + 2] : vi === 1 ? [cx - 1, cx + 3] : [cx + 3];
    for (const x of augen) {
      if (pose.blink) rect(g, x, ey + 1, 1, 1, sk[0]);
      else { rect(g, x, ey, 1, 2, '#1b1030'); px(g, x, ey, '#3a2a5a'); }
      px(g, x, ey - 2, Hr[0]); px(g, x + (vi === 0 && x < cx ? -1 : 1), ey - 2, Hr[0]); // Augenbraue
    }
    // Nase
    if (vi === 0) px(g, cx, ey + 2, sk[1]);
    if (vi === 1) { px(g, cx + 4, ey + 2, sk[1]); px(g, cx + 4, ey + 1, sk[3]); }
    if (vi === 2) { px(g, hr + 1, ey + 1, sk[2]); px(g, hr + 1, ey + 2, sk[1]); }
    // Wangen
    const wangen = vi === 0 ? [cx - 4, cx + 3] : vi === 1 ? [cx - 2, cx + 4] : [cx + 2];
    for (const x of wangen) px(g, x, ey + 3, '#f08e96');
    // Mund
    const mx = vi === 0 ? cx - 1 : vi === 1 ? cx + 2 : hr - 1;
    if (pose.mund) { rect(g, mx, ey + 4, 2, 2, '#7a2030'); px(g, mx, ey + 5, '#c84a5a'); }
    else { rect(g, mx, ey + 4, vi === 2 ? 1 : 2, 1, sk[0]); px(g, mx - 1, ey + 3, sk[1]); }
    if (ex.has('sommersprossen')) for (const x of wangen) { px(g, x - 1, ey + 2, sk[0]); px(g, x + 1, ey + 3, sk[0]); }
    if (ex.has('brille')) {
      for (const x of augen) { rect(g, x - 1, ey - 1, 3, 1, '#2a2a3a'); rect(g, x - 1, ey + 2, 3, 1, '#2a2a3a'); px(g, x - 1, ey, '#2a2a3a'); px(g, x + 1, ey, '#2a2a3a'); px(g, x - 1, ey + 1, '#2a2a3a'); px(g, x + 1, ey + 1, '#2a2a3a'); px(g, x + 1, ey + 1, '#bfe8ff'); }
      if (augen.length === 2) px(g, Math.round((augen[0] + augen[1]) / 2), ey, '#2a2a3a');
      if (vi === 2) line(g, cx + 2, ey, cx - 1, ey, '#2a2a3a');
    }
    // Bart
    const bart = look.bart || 'keiner';
    const bx0 = vi === 0 ? hl + 1 : vi === 1 ? hl + 2 : cx - 1, bx1 = hr - (vi === 0 ? 1 : 0);
    if (bart === 'voll') {
      rect(g, bx0, ey + 2, bx1 - bx0 + 1, headB - ey - 2, Hr[2]);
      rect(g, bx0 + 1, headB, Math.max(2, bx1 - bx0 - 1), 2, Hr[2]); rect(g, bx0 + 2, headB + 2, Math.max(1, bx1 - bx0 - 3), 1, Hr[1]);
      for (let x = bx0; x <= bx1; x += 2) px(g, x, ey + 4 + (x % 3), Hr[3]);
      rect(g, mx, ey + 4, vi === 2 ? 1 : 2, 1, pose.mund ? '#7a2030' : Hr[0]);
      rect(g, bx0, ey + 2, bx1 - bx0 + 1, 1, Hr[1]);
      if (vi !== 2) for (const x of augen) px(g, x, ey + 2, sk[2]);
    }
    if (bart === 'kurz') { rect(g, bx0, ey + 3, bx1 - bx0 + 1, headB - ey - 3, Hr[2]); rect(g, mx, ey + 4, 2, 1, pose.mund ? '#7a2030' : Hr[0]); }
    if (bart === 'stoppel') for (let x = bx0; x <= bx1; x++) for (let y = ey + 3; y < headB; y++) if ((x + y) % 2) px(g, x, y, sk[1]);
    if (bart === 'schnurr') rect(g, mx - 1, ey + 3, 4, 1, Hr[1]);
  }

  // Frisur
  zeichneHaar(g, stil, vi, { hl, hr, hw, headT, headB, ey, cx, Hr, K, torsoT });

  // Kopfbedeckung
  const KC = stoff(kopf.farbe || 'rot');
  switch (kopf.stil) {
    case 'muetze': rect(g, hl - 1, headT - 4, hw + 2, 6, KC[2]); rect(g, hl - 1, headT + 1, hw + 2, 2, KC[1]); for (let x = hl; x <= hr; x += 2) px(g, x, headT + 1, KC[3]); rect(g, hl, headT - 5, hw, 1, KC[2]); rect(g, hr - 1, headT - 4, 2, 5, KC[1]); ellipse(g, cx - 1 + Math.round(-s * 2), headT - 6, 2.4, 2, KC[4]); break;
    case 'strohhut': rect(g, hl - 4, headT + 1, hw + 8, 2, F.gold[3]); rect(g, hl - 4, headT + 2, hw + 8, 1, F.gold[2]); rect(g, hl + 1, headT - 4, hw - 2, 5, F.gold[3]); rect(g, hl + 1, headT - 1, hw - 2, 2, KC[2]); for (let x = hl - 3; x < hr + 4; x += 3) px(g, x, headT + 1, F.gold[4]); break;
    case 'filzhut': rect(g, hl - 2, headT + 1, hw + 4, 2, KC[1]); rect(g, hl, headT - 4, hw, 5, KC[2]); rect(g, hl, headT - 1, hw, 1, KC[0]); rect(g, hl, headT - 4, 2, 5, KC[3]); line(g, hr - 1, headT - 1, hr + 2, headT - 7, F.herbst[3]); px(g, hr + 2, headT - 7, F.herbst[4]); break;
    case 'kochmuetze': // Bäckermütze: Band und hoher, gefalteter Bausch
      rect(g, hl - 1, headT - 1, hw + 2, 3, KC[2]); rect(g, hl - 1, headT + 1, hw + 2, 1, KC[1]);
      rect(g, hl - 2, headT - 9, hw + 4, 8, KC[3]); rect(g, hl - 1, headT - 10, hw + 2, 1, KC[3]);
      rect(g, hr, headT - 9, 2, 8, KC[2]); for (let x = hl; x < hr; x += 3) { px(g, x, headT - 8, KC[2]); px(g, x, headT - 7, KC[2]); }
      break;
    case 'kapuze':
      if (hinten) rect(g, hl - 1, headT - 2, hw + 2, K.kopfH + 2, KC[2]);
      else { rect(g, hl - 1, headT - 2, hw + 2, 3, KC[2]); rect(g, hl - 1, headT, 2 + (vi > 0 ? 3 : 0), K.kopfH, KC[1]); if (vi === 0) rect(g, hr, headT, 2, K.kopfH, KC[1]); }
      rect(g, tl, torsoT, tw, 2, KC[2]);
      break;
    case 'stirnband': rect(g, hl, headT + 2, hw, 2, KC[2]); rect(g, hl, headT + 3, hw, 1, KC[1]); if (hinten || profil) { px(g, hl - 1, headT + 3, KC[2]); px(g, hl - 2, headT + 5, KC[1]); } break;
  }
  if (ex.has('schal')) { const S = exFarbe('schal', 'gelb'); rect(g, tl, torsoT - 1, tw, 3, S[2]); rect(g, tl, torsoT + 1, tw, 1, S[1]); if (!hinten) { rect(g, cx - 2 + Math.round(s * 3), torsoT + 2, 3, 6, S[2]); px(g, cx - 2 + Math.round(s * 3), torsoT + 7, S[3]); } }

  // ---- 6. vordere Arme + Werkzeug ----
  if (!armHintenL) zeichneArm(pose.armL, schulterL, -1, false);
  if (!armHintenR) handR = zeichneArm(pose.armR, schulterR, 1, false);
  if (handR) zeichneWerkzeug(g, pose.werkzeug, handR, fwdX, vi);

  outline(cv, 0.62);
  return cv;
}

function zeichneHaar(g, stil, vi, o) {
  const { hl, hr, hw, headT, headB, ey, cx, Hr, K, torsoT } = o;
  if (stil === 'glatze') {
    if (vi !== 0) rect(g, vi === 4 ? hl : hl, ey - 1, vi === 4 ? hw : 3, 3, Hr[1]);
    else { rect(g, hl, ey - 1, 1, 3, Hr[1]); rect(g, hr, ey - 1, 1, 3, Hr[1]); }
    px(g, hl + 2, headT + 1, '#ffffff55'); return;
  }
  const hinten = vi >= 3;
  // Kappe
  rect(g, hl - 1, headT - 1, hw + 2, 4, Hr[2]);
  rect(g, hl, headT - 2, hw, 1, Hr[2]);
  rect(g, hl + 1, headT - 2, 4, 1, Hr[3]); rect(g, hl, headT - 1, 2, 1, Hr[3]); px(g, hl + 2, headT, Hr[4]);
  rect(g, hr - 1, headT - 1, 2, 4, Hr[1]);
  if (vi === 4) { rect(g, hl - 1, headT + 2, hw + 2, K.kopfH - 4, Hr[2]); rect(g, hr - 1, headT + 2, 2, K.kopfH - 4, Hr[1]); for (let x = hl; x < hr; x += 3) px(g, x, headT + 4 + (x % 2), Hr[3]); }
  else if (vi === 3) { rect(g, hl - 1, headT + 2, hw - 1, K.kopfH - 4, Hr[2]); rect(g, hl + 2, headT + 4, 3, 1, Hr[3]); }
  else if (vi === 2) { rect(g, hl - 1, headT + 2, cx - hl, 6, Hr[2]); rect(g, hl - 1, headT + 2, 1, 6, Hr[1]); px(g, hr, headT + 2, Hr[2]); }
  else if (vi === 1) { rect(g, hl - 1, headT + 2, 3, 6, Hr[2]); px(g, hr - 1, headT + 3, Hr[2]); rect(g, cx, headT + 2, 3, 1, Hr[2]); }
  else { rect(g, hl - 1, headT + 2, 2, 5, Hr[1]); rect(g, hr, headT + 2, 2, 4, Hr[1]); rect(g, hl + 2, headT + 2, 4, 1, Hr[2]); px(g, hl + 3, headT + 3, Hr[2]); }

  switch (stil) {
    case 'wuschel':
      for (let x = hl - 1; x <= hr + 1; x += 2) px(g, x, headT - 3 - ((x * 7) % 3 === 0 ? 1 : 0), Hr[2]);
      px(g, hl - 2, headT, Hr[2]); px(g, hr + 2, headT + 1, Hr[1]);
      break;
    case 'lang':
      if (vi === 4 || vi === 3) rect(g, hl - 1, headT + 2, hw + 2, K.kopfH + 4, Hr[2]);
      else if (vi === 2) rect(g, hl - 1, headT + 2, cx - hl + 1, K.kopfH + 3, Hr[2]);
      else { rect(g, hl - 2, headT, 3, K.kopfH + 4, Hr[2]); if (vi === 0) rect(g, hr, headT, 3, K.kopfH + 4, Hr[1]); }
      break;
    case 'zopf':
      if (vi >= 2) { const x = vi === 4 ? cx - 1 : vi === 3 ? cx - 2 : hl; rect(g, x, headB - 2, 3, 9, Hr[1]); for (let y = headB - 1; y < headB + 7; y += 2) px(g, x + 1, y, Hr[3]); px(g, x + 1, headB + 7, '#c8383c'); }
      else rect(g, hl - 2, headT + 3, 2, 3, Hr[1]);
      break;
    case 'zoepfe':
      for (const [x, c] of vi === 2 ? [[hl - 1, 1]] : [[hl - 2, 2], [hr + 1, 1]]) { rect(g, x, headT + 3, 2, 10, Hr[c]); px(g, x, headT + 12, '#c8383c'); px(g, x + 1, headT + 12, '#c8383c'); }
      break;
    case 'dutt': {
      const x = vi === 0 ? cx : vi === 1 ? cx - 2 : vi === 2 ? hl + 1 : vi === 3 ? cx - 1 : cx;
      ellipse(g, x, headT - 3, 3.2, 2.6, Hr[2]); px(g, x - 1, headT - 4, Hr[4]);
      break;
    }
    case 'locken':
      blob(g, cx - (vi === 2 ? 2 : 0), headT + 2, hw / 2 + 3, 5.5, Hr, {});
      if (vi < 3) for (let y = headT + 3; y < ey + 4; y += 2) { px(g, hl - 2, y, Hr[2]); if (vi === 0) px(g, hr + 2, y, Hr[1]); }
      if (vi === 0) { rect(g, hl + 2, headT + 3, hw - 4, 1, Hr[2]); }
      if (vi >= 3) blob(g, cx, headT + 5, hw / 2 + 2, 5, Hr, {});
      break;
  }
}

function zeichneWerkzeug(g, w, [hx, hy], fwd, vi) {
  const dir = fwd > 0.3 ? 1 : 0;
  if (w && w.startsWith('axt:')) {
    // Axt in beliebigem Winkel (Grad, 0 = waagerecht nach vorn, 90 = senkrecht nach oben)
    const wk = +w.slice(4) * Math.PI / 180;
    const sx = vi === 0 || vi === 4 ? 0.45 : vi === 2 ? 1 : 0.8; // perspektivische Verkürzung
    const L = 13, ux = Math.cos(wk) * sx, uy = -Math.sin(wk);
    const x0 = hx - ux * 3, y0 = hy - uy * 3, x1 = hx + ux * L, y1 = hy + uy * L;
    line(g, Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1), F.holz[3]);
    line(g, Math.round(x0), Math.round(y0) + 1, Math.round(x1), Math.round(y1) + 1, F.holz[1]);
    // Kopf: Klinge zeigt in Schlagrichtung (senkrecht zum Stiel, nach vorn/unten)
    const nx = Math.sin(wk) * sx, ny = Math.cos(wk);
    for (let i = -1; i <= 4; i++) for (let k = -2; k <= 1; k++) {
      const X = Math.round(x1 + ux * k + nx * i), Y = Math.round(y1 + uy * k + ny * i);
      px(g, X, Y, i >= 3 ? F.stein[4] : i < 0 ? F.stein[1] : F.stein[3]);
    }
    px(g, Math.round(x1), Math.round(y1), '#c43f3a');
    return;
  }
  switch (w) {
    case 'scheit': rect(g, hx - 2, hy - 2, 5, 7, F.holzHell[3]); rect(g, hx - 2, hy - 2, 5, 1, F.holzHell[4]); rect(g, hx + 2, hy - 1, 1, 6, F.rinde[2]); px(g, hx, hy - 2, F.holz[2]); break;
    case 'axt-oben': {
      const ex = hx - 4 - dir * 3, ey2 = hy - 7;
      line(g, hx, hy + 1, ex, ey2, F.holz[3]); line(g, hx + 1, hy + 1, ex + 1, ey2, F.holz[1]);
      rect(g, ex - 3, ey2 - 3, 5, 5, F.stein[3]); px(g, ex - 3, ey2 - 3, F.stein[4]); rect(g, ex - 3, ey2 + 1, 5, 1, F.stein[1]); px(g, ex - 1, ey2 - 1, F.rot || '#c43f3a');
      break;
    }
    case 'axt-vorn': {
      const ex = hx + 2 + dir * 5, ey2 = hy + 7;
      line(g, hx, hy, ex, ey2, F.holz[3]); line(g, hx, hy + 1, ex, ey2 + 1, F.holz[1]);
      rect(g, ex - 1, ey2 - 1, 4, 5, F.stein[3]); px(g, ex + 2, ey2 + 3, F.stein[4]); rect(g, ex - 1, ey2 + 3, 4, 1, F.stein[1]);
      break;
    }
    case 'becher': rect(g, hx - 1, hy - 4, 4, 4, F.tuerkis[2]); rect(g, hx - 1, hy - 4, 4, 1, F.wasser[4]); px(g, hx + 3, hy - 3, F.tuerkis[1]); break;
    case 'brot': rect(g, hx - 2, hy - 3, 5, 3, F.holzHell[3]); px(g, hx - 1, hy - 3, F.holzHell[4]); px(g, hx + 1, hy - 2, F.holz[2]); break;
    case 'harmonika': rect(g, hx - 4, hy - 1, 8, 2, F.stein[4]); for (let i = 0; i < 4; i++) px(g, hx - 3 + i * 2, hy, '#1b1030'); break;
    case 'schnitz': rect(g, hx - 1, hy - 4, 3, 4, F.holzHell[3]); px(g, hx, hy - 5, F.holzHell[3]); px(g, hx + 3, hy - 1, F.stein[4]); px(g, hx + 4, hy - 2, F.stein[4]); break;
    case 'schaufel': line(g, hx, hy, hx + 3, hy + 6, F.holz[2]); rect(g, hx + 2, hy + 6, 4, 3, F.stein[3]); break;
    case 'buch': rect(g, hx - 5, hy - 3, 9, 4, F.dach[2]); rect(g, hx - 1, hy - 3, 1, 4, F.weiss[3]); break;
    case 'loeffel': line(g, hx, hy, hx + 2 + dir * 2, hy + 5, F.holzHell[3]); rect(g, hx + 2 + dir * 2, hy + 5, 2, 2, F.holzHell[2]); break;
    case 'schrauber': line(g, hx, hy, hx + 1 + dir * 2, hy + 5, '#e2762e'); px(g, hx + 1 + dir * 2, hy + 6, F.stein[4]); px(g, hx + 2 + dir * 2, hy + 7, F.stein[3]); break;
    case 'kanne': rect(g, hx - 3, hy - 2, 6, 5, F.tuerkis[2]); rect(g, hx - 3, hy - 2, 6, 1, F.tuerkis[3]); line(g, hx + 3, hy - 1, hx + 6, hy - 4, F.tuerkis[1]); break;
    case 'kanne-kipp': rect(g, hx - 3, hy - 1, 6, 4, F.tuerkis[2]); rect(g, hx - 3, hy - 1, 6, 1, F.tuerkis[3]); line(g, hx + 3, hy + 1, hx + 6, hy + 3, F.tuerkis[1]); px(g, hx + 7, hy + 4, '#a5e6f4'); break;
    case 'besen': line(g, hx - 2, hy - 8, hx + 2, hy + 8, F.holz[3]); rect(g, hx, hy + 8, 6, 3, F.gold[2]); for (let i = 0; i < 6; i++) px(g, hx + i, hy + 11, F.gold[1]); break;
    case 'karte': case 'karte-quer': {
      // gefaltete Wanderkarte: Papier, Wege grün, Bach blau; von hinten nur die weiße Rückseite
      const q = w === 'karte-quer', bw = q ? 11 : 9, bh = q ? 6 : 7, x0 = hx - Math.round(bw / 2), y0 = hy - bh + 1;
      rect(g, x0, y0, bw, bh, vi >= 3 ? '#e9e2cc' : '#f3ecd2');
      rect(g, x0, y0 + bh - 1, bw, 1, '#c9bd98');
      for (let i = 2; i < bw; i += 3) rect(g, x0 + i, y0, 1, bh, vi >= 3 ? '#d8cfb4' : '#ded3b0');
      if (vi < 3) { line(g, x0 + 1, y0 + bh - 2, x0 + bw - 2, y0 + 1, '#5f9a4a'); px(g, x0 + 2, y0 + 2, '#4b8fd0'); px(g, x0 + 3, y0 + 3, '#4b8fd0'); px(g, x0 + bw - 3, y0 + bh - 3, '#c43f3a'); }
      break;
    }
    case 'handy': case 'handy-wisch':
      if (vi >= 3) { rect(g, hx - 1, hy - 3, 4, 6, '#2a2a3a'); break; }
      rect(g, hx - 2, hy - 4, 4, 6, '#2a2a3a'); rect(g, hx - 1, hy - 3, 2, 4, w === 'handy-wisch' ? '#bff7ff' : '#7fe0ff'); px(g, hx - 1, hy - 3, '#ffffff');
      break;
  }
}

function zeichneLiegend(cv, look, pose, K, sk, Hr, T) {
  // Kopf liegt auf dem Kissen, Decke deckt den Körper (die Decke malt das Bett)
  const g = cv.g;
  const cx = MAX - 6, hb = MAY - 4;
  const hw = K.kopfB, hh = K.kopfH;
  const hl = cx - Math.floor(hw / 2), ht = hb - hh;
  rect(g, hl, ht, hw, hh, sk[2]); rect(g, hl, ht + 1, 1, hh - 2, sk[3]); rect(g, hl + hw - 1, ht + 1, 1, hh - 2, sk[1]);
  const ey = ht + Math.round(hh * 0.55);
  for (const x of [cx - 3, cx + 2]) { if (pose.blink) rect(g, x, ey + 1, 1, 1, sk[0]); else rect(g, x, ey, 1, 2, '#1b1030'); }
  px(g, cx, ey + 2, sk[1]);
  rect(g, cx - 1, ey + 4, 2, 1, pose.mund ? '#7a2030' : sk[0]);
  const stil = look.haar?.stil || 'kurz';
  if (stil !== 'glatze') { rect(g, hl - 1, ht - 1, hw + 2, 4, Hr[2]); rect(g, hl, ht - 2, hw, 1, Hr[2]); rect(g, hl + 1, ht - 2, 4, 1, Hr[3]); }
  if (look.bart === 'voll') { rect(g, hl + 1, ey + 2, hw - 2, hb - ey - 2, Hr[2]); rect(g, cx - 1, ey + 4, 2, 1, pose.mund ? '#7a2030' : Hr[0]); }
  if (pose.armR === 'handy') {
    // Arm aus der Decke, Handy vor dem Gesicht
    rect(g, cx + 7, hb - 2, 3, 3, T[2]); rect(g, cx + 6, hb - 6, 3, 5, sk[2]);
    rect(g, cx + 5, ey - 4, 5, 7, '#2a2a3a'); rect(g, cx + 6, ey - 3, 3, 5, pose.werkzeug === 'handy-wisch' ? '#bff7ff' : '#7fe0ff'); px(g, cx + 6, ey - 3, '#fff');
  }
  outline(cv, 0.62);
  return cv;
}
