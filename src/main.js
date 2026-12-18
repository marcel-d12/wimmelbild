import WELT from './world/index.js';
import { baueWelt, itemSprite } from './engine/welt.js';
import { Renderer } from './engine/render.js';
import { stateAt, posAt, fmt, zeit } from './engine/drehbuch.js';
import { toScreen, toGrid } from './engine/iso.js';
import { figurSprite, BAUKASTEN, ARTEN } from './catalog/figuren.js';
import { ITEMS } from './catalog/items.js';
import { Ton } from './engine/ton.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const speicher = {
  get(k, d) { try { const v = localStorage.getItem('wimmel.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('wimmel.' + k, JSON.stringify(v)); } catch { } },
};

const welt = baueWelt(WELT);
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

// Start-Zeit aus dem Link (#t75) oder Figur (#jorin)
function ausHash() {
  const h = location.hash.slice(1);
  const m = h.match(/^t(\d+)$/);
  if (m) springe(Math.min(L - .01, +m[1]));
  else if (welt.comp.figuren.has(h)) { S.folge = h; S.auswahl = { kind: 'fig', ref: welt.comp.figuren.get(h) }; zeigeInfo(); }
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
    $('tag-nr').textContent = 'Tag ' + (k + 1);
  }
}

// ---------------- Hauptschleife ----------------
let last = performance.now();
let infoTimer = 0;
function tick(now) {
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
  const wegeVon = S.o.wege && S.auswahl?.kind === 'fig' ? S.auswahl.ref : null;
  R.frame(S.t, { ...S.o, t: S.t, T: S.T, auswahl: S.auswahl, hover: S.hover, maus: S.maus, wegeVon, folge: S.folge, dachWeg: S.o.dach });
  if (ton.an) vertone();
  hud(now);
  infoTimer += dt;
  if (infoTimer > 0.25) { infoTimer = 0; if (!$('info').hidden) aktualisiereInfo(); }
  requestAnimationFrame(tick);
}

function hud() {
  const l = R.tageslicht(S.t);
  const h = Math.floor(l.uhr), m = Math.floor((l.uhr - h) * 60);
  $('uhrzeit').textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  $('loopzeit').textContent = `Tag ${welt.durchlauf + 1} · T+${fmt(S.t)}`;
  if (!$('admin').hidden) {
    $('kopfzeiger').style.left = (S.t / L * 100) + '%';
    if (document.activeElement !== $('regler')) $('regler').value = S.t;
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
    waehle(p);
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
function setzeZoom(z, cx, cy) {
  z = Math.max(1, Math.min(8, z));
  if (z === R.cam.zoom) return;
  const [wx, wy] = R.screenToWorld(cx, cy);
  R.cam.zoom = z;
  const [wx2, wy2] = R.screenToWorld(cx, cy);
  R.cam.x += wx - wx2; R.cam.y += wy - wy2;
}
window.addEventListener('resize', () => R.resize());

window.addEventListener('keydown', (e) => {
  if (e.target.matches('input, select, textarea')) return;
  if (e.code === 'Space') { e.preventDefault(); setzePlay(!S.play); }
  else if (e.key === 'ArrowLeft') springe(S.t - (e.shiftKey ? 1 : 10));
  else if (e.key === 'ArrowRight') springe(S.t + (e.shiftKey ? 1 : 10));
  else if (e.key === 'a' || e.key === 'A') toggleAdmin();
  else if (e.key === 'h' || e.key === 'H') setzeUI(!S.ohneUI);
  else if (e.key === 'Escape') { if (S.ohneUI) setzeUI(false); waehle(null); schliesse('katalog'); }
  else if (e.key === '+') setzeZoom(R.cam.zoom + 1, innerWidth / 2, innerHeight / 2);
  else if (e.key === '-') setzeZoom(R.cam.zoom - 1, innerWidth / 2, innerHeight / 2);
});

// ---------------- Auswahl und Info-Fenster ----------------
function waehle(p) {
  S.auswahl = p;
  if (!p) { $('info').hidden = true; return; }
  zeigeInfo();
}
function schliesse(id) { $(id).hidden = true; if (id === 'info') S.auswahl = null; if (id === 'figurenliste') $('btn-figuren').classList.remove('an'); }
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
function zeigeInfo() {
  infoSig = '';
  $('figurenliste').hidden = true; $('btn-figuren').classList.remove('an');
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
    const ged = (p.gedanken || []).find(g => S.t >= g.von && S.t < g.bis)?.text || '';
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
        <h3>Aussehen</h3><p>${esc(p.aussehen || '')}</p>
        <h3>Was ${esc(f.name.split(' ')[0])} so tut</h3><ul class="punkte">${(p.taetigkeiten || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <h3>Geschichte</h3><p>${esc(p.lore || '')}</p>
        <h3>Tagesablauf</h3><ul class="ablauf" id="info-ablauf">${evs.map(e => `<li data-t="${e.t}" class="${e.begegnung ? 'beg' : ''}"><span class="z">${fmt(e.t)}</span><span>${esc(e.text)}</span></li>`).join('')}</ul>`;
      $('btn-folge').onclick = () => { S.folge = S.folge === f.id ? null : f.id; aktualisiereFolgeKnopf(); };
      box.querySelectorAll('#info-ablauf li').forEach(li => li.onclick = () => springe(+li.dataset.t));
    }
    const sp = figurSprite(f, st.anim, st.at, 'SO');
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
    const sig = it.uid + '|' + zst;
    if (!neu && sig === infoSig) return;
    infoSig = sig;
    box.dataset.id = '';
    const extra = it.def.info?.[zst];
    box.innerHTML = `
      <div class="info-kopf"><div class="info-bild" id="info-bild"></div><div><h2>${esc(it.name)}</h2><div class="typ">${esc(it.def.kategorie)} · Kachel ${it.pos.join(', ')}</div></div></div>
      <p style="margin-top:12px">${esc(it.beschreibung)}</p>
      ${extra ? `<div class="jetzt">${esc(extra)}</div>` : ''}
      ${it.def.zustaende ? `<p class="typ">Zustand: ${esc(zst)}</p>` : ''}
      <p class="typ">Katalog-Name: <code>${esc(it.typ)}</code>${it.id.includes('@') ? '' : ` · ID: <code>${esc(it.id)}</code>`}</p>`;
    const sp = itemSprite(it, zst, 0);
    $('info-bild').replaceChildren(bildVon(sp, 2, 88, 108));
  }
}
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
    const day = [120, 196, 214], c = l.farbe, k = Math.min(1, l.dunkel * 1.5);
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
  baumVorher = [welt.ctx.baum, b];
  const kocht = figs.find(e => e.st.anim === 'kochen');
  ton.update({
    hoerer, hoererInnen, schlaeft, zoom, dunkel: R.tageslicht(S.t).dunkel, laeuft: S.play, tempo: S.tempo,
    figuren: figs.map(e => ({ id: e.ref.id, art: e.ref.fig.art, anim: e.st.anim, at: e.st.at, x: e.gx, y: e.gy, moving: !!e.st.moving, blase: e.st.blase, innen: !!welt.inHaus(e.gx, e.gy), fliegt: (e.st.hoehe || 0) > 30 })),
    feuer: zst('feuer') === 'brennt' ? pos('feuer') : null, kocht: kocht ? [kocht.gx, kocht.gy] : null,
    teich: WELT.effekte?.libellen?.[0] || [0, 0], ereignisse,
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

// ---------------- Start ----------------
ausHash();
window.addEventListener('hashchange', ausHash);
toggleAdmin(speicher.get('admin', window.innerWidth >= 700));
requestAnimationFrame((n) => { last = n; tick(n); $('lade').classList.add('weg'); });
