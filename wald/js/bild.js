'use strict';
/* Bild für Bild: beleuchtete Szene kopieren, Laub und Schilf im Wind wiegen, Dinge, Figuren, Wetter und Lichtschein darüberlegen.
   Dazu Uhr, Kamera und Anklicken. Die Bedienoberfläche (ui.js) benutzt nur Uhr, Kamera und Bild.
   Gemalt wird nebenher in einem zweiten Rechenfaden (arbeiter.js): dort läuft dieselbe Datei und schickt fertige Bilder. So bleiben
   Finger, Bedienung und Musik flüssig, auch wenn ein Bild einmal länger dauert. Geht das nicht (alte Browser, #still, ?frisch, ?einfach),
   malt die Seite selbst wie früher. */
const Uhr = { tag: 0, t: 45, tempo: 1, pause: false, sprung: 1, w: 0,
  setze(tag, t) { this.tag = ((tag % 7) + 7) % 7; this.t = Math.max(0, Math.min(Buch.DAUER - .01, t)); this.sprung = 1; },
  weiter(dt) { if (this.pause) return; this.t += dt * this.tempo; while (this.t >= Buch.DAUER) { this.t -= Buch.DAUER; this.tag = (this.tag + 1) % 7; } while (this.t < 0) { this.t += Buch.DAUER; this.tag = (this.tag + 6) % 7; } } };
const Kamera = { x: 1330, y: 1090, zoom: 0, ziel: null, folgt: null, griff: 0,          // x, y: Bildmitte in Szenenpixeln; zoom: Bildschirmpixel je Szenenpixel, auch krumme Werte; griff: 1 = wird gerade geschoben, 2 = zwei Finger
  folge(id) { this.folgt = id; }, frei() { this.folgt = null; }, auf(ort) { const p = typeof ort === 'string' ? Orte.get(ort) : ort, s = Orte.scr(p.x, p.y, (p.z || 0) + 40); this.folgt = null; this.ziel = { x: s[0], y: s[1] }; } };
const Bild = (() => {
  const { W, H, OX, OY } = Orte, { mul, mix, hash } = PX, SKY = -32000, klemm = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const helfer = typeof document === 'undefined', cv = helfer ? null : document.getElementById('c'), cx = cv && cv.getContext('2d', { alpha: false });      // helfer: Diese Datei läuft gerade im zweiten Rechenfaden
  let G, dep, laub, wasser = [], vw = 0, vh = 0, camX = 0, camY = 0, dpr = 1, sw = 1, sh = 1, rastX = 0, rastY = 0, img, buf, zb, speicher, tiefen, bereit = 0, zeit = 0, liste = [], bulbs = [], dt = 0;

  /* ---------- Pinsel ---------- */
  const scr = Orte.scr;
  function raender(s) {                                   // je Zeile erster und letzter gemalter Punkt, damit leere Ränder nichts kosten
    const a = new Int16Array(s.h), b = new Int16Array(s.h); for (let j = 0; j < s.h; j++) { const k = j * s.w; let l = 0, e = s.w; while (l < e && s.col[k + l] < 0) l++; while (e > l && s.col[k + e - 1] < 0) e--; a[j] = l; b[j] = e; } s.v0 = a; s.v1 = b; return a;
  }
  const sichtbar = (s, x, y, z) => { const X = Math.round((x - y) * 32) + OX - s.ax - camX, Y = Math.round((x + y) * 16 - z) + OY - s.ay - camY; return X + s.w > 0 && Y + s.h > 0 && X < vw && Y < vh; };
  function blit(s, x, y, z, L, bias = 0, geist = 0) {     // Sprite mit Tiefe; geist: verdeckte Teile halb durchscheinend zeichnen
    const bx = Math.round((x - y) * 32) + OX - s.ax - camX, by = Math.round((x + y) * 16 - z) + OY - s.ay - camY, d0 = Math.round(48 * (x + y) + z) + bias, w = s.w, col = s.col, dp = s.dep, self = s.self;
    if (bx + w < 0 || by + s.h < 0 || bx >= vw || by >= vh) return 0; const nv = L.nebel || 0, nk = 1 - nv, nr = nv && L.dunst[0] * 255 * nv, ng = nv && L.dunst[1] * 255 * nv, nb = nv && L.dunst[2] * 255 * nv, lr = L[0] * nk, lg = L[1] * nk, lb = L[2] * nk;
    const v0 = s.v0 || raender(s), v1 = s.v1, fr = lr * 256 | 0, fg = lg * 256 | 0, fb = lb * 256 | 0, ar = nr * 256 | 0, ag = ng * 256 | 0, ab = nb * 256 | 0;      // Festkomma, spart pro Bild mehrere Millisekunden
    for (let j = Math.max(0, -by), je = Math.min(s.h, vh - by); j < je; j++) {
      const k = j * w, i0 = Math.max(v0[j], -bx), i1 = Math.min(v1[j], vw - bx); let q = (by + j) * vw + bx + i0;
      for (let i = i0; i < i1; i++, q++) {
        const c = col[k + i]; if (c < 0) continue; const d = d0 + dp[k + i];
        if (d < zb[q]) { if (geist && ((i + j) & 1)) { const o = buf[q], m = .55; buf[q] = 0xff000000 | ((o >> 16 & 255) * (1 - m) + (c & 255) * m) << 16 | ((o >> 8 & 255) * (1 - m) + (c >> 8 & 255) * m) << 8 | ((o & 255) * (1 - m) + (c >> 16 & 255) * m); } continue; }
        zb[q] = d; if (self && self[k + i]) { buf[q] = 0xff000000 | (c & 255) << 16 | (c & 0xff00) | c >> 16 & 255; continue; }
        const R = (c >> 16 & 255) * fr + ar >> 8, g = (c >> 8 & 255) * fg + ag >> 8, u = (c & 255) * fb + ab >> 8; buf[q] = 0xff000000 | (u > 255 ? 255 : u) << 16 | (g > 255 ? 255 : g) << 8 | (R > 255 ? 255 : R);
      }
    }
    return 1;
  }
  // X, Y in Szenenpixeln (wie scr() sie liefert), d = Tiefe
  function dot(X, Y, d, c, a = 1) { X = (X | 0) - camX; Y = (Y | 0) - camY; if (X < 0 || Y < 0 || X >= vw || Y >= vh) return; const i = Y * vw + X; if (d < zb[i]) return; if (a >= 1) { buf[i] = 0xff000000 | (c & 255) << 16 | (c & 0xff00) | c >> 16 & 255; return; } const o = buf[i], b = 1 - a; buf[i] = 0xff000000 | ((o >> 16 & 255) * b + (c & 255) * a) << 16 | ((o >> 8 & 255) * b + (c >> 8 & 255) * a) << 8 | ((o & 255) * b + (c >> 16 & 255) * a); }
  function add(X, Y, c, a, d) { X = (X | 0) - camX; Y = (Y | 0) - camY; if (X < 0 || Y < 0 || X >= vw || Y >= vh) return; const i = Y * vw + X; if (d !== undefined && d < zb[i]) return; const o = buf[i], r = (o & 255) + (c >> 16 & 255) * a, g = (o >> 8 & 255) + (c >> 8 & 255) * a, b = (o >> 16 & 255) + (c & 255) * a; buf[i] = 0xff000000 | (b > 255 ? 255 : b) << 16 | (g > 255 ? 255 : g) << 8 | (r > 255 ? 255 : r); }
  const KERN = {}, kern = r => KERN[r] || (KERN[r] = (() => { const l = []; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j) / (r + .5); if (d < 1) l.push([i, j, r > 20 ? (1 - d) * (1 - d) : Math.ceil((1 - d) * (1 - d) * 5) / 5]); } return new Float32Array(l.sort((a, b) => b[2] - a[2]).flat()); })());      // hellste Punkte zuerst, damit schwacher Schein früh aufhören kann
  function glow(X, Y, r, c, a, d = -32768) { X = Math.round(X) - camX; Y = Math.round(Y) - camY; r = Math.round(r); if (!(X + r >= 0 && X - r <= vw && Y + r >= 0 && Y - r <= vh)) return; const l = kern(r), cr = (c >> 16 & 255) * a, cg = (c >> 8 & 255) * a, cb = (c & 255) * a, aus = 1 / Math.max(cr, cg, cb, .01), drin = X - r >= 0 && Y - r >= 0 && X + r < vw && Y + r < vh; for (let n = 0; n < l.length; n += 3) { const k = l[n + 2]; if (k < aus) break; const x = X + l[n], y = Y + l[n + 1]; if (!drin && (x < 0 || y < 0 || x >= vw || y >= vh)) continue; const i = y * vw + x; if (d < zb[i]) continue; const o = buf[i], R = (o & 255) + cr * k, G = (o >> 8 & 255) + cg * k, B = (o >> 16 & 255) + cb * k; buf[i] = 0xff000000 | (B > 255 ? 255 : B) << 16 | (G > 255 ? 255 : G) << 8 | (R > 255 ? 255 : R); } }
  function schatten(x, y, z, rx, a = .3) { const T = Licht.T, sx = T.son[0] > .05 ? klemm((T.min - 780) / 500, -1, 1) * 9 : 0, X = Math.round((x - y) * 32) + OX - camX + sx, Y = Math.round((x + y) * 16 - z) + OY - camY, ry = rx * .42, d0 = Math.round(48 * (x + y) + z); for (let j = -ry | 0; j <= ry; j++) for (let i = -rx | 0; i <= rx; i++) { if (i * i / rx / rx + j * j / ry / ry > 1) continue; const u = X + i | 0, v = Y + j; if (u < 0 || v < 0 || u >= vw || v >= vh) continue; const q = v * vw + u; if (Math.abs(zb[q] - d0 - j * 3) > 14) continue; const o = buf[q], k = 1 - a; buf[q] = 0xff000000 | (o >> 16 & 255) * k << 16 | (o >> 8 & 255) * k << 8 | (o & 255) * k; } }
  function wurf(pts, a) {                                 // Schlagschatten: Liste aus X, Y, Tiefe, alles in einer Farbe
    const m = a * 256 | 0, o = 256 - m, r = 0x14 * m, g = 0x1c * m, b = 0x30 * m; for (let n = 0; n < pts.length; n += 3) { const X = pts[n] - camX, Y = pts[n + 1] - camY; if (X < 0 || Y < 0 || X >= vw || Y >= vh) continue; const i = Y * vw + X; if (pts[n + 2] < zb[i]) continue; const c = buf[i]; buf[i] = 0xff000000 | (c >> 16 & 255) * o + b >> 8 << 16 | (c >> 8 & 255) * o + g >> 8 << 8 | (c & 255) * o + r >> 8; }
  }
  const P = { scr, blit, wurf, get buf() { return buf; }, get zb() { return zb; }, dot, add, glow, schatten, hash, mix, mul, get dt() { return dt; }, get zeit() { return zeit; }, get blick() { return { x: camX, y: camY, w: vw, h: vh }; }, tiefe: (X, Y) => { X = (X | 0) - camX; Y = (Y | 0) - camY; return X < 0 || Y < 0 || X >= vw || Y >= vh ? 32000 : zb[Y * vw + X]; }, get T() { return T; } };

  /* ---------- Kamera ----------
     Gerechnet wird in ganzen Szenenpixeln, gezeigt über eine CSS-Verschiebung mit beliebiger Größe. So folgt das Bild den Fingern
     in jedem Bildschirmtakt, auch wenn das Handy für ein neu gerechnetes Bild länger braucht. */
  const kleinst = () => { const p = window.devicePixelRatio || 1; return Math.max(1, innerWidth * p / W, innerHeight * p / H); };
  function klemme() {                                     // Bildschirmgröße in Szenenpixeln, Kamera in den Rand der Karte zwingen
    dpr = window.devicePixelRatio || 1; const bw = innerWidth, bh = innerHeight; if (!Kamera.zoom) Kamera.zoom = Math.max(1, Math.round(Math.sqrt(bw * bh / 420000) * dpr)); const z = Kamera.zoom = klemm(Kamera.zoom, kleinst(), 16);
    sw = Math.min(W, bw * dpr / z); sh = Math.min(H, bh * dpr / z); Kamera.x = klemm(Kamera.x, sw / 2, W - sw / 2); Kamera.y = klemm(Kamera.y, sh / 2, H - sh / 2);
  }
  function kamera(dt) {
    let halt = null; klemme(); if (Kamera.folgt) { const s = Buch.zustand(Kamera.folgt, Uhr.tag, Uhr.t); if (!s.versteckt) { halt = [(s.x - s.y) * 32 + OX, (s.x + s.y) * 16 - s.z + OY]; const q = scr(s.x, s.y, s.z + 50); Kamera.ziel = { x: q[0], y: q[1] + Math.min(60, sh * .08) + (Kamera.tiefer || 0) }; } }
    if (Kamera.ziel) { const k = Uhr.sprung && Kamera.folgt ? 1 : 1 - Math.exp(-dt * (Kamera.folgt ? 5 : 4)); Kamera.x += (Kamera.ziel.x - Kamera.x) * k; Kamera.y += (Kamera.ziel.y - Kamera.y) * k; if (!Kamera.folgt && Math.hypot(Kamera.ziel.x - Kamera.x, Kamera.ziel.y - Kamera.y) < 1) Kamera.ziel = null; klemme(); }
    let vx = Kamera.x - sw / 2, vy = Kamera.y - sh / 2; rastX = rastY = 0;
    if (halt && !Kamera.griff) { const u = klemm(Math.round(halt[0]) - Math.round(halt[0] - vx), 0, W - sw), v = klemm(Math.round(halt[1]) - Math.round(halt[1] - vy), 0, H - sh); rastX = u - vx; rastY = v - vy; vx = u; vy = v; }      // beim Verfolgen im Takt der Figur runden, sonst zittert sie um einen Punkt
    // Beim Schieben und Zoomen etwas mehr rechnen, als zu sehen ist, damit bis zum nächsten Bild kein leerer Rand auftaucht
    const g = Kamera.griff, mx = g ? 24 + (g > 1 ? sw * .1 : 0) : 0, my = g ? 24 + (g > 1 ? sh * .1 : 0) : 0, x0 = klemm(Math.floor(vx - mx + .001), 0, W), y0 = klemm(Math.floor(vy - my + .001), 0, H), w = Math.min(W - x0, Math.ceil(sw + mx * 2 + .999)), h = Math.min(H - y0, Math.ceil(sh + my * 2 + .999)); camX = x0; camY = y0;
    if (malt) { vw = w; vh = h; } else puffer(w, h);
  }
  function puffer(w, h, eigen) {                          // Speicher nur vergrößern, nie je Größe neu anlegen, sonst stockt das Zoomen
    if (w === vw && h === vh && !eigen) return; vw = w; vh = h; const n = w * h, voll = () => Math.min(W * H, Math.ceil(n * 1.3)); if (eigen) speicher = eigen; if (!speicher || speicher.byteLength < n * 4) speicher = new ArrayBuffer(voll() * 4); if (!tiefen || tiefen.byteLength < n * 2) tiefen = new ArrayBuffer(voll() * 2);
    buf = new Uint32Array(speicher, 0, n); zb = new Int16Array(tiefen, 0, n); if (cv) img = new ImageData(new Uint8ClampedArray(speicher, 0, n * 4), w, h);
  }
  function zeige(bild, x, y) {                            // fertiges Bild auf die Leinwand, sie wächst in Stufen
    const g = Kamera.griff, cw = Math.min(W, Math.ceil(bild.width / 128) * 128), ch = Math.min(H, Math.ceil(bild.height / 128) * 128); if (cw > cv.width || ch > cv.height || !g && cw * ch * 1.5 < cv.width * cv.height) { cv.width = g ? Math.max(cw, cv.width) : cw; cv.height = g ? Math.max(ch, cv.height) : ch; cv.style.width = cv.width + 'px'; cv.style.height = cv.height + 'px'; }
    cx.putImageData(bild, 0, 0); bildX = x; bildY = y; lege();
  }
  const GROB = 4; let fern = null;                        // kleines Bild der ganzen Karte, liegt beim Zoomen dahinter, falls die Finger schneller sind als das nächste Bild
  let bildX = 0, bildY = 0, lageAlt = '', glattAlt = null;     // bildX, bildY: Ecke des zuletzt gerechneten Bildes
  function lege() {                                       // das gerechnete Bild an seinen Platz auf dem Schirm legen
    const z = Kamera.zoom, X = Math.round((bildX - (Kamera.x - sw / 2 + rastX)) * z) / dpr, Y = Math.round((bildY - (Kamera.y - sh / 2 + rastY)) * z) / dpr, t = `translate(${X}px,${Y}px) scale(${z / dpr})`, glatt = z < 3.5 && Math.abs(z - Math.round(z)) > .01;
    if (t !== lageAlt) cv.style.transform = lageAlt = t; if (glatt !== glattAlt) { glattAlt = glatt; cv.style.imageRendering = glatt ? 'auto' : 'pixelated'; }
    if (fern) { const da = Kamera.griff > 1; if (da !== fern.da) { fern.da = da; fern.style.visibility = da ? 'visible' : 'hidden'; } if (da) fern.style.transform = `translate(${(sw / 2 - Kamera.x) * z / dpr}px,${(sh / 2 - Kamera.y) * z / dpr}px) scale(${GROB * z / dpr})`; }
  }
  const zuSzene = (px, py) => [px * dpr / Kamera.zoom + Kamera.x - sw / 2 + rastX, py * dpr / Kamera.zoom + Kamera.y - sh / 2 + rastY], zuSchirm = (X, Y) => [(X - Kamera.x + sw / 2 - rastX) * Kamera.zoom / dpr, (Y - Kamera.y + sh / 2 - rastY) * Kamera.zoom / dpr];
  // Größe ändern, der Punkt unter px, py bleibt liegen; beim Verfolgen bleibt die Figur in der Mitte
  function lupe(z, px = innerWidth / 2, py = innerHeight / 2) { klemme(); const [X, Y] = zuSzene(px, py); Kamera.zoom = z; klemme(); if (!Kamera.folgt) { Kamera.ziel = null; rastX = rastY = 0; Kamera.x = X - px * dpr / Kamera.zoom + sw / 2; Kamera.y = Y - py * dpr / Kamera.zoom + sh / 2; klemme(); } }

  // Fehler in einzelnen Dingen oder Figuren melden, ohne das ganze Bild anzuhalten
  const gemeldet = new Set(), sicher = (was, fn) => { try { return fn(); } catch (e) { if (!gemeldet.has(was)) { gemeldet.add(was); console.error(was + ': ' + e.stack); } return null; } };

  /* ---------- ein Bild ---------- */
  const FERN = 480; let T = { tag: 0, min: 300, t: 0, w: Wetter.at(0, 300) };
  function grund() {                                      // Standbild mit wiegendem Laub und bewegtem Wasser
    const lit = Licht.lit, wind = T.w.wind, amp = wind > .6 ? 2 : 1, w1 = zeit * .9 + Wetter.lauf * 1.8, w2 = (zeit * .6 + Wetter.lauf) * 2.3;
    for (let y = 0; y < vh; y++) { const s = (y + camY) * W + camX, o = y * vw; buf.set(lit.subarray(s, s + vw), o); zb.set(dep.subarray(s, s + vw), o); }
    for (let y = 0; y < vh; y++) { const Y = y + camY, l = laub[Y]; if (!l) continue; const s = Y * W, o = y * vw - camX; for (let q = 0; q < l.length; q += 2) { let a = l[q], b = l[q + 1]; if (b <= camX || a >= camX + vw) continue; const v = Math.sin(w1 + a * .013 + Y * .021) + Math.sin(w2 + Y * .09 + a * .03) * .5, k = Math.round(v * (.35 + wind * .9) * amp * .8); if (!k) continue; a = Math.max(a, camX, camX - k); b = Math.min(b, camX + vw, camX + vw - k); const u = Math.max(a, l[q] + k), v2 = Math.min(b, l[q + 1] + k); for (let x = a; x < u; x++) buf[o + x] = lit[s + l[q]]; for (let x = u, q = s + u - k; x < v2; x++, q++) buf[o + x] = lit[q]; for (let x = Math.max(v2, a); x < b; x++) buf[o + x] = lit[s + l[q + 1] - 1]; } }
  }
  // Figuren: Menschen kommen aus Leute, alles andere aus Wesen[art]. Ergebnis: Liste von { s: Sprite, x, y, z, bias }
  function koerper(f, z) {
    if (f.art === 'mensch') {
      const st = Object.assign({ f: 0 }, z), o = typeof f.aussehen === 'function' ? f.aussehen(T.tag, T.min) : f.aussehen; if (z.vorn && (z.dir & 3) > 1) z.dir = 3 - (z.dir & 3); st.dir = z.dir & 3; if (st.pose === undefined) st.pose = 'stand'; if (st.f === undefined) st.f = 0; const ph = f.ph || (f.ph = hash(f.id.length, f.id.charCodeAt(0), f.id.charCodeAt(1)) * 9 + .1);
      if ((z.geht && st.pose === 'walk' || z.klettert) && z.strecke !== undefined) st.f = z.klettert ? Math.floor(z.strecke * 5) & 7 : Leute.schritt(o, z.strecke, z.eilig);      // 8 Schrittphasen passend zur Schrittlänge
      const p = (zeit * .35 + ph) % 4; st.blink = p > 3.93 || p > 2.2 && p < 2.26 ? 1 : 0; if (z.sleep || z.joy || st.pose === 'lieg') st.blink = 0;
      const redet = z.sprichtMit && z.sprichtMit.wer === f.id && z.sprichtMit.art === 'sag'; if (redet) { st.mouth = [0, 3, 1, 3, 0, 1, 1, 3, 2, 3, 1, 0][Math.floor(T.t * 9 + ph) % 12]; if (!z.geht && !st.item && (st.arm === 'down' || st.arm === 'offer' || !st.arm) && st.pose !== 'lieg') { st.arm = 'rede'; st.f = Math.floor(T.t * 5 + ph) & 15; } } else if (z.sprichtMit && !z.geht && !st.mouth) st.mouth = 0;
      if (!z.effekt && (z.item === 'laterne' || z.item === 'kerze') && Leute.schein) z.effekt = Leute.schein(z); if (z.ort === 'haengematte') st.matte = 1;
      const s = Leute.get(o, st); return s && [{ s, x: z.x, y: z.y, z: z.z, bias: z.bias || 0 }]; }
    const w = typeof Wesen !== 'undefined' && Wesen[f.wesen || f.id]; if (!w) return null; const r = w(z, T, f, P); return !r ? null : Array.isArray(r) ? r : [{ s: r, x: z.x, y: z.y, z: z.z, bias: 0 }];
  }
  function render() {
    grund(); liste = [];
    for (const d of Ding.alle) {
      if (d.wann && !sicher('Ding ' + d.id, () => d.wann(T))) continue; const x = typeof d.x === 'function' ? d.x(T) : d.x, y = typeof d.y === 'function' ? d.y(T) : d.y, z = typeof d.z === 'function' ? d.z(T) : d.z || 0, X = (x - y) * 32 + OX - camX, Y = (x + y) * 16 - z + OY - camY; if (X < -FERN || Y < -FERN || X > vw + FERN || Y > vh + FERN) continue;      // weit außerhalb: gar nicht erst zeichnen lassen
      const s = typeof d.bild === 'function' ? sicher('Ding ' + d.id, () => d.bild(T, d)) : d.bild; if (s && s.w && sichtbar(s, x, y, z)) liste.push({ s, x, y, z, bias: d.bias || 0, ding: d, L: d.schein ? [1, 1, 1] : d.licht ? d.licht(T) : null, flach: d.boden }); }
    liste.sort((a, b) => (b.flach ? 1 : 0) - (a.flach ? 1 : 0)); const figs = [];
    for (const id of Buch.folge) { const f = Buch.figuren[id]; if (f.art === 'stimme') continue; const z = sicher('Figur ' + id, () => Buch.zustand(id, Uhr.tag, Uhr.t)); if (!z || z.versteckt) continue; const q = scr(z.x, z.y, z.z); if (q[0] < camX - 90 || q[0] > camX + vw + 90 || q[1] < camY - 60 || q[1] > camY + vh + 130) continue; const k = sicher('Bild von ' + id, () => koerper(f, z)); if (k) figs.push({ f, z, k }); }
    figs.sort((a, b) => (a.z.pose === 'getragen' ? 1 : 0) - (b.z.pose === 'getragen' ? 1 : 0));      // getragene Kinder nach ihren Trägern
    for (const e of liste) blit(e.s, e.x, e.y, e.z, e.L || Licht.bei(e.x, e.y, e.z), e.bias);
    for (const e of figs) if (!e.z.fliegt && e.z.pose !== 'lieg') schatten(e.z.x, e.z.y, e.f.art === 'mensch' ? e.z.z : Weg.z(e.z.x, e.z.y, e.z.l), e.f.schatten || (e.f.art === 'mensch' ? 13 : 9));
    for (const e of figs) { const L = Licht.bei(e.z.x, e.z.y, e.z.z); for (const k of e.k) { blit(k.s, k.x, k.y, k.z, k.schein ? [1, 1, 1] : L, k.bias || 0, Kamera.folgt === e.f.id); liste.push({ s: k.s, x: k.x, y: k.y, z: k.z, bias: k.bias || 0, fig: e.f }); } }
    for (const d of Ding.alle) if (d.effekt && (!d.wann || d.wann(T))) sicher('Effekt ' + d.id, () => d.effekt(T, P));
    for (const e of figs) if (e.z.effekt) sicher('Effekt ' + e.f.id, () => e.z.effekt(T, P, e.z));
    for (const n of ['Himmel', 'Wasser', 'Luft', 'Lichtspiel', 'Halt', 'Acker', 'Laube']) { const g = Szene.da(n); if (g && g.zeichnen) sicher(n, () => g.zeichnen(T, P)); }
    // Lampenschein und Lichterketten
    for (const h of Kit.halos) { const p = h.p * Licht.helligkeit(h.g); if (p < .02) continue; const [X, Y, d] = scr(h.x, h.y, h.z); glow(X, Y, h.r, h.c, p * .8 * (h.g === 'feuer' || h.g === 'kerze' ? .85 + .15 * Math.sin(zeit * 9 + h.x * 5) : 1), d - 40); }
    for (const b of Kit.bulbs) { const p = Licht.helligkeit(b.g); const [X, Y, d] = scr(b.x, b.y, b.z); if (X < camX - 5 || Y < camY - 5 || X > camX + vw + 5 || Y > camY + vh + 5) continue; if (p < .05) { dot(X, Y, d + 12, mul(b.c, .45)); continue; } const k = p * (.78 + .22 * Math.sin(zeit * 1.7 + b.p)); dot(X, Y, d + 12, mix(b.c, 0xffffff, .55), k); dot(X + 1, Y, d + 12, b.c, k); glow(X, Y, b.s > 1.2 ? 5 : 4, b.c, .34 * k, d - 10); }
    if (T.w.blitz > .02) { const b = T.w.blitz, tr = new Uint8Array(256), tg = new Uint8Array(256), tb = new Uint8Array(256); for (let i = 0; i < 256; i++) { const k = 1 + b * 1.7 * (1 - i / 420); tr[i] = Math.min(255, i * k + b * 14); tg[i] = Math.min(255, i * k * (1 + b * .04) + b * 18); tb[i] = Math.min(255, i * k * (1 + b * .12) + b * 30); } for (let i = 0, n = vw * vh; i < n; i++) { const o = buf[i]; buf[i] = 0xff000000 | tb[o >> 16 & 255] << 16 | tg[o >> 8 & 255] << 8 | tr[o & 255]; } }
    koepfe = new Map(); for (const e of figs) for (const k of e.k) { const Y = (k.x + k.y) * 16 - k.z + OY - k.s.ay + oben(k.s), a = koepfe.get(e.f.id); if (!a || Y < a[1]) koepfe.set(e.f.id, [Math.round((k.x - k.y) * 32) + OX + (e.z.pose === 'lieg' ? (e.z.dir & 1 ? .5 : -.5) * Math.max(0, k.s.w - 34) * .7 : 0), Y]); }
    if (cv) zeige(img, camX, camY);
  }
  let koepfe = new Map();                                 // Scheitel aller gerade gemalten Figuren in Szenenpixeln, für Blasen und Karte
  const oben = s => { if (s.obenFrei === undefined) { let j = 0; if (!s.v0) return 0; while (j < s.h - 1 && s.v1[j] <= s.v0[j]) j++; s.obenFrei = j; } return s.obenFrei; };      // leere Zeilen über dem Kopf
  // Was liegt unter dem Zeiger? { fig } | { ding } | { name, text } | null; Figuren haben etwas Spielraum
  const treffer = (px, py) => trifft(...zuSzene(px, py));
  function trifft(X, Y) {
    const t = (e, r) => { const bx = Math.round((e.x - e.y) * 32) + OX - e.s.ax, by = Math.round((e.x + e.y) * 16 - e.z) + OY - e.s.ay; for (const [a, b] of r ? [[0, 0], [-4, 0], [4, 0], [0, -4], [0, 4], [-7, -5], [7, 5], [7, -5], [-7, 5]] : [[0, 0]]) { const i = Math.round(X + a - bx), j = Math.round(Y + b - by); if (i >= 0 && j >= 0 && i < e.s.w && j < e.s.h && e.s.col[j * e.s.w + i] >= 0) { const d = Math.round(48 * (e.x + e.y) + e.z) + e.bias + e.s.dep[j * e.s.w + i]; if (d >= dep[Math.min(H - 1, Math.max(0, (Y + b) | 0)) * W + Math.min(W - 1, Math.max(0, (X + a) | 0))] - 12) return d; } } return null; };
    let best = null, bd = -1e9; for (const e of liste) if (e.fig) { const d = t(e, 1); if (d !== null && d > bd) { bd = d; best = { fig: e.fig }; } } if (best) return best;
    for (const e of liste) if (e.ding && e.ding.name) { const d = t(e, 0); if (d !== null && d > bd) { bd = d; best = { ding: e.ding, name: e.ding.name, text: typeof e.ding.text === 'function' ? e.ding.text(T) : e.ding.text }; } } if (best) return best;
    const i = (Y | 0) * W + (X | 0), q = G.t.id[i] && PX.infos[G.t.id[i]]; return q ? { name: q.name, text: typeof q.text === 'function' ? q.text(T) : q.text } : null;
  }

  /* ---------- Ablauf ---------- */
  const hoerer = [], takter = []; const beiBild = fn => hoerer.push(fn), beiTakt = fn => takter.push(fn);      // beiTakt: in jedem Bildschirmtakt, auch wenn kein neues Bild gerechnet wird
  let last = 0, taktZeit = 0, rechnen = null, mess = [], traege = 12, flott = 0;
  function frame(ts) {
    requestAnimationFrame(frame); if (malt) return frameMit(ts); if (bereit) { const d = Math.min(.1, (ts - taktZeit) / 1000); taktZeit = ts; for (const f of takter) f(d); if (Kamera.griff) { klemme(); lege(); } } flott = traege < (flott ? 10 : 8); if (!bereit || ts - last < (flott ? 14 : Math.max(30, traege * 1.3))) return;      // schnelle Geräte zeigen 60 Bilder je Sekunde, sonst 30; langsame Geräte bekommen etwas weniger Bilder, damit Tippen und Wischen flüssig bleiben
    dt = Math.min(.1, (ts - last) / 1000); last = ts; schritt(dt);
  }
  function schritt(d) {
    const a = performance.now(); dt = d; zeit += d; Uhr.weiter(d); const min = Buch.uhr(Uhr.t); Licht.setze(Uhr.tag, min, zeit); T = { tag: Uhr.tag, min, t: Uhr.t, w: Licht.T.w };
    kamera(d); leuchte(); Licht.neben(camX + vw / 2, camY + vh / 2, 1); Uhr.sprung = 0; render(); for (const h of hoerer) sicher('Bedienung', () => h(T, d));
    if (rechnen) { const e = performance.now(); while (performance.now() - e < 7) if (rechnen.next().done) { rechnen = null; break; } } const da = performance.now() - a; traege += (Math.min(90, da) - traege) * .06; mess.push(da); if (mess.length > 60) mess.shift();
  }
  const leuchte = () => Licht.auffrischen(camX, camY, vw, vh, Math.min(48, (traege > 30 ? 2 : 5) + 2 * Math.abs(Uhr.tempo)), Uhr.sprung, traege > 30 ? 40 : 20);

  /* ---------- Malen im zweiten Rechenfaden ----------
     Hier vorn laufen Uhr, Kamera und Bedienung. Ein Auftrag je Bild geht an den Helfer, mit dem fertigen Bild kommen die Köpfe der Figuren
     zurück. Kamera und Uhr stehen, bis es da ist; darum passen Bild, Verschiebung und Sprechblasen immer zusammen. */
  let malt = null, unterwegs = 0, leer = [], fragen = new Map(), frageNr = 0;
  function frameMit(ts) {
    if (!bereit) return; const d = Math.min(.1, (ts - taktZeit) / 1000); taktZeit = ts; for (const f of takter) f(d); if (Kamera.griff) { klemme(); lege(); }
    if (unterwegs) { if ((unterwegs += d) > 12) nochmal('einfach'); return; } faellig(ts);      // der Helfer antwortet nicht mehr: ohne ihn weitermachen
  }
  function faellig(ts) { flott = traege < (flott ? 13 : 11); if (ts - last < (flott ? 14 : 30)) return; dt = Math.max(.001, Math.min(.1, (ts - last) / 1000)); last = ts; bestelle(dt); }
  function bestelle(d) {
    zeit += d; Uhr.weiter(d); const min = Buch.uhr(Uhr.t); Licht.setze(Uhr.tag, min, zeit); T = { tag: Uhr.tag, min, t: Uhr.t, w: Licht.T.w }; kamera(d); unterwegs = .001; const s = leer.pop() || null;
    malt.postMessage({ was: 'bild', tag: Uhr.tag, t: Uhr.t, tempo: Uhr.tempo, pause: Uhr.pause, sprung: Uhr.sprung, zeit, dt: d, x: camX, y: camY, w: vw, h: vh, zoom: Kamera.zoom, kx: Kamera.x, ky: Kamera.y, griff: Kamera.griff, folgt: Kamera.folgt, s }, s ? [s] : []); Uhr.sprung = 0;
  }
  function post(e) {
    const m = e.data; if (m.was === 'bild') {
      unterwegs = 0; koepfe = m.koepfe; if (m.s) { zeige(new ImageData(new Uint8ClampedArray(m.s, 0, m.w * m.h * 4), m.w, m.h), m.x, m.y); leer.push(m.s); } for (const h of hoerer) sicher('Bedienung', () => h(T, dt));
      traege += (Math.min(90, m.ms) - traege) * .06; mess.push(m.ms); if (mess.length > 60) mess.shift(); faellig(performance.now()); }
    else if (m.was === 'fern') { if (!fern) { fern = document.createElement('canvas'); fern.id = 'fern'; fern.width = W / GROB; fern.height = H / GROB; cv.before(fern); } fern.getContext('2d', { alpha: false }).putImageData(new ImageData(new Uint8ClampedArray(m.s), W / GROB, H / GROB), 0, 0); }
    else if (m.was === 'antwort') { const f = fragen.get(m.nr); fragen.delete(m.nr); if (f) f(m.h); } else if (m.was === 'fehler') console.error(m.text); }
  // Was liegt unter dem Zeiger? Antwort als Versprechen, weil im zweiten Rechenfaden nachgesehen wird
  function frage(px, py) { if (!malt) { let h = null; try { h = treffer(px, py); } catch (e) { } return Promise.resolve(h); } const [X, Y] = zuSzene(px, py); return new Promise(ok => { const nr = ++frageNr; fragen.set(nr, ok); malt.postMessage({ was: 'frage', nr, X, Y }); }); }
  /* Flugbahnen und Wege eines ganzen Tages entstehen beim ersten Nachfragen und kosten dann spürbar Zeit. Darum in Ruhe vorausrechnen:
     erst den laufenden Tag, dann den nächsten. Liefert true, solange etwas zu tun ist */
  const warm = new Set(); let tauAn = false;
  function waerme() { for (const d of [Uhr.tag, (Uhr.tag + 1) % 7]) for (const id of Buch.folge) { const k = id + d; if (warm.has(k)) continue; warm.add(k); const a = performance.now(); try { Buch.zustand(id, d, 430); } catch (e) { } if (performance.now() - a > 3) return true; } return false; }
  function vorwaermen() { if (tauAn) return; tauAn = true; const los = () => { if (!document.hidden && waerme()) setTimeout(los, 60); else setTimeout(los, 2500); }; setTimeout(los, 30); }
  // Die andere Seite: läuft im Helfer, siehe arbeiter.js
  let neben = 0, malSende = null;
  function dienst(m, sende) {
    malSende = sende;
    if (m.was === 'frage') { let h = null; try { h = trifft(m.X, m.Y); } catch (e) { } sende({ was: 'antwort', nr: m.nr, h: h && (h.fig ? { fig: { id: h.fig.id } } : { name: h.name, text: h.text }) }); return; }
    if (m.was !== 'bild') return; const a = performance.now(); Object.assign(Uhr, { tag: m.tag, t: m.t, tempo: m.tempo, pause: m.pause, sprung: m.sprung }); Object.assign(Kamera, { x: m.kx, y: m.ky, zoom: m.zoom, griff: m.griff, folgt: m.folgt }); zeit = m.zeit; dt = m.dt;
    sicher('Bild', () => { const min = Buch.uhr(Uhr.t); Licht.setze(Uhr.tag, min, zeit); T = { tag: Uhr.tag, min, t: Uhr.t, w: Licht.T.w }; camX = m.x; camY = m.y; puffer(m.w, m.h, m.s); leuchte(); render(); }); const s = speicher, ms = performance.now() - a; speicher = null; traege += (Math.min(90, ms) - traege) * .06;
    sende({ was: 'bild', s, w: m.w, h: m.h, x: m.x, y: m.y, koepfe, ms }, s ? [s] : []); if (!neben) neben = setTimeout(nebenher, 0);
  }
  // Zwischen zwei Bildern den Rest der Karte beleuchten, damit beim Rauszoomen schon alles fertig ist
  let fernZeit = -1e9, fernTag = -1; function nebenher() {
    neben = 0; if (Licht.neben(camX + vw / 2, camY + vh / 2, 2, 5)) { neben = setTimeout(nebenher, 0); return; } if (waerme()) { neben = setTimeout(nebenher, 40); return; } const j = performance.now(); if (j - fernZeit < 4000 && fernTag === Uhr.tag) return; fernZeit = j; fernTag = Uhr.tag;
    const w = W / GROB, h = H / GROB, o = new Uint32Array(w * h), l = Licht.lit; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const q = y * GROB * W + x * GROB, a = l[q] & 0xfcfcfc, b = l[q + 2] & 0xfcfcfc, c = l[q + 2 * W + 1] & 0xfcfcfc, d = l[q + 2 * W + 3] & 0xfcfcfc; o[i] = 0xff000000 | (a >> 2) + (b >> 2) + (c >> 2) + (d >> 2); } malSende({ was: 'fern', s: o.buffer }, [o.buffer]);
  }
  const kann = () => typeof Worker !== 'undefined' && typeof DecompressionStream !== 'undefined' && !/still/.test(location.hash) && !/[?&](einfach|frisch|nur)/.test(location.search);
  const nochmal = wie => location.replace(location.pathname + (location.search ? location.search + '&' : '?') + wie + location.hash);
  // Erst nur anklopfen: verspricht { fertig } mit dem späteren Helfer oder null, wenn der Browser ihn nicht erlaubt. Dann ist noch nichts verloren
  function holeHelfer() {
    let da; const klopft = new Promise(ok => { da = ok; }), fertig = new Promise(ok2 => { const ok = w => { da(w); ok2(w); };
      let w; const nein = e => { console.warn('Ohne zweiten Rechenfaden:', e && (e.message || e.type) || e); if (w) w.terminate(); w = null; ok(null); }; if (!kann()) return ok(null);
      try { w = new Worker('arbeiter.js' + location.search); } catch (e) { return nein(e); } w.onerror = e => { if (!bereit) nein(e); else console.error(e.message); }; w.onmessage = e => { const m = e.data.was; if (m === 'da') { da(w); w.postMessage({ was: 'start', skripte: [...document.scripts].map(s => s.src).filter(s => s && !/\/(ton|ui)\.js/.test(s)), tag: Uhr.tag, t: Uhr.t }); } else if (m === 'bereit') { w.onmessage = post; ok(w); } else if (m === 'ohne') nein(e.data.text); else if (m === 'fehler') console.error(e.data.text); };
      setTimeout(() => { if (w && !w.da) nein('meldet sich nicht'); }, 6000); const alt = w.onmessage; w.onmessage = e => { w.da = 1; alt(e); };
    }); return klopft.then(w => w && { fertig });
  }

  // Zeilenweise Abschnitte mit beweglichem Laub; nur wo ein ganzer Streifen Laub ist, damit nichts ausfranst
  function laubfinden() { laub = new Array(H); const fl = PX.flags, id = G.t.id; for (let y = 0; y < H; y++) { const l = []; let a = -1; for (let x = 0; x <= W; x++) { const j = x < W && fl[id[y * W + x]] & PX.LAUB; if (j && a < 0) a = x; if (!j && a >= 0) { for (let q = a; q < x; q += 46) if (Math.min(x, q + 46) - q > 5) l.push(q, Math.min(x, q + 46)); a = -1; } } laub[y] = l.length ? l : null; } }
  const GEGENDEN = ['Himmel', 'Wasser', 'Luft', 'Tiere', 'Dinge', 'Zukunft', 'Schaukel', 'Roboter', 'Lichtspiel', 'Halt', 'Acker', 'Laube'];
  /* Mit Helfer braucht diese Seite nur den Trockenlauf: Wege, Figuren, Drehbuch. Die Bilddaten bleiben drüben. */
  async function startMit(melde) {
    const kommt = await holeHelfer(), stand = kommt && await Gebacken.stand(); if (!stand) return false; const b = Szene.bauen(stand); let s, i = 0; do { s = b.next(); if (!s.done) { melde(s.value, ++i); await new Promise(r => setTimeout(r)); } } while (!s.done);
    if (!stand.passt()) { console.warn('Gebackenes Bild passt nicht zum Code, baue neu'); nochmal('frisch'); return new Promise(() => { }); }
    const w = await kommt.fertig; if (!w) { nochmal('einfach'); return new Promise(() => { }); }      // der Trockenlauf lässt sich nicht rückgängig machen, darum neu laden
    Weg.bauen(); if (stand.netz === Weg.kennung()) for (const [k, v] of stand.wege) Weg.cache.set(k, v); for (const n of GEGENDEN) { const g = Szene.da(n); if (n !== 'Wasser' && g && g.init) try { g.init(null); } catch (e) { console.warn(n + '.init ohne Bild: ' + e.message); } }
    malt = w; klemme(); Licht.setze(Uhr.tag, Buch.uhr(Uhr.t), 0); bereit = 1; vorwaermen(); requestAnimationFrame(frame); return true;
  }
  async function start(melde = () => { }) {
    if (!helfer && await startMit(melde)) return; const back = typeof Gebacken !== 'undefined' ? await Gebacken.laden() : null, bauen = async fertig => { const b = Szene.bauen(fertig); let s, i = 0; do { s = b.next(); if (!s.done) { melde(s.value, ++i); await new Promise(r => setTimeout(r)); } } while (!s.done); return s.value; };
    if (back) { G = await bauen(back); if (!back.passt()) { if (helfer) throw new Error('Gebackenes Bild passt nicht zum Code'); console.warn('Gebackenes Bild passt nicht zum Code, baue neu'); nochmal('frisch'); return new Promise(() => { }); } } else G = await bauen(null);
    dep = G.t.dep; Weg.bauen(); if (back && back.netz === Weg.kennung()) for (const [k, v] of back.wege) Weg.cache.set(k, v); laubfinden(); for (const n of GEGENDEN) { const g = Szene.da(n); if (g && g.init) sicher(n + '.init', () => g.init(G)); }
    Licht.vorbereiten(G.t, G.h, back && back.schatten); const st = Buch.uhr(Uhr.t); if (!back) { let k = Licht.SONNE.findIndex(q => q.m > st); rechnen = Licht.schatten(k < 0 ? 6 : k); for (let q = 0; q < Orte.H / 32; q++) rechnen.next(); } bereit = 1; Licht.setze(Uhr.tag, st, 0); if (helfer) return; klemme(); if (!/still/.test(location.hash)) vorwaermen(); requestAnimationFrame(frame);
  }
  return { start, schritt, dienst, beiBild, beiTakt, lupe, kleinst, get lahm() { return traege > 24; }, get mitHelfer() { return !!malt; }, get koepfe() { return koepfe; }, treffer, frage, zuSzene, zuSchirm, P, get T() { return T; }, get G() { return G; }, get scale() { return Kamera.zoom / dpr; }, get blick() { return { x: camX, y: camY, w: vw, h: vh }; }, get ms() { return mess.reduce((a, b) => a + b, 0) / (mess.length || 1); }, get liste() { return liste; }, fertigRechnen() { while (rechnen && !rechnen.next().done); rechnen = null; Licht.neu(); } };
})();
