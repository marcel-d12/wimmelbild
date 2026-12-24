'use strict';
/* Das Drehbuch: Aus Tagesplänen [Uhrzeit, Ort, Tätigkeit, Zusatz] werden Bahnen, aus Szenen Gespräche.
   Der Zustand jeder Figur ist eine reine Funktion von Tag und Zeit. Deshalb kann man jederzeit springen und vorspulen.
   Ein Tag geht von 5:00 bis 24:00 und dauert 900 Sekunden, eine Stunde also rund 47 Sekunden. */
const Buch = (() => {
  const DAUER = 900, VON = 300, BIS = 1440, TAGE = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
  const min = s => { if (typeof s === 'number') return s; const [a, b] = s.split(':'); return a * 60 + +(b || 0); };
  const sek = s => (min(s) - VON) / (BIS - VON) * DAUER, uhr = t => VON + t / DAUER * (BIS - VON);
  const uhrzeit = t => { const m = Math.floor(uhr(t)); return (m / 60 | 0) + ':' + String(m % 60).padStart(2, '0'); };

  /* ---------- Figuren ---------- */
  const figuren = {}, folge = [];
  /* figur({ id, name, art: 'mensch'|'tier'|'maschine'|'stimme', wesen, alter, rolle, bio, aussehen, tempo, traeger })
     wesen: Zeichenart für Nicht-Menschen (siehe tiere.js). traeger: Stimmen ohne Körper sprechen aus einer Figur oder einem Ort */
  function figur(o) { if (figuren[o.id]) Object.assign(figuren[o.id], o); else { figuren[o.id] = Object.assign({ art: 'mensch', tempo: 1.7 }, o); folge.push(o.id); } return figuren[o.id]; }

  /* ---------- Tätigkeiten ---------- */
  const tun = {};
  /* tu(name, text, fn): fn(t, opt, figur, abschnitt { t0, t1 }, tag) -> { pose, arm, item, f, dx, dy, dz, dir, … }; t = Sekunden seit Beginn der Tätigkeit */
  function tu(name, text, fn) { tun[name] = { name, text, fn: typeof fn === 'function' ? fn : () => fn || {} }; }

  /* ---------- Pläne, Szenen, Fälle ---------- */
  const plaene = {}, szenen = [[], [], [], [], [], [], []], faelle = [], bahnen = {}, zeilen = {}, marken = [[], [], [], [], [], [], []];
  // plan(id, tag oder [tage] oder 'alle', [[zeit, ort, tun, opt], …]); ein genauer Tag ersetzt 'alle'
  function plan(id, tag, l) { for (const d of tag === 'alle' ? [0, 1, 2, 3, 4, 5, 6] : [].concat(tag)) { const p = plaene[id] || (plaene[id] = []); if (tag === 'alle' && p[d]) continue; p[d] = l; if (tag === 'alle') p[d].alle = 1; } }
  // zusatz(id, tag, [...]): einzelne Einträge in einen bestehenden Plan schieben; Einträge zwischen ihrem Anfang und bis: 'HH:MM' des letzten entfallen
  const zusaetze = []; function zusatz(id, tag, l, bis) { zusaetze.push({ id, tag, l, bis }); }
  // szene(tag, zeit, 'jorin runa', ['jorin: Text', 'runa: Text', '(jorin) Gedanke'], opt)
  function szene(tag, zeit, wer, text, opt = {}) { for (const d of [].concat(tag)) szenen[d].push({ zeit, wer: typeof wer === 'string' ? wer.split(/\s+/) : wer, text: [].concat(text), opt }); }
  const denk = (tag, zeit, wer, text) => szene(tag, zeit, wer, [].concat(text).map(t => '(' + wer + ') ' + t));
  // fall(tag, { titel, frage, spuren: [[zeit, text, figur oder ort]], loesung: [zeit, text, figur oder ort] })
  function fall(tag, o) { faelle[tag] = o; }
  // marke(tag, zeit, text, wer): besonderer Augenblick auf der Zeitleiste
  function marke(tag, zeit, text, wer) { marken[tag].push({ t: sek(zeit), zeit, text, wer }); }

  /* ---------- Übersetzen ---------- */
  const warn = [];
  const ortVon = (o, jetzt) => { if (!o) return Object.assign({}, jetzt); if (Array.isArray(o)) return { name: null, x: o[0], y: o[1], dir: o[2] || 0, l: o[3] || 0, z: 0 }; return Object.assign({}, Orte.get(o)); };
  const boden = (f, p) => (p.z || 0) + (f.flug ? 0 : Weg.z(p.x, p.y, p.l | 0));
  function tagesplan(id, d) {
    let l = (plaene[id] && plaene[id][d] || []).map(e => [min(e[0]), e[1], e[2], e[3] || {}]);
    for (const z of zusaetze) if (z.id === id && [].concat(z.tag).includes(d)) { const a = min(z.l[0][0]), b = z.bis ? min(z.bis) : min(z.l[z.l.length - 1][0]) + 1; const danach = l.filter(e => e[0] <= b).pop(); l = l.filter(e => e[0] < a || e[0] > b); l.push(...z.l.map(e => [min(e[0]), e[1], e[2], e[3] || {}])); if (z.bis && danach) l.push([b, danach[1], danach[2], danach[3]]); }
    return l.sort((a, b) => a[0] - b[0]);
  }
  function bahn(id, d) {
    const k = id + d; if (bahnen[k]) return bahnen[k]; Weg.tag = d; const f = figuren[id], l = tagesplan(id, d), segs = []; if (!l.length) return bahnen[k] = segs;
    let p = ortVon(l[0][1], null), t = 0; p.zz = boden(f, p);
    l.forEach((e, i) => {
      let t0 = i ? Math.max(t, sek(e[0])) : 0; const opt = e[3], tn = tun[e[2]]; if (!tn) warn.push(`${TAGE[d]} ${uhrzeit(t0)} ${id}: Tätigkeit unbekannt: ${e[2]}`);
      if (i && t - sek(e[0]) > 6) warn.push(`${TAGE[d]} ${uhrzeit(sek(e[0]))} ${id}: ${Math.round(t - sek(e[0]))} s zu spät für ${e[1] || '(hier)'}`);
      if (i && p.mehr && p.versteckt && e[1] && !opt.direkt && !opt.folgt) t0 = Math.max(segs[segs.length - 1].t0 + .1, t0 - p.mehr / ((opt.eilig ? 1.7 : 1) * (opt.tempo || f.tempo)));      // vom weiter entfernten Rand früher los, damit alle pünktlich bleiben
      if (segs.length) segs[segs.length - 1].t1 = t0;            // die vorige Tätigkeit endet, wenn die Figur losgeht
      let q = p; if (i && e[1] && !opt.getragen) { q = ortVon(e[1], p); if (opt.versatz) { q.x += opt.versatz[0]; q.y += opt.versatz[1]; } q.zz = boden(f, q);
        const v = (opt.eilig ? 1.7 : 1) * (opt.tempo || f.tempo), dist = Math.hypot(q.x - p.x, q.y - p.y);
        if (dist > .04 || (q.l | 0) !== (p.l | 0) || Math.abs(q.zz - p.zz) > 2) {
          let pts; if (f.flug || opt.direkt) pts = [[p.x, p.y, p.zz, p.l | 0], [q.x, q.y, q.zz, q.l | 0]]; else { pts = Weg.weg(p, q); if (!pts) { warn.push(`${TAGE[d]} ${uhrzeit(t0)} ${id}: kein Weg nach ${e[1]}`); pts = [[p.x, p.y, p.zz, p.l | 0], [q.x, q.y, q.zz, q.l | 0]]; } else { pts = pts.map(a => a.slice()); pts[0][2] = p.zz; pts[pts.length - 1][2] = q.zz; } }
          if (opt.ueber) { pts = [pts[0]]; let c = p; for (const o of [...opt.ueber, null]) { const n = o ? ortVon(o) : q; const w = f.flug ? [0, [n.x, n.y, o ? boden(f, n) : q.zz, n.l | 0]] : (Weg.weg(c, n) || [0, [n.x, n.y, 0, n.l | 0]]); pts.push(...w.slice(1).map(a => a.slice())); c = n; } pts[pts.length - 1][2] = q.zz; }
          let len = 0; const cum = [0]; for (let j = 1; j < pts.length; j++) { const kl = pts[j][4] === 'leiter'; len += Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]) + (kl ? Math.abs(pts[j][2] - pts[j - 1][2]) / 22 : pts[j][3] !== pts[j - 1][3] ? Math.abs(pts[j][2] - pts[j - 1][2]) / 60 : f.flug ? Math.abs(pts[j][2] - pts[j - 1][2]) / 60 : 0); cum.push(len); }
          const t1 = t0 + len / v; segs.push({ typ: 'weg', t0, t1, pts, cum, len, v, opt, tun: tn, nach: e[1] }); t0 = t1;
        } }
      if (opt.folgt) { q = Object.assign({}, q, { frei: 1 }); }
      segs.push({ typ: opt.folgt ? 'folgt' : 'tun', t0, t1: DAUER, ort: q, opt, tun: tn }); t = t0;
      if (opt.folgt) { const te = i < l.length - 1 ? sek(l[i + 1][0]) : DAUER, s = zustand(opt.folgt, d, Math.max(0, te - (opt.abstand || 1.2)), 1); q = { name: null, x: s.x + (opt.dx || 0), y: s.y + (opt.dy || 0), l: s.l, dir: s.dir, z: 0, zz: s.z }; if (!f.flug) q.zz = Weg.z(q.x, q.y, q.l); }
      p = q;
    });
    return bahnen[k] = segs;
  }

  /* ---------- Zustand zu einem Zeitpunkt ---------- */
  const richtung = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 2) : (dy > 0 ? 1 : 3);
  const sanft = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k), ANLAUF = .3, WENDE = .14;      // Sekunden zum Loslaufen und Anhalten, Sekunden für eine halbe Drehung
  /* Blickrichtung und Schrittmaß je Wegstück: Fast schräge und sehr kurze Stücke behalten die Richtung davor, sonst zappelt die Figur beim Gehen.
     schritt: Schräg auf der Karte ist auf dem Schirm weiter, dort werden die Schritte schneller und länger (weit), damit die Füße nicht rutschen. */
  function wegblick(s) {
    const r = [0], n = s.pts.length, l = []; let alt = -1; s.schritt = [0]; s.weit = [0];
    for (let j = 1; j < n; j++) { const p = s.pts[j - 1], q = s.pts[j], dx = q[0] - p[0], dy = q[1] - p[1], m = Math.max(Math.abs(dx), Math.abs(dy)), zu = [dx, dy, -dx, -dy]; let k = q[4] === 'leiter' ? 3 : richtung(dx, dy); if (alt >= 0 && k !== alt && q[4] !== 'leiter' && zu[alt] > .5 * m) k = alt; r[j] = alt = k; const w = (Math.abs(dx) + Math.abs(dy)) / (Math.hypot(dx, dy) || 1); s.weit[j] = w > 1.2 ? 1 : 0; s.schritt[j] = s.schritt[j - 1] + (s.cum[j] - s.cum[j - 1]) * (w > 1.2 ? 1.2 : 1); }
    for (let lauf = 0; lauf < 8; lauf++) { l.length = 0; for (let j = 1; j < n; j++) { const e = l[l.length - 1], d = s.cum[j] - s.cum[j - 1]; if (e && e.k === r[j]) { e.b = j; e.d += d; } else l.push({ a: j, b: j, d, k: r[j] }); } let kurz = -1; l.forEach((e, i) => { if (l.length > 1 && e.d < .42 * s.v && s.pts[e.a][4] !== 'leiter' && (kurz < 0 || e.d < l[kurz].d)) kurz = i; }); if (kurz < 0) break; const e = l[kurz], v = l[kurz - 1], h = l[kurz + 1], k = (v && h ? (v.d > h.d ? v : h) : v || h).k; for (let j = e.a; j <= e.b; j++) r[j] = k; }
    return s.blick = r;
  }
  // Wo die Tätigkeit endet: Versatz aus Schritten auf der Stelle, der danach auslaufen muss
  const versatz = (s, f, d) => { if (s.ende) return s.ende; const r = s.typ === 'tun' && s.tun && s.tun.fn(s.t1 - s.t0, s.opt, f, s, d) || {}; return s.ende = [r.dx || 0, r.dy || 0, r.dz || 0]; };
  // Redezeit: mehrere Zeilen hintereinander sind ein Atemzug, dazwischen sinken die Arme nicht
  function redezeit(l, i) { const z = l[i]; if (z.b0 === undefined) { z.b0 = z.t0; z.b1 = z.t1 + .15; for (let k = i - 1; k >= 0 && l[k].t0 > z.b0 - 14; k--) if (l[k].szene === z.szene) { if (l[k].wer !== z.wer || l[k].art !== 'sag' || z.b0 - l[k].t1 > 1.2) break; z.b0 = l[k].t0; } for (let k = i + 1; k < l.length && l[k].t0 < z.b1 + 1.2; k++) if (l[k].szene === z.szene) { if (l[k].wer !== z.wer || l[k].art !== 'sag') break; z.b1 = l[k].t1 + .15; } } return z; }
  const RUHT = { down: 1, offer: 1, huefte: 1, verschr: 1, ruecken: 1, taschen: 1, schoss: 1 }, REDE = .3, NACHBLICK = .7;
  // Wann eine Figur an Gesprächen beteiligt ist: Außerhalb davon braucht niemand die Zeilen durchzusehen
  const gespraeche = {}; function redet(id, d, t) {
    const q = zeilenTag(d); let g = gespraeche[d]; if (!g || g.q !== q) { g = gespraeche[d] = { q, l: {} }; for (const z of q) for (const w of z.alle) { const l = g.l[w] || (g.l[w] = []), e = l[l.length - 1]; if (e && z.t0 < e[1] + 1) e[1] = Math.max(e[1], z.szene.t1, z.t1); else l.push([z.t0, Math.max(z.szene.t1, z.t1)]); } }
    const l = g.l[id]; if (!l) return 0; let a = 0, b = l.length; while (a < b) { const m = (a + b) >> 1; if (l[m][0] <= t) a = m + 1; else b = m; } return a && l[a - 1][1] + NACHBLICK > t ? 1 : 0;
  }
  const mund = (o, id, d, t) => { const z = zeileVon(id, d, t); if (z) { o.sprichtMit = z; if (z.wer === id && z.art === 'sag') o.mouth = Math.floor(t * 7) & 1; } return z; };
  function gespraech(o, id, d, t, s, p) {
    if (!redet(id, d, t)) return;
    const z = mund(o, id, d, t), l = zeilenTag(d); let a = 0, b = l.length; while (a < b) { const m = (a + b) >> 1; if (l[m].t0 <= t) a = m + 1; else b = m; }
    let zb = z, rz = null; for (let i = a - 1; i >= 0 && i > a - 14; i--) { const q = l[i]; if (!zb && q.alle.includes(id) && q.szene.t1 + NACHBLICK > t) zb = q; if (!rz && q.wer === id && q.art === 'sag' && redezeit(l, i).b1 > t) rz = q; }      // in der Pause zwischen zwei Zeilen weiter hinsehen
    if (zb && zb.blick && o.pose !== 'lieg' && !s.opt.starr) { const g = zb.wer === id ? zb.zu : zb.wer, w = g && g !== id && figuren[g] && figuren[g].art !== 'stimme' ? zustand(g, d, t, 1) : null; if (w && !w.versteckt && o.pose !== 'sit' && p.pose !== 'sit') { const dx = w.x - o.x, dy = w.y - o.y, m = Math.max(Math.abs(dx), Math.abs(dy)); if (![dx, dy, -dx, -dy].some((v, k) => k === (o.dir & 3) && v > .72 * m)) o.dir = richtung(dx, dy); } }
    if (rz && RUHT[o.arm] && !o.item && !o.sleep && (o.pose === 'stand' || o.pose === 'sit' || o.pose === 'floor')) {      // die Hände reden mit: weich aus der Ruhehaltung heraus und wieder zurück
      const k = Math.min(1, (t - rz.b0) / REDE, (rz.b1 - t) / REDE), v = o.von && (o.ueb || 0) < .5 ? o.von : o; if (k > .04 && !v.item) { if (k < .97) { o.von = { arm: v.arm, item: 0, f: v.f || 0 }; o.ueb = Math.round(sanft(k) * 6) / 6; } else if (!o.posevon) o.von = o.ueb = undefined; o.arm = 'rede'; o.f = ((t - rz.b0) * 4.6 + Math.floor(rz.b0 * 3) % 4 * 4) % 16; o.last = 0; }
    }
  }
  // roh: 1 = nur Lage und Haltung, ohne Gespräch; 2 = ohne die Zwischenschritte beim Umdrehen
  function zustand(id, d, t, roh) {
    const o = lage(id, d, t, roh), s = o.seg, f = figuren[id]; if (roh || o.versteckt || f.art !== 'mensch') return o; o.wer = id;
    // Halbe Drehung: kurz nach vorn schauen, statt von einem Bild zum nächsten umzukippen
    if (o.pose !== 'lieg' && o.pose !== 'getragen' && (o.geht || o.sprichtMit || o.tl < WENDE || t < WENDE || s.dreht || (s.dreht = s.tun && s.tun.dreht) || redet(id, d, t) || redet(id, d, t - WENDE))) { const v = lage(id, d, Math.max(0, t - WENDE), 2); if (!v.versteckt && v.pose !== 'lieg' && ((o.dir - v.dir) & 3) === 2) o.dir = o.dir & 1 ? 0 : 1; }
    return o;
  }
  function lage(id, d, t, roh) {
    const f = figuren[id], l = bahn(id, d), mensch = f.art === 'mensch'; Weg.tag = d; if (!l.length) return { weg: 1, versteckt: 1, x: 0, y: 0, z: 0, l: 0, dir: 0 };
    let a = 0, b = l.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (l[m].t0 <= t) a = m; else b = m - 1; } const s = l[a]; if (s.davor === undefined) l.forEach((q, i) => { q.davor = l[i - 1] || null; q.danach = l[i + 1] || null; });
    if (s.typ === 'weg') {
      const T = s.t1 - s.t0, tw = Math.min(T, t - s.t0), ta = mensch && !f.flug && T > .02 ? Math.min(ANLAUF, T / 2) : 0, V = ta ? s.len / (T - ta) : s.v;      // Menschen laufen weich los und bleiben weich stehen, Ankunft wie im Plan
      const w = Math.max(0, Math.min(s.len, !ta ? tw * s.v : tw < ta ? V * tw * tw / 2 / ta : tw > T - ta ? s.len - V * (T - tw) ** 2 / 2 / ta : V * (tw - ta / 2))), c = s.cum; let j = 1; while (j < c.length - 1 && c[j] < w) j++; const p = s.pts[j - 1], q = s.pts[j], k = c[j] > c[j - 1] ? (w - c[j - 1]) / (c[j] - c[j - 1]) : 1;
      const o = { x: p[0] + (q[0] - p[0]) * k, y: p[1] + (q[1] - p[1]) * k, z: p[2] + (q[2] - p[2]) * k, l: k > .5 ? q[3] : p[3], dir: mensch ? (s.blick || wegblick(s))[j] : richtung(q[0] - p[0], q[1] - p[1]), pose: 'walk', arm: s.opt.gehArm || 'down', item: s.opt.traegt || 0, f: Math.floor(w * 4.4) & 3, geht: 1, eilig: s.opt.eilig, tl: t - s.t0, seg: s, strecke: w };
      if (ta) {                                          // gang: wie weit die Beine schon ausgreifen; takt: Strecke, nach der sich die Schritte richten (läuft beim Loslaufen gleichmäßig, die Schritte sind nur kleiner)
        o.gang = Math.max(0, Math.min(1, tw / ta, (T - tw) / ta)); o.takt = s.schritt[j - 1] + (s.schritt[j] - s.schritt[j - 1]) * k + V * tw - w; o.weit = s.weit[j];
        const D = s.davor, N = s.danach, bett = q => s.v < 5 && q && q.ort && q.ort.pose === 'lieg' && q.ort.z > 0; if (bett(N) && j === c.length - 1) o.z = p[2]; if (bett(D) && j === 1) o.z = q[2];      // nicht auf die Matratze steigen, sondern davor stehen bleiben
        if (D && D.typ === 'tun' && !bett(D)) { const v = versatz(D, f, d), e = 1 - sanft(tw / Math.min(T, .5 + Math.hypot(v[0], v[1]))); if (e > 0 && (v[0] || v[1] || v[2])) { o.x += v[0] * e; o.y += v[1] * e; o.z += v[2] * e; } }
        if (tw < REDE) { const vi = D && D.typ === 'tun' && Buch.traegt ? Buch.traegt(D, f, d) : 0, bleibt = o.item && vi === o.item ? o.item : 0; if (bleibt !== o.item || o.arm !== 'down' || o.eilig && !o.item) { o.von = { arm: 'down', item: bleibt, f: 0 }; o.ueb = Math.round(sanft(tw / REDE) * 6) / 6; } }
      }
      if (q[4] === 'leiter') { o.klettert = 1; o.pose = 'leiter'; o.dir = 3; } if (f.flug) { o.z += Math.sin(k * Math.PI) * Math.min(60, s.len * 5) * (s.opt.flach ? 0 : 1); o.fliegt = 1; } if (s.opt.geh) Object.assign(o, s.opt.geh); if (mensch && roh !== 1) mund(o, id, d, t); return o;
    }
    const tl = t - s.t0, r = s.tun ? s.tun.fn(tl, s.opt, f, s, d) || {} : {};
    if (s.typ === 'folgt') {
      if (s.opt.getragen) { const g = lage(s.opt.folgt, d, t, 1), k = sanft(tl / (.35 + .3 * Math.hypot(s.ort.x - g.x, s.ort.y - g.y))), m = (a, b) => a + (b - a) * k; return { x: m(s.ort.x, g.x), y: m(s.ort.y, g.y), z: m(s.ort.zz, g.z + 30), l: g.l, dir: g.dir, pose: 'getragen', arm: 'down', item: 0, f: 0, sleep: 1, geht: 0, tl, seg: s, tunName: s.tun && s.tun.name, versteckt: g.versteckt, bias: g.dir < 2 ? 12 : -12 }; }   // schlafendes Kind auf dem Arm
      const ab = s.opt.abstand || 1.2, dx = s.opt.dx || 0, dy = s.opt.dy || 0; if (s.anlauf === undefined) { let e = .2; const v = f.tempo * 1.3, bis = Math.min(12, (s.t1 - s.t0) * .9); for (; e < bis; e += .2) { const g = lage(s.opt.folgt, d, Math.max(0, s.t0 + e - ab), 1); if (Math.hypot(g.x + dx - s.ort.x, g.y + dy - s.ort.y) < e * v) break; } s.anlauf = e; }      // erst einmal hinlaufen, so lange wie nötig
      const g = lage(s.opt.folgt, d, Math.max(0, (tl < s.anlauf ? s.t0 + s.anlauf : t) - ab), 1), k = Math.min(1, tl / s.anlauf), X = g.x + dx, Y = g.y + dy, hin = k < 1 && Math.hypot(X - s.ort.x, Y - s.ort.y) > .15, frei = g.geht || hin, m = (a, b) => a + (b - a) * k, z1 = f.flug ? (g.z + (s.opt.hoehe || 60)) : g.geht ? g.z : Weg.z(X, Y, g.l); let halt = 9; if (!frei) { if (g.tl !== undefined) halt = Math.min(g.tl, tl - s.anlauf); }
      const e = Object.assign({ x: m(s.ort.x, X), y: m(s.ort.y, Y), z: mensch ? m(s.ort.zz, z1) : z1, l: g.l, dir: hin ? richtung(X - s.ort.x, Y - s.ort.y) : g.dir, arm: 'down', item: 0, f: g.f, geht: frei, strecke: hin || g.strecke === undefined ? tl * f.tempo * 1.3 : g.strecke, eilig: g.eilig, tl, seg: s, tunName: s.tun && s.tun.name }, frei ? {} : r, { pose: frei ? 'walk' : r.pose || 'stand', versteckt: g.versteckt });
      if (mensch && frei) { e.gang = hin ? Math.max(g.gang || 0, Math.min(1, tl / ANLAUF, (s.anlauf - tl) / ANLAUF)) : g.gang; e.takt = hin ? tl * f.tempo * 1.3 : g.takt; e.weit = g.weit; const u = hin ? 9 : g.tl; if (u < REDE && (r.arm || 'down') !== 'down' && tl > s.anlauf + REDE) { e.von = r.von && r.ueb < .5 ? r.von : { arm: r.arm, item: r.item || 0, f: r.f || 0 }; e.ueb = Math.round(sanft(u / REDE) * 6) / 6; } }
      else if (mensch && halt < REDE && halt >= 0 && !r.von) { const u = Math.round(sanft(halt / REDE) * 6) / 6; e.von = { arm: 'down', item: 0, f: 0 }; e.ueb = u; if (e.pose !== 'stand') { e.posevon = 'stand'; e.poseueb = u; } }
      if (mensch && roh !== 1) { if (frei) mund(e, id, d, t); else gespraech(e, id, d, t, s, s.ort); } return e;
    }
    const p = s.ort, o = Object.assign({ x: p.x, y: p.y, z: p.zz, l: p.l | 0, dir: s.opt.dir !== undefined ? s.opt.dir : p.dir, pose: p.pose || 'stand', arm: 'down', item: 0, f: Math.floor(t * 2) & 1, tl, seg: s, ort: p.name, tunName: s.tun && s.tun.name, versteckt: p.versteckt || s.opt.versteckt }, r);
    if (p.pose === 'sit' && !s.opt.pose && (o.pose === 'knie' || o.pose === 'buecken')) o.pose = 'sit';      // wer auf einer Bank sitzt, bleibt sitzen
    o.x += r.dx || 0; o.y += r.dy || 0; o.z += r.dz || 0; if (r.dir !== undefined) s.dreht = 1;
    if (mensch && tl < .5 && s.davor && s.davor.typ === 'tun') { const v = versatz(s.davor, f, d), e = 1 - sanft(tl / .5); o.x += v[0] * e; o.y += v[1] * e; o.z += v[2] * e; }
    if (roh !== 1 && (mensch || f.spricht)) gespraech(o, id, d, t, s, p);
    return o;
  }

  /* ---------- Sprechzeilen ---------- */
  const dauer = s => Math.max(1.9, .9 + s.length * .056);
  function zeilenTag(d) {
    if (zeilen[d]) return zeilen[d]; const l = [];
    for (const s of szenen[d]) {
      let t = sek(s.zeit), vor = null; const koerper = s.wer.filter(w => figuren[w] && figuren[w].art !== 'stimme');
      for (const z of s.text) {
        let m = /^\((\w+)\)\s*(.*)$/s.exec(z), wer, text, art = 'sag'; if (m) { wer = m[1]; text = m[2]; art = 'denk'; } else { m = /^(\w+):\s*(.*)$/s.exec(z); if (!m) { if (/^\.+$/.test(z)) { t += z.length * .8; continue; } warn.push(`${TAGE[d]} ${s.zeit}: Zeile ohne Sprecher: ${z}`); continue; } wer = m[1]; text = m[2]; }
        if (!figuren[wer]) { warn.push(`${TAGE[d]} ${s.zeit}: Sprecher unbekannt: ${wer}`); continue; }
        if (figuren[wer].art === 'stimme') art = 'ki'; const t1 = t + (s.opt.takt || 1) * dauer(text); l.push({ t0: t, t1, wer, text, art, alle: s.wer.includes(wer) ? s.wer : [...s.wer, wer], zu: vor && vor !== wer ? vor : koerper.find(k => k !== wer), blick: art === 'sag' && !s.opt.starr, szene: s }); if (art === 'sag') vor = wer; t = t1 + .25;
      }
      s.t0 = sek(s.zeit); s.t1 = t;
    }
    l.sort((a, b) => a.t0 - b.t0); return zeilen[d] = l;
  }
  // Zeile, die diese Figur gerade sagt oder hört
  function zeileVon(id, d, t) { const l = zeilenTag(d); let a = 0, b = l.length; while (a < b) { const m = (a + b) >> 1; if (l[m].t0 <= t) a = m + 1; else b = m; } let best = null; for (let i = a - 1; i >= 0 && i > a - 14; i--) if (l[i].t1 >= t && l[i].alle.includes(id)) { if (l[i].wer === id) return l[i]; best = best || l[i]; } return best; }
  const jetzt = (d, t) => szenen[d].filter(s => { zeilenTag(d); return s.t0 <= t && s.t1 >= t; });

  /* ---------- Prüfen ---------- */
  function pruefen(d) {
    warn.length = 0; delete zeilen[d]; for (const id of folge) delete bahnen[id + d]; zeilenTag(d);
    for (const id of folge) { if (figuren[id].art === 'stimme') continue; const l = bahn(id, d), m = bahn(id, (d + 1) % 7); if (l.length && m.length) { const e = zustand(id, d, DAUER - .1, 1), a = zustand(id, (d + 1) % 7, 0, 1); if (!e.versteckt && !a.versteckt && Math.hypot(e.x - a.x, e.y - a.y) > 1.5) warn.push(`${TAGE[d]} ${id}: endet bei ${e.x.toFixed(1)}/${e.y.toFixed(1)}, beginnt morgen bei ${a.x.toFixed(1)}/${a.y.toFixed(1)}`); if (e.versteckt !== a.versteckt && !(e.versteckt && a.versteckt)) if (!!e.versteckt !== !!a.versteckt) warn.push(`${TAGE[d]} ${id}: am Tagesende ${e.versteckt ? 'weg' : 'da'}, am nächsten Morgen ${a.versteckt ? 'weg' : 'da'}`); } }
    for (const s of szenen[d]) { const da = s.wer.filter(w => figuren[w] && figuren[w].art !== 'stimme').map(w => [w, zustand(w, d, s.t0 + .1, 1), zustand(w, d, s.t1 - .1, 1)]); for (const [w, a, b] of da) { if (a.versteckt || b.versteckt) warn.push(`${TAGE[d]} ${s.zeit} Szene: ${w} ist nicht da`); else if ((a.geht || b.geht) && !s.opt.gehend) warn.push(`${TAGE[d]} ${s.zeit} Szene: ${w} läuft noch (${a.geht ? 'Anfang' : 'Ende'})`); } for (let i = 1; i < da.length; i++) { const e = Math.hypot(da[i][1].x - da[0][1].x, da[i][1].y - da[0][1].y); if (e > (s.opt.weit || 7)) warn.push(`${TAGE[d]} ${s.zeit} Szene: ${da[0][0]} und ${da[i][0]} stehen ${e.toFixed(1)} Kacheln auseinander`); } }
    const l = zeilenTag(d); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length && l[j].t0 < l[i].t1; j++) if (l[j].szene !== l[i].szene && l[j].alle.some(w => l[i].alle.includes(w))) warn.push(`${TAGE[d]} ${uhrzeit(l[j].t0)}: zwei Szenen gleichzeitig für ${l[j].alle.filter(w => l[i].alle.includes(w)).join(', ')}`);
    return [...new Set(warn)];
  }
  return { DAUER, VON, BIS, TAGE, min, sek, uhr, uhrzeit, figuren, folge, figur, tun, tu, plaene, plan, zusatz, szene, szenen, denk, fall, faelle, marke, marken, bahn, zustand, zeileVon, zeilenTag, jetzt, pruefen, richtung };
})();
