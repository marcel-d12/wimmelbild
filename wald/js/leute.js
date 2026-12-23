'use strict';
/* Figuren im Habbo-Stil: große Köpfe, schwarze Kontur, Drei-Viertel-Ansicht.
   Richtungen: 0 = nach rechts vorne, 1 = links vorne, 2 = links hinten, 3 = rechts hinten */
const Leute = (() => {
  const { mul } = PX;
  const W = 72, H = 116, AX = 34, AY = 104;
  let C, P, part, sx = 0, cw = W, ch = H;                // sx: seitlicher Versatz, damit sich Köpfe anlehnen können; cw, ch: Zeichenfläche
  const K = 0x17110f;
  const px = (x, y, c, p) => { x = Math.round(x + sx); y = Math.round(y); if (x < 1 || y < 1 || x >= cw - 1 || y >= ch - 1) return; C[y * cw + x] = c; P[y * cw + x] = p || part; };
  const next = () => ++part;
  function el(cx, cy, rx, ry, c, pw = 2, clip) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const a = Math.abs((x + .5 - cx) / rx), b = Math.abs((y + .5 - cy) / ry); if (a ** pw + b ** pw > 1) continue;
      if (clip && !clip(x, y)) continue; px(x, y, typeof c === 'function' ? c(x, y, (x + .5 - cx) / rx, (y + .5 - cy) / ry) : c);
    }
  }
  function limb(x0, y0, x1, y1, w0, w1, c) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5) + 1;
    for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, w = (w0 + (w1 - w0) * t) / 2; for (let yy = Math.ceil(y - w); yy < y + w; yy++) for (let xx = Math.ceil(x - w); xx < x + w; xx++) { if ((xx + .5 - x) ** 2 + (yy + .5 - y) ** 2 > w * w + .6) continue; px(xx, yy, xx + .5 - x > w * .35 ? mul(c, .78) : c); } }
  }
  function poly(rows, y0, c) { rows.forEach((r, j) => { for (let x = r[0]; x < r[1]; x++) px(x, y0 + j, typeof c === 'function' ? c(x, y0 + j, (x - r[0]) / (r[1] - r[0])) : c); }); }

  // Locken: kleine versetzte Bögen statt Punkte; unter einer Mütze liegt das Haar enger an
  const curls = h => (x, yy, a, b) => { const r = Math.floor(yy / 3), m = (((x + (r & 1 ? 1 : 0)) % 3) + 3) % 3, n = yy - r * 3, s = a > .55 || b > .66 ? .82 : 1; return mul(h, s * (m === 2 && n || n === 2 && m ? .84 : !m && !n && a < .25 && b < .1 ? 1.16 : 1)); };
  const covered = o => o.hat && o.hat !== 'antlers' && o.hat !== 'muffs', afro = (o, y) => covered(o) ? el(33, y - 2, 15.6, 14, curls(o.hair)) : el(33, y - 5, 18, 17, curls(o.hair));
  function hairBack(o, y, B) {
    const h = o.hair, s = o.style, d = mul(h, .8); next();
    if (s === 'long') { if (!B) el(27, y + 9, 11, 21, (x, yy) => (x + (yy >> 3)) % 5 === 0 ? d : h, 3); }
    if (s === 'bun') el(B ? 34 : 27, y - 15, 6, 6, (x, yy, a, b) => a + b > .5 ? d : h);
    if (s === 'pony' && !B) { el(19, y - 2, 5, 6, h); el(16, y + 7, 4.5, 11, (x) => x % 3 ? h : d); }
    if (s === 'afro') afro(o, y);
    if (s === 'pigtails') { el(18, y + 7, 4.5, 8, h); el(B ? 48 : 45, y + 7, 4, 8, d); }
  }
  function head(o, y, B, f) {
    const sk = o.skin, sd = mul(sk, .8), hr = o.hair, hd = mul(hr, .74), hl = mul(hr, 1.28), s = o.style, cx = 34;
    hairBack(o, y, B); next();
    if (!B) {
      el(cx, y, 12, 13, (x, yy, a, b) => a > .72 || b > .78 ? sd : sk, 2.6);
      const rose = PX.mix(sk, 0xe8564a, .3); for (const [a, b] of [[29, 5], [30, 5], [31, 5], [30, 6], [43, 5], [44, 5], [43, 6]]) px(a, y + b, rose);
      // Augen, Nase, Mund
      if (f.joy) { const e = mul(sk, .36); for (const [a, b] of [[31, 3], [32, 2], [33, 1], [34, 2], [35, 3], [39, 3], [40, 2], [41, 1], [42, 2], [43, 3]]) px(a, y + b, e); }
      else if (f.sleep) { const e = mul(sk, .38); for (const [a, b] of [[32, 1], [33, 2], [34, 2], [35, 1], [40, 1], [41, 2], [42, 1]]) px(a, y + b, e); }
      else if (f.blink) { for (let i = 0; i < 4; i++) px(32 + i, y + 2, mul(sk, .5)); for (let i = 0; i < 3; i++) px(40 + i, y + 2, mul(sk, .5)); }
      else {
        const lid = f.look ? 1 : 0, g = f.gaze === 1 ? -1 : 0, w = 0xffffff, i1 = o.eye || 0x2a1c18, i2 = 0x1a1210;   // gaze 1: Blick geht nach hinten oben, zum Fenster
        for (let j = lid; j < 4; j++) { const up = g && j > 1; px(32, y + j, g && !up ? i2 : w); px(33, y + j, g && !up ? i1 : w); px(34, y + j, g ? w : i1); px(35, y + j, g ? w : i2); px(40, y + j, g && !up ? i2 : w); px(41, y + j, g ? (up ? w : i1) : i1); px(42, y + j, g ? w : i2); }
        if (!g) { px(34, y + lid, w); px(41, y + lid, w); } if (lid) { for (let i = 0; i < 4; i++) px(32 + i, y, mul(sk, .66)); for (let i = 0; i < 3; i++) px(40 + i, y, mul(sk, .66)); } if (o.fem) for (let i = 0; i < 5; i++) { px(31 + i, y - 1, K); if (i < 4) px(39 + i, y - 1, K); } }
      for (let i = 0; i < 4; i++) { px(32 + i, y - 4, hd); if (i < 3) px(40 + i, y - 4, hd); }
      px(38, y + 4, sd); px(38, y + 5, sd); px(37, y + 5, sd); if (o.nose) for (const [a, b] of [[37, 3], [38, 3], [37, 4], [38, 4], [39, 4], [37, 5], [38, 5], [39, 5]]) px(a, y + b, b === 3 && a === 37 ? 0xffb0a0 : 0xe03a34);
      const m = o.fem ? 0xb5313c : mul(sk, .48);
      if (f.mouth === 1) { for (let i = 0; i < 4; i++) { px(35 + i, y + 8, 0x5a1218); px(35 + i, y + 9, 0x8c2630); } px(35, y + 7, 0xffffff); px(36, y + 7, 0xffffff); px(37, y + 7, 0xffffff); }
      else if (f.mouth === 2) { px(34, y + 7, m); for (let i = 0; i < 4; i++) px(35 + i, y + 8, m); px(39, y + 7, m); } else if (f.mouth === 3) { for (let i = 0; i < 2; i++) { px(36 + i, y + 7, 0x7a1f28); px(36 + i, y + 8, 0x5a1218); } } else for (let i = 0; i < 4; i++) px(35 + i, y + 8, m);
      if (o.beard) { const bc = o.beard; next(); el(cx + 1, y + 7, 11, 7, (x, yy) => PX.hash(x, yy) < .2 ? mul(bc, .8) : bc, 2.4, (x, yy) => yy > y + 6 && !(yy > y + 6 && yy < y + 10 && x > 34 && x < 39) || (yy > y + 2 && x < 26)); }
      if (o.glasses) { const g = o.glasses; for (const a of [31, 39]) for (let i = 0; i < 6; i++) { px(a + i, y - 2, g); px(a + i, y + 5, g); if (i < 6) { px(a, y - 2 + i, g); px(a + 5, y - 2 + i, g); } px(a, y + 4, g); px(a + 5, y + 4, g); } for (let i = 24; i < 31; i++) px(i, y, g); }
      next(); el(25, y + 2, 2.6, 3.6, (x) => x > 25 ? sd : sk);
      next();
      const cap = (lim, side) => el(cx, y - 2, 13.4, 14.2, (x, yy, a, b) => b < -.55 && a < .1 && a > -.6 ? hl : a > .6 ? hd : (x + (yy >> 2)) % 6 === 0 && b > -.4 ? hd : hr, 2.5, (x, yy) => yy < lim(x) || (x < side && yy < y + 1 + (24 - x)));
      if (s === 'short') cap(x => y - 6 - (x > 38 ? 1 : 0) + ((x >> 1) % 2), 24);
      if (s === 'side') cap(x => y - 9 + Math.abs(x - 42) * .33, 25);
      if (s === 'messy') { cap(x => y - 5 - (x % 5 < 2 ? 2 : 0), 25); for (let i = 0; i < 7; i++) { px(24 + i * 3, y - 16 - (i % 2), hr); px(25 + i * 3, y - 16, hr); } }
      if (s === 'long') cap(x => y - 9 + Math.abs(x - 38) * .55, 26);
      if (s === 'bob') { cap(x => y - 4, 26); next(); el(25, y + 3, 5, 10, (x) => x > 27 ? hd : hr, 3); }
      if (s === 'bun' || s === 'pony' || s === 'pigtails') cap(x => y - 8 + Math.abs(x - 40) * .35, 25);
      if (s === 'afro') el(32, y - 8, 15, 9, curls(hr), 2.2, (x, yy) => yy < y - 5 + (x % 3 ? 0 : 1));
      if (s === 'half') el(cx, y - 1, 13, 13, hr, 2.5, (x, yy) => x < 25 && yy > y - 5 && yy < y + 5);
    } else {
      el(cx, y, 12, 13, (x, yy, a, b) => a > .7 ? sd : sk, 2.6);
      next(); el(43, y + 2, 2.4, 3.6, sd); next();
      if (s === 'half') el(cx, y, 13, 13, hr, 2.5, (x, yy) => yy > y - 3 && yy < y + 7);
      else el(cx - .5, y - 1.5, 13.6, 14.4, (x, yy, a, b) => b < -.45 && a < .2 && a > -.5 ? hl : a > .55 ? hd : (x + (yy >> 3)) % 5 === 0 && b > -.35 ? hd : hr, 2.5, (x, yy) => yy < y + (s === 'short' || s === 'side' ? 6 : 9) || x < 44 && yy < y + 9);
      if (s === 'long') { next(); el(33, y + 13, 13, 19, (x, yy) => x > 41 ? hd : (x + (yy >> 3)) % 5 === 0 ? hd : hr, 3); }
      if (s === 'bob') { next(); el(33, y + 4, 14, 10, (x) => x > 41 || x % 5 === 0 ? hd : hr, 3); }
      if (s === 'pony') { next(); el(31, y + 1, 4.5, 5, h2(hr)); el(29, y + 12, 5, 12, (x) => x % 3 ? hr : hd); }
      if (s === 'afro') { next(); afro(o, y); }
    }
    const t = o.hat, hc = o.hatc || 0xd43d3d;
    if (t === 'beanie') { next(); el(cx - .5, y - 5, 14, 13, (x, yy, a) => a > .5 ? mul(hc, .78) : x % 4 === 0 ? mul(hc, .88) : hc, 2.4, (x, yy) => yy < y - 8); next(); poly(Array.from({ length: 5 }, () => [20, 48]), y - 9, (x) => x % 3 ? mul(hc, 1.18) : hc); next(); el(33, y - 20, 4, 4, 0xfaf5e8); }
    if (t === 'santa') { next(); el(cx - 2, y - 7, 13, 13, (x, yy, a) => a > .4 ? 0xa92a2a : 0xd43d3d, 2, (x, yy) => yy < y - 7); el(20, y - 12, 6, 7, 0xb93030); next(); poly(Array.from({ length: 5 }, () => [20, 48]), y - 9, 0xfaf5e8); next(); el(16, y - 5, 3.5, 3.5, 0xffffff); }
    if (t === 'cap') { next(); el(cx - .5, y - 5, 13.6, 12, (x, yy, a) => a > .4 ? mul(hc, .78) : hc, 2.4, (x, yy) => yy < y - 6); if (!B) { next(); el(42, y - 6, 9, 3, mul(hc, .85)); } }
    if (t === 'chef') { next(); el(cx, y - 21, 14, 8.5, (x, yy, a) => a > .4 ? 0xd5d9e2 : x % 7 === 0 ? 0xe2e5ec : 0xffffff, 2.4); next(); poly(Array.from({ length: 9 }, () => [23, 46]), y - 17, (x) => x > 39 ? 0xd5d9e2 : 0xffffff); }
    if (t === 'antlers') { const q = 0x9a6238; for (const [a, b, d, e, w] of [[27, -12, 23, -24, 3.4], [25, -18, 18, -21, 2.8], [41, -12, 45, -24, 3.4], [43, -18, 50, -21, 2.8]]) { next(); limb(a, y + b, d, y + e, w, w * .8, q); } next(); for (let a = Math.PI + .25; a < 6.03; a += .05) for (let k = 0; k < 2; k++) px(33.5 + Math.cos(a) * (13 + k), y - 1 + Math.sin(a) * (13.6 + k), 0xc9303a); }
    if (t === 'muffs') { next(); for (let a = Math.PI; a < 6.283; a += .05) for (let k = 0; k < 2; k++) px(33.5 + Math.cos(a) * (13.5 + k), y - 2 + Math.sin(a) * (14 + k), mul(hc, .7)); el(B ? 45 : 23, y + 2, 5.5, 6, (x, yy) => PX.hash(x, yy) < .25 ? mul(hc, 1.15) : hc, 2.4); if (B) el(22, y + 2, 3.5, 5, hc); }
    if (t === 'deer') {                                  // Detektivmütze mit Schirm vorn und hinten
      const q = hc, k = (x, yy) => ((x >> 2) + (yy >> 2)) & 1 ? mul(q, .78) : q; next(); el(B ? 21 : 47, y - 6, 8, 3.2, mul(q, .66)); el(B ? 46 : 20, y - 6, 6.5, 3, mul(q, .66));
      next(); el(cx - .5, y - 5, 13.8, 13, (x, yy, a) => a > .5 ? mul(k(x, yy), .8) : k(x, yy), 2.3, (x, yy) => yy < y - 6); next(); el(30, y - 18.5, 3.6, 2.4, mul(q, .7)); el(37, y - 18.5, 3.6, 2.4, mul(q, .7)); el(33.5, y - 18.5, 1.6, 1.8, mul(q, 1.2));
    }
    if (t === 'tiara') { next(); for (let a = Math.PI + .3; a < 5.98; a += .05) for (let k = 0; k < 2; k++) px(33.5 + Math.cos(a) * (13 + k), y - 1 + Math.sin(a) * (13.4 + k), k ? 0xffe9a8 : 0xe3b04b); for (const [a, b] of [[34, -17], [29, -16], [39, -16]]) { px(a, y + b, 0xffffff); px(a, y + b + 1, 0xcfe6ff); } }
    if (t === 'phones') { next(); for (let a = Math.PI; a < 6.283; a += .05) for (let k = 0; k < 2; k++) px(33.5 + Math.cos(a) * (13.5 + k), y - 2 + Math.sin(a) * (14 + k), hc); el(B ? 45 : 23, y + 2, 4, 5.5, hc); }
  }
  const h2 = c => (x, y, a) => a > .3 ? mul(c, .78) : c;

  // Armhaltungen: ferner Ellbogen x y, Hand x y | naher Ellbogen, Hand | Bewegung der nahen Hand
  const ARMS = {
    hold: [49, 9, 44, 6, 27, 11, 36, 7, 0, 0], drink: [50, 6, 44, -4, 27, 8, 36, -3, 0, 0], lap: [48, 10, 43, 15, 25, 10, 35, 16, 0, 0], knit: [48, 9, 45, 9, 27, 11, 36, 10, 2, -1],
    write: [49, 9, 52, 12, 28, 11, 42, 13, 2, 0], warm: [50, 6, 55, 5, 30, 9, 47, 7, 0, 1], sing: [49, 9, 46, 8, 27, 11, 36, 9, 0, 0], deco: [49, 8, 50, 13, 28, 10, 41, 13, 3, 1],
    toast: [49, 9, 46, 10, 33, 8, 54, -1, 0, -1], chin: [49, 11, 52, 14, 31, 13, 40, -2, 0, 0], stretch: [51, -8, 41, -27, 17, -7, 29, -28, 0, -1], adjust: [48, 10, 45, 14, 16, 1, 22, -11, 0, 0], nap: [49, 13, 44, 15, 27, 13, 45, 14, 0, 0],
    roast: [48, 9, 47, 12, 31, 9, 48, 5, 0, 0], waltz: [50, 4, 55, 1, 30, 7, 53, 7, 0, 0], point: [48, 10, 45, 14, 34, 1, 57, -9, 0, 1], offer: [50, 7, 56, 5, 33, 9, 55, 9, 0, 0],
    pet: [48, 10, 44, 14, 26, 10, 38, 18, 4, 0], reach: [51, -2, 53, -14, 25, 9, 26, 17, 0, 0], hug: [51, 4, 58, 3, 25, 10, 35, 16, 0, 0], play: [49, 9, 50, 11, 28, 11, 40, 11, 5, 1],
  };
  const NORD = ['..x..x..', '.x.xx.x.', 'x..xx..x', '.xx..xx.', 'x..xx..x', '.x.xx.x.', '..x..x..'];

  function draw(o, st) {
    C = new Uint32Array(W * H); P = new Uint8Array(W * H); part = 0;
    const B = st.back, flo = st.pose === 'floor', knie = st.pose === 'knie', sit = st.pose === 'sit' || flo, walk = st.pose === 'walk', kid = o.kid ? 1 : 0, f = st.f | 0;
    const legL = kid ? 15 : 24, torL = kid ? 19 : 25, bob = walk && (f & 1) ? -1 : st.dance ? -(f & 1) * 2 : 0;
    const hip = AY - (flo ? 9 : knie ? 16 : sit ? 21 : legL) + bob, sh = hip - torL + (st.lean ? 2 : 0), hy = sh - 11 + (st.laugh ? (f & 1) : 0) + (st.arm === 'nap' ? 10 : st.arm === 'stretch' ? -1 : st.look || st.sleep ? 2 : 0) + (st.nod ? 1 : 0);
    const c = o.top, c2 = o.top2 || mul(c, .7), leg = o.legs, shoe = o.shoes || 0x3a2a24, sk = o.skin;
    const long = o.coat || o.dress;
    // Beine
    if (flo) {
      const k = kid ? -4 : 0; next(); if (B) el(34, AY - 6, 15 + k, 6, leg, 2.4);
      else { limb(29, hip, 19 - k, AY - 5, 9, 8, mul(leg, .84)); limb(19 - k, AY - 5, 38, AY - 2, 8, 6.5, mul(leg, .86)); next(); el(41, AY - 2, 5, 3, mul(shoe, .9), 2.6); next(); limb(40, hip, 52 + k, AY - 5, 9, 8, leg); limb(52 + k, AY - 5, 33, AY - 1, 8, 6.5, leg); next(); el(29, AY - 1, 5, 3, shoe, 2.6); }
      if (long) { next(); el(35, AY - 7, 15 + k, 7, (x, y, a) => a > .5 ? mul(o.skirt || c, .78) : o.skirt || c, 2.4); }
    } else if (sit) {
      if (!B) { const L = (dx, dy, k) => { next(); limb(30 + dx, hip - 2 + dy, 42 + dx, hip + 4 + dy, 9, 9, mul(leg, k)); limb(42 + dx, hip + 5 + dy, 42 + dx, hip + 19 + dy - kid * 6, 8, 7, mul(leg, k * .92)); next(); el(44 + dx, hip + 22 + dy - kid * 6, 6, 3.4, shoe, 2.6); }; L(6, -3, .84); L(-3, 1, 1); if (long) { next(); limb(30, hip - 2, 42, hip + 3, 13, 13, c); } }
      else { next(); el(34, hip, 12, 6, leg, 2.6); }
    } else if (knie) {                                   // ein Knie am Boden, der andere Fuß steht vorn
      const m = mul(leg, .84); next(); limb(38, hip, 50, hip + 1, 9, 8.5, m); limb(50, hip + 1, 50, AY - 5, 8, 7, m); next(); el(52, AY - 2, 5.6, 3.2, mul(shoe, .84), 2.6); next(); limb(30, hip, 32, AY - 5, 9.5, 8.5, leg); limb(32, AY - 5, 21, AY - 4, 8, 7, leg); next(); el(18, AY - 4, 3.6, 4.2, shoe, 2.6);
      if (long) { next(); poly(Array.from({ length: 11 }, (_, j) => [23 - (j * .3 | 0), 45 + (j * .3 | 0)]), hip - 2, (x, y, t) => t > .74 ? mul(c, .74) : c); }
    } else {
      const sw = walk ? [6, 0, -6, 0][f & 3] : 0, dir = B ? -1 : 1, lift = walk ? [0, 3, 0, 0][f & 3] : 0, lift2 = walk ? [0, 0, 0, 3][f & 3] : 0;
      const L = (x, s, k, lf) => { next(); const fx = x + s, fy = AY - 4 + s * .5 * dir - lf + (x > 34 ? (B ? 2 : -2) : 0) + (B ? -1 : 1); limb(x, hip, (x + fx) / 2, (hip + fy) / 2, 9.5, 8.5, mul(leg, k)); limb((x + fx) / 2, (hip + fy) / 2, fx, fy, 8.5, 7.5, mul(leg, k)); next(); el(fx + (B ? .5 : 1.5), fy + 2, B ? 4.6 : 5.6, 3.2, mul(shoe, k), 2.6); };
      if (B) { L(39, -sw, .82, lift2); L(30, sw, 1, lift); } else { L(39, -sw, .82, lift2); L(29, sw, 1, lift); }
      if (long) { next(); const l = o.dress ? legL * .62 : legL * .7; poly(Array.from({ length: l | 0 }, (_, j) => [23 - (j * .16 | 0), 45 + (j * .16 | 0)]), hip - 2, (x, y, t) => t > .72 ? mul(o.dress && o.skirt || c, .74) : o.dress && (x % 6 === 0) ? mul(o.skirt || c, .86) : o.skirt || c); }
    }
    // Arme
    const A = st.arm || 'down', ay = sh + 5, sleeve = o.short ? sk : c;
    const arm = (x, ex, ey, hx, hy2, k, front) => { next(); limb(x, ay, ex, ey, 7.5, 7, mul(c, k)); limb(ex, ey, hx, hy2, 7, 6, mul(sleeve, k)); next(); el(hx, hy2, 3.4, 3.3, mul(sk, k)); };
    const swg = walk ? [-5, 0, 5, 0][f & 3] : 0, Q = ARMS[A], g = f & 1;
    const far = () => {
      if (Q) arm(45, Q[0], ay + Q[1], Q[2], ay + Q[3] - (A === 'reach' ? g * 2 : 0), .84);
      else if (A === 'down' || A === 'sip' || A === 'phone' || A === 'wave' && B) { sit ? arm(45, 47, ay + 9, 46, ay + 16, .82) : arm(45, 47 - swg * .4, ay + 9, 46 - swg, ay + 19, .82); }
      else if (A === 'wave') arm(45, 51, ay - 2, 51 + (f & 1 ? 3 : -1), ay - 14, .86);
      else if (A === 'cheer') arm(45, 50, ay - 5, 50, ay - 17 - (f & 1) * 2, .86);
      else if (A === 'clap') arm(45, 48, ay + 8, 45 - (f & 1) * 1, ay + 6, .86);
      else if (A === 'type') arm(45, 49, ay + 8, 52, ay + 9 + (f & 1), .84);
      else arm(45, 48, ay + 8, 51, ay + 9, .84);                                  // carry, read, tray
    };
    const near = () => {
      if (Q) arm(24, Q[4], ay + Q[5], Q[6] + g * Q[8], ay + Q[7] + g * Q[9], 1);
      else if (A === 'down' || (A === 'wave' && !B)) { sit ? arm(24, 23, ay + 10, 27, ay + 17, 1) : arm(23, 21 + swg * .4, ay + 9, 22 + swg, ay + 19, 1); }
      else if (A === 'wave') arm(23, 17, ay - 2, 16 + (f & 1 ? 3 : -1), ay - 14, 1);
      else if (A === 'cheer') arm(23, 17, ay - 5, 17, ay - 17 - (f & 1) * 2, 1);
      else if (A === 'clap') arm(24, 28, ay + 10, 40 + (f & 1) * 3, ay + 7, 1);
      else if (A === 'sip') arm(24, 28, ay + 9, 40, ay - 3, 1);
      else if (A === 'phone') arm(24, 27, ay + 10, 40, ay + 6, 1);
      else if (A === 'type') arm(24, 28, ay + 11, 42, ay + 12 - (f & 1), 1);
      else arm(24, 28, ay + 11, 41, ay + 12, 1);
    };
    const item = () => {
      const I = st.item; if (!I) return; next();
      const y = A === 'sip' ? ay - 5 : ay + 6, x = A === 'sip' ? 42 : 47;
      if (I === 'mug') { const m = o.mug || 0xc9303a, u = 40, v = A === 'drink' ? ay - 9 : A === 'hold' ? ay + 1 : y - 3; const X = A === 'toast' ? 57 : A === 'drink' || A === 'hold' ? u : 47; poly(Array.from({ length: 9 }, (_, j) => [X - 4, X + 5 + (j > 1 && j < 6 ? 2 : 0)]), A === 'toast' ? ay - 8 - g : v, (a, b) => { b -= A === 'toast' ? ay - 8 - g : v; return b === 0 ? 0xfff6e6 : a > X + 4 ? mul(m, .8) : (b === 4 && (a - X) % 3 === 0) || (b === 5 && (a - X + 1) % 3 === 0) ? 0xffffff : a > X + 2 ? mul(m, .84) : m; }); }
      if (I === 'knit') {                               // Schal wächst über die Knie, darüber gekreuzte Nadeln
        const yc = st.yarn || o.yarn || 0xc9303a, e = j => Math.max(0, Math.min(17, j) - 7) * .5 | 0; poly(Array.from({ length: st.len === undefined ? 19 : 7 + st.len * 5 }, (_, j) => [35 + e(j), 46 + e(j)]), ay + 8, (a, b) => ((b - ay) >> 1) % 4 === 3 ? 0xf6ecd8 : (a + b) & 1 ? mul(yc, .84) : yc);
        next(); for (let i = 0; i < 17; i++) for (const k of [0, 1]) { px(35 + i - g, ay + 10 - i * .62 - g + k, k ? 0x8a6a3a : 0xfff0c8); px(48 - i + g, ay + 10 - i * .62 + g + k, k ? 0x8a6a3a : 0xfff0c8); }
      }
      if (I === 'pen') { for (let i = 0; i < 9; i++) { px(43 + g + i * .4, ay + 12 - i, i > 6 ? 0xe58fa0 : 0xf0c040); px(44 + g + i * .4, ay + 12 - i, i > 6 ? 0xc96f80 : 0xc99a28); } }
      if (I === 'song') { poly(Array.from({ length: 11 }, (_, j) => [35 + (j >> 3), 49 + (j >> 3)]), ay - 1, (a, b) => a === 42 ? 0xd8ccb0 : (b - ay) % 3 === 1 && a % 7 > 1 ? 0x8a8478 : 0xfffaf0); }
      if (I === 'light') { poly(Array.from({ length: 8 }, () => [39, 43]), ay - 1, a => a > 41 ? 0xe0d2b0 : 0xfff6e0); next(); poly([[38, 44], [37, 45]], ay + 6, 0xe3b04b); for (const [a, b, k] of [[40, -3, 0xffb52e], [41, -3, 0xffb52e], [40, -4, 0xfff0a0], [41, -4, 0xffd34d], [40, -5, 0xffd34d], [41, -6 + g, 0xffb52e]]) px(a, ay + b, k); }
      if (I === 'cookie') { el(44, ay + 7, 4, 3.6, 0xd2924e); for (const [a, b, k] of [[42, 6, 0xffffff], [44, 5, 0xd23b3b], [46, 7, 0x4fa35a], [43, 8, 0xffffff]]) px(a, ay + b, k); }
      if (I === 'log') { for (const [d, e] of [[3, 3], [0, 0]]) { next(); limb(33, ay + 9 - e, 53, ay + 5 - e, 7, 7, 0x7a4a28); next(); el(54, ay + 5 - e, 3, 3.6, (a, b, u, v) => Math.hypot(u, v) < .45 ? 0xb5834a : 0xdcab6a); } }
      if (I === 'orb') { el(54, ay - 20 - g * 2, 4, 4, (a, b, u, v) => u < -.1 && v < -.1 ? 0xffb0a0 : u > .4 ? 0x9c2028 : 0xd0303a); px(54, ay - 25 - g * 2, 0xe3b04b); }
      if (I === 'cup') { poly([[x - 3, x + 4], [x - 3, x + 6], [x - 3, x + 6], [x - 3, x + 4], [x - 2, x + 3], [x - 2, x + 3]], y - 2, (a, b) => a > x + 3 ? 0xd8d0c0 : 0xfffaf0); }
      if (I === 'togo') { poly(Array.from({ length: 10 }, (_, j) => [x - 3 + (j > 6 ? 1 : 0), x + 4 - (j > 6 ? 1 : 0)]), y - 4, (a, b) => b < y - 2 ? 0x3a2a24 : b < y + 1 || b > y + 3 ? 0xfffaf0 : 0xc4693d); }
      if (I === 'tray') { el(50, y + 2, 12, 4, (a, b, u, v) => v < -.2 ? 0xe9eef2 : 0xaab4bd, 2); next(); poly([[42, 48], [42, 48], [42, 48], [43, 47], [43, 47]], y - 5, 0xfffaf0); next(); poly([[50, 57], [49, 58], [49, 58], [49, 58], [50, 57]], y - 6, (a, b) => b < y - 4 ? 0xd7263d : 0xf4c95d); }
      if (I === 'dirty') { el(50, y + 2, 12, 4, 0xaab4bd, 2); next(); poly([[44, 50], [44, 50], [45, 49]], y - 3, 0xfffaf0); next(); poly([[50, 58], [51, 57]], y - 1, 0xffffff); }
      if (I === 'cake') { el(48, y + 3, 11, 4, 0xffffff, 2); next(); poly(Array.from({ length: 10 }, () => [40, 57]), y - 8, (a, b) => b < y - 5 ? 0xf2a7c8 : b === y - 3 ? 0xd7263d : 0xf7e7c6); for (const a of [43, 48, 53]) { px(a, y - 9, 0x3a86a8); px(a, y - 10, 0x3a86a8); px(a, y - 11, 0x3a86a8); px(a, y - 12, 0xffd34d); px(a, y - 13, f & 1 ? 0xfff0a0 : 0xffb52e); } }
      if (I === 'phone') { poly(Array.from({ length: 9 }, () => [41, 47]), ay - 1, (a, b) => a > 41 && a < 46 && b > ay - 1 && b < ay + 7 ? 0x8fd6ff : 0x222230); }
      if (I === 'book') { poly(Array.from({ length: 10 }, (_, j) => [39 + (j >> 2), 55 + (j >> 2)]), ay + 1, (a) => Math.abs(a - 48) < 1 ? 0x7d2430 : a < 48 ? 0xc0392b : 0xa93226); }
      if (I === 'snow') { el(A === 'cheer' ? 17 : 46, A === 'cheer' ? ay - 21 : y, 4, 4, 0xf4f8ff); }
      if (I === 'bag') { poly(Array.from({ length: 14 }, () => [40, 52]), y + 8, (a, b) => b < y + 10 ? 0xffffff : a > 48 ? 0x8f3040 : 0xc24a3f); px(44, y + 6, K); px(48, y + 6, K); px(44, y + 7, K); px(48, y + 7, K); }
      if (I === 'gift') { poly(Array.from({ length: 12 }, () => [41, 54]), y - 6, (a, b) => a > 45 && a < 49 || b === y - 3 ? 0xffd977 : 0x3a86a8); }
      if (I === 'cloth') el(44, ay + 14, 5, 3, 0xf6ecd8);
      if (I === 'letter') { const u = A === 'point' ? 54 : 41, v = A === 'point' ? ay - 15 : ay + 3; poly(Array.from({ length: 9 }, () => [u, u + 13]), v, (a, b) => { a -= u + 6; b -= v; return Math.abs(b - 5) < 2 && Math.abs(a) < 2 ? 0xd23b3b : Math.abs(b - 4 + Math.abs(a) * .6) < .6 ? 0xc9bfa6 : 0xfffaf0; }); }
      if (I === 'plane') { const u = A === 'cheer' ? 12 : 44, v = A === 'cheer' ? ay - 25 : ay + 2; for (let i = 0; i < 13; i++) for (let j = 0; j <= i >> 2; j++) px(u + 13 - i, v + j + (i >> 2) * .5, j ? 0xffffff : 0xcfd8ea); }
      if (I === 'stick') { for (let i = 0; i < 20; i++) px(47 + i, ay + 6 - i * .42, 0x7a4a28); next(); el(67, ay - 3, 3, 3.4, (a, b, u, v) => v > .3 ? 0xd9a463 : 0xfffaf0); }
      if (I === 'blanket') { const q = 0xb52b30; poly(Array.from({ length: 13 }, () => [38, 57]), ay + 5, (a, b) => a % 6 === 0 || (b - ay) % 5 === 0 ? 0xf3e6cc : (a + b) & 1 ? mul(q, .82) : q); }
      if (I === 'lupe') { for (let i = 0; i < 9; i++) for (const k of [0, 1]) px(53 + i * .5 + k, ay + 9 - i, k ? 0x8a5a34 : 0x5a3420); next(); el(60, ay - 5, 7.4, 7.4, (a, b, u, v) => Math.hypot(u, v) > .72 ? 0xe3b04b : u + v < -.45 && u + v > -.85 ? 0xffffff : 0xb9dcf2); }
      if (I === 'ring') { poly([[54, 63], [53, 64], [53, 64], [53, 64], [54, 63]], ay + 3, (a, b) => b < ay + 4 ? 0xf6ecd8 : 0x8d2430); next(); for (const [a, b, k] of [[57, 1, 0xe3b04b], [60, 1, 0xe3b04b], [57, 2, 0xe3b04b], [60, 2, 0xb98a3a], [58, 0, 0xffffff], [59, 0, 0xcfe6ff], [58, -1, 0xcfe6ff], [59, -1, 0xffffff]]) px(a, ay + b, k); }
      if (I === 'blech') { el(47, ay + 9, 17, 5.6, (a, b, u, v) => v > .55 || Math.abs(u) > .9 ? 0x6a737e : 0x9aa3ad, 3); for (const [a, b] of [[36, 7], [42, 6], [48, 6], [54, 6], [38, 10], [44, 10], [50, 10], [56, 9]]) { el(a, ay + b, 2.4, 1.7, 0xd2924e); px(a - 1, ay + b - 1, 0xffffff); } }
      if (I === 'schal') { const q = st.yarn || 0xc9303a; poly(Array.from({ length: 22 }, (_, j) => j < 7 ? [38, 57] : [40, 50]), ay + 4, (a, b) => { const j = b - ay - 4; return j > 19 ? (a & 1 ? q : 0xf6ecd8) : (j >> 1) % 4 === 3 ? 0xf6ecd8 : (a + b) & 1 ? mul(q, .84) : q; }); }
      if (I === 'karotte') { const u = A === 'reach' ? 56 : 46, v = A === 'reach' ? ay - 20 : ay + 5; limb(u, v, u + 11, v - 2, 5, 2, 0xf08a24); for (const [a, b] of [[-3, -2], [-4, 0], [-3, 1], [-2, -3]]) px(u + a, v + b, 0x4fa35a); }
      if (I === 'blatt') { const u = A === 'reach' ? 49 : 41, v = A === 'reach' ? ay - 28 : ay + 1; poly(Array.from({ length: 12 }, () => [u, u + 10]), v, (a, b) => { a -= u; b -= v; return a > 1 && a < 8 && b > 1 && b < 9 ? (b > 6 ? 0x7fb070 : Math.abs(a - 4.5) + Math.abs(b - 4) < 2.6 ? 0xe8842e : 0xbcd8ee) : 0xfffaf0; }); }
      if (I === 'stern') { const q = st.yarn || 0xe3b04b, u = A === 'reach' ? 54 : A === 'offer' ? 58 : 48, v = A === 'reach' ? ay - 21 : A === 'offer' ? ay + 1 : ay + 9; el(u, v, 6, 6, (a, b, x, y) => { x = Math.abs(x); y = Math.abs(y); return Math.min(x, y) * 1.9 + Math.max(x, y) * .72 > .74 && Math.abs(x - y) * 1.5 + Math.max(x, y) * .75 > .74 ? mul(q, .5) : x + y < .5 ? 0xfff2c0 : (a + b) & 1 ? q : mul(q, 1.22); }); }
      if (I === 'glocke') { const u = A === 'wave' ? 17 : 52, v = A === 'wave' ? ay - 24 : ay - 4; poly([[u, u + 2], [u - 1, u + 3], [u - 2, u + 4], [u - 2, u + 4], [u - 3, u + 5], [u - 4, u + 6]], v, (a) => a < u ? 0xffe9a8 : a > u + 2 ? 0xb98a3a : 0xe3b04b); px(u + (f & 1 ? 2 : -1), v + 6, 0x8a5a2a); px(u + (f & 1 ? 3 : 0), v + 6, 0x8a5a2a); }
      if (I === 'papier') { const u = A === 'cheer' ? 17 : 46, v = A === 'cheer' ? ay - 21 : ay + 9; el(u, v, 3.4, 3.2, (a, b) => (a * 3 + b * 5) % 4 < 1 ? 0xc9c2b2 : 0xfffaf0); }
      if (I === 'bone') { el(47, ay + 6, 5, 4, 0xc98a4a); px(46, ay + 5, 0xffffff); px(48, ay + 6, 0xd23b3b); }
    };
    const torso = () => {
      next(); const w0 = kid ? 24 : 23, w1 = kid ? 43 : 45;
      poly(Array.from({ length: torL + 2 }, (_, j) => { const e = j < 2 ? 3 - j * 1.5 | 0 : 0, t = o.fem && j > 8 && j < 17 ? 1 : 0; return [w0 + e + t, w1 - e - t]; }), sh, (x, y, t) => {
        let k = c; const j = y - sh;
        if (o.pat === 'stripes' && (j >> 2) % 2) k = c2; if (o.pat === 'check' && ((x >> 2) + (j >> 2)) % 2) k = c2; if (o.pat === 'dots' && x % 5 === 0 && j % 5 === 2) k = c2; if (o.pat === 'band' && j > 8 && j < 13) k = c2;
        if (o.pat === 'xmas') { if (j > 6 && j < 9) k = (x + j) % 3 ? c2 : 0xffffff; if (j === 12) k = x % 3 ? 0xffffff : c2; }
        if (o.pat === 'nordic') { if (j > 2 && j < 10 && NORD[j - 3][x & 7] === 'x') k = c2; else if ((j === 1 || j === 11) && x & 1) k = c2; else if (j === 14 && x % 4 === 0) k = c2; }
        if (o.pat === 'tree') { const m = Math.abs(x - (B ? 33 : 36)), q = j - 5; if (q >= 0 && q < 11) { if (q < 9 && m <= ((q % 4) * .9 + q * .32)) k = (x + j) % 4 ? 0x3f9a5a : 0xffe28a; else if (q > 8 && m < 1) k = 0x7a4a28; } if ((j === 2 || j === 18) && x % 3 === 0) k = 0xffffff; }
        if (o.pat === 'open' && !B) { const m = Math.abs(x - 37); if (m < 5) k = c2; else if (m < 6) k = mul(c, .6); }
        if (o.pat === 'suspend' && (Math.abs(x - 29) < 1 || Math.abs(x - 41) < 1)) k = c2;
        return t > .74 ? mul(k, .74) : t < .12 ? mul(k, 1.1) : k;
      });
      if (!B && !o.scarf) { for (let i = 0; i < 6; i++) { px(33 + i, sh, sk); if (i > 0 && i < 5) px(33 + i, sh + 1, sk); if (i > 1 && i < 4) px(33 + i, sh + 2, mul(sk, .8)); } }
      if (o.apron) { next(); const q = o.apron; poly(Array.from({ length: torL - 5 + (sit ? 0 : 9) }, (_, j) => j < 9 ? [29, 43] : [24, 45]), sh + 6, (x, y, t) => B ? (x > 32 && x < 37 ? mul(q, .8) : -1) === -1 ? c : q : t > .75 ? mul(q, .78) : (y - sh > 16 && y - sh < 22 && x > 30 && x < 40) ? mul(q, .85) : q); }
      if (o.scarf) { next(); el(35, sh + 1, 10, 4, (x) => x % 4 < 2 ? o.scarf : mul(o.scarf, 1.25), 2.6); if (!B) { next(); limb(30, sh + 4, 30, sh + 15, 5, 5, o.scarf); } }
      if (st.throw && sit && !B) {                       // Wolldecke über den Knien
        const q = st.throw, plaid = (x, y) => { const a = (x + 60) % 9, b = (y + ((x - 23) >> 1)) % 9; return (a === 1 || b === 1) && (x + y) & 1 ? 0xf3e6cc : a > 5 && b > 5 ? mul(q, .66) : a > 5 || b > 5 ? mul(q, .82) : q; };
        next(); if (flo) el(35, AY - 7, kid ? 14 : 18, 8, plaid, 2.6); else { const n = kid ? 17 : 22; poly(Array.from({ length: n }, (_, j) => [23 + Math.max(0, j - 5) * .85 | 0, (kid ? 45 : 47) + Math.min(j, 6) | 0]), hip - 6, (x, y, t) => y - hip > n - 9 ? ((x & 1) ? mul(q, .8) : 0xf3e6cc) : t > .84 ? mul(plaid(x, y), .8) : plaid(x, y)); }
      }
      if (st.shawl) {                                    // Decke um die Schultern
        const q = st.shawl, w = kid ? 1 : 0; next(); poly(Array.from({ length: torL - 3 }, (_, j) => [20 + w + (j < 3 ? 3 - j : 0), 48 - w - (j < 3 ? 3 - j : 0)]), sh - 1, (x, y, t) => { if (!B && Math.abs(x - 37) < 2 + (y - sh) * .16) return o.top; const a = (x + 60) % 8, b = (y - sh + 40) % 8, k = (a === 1 || b === 1) && (x + y) & 1 ? 0xf3e6cc : a > 4 && b > 4 ? mul(q, .66) : a > 4 || b > 4 ? mul(q, .82) : q; return y - sh > torL - 7 ? (x & 1 ? mul(q, .8) : 0xf3e6cc) : t > .82 ? mul(k, .78) : k; });
      }
      if (o.pack && B) { next(); el(33, sh + 13, 9, 11, (x, y, a, b) => b > .1 && b < .22 ? mul(o.pack, .6) : a > .5 ? mul(o.pack, .75) : o.pack, 3); }
    };
    if (B) { item(); far(); near.call ? (A !== 'down' && A !== 'wave' && A !== 'cheer' ? near() : 0) : 0; torso(); if (A === 'down' || A === 'wave' || A === 'cheer') near(); sx = st.tilt | 0; head(o, hy + (sx ? 1 : 0), B, st); sx = 0; }
    else { far(); torso(); sx = st.tilt | 0; head(o, hy + (sx ? 1 : 0), B, st); sx = 0; if (A !== 'sip') { item(); near(); } else { near(); item(); } }
    // Konturen
    const out = new Uint32Array(W * H).fill(0xffffffff), w = W;
    let x0 = W, x1 = 0, y0 = H, y1 = 0;
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, p = P[i];
      if (!p) { if (P[i - 1] || P[i + 1] || P[i - w] || P[i + w]) out[i] = K; else continue; }
      else { const a = P[i + 1], b = P[i + w]; out[i] = (a && a !== p) || (b && b !== p) ? mul(C[i], .5) : C[i]; }
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    // zuschneiden, ggf. spiegeln; -1 = durchsichtig
    const sw = x1 - x0 + 1, shh = y1 - y0 + 1, col = new Int32Array(sw * shh).fill(-1), dep = new Int16Array(sw * shh);
    for (let y = 0; y < shh; y++) for (let x = 0; x < sw; x++) { const v = out[(y + y0) * w + (st.flip ? x1 - x : x0 + x)]; if (v !== 0xffffffff) { col[y * sw + x] = v; dep[y * sw + x] = AY - (y + y0) + (sit && y + y0 > hip - 4 && !B ? 14 : 0); } }
    return { w: sw, h: shh, ax: st.flip ? x1 - AX : AX - x0, ay: AY - y0, col, dep };
  }
  const cache = new Map();
  function get(o, st) {
    const k = o.key + '|' + st.dir + st.pose + st.f + (st.arm || '') + (st.item || '') + (st.blink ? 'b' : '') + (st.mouth | 0) + (st.lean ? 'l' : '') + (st.look ? 'k' : '') + (st.dance ? 'd' : '') + (st.laugh ? 'h' : '') + (st.sleep ? 's' : '') + (st.joy ? 'j' : '') + (st.gaze ? 'g' + st.gaze : '') + (st.nod ? 'n' : '') + (st.shawl ? 'S' + st.shawl : '') + (st.tilt || '') + '/' + (st.throw || '') + (st.len === undefined ? '' : 'L' + st.len) + (st.yarn || '');
    let s = cache.get(k); if (!s) { if (cache.size > 1600) cache.clear(); st.back = st.dir > 1; st.flip = st.dir === 1 || st.dir === 2; cache.set(k, s = draw(o, st)); } return s;
  }

  // Tiere
  function fox(pose, f, B, c, y) {
    const d = mul(c, .76), l = mul(c, 1.14), w = 0xfff4e2, dk = 0x3a2420;
    const ear = (x, yy) => { next(); for (let i = 0; i < 7; i++) for (let j = 0; j <= i >> 1; j++) { px(x - j, yy + i, i < 3 ? dk : c); px(x + j, yy + i, i < 3 ? dk : i > 3 && j < 2 && !B ? 0x6b3a2a : c); } };
    const head = (x, yy, wink) => {
      ear(x - 5, yy - 12); ear(x + 4, yy - 12); next(); el(x, yy, 8.4, 6.6, (a, b, u, v) => !B && v > .12 && Math.abs(u) > .28 - v * .3 ? w : v < -.55 ? l : u > .6 ? d : c, 2.2);
      if (!B) { next(); el(x + 5, yy + 3, 5, 2.8, (a, b, u, v) => v > -.1 ? w : c); px(x + 9, yy + 1, dk); px(x + 10, yy + 1, dk); px(x + 10, yy + 2, dk); px(x + 1, yy - 1, wink ? c : dk); px(x + 1, yy, dk); if (wink) { px(x, yy, dk); px(x + 2, yy, dk); } px(x + 6, yy - 1, dk); px(x + 6, yy, dk); }
    };
    if (pose === 'sleep') { next(); el(32, y - 7, 13, 7.5, (a, b, u, v) => v > .4 ? d : v < -.5 ? l : c, 2.3); ear(41, y - 17); ear(47, y - 16); next(); el(44, y - 7, 6.5, 5.5, c); next(); limb(24, y - 4, 44, y - 2, 7, 6, d); next(); el(47, y - 3, 5, 3.4, w); px(43, y - 7, dk); px(44, y - 7, dk); px(47, y - 7, dk); }
    else if (pose === 'sit') { next(); limb(26, y - 5, 14, y - 6 - (f & 1) * 2, 8, 9, d); el(12, y - 7 - (f & 1) * 2, 4.6, 4.4, w); next(); el(32, y - 9, 8, 10, (a, b, u, v) => u < -.4 ? d : c); limb(38, y - 12, 39, y - 1, 6, 4.4, (c)); next(); limb(39, y - 5, 39.5, y - 1, 4.4, 4.4, dk); if (!B) { next(); el(39, y - 15, 4, 5, w); } head(39, y - 23, f === 2); }
    else { const q = [[4, -4], [0, 0], [-4, 4], [0, 0]][f & 3], h = 12; next(); limb(41, y - h, 41 + q[1], y - 1 + (B ? -2 : 2), 4.6, 3.6, mul(dk, .9)); limb(27, y - h, 27 + q[0], y - 1 + (B ? 2 : -2), 4.6, 3.6, mul(dk, .9)); next(); limb(24, y - h - 3, 9, y - h - 2 - (f & 1) * 2, 7, 9.5, c); el(7, y - h - 2 - (f & 1) * 2, 4.8, 4.4, w); next(); limb(26, y - h - 2 + (B ? 3 : -1), 42, y - h - 2 + (B ? -3 : 3), 11, 11, c); next(); limb(38, y - h, 38 + q[0], y - 5, 5, 4, c); limb(38 + q[0], y - 5, 38 + q[0], y, 4, 3.8, dk); limb(25, y - h, 25 + q[1], y - 5, 5, 4, c); limb(25 + q[1], y - 5, 25 + q[1], y, 4, 3.8, dk); head(47, y - h - 9 + (B ? -4 : 2), 0); }
  }
  function beast(kind, pose, f, dir, c) {
    const k = 'B' + kind + pose + f + dir + c; let s = cache.get(k); if (s) return s;
    C = new Uint32Array(W * H); P = new Uint8Array(W * H); part = 0; const d = mul(c, .76), B = dir > 1, y = AY, cat = kind === 'cat';
    if (kind === 'fox') fox(pose, f, B, c, y);
    else if (pose === 'sleep' && !cat) {
      next(); limb(22, y - 5, 16, y - 2, 4, 3, d); next(); el(30, y - 8, 14, 8.5, (x, yy, a, b) => b > .45 ? d : b < -.5 ? mul(c, 1.12) : c, 2.3); next(); limb(40, y - 3, 52, y - 1, 5, 4.5, mul(c, .9)); next(); el(43, y - 9, 8, 7, (x, yy, a, b) => b < -.45 ? mul(c, 1.12) : c, 2.2); next(); el(51, y - 6, 5, 3.6, mul(c, 1.18)); px(55, y - 8, K); px(54, y - 8, K); px(55, y - 7, K); for (const [a, b] of [[45, -9], [46, -8], [47, -8], [48, -9]]) px(a, y + b, K); next(); el(39, y - 9, 3.4, 6, d); next(); limb(36, y - 13, 38, y - 3, 2.6, 2.6, 0xc9303a);
    } else if (pose === 'sleep') {                         // eingerollte Katze: getigert, helle Schnauze, Schwanz um die Pfoten gelegt
      const t = mul(c, .64), l = mul(c, 1.12), w = 0xfff4e6, ohr = (x, yy) => { next(); for (let i = 0; i < 5; i++) for (let j = 0; j <= i; j++) { px(x - (i >> 1) + j, yy + i, !B && i > 1 && j > 0 && j < i ? 0xe0a098 : c); } };
      next(); el(32, y - 7, 13, 7.6, (x, yy, a, b) => b > .5 ? d : yy < y - 5 && (x + (yy >> 2)) % 5 < 2 ? t : b < -.55 ? l : c); ohr(39, y - 18); ohr(47, y - 18); next(); el(43, y - 9, 7.4, 6, (x, yy, a, b) => b < -.45 && (x === 41 || x === 43 || x === 45) ? t : b < -.5 ? l : c);
      if (!B) { el(44, y - 6, 3.4, 2.4, w); px(44, y - 7, 0xd46a7a); for (const [a, b] of [[38, -10], [39, -9], [40, -9], [41, -10], [46, -10], [47, -9], [48, -9], [49, -10]]) px(a, y + b, K); } next(); limb(21, y - 5, 27, y - 2, 4, 4, c); limb(27, y - 2, 38, y - 1.5, 4, 3.4, c); for (const x of [25, 26, 30, 31, 35]) for (let j = -4; j < 1; j++) if (P[(y + j) * W + x] === part) C[(y + j) * W + x] = t; limb(39, y - 1.5, 41, y - 1.5, 3.4, 2.8, w);
    }
    else if (pose === 'sit') { next(); limb(27, y - 4, 20, y - 9 - (f & 1) * 4, 4, 4, d); next(); el(33, y - 9, 8, 10, (x, yy) => cat && yy % 5 < 2 && x < 33 ? mul(c, .66) : c); limb(38, y - 8, 39, y - 1, 5, 5, c); if (cat && !B) el(39, y - 1.6, 2.4, 1.6, 0xfff4e6); next(); el(37, y - 21, 8, 7, (x, yy, a, b) => !B && b > .2 && a > -.1 ? 0xfff1df : cat && b < -.4 && x > 33 && x < 41 && x % 2 ? mul(c, .66) : c); for (let i = 0; i < 4; i++) for (let j = 0; j <= i; j++) { px(30 + j, y - 30 + i, c); px(42 + j * (1), y - 30 + i, d); } if (!B) { px(37, y - 22, K); px(37, y - 23, K); px(42, y - 22, K); px(42, y - 23, K); px(40, y - 19, 0xd46a7a); } }
    else { const s4 = [[4, -4], [0, 0], [-4, 4], [0, 0]][f & 3], h = cat ? 8 : 13; next(); limb(41, y - h, 41 + s4[1], y - 1 + (B ? -2 : 2), 5, 4, d); limb(27, y - h, 27 + s4[0], y - 1 + (B ? 2 : -2), 5, 4, d); next(); cat ? limb(23, y - h - 4, 15, y - h - 17 + (f & 1), 4, 3, c) : limb(23, y - h - 4, 16, y - h - 12 - (f & 1) * 3, 5, 3, c); next(); limb(26, y - h - 3 + (B ? 3 : -1), 42, y - h - 3 + (B ? -3 : 3), cat ? 11 : 13, cat ? 11 : 13, (cat ? c : c)); next(); limb(38, y - h, 38 + s4[0], y, 5, 4, c); limb(25, y - h, 25 + s4[1], y, 5, 4, c); const hx = 46, hy = y - h - 11 + (B ? -4 : 2); next(); el(hx, hy, cat ? 7 : 8, cat ? 6.4 : 7, c); if (cat) { for (let i = 0; i < 4; i++) for (let j = 0; j <= i; j++) { px(hx - 6 + j, hy - 9 + i, c); px(hx + 2 + j, hy - 9 + i, d); } } else { next(); el(hx - 6, hy + 1, 3, 6, d); if (!B) { next(); el(hx + 6, hy + 3, 5, 3.4, mul(c, 1.15)); px(hx + 10, hy + 1, K); px(hx + 9, hy + 1, K); } } if (!B) { px(hx + 1, hy - 1, K); px(hx + 1, hy, K); px(hx + 5, hy - 1, K); px(hx + 5, hy, K); if (cat) px(hx + 4, hy + 2, 0xd46a7a); } next(); if (!cat) { poly([[38, 44], [38, 44]], y - h - 5, 0xd43d3d); } }
    const flip = dir === 1 || dir === 2, out = { w: W, h: H, ax: flip ? W - 1 - AX : AX, ay: AY, col: new Int32Array(W * H).fill(-1), dep: new Int16Array(W * H) };
    for (let yy = 1; yy < H - 1; yy++) for (let x = 1; x < W - 1; x++) { const i = yy * W + x, p = P[i]; let v; if (!p) { if (P[i - 1] || P[i + 1] || P[i - W] || P[i + W]) v = K; else continue; } else { const a = P[i + 1], b = P[i + W]; v = (a && a !== p) || (b && b !== p) ? mul(C[i], .55) : C[i]; } const j = yy * W + (flip ? W - 1 - x : x); out.col[j] = v; out.dep[j] = AY - yy + 6; }
    cache.set(k, out); return out;
  }
  // Schimmel im Galopp, von der Seite; f = Phase 0 bis 3. Dahinter weht der Umhang der Reiterin
  const HUFE = [                                         // je Bein: Knie x y, Huf x y; erst die fernen, dann die nahen
    [-2, [[92, -30, 104, -21], [30, -27, 17, -17], [96, -36, 109, -29], [27, -32, 12, -23]]],
    [0, [[95, -27, 103, -12], [31, -27, 18, -20], [87, -21, 90, -1], [36, -22, 24, -11]]],
    [-1, [[82, -20, 73, -4], [51, -20, 55, -2], [85, -25, 74, -15], [54, -25, 63, -8]]],
    [1, [[89, -27, 82, -14], [46, -19, 43, -1], [94, -33, 91, -18], [38, -20, 30, -1]]]];
  const pferde = {};
  function pferd(f, links) {
    const k = f + (links ? 'l' : 'r'); if (pferde[k]) return pferde[k]; cw = 132; ch = 128; C = new Uint32Array(cw * ch); P = new Uint8Array(cw * ch); part = 0;
    const y = 118, [b, L] = HUFE[f], w = 0xf1f4fb, d = 0xc3cde6, q = y - 40 + b * 2, wh = f & 1 ? 3 : 0;
    // Umhang, Schweif
    next(); for (let i = 0; i < 34; i++) { const h = 7 + i * .42, m = q - 34 + i * .5 + Math.sin(i / 5 + f * 1.6) * 2.4; for (let j = -h / 2; j < h / 2; j++) px(56 - i, m + j, j > h * .28 ? 0x4f6fae : (i + f * 3) % 9 < 2 ? 0x86a6de : 0x6a8cc9); }
    next(); limb(32, q - 9, 20, q - 7 - wh, 6, 8, d); limb(20, q - 7 - wh, 8, q + 2 - wh, 8, 4, d); limb(26, q - 9, 14, q - 9 - wh, 3, 2.5, 0xe6ebf6);
    const bein = (l, c, v) => { const [kx, ky, hx, hy] = l; next(); limb(v ? 80 : 42, q + 2, kx, y + ky, v ? 11 : 14, 7, c); limb(kx, y + ky, hx, y + hy - 3, 6, 4.6, c); next(); el(hx + 1, y + hy - 1.5, 3.4, 2.6, 0x4a4f62, 2.6); };
    bein(L[0], d, 1); bein(L[1], d, 0);
    next(); limb(42, q - 3, 80, q - 2, 26, 24, (w)); el(40, q - 3, 13, 14, (x, yy, u, v) => v > .55 ? d : w); el(82, q - 2, 11.5, 13.5, (x, yy, u, v) => v > .5 ? d : w); for (let x = 46; x < 78; x++) for (let j = 6; j < 12; j++) if (P[(q + j | 0) * cw + x] === part) C[(q + j | 0) * cw + x] = d;
    next(); limb(84, q - 7, 99, q - 28, 19, 12, w); next(); limb(98, q - 30, 113, q - 20, 12.5, 8.5, w); el(114, q - 19, 5, 4.6, 0xd9c6cc); px(116, q - 20, 0x6a5060); px(105, q - 29, K); px(106, q - 29, K); px(105, q - 28, K); px(112, q - 16, 0x8a7080); px(113, q - 16, 0x8a7080);
    next(); for (const e of [[94, -41], [99, -41]]) for (let j = 0; j < 7; j++) for (let i = -(j >> 1); i <= j >> 1; i++) px(e[0] + i, q + e[1] + j, i ? w : 0xe0b8c0);
    next(); for (let i = 0; i < 9; i++) limb(97 - i * 2.2, q - 36 + i * 3.4, 86 - i * 2.4 - wh, q - 37 + i * 4 + (i & 1), 4.4, 2, i & 1 ? 0xdde3f0 : 0xcdd6ea);
    // Zaumzeug, Satteldecke
    next(); for (let i = 0; i < 9; i++) px(106 + i * .3, q - 32 + i * 1.4, 0xb52b30); for (let i = 0; i < 40; i++) px(110 - i, q - 17 + Math.sin(i / 40 * Math.PI) * 5, 0xb52b30); el(56, q - 9, 13, 10, (x, yy, u, v) => Math.max(Math.abs(u), Math.abs(v)) > .8 ? 0xe3b04b : 0xb52b30, 4);
    bein(L[3], w, 0); bein(L[2], w, 1);
    const out = { w: cw, h: ch, ax: links ? cw - 1 - 60 : 60, ay: y, col: new Int32Array(cw * ch).fill(-1), dep: new Int16Array(cw * ch) };
    for (let yy = 1; yy < ch - 1; yy++) for (let x = 1; x < cw - 1; x++) { const i = yy * cw + x, p = P[i]; let v; if (!p) { if (P[i - 1] || P[i + 1] || P[i - cw] || P[i + cw]) v = K; else continue; } else { const a = P[i + 1], e = P[i + cw]; v = (a && a !== p) || (e && e !== p) ? mul(C[i], .6) : C[i]; } const j = yy * cw + (links ? cw - 1 - x : x); out.col[j] = v; out.dep[j] = y - yy; }
    cw = W; ch = H; return pferde[k] = out;
  }
  return { get, beast, pferd, W, H };
})();
