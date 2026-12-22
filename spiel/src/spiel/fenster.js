// Oberfläche: Fenster, Sprechblasen, Hinweise. Alles DOM, Bilder kommen aus dem Pixel-Bäcker.
import { backe, alsCanvas } from '../gfx/bake.js';
import { figurSprite } from '../gfx/figur.js';
import { wesenSprite } from '../gfx/wesen.js';
import { dingSprite } from '../gfx/raum.js';
import { DINGE } from '../gfx/moebel.js';
import { SACHEN, SYMBOLE } from '../welt/sachen.js';
import { KLANG } from './ton.js';

export const $ = (s, w = document) => w.querySelector(s);
/** Kleiner Bauhelfer: h('div.klasse', {onclick}, kinder…). Texte werden immer als Text eingesetzt. */
export function h(tag, attr = {}, ...kinder) {
  const [name, ...kl] = tag.split('.'), e = document.createElement(name || 'div'); if (kl.length) e.className = kl.join(' ');
  for (const [k, v] of Object.entries(attr || {})) { if (v === null || v === undefined || v === false) continue; if (k.startsWith('on')) e[k] = v; else if (k === 'text') e.textContent = v; else e.setAttribute(k, v === true ? '' : v); }
  for (const k of kinder.flat(Infinity)) if (k !== null && k !== undefined && k !== false) e.append(k);
  return e;
}
/** Inhalt ersetzen, leere Einträge überspringen */
export const setze = (e, ...k) => e.replaceChildren(...k.flat(Infinity).filter(x => x !== null && x !== undefined && x !== false));
const symb = new Map();
export function symbol(id, f = 2) { let s = symb.get(id); if (!s) symb.set(id, s = backe((SYMBOLE[id] || SACHEN[id].bild)())); const c = alsCanvas(s, f); c.className = 'pix'; c.setAttribute('aria-hidden', 'true'); return c; }
export function dingBild(id, max = 96, f) { const s = dingSprite(id, 0, f, 0), k = Math.max(1, Math.min(2, Math.floor(max / Math.max(s.w, s.h) * 2) / 2)); const c = alsCanvas(s, Math.max(s.w, s.h) > max ? max / Math.max(s.w, s.h) : k); c.className = 'pix'; return c; }
export function kopf(look, f = 3, pose = 'steh') { const z = look.kind ? -56 : -78; const c = alsCanvas(figurSprite(look, pose, 0, 1), f, [-17, z, 34, 36]); c.className = 'pix'; return c; }
export function ganz(look, f = 3, ri = 1, pose = 'steh', i = 0) { const c = alsCanvas(figurSprite(look, pose, i, ri), f, [-26, -84, 52, 92]); c.className = 'pix'; return c; }
export function wesenBild(id, f = 2) { const s = wesenSprite(id, 'steh', 0, 1); const c = alsCanvas(s, f); c.className = 'pix'; return c; }
export const bildVon = (e, f) => e.look ? kopf(e.look, f) : e.wesen ? wesenBild(e.wesen, Math.max(1, f - 1)) : e.id === 'hain' ? dingBild('hain', 34 * f) : null;

// ---------- Fenster ----------
const offen = new Map();
export function fenster(id, titel, inhalt, o = {}) {
  schliesse(id, true);
  const zu = () => { schliesse(id); o.zu?.(); };
  const f = h('section.fenster', { role: 'dialog', 'aria-label': titel, 'data-id': id }, h('header', {}, h('h2', { text: titel }), h('button.zu', { type: 'button', 'aria-label': 'Schließen', onclick: zu }, '×')), h('div.inhalt', {}, inhalt));
  if (o.breit) f.style.setProperty('--b', o.breit + 'px'); if (o.klasse) f.classList.add(o.klasse);
  $('#fenster').append(f); offen.set(id, { f, zu }); if (!o.leise) KLANG.auf();
  // Verschieben an der Titelleiste
  const k = $('header', f); k.onpointerdown = (e) => { if (e.target.closest('button') || innerWidth < 700) return; const r = f.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top; k.setPointerCapture(e.pointerId); k.onpointermove = (m) => { f.style.left = Math.max(0, Math.min(innerWidth - 80, m.clientX - dx)) + 'px'; f.style.top = Math.max(0, Math.min(innerHeight - 60, m.clientY - dy)) + 'px'; f.style.transform = 'none'; }; k.onpointerup = () => { k.onpointermove = null; }; };
  return f;
}
export function schliesse(id, leise) { const o = offen.get(id); if (!o) return false; o.f.remove(); offen.delete(id); if (!leise) KLANG.zu(); return true; }
export const istOffen = (id) => offen.has(id);
export const irgendwasOffen = () => [...offen.keys()].some(k => k !== 'info');
export function schliesseOberstes() { const k = [...offen.keys()].pop(); if (!k) return false; offen.get(k).zu(); return true; }
export function alleZu() { for (const k of [...offen.keys()]) schliesse(k, true); }

export function hinweis(text, bild, art = '') {
  const e = h('div.hinweis' + (art ? '.' + art : ''), { role: 'status' }, bild || null, h('span', { text }));
  $('#hinweise').append(e); setTimeout(() => e.classList.add('weg'), 3600 + text.length * 25); setTimeout(() => e.remove(), 4200 + text.length * 25);
  while ($('#hinweise').children.length > 3) $('#hinweise').firstChild.remove();
}

// ---------- Gespräch ----------
let tipp = null;
/** Zeigt eine Gesprächszeile. optionen: [{ t, f, art }]. Ohne Optionen: Weiter-Knopf, gibt ein Promise zurück. */
export function gespraech({ name, rolle, bild, herz = null, text, optionen, eingabe }) {
  const box = $('#gespraech'); box.hidden = false; clearInterval(tipp);
  const satz = h('p.satz', { 'aria-live': 'polite' }), wahl = h('div.wahl');
  box.replaceChildren(h('div.kopf', {}, bild || null), h('div.text', {}, h('div.name', {}, h('b', { text: name }), rolle ? h('span', { text: rolle }) : null, herz === null ? null : herzReihe(herz)), satz, wahl));
  KLANG.sprich(name.length % 7 - 3);
  let n = 0; const fertig = () => { clearInterval(tipp); tipp = null; satz.textContent = text; };
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (ruhig) satz.textContent = text; else tipp = setInterval(() => { n += 3; satz.textContent = text.slice(0, n); if (n >= text.length) fertig(); }, 24);
  satz.onclick = fertig;
  return new Promise((ja) => {
    const ops = optionen || [{ t: 'Weiter', f: () => ja() }];
    ops.forEach((o, i) => wahl.append(h('button.' + (o.art || 'normal'), { type: 'button', onclick: () => { if (tipp && !optionen) { fertig(); return; } KLANG.klick(); fertig(); Promise.resolve(o.f?.()).then(() => ja(i)); } }, o.bild || null, h('span', { text: o.t }))));
    if (eingabe) wahl.append(eingabe);
    if (matchMedia('(hover:hover)').matches) wahl.querySelector('button')?.focus({ preventScroll: true });
  });
}
export function gespraechEnde() { clearInterval(tipp); $('#gespraech').hidden = true; $('#gespraech').replaceChildren(); }
export const imGespraech = () => !$('#gespraech').hidden;
export function herzReihe(n) { return h('span.herzen', { role: 'img', 'aria-label': n + ' von 5 Herzen' }, [0, 1, 2, 3, 4].map(i => h('i' + (i < n ? '.voll' : '')))); }

// ---------- Sprechblasen ----------
const blasen = [];
export function blase(fig, text, o = {}) {
  const alt = blasen.filter(b => b.fig === fig); alt.forEach(b => { b.versatz += 1; }); while (alt.length > 1) { const b = alt.shift(); b.e.remove(); blasen.splice(blasen.indexOf(b), 1); }
  const e = h('div.blase' + (o.art ? '.' + o.art : ''), {}, fig.look ? kopf(fig.look, 1) : null, h('span', {}, o.ohneName ? null : h('b', { text: (fig.name || '').split(' ')[0] + ': ' }), document.createTextNode(text)));
  $('#blasen').append(e); const b = { fig, e, bis: performance.now() + (o.dauer || 2200 + text.length * 62), versatz: 0, h: 0 }; blasen.push(b); return b;
}
export function blasenLage(lage, jetzt) {
  for (let i = blasen.length - 1; i >= 0; i--) {
    const b = blasen[i], p = lage(b.fig); if (jetzt > b.bis || !p) { b.e.remove(); blasen.splice(i, 1); continue; }
    if (!b.h) { b.h = b.e.offsetHeight; b.b = b.e.offsetWidth; }
    const x = Math.max(6, Math.min(innerWidth - b.b - 6, p[0] - b.b / 2)); b.e.style.transform = `translate(${Math.round(x)}px,${Math.round(p[1] - b.h - 6 - b.versatz * (b.h + 3))}px)`; b.e.style.setProperty('--pf', Math.round(p[0] - x) + 'px');
  }
}
export function blasenWeg() { for (const b of blasen) b.e.remove(); blasen.length = 0; }
export { DINGE };
