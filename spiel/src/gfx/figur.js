// Figuren-Baukasten. Ein Aussehen (Look) ist reine Beschreibung, Posen sind Gelenkwinkel.
// Lokal schaut die Figur nach +x, links ist +y, oben +z. Richtung 0..7 dreht in 45°-Schritten:
// 0 = rechts unten, 1 = zum Betrachter, 2 = links unten, 3 = links, 4 = links oben, 5 = weg, 6 = rechts oben, 7 = rechts.
import { backe, kugel, klotz, zyl, stab, box, dreh, dunkler, heller, mische, zufall } from './bake.js';

export const HAUT = [0xffd9b8, 0xf5c396, 0xe0a271, 0xbd7c4c, 0x8d5632, 0x5f3a24];
export const HAARE = [0x2b2024, 0x5a3420, 0x8c5426, 0xc98a35, 0xf0cf6a, 0xb8432a, 0xd9d6d2, 0x3a7f8f, 0xc75d9a, 0x6b53b5];
export const STOFFE = [0xd94f3d, 0xf08a35, 0xf3c53c, 0x6fae45, 0x2f8a5b, 0x2c9aa6, 0x3f74c9, 0x574aa8, 0xa84a94, 0xe67fa5, 0xf2eee3, 0x9a9aa4, 0x4a4754, 0x2a2733, 0x8a5a36, 0xb7c97a];
export const FRISUREN = ['kurz', 'seite', 'locken', 'zopf', 'dutt', 'bob', 'lang', 'iro', 'glatze', 'wuschel'];
export const OBERTEILE = ['shirt', 'pulli', 'jacke', 'karo', 'streifen', 'latz', 'hoodie', 'kleid'];
export const HUETE = ['kein', 'muetze', 'kappe', 'stroh', 'blume', 'kopfhoerer'];

const rad = (g) => g * Math.PI / 180;

// ---------- Posen ----------
// b: Beine [Hüfte, Knie] links/rechts, a: Arme [vor, Ellbogen, seitlich] links/rechts, z: Höhe, neig: Oberkörper, kopf: Nicken
export const POSEN = {
  steh: { n: 2, tempo: 1.1, f: (i) => ({ b: [[0, 0], [0, 0]], a: [[2, 8, 7], [2, 8, 7]], atem: i * 0.5 }) },
  geh: { n: 8, tempo: 11, f: (i) => {
    const s = Math.sin(i / 8 * 2 * Math.PI), c = Math.cos(i / 8 * 2 * Math.PI);
    return { b: [[s * 23, 5 + Math.max(0, c) * 30], [-s * 23, 5 + Math.max(0, -c) * 30]], a: [[-s * 24, 16, 6], [s * 24, 16, 6]], z: Math.abs(c) * 1.4 - 0.7, neig: 3 };
  } },
  sitz: { n: 2, tempo: 1, f: (i) => ({ b: [[84, 86], [84, 86]], a: [[34, 38, 4], [34, 38, 4]], sitz: 1, atem: i * 0.5 }) },
  tipp: { n: 4, tempo: 7, f: (i) => ({ b: [[84, 86], [84, 86]], a: [[42 + (i % 2) * 6, 52, 2], [48 - (i % 2) * 6, 52, 2]], sitz: 1, kopf: 1 }) },
  esse: { n: 4, tempo: 1.6, f: (i) => ({ b: [[84, 86], [84, 86]], a: [[34, 40, 4], i === 1 || i === 2 ? [62, 112, 0] : [40, 60, 2]], sitz: 1 }) },
  werk: { n: 4, tempo: 5, f: (i) => ({ b: [[0, 0], [0, 0]], a: [[44, 34, 2], [[60, 40, 2], [80, 60, 2], [60, 40, 2], [44, 26, 2]][i]], kopf: 1.2, neig: 5 }) },
  hack: { n: 6, tempo: 6, f: (i) => { const w = [150, 165, 165, 110, 40, 40][i]; return { b: [[8, 6], [-10, 6]], a: [[w, 14, -4], [w, 14, -4]], neig: [-4, -6, -6, 6, 16, 16][i], halt: 'axt' }; } },
  gies: { n: 4, tempo: 3, f: (i) => ({ b: [[4, 0], [-4, 0]], a: [[8, 12, 6], [46 + (i % 2) * 4, 16, 2]], neig: 6, kopf: 1, halt: 'kanne' }) },
  buck: { n: 2, tempo: 3, f: (i) => ({ b: [[38, 76], [38, 76]], a: [[40, 10, 4], [52 + i * 10, 8, 4]], neig: 38, z: -5, kopf: 1 }) },
  wink: { n: 4, tempo: 6, f: (i) => ({ b: [[0, 0], [0, 0]], a: [[2, 8, 7], [4, 0, 150 + [0, 14, 0, -14][i]]], laechel: 1 }) },
  tanz: { n: 8, tempo: 7, f: (i) => { const s = Math.sin(i / 8 * 2 * Math.PI), h = Math.abs(Math.sin(i / 4 * Math.PI)); return { b: [[s * 14, 14 * h], [-s * 14, 14 * h]], a: [[20, 60, 60 + s * 50], [20, 60, 60 - s * 50]], z: h * 2.5, dreh: s * 16, laechel: 1 }; } },
  trag: { n: 2, tempo: 1, f: () => ({ b: [[0, 0], [0, 0]], a: [[52, 38, 0], [52, 38, 0]] }) },
  denk: { n: 2, tempo: 0.8, f: (i) => ({ b: [[0, 0], [0, 0]], a: [[30, 62, -6], [48, 108, -4]], atem: i * 0.5 }) },
  red: { n: 4, tempo: 4, f: (i) => ({ b: [[0, 0], [0, 0]], a: [[2, 10, 7], [[20, 40, 10], [44, 60, 14], [34, 50, 22], [44, 66, 12]][i]] }) },
  schlaf: { n: 1, tempo: 1, f: () => ({ b: [[0, 0], [0, 0]], a: [[2, 8, 5], [2, 8, 5]], augenZu: 1 }) },
};

/** Baut die Körper einer Figur. gibt { prims, punkte } zurück. */
export function figurPrims(look, pose = 'steh', i = 0, blick = 0) {
  const P = POSEN[pose] || POSEN.steh, q = P.f(i % P.n), kind = look.kind ? 0.74 : 1;
  const prims = [], punkte = [];
  const haut = look.haut ?? HAUT[1], hosen = look.hose ?? 0x3d5a8a, schuh = look.schuh ?? 0x4a3426;
  const top = look.top ?? 'shirt', tf = look.topF ?? STOFFE[0], tf2 = look.topF2 ?? 0xf2eee3, hf = look.haarF ?? HAARE[1];
  const oh = 11 * kind, uh = 11 * kind, breit = (look.breit ?? 1);
  let hz = (oh + uh + 2.6) + (q.z || 0);
  if (q.sitz) hz = 21;                                       // Sitzfläche auf 17
  const rock = top === 'kleid';
  // Beine
  [1, -1].forEach((s, k) => {
    const [h, kn] = q.b[k], y = s * 3.5 * (0.5 + breit / 2);
    const A = [0, y, hz], B = [Math.sin(rad(h)) * oh, y, hz - Math.cos(rad(h)) * oh];
    const C = [B[0] + Math.sin(rad(h - kn)) * uh, y, B[2] - Math.cos(rad(h - kn)) * uh];
    const g = 100 + k, kurzH = look.hoseStil === 'kurz' || rock;
    prims.push(stab(A, B, 3.7, 3.3, rock ? haut : hosen, { g }), kugel(...B, 3.3, 3.2, 3.3, kurzH ? haut : hosen, { g }), stab(B, C, 3.2, 2.9, kurzH ? haut : hosen, { g: kurzH ? 110 + k : g }));
    const fw = h - kn, fx = C[0] + 1.6, fz = C[2] - 0.6;
    prims.push(...dreh([klotz(fx, y, fz, 5, 3.1, 2.7, schuh, { g: 120 + k, n: 2.8 })], 'y', -fw * 0.7, C));
  });
  // Oberkörper (samt Armen und Kopf, wird gemeinsam geneigt)
  const O = [], op = [], at = q.atem || 0;
  const tz = hz + 10.2, th = kind < 1 ? 8.6 : 11, ty = 6.9 * breit;
  const karo = (u, v, w) => { const a = Math.floor((v + 40) / 3) % 2, b = Math.floor((w + 40) / 3) % 2; return a && b ? dunkler(tf, 0.42) : a || b ? dunkler(tf, 0.2) : null; };
  const stoff = (u, v, w) => {
    if (top === 'karo') return karo(u, v, w);
    if (top === 'streifen') return Math.floor((w + 40) / 3) % 2 ? tf2 : null;
    if (top === 'jacke' || top === 'weste') { if (u > 1 && Math.abs(v) < 2.3 + w * 0.12) return tf2; if (u > 1 && Math.abs(v) < 3.6 + w * 0.12) return heller(tf, 0.22); }
    if (top === 'latz') { if (w < -2 || (u > 0 && w < 4 && Math.abs(v) < 5) || Math.abs(Math.abs(v) - 4) < 1.2) return tf2 && null; return tf2; }
    if (top === 'pulli' && w > 1 && w < 4.5) return tf2;
    if (top === 'schuerze' && u > 0.5 && Math.abs(v) < 5.4 && w < 5) return tf2;
    if (top === 'hoodie' && u > 1 && w < -1 && w > -6 && Math.abs(v) < 4) return dunkler(tf, 0.2);
    if (top === 'anzug') { const b = 0.4 + Math.max(0, w) * 0.35; if (u > 1 && Math.abs(v) < 0.8 && w > -1) return look.schlips ?? 0x9c2f3a; if (u > 1 && w > 0 && Math.abs(v) < b) return 0xf4f1ea; }
    return null;
  };
  const am = top === 'latz' || top === 'schuerze' || top === 'weste' ? tf2 : tf;
  O.push(klotz(0, 0, tz + at * 0.4, 4.7 * (look.bauch ?? 1), ty, th, tf, { g: 130, n: 2.9, tex: stoff }));
  if (top === 'latz') O[O.length - 1].tex = (u, v, w) => (w < -1 || (u > 0 && w < 5 && Math.abs(v) < 4.6) || (Math.abs(Math.abs(v) - 4) < 1.1)) ? null : tf2;
  if (rock) prims.push(zyl(0, 0, hz - 8.5, 8.4, 5.6, 14, tf, { g: 130, qy: 1.12, tex: (u, v, w) => w < -5.4 ? tf2 : null }));
  if (top === 'mantel' && !q.sitz) prims.push(zyl(0, 0, hz - 8, 7.2, 5.4, 15, tf, { g: 130, qy: 1.2, tex: (u, v) => u > 2 && Math.abs(v) < 1 ? dunkler(tf, 0.4) : null }));
  if (top === 'schuerze' && !q.sitz) prims.push(box(3.6, -5.2, hz - 6.5, 1.4, 10.4, 11, tf2, { g: 131, glatt: 1 }));
  if (top === 'hoodie') O.push(kugel(-3.6, 0, tz + th - 2.5, 3.6, 5.2, 3.2, dunkler(tf, 0.12), { g: 132 }));
  if (look.schal) O.push(zyl(0, 0, tz + th - 3, 5, 4.6, 4, look.schal, { g: 133, qy: 1.05 }), stab([4.4, 2.5, tz + th - 1], [5.2, 3.2, tz + 1], 1.6, 1.4, look.schal, { g: 134 }));
  if (look.rucksack) O.push(klotz(-7, 0, tz + 1, 3.6, 5.6, 7.6, look.rucksack, { g: 135, tex: (u, v, w) => w > 1 && w < 2.4 ? dunkler(look.rucksack, 0.35) : null }));
  // Arme
  const sz = tz + th - 3.4, la = 8.6 * kind;
  let hand = null;
  [1, -1].forEach((s, k) => {
    const [vor, eb, seit] = q.a[k], S = [0, s * (ty + 1.1), sz];
    const ri = (a) => { const c = Math.cos(rad(seit)), x = Math.sin(rad(a)), z = -Math.cos(rad(a)); return [x * (seit > 90 ? 1 : 1), s * Math.sin(rad(seit)) * Math.cos(rad(a)), z * c]; };
    const d1 = ri(vor), E = S.map((v, j) => v + d1[j] * la), d2 = ri(vor + eb), H = E.map((v, j) => v + d2[j] * la);
    const g = 140 + k, kurz = ['shirt', 'streifen', 'kleid', 'weste'].includes(top) || look.aermelKurz;
    O.push(kugel(...S, 3, 2.8, 3, am, { g, tex: top === 'karo' ? karo : null }), stab(S, E, 2.9, 2.6, am, { g, tex: top === 'karo' ? karo : null }), kugel(...E, 2.6, 2.6, 2.6, kurz ? haut : am, { g: kurz ? g + 4 : g }), stab(E, H, 2.5, 2.2, kurz ? haut : am, { g: kurz ? g + 4 : g }), kugel(H[0], H[1], H[2], 2.7, 2.6, 2.8, haut, { g: 150 + k }));
    if (k === 1) hand = { H, d: d2 };
  });
  // Hals und Kopf
  const kz = tz + th + (kind < 1 ? 8.6 : 9.4) + at * 0.5 - (q.kopf || 0), kx = 0.6 + (q.kopf || 0) * 0.9;
  O.push(zyl(0, 0, tz + th - 2.5, 3, 2.9, 5, dunkler(haut, 0.12), { g: 160, ohneKante: 0 }));
  const K = [klotz(kx, 0, kz, 7.9, 8, 9, haut, { g: 161, n: 2.7, hell: 0.13 }), kugel(kx - 0.6, 8, kz - 1, 1.7, 1.3, 2.4, haut, { g: 162 }), kugel(kx - 0.6, -8, kz - 1, 1.7, 1.3, 2.4, haut, { g: 163 })];
  haar(K, look.haar ?? 'kurz', hf, kx, kz);
  if (look.bart) {
    const bf = look.bartF ?? hf;
    if (look.bart === 'voll') K.push(klotz(kx + 0.8, 0, kz - 5.2, 7.9, 7.8, 6, bf, { g: 171, n: 2.6, tex: (u, v, w) => (u < -1.5 || (u > 2 && w > 1.6) || w > 4) ? -1 : [null, (zufall(v | 0, w | 0, 3) - 0.5) * 0.14] }));
    else K.push(klotz(kx + 7.4, 0, kz - 3.6, 1.6, 3.8, 1.2, bf, { g: 171, n: 2 }));
  }
  hut(K, look.hut, look.hutF ?? 0xd94f3d, kx, kz, hf);
  if (look.brille) for (const s of [1, -1]) punkte.push({ p: [kx + 8.4, s * 3.5, kz - 0.4], tol: 12, bild: [[-2, -1, look.brille], [2, -1, look.brille], [-1, -2, look.brille], [0, -2, look.brille], [1, -2, look.brille], [-1, 2, look.brille], [0, 2, look.brille], [1, 2, look.brille], [-2, 0, look.brille], [-2, 1, look.brille], [2, 0, look.brille], [2, 1, look.brille]], kopf: 1 });
  // Gesicht
  const dn = 0x241a22, au = look.auge ?? dn;
  for (const s of [1, -1]) {
    const bild = q.augenZu ? [[-1, 1, dunkler(haut, 0.5)], [0, 1, dunkler(haut, 0.5)]] : [[0, -1, au], [0, 0, au], [0, 1, au], [s, -1, 0xffffff], [s, 0, 0xffffff], [s, 1, 0xf0e8e6]];
    punkte.unshift({ p: [kx + 7.6, s * 3.3, kz - 0.4], bild, kopf: 1 });
    if (look.brauen) punkte.push({ p: [kx + 7.6, s * 3.5, kz + 3.6], bild: [[0, 0, dunkler(hf, 0.3)], [-s, 0, dunkler(hf, 0.3)]], tol: 3, kopf: 1 });
  }
  const mu = look.lippen ?? mische(haut, 0x8a2f30, 0.55);
  punkte.push({ p: [kx + 8.4, 0, kz - 2.6], bild: [[0, 0, dunkler(haut, 0.22)], [-1, 0, dunkler(haut, 0.1)]], kopf: 1 });
  if (look.bart !== 'voll') punkte.push({ p: [kx + 7.8, 0, kz - 5.6], bild: q.laechel || look.froh ? [[-2, -1, mu], [-1, 0, mu], [0, 0, mu], [1, 0, mu], [2, -1, mu]] : [[-1, 0, mu], [0, 0, mu], [1, 0, mu]], kopf: 1 });
  else punkte.push({ p: [kx + 8.6, 0, kz - 5.4], bild: [[-1, 0, 0xa8544a], [0, 0, 0xa8544a]], tol: 5, kopf: 1 });
  // Kopf leicht zum Betrachter drehen, damit man auch von der Seite ein Gesicht sieht
  O.push(...(blick ? dreh(K, 'z', blick) : K));
  if (blick) { const a = rad(blick), c = Math.cos(a), si = Math.sin(a); for (const p of punkte) p.p = [p.p[0] * c - p.p[1] * si, p.p[0] * si + p.p[1] * c, p.p[2]]; }
  // In der Hand
  const halt = q.halt || look.halt;
  if (halt && hand) O.push(...inHand(halt, hand.H, hand.d));
  const um = [0, 0, hz - 2];
  let ob = q.neig ? dreh(O, 'y', q.neig, um) : O;
  const kippe = (p) => { if (!q.neig) return p; const a = rad(q.neig), x = p[0], z = p[2] - um[2]; return [x * Math.cos(a) + z * Math.sin(a), p[1], um[2] - x * Math.sin(a) + z * Math.cos(a)]; };
  prims.push(...ob);
  return { prims, punkte: punkte.map(p => ({ ...p, p: kippe(p.p) })), dreh: q.dreh || 0, hoehe: kz + 12 };
}

function haar(K, stil, f, x, z) {
  if (stil === 'glatze') return;
  const str = (n) => (u, v, w) => { const a = Math.atan2(v, u) * n + w * 0.12; return Math.sin(a) > 0.72 ? -0.13 : Math.sin(a) < -0.85 ? 0.1 : 0; };
  const s8 = str(8);
  // Kappe mit Haaransatz: front/seite/hinten = unterste Höhe relativ zur Kopfmitte
  const kappe = (r, front, seite, hinten, extra) => klotz(x - 0.7, 0, z + 1.2, r[0], r[1], r[2], f, { g: 170, n: 2.7, tex: (u, v, w) => {
    const grenze = u > 3.2 ? front + (extra ? extra(v) : 0) : u > -2.5 ? seite : hinten;
    return w < grenze ? -1 : [null, s8(u, v, w)];
  } });
  if (stil === 'kurz') K.push(kappe([9, 9, 9.8], 3.4, 0.6, -5, (v) => (Math.floor(v + 20) % 4 < 2 ? 0 : 0.9)));
  else if (stil === 'seite') K.push(kappe([9.2, 9.1, 10.2], 3.6, 0, -5, (v) => v * 0.42), kugel(x + 5, -3, z + 8.2, 4.4, 6, 3, f, { g: 170, tex: (u, v, w) => [null, s8(u, v, w)] }));
  else if (stil === 'bob') K.push(kappe([9.4, 9.8, 10.2], 2.6, -9.5, -10.5, (v) => Math.abs(v) > 6.4 ? -12 : 0));
  else if (stil === 'lang') K.push(kappe([9.4, 9.7, 10.2], 3.4, -11, -11, (v) => Math.abs(v) > 6.6 ? -14 : Math.abs(v) * -0.12), klotz(x - 6.2, 0, z - 9, 3.6, 8, 11, f, { g: 170, n: 2.6, tex: (u, v, w) => [null, Math.floor(v + 20) % 3 ? 0 : -0.13] }));
  else if (stil === 'zopf') K.push(kappe([9, 9, 9.8], 3.4, 0, -6), kugel(x - 9.4, 0, z + 3, 2.6, 2.6, 2.6, dunkler(f, 0.3), { g: 173 }), stab([x - 10.4, 0, z + 2.4], [x - 12, 0, z - 12], 3.6, 1.6, f, { g: 172, tex: (u, v, w) => [null, Math.floor(w + 40) % 4 ? 0 : -0.18] }));
  else if (stil === 'dutt') K.push(kappe([8.9, 8.9, 9.6], 3.8, 0, -6), kugel(x - 4.5, 0, z + 12, 4.6, 4.8, 4.2, f, { g: 172, tex: (u, v, w) => [null, Math.sin(w * 2.2 + v) > 0.6 ? -0.14 : 0] }));
  else if (stil === 'iro') { K.push(kappe([8.3, 8.3, 9.2], 5, 2, -4)); for (let i = 0; i < 6; i++) K.push(kugel(x + 6 - i * 2.8, 0, z + 9.5 + Math.sin(i / 5 * 3.1) * 3, 2.6, 2, 5, heller(f, 0.1), { g: 172 })); }
  else if (stil === 'locken' || stil === 'wuschel') {
    const n = stil === 'locken' ? 46 : 26, r = stil === 'locken' ? 3.1 : 4;
    K.push(kappe([8.6, 8.6, 9.4], 4, 0, -6));
    for (let i = 0; i < n; i++) { const a = i * 2.399, h = 1 - i / n * 1.12, q = Math.sqrt(Math.max(0, 1 - h * h)), dx = Math.cos(a) * q, dy = Math.sin(a) * q; if (dx > 0.35 && h < 0.42) continue; K.push(kugel(x - 0.8 + dx * 9, dy * 9, z + 1.6 + h * 9.6, r, r, r, zufall(i, 4) > 0.6 ? heller(f, 0.09) : f, { g: 180 + i % 5, hell: (zufall(i) - 0.5) * 0.1 })); }
  }
}
function hut(K, art, f, x, z, hf) {
  if (!art || art === 'kein') return;
  if (art === 'muetze') K.push(klotz(x - 0.6, 0, z + 6.2, 9.4, 9.4, 8, f, { g: 190, n: 2.4, tex: (u, v, w) => w < -4 ? -1 : [w < -0.5 ? heller(f, 0.2) : null, Math.floor(Math.atan2(v, u) * 6 + 40) % 2 ? 0 : -0.09] }), kugel(x - 0.6, 0, z + 15.5, 2.6, 2.6, 2.6, heller(f, 0.4), { g: 191 }));
  if (art === 'kappe') K.push(klotz(x - 0.6, 0, z + 5.4, 9.3, 9.3, 7.4, f, { g: 190, n: 2.5, tex: (u, v, w) => w < -2 ? -1 : (u > 5 && Math.abs(v) < 2.5 && w > 0 && w < 4.5 ? 0xf2eee3 : null) }), klotz(x + 9.4, 0, z + 4, 5.4, 6.6, 1.1, dunkler(f, 0.2), { g: 191, n: 2.4 }));
  if (art === 'stroh') K.push(zyl(x - 0.5, 0, z + 4.6, 15, 14, 1.6, f, { g: 190, tex: (u, v) => Math.floor(Math.hypot(u, v)) % 3 ? null : dunkler(f, 0.16) }), zyl(x - 0.5, 0, z + 6, 8.8, 7.6, 7, f, { g: 191, tex: (u, v, w) => w < -1 ? 0x9c3b2e : null }));
  if (art === 'baecker') K.push(zyl(x - 0.5, 0, z + 5, 9, 9, 5, 0xf4f1ea, { g: 190 }), klotz(x - 0.5, 0, z + 13.5, 10.6, 10.6, 5.6, 0xffffff, { g: 191, n: 2.3, tex: (u, v) => [null, Math.floor(Math.atan2(v, u) * 4 + 40) % 2 ? 0 : -0.07] }));
  if (art === 'blume') for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; K.push(kugel(x + Math.cos(a) * 9, Math.sin(a) * 9, z + 6, 2.3, 2.3, 2.3, [0xf3c53c, 0xe67fa5, 0xf2eee3][i % 3], { g: 190 + i % 3 })); }
  if (art === 'kopfhoerer') { for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; K.push(kugel(x - 0.8, Math.cos(a) * 9.8, z + Math.sin(a) * 11.4, 1.5, 1.5, 1.5, 0x3a3745, { g: 190 })); } for (const s of [1, -1]) K.push(kugel(x - 0.8, s * 9.4, z - 0.6, 3.4, 1.9, 3.8, f, { g: 191 })); }
  if (art === 'cowboy') K.push(zyl(x - 0.5, 0, z + 4.8, 14, 13.4, 1.5, f, { g: 190, qy: 0.9 }), klotz(x - 0.5, 0, z + 9, 8.4, 7.6, 6, dunkler(f, 0.05), { g: 191, n: 3, tex: (u, v, w) => w < -2.6 ? dunkler(f, 0.45) : null }));
}
function inHand(art, H, d) {
  const P = (l) => [H[0] + d[0] * l, H[1] + d[1] * l, H[2] + d[2] * l];
  if (art === 'axt') { const a = P(-5), b = P(17); return [stab(a, b, 1.2, 1.2, 0xa8743c, { g: 200 }), box(b[0] - 3, b[1] - 1.2, b[2] - 3, 8, 2.4, 6, 0xc9d2da, { g: 201 })]; }
  if (art === 'kanne') return [zyl(H[0] + 3, H[1], H[2] - 8, 4.4, 4, 7, 0x3f9aa8, { g: 200 }), stab([H[0] + 6, H[1], H[2] - 6], [H[0] + 14, H[1], H[2] - 1], 1.3, 1, 0x3f9aa8, { g: 201 })];
  if (art === 'tasse') return [zyl(H[0] + 2, H[1], H[2] - 1, 2, 2.3, 4.4, 0xf4f1ea, { g: 200 })];
  if (art === 'korb') return [zyl(H[0], H[1], H[2] - 9, 4.6, 6, 6, 0xb98142, { g: 200, tex: (u, v, w) => (Math.floor(w + 20) + Math.floor(Math.atan2(v, u) * 4 + 20)) % 2 ? null : 0x94622e }), kugel(H[0], H[1], H[2] - 3, 4.4, 4.4, 2, 0xc9a06a, { g: 201 })];
  if (art === 'stock') return [stab([H[0] + 1, H[1], H[2] + 3], [H[0] + 2, H[1], 1], 1.1, 1, 0x7a4f2c, { g: 200 })];
  if (art === 'tablet') return [box(H[0], H[1] - 1, H[2] - 1, 1.6, 9, 7, 0x2a2f3d, { g: 200, tex: (u, v, w, s) => s === 1 ? [0x7fe3ff, 0, 255] : null })];
  return [];
}

const BLICK = [16, 0, -16, -28, 0, 0, 0, 28];
const lager = new Map();
let lz = 0;
/** Fertiges Sprite einer Figur (wird zwischengespeichert). */
export function figurSprite(look, pose, i, richtung) {
  if (!look._k) Object.defineProperty(look, '_k', { value: ++lz, enumerable: false });
  const P = POSEN[pose] || POSEN.steh; i %= P.n;
  const k = look._k + pose + i + '/' + richtung;
  let s = lager.get(k); if (s) return s;
  const f = figurPrims(look, pose, i, BLICK[richtung]), w = richtung * 45 + f.dreh, a = w * Math.PI / 180, c = Math.cos(a), si = Math.sin(a);
  s = backe(dreh(f.prims, 'z', w), { punkte: f.punkte.map(p => ({ ...p, p: [p.p[0] * c - p.p[1] * si, p.p[0] * si + p.p[1] * c, p.p[2]] })) });
  s.hoehe = f.hoehe;
  lager.set(k, s);
  return s;
}
export const figurLagerGroesse = () => lager.size;
