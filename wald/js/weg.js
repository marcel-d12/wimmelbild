'use strict';
/* Wege: Netz aus halben Kacheln, Hindernisse aus Kit.blocks, Treppen und Leitern als Verbindungen.
   Alles ist reine Berechnung ohne Zufall, damit man jeden Zeitpunkt der Woche direkt anspringen kann. */
const Weg = (() => {
  const { x0: X0, y0: Y0, n: N, c: C } = Orte.NETZ, NN = N * N, L = 3;
  // Verbindungen zwischen den Ebenen: von [x, y, l] nach [x, y, l], art 'treppe' oder 'leiter'
  const treppen = [], hoehen = [];                       // hoehen: Flächen mit eigener Bodenhöhe [x0, y0, x1, y1, z, l, ab Tag]
  let tag = 0;                                           // Wochentag, für den gerade gerechnet wird (setzt buch.js); die Bühne ist erst ab Mittwoch hoch
  const ebene = [0, Orte.Z1, 118];                       // Grundhöhe je Ebene: Boden, Obergeschoss, Hochsitz
  let frei = null, rau = null;
  const cell = (v, o) => Math.max(0, Math.min(N - 1, Math.floor((v - o) / C))), mitX = i => X0 + (i % N + .5) * C, mitY = i => Y0 + (Math.floor(i / N) + .5) * C;
  const zelle = (x, y) => cell(y, Y0) * N + cell(x, X0);
  const wege = [];                                       // bevorzugte Pfade: [x0,y0,x1,y1,breite]; dort läuft man lieber als durchs Gras
  const pfad = (pts, b = .8) => { for (let i = 1; i < pts.length; i++) wege.push([...pts[i - 1], ...pts[i], b]); };
  const boden = [];                                      // begehbare Rechtecke oben: [x0,y0,x1,y1,l]
  function bauen() {
    frei = [0, 1, 2].map(() => new Uint8Array(NN)); rau = new Float32Array(NN).fill(1.7); frei[0].fill(1);
    for (const [x0, y0, x1, y1, l] of boden) for (let i = 0; i < NN; i++) { const x = mitX(i), y = mitY(i); if (x > x0 && x < x1 && y > y0 && y < y1) frei[l][i] = 1; }
    for (const [x0, y0, x1, y1, l] of Kit.blocks) for (let i = 0; i < NN; i++) { const x = mitX(i), y = mitY(i); if (x > x0 - .12 && x < x1 + .12 && y > y0 - .12 && y < y1 + .12) frei[l || 0][i] = 0; }
    for (const [a, b, c, d, w] of wege) for (let i = 0; i < NN; i++) { const x = mitX(i), y = mitY(i), vx = c - a, vy = d - b, t = Math.max(0, Math.min(1, ((x - a) * vx + (y - b) * vy) / (vx * vx + vy * vy || 1))); if (Math.hypot(x - a - vx * t, y - b - vy * t) < w) rau[i] = 1; }
    cache.clear();
  }
  function z(x, y, l) { let v = ebene[l] || 0; for (const h of hoehen) if ((h[5] || 0) === l && (h[6] || 0) <= tag && x > h[0] && x < h[2] && y > h[1] && y < h[3]) v = h[4]; return v; }
  function nah(x, y, l) {                                // nächste freie Zelle
    const i = zelle(x, y); if (frei[l][i]) return i; let b = -1, bd = 1e9; const cx = i % N, cy = i / N | 0;
    for (let r = 1; r < 9 && b < 0; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const X = cx + dx, Y = cy + dy; if (X < 0 || Y < 0 || X >= N || Y >= N) continue; const j = Y * N + X; if (frei[l][j]) { const d = dx * dx + dy * dy; if (d < bd) { bd = d; b = j; } } }
    return b;
  }
  const g = new Float32Array(NN * L), von = new Int32Array(NN * L), st = new Int32Array(NN * L); let lauf = 0;
  const cache = new Map();
  /* Weg von a nach b ({x,y,l}): Liste von Punkten [x, y, z, l, art] oder null */
  function weg(a, b) {
    const k = [a.x, a.y, a.l | 0, b.x, b.y, b.l | 0, hoehen.reduce((n, h) => n + (h[6] && h[6] <= tag ? 1 : 0), 0)].join(); if (cache.has(k)) return cache.get(k);
    const s = nah(a.x, a.y, a.l | 0), e = nah(b.x, b.y, b.l | 0); let r = null;
    if (s >= 0 && e >= 0) {
      const S = (a.l | 0) * NN + s, E = (b.l | 0) * NN + e, ex = e % N, ey = e / N | 0, same = (a.l | 0) === (b.l | 0); lauf++;
      const heap = [], hp = []; const push = (n, f) => { let i = heap.length; heap.push(n); hp.push(f); while (i) { const p = (i - 1) >> 1; if (hp[p] <= hp[i]) break;[heap[p], heap[i]] = [heap[i], heap[p]];[hp[p], hp[i]] = [hp[i], hp[p]]; i = p; } };
      const pop = () => { const n = heap[0], q = heap.pop(), f = hp.pop(); if (heap.length) { heap[0] = q; hp[0] = f; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && hp[c + 1] < hp[c]) c++; if (hp[i] <= hp[c]) break;[heap[c], heap[i]] = [heap[i], heap[c]];[hp[c], hp[i]] = [hp[i], hp[c]]; i = c; } } return n; };
      const H = n => { if (!same) return 0; const i = n % NN, dx = Math.abs(i % N - ex), dy = Math.abs((i / N | 0) - ey); return Math.max(dx, dy) + .41 * Math.min(dx, dy); };
      const zu = new Uint8Array(0); g[S] = 0; von[S] = -1; st[S] = lauf; push(S, H(S));
      const fertig = new Set(); let gefunden = 0;
      while (heap.length) {
        const n = pop(); if (n === E) { gefunden = 1; break; } if (fertig.has(n)) continue; fertig.add(n);
        const l = n / NN | 0, i = n % NN, cx = i % N, cy = i / N | 0, F = frei[l];
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue; const X = cx + dx, Y = cy + dy; if (X < 0 || Y < 0 || X >= N || Y >= N) continue; const j = Y * N + X; if (!F[j]) continue;
          if (dx && dy && (!F[cy * N + X] || !F[Y * N + cx])) continue;
          const m = l * NN + j, c = g[n] + (dx && dy ? 1.41 : 1) * (l ? 1 : rau[j]); if (st[m] === lauf && g[m] <= c) continue; st[m] = lauf; g[m] = c; von[m] = n; push(m, c + H(m));
        }
        for (const t of treppen) for (const [p, q] of [[t.a, t.b], [t.b, t.a]]) if (p[2] === l && Math.abs(mitX(i) - p[0]) < .4 && Math.abs(mitY(i) - p[1]) < .4) { const m = q[2] * NN + nah(q[0], q[1], q[2]), c = g[n] + 8; if (st[m] === lauf && g[m] <= c) continue; st[m] = lauf; g[m] = c; von[m] = n; push(m, c); }
      }
      if (gefunden) {
        const l = []; for (let n = E; n >= 0; n = von[n]) l.push(n); l.reverse();
        const pts = [[a.x, a.y, a.l | 0]]; for (const n of l) pts.push([mitX(n % NN), mitY(n % NN), n / NN | 0]); pts.push([b.x, b.y, b.l | 0]); if (pts.length > 3) { pts.splice(1, 1); pts.splice(pts.length - 2, 1); }
        r = glatt(pts);
      }
    }
    cache.set(k, r); return r;
  }
  const sicht = (a, b) => { const za = z(...a), n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .2), F = frei[a[2]]; let r0 = 0; for (let i = 1; i < n; i++) { const t = i / n, q = zelle(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); if (!F[q] || z(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2]) !== za) return 0; r0 = Math.max(r0, rau[q]); } return a[2] || r0 <= Math.max(rau[zelle(a[0], a[1])], rau[zelle(b[0], b[1])]) + .01 && z(...b) === za ? 1 : 0; };
  function glatt(p) {                                     // Zickzack begradigen, Ebenenwechsel behalten
    const o = [p[0]]; let i = 0;
    while (i < p.length - 1) { if (p[i + 1][2] !== p[i][2]) { const t = treppen.find(t => (t.a[2] === p[i][2] && t.b[2] === p[i + 1][2]) || (t.b[2] === p[i][2] && t.a[2] === p[i + 1][2])), auf = t.a[2] === p[i][2]; const A = auf ? t.a : t.b, B = auf ? t.b : t.a; o.push([A[0], A[1], A[2]]); o.push([B[0], B[1], B[2], t.art]); i++; continue; } let j = i + 1; while (j + 1 < p.length && j - i < 24 && p[j + 1][2] === p[i][2] && sicht(p[i], p[j + 1])) j++; o.push(p[j]); i = j; }
    return o.map(q => [q[0], q[1], z(q[0], q[1], q[2]), q[2], q[3]]);
  }
  // Prüfsumme des Netzes: gebackene Wege gelten nur, solange sich an Hindernissen, Pfaden und Treppen nichts geändert hat
  const kennung = () => { const s = JSON.stringify([Kit.blocks, wege, boden, treppen, hoehen]); let h = 7; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) + '.' + s.length; };
  return { cache, kennung, bauen, weg, z, treppen, hoehen, boden, pfad, wege, ebene, get frei() { return frei; }, get tag() { return tag; }, set tag(d) { tag = d; }, X0, Y0, N, C };
})();
