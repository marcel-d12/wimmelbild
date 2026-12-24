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
  function zustand(id, d, t, roh) {
    const f = figuren[id], l = bahn(id, d); Weg.tag = d; if (!l.length) return { weg: 1, versteckt: 1, x: 0, y: 0, z: 0, l: 0, dir: 0 };
    let a = 0, b = l.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (l[m].t0 <= t) a = m; else b = m - 1; } const s = l[a];
    if (s.typ === 'weg') {
      const w = Math.min(s.len, (t - s.t0) * s.v), c = s.cum; let j = 1; while (j < c.length - 1 && c[j] < w) j++; const p = s.pts[j - 1], q = s.pts[j], k = c[j] > c[j - 1] ? (w - c[j - 1]) / (c[j] - c[j - 1]) : 1;
      const o = { x: p[0] + (q[0] - p[0]) * k, y: p[1] + (q[1] - p[1]) * k, z: p[2] + (q[2] - p[2]) * k, l: k > .5 ? q[3] : p[3], dir: richtung(q[0] - p[0], q[1] - p[1]), pose: 'walk', arm: s.opt.gehArm || 'down', item: s.opt.traegt || 0, f: Math.floor(w * 4.4) & 3, geht: 1, eilig: s.opt.eilig, tl: t - s.t0, seg: s, strecke: w };
      if (q[4] === 'leiter') { o.klettert = 1; o.pose = 'leiter'; o.dir = 3; } if (f.flug) { o.z += Math.sin(k * Math.PI) * Math.min(60, s.len * 5) * (s.opt.flach ? 0 : 1); o.fliegt = 1; } if (s.opt.geh) Object.assign(o, s.opt.geh); return o;
    }
    const tl = t - s.t0, r = s.tun ? s.tun.fn(tl, s.opt, f, s, d) || {} : {};
    if (s.typ === 'folgt') {
      if (s.opt.getragen) { const g = zustand(s.opt.folgt, d, t, 1); return { x: g.x, y: g.y, z: g.z + 30, l: g.l, dir: g.dir, pose: 'getragen', arm: 'down', item: 0, f: 0, sleep: 1, geht: 0, tl, seg: s, tunName: s.tun && s.tun.name, versteckt: g.versteckt, bias: g.dir < 2 ? 12 : -12 }; }   // schlafendes Kind auf dem Arm
      const g = zustand(s.opt.folgt, d, Math.max(0, t - (s.opt.abstand || 1.2)), 1), k = Math.min(1, tl / 2), dx = s.opt.dx || 0, dy = s.opt.dy || 0, X = g.x + dx, Y = g.y + dy, frei = g.geht || k < 1;
      return Object.assign({ x: s.ort.x + (X - s.ort.x) * k, y: s.ort.y + (Y - s.ort.y) * k, z: f.flug ? (g.z + (s.opt.hoehe || 60)) : g.geht ? g.z : Weg.z(X, Y, g.l), l: g.l, dir: g.dir, arm: 'down', item: 0, f: g.f, geht: frei, strecke: g.strecke === undefined ? tl * 1.6 : g.strecke, eilig: g.eilig, tl, seg: s, tunName: s.tun && s.tun.name }, frei ? {} : r, { pose: frei ? 'walk' : r.pose || 'stand', versteckt: g.versteckt });
    }
    const p = s.ort, o = Object.assign({ x: p.x, y: p.y, z: p.zz, l: p.l | 0, dir: s.opt.dir !== undefined ? s.opt.dir : p.dir, pose: p.pose || 'stand', arm: 'down', item: 0, f: Math.floor(t * 2) & 1, tl, seg: s, ort: p.name, tunName: s.tun && s.tun.name, versteckt: p.versteckt || s.opt.versteckt }, r);
    if (p.pose === 'sit' && !s.opt.pose && (o.pose === 'knie' || o.pose === 'buecken')) o.pose = 'sit';      // wer auf einer Bank sitzt, bleibt sitzen
    o.x += r.dx || 0; o.y += r.dy || 0; o.z += r.dz || 0;
    if (!roh && f.art === 'mensch' || !roh && f.spricht) { const z = zeileVon(id, d, t); if (z) { o.sprichtMit = z; if (z.wer === id && z.art === 'sag') { o.mouth = Math.floor(t * 7) & 1; if (o.arm === 'down' && !o.item) o.arm = Math.floor(t / 1.3 + z.t0) % 3 === 1 ? 'offer' : 'down'; } if (z.blick && o.pose !== 'lieg' && !s.opt.starr) { const g = z.wer === id ? z.zu : z.wer, w = g && g !== id && figuren[g] && figuren[g].art !== 'stimme' ? zustand(g, d, t, 1) : null; if (w && !w.versteckt && o.pose !== 'sit') o.dir = richtung(w.x - o.x, w.y - o.y); } } }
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
