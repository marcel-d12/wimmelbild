import { baueWelt, itemSprite } from './engine/welt.js';
import { Renderer } from './engine/render.js';
import { stateAt, posAt, fmt, zeit } from './engine/drehbuch.js';
import { toScreen, toGrid } from './engine/iso.js';
import { figurSprite, BAUKASTEN, ARTEN, figMitKleid } from './catalog/figuren.js';
import { ITEMS } from './catalog/items.js';
import { Ton } from './engine/ton.js';
import { SUCHAUFTRAEGE as SUCH_LINDMOOR } from './world/suchen.js';
import { sampleHolen, frageBereich, frageGesperrt, setzeOrt } from './frage.js';
import { anzeigeHTML } from './anzeigen.js';
import { starteEntdecken } from './entdecken.js';

// Szenen: Lindmoor (Forst, Dorf, Halt Lindmoor Süd), der Jenaer Markt und das neu gebaute Lindmoor (im Aufbau).
// Gewählt über die Adresse (#jena, #neu).
const SZENEN = { lindmoor: './world/index.js', jena: './welt-jena/index.js', neu: './welt-lindmoor/index.js' };
// Eine Vorschau kann ihre Standardszene im HTML festlegen: <meta name="wimmel:szene" content="neu">
// #alt erzwingt das alte Lindmoor, auch wenn die Seite eine andere Standardszene festlegt.
const HASH = location.hash.slice(1).split(',');
const SZENE = HASH.includes('alt') ? 'lindmoor' : ['jena', 'neu'].find(s => HASH.includes(s)) || document.querySelector('meta[name="wimmel:szene"]')?.content || 'lindmoor';
const WELT = (await import(SZENEN[SZENE])).default;
// Suchaufträge und Ortswissen bringt jede Szene selbst mit (ids sind über die Szenen eindeutig)
const SUCHAUFTRAEGE = WELT.suchauftraege || SUCH_LINDMOOR;
if (WELT.kopf) setzeOrt({ titel: WELT.kopf.titel, wissen: WELT.ortswissen || '' });

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const speicher = {
  get(k, d) { try { const v = localStorage.getItem('wimmel.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('wimmel.' + k, JSON.stringify(v)); } catch { } },
};

const welt = baueWelt(WELT);
if (WELT.kopf) {
  document.querySelector('.titel h1').textContent = WELT.kopf.titel;
  $('untertitel').textContent = WELT.kopf.untertitel;
  document.title = WELT.kopf.titel + ' 2042';
}
{
  const b = $('btn-szene');
  if (b) {
    b.textContent = SZENE === 'jena' ? 'Nach Lindmoor' : SZENE === 'neu' ? 'Altes Lindmoor' : 'Nach Jena';
    b.title = SZENE === 'jena' ? 'Zurück in den Lindmoorer Forst und ins Dorf' : SZENE === 'neu' ? 'Zurück zum fertigen Lindmoor mit allen Figuren' : 'Mit der Bahn zum Jenaer Markt';
    b.onclick = () => {
      const teile = location.hash.slice(1).split(',').filter(x => /^(d\d+|t[\d.]+|p)$/.test(x));
      const ziel = SZENE === 'lindmoor' ? 'jena' : SZENE === 'neu' ? 'alt' : HASH.includes('alt') ? 'alt' : '';
      location.hash = [ziel, ...teile].filter(Boolean).join(',');
      location.reload();
    };
  }
}
const L = welt.loop;
const ton = new Ton();
const cv = $('welt');
const R = new Renderer(cv, welt);
window.WIMMEL = { welt, R, ton }; // fürs Debuggen in der Konsole

const S = {
  T: 0, t: 0, play: true, tempo: 1, // T = absolute Zeit, t = Zeit im heutigen Tag (T % L)
  auswahl: null, hover: null, folge: null, maus: null,
  o: { gitter: false, koordinaten: true, wege: true, namen: false, blasen: true, licht: true, ...speicher.get('optionen', {}), dach: false },
};
// Abschnitt 5 „Entdecken“ (src/entdecken.js): nur wenn die Szene es mitbringt (neues Lindmoor), sonst null
let ENT = null;

// Start-Zeit aus dem Link (#t75) oder Figur (#jorin)
function ausHash() {
  // Teile mit Komma kombinierbar: #jorin,t67,d2,p = Jorin verfolgen, Tag 2, T+67 s, angehalten.
  // Auch eine Item-id geht (#abfahrtsanzeige): öffnet das Info-Fenster dazu und schaut hin.
  const teile = location.hash.slice(1).split(',').filter(Boolean);
  const tag = teile.map(x => x.match(/^d(\d+)$/)).find(Boolean);
  if (tag) setzeZeit((+tag[1] - 1) * L);
  for (const h of teile) {
    const m = h.match(/^t(\d+(?:\.\d+)?)$/);
    if (m) springe(Math.min(L - .01, +m[1]));
    else if (h === 'p') setzePlay(false);
    else if (welt.comp.figuren.has(h)) { S.folge = h; S.auswahl = { kind: 'fig', ref: welt.comp.figuren.get(h) }; zeigeInfo(); }
    else if (welt.byId.has(h)) { const it = welt.byId.get(h); S.auswahl = { kind: 'item', ref: it }; zeigeInfo(); [R.cam.x, R.cam.y] = toScreen(it.pos[0] + it.a / 2, it.pos[1] + it.b / 2); }
  }
}

// Kamera auf die Hütte
{
  const [x, y] = toScreen(...(WELT.start || [welt.W / 2, welt.H / 2]));
  R.cam.x = x; R.cam.y = y;
  R.cam.zoom = window.innerWidth < 700 ? 2 : 3;
}

// Zustand einer Figur jetzt (Figuren mit eigenem Loop laufen nach absoluter Zeit)
const jetzt = (c) => stateAt(c, welt.figurZeit(c, S.t, S.T));
// Zeit setzen: wählt den passenden Durchlauf (Tag) und hält Auswahl und Listen aktuell
function setzeZeit(T) {
  S.T = Math.max(0, T); S.t = S.T % L;
  const k = Math.floor(S.T / L);
  if (k !== welt.durchlauf) {
    welt.setzeDurchlauf(k);
    if (S.auswahl?.kind === 'fig') { S.auswahl = { kind: 'fig', ref: welt.comp.figuren.get(S.auswahl.ref.id) }; if (!$('info').hidden) zeigeInfo(); }
    S.hover = null;
    if (typeof baueZeitleiste === 'function') baueZeitleiste();
    tagAnzeige();
  }
}
// Welcher Tag des Zyklus (0 bis varianten - 1) gerade läuft; im neuen Lindmoor der Wochentag (0 = Montag)
const tagIndex = () => { const N = WELT.varianten || 1; return ((welt.durchlauf % N) + N) % N; };
// Eine Szene kann die Tagesanzeige selbst bauen (tagName, tagKurz), sonst „Tag 2 · Regen“
const tagLang = () => WELT.tagName ? WELT.tagName(tagIndex(), welt.ctx.wetter) : `Tag ${welt.durchlauf + 1}${welt.ctx.wetter ? ' · ' + welt.ctx.wetter.kurz : ''}`;
const tagKurzText = () => WELT.tagKurz ? WELT.tagKurz(tagIndex(), welt.ctx.wetter) : `Tag ${welt.durchlauf + 1}${welt.ctx.wetter ? ' · ' + welt.ctx.wetter.kurz : ''}`;
function tagAnzeige() {
  const w = welt.ctx.wetter;
  $('tag-nr').textContent = tagKurzText();
  $('tag-nr').title = (WELT.tagName ? tagLang() + '. ' : '') + (w ? w.name + ': ' + w.beschreibung : '');
}
tagAnzeige();

// ---------------- Hauptschleife ----------------
// Bildrate: höchstens etwa 60 Bilder/s, auch auf Bildschirmen mit 120 oder 144 Hz (dort wird nur jedes zweite
// Mal gemalt, das halbiert die Arbeit). Kommt der Rechner mit 60 nicht hinterher (in 2 s ist mehr als ein Viertel
// der Bilder verspätet), malt er gleichmäßig 30 Bilder/s statt unruhig dazwischen zu springen; später (nach 30 s,
// dann 60 s, …) probiert er 60 noch einmal. Die ersten 3 s (Bilder werden noch gebaut) zählen nicht.
// Fest einstellen über die Adresse: #fps30, #fps60, #fpsfrei (ohne Grenze, zum Messen).
const takt = {
  fest: HASH.includes('fps30') ? 30 : HASH.includes('fps60') ? 60 : HASH.includes('fpsfrei') ? 1000 : 0,
  ziel: 60, zuletzt: 0, start: performance.now() + 3000, n: 0, spaet: 0, probe: 0, warte: 30000,
};
if (takt.fest) takt.ziel = takt.fest;
function taktMessen(now, abstand) {
  if (takt.fest || now < takt.start) return;
  if (abstand < 250) { takt.n++; if (abstand > 1.5 * 1000 / takt.ziel) takt.spaet++; }   // Pausen (Tab im Hintergrund) nicht mitzählen
  if (now - takt.start < 2000) return;
  if (takt.ziel === 60 && takt.n > 20 && takt.spaet > takt.n / 4) {
    takt.ziel = 30; takt.probe = now + takt.warte; takt.warte = Math.min(240000, takt.warte * 2);
  } else if (takt.ziel === 30 && now >= takt.probe) takt.ziel = 60;
  takt.start = now; takt.n = 0; takt.spaet = 0;
}
window.WIMMEL.takt = takt;
let last = performance.now();
let infoTimer = 0;
function tick(now) {
  requestAnimationFrame(tick);
  // zu früh für das nächste Bild: diesen Bildschirm-Takt auslassen (Schwelle 6,5 ms unter dem Ziel-Abstand,
  // damit kleine Schwankungen kein Bild kosten)
  if (now - takt.zuletzt < 1000 / takt.ziel - 6.5) return;
  taktMessen(now, now - takt.zuletzt);
  takt.zuletzt = now;
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (S.play) setzeZeit(S.T + dt * S.tempo);
  if (S.folge) {
    const c = welt.comp.figuren.get(S.folge);
    const st = jetzt(c);
    const [x, y] = toScreen(st.x, st.y, (st.hoehe || 0) + 24);
    const k = 1 - Math.pow(0.002, dt);
    R.cam.x += (x - R.cam.x) * k; R.cam.y += (y - R.cam.y) * k;
  }
  begrenzeKamera();
  const wegeVon = S.o.wege && S.auswahl?.kind === 'fig' ? S.auswahl.ref : null;
  R.frame(S.t, { ...S.o, t: S.t, T: S.T, auswahl: S.auswahl, hover: S.hover, maus: S.maus, wegeVon, folge: S.folge, dachWeg: S.o.dach, zusatzBlasen });
  if (ton.an) vertone();
  ENT?.tick(now);
  hud(now);
  infoTimer += dt;
  if (infoTimer > 0.25) { infoTimer = 0; if (!$('info').hidden) aktualisiereInfo(); }
}

// Texte und Regler nur anfassen, wenn sich etwas ändert: jedes Setzen zwingt den Browser sonst
// in jedem Bild zu Stil- und Layout-Arbeit
const hudAlt = {};
function setzeWenn(id, feld, wert) {
  const k = id + '.' + feld;
  if (hudAlt[k] === wert) return;
  hudAlt[k] = wert;
  if (feld === 'left') $(id).style.left = wert; else $(id)[feld] = wert;
}
// Kamera auf der Karte halten: Die Bildmitte bleibt über dem Boden (kein Wegschieben ins Leere),
// und der Zoom nicht unter dem kleinsten Wert (auch nach Größenänderung des Fensters)
function begrenzeKamera() {
  if (R.cam.zoom < minZoom()) R.cam.zoom = minZoom();
  const [gx, gy] = toGrid(R.cam.x, R.cam.y);
  const kx = Math.max(0, Math.min(welt.W, gx)), ky = Math.max(0, Math.min(welt.H, gy));
  if (kx !== gx || ky !== gy) [R.cam.x, R.cam.y] = toScreen(kx, ky);
}
function hud() {
  const l = R.tageslicht(S.t);
  const h = Math.floor(l.uhr), m = Math.floor((l.uhr - h) * 60);
  setzeWenn('uhrzeit', 'textContent', `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
  const wt = welt.ctx.wetter;
  if (WELT.tagName) {
    // Neues Lindmoor: der Wochentag mit Datum steht unter der Uhr, die Loop-Zeit im Hinweis
    setzeWenn('loopzeit', 'textContent', tagLang());
    setzeWenn('loopzeit', 'title', `T+${fmt(S.t)}${wt ? ' · ' + wt.name + ': ' + wt.beschreibung : ''}`);
  } else {
    setzeWenn('loopzeit', 'textContent', `Tag ${welt.durchlauf + 1}${wt ? ' · ' + wt.kurz : ''} · T+${fmt(S.t)}`);
    setzeWenn('loopzeit', 'title', wt ? wt.name + ': ' + wt.beschreibung : '');
  }
  if (!$('admin').hidden) {
    setzeWenn('kopfzeiger', 'left', (Math.round(S.t / L * 4000) / 40) + '%');
    if (document.activeElement !== $('regler')) setzeWenn('regler', 'value', String(Math.round(S.t * 10) / 10));
  }
}

// ---------------- Eingabe: ziehen, zoomen, klicken ----------------
const zeiger = new Map();
let zug = null, pinch = null;
cv.addEventListener('pointerdown', (e) => {
  cv.setPointerCapture(e.pointerId);
  zeiger.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (zeiger.size === 1) zug = { x: e.clientX, y: e.clientY, cx: R.cam.x, cy: R.cam.y, bewegt: false };
  if (zeiger.size === 2) { const [a, b] = [...zeiger.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), zoom: R.cam.zoom }; zug = null; }
});
cv.addEventListener('pointermove', (e) => {
  if (zeiger.has(e.pointerId)) zeiger.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch && zeiger.size === 2) {
    const [a, b] = [...zeiger.values()];
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    setzeZoom(Math.round(pinch.zoom * d / pinch.d * 2) / 2, (a.x + b.x) / 2, (a.y + b.y) / 2);
    return;
  }
  if (zug) {
    const dx = e.clientX - zug.x, dy = e.clientY - zug.y;
    if (Math.hypot(dx, dy) > 5) { zug.bewegt = true; S.folge = null; cv.classList.add('ziehen'); aktualisiereFolgeKnopf(); }
    if (zug.bewegt) { R.cam.x = zug.cx - dx / R.cam.zoom; R.cam.y = zug.cy - dy / R.cam.zoom; }
    return;
  }
  S.maus = R.screenToGrid(e.clientX, e.clientY);
  const p = R.pick(e.clientX, e.clientY);
  S.hover = p;
  cv.classList.toggle('zeigen', !!p);
  const tip = $('tip');
  if (p) {
    tip.hidden = false;
    tip.textContent = p.kind === 'fig' ? p.ref.fig.name : p.ref.name;
    tip.style.left = (e.clientX + 14) + 'px'; tip.style.top = (e.clientY + 10) + 'px';
  } else tip.hidden = true;
  const [gx, gy] = S.maus;
  $('kachel').textContent = (gx >= 0 && gy >= 0 && gx < welt.W && gy < welt.H) ? `Kachel ${Math.floor(gx)}, ${Math.floor(gy)}` : 'Kachel –';
});
const ende = (e) => {
  zeiger.delete(e.pointerId);
  if (zeiger.size < 2) pinch = null;
  if (zug && !zug.bewegt && e.type === 'pointerup') {
    const p = R.pick(e.clientX, e.clientY);
    ENT?.klick(p);
    waehle(p);
    suchFund(p);
  }
  if (zeiger.size === 0) zug = null;
  cv.classList.remove('ziehen');
};
cv.addEventListener('pointerup', ende);
cv.addEventListener('pointercancel', ende);
cv.addEventListener('pointerleave', () => { S.hover = null; $('tip').hidden = true; S.maus = null; });
cv.addEventListener('wheel', (e) => {
  e.preventDefault();
  setzeZoom(R.cam.zoom + (e.deltaY < 0 ? 1 : -1) * (R.cam.zoom >= 2 ? 1 : 0.5), e.clientX, e.clientY);
}, { passive: false });
// Kleinster Zoom: Man sieht immer nur einen Ausschnitt (ein paar Häuser), nie die ganze Karte.
// Das hält das Bild ruhig und schnell. Auf dem Handy (schmal) darf man weiter heraus.
// Eine Szene kann eigene Werte mitbringen (minZoom, minZoomHandy). Mit #weit in der Adresse (für Werkzeuge
// und Übersichtsfotos, z. B. tools/foto.mjs) geht es wie früher bis Zoom 1 heraus.
const minZoom = () => HASH.includes('weit') ? 1 : window.innerWidth < 700 ? (WELT.minZoomHandy ?? 1) : (WELT.minZoom ?? 2);
function setzeZoom(z, cx, cy) {
  z = Math.max(minZoom(), Math.min(8, z));
  if (z === R.cam.zoom) return;
  const [wx, wy] = R.screenToWorld(cx, cy);
  R.cam.zoom = z;
  const [wx2, wy2] = R.screenToWorld(cx, cy);
  R.cam.x += wx - wx2; R.cam.y += wy - wy2;
}
window.addEventListener('resize', () => { R.resize(); knoepfeHoehe(); });
// Höhe der Knopfleiste (auf dem Handy umbricht sie), damit Fenster nicht darüber liegen
function knoepfeHoehe() { document.body.style.setProperty('--knoepfe-h', document.querySelector('.knoepfe').offsetHeight + 'px'); }
knoepfeHoehe();

window.addEventListener('keydown', (e) => {
  if (e.target.matches('input, select, textarea')) return;
  if (e.code === 'Space') { e.preventDefault(); setzePlay(!S.play); }
  else if (e.key === 'ArrowLeft') springe(S.t - (e.shiftKey ? 1 : 10));
  else if (e.key === 'ArrowRight') springe(S.t + (e.shiftKey ? 1 : 10));
  else if (e.key === 'a' || e.key === 'A') toggleAdmin();
  else if (e.key === 'h' || e.key === 'H') setzeUI(!S.ohneUI);
  else if (e.key === 'Escape') { if (S.ohneUI) setzeUI(false); waehle(null); schliesse('katalog'); schliesse('suchen'); }
  else if (e.key === '+') setzeZoom(R.cam.zoom + 1, innerWidth / 2, innerHeight / 2);
  else if (e.key === '-') setzeZoom(R.cam.zoom - 1, innerWidth / 2, innerHeight / 2);
});

// ---------------- Auswahl und Info-Fenster ----------------
function waehle(p) {
  S.auswahl = p;
  if (!p) { $('info').hidden = true; return; }
  zeigeInfo();
}
function schliesse(id) {
  $(id).hidden = true;
  if (id === 'info') S.auswahl = null;
  if (id === 'figurenliste') $('btn-figuren').classList.remove('an');
  if (id === 'suchen') suchFensterZu();
}
// Auf schmalen Bildschirmen teilen sich alle Fenster denselben Platz unten: immer nur eins offen
const schmal = () => window.innerWidth < 700;
document.querySelectorAll('[data-zu]').forEach(b => b.addEventListener('click', () => schliesse(b.dataset.zu)));

// Sprite auf den sichtbaren Bereich zuschneiden und ganzzahlig vergrößern
function bildVon(sprite, scale, maxW, maxH) {
  let x0 = sprite.w, y0 = sprite.h, x1 = -1, y1 = -1;
  for (let y = 0; y < sprite.h; y++) for (let x = 0; x < sprite.w; x++) if (sprite.mask[y * sprite.w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) { x0 = 0; y0 = 0; x1 = 0; y1 = 0; }
  x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(sprite.w - 1, x1 + 1); y1 = Math.min(sprite.h - 1, y1 + 1);
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  if (maxW) scale = Math.max(1, Math.min(6, Math.floor(Math.min(maxW / w, maxH / h))));
  const c = document.createElement('canvas');
  c.width = w * scale; c.height = h * scale;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.drawImage(sprite.img, x0, y0, w, h, 0, 0, c.width, c.height);
  return c;
}

let infoSig = '';
// „Frag die Figur“: Antworten erscheinen auch als Sprechblase über der Figur (8 s lang)
const zusatzBlasen = new Map();
sampleHolen();
const wetterJetzt = () => { const W = welt.wetterBei(S.t); return !W ? 'Wetter unbekannt' : W.regen > .15 ? 'es regnet' : W.nebel > .3 ? 'Nebel' : W.wind > .5 ? 'windig' : W.wolken > .4 ? 'bewölkt' : 'sonnig'; };
// Gedanken können an ein Wetter gebunden sein (wetter: 'regen') oder bei einem Wetter fehlen (ohne: 'regen')
// Und an einen Tag der Woche (tag: 2 oder tag: [1, 4], 0 = Montag): Dann gehen sie an diesem Tag allen anderen vor.
function gedankeJetzt(p) {
  const wid = welt.ctx.wetter?.id, k = tagIndex();
  const passt = (g) => S.t >= g.von && S.t < g.bis && (!g.ohne || g.ohne !== wid) && (g.tag == null || [].concat(g.tag).includes(k));
  const alle = (p.gedanken || []).filter(passt);
  return (alle.find(g => g.tag != null) || alle.find(g => g.wetter === wid) || alle.find(g => !g.wetter))?.text || '';
}

function zeigeInfo() {
  infoSig = '';
  $('figurenliste').hidden = true; $('btn-figuren').classList.remove('an');
  if (schmal() && !$('suchen').hidden) schliesse('suchen');
  $('info').hidden = false;
  aktualisiereInfo(true);
}
function aktualisiereInfo(neu) {
  const a = S.auswahl;
  if (!a) return;
  const box = $('info-inhalt');
  if (a.kind === 'fig') {
    const c = a.ref, f = c.fig, p = f.profil || {};
    const st = jetzt(c);
    // Gedanken können an ein Wetter gebunden sein (wetter: 'regen') oder bei einem Wetter fehlen (ohne: 'regen')
    const ged = gedankeJetzt(p);
    const sig = f.id + '|' + st.taetigkeit + '|' + ged + '|' + (S.folge === f.id) + '|' + Math.floor(S.t);
    if (!neu && sig === infoSig) return;
    const ersteMal = !box.dataset.id || box.dataset.id !== f.id || neu;
    infoSig = sig;
    if (ersteMal) {
      box.dataset.id = f.id;
      const evs = welt.comp.events.filter(e => e.wer === f.id || (e.begegnung && e.wer.split(' + ').includes(f.id)));
      box.innerHTML = `
        <div class="info-kopf"><div class="info-bild" id="info-bild"></div><div><h2>${esc(f.name)}</h2><div class="typ">${esc(p.typ || '')}${p.alter ? ' · ' + esc(p.alter) + (typeof p.alter === 'number' ? ' Jahre' : '') : ''}</div></div></div>
        <div class="jetzt" id="info-jetzt"></div>
        <ul class="tags">${(p.charakter || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="aktionen"><button class="aktion" id="btn-folge">Verfolgen</button></div>
        <div id="frage-platz"></div>
        <h3>Aussehen</h3><p>${esc(p.aussehen || '')}</p>
        <h3>Was ${esc(f.name.split(' ')[0])} so tut</h3><ul class="punkte">${(p.taetigkeiten || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <h3>Geschichte</h3><p>${esc(p.lore || '')}</p>${p.woche?.[tagIndex()] ? `<h3>${esc(WELT.tagName ? 'Heute, ' + WELT.tagName(tagIndex()).split(' · ')[0] : 'Heute')}</h3><p>${esc(p.woche[tagIndex()])}</p>` : ''}
        <h3>Tagesablauf</h3><ul class="ablauf" id="info-ablauf">${evs.map(e => `<li data-t="${e.t}" class="${e.begegnung ? 'beg' : ''}"><span class="z">${fmt(e.t)}</span><span>${esc(e.text)}</span></li>`).join('')}</ul>`;
      $('btn-folge').onclick = () => { S.folge = S.folge === f.id ? null : f.id; aktualisiereFolgeKnopf(); };
      box.querySelectorAll('#info-ablauf li').forEach(li => li.onclick = () => springe(+li.dataset.t));
      ENT?.figurFenster(box, f);
      sampleHolen().then(sample => {
        if (!sample || frageGesperrt() || box.dataset.id !== f.id) return;
        const platz = box.querySelector('#frage-platz');
        if (!platz || platz.firstChild) return;
        const lage = () => { const s2 = jetzt(c); return { uhr: $('uhrzeit').textContent, wetter: wetterJetzt(), taetigkeit: s2.taetigkeit, gedanke: gedankeJetzt(p), versteckt: s2.versteckt }; };
        platz.append(frageBereich(sample, f, lage, (text) => zusatzBlasen.set(f.id, { text, bis: performance.now() + 8000 })));
      });
    }
    const sp = figurSprite(figMitKleid(f, st.kleid), st.anim, st.at, 'SO');
    const bild = $('info-bild');
    bild.replaceChildren(bildVon(sp, 2, 88, 108));
    $('info-jetzt').innerHTML = st.versteckt
      ? `<b>Gerade:</b> ${esc(st.taetigkeit || 'nicht zu sehen')} <span class="typ">(nicht im Bild)</span>${ged ? `<div class="gedanke">„${esc(ged)}“</div>` : ''}`
      : `<b>Gerade:</b> ${esc(st.taetigkeit || '…')}${ged ? `<div class="gedanke">„${esc(ged)}“</div>` : ''}`;
    const lis = [...box.querySelectorAll('#info-ablauf li')];
    let akt = null; for (const li of lis) if (+li.dataset.t <= S.t) akt = li;
    lis.forEach(li => li.classList.toggle('jetzt-an', li === akt));
    aktualisiereFolgeKnopf();
  } else {
    const it = a.ref;
    const zst = welt.zustand(it, S.t);
    // Manche Items zeigen Messwerte, die sich mit Zeit und Wetter ändern (Wetterstation, Dorfanzeige)
    const jetztText = it.def.infoJetzt ? it.def.infoJetzt(welt.wetterBei(S.t), welt.ctx.wetter, S.t, $('uhrzeit').textContent) : '';
    // Geräte mit eigener Tafel (Abfahrtsanzeige, ABBE-Säule, Hain): sehen aus wie das echte Gerät, siehe anzeigen.js
    const tafel = it.def.anzeige ? anzeigeHTML(it.def.anzeige(welt.wetterBei(S.t), welt.ctx.wetter, S.t, $('uhrzeit').textContent)) : '';
    // Die Laufschrift-Verzögerung (animation-delay) ändert sich mit jeder Abfrage, gehört aber nicht zum Inhalt:
    // ohne sie im Vergleich wird das Fenster nur neu gebaut, wenn sich wirklich etwas ändert
    const fund = ENT?.itemHTML(it) || '';   // Fundstück, das heute hier liegt (entdecken.js)
    const sig = it.uid + '|' + zst + '|' + jetztText + '|' + tafel.replace(/animation-delay:[^;"]*/g, '') + '|' + fund;
    if (!neu && sig === infoSig) return;
    infoSig = sig;
    box.dataset.id = '';
    const extra = jetztText || it.def.info?.[zst];
    box.innerHTML = `
      <div class="info-kopf"><div class="info-bild" id="info-bild"></div><div><h2>${esc(it.name)}</h2><div class="typ">${esc(it.def.kategorie)} · Kachel ${it.pos.join(', ')}</div></div></div>
      ${tafel || ''}
      <p style="margin-top:12px">${esc(it.beschreibung)}</p>
      ${!tafel && extra ? `<div class="jetzt">${esc(extra)}</div>` : ''}
      ${tafelNotiz && tafelNotiz.uid === it.uid ? `<div class="jetzt">${esc(tafelNotiz.text)}</div>` : ''}
      ${fund}
      ${it.def.zustaende ? `<p class="typ">Zustand: ${esc(zst)}</p>` : ''}
      <p class="typ">Katalog-Name: <code>${esc(it.typ)}</code>${it.id.includes('@') ? '' : ` · ID: <code>${esc(it.id)}</code>`}</p>`;
    const sp = itemSprite(it, zst, 0);
    $('info-bild').replaceChildren(bildVon(sp, 2, 88, 108));
    // Klicks auf der Tafel: Zeile einer Bahn -> zur Bahn springen und verfolgen; Messingknopf -> Rückruf
    box.querySelectorAll('[data-figur]').forEach(b => b.onclick = () => {
      const c = welt.comp.figuren.get(b.dataset.figur);
      if (!c) return;
      S.auswahl = { kind: 'fig', ref: c }; S.folge = c.fig.id; zeigeInfo();
    });
    box.querySelectorAll('[data-knopf="mensch"]').forEach(b => b.onclick = () => {
      tafelNotiz = { uid: it.uid, text: 'Danke. Ein Mensch aus dem Bürgerbüro ruft dich zurück, in etwa 20 Minuten. Jeder Rückruf kostet die Stadt 4 Euro. Menschenmaß findet, das ist es wert. Die Kuratoren nicht.' };
      infoSig = ''; zeigeInfo();
    });
  }
}
let tafelNotiz = null;
function aktualisiereFolgeKnopf() {
  const b = $('btn-folge');
  if (!b || S.auswahl?.kind !== 'fig') return;
  const an = S.folge === S.auswahl.ref.fig.id;
  b.classList.toggle('an', an);
  b.textContent = an ? 'Verfolge … (stopp)' : 'Verfolgen';
}

// ---------------- Figurenliste ----------------
$('btn-figuren').onclick = () => {
  const box = $('figurenliste');
  if (!box.hidden) { schliesse('figurenliste'); return; }
  $('info').hidden = true;
  if (schmal() && !$('suchen').hidden) schliesse('suchen');
  box.hidden = false; $('btn-figuren').classList.add('an');
  const inh = $('figuren-inhalt');
  inh.replaceChildren();
  for (const c of welt.comp.figuren.values()) {
    const b = document.createElement('button');
    b.className = 'figur-zeile';
    const mini = document.createElement('span'); mini.className = 'mini';
    const sp = figurSprite(c.fig, 'stehen', 0, 'SO');
    mini.append(bildVon(sp, 2, 44, 44));
    const st = jetzt(c);
    const txt = document.createElement('span');
    txt.innerHTML = `<b>${esc(c.fig.name)}</b><small>${esc(c.fig.profil?.typ || '')}</small><small>${st.versteckt ? 'gerade nicht zu sehen' : esc(st.taetigkeit || '')}</small>`;
    b.append(mini, txt);
    b.onclick = () => { S.auswahl = { kind: 'fig', ref: c }; S.folge = c.fig.id; zeigeInfo(); };
    inh.append(b);
  }
};

// ---------------- Admin ----------------
function setzePlay(p) { S.play = p; $('play').textContent = p ? '❚❚' : '▶'; }
function springe(t) { setzeZeit(welt.durchlauf * L + Math.max(0, Math.min(L - .01, t))); }
$('play').onclick = () => setzePlay(!S.play);
$('zurueck').onclick = () => springe(S.t - 10);
$('vor').onclick = () => springe(S.t + 10);
$('tempo').onchange = (e) => { S.tempo = +e.target.value; };
$('regler').max = L;
$('regler').addEventListener('input', (e) => { springe(+e.target.value); });
$('tag-zurueck').onclick = () => setzeZeit(Math.max(0, S.T - L));
$('tag-vor').onclick = () => setzeZeit(S.T + L);
$('springe').addEventListener('submit', (e) => { e.preventDefault(); const v = zeit($('springe-zeit').value); if (!isNaN(v)) springe(v); });
const schalter = { 'o-gitter': 'gitter', 'o-koord': 'koordinaten', 'o-wege': 'wege', 'o-namen': 'namen', 'o-blasen': 'blasen', 'o-licht': 'licht' };
for (const [id, k] of Object.entries(schalter)) {
  $(id).checked = !!S.o[k];
  $(id).onchange = (e) => { S.o[k] = e.target.checked; speicher.set('optionen', S.o); };
}
function toggleAdmin(force) {
  const a = $('admin');
  a.hidden = force !== undefined ? !force : !a.hidden;
  document.body.classList.toggle('admin-offen', !a.hidden);
  $('btn-admin').classList.toggle('an', !a.hidden);
  speicher.set('admin', !a.hidden);
  requestAnimationFrame(() => document.body.style.setProperty('--admin-h', a.offsetHeight + 'px'));
}
$('btn-admin').onclick = () => toggleAdmin();

// Zeitleiste: Tag/Nacht-Verlauf und Ereignismarken (wird für jeden Tag neu gebaut)
function baueZeitleiste() {
  const stops = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40 * L, l = R.tageslicht(t);
    // Tageslicht und Wetter: Regen und Nebel machen die Leiste grauer
    const tr = Math.min(1, (l.trueb || 0) * 2.2), day = [120, 196, 214].map((v, j) => v + ([128, 136, 150][j] - v) * tr), c = l.farbe, k = Math.min(1, l.dunkel * 1.5);
    stops.push(`rgb(${day.map((v, j) => Math.round(v + (c[j] * .5 - v) * k)).join(',')}) ${(i / 40 * 100).toFixed(1)}%`);
  }
  $('himmel').style.background = `linear-gradient(90deg, ${stops.join(',')})`;
  const farben = ['#c43f3a', '#21909a', '#e0a128', '#e86a24', '#8a6bff', '#7a4626', '#2f7d3f', '#e57ab0'];
  const figFarbe = new Map([...welt.comp.figuren.keys()].map((id, i) => [id, farben[i % farben.length]]));
  const m = $('marken');
  m.innerHTML = welt.comp.events.map(e => e.begegnung
    ? `<i class="beg" style="left:${e.t / L * 100}%"></i><b style="left:${e.t / L * 100}%">${esc(e.text.replace('★ ', ''))}</b>`
    : `<i style="left:${e.t / L * 100}%;background:${figFarbe.get(e.wer) || '#fff'}" title="${esc(e.wer)}"></i>`).join('');
  // Ereignisliste
  const fname = (id) => id.split(' + ').map(x => welt.comp.figuren.get(x)?.fig.name.split(' ')[0] || x).join(' + ');
  $('ereignisse').innerHTML = `<ul class="ablauf">${welt.comp.events.map(e => `<li data-t="${e.t}" class="${e.begegnung ? 'beg' : ''}"><span class="z">${fmt(e.t)}</span><span class="w">${esc(fname(e.wer))}</span><span>${esc(e.text)}</span></li>`).join('')}</ul>`;
  $('ereignisse').querySelectorAll('li').forEach(li => li.onclick = () => springe(+li.dataset.t));
  const w = welt.comp.warnungen;
  $('warnungen').innerHTML = w.length
    ? `<ul class="ablauf warn">${w.map(x => `<li><span class="z">${fmt(x.t)}</span><span class="w">${esc(fname(x.wer))}</span><span>${esc(x.text)}</span></li>`).join('')}</ul>`
    : '<p>Alles in Ordnung: keine Zeitkonflikte, alle Wege gefunden, jeder Loop schließt sauber.</p>';
  $('btn-warnungen').textContent = w.length ? `Prüfung (${w.length})` : 'Prüfung ✓';
  if (w.length) console.warn('Drehbuch-Warnungen', w);
  const panel = (id, btn) => $(btn).onclick = () => {
    const open = $(id).hidden;
    for (const [i, b] of [['ereignisse', 'btn-ereignisse'], ['warnungen', 'btn-warnungen']]) { $(i).hidden = true; $(b).classList.remove('an'); }
    $(id).hidden = !open; $(btn).classList.toggle('an', open);
    requestAnimationFrame(() => document.body.style.setProperty('--admin-h', $('admin').offsetHeight + 'px'));
  };
  panel('ereignisse', 'btn-ereignisse'); panel('warnungen', 'btn-warnungen');
}
baueZeitleiste();

// ---------------- Dach und Ton ----------------
function setzeUI(aus) {
  S.ohneUI = aus;
  document.body.classList.toggle('ohne-ui', aus);
  $('btn-ui-an').hidden = !aus;
}
$('btn-ui').onclick = () => setzeUI(true);
$('btn-ui-an').onclick = () => setzeUI(false);
$('btn-dach').onclick = () => { S.o.dach = !S.o.dach; $('btn-dach').classList.toggle('an', S.o.dach); $('btn-dach').setAttribute('aria-pressed', S.o.dach); $('btn-dach').textContent = S.o.dach ? 'Dach ab' : 'Dach'; };
$('btn-ton').onclick = () => {
  // Beim ersten Einschalten liest der Ton die Karte (Wasser, Wald, Hühnermobil) und lädt die Aufnahmen (assets/ton/)
  if (!ton.karte) ton.kennen({ W: welt.W, H: welt.H, art: welt.bodenArt, items: welt.items });
  if (ton.an) ton.ausschalten(); else ton.einschalten();
  $('btn-ton').classList.toggle('an', ton.an); $('btn-ton').setAttribute('aria-pressed', ton.an); $('btn-ton').textContent = ton.an ? 'Ton an' : 'Ton aus';
};
const SCHLAF = new Set(['bettschlaf', 'schlafen']);
let baumVorher = null;
function vertone() {
  const figs = R.figs || [];
  let hoerer, hoererInnen = false, schlaeft = false, zoom = Math.min(1, .35 + R.cam.zoom * .2);
  const fe = S.folge && figs.find(e => e.ref.id === S.folge);
  if (fe) { hoerer = [fe.gx, fe.gy]; hoererInnen = !!welt.inHaus(fe.gx, fe.gy); schlaeft = SCHLAF.has(fe.st.anim); zoom = 1; }
  else { const [wx, wy] = R.screenToWorld(R.cssW / 2, R.cssH / 2); hoerer = toGrid(wx, wy); hoererInnen = !!welt.inHaus(hoerer[0], hoerer[1]) && R.offen?.size > 0; }
  const zst = (id) => { const it = welt.byId.get(id); return it ? welt.zustand(it, S.t) : null; };
  const pos = (id) => { const it = welt.byId.get(id); return [it.pos[0] + .5, it.pos[1] + .5]; };
  const ereignisse = [];
  const b = zst(welt.ctx.baum);
  if (baumVorher && baumVorher[0] === welt.ctx.baum && baumVorher[1] !== 'gefaellt' && b === 'gefaellt') ereignisse.push({ art: 'krach', x: welt.ctx.baumPos[0], y: welt.ctx.baumPos[1] });
  // Die Aufnahme „Baum fällt“ braucht 1,65 s bis zum Aufprall: so früh vorher melden (Weltzeit, nach Tempo)
  const it = welt.ctx.baum && welt.byId.get(welt.ctx.baum);
  const bald = it && S.play && b !== 'gefaellt' ? welt.zustand(it, Math.min(L - .01, S.t + 1.65 * S.tempo)) : null;
  if (bald === 'gefaellt' && baumVorher && baumVorher[0] === welt.ctx.baum && baumVorher[2] !== 'gefaellt') ereignisse.push({ art: 'faellt', x: welt.ctx.baumPos[0], y: welt.ctx.baumPos[1] });
  baumVorher = [welt.ctx.baum, b, b === 'gefaellt' ? 'gefaellt' : bald];
  const kocht = figs.find(e => e.st.anim === 'kochen');
  const licht = R.tageslicht(S.t);
  ton.update({
    hoerer, hoererInnen, schlaeft, zoom, dunkel: licht.dunkel, uhr: licht.uhr, stadt: SZENE === 'jena', laeuft: S.play, tempo: S.tempo,
    figuren: figs.map(e => ({ id: e.ref.id, art: e.ref.fig.art, anim: e.st.anim, at: e.st.at, x: e.gx, y: e.gy, moving: !!e.st.moving, blase: e.st.blase, innen: !!e.inH, fliegt: (e.st.hoehe || 0) > 30, klein: !!(e.ref.fig.aussehen?.frischling || e.ref.fig.aussehen?.kitz), taetigkeit: e.st.taetigkeit })),
    feuer: zst('feuer') === 'brennt' ? pos('feuer') : null, kocht: kocht ? [kocht.gx, kocht.gy] : null,
    teich: WELT.effekte?.libellen?.[0] || [0, 0], ereignisse, wetter: welt.wetterBei(S.t),
  });
}

// ---------------- Katalog ----------------
let reiter = 'items';
document.querySelectorAll('[data-reiter]').forEach(b => b.onclick = () => {
  reiter = b.dataset.reiter;
  document.querySelectorAll('[data-reiter]').forEach(x => x.classList.toggle('an', x === b));
  zeigeKatalog();
});
$('btn-katalog').onclick = () => { $('katalog').hidden = false; zeigeKatalog(); };
$('katalog').addEventListener('click', (e) => { if (e.target.id === 'katalog') schliesse('katalog'); });

function zeigeKatalog() {
  const inh = $('katalog-inhalt');
  inh.replaceChildren();
  if (reiter === 'items') {
    const r = document.createElement('div'); r.className = 'raster';
    for (const [key, it] of Object.entries(ITEMS)) {
      const zst = it.vorschau || (it.zustaende ? it.zustaende[0] : 'standard');
      const inst = { typ: key, def: it, variante: 0, seed: 0, r: 0, daten: key === 'wand' ? { w: true, o: true, fenster: true } : key === 'tuer' ? { achse: 'x' } : null };
      const sp = itemSprite(inst, zst, 0);
      const k = document.createElement('div'); k.className = 'karte';
      const b = document.createElement('div'); b.className = 'bild';
      b.append(bildVon(sp, 2, 140, 136));
      const tx = document.createElement('div'); tx.className = 'text';
      tx.innerHTML = `<b>${esc(it.name)}</b><small>${esc(it.beschreibung)}</small><small><code>${esc(key)}</code> · ${it.groesse.join('×')}${it.zustaende ? ' · ' + it.zustaende.length + ' Zustände' : ''}${it.varianten > 1 ? ' · ' + it.varianten + ' Varianten' : ''}</small>`;
      k.append(b, tx); r.append(k);
    }
    inh.append(r);
  } else {
    const kopf = document.createElement('div'); kopf.className = 'baukasten-kopf';
    kopf.innerHTML = `<button id="wuerfeln">Neue Figuren würfeln</button><span class="hinweis">${BAUKASTEN.frisuren.length} Frisuren · ${BAUKASTEN.baerte.length} Bärte · ${BAUKASTEN.oberteile.length} Oberteile · ${BAUKASTEN.hosen.length} Hosen · ${BAUKASTEN.kopf.length} Kopfbedeckungen · ${BAUKASTEN.stoffe.length} Stofffarben · ${BAUKASTEN.koerper.length} Körperformen · ${BAUKASTEN.haut.length} Hauttöne</span>`;
    inh.append(kopf);
    const r = document.createElement('div'); r.className = 'raster';
    inh.append(r);
    const wuerfeln = () => {
      r.replaceChildren();
      const pick = (a) => a[Math.floor(Math.random() * a.length)];
      for (let i = 0; i < 12; i++) {
        const look = {
          koerper: pick(BAUKASTEN.koerper), haut: pick(BAUKASTEN.haut),
          haar: { stil: pick(BAUKASTEN.frisuren), farbe: pick(BAUKASTEN.haarfarben) },
          bart: Math.random() < .3 ? pick(BAUKASTEN.baerte) : 'keiner',
          oberteil: { stil: pick(BAUKASTEN.oberteile), farbe: pick(BAUKASTEN.stoffe), farbe2: pick(BAUKASTEN.stoffe) },
          hose: { stil: pick(BAUKASTEN.hosen), farbe: pick(BAUKASTEN.stoffe) },
          schuhe: pick(['braun', 'schwarz', 'rot', 'leder', 'anthrazit']),
          kopf: Math.random() < .5 ? { stil: pick(BAUKASTEN.kopf), farbe: pick(BAUKASTEN.stoffe) } : { stil: 'keine' },
          extras: BAUKASTEN.extras.filter(() => Math.random() < .2).map(x => x + (x === 'schal' || x === 'rucksack' || x === 'tasche' ? ':' + pick(BAUKASTEN.stoffe) : '')),
        };
        const fig = { id: 'probe' + Math.random(), art: 'mensch', aussehen: look };
        const k = document.createElement('div'); k.className = 'karte';
        const b = document.createElement('div'); b.className = 'bild';
        const anim = pick(['stehen', 'winken', 'reden', 'lachen', 'gehen']);
        b.append(bildVon(figurSprite(fig, anim, Math.random() * 3, pick(['S', 'SO', 'SW', 'O', 'W'])), 2, 140, 136));
        const tx = document.createElement('div'); tx.className = 'text';
        tx.innerHTML = `<small>${esc(look.koerper)} · ${esc(look.haar.stil)} ${esc(look.haar.farbe)} · ${esc(look.oberteil.stil)} ${esc(look.oberteil.farbe)} · ${esc(look.hose.stil)} ${esc(look.hose.farbe)}${look.kopf.stil !== 'keine' ? ' · ' + esc(look.kopf.stil) : ''}${look.extras.length ? ' · ' + esc(look.extras.join(', ')) : ''}</small>`;
        k.append(b, tx); r.append(k);
      }
    };
    $('wuerfeln').onclick = wuerfeln;
    wuerfeln();
  }
}

// ---------------- Suchspiel „Wo ist …?“ ----------------
// Aufträge stehen in src/world/suchen.js bzw. src/welt-jena/suchen.js. Gefunden wird durch Anklicken in der Welt (suchFund).
const SUCH = { liste: [], stand: null, toastTimer: 0, neuTimer: 0 };
function suchLade() {
  const st = speicher.get('suchen', null);
  SUCH.stand = st && typeof st === 'object' && st.gefunden && typeof st.gefunden === 'object'
    ? { gefunden: st.gefunden, aktuell: st.aktuell || null, begonnen: !!st.begonnen }
    : { gefunden: {}, aktuell: null, begonnen: false };
}
const suchSpeichern = () => speicher.set('suchen', SUCH.stand);

// Aufträge prüfen: Nur was es in der Welt wirklich gibt, kommt in die Liste.
function suchVorbereiten() {
  const ids = new Set();
  for (const a of Array.isArray(SUCHAUFTRAEGE) ? SUCHAUFTRAEGE : []) {
    try {
      if (!a || !a.id || !a.text || ids.has(a.id)) throw new Error('Auftrag ohne id/text oder doppelt');
      const ziele = (Array.isArray(a.ziel) ? a.ziel : [a.ziel]).filter(z => z && typeof z === 'object').map(z => {
        const fenster = !z.zeit ? null : (Array.isArray(z.zeit[0]) ? z.zeit : [z.zeit]).map(([v, b]) => [zeit(v), zeit(b)]);
        if (fenster && fenster.some(([v, b]) => isNaN(v) || isNaN(b))) throw new Error('Zeitfenster unlesbar');
        let kand = [];
        if (z.item) kand = welt.byId.has(z.item) ? [z.item] : [];
        else if (z.typ) kand = welt.items.filter(i => i.typ === z.typ).map(i => i.id);
        else if (z.figur) kand = welt.comp.figuren.has(z.figur) ? [z.figur] : [];
        else if (Array.isArray(z.figuren)) kand = z.figuren.filter(id => welt.comp.figuren.has(id));
        return { ...z, fenster, kand };
      }).filter(z => z.kand.length);
      const alle = new Set(ziele.flatMap(z => z.kand));
      if (!alle.size) throw new Error('Ziel gibt es in der Welt nicht');
      const n = a.anzahl === 'alle' ? alle.size : a.anzahl > 0 ? Math.min(Math.floor(a.anzahl), alle.size) : 1;
      ids.add(a.id);
      SUCH.liste.push({ id: a.id, text: a.text, hinweis: a.hinweis || '', tipp: a.tipp || '', ziele, n, menge: !!a.anzahl });
    } catch (err) {
      console.info('Suchauftrag übersprungen:', a?.id || a, '–', err.message);
    }
  }
}
const suchGefunden = (a) => (Array.isArray(SUCH.stand.gefunden[a.id]) ? SUCH.stand.gefunden[a.id] : []);
const suchFertig = (a) => suchGefunden(a).length >= a.n;
const suchAktuell = () => SUCH.liste.find(a => a.id === SUCH.stand.aktuell && !suchFertig(a)) || SUCH.liste.find(a => !suchFertig(a)) || null;

// Passt das Angeklickte zum Ziel? Gibt den Schlüssel des Treffers zurück (Item-id oder Figur-id).
// streng = false: nur „das richtige Ding“, ohne Zeit und Tätigkeit (für den „Fast!“-Hinweis).
function suchTrifft(z, p, streng = true) {
  let key;
  if (p.kind === 'item') {
    const it = p.ref;
    if (!(z.item ? it.id === z.item : z.typ ? it.typ === z.typ : false)) return null;
    if (streng && z.zustand && welt.zustand(it, S.t) !== z.zustand) return null;
    key = it.id;
  } else {
    const id = p.ref.fig?.id;
    if (!(z.figur ? z.figur === id : Array.isArray(z.figuren) && z.figuren.includes(id))) return null;
    if (streng) {
      const st = jetzt(p.ref);
      if (st.versteckt) return null;
      if (z.taetigkeit && !String(st.taetigkeit || '').includes(z.taetigkeit)) return null;
      if (z.anim && st.anim !== z.anim) return null;
      if (z.traegt && st.traegt !== z.traegt) return null;
    }
    key = id;
  }
  if (streng && z.fenster && !z.fenster.some(([v, b]) => v <= b ? S.t >= v && S.t <= b : S.t >= v || S.t <= b)) return null;
  if (streng && z.nacht && R.tageslicht(S.t).dunkel < .3) return null;
  return key;
}

function suchFund(p) {
  if (!p || !SUCH.liste.length) return;
  const neu = [];
  for (const a of SUCH.liste) {
    if (suchFertig(a)) continue;
    for (const z of a.ziele) {
      const key = suchTrifft(z, p);
      if (key == null) continue;
      const g = suchGefunden(a);
      if (!g.includes(key)) { SUCH.stand.gefunden[a.id] = [...g, key]; neu.push(a); }
      break;
    }
  }
  if (neu.length) {
    SUCH.stand.begonnen = true;
    suchSpeichern();
    const a = neu[0], g = suchGefunden(a).length;
    const name = p.kind === 'fig' ? p.ref.fig.name : p.ref.name;
    const allesFertig = SUCH.liste.every(suchFertig);
    suchToast(allesFertig ? 'Alles gefunden! Der Forst hat keine Geheimnisse mehr vor dir.'
      : a.menge && !suchFertig(a) ? `Gefunden: ${name} (${g} von ${a.n})`
      : `Gefunden: ${a.text}`, true);
    suchKlang(suchFertig(a));
    suchZeige(neu.map(x => x.id));
    return;
  }
  // Das richtige Ding, aber nicht im richtigen Moment (oder schon gezählt)? Dann ein freundlicher Hinweis.
  const akt = suchAktuell();
  const offen = SUCH.liste.filter(a => !suchFertig(a)).sort((x, y) => (y === akt) - (x === akt));
  for (const a of offen) {
    const key = a.ziele.map(z => suchTrifft(z, p, false)).find(k => k != null);
    if (key == null) continue;
    const rest = a.n - suchGefunden(a).length;
    suchToast(a.menge && suchGefunden(a).includes(key) ? `Den hast du schon. Noch ${rest} übrig.` : `Fast! Für „${a.text}“ ist es nicht der richtige Moment.`, false);
    return;
  }
}

function suchToast(text, gut) {
  const el = $('such-toast');
  el.textContent = text;
  el.classList.toggle('gut', !!gut);
  el.hidden = false;
  el.classList.remove('weg'); void el.offsetWidth; el.classList.add('zeigen');
  clearTimeout(SUCH.toastTimer);
  SUCH.toastTimer = setTimeout(() => { el.classList.remove('zeigen'); el.hidden = true; }, 2800);
}
// Dezentes „Pling“ über die vorhandene Ton-Engine, nur wenn der Ton ohnehin an ist
function suchKlang(ganz) {
  try {
    if (!ton.an || !ton.ac) return;
    ton.piep(988, .22, .09, 'sine', 'aussen');
    ton.piep(1319, ganz ? .5 : .3, .08, 'sine', 'aussen', .11);
    if (ganz) ton.piep(1760, .6, .06, 'sine', 'aussen', .24);
  } catch { }
}

// Liste, Fortschritt, Abzeichen
function suchZeige(frisch = []) {
  const fertig = SUCH.liste.filter(suchFertig).length, n = SUCH.liste.length;
  $('such-stand').textContent = n ? (fertig === n ? `Alle ${n} gefunden. Wunderbar!` : `${fertig} von ${n} gefunden`) : 'Gerade gibt es nichts zu suchen.';
  $('such-balken').style.width = (n ? fertig / n * 100 : 0) + '%';
  const akt = suchAktuell();
  const fokus = document.activeElement?.closest?.('#such-liste') ? document.activeElement.dataset.fokus : null;
  const ol = $('such-liste');
  ol.innerHTML = SUCH.liste.map((a, i) => {
    const g = suchGefunden(a).length, ok = suchFertig(a), istAkt = akt === a;
    return `<li class="${ok ? 'erledigt' : ''}${istAkt ? ' aktuell' : ''}${frisch.includes(a.id) ? ' frisch' : ''}" data-id="${esc(a.id)}">
      <span class="haken" aria-hidden="true">${ok ? '✓' : ''}</span>
      <div class="such-text">
        <button class="such-wahl" data-fokus="w${i}" aria-pressed="${istAkt}" ${ok ? 'disabled' : ''} title="${ok ? 'Gefunden' : 'Diesen Auftrag als Nächstes suchen'}">${esc(a.text)}<span class="sr">${ok ? ' (gefunden)' : ''}</span></button>
        ${a.menge ? `<span class="zaehler">${g} von ${a.n}</span>` : ''}
        ${a.hinweis ? `<small>${esc(a.hinweis)}</small>` : ''}
        <p class="tipp-text" id="tipp-${i}" hidden>${esc(a.tipp || 'Schau dich gut um!')}</p>
      </div>
      ${ok ? '' : `<button class="such-tipp" data-fokus="t${i}" aria-expanded="false" aria-controls="tipp-${i}">Tipp</button>`}
    </li>`;
  }).join('');
  ol.querySelectorAll('.such-wahl').forEach(b => b.onclick = () => {
    SUCH.stand.aktuell = b.closest('li').dataset.id; SUCH.stand.begonnen = true; suchSpeichern(); suchZeige();
  });
  ol.querySelectorAll('.such-tipp').forEach(b => b.onclick = () => {
    const t = b.closest('li').querySelector('.tipp-text');
    t.hidden = !t.hidden; b.setAttribute('aria-expanded', String(!t.hidden)); b.classList.toggle('an', !t.hidden);
  });
  if (fokus) ol.querySelector(`[data-fokus="${fokus}"]`)?.focus();
  // Abzeichen: zugeklappt, zeigt den aktuellen Auftrag
  const ab = $('such-abzeichen');
  ab.innerHTML = akt ? `<b>Suche:</b> ${esc(akt.text)}${akt.menge ? ` <span class="zaehler">${suchGefunden(akt).length}/${akt.n}</span>` : ''} <span class="such-mini">${fertig}/${n}</span>`
    : `<b>Suchspiel:</b> alles gefunden <span class="such-mini">${fertig}/${n}</span>`;
  ab.hidden = !(SUCH.stand.begonnen && $('suchen').hidden && n);
}
function suchFensterAuf() {
  if (schmal()) { $('info').hidden = true; S.auswahl = null; schliesse('figurenliste'); }
  $('suchen').hidden = false;
  $('btn-suchen').classList.add('an'); $('btn-suchen').setAttribute('aria-expanded', 'true');
  if (!SUCH.stand.begonnen) { SUCH.stand.begonnen = true; suchSpeichern(); }
  suchZeige();
}
function suchFensterZu() {
  $('btn-suchen').classList.remove('an'); $('btn-suchen').setAttribute('aria-expanded', 'false');
  suchZeige();
}
function suchNeu() {
  const b = $('such-neu');
  if (!b.classList.contains('warn')) {
    b.classList.add('warn'); b.textContent = 'Wirklich? Alles zurücksetzen';
    clearTimeout(SUCH.neuTimer);
    SUCH.neuTimer = setTimeout(() => { b.classList.remove('warn'); b.textContent = 'Neu beginnen'; }, 4000);
    return;
  }
  clearTimeout(SUCH.neuTimer);
  b.classList.remove('warn'); b.textContent = 'Neu beginnen';
  SUCH.stand = { gefunden: {}, aktuell: null, begonnen: true };
  suchSpeichern();
  suchZeige();
  suchToast('Alles auf Anfang. Viel Spaß beim Suchen!', false);
}
suchLade();
suchVorbereiten();
$('btn-suchen').onclick = () => { if ($('suchen').hidden) suchFensterAuf(); else schliesse('suchen'); };
$('such-abzeichen').onclick = suchFensterAuf;
$('such-neu').onclick = suchNeu;
window.WIMMEL.such = { SUCH, trifft: suchTrifft, springe, S }; // für Tests und die Konsole
suchZeige();

// ---------------- Start ----------------
ENT = starteEntdecken({ WELT, welt, S, R, speicher, esc, $, jetzt, setzeZeit, setzePlay, zeigeInfo, tagIndex, schmal, knoepfeHoehe });
ausHash();
window.addEventListener('hashchange', ausHash);
toggleAdmin(speicher.get('admin', window.innerWidth >= 700));
requestAnimationFrame((n) => { last = n; tick(n); $('lade').classList.add('weg'); });
