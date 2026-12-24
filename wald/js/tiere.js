'use strict';
/* Tiere und Maschinen der Lichtung.
   Teil 1: Knete, ein kleiner Modellierer. Jedes Wesen besteht aus Ellipsoiden, Gliedern, Kästen und Walzen in eigenen Koordinaten
           (f = vorwärts, s = zur Seite, u = nach oben, alles in Pixeln) und wird je Blickrichtung (16), Haltung und Phase einmal gerechnet und gemerkt.
           Licht von links oben in vier Tonstufen, außen schwarze Kontur, innen weiche Trennlinien: derselbe Strich wie bei den Menschen.
   Teil 2: Aussehen der Arten. Teil 3: Wesen[art](zustand, T, figur, P). Teil 4: Spuren (Begleiter, die Menschen folgen).
   Teil 5: Figuren, Tätigkeiten, Wochenpläne, Gedanken. */
const Knete = (() => {
  const { mul, mix } = PX, K = 0x17110f, LI = (() => { const v = [-.52, .38, .8], n = Math.hypot(...v); return v.map(q => q / n); })();
  let w = 0, h = 0, ax = 0, ay = 0, C, D, G, S, grp = 0, cut = -1e9, mass = 1, lage0;
  const zu = (f, s, u) => { const { o, R } = lage0; return [o[0] + R[0] * f + R[1] * s + R[2] * u, o[1] + R[3] * f + R[4] * s + R[5] * u, o[2] + R[6] * f + R[7] * s + R[8] * u]; };
  const mal = (A, B) => { const r = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r.push(A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]); return r; };
  // lage(f, s, u, gier, nick, roll, fn): Untergestell verschieben und drehen. nick > 0 hebt das Vorderende, roll > 0 hebt die s-Seite
  function lage(f, s, u, gier, nick, roll, fn) {
    const alt = lage0, o = zu(f, s, u), c = Math.cos, n = Math.sin; let R = alt.R;
    if (gier) R = mal(R, [c(gier), -n(gier), 0, n(gier), c(gier), 0, 0, 0, 1]); if (nick) R = mal(R, [c(nick), 0, -n(nick), 0, 1, 0, n(nick), 0, c(nick)]); if (roll) R = mal(R, [1, 0, 0, 0, c(roll), -n(roll), 0, n(roll), c(roll)]);
    lage0 = { o, R }; fn(); lage0 = alt;
  }
  const teil = () => ++grp;
  const ton = (c, v) => v > .9 ? mix(mul(c, 1.14), 0xfff0c8, .07) : v > .42 ? c : v > -.02 ? mix(mul(c, .84), 0x2b1f4a, .05) : mix(mul(c, .68), 0x2b1f4a, .1);
  function setz(x, y, d, c, v, self) { const i = y * w + x; if (d < D[i]) return; D[i] = d; G[i] = grp; S[i] = self | 0; C[i] = self ? c : ton(c, v); }   // self 1: leuchtet, 2: zart (ohne Kontur, für Rotoren)
  // Strahl je Pixel: Punkt(t) = (sx, 2(sy + t), t), größeres t liegt näher am Betrachter; Tiefe = 3 sy + 4 t
  function koerper(m, A, schnitt, tex, self) {          // m Mitte, A = 3 Achsenvektoren (Spalten, Länge = Halbmaß)
    const ea = Math.abs(A[0]) + Math.abs(A[3]) + Math.abs(A[6]), eb = [0, 3, 6].reduce((q, j) => q + Math.abs(A[j + 1] * .5 - A[j + 2]), 0), X = m[0], Y = m[1] / 2 - m[2];
    const L = [0, 3, 6].map(j => { const n = A[j] * A[j] + A[j + 1] * A[j + 1] + A[j + 2] * A[j + 2]; return [A[j] / n, A[j + 1] / n, A[j + 2] / n]; }), qd = L.map(l => l[1] * 2 + l[2]);
    for (let y = Math.max(1, Math.floor(Y - eb + ay)); y <= Math.min(h - 2, Math.ceil(Y + eb + ay)); y++) for (let x = Math.max(1, Math.floor(X - ea + ax)); x <= Math.min(w - 2, Math.ceil(X + ea + ax)); x++) {
      const sx = x - ax + .5, sy = y - ay + .5, da = sx - m[0], db = 2 * sy - m[1], dz = -m[2], q = [L[0][0] * da + L[0][1] * db + L[0][2] * dz, L[1][0] * da + L[1][1] * db + L[1][2] * dz, L[2][0] * da + L[2][1] * db + L[2][2] * dz];
      const r = schnitt(q, qd); if (!r) continue; const t = r[0]; if (t < cut) continue; const d = 3 * sy + 4 * t; if (d < D[y * w + x]) continue;
      const p = [q[0] + t * qd[0], q[1] + t * qd[1], q[2] + t * qd[2]], n = r[1](p), na = L[0][0] * n[0] + L[1][0] * n[1] + L[2][0] * n[2], nb = L[0][1] * n[0] + L[1][1] * n[1] + L[2][1] * n[2], nz = L[0][2] * n[0] + L[1][2] * n[1] + L[2][2] * n[2], nn = Math.hypot(na, nb, nz) || 1;
      const c = typeof tex === 'function' ? tex(p[0], p[1], p[2], x, y) : tex; if (c < 0) continue; setz(x, y, d, c, (na * LI[0] + nb * LI[1] + nz * LI[2]) / nn, self);
    }
  }
  const achsen = (a, b, c) => { const R = lage0.R; return [R[0] * a, R[3] * a, R[6] * a, R[1] * b, R[4] * b, R[7] * b, R[2] * c, R[5] * c, R[8] * c]; };
  
  // Kugeln und Eier machen das meiste aus, darum dieselbe Rechnung wie in koerper ausgeschrieben und ohne Zwischenlisten
  function ei(f, s, u, rf, rs, ru, tex, self) {
    const m = zu(f, s, u), A = achsen(rf, rs, ru), fn = typeof tex === 'function', X = m[0], Y = m[1] / 2 - m[2], ea = Math.abs(A[0]) + Math.abs(A[3]) + Math.abs(A[6]), eb = Math.abs(A[1] * .5 - A[2]) + Math.abs(A[4] * .5 - A[5]) + Math.abs(A[7] * .5 - A[8]);
    const n0 = A[0] * A[0] + A[1] * A[1] + A[2] * A[2], n1 = A[3] * A[3] + A[4] * A[4] + A[5] * A[5], n2 = A[6] * A[6] + A[7] * A[7] + A[8] * A[8], a0 = A[0] / n0, a1 = A[1] / n0, a2 = A[2] / n0, b0 = A[3] / n1, b1 = A[4] / n1, b2 = A[5] / n1, c0 = A[6] / n2, c1 = A[7] / n2, c2 = A[8] / n2;
    const e0 = a1 * 2 + a2, e1 = b1 * 2 + b2, e2 = c1 * 2 + c2, a = e0 * e0 + e1 * e1 + e2 * e2, dz = -m[2], ye = Math.min(h - 2, Math.ceil(Y + eb + ay)), xa = Math.max(1, Math.floor(X - ea + ax)), xe = Math.min(w - 2, Math.ceil(X + ea + ax));
    for (let y = Math.max(1, Math.floor(Y - eb + ay)); y <= ye; y++) for (let x = xa; x <= xe; x++) {
      const da = x - ax + .5 - m[0], sy = y - ay + .5, db = 2 * sy - m[1], q0 = a0 * da + a1 * db + a2 * dz, q1 = b0 * da + b1 * db + b2 * dz, q2 = c0 * da + c1 * db + c2 * dz, b = q0 * e0 + q1 * e1 + q2 * e2, k = b * b - a * (q0 * q0 + q1 * q1 + q2 * q2 - 1); if (k < 0) continue;
      const t = (-b + Math.sqrt(k)) / a; if (t < cut) continue; const d = 3 * sy + 4 * t; if (d < D[y * w + x]) continue;
      const p0 = q0 + t * e0, p1 = q1 + t * e1, p2 = q2 + t * e2, na = a0 * p0 + b0 * p1 + c0 * p2, nb = a1 * p0 + b1 * p1 + c1 * p2, nz = a2 * p0 + b2 * p1 + c2 * p2;
      const c = fn ? tex(p0, p1, p2, x, y) : tex; if (c < 0) continue; setz(x, y, d, c, (na * LI[0] + nb * LI[1] + nz * LI[2]) / (Math.sqrt(na * na + nb * nb + nz * nz) || 1), self);
    }
  }
  const kastS = (q, e) => { let a = -1e9, b = 1e9, k = 0; for (let i = 0; i < 3; i++) { if (Math.abs(e[i]) < 1e-6) { if (Math.abs(q[i]) > 1) return null; continue; } const u = (-1 - q[i]) / e[i], v = (1 - q[i]) / e[i], l = Math.min(u, v), m = Math.max(u, v); if (l > a) a = l; if (m < b) { b = m; k = i; } } if (a > b) return null; return [b, p => { const n = [0, 0, 0]; n[k] = Math.sign(p[k]) * 9; return n; }]; };
  // kasten: tex(p, q, r) in -1..1 je Achse
  const kasten = (f0, s0, u0, f1, s1, u1, tex, self) => koerper(zu((f0 + f1) / 2, (s0 + s1) / 2, (u0 + u1) / 2), achsen((f1 - f0) / 2, (s1 - s0) / 2, (u1 - u0) / 2), kastS, tex, self);
  // walze: Zylinder mit Radius r und Länge l um die Achse 0 = f, 1 = s, 2 = u
  const walze = (f, s, u, r, l, i, tex, self) => { const j = (i + 1) % 3, k = (i + 2) % 3, m = [r, r, r]; m[i] = l / 2; koerper(zu(f, s, u), achsen(...m), (q, e) => { const a = e[j] * e[j] + e[k] * e[k], b = q[j] * e[j] + q[k] * e[k], c = q[j] * q[j] + q[k] * q[k] - 1; let t0 = -1e9, t1 = 1e9, kap = 0; if (a > 1e-9) { const x = b * b - a * c; if (x < 0) return null; t0 = (-b - Math.sqrt(x)) / a; t1 = (-b + Math.sqrt(x)) / a; } else if (c > 0) return null; if (Math.abs(e[i]) > 1e-6) { const u = (-1 - q[i]) / e[i], v = (1 - q[i]) / e[i], hi = Math.max(u, v); if (hi < t1) { t1 = hi; kap = 1; } t0 = Math.max(t0, Math.min(u, v)); } else if (Math.abs(q[i]) > 1) return null; return t0 > t1 ? null : [t1, p => { const n = [0, 0, 0]; if (kap) n[i] = Math.sign(p[i]); else { n[j] = p[j]; n[k] = p[k]; } return n; }]; }, tex, self); };
  // rund: Kissenform |f|^ex + |s|^ex + |u|^ex = 1
  // Das Kissen ist konvex: Newton läuft vom Rand her in wenigen Schritten sicher auf die Oberfläche zu
  const rund = (f, s, u, rf, rs, ru, ex, tex) => koerper(zu(f, s, u), achsen(rf, rs, ru), (q, e) => { const b = kastS(q, e); if (!b) return null; let t = b[0]; for (let i = 0; i < 14; i++) { let v = -1, w = 0; for (let j = 0; j < 3; j++) { const p = q[j] + t * e[j], a = Math.abs(p), h = a > 1e-6 ? a ** (ex - 1) : 0; v += h * a; w += ex * h * Math.sign(p) * e[j]; } if (v < .004) return [t, p => p.map(x => Math.sign(x) * Math.abs(x) ** (ex - 1))]; if (w <= 1e-9) return null; t -= v / w; } return null; }, tex);
  // fels: kantiger Körper aus Ebenen [nf, ns, nu, abstand] in Einheiten der Halbmaße, für alles Gefaltete und Geschliffene
  const fels = (f, s, u, rf, rs, ru, ebenen, tex, self) => koerper(zu(f, s, u), achsen(rf, rs, ru), (q, e) => { let t0 = -1e9, t1 = 1e9, k = null; for (const n of ebenen) { const a = n[0] * e[0] + n[1] * e[1] + n[2] * e[2], b = n[3] - n[0] * q[0] - n[1] * q[1] - n[2] * q[2]; if (Math.abs(a) < 1e-9) { if (b < 0) return null; continue; } const t = b / a; if (a > 0) { if (t < t1) { t1 = t; k = n; } } else if (t > t0) t0 = t; } return !k || t0 > t1 ? null : [t1, () => k]; }, tex, self);
  // glied: Schlauch aus Kugeln zwischen zwei Punkten; tex(anteil, nx, nz, nb, x, y)
  function glied(a, b, r0, r1, tex, self) {
    r0 *= mass; r1 *= mass; const p = zu(...a), q = zu(...b), fn = typeof tex === 'function', rk = Math.min(r0, r1), n = Math.max(1, Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) / Math.max(.5, rk * (rk > 2 ? .34 : .2))));
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = r0 + (r1 - r0) * t, m1 = p[1] + (q[1] - p[1]) * t, m2 = p[2] + (q[2] - p[2]) * t, X = p[0] + (q[0] - p[0]) * t + ax, Y = m1 / 2 - m2 + ay;
      if (r < .8) { const x = Math.floor(X), y = Math.floor(Y); if (x > 0 && y > 0 && x < w - 1 && y < h - 1 && m2 >= cut) { const c = fn ? tex(t, 0, 1, 0, x, y) : tex; if (c >= 0) setz(x, y, 1.5 * m1 + m2, c, .5, self); } continue; }
      for (let y = Math.max(1, Math.floor(Y - r * 1.06)); y <= Math.min(h - 2, Y + r * 1.06); y++) for (let x = Math.max(1, Math.floor(X - r)); x <= Math.min(w - 2, X + r); x++) {
        const nx = (x + .5 - X) / r, v = (y + .5 - Y) / r / 1.04, k = 1 - nx * nx - v * v; if (k < 0) continue; const e = Math.sqrt(k), nb = v * .45 + e * .9, nz = -v * .9 + e * .45, z = m2 + nz * r; if (z < cut) continue; const d = 1.5 * (m1 + nb * r) + z; if (d < D[y * w + x]) continue;
        const c = fn ? tex(t, nx, nz, nb, x, y) : tex; if (c < 0) continue; setz(x, y, d, c, nx * LI[0] + nb * LI[1] + nz * LI[2], self);
      }
    }
  }
  const kette = (l, r, tex, self) => { for (let i = 1; i < l.length; i++) glied(l[i - 1], l[i], r[i - 1], r[i], typeof tex === 'function' ? (t, ...q) => tex((i - 1 + t) / (l.length - 1), ...q) : tex, self); };
  // punkt: kleines Pixelmuster an einer Stelle der Oberfläche, nur wenn sie zu sehen ist. c: Farbe oder ['ab', 'ba'] mit pal
  function punkt(f, s, u, c, pal, tol = 5, self) {
    const p = zu(f, s, u); if (p[2] < cut) return; const X = Math.floor(p[0] + ax), Y = Math.floor(p[1] / 2 - p[2] + ay), d = 1.5 * p[1] + p[2], rows = Array.isArray(c) ? c : ['#'], q = pal || { '#': c }, x0 = X - (rows[0].length >> 1), y0 = Y - (rows.length >> 1);
    if (X < 1 || Y < 1 || X >= w - 1 || Y >= h - 1 || D[Y * w + X] > d + tol) return;
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const k = q[r[i]]; if (k === undefined) continue; const x = x0 + i, y = y0 + j; if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) continue; const m = y * w + x; if (D[m] > d + tol) continue; C[m] = k; if (D[m] < -1e8) { D[m] = d; G[m] = grp; } S[m] = self | 0; } });
  }
  const strich = (a, b, c, self) => glied(a, b, .5, .5, c, self);
  /* forme(breite, höhe, fußX, fußY, kurs 0..15, fn, opt): fertiges Sprite. opt.wasser: unter z = 0 abschneiden; opt.lz: Linienschwelle, opt.mass: Vergrößerung */
  function forme(W, H, X, Y, kurs, fn, opt = {}) {
    w = W; h = H; ax = X; ay = Y; const n = w * h; C = new Int32Array(n); D = new Float32Array(n).fill(-1e9); G = new Uint8Array(n); S = new Uint8Array(n); grp = 1; cut = opt.wasser ? 0 : -1e9; mass = opt.mass || 1;
    const a = kurs / 16 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = Math.SQRT1_2; lage0 = { o: [0, 0, 0], R: [(c - s) * q, (-s - c) * q, 0, (c + s) * q, (c - s) * q, 0, 0, 0, 1].map(v => v * mass) }; fn();
    const out = new Int32Array(n).fill(-1), E = new Float32Array(n), lz = opt.lz || 2.2, nb = [0, 0, 0, 0]; let x0 = w, x1 = -1, y0 = h, y1 = -1, gl = 0, u0 = w, u1 = -1, v0 = h, v1 = -1;
    for (let i = 0; i < n; i++) if (D[i] > -1e8) { const x = i % w, y = i / w | 0; if (x < u0) u0 = x; if (x > u1) u1 = x; if (y < v0) v0 = y; v1 = y; }      // nur der bemalte Bereich zählt
    for (let y = Math.max(0, v0 - 1); y <= Math.min(h - 1, v1 + 1); y++) for (let x = Math.max(0, u0 - 1); x <= Math.min(w - 1, u1 + 1); x++) {
      const i = y * w + x; nb[0] = x > 0 ? i - 1 : -1; nb[1] = x < w - 1 ? i + 1 : -1; nb[2] = y > 0 ? i - w : -1; nb[3] = y < h - 1 ? i + w : -1; let v = -1;
      if (D[i] < -1e8) { let m = -1e9; for (const j of nb) if (j >= 0 && S[j] !== 2 && D[j] > m) m = D[j]; if (m < -1e8) continue; v = K; E[i] = m - 1; if (opt.wasser && nb[2] >= 0 && D[nb[2]] > -1e8 && (E[i] - 3 * (y - ay)) / 4 < 1.6) v = 0x2a5a63; }
      else { v = C[i]; E[i] = D[i]; if (!S[i]) { let l = 0; for (let k = 0; k < 4; k++) { const j = nb[k]; if (j < 0 || D[j] < -1e8 || S[j] === 2) continue; const e = D[j] - D[i]; if (G[j] !== G[i] ? e > lz || Math.abs(e) <= lz && G[j] > G[i] && !opt.weich : e > 13) l = 1; } if (l) v = mul(v, .52); } }
      out[i] = v; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    if (x1 < 0) return { w: 0, h: 0, ax: 0, ay: 0, col: new Int32Array(0), dep: new Int16Array(0) };
    const sw = x1 - x0 + 1, sh = y1 - y0 + 1, col = new Int32Array(sw * sh), dep = new Int16Array(sw * sh), self = new Uint8Array(sw * sh);
    for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) { const i = (y + y0) * w + x + x0, k = y * sw + x; col[k] = out[i]; if (out[i] < 0) continue; dep[k] = Math.round(E[i]) + 2; if (S[i] === 1) self[k] = gl = 1; }
    return { w: sw, h: sh, ax: ax - x0, ay: ay - y0, col, dep, self: gl ? self : null };
  }
  // Fertige Sprites: höchstens rund 10 Millionen Punkte (etwa 75 MB), dann fliegt das am längsten nicht Benutzte hinaus
  const lager = new Map(); let platz = 0, takt = 0; function hol(key, fn) { let s = lager.get(key); if (s) { s.zuletzt = takt; return s; } takt++; if (platz > 10e6) { const l = [...lager].sort((a, b) => a[1].zuletzt - b[1].zuletzt); for (let i = 0; i < l.length && platz > 7.5e6; i++) { platz -= l[i][1].w * l[i][1].h; lager.delete(l[i][0]); } } s = fn(); s.zuletzt = takt; platz += s.w * s.h; lager.set(key, s); return s; }
  return { lage, teil, ei, glied, kette, kasten, walze, rund, fels, punkt, strich, forme, hol, K, lager };
})();

/* ================= Teil 2: Aussehen ================= */
const Tierbau = (() => {
  const { lage, teil, ei, glied, kette, kasten, walze, rund, fels, punkt, strich, forme, hol, lager, K } = Knete, { mul, mix, hash } = PX, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  const AUGE = { k: 0x17110f, w: 0xffffff, g: 0xf4c95d }, proben = {};
  const schl = st => { let s = ''; for (const k in st) if (st[k] !== undefined && st[k] !== 0) s += k + st[k] + ','; return s; };
  // Fuß im Takt: p < .6 steht er am Boden und wandert nach hinten, danach schwingt er nach vorn
  const gang = (p, weit, hub) => { p = ((p % 1) + 1) % 1; return p < .6 ? [weit * (1 - p / .3), 0] : [-weit * cos((p - .6) / .4 * Math.PI), hub * sin((p - .6) / .4 * Math.PI)]; };

  /* ---------- Vierbeiner: Fuchs, Hund, Reh, Dachs ----------
     o: L halbe Rumpflänge, H Höhe der Rumpfachse, rv rm rh Radien vorn, mitten, hinten, sp Beinabstand, b0 b1 Beinradien, hals [vor, hoch], hr Halsradien, kr Kopfradius,
     fell(t, nx, nz) Rumpf, bein(t) Beinfarbe, kopfbau(st) zeichnet den Kopf um (0,0,0), schwanz(st, f, u, sitzt, phase) */
  function vier(k, o, st) {
    const { pose = 'steht', f = 0 } = st, ph = f / 8, W = o.gross ? 120 : 84;
    return forme(W, W, W / 2, W * .72 | 0, k, () => {
      if (pose === 'schlaeft') return rolle(o, st);
      let cf = 0, cu = o.H, nick = 0; const L = o.L, F = [[L, -o.sp, 0], [L, o.sp, 0], [-L, -o.sp, 0], [-L, o.sp, 0]], S = o.schritt || L * .55; let kf = o.hals[0], ku = o.hals[1], kn = 0;
      if (pose === 'geht') { const S = (o.schritt || L * .55) * (st.gw ? .5 : 1); [0, .5, .55, .05].forEach((p, i) => { const g = gang(ph + p, S, S * .6); F[i][0] += g[0]; F[i][2] = g[1]; }); cu += Math.abs(sin(ph * TAU)) * .9 - .4; ku += sin(ph * TAU * 2 - .7) * .7; kf += cos(ph * TAU * 2 - .7) * .5; }
      if (pose === 'rennt') { [0, .13, .5, .62].forEach((p, i) => { const g = gang(ph + p, S * 1.75, S * 1.1); F[i][0] += g[0] + (i < 2 ? 1 : -1); F[i][2] = g[1]; }); nick = .19 * sin(ph * TAU); cu += 1.9 * sin(ph * TAU + 1) + .8; ku -= o.kr * .3 + sin(ph * TAU + .3) * .9; kf += 1; }
      if (pose === 'lauert') { cu -= o.H * .34; nick = -.12; ku *= .35; kf += 1.5; const g = sin(ph * TAU); F[0][0] += 2 + g; F[1][0] += 3 - g; }
      if (pose === 'spiel') { nick = -.42; cu -= o.H * .12; F[0][0] += 4; F[1][0] += 4; ku = ku * .8 + sin(ph * TAU * 2); }
      if (pose === 'springt') { const p = Math.min(1, ph), z = sin(p * Math.PI); cu += z * 11; nick = .5 * cos(p * Math.PI); for (const q of F) { q[2] = z * 11 + (q[0] > 0 ? 3 * z : 0); q[0] += q[0] > 0 ? 3 : -4 * z; } }
      if (pose === 'sitzt') { nick = o.sitz || .82; cf = -L * .62 + L * cos(nick); cu = o.rh * .95 + L * sin(nick); }
      if (pose === 'bettelt') { nick = 1.35; cf = -L * .5 + L * cos(nick) * .8; cu = o.rh * .95 + L * sin(nick); }
      if (pose === 'liegt') { cu = o.rh * .92; ku *= .85; }
      if (pose === 'halb') { nick = .4; cu = o.H * .78; cf = -L * .16; F[2][0] += L * .35; F[3][0] += L * .35; }      // auf halbem Weg zwischen Stehen und Sitzen
      const cn = cos(nick), sn = sin(nick), vF = cf + L * cn, vU = cu + L * sn, hF = cf - L * cn, hU = cu - L * sn, sitz = pose === 'sitzt' || pose === 'bettelt', tief = st.kopf === 'tief', bein = o.bein;
      const bei = (h, z, kn, r0, r1, vorn) => { teil(); const m = [(h[0] + z[0]) / 2 + kn, h[1] * .4 + z[1] * .6, h[2] * .42 + z[2] * .58]; glied(h, m, r0, (r0 + r1) / 2, t => bein(t * .5, vorn)); glied(m, [z[0], z[1], z[2] + r1 * .7], (r0 + r1) / 2, r1, t => bein(.5 + t * .5, vorn)); ei(z[0] + r1 * .6, z[1], z[2] + r1 * .55, r1 * 1.5, r1 * 1.05, r1 * .8, bein(1, vorn)); };
      if (pose === 'liegt') { for (const s of [-1, 1]) { teil(); glied([vF - 2, s * o.sp, o.b0], [vF + L * .75, s * o.sp * 1.05, o.b1], o.b0, o.b1, t => bein(.3 + t * .7, 1)); teil(); ei(-L + 1, s * o.rh * .75, o.rh * .62, o.rh * .95, o.rh * .5, o.rh * .66, () => o.fell(.3, 0, .5)); glied([-L + 2, s * o.rh, o.b1], [-L + L * .75, s * o.rh * 1.15, o.b1], o.b1, o.b1, t => bein(.5 + t * .5, 0)); } }
      else if (sitz) { for (const s of [-1, 1]) { teil(); ei(hF + o.rh * .5, s * o.rh * .72, o.rh * .72, o.rh * 1.02, o.rh * .5, o.rh * .8, () => o.fell(.3, 0, .4)); glied([hF + o.rh * .4, s * o.rh * .95, o.b1], [hF + o.rh * 1.75, s * o.rh, o.b1], o.b1 * 1.1, o.b1, t => bein(.6 + t * .4, 0)); if (pose === 'sitzt') bei([vF - 1, s * o.sp * .8, vU - 1], [vF + .5, s * o.sp * .72, 0], -.4, o.b0, o.b1, 1); else { teil(); glied([vF + .5, s * o.sp, vU - 1], [vF + o.rv + 2 + sin(ph * TAU) * .8, s * o.sp * .7, vU - 2.5 + sin(ph * TAU + s) * 1.2], o.b0, o.b1, t => bein(t, 1)); } } }
      else for (let i = 0; i < 4; i++) { const vorn = i < 2, z = F[i]; bei([vorn ? vF - .5 : hF + .5, z[1] * .9, (vorn ? vU : hU) - (vorn ? o.rv : o.rh) * .3], z, vorn ? -.5 : -o.H * .11, vorn ? o.b0 : o.b0 * 1.25, o.b1, vorn); }
      teil(); kette([[hF, 0, hU], [cf - L * .1 * cn, 0, cu - .3], [vF, 0, vU + .2]], [o.rh, o.rm, o.rv], o.fell); if (o.zottel) o.zottel(st, hF, hU, vF, vU);
      // Hals und Kopf
      let nF = vF + kf, nU = vU + ku; if (sitz) { nF = vF + kf * .45; nU = vU + ku * .9 + 1; } if (tief) { nF = vF + kf * 1.25 + o.kr * .3; nU = o.kr * 1.02 + (o.tief || 0) + (st.kau ? (f & 1) * .8 : 0); kn = -.55; } if (pose === 'spiel') nF += 1; if (st.kopf === 'hoch') { nU += o.kr * .35; kn = .35; }
      teil(); glied([vF - .5, 0, vU + .5], [nF - o.kr * .35, 0, nU - (tief ? -.6 : o.kr * .3)], o.hr[0], o.hr[1], (t, nx, nz) => o.fell(1 + t, nx, nz)); if (o.halsband) { teil(); lage(vF + (nF - vF) * .42, 0, vU + (nU - vU) * .42, 0, tief ? -.4 : .7, 0, () => walze(0, 0, 0, o.hr[0] * 1.16, 2.2, 0, o.halsband)); }
      lage(nF, 0, nU, st.ky || 0, kn, (st.schief || 0) * .4, () => { o.kopfbau(st); if (st.maul) { teil(); BEUTE[st.maul](o.kr * 1.1 + o.schn * .7, 0, -o.kr * .5); } });
      o.schwanz(st, hF, hU, sitz, ph);
    }, { lz: 1.6 });
  }
  // zusammengerollt schlafen; f hebt die Flanke
  function rolle(o, st) { const a = sin((st.f || 0) / 8 * TAU) * .35, L = o.L; teil(); ei(-1, 0, o.rh * .8, L * 1.05, L * .9, o.rh * 1.02 + a, (p, q, r) => o.fell(.4, 0, r)); teil(); for (let i = 0; i < 2; i++) glied([L * .3 + i, L * .55 + i * 1.5, o.b1], [L * .95, L * .1 + i * 2, o.b1], o.b1, o.b1, o.bein(1, 1)); o.rollschwanz(st); lage(L * .72, L * .3, o.kr * .72, 1.25, -.12, 0, () => o.kopfbau(Object.assign({}, st, { auge: 1, ohr: 0 }))); }
  const BEUTE = {
    brot: (f, s, u) => kasten(f - 1.5, -4, u - 1.6, f + 2.5, 4, u + 1.2, (a, b, c) => c > .5 ? 0xf0b53a : 0xc98a4a), stock: (f, s, u) => glied([f, -8, u], [f + 1, 8, u + 1], 1, 1, 0x7a5230), wurst: (f, s, u) => kette([[f, -5, u], [f + 1, 0, u - 1], [f, 5, u]], [1.4, 1.6, 1.4], 0xa8483a), maus: (f, s, u) => ei(f, 0, u, 2.4, 1.6, 1.6, 0x8a7a70),
    stiefel: (f, s, u) => { glied([f, 0, u + 2], [f, 0, u - 4], 2, 2, 0x4a6b3a); glied([f, 0, u - 4], [f + 4, 0, u - 4.5], 1.8, 1.5, 0x4a6b3a); },
  };
  const augen = (f, s, u, st) => { for (const q of [-1, 1]) if (st.auge) punkt(f + .3, q * s, u, ['kk'], { k: 0x3a2a24 }); else punkt(f + .3, q * s, u, ['k', 'k'], AUGE); };

  /* ---------- Fuchs und Welpen ---------- */
  const FU = { o: 0xdb7a30, h: 0xeb9444, d: 0xa9521f, s: 0x3a2622, w: 0xfff1df };
  const fuchsbau = m => ({
    key: 'fuchs' + m, L: 10.5 * m, H: 14 * m, rv: 5.6 * m, rm: 5 * m, rh: 5.2 * m, sp: 3.1 * m, b0: 2.3 * m, b1: 1.55 * m, hals: [5.5 * m, (m < 1 ? 7.4 : 7.2) * m], hr: [4.6 * m, 4 * m], kr: (m < 1 ? 7.4 : 6.3) * m, schn: 6 * m, schritt: 6 * m,
    fell: (t, nx, nz) => t > .75 && nz < .1 && t < 1.6 || nz < -.55 ? FU.w : t > 1.5 && nz < -.2 ? FU.w : FU.o, bein: t => t > .42 ? FU.s : FU.o,
    kopfbau: st => {
      const r = (m < 1 ? 7.4 : 6.3) * m, sl = (m < 1 ? 5.4 : 7.6) * m; teil(); ei(0, 0, 0, r * .92, r * 1.06, r * .88, (a, b, c) => c < -.05 && Math.abs(b) > .32 + a * .1 && a > -.3 ? FU.w : c > .72 ? FU.h : FU.o); if (st.maulauf) { teil(); glied([r * .5, 0, -r * .5], [r * .5 + sl * .72, 0, -r * .8], r * .28, 1.1 * m, 0xa8483a); }
      glied([r * .6, 0, -r * .16], [r * .6 + sl * .8, 0, -r * .36], r * .46, 1.5 * m, (t, nx, nz) => nz > .15 ? FU.o : FU.w); punkt(r * .6 + sl * .8 + 1.4 * m, 0, -r * .3, ['kk', 'kk'], AUGE, 4); augen(r * .86, r * .44, r * .16, st);
      for (const s of [-1, 1]) { teil(); const z = st.ohr === (s > 0 ? 1 : 2) ? 2 : 0; kette([[-r * .1, s * r * .55, r * .55], [-r * .16 - z, s * (r * .72 + z * .5), r * 1.1], [-r * .3 - z, s * (r * .85 + z), r * 1.62]], [r * .4, r * .3, .5], t => t > .72 ? FU.s : FU.o); punkt(r * .2, s * r * .66, r * .92, ['r', 'r'], { r: 0x7a4030 }, 3); }
    },
    schwanz: (st, f, u, sitz, ph) => { teil(); const wq = (st.wedel ? 5 : st.pose === 'geht' ? 2.6 : 1.6) * m, lauf = st.pose === 'rennt' ? 2.4 * m : 0, w = sin(ph * TAU - .9) * wq, w1 = sin(ph * TAU) * wq * .5, w3 = sin(ph * TAU - 1.9) * wq * 1.5, a1 = sin(ph * TAU + .6) * lauf * .5, a2 = sin(ph * TAU - .4) * lauf, a3 = sin(ph * TAU - 1.4) * lauf * 1.5, h = st.pose === 'rennt' ? 5 : st.pose === 'lauert' ? -4 : 0; const l = sitz || st.pose === 'liegt' ? [[f - 1, 0, 4 * m], [f - 6 * m, 5 * m, 3.6 * m], [f - 3 * m, 12 * m, 3.6 * m], [f + 6 * m, 14 * m + w * .3, 3.4 * m]] : [[f - 3 * m, 0, u + 1], [f - 9 * m, w1, u - 3 * m + h * .5 + a1], [f - 16 * m, w, u - 5 * m + h + a2], [f - 22 * m, w3, u - 3.4 * m + h + a3]]; kette(l, [2.4 * m, 4.2 * m, 4.6 * m, 1.6 * m], (t, nx, nz) => t > .76 ? FU.w : nz < -.4 ? FU.d : FU.o); },
    rollschwanz: () => { teil(); kette([[-10 * m, 4 * m, 3.4 * m], [-4 * m, 10 * m, 3.4 * m], [5 * m, 11 * m, 3.2 * m], [11 * m, 7 * m, 3 * m]], [3 * m, 4 * m, 4 * m, 1.6 * m], t => t > .72 ? FU.w : FU.o); },
  });
  const FUCHS = fuchsbau(1), WELPE = [fuchsbau(.6), fuchsbau(.56), fuchsbau(.63)];

  /* ---------- Krume, der struppige Hund ---------- */
  const HU = { a: 0xc9a06a, b: 0xe6cfa0, d: 0x8f6a42, o: 0x7a5636 };
  const KRUME = {
    key: 'krume', L: 7.4, H: 10.5, rv: 5.2, rm: 4.9, rh: 4.9, sp: 2.8, b0: 2.2, b1: 1.7, hals: [4.2, 6.4], hr: [3.9, 3.7], kr: 6, schn: 4, schritt: 4.6, halsband: 0xc9303a, sitz: .78,
    fell: (t, nx, nz) => nz < -.45 || t > .9 && nz < 0 ? HU.b : (Math.floor(nx * 4 + t * 9) + Math.floor(nz * 3)) % 3 === 0 ? mul(HU.a, .9) : HU.a, bein: t => t > .7 ? HU.b : HU.a,
    zottel: (st, hf, hu, vf, vu) => { teil(); for (let i = 0; i < 11; i++) { const t = i / 10, x = hf + (vf - hf) * t, z = hu + (vu - hu) * t, s = i & 1 ? 1 : -1, e = hash(i, 3) * 2; glied([x, s * 4.4, z - 1], [x - 1.6, s * (5.6 + e * .4), z - 5.4 - e * .6], 1.7, .7, i % 3 ? HU.a : HU.b); } for (let i = 0; i < 5; i++) glied([hf + (vf - hf) * i / 4, (i % 2 - .5) * 2, hu + (vu - hu) * i / 4 + 4], [hf + (vf - hf) * i / 4 - 2, (i % 2 - .5) * 3, hu + (vu - hu) * i / 4 + 6], 1.4, .6, HU.d); },
    kopfbau: st => {
      teil(); ei(0, 0, 0, 5.6, 6, 5.6, (a, b, c) => c > .55 ? mul(HU.a, 1.08) : HU.a); glied([3.4, 0, -1.8], [6.8, 0, -2.4], 3.1, 2.4, HU.b); for (const s of [-1, 1]) glied([5.6, s * 1.6, -3], [6.2, s * 3, -6], 1.6, .6, HU.b); if (st.maulauf) punkt(8.6, 0, -4.4, ['rr', 'rr', 'rr'], { r: 0xe0707a }, 6); punkt(9, 0, -1.6, ['kkk', '.k.'], AUGE, 6); augen(5.4, 2.7, .7, st);
      for (const s of [-1, 1]) { glied([4, s * 2.6, 3.4], [6, s * 3.6, 2.2], 1.4, .6, HU.b); teil(); const q = (st.f || 0) / 8 * TAU, z = st.ohr ? 2 : st.pose === 'rennt' ? sin(q - .5) * 2 + .6 : st.pose === 'geht' ? sin(q * 2 - .8) * .7 : 0, y = st.ohr ? 3.4 : st.pose === 'rennt' ? sin(q - 1.5) * 4 + 1.4 : st.pose === 'geht' ? sin(q * 2 - 1.9) * 1.2 : 0; kette([[-1, s * 4.6, 3.6], [-1.4, s * 7, 2 + z], [-1 - Math.abs(y) * .3, s * (7.4 + Math.abs(y) * .3), -2.4 + y]], [2, 2.5, 1.7], HU.o); } teil(); for (const [a, b] of [[-1, -1.5], [1, 0], [0, 1.6]]) glied([a, b, 4.6], [a - 1.4, b * 1.7, 8], 1.4, .5, HU.b);
    },
    schwanz: (st, f, u, sitz, ph) => { teil(); const v = ph * TAU * (st.wedel ? 2 : 1), n = st.wedel ? 5 : st.pose === 'rennt' ? 2.4 : 1.4, a = sitz ? 3 : u + 2; kette([[f - 3, 0, a], [f - 6, sin(v) * n * .5, a + 4], [f - 6.5, sin(v - .7) * n, a + 9], [f - 4, sin(v - 1.5) * n * 1.3, a + 11]], [1.8, 2.3, 2.2, .8], (t, nx, nz) => nz < 0 ? HU.b : HU.a); }, rollschwanz: () => { teil(); kette([[-7, 4, 2.6], [-2, 8, 2.8], [4, 8, 2.4]], [2, 2.4, 1], HU.b); },
  };

  /* ---------- Rehe ---------- */
  const RE = { a: 0xb06f3e, h: 0xc98650, w: 0xf6e8d2 };
  const rehbau = bock => ({
    key: 'reh' + bock, gross: 1, L: 13.5, H: 33, rv: 7, rm: 6.4, rh: 7.2, sp: 3.4, b0: 2.2, b1: 1, hals: [8.5, 16.5], hr: [5, 3.5], kr: 5, schn: 6, schritt: 9, tief: 1,
    fell: (t, nx, nz) => nz < -.5 || t > 1.75 && nz < -.1 ? RE.w : !bock && t < 1 && nz > .1 && nz < .75 && Math.floor(t * 14) % 3 === 0 && Math.floor(nz * 7) % 3 === 1 ? RE.w : nz > .7 ? RE.h : RE.a, bein: t => t > .93 ? 0x2a1c18 : t > .5 ? mul(RE.a, .82) : RE.a,
    kopfbau: st => {
      teil(); ei(0, 0, 0, 5, 4.6, 4.8, (a, b, c) => c > .6 ? RE.h : RE.a); glied([2.6, 0, -.8], [9, 0, -2.6], 3.2, 2, (t, nx, nz) => nz < -.1 || t > .8 ? RE.w : RE.a); punkt(10.6, 0, -1.8, ['kk', 'kk'], AUGE, 6); for (const s of [-1, 1]) punkt(3.6, s * 3.6, .9, st.auge ? ['kk'] : ['kw', 'kk', 'kk'], AUGE);
      for (const s of [-1, 1]) { teil(); const z = st.ohr === (s > 0 ? 1 : 2) ? 1 : 0; kette([[-1.6, s * 3, 3], [-3 - z * 2, s * (6.4 + z), 5.4 - z * 2], [-3.4 - z * 3, s * (9.6 + z), 7 - z * 5]], [1.5, 2.3, .7], (t, nx, nz, nb) => nb > .55 && t < .8 ? 0xe2b89a : RE.a); }
      if (bock) for (const s of [-1, 1]) { teil(); kette([[-.6, s * 2, 4], [-1.4, s * 3.4, 9], [0, s * 3.8, 14]], [1.2, .9, .5], 0x8a6a4a); glied([-1.4, s * 3.4, 9], [2, s * 4, 12], .8, .5, 0xa8875e); }
    },
    schwanz: (st, f, u) => { teil(); ei(f - 5.6, 0, u + .5, 2.4, 4, 4.6, RE.w); teil(); glied([f - 6, 0, u + 4], [f - 8, 0, u + 1 + (st.wedel ? 2 : 0)], 1.6, .8, RE.a); }, rollschwanz: () => { },
  });
  const REH = [rehbau(0), rehbau(1)];

  /* ---------- Dachs ---------- */
  const DA = { a: 0x8b8a86, h: 0xa9a7a0, d: 0x2b2623, w: 0xf5f0e2 };
  const DACHS = {
    key: 'dachs', L: 10, H: 8.6, rv: 6.2, rm: 7.2, rh: 7, sp: 4, b0: 2.8, b1: 2.1, hals: [6, 1.6], hr: [5, 4.2], kr: 5.2, schn: 6, schritt: 4, fell: (t, nx, nz) => nz < -.25 || t > 1 && nz < .3 ? DA.d : (Math.floor(nx * 6) + Math.floor(t * 12)) % 3 === 0 ? DA.h : DA.a, bein: () => DA.d,
    kopfbau: st => { const str = b => Math.abs(b) < .2 ? DA.w : Math.abs(b) < .62 ? DA.d : DA.w; teil(); ei(0, 0, 0, 5.4, 5, 4.6, (a, b, c) => c < -.35 ? DA.d : str(b)); lage(3, 0, -.8, 0, -.16, 0, () => ei(2.6, 0, 0, 5.4, 2.9, 2.8, (a, b, c) => c < -.4 ? DA.w : str(b * .8))); punkt(11.4, 0, -1.2, ['kkk', 'kkk'], AUGE, 6); for (const s of [-1, 1]) { punkt(4.2, s * 2.7, .9, st.auge ? ['.'] : ['w'], AUGE); teil(); ei(-2.4, s * 4, 3.4, 1.4, 1.8, 1.8, (a, b, c) => c > .1 ? DA.w : DA.d); } },
    schwanz: (st, f, u) => { teil(); glied([f - 5, 0, u], [f - 10, 0, u - 2], 2.4, 1.2, DA.h); }, rollschwanz: () => { },
  };

  /* ---------- Hase: hoppelt in acht Phasen, macht Männchen ---------- */
  const HA = { a: 0xa8845a, h: 0xc09c70, w: 0xf6ead6 };
  function hase(k, st) {
    const f = st.f || 0, p = f / 8, geht = st.pose === 'geht', auf = st.pose === 'sitzt', z = geht ? Math.max(0, sin(p * TAU)) : 0;
    return forme(64, 64, 32, 46, k, () => {
      const u0 = 6.4 + z * 5, n = geht ? .35 * cos(p * TAU) : auf ? .95 : 0, fell = (t, nx, nz) => nz < -.45 ? HA.w : nz > .65 ? HA.h : Math.floor(nx * 5 + t * 7) % 3 === 0 ? mul(HA.a, .93) : HA.a, cn = cos(n), sn = sin(n), hf = -5, hu = auf ? 5 : u0, vf = hf + 9 * cn, vu = hu + 9 * sn;
      teil(); kette([[hf, 0, hu], [hf + 4 * cn, 0, hu + 4 * sn], [vf, 0, vu]], [5, 4.7, 3.6], fell);
      for (const s of [-1, 1]) { teil(); ei(hf + 1, s * 3.6, hu - 1, 4, 1.9, 3.6, HA.a); const a = geht ? -cos(p * TAU) * 5 : 2; glied([hf - 1, s * 3.8, z * 5 + 1.2], [hf + 2 + a, s * 3.8, z * 6 * (a < 0 ? 1.3 : .8) + 1.1], 1.3, 1.3, HA.h); teil(); if (auf) glied([vf + 1, s * 2, vu - 2], [vf + 4.4, s * 1.4, vu - 4 + (st.putz ? sin(p * TAU + s) * 3 : 0)], 1.4, 1.1, HA.a); else glied([vf - .5, s * 2, vu - 1], [vf + .5 + (geht ? sin(p * TAU + .6) * 4 : 0), s * 2, 1 + z * 5], 1.5, 1.1, HA.a); }
      const m = st.kopf === 'tief' ? -3 : 0; lage(vf + 3.2, 0, vu + 4 + m * 1.2 + (st.kau ? (f & 1) * .6 : 0), 0, m * .12, 0, () => { teil(); ei(0, 0, 0, 4.7, 3.9, 4, fell); ei(3, 0, -1, 2.6, 2.4, 2.2, HA.h); punkt(5.6, 0, -.4, 0xd98a88); for (const s of [-1, 1]) { punkt(2.4, s * 3.1, 1, st.auge ? ['kk'] : ['k', 'k'], AUGE); teil(); const w = (st.ohr ? s * 1.4 : 0) - (geht ? 2.2 + 2 * sin(p * TAU - .5) : 0), w2 = (st.ohr ? s * 1.4 : 0) - (geht ? 2.2 + 2.6 * sin(p * TAU - 1.5) : 0); kette([[-1.4, s * 1.5, 3], [-2.4 + w * .6, s * 2.6, 8 - Math.abs(w) * .3], [-3.4 + w2 * 1.7, s * 3.2, 13 - Math.abs(w2) * .8]], [1.2, 1.7, .7], (t, nx, nz, nb) => t > .86 ? K : nb > .8 ? 0xe2b0a0 : HA.a); } });
      teil(); ei(hf - 5, 0, hu + 1, 2, 2, 2.2, HA.w);
    }, { lz: 1.4 });
  }

  /* ---------- Eichhörnchen: sitzt, huscht in Bögen, klettert am Stamm (klettert: Kopf nach oben, kopfunter: nach unten) ---------- */
  const EI = { a: 0xb4502a, h: 0xcf6a38, w: 0xfbeedd, d: 0x7a3018 };
  function eich(k, st) {
    const f = st.f || 0, p = f / 8, pose = st.pose || 'sitzt', geht = pose === 'geht', kl = pose === 'klettert' || pose === 'kopfunter';
    return forme(56, 60, 28, 42, k, () => {
      const fell = (t, nx, nz) => nz < -.35 ? EI.w : nz > .7 ? EI.h : EI.a, z = geht ? Math.max(0, sin(p * TAU)) * 3 : 0, bau = () => {
        const n = kl ? 0 : geht ? .3 * cos(p * TAU) : 1.05, g = kl ? sin(p * TAU) * 1.6 : 0, hf = -3, hu = 3.2 + z, vf = hf + 6 * cos(n), vu = hu + 6 * sin(n); teil(); kette([[hf, 0, hu], [vf, 0, vu]], [3.1, 2.3], fell); if (pose === 'sitzt') ei(hf + 2, 0, 6, 2.6, 2.1, 3.4, EI.w);
        for (const s of [-1, 1]) { teil(); ei(hf + 1, s * 2.4, hu - 1, 2.4, 1.2, 2, EI.a); glied([hf, s * 2.6, 1 + z], [hf + 3 + (geht ? cos(p * TAU) * -2 : g * s), s * 2.8, .8 + z * .6], .8, .7, EI.d); glied([vf, s * 1.4, vu - .5], geht ? [vf + 1.5 + sin(p * TAU) * 2, s * 1.4, .8 + z] : kl ? [vf + 2 - g * s, s * 2.4, .6] : [vf + 2.6, s * .9, vu - .6 + (st.kau ? (f & 1) * .7 : 0)], .9, .7, EI.a); }
        if (pose === 'sitzt' && st.nuss) { teil(); ei(vf + 3.2, 0, vu - .2, 1.4, 1.5, 1.6, (a, b, c) => c > .3 ? 0x6a5a30 : 0xb98a4a); }
        lage(vf + 1.6, 0, vu + 2.6, st.ky || 0, kl ? .2 : 0, 0, () => { teil(); ei(0, 0, 0, 3, 2.7, 2.7, (a, b, c) => c < -.4 ? EI.w : EI.a); glied([1.8, 0, -.4], [3.6, 0, -.8], 1.4, .8, EI.h); punkt(4.4, 0, -.4, K); for (const s of [-1, 1]) { punkt(1.8, s * 2, .5, st.auge ? ['r'] : ['k', 'k'], { k: K, r: EI.d }); teil(); kette([[-.6, s * 1.6, 1.8], [-1, s * 2, 4], [-1.2, s * 2.2, 6]], [.9, .8, .4], EI.d); } });
        teil(); const w = sin(p * TAU) * (pose === 'sitzt' ? .8 : 1.2), g1 = geht ? sin(p * TAU - .8) * 1.6 : 0, g2 = geht ? sin(p * TAU - 1.7) * 2.6 : 0, g3 = geht ? sin(p * TAU - 2.6) * 3.4 : 0; kette(kl || geht ? [[hf - 2, 0, hu], [hf - 6, w * .5, hu + 2.5 + g1], [hf - 11, w, hu + 3 + g2], [hf - 15, w * 1.4, hu + 5 + g3]] : [[hf - 1.6, 0, hu - 1], [hf - 5, w * .3, hu + 3], [hf - 4.6, w * .7, hu + 9], [hf - 6.6, w, hu + 13], [hf - 9, w, hu + 11.5]], kl || geht ? [1.4, 2.7, 2.9, 1] : [1.4, 2.8, 3.3, 2.7, 1.2], (t, nx, nz) => nz > .4 ? EI.h : Math.floor(t * 14) % 4 === 0 ? mul(EI.a, .9) : EI.a);
      };
      if (kl) lage(0, 0, 8, 0, pose === 'klettert' ? Math.PI / 2 : -Math.PI / 2, 0, bau); else bau();
    }, { lz: 1.2, mass: 1.25 });
  }

  // Flügelschlag: [Winkel innen, Winkel außen (hinkt nach), Vor und Zurück]; der Abschlag ist kürzer als der Aufschlag
  const FLUEGEL = (p, weite, mitte = .14, hub = .82) => { const q = p * TAU + .5 * sin(p * TAU), a = hub * weite; return [mitte + a * cos(q), (mitte + a * cos(q - .85)) * .55 - (1 - weite) * .16, a * sin(q)]; };

  /* ---------- Frau Glitz ---------- */
  const GL = { s: 0x1d1c26, w: 0xf6f4ee, b: 0x2f5fa8, g: 0x2f8f7a, v: 0x6a3f9a };
  const GLANZ = { ohrstueck: 0xbfe6ff, bohrspitze: 0xe4ebf2, schluessel: 0xf0c558, lupe: 0xcfefff, gloeckchen: 0xffd45a, stimmgabel: 0xe6e9ef, kuli: 0xf4c95d, folie: 0xffffff };
  function elster(k, st) {
    const f = st.f || 0, p = f / 8, pose = st.pose || 'steht', fl = pose === 'fliegt', hz = pose === 'huepft' ? Math.max(0, sin(p * TAU)) : 0, l = st.l || 0, weite = (st.w === undefined ? 4 : st.w) / 4, hocke = pose === 'huepft' && !hz ? Math.max(0, -sin(p * TAU)) : 0;
    return forme(88, 80, 44, 52, k, () => {
      const schill = (t, x, y) => { const q = (x * .5 + y * .7 + f * .75 + 60) % 6; return t > .85 ? GL.v : q < 2 ? GL.b : q < 4 ? GL.g : GL.s; }, dick = pose === 'beleidigt' ? 1.22 : 1, n = fl ? .05 + (st.n || 0) * .15 : pose === 'pickt' ? -.62 : l === 4 ? -.12 : l === 1 ? .42 : st.kopf === 'hoch' ? .42 : .22 + (hz ? .16 - .4 * p : -.1 * hocke), u0 = (fl ? 8 : 7.6) + hz * 4.6 - (l === 4 ? 2.2 : l === 1 ? 1.8 : l === 2 ? .7 : 0) - hocke * 1.4;
      if (!fl) for (const s of [-1, 1]) { const v = pose === 'huepft' ? cos(p * TAU) * 1.5 : 0; glied([0, s * 1.5, u0 - 3], [v * .6 + .6, s * 1.6, hz * 4 + .4], .6, .6, 0x2a2420); strich([v * .6 + 2.2, s * 1.6, hz * 4 + .4], [v * .6 - .6, s * 1.6, hz * 4 + .4], 0x2a2420); } else if (st.b) for (const s of [-1, 1]) { glied([0, s * 1.5, u0 - 3], [st.b > 1 ? 4 : 1.5, s * 1.9, u0 - 7.4], .6, .6, 0x2a2420); strich([st.b > 1 ? 6 : 2.6, s * 1.9, u0 - 7], [st.b > 1 ? 3.4 : .6, s * 1.9, u0 - 7.8], 0x2a2420); }
      lage(0, 0, u0, 0, n, 0, () => {
        teil(); ei(0, 0, 0, 5.8, 3.9 * dick, 4.1 * dick, (a, b, c) => a > .42 ? GL.s : c < .16 ? GL.w : a < -.55 ? GL.s : Math.abs(b) > .5 && a > -.1 ? GL.w : GL.s);
        teil(); const sw = l === 1 ? 4 : l === 2 ? -4.5 : l === 3 ? 2 : l === 4 ? -3 : pose === 'steht' ? sin(p * TAU) * 1.4 : pose === 'huepft' ? 3 * sin(p * TAU - 1) - .6 : fl ? sin(p * TAU + 2) * 1.5 : pose === 'ruft' ? sin(p * TAU * 2) * 3 : 0; const fach = fl && (st.b || weite < .6) ? 3.6 : 1.7; lage(-5, 0, .4, 0, .08 - sw * .07 - (fl ? (st.n || 0) * .1 : 0), 0, () => kasten(-13.5, -fach, -.5, 1, fach, .6, (a, b, c, x, y) => a < -.8 && Math.abs(b) > .4 || Math.abs(b) > 1.1 - .55 * a - .1 && fach > 2 ? -1 : schill((1 - a) / 2, x, y)));
        if (fl || l === 1) { const fs = FLUEGEL(p, l === 1 ? 0 : weite, l === 1 ? .95 : .16), a = fs[0]; for (const s of [-1, 1]) lage(.6 + fs[2] * 1.4, s * 2.4, 1.6, 0, 0, s * a, () => { teil(); ei(0, s * 5.6, 0, 3.9, 6.6, .9, (q, b, c, x, y) => b * s > .35 ? (Math.floor(q * 4 + 8) & 1 ? GL.s : GL.w) : q > .1 ? GL.s : schill(.3, x, y)); lage(-1, s * 10.4, 0, s * (-.22 - .3 * Math.max(0, -fs[2])), 0, s * fs[1], () => ei(0, s * 3, 0, 3, 4.6, .8, (q, b) => Math.abs(q) < .55 && b * s < .5 ? GL.w : GL.s)); }); }
        else for (const s of [-1, 1]) { teil(); const auf = pose === 'ruft' || hz > .4 || l === 2 || l === 4 ? 1 : 0; ei(-1.6, s * (3.1 * dick + auf), .9 + auf * .6, 5.2, 1.4, 2.7, (a, b, c, x, y) => a > .35 && c > -.5 ? GL.w : schill(.3, x, y)); }
      });
      const kf = fl ? 7.4 : pose === 'pickt' ? 6.4 : pose === 'putzt' ? 3.6 : 4.8 - n * 1.6, ku = u0 + (fl ? 1.6 : pose === 'pickt' ? -1.6 : pose === 'putzt' ? 3.6 : pose === 'beleidigt' ? 4.2 : 5.4);
      lage(kf, 0, ku, pose === 'putzt' ? 2.2 + sin(p * TAU) * .2 : st.ky || 0, pose === 'pickt' ? -.8 : pose === 'putzt' ? -.7 : st.kopf === 'hoch' || pose === 'ruft' ? .35 : pose === 'beleidigt' ? .3 : 0, (st.schief || 0) * .5, () => {
        teil(); ei(0, 0, 0, 3.7, 3.3, 3.4, (a, b, c) => c > .55 && a < .3 ? 0x34406a : GL.s); teil(); const o = pose === 'ruft' && (f & 3) < 2 ? 1.2 : 0; glied([2.8, 0, 0], [7.2, 0, -.6 + o * .7], 1.4, .6, 0x4a4650); if (o) glied([2.6, 0, -.8], [6, 0, -2.4], 1, .5, 0x3a363e);
        for (const s of [-1, 1]) punkt(1.9, s * 2.6, .7, ['w'], { w: pose === 'beleidigt' || st.auge ? 0x8a8a98 : 0xffffff }, 4); if (st.beute) { teil(); beute(st.beute, f); }
      });
    }, { lz: 1.3, mass: 1.2 });
  }
  function beute(b, f) {
    const c = GLANZ[b] || 0xffffff, h = (f & 3) === 1 ? 0xffffff : c;
    if (b === 'bohrspitze' || b === 'kuli' || b === 'stimmgabel') { glied([7, -4, -1], [7, 4, -1], .9, .7, b === 'kuli' ? t => t < .3 ? 0xf4c95d : 0x24304e : c, 1); if (b === 'stimmgabel') glied([8.6, 0, -1], [8.6, 4, -1], .7, .7, c, 1); }
    else if (b === 'schluessel') { ei(7, 0, -2.2, 1.6, 1.4, 1.6, c, 1); glied([7, 0, -3], [7, 0, -7], .7, .7, c, 1); punkt(7.4, 1, -6, c, null, 9, 1); } else if (b === 'gloeckchen') { ei(7, 0, -2.6, 2.1, 2.1, 2.2, c, 1); punkt(8, 0, -5, 0x8a5a2a, null, 9); }
    else if (b === 'lupe') ei(7, 0, -3, 1, 2.6, 2.6, (p, q, r) => q * q + r * r > .5 ? 0xe3b04b : c, 1); else ei(7, 0, -1.2, 1.7, 1.7, 1.5, c, 1); punkt(8.6, .6, -.4, h, null, 9, 1);
  }

  /* ---------- Waldkauz: dreht den Kopf (ky), fliegt lautlos ---------- */
  const KA = { a: 0x8a6240, h: 0xb08a5c, d: 0x573a26, g: 0xe8d6b4 };
  function kauz(k, st) {
    const f = st.f || 0, p = f / 8, fl = st.pose === 'fliegt', fleck = (a, b, c) => (Math.floor(a * 5 + 9) * 3 + Math.floor(c * 6 + 9) * 5 + Math.floor(b * 5 + 9)) % 4 === 0 ? KA.d : c > .4 ? KA.h : KA.a;
    return forme(100, 84, 50, 56, k, () => {
      const a = sin(p * TAU) * .25, u = fl ? 9 : 8.6; lage(0, 0, u, 0, fl ? -.9 + (st.n || 0) * .16 : 0, 0, () => { teil(); ei(0, 0, 0, 5.6, 6.1 + (st.l === 2 ? 1.1 : 0), 8 + (fl ? 0 : a), (q, b, c) => q > .3 ? ((Math.floor(b * 4 + 8) + Math.floor(c * 5 + 9)) % 3 === 0 ? KA.a : KA.g) : fleck(q, b, c)); });
      if (fl || st.l === 1) { const fs = FLUEGEL(p, st.l === 1 ? 0 : (st.w === undefined ? 4 : st.w) / 4, st.l === 1 ? .9 : .12, .66), w = fs[0]; for (const s of [-1, 1]) lage(1 + fs[2] * 1.6, s * 4, st.l === 1 ? 13 : 11, 0, 0, s * w, () => { teil(); ei(0, s * 7, 0, 5.2, 8.4, 1, q => Math.floor(q * 3.4 + 8) & 1 ? KA.a : KA.h); lage(-1, s * 13, 0, s * -.15, 0, s * fs[1] * .85, () => ei(0, s * 4, 0, 4.4, 6.4, .9, (q, b) => Math.floor((b * s + 1) * 4) & 1 ? KA.d : KA.h)); }); if (fl) { teil(); kasten(-14, -3.6, 7, -6, 3.6, 8.2, q => Math.floor(q * 4 + 8) & 1 ? KA.d : KA.h); if (st.b) for (const s of [-1, 1]) { teil(); glied([4, s * 2.4, 6], [8, s * 2.6, 1.5], 1.7, 1.2, KA.g); ei(9, s * 2.6, 1, 1.8, 1.3, 1.1, 0xc9a86a); } } }
      else { for (const s of [-1, 1]) { teil(); ei(-1, s * 5.4, 8, 4.6, 1.6, 7, (q, b, c) => Math.floor(c * 5 + 9) % 3 === 0 ? KA.d : KA.a); teil(); ei(3.6, s * 2.2, .9, 1.8, 1.3, 1.1, 0xc9a86a); } teil(); kasten(-6.6, -2.6, -3, -4.4, 2.6, 4, KA.d); }
      lage(fl ? 7 : 1, 0, fl ? 12 : 18.4 + a * .6, st.ky || 0, fl ? -.1 : 0, (st.schief || 0) * .45, () => { teil(); ei(0, 0, 0, 6.3, 7, 6.2, (q, b, c) => q > .42 ? (Math.hypot(Math.abs(b) - .4, c - .05) < .42 ? KA.g : Math.abs(b) < .12 && c > -.2 ? KA.d : KA.h) : fleck(q, b, c)); for (const s of [-1, 1]) punkt(5.6, s * 2.7, .5, st.auge ? ['...', 'kkk'] : ['wkk', 'kkk', 'kkk'], AUGE, 5); punkt(6.8, 0, -1.6, ['yy', '.y'], { y: 0xe2a93a }, 6); });
    }, { lz: 1.4 });
  }

  /* ---------- Reiher ---------- */
  const RH = { a: 0x8f9fb0, h: 0xb6c3cf, w: 0xf4f3ec, s: 0x26262e, y: 0xe8a83a };
  function reiher(k, st) {
    const f = st.f || 0, p = f / 8, pose = st.pose || 'steht', z01 = (a, b) => { const t = Math.max(0, Math.min(1, (p - a) / (b - a))); return t * t * (3 - 2 * t); };
    // Stoß: langsam ausholen, blitzschnell zustoßen, kurz unten bleiben, mit Schwung wieder hoch
    const zack = pose === 'schnappt' ? -.24 * z01(0, .34) + 1.24 * z01(.38, .47) - z01(.62, .98) : 0;
    return forme(136, 122, 68, 88, k, () => {
      const fl = pose === 'fliegt', u = fl ? 12 + (st.b || 0) * 3.4 : 27, g0 = pose === 'geht' ? gang(p, 5, 7) : [0, 0], g1 = pose === 'geht' ? gang(p + .5, 5, 7) : pose === 'steht' ? [1, 11] : [2, 0];
      if (!fl) [[-1, g0], [1, g1]].forEach(([s, g]) => { teil(); const m = [-2 + g[0] * .3 + (g[1] > 2 ? 3 : 0), s * 1.8, 12 + g[1] * .5]; glied([-1, s * 2, u - 4], m, 1.1, .8, 0xa08a50); glied(m, [g[0], s * 1.8, g[1] + .5], .8, .7, 0xa08a50); strich([g[0] + 3, s * 1.8, g[1] + .5], [g[0] - 1.5, s * 1.8, g[1] + .5], 0x7a6a40); }); else { const h = (st.b || 0) / 3 * 1.45, v = st.v ? 1 : -1; for (const s of h ? [-1, 1] : [0]) { teil(); const K1 = [-8 + 7 * h - cos(h) * 7, s * 1.7, u - 1 - sin(h) * 9], K2 = [K1[0] - cos(h) * 8 + (v > 0 ? 5 * h : 0), s * 1.8, K1[2] - sin(h) * 9]; glied([-8 + 7 * h, s * 1.7, u - 1], K1, 1.1, .8, 0xa08a50); glied(K1, K2, .8, .7, 0xa08a50); if (h) strich([K2[0] + 2.6, K2[1], K2[2]], [K2[0] - 1, K2[1], K2[2] - .6], 0x7a6a40); } }
      lage(0, 0, u, 0, fl ? (st.n || 0) * .14 : .38 - zack * .3, 0, () => { teil(); ei(0, 0, 0, 10, 4.9, 5.3, (a, b, c) => c < -.35 || a > .7 ? RH.w : RH.a); if (fl || st.l === 1) { const fs = FLUEGEL(p, st.l === 1 ? 0 : (st.w === undefined ? 4 : st.w) / 4, st.l === 1 ? .85 : .1, .74), a = fs[0]; for (const s of [-1, 1]) lage(1 + fs[2] * 2, s * 3, 1.6, 0, 0, s * a, () => { teil(); ei(0, s * 9, 0, 6, 11, 1.1, q => q < -.35 ? RH.s : RH.a); lage(-1, s * 18, 0, s * (-.2 - .25 * Math.max(0, -fs[2])), 0, s * fs[1] * 1.1, () => ei(0, s * 6, 0, 4.6, 9, .9, (q, b) => b * s > .1 || q < -.1 ? RH.s : RH.a)); }); } else for (const s of [-1, 1]) { teil(); ei(-2, s * 4, .4, 9.4, 1.6, 4.2, (a, b, c) => a < -.66 ? RH.s : a > .5 && c < 0 ? RH.s : c > .3 ? RH.h : RH.a); } teil(); ei(-9.5, 0, -.6, 3.6, 2, 1.6, RH.s); });
      // Hals: S-Bogen, beim Schnappen gestreckt nach unten; beim Auffliegen erst lang, dann eingezogen
      const w = sin(p * TAU) * .5; let H = fl ? st.h ? [[8, 0, u + 1], [13, 0, u + 3], [18, 0, u + 4], [23, 0, u + 6]] : [[8, 0, u + 1], [12, 0, u - 1], [12, 0, u + 3], [15, 0, u + 4]] : [[7, 0, u + 4], [11, 0, u + 8], [7.5, 0, u + 14], [8.5 + w * .4, 0, u + 21]]; const Z = [[7, 0, u + 3], [12, 0, u + 1], [16, 0, u - 6], [20, 0, 8]]; if (zack) H = H.map((q, i) => q.map((v, j) => v + (Z[i][j] - v) * zack)); if (st.duck) H = [[7, 0, u + 3], [11, 0, u + 5], [8, 0, u + 7], [9, 0, u + 10]];
      teil(); kette(H, [3.2, 2.2, 2, 2.2], (t, nx, nz, nb, x, y) => nb > .55 && t < .8 && (y + 400) % 4 < 2 && Math.abs(nx) < .5 ? RH.s : t > .1 && nb > 0 ? RH.w : RH.h); const e = H[3];
      lage(e[0] + 1, 0, e[2] + 1, st.ky || 0, -zack * .9 + (st.kopf === 'hoch' ? .5 : 0) + (st.n && fl ? .1 : 0), 0, () => { teil(); ei(0, 0, 0, 3.6, 2.5, 2.6, (a, b, c) => c > .25 ? RH.s : RH.w); kette([[-2, 0, 1.4], [-6, 0, .6], [-10, 0, -2 + w]], [1, .7, .5], RH.s); teil(); glied([2.6, 0, -.2], [13, 0, -1.6], 1.4, .5, RH.y); for (const s of [-1, 1]) punkt(1.9, s * 2.1, .6, st.auge ? ['k'] : ['yk'], { y: RH.y, k: K }, 5); if (st.fisch) { teil(); lage(12.5, 0, -1.6, 0, 0, sin(p * TAU * 2) * .5, () => { ei(0, 0, 0, 1.3, 4, 1.9, 0xc3d2da); kasten(-.6, 3.4, -1.8, .6, 5.6, 1.8, 0x8fa6b4); }); } });
    }, { lz: 1.6 });
  }

  /* ---------- Entenfamilie: 0 die Mutter, 1 der Erpel, 2 das Küken ---------- */
  const EN = [{ m: 1, a: 0xa07a4c, h: 0xc49d68, d: 0x6a4c30, k: 0xb08a5a, br: 0xa07a4c, sch: 0xd98a3a }, { m: 1.06, a: 0xb9b6ad, h: 0xd3d0c6, d: 0x55433a, k: 0x23704a, br: 0x6a3a2a, sch: 0xe9c23a }, { m: .56, a: 0xf0cf58, h: 0xfbe48a, d: 0x9a7436, k: 0xf0cf58, br: 0xf4d870, sch: 0xe08a3a }];
  function ente(n, k, st) {
    const c = EN[n], m = c.m, f = st.f || 0, p = f / 8, pose = st.pose || 'schwimmt', nass = pose === 'schwimmt' || pose === 'taucht' || pose === 'gruendelt' || pose === 'schlaeft' && !st.land, fl = pose === 'flattert' || pose === 'fliegt';
    return forme(72, 64, 36, 44, k, () => {
      const kopf = (F, U, y, nk) => lage(F, 0, U, y, nk, 0, () => { teil(); const r = (n === 2 ? 5.4 : 3.8) * m; ei(0, 0, 0, r, r * .92, r, (a, b, d) => n === 1 ? (d > .5 ? 0x36996a : c.k) : n === 0 && Math.abs(d - .15) < .16 && a > -.2 ? c.d : d > .55 ? c.h : c.k); teil(); const o = st.ruft && (f & 3) < 2 ? .5 : 0; lage(r * .7, 0, -r * .2, 0, o, 0, () => ei(2.6 * m, 0, 0, 3 * m, 1.7 * m, .9 * m, c.sch)); if (o) ei(r * .7 + 2 * m, 0, -r * .5, 2.4 * m, 1.4 * m, .7 * m, mul(c.sch, .8)); for (const s of [-1, 1]) punkt(r * .5, s * r * .72, r * .28, n === 2 && !st.auge ? ['k', 'k'] : ['k'], AUGE, 4); });
      const rumpf = () => { teil(); ei(0, 0, 0, 9 * m, 5.5 * m, 5 * m, (a, b, d) => a > .5 ? c.br : a < -.62 ? (n === 1 ? K : c.d) : d < -.3 ? c.h : n === 1 ? c.a : (Math.floor(a * 7 + 9) + Math.floor(d * 5 + 9)) % 3 === 0 ? c.d : c.a); teil(); glied([-7 * m, 0, 1.6 * m], [-12 * m, 0, 4.6 * m + (st.wedel ? sin(p * TAU * 2) * 1.4 : 0)], 2.4 * m, .8 * m, n === 1 ? 0xf2efe6 : c.d); if (fl) { const w = FLUEGEL(p, 1, .16, .8)[0]; for (const s of [-1, 1]) lage(1, s * 4 * m, 2 * m, 0, 0, s * w, () => { teil(); ei(-1, s * 6 * m, 0, 4 * m, 7.4 * m, 1 * m, a => a < -.3 ? (n < 2 ? 0x3a5fb0 : c.d) : c.a); }); } else for (const s of [-1, 1]) { teil(); ei(-2 * m, s * 4.5 * m, 1.2 * m, 6.6 * m, 1.7 * m, 3.5 * m, (a, b, d) => a < -.25 && a > -.6 && d < .1 && n < 2 ? (Math.abs(a + .42) < .11 ? 0x3a62b8 : 0xf4f1e6) : Math.floor(a * 5 + 9) % 3 === 0 ? mul(c.a, .88) : c.a); } };
      if (pose === 'taucht') { lage(1, 0, 1, 0, -1.25 + sin(p * TAU) * .1, 0, rumpf); if (n !== 2) for (const s of [-1, 1]) { teil(); glied([-5 * m, s * 3, 5 * m], [-8 * m + sin(p * TAU + s) * 2, s * 3.4, 8 * m], 1, 1, 0xe08a3a); } return; }
      const land = !nass && !fl || st.land, u = (land ? 7.4 : fl ? 5 : 2.6) * m + (pose === 'schwimmt' ? sin(p * TAU) * .35 : 0), wat = pose === 'geht' ? sin(p * TAU) * .24 : pose === 'schwimmt' ? sin(p * TAU + 1) * .05 : 0, gier = pose === 'geht' ? sin(p * TAU + .5) * .13 : 0;
      if (land) for (const s of [-1, 1]) { teil(); const g = pose === 'geht' ? gang(p + (s > 0 ? .5 : 0), 3 * m, 2.4 * m) : [0, 0]; glied([-.5, s * 2.6 * m, u - 3 * m], [g[0], s * 2.6 * m, g[1] + .6], m, .8 * m, 0xe08a3a); ei(g[0] + 1.4 * m, s * 2.7 * m, g[1] + .5, 2.3 * m, 1.7 * m, .7, 0xe08a3a); }
      lage(0, 0, u + (pose === 'geht' ? Math.abs(cos(p * TAU)) * .7 * m : 0), gier, (land ? .16 : .06) + (fl ? .5 : 0), wat, rumpf); if (pose === 'schlaeft') { kopf(1 * m, u + 5.6 * m, 2.7, -.3); return; }
      const gr = pose === 'gruendelt' ? 1 : 0, kF = (gr ? 11 : n === 2 ? 5 : 8 + (pose === 'geht' ? cos(p * TAU * 2 - .5) * 1.5 : pose === 'schwimmt' ? cos(p * TAU) * .5 : 0)) * m, kU = u + (gr ? 1 : n === 2 ? 7.6 : 9 + (st.kopf === 'hoch' ? 2.4 : 0)) * m; if (n < 2) { teil(); glied([6 * m, 0, u + 1], [kF - 1, 0, kU - 1.6 * m], 3.2 * m, 2.5 * m, t => n === 1 ? (t > .25 && t < .55 ? 0xf6f3ea : t >= .55 ? c.k : c.br) : c.a); } kopf(kF, kU, st.ky || 0, gr ? -.7 : st.kopf === 'hoch' ? .3 : 0);
    }, { lz: 1.4, wasser: nass, mass: 1.12 });
  }

  /* ---------- Bruno, der Rückeroboter ---------- */
  const BR = { g: 0xc6c040, h: 0xdcd661, d: 0x8d8a2e, s: 0x3b423f, e: 0x87948f, eh: 0xa9b6b0 }, MOOS = [0x4f8a3a, 0x6aa344, 0x3f7434, 0x85b654], NAME = PX.text('BRUNO');
  // Schrift auf schrägen Seiten: jeder Buchstabe steht gerade, nur die Zeile folgt der Schräge. lauf: Schriftspalten je Pixel vorwärts
  const schild = (text, u, v, k, s, lauf) => { const i = Math.floor(u), a = k / 16 * TAU, g = s * (cos(a) + sin(a)) * Math.SQRT1_2 / 2 / lauf; return text(i, Math.floor(v + g * ((i & 3) - 1))); };
  const moosig = (a, b) => MOOS[(hash(Math.floor(a), Math.floor(b)) * 4) | 0];
  const stamm = (f, s0, s1, u, r) => { teil(); walze(f, (s0 + s1) / 2, u, r, s1 - s0, 1, (a, b, c) => { if (Math.abs(b) > .985) { const q = Math.hypot(a, c); return q > .84 ? 0x6a4526 : q < .2 || q > .45 && q < .58 ? 0xc99556 : 0xe3b878; } return Math.floor(b * 9 + a * 3 + 40) % 4 === 0 ? 0x6a4527 : Math.floor(b * 23 + c * 2 + 60) % 5 === 0 ? 0x94653a : 0x7f5530; }); };
  function bruno(k, st) {
    const f = st.f || 0, p = f / 8, pose = st.pose || 'steht', geht = pose === 'geht', arm = st.arm || (pose === 'laedt' ? 'lehnt' : 'ruht');
    return forme(180, 170, 90, 128, k, () => {
      const gw = st.gw ? .5 : 1, w1 = p * TAU, last = geht ? gw : 0;      // last: wie sehr das Gewicht arbeitet. Der Rumpf sinkt auf jeden Tritt und federt hoch, Kopf und Arme kommen etwas später an
      const u0 = (pose === 'laedt' ? 31 : 44) + (geht ? (2.9 * Math.abs(sin(w1 + .35)) ** .7 - 1.9) * gw : st.starr ? 0 : sin(w1) * .5) + (st.v || 0), roll = last * sin(w1 + .2) * .055, schw = last * sin(w1 + .2) * 1.5, spaet = last * sin(w1 * 2 - 1.1), arme = last * sin(w1 - .9) + (st.v || 0) * .5;
      for (const [a, b, q] of [[1, -1, 0], [1, 1, .5], [-1, -1, .5], [-1, 1, 0]]) {
        const g = geht ? gang(p + q, 9 * gw, 8.5 * gw) : [0, 0], h = [a * 16, b * 14 + schw, u0 - 3 + b * roll * 14], z = [a * 26 + g[0], b * 23, g[1]], m = [a * 26 + g[0] * .35, b * 24, (u0 - 3) * .72 + g[1] * .5];
        teil(); ei(h[0], h[1], h[2], 7, 7, 7, BR.s); teil(); glied(h, m, 5.6, 5, (t, nx, nz, nb, x, y) => t > .4 && t < .52 ? BR.d : BR.g); teil(); ei(m[0], m[1], m[2], 5.6, 5.6, 5.4, BR.e); ei(m[0], m[1] + b * 4, m[2], 2, 2, 2, BR.s); teil(); glied([m[0], m[1], m[2] - 4], [z[0], z[1], z[2] + 7], 3.8, 4.8, t => t < .25 ? BR.e : t > .8 ? BR.d : BR.g); teil(); walze(z[0], z[1], z[2] + 2.8, 7, 5.4, 2, (q1, q2, c) => c > .98 ? 0x5a625e : BR.s);
      }
      lage(0, schw, u0, 0, last * sin(w1 * 2 + .5) * .03 - (st.v || 0) * .012, roll, () => {
        teil(); rund(0, 0, 0, 27, 20, 16, 3.1, (a, b, c, x, y) => {
          const s = b > 0 ? 1 : -1, u = a * 16.6 * s, v = c * 16, seite = Math.abs(b) > .55 && c < .72;
          if (c > .82 - PX.noise(a * 5 + 9, b * 4 + 9) * .5 + (a > .4 ? .2 : 0) - (hash(Math.floor(u / 2 + 30), s + 3) < .3 && c > .4 ? .22 : 0)) return moosig(a * 13, b * 10 + c * 4); if (c < -.62) return BR.s;
          if (seite) { if (v < 7 && v > -2.4 && u > -10 && u < 10.5 && schild(NAME, u + 10, 4 - v, k, s, .615)) return 0x2f3a24; const d = Math.hypot(u - 13 * s, v + 1); if (s > 0 && d < 3.4) return d > 2.7 ? 0xd98a2a : Math.abs(v + .4) < .5 && Math.abs(Math.abs(u - 13) - 1) < .6 ? 0x5a3a1a : 0xffd44a; if (s < 0) { const q = u - 12.5, w = v + 1; if (Math.abs(q) < 3 && w < 2.4 - (Math.abs(q) < .7 ? 1 : 0) && w > Math.abs(q) * 1.2 - 3.4) return 0xd8485a; } if (u * s < -13 && u * s > -21 && Math.abs(((v + 20) % 3) - 1) < .6 && v < 3 && v > -7) return BR.s; if (Math.abs(u * .55 + v + 5) < .45 && u > -5 && u < 4 || Math.abs(u * .55 + v + 6.6) < .4 && u > -1 && u < 6) return 0xe3eaa0; }
          return Math.abs(c + .32) < .035 ? BR.d : c > .3 && Math.abs(a - .1) < .02 ? BR.d : a < -.8 && Math.abs(Math.abs(b) - .55) < .14 && c > -.12 && c < .22 ? (st.starr || (f >> 1) & 1 ? 0xd8483a : 0x7a2a24) : BR.g;
        });
        teil(); for (const [a, b, r, i] of [[-12, -7, 5, 0], [-15, 6, 6, 1], [-3, 9, 5, 2], [-5, -3, 6, 3], [6, -8, 4, 1], [-20, 0, 4, 2]]) ei(a, b, 14.2 + (i & 1), r, r * .95, 2.6, (q, w, e, x, y) => moosig(x, y)); for (const [a, b, c] of [[-13, 7, 0xffffff], [-4, -4, 0xffe28a], [-17, -3, 0xf2a7c8], [-2, 9, 0xffffff]]) punkt(a, b, 18.4, ['.w.', 'wyw', '.w.'], { w: c, y: 0xe8a93a }, 6);
        teil(); glied([-20, 5, 14], [-20.5, 5.5, 22], .7, .6, 0x5a8f3f); ei(-21.6, 5.5, 22, 2.4, 1.3, 1.1, 0x86c25a); ei(-19, 5.8, 20.6, 2, 1.2, 1, 0x6fae48);      // ein Schössling, der auf ihm wächst
        // Kopf: Kissen mit dunklem Visier, zwei warme Augen, Lampe obenauf
        teil(); glied([20, 0, 9], [25, 0, 13], 5, 4.6, BR.s); lage(27 + (st.v || 0) * .3, 0, 18 + (st.nick || 0) * -2 + spaet * 1.1, (st.ky || 0) - last * sin(w1 - .5) * .09, (st.nick || 0) * -.22 + spaet * .07, -roll * .8, () => {
          teil(); rund(0, 0, 0, 9.6, 10.4, 8, 3, (a, b, c) => a > .5 && Math.abs(c + .02) < .5 && Math.abs(b) < .8 ? 0x1c2a2c : c > .55 && PX.noise(a * 3 + 4, b * 3 + 2) > .5 ? moosig(a * 6, b * 6) : Math.abs(b) > .9 && Math.hypot(a, c) < .4 ? BR.e : BR.g); const w = st.auge || !st.starr && f === 7 && st.blinzelt;
          for (const s of [-1, 1]) punkt(9.4, s * 4.2, .2, w ? ['...', 'yyy'] : st.froh ? ['.y.', 'y.y'] : ['yy', 'yy', 'yy'], { y: 0xffe9a0 }, 6, 1); teil(); walze(-1, 0, 8.6, 4.6, 2.4, 2, BR.s); teil(); ei(-1, 0, 11, 3.9, 3.9, 4, st.lampe ? 0xffe27a : 0xe0b23a, st.lampe); punkt(1, -1, 12.4, 0xfff6d0, null, 6, st.lampe); const an = -spaet * 2.4 - (st.v || 0); glied([-6, 6, 6], [-9 + an, 8, 15], .6, .5, BR.s); punkt(-9 + an, 8, 16, 0xd8483a, null, 9, 1);
        });
        // Greifarme
        const A = { ruht: s => [[29 + arme * s * 2.6, s * 24, -11 - spaet * .8], [37 + arme * s * 5.5, s * (17 - spaet), -17 + Math.abs(arme) * 1.6 - spaet * 1.4]], lehnt: s => [[30, s * 23, -14], [38, s * 13, -20]], kreuz: s => [[33, s * 22, -8], [40, s * -8, -3 + s * 1.6]], traegt: s => [[32, s * 22, -10 + spaet * 1.2], [44, s * 15, -8 + spaet * 2.4 - (st.v || 0) * .6]], stapelt: s => { const h = (1 - cos(p * TAU)) / 2; return [[33, s * 22, -12 + h * 8], [43 + h * 6, s * 15, -20 + h * 24]]; }, hoch: s => [[25, s * 27, 13], [30, s * 17, 33 + (st.starr ? 0 : sin(p * TAU) * .6)]], winkt: s => s > 0 ? [[24, 28 + sin(w1 + .7) * 2, 12], [27 + sin(w1) * 2, 30 + sin(w1) * 8, 30 + cos(w1 * 2) * 1.2]] : [[29, s * 24, -11], [37, s * 17, -17]], saegt: s => [[32, s * 21, -8], [44 + sin(p * TAU) * 6, s * 5 + 3, -14]], reicht: s => s > 0 ? [[34, 20, -4], [50, 12, 0]] : [[29, s * 24, -11], [37, s * 17, -17]] }[arm];
        for (const s of [-1, 1]) { const [e, h] = A(s); teil(); ei(19, s * 19, 0, 5.4, 4.6, 5.4, BR.e); teil(); glied([20, s * 21, 0], e, 3.8, 3.4, t => t > .3 && t < .5 ? BR.d : BR.h); teil(); ei(e[0], e[1], e[2], 4, 4, 4, BR.s); teil(); glied(e, h, 3, 2.8, BR.e); teil(); ei(h[0], h[1], h[2], 4, 4, 3.8, BR.s); const zange = arm === 'hoch' ? [0, 0, 1] : [1, 0, 0]; for (const q of [-1, 1]) kette([h, [h[0] + zange[0] * 5, h[1] + q * 4, h[2] + zange[2] * 5 - .5], [h[0] + zange[0] * 9, h[1] + q * 1.6, h[2] + zange[2] * 9 - 1]], [1.8, 1.6, 1.1], BR.eh); }
        if (st.log) { const h = A(1)[1]; stamm(h[0] + 5, -33, 33, h[2] + 3.6, 6.2); } if (st.balken) { const h = A(1)[1]; teil(); kasten(h[0] - 3, -44, h[2] + 7, h[0] + 4, 44, h[2] + 14, (a, b, c) => Math.abs(b) > .985 ? 0xe9cf9a : Math.floor(c * 3 + b * 2 + 9) % 3 ? 0xd2a566 : 0xc49454); } if (st.saege) { const h = A(1)[1]; teil(); kasten(h[0] - 6, 2, h[2] - 9, h[0] + 26, 3.4, h[2] - 3, (a, b, c, x) => c < -.6 && x & 1 ? -1 : 0xcfd6da); }
      });
    }, { lz: 2.4 });
  }

  /* ---------- Moos, die Hüterdrohne ---------- */
  const rotor = (f, s, u, r, ph, c) => walze(f, s, u, r, .8, 2, (a, b, q, x, y) => { const w = Math.atan2(b, a) + ph * Math.PI, d = Math.hypot(a, b); return d < .2 ? 0x33403a : Math.abs(sin(w)) < .26 ? c : d > .86 || (x + y & 1) && Math.abs(sin(w + .6)) < .45 ? mul(c, .86) : (x & 1) && (y & 1) ? mul(c, .8) : -1; }, 2);
  /* n und r: Neigung nach vorn und zur Seite in Stufen zu KIPP. Rotoren, Trieb und Lichter malt der Flug jedes Bild neu (siehe Schweben), nur im Bildnis (st.bild) stehen sie im Sprite */
  const KIPP = .085, MOOSROT = [[14.5, 0, 28], [0, 14.5, 28], [-14.5, 0, 28], [0, -14.5, 28]], KLINGROT = [[13, 13, 18.6], [-13, 13, 18.6], [-13, -13, 18.6], [13, -13, 18.6]];
  function moos(k, st) {
    const g = (st.g || (st.giesst ? 3 : 0)) / 3;
    return forme(84, 80, 42, 54, k, () => lage(0, 0, 12, 0, (st.n || 0) * KIPP, (st.r || 0) * KIPP, () => {
      for (const [i, [X, Y]] of MOOSROT.entries()) { teil(); kette([[X * .34, Y * .34, 7], [X * .75, Y * .75, 10], [X, Y, 13]], [1.2, 1, .9], 0x7f8f78); ei(X, Y, 13.6, 1.7, 1.7, 2, 0x3f4c44); if (st.bild) rotor(X, Y, 16, 6.8, i * .2, 0xdfeadb); }
      teil(); ei(0, 0, 0, 10.4, 10.4, 9.4, (a, b, c, x, y) => c > .2 + sin(Math.atan2(b, a) * 7) * .07 ? moosig(a * 5.2 + 9, b * 5.2 + c * 3 + 9) : Math.abs(c + .18) < .06 ? 0x9fb08e : c < -.6 ? 0x8a9a80 : 0xe6ecd8);
      teil(); for (const [a, b, r] of [[-3, 3, 4], [-4, -4, 4], [2, 0, 4.4], [-7, 0, 3]]) ei(a, b, 7.6, r, r, 2.4, (q, w, e) => moosig(q * r + a + 20, w * r + b + e * 2 + 20)); punkt(-3, 4, 10.6, ['.w.', 'wyw', '.w.'], { w: 0xffffff, y: 0xf0b53a }, 7); punkt(-1, -4, 10.4, 0xf2a7c8, null, 7);
      for (const s of [-1, 1]) { teil(); ei(8, s * 4.6, .8, 3, 4.4, 4.6, (a, b, c) => Math.hypot(b, c) > .78 ? 0x5f7f6e : 0x14262c); if (st.auge) punkt(10.8, s * 4.4, st.auge > 1 ? 2.4 : .6, ['ssssss', 'kkkkkk'], { s: 0xc5d4b2, k: 0x5f7f6e }, 6); else { const q = (st.b || 0) * 1.1; punkt(10.8, s * 4.4 - 1.2 + q, 2.2, ['ww', 'w.'], { w: 0xffffff }, 6, 1); punkt(10.8, s * 4.4 + 1 + q, -.8, 0x5fd0c8, null, 6, 1); } } if (st.froh) for (const s of [-1, 1]) punkt(9.4, s * 7, -3, ['rr'], { r: 0xf0a0a0 }, 5);
      // Gießkännchen am Ärmchen; g kippt es nach vorn
      teil(); kette([[2, 9, -4], [5, 11.6, -5], [7, 11.4, -6 - g]], [1, .9, .8], 0x6f7f6c); lage(8, 11, -9 - g, 0, g * -.95, 0, () => { teil(); walze(0, 0, -2, 3.4, 6, 2, (a, b, c) => c > .97 ? 0x2a5a66 : c > .5 && c < .72 ? 0x7fc0cc : 0x5fa8b8); glied([3, 0, -3.6], [8, 0, 1], .9, .7, 0x4a8fa0); ei(8.6, 0, 1.4, 1.4, 1.6, 1.2, 0x7fc0cc); kette([[-2, 0, 1.4], [-5, 0, .4], [-3.4, 0, -4]], [.6, .6, .6], 0x3f7f90); });
    }), { lz: 1.8 });
  }

  /* ---------- Klinges Drohne: gefaltet wie aus schwarzem Papier, vorn ein Schlitz, in dem ein rotes Licht wandert ---------- */
  const RUMPF = [[0, 0, 1, .62], [0, 0, -1, .55], [1, 0, .5, 1], [-1, 0, .55, .98], [.3, 1, .75, 1], [.3, -1, .75, 1], [.2, 1, -.6, .92], [.2, -1, -.6, .92], [1, 0, -.9, 1.04]];
  function drohne(k, st) {
    const aus = st.aus;
    return forme(92, 76, 46, 50, k, () => lage(0, 0, 9, 0, (st.n || 0) * KIPP, (st.r || 0) * KIPP, () => {
      for (const [i, [X, Y]] of KLINGROT.entries()) { teil(); kette([[X * .42, Y * .3, 1], [X * .8, Y * .8, 2.6], [X, Y, 6]], [1.9, 1.4, 1.2], 0x23252c); teil(); walze(X, Y, 6.6, 2.4, 4, 2, (a, b, c) => c > .97 ? 0x5a5e6b : c < -.4 ? 0x15161b : 0x3a3d47); if (st.bild) rotor(X, Y, 9.6, 7.6, i * .15, 0x9aa4b4); }
      for (const s of [-1, 1]) { teil(); const e = aus ? 1.6 : 0; kette([[3, s * 5, -2], [5, s * (7 + e), -6], [8, s * (7.6 + e), -8.4]], [.9, .8, .6], 0x2c2f37); kette([[-4, s * 5, -2], [-6, s * (7 + e), -6], [-9, s * (7.6 + e), -8.4]], [.9, .8, .6], 0x2c2f37); }
      teil(); fels(0, 0, 0, 14, 8.4, 6.4, RUMPF, (a, b, c) => c > .6 ? (Math.abs(b) < .13 ? 0x14151a : a < -.35 && a > -.55 ? 0x14151a : 0x33363f) : a > .55 && c < .16 && c > -.2 && Math.abs(b) < .62 ? 0x090a0d : Math.abs(c - .3) < .05 && a < .4 ? 0x6b5a34 : c < -.4 ? 0x14151a : 0x272931);
      teil(); fels(-6, 0, 5, 6, 1.4, 5, [[0, 0, 1, .7], [1, 0, .9, .8], [-1, 0, 0, .9], [0, 1, .2, 1], [0, -1, .2, 1], [0, 0, -1, 1]], 0x3f434f); punkt(-1, 0, 5.4, 0xc8ccd6, null, 6);
      if (st.bild) punkt(13, 0, .4, ['ow', 'oo'], { o: 0xff3a30, w: 0xffc0b0 }, 9, 1); if (aus) punkt(12.6, 0, .4, ['dd'], { d: 0x4a1a1c }, 6);
    }), { lz: 1.8 });
  }

  /* ---------- Jontes Lastenrad; der Fahrer ist eine eigene Figur ---------- */
  const POST = PX.text('EILT');
  function rad(k, st) {
    const p = (st.f || 0) / 8, hops = st.h ? 1.5 : 0, voll = st.leer ? 0 : 1, T1 = 0x2f8f8a, D1 = 0x2a2c30;
    const reifen = (f, s, u, r) => { teil(); for (let a = 0; a < TAU; a += .6 / r) glied([f + cos(a) * r, s, u + sin(a) * r], [f + cos(a) * r, s, u + sin(a) * r], 1.35, 1.35, D1); teil(); for (let a = 0; a < TAU; a += .5 / r) glied([f + cos(a) * (r - 1.9), s, u + sin(a) * (r - 1.9)], [f + cos(a) * (r - 1.9), s, u + sin(a) * (r - 1.9)], .5, .5, 0xc9ced2); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU - (st.s || 0) / 4 * TAU / 8 * (r > 10 ? 1 : 1.5); strich([f, s, u], [f + cos(a) * (r - 2), s, u + sin(a) * (r - 2)], st.faehrt ? 0x7d858b : 0x9aa2a8); } ei(f, s, u, 1.8, 2.6, 1.8, 0x5a6066); };
    return forme(160, 130, 80, 84, k, () => {
      reifen(-36, 0, 14.5, 13); reifen(44, 0, 10, 8.6); const rohr = (a, b, r = 1.5, c = T1) => glied(a, b, r, r, c);
      teil(); rohr([-36, 2.4, 14.5], [-15, 2, 13]); rohr([-36, -2.4, 14.5], [-15, -2, 13]); rohr([-36, 2.4, 14.5], [-22, 1.4, 31], 1.1); rohr([-36, -2.4, 14.5], [-22, -1.4, 31], 1.1); rohr([-15, 0, 13], [-23, 0, 36], 1.8); rohr([-22, 0, 31], [0, 0, 26], 1.8); rohr([-15, 0, 13], [0, 0, 22], 1.8); rohr([0, 0, 20], [-3, 0, 45], 1.7); rohr([0, 0, 18], [6, 0, 8], 1.8); rohr([6, 0, 8], [36, 0, 8], 1.8); rohr([36, 0, 8], [43, 0, 22], 1.6); rohr([43, 3, 21], [44, 3, 10], 1.2); rohr([43, -3, 21], [44, -3, 10], 1.2);
      teil(); glied([-29, 0, 37.5], [-18, 0, 38], 2.8, 1.7, 0x4a2f22); teil(); kette([[-6, -10, 47], [-3, -5, 46], [-3, 5, 46], [-6, 10, 47]], [1.2, 1.1, 1.1, 1.2], 0x8a9298); for (const s of [-1, 1]) glied([-6, s * 9, 47], [-9, s * 11, 47], 1.7, 1.7, 0x4a2f22); ei(-2, -4, 48.6, 1.6, 1.6, 1.4, 0xe3b04b);
      teil(); const a = -p * TAU; for (const s of [-1, 1]) { const q = s === (st.nah || 1) ? a : a + Math.PI; glied([-15, s * 3, 13], [-15 + cos(q) * 6, s * 3.6, 13 + sin(q) * 6], .9, .9, 0xb0b6ba); kasten(-18 + cos(q) * 6, s * 3.6 - (s < 0 ? 4 : 0), 12.4 + sin(q) * 6, -12 + cos(q) * 6, s * 3.6 + (s > 0 ? 4 : 0), 14 + sin(q) * 6, D1); } ei(-15, 2.8, 13, 4, .8, 4, 0x8a9298);
      // Kiste mit Brett, Aufschrift und Päckchen
      teil(); const br = (x, y, c) => Math.floor((c + 1) * 2.5) % 2 ? 0xc48a4c : 0xb67c40; kasten(5, -11.5, 12, 37, 11.5, 29, (q, b, c, x, y) => { if (Math.abs(b) > .99) { const s = b > 0 ? 1 : -1, u = q * 11.3 * s + 7.5, v = 3.6 - c * 8.5; if (schild(POST, u, v, k, s, .706)) return 0xfff3d8; if (c * 8.5 > -5.6 && c * 8.5 < 6.6 && Math.abs(q) < .66) return T1; } if (Math.abs(q) > .99 && Math.hypot(b * 11, c * 8) < 4.6) return Math.hypot(b * 11, c * 8) < 3.2 ? 0xffd44a : 0xfff3d8; return c > .99 ? 0x7a5230 : Math.abs(c) > .86 ? 0x8f5f32 : br(q, b, c); });
      if (voll) { teil(); kasten(8, -9, 28 + hops, 19, 3, 37 + hops, (q, b, c) => Math.abs(q) < .12 || Math.abs(b) < .12 ? 0x9a3a30 : 0xd9b27c); teil(); kasten(21, -8, 28, 33, 2, 34, (q, b, c) => Math.abs(b) < .15 ? 0xf6ecd8 : 0x5f8fb8); teil(); kasten(10, 4.6, 28 + hops * .7, 22, 10, 33 + hops * .7, (q, b, c) => Math.abs(q) < .1 ? 0x4a6a3a : 0xe8d2a4); teil(); glied([27, 6.4, 30], [27, 6.4, 41], 2.2, 2.2, (t) => t > .9 ? 0xe9dcc0 : 0xc8b88f); }
      teil(); kasten(38, -2.4, 21, 41, 2.4, 25, 0x5a6066); punkt(41.6, 0, 23, ['yy', 'yy'], { y: 0xfff0b0 }, 6, 1); punkt(-41, 0, 27, ['rr'], { r: 0xe0483a }, 9, 1); teil(); glied([-38, 3, 22], [-39, 3.4, 62], .7, .5, 0xe8e2d0);      // die Fahne daran weht live, siehe W.rad
      if (!st.faehrt) { teil(); glied([-12, 4, 12], [-8, 9, 0], .9, .9, 0x6a7076); }
    }, { lz: 2 });
  }

  /* ---------- Fertige Bilder ---------- */
  /* k darf auch halbe Stufen haben. Neue Bilder bekommen je Bild nur ein paar Millisekunden. Was zu spät kommt, zeigt so lange ein fertiges mit gleicher Haltung
     und höchstens einer Richtung daneben; gibt es keins, wird doch gerechnet: lieber ein Bild später als eine falsche Drehung */
  const NEBEN = new Set(['f', 'ohr', 'auge', 'ky', 'kau', 'schief', 'wedel', 'nick', 'maulauf', 'gw', 'wipp', 'puls', 's', 'h', 'v', 'l']);
  let takt = null, rest = 0;
  const mach = (art, fn) => { const nah = new Map(), grob = st => { let k = ''; for (const n in st) if (st[n] && !NEBEN.has(n)) k += n + st[n] + ','; return k; }; return (k, st = {}) => {
    k = ((k % 16) + 16) % 16; if (st.f && typeof Bild !== 'undefined' && Bild.lahm) st.f = Math.floor(st.f); const key = art + k + '|' + schl(st), s = lager.get(key), g = grob(st), kk = Math.round(k) & 15; if (s) { const a = hol(key); nah.set(kk + g, a); return a; }
    if (typeof Bild !== 'undefined' && Bild.T !== takt) { takt = Bild.T; rest = Uhr.pause ? 1e9 : 4; } if (rest <= 0) { const n = nah.get(kk + g) || nah.get((kk + 1 & 15) + g) || nah.get((kk + 15 & 15) + g); if (n) return n; }
    const a = performance.now(), neu = hol(key, () => fn(k, st)); rest -= performance.now() - a; if (nah.size > 400) nah.clear(); nah.set(kk + g, neu); return neu;
  }; };
  const bild = {
    fuchs: mach('fu', (k, s) => vier(k, FUCHS, s)), welpe1: mach('w1', (k, s) => vier(k, WELPE[0], s)), welpe2: mach('w2', (k, s) => vier(k, WELPE[1], s)), welpe3: mach('w3', (k, s) => vier(k, WELPE[2], s)), krume: mach('kr', (k, s) => vier(k, KRUME, s)),
    reh1: mach('r1', (k, s) => vier(k, REH[0], s)), reh2: mach('r2', (k, s) => vier(k, REH[1], s)), dachs: mach('da', (k, s) => vier(k, DACHS, s)), hase: mach('ha', hase), eich: mach('ei', eich), elster: mach('gl', elster), kauz: mach('ka', kauz), reiher: mach('rh', reiher),
    ente1: mach('e1', (k, s) => ente(0, k, s)), ente2: mach('e2', (k, s) => ente(1, k, s)), ente3: mach('e3', (k, s) => ente(2, k, s)), bruno: mach('br', bruno), moos: mach('mo', moos), drohne: mach('dr', drohne), rad: mach('ra', rad),
  };
  const probe = (art, ...l) => { proben[art] = l.map(([name, st, n = 8]) => [name, (k, f) => bild[art](k, Object.assign({ f }, st)), n]); };
  probe('bruno', ['steht', { pose: 'steht' }, 1], ['geht', { pose: 'geht' }], ['verschränkt', { arm: 'kreuz', starr: 1 }, 1], ['trägt', { pose: 'geht', arm: 'traegt', log: 1 }, 4], ['stapelt', { arm: 'stapelt', log: 1 }, 4], ['lädt', { pose: 'laedt', auge: 1 }, 1], ['hält', { arm: 'hoch', lampe: 1 }, 1], ['sägt', { arm: 'saegt', saege: 1 }, 2], ['winkt', { arm: 'winkt', froh: 1 }, 2]);
  probe('rad', ['steht', {}, 1], ['fährt', { faehrt: 1 }, 2]); probe('moos', ['Bildnis', { bild: 1 }, 1], ['gießt', { giesst: 1 }, 1], ['froh', { froh: 1, auge: 1 }, 1], ['neigt', { n: -4 }, 1], ['rollt', { r: 4 }, 1]); probe('drohne', ['Bildnis', { bild: 1 }, 1], ['neigt', { n: -4 }, 1], ['aus', { aus: 1 }, 1]);
  probe('fuchs', ['steht', {}, 1], ['geht', { pose: 'geht' }], ['rennt', { pose: 'rennt' }], ['sitzt', { pose: 'sitzt' }, 2], ['frisst', { kopf: 'tief', kau: 1 }, 2], ['lauert', { pose: 'lauert' }, 2], ['liegt', { pose: 'liegt' }, 1], ['schläft', { pose: 'schlaeft' }, 2], ['Brot', { pose: 'geht', maul: 'brot' }, 2]);
  probe('welpe1', ['steht', {}, 1], ['geht', { pose: 'geht' }], ['rennt', { pose: 'rennt' }], ['Spiel', { pose: 'spiel', wedel: 1 }, 4], ['springt', { pose: 'springt' }, 4], ['sitzt', { pose: 'sitzt' }, 1], ['schläft', { pose: 'schlaeft' }, 1], ['liegt', { pose: 'liegt' }, 1]);
  probe('krume', ['steht', { wedel: 1 }, 4], ['geht', { pose: 'geht' }], ['rennt', { pose: 'rennt', maulauf: 1 }], ['sitzt', { pose: 'sitzt', wedel: 1 }, 2], ['bettelt', { pose: 'bettelt', maulauf: 1 }, 2], ['liegt', { pose: 'liegt' }, 1], ['schläft', { pose: 'schlaeft' }, 1], ['Stock', { pose: 'rennt', maul: 'stock' }, 2], ['schnuppert', { kopf: 'tief' }, 1]);
  probe('reh1', ['steht', {}, 1], ['geht', { pose: 'geht' }], ['äst', { kopf: 'tief', kau: 1 }, 2], ['lauscht', { kopf: 'hoch', ohr: 1 }, 1], ['rennt', { pose: 'rennt' }]); probe('reh2', ['steht', {}, 1], ['äst', { kopf: 'tief' }, 1], ['liegt', { pose: 'liegt' }, 1]);
  probe('dachs', ['geht', { pose: 'geht' }], ['schnuppert', { kopf: 'tief' }, 1], ['schläft', { pose: 'schlaeft' }, 1]); probe('hase', ['sitzt', { pose: 'sitzt', putz: 1 }, 2], ['hockt', {}, 1], ['hoppelt', { pose: 'geht' }], ['frisst', { kopf: 'tief' }, 1]);
  probe('eich', ['sitzt', { nuss: 1, kau: 1 }, 2], ['huscht', { pose: 'geht' }], ['klettert', { pose: 'klettert' }, 4], ['kopfunter', { pose: 'kopfunter' }, 2]);
  probe('elster', ['steht', {}, 2], ['hüpft', { pose: 'huepft' }], ['fliegt', { pose: 'fliegt', beute: 'schluessel' }], ['pickt', { pose: 'pickt' }, 1], ['ruft', { pose: 'ruft' }, 2], ['putzt', { pose: 'putzt' }, 1], ['späht', { schief: 1, kopf: 'hoch' }, 1], ['beleidigt', { pose: 'beleidigt' }, 1], ['Beute', { beute: 'bohrspitze' }, 1], ['Lupe', { beute: 'lupe' }, 1], ['Glöckchen', { beute: 'gloeckchen' }, 1]);
  probe('kauz', ['sitzt', {}, 1], ['Kopf', { ky: 1.6 }, 1], ['schläft', { auge: 1 }, 1], ['fliegt', { pose: 'fliegt' }]); probe('reiher', ['steht', {}, 1], ['geht', { pose: 'geht' }, 4], ['schnappt', { pose: 'schnappt' }, 4], ['Fisch', { fisch: 1, kopf: 'hoch' }, 2], ['fliegt', { pose: 'fliegt' }]);
  for (const e of ['ente1', 'ente2', 'ente3']) probe(e, ['schwimmt', {}, 2], ['taucht', { pose: 'taucht' }, 2], ['gründelt', { pose: 'gruendelt' }, 1], ['geht', { pose: 'geht' }, 4], ['schläft', { pose: 'schlaeft' }, 1], ['flattert', { pose: 'flattert' }, 4], ['ruft', { ruft: 1, kopf: 'hoch' }, 1]);
  return { bild, proben, GLANZ, KIPP, MOOSROT, KLINGROT, gang, rotor, schild, moosig, stamm, schl, mach, AUGE };
})();

/* ================= Teil 3: Bewegung ================= */
/* Tätigkeiten der Tiere heißen t_… und liefern { q: Haltung für Tierbau, ph: Phase 0..7, kurs: Blickwinkel, dx, dy, dz, geht, … }.
   Beim Gehen und Fliegen (Abschnitte vom Typ 'weg') wählt Wesen die Haltung selbst; opt.q im Plan legt etwas dazu, z. B. { maul: 'brot' }. */
const Regung = (() => {
  const { hash } = PX, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, klemm = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, weich = t => t * t * (3 - 2 * t);
  const frei = (x, y, l = 0) => { const F = Weg.frei && Weg.frei[l]; if (!F) return 1; const i = Math.floor((x - Weg.X0) / Weg.C), j = Math.floor((y - Weg.Y0) / Weg.C); return i >= 0 && j >= 0 && i < Weg.N && j < Weg.N && F[j * Weg.N + i]; };
  const nass = (x, y) => typeof Teich !== 'undefined' && Teich.tief ? Teich.tief(x, y) : 9, WZ = () => typeof Teich !== 'undefined' && Teich.WZ || 0;
  // Kopfdrehung: alle paar Sekunden woandershin schauen, dazwischen weich drehen
  const STUFE = [-.7, -.35, 0, 0, .35, .7], blick = (t, s = 1, takt = 2.7, weit = 1) => { const i = Math.floor(t / takt), a = STUFE[hash(i, s) * 6 | 0], b = STUFE[hash(i + 1, s) * 6 | 0], k = weich(klemm((t / takt - i - .82) / .18)); return Math.round((a + (b - a) * k) * weit / .175) * .175; };
  // umher: zwischen zufälligen freien Punkten im Umkreis r wechseln. takt: Sekunden je Aufenthalt, v: Kacheln je Sekunde
  function umher(t, s, seed, { r = 1.6, takt = 6, v = .8, r0 = 0 } = {}) {
    const L = s.wege || (s.wege = [[0, 0]]), n = Math.max(1, Math.floor((s.t1 - s.t0) / takt)), i = Math.floor(t / takt), tt = t - i * takt;
    const P = j => { if (j <= 0 || j >= n) return [0, 0]; while (L.length <= j) { const q = L.length; let p = L[q - 1]; for (let k = 0; k < 7; k++) { const a = hash(q, k, seed) * TAU, w = r0 + (r - r0) * Math.sqrt(hash(q, k + 9, seed)), x = cos(a) * w, y = sin(a) * w; if (frei(s.ort.x + x, s.ort.y + y, s.ort.l | 0) && nass(s.ort.x + x, s.ort.y + y) > .3) { p = [x, y]; break; } } L.push(p); } return L[j]; };
    const a = P(i), b = P(i + 1), w = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.min(takt * .92, w / v), k = m > 0 ? klemm(tt / m) : 1; let kurs = w > .05 ? Math.atan2(b[1] - a[1], b[0] - a[0]) : undefined; if (kurs === undefined) for (let j = i; j > 0 && kurs === undefined; j--) { const c = P(j - 1), d = P(j); if (Math.hypot(d[0] - c[0], d[1] - c[1]) > .05) kurs = Math.atan2(d[1] - c[1], d[0] - c[0]); }
    return { dx: a[0] + (b[0] - a[0]) * k, dy: a[1] + (b[1] - a[1]) * k, geht: k < 1 && w > .05, w: w * k, kurs, slot: i, ruhe: tt - m };
  }
  // Entenbahn auf dem Teich: abs = Sekunden seit 5:00, nr = Platz in der Reihe
  const BAHN = { x: 49.35, y: 22.95 };
  function entenbahn(u) { const a = u * .16; let x = BAHN.x + 1.3 * cos(a) + .2 * cos(3 * a + 1), y = BAHN.y + 1.0 * sin(a) + .22 * sin(2 * a + .4); return [x, y]; }
  return { frei, nass, WZ, blick, umher, entenbahn, klemm, weich, hash, BAHN };
})();

/* ================= Bau: Werkzeug für alle, die Maschinen und Tiere bauen (auch roboter.js) =================
   Modell (nur in fn von forme): lage(f, s, u, gier, nick, roll, fn), teil(), ei(f, s, u, rf, rs, ru, tex, self), glied(a, b, r0, r1, tex, self), kette(punkte, radien, tex, self),
     kasten(f0, s0, u0, f1, s1, u1, tex, self), walze(f, s, u, r, länge, achse, tex, self), rund(f, s, u, rf, rs, ru, ex, tex), fels(f, s, u, rf, rs, ru, ebenen [nf, ns, nu, abstand], tex, self) kantiger Körper, punkt(f, s, u, muster, pal, tol, self), strich(a, b, c, self), rotor(f, s, u, r, phase, farbe).
     Pixel, f vorwärts, s zur Seite, u hoch; self 1 leuchtet, 2 zart ohne Kontur. tex: Farbe oder Funktion, -1 lässt ein Loch.
   Sprite: forme(breite, höhe, fußX, fußY, kurs 0..16 (auch Bruchteile), fn, opt); mach('kürzel', (kurs, st) => sprite) merkt je Blickrichtung (ganze Zahl 0..15) und Haltung st; hol(schlüssel, fn) merkt beliebiges.
   Bewegung: gang(p, weit, hub) -> [vor, hoch] eines Fußes im Takt p 0..1; weich, klemm, blick, umher; kurs(z) -> Blickwinkel in Radiant; k16(winkel) -> 0..15.
   Live, je Bild gezeichnet (in effekt(T, P, z)): stelle(winkel, f, s, u, nick, roll, um) -> [dX, dY, dTiefe] eines Modellpunktes gegen P.scr(z.x, z.y, z.z); scheibe(P, X, Y, tiefe, r, o) weiche Rotorscheibe; hell(P, x, y, z) -> Funktion Farbe -> beleuchtete Farbe. */
const Bau = (() => {
  const { lage, teil, ei, glied, kette, kasten, walze, rund, fels, punkt, strich, forme, hol, K } = Knete, { gang, rotor, schild, moosig, stamm, schl, mach, AUGE, bild, proben } = Tierbau, { blick, umher, klemm, weich, frei, nass } = Regung, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  const k16 = a => ((Math.round(a / TAU * 16) % 16) + 16) % 16;
  function stelle(a, f, s, u, nick = 0, roll = 0, um = [0, 0, 0]) {      // gleiche Drehfolge wie lage: erst roll, dann nick, dann der Kurs
    f -= um[0]; s -= um[1]; u -= um[2]; const s1 = s * cos(roll) - u * sin(roll), u1 = s * sin(roll) + u * cos(roll), f2 = f * cos(nick) - u1 * sin(nick) + um[0], u2 = f * sin(nick) + u1 * cos(nick) + um[2], s2 = s1 + um[1], c = cos(a), n = sin(a), q = Math.SQRT1_2, X = ((c - n) * f2 - (n + c) * s2) * q, Y = ((c + n) * f2 + (c - n) * s2) * q; return [X, Y / 2 - u2, 1.5 * Y + u2];
  }
  const hell = (P, x, y, z) => { const L = Licht.bei(x, y, z), n = L.nebel || 0, D = L.dunst || [0, 0, 0], k = 1 - n; return c => Math.min(255, (c >> 16 & 255) * L[0] * k + D[0] * 255 * n) << 16 | Math.min(255, (c >> 8 & 255) * L[1] * k + D[1] * 255 * n) << 8 | Math.min(255, (c & 255) * L[2] * k + D[2] * 255 * n); };
  /* Verwischter Rotor. o: { dreh: Drehwinkel der Blätter, tempo 0 (steht) .. 1 (nur noch Scheibe), farbe, glanz, winkel, nick, roll (Lage der Maschine), blatt: Anzahl, dicht }.
     Mit dem Anlaufen werden die Blätter breiter und durchsichtiger, bis nur ein langsam wandernder Glanz übrig bleibt */
  function scheibe(P, X, Y, D, r, o = {}) {
    const { dreh = 0, tempo = 1, farbe = 0xdfeadb, glanz = 0xffffff, winkel = 0, nick = 0, roll = 0, blatt = 2, dicht = 1 } = o, B = P.blick; if (X + r < B.x || Y + r < B.y || X - r > B.x + B.w || Y - r > B.y + B.h) return;
    // Neigung der Scheibe als Steigung je Schirmachse: z = tx * X + ty * Y (Y in der Bodenebene, ungestaucht)
    const c = cos(winkel), n = sin(winkel), q = Math.SQRT1_2, a = Math.tan(nick), b = Math.tan(roll), tx = a * (c - n) * q - b * (n + c) * q, ty = a * (c + n) * q + b * (c - n) * q, w = .16 + 1.3 * tempo * tempo, voll = .95 * (1 - tempo) + .1, H = Math.ceil(r * (.5 + Math.abs(tx) + Math.abs(ty))) + 1;
    for (let j = -H; j <= H; j++) for (let i = -Math.ceil(r); i <= r; i++) {
      const y = (j + tx * i) / (.5 - Math.min(.35, ty)), e = Math.hypot(i, y) / r; if (e > 1.04) continue; const g = Math.atan2(y, i) - dreh, v = Math.abs(((g * blatt / TAU) % 1 + 1.5) % 1 - .5) * TAU / blatt;      // Abstand zum nächsten Blatt
      let k = .3 * tempo * (.55 + .45 * e); const nah = 1 - v / (w * Math.min(1, .35 + tempo) + (tempo < .5 ? .5 / (e * r + .5) : 0)); if (nah > 0) k += voll * Math.min(1, nah * 2) * (e > .08 ? 1 : 1.2); if (e > .84) k += .17 * tempo;
      const h = tempo > .3 ? Math.max(0, cos((g + dreh * .97) * 2 - P.zeit * 2.1)) ** 7 * tempo * (e > .25 ? 1 : 0) : 0; k = Math.min(1, k * dicht);
      if (k > .02) P.dot(X + i, Y + j, D + 1.5 * y + 3, h > .1 ? PX.mix(farbe, glanz, Math.min(1, h)) : farbe, Math.min(1, k + h * .28));
    }
  }
  return { lage, teil, ei, glied, kette, kasten, walze, rund, fels, punkt, strich, forme, hol, K, gang, rotor, schild, moosig, stamm, schl, mach, AUGE, bild, proben, blick, umher, klemm, weich, frei, nass, k16, stelle, hell, scheibe, kurs: z => Wesen.kurs(z) };
})();

const Wesen = (() => {
  const B = Tierbau.bild, TAU = Math.PI * 2, { hash } = PX, { klemm } = Regung;
  const z16 = k => ((Math.round(k / TAU * 16) % 16) + 16) % 16, wink = (a, b, k) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return a + d * k; };
  // Blickwinkel beim Gehen: Sehne über ein Stück Weg vor und hinter dem Tier (z.kw halbe Länge in Kacheln). So dreht es sich an Ecken weich und zuckt nicht bei jedem Knick des Netzes
  function kurs(z) {
    if (z.kurs !== undefined) return z.kurs; const s = z.seg; if (!z.geht || !s || !s.pts) return (z.dir | 0) * Math.PI / 2;
    const P = s.pts, c = s.cum, w = z.strecke || 0, R = z.kw || .42, bei = v => { v = Math.max(0, Math.min(s.len, v)); let j = 1; while (j < c.length - 1 && c[j] < v) j++; const k = c[j] > c[j - 1] ? (v - c[j - 1]) / (c[j] - c[j - 1]) : 1; return [P[j - 1][0] + (P[j][0] - P[j - 1][0]) * k, P[j - 1][1] + (P[j][1] - P[j - 1][1]) * k]; };
    for (const r of [R, .15, 1.5]) { const a = bei(w - r), b = bei(w + r), x = b[0] - a[0], y = b[1] - a[1]; if (Math.hypot(x, y) > r * .3) return Math.atan2(y, x); } return (z.dir | 0) * Math.PI / 2;
  }
  // Schrittlänge: Kacheln je Bewegungszyklus beim Gehen und Rennen
  const SCHRITT = { fuchs: [.44, .82], welpe1: [.27, .5], welpe2: [.25, .46], welpe3: [.28, .52], krume: [.36, .7], reh1: [.68, 1.3], reh2: [.68, 1.3], dachs: [.3, .5], hase: [.62, .85], eich: [.42, .42], elster: [.4, .4], reiher: [.4, .4], ente1: [.17, .17], ente2: [.17, .17], ente3: [.1, .1], bruno: [.6, .75], rad: [2.4, 2.4], kauz: [.3, .3] };
  const FLUG = { elster: 17, kauz: 9, reiher: 7, ente1: 24, ente2: 24, ente3: 26 };
  // Abschnitt davor: kam das Tier gerade erst an? Und wie lange bleibt es noch? Damit setzen, landen und losgehen Übergänge bekommen
  const kam = (f, T, z) => { if (!z.seg || z.tl > .8 || !z.seg.t0) return 0; const l = Buch.bahn(f.id, T.tag), i = l.indexOf(z.seg); return i > 0 && l[i - 1].typ === 'weg'; }, geht = (f, T, z) => { if (!z.seg || z.seg.t1 - z.seg.t0 - z.tl > .3) return 0; const l = Buch.bahn(f.id, T.tag), i = l.indexOf(z.seg); return i >= 0 && l[i + 1] && l[i + 1].typ === 'weg'; };
  /* Vogelflug: kräftige Schläge beim Auffliegen, unterwegs im Wechsel schlagen und gleiten, am Ende aufrichten, Schwanz fächern, Beine nach vorn */
  const FLUGART = { elster: { schub: 1.5, gleit: .42, auf: .6, ab: .5, beine: 1 }, kauz: { schub: 2.6, gleit: .55, auf: .7, ab: .7, beine: 1 }, reiher: { schub: 4.6, gleit: .38, auf: 1.5, ab: 1.1, beine: 3 } };
  function vogelflug(art, z, st) {
    const A = FLUGART[art], t = z.tl || 0, D = z.seg ? z.seg.t1 - z.seg.t0 : 9, rest = D - t, v = (t % A.schub) / A.schub, sinkt = (z.steig || 0) < -14; st.pose = 'fliegt'; let ph = t * FLUG[art], w = 4;
    if (v > 1 - A.gleit) { const u = (v - 1 + A.gleit) / A.gleit; w = Math.round(4 * (1 - Regung.weich(klemm(u * 5)) * Regung.weich(klemm((1 - u) * 6)))); } if (sinkt && rest > A.ab && t > A.auf) w = Math.min(w, 1); st.n = klemm(Math.round((z.steig || 0) / 34), -2, 2);
    if (t < A.auf) { w = 4; ph = t * FLUG[art] * 1.25; st.n = 3 - Math.floor(t / A.auf * 3); st.b = Math.ceil(A.beine * (1 - t / A.auf)); if (art === 'reiher' && t < A.auf * .8) st.h = 1; if (st.b && art !== 'reiher') st.b = 1; }
    if (rest < A.ab) { const u = 1 - rest / A.ab; w = 4; ph = t * FLUG[art] * 1.15; st.n = Math.round(1 + u * 3); st.b = art === 'reiher' ? Math.ceil(u * 3) : 2; st.v = 1; } st.w = w || undefined; if (!w) st.w = .01; return ph;
  }
  function tier(art) {
    const S = SCHRITT[art] || [.4, .7], sd = art.length * 7 + art.charCodeAt(0) + art.charCodeAt(art.length - 1), vogel = FLUGART[art], vier = !vogel && !art.startsWith('ente') && art !== 'bruno' && art !== 'eich' && art !== 'hase';
    return (z, T, f, P) => {
      let q = z.q, ph = z.ph, o = z.seg && z.seg.opt || {}; const plus = {};
      if (!q) {
        if (z.fliegt) { q = Object.assign({ pose: 'fliegt' }, o.q); ph = vogel ? vogelflug(art, z, plus) : (z.tl || 0) * FLUG[art]; }
        else if (z.geht) { const r = z.eilig || o.rennt; q = Object.assign({ pose: art === 'elster' ? 'huepft' : art === 'bruno' || art === 'hase' || art === 'eich' || art === 'reiher' || art.startsWith('ente') ? 'geht' : r ? 'rennt' : 'geht' }, o.q); ph = (z.strecke !== undefined ? z.strecke : P.zeit * 1.5) / S[r ? 1 : 0] * 8; if (z.seg && z.seg.len && Math.min(z.strecke, z.seg.len - z.strecke) < S[0] * .4) plus.gw = 1; }
        else { q = { pose: art.startsWith('ente') ? 'geht' : 'steht' }; ph = 0; }
      }
      const st = Object.assign({ f: (((Math.floor((ph || 0) * 2) % 16) + 16) % 16) / 2 }, q, plus), lebt = st.pose !== 'schlaeft' && st.pose !== 'rennt';      // sechzehn Phasen je Schritt
      if (!st.auge && st.pose !== 'schlaeft' && (P.zeit * .4 + hash(sd, 3) * 9) % 1.9 < .055) st.auge = 1; if (art === 'bruno' && !st.lampe && (T.min > 1215 || T.min < 330 || T.w.regen > .3 || T.w.nebel > .6)) st.lampe = 1;
      if (lebt && st.ohr === undefined && vier) { const u = P.zeit * .8 + sd * .37, i = Math.floor(u); if (hash(i, sd) < .3 && u - i < .16) st.ohr = 1 + (hash(i, sd, 2) < .5 ? 1 : 0); }      // ein Ohr zuckt von allein
      if (!z.geht && !z.fliegt && z.seg) {
        if (vogel) { if (kam(f, T, z) && !st.beute) st.l = z.tl < .13 ? 1 : z.tl < .34 ? 2 : z.tl < .55 ? 3 : undefined; else if (geht(f, T, z)) st.l = 4; }
        else if (vier && (st.pose === 'sitzt' || st.pose === 'liegt' || st.pose === 'schlaeft') && (kam(f, T, z) && z.tl < .26 || geht(f, T, z))) st.pose = 'halb';
        else if (art === 'bruno' && kam(f, T, z)) st.v = Math.round(-3.4 * Math.exp(-4.4 * z.tl) * Math.cos(z.tl * 13) * 2) / 2 || undefined;      // der schwere Rumpf federt nach
      }
      // Auf der Stelle gedreht wird mit kleinen Schritten, nicht wie auf einem Teller
      if (!z.geht && !z.fliegt && Math.abs(z.dreht || 0) > (art === 'bruno' ? .16 : .8) && (!st.pose || st.pose === 'steht') && !st.starr && !st.saege && !st.l && !(z.z < -3)) { st.pose = 'geht'; st.gw = 1; st.f = (((Math.floor(z.kurs / TAU * 8 / (art === 'bruno' ? .2 : .3)) % 8) + 8) % 8); }
      const s = B[art](z16(kurs(z)), st); z.st = st; return z.bias && s ? [{ s, x: z.x, y: z.y, z: z.z, bias: z.bias }] : s;
    };
  }
  const W = {}; for (const a in SCHRITT) W[a] = tier(a);
  /* Bruno: dazu Kinder auf dem Rücken, wenn der Plan es sagt (opt.kinder) */
  const KIND = [{ key: 'reitkind1', kid: 1, skin: 0xe8b98a, hair: 0xd9a441, style: 'messy', top: 0x3f7fb5, top2: 0xf4efe0, pat: 'stripes', legs: 0x5a4a3a, shoes: 0xb5402f }, { key: 'reitkind2', kid: 1, fem: 1, skin: 0xa06a42, hair: 0x2a1c18, style: 'pigtails', top: 0xe0b23a, legs: 0x4a6a8a, shoes: 0xf4efe0 }];
  // Bei jedem Tritt rieselt Erde unter der Sohle hervor; die Lampe auf dem Kopf atmet, nachts wirft sie einen warmen Fleck voraus
  const TRITT = [[1, -1, 0], [1, 1, .5], [-1, -1, .5], [-1, 1, 0]];
  function brunoLeben(P, z, st, k) {
    if (st.pose === 'geht' && !st.gw) { const p = (z.strecke || 0) / SCHRITT.bruno[0]; for (const [a, b, q] of TRITT) { const u = ((p + q) % 1 + 1) % 1; if (u > .22) continue; const e = u / .22, [x, y, d] = Bau.stelle(k, a * 26 + 9 - u * 30, b * 23, 0), [X, Y, D] = P.scr(z.x, z.y, z.z); for (let i = 0; i < 9; i++) { const w = i / 9 * TAU + a, R = 7 + e * (5 + hash(i, a + 2, b + 2) * 5); P.dot(X + x + cos(w) * R, Y + y + sin(w) * R * .5 - sin(e * Math.PI) * (2 + hash(i, 4) * 3), D + d + 12, i & 1 ? 0x8a7048 : 0x5f5a34, .62 * (1 - e)); } } }
    const n = Licht.T.nacht, t = P.zeit, atem = .5 + .5 * sin(t * (st.pose === 'laedt' ? 1.25 : 1.9)), u0 = (st.pose === 'laedt' ? 31 : 44) + (st.v || 0), [x, y, d] = Bau.stelle(k, 26, 0, u0 + 29), [X, Y, D] = P.scr(z.x, z.y, z.z); if (st.lampe) { P.glow(X + x, Y + y, 15 + Math.round(atem * 3), 0xffd070, (.26 + .34 * n) * (.6 + .4 * atem), D + d + 12); if (n > .1 && st.pose !== 'laedt') { const [a, b, c] = Bau.stelle(k, 62, 0, 0); P.glow(X + a, Y + b, 30, 0xffc868, .2 * n * (.8 + .2 * atem), D + c + 55); } } else P.glow(X + x, Y + y, 8, 0xffc850, .16 * atem, D + d + 8);
  }
  const brunoBild = W.bruno; W.bruno = (z, T, f, P) => {
    const s = brunoBild(z, T, f, P), kk = z16(kurs(z)) / 16 * TAU, st = z.st, alt = z.effekt; z.effekt = (T, P, z) => { brunoLeben(P, z, st, kk); if (alt) alt(T, P, z); }; const l = [{ s, x: z.x, y: z.y, z: z.z, bias: 0 }], o = z.seg && z.seg.opt || {}; if (!o.kinder) return l;
    const k = z16(kurs(z)) / 16 * TAU, d = Math.round(k / (Math.PI / 2)) & 3, hub = z.geht ? Math.abs(Math.sin((z.strecke || 0) / SCHRITT.bruno[0] * TAU)) * 1.8 : 0; KIND.forEach((a, i) => { const w = (i ? -.42 : .02); l.push({ s: Leute.get(a, { dir: d, pose: 'floor', f: Math.floor((z.tl || 0) * 3 + i) & 1, arm: i || !z.geht ? 'down' : 'wave', mouth: 2, joy: !i && Math.floor(P.zeit / 3) & 1 }), x: z.x + Math.cos(k) * w, y: z.y + Math.sin(k) * w, z: z.z + 57 + hub, bias: 12 }); }); return l;
  };
  /* Fliegende Maschinen: Der Rumpf kommt als Sprite in 32 Richtungen und kleinen Neigungsstufen, alles Schnelle (Rotoren, Lichter, Trieb, Schatten, Wind am Boden)
     wird jedes Bild frei gezeichnet. z.flug = { nick, roll, tempo, dreh, vx, vy, … } kommt aus der Spur; ohne sie schwebt das Ding einfach */
  const { KIPP, MOOSROT, KLINGROT } = Tierbau, RUHE = { nick: 0, roll: 0, tempo: 1, dreh: 0, vx: 0, vy: 0, dk: 0 }, stufe = v => Math.max(-5, Math.min(5, Math.round(v / KIPP)));
  const FM = { moos: { rot: MOOSROT, um: [0, 0, 12], r: 6.9, farbe: 0xdfeadb, blatt: 2, schatten: 11 }, drohne: { rot: KLINGROT, um: [0, 0, 9], r: 7.8, farbe: 0x99a3b4, blatt: 3, schatten: 14 } }, sin = Math.sin, cos = Math.cos;
  const grund = (x, y) => Regung.nass(x, y) < -.05 ? Regung.WZ() : Weg.z(x, y, 0);
  // Abwind: im Gras laufen helle und dunkle Halme nach außen, auf dem Wasser flache Ringe
  function abwind(P, x, y, g, h, kraft) {
    const nah = klemm((58 - h) / 40) * kraft; if (nah < .05) return; const [X, Y, d] = P.scr(x, y, g), wasser = Regung.nass(x, y) < -.05;
    for (let q = 0; q < 3; q++) { const p = (P.zeit * (wasser ? .7 : 1.1) + q / 3) % 1, R = 7 + p * 21, a0 = q * 2.1 + Math.floor(P.zeit * (wasser ? .7 : 1.1) + q / 3) * 1.7, n = wasser ? 40 : 15; for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, w = R + (wasser ? sin(a * 3 + P.zeit * 5) : hash(i, q) * 5 - 2), k = nah * sin(p * Math.PI); if (wasser && sin(a * 2 + q + p * 3) < -.2) continue; const u = X + cos(a) * w, v = Y + sin(a) * w * .5; if (wasser) P.add(u, v, 0xd8f4f0, .34 * k, d + (v - Y) * 3 + 3); else { const e = d + (v - Y) * 3 + 6; P.add(u, v - 1, 0xc8e890, .24 * k, e); P.add(u + cos(a), v - 1 + sin(a) * .5, 0xc8e890, .16 * k, e); P.add(u + cos(a) * 2, v - 2 + sin(a), 0xc8e890, .1 * k, e); P.dot(u - cos(a), v, e, 0x1c3a20, .2 * k); } } }
  }
  function maschine(art) {
    const M = FM[art]; let bildnis = null;
    return (z, T, f, P) => {
      const F = z.flug || RUHE, k = Math.round(kurs(z) / TAU * 32) / 2, n = stufe(F.nick), r = stufe(F.roll), w = k / 16 * TAU, N = n * KIPP, R = r * KIPP, alt = z.effekt, st = Object.assign({ n, r }, z.q); if (art === 'moos' && !st.auge && (P.zeit * .37) % 1.6 < .06) st.auge = 1;
      z.fliegt = 1; z.effekt = (T, P, z) => {
        const g = grund(z.x, z.y), h = z.z - g, [X, Y, D] = P.scr(z.x, z.y, z.z), nacht = Licht.T.nacht, um = M.um, wo = (a, b, c) => { const q = Bau.stelle(w, a, b, c, N, R, um); return [X + q[0], Y + q[1], D + q[2]]; };
        if (F.tempo > .04) { P.schatten(z.x, z.y, g, Math.max(3.5, M.schatten * (1 - h / 230)), .36 * klemm(1 - h / 210, .15, 1)); abwind(P, z.x, z.y, g, h, F.tempo); }
        const hell = Bau.hell(P, z.x, z.y, z.z), c = hell(M.farbe), gl = hell(0xffffff);
        M.rot.forEach((q, i) => { const [x, y, d] = wo(...q); Bau.scheibe(P, x, y, d, M.r, { dreh: (i & 1 ? 1 : -1) * F.dreh + i * 1.1, tempo: F.tempo, farbe: c, glanz: gl, winkel: w, nick: N, roll: R, blatt: M.blatt }); });
        if (art === 'moos') moosLeben(P, z, F, wo, hell, nacht, st); else klingeLeben(P, z, F, wo, nacht, st); if (alt) alt(T, P, z, wo);
      };
      const s = B[art](k, st); return [{ s, x: z.x, y: z.y, z: z.z, bias: 0 }, { s: bildnis || (bildnis = B[art](1, { bild: 1 })), x: -99, y: -99, z: 0, bias: 0 }];      // das zweite liegt weit außerhalb: Es ist das Bildnis für die Karte
    };
  }
  // Der Trieb auf Moos' Rücken hängt der Bewegung nach, das Rücklicht atmet, nachts leuchten die Augen den Boden an
  function moosLeben(P, z, F, wo, hell, nacht, st) {
    const t = P.zeit, [X, Y, D] = wo(-5, 1, 20), v = Math.hypot(F.vx, F.vy), wx = klemm(-(F.vx - F.vy) * 1.5, -5, 5) + sin(t * 1.7) * .9 + sin(t * 13) * Math.min(1, v * .35), wy = klemm(-(F.vx + F.vy) * .7, -2.5, 2.5), g = hell(0x5fae49), h = hell(0x9bdc6c), S = 0x1a2a16, l = []; for (let i = 0; i <= 8; i++) { const q = i / 8; l.push([X + wx * q * q, Y - 8 * q * (1 - Math.abs(wx) * .035) + wy * q * q]); }
    const [ex, ey] = l[8], fl = sin(t * 2.3) * .7 + sin(t * 17) * Math.min(1, v * .4), blatt = [[-1, -fl], [-2, -1 - fl], [-3, -1 - fl], [1, fl], [2, -1 + fl], [3, -1 + fl]]; for (const [x, y] of l) { P.dot(x - 1, y, D + 6, S, .7); P.dot(x + 1, y, D + 6, S, .7); } for (const [a, b] of blatt) for (const [c, d] of [[0, -1], [0, 1], [Math.sign(a), 0]]) P.dot(ex + a + c, ey + b + d, D + 7, S, .75); for (const [x, y] of l) P.dot(x, y, D + 8, g); for (const [a, b] of blatt) P.dot(ex + a, ey + b, D + 9, Math.abs(a) > 1 ? h : g);
    if (F.tempo < .3) return; const [a, b, c] = wo(-10.6, 0, 11), k = .55 + .45 * sin(t * 2.4); P.dot(a, b, c + 3, 0xffcf6a, .5 + .5 * k); P.glow(a, b, nacht > .3 ? 7 : 4, 0xffb84a, (.18 + .4 * nacht) * k, c + 6); if (nacht > .05 && !st.auge) { const [p, q, d] = wo(14, 0, 11); P.glow(p, q, 13, 0x6fe0d0, .3 * nacht, d + 8); const [u, y, e] = P.scr(z.x + cos(z.kurs || 0) * .5, z.y + sin(z.kurs || 0) * .5, grund(z.x, z.y)); if (z.z < 110) P.glow(u, y, 20, 0x8fe8d0, .15 * nacht, e + 34); }
  }
  // Klinges Auge wandert ruckfrei im Schlitz und zieht eine kurze Spur; hinten blitzt es doppelt
  function klingeLeben(P, z, F, wo, nacht, st) {
    if (st.aus && F.tempo < .3) return; const t = P.zeit; for (let i = 5; i >= 0; i--) { const s = 4.9 * sin(t * 2.7 - i * .1), [x, y, d] = wo(14.2, s, 9.2); P.dot(x, y, d + 3, i ? 0xd01818 : 0xff6a50, i ? .8 - i * .13 : 1); P.dot(x, y - 1, d + 3, i ? 0xa01010 : 0xffd0c0, i ? .5 - i * .08 : 1); if (!i) P.glow(x, y, nacht > .3 ? 10 : 6, 0xff2a20, .35 + .35 * nacht, d + 6); }
    const b = t % 1.7, an = b < .07 || b > .17 && b < .24; for (const s of [-1, 1]) { const [x, y, d] = wo(-13, s * 13, 13); P.dot(x, y, d + 7, an ? 0xffffff : s > 0 ? 0x3aa86a : 0xb03028); if (an || nacht > .3) P.glow(x, y, an ? 7 : 4, an ? 0xf0f4ff : s > 0 ? 0x40e080 : 0xff4030, an ? .4 + .4 * nacht : .3 * nacht, d + 6); }
  }
  W.moos = maschine('moos'); W.drohne = maschine('drohne');
  /* Lastenrad: Kurbel im Takt von Jontes Füßen (acht Phasen, 1,6 Kacheln je Umdrehung), Räder nach gefahrener Strecke, Pakete hüpfen über Wurzeln, die Fahne weht mit Fahrtwind oder Wind */
  const FAHNE = (T, P, z) => {
    const k = z16(kurs(z)) / 16 * TAU, [x, y, d] = Bau.stelle(k, -39, 3.4, 61), [X, Y, D] = P.scr(z.x, z.y, z.z), v = z.faehrt ? 1 : 0, wind = T.w.wind, zug = z.faehrt ? -(cos(k) - sin(k)) : .8, L = 13, dx = Math.abs(zug) < .3 ? (zug < 0 ? -.35 : .35) : Math.sign(zug) * (.6 + .3 * Math.min(1, v + wind)), dy = z.faehrt ? -(cos(k) + sin(k)) * .35 : 0, fall = v ? .12 : Math.max(.1, .75 - wind * 1.3), t = P.zeit * (v ? 15 : 3 + wind * 11), hell = Bau.hell(P, z.x, z.y, z.z + 30), a = hell(0xf08a2e), b = hell(0xd9601f), c = hell(0xffb45a), S = 0x2a1410;
    for (let i = 0; i <= L; i++) { const u = i / L, w = sin(i * .62 - t) * (v ? 1.5 : .5 + wind * 2) * u, h = 8.5 * (1 - u * .86), px = X + x + dx * i, py = Y + y + dy * i + fall * i * u * 1.6 + w, hang = cos(i * .62 - t); for (let j = -1; j <= h + 1; j++) { const r = j < 0 || j > h || i === L; P.dot(px, py + j, D + d + 6 + (r ? 0 : 1), r ? S : j > h * .36 && j < h * .62 ? (hang > .3 ? 0xfff3d8 : hell(0xf3dcb4)) : hang > .45 ? c : hang < -.45 ? b : a, r ? .8 : 1); } }
  };
  W.rad = (z, T, f, P) => { const k = z16(kurs(z)), w = z.strecke || 0, d = ((Math.round(k / 4) % 4) + 4) % 4, st = z.faehrt ? { faehrt: 1, leer: z.leer ? 1 : 0, f: Math.floor(w * 5) & 7, s: Math.floor(w / .2256 * 4) & 3, nah: d === 0 || d === 3 ? 1 : -1, h: hash(Math.floor(w * 2.6), 5) < .3 && w * 2.6 % 1 < .45 ? 1 : 0 } : { leer: z.leer }; z.effekt = FAHNE; return B.rad(k, st); };
  W.kurs = kurs; W.eigen = {}; return W;      // eigen[art](z, tag, t): eigene Lage und eigener Blick, bevor geglättet wird
})();

/* ================= Teil 4: Spuren =================
   Krume, Moos und Klinges Drohne laufen Menschen nach, deren Pläne in den Drehbüchern stehen. Deshalb wird ihr Tag einmal im Voraus
   durchgespielt (fünfmal je Sekunde, ohne Zufall) und danach nur nachgeschlagen. So kann man weiter an jede Stelle springen.
   Jontes Lastenrad hängt genauso an Jontes Plan: Es fährt mit ihm von rand.links bis zum brotrad, steht dort und fährt abends mit ihm heim. */
let MOOSPLAN = [];                                      // [Uhrzeit, Figur oder Ort, was], gefüllt in Teil 5
const Spur = (() => {
  const DT = .2, N = Buch.DAUER / DT + 2 | 0, lager = {}, roh = Buch.zustand, { hash } = PX, { klemm, frei, nass } = Regung, TAU = Math.PI * 2, sek = Buch.sek;
  const drin = z => (z.l | 0) === 1 || Licht.innen(z.x, z.y), sicht = (id, d, t) => { if (!Buch.figuren[id]) return null; const z = roh(id, d, Math.min(t, Buch.DAUER), 1); return z.versteckt ? null : z; };
  const dreh = (a, b, k) => { let e = (b - a) % TAU; if (e > Math.PI) e -= TAU; if (e < -Math.PI) e += TAU; return a + e * k; };
  const neu = () => ({ x: new Float32Array(N), y: new Float32Array(N), z: new Float32Array(N), k: new Float32Array(N), w: new Float32Array(N), l: new Uint8Array(N), m: new Uint8Array(N), g: new Uint8Array(N), aus: new Uint8Array(N), wer: [] });
  /* Fliegen: Aus der fertigen Bahn folgen Neigung (Fahrt und Beschleunigung, mit Nachschwingen), Drehzahl der Rotoren (läuft schon vor dem Abheben an) und Drehwinkel */
  function flug(S, lehn, bremst) {
    const f = () => new Float32Array(N); S.lx = f(); S.ly = f(); S.vx = f(); S.vy = f(); S.tp = f(); S.dr = new Float64Array(N); const gut = i => i >= 0 && i < N && !S.aus[i], v = (A, i) => gut(i - 1) && gut(i + 1) && Math.hypot(S.x[i + 1] - S.x[i - 1], S.y[i + 1] - S.y[i - 1]) < 3 ? (A[i + 1] - A[i - 1]) / (2 * DT) : 0;
    for (let i = 0; i < N; i++) { S.vx[i] = v(S.x, i); S.vy[i] = v(S.y, i); } let x = 0, y = 0, u = 0, w = 0, tp = S.m[0] === 2 ? 0 : 1, dr = 0;
    for (let i = 0; i < N; i++) { const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1), ax = (S.vx[b] - S.vx[a]) / (2 * DT), ay = (S.vy[b] - S.vy[a]) / (2 * DT), tx = klemm(S.vx[i] * lehn + ax * bremst, -.44, .44), ty = klemm(S.vy[i] * lehn + ay * bremst, -.44, .44); for (let q = 0; q < 4; q++) { const h = DT / 4; u += ((tx - x) * 62 - u * 7.5) * h; w += ((ty - y) * 62 - w * 7.5) * h; x += u * h; y += w * h; } S.lx[i] = x; S.ly[i] = y; tp = S.m[i] === 2 ? Math.max(0, tp - DT / 2.4) : 1; S.tp[i] = tp; }
    for (let i = N - 2; i >= 0; i--) if (S.m[i] === 2 && S.tp[i + 1] > S.tp[i]) S.tp[i] = Math.max(S.tp[i], S.tp[i + 1] - DT / 1.7); for (let i = 0; i < N; i++) { dr += S.tp[i] * 31 * DT; S.dr[i] = dr; } return S;
  }
  // Platz neben einem Menschen, an dem kein Gesicht verdeckt wird. Vorschläge [zur Seite, nach hinten, Höhe] in Kacheln und Pixeln, vom Betrachter aus gesehen
  const KLEIN = /^(lotte|juri|finn|kind\d*)$/, REIHE = [];
  const KOEPFE = {}; function gesichter(d, t, s) { const q = Math.floor(t / 4), K = d * 1000 + q, l = []; let A = KOEPFE[K]; if (A) { for (const g of A) if (Math.abs(g[3] - s.x) < 5 && Math.abs(g[4] - s.y) < 5) l.push(g); return l; } A = KOEPFE[K] = []; if (!REIHE.length) for (const id of Buch.folge) if (Buch.figuren[id].art === 'mensch') REIHE.push(id); for (const id of REIHE) { const z = sicht(id, d, q * 4 + 2); if (z) A.push([(z.x - z.y) * 32, (z.x + z.y) * 16 - z.z - (KLEIN.test(id) ? 44 : 60), z.x + z.y, z.x, z.y]); } return gesichter(d, t, s); }
  function platzwahl(W, s, d, t, V, mitte, b, h) {
    const G = gesichter(d, t, s), j = Math.floor(t / 15); let best = 0, bk = 1e9; V.forEach(([e, r, z], n) => { const x = s.x + (e - r) * Math.SQRT1_2, y = s.y - (e + r) * Math.SQRT1_2, X = (x - y) * 32, Y = (x + y) * 16 - s.z - z - mitte; let k = hash(j, n, d) * .22 + (n > 1 ? .16 : 0) - (W.n === n ? .2 : 0); for (const g of G) { const a = Math.abs(X - g[0]) / b, c = Math.abs(Y - g[1]) / h; if (a < 1 && c < 1) k += (x + y > g[2] - .05 ? 2 : .5) * (1.3 - Math.max(a, c)); } if (k < bk) { bk = k; best = n; } }); W.n = best; W.v = V[best]; return W;
  }
  const seit = (s, v) => [s.x + (v[0] - v[1]) * Math.SQRT1_2, s.y - (v[0] + v[1]) * Math.SQRT1_2], fahrt0 = (id, d, t, s) => { if (!s || !s.geht) return [0, 0]; const q = sicht(id, d, t + DT); if (!q) return [0, 0]; const a = (q.x - s.x) / DT, b = (q.y - s.y) / DT; return Math.hypot(a, b) > 5 ? [0, 0] : [a, b]; };
  // Wer spricht gerade in der Nähe dieser Figur? Dorthin schaut der Begleiter
  const redner = (id, d, t) => { const z = Buch.zeileVon(id, d, t); return z && z.art === 'sag' && Buch.figuren[z.wer].art !== 'stimme' ? sicht(z.wer, d, t) : null; };
  const bau = {};

  /* ---------- Krume: läuft Mira nach, ohne Mira ihrem Herrchen Yusuf ---------- */
  const KM = ['steht', 'sitzt', 'liegt', 'schnuppert', 'wedelt', 'bettelt', 'schlaeft', 'spielt'];
  bau.krume = function* (d) {
    const S = neu(); let da = 0, x = 0, y = 0, z = 0, l = 0, k = 0, w = 0, Q = [], herr = null, still = 0, platz = 0, slot = -1, zx = 0, zy = 0, m = 0, weg = 0, letzt = [0, 0];
    for (let i = 0; i < N; i++) {
      if (i % 60 === 59) yield; const t = i * DT, M = sicht('mira', d, t), Y = M ? null : sicht('yusuf', d, t), L = M || Y, wer = M ? 'mira' : Y ? 'yusuf' : null; S.wer[i] = wer; let v = 0, ziel = null, los = 0;
      if (!L) { weg += DT; if (!da || weg > 1.6 && Q.length < 2 || weg > 5) { da = 0; S.aus[i] = 1; S.x[i] = x; S.y[i] = y; S.z[i] = z; continue; } } else weg = 0;
      if (L && !da) { da = 1; x = L.x; y = L.y; z = L.z; l = L.l | 0; Q = []; herr = wer; w = 0; letzt = [x, y]; }
      if (L && wer !== herr) { herr = wer; const p = Weg.weg({ x, y, l }, { x: L.x, y: L.y, l: L.l | 0 }); Q = p ? p.slice(1).map(q => q.slice()) : [[L.x, L.y, L.z, L.l | 0]]; letzt = [L.x, L.y]; platz = 0; }
      if (L) { if (Math.hypot(L.x - letzt[0], L.y - letzt[1]) > .22 || Q.length && Q[Q.length - 1][3] !== (L.l | 0)) { if (platz) { platz = 0; const p = Weg.weg({ x, y, l }, { x: L.x, y: L.y, l: L.l | 0 }); Q = p ? p.slice(1).map(q => q.slice()) : []; } Q.push([L.x, L.y, L.geht || L.l ? L.z : Weg.z(L.x, L.y, 0), L.l | 0]); letzt = [L.x, L.y]; } still = L.geht ? 0 : still + DT; }
      let rest = Q.length ? Math.hypot(Q[0][0] - x, Q[0][1] - y) : 0; for (let q = 1; q < Q.length; q++) rest += Math.hypot(Q[q][0] - Q[q - 1][0], Q[q][1] - Q[q - 1][1]);
      if (Q.length) { if (!L || rest > 1.05 || Q.length > 1 && Q[0][3] !== Q[Q.length - 1][3]) { v = rest > 4 ? 3.6 : rest > 2 ? 2.6 : L && L.geht ? 1.75 : 1.4; los = 1; } else if (!L || !L.geht) Q = []; }
      if (los) { let s = v * DT; while (s > 0 && Q.length) { const q = Q[0], e = Math.hypot(q[0] - x, q[1] - y); if (e <= s) { x = q[0]; y = q[1]; z = q[2]; l = q[3]; s -= e; Q.shift(); } else { const f = s / e; z += (q[2] - z) * f; if (e > .02) k = dreh(k, Math.atan2(q[1] - y, q[0] - x), .7); x += (q[0] - x) * f; y += (q[1] - y) * f; s = 0; } } w += v * DT; S.g[i] = v > 2.2 ? 2 : 1; platz = 0; slot = -1; }
      else {
        // Pause: alle paar Sekunden etwas anderes in der Nähe
        const s = Math.floor(t / 5.6), wo = L ? [L.x, L.y] : [x, y]; if (s !== slot) { slot = s; const r = hash(s, d, 77), isst = L && /isst|kocht|verteilt/.test(L.tunName || ''); m = still > 45 && r < .55 ? 6 : isst && r < .55 ? 5 : r < .2 ? 1 : r < .34 ? 2 : r < .66 ? 3 : r < .84 ? 4 : 7; zx = x; zy = y; if (m === 3 || m === 4 || m === 7 || Math.hypot(x - wo[0], y - wo[1]) < .45) for (let q = 0; q < 9; q++) { const a = hash(s, q, d + 3) * TAU, R = .75 + hash(s, q, d + 11) * 1.3, X = wo[0] + Math.cos(a) * R, Yy = wo[1] + Math.sin(a) * R; if (frei(X, Yy, l) && nass(X, Yy) > .5 && drin({ x: X, y: Yy, l }) === drin({ x, y, l }) && frei((X + x) / 2, (Yy + y) / 2, l)) { zx = X; zy = Yy; platz = 1; break; } } }
        const e = Math.hypot(zx - x, zy - y), V = m === 7 ? 2.4 : 1; if (e > .06) { const f = Math.min(1, V * DT / e); k = dreh(k, Math.atan2(zy - y, zx - x), .6); x += (zx - x) * f; y += (zy - y) * f; w += V * DT; if (l === 0) z = Weg.z(x, y, 0); S.g[i] = m === 7 ? 2 : 1; } else if (L && m !== 3 && m !== 6) k = dreh(k, Math.atan2(wo[1] - y, wo[0] - x), .35);
      }
      S.x[i] = x; S.y[i] = y; S.z[i] = z; S.k[i] = k; S.w[i] = w; S.l[i] = l; S.m[i] = m;
    }
    return S;
  };
  const KQ = { steht: {}, sitzt: { pose: 'sitzt', wedel: 1 }, liegt: { pose: 'liegt' }, schnuppert: { kopf: 'tief', wedel: 1 }, wedelt: { wedel: 1, maulauf: 1 }, bettelt: { pose: 'bettelt', maulauf: 1 }, schlaeft: { pose: 'schlaeft' }, spielt: { pose: 'spiel', wedel: 1 } };

  /* ---------- Moos: schwebt neugierig hinter wechselnden Leuten her, nachts schläft es auf Brunos Rücken ----------
     Plan je Tag: [Uhrzeit, Figur oder Ort, 'giesst' | 'froh' | …] */
  const AN = ['lotte', 'juri', 'ayla', 'gesa', 'tarek', 'ole', 'tilde', 'bernd', 'mira', 'jorin', 'runa', 'piet', 'hanne', 'kind3', 'kind5'];
  const MM = ['schwebt', 'giesst', 'schlaeft', 'froh', 'schaut'];
  bau.moos = function* (d) {
    const S = neu(), P = MOOSPLAN[d], b0 = Buch.zustand('bruno', d, 0), ruecken = z => z.z + (/laedt/.test(z.tunName || '') ? 44 : 58), start = sek(P[0][0]), ende = sek(P[P.length - 1][0]); let sitz = z => { const k = Wesen.kurs(z); return Object.assign({}, z, { x: z.x - Math.cos(k) * .24, y: z.y - Math.sin(k) * .24 }); }, x = sitz(b0).x, y = sitz(b0).y, z = ruecken(b0), k = 0, w = 0, vx = 0, vy = 0, vz = 0, wahl = null, bis = 0, W = { n: 0 }, alt = null, gi = 0; S.gi = new Float32Array(N); S.h = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      if (i % 60 === 59) yield; const t = i * DT, B = t < start || t >= ende ? sitz(Buch.zustand('bruno', d, Math.min(t, Buch.DAUER))) : null; let m = 0, wer = null; if (t < start || t >= ende) { const e = Math.hypot(B.x - x, B.y - y), nah = t < start || e < .05; if (nah && Math.abs(z - ruecken(B)) < 2) { x = B.x; y = B.y; z = ruecken(B); k = Wesen.kurs(B); m = 2; S.wer[i] = 'bruno'; S.x[i] = x; S.y[i] = y; S.z[i] = z; S.k[i] = k; S.m[i] = m; vx = vy = vz = 0; continue; } }
      let e = P[0]; for (const q of P) if (sek(q[0]) <= t) e = q; let zx, zy, zz, bx, by, s = null, fx = 0, fy = 0; if (t >= ende) { zx = B.x; zy = B.y; { const e = Math.hypot(B.x - x, B.y - y); zz = ruecken(B) + Math.min(40, Math.max(0, e - .06) * 34); wer = 'bruno'; const k = Wesen.kurs(B); bx = e < .7 ? x + Math.cos(k) : zx; by = e < .7 ? y + Math.sin(k) : zy; } }
      else {
        if (Buch.figuren[e[1]]) s = sicht(e[1], d, t); if (s) wer = e[1]; else if (!Orte.P[e[1]]) { if (t > bis || !wahl || !sicht(wahl, d, t)) { wahl = null; bis = t + 40; const a = Math.floor(hash(Math.floor(t / 40), d, 5) * AN.length); for (let q = 0; q < AN.length && !wahl; q++) { const n = AN[(a + q) % AN.length], c = sicht(n, d, t); if (c && !drin(c) && !c.l) wahl = n; } } if (wahl) { s = sicht(wahl, d, t); wer = wahl; } }
        if (s && (drin(s) || s.l === 2)) { bx = s.x; by = s.y; zx = s.l === 2 ? s.x + 1.2 : 22.9; zy = s.l === 2 ? s.y + 1.6 : 29.6; zz = s.l === 2 ? s.z + 30 : 60; m = 4; }      // ins Haus darf es nicht: es wartet vor der Tür
        else if (s) {      // an der Schulter oder schräg über dem Kopf, nie vor einem Gesicht
          const kl = KLEIN.test(e[1]) || KLEIN.test(wer) ? 22 : 0, tier = Buch.figuren[wer].art !== 'mensch', V = wer === 'bruno' ? [[2.2, .3, 58], [-2.2, .3, 58], [1.1, 1, 92], [-1.1, 1, 92]] : tier ? [[.95, .3, 26], [-.95, .3, 26], [.4, .5, 46]] : [[1.18, .35, 42 - kl * .7], [-1.18, .35, 42 - kl * .7], [.62, .5, 90 - kl], [-.62, .5, 90 - kl], [0, .7, 100 - kl]]; if (alt !== wer || i % 20 === 0) { if (alt !== wer) W.n = -1; platzwahl(W, s, d, t, V, 16, 34, 33); alt = wer; }
          const [a, b] = seit(s, W.v || V[0]); zx = a + .12 * Math.sin(t * .47); zy = b + .12 * Math.cos(t * .39); zz = s.z + (W.v || V[0])[2] + 5 * Math.sin(t * .5); [fx, fy] = fahrt0(wer, d, t, s); const R = redner(wer, d, t) || s, guckt = !Buch.zeileVon(wer, d, t) && t % 23 < 2.4; bx = guckt ? x + 1 : R.x; by = guckt ? y + 1 : R.y; S.h[i] = guckt ? 0 : klemm((R.z + (tier ? 20 : 58 - kl * .7) - z - 14) / 60, -1, 1) * .24;      // manchmal schaut es einfach den Betrachter an
          m = e[2] && MM.includes(e[2]) && e[1] === wer ? MM.indexOf(e[2]) : hash(Math.floor(t / 9), 4, d) < .18 ? 3 : 0; }
        else { const o = Orte.P[e[1]] || Orte.P['garten.' + (1 + Math.floor(t / 11) % 3)]; const j = Math.floor(t / 6.5), a = hash(j, 2, d) * TAU; bx = o.x + Math.cos(a) * .5; by = o.y + Math.sin(a) * .5; zx = bx - .5; zy = by - .5; zz = 26 + 4 * Math.sin(t * .8); m = e[2] === 'schaut' ? 4 : 1; wer = Orte.P[e[1]] ? e[1] : 'garten.1'; }
      }
      const D = Math.hypot(zx - x, zy - y), los = t < ende ? klemm((t - start) / 2.2) : 1, v = Math.min(3.4, D * 1.5) * los, ax = (D > .01 ? (zx - x) / D * v : 0) + fx, ay = (D > .01 ? (zy - y) / D * v : 0) + fy; vx += (ax - vx) * .3; vy += (ay - vy) * .3; const hoch = klemm(D * 9, 0, 34), az = klemm((zz + hoch - z) * 1.6, -46, 46); vz += (az - vz) * .3; x += vx * DT; y += vy * DT; z += vz * DT; const V = Math.hypot(vx, vy); w += V * DT;
      k = dreh(k, V > 1.1 ? Math.atan2(vy, vx) : Math.atan2(by - y, bx - x), V > 1.1 ? .35 : .22); if (m === 1 && D > .9) m = 0; gi = klemm(gi + (m === 1 && D < .35 && V < .4 && t % 6.5 > .9 && t % 6.5 < 5.6 ? DT / .7 : -DT / .5)); S.gi[i] = gi; if (gi > .1) S.h[i] = -.17 * gi; S.x[i] = x; S.y[i] = y; S.z[i] = z; S.k[i] = k; S.w[i] = w; S.m[i] = m; S.g[i] = V > .5 ? 1 : 0; S.wer[i] = wer;
    }
    for (let q = 0; q < 2; q++) for (let i = 1; i < N; i++) S.h[i] = S.h[i - 1] + (S.h[i] - S.h[i - 1]) * .3; return flug(S, .085, .05);
  };

  /* ---------- Klinges Drohne: hängt über Viktor, tastet zwischendurch die Bäume ab ---------- */
  const DM = ['schwebt', 'scannt', 'aus'];
  bau.drohne = function* (d) {
    const S = neu(), aus = d === 6 ? sek('13:00') : 1e9; let da = 0, x = 0, y = 0, z = 0, k = Math.PI, vx = 0, vy = 0, vz = 0, w = 0, weg = 0; const W = { n: 0 }, E0 = Orte.P['still.eingang'], pause = d === 3 && E0 ? [sek('19:40'), sek('20:55')] : [1e9, 0];      // Donnerstagabend sitzt Viktor ohne Klinge in der Stillen Zone, sie wartet am Eingang am Boden
    for (let i = 0; i < N; i++) {
      if (i % 60 === 59) yield; const t = i * DT, V = sicht('viktor', d, t); let m = 0, zx, zy, zz, bx, by, fx = 0, fy = 0; if (t > aus && t > sek('21:30') && (!V || t > sek('23:50'))) { S.aus[i] = 1; continue; } if (t < aus) { if (!V) { weg += DT; if (!da || weg > 5) { da = 0; S.aus[i] = 1; S.x[i] = x; S.y[i] = y; continue; } } else weg = 0; if (!da) { da = 1; const w = (V.x - V.y) * 32 + Orte.OX > Orte.W / 2 ? 1 : -1; x = V.x + 7.5 * w; y = V.y - 7.5 * w; z = 210; } } else if (!da) { S.aus[i] = 1; continue; }
      if (t >= aus) { zx = 25.5; zy = 24.3; const D = Math.hypot(zx - x, zy - y); zz = 32 + D * 40; if (D < .12 && z < 36) { x = zx; y = zy; z = 32; k = .4; S.x[i] = x; S.y[i] = y; S.z[i] = z; S.k[i] = k; S.m[i] = 2; continue; } bx = zx - 1; by = zy; }
      else if (da && t >= pause[0] && t < pause[1]) { zx = E0.x + .45; zy = E0.y + .1; const D = Math.hypot(zx - x, zy - y), g = Weg.z(zx, zy, 0); zz = g + Math.min(100, D * 45); if (D < .1 && z < g + 2.5) { x = zx; y = zy; z = Math.max(g, z - 6 * DT); vx = vy = vz = 0; S.x[i] = x; S.y[i] = y; S.z[i] = z; S.k[i] = k; S.w[i] = w; S.m[i] = 2; S.wer[i] = 'viktor'; continue; } bx = D > .6 ? zx : x + Math.cos(k); by = D > .6 ? zy : y + Math.sin(k); }
      else if (V) {
        const E = Orte.eiche, C = Orte.buche, nE = Math.hypot(V.x - E.x, V.y - E.y), nC = Math.hypot(V.x - C.x, V.y - C.y), j = Math.floor(t / 13); if (!V.geht && !drin(V) && (nE < 7.5 || nC < 5 && !(d === 6 || d === 5 && t > sek('20:42'))) && hash(j, d, 9) < .62) { const O = nE < 7.5 ? E : C, n = Math.floor(t / 4.4), a = .75 + .85 * Math.sin(n * 1.9 + j); zx = O.x + Math.cos(a) * 3.4; zy = O.y + Math.sin(a) * 3.4; zz = 46 + 74 * hash(n, 5, d); bx = O.x; by = O.y; m = 1; }      // von Messpunkt zu Messpunkt, dazwischen ein Ruck
        else { if (i % 15 === 0 || !W.v) platzwahl(W, V, d, t, [[.35, 1.1, 100], [-.35, 1.1, 100], [1.15, .6, 88], [-1.15, .6, 88], [0, .3, 134]], 10, 40, 28); [zx, zy] = seit(V, W.v); zz = V.z + W.v[2]; [fx, fy] = fahrt0('viktor', d, t, V); const R = redner('viktor', d, t) || V; bx = R.x; by = R.y; if (drin(V)) { zx = 23.4; zy = 29; } }
      } else { const w = (x - y) * 32 + Orte.OX > Orte.W / 2 ? 1 : -1; zx = x + 1.8 * w; zy = y - 1.8 * w; zz = z + 20; bx = zx; by = zy; }
      const D = Math.hypot(zx - x, zy - y), v = Math.min(4.2, D * 2.2); vx += ((D > .01 ? (zx - x) / D * v : 0) + fx - vx) * .45; vy += ((D > .01 ? (zy - y) / D * v : 0) + fy - vy) * .45; vz += (klemm((zz - z) * 2, -70, 70) - vz) * .4; x += vx * DT; y += vy * DT; z += vz * DT; const q = Math.hypot(vx, vy); w += q * DT; k = dreh(k, q > 1.4 ? Math.atan2(vy, vx) : Math.atan2(by - y, bx - x), .45); if (m && D > 1.2) m = 0;
      S.x[i] = x; S.y[i] = y; S.z[i] = z; S.k[i] = k; S.w[i] = w; S.m[i] = m; S.g[i] = q > .6 ? 1 : 0; S.wer[i] = 'viktor';
    }
    return flug(S, .07, .055);
  };

  /* Die Spuren der nächsten Tage entstehen nebenbei in kleinen Häppchen, damit der Tageswechsel nicht hakt. Wer eine sofort braucht, rechnet den Rest auf einen Schlag */
  const halb = {}, dran = (id, d) => halb[id + d] || (halb[id + d] = bau[id](d)); function spur(id, d) { const k = id + d; if (lager[k]) return lager[k]; const g = dran(id, d); Weg.tag = d; let q; try { do q = g.next(); while (!q.done); } finally { delete halb[k]; } return lager[k] = q.value; }
  function nebenbei() {
    const l = []; for (let n = 0; n < 7; n++) { const d = (Uhr.tag + n) % 7; for (const id of Buch.folge) if (Buch.figuren[id].art !== 'stimme') l.push([0, id, d]); for (const id of ['moos', 'drohne', 'krume']) l.push([1, id, d]); }
    const los = () => { const a = performance.now(), alt = Weg.tag; while (l.length && performance.now() - a < 4) { const [s, id, d] = l[0]; if (!s) { try { Buch.bahn(id, d); } catch (e) { } l.shift(); continue; } if (lager[id + d]) { l.shift(); continue; } Weg.tag = d; const q = dran(id, d).next(); if (q.done) { lager[id + d] = q.value; delete halb[id + d]; l.shift(); } } Weg.tag = alt; if (l.length) setTimeout(los, 45); }; setTimeout(los, 2500);
  }
  // Zustand aus der Spur: Ort geglättet, Haltung aus dem Schritt
  function bei(id, d, t) {
    const S = spur(id, d), q = klemm(t / DT, 0, N - 2), i = Math.floor(q), e = q - i, j = S.aus[i + 1] ? i : i + 1, m = (a, b) => a + (b - a) * e, nahe = Math.hypot(S.x[j] - S.x[i], S.y[j] - S.y[i]) < 2;
    const r = { x: nahe ? m(S.x[i], S.x[j]) : S.x[i], y: nahe ? m(S.y[i], S.y[j]) : S.y[i], z: m(S.z[i], S.z[j]), l: S.l[i], kurs: dreh(S.k[i], S.k[j], e), strecke: m(S.w[i], S.w[j]), m: S.m[i], g: S.g[i], versteckt: S.aus[i], wer: S.wer[i] }; if (!S.lx) return r;
    // Flieger: Kurve durch vier Stützpunkte statt Knick alle fünftel Sekunde
    const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 2), ok = nahe && j > i && !S.aus[a] && !S.aus[b] && Math.hypot(S.x[a] - S.x[i], S.y[a] - S.y[i]) < 2 && Math.hypot(S.x[b] - S.x[j], S.y[b] - S.y[j]) < 2; if (ok) for (const n of ['x', 'y', 'z']) { const A = S[n], p0 = A[a], p1 = A[i], p2 = A[j], p3 = A[b]; r[n] = p1 + .5 * e * (p2 - p0 + e * (2 * p0 - 5 * p1 + 4 * p2 - p3 + e * (3 * (p1 - p2) + p3 - p0))); }
    const lx = m(S.lx[i], S.lx[j]), ly = m(S.ly[i], S.ly[j]), c = Math.cos(r.kurs), s = Math.sin(r.kurs), dk = dreh(S.k[i], S.k[j], 1) - S.k[i]; r.flug = { nick: -(lx * c + ly * s), roll: lx * s - ly * c, tempo: m(S.tp[i], S.tp[j]), dreh: m(S.dr[i], S.dr[j]), vx: m(S.vx[i], S.vx[j]), vy: m(S.vy[i], S.vy[j]), dk, guss: S.gi ? m(S.gi[i], S.gi[j]) : 0, auf: S.gi ? S.gi[j] >= S.gi[i] : 0, kopf: S.h ? m(S.h[i], S.h[j]) : 0 }; return r;
  }

  /* ---------- Jonte und sein Rad ---------- */
  const fahrten = {};
  function fahrt(d) {
    if (fahrten[d]) return fahrten[d]; const r = { l: [], P: null }; if (!Buch.plaene.jonte) return fahrten[d] = r; const l = Buch.bahn('jonte', d), R = Orte.P['rand.links'], B = Orte.P.brotrad, w = l.filter(s => s.typ === 'weg'), nah = (p, q, e) => Math.hypot(p[0] - q.x, p[1] - q.y) < e;
    if (w.length && nah(w[0].pts[0], R, 2.5)) { const s = w[0], z = s.pts[s.pts.length - 1]; r.P = { x: z[0], y: z[1], kurs: Math.atan2(z[1] - s.pts[s.pts.length - 2][1], z[0] - s.pts[s.pts.length - 2][0]) }; r.l.push({ s, w0: 0, hin: 1 }); if (Math.hypot(z[0] - B.x, z[1] - B.y) < 1) r.P.x = B.x + .22, r.P.y = B.y - .22; }
    const h = w.filter(s => /^rand\./.test(s.nach || '')).pop(); if (r.P && h && h !== w[0]) { let best = 1.2, w0 = -1; h.pts.forEach((p, i) => { const e = Math.hypot(p[0] - r.P.x, p[1] - r.P.y); if (e < best) { best = e; w0 = h.cum[i]; } }); if (w0 >= 0) r.l.push({ s: h, w0 }); }
    return fahrten[d] = r;
  }
  // Beim Abstellen schwenkt das Rad in seine Parkrichtung, abends in einem kleinen Bogen wieder heraus
  const lenkt = (q, z, F) => { z.kw = .95; const e = klemm((q.hin ? z.seg.len - z.strecke : z.strecke - q.w0) / 1.5); return dreh(F.P.kurs, Wesen.kurs(z), Regung.weich(e)); };
  function radBei(d, t) {
    const F = fahrt(d); if (!F.P) return { versteckt: 1 }; const [a, b] = F.l; if (t < a.s.t0) return { versteckt: 1 };
    for (const q of F.l) if (t >= q.s.t0 && t < q.s.t1) { const z = roh('jonte', d, t, 1); if (z.strecke >= q.w0) return { x: z.x, y: z.y, z: z.z, kurs: lenkt(q, z, F), strecke: z.strecke, faehrt: 1, leer: !q.hin, versteckt: z.versteckt }; }
    if (b && t >= b.s.t1) return { versteckt: 1 }; return { x: F.P.x, y: F.P.y, z: 0, kurs: F.P.kurs, leer: t > a.s.t1 + 60 };
  }
  /* Tiere und Bruno fahren nicht mit fester Geschwindigkeit los: Sie beschleunigen und bremsen. Vögel steigen steil und gleiten flach an. Ankunft und Zeit bleiben gleich */
  const RAMPE = { bruno: .8, funke: .35, welpe1: .25, welpe2: .25, welpe3: .25, reh1: .6, reh2: .6, dachs: .4, glitz: .55, kauz: .9, reiher: 1.3, ente1: .4, ente2: .4, ente3: .3 };
  function sanft(z, id, t) {
    const s = z.seg, D = s.t1 - s.t0, x = klemm(t - s.t0, 0, D), r = Math.min(RAMPE[id], D * .42), V = s.len / (D - r); if (!(D > .1)) return z; const w = klemm(x < r ? V * x * x / 2 / r : x > D - r ? s.len - V * (D - x) ** 2 / 2 / r : V * (x - r / 2), 0, s.len), c = s.cum; let j = 1; while (j < c.length - 1 && c[j] < w) j++;
    const p = s.pts[j - 1], q = s.pts[j], k = c[j] > c[j - 1] ? (w - c[j - 1]) / (c[j] - c[j - 1]) : 1, f = Buch.figuren[id].flug; z.x = p[0] + (q[0] - p[0]) * k; z.y = p[1] + (q[1] - p[1]) * k; z.l = k > .5 ? q[3] : p[3]; z.dir = Buch.richtung(q[0] - p[0], q[1] - p[1]); z.strecke = w; if (id === 'bruno') z.kw = .7;
    const hoch = u => { const g = p[2] + (q[2] - p[2]) * u; return f ? g + Math.sin(Math.PI * u ** .72) * Math.min(60, s.len * 5) * (s.opt.flach ? 0 : 1) : g; }; z.z = hoch(k); if (f) { const e = .02, v = (x < r ? x / r : x > D - r ? (D - x) / r : 1) * V; z.steig = (hoch(Math.min(1, k + e)) - hoch(Math.max(0, k - e))) / (2 * e) / Math.max(.1, c[j] - c[j - 1]) * v; } return z;
  }
  // Jonte sitzt beim Fahren im Sattel und steht sonst neben dem Rad statt darin. Sein Plan bleibt dabei, wie er ist
  // Vier Blickrichtungen aus einem stufenlosen Lenker: gewechselt wird erst deutlich hinter der Diagonale, sonst flackert er zwischen zweien
  function blickrichtung(q, d, t) {
    const s = q.s, n = Math.ceil((s.t1 - s.t0) * 10) + 1; if (!q.dirs) { q.dirs = []; let v = null; for (let i = 0; i <= n; i++) { const R = Buch.zustand('rad', d, Math.min(s.t1 - .01, s.t0 + i / 10)); if (!R.versteckt && R.kurs !== undefined) { const k = R.kurs / (Math.PI / 2); let e = v === null ? 9 : k - v; e -= Math.round(e / 4) * 4; if (v === null || Math.abs(e) > .68) v = ((Math.round(k) % 4) + 4) % 4; } q.dirs[i] = v; } }
    const v = q.dirs[klemm(Math.round((t - s.t0) * 10), 0, n)]; return v === null ? 0 : v;
  }
  const mitJonte = (id, d, t, r) => {
    const z = roh(id, d, t, r); if (RAMPE[id] && z.geht && z.seg && z.seg.typ === 'weg') { sanft(z, id, t); if (Regung.welle && id.startsWith('ente') && !z.versteckt && nass(z.x, z.y) < 0) { z.z = Regung.WZ(); z.geht = 0; z.q = { pose: 'schwimmt' }; z.ph = t * 12; z.klein = id === 'ente3'; z.effekt = Regung.welle; } return z; }      // Enten laufen nicht übers Wasser
    if (id !== 'jonte' || z.versteckt) return z; const F = fahrt(d); if (!F.P) return z;
    // Neben dem Rad stehen, aufsteigen, fahren, absteigen: ein Weg, der Versatz geht weich vom einen ins andere. Beim Fahren sitzt er genau auf dem gezeichneten Rad
    const NX = .62, NY = .68, da = z.geht && F.l.find(q => q.s === z.seg && z.strecke >= q.w0);
    if (da) {
      const s = z.seg, R = Buch.zustand('rad', d, t), e = Regung.weich(klemm(da.hin ? (s.len - z.strecke) / 1.9 : (z.strecke - da.w0) / 1.7)), neben = da.hin ? 1 : da.w0 < .9 ? 1 - Regung.weich(klemm(z.strecke / .9)) : 0; if (R.versteckt) return z; const k = R.kurs;
      z.x += NX * neben * (1 - e) + (R.x - Math.cos(k) * .47 - z.x) * e; z.y += NY * neben * (1 - e) + (R.y - Math.sin(k) * .47 - z.y) * e; z.z += (R.z + 15 - z.z) * e + 5 * Math.sin(e * Math.PI); if (e > .45) { z.dir = blickrichtung(da, d, t); z.pose = 'radelt'; z.f = Math.floor(z.strecke * 5) & 7; z.arm = 'warm'; z.item = 0; z.von = undefined; z.bias = z.dir > 1 ? 17 : 5; z.radelt = 1; } return z;
    }
    if (z.geht) { for (const [w, a] of [[z.strecke, z.seg.pts && z.seg.pts[0]], [z.seg.len - z.strecke, z.seg.pts && z.seg.pts[z.seg.pts.length - 1]]]) if (a && w < .9 && Math.hypot(a[0] - F.P.x, a[1] - F.P.y) < .7) { const k = 1 - Regung.weich(klemm(w / .9)); z.y += NY * k; z.x += NX * k; } }
    else if (Math.hypot(z.x - F.P.x, z.y - F.P.y) < .7) { z.y += NY; z.x += NX; if (z.dir === 1) z.dir = 3; }
    return z;
  };
  /* Nichts springt: Lage, Höhe und Blick aller Tiere und Maschinen laufen durch eine glatte Kurve über Stützwerte im festen Raster (kubischer B-Spline).
     So hat jede Drehung Zwischenrichtungen, jedes Anlaufen Gewicht, und das Wasser trägt die Enten nicht von einem Bild zum nächsten. Bleibt eine reine Funktion der Zeit.
     [Raster der Lage, Raster der Drehung, Vorlauf]: Die Drehung läuft voraus, damit der Körper schon herum ist, wenn die Füße losgehen */
  const RUHIG = { bruno: [.13, .42, .3], quast: [.12, .3, .2], flo: [.12, .24, .12], paddel: [.14, .4, .2], reiher: [.13, .26, .12], reh1: [.1, .22, .14], reh2: [.1, .22, .14], glitz: [.13, .13, .06], kauz: [.12, .2, .08], schwalbe: [.12, .2, 0], ente1: [.13, .2, .06], ente2: [.13, .2, .06], ente3: [.12, .16, .04], hase: [.07, .11, .08], eich: [.06, .1, .06], welpe1: [.08, .12, .04], welpe2: [.08, .12, .04], welpe3: [.08, .12, .04], knirps: [.05, .1, .04], rumpel: [.05, .16, .08], krume: [.1, .15, .04], rad: [.1, .16, 0], moos: 0, drohne: 0 }, STILL = [.1, .17, .1], WERTE = {};
  const wo = (id, d, i, h) => { let W = WERTE[id + h]; if (!W || W.d !== d || W.m.size > 600) W = WERTE[id + h] = { d, m: new Map() }; let p = W.m.get(i); if (p) return p; const t = klemm(i * h, 0, Buch.DAUER), z = mitJonte(id, d, t), f = Buch.figuren[id], e = Wesen.eigen && Wesen.eigen[f.wesen || id], o = !z.versteckt && e && e(z, d, t); p = { v: !!z.versteckt, x: o ? o.x : z.x, y: o ? o.y : z.y, z: z.z || 0, k: z.versteckt ? 0 : o && o.k !== undefined ? o.k : Wesen.kurs(z) + (z.kursPlus || 0) }; W.m.set(i, p); return p; };
  function glatt(z, id, d, t, g) {
    const hp = g[0], hk = g[1], f = Buch.figuren[id], ei = Wesen.eigen && Wesen.eigen[f.wesen || id], o = ei && ei(z, d, t); if (o) { z.x = o.x; z.y = o.y; }
    let q = t / hp, i = Math.floor(q), e = q - i, a = 1 - e, A = wo(id, d, i - 1, hp), B = wo(id, d, i, hp), C = wo(id, d, i + 1, hp), D = wo(id, d, i + 2, hp), u = a * a * a / 6, v = (3 * e * e * e - 6 * e * e + 4) / 6, w = (3 * a * a * a - 6 * a * a + 4) / 6, x = e * e * e / 6;
    const nah = (p, q) => Math.abs(p.x - q.x) + Math.abs(p.y - q.y) < 3; if (!A.v && !B.v && !C.v && !D.v && nah(A, B) && nah(B, C) && nah(C, D)) { z.x = A.x * u + B.x * v + C.x * w + D.x * x; z.y = A.y * u + B.y * v + C.y * w + D.y * x; z.z = A.z * u + B.z * v + C.z * w + D.z * x; }
    q = (t + g[2]) / hk; i = Math.floor(q); e = q - i; a = 1 - e; A = wo(id, d, i - 1, hk); B = wo(id, d, i, hk); C = wo(id, d, i + 1, hk); D = wo(id, d, i + 2, hk); const da = !A.v ? A : !B.v ? B : !C.v ? C : !D.v ? D : null; if (!da) return z;      // wo es noch nicht oder nicht mehr da ist, gilt der Blick daneben
    const ka = da.k, kb = B.v ? ka : dreh(ka, B.k, 1), kc = C.v ? kb : dreh(kb, C.k, 1), kd = D.v ? kc : dreh(kc, D.k, 1); z.kurs = ka * a * a * a / 6 + kb * (3 * e * e * e - 6 * e * e + 4) / 6 + kc * (3 * a * a * a - 6 * a * a + 4) / 6 + kd * e * e * e / 6; z.kursPlus = 0; z.dreht = (-ka * a * a + kb * (3 * e * e - 4 * e) + kc * (4 * a - 3 * a * a) + kd * e * e) / 2 / hk; return z;
  }
  const abseits = z => { const b = typeof Bild !== 'undefined' && Bild.blick; if (!b || !b.w || RUHIG.immer) return 0; const X = (z.x - z.y) * 32 + Orte.OX, Y = (z.x + z.y) * 16 - (z.z || 0) + Orte.OY; return X < b.x - 260 || Y < b.y - 260 || X > b.x + b.w + 260 || Y > b.y + b.h + 260; };      // was niemand sieht, muss nicht glatt sein
  Buch.zustand = (id, d, t, r) => { const z = mitJonte(id, d, t, r), f = Buch.figuren[id]; if (r || z.versteckt || !f || f.art === 'mensch' || f.art === 'stimme') return z; const g = RUHIG[id]; return g === 0 || id !== Kamera.folgt && id !== 'bruno' && abseits(z) ? z : glatt(z, id, d, t, g || STILL); };
  // Vor dem ersten Bild: Jonte holt abends sein Rad ab und fährt etwas flotter, als er läuft
  function vorbereiten() { const p = Buch.plaene.jonte; if (!p || p.fertig) return; p.fertig = 1; for (const l of p) if (l) { let ort = null; l.forEach((e, i) => { const o = e[3] || (e[3] = {}); if (i && e[1] === 'rand.links' && ort !== 'brotrad' && l.some(q => q[1] === 'brotrad')) o.ueber = o.ueber || ['brotrad']; else if (i && !o.tempo && (e[1] === 'rand.links' || i === 1 && ort === 'rand.links')) o.tempo = o.eilig ? 1.7 : 2.7; if (e[1]) ort = e[1]; }); } }
  return { bei, spur, nebenbei, radBei, fahrt, vorbereiten, roh, RUHIG, KM, KQ, MM, DM, lager, drin };
})();

/* ================= Teil 5: Figuren, Tätigkeiten, Wochenpläne, Gedanken ================= */
const Tiere = (() => {
  const { blick, umher, entenbahn, klemm, weich, nass, WZ, hash } = Regung, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, sek = Buch.sek, P = Orte.P;

  /* ---------- Wer ist wer ---------- */
  const F = o => Buch.figur(o);
  F({ id: 'bruno', name: 'Bruno', art: 'maschine', wesen: 'bruno', tempo: 1.2, schatten: 34, spricht: 1, rolle: 'Rückeroboter, Baujahr 2027', bio: 'Zieht Stämme, ohne den Waldboden zu verletzen. Auf seinem Rücken wächst Moos, das Svea dort angesiedelt hat. Er spricht in drei Worten, weil sie ihm gesagt hat, das reiche meistens.' });
  F({ id: 'moos', name: 'Moos', art: 'maschine', wesen: 'moos', flug: true, tempo: 3, schatten: 8, rolle: 'Hüterdrohne', bio: 'Misst Bodenfeuchte, gießt junge Bäume und findet Menschen interessanter als beides. Schläft auf Brunos Rücken, dort ist es weich. Bitte nicht streicheln, sonst kommt es immer wieder.' });
  F({ id: 'drohne', name: 'Klinges Drohne', art: 'maschine', wesen: 'drohne', flug: true, tempo: 4, schatten: 10, rolle: 'Vermessungsdrohne, Kernholz', bio: 'Misst alles, was einen Preis haben könnte. Klinge sieht durch sie. Sie selbst hat noch nie gefragt, wozu.' });
  F({ id: 'rad', name: 'Das Lastenrad', art: 'maschine', wesen: 'rad', schatten: 24, tempo: 2.6, rolle: 'Dienstrad der Post Lindmoor', bio: 'Drei Gänge, davon zwei theoretisch. In der Kiste liegen Pakete, und unter den Paketen liegt etwas von Jonte, das noch keinen Namen hat.' });
  F({ id: 'glitz', name: 'Frau Glitz', art: 'tier', wesen: 'elster', flug: true, tempo: 6.5, schatten: 6, rolle: 'Elster, Sammlerin', bio: 'Lebt seit elf Jahren in der Eiche. Sie stiehlt nicht. Sie rettet Dinge vor Leuten, die sie herumliegen lassen.' });
  F({ id: 'funke', name: 'Funke', art: 'tier', wesen: 'fuchs', tempo: 1.35, schatten: 10, rolle: 'Füchsin, alleinerziehend', bio: 'Drei Welpen, ein Bau, kein Schlaf. Ihr fehlt ein Stück vom linken Ohr, darüber redet sie nicht.' });
  F({ id: 'welpe1', name: 'Zunder', art: 'tier', wesen: 'welpe1', tempo: 1.2, schatten: 6, rolle: 'Fuchswelpe, der Mutige', bio: 'Erster aus dem Bau, erster im Bach, erster, der es bereut. Den Namen hat ihm Lotte gegeben.' });
  F({ id: 'welpe2', name: 'Asche', art: 'tier', wesen: 'welpe2', tempo: 1.15, schatten: 6, rolle: 'Fuchswelpe, die Kluge', bio: 'Wartet, bis Zunder es ausprobiert hat. Dann macht sie es richtig.' });
  F({ id: 'welpe3', name: 'Keks', art: 'tier', wesen: 'welpe3', tempo: 1.15, schatten: 6, rolle: 'Fuchswelpe, der Hungrige', bio: 'Heißt Keks, weil Juri fand, dass er so aussieht. Mag Honigbrot lieber als Mäuse, was seiner Mutter Sorgen macht.' });
  F({ id: 'kauz', name: 'Der Kauz', art: 'tier', wesen: 'kauz', flug: true, tempo: 3.4, schatten: 7, rolle: 'Waldkauz', bio: 'Wohnt in der Höhle der Eiche, eigentlich. Seit eine Elster dort ihre Sammlung lagert, schläft er auf dem Ast davor und denkt sich seinen Teil.' });
  F({ id: 'krume', name: 'Krume', art: 'tier', wesen: 'krume', tempo: 1.8, schatten: 8, rolle: 'Hund, offiziell von Yusuf', bio: 'Gehört dem Bäcker, wohnt beim Bäcker, frisst beim Bäcker. Sobald Mira auftaucht, vergisst er alle drei Punkte.' });
  F({ id: 'reiher', name: 'Der Reiher', art: 'tier', wesen: 'reiher', flug: true, tempo: 3.6, schatten: 9, rolle: 'Graureiher', bio: 'Angelt am selben Teich wie Piet, ohne Rute und mit besserer Quote. Die beiden grüßen sich nicht, stehen aber auffallend oft gleich.' });
  F({ id: 'ente1', name: 'Frau Erpel', art: 'tier', wesen: 'ente1', tempo: 1, schatten: 7, rolle: 'Stockente, Mutter', bio: 'Sieben Eier, ein Küken. Sie zählt trotzdem jeden Morgen nach.' });
  F({ id: 'ente2', name: 'Herr Erpel', art: 'tier', wesen: 'ente2', tempo: 1, schatten: 7, rolle: 'Stockente, Vater', bio: 'Schwimmt vorneweg, solange niemand merkt, dass er nicht weiß, wohin.' });
  F({ id: 'ente3', name: 'Das Küken', art: 'tier', wesen: 'ente3', tempo: .9, schatten: 4, rolle: 'Küken, vier Wochen', bio: 'Hat eigene Ansichten darüber, wer zur Familie gehört. Bisher: ein Reiher, eine Badeente und kurz auch ein Gummistiefel.' });
  F({ id: 'reh1', name: 'Das Reh', art: 'tier', wesen: 'reh1', tempo: 1.3, schatten: 14, rolle: 'Reh', bio: 'Kommt in der Dämmerung, wenn die Menschen glauben, sie seien allein.' });
  F({ id: 'reh2', name: 'Der Bock', art: 'tier', wesen: 'reh2', tempo: 1.3, schatten: 14, rolle: 'Rehbock', bio: 'Trägt sein Gehörn, als wäre es eine Meinung.' });
  F({ id: 'dachs', name: 'Der Dachs', art: 'tier', wesen: 'dachs', tempo: .9, schatten: 11, rolle: 'Dachs, zu Unrecht verdächtigt', bio: 'Hat noch nie Honig aus einem Glas gegessen. Er bekommt den Deckel nicht auf.' });
  F({ id: 'hase', name: 'Der Hase', art: 'tier', wesen: 'hase', tempo: 2.1, schatten: 7, rolle: 'Feldhase', bio: 'Sitzt den ganzen Tag in derselben Mulde und hält sich für unsichtbar. Meistens stimmt es.' });
  F({ id: 'eich', name: 'Das Eichhörnchen', art: 'tier', wesen: 'eich', tempo: 2, schatten: 5, rolle: 'Eichhörnchen, Vorratshaltung', bio: 'Hat vierhundert Verstecke und erinnert sich an sechzig. Aus den übrigen wird Wald.' });

  /* ---------- Tätigkeiten ---------- */
  const tu = Buch.tu, still = (q, ph) => (t, o) => ({ q: Object.assign({}, typeof q === 'function' ? q(t, o) : q, o.q), ph: t * (ph || 1.5) }), rest = (t, s) => s.t1 - s.t0 - t;
  const wohin = (s, o) => o.dir !== undefined || !o.kurs ? {} : { kurs: o.kurs };
  // umherlaufen und an jedem Halt etwas tun: halt(slot, ruhe, t) -> Haltung
  const streunt = (opt, halt) => (t, o, f, s) => { const w = o.weg || (o.weg = Object.assign({}, opt, o)), u = umher(t, s, f.id.length * 13 + (s.t0 | 0), w); if (u.geht) return { dx: u.dx, dy: u.dy, kurs: u.kurs, geht: 1, strecke: u.w, rennt: 0 }; const q = halt(u.slot, u.ruhe, t, f); return { dx: u.dx, dy: u.dy, kurs: u.kurs, q: Object.assign({}, q.q || q, o.q), ph: q.ph !== undefined ? q.ph : t * 3 }; };
  tu('t_steht', 'steht da und schaut', still(t => ({ ky: blick(t) }))); tu('t_sitzt', 'sitzt und schaut', still(t => ({ pose: 'sitzt', ky: blick(t, 3) }))); tu('t_liegt', 'liegt in der Sonne', still(t => ({ pose: 'liegt', ky: blick(t, 5, 4) }))); tu('t_schlaeft', 'schläft', still({ pose: 'schlaeft' }, 1.6));
  tu('t_frisst', 'frisst', still(t => (t % 9) > 7.2 ? { kopf: 'hoch', ohr: 1 } : { kopf: 'tief', kau: 1 }, 5)); tu('t_putzt', 'putzt sich', still({ pose: 'putzt', putz: 1 }, 6)); tu('t_ruft', 'ruft', still(t => (t % 3.4) < 1.6 ? { pose: 'ruft', ruft: 1, kopf: 'hoch' } : { ky: blick(t) }, 7));
  tu('t_lauert', 'lauert', still(t => ({ pose: 'lauert', ky: blick(t, 2, 2) }), 2)); tu('t_schnuppert', 'folgt seiner Nase', streunt({ r: 1.5, takt: 4.5, v: .55 }, (i, r) => ({ kopf: 'tief', kau: r % 2 > 1 ? 1 : 0 })));
  tu('t_aest', 'äst und lauscht', streunt({ r: 1.9, takt: 11, v: .6 }, (i, r, t) => ({ q: (r % 5.4) > 4 ? { kopf: 'hoch', ohr: 1 + (Math.floor(r / 5.4) & 1), ky: blick(t, 4, 1.8) } : { kopf: 'tief', kau: 1, ohr: (r % 1.7) < .25 ? 1 : 0 }, ph: t * 4 })));
  tu('t_hase', 'mümmelt', streunt({ r: 1.7, takt: 7, v: 1.7 }, (i, r, t) => ({ q: i % 3 === 1 ? { pose: 'sitzt', putz: r % 4 > 1.6 ? 1 : 0, ohr: (t % 2.3) < .3 ? 1 : 0 } : { kopf: 'tief', kau: 1, ohr: (t % 3.1) < .3 ? 1 : 0 }, ph: t * 5 }))); tu('t_duckt', 'duckt sich und gilt als Erdklumpen', still(t => ({ kopf: 'tief', ohr: (t % 6) < .3 ? 1 : 0, auge: (t % 9) > 6 ? 1 : 0 })));
  // Welpen: gemeinsame Zeit, damit sie einander wirklich jagen; alle zwölf Sekunden ein Knäuel
  const NR = { welpe1: 0, welpe2: 1, welpe3: 2, ente2: 0, ente1: 1, ente3: 2 };
  function tollen(u, n, R) { const T = 12, i = Math.floor(u / T), v = u - i * T, a = u * 1.55 + .5 * sin(u * .23) + n * 2.1 + .35 * sin(u * 1.7 + n * 2), r = R * (1 + .2 * sin(u * .9 + n)), jx = cos(a) * r, jy = sin(a) * r * .8, b = n * TAU / 3 + i * 1.3, k = weich(klemm((v - 7) / .7)) * (1 - weich(klemm((v - 11.3) / .7))), q = .34 + .08 * sin(u * 5 + n); return [jx + (cos(b) * q - jx) * k, jy + (sin(b) * q - jy) * k, k, b]; }
  tu('t_tollt', 'tollt herum', (t, o, f, s) => { const u = s.t0 + t, n = NR[f.id] || 0, R = o.r || .95, A = weich(klemm(t / 1.2)) * weich(klemm(rest(t, s) / 1.2)), p = tollen(u, n, R), q = tollen(u + .06, n, R), ruhe = p[2] > .9; if (ruhe) { const g = Math.floor(u * 1.1 + n * .7) % 4; return { dx: p[0] * A, dy: p[1] * A, kurs: p[3] + Math.PI, q: g === 0 ? { pose: 'springt' } : g === 2 ? { pose: 'rennt', maulauf: 1 } : { pose: 'spiel', wedel: 1, maulauf: g & 1 }, ph: u * 8 }; } return { dx: p[0] * A, dy: p[1] * A, kurs: Math.atan2(q[1] - p[1], q[0] - p[0]), q: { pose: 'rennt' }, ph: u * 1.5 * R / .5 * 8 }; });
  tu('t_wach', 'passt auf', still(t => ({ pose: 'sitzt', ky: blick(t, 6, 2.2), ohr: (t % 4) < .3 ? 1 : 0 })));
  // Frau Glitz
  tu('t_vogelschlaf', 'schläft auf ihrem Ast', still({ auge: 1, pose: 'beleidigt' }, 1.2)); tu('t_spaeht', 'späht etwas aus', still(t => { const i = Math.floor(t / 1.7); return { schief: [0, 1, 0, -1][i & 3], kopf: i % 3 === 1 ? 'hoch' : 0, ky: blick(t, 8, 1.9) }; }, 3));
  tu('t_huepft', 'hüpft umher und tut unbeteiligt', streunt({ r: 1.5, takt: 3.6, v: .95 }, (i, r, t) => ({ q: i % 3 === 0 ? { pose: 'pickt' } : i % 3 === 1 ? { ky: blick(t, 2, 1.3), schief: 1 } : { kopf: 'hoch', ky: blick(t, 4, 1.4) }, ph: t * 4 })));
  tu('t_klaut', 'schaut sich um und greift zu', (t, o, f, s) => { const r = rest(t, s); return { q: r > 1.1 ? { ky: blick(t, 3, .9), schief: r > 2 ? 1 : 0 } : r > .45 ? { pose: 'pickt' } : { beute: o.beute }, ph: t * 6 }; });
  tu('t_hortet', 'stopft etwas in die Höhle', (t, o, f, s) => ({ dx: -.13, dy: .13, kurs: TAU * 14 / 16, q: t < 1.7 ? { beute: o.beute, pose: (t % .8) > .5 ? 'pickt' : 'steht' } : t < 3 ? { pose: 'pickt' } : { kopf: 'hoch', ky: blick(t, 5, 1.2) }, ph: t * 6 })); tu('t_ordnet', 'ordnet ihre Sammlung', (t, o, f, s, d) => ({ bias: d === 6 ? 140 : 0, dx: -.13, dy: .13, kurs: TAU * 14 / 16, q: Object.assign((t % 3) < 1.7 ? { pose: 'pickt' } : { ky: blick(t, 5, 1.2) }, o.q), ph: t * 5 }));
  tu('t_beleidigt', 'sitzt auf dem First und ist beleidigt', still(t => ({ pose: 'beleidigt', ky: Math.PI * (t % 14 > 10 ? .3 : -.4) }), 1.5));
  const STIFT = (T, P2, z) => { const t = z.tl; if (t < .35) return; const h = Math.min(z.z - 2, 120 * (t - .35) ** 2 * 1.6), [X, Y, d] = P2.scr(z.x, z.y, z.z - h), a = t * 14; for (let i = -3; i <= 3; i++) P2.dot(X + cos(a) * i, Y + sin(a) * i * .7, d + 20, i > 1 ? 0xf4c95d : i > 0 ? 0xfff0b0 : 0x24304e); };
  tu('t_verliert', 'lässt etwas fallen', (t, o) => ({ q: { pose: 'fliegt', beute: t < .35 ? o.beute : 0, kopf: 0 }, ph: t * 22, dz: 3 * sin(t * 6), fliegt: 1, effekt: STIFT }));
  // Kauz
  tu('t_doest', 'döst auf seinem Ast', still(t => ({ auge: (t % 23) > 21.5 ? 0 : 1, ky: 0 }), 1)); tu('t_kauz', 'dreht den Kopf weiter, als man möchte', (t, o, f, s, d) => Object.assign(KAUZ(t, o), offen(s, d))); const offen = (s, d) => d === 6 && s.ort.name === 'luft.hoehle' ? { bias: 140, dz: -13, effekt: HEIM } : {}, HEIM = (T, P2, z) => { const [X, Y] = P2.scr(z.x, z.y, z.z + 12); P2.glow(X, Y, 17, 0xffc97a, .4 * klemm(z.tl / 3)); }, KAUZ = still(t => { const i = Math.floor(t / 3.1), W = [0, 1.05, 2.1, 1.05, 0, -1.05, -2.1, -1.05], k = weich(klemm((t / 3.1 - i) / .3)), a = W[i & 7], b = W[(i + 7) & 7]; return { ky: Math.round((b + (a - b) * k) / .35) * .35, schief: i % 5 === 3 ? 1 : 0 }; }, 1);
  // Reiher: steht, steht, schnappt
  const FANG = { fisch: { fisch: 1, kopf: 'hoch' } }, watet = (s, dx = 0, dy = 0) => nass(s.ort.x + dx, s.ort.y + dy) < 0 ? WZ() - 3 : 0;
  const SPRITZER = (T, P2, z) => { const r = z.tl % z.takt - (z.takt - 5.2) - .5; if (r < 0 || r > 1.9) return; const k = Wesen.kurs(z), x = z.x + cos(k) * .72, y = z.y + sin(k) * .72; if (nass(x, y) > -.05) return; const [X, Y, d] = P2.scr(x, y, WZ()); for (const v of [0, .28, .6]) { const u = (r - v) / 1.2; if (u < 0 || u > 1) continue; const R = 3 + u * 20; for (let i = 0; i < 44; i++) { const a = i / 44 * TAU; P2.add(X + cos(a) * R, Y + sin(a) * R * .5, 0xe6f7f2, .42 * (1 - u), d + sin(a) * R * 1.5 + 3); } } if (r < .55) for (let i = 0; i < 16; i++) { const a = i * 2.4, v = 14 + hash(i, 2) * 26, h = v * 2.2 * r - 170 * r * r; if (h > 0) P2.dot(X + cos(a) * v * r, Y + sin(a) * v * r * .5 - h, d + 30, i & 1 ? 0xf2fdff : 0xa8dbe6, .95); } };
  tu('t_angelt', 'steht im Wasser und wartet', (t, o, f, s) => { const T = o.takt || 21, v = t % T, dz = watet(s); if (!o.nie && v > T - 5.2) { const r = v - (T - 5.2); return { dz, takt: T, effekt: SPRITZER, q: r < 1.1 ? { pose: 'schnappt' } : Object.assign({ pose: 'steht' }, o.leer ? { ky: blick(t) } : r < 3.6 ? FANG.fisch : r < 4.5 ? { kopf: 'hoch' } : {}), ph: r < 1.1 ? r / 1.1 * 7.9 : t * (r < 3.6 ? 6 : 2) }; } return { dz, q: { pose: 'steht', ky: blick(t, 9, 6, .6), duck: o.duck }, ph: t * .8 }; });
  tu('t_stakst', 'stakst am Ufer entlang', streunt({ r: 1.8, takt: 8, v: .5 }, (i, r, t) => ({ q: { pose: 'steht', ky: blick(t, 7) }, ph: t })));
  // Enten: schwimmen hintereinander auf einer Bahn; opt.um = [x, y, r] kreist woanders, opt.lag = Abstand
  function bahn(u, o) { if (o.um) { const a = u * (o.um[3] || .7); return [o.um[0] + cos(a) * o.um[2], o.um[1] + sin(a) * o.um[2]]; } return entenbahn(u); }
  const WELLE = (T, P2, z) => {
    const k = z.kurs, W = WZ(), t = P2.zeit, c = cos(k), s = sin(k), kl = z.klein ? .6 : 1; for (let i = 0; i < 26; i++) for (const e of [-1, 1]) { const u = i / 26, f = (.16 - u * 1.15) * kl, q = e * (.09 + u * .42 + .02 * sin(u * 16 + t * 5)) * kl, x = z.x + c * f - s * q, y = z.y + s * f + c * q; if (nass(x, y) > -.1) continue; const [X, Y, d] = P2.scr(x, y, W), a = (1 - u) * (.55 + .45 * sin(u * 22 - t * 7)); P2.add(X, Y, 0xe6f7f2, .66 * a, d + 2); P2.add(X + (e > 0 ? -1 : 1), Y + 1, 0xe6f7f2, .2 * a, d + 5); }
    for (let i = 0; i < 2; i++) { const u = (t * .9 + i / 2) % 1, x = z.x - c * (.2 + u * .75) * kl, y = z.y - s * (.2 + u * .75) * kl; if (nass(x, y) > -.1) continue; const [X, Y, d] = P2.scr(x, y, W), R = (2 + u * 7) * kl; for (let j = 0; j < 18; j++) { const a = j / 18 * TAU; P2.add(X + cos(a) * R, Y + sin(a) * R * .5, 0xe6f7f2, .24 * (1 - u), d + sin(a) * R * 1.5 + 2); } }
  };
  Regung.welle = WELLE;
  function schwimm(t, o, s, n) { const u = s.t0 + t - (o.lag !== undefined ? o.lag : [0, 3, 5.5][n]) - (n === 2 && !o.um ? .5 * sin(t * .4) : 0), k = weich(klemm(t / 4)) * weich(klemm(rest(t, s) / 4)), p = bahn(u, o); let x = s.ort.x + (p[0] - s.ort.x) * k, y = s.ort.y + (p[1] - s.ort.y) * k; if (n === 2) { x += .1 * sin(t * 1.9) * k; y += .1 * cos(t * 1.7) * k; } return [x, y]; }
  tu('t_schwimmt', 'schwimmt seine Runde', (t, o, f, s) => { const n = NR[f.id] || 0, a = schwimm(t, o, s, n), b = schwimm(t + .08, o, s, n), v = Math.hypot(b[0] - a[0], b[1] - a[1]) / .08, i = Math.floor((t + n * 3) / 11), r = (t + n * 3) % 11, tau = !o.nur && hash(i, n, 7) < .5 && r < (n === 2 ? 1.6 : 2.6); const nas = nass(a[0], a[1]) < 0; return { dx: a[0] - s.ort.x, dy: a[1] - s.ort.y, dz: nas ? WZ() : 0, kurs: v > .03 ? Math.atan2(b[1] - a[1], b[0] - a[0]) : undefined, q: Object.assign(!nas ? { pose: 'geht' } : tau && v < 1.2 ? { pose: n === 1 && r < 1 ? 'gruendelt' : 'taucht' } : { pose: 'schwimmt', ruft: n === 2 && t % 6 < 1.4 ? 1 : 0, wedel: r > 9 ? 1 : 0 }, o.q), ph: nas ? t * 5 : t * 12, klein: n === 2, effekt: nas ? WELLE : null }; });
  tu('t_treibt', 'treibt und schläft', (t, o, f, s) => ({ dz: nass(s.ort.x, s.ort.y) < 0 ? WZ() : 0, dx: .05 * sin(t * .3), dy: .05 * cos(t * .23), kurs: (o.dir || 0) * Math.PI / 2 + .25 * sin(t * .1 + (NR[f.id] || 0) * 2), q: Object.assign({ pose: 'schlaeft', land: nass(s.ort.x, s.ort.y) < 0 ? 0 : 1 }, o.q), ph: t * 1.4 }));
  tu('t_watschelt', 'watschelt umher', streunt({ r: 1.1, takt: 3.8, v: .55 }, (i, r, t) => ({ q: i % 3 === 0 ? { pose: 'steht', kopf: 'hoch', ruft: 1 } : i % 3 === 1 ? { pose: 'steht', wedel: 1 } : { pose: 'steht', ky: blick(t, 3, 1.5) }, ph: t * 5 })));
  // Eichhörnchen: den Stamm hinauf, oben sitzen, kopfüber hinunter
  tu('t_klettert', 'klettert den Stamm hinauf', (t, o, f, s) => { const H = o.h || 96, v = 34, R = rest(t, s), auf = o.runter ? 0 : H / v, k = TAU * 10 / 16; const w = sin(t * 2.2) * .05; if (t < auf) return { dz: t * v, dx: w, dy: -w, kurs: k, q: { pose: 'klettert' }, ph: t * 14 }; if (o.fort && R < 5.6) return { dz: H + (5.6 - R) * 40, dx: w, dy: -w, kurs: k, q: { pose: 'klettert' }, ph: t * 15 }; if (o.runter || !o.fort && R < auf) return { dz: Math.max(0, R * v), dx: w, dy: -w, kurs: k, q: { pose: 'kopfunter' }, ph: t * 14 }; return { dz: H, kurs: k, q: { pose: (t % 8) < 5 ? 'klettert' : 'kopfunter' }, ph: 0 }; });
  tu('t_nuss', 'knabbert an einer Eichel', streunt({ r: 1.2, takt: 5.5, v: 1.7 }, (i, r, t) => ({ q: i % 4 === 3 ? { pose: 'sitzt', ky: blick(t, 2, 1) } : { pose: 'sitzt', nuss: 1, kau: 1 }, ph: t * 7 })));
  tu('t_vergraebt', 'vergräbt etwas und schaut, ob jemand schaut', streunt({ r: 1.5, takt: 4.4, v: 1.7 }, (i, r, t) => ({ q: r % 2.2 < 1.4 ? { pose: 'geht' } : { pose: 'sitzt', ky: blick(t, 2, .9) }, ph: r % 2.2 < 1.4 ? (Math.floor(t * 9) & 1) + 4 : 0 })));
  // Bruno
  const staub = (T, P2, z) => { const k = Wesen.kurs(z), [X, Y, d] = P2.scr(z.x + cos(k) * 1.15, z.y + sin(k) * 1.15, z.z + 22); for (let i = 0; i < 14; i++) { const p = (z.tl * 1.7 + i / 14) % 1; P2.dot(X + (hash(i, 1) - .5) * 16 + sin(i) * p * 7, Y + p * p * 26 - p * 5, d + 26, i % 3 ? 0xf0d49a : 0xd9b26a); } };
  // Ein Zitronenfalter, der einem reglosen Roboter vertraut
  const FALTER = (T, P2, z) => { if (z.tl < 29) return; const v = (z.tl + 17) % 46, k = Wesen.kurs(z), hx = z.x + cos(k) * .1 + sin(k) * .2, hy = z.y + sin(k) * .1 - cos(k) * .2, c = 0xf6e04a; if (v > 33) return; const an = klemm((v - 0) / 6), ab = klemm((v - 27) / 6), r = 1 - weich(an) + weich(ab), x = hx + r * 2.2 * cos(v * 1.1), y = hy + r * 1.7 * sin(v * .9), h = z.z + 66 + r * 30 + r * 7 * sin(v * 3.1), auf = r > .02 ? Math.abs(sin(v * 15)) : .5 + .5 * sin(v * 1.6), [X, Y, d] = P2.scr(x, y, h), b = 1 + Math.round(auf * 2); for (let i = 1; i <= b; i++) for (const s of [-1, 1]) { P2.dot(X + s * i, Y - i, d + 60, c); P2.dot(X + s * i, Y - i + 1, d + 60, i === b ? 0xd9b92e : c); } P2.dot(X, Y, d + 61, 0x4a3a1a); P2.dot(X, Y - 1, d + 61, 0x4a3a1a); };
  tu('t_ruht', 'steht im Moos und wartet', still(t => ({ ky: blick(t, 11, 4.5) }), 1.4)); tu('t_laedt', 'lädt und summt leise', (t, o) => ({ q: Object.assign({ pose: 'laedt', auge: (t % 11) > 8.6 ? 0 : 1 }, o.q), ph: t * 1.4, effekt: (T, P2, z) => { const a = .5 + .5 * sin(P2.zeit * 2.2), [X, Y] = P2.scr(z.x - .5, z.y - .7, z.z + 26); P2.glow(X, Y, 9, 0x8fe06a, .22 * a); } }));
  tu('t_schaut', 'schaut zu und lernt nichts Neues', still(t => ({ ky: blick(t, 12, 3.4), nick: (t % 13) < .8 ? 1 : 0 }), 1.4)); tu('t_starr', 'steht vor der Eiche und rührt sich nicht', t => ({ q: { arm: 'kreuz', starr: 1, lampe: (t % 7) < .35 || (t % 7) > .6 && (t % 7) < .8 ? 1 : 0 }, ph: 0, effekt: FALTER }));
  tu('t_traegt', 'hält einen Stamm bereit', still({ arm: 'traegt', log: 1 })); tu('t_stapelt', 'stapelt Stämme, die dicken nach unten', (t, o) => { const p = (t * 1.9) % 8; return { q: Object.assign({ arm: 'stapelt', log: p < 4.5 ? 1 : 0, ky: 0 }, o.q), ph: p }; });
  tu('t_hebt', 'hält einen Balken, bis alle einverstanden sind', still({ arm: 'hoch', balken: 1 }, 1.2)); tu('t_haelt', 'hält den Ast', still(t => ({ arm: 'hoch', lampe: 1, ky: blick(t, 3, 6, .5) }), 1.1)); tu('t_saegt', 'sägt mit Gesa die Buche', (t, o) => ({ kurs: TAU * 2.6 / 16, q: { arm: 'saegt', saege: 1 }, ph: t * 7, effekt: (t % 8) < 6.5 ? staub : null }));
  tu('t_winkt', 'winkt', still({ arm: 'winkt', froh: 1 }, 7)); tu('t_kinder', 'ist ein Klettergerüst', still(t => ({ ky: blick(t, 4, 3), froh: 1 }), 1.4)); tu('t_freut', 'freut sich in Zimmerlautstärke', still(t => ({ froh: 1, ky: blick(t, 4, 2.4), nick: (t % 2.4) < .6 ? 1 : 0, lampe: 1 }), 2.4));

  // Begleiter: alles kommt aus der Spur
  // Gießstrahl: ein Bogen aus der Tülle, der beim Ankippen wächst und beim Aufhören von oben her abreißt
  const GUSS = (T, P2, z, wo) => {
    const F = z.flug, g = klemm((F.guss - .7) / .3); if (g <= .01) return; const c = cos(z.kurs), s = sin(z.kurs), H = z.z - 5 - Weg.z(z.x, z.y, 0), G = 190, v = 34, h0 = 30, te = (h0 + Math.sqrt(h0 * h0 + 2 * G * H)) / G, bx = z.x + (c * 15 - s * 11) / 45.25, by = z.y + (s * 15 + c * 11) / 45.25, t = P2.zeit, hell = Bau.hell(P2, z.x, z.y, z.z), A = hell(0xa8e2f2), B = hell(0xeafaff), C = hell(0x5fb4d0), n = 26; let L = null;
    for (let i = 0; i <= n; i++) { const p = i / n; if (F.auf ? p > g : p < 1 - g) continue; const u = p * te, r = v * u / 45.25, w = sin(t * 11 - p * 9) * .5 * p, [X, Y, d] = P2.scr(bx + c * r, by + s * r, H + h0 * u - G * u * u / 2 + Weg.z(z.x, z.y, 0)); if (L) { const k = Math.max(Math.abs(X - L[0]), Math.abs(Y - L[1]), 1); for (let q = 0; q < k; q++) { const x = L[0] + (X - L[0]) * q / k + w, y = L[1] + (Y - L[1]) * q / k; P2.dot(x, y, d + 16, (i - t * 26) % 5 < -2.6 ? B : A, .92 - p * .15); if (p > .25) P2.dot(x + 1, y, d + 15, C, .5); } } L = [X, Y]; }
    if (!F.auf || g > .97) { const r = v * te / 45.25, x = bx + c * r, y = by + s * r, [X, Y, d] = P2.scr(x, y, Weg.z(z.x, z.y, 0)); for (let j = -3; j <= 3; j++) for (let i = -8; i <= 8; i++) if (i * i / 64 + j * j / 9 < 1) P2.dot(X + i, Y + j, d + j * 3 + 6, 0x1a120c, .16 * g); for (let q = 0; q < 9; q++) { const p = (t * 2.3 + q * .37) % 1, a = q * 2.4 + Math.floor(t * 2.3 + q * .37) * 1.9; P2.dot(X + cos(a) * p * 9, Y + sin(a) * p * 4 - sin(p * Math.PI) * (4 + q % 3 * 2), d + 24, q & 1 ? A : B, .9 * (1 - p)); } }
  };
  /* Klinge misst: vom Auge spannt sich ein kaum sichtbarer Fächer zu einer hellen Linie, die langsam über die Rinde fährt und kurz nachglüht */
  const STRAHL = (T, P2, z, wo) => {
    const k = z.kurs, u = (z.tw % 4.4 - .9) / 3.2; if (u < 0 || u > 1) return; const an = klemm(u * 9) * klemm((1 - u) * 9), fl = .86 + .14 * sin(P2.zeit * 31), hoch = 118 - 104 * weich(u), x = z.x + cos(k) * 2.5, y = z.y + sin(k) * 2.5, A = wo(14, 0, 9), B = P2.scr(x, y, hoch), q = Math.SQRT1_2, sx = -sin(k), sy = cos(k), ux = (sx - sy) * q, uy = (sx + sy) * q / 2, nx = cos(k), w = 17, l = [];
    for (let i = -w; i <= w; i++) { const b = 7 * Math.sqrt(1 - (i / w) ** 2), X = B[0] + ux * i - (cos(k) - sin(k)) * q * b, Y = B[1] + uy * i - (cos(k) + sin(k)) * q / 2 * b; l.push([X, Y]); const e = 1 - Math.abs(i / w) ** 4; P2.add(X, Y, 0xff5a40, an * fl * e); P2.add(X, Y + 1, 0xff2a20, an * .4 * e); for (let j = 1; j < 9; j++) P2.add(X, Y - j, 0xff3020, an * .3 * (1 - j / 9) * e); }
    for (let n = 0; n <= 8; n++) { const E = l[Math.round(n / 8 * (l.length - 1))], rand = n === 0 || n === 8, m = 40; for (let i = 0; i < m; i++) { const p = i / m; if (!rand && (i + n * 3) % 4) continue; P2.add(A[0] + (E[0] - A[0]) * p, A[1] + (E[1] - A[1]) * p, 0xff3828, an * (rand ? .34 : .12) * (.5 + .5 * p), A[2] + (B[2] - A[2]) * p + 30); } } P2.glow(B[0], B[1], 12, 0xff3020, .28 * an);
  };
  // Wer mit Viktor redet, wird zwischendurch selbst vermessen: ein dünner Ring aus Licht vom Scheitel bis zu den Schuhen
  const MUSTERN = (T, P2, z, wo) => {
    const p = z.opfer, u = z.tw % 21 / 2.6, h = (p.klein ? 58 : 80) * (1 - weich(u)), an = klemm(u * 7) * klemm((1 - u) * 7), [X, Y, d] = P2.scr(p.x, p.y, p.z + h), A = wo(14, 0, 9); for (let i = -17; i <= 17; i++) { const y = Y + 5 * Math.sqrt(1 - (i / 17.5) ** 2); for (let j = 0; j < 5; j++) { const e = P2.tiefe(X + i, y - j); if (Math.abs(e - d) < 26) P2.add(X + i, y - j, 0xff4030, an * (j ? .34 - j * .07 : .85)); } }
    for (const s of [-15, 15]) for (let i = 0; i < 36; i++) if (i % 3) P2.add(A[0] + (X + s - A[0]) * i / 36, A[1] + (Y + 3 - A[1]) * i / 36, 0xff3828, .2 * an);
  };
  const KIND = /^(lotte|juri|finn|kind\d*)$/;
  tu('t_spur', 'läuft hinterher', (t, o, f, s, d) => {
    const id = f.id, T = s.t0 + t, r = id === 'rad' ? Spur.radBei(d, T) : Spur.bei(id, d, T); if (r.versteckt) return { versteckt: 1, dx: (r.x || 0) - s.ort.x, dy: (r.y || 0) - s.ort.y };
    const b = { dx: r.x - s.ort.x, dy: r.y - s.ort.y, dz: r.z - s.ort.zz, l: r.l | 0, kurs: r.kurs, strecke: r.strecke, versteckt: 0, dir: ((Math.round(r.kurs / (Math.PI / 2)) % 4) + 4) % 4 };
    if (id === 'rad') { b.faehrt = r.faehrt; b.leer = r.leer; } else if (id === 'krume') { const m = Spur.KM[r.m]; b.q = r.g ? { pose: r.g > 1 ? 'rennt' : 'geht', maulauf: r.g > 1 ? 1 : 0 } : Spur.KQ[m]; b.ph = r.g ? r.strecke / (r.g > 1 ? .7 : .36) * 8 : m === 'schlaeft' ? T * 1.5 : T * 6; if (!r.g && /sitzt|liegt|schlaeft|bettelt/.test(m)) { const S = Spur.spur(id, d), i = Math.floor(T / .2), n = q => S.g[Math.max(0, i + q)] || S.m[Math.max(0, i + q)] !== r.m; if (n(-1) || n(2)) b.q = { pose: 'halb', wedel: 1 }; } }
    else {
      // Schweben: überlagerte kleine Schwingungen, die nie gleich ausfallen; bei Wind mehr. Klinges Drohne steht dagegen wie angenagelt und korrigiert nur
      const F = r.flug, ruhig = F.tempo * (F.tempo > .9 ? 1 : .4), wind = 1 + (Licht.T.w.wind || 0) * 1.6, z = r.wer && Buch.figuren[r.wer] ? Buch.zeileVon(r.wer, d, T) : null; b.flug = F; b.tw = T;
      if (id === 'moos') {
        const m = Spur.MM[r.m], S = Spur.spur(id, d).m, i5 = Math.floor(T / .2), froh = m === 'froh' ? 1 : 0, fe = T / .2 - i5, fr = q => S[klemm(i5 + q, 0, S.length - 1)] === 3 ? 1 : 0, hopst = weich(klemm((fr(-2) * (1 - fe) + fr(-1) + fr(0) + fr(1) + fr(2) + fr(3) * fe) / 5)); b.dz += ruhig * wind * (1.5 * sin(T * 1.9) + .8 * sin(T * 3.1 + 1) + .4 * sin(T * 5.7)) + hopst * ruhig * 1.7 * (1 - cos(T * 8.4)); b.dx += ruhig * wind * (.022 * sin(T * 1.3) + .012 * sin(T * 2.9 + 2)); b.dy += ruhig * wind * (.022 * cos(T * 1.1) + .012 * sin(T * 3.7));
        F.roll += ruhig * wind * (.05 * sin(T * 1.6 + 1) + .03 * sin(T * 2.7)) + hopst * .16 * sin(T * 4.2); F.nick += F.kopf * ruhig + ruhig * .03 * sin(T * 2.2); if (z) { const u = klemm((T - z.t0) / .45) * klemm((z.t1 - T) / .3), h = hash(Math.floor(z.t0 * 7), 3); F.roll += (h < .4 ? .27 : h < .8 ? -.27 : 0) * weich(u) * ruhig; F.nick -= .16 * sin(klemm((T - z.t0) / .5) * Math.PI) * ruhig; } b.kurs += .3 * ruhig * (1 - klemm(Math.hypot(F.vx, F.vy))) * sin(T * .7) * sin(T * .31);
        const g = Math.round(F.guss * 3); b.q = m === 'schlaeft' && F.tempo < .5 ? { auge: 2 } : { g, froh, auge: froh && (T % 3) > 2.2 ? 1 : 0, b: Math.abs(F.dk) > .05 ? Math.sign(F.dk) : 0 }; if (F.guss > .7) b.effekt = GUSS; }
      else { const m = Spur.DM[r.m], j = T * 1.3, q = Math.floor(j), e = weich(klemm((j - q) * 6)), zuck = (n, s) => hash(q - 1, n) * (1 - e) + hash(q, n) * e - .5; b.dz += ruhig * (.7 * sin(T * 2.3) + zuck(1) * 1.6); b.dx += ruhig * zuck(2) * .035; b.dy += ruhig * zuck(3) * .035; F.roll += ruhig * zuck(4) * .09; b.q = m === 'aus' && F.tempo < .5 ? { aus: 1 } : {}; b.kurs = m === 'scannt' ? b.kurs : b.kurs + zuck(5) * .2 * ruhig;
        if (m === 'scannt' && !r.g) b.effekt = STRAHL; else if (m === 'schwebt' && T % 21 < 2.6 && !r.g) { const T0 = T - T % 21; let v = null; for (let u = 0; u < 2.6 && !v; u += .6) v = Buch.zeileVon('viktor', d, T0 + u); const n = v && v.alle.find(w => w !== 'viktor' && Buch.figuren[w] && Buch.figuren[w].art === 'mensch'), p = n && Spur.roh(n, d, T, 1); if (p && !p.versteckt && !p.geht) { b.opfer = { x: p.x, y: p.y, z: p.z, klein: KIND.test(n) }; b.effekt = MUSTERN; } } }
    } return b;
  });
  // Was die Begleiter gerade tun, in Worten
  const name = id => { const n = Buch.figuren[id] && Buch.figuren[id].name, t = String((typeof n === 'function' ? n(Uhr.tag, Buch.uhr(Uhr.t)) : n) || id).split(' '); return /^(Frau|Herr|Dr\.)$/.test(t[0]) ? t.pop() : t[0]; }, worte = { krume: () => { const r = Spur.bei('krume', Uhr.tag, Uhr.t), n = r.wer ? name(r.wer) : 'allen'; return r.g ? `läuft ${n} hinterher` : { steht: 'wartet', sitzt: `sitzt neben ${n}`, liegt: `liegt neben ${n}`, schnuppert: 'schnuppert', wedelt: `wedelt ${n} an`, bettelt: 'hat seit Jahren nichts gegessen', schlaeft: 'schläft, passt aber auf', spielt: 'will spielen' }[Spur.KM[r.m]]; }, moos: () => { const r = Spur.bei('moos', Uhr.tag, Uhr.t), m = Spur.MM[r.m]; return m === 'schlaeft' ? 'schläft auf Brunos Rücken' : m === 'giesst' ? 'gießt' : m === 'schaut' ? 'schaut nur' : r.wer && Buch.figuren[r.wer] ? `schwebt neugierig um ${name(r.wer)} herum` : 'schwebt umher'; }, drohne: () => { const m = Spur.DM[Spur.bei('drohne', Uhr.tag, Uhr.t).m]; return m === 'aus' ? Uhr.tag === 3 ? 'wartet am Eingang, bis Viktor fertig gedacht hat' : 'ist abgeschaltet' : m === 'scannt' ? 'tastet den Baum ab' : 'hängt über Viktor'; }, rad: () => Spur.radBei(Uhr.tag, Uhr.t).faehrt ? 'fährt mit Jonte' : 'steht auf seinem Ständer' };
  for (const id in worte) Buch.plan(id, 'alle', [['5:00', [0, 0], 't_spur', { text: worte[id] }]]);

  // Namen aus dem Bauplan: nur was tun.js nicht schon hat; was es dort gibt, wird für Tiere weitergereicht
  for (const [n, z] of Object.entries({ laedt: 't_laedt', stillsteht: 't_starr', schwebt: 't_steht', scannt: 't_steht', sprueht: 't_steht', jagt: 't_lauert', taucht: 't_schwimmt', schwimmt: 't_schwimmt', tollt: 't_tollt', huepft: 't_huepft', klaut: 't_klaut', spaeht: 't_spaeht', putzt: 't_putzt', ruft: 't_ruft', frisst: 't_frisst', sitzt: 't_sitzt', schlaeft: 't_schlaeft', stapelt: 't_stapelt' })) { const alt = Buch.tun[n], neu = Buch.tun[z]; if (alt) Buch.tun[n] = Object.assign({}, alt, { fn: (t, o, f, s, d) => (f.art === 'mensch' ? alt : neu).fn(t, o, f, s, d) }); else tu(n, neu.text, neu.fn); }

  /* ---------- Eigene Plätze ---------- */
  const ort = (n, x, y, dir = 0, o) => Orte.ort('t.' + n, x, y, dir, o), am = (n, dx, dy, o) => { const p = P[n]; return [p.x + dx, p.y + dy]; };
  ort('eiche', ...am('luft.stamm', .12, .12), 1); ort('buche', ...am('luft.stamm2', .12, .12), 1); ort('dach', P['luft.first'].x, P['luft.first'].y, 0, { z: P['luft.first'].z });
  ort('wache', 31.6, 17.2, 1); ort('ast', 26.6, 15.2, 0); ort('bruecke', 29.2, 19.8, 1, { z: 170 }); ort('haus', 47.6, 21.1, 1); ort('haus2', 48.4, 21.5, 1); ort('haus3', 48.0, 21.0, 1); ort('watt', 43.6, 20.0, 0); ort('watt2', 49.6, 25.4, 3); ort('steg', 44.2, 24.4, 0); ort('see', 49.35, 22.95, 1);
  ort('mulde', 29.8, 45.0, 0); ort('nacht', 43.4, 38.4, 3); ort('nacht2', 45.2, 39.4, 2); ort('weit', 56.4, 59.4, 3, { versteckt: 1 }); ort('fest', 41.6, 31.2, 2); ort('wiese', 24.6, 18.4, 0); ort('ruecken', 26.86, 15.2, 1, { z: 62 });
  const heim = 't.eiche';

  /* ---------- Pläne ---------- */
  // Flieger: 'an 11:20' heißt, dass der Vogel um 11:20 dort landet; losfliegen muss er entsprechend früher
  const flieger = (id, d, l) => { const v = Buch.figuren[id].tempo; let p = null; Buch.plan(id, d, l.map(([z, o, t, op]) => { const q = o ? Array.isArray(o) ? { x: o[0], y: o[1], z: 0 } : P[o] : p; let m; if (/^an /.test(z)) m = Buch.min(z.slice(3)) - (Math.hypot(q.x - p.x, q.y - p.y) + Math.abs((q.z || 0) - (p.z || 0)) / 60) / v * 1140 / 900; else m = Buch.min(z); p = q; return [m, o, t, op]; })); }, plan = Buch.plan;
  /* Frau Glitz. raub: [Uhrzeit, Fundort, Beute]; davor späht sie zweimal aus, danach geht es über den Ast in die Höhle */
  const raub = (z, fund, beute, spaeh) => { const m = Buch.min(z), op = { q: { beute } }; return [['an ' + Buch.uhrzeit(sek(m - 26)), spaeh, 't_spaeht', { text: 'hat etwas gesehen' }], ['an ' + Buch.uhrzeit(sek(m - 3.2)), fund, 't_klaut', { beute, text: 'schaut sich um und greift zu' }], [m, 'luft.eiche', 't_steht', op], [m + 7.5, 'luft.hoehle', 't_hortet', { beute, q: undefined, text: 'stopft etwas Glänzendes in die Höhle' }]]; };
  const morgens = [['5:00', 'luft.eiche', 't_vogelschlaf'], ['5:34', null, 't_ruft', { text: 'weckt den Wald' }], ['5:58', 'luft.station', 't_putzt', { text: 'putzt sich über der Wetterstation' }]], abends = (z = '20:50') => [['20:05', 'luft.hoehle', 't_ordnet', { text: 'ordnet ihre Sammlung nach Glanz' }], [z, 'luft.eiche', 't_putzt'], ['21:30', null, 't_vogelschlaf']];
  flieger('glitz', 0, [...morgens.slice(0, 2), ['5:52', 'luft.first', 't_spaeht', { text: 'beobachtet die Bank vor der Hütte' }], ...raub('6:50', 'fund.1', 'ohrstueck', [23.6, 26.4, 1]).slice(0), ['7:20', 'luft.station', 't_ruft', { text: 'lacht über Bernd' }], ['8:10', [27.2, 21.6, 1], 't_huepft', { text: 'sucht Krümel' }], ['9:40', 'luft.buche', 't_putzt'], ['10:30', [28.0, 7.0, 0], 't_huepft', { text: 'hüpft unter dem Hochsitz herum, wo Kiki sie nicht sehen kann' }], ['11:50', 'luft.hoehle', 't_ordnet', { text: 'hört ihrer Beute beim Reden zu' }], ['13:00', [29.6, 25.6, 2], 't_huepft', { text: 'inspiziert das Mittagessen' }], ['14:20', 'luft.first', 't_putzt'], ['15:30', [36.4, 27.0, 1], 't_huepft', { text: 'prüft Schrauben, findet sie matt' }], ['17:10', 'luft.eiche', 't_ruft', { text: 'beschimpft eine schwarze Drohne' }], ['18:50', [36.0, 33.0, 2], 't_huepft', { text: 'wartet, dass jemand eine Gabel fallen lässt' }], ...abends()]);
  flieger('glitz', 1, [...morgens, ['6:40', [23.8, 27.0, 2], 't_huepft', { text: 'schaut, ob die Bank noch etwas hergibt' }], ['8:20', 'luft.eiche', 't_putzt'], ['9:20', [29.8, 6.4, 2], 't_huepft', { text: 'zeigt sich Kiki von der guten Seite' }], ['10:20', 'luft.buche', 't_spaeht', { text: 'schaut einem silbernen Koffer beim Aufgehen zu' }], ...raub('11:20', 'fund.2', 'bohrspitze', [29.4, 20.6, 0]), ['11:55', null, 't_ordnet', { text: 'bohrt Löcher in die Luft' }], ['12:50', 'luft.first', 't_putzt'], ['14:00', [38.2, 26.4, 1], 't_huepft', { text: 'prüft Nägel' }], ['15:30', 'luft.eiche', 't_ruft', { text: 'singt bei der Probe mit, ungefragt' }], ['16:50', [28.4, 21.4, 1], 't_huepft', { text: 'läuft vor Bruno auf und ab, weil er nichts tut' }], ['18:20', 'luft.station', 't_spaeht'], ...abends()]);
  flieger('glitz', 2, [...morgens, ['7:10', 'luft.eiche', 't_steht', { text: 'sieht vor lauter Nebel nichts Glänzendes' }], ['9:10', 'luft.first', 't_spaeht', { text: 'zählt eine Schulklasse' }], ...raub('10:35', 'fund.3', 'schluessel', [29.8, 25.8, 2]), ['11:10', [28.2, 6.8, 0], 't_huepft', { text: 'hüpft unter dem Hochsitz' }], ['12:00', 'luft.buche', 't_putzt'], ['13:10', [28.6, 26.2, 2], 't_huepft', { text: 'räumt hinter der Schulklasse auf' }], ['14:40', 'luft.hoehle', 't_ordnet', { text: 'sucht das Schloss zum Schlüssel' }], ['15:40', [21.8, 16.6, 3], 't_huepft', { text: 'läuft durch Mehl und findet das unter ihrer Würde' }], ['17:10', 'luft.eiche', 't_putzt'], ['18:05', 'luft.buche', 't_spaeht', { text: 'schaut sich Fuchswelpen an, nichts davon glänzt' }], ['19:20', 'luft.station', 't_ruft'], ...abends()]);
  flieger('glitz', 3, [...morgens, ['6:50', [23.2, 21.8, 1], 't_huepft'], ['8:30', 'luft.eiche', 't_ruft', { text: 'meldet eine Frau mit Seil' }], ['10:10', [29.6, 5.2, 2], 't_huepft', { text: 'legt Kiki eine Feder hin, zum Nachdenken' }], ['11:30', 'luft.buche', 't_putzt'], ['12:40', 'luft.station', 't_spaeht', { text: 'verfolgt ein rundes Glas mit Goldrand' }], ...raub('14:10', 'fund.4', 'lupe', [33.6, 19.4, 3]), ['14:50', null, 't_ordnet', { text: 'schaut sich ein Auge sehr groß an' }], ['15:50', 'luft.first', 't_putzt'], ['17:00', [28.0, 21.2, 0], 't_huepft', { text: 'hört beim Gutachten nur das Wort hohl' }], ['18:30', [36.4, 32.6, 2], 't_huepft', { text: 'sucht Krümel am Feuer' }], ...abends()]);
  flieger('glitz', 4, [...morgens, ['7:00', 'luft.first', 't_putzt'], ['8:10', [28.8, 25.8, 1], 't_huepft', { text: 'kontrolliert die Tafeln' }], ['9:50', [28.0, 6.2, 1], 't_huepft', { text: 'geht Kiki aus dem Weg, aber langsam' }], ['11:20', 'luft.buche', 't_spaeht'], ['12:50', 'luft.hoehle', 't_ordnet'], ['14:00', 'luft.first', 't_spaeht', { text: 'schaut zu, wie Lichterketten aufgehängt werden, und bebt' }], ...raub('16:20', 'fund.5', 'gloeckchen', [29.4, 24.2, 2]), ['16:50', null, 't_ordnet', { text: 'läutet leise' }], ['17:06', 'luft.eiche', 't_ruft', { text: 'redet bei der Versammlung dazwischen' }], ['18:20', 'luft.eiche', 't_putzt'], ['19:10', 'luft.first', 't_spaeht', { text: 'sieht dreihundert kleine Lichter und muss sich setzen' }], ...abends()]);
  flieger('glitz', 5, [...morgens, ['6:50', [38.0, 27.4, 2], 't_huepft', { text: 'sucht nach dem Funkeln von gestern' }], ['8:30', 'luft.buche', 't_putzt', { text: 'putzt sich in der Buche, zum letzten Mal' }], ['10:20', [29.6, 6.4, 2], 't_huepft', { text: 'hüpft unter dem Hochsitz' }], ['11:40', 'luft.first', 't_spaeht', { text: 'hört etwas in A' }], ...raub('13:15', 'fund.6', 'stimmgabel', [35.6, 26.6, 3]), ['13:50', null, 't_ordnet', { text: 'schlägt die Gabel an und horcht' }], ['15:00', 'luft.eiche', 't_ruft', { text: 'gibt den Ton an' }], ['16:30', [28.6, 25.8, 1], 't_huepft', { text: 'läuft zwischen lauter eiligen Beinen herum' }], ['18:05', 'luft.hoehle', 't_steht', { text: 'schaut aus der Höhle und traut dem Himmel nicht' }], ['19:20', null, 't_beleidigt', { text: 'sitzt den Sturm auf ihrem Schatz aus' }], ['20:51', 'luft.eiche', 't_ruft', { eilig: 1, text: 'schimpft: Ihr Haus hat plötzlich eine Tür' }], ['21:40', null, 't_vogelschlaf']]);
  flieger('glitz', 6, [['5:00', 'luft.eiche', 't_vogelschlaf'], ['5:34', null, 't_ruft', { text: 'weckt den Wald, der ist noch müde' }], ['6:10', 'luft.hoehle', 't_ordnet', { text: 'prüft, ob nach dem Sturm noch alles da ist' }], ['7:40', [29.2, 5.8, 2], 't_huepft'], ['9:00', 'luft.station', 't_spaeht', { text: 'sieht Leute vor ihrer Haustür stehen' }], ['10:20', 'luft.eiche', 't_ruft', { text: 'verfolgt die Räumung ihrer Wohnung unter Protest' }], ['an 11:14', [29.4, 24.4, 2], 't_huepft', { text: 'läuft um eine Tafel voller Beweismittel' }], ['an 11:36:40'.slice(0, 8), 'fund.7', 't_klaut', { beute: 'kuli', text: 'will wenigstens einen Kugelschreiber' }], ['11:40', 't.bruecke', 't_verliert', { beute: 'kuli', q: { beute: 'kuli' } }], ['11:43', 'luft.first', 't_beleidigt'], ['14:00', null, 't_putzt', { text: 'putzt sich, damit alle sehen, dass es ihr nichts ausmacht' }], ['15:10', 'luft.eiche', 't_spaeht', { text: 'hört zu, wie ihr Baum gerettet wird' }], ['16:40', [36.0, 33.2, 2], 't_huepft', { text: 'bekommt Kuchen, unauffällig' }], ['18:30', [28.8, 26.0, 2], 't_huepft', { text: 'sieht einen Löffel. Lässt ihn liegen. Vorerst' }], ['20:00', 'luft.first', 't_spaeht', { text: 'schaut auf dreihundert Lichter' }], ['21:20', 'luft.eiche', 't_vogelschlaf']]);

  /* Bruno */
  const S0 = ['5:00', 'bruno.station', 't_laedt', { text: 'lädt und träumt in Grün' }], HM = [18.2, 40.2, 0], ST = [16.0, 41.2, 2], nachts = z => [z, 'bruno.station', 't_laedt', { text: 'lädt für morgen' }], mit = { q: { arm: 'traegt', log: 1 } };
  plan('bruno', 0, [S0, ['6:20', null, 't_winkt', { text: 'winkt Jorin, wie jeden Morgen' }], ['6:50', ST, 't_stapelt'], ['8:50', [38.6, 27.0, 3], 't_traegt', { ...mit, wegText: 'bringt den ersten Stamm für die Bühne' }], ['9:50', null, 't_hebt', { text: 'hält einen Balken für Gesa' }], ['11:30', HM, 't_schaut', { text: 'schaut Jorin beim Sägen zu' }], ['12:20', 'bruno.station', 't_laedt', { text: 'macht Mittag, also Strom' }], ['13:30', ST, 't_stapelt', { ...mit, q: undefined, text: 'stapelt Stämme, die dicken nach unten' }], ['16:05', [20.6, 38.8, 0], 't_ruht', { text: 'hat fertig gestapelt und macht Platz' }], ['18:10', [30.0, 27.0, 0], 't_schaut', { text: 'zählt die Stämme um das Feuer. Acht. Gut' }], ['20:10', [35.0, 34.4, 3], 't_freut', { text: 'steht am Feuer, im sicheren Abstand' }], nachts('21:40')]);
  plan('bruno', 1, [S0, ['6:20', null, 't_winkt', { text: 'winkt Jorin, wie jeden Morgen' }], ['6:50', ST, 't_stapelt'], ['9:10', HM, 't_ruht', { text: 'steht am Holzplatz und liest eine alte Regel' }], ['10:20', 't.wache', 't_starr', { eilig: 1, starr: 1, dir: 1, wegText: 'geht zur Eiche, ohne Auftrag' }], ['18:05', 'bruno.station', 't_ruht', { tempo: .75, text: 'steht da wie immer. Fast wie immer' }], ['19:20', null, 't_winkt', { text: 'winkt der alten Eiche' }], ['20:00', null, 't_laedt', { text: 'lädt nach einem langen Tag' }]]);
  plan('bruno', 2, [S0, ['7:20', null, 't_schaut', { text: 'wartet, bis er im Nebel seine Füße sieht' }], ['8:30', [38.8, 27.0, 3], 't_hebt', { ...mit, wegText: 'bringt Bretter für den Bühnenboden', text: 'hält Bodenbretter für Gesa' }], ['10:16', [17.0, 41.0, 2], 't_stapelt', { text: 'stapelt besonders langsam, weil Kinder zuschauen' }], ['11:32', null, 't_winkt', { text: 'winkt einer Schulklasse, einzeln' }], ['12:20', 'bruno.station', 't_laedt', { text: 'macht Mittag, also Strom' }], ['13:40', ST, 't_stapelt'], ['15:40', [24.2, 20.0, 3], 't_schaut', { ...mit, text: 'hat Mehl an den Füßen und weiß nicht, warum' }], ['17:15', [39.8, 12.0, 3], 't_schaut', { text: 'schaut sich drei sehr kleine Füchse an' }], ['19:20', [20.6, 38.8, 0], 't_ruht'], nachts('21:20')]);
  plan('bruno', 3, [S0, ['6:20', null, 't_winkt', { text: 'winkt Jorin, wie jeden Morgen' }], ['6:50', ST, 't_stapelt'], ['8:40', [38.8, 27.0, 3], 't_hebt', { ...mit, text: 'hält die Rückwand der Bühne, bis Tarek fertig gemessen hat' }], ['11:20', HM, 't_schaut'], ['12:20', 'bruno.station', 't_laedt', { text: 'macht Mittag, also Strom' }], ['13:50', [28.0, 21.4, 3], 't_schaut', { text: 'bewacht ein Gutachten' }], ['17:30', null, 't_freut', { text: 'hat gehört, dass die Alte steht' }], ['18:30', [20.6, 38.8, 0], 't_ruht'], ['20:20', 'garten.2', 't_schaut', { text: 'zählt Kürbisse' }], nachts('21:50')]);
  plan('bruno', 4, [S0, ['6:20', null, 't_winkt', { text: 'winkt Jorin, wie jeden Morgen' }], ['6:50', ST, 't_stapelt'], ['8:40', [38.8, 27.0, 3], 't_hebt', { ...mit, text: 'hält das Bühnendach' }], ['12:20', 'bruno.station', 't_laedt', { text: 'macht Mittag, also Strom' }], ['13:50', [30.4, 26.6, 3], 't_hebt', { text: 'ist heute Leiter und Laternenmast' }], ['16:10', [23.4, 21.2, 0], 't_schaut', { text: 'hört der Versammlung zu. Darf nicht abstimmen' }], ['18:20', [19.8, 38.8, 0], 't_ruht', { text: 'steht neben Jorins leerem Sägebock' }], nachts('21:40')]);
  plan('bruno', 5, [S0, ['6:20', null, 't_winkt', { text: 'winkt Jorin, wie jeden Morgen' }], ['6:50', ST, 't_stapelt'], ['9:00', [38.8, 27.0, 3], 't_hebt', { ...mit, text: 'hält fest, was der Wind haben will' }], ['12:20', 'bruno.station', 't_laedt', { text: 'lädt voll. Er hat den Wetterbericht gehört' }], ['14:00', [30.4, 26.6, 3], 't_hebt', { text: 'hält Wimpelketten' }], ['16:20', [22.8, 36.0, 0], 't_stapelt', { ...mit, text: 'beschwert alles, was fliegen könnte' }], ['18:20', 't.ast', 't_ruht', { wegText: 'geht zur Eiche', text: 'stellt sich zur Eiche' }], ['19:12', null, 't_haelt', { text: 'hält im Sturm den Ast' }], ['20:52', null, 't_haelt', { text: 'hält weiter, obwohl der Ast schon unten liegt' }], ['22:50', null, 't_haelt', { text: 'hält noch. Nur zur Sicherheit' }]]);
  plan('bruno', 6, [['5:00', 't.ast', 't_haelt', { text: 'hält seit gestern Abend etwas, das nicht mehr da ist' }], ['7:10', null, 't_ruht', { text: 'darf loslassen. Übt es noch' }], ['8:20', 'bruno.station', 't_laedt', { text: 'hat sich den Strom verdient' }], ['10:10', [35.2, 19.0, 2], 't_schaut', { text: 'schaut in seine Eiche hinein' }], ['12:20', [42.4, 9.4, 2], 't_ruht', { text: 'steht bei der alten Buche und wartet, bis es passt' }], ['13:22', [38.3, 6.4, 1], 't_saegt'], ['16:02', [32.6, 34.8, 3], 't_traegt', { ...mit, wegText: 'bringt Buche für das Feuer' }], ['17:20', [37.8, 33.2, 0], 't_kinder', { kinder: 1 }], ['18:10', [30.6, 35.0, 3], 't_kinder', { kinder: 1, wegText: 'trägt Kinder um das Fest' }], ['19:00', [40.6, 32.8, 2], 't_kinder', { kinder: 1, wegText: 'trägt Kinder um das Fest' }], ['19:50', [29.0, 33.4, 0], 't_kinder', { kinder: 1, wegText: 'trägt Kinder, die dritte Runde' }], ['20:40', [37.6, 32.8, 3], 't_kinder', { kinder: 1, wegText: 'letzte Runde, sagt er. Wie vorhin' }], ['21:30', null, 't_freut', { text: 'schaut dem Tanz zu und wippt um drei Millimeter' }], nachts('23:00')]);

  /* Moos: [Uhrzeit, Figur oder Ort, was] */
  MOOSPLAN = [
    [['6:10', 'garten.1', 'giesst'], ['7:20', 'runa'], ['8:32', 'jorin'], ['9:24', 'viktor'], ['10:20', 'tilde'], ['11:10', 'lotte'], ['12:10', 'wer'], ['13:20', 'messknoten', 'schaut'], ['14:10', 'mira'], ['15:20', 'garten.3', 'giesst'], ['16:24', 'jorin'], ['17:24', 'wer'], ['18:30', 'runa', 'froh'], ['20:00', 'ole'], ['21:20', 't.eiche', 'giesst'], ['22:10', '']],
    [['6:10', 'garten.2', 'giesst'], ['7:10', 'bernd'], ['8:00', 'tarek'], ['9:20', 'viktor'], ['10:30', 'bruno'], ['11:40', 'juri'], ['12:40', 'mira'], ['13:40', 'bruno'], ['14:40', 'ole'], ['16:00', 'garten.1', 'giesst'], ['17:10', 'bruno', 'froh'], ['18:10', 'runa'], ['19:10', 'wer'], ['20:40', 't.eiche', 'giesst'], ['21:40', '']],
    [['6:20', 'messknoten', 'schaut'], ['7:20', 'mira'], ['8:30', 'garten.1', 'giesst'], ['9:30', 'nagel'], ['10:30', 'kind3', 'froh'], ['11:30', 'kind5'], ['12:34', 'tilde'], ['13:14', 'runa'], ['14:10', 'wer'], ['15:30', 'garten.3', 'giesst'], ['16:30', 'juri'], ['17:50', 'welpe3'], ['19:06', 'ole'], ['20:30', 't.buche', 'giesst'], ['21:40', '']],
    [['6:00', 'garten.1', 'giesst'], ['7:10', 'bernd'], ['8:20', 'garten.2', 'giesst'], ['9:20', 'ayla'], ['11:00', 'ayla'], ['12:10', 'wer'], ['13:20', 'garten.3', 'giesst'], ['14:10', 'ayla'], ['15:30', 'viktor'], ['16:50', 'ayla', 'froh'], ['18:00', 'wer'], ['19:40', 't.eiche', 'giesst'], ['21:30', '']],
    [['6:10', 'garten.1', 'giesst'], ['7:10', 'bernd'], ['8:20', 'gesa'], ['9:50', 'mira'], ['11:00', 'lotte'], ['12:20', 'hanne'], ['13:40', 'tarek'], ['15:10', 'messknoten', 'schaut'], ['16:40', 'hanne'], ['17:40', 'paul'], ['18:20', 'jorin'], ['19:30', 'wer'], ['21:00', 't.eiche', 'giesst'], ['21:40', '']],
    [['6:10', 'garten.1', 'giesst'], ['7:00', 'bernd'], ['8:40', 'lotte'], ['9:50', 'yusuf'], ['11:00', 'piet'], ['12:00', 'wer'], ['13:30', 'ole'], ['14:50', 'wilma'], ['16:00', 'gesa'], ['17:30', 'bernd'], ['18:40', '']],
    [['6:40', 'jorin'], ['8:00', 't.eiche', 'schaut'], ['9:10', 'runa'], ['10:20', 'ayla', 'froh'], ['11:40', 'viktor'], ['12:40', 'garten.1', 'giesst'], ['13:40', 'gesa'], ['15:00', 'hanne', 'froh'], ['16:20', 'kind3'], ['17:40', 'lotte', 'froh'], ['19:00', 'ole', 'froh'], ['20:30', 'mira', 'froh'], ['21:40', 'juri'], ['23:12', '']],
  ];

  /* Füchse. Draußen sind sie früh, mittags bei den Kindern und abends */
  const R1 = 'bau.vor', W = ['welpe1', 'welpe2', 'welpe3'], raus = (d, zeiten) => W.forEach((id, n) => plan(id, d, [['5:00', 'bau', 't_schlaeft'], ...zeiten.flatMap(([a, b, wo, tun, opt]) => [[Buch.min(a) + n * 3, wo || R1, tun || 't_tollt', Object.assign({ versatz: tun && tun !== 't_tollt' && n ? [n === 1 ? .7 : -.6, n === 1 ? .3 : .5] : undefined }, opt)], ...(b ? [[Buch.min(b) + (2 - n) * 2, 'bau', 't_schlaeft']] : [])])]));
  const brot = { text: 'frisst Honigbrot und schaut unschuldig' };
  raus(0, [['5:50', '7:10'], ['11:06', null, [38.9, 7.5, 1], 't_frisst', brot], ['11:46', '11:56'], ['17:50', '19:00']]); raus(1, [['5:40', '7:00'], ['11:06', null, [38.9, 7.5, 1], 't_frisst', brot], ['11:46', '12:00'], ['18:00', '19:10']]); raus(2, [['6:10', '7:20'], ['12:46', null, [38.9, 7.5, 1], 't_frisst', brot], ['13:16', '13:30'], ['17:46', '19:06', R1, 't_tollt', { text: 'tollt vor zwanzig Zuschauern' }]]);
  raus(3, [['5:40', '7:00'], ['12:34', '13:20'], ['18:10', '19:30']]); raus(4, [['5:40', '7:00'], ['11:20', '12:10'], ['15:30', '16:30'], ['19:30', '20:20']]); raus(5, [['6:00', '7:10'], ['8:30', '9:50'], ['14:10', '15:00']]); raus(6, [['6:30', '8:00'], ['12:10', '13:00'], ['17:20', '18:24'], ['19:00', '23:20', 't.fest', 't_schlaeft', { text: 'schläft am Rand des Festes' }]]);
  const fu = (d, l) => plan('funke', d, [['5:00', 'bau', 't_schlaeft'], ...l, ...(l[l.length - 1][1] === 'bau' ? [] : [['23:30', 'bau', 't_schlaeft']])]);
  fu(0, [['5:06', [40.6, 11.0, 0], 't_lauert', { text: 'jagt Mäuse und hat zwei Zuschauer weniger als sonst' }], ['5:50', [38.6, 5.9, 2], 't_wach', { q: { maul: 0 } }], ['7:14', 'bau', 't_schlaeft'], ['11:14', [38.9, 6.4, 1], 't_wach', { text: 'schaut weg. Honigbrot ist auch Essen' }], ['12:04', 'bau', 't_schlaeft'], ['17:56', [38.6, 5.9, 2], 't_liegt'], ['19:06', 'bau', 't_schlaeft'], ['21:30', [26.6, 21.0, 3], 't_schnuppert', { text: 'sucht unter den Tafeln nach dem Rest vom Tag' }], ['22:40', 'bau', 't_schlaeft', { q: { maul: 'brot' }, wegText: 'bringt etwas nach Hause' }]]);
  fu(1, [['5:06', [24.4, 19.6, 0], 't_schnuppert'], ['5:56', [38.6, 5.9, 2], 't_wach', { q: undefined }], ['7:06', 'bau', 't_schlaeft'], ['11:14', [38.9, 6.4, 1], 't_wach', { text: 'schaut weg. Honigbrot ist auch Essen' }], ['12:06', 'bau', 't_schlaeft'], ['18:06', [38.6, 5.9, 2], 't_liegt'], ['19:16', 'bau', 't_schlaeft'], ['21:40', [33.0, 34.6, 3], 't_schnuppert', { text: 'untersucht das kalte Ende vom Stockbrot' }], ['22:50', 'bau', 't_schlaeft', { q: { maul: 'brot' }, wegText: 'bringt etwas nach Hause' }]]);
  fu(2, [['5:06', [40.6, 11.0, 0], 't_lauert', { text: 'jagt im Nebel, nach Gehör' }], ['6:16', [38.6, 5.9, 2], 't_wach'], ['7:26', 'bau', 't_schlaeft'], ['18:20', [38.7, 5.8, 2], 't_wach', { text: 'zählt: drei Welpen, zwanzig Menschen. Bleibt sitzen' }], ['19:12', 'bau', 't_schlaeft'], ['21:50', [38.2, 9.4, 1], 't_frisst', { text: 'findet ein ganzes Glas Honig, offen hingestellt' }], ['23:00', 'bau', 't_schlaeft']]);
  fu(3, [['5:06', [40.6, 11.0, 0], 't_lauert'], ['5:50', [38.6, 5.9, 2], 't_wach'], ['7:06', 'bau', 't_schlaeft'], ['18:16', [38.6, 5.9, 2], 't_liegt', { text: 'liegt in der letzten Wärme' }], ['19:36', 'bau', 't_schlaeft'], ['22:00', [27.0, 21.6, 3], 't_sitzt', { text: 'sieht jemanden mit einer Laterne an der Eiche stehen' }], ['23:36', 'bau', 't_schlaeft']]);
  fu(4, [['5:06', [24.4, 19.6, 0], 't_schnuppert'], ['5:50', [38.6, 5.9, 2], 't_wach'], ['7:06', 'bau', 't_schlaeft'], ['19:36', [38.6, 5.9, 2], 't_wach', { text: 'hört lange zu, wie es hinten laut ist' }], ['20:26', 'bau', 't_schlaeft'], ['21:50', [28.8, 26.4, 3], 't_schnuppert', { text: 'findet unter zwanzig Stühlen genau eine Wurst' }], ['23:00', 'bau', 't_schlaeft', { q: { maul: 'wurst' }, wegText: 'trägt eine Wurst nach Hause' }]]);
  fu(5, [['5:06', [40.6, 11.0, 0], 't_lauert'], ['6:06', [38.6, 5.9, 2], 't_wach'], ['7:16', 'bau', 't_schlaeft'], ['8:36', [38.7, 5.9, 2], 't_wach', { text: 'bringt den Welpen bei, was Wind bedeutet' }], ['9:56', 'bau', 't_schlaeft'], ['17:40', R1, 't_wach', { text: 'riecht den Regen, bevor er da ist' }], ['18:50', 'bau', 't_schlaeft', { eilig: 1 }]]);
  fu(6, [['5:40', R1, 't_wach', { text: 'schaut nach, was noch steht' }], ['8:06', 'bau', 't_schlaeft'], ['17:26', [38.6, 5.9, 2], 't_liegt'], ['18:30', 'bau', 't_schlaeft'], ['19:06', [42.9, 31.9, 2], 't_liegt', { text: 'liegt am Rand des Festes und tut, als wäre das normal' }], ['21:20', [42.9, 31.9, 2], 't_wach'], ['23:16', 'bau', 't_schlaeft']]);

  /* Kauz */
  const kz = (d, l) => flieger('kauz', d, l), tags = ['6:10', null, 't_doest'];
  for (const d of [1, 2, 3, 4]) kz(d, [['5:00', 'luft.kauz', 't_kauz'], tags, ['20:40', null, 't_kauz', { text: 'wacht auf und dreht erst mal den Kopf' }], [['21:50', '21:30', '22:20', '21:40'][d - 1], ['luft.station', 'luft.buche', 'luft.station', 'luft.first'][d - 1], 't_kauz', { text: 'schaut, wer noch wach ist' }], ['22:50', 'luft.buche', 't_kauz', { text: 'ruft einmal, das genügt' }], ['23:35', 'luft.kauz', 't_kauz']]);
  kz(0, [['5:00', 'luft.hoehle', 't_kauz', { text: 'hat eine Nacht im eigenen Bett geschlafen' }], ['6:14', 'luft.kauz', 't_doest', { text: 'zieht um, weil es klappert' }], ['20:40', null, 't_kauz'], ['21:50', 'luft.first', 't_kauz', { text: 'schaut Jorin durchs Fenster beim Schreiben zu' }], ['23:20', 'luft.kauz', 't_kauz']]);
  kz(5, [['5:00', 'luft.kauz', 't_kauz'], tags, ['18:30', null, 't_kauz', { text: 'ist zu früh wach und weiß, warum' }], ['20:51', 't.ruecken', 't_kauz', { eilig: 1, text: 'sitzt auf Bruno, dem einzigen, der sich nicht bewegt' }]]);
  kz(6, [['5:00', 't.ruecken', 't_kauz', { text: 'sitzt noch auf Bruno' }], ['6:50', 'luft.first', 't_doest', { text: 'döst auf dem First' }], ['11:44', 'luft.kauz', 't_doest', { text: 'hat dem First den Rücken gekehrt, zu viel schlechte Laune' }], ['20:40', null, 't_kauz', { text: 'schaut sich eine leere Höhle an' }], ['22:10', 'luft.station', 't_kauz', { text: 'hört dem Fest zu, von weitem ist es schön' }], ['an 23:30', 'luft.hoehle', 't_kauz', { text: 'sitzt wieder in seiner Höhle' }]]);

  /* Der Reiher, die Enten und Piet */
  const rh = (d, l) => flieger('reiher', d, [['5:00', 't.watt2', 't_angelt', { nie: 1, duck: 1, text: 'schläft im Stehen' }], ...l]), en = (n, d, l) => plan('ente' + n, d, l), NA = [['1', 't.haus'], ['2', 't.haus2'], ['3', 't.haus3']];
  const enten = (d, l) => { for (const [n, h] of NA) en(n, d, [['5:00', h, 't_treibt', { dir: 1 }], ['5:50', 't.see', 't_schwimmt', { direkt: 1 }], ...l(+n), ['21:20', h, 't_treibt', { dir: 1, direkt: 1 }]]); };
  rh(0, [['6:30', null, 't_angelt'], ['9:10', 't.watt', 't_angelt', { text: 'steht im Wasser und lässt sich von Piet nicht stören' }], ['14:30', 't.watt2', 't_angelt'], ['19:30', null, 't_angelt', { nie: 1 }], ['21:30', null, 't_angelt', { nie: 1, duck: 1, text: 'schläft im Stehen' }]]);
  enten(0, n => n === 3 ? [['9:20', 't.see', 't_schwimmt', { um: [45.9, 24.9, .42], direkt: 1, text: 'untersucht Piets Schwimmer' }], ['10:40', 't.see', 't_schwimmt', { direkt: 1 }]] : []);
  rh(1, [['6:30', null, 't_angelt'], ['9:30', 't.watt', 't_angelt', { takt: 40 }], ['13:00', 't.watt2', 't_angelt', { takt: 15, text: 'hat einen guten Tag, sehr zum Ärger von Piet' }], ['16:00', 't.watt', 't_angelt'], ['20:30', 't.watt2', 't_angelt', { nie: 1, duck: 1, text: 'schläft im Stehen' }]]);
  enten(1, n => [['12:30', ['ufer.3', 'ufer.3', 'ufer.3'][n - 1], 't_watschelt', { direkt: 1, versatz: [[0, 0], [.9, .2], [-.6, .3]][n - 1], text: 'geht zu Fuß, aus Gründen' }], ['14:20', 't.see', 't_schwimmt', { direkt: 1 }]]);
  rh(2, [['7:00', null, 't_angelt', { nie: 1, text: 'steht im Nebel. Es könnte auch ein Ast sein' }], ['9:40', 't.watt', 't_angelt', { nie: 1, text: 'hat ein Küken adoptiert, gegen seinen Willen' }], ['13:30', 't.watt2', 't_angelt'], ['19:40', null, 't_angelt', { nie: 1, duck: 1, text: 'schläft im Stehen' }]]);
  enten(2, n => n === 3 ? [['9:50', 't.watt', 't_schwimmt', { um: [44.1, 20.5, .38, 1.1], direkt: 1, text: 'schwimmt um ein Bein, das es für Mama hält' }], ['13:20', 't.see', 't_schwimmt', { direkt: 1 }]] : n === 1 ? [['12:40', 't.watt', 't_schwimmt', { um: [44.9, 21.3, .5, .5], direkt: 1, text: 'holt ihr Kind ab und entschuldigt sich' }], ['13:16', 't.see', 't_schwimmt', { direkt: 1 }]] : []);
  rh(3, [['6:30', null, 't_angelt'], ['9:20', 't.watt', 't_angelt', { nie: 1, text: 'fängt nichts, wie Piet. Es verbindet' }], ['17:30', 't.watt2', 't_angelt', { nie: 1 }], ['21:00', null, 't_angelt', { nie: 1, duck: 1, text: 'schläft im Stehen' }]]);
  enten(3, n => [['11:50', NA[n - 1][1], 't_treibt', { direkt: 1, dir: 1, text: 'macht Siesta im Schatten vom Entenhaus' }], ['16:20', 't.see', 't_schwimmt', { direkt: 1 }]]);
  rh(4, [['6:30', null, 't_angelt'], ['10:00', 't.watt', 't_angelt', { text: 'hat ein Auge auf Piets Barsch' }], ['14:40', 't.watt2', 't_angelt'], ['20:30', null, 't_angelt', { nie: 1, duck: 1, text: 'schläft im Stehen' }]]);
  enten(4, n => [['15:52', 'ufer.1', 't_watschelt', { direkt: 1, versatz: [[0, 0], [.6, .3], [-.3, .6]][n - 1], text: 'sammelt sich zum Landgang' }], [16 * 60 + 26 + (n === 2 ? 0 : n === 1 ? 3 : 6), [31.6, 21.9, 1], 't_watschelt', { versatz: [[0, 0], [.7, -.5], [.2, .8]][n - 1], wegText: 'marschiert zur Versammlung', text: 'nimmt an der Versammlung teil, wegen der Krümel' }], [18 * 60 + 6 + (n === 2 ? 0 : n === 1 ? 3 : 6), 'ufer.1', 't_watschelt', { wegText: 'geht heim, enttäuscht von der Politik' }], ['19:10', 't.see', 't_schwimmt', { direkt: 1 }]]);
  rh(5, [['6:30', null, 't_angelt'], ['9:30', 't.watt', 't_angelt'], ['14:00', 't.watt2', 't_angelt'], ['17:30', null, 't_angelt', { nie: 1, text: 'steht. Auch bei Windstärke neun' }], ['19:30', null, 't_angelt', { nie: 1, duck: 1, text: 'steht im Regen. Nass war er vorher schon' }]]);
  enten(5, n => n === 3 ? [['11:06', 't.see', 't_schwimmt', { um: [46.0, 24.8, .5, .9], direkt: 1, text: 'hat eine gelbe Schwester gefunden' }], ['13:00', 't.see', 't_schwimmt', { direkt: 1 }], ['18:50', 't.haus3', 't_treibt', { dir: 1, direkt: 1, text: 'sitzt den Sturm unter Mama aus' }]] : [['18:50', NA[n - 1][1], 't_treibt', { dir: 1, direkt: 1, text: 'sitzt den Sturm am Entenhaus aus' }]]);
  rh(6, [['6:30', null, 't_angelt'], ['9:20', 't.watt', 't_angelt', { nie: 1, text: 'schaut zu, wie Piet kämpft. Rührt sich nicht. Bebt innerlich' }], ['15:00', 't.watt2', 't_angelt'], ['19:00', null, 't_angelt', { nie: 1, text: 'steht. Heute mit Musik' }], ['22:00', null, 't_angelt', { nie: 1, duck: 1, text: 'schläft im Stehen' }]]);
  enten(6, n => [['17:10', 'ufer.2', 't_watschelt', { direkt: 1, versatz: [[0, 0], [.6, .3], [-.3, .6]][n - 1] }], [17 * 60 + 50 + (n === 2 ? 0 : n === 1 ? 3 : 6), [41.0, 27.2, 1], 't_watschelt', { versatz: [[0, 0], [.8, -.3], [.1, .8]][n - 1], text: 'ist eingeladen, sagt sie' }], [19 * 60 + 50 + (n === 2 ? 0 : n === 1 ? 3 : 6), 'ufer.2', 't_watschelt', { wegText: 'geht heim, satt' }], ['20:30', 't.see', 't_schwimmt', { direkt: 1 }]]);

  /* Rehe, Dachs, Hase, Eichhörnchen */
  for (const [id, o, v] of [['reh1', 't.nacht', 0], ['reh2', 't.nacht2', 4]]) {
    const ab = (z = 6 * 60 + 40) => [z + v, 't.weit', 't_steht'], her = (z = 20 * 60 + 50) => [z + v, o, 't_aest']; plan(id, 'alle', [['5:00', o, 't_aest'], ab(), her()]);
    plan(id, 3, [['5:00', o, 't_aest'], ['5:16', v ? [26.9, 18.9, 2] : 't.wiese', 't_aest', { text: 'steht mitten auf der Lichtung' }], ab(6 * 60 + 16), her(20 * 60 + 50)]);
    plan(id, 5, [['5:00', o, 't_aest'], ab()]); plan(id, 6, [['5:00', 't.weit', 't_steht'], ['5:20', v ? [26.9, 18.9, 2] : 't.wiese', 't_aest', { text: 'steht auf der Lichtung und staunt über den Himmel, wo die Buche war' }], ab(6 * 60 + 44), her(21 * 60 + 40)]);
  }
  const da = (d, l) => plan('dachs', d, [['5:00', 'rand.hinten', 't_schnuppert'], ...l, ['23:06', 'rand.hinten', 't_schnuppert']]);
  da(0, [['21:50', [19.6, 17.4, 0], 't_schnuppert']]); da(1, [['5:04', [19.4, 16.4, 0], 't_schnuppert'], ['5:50', 'rand.hinten', 't_schnuppert'], ['21:10', [20.9, 17.6, 3], 't_steht', { text: 'schaut den Honig an. Nur anschauen' }], ['22:30', [22.6, 19.0, 1], 't_schnuppert']]); da(2, [['5:04', [20.9, 17.6, 3], 't_steht', { text: 'steht vor dem Honigregal, was später gegen ihn verwendet wird' }], ['5:46', 'rand.hinten', 't_schnuppert'], ['21:16', [20.7, 17.4, 3], 't_steht', { text: 'liest das Mehl' }], ['22:40', [23.4, 20.0, 1], 't_schnuppert']]);
  da(3, [['22:00', [24.0, 21.4, 1], 't_schnuppert']]); da(4, [['21:50', [27.0, 21.8, 1], 't_schnuppert', { text: 'findet nach der Versammlung mehr Brot als Einigkeit' }]]); da(5, [['5:04', [19.4, 16.4, 0], 't_schnuppert'], ['5:50', 'rand.hinten', 't_schnuppert']]); da(6, [['22:20', [22.2, 18.6, 0], 't_schnuppert', { text: 'umgeht das Fest weiträumig' }]]);
  const H0 = ['5:00', 't.mulde', 't_duckt'], H9 = ['22:40', 't.mulde', 't_duckt'], HW = [[27.0, 39.6, 0], [36.4, 38.6, 0], [31.4, 38.0, 0], [38.6, 36.4, 1], [26.4, 42.0, 0], [35.4, 40.2, 0], [30.6, 38.6, 0]];
  HW.forEach((o, d) => plan('hase', d, d === 5 ? [H0, ['5:30', o, 't_hase'], ['8:00', 't.mulde', 't_duckt'], ['14:20', o, 't_hase', { text: 'frisst auf Vorrat' }], ['18:40', 't.mulde', 't_duckt', { eilig: 1, text: 'macht sich flach' }]] : [H0, ['5:30', o, 't_hase'], ['7:40', 't.mulde', 't_duckt'], ['12:10', HW[(d + 2) % 7], 't_hase'], ['13:30', 't.mulde', 't_duckt', { eilig: 1, text: 'war nie weg' }], ['18:50', HW[(d + 4) % 7], 't_hase'], H9]));
  const EH = [[33.6, 20.6, 0], [28.6, 20.6, 1], [36.0, 13.4, 0]], auf = (z, o, h, text) => [z, o, 't_klettert', { h, text }], eb = (d, l) => plan('eich', d, [['5:00', heim, 't_klettert', { versteckt: 1 }], ['5:59', heim, 't_klettert', { runter: 1, text: 'kommt aus der Krone herunter' }], ['6:06', heim, 't_nuss', { r: .7 }], ...l, ['20:20', heim, 't_klettert', { h: 110, fort: 1 }], ['20:50', heim, 't_klettert', { versteckt: 1 }]]);
  for (const d of [0, 1, 2, 3, 4, 5]) eb(d, [auf('6:50', heim, 96), ['8:10', EH[d % 3], 't_nuss'], ['9:40', EH[(d + 1) % 3], 't_vergraebt'], ['10:50', 't.buche', 't_nuss', { r: .8 }], auf('11:40', 't.buche', 110, 'sucht in der Buche nach dem Vorrat vom letzten Herbst'), ['13:10', EH[(d + 2) % 3], 't_vergraebt', { text: 'vergräbt eine Eichel. Neben einer Eichel' }], ['14:40', heim, 't_nuss', { r: .8 }], auf('15:40', heim, 120), ['17:20', EH[d % 3], 't_vergraebt', { text: 'sucht die Eichel von heute Vormittag' }], ...(d === 5 ? [['18:30', heim, 't_nuss', { r: .4, text: 'bringt sich und eine Eichel in Sicherheit' }]] : [])]);
  eb(6, [auf('6:50', heim, 96, 'schaut von oben, was fehlt'), ['8:10', EH[2], 't_vergraebt', { text: 'trägt um, was in der Buche lag' }], ['10:00', EH[1], 't_nuss'], ['11:30', EH[2], 't_vergraebt', { text: 'pflanzt eine Buchecker. Aus Versehen, wie immer' }], ['13:20', EH[0], 't_nuss'], ['15:20', heim, 't_nuss', { r: .7 }], auf('16:20', heim, 120), ['18:00', EH[0], 't_nuss', { text: 'bekommt eine Haselnuss von Lotte' }]]);

  /* ---------- Gedanken: je Figur sieben Tage, 'Uhrzeit Text'; ein | trennt zwei Blasen ---------- */
  const denkt = (id, tage) => tage.forEach((l, d) => l.forEach(s => { const m = /^(\d+:\d+) (.*)$/.exec(s); Buch.szene(d, m[1], id, m[2].split('|').map(t => '(' + id + ') ' + t.trim()), { gehend: 1 }); }));
  denkt('bruno', [
    ['6:26 Jorin ist wach.', '8:10 Dicke nach unten.', '10:06 Gerade halten. Geduld.', '11:44 Er sägt schön.', '14:30 Noch ein Stamm.', '18:28 Acht Stämme. Gut.', '20:44 Feuer. Abstand. Schön.', '22:20 Morgen wieder Holz.'],
    ['6:26 Guten Morgen, Jorin.', '7:40 Der liegt gerade.', '9:36 Da war etwas.', '10:12 Regel. Nochmal lesen.', '11:32 Ich stehe gut.', '13:34 Falter wiegt nichts.', '15:12 Musik. Nicht wippen.', '16:20 Nicht kaputt. Beschäftigt.', '19:28 Gute Nacht, Alte.', '20:40 Das war richtig.'],
    ['7:34 Füße? Vermutlich unten.', '9:10 Brett wartet mit.', '10:34 Langsam. Kinder schauen.', '11:42 Winken ist Arbeit.', '14:10 Stapeln beruhigt sehr.', '16:04 Mehl? Nicht meins.', '17:40 Sehr kleine Füchse.', '19:50 Heute viel gewunken.'],
    ['6:26 Jorin. Kaffee. Gut.', '9:20 Wand bleibt stehen.', '11:44 Späne riechen gelb.', '14:24 Leise. Frau horcht.', '17:40 Die Alte steht.', '20:40 Kürbisse wachsen. Langsam.', '22:30 Gleich kommt Laterne.'],
    ['6:26 Winken kostet nichts.', '9:10 Dach ist leicht.', '12:40 Mittag schmeckt blau.', '14:20 Heute bin ich Leiter.', '16:46 Viele Stühle. Unruhig.', '17:56 Elf ist mehr.', '18:50 Sägebock ist leer.', '20:20 Axt fehlt hier.'],
    ['6:26 Luft riecht elektrisch.', '9:30 Wind will Brett.', '12:42 Voll. Ganz voll.', '14:30 Wimpel kitzeln sehr.', '16:50 Schweres nach oben.', '18:54 Hier ist richtig.', '19:44 Ast ist schwer.', '20:58 Ast ist unten.', '21:16 Kauz. Bleib ruhig.', '22:10 Halten. Weiter halten.', '23:20 Sie steht noch.'],
    ['5:40 Morgen. Halte noch.', '7:20 Loslassen. Wie geht das?', '8:44 Guter Strom heute.', '10:40 Viel Platz drin.', '12:46 Danke, alte Buche.', '14:20 Gerade sägen. Ruhig.', '17:32 Zwei Kinder. Leicht.', '18:30 Nochmal? Natürlich nochmal.', '20:02 Dritte Runde. Gern.', '21:40 Alle noch da.'],
  ]);
  denkt('moos', [
    ['6:22 Beet eins: 22 Prozent feucht. Beet eins freut sich. Ich auch.', '7:40 Neue Person. Haare blaugrün. Neugier 97 Prozent.', '8:52 Sägespäne im Rotor. Laune trotzdem 80.', '9:40 Schwarze Drohne. Moosanteil null. Mitleid 60.', '11:24 Honiggehalt der Luft steigt. Ich sage nichts.', '13:36 Der Messknoten sagt 23 Grad. Ich auch. Wir verstehen uns.', '15:34 Wasser: vier Tropfen. Gießlust: unbegrenzt.', '18:46 Suppe 71 Grad. Gespräch wärmer.', '21:32 Eiche: sehr alt. Durst: ein Kännchen.', '22:50 Bruno: 31 Grad, weich. Gute Nacht.'],
    ['6:22 Boden 21 Prozent. Regenwurm: anwesend. Schön.', '7:20 Bernd misst auch. Bernd und ich: 100 Prozent einig.', '9:30 Bohrer entdeckt. Bauchgefühl minus 12.', '10:36 Bruno: Bewegung null. Akku voll. Entschlossenheit nicht messbar.', '13:50 Bruno steht. Ich schwebe. Zusammen sind wir fast ein Mast.', '14:50 Musik: 94 Dezibel. Davon richtig: 71.', '17:14 Bruno: Bewegung null. Stolz steigend.', '19:20 Stiefel jetzt zu zweit. Einsamkeit im Stiefel: null.', '22:10 Bruno wieder bei 31 Grad. Alles gut.'],
    ['6:30 Sicht: neun Meter. Gemütlichkeit: hoch.', '8:40 Nebel gießt mit. Ich fühle mich ersetzbar, 14 Prozent.', '9:44 Schulklasse. Lautstärke 88. Begeisterung auch.', '10:50 Ein Kind hat mich Brokkoli genannt. Ich denke darüber nach.', '12:50 Mehl: 400 Gramm. Fußgröße: 31. Oh.', '13:26 Camperin summt. Dieselbe Tonlage wie die alte Aufnahme im Speicher.', '15:40 Kürbis: plus zwei Zentimeter. Rührung: plus drei.', '18:20 Fuchswelpe: 38,6 Grad. Flauschigkeit außerhalb der Skala.', '20:44 Buche: Riss, acht Millimeter breiter. Sorge 40.'],
    ['6:20 Boden 17 Prozent. Der Garten sagt Aua, aber höflich.', '9:32 Frau mit Seil klettert ohne Rotoren. Respekt 99.', '11:20 Sie klopft. Es klingt nach innen. Mehr weiß ich auch nicht.', '14:30 Lupe fehlt seit eben. Verdacht: 100 Prozent Vogel. Mich fragt keiner.', '15:50 Der Mann im Anzug hat die Eiche angefasst. Vorsichtig. Notiert.', '17:10 Gutachten: hohl, aber standfest. Passt auch auf mich.', '19:50 Ein Kännchen für die Alte. Sie hat heute viel Besuch gehabt.', '21:50 Bruno: 30 Grad. Mond: hell. Fertig für heute.'],
    ['6:20 Boden 15 Prozent. Ich gieße gegen die Statistik.', '7:22 Luftdruck fällt. Bernd sagt es auch. Bernd sagt es öfter.', '9:10 Hammer: 102 Dezibel. Ich bleibe tapfer.', '11:10 Zwei Detektive, null Verdächtige, neun Kekse.', '14:00 Lichterkette: 300 Lampen. Mir wird warm um die Platine.', '16:50 Vierzig Füße im Gras. Das Gras: angespannt.', '17:54 Stimmung in 20 Minuten um 34 gefallen. Messfehler wäre mir lieber.', '18:32 Jorin: Puls 96. Ich schwebe einfach daneben.', '21:12 Kännchen für die Eiche. Diesmal ein volles.'],
    ['6:20 Boden 14 Prozent. Himmel: hat etwas vor.', '7:10 Druck 998 und fallend. Bernd strahlt. Bernd ist seltsam.', '9:00 Wind vier. Ich fliege geradeaus und komme woanders an.', '11:20 Badeente: Auftrieb sehr gut. Biologie: keine.', '13:44 Es hat geklingelt, dann nicht mehr. 440 Hertz fehlen.', '15:10 Akkordeon bläst stärker als der Wind.', '17:40 Wind sechs. Eigengewicht 900 Gramm. Ich rechne ungern weiter.', '18:52 Bruno. Schnell zu Bruno.', '20:10 Regen: 14 Liter. Bruno: wackelt nicht. Angst: sinkt.', '22:40 Regen lässt nach. Eiche steht. Prüfe nochmal. Steht.'],
    ['6:50 Zwei Kaffees, 64 Grad. Einer ist nicht für ihn. Hoffnung 88.', '8:14 Buche: liegt. Traurigkeit 70. Licht am Boden: plus 300 Prozent.', '9:20 Zwei Leute reden. Wortzahl heute schon höher als die ganze Woche.', '10:32 Käfer gefunden. Ayla: Puls 130. Käfer: 20.', '11:52 Ein Kugelschreiber im freien Fall. Fallhöhe: Stolz einer Elster.', '12:56 Beet eins: nach dem Sturm satt. Ich gieße aus Gewohnheit.', '15:10 Unterschrift trocken. Hanne feucht. Alles normal.', '16:30 Trompete: Fehler null. Gänsehaut nicht möglich, trotzdem.', '18:00 Es wird getanzt. Ich kann nur Kreise. Reicht.', '20:40 Glück: Anzeige klemmt oben.', '22:00 Boden feucht, Leute auch. Nur um die Augen.', '23:30 Bruno: 33 Grad. Beste Messung der Woche.'],
  ]);
  denkt('drohne', [
    ['9:50 Eiche. Umfang 7,1 Meter. Nistkasten: ohne Wert.', '11:00 Ein grünes Gerät folgt mir. Zweck unklar. Moos ebenfalls.', '13:10 Lichtung vermessen. Sonnenflecken bewegen sich. Unzulässig.', '15:40 Elster nähert sich. Preis der Elster: keiner. Ärger: erheblich.'],
    ['9:50 Bohrstelle markiert. Alles nach Plan.', '11:10 Hindernis: gelb, 1,3 Tonnen, freundlich.', '13:20 Hindernis unverändert. Falter auf Hindernis. Falter vermessen.', '16:10 Hindernis steht seit fünf Stunden. Vermerk: beeindruckend. Vermerk gelöscht.'],
    ['10:00 Fünf Personen unter 1,40. Sie winken. Winken nicht vorgesehen.', '11:40 Ein Kind fragt, ob ich auch mal Pause habe. Anfrage wird geprüft.', '14:30 Anfrage geprüft. Nein.', '16:20 Pilze auf Buchenstamm. Wertminderung. Hübsche Wertminderung.'],
    ['13:20 Hohlraum im Stamm. Preis sinkt.', '15:20 Er hört dem Baum zu. Dafür gibt es keine Einstellung.', '17:12 Standfest. Preis sinkt trotzdem. Rechne nach. Verstehe es nicht.'],
    ['16:30 20 Stimmberechtigte. Elf Wahrscheinlichkeiten über 50 Prozent.', '17:52 Ergebnis wie berechnet. Niemand sieht aus wie ein Ergebnis.', '18:40 Auftrag erfolgreich. Es ist sehr still hier unten.'],
    [],
    ['10:00 Objekt Buche: umgefallen. Objekt Eiche: offen. Objekt Viktor: ohne Sakko.', '11:30 Elster entwendet Firmeneigentum. Verfolgung nicht angeordnet. Gut so.', '13:20 Ausgeschaltet. Ungewohnt. Der Tisch ist warm.', '15:30 Auf mir sitzt ein Marienkäfer. Wert: keine Angabe.', '19:20 Lichterketten. Ich zähle sie nicht. Dreihundert.'],
  ]);
  denkt('rad', [
    ['9:20 Elf Pakete. Eins tickt. Das ist nur sein Mittagessen.', '12:30 Stehen kann ich. Stehen ist meine stärkste Disziplin.', '15:20 Er hat wieder etwas erzählt, das nicht stimmt. Ich habe gequietscht.'],
    ['9:20 Vorne links quietscht es. Das bin ich. Das ist Charakter.', '13:00 Er schraubt an einem Roboter, dem nichts fehlt. Ich hätte da Kette.', '16:00 Eine Schnecke auf der Felge. Wir warten gemeinsam.'],
    ['9:20 Nebel. Er klingelt. Es klingelt niemand zurück.', '11:10 Fünf Kinder in der Kiste. Zulässig: ein Kasten Äpfel.', '14:20 Mehl am Pedal. Ich werde schweigen.'],
    ['9:20 Heute Briefe. Briefe wiegen nichts und dauern am längsten.', '13:10 Dritter Gang gefunden. Wieder verloren.', '15:40 Ein Lüftchen im Reifen. Es will nach Hause.'],
    ['9:20 Alle Telefone haben gebrummt. Ich nicht. Ich bin Stahl.', '13:20 Lichterketten ausgeliefert. Kurz war ich Weihnachten.', '15:30 Zwanzig Stühle sind keine Post, habe ich gequietscht.'],
    ['9:20 Rückenwind. Ich war kurz ein Motorrad.', '12:20 Wolken im Westen. Rost ist auch nur ein Gefühl.', '15:00 Er deckt die Pakete zu. Mich nicht.'],
    ['9:20 Über den ganzen Waldweg liegen Äste. Wir haben getragen. Also er.', '13:00 Jemand hat mir eine Blume in den Lenker gesteckt. Ich quietsche leiser.', '17:30 Girlande im Vorderrad. Ich gehe heute eh nirgends hin.'],
  ]);
  denkt('glitz', [
    ['5:40 Aufstehen. Ich bin wach, also ist Tag.', '6:18 Ein kleines rundes Ding. Es redet. Es soll bei mir reden.', '7:08 Zwanzig Gramm, silbern, spricht. Mein schönstes Stück.', '10:44 Die da oben schreibt mit. Hoffentlich schreibt sie schön.', '12:06 Es sagt immer noch „Jorin“. Nein. Glitz.', '13:20 Gabeln. Alle am Tisch festgehalten. Schade.', '15:44 Schrauben. Matt. Was für eine Welt.', '17:20 Schwarz, laut, glänzt nur am Bauch. Geh heim.', '20:20 Das Runde links, der Knopf rechts. Nein. Andersrum.'],
    ['5:40 Aufstehen, habe ich gesagt.', '9:34 Ich zeige ihr mein Profil. Links ist besser.', '10:40 Ein Koffer voller Silber. Und keiner schaut hin.', '11:40 Spitz, silbern, dreht sich. Endlich eine Nadel mit Ehrgeiz.', '14:14 Nägel. Dutzendware.', '15:44 Die Trompete glänzt. Leider hängt ein Mädchen dran.', '17:04 Der Große steht. Ich gehe auf und ab. Zusammen sind wir eine Wache.', '20:20 Vier Reihen. Bald brauche ich eine größere Eiche.'],
    ['5:40 Aufstehen. Nebel ist keine Ausrede.', '7:24 Weiß. Alles weiß. Und nichts davon glänzt.', '9:24 Kinder. Eins hat eine Zahnspange. Ruhig, Glitz.', '10:52 Mit Bart. Ein Schlüssel mit Bart. Man gönnt sich ja sonst nichts.', '14:54 Kein Schloss passt. Muss ich eben die ganze Tür holen.', '15:54 Wer streut denn Mehl in den Wald. Meine Füße.', '18:18 Drei Füchse. Kein einziger blinkt.'],
    ['5:40 Aufstehen. Heute hübsch machen.', '8:42 Eine Frau am Seil. In meinem Baum. Ohne zu fragen.', '10:24 Bitte. Eine Feder. Jetzt sind wir quitt.', '12:54 Rund, Goldrand, macht alles größer. Auch mich.', '14:34 Ich habe hineingeschaut. Ein riesiges, wunderschönes Auge.', '17:12 Hohl? Das ist nicht hohl. Das ist Stauraum.', '20:20 Alles doppelt so groß durch das Glas. Praktisch reicher geworden.'],
    ['5:40 Aufstehen. Es wird voll heute.', '8:24 Kreide. Glänzt nicht, schmeckt nicht.', '12:06 Ich muss anbauen.', '14:20 Lichter an einer Schnur. Dreihundert. Eins würde keiner merken.', '16:36 Es klingelt beim Fliegen. Diskret geht anders.', '17:20 Wer hat das Wort? Ich. Schak.', '19:24 Sie leuchten. Alle. Ich kann nicht mehr.'],
    ['5:40 Aufstehen. Der Wind kommt von der falschen Seite.', '8:44 Die alte Buche knarrt. Sie hat früher nie geknarrt.', '11:54 Zwei Zinken und ein Ton. Komm zu mir.', '13:34 Man schlägt sie an, und der ganze Baum summt.', '15:14 Einer muss ja den Ton angeben.', '18:20 Der Himmel ist gelb. Aber nicht das gute Gelb.', '20:00 Ich sitze drauf. Alles sitzt trocken. Fast alles.', '21:14 Mein halber Balkon ist weg.'],
    ['6:24 Alles da. Nur die Wand fehlt.', '9:14 Warum stehen die vor meiner Haustür?', '10:34 Das ist meins. Das auch. Das hatte ich zuerst gefunden.', '11:24 Alles auf einem Tisch. Wie auf dem Flohmarkt.', '12:04 Mir ist er nicht heruntergefallen. Ich habe ihn weggeworfen.', '13:00 Ich rede mit niemandem.', '14:24 Schaut ruhig her. Mir geht es blendend.'],
  ]);
  denkt('funke', [
    ['6:10 Drei. Gut. Immer noch drei.', '11:30 Honigbrot. Früher haben wir gejagt.', '18:20 Zehn Minuten liegen. Nur zehn.', '21:50 Krümel sind auch Beute. Man muss nur leise genug sein.'],
    ['5:20 Menschen lassen alles liegen. Praktische Tiere.', '6:20 Zunder, das ist mein Ohr. Das andere hatte ich auch mal ganz.', '11:30 Ich schaue weg. Ich habe nichts gesehen.', '18:30 Der Gelbe hat sich heute nicht bewegt. Beneidenswert.', '22:00 Stockbrot. Außen Kohle, innen Teig. Menschen sind mutig.'],
    ['6:34 Nebel. Sehen kann ich nichts, aber die Maus denkt zu laut.', '18:34 Zwanzig Menschen, und keiner atmet. Gut erzogen.', '18:50 Die Kleine mit den Zöpfen riecht nach Brot. Die darf bleiben.', '22:10 Ein ganzes Glas. Offen. Ich frage lieber nicht.'],
    ['6:10 Drei. Einer davon hat schon wieder was im Maul.', '18:40 Sonne auf dem Bauch. Bitte niemand etwas brauchen.', '22:20 Da steht wieder der mit dem Licht. Er redet mit dem Baum.', '23:12 Hinten beim Zelt schaut noch eine zu. Sie sehen sich nicht. Ich schon.'],
    ['6:10 Drei. Schlafen nicht, fressen alles.', '19:50 Hinten sind sie laut. So klingt es, wenn keiner recht hat.', '22:06 Zwanzig Stühle, eine Wurst. Ich hatte mit weniger gerechnet.'],
    ['6:24 Riecht nach Metall. Heute Abend bleiben alle drin.', '8:56 Wind heißt: Ohren zu, Nase auf. Nochmal. Nase, Keks.', '18:10 Da kommt was. Rein mit euch, alle drei.'],
    ['6:10 Der große Baum liegt. Wir nicht. Drei. Gut.', '17:50 Sie feiern. Man riecht es bis hier. Würste, etwa vierzig.', '19:30 Ich liege hier nur zufällig.', '20:40 Sie schlafen. Alle drei. Mitten in der Musik.', '22:10 Eine Wurst ist von selbst vom Tisch gefallen. Ich war dabei.'],
  ]);
  denkt('welpe1', [
    ['6:20 Ich zuerst. Egal was.', '11:20 Brot. Mit Klebe. Bestes Tier.', '18:30 Ich bin gefallen. Das war geplant.'], ['6:10 Heute beiße ich den Baum.', '11:20 Ich kann schneller essen als du.', '18:30 Der Baum war härter.'], ['6:40 Wer hat den Wald weiß gemacht?', '13:04 Ich habe ein Kind angestupst. Es hat zurückgestupst.', '18:16 Alle schauen. Ich mache was. Was mache ich?'], ['6:10 Der Stock lebt. Jetzt nicht mehr.', '12:54 Ich fresse aus der Hand. Die Hand kommt nicht mit.', '18:50 Nochmal!'],
    ['6:10 Ich war schon am Teich. Fast.', '15:54 Rolle vorwärts. Rolle seitwärts. Maulwurfshügel.'], ['8:50 Der Wind schubst. Ich schubse zurück.', '14:30 Ich habe Donner im Bauch. Oder Hunger.'], ['6:54 Der Baum liegt. Ich kann auf einen Baum klettern!', '12:30 Oben auf der Buche war ich noch vor allen.', '17:44 Es riecht nach Wurst. Ich gehe hin. Gleich. Mit Mama.'],
  ]);
  denkt('welpe2', [
    ['6:36 Er fällt gleich runter. Ich warte kurz.', '11:30 Man muss traurig schauen. Dann gibt es zwei Stücke.'], ['6:30 Erst schauen, dann beißen.', '18:40 Der Baum war Rinde. Hätte ich ihm sagen können.'], ['7:00 Wenn ich niemanden sehe, sieht mich auch niemand. Logisch.', '18:32 Die zählen uns. Ich zähle sie.'], ['6:30 Ich habe eine Maus nicht gefangen, aber verstanden.', '13:04 Die mit den Zöpfen teilt gerecht. Der andere isst mit.'], ['6:30 Brot kommt mittags. Mäuse kommen, wann sie wollen. Also Brot.', '16:06 Dreimal hingeflogen, der Zunder. Ich führe Buch.'], ['9:10 Mama riecht Regen. Ich merke mir, wie das riecht.', '14:44 Heute sind alle Menschen schnell. Kein gutes Zeichen.'], ['7:16 Gestern Baum, heute Brücke. Praktisch.', '12:44 Unter der Buche ist jetzt Himmel.', '17:56 Wir sind eingeladen. Es hat nur noch keiner gesagt.'],
  ]);
  denkt('welpe3', [
    ['6:50 Hunger.', '11:36 Honig am Ohr. Für später.', '18:40 Hunger, aber gemütlich.'], ['6:44 Ich habe geträumt, ich wäre ein Brot.', '11:36 Das ist mein Stück. Das auch.'], ['7:06 Nebel schmeckt nach nichts. Habe probiert.', '13:10 Leer. Auch von unten.', '18:40 Ein ganzes Glas. Für uns. Ich setze mich kurz.'], ['6:44 Ein Käfer. Knusprig. Nicht gut.', '13:10 Ich heiße jetzt Keks. Damit kann ich arbeiten.', '19:10 Satt. Komisches Gefühl.'], ['6:44 Kommt heute wieder Brot?', '11:50 Heute riecht es nur nach Brot.', '16:16 Ich habe die Wurst gerochen, bevor es sie gab.'], ['6:44 Meine Haare stehen. Ich war das nicht.', '9:30 Mit offenem Mund schmeckt der Wind nach Pilzen.'], ['7:30 Blätter. Überall Blätter. Kein einziges mit Honig.', '12:20 Heute ist Fest. Fest ist, wenn Essen runterfällt.', '19:20 Voll. Müde. Musik.'],
  ]);
  denkt('kauz', [
    ['5:20 Endlich mein eigenes Bett.', '6:24 Da redet ein Knopf. In meiner Höhle. Ich ziehe aus.', '13:40 Mittag. Das ist für mich mitten in der Nacht.', '22:06 Jeden Abend ein Blatt voll. Und nie fliegt eins weg.', '23:30 Ein Licht am Baum. Ich kenne ihn. Ich sage nichts.'],
    ['9:00 Es klappert wieder da drin.', '15:00 Ein Akkordeon. Um diese Uhrzeit.', '21:00 Der Gelbe ist weg. Tagsüber stand da einer. Ich habe ein Auge aufgemacht.', '23:00 Huh. Das reicht für heute.'],
    ['10:40 Sie bringt noch etwas. Irgendwann fällt der Baum um vor lauter Zeug.', '12:00 Kinder. Eins hat mich gesehen. Wir haben beide nichts gesagt.', '21:00 Zwei am Feuer. Sie schweigen in derselben Tonlage.', '23:00 Huh.'],
    ['9:50 Jemand klopft. Ich bin nicht da.', '12:30 Sie hat hereingeschaut. Ich habe hinausgeschaut. Höfliche Frau.', '21:00 Links herum. Rechts herum. Alles noch da.', '23:12 Er mit der Laterne. Und eine, die ihn sieht. Zum ersten Mal.'],
    ['11:30 Sie hängen Lichter auf. Damit die Nacht nicht so dunkel ist. Aha.', '17:30 Sie heben die Hände. Keiner fliegt.', '20:56 So still war es selten. Ich mag still. Das nicht.', '23:00 Huh. Es antwortet keiner.'],
    ['11:00 Das wird eine Nacht. Ich schlafe vor.', '18:44 Der Wind kommt von unten. Das ist falsch.', '21:20 Der hier wackelt nicht. Ich bleibe.', '23:30 Nass bis auf die Knochen. Hohle Knochen, zum Glück.'],
    ['5:30 Ich sitze auf einer Maschine. Man wird tolerant.', '8:30 Sie räumen aus. Endlich räumen sie aus.', '11:36 Gleich kommt sie hier hoch, und sie hat schlechte Laune.', '21:00 Leer. Aufgeräumt. Mit Aussicht.', '22:26 Von weitem ist Musik fast wie Wald.', '23:40 Zuhause.'],
  ]);
  denkt('krume', [
    ['8:20 Mira. Mira. Mira.', '10:30 Pilze. Sie sammelt sie. Fressen darf man keinen.', '13:00 Jemand hat Wurst. Ich sitze sehr gerade.', '16:20 Ein Mann ohne Schuhe. Riecht nach Teich. Mag ich.'],
    ['8:20 Yusuf ist mein Mensch. Mira ist mein Lieblingsmensch.', '10:40 Der Gelbe spielt Stehen. Ich habe verloren.', '13:06 Beide auf einer Bank. Besser wird es nicht.', '15:20 Ich habe mitgesungen. Sie nennen es heulen.'],
    ['8:20 Nebel. Ich folge der Nase. Die Nase folgt Mira.', '10:50 Fünf Kinder. Zehn Hände. Alle streicheln.', '14:20 Mehl geschnuppert. Geniest. Zwei Krumes.', '16:40 Ein Ast. Es ist genau der richtige.'],
    ['8:20 Sie sagt „Fuß“. Welcher? Ich habe vier.', '10:52 Sie zählt Leute am Teich. Mich zählt sie immer mit.', '14:40 Der Mann mit dem Anzug trägt ihre Stiefel. Ich habe daran gerochen. Passt.', '16:20 Kurz geschlafen. Im Gehen.'],
    ['8:20 Heute riechen alle nach Sorge.', '11:00 Ein Eichhörnchen. Es ist oben. Unfair.', '14:10 Zwanzig Stühle. Ich habe unter jedem nachgesehen.', '17:30 Sie reden laut. Ich lege mich auf Miras Fuß.'],
    ['8:20 Meine Ohren fliegen ohne mich.', '11:10 Die gelbe Ente hat gequietscht. Ich habe zurückgequietscht.', '14:20 Yusuf backt einen Kuchen, und ich darf nicht wissen, für wen.', '17:00 Es grummelt. Ich grummle auch.'],
    ['8:20 Ein ganzer Baum als Stöckchen. Ich bin nicht bereit.', '11:00 Alle stehen um ein Loch. Ich kenne bessere.', '14:20 Der Gitarrenmann schaut Mira an. Ich auch. Wir verstehen uns.', '17:50 Unter dem Buffet ist der beste Platz. Unter dem Buffet bin ich.', '20:00 Sie tanzen. Ich bin dazwischen. Ich führe.'],
  ]);
  denkt('reiher', [
    ['7:10 Stehen.', '10:00 Der andere steht auch. Aber er redet dabei mit Fischen.', '12:26 Schuhe. Zwei. Keine Fische.', '17:00 Stehen. Zweite Hälfte.'], ['7:10 Links stehen. Zur Abwechslung.', '10:20 Jetzt hat er den zweiten Stiefel. Ein Sammler.', '14:10 Vier Fische. Ich möchte nicht prahlen. Vier.'], ['7:30 Ich bin ein Ast.', '10:20 Es piept an meinem Bein. Ich bin nicht seine Mutter.', '12:00 Es piept noch. Ich stehe jetzt etwas windgeschützter für es.', '13:50 Weg. Endlich Ruhe. Sehr viel Ruhe.'], ['7:10 Nichts.', '11:30 Er fängt nichts. Ich fange nichts. Man nickt sich fast zu.', '16:30 Morgen wieder.'],
    ['7:10 Stehen.', '11:20 Er hatte einen. Er hat ihn zurückgelegt. Zurückgelegt.', '15:30 Ich denke immer noch an den Barsch.'], ['7:10 Wind im Gefieder. Frisur egal.', '10:40 Gelb, quietscht, schwimmt schief. Kein Fisch. Ich habe es geprüft.', '18:00 Alle rennen. Ich stehe.'], ['7:10 Teich voller Blätter. Fische voller Hoffnung.', '10:30 Den Kaiser holt keiner. Ich habe es elf Jahre versucht.', '17:26 Er hatte ihn. Und lässt ihn schwimmen. Ich ziehe meinen Hut. Hätte ich einen.', '20:00 Stehen. Mit Tanzmusik geht es auch.'],
  ]);
  denkt('ente1', [
    ['7:00 Eins. Ich zähle nochmal. Eins.', '9:40 Nicht am Haken knabbern. Kind. Nicht.', '17:00 Sind wir alle? Wir sind alle.'], ['7:00 Eins. Gut.', '12:50 Wir gehen zu Fuß, weil dein Vater falsch abgebogen ist.', '17:00 Rücken gerade beim Paddeln.'], ['7:00 Ich höre dich, aber ich sehe dich nicht.', '10:30 Wo ist mein Kind?', '12:56 Verzeihung. Ist das Ihr Bein? Das ist mein Kind.'], ['7:00 Eins. Und ein Ehemann.', '13:00 Mittagsschlaf. Alle. Auch der Teich.', '17:30 Ausgeschlafen. Weiterschwimmen.'], ['7:00 Eins. Heute Schnabel putzen, wir gehen aus.', '16:40 Benehmt euch. Das ist eine Versammlung.', '17:56 Elf zu neun, und keiner denkt an Krümel.', '19:30 Das war das letzte Mal, dass ich wählen gehe.'], ['7:00 Eins.', '11:40 Eins. Zwei. Moment.', '19:20 Kopf unter den Flügel. Es ist nur Wasser von oben.'], ['7:00 Eins. Nass, aber eins.', '17:58 Wir bleiben nur kurz.', '18:40 Nicht betteln. Schauen.', '20:44 Es war sehr nett. Zu wenig Teich, aber nett.'],
  ]);
  denkt('ente2', [
    ['8:00 Mir nach. Wohin, wird sich zeigen.', '15:00 Diese Kurve war Absicht.'], ['8:00 Links. Nein, das andere.', '13:10 Zu Fuß sehe ich noch stattlicher aus.', '16:00 Ich führe von der Mitte aus.'], ['8:00 Nebel. Ich führe trotzdem. Hallo?', '11:20 Das Kind lernt gerade. Beim Reiher. Bildung ist wichtig.'], ['8:00 Heute im Uhrzeigersinn. Revolution.', '14:00 Ich schlafe nicht. Ich plane.'], ['8:00 Um sechzehn Uhr ist Abmarsch. Ich habe das organisiert.', '16:30 Links, rechts, links. Stolpern ist Teil davon.', '17:10 Ich bin für die Krümel. Bitte ins Protokoll.'], ['8:00 Wellen. Endlich sieht es nach Seefahrt aus.', '12:00 Die Gelbe blinzelt nie. Beunruhigend.', '19:40 Ich halte den Regen ab. Von mir.'], ['8:00 Der Teich ist größer geworden. Ich nehme das als Kompliment.', '18:20 Man hat mich erkannt.', '19:20 Drei Runden Kuchen. Ich führe die Familie langsam heim.'],
  ]);
  denkt('ente3', [
    ['8:40 Warten. Wartet. Warte.', '9:56 Ein roter Ball mit Schnur. Er taucht besser als ich.', '14:00 Ich habe einen Frosch gesehen. Der Frosch hat mich gesehen.'], ['8:40 Ich bin schon fast eine Ente.', '13:20 Gras. Es ist wie Wasser, nur langsam.', '18:00 Meine Füße sind müde. Beide.'], ['8:40 Mama? Mama? Baum? Mama?', '10:40 Mama hat heute sehr lange Beine.', '12:20 Diese Mama redet wenig. Ich mag sie.', '15:00 Zwei Mamas. Eine davon ist ein Reiher.'], ['8:40 Heute tauche ich. Kopf reicht.', '13:30 Papa schnarcht Blasen.', '18:00 Ich habe eine Fliege besiegt.'], ['8:40 Ich will auch mal vorne.', '16:44 So viele Schuhe.', '17:40 Alle heben die Hand. Ich hebe den Fuß.'], ['8:40 Es schaukelt! Nochmal!', '11:30 Eine Schwester! Sie sagt nichts. Sie ist schüchtern.', '12:30 Ich habe ihr alles erzählt. Sie bleibt ganz ruhig.', '19:40 Warm hier unter Mama.'], ['8:40 Wo ist meine Schwester? Ach, sie ist beim Piet.', '18:10 Ich habe getanzt. Vier Schritte.', '19:10 Kuchen schwimmt nicht. Ausprobiert.'],
  ]);
  denkt('reh1', [['5:40 Still. Ganz still. Schön.', '21:30 Sie sind weg. Fast alle.'], ['5:40 Tau. Frühstück.', '21:30 Musik. Weit genug.'], ['5:40 Im Nebel sind alle schüchtern.'], ['5:30 Mitten auf der Wiese. Heute traue ich mich.', '21:30 Jemand steht am großen Baum. Ich warte.'], ['5:40 Heute kommen viele. Ich gehe früh.', '21:30 Es riecht nach Streit und Bratwurst.'], ['5:40 Der Wind lügt. Ich gehe tief in den Wald.'], ['5:34 Da war ein Baum. Jetzt ist da Himmel.', '22:10 Lauter Lichter. Ich schaue nur.']]);
  denkt('reh2', [['5:50 Ich habe geknackt. Das war ein Ast. Ich war das nicht.'], ['21:40 Ich stehe zufällig im besten Licht.'], ['5:50 Niemand sieht mein Gehörn. Schade.'], ['5:40 Meine Wiese. Sie darf mit.'], ['21:40 Haben sie über mich abgestimmt?'], ['5:50 Ich habe keine Angst. Ich gehe nur zügig.'], ['5:44 Der Baum hat angefangen, sage ich.', '22:20 Tanzen. Ohne Gehörn. Wozu.']]);
  denkt('dachs', [['22:20 Würmer. Links, rechts, Würmer.'], ['5:16 Ich gehe nur vorbei. Ganz normal vorbei.', '22:12 Honig. Mit Deckel. Immer mit Deckel.'], ['5:16 Nicht schuldig.', '22:12 Mehl. Zwei kleine Paar Schuhe. Kein Dachs. Ich fühle mich entlastet.'], ['22:16 Noch ein Licht unterwegs. Ich rieche es und gehe hintenrum.'], ['22:10 Brotrinde. Die Demokratie lebt.'], ['5:16 Alle Würmer sind tief. Die wissen etwas.'], ['22:40 So viele Füße. Ich komme morgen wieder. Morgen ist Montag.']]);
  denkt('hase', [['7:00 Klee.', '12:50 Hat mich jemand gesehen? Nein. Doch. Nein.', '19:30 Klee, abends. Ganz anderer Klee.'], ['7:00 Ohren hoch. Ohren runter. Alles in Ordnung.', '16:00 Ich bin ein Stein.', '19:30 Ein Stein, der frisst.'], ['7:00 Bei Nebel bin ich praktisch Legende.', '12:50 Kinder. Ich bin ein Stein. Ich bin ein Stein.'], ['7:00 Rechts ist der Klee besser. Links ist die Übersicht besser.', '16:00 Der Mann ist auf mich zugelaufen, hat sich entschuldigt und ist gegangen.'], ['7:00 Hüpfen, stehen, hören. Hüpfen.', '19:30 Heute bleiben sie sitzen und schimpfen. Gut für den Klee.'], ['7:00 Der Klee duckt sich. Dann ducke ich mich auch.', '14:50 Vorräte. In mir.', '20:20 Flach. Flacher. Teppich.'], ['7:00 Alles nass, alles frisch, alles meins.', '19:30 Musik geht durch die Füße. Ich habe große Füße.']]);
  denkt('eich', [
    ['8:24 Eine Eichel. Meine. Wo tue ich sie hin?', '10:00 Hier findet sie keiner. Auch ich nicht.', '13:30 Da liegt schon eine. Wer macht denn so was?', '17:40 Es war hier. Oder beim anderen Hier.'], ['8:24 Der Gelbe steht. Darf man an dem hochklettern?', '10:00 Versteck 401.', '15:54 Von oben sieht man alle Verstecke. Man erkennt sie nur nicht.'], ['8:24 Nebel. Heute verstecke ich mich selbst.', '13:30 Das Kind hat gesehen, wohin. Umgraben. Alles umgraben.', '17:40 Hier. Nein. Hier? Oh, eine Nuss von 2040.'],
    ['8:24 Eine Frau klettert. Langsam, aber mit Gefühl.', '10:00 Versteck 409. Ich schreibe es mir nicht auf.', '15:54 Sie hat an meinen Baum geklopft. Ich habe nicht aufgemacht.'], ['8:24 Zwanzig Stühle auf Versteck 88.', '13:30 Neues Versteck. Strategisch. Unter dem Rednerpult.', '17:40 Jetzt steht einer drauf und redet.'], ['8:24 Schneller. Alles schneller.', '11:54 Die Buche schwankt anders als sonst.', '18:36 Eine Eichel gerettet. Mich auch.'],
    ['7:10 Von hier aus fehlt ein ganzer Baum.', '8:30 63 Verstecke umgefallen.', '11:44 Rein damit, Erde drauf. In dreißig Jahren reden wir weiter.', '18:20 Eine Haselnuss. Geschenkt. Ich bin sprachlos.'],
  ]);

  // Bild.start ruft init nach dem Wegenetz und vor dem ersten Bild
  function init() {
    Spur.vorbereiten(); Spur.nebenbei();
    // Diebstähle auf der Zeitleiste: nur wo das Drehbuch des Tages nicht schon selbst eine Marke setzt
    [['6:50', 'Etwas Glänzendes verschwindet'], ['11:20', 'Etwas Glänzendes verschwindet'], ['10:35', 'Etwas Glänzendes verschwindet'], ['14:10', 'Etwas Rundes verschwindet'], ['16:20', 'Es klingelt in der Luft'], ['13:15', 'Die Stimmgabel verschwindet'], ['11:40', 'Frau Glitz lässt etwas fallen']].forEach(([z, text], d) => { if (!Buch.marken[d].some(m => m.wer === 'glitz' && Math.abs(m.t - sek(z)) < 8)) Buch.marke(d, z, text, 'glitz'); });
  }
  return { init };
})();
