// Das Drehbuch: macht aus Tagesabläufen und Begegnungen eine feste Zeitleiste.
// Alles ist deterministisch: Der Zustand zu jedem Zeitpunkt t lässt sich direkt
// berechnen. Deshalb kann das Admin-Tool beliebig vor- und zurückspulen.
//
// Ein Schritt (Step) im Tagesablauf kann diese Felder haben:
//   t: 75 oder '1:15'        Startzeit im Loop (Sekunden oder 'm:ss')
//   bis: '1:15'               statt t: Ankunftszeit (Start wird zurückgerechnet)
//   geh: [x, y]               zur Kachel laufen (Wegsuche um Hindernisse)
//   flieg: true               gerade Linie, ignoriert Hindernisse (Drohne, Vogel)
//   als: 'schwimmen'          Animation während des Laufens (statt 'gehen')
//   tu: 'hacken'              Animation abspielen, bis zum nächsten Schritt
//   dauer: 10                 ... oder nur so lange
//   blick: 'SO'|'SW'|'NO'|'NW' | [x, y] | 'figur-id'
//   sag: 'Text' / denk: 'Text' Sprech- bzw. Gedankenblase (dauer: blase)
//   ki: 'Text'                die persönliche KI der Figur antwortet (figur.ki = { name })
//   blase: 4                  Dauer der Blase in Sekunden
//   traegt: 'holz' | null     getragener Gegenstand
//   versteckt: true/false     z.B. im Haus
//   taetigkeit: 'Holz hacken' Anzeige im Info-Fenster und in der Ereignisliste
//   folge: 'jorin', versatz: [1, 0]   einer anderen Figur folgen
//   hoehe: 12                 Schwebehöhe in Pixeln (Drohne)
//   welt: { item: 'baum-alt', zustand: 'gefaellt' }  Zustand eines Items ändern
//   kleid: 'regen' | null     andere Kleidung (figur.kleider.regen, z.B. Regenjacke mit Kapuze)
//   schirm: 'rot' | null      einen Regenschirm (in dieser Stofffarbe) aufspannen bzw. schließen
//   klo: 'bad-cafe'           nach Ankunft (bzw. sofort) für dauer Sekunden (Standard 3) in die Nasszelle

export const zeit = (v) => {
  if (v == null) return v;
  if (typeof v === 'number') return v;
  const m = String(v).trim().match(/^(\d+):(\d{1,2}(?:\.\d+)?)$/);
  if (m) return +m[1] * 60 + +m[2];
  return +v;
};
export const fmt = (t) => {
  t = Math.max(0, t);
  const m = Math.floor(t / 60), s = Math.floor(t % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
};

import { findPath, pathLength, along } from './pfad.js';
import { facingFrom } from './iso.js';
import { gruesse } from './muster.js';

const DEF_TEMPO = 1.6; // Kacheln pro Sekunde

// sag = Sprechblase, denk = Gedanke, ki = die persönliche KI der Figur spricht
function blaseVon(s, T, bubbles) {
  const text = s.sag || s.denk || s.ki;
  if (text) bubbles.push({ t0: T, t1: T + (s.blase || Math.max(2.5, text.length * 0.08)), text, art: s.sag ? 'sag' : s.denk ? 'denk' : 'ki' });
}

export function compile(world, grid, ctx = {}) {
  const L = world.loop;
  const warnungen = [];
  const warn = (wer, t, text) => warnungen.push({ wer, t, text });
  const byId = new Map(world.figuren.map(f => [f.id, f]));
  // Begegnungen aus dem Baukasten (muster: true) brauchen den Tag OHNE sie: Wo wäre die Figur sonst, was täte sie?
  if (!ctx._basis && (world.begegnungen || []).some(b => b.muster)) ctx = mitBasis(world, grid, ctx, byId);

  // 1) Tagesabläufe + Begegnungen zusammenführen
  const steps = new Map();
  for (const f of world.figuren) {
    const ab = typeof f.tagesablauf === 'function' ? f.tagesablauf(ctx) : (f.tagesablauf || []);
    steps.set(f.id, ab.map(s => ({ ...s, _quelle: 'tagesablauf' })));
  }
  const weltEvents = (world.weltEreignisse || []).map(e => ({ ...e, t: zeit(e.t) }));
  // Begegnungen können vom Durchlauf abhängen: wenn: (ctx) => bool, zeit: (ctx) => [von, bis]
  const begegnungen = (world.begegnungen || []).filter(b => !b.wenn || b.wenn(ctx));
  const ausfaelle = [];
  for (const b of begegnungen) {
    const [a, e] = (typeof b.zeit === 'function' ? b.zeit(ctx) : b.zeit).map(zeit);
    b._zeit = [a, e];
    const abl = typeof b.ablauf === 'function' ? b.ablauf(ctx) : b.ablauf;
    b._ablauf = abl;
    if (b.warnungen) for (const w of b.warnungen(ctx)) warn(b.id, a, `Begegnung „${b.titel}“: ${w}`);
    if (b.ausfall?.(ctx)) ausfaelle.push({ id: b.id, titel: b.titel, t: a, gruende: b.ausfall(ctx) });
    for (const [id, list] of Object.entries(abl)) {
      if (!byId.has(id)) { warn(id, a, `Begegnung „${b.titel}“: unbekannte Figur`); continue; }
      const own = steps.get(id).filter(s => { const st = zeit(s.t ?? s.bis); return !(st >= a && st < e); });
      for (const s of list) own.push({ ...s, _quelle: b.id });
      steps.set(id, own);
    }
    for (const w of b.welt || []) weltEvents.push({ ...w, t: zeit(w.t) });
  }

  // 2) Reihenfolge: wer anderen folgt, wird nach dem Ziel berechnet
  const order = [];
  const seen = new Set();
  const visit = (id, stack = new Set()) => {
    if (seen.has(id)) return;
    if (stack.has(id)) { warn(id, 0, 'Zirkuläres Folgen'); return; }
    stack.add(id);
    for (const s of steps.get(id) || []) if (s.folge && byId.has(s.folge)) visit(s.folge, stack);
    seen.add(id); order.push(id);
  };
  for (const f of world.figuren) visit(f.id);

  const compiled = new Map();
  const events = [];

  for (const id of order) {
    const f = byId.get(id);
    // eigene Loop-Länge möglich; loop darf eine Funktion des Durchlaufs sein (z.B. Hühner bei Regen)
    const LF = (typeof f.loop === 'function' ? f.loop(ctx) : f.loop) || L;
    // startFuer(ctx): eigener Start für diesen Durchlauf (z.B. ein Tier-Loop, der mitten im Kreis beginnt)
    const ab0 = f.startFuer ? f.startFuer(ctx) : null;
    const tempo = f.tempo || DEF_TEMPO;
    const list = steps.get(id)
      .map(s => ({ ...s, t: zeit(s.t), bis: zeit(s.bis) }))
      .sort((p, q) => (p.t ?? p.bis) - (q.t ?? q.bis));
    const st = ab0 || f.start || {};
    let pos = [...(st.pos || [0, 0])].map(v => v);
    pos = [Math.floor(pos[0]) + .5, Math.floor(pos[1]) + .5];
    let face = st.blick || 'SO';
    let hoehe = st.hoehe || 0;
    const segs = [];
    const ch = { traegt: [{ t: -1, v: st.traegt ?? null }], versteckt: [{ t: -1, v: !!st.versteckt }], taetigkeit: [{ t: -1, v: st.taetigkeit || '' }], hoehe: [{ t: -1, v: hoehe }], kleid: [{ t: -1, v: st.kleid ?? null }], schirm: [{ t: -1, v: st.schirm ?? null }] };
    const KANAELE = ['traegt', 'versteckt', 'kleid', 'schirm'];
    const bubbles = [];
    let cur = { t0: 0, typ: 'steh', pos: [...pos], anim: st.tu || 'stehen', face, animStart: 0 };
    let cursor = 0; // ab hier ist die Figur frei

    const close = (t) => {
      for (const sg of segs) if (sg.typ !== 'geh' && sg.t1 > t) sg.t1 = Math.max(sg.t0, t);
      cur.t1 = t; if (cur.t1 > cur.t0) segs.push(cur);
    };
    const resolveFace = (b, at, zeitpunkt) => {
      if (!b) return null;
      if (typeof b === 'string' && /^(S|SO|O|NO|N|NW|W|SW)$/.test(b)) return b;
      let tgt = null;
      if (Array.isArray(b)) tgt = [b[0] + .5, b[1] + .5];
      else if (compiled.has(b)) { const p = posAt(compiled.get(b), at); tgt = [p.x, p.y]; }
      else if (byId.has(b) && ctx.wo && zeitpunkt != null) {
        // Ziel noch nicht berechnet: Position aus dem Tag ohne Baukasten-Begegnungen
        const w = ctx.wo(b, zeitpunkt); tgt = [w.x, w.y];
      }
      else if (byId.has(b)) {
        // Ziel noch nicht berechnet: Startposition als Näherung
        const s2 = byId.get(b).start?.pos; if (s2) tgt = [s2[0] + .5, s2[1] + .5];
      }
      if (!tgt) return null;
      return facingFrom(tgt[0] - at[0], tgt[1] - at[1], face);
    };

    // Toilette (klo: 'bad-id'): Die Figur verschwindet für s.dauer Sekunden (Standard 3 s = gut 7 Minuten)
    // in der Nasszelle, deren Lampe so lange rot ist. Danach steht sie wieder vor der Tür.
    const kloBesuch = (s, T) => {
      const d = s.dauer || 3;
      setCh0('versteckt', true, T); setCh0('versteckt', false, T + d);
      weltEvents.push({ item: s.klo, zustand: 'besetzt', t: T }, { item: s.klo, zustand: 'frei', t: T + d });
      ch.taetigkeit.push({ t: T, v: 'Auf der Toilette' });
      if (s.taetigkeit) ch.taetigkeit.push({ t: T + d, v: s.taetigkeit });
      klos.push(T);
      cursor = Math.max(cursor, T + d);
      return T + d;
    };
    const setCh0 = (k, v, tt) => ch[k].push({ t: tt, v });
    const klos = [];
    for (let i = 0; i < list.length; i++) {
      const s = list[i];
      let T = s.t ?? s.bis;
      if (T == null || isNaN(T)) { warn(id, 0, 'Schritt ohne Zeit: ' + JSON.stringify(s)); continue; }
      const label = s.taetigkeit;
      const T0 = T;

      // Kanäle ohne Bewegung
      const setCh = (k, v, tt) => ch[k].push({ t: tt, v });

      if (s.geh) {
        const target = [s.geh[0] + .5, s.geh[1] + .5];
        let pts;
        if (s.flieg) pts = [[...pos], target];
        else {
          pts = findPath(grid, pos, target);
          if (!pts) { warn(id, T, `Kein Weg zu [${s.geh}] – laufe direkt`); pts = [[...pos], target]; }
        }
        const dur = pathLength(pts) / (s.tempo || tempo);
        if (s.bis != null && s.t == null) T = s.bis - dur;
        if (T < cursor - 0.01) { warn(id, T, `Zeitkonflikt: Losgehen, bevor die Figur angekommen ist (${fmt(cursor)})`); T = cursor; }
        close(T);
        blaseVon(s, T, bubbles);
        for (const k of KANAELE) if (s[k] !== undefined) setCh(k, s[k], T);
        if (s.hoehe !== undefined) { ch.hoehe.push({ t: T, v: s.hoehe, von: hoehe, dauer: dur }); hoehe = s.hoehe; }
        if (label) setCh('taetigkeit', label, T);
        segs.push({ t0: T, t1: T + dur, typ: 'geh', pts, len: pathLength(pts), fly: !!s.flieg, anim: s.als });
        const last = pts.length > 1 ? along(pts, Infinity) : null;
        if (last && (last.dx || last.dy)) face = facingFrom(last.dx, last.dy, face);
        pos = target;
        T = T + dur;
        cursor = T;
        if (s.bis != null && s.t != null && T > s.bis + 0.05) warn(id, T, `Kommt ${(T - s.bis).toFixed(1)}s zu spät an [${s.geh}]`);
        cur = { t0: T, typ: 'steh', pos: [...pos], anim: 'stehen', face, animStart: T };
        if (s.klo) T = kloBesuch(s, T);
      } else {
        if (s.klo) { const tk = Math.max(T, cursor); kloBesuch(s, tk); }
        const bewegt = s.tu || s.blick || s.folge;
        if (bewegt && T < cursor - 0.01) { warn(id, T, `Zeitkonflikt: Schritt beginnt, bevor die Figur angekommen ist (${fmt(cursor)})`); T = cursor; }
        blaseVon(s, T, bubbles);
        for (const k of KANAELE) if (s[k] !== undefined) setCh(k, s[k], T);
        if (s.hoehe !== undefined) { ch.hoehe.push({ t: T, v: s.hoehe, von: hoehe, dauer: 1.5 }); hoehe = s.hoehe; }
        if (label) setCh('taetigkeit', label, T);
      }

      if (s.welt) for (const w of [].concat(s.welt)) weltEvents.push({ ...w, t: zeit(w.t) ?? T0 });

      if (s.folge) {
        close(T);
        const nextT = list.slice(i + 1).map(x => x.t ?? x.bis).find(x => x != null) ?? LF;
        cur = { t0: T, typ: 'folge', ziel: s.folge, versatz: s.versatz || [1, 0], from: [...pos] };
        const tc = compiled.get(s.folge);
        if (tc) {
          const p = posAt(tc, Math.min(nextT, LF) - 1e-3);
          pos = [p.x + cur.versatz[0], p.y + cur.versatz[1]];
        }
        continue;
      }

      const nf = resolveFace(s.blick, pos, T);
      if (s.tu || nf) {
        if (cur.typ !== 'steh' || cur.t0 < T) {
          close(T);
          cur = { t0: T, typ: 'steh', pos: [...pos], anim: cur.typ === 'steh' ? cur.anim : 'stehen', face, animStart: T };
        }
        if (nf) { face = nf; cur.face = nf; }
        if (s.tu) { cur.anim = s.tu; cur.animStart = T; }
        if (s.tu && s.dauer) {
          const tEnd = T + s.dauer;
          close(tEnd);
          cur = { t0: tEnd, typ: 'steh', pos: [...pos], anim: 'stehen', face, animStart: tEnd };
        }
      }
    }
    close(LF);
    if ((f.art || 'mensch') === 'mensch') sitzUebergaenge(segs, ch.hoehe, world.ebenen);

    // Loop-Prüfung: Ende muss zum Anfang passen
    // (f.anschluss: Die Figur endet absichtlich woanders, weil der nächste Tag dort weitermacht)
    const endP = segs.length && !(ab0 && ab0.anschluss) ? segEnd(segs[segs.length - 1]) : null;
    if (endP && st.pos && (Math.abs(endP[0] - (Math.floor(st.pos[0]) + .5)) > 0.01 || Math.abs(endP[1] - (Math.floor(st.pos[1]) + .5)) > 0.01))
      warn(id, LF, `Loop-Bruch: endet bei [${endP.map(v => Math.floor(v))}] statt Start [${st.pos}]`);

    for (const k of ['versteckt', 'taetigkeit']) ch[k].sort((a, b) => a.t - b.t);
    const c = { id, fig: f, segs, ch, bubbles, tempo, loop: LF, _world: compiled, klos };
    compiled.set(id, c);
    for (const s of list) if (s.taetigkeit) events.push({ t: s.t ?? s.bis, wer: id, text: s.taetigkeit, quelle: s._quelle });
  }

  // Zeitfenster der Begegnungen je Figur; zwei Begegnungen derselben Figur dürfen sich nicht überschneiden
  const fenster = [];
  for (const b of begegnungen) for (const id of Object.keys(b._ablauf)) fenster.push({ id: b.id, titel: b.titel, muster: !!b.muster, figur: id, von: b._zeit[0], bis: b._zeit[1] });
  fenster.sort((p, q) => p.von - q.von);
  for (let i = 0; i < fenster.length; i++) for (let j = i + 1; j < fenster.length; j++) {
    const p = fenster[i], q = fenster[j];
    if (q.von >= p.bis) break;
    if (p.figur === q.figur && (p.muster || q.muster)) warn(p.figur, q.von, `Begegnungen überschneiden sich: „${p.titel}“ (bis ${fmt(p.bis)}) und „${q.titel}“ (ab ${fmt(q.von)})`);
  }
  const gegruesst = ctx._basis ? 0 : gruesse({ loop: L, figuren: compiled }, world, posAt, stateAt);

  for (const b of begegnungen) if (!b.still && Object.keys(b._ablauf).length) events.push({ t: b._zeit[0], wer: Object.keys(b._ablauf).join(' + '), text: '★ ' + b.titel, quelle: b.id, begegnung: true });
  events.sort((a, b) => a.t - b.t);
  weltEvents.sort((a, b) => a.t - b.t);
  return { loop: L, figuren: compiled, order, events, weltEvents, warnungen, fenster, gegruesst, ausfaelle };
}

// Der Tag ohne Baukasten-Begegnungen, als Nachschlagewerk für den Baukasten (ctx.wo, ctx.ruhig, ctx.weg …)
function mitBasis(world, grid, ctx, byId) {
  let basis = null;
  const holen = () => basis || (basis = compile({ ...world, begegnungen: (world.begegnungen || []).filter(b => !b.muster) }, grid, { ...ctx, _basis: true }));
  const fig = (id) => holen().figuren.get(id);
  const wo = (id, t) => {
    const c = fig(id);
    if (!c) return { pos: [0, 0], face: 'SO', anim: 'stehen', hoehe: 0 };
    const s = stateAt(c, t);
    return { ...s, pos: [Math.floor(s.x), Math.floor(s.y)] };
  };
  // Darf der Baukasten die Figur von t0 bis t1 übernehmen? Am Anfang und am Ende muss sie stehen oder sitzen
  // (nicht unterwegs sein), und keine andere Begegnung darf sie in der Zeit brauchen. Was sie sonst in der Zeit
  // getan hätte (Gedanken, kleine Wege), entfällt; danach ist sie wieder dort, wo sie ohne die Begegnung wäre.
  const ruhig = (id, t0, t1) => {
    const c = fig(id);
    if (!c) return 'unbekannt';
    for (const t of [t0, t1]) {
      const sg = c.segs.find(x => t >= x.t0 && t < x.t1);
      if (sg && sg.typ !== 'steh') return `${sg.typ === 'geh' ? 'läuft' : 'folgt'} um ${fmt(t)}`;
    }
    const f = holen().fenster.find(x => x.figur === id && x.bis > t0 && x.von < t1);
    if (f) return `Begegnung „${f.titel}“`;
    return null;
  };
  const weg = (von, nach, tempo) => {
    const pts = findPath(grid, [von[0] + .5, von[1] + .5], [nach[0] + .5, nach[1] + .5]) || [[von[0], von[1]], [nach[0], nach[1]]];
    return pathLength(pts) / (tempo || DEF_TEMPO);
  };
  const frei = (x, y) => x >= 0 && y >= 0 && x < grid.w && y < grid.h && !grid.blocked[y * grid.w + x];
  return { ...ctx, wo, ruhig, weg, frei, figur: (id) => byId.get(id), basis: holen };
}

// ---- Hinsetzen und Aufstehen (nur Menschen) ----
// Sitzhöhen sind 5 bis 8 Pixel (Bank, Stuhl, Toilette). Statt hochzuschweben, setzt sich die Figur in
// SETZ Sekunden hin (Knie beugen, Oberkörper vor). Aufstehen dauert AUF Sekunden und liegt am Ende der
// Sitzzeit, damit sich keine Zeitpläne verschieben. Wer auf einem Sitz „steht“, sitzt (SITZ_ERSATZ).
export const SETZ = .9, AUF = 1;
// Szenen mit mehreren Stockwerken (das Café mit seiner Galerie) nennen ihre Bodenhöhen in `ebenen` (Pixel):
// Sitzen heißt dann 0,5 bis 8 Pixel über dem Boden, auf dem die Figur gerade steht.
const bodenVon = (h, ebenen) => { let b = 0; for (const e of ebenen) if (e <= h + .5 && e > b) b = e; return b; };
const istSitz = (h, ebenen = [0]) => { const r = h - bodenVon(h, ebenen); return r > .5 && r <= 8; };
const amBoden = (h, ebenen = [0]) => h - bodenVon(h, ebenen) <= .5;
const SITZ_ERSATZ = { stehen: 'sitzen', nicken: 'sitzen', reden: 'sitzreden', lachen: 'sitzlachen', handy: 'sitzhandy', winken: 'sitzreden' };
function sitzUebergaenge(segs, hoehe, ebenen = [0]) {
  const steh = segs.filter(x => x.typ === 'steh');
  const gleich = (a, b) => bodenVon(a, ebenen) === bodenVon(b, ebenen);
  for (let i = 1; i < hoehe.length; i++) {
    const e = hoehe[i];
    if (!amBoden(e.von, ebenen) || !istSitz(e.v, ebenen) || !gleich(e.von, e.v)) continue;
    e.dauer = SETZ; e.weich = true;
    const sg = steh.find(x => e.t >= x.t0 - .01 && e.t < x.t1);
    if (sg) sg.setzen = e.t;
  }
  for (let i = 1; i < hoehe.length; i++) {
    const e = hoehe[i];
    if (!istSitz(e.von, ebenen) || !amBoden(e.v, ebenen) || !gleich(e.von, e.v)) continue;
    const prev = hoehe[i - 1], te = e.t;
    const frei = te - (prev.t + (prev.dauer || 0));
    const a = Math.max(.3, Math.min(AUF, frei));
    e.t = te - a; e.dauer = a; e.weich = true;
    for (const x of steh) if (x.t1 > e.t && x.t0 < te) x.aufstehen = [e.t, a];
  }
  for (const x of steh) {
    const h = hoeheBei(hoehe, (x.t0 + x.t1) / 2);
    if (istSitz(h, ebenen) && SITZ_ERSATZ[x.anim]) x.anim = SITZ_ERSATZ[x.anim];
  }
}
const hoeheBei = (arr, t) => { let v = arr[0].v; for (const k of arr) { if (k.t <= t) v = k.v; else break; } return v; };

function segEnd(s) {
  if (s.typ === 'geh') return s.pts[s.pts.length - 1];
  if (s.typ === 'steh') return s.pos;
  return null;
}

const chAt = (arr, t) => { let v = arr[0].v; for (const k of arr) { if (k.t <= t) v = k.v; else break; } return v; };

export function posAt(c, t, depth = 0) {
  const segs = c.segs;
  let s = segs[segs.length - 1];
  for (const x of segs) if (t >= x.t0 && t < x.t1) { s = x; break; }
  if (!s) return { x: 0, y: 0, face: 'SO', anim: 'stehen', at: 0 };
  if (s.typ === 'geh') {
    const prog = Math.min(s.len, (t - s.t0) / (s.t1 - s.t0 || 1) * s.len);
    const p = along(s.pts, prog);
    return { x: p.x, y: p.y, face: facingFrom(p.dx, p.dy, 'SO'), anim: s.anim || 'gehen', at: t - s.t0, moving: true };
  }
  if (s.typ === 'folge') {
    const tc = c._world?.get(s.ziel);
    if (!tc || depth > 3) return { x: s.from[0], y: s.from[1], face: 'SO', anim: 'stehen', at: 0 };
    const p = posAt(tc, t % tc.loop, depth + 1);
    const tx = p.x + s.versatz[0], ty = p.y + s.versatz[1];
    const k = Math.min(1, (t - s.t0) / 1.5);
    const x = s.from[0] + (tx - s.from[0]) * k, y = s.from[1] + (ty - s.from[1]) * k;
    return { x, y, face: p.face, anim: p.moving ? 'gehen' : 'stehen', at: t, moving: p.moving };
  }
  if (s.setzen != null && t >= s.setzen && t < s.setzen + SETZ) return { x: s.pos[0], y: s.pos[1], face: s.face, anim: 'hinsetzen', at: (t - s.setzen) / SETZ };
  if (s.aufstehen && t >= s.aufstehen[0]) return { x: s.pos[0], y: s.pos[1], face: s.face, anim: 'aufstehen', at: (t - s.aufstehen[0]) / s.aufstehen[1] };
  return { x: s.pos[0], y: s.pos[1], face: s.face, anim: s.anim, at: t - s.animStart };
}

const hoeheAt = (arr, t) => {
  let k = arr[0];
  for (const x of arr) { if (x.t <= t) k = x; else break; }
  if (k.dauer && t < k.t + k.dauer) { const q = (t - k.t) / k.dauer; return k.von + (k.v - k.von) * (k.weich ? q * q * (3 - 2 * q) : q); }
  return k.v;
};

// Voller Zustand einer Figur zum Zeitpunkt t
export function stateAt(c, t) {
  t = t % c.loop;
  const p = posAt(c, t);
  const bub = c.bubbles.find(b => t >= b.t0 && t < b.t1) || null;
  return {
    ...p,
    traegt: chAt(c.ch.traegt, t),
    versteckt: chAt(c.ch.versteckt, t),
    taetigkeit: chAt(c.ch.taetigkeit, t),
    hoehe: hoeheAt(c.ch.hoehe, t),
    kleid: chAt(c.ch.kleid, t),
    schirm: chAt(c.ch.schirm, t),
    blase: bub,
  };
}

// Ereignisse je Item, einmal pro kompiliertem Drehbuch gebaut (vorher lief jede Abfrage über alle
// Welt-Ereignisse, für jedes Item in jedem Bild)
const PRO_ITEM = new WeakMap();
export function itemStateAt(compiled, itemId, t, initial) {
  const ev = compiled.weltEvents;
  let m = PRO_ITEM.get(compiled);
  if (!m || m.n !== ev.length) {
    m = new Map(); m.n = ev.length;
    for (const e of ev) { let a = m.get(e.item); if (!a) m.set(e.item, a = []); a.push(e); }
    PRO_ITEM.set(compiled, m);
  }
  const a = m.get(itemId);
  let v = initial;
  if (a) for (const e of a) { if (e.t > t) break; v = e.zustand; }
  return v;
}

// Nach dem Kompilieren: Querverweise für "folge" setzen
export function link(comp) {
  for (const c of comp.figuren.values()) c._world = comp.figuren;
  return comp;
}
