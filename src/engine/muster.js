// Begegnungs-Baukasten: wiederverwendbare Muster für Interaktionen zwischen Figuren.
//
// Statt jede Begegnung Schritt für Schritt zu schreiben, beschreibt man nur, WER, WANN, WO und WAS gesagt wird.
// Der Baukasten rechnet Wege, Blickrichtungen, Sprechzeiten und den Rückweg selbst aus und stellt danach den
// Zustand wieder her, den die Figur ohne die Begegnung gehabt hätte (Ort, Sitzen, Tragen, Kleidung, Tätigkeit).
//
//   treffen({ id, titel, beschreibung, t: '2:10', wer: ['gerda', 'tomasz'], ort: [12, 30], zeilen: [...] })
//     Alle gehen zu ort (ohne ort: die anderen kommen zur ersten Figur), reden, gehen zurück.
//   plausch({ id, titel, t, wer: ['a', 'b'], zeilen })   Wer schon beieinander steht oder sitzt, redet nur.
//   kette({ id, titel, beschreibung, glieder: [{ t, wer, ort?, zeilen }, ...] })
//     Mehrere Treffen nacheinander, z.B. ein Gerücht, das über den Markt wandert.
//
// Zeilen eines Gesprächs:
//   ['gerda', 'Text']                          Gerda sagt etwas (Dauer aus der Textlänge)
//   ['gerda', 'Text', { tu: 'lachen' }]        mit anderer Geste (lachen, winken, nicken, reden …)
//   ['gerda', { ki: 'Text' }]                  Gerdas KI antwortet (auch { denk: … })
//   ['gerda', { gibt: 'brot', an: 'tomasz' }]  Gerda reicht Tomasz ein Brot (traegt wechselt)
//   ['gerda', { tu: 'reichen', dauer: 2 }]     nur eine Geste
//   ['pause', 2]                               zwei Sekunden Stille
//   Zeilen-Optionen: blick ('NO', [x, y], 'figur', false), dauer, traegt, taetigkeit
// ruhen: ['bernd'] – Bernd bleibt, wie er ist (schläft weiter, arbeitet weiter) und wird nur angesprochen.
// Weitere Felder: tempo: 2.2 (eilig, Kacheln pro Sekunde), mit: { tomasz: 'lampe' } (bringt etwas mit), taetigkeit: { id: 'Text' }, plaetze: [[x, y], …]
// Eine Figur allein geht auch, z.B. für ein Gespräch mit der eigenen KI: plausch({ wer: ['mats'], zeilen: […] })
//
// Die Figuren müssen am Anfang und am Ende des Zeitfensters stehen oder sitzen (nicht unterwegs sein) und dürfen
// in keiner anderen Begegnung stecken. Sonst warnt das Prüfskript („… ist nicht frei“).
// Passende Fenster zeigt: node tools/frei.mjs [--jena] figur [figur2]

const STILLE = new Set(['stehen', 'sitzen', 'handy', 'sitzhandy', 'lesen', 'nicken', 'schlafen', 'liegen', 'essen', 'stehessen', 'trinken', 'sitzreden', 'reden', 'sitzlachen', 'lachen', 'winken', 'scannen', 'schreiben', 'malen', 'zeichnen', 'warten']);
const plaene = new WeakMap();

const sprechDauer = (text) => Math.max(2.2, Math.min(5.5, text.length * 0.062));

// Ein Gespräch ab t0: gibt { schritte: { id: [...] }, ende } zurück
export function gespraech(zeilen, t0, wer, ruhen = new Set()) {
  const schritte = Object.fromEntries(wer.map(id => [id, []]));
  let t = t0;
  let letzter = wer[1] || wer[0];
  // Zu Beginn sehen sich alle an (der Erste den Zweiten, alle anderen den Ersten)
  for (const id of wer) if (!ruhen.has(id)) schritte[id].push({ t, blick: id === wer[0] ? wer[1] || 'S' : wer[0], tu: 'stehen' });
  t += .4;
  for (const z of zeilen) {
    const [id, a, b] = z;
    if (id === 'pause') { t += +a || 1; continue; }
    if (!schritte[id]) continue;
    const opt = typeof a === 'object' && a ? a : { ...(b || {}), sag: a };
    const anderer = opt.an || (id === letzter ? wer.find(x => x !== id) : letzter) || wer.find(x => x !== id);
    const text = opt.sag || opt.ki || opt.denk || '';
    if (opt.gibt) {
      const ziel = opt.an || anderer;
      schritte[id].push({ t, blick: ziel, tu: 'reichen', dauer: 1.8, ...(text ? { sag: text, blase: sprechDauer(text) + .5 } : {}) });
      schritte[ziel].push({ t: t + .2, blick: id, tu: 'reichen', dauer: 1.6 });
      schritte[id].push({ t: t + 1.6, traegt: null });
      schritte[ziel].push({ t: t + 1.6, traegt: opt.gibt });
      t += Math.max(2.2, text ? sprechDauer(text) : 0) + .4;
      letzter = id;
      continue;
    }
    const d = opt.dauer || (text ? sprechDauer(text) : 2);
    const s = { t, tu: opt.tu || (opt.ki || opt.denk ? 'stehen' : 'reden'), dauer: d };
    if (opt.blick !== false) s.blick = opt.blick || (opt.ki ? undefined : anderer);
    // Wer ruht (schläft, arbeitet weiter), behält Haltung und Blick, außer die Zeile sagt etwas anderes
    if (ruhen.has(id)) { if (!opt.tu) { delete s.tu; delete s.dauer; } if (!opt.blick) delete s.blick; }
    if (s.blick === undefined) delete s.blick;
    if (opt.sag) s.sag = opt.sag; else if (opt.ki) s.ki = opt.ki; else if (opt.denk) s.denk = opt.denk;
    if (text) s.blase = d + .6;
    if (opt.traegt !== undefined) s.traegt = opt.traegt;
    if (opt.taetigkeit) s.taetigkeit = opt.taetigkeit;
    schritte[id].push(s);
    // Zuhörer nicken ab und zu (fest, nicht zufällig: gleiche Zeile, gleiche Geste)
    if (text && !opt.ki && !opt.denk && text.length % 3 === 0) {
      for (const o of wer) if (o !== id && !ruhen.has(o)) schritte[o].push({ t: t + d * .5, tu: 'nicken', dauer: 1.2 });
    }
    t += d + .4;
    if (!opt.ki && !opt.denk) letzter = id;
  }
  return { schritte, ende: t };
}

// Freie Nachbarkacheln um einen Ort, die nächstgelegene zuerst
function plaetzeUm(ort, ctx, anzahl, von) {
  const R = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [0, 2], [-2, 0], [0, -2]];
  const out = [];
  const belegt = new Set();
  for (let i = 0; i < anzahl; i++) {
    const v = von[i];
    let best = null, bd = Infinity;
    for (const [dx, dy] of R) {
      const p = [ort[0] + dx, ort[1] + dy];
      const k = p.join(',');
      if (belegt.has(k) || !ctx.frei(p[0], p[1])) continue;
      const d = Math.hypot(p[0] - v[0], p[1] - v[1]);
      if (d < bd) { bd = d; best = p; }
    }
    if (!best) best = [ort[0] + 1 + i, ort[1]];
    belegt.add(best.join(','));
    out.push(best);
  }
  return out;
}

// Den Plan einer Begegnung einmal pro Durchlauf berechnen
function plan(def, ctx) {
  let m = plaene.get(ctx);
  if (!m) plaene.set(ctx, m = new Map());
  if (m.has(def)) return m.get(def);
  const p = baue(def, ctx);
  m.set(def, p);
  return p;
}

function baue(def, ctx) {
  const t0 = typeof def.t === 'function' ? def.t(ctx) : zeitZahl(def.t);
  const wer = def.wer;
  const ablauf = Object.fromEntries(wer.map(id => [id, []]));
  if (!ctx.wo) return { zeit: [t0, t0 + 1], ablauf: {}, warn: ['Baukasten braucht ctx.wo'] };
  const st = Object.fromEntries(wer.map(id => [id, ctx.wo(id, t0)]));
  const zeilen = typeof def.zeilen === 'function' ? def.zeilen(ctx) : def.zeilen;
  let start = t0;
  const ziele = {};
  if (def.art === 'plausch') {
    for (const id of wer) ziele[id] = st[id].pos;
  } else {
    // Wer geht wohin? Mit ort: alle dorthin. Ohne: die anderen zur ersten Figur.
    const anker = def.ort || st[wer[0]].pos;
    const gehen = def.ort ? wer : wer.slice(1);
    if (!def.ort) ziele[wer[0]] = st[wer[0]].pos;
    const pl = plaetzeUm(anker, ctx, gehen.length, gehen.map(id => st[id].pos));
    if (def.ort && def.ort.length === 2 && ctx.frei(anker[0], anker[1])) { pl.pop(); pl.unshift(anker); }
    gehen.forEach((id, i) => { ziele[id] = def.plaetze?.[i] || pl[i]; });
    let ankunft = t0;
    for (const id of gehen) {
      const s = st[id];
      const tempo = def.tempo || ctx.figur(id)?.tempo;
      const d = ctx.weg(s.pos, ziele[id], tempo);
      const schritt = { t: t0, geh: ziele[id], taetigkeit: def.taetigkeit?.[id] || def.titel, ...(def.tempo ? { tempo: def.tempo } : {}) };
      const mensch = (ctx.figur(id)?.art || 'mensch') === 'mensch';
      if (mensch && s.hoehe > .5) schritt.hoehe = 0; // Aufstehen rechnet das Drehbuch selbst davor
      if (s.versteckt) schritt.versteckt = false;
      if (s.schirm && def.schirm !== false) schritt.schirm = s.schirm;
      if (def.mit?.[id] !== undefined) schritt.traegt = def.mit[id];
      ablauf[id].push(schritt);
      ankunft = Math.max(ankunft, schritt.t + d);
    }
    start = ankunft + .5;
  }
  // Wer bleibt, wo er ist, kommt höchstens an die Haustür (versteckt → sichtbar)
  const ruhen = new Set(def.ruhen || []);
  for (const id of wer) if (!ablauf[id].length && !ruhen.has(id)) {
    const s = { t: t0, taetigkeit: def.taetigkeit?.[id] || def.titel };
    if (st[id].versteckt) s.versteckt = false;
    if (def.mit?.[id] !== undefined) s.traegt = def.mit[id];
    ablauf[id].push(s);
  }
  const g = gespraech(zeilen, start, wer, ruhen);
  for (const id of wer) ablauf[id].push(...g.schritte[id]);
  let ende = g.ende + .3;
  // Zurück an den Platz, an dem die Figur ohne die Begegnung jetzt wäre (zweimal schätzen, weil der Rückweg
  // selbst Zeit kostet), dann den Zustand von dort übernehmen
  let fertig = ende;
  const rueck = {}, heim = {};
  for (const id of wer) {
    const tempo = def.tempo || ctx.figur(id)?.tempo;
    let t = ende, p = ctx.wo(id, ende).pos;
    for (let i = 0; i < 2; i++) {
      t = ende + (p[0] === ziele[id][0] && p[1] === ziele[id][1] ? 0 : ctx.weg(ziele[id], p, tempo));
      p = ctx.wo(id, t + .3).pos;
    }
    heim[id] = p;
    if (p[0] !== ziele[id][0] || p[1] !== ziele[id][1]) ablauf[id].push({ t: ende, geh: p, ...(def.tempo ? { tempo: def.tempo } : {}) });
    rueck[id] = ende + (p[0] === ziele[id][0] && p[1] === ziele[id][1] ? 0 : ctx.weg(ziele[id], p, tempo));
    fertig = Math.max(fertig, rueck[id]);
  }
  const bis = fertig + .3;
  const warn = [];
  if (def.art === 'plausch') for (const id of wer.slice(1)) {
    const a = st[wer[0]].pos, b = st[id].pos;
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) > (def.abstand || 4)) warn.push(`${id} ist zu weit weg von ${wer[0]} (${a} / ${b})`);
  }
  for (const id of wer) {
    const zu = ctx.wo(id, bis);
    const f = ctx.ruhig(id, t0, bis);
    if (f) warn.push(`${id} ist von ${fmtZ(t0)} bis ${fmtZ(bis)} nicht frei (${f})`);
    if (zu.pos[0] !== heim[id][0] || zu.pos[1] !== heim[id][1]) warn.push(`${id} kommt nicht rechtzeitig an [${zu.pos}] zurück`);
    if (ruhen.has(id)) continue;
    const t = rueck[id] + .05;
    const s = { t, blick: zu.face, traegt: zu.traegt, kleid: zu.kleid, schirm: zu.schirm, taetigkeit: zu.taetigkeit };
    if (STILLE.has(zu.anim)) s.tu = zu.anim;
    if (zu.hoehe > .5 && zu.hoehe !== st[id].hoehe || zu.hoehe > .5 && (ctx.figur(id)?.art || 'mensch') === 'mensch' && def.art !== 'plausch') s.hoehe = zu.hoehe;
    if (zu.versteckt) s.versteckt = true;
    ablauf[id].push(s);
  }
  // Passt die Begegnung heute nicht (anderes Wetter, anderer Tagesablauf), fällt sie aus, wie im echten Leben.
  // Das Prüfskript listet Ausfälle je Tag. Mit pflicht: true wird daraus eine Warnung.
  if (warn.length && !def.pflicht) return { zeit: [t0, t0], ablauf: {}, warn: [], ausfall: warn };
  return { zeit: [t0, Math.max(bis, ...Object.values(rueck).map(x => x + .2))], ablauf, warn };
}

const zeitZahl = (v) => {
  if (typeof v === 'number') return v;
  const m = String(v).match(/^(\d+):(\d{1,2}(?:\.\d+)?)$/);
  return m ? +m[1] * 60 + +m[2] : +v;
};
const fmtZ = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

function begegnung(def) {
  return {
    id: def.id,
    titel: def.titel,
    beschreibung: def.beschreibung || '',
    muster: true,
    still: def.still,
    wenn: def.wenn,
    zeit: (ctx) => plan(def, ctx).zeit,
    ablauf: (ctx) => plan(def, ctx).ablauf,
    warnungen: (ctx) => plan(def, ctx).warn,
    ausfall: (ctx) => plan(def, ctx).ausfall,
  };
}

export const treffen = (def) => begegnung({ ...def, art: 'treffen' });
export const plausch = (def) => begegnung({ ...def, art: 'plausch' });
export const kette = ({ id, titel, beschreibung, glieder, wenn }) => glieder.map((g, i) => begegnung({
  art: g.ort === undefined && g.plausch ? 'plausch' : 'treffen',
  ...g, id: `${id}-${i + 1}`, titel: g.titel || `${titel} (${i + 1}/${glieder.length})`, beschreibung: g.beschreibung || beschreibung, wenn: g.wenn || wenn,
}));

// ---------- Kurzes Grüßen, wenn sich Wege kreuzen ----------
// Nach dem Kompilieren: Läuft eine Figur an einer anderen vorbei (Abstand unter 2,2 Kacheln), grüßt sie,
// die andere antwortet. Wer sich kennt, nennt den Vornamen. Fremde grüßen sich nur, wenn die Welt es erlaubt
// (im Dorf ja, in der Stadt nein). Kein Gruß, wenn eine der beiden gerade spricht oder versteckt ist.
// Einstellung in der Welt: gruesse: { kennen: (a, b) => bool, fremde: bool, uhr: (t) => Stunde }
export function gruesse(comp, world, posAt, stateAt) {
  const cfg = world.gruesse;
  if (!cfg) return 0;
  const L = comp.loop;
  const DT = .5, N = Math.floor(L / DT);
  const menschen = [...comp.figuren.values()].filter(c => (c.fig.art || 'mensch') === 'mensch' && c.loop === L && !c.fig.keinGruss);
  const pos = menschen.map(c => {
    const a = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const s = stateAt(c, i * DT);
      a[i * 3] = s.x; a[i * 3 + 1] = s.y; a[i * 3 + 2] = s.versteckt ? 0 : (s.moving ? 2 : 1);
    }
    return a;
  });
  const spricht = (c, t0, t1) => c.bubbles.some(b => b.t1 > t0 && b.t0 < t1);
  const zuletzt = new Map();
  let n = 0;
  for (let i = 0; i < menschen.length; i++) for (let j = i + 1; j < menschen.length; j++) {
    const A = menschen[i], B = menschen[j], pa = pos[i], pb = pos[j];
    const kennen = cfg.kennen ? cfg.kennen(A.fig, B.fig) : false;
    if (!kennen && !cfg.fremde) continue;
    let nah = true, zuletztNah = -1e9;
    for (let k = 0; k < N; k++) {
      const va = pa[k * 3 + 2], vb = pb[k * 3 + 2];
      const d = Math.hypot(pa[k * 3] - pb[k * 3], pa[k * 3 + 1] - pb[k * 3 + 1]);
      const jetzt = va && vb && d < 2.2;
      // Wer eben noch zusammen war (ein Paar, das gemeinsam läuft), grüßt sich nicht
      if (jetzt && !nah && (va === 2 || vb === 2) && k * DT - zuletztNah > 25) {
        const t = k * DT;
        const key = i + ',' + j;
        if (t - (zuletzt.get(key) ?? -1e9) > 90 && t - (zuletzt.get(i) ?? -1e9) > 12 && t - (zuletzt.get(j) ?? -1e9) > 12
          && !spricht(A, t - .5, t + 4) && !spricht(B, t - .5, t + 4)) {
          // Wer geht, grüßt zuerst
          const [X, Y] = va === 2 ? [A, B] : [B, A];
          const [gx, gy] = grussPaar(X.fig, Y.fig, kennen, cfg.uhr ? cfg.uhr(t) : 12, t);
          X.bubbles.push({ t0: t, t1: t + 1.9, text: gx, art: 'sag', gruss: true });
          if (gy) Y.bubbles.push({ t0: t + 1.1, t1: t + 3.0, text: gy, art: 'sag', gruss: true });
          zuletzt.set(key, t); zuletzt.set(i, t); zuletzt.set(j, t);
          n++;
        }
      }
      if (nah && !jetzt) zuletztNah = k * DT;
      nah = jetzt;
    }
  }
  for (const c of menschen) c.bubbles.sort((a, b) => a.t0 - b.t0);
  return n;
}

const vorname = (f) => f.rufname || (f.name || f.id).split(' ')[0];
function grussPaar(a, b, kennen, uhr, t) {
  const h = ((uhr % 24) + 24) % 24;
  const w = Math.floor(t * 7.3) % 3;
  if (!kennen) {
    const g = h < 10.5 ? ['Morgen.', 'Moin.', 'Guten Morgen.'] : h < 18 ? ['Tag.', 'Hallo.', 'Grüß Sie.'] : ['Abend.', "'n Abend.", 'Hallo.'];
    return [g[w], w === 1 ? null : g[(w + 1) % 3]];
  }
  const A = vorname(b), B = vorname(a);
  if (h >= 22 || h < 4) return [[`Nacht, ${A}.`, `Gute Nacht, ${A}!`, `Noch wach, ${A}?`][w], [`Nacht, ${B}.`, 'Schlaf gut!', 'Gleich nicht mehr.'][w]];
  if (h < 10.5) return [[`Morgen, ${A}!`, `Moin, ${A}!`, `Guten Morgen, ${A}!`][w], [`Morgen, ${B}!`, 'Moin!', `Morgen! Gut geschlafen?`][w]];
  if (h < 18) return [[`Hallo ${A}!`, `Na, ${A}?`, `Tag, ${A}!`][w], [`Hallo ${B}!`, 'Na, alles gut?', `Tag, ${B}!`][w]];
  return [[`Abend, ${A}!`, `Na, ${A}, Feierabend?`, `Schönen Abend, ${A}!`][w], [`Abend, ${B}!`, 'Endlich!', 'Dir auch!'][w]];
}
