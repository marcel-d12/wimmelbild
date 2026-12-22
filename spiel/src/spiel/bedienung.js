// Leiste, Infostand und die Fenster: Karte, Tasche, Aufträge, Leute, Einrichten, Einstellungen, Beet, Ausruhen.
import * as F from './fenster.js';
import { S, TAGE, WETTERTEXT, wetter, uhr, datum, herzen, speichern, loeschen, regnet } from './zustand.js';
import * as T from './ton.js';
import { RAEUME } from '../welt/raeume.js';
import { FIGUREN, MASCHINEN } from '../welt/figuren.js';
import { SACHEN, ERNTE } from '../welt/sachen.js';
import { AUFTRAEGE, SPUREN } from '../welt/auftraege.js';
import { DINGE } from '../gfx/moebel.js';
import { masse } from '../gfx/raum.js';
import * as Sim from './welt.js';
import { G, gib, nimm, laufende, schrittVon, spurZahl, nameVon } from './geschichte.js';

const { h, $, symbol, fenster, schliesse, istOffen, hinweis } = F;
const { KLANG } = T;
export const ORTE = ['platz', 'kammer', 'back', 'werk', 'saal', 'halt', 'forst'];
export const kurzname = { platz: 'Lindenplatz', kammer: 'Deine Kammer', back: 'Backstube', werk: 'Werkstatt', saal: 'Ratssaal', halt: 'Halt und Gärten', forst: 'Forst' };

// ---------- Leisten ----------
const KNOEPFE = [['karte', 'Karte', () => karte()], ['tasche', 'Tasche', () => tasche()], ['auftrag', 'Aufträge', () => auftraege()], ['leute', 'Leute', () => leute()], ['moebel', 'Einrichten', () => einrichten()], ['zahnrad', 'Optionen', () => optionen()]];
export function baueLeiste() {
  $('#knoepfe').replaceChildren(...KNOEPFE.map(([id, t, f]) => h('button', { type: 'button', 'data-id': id, 'aria-label': t, onclick: () => { if (istOffen(id)) schliesse(id); else { F.schliesse('info', true); f(); } } }, symbol(id, 1), h('span', { text: t }))));
}
let alt = '';
export function leiste() {
  const d = S.d; if (!d) return; const l = laufende(), k = l.find(q => q === d.verfolgt) || l.find(q => q === 'ankommen') || l.filter(q => !['abstimmung', 'stimmen', 'spuren'].includes(q)).pop() || l[0];
  const neu = [d.tag, Math.floor(d.min / 10), d.geld, d.ort, k, k && d.auftraege[k].s, l.length].join('|'); if (neu === alt) return; alt = neu;
  $('#uhr').replaceChildren(h('b', { text: `${TAGE[d.tag % 7].slice(0, 2)} ${uhr(d.min)}` }), h('span', { text: { sonne: d.min > 1240 ? 'Klar' : 'Sonne', regen: regnet() ? 'Regen' : 'Bewölkt', wind: 'Wind', nebel: d.min < 660 ? 'Nebel' : 'Heiter', heiss: d.min > 1240 ? 'Warm' : 'Hitze' }[wetter()] }));
  $('#uhr').setAttribute('aria-label', `${TAGE[d.tag % 7]}, ${uhr(d.min)} Uhr, ${WETTERTEXT[wetter()]}. Zeit vergehen lassen`);
  $('#geld').replaceChildren(symbol('taler', 1), h('b', { text: d.geld }));
  $('#ortsname').textContent = RAEUME[d.ort].name; const z = $('#ziel'); z.hidden = !k; if (k) z.replaceChildren(h('b', { text: AUFTRAEGE[k].titel }), h('span', { text: schrittVon(k).kurz }));
  $('#knoepfe [data-id=moebel]').hidden = d.ort !== 'kammer';
}
// ---------- Infostand ----------
export function info({ bild, name, art, text, knoepfe = [] }) {
  const e = $('#info'); e.hidden = false; F.setze(e, h('header', {}, h('h2', { text: name }), h('button.zu', { type: 'button', 'aria-label': 'Schließen', onclick: infoWeg }, '×')), h('div.bild', {}, bild), art ? h('p.art', { text: art }) : null, h('p', { text }), knoepfe.length ? h('div.knoepfe', {}, knoepfe.map(([t, f]) => h('button', { type: 'button', onclick: () => { infoWeg(); f(); } }, t))) : null);
}
export const infoWeg = () => { $('#info').hidden = true; };

// ---------- Karte ----------
export function karte() {
  const wer = (o) => Sim.wesen.filter(w => w.raum === o && (w.mensch || (w.maschine && w.id !== 'kiepe')));
  fenster('karte', 'Karte von Lindmoor', [h('p', { text: 'Tipp auf einen Ort, um hinzugehen. Der Weg dauert zehn Minuten.' }), h('div.orte', {}, ORTE.map(o => h('button.ort' + (o === S.d.ort ? '.hier' : ''), { type: 'button', disabled: o === S.d.ort, onclick: () => { schliesse('karte', true); G.reise(o); } }, h('b', { text: kurzname[o] }), o === S.d.ort ? h('small', { text: 'Du bist hier' }) : null, h('div.koepfe', {}, wer(o).map(w => { const c = w.look ? F.kopf(w.look, 1) : F.wesenBild(w.wesen, 0.7); c.title = w.name; return c; })))))], { breit: 560 });
}
// ---------- Tasche ----------
export function tasche() {
  const k = Object.keys(S.d.inv), info = h('p.sachtext', { 'aria-live': 'polite', text: k.length ? 'Tipp eine Sache an.' : 'Noch leer. Im Forst wachsen Kräuter, Pilze und Beeren. Lauf einfach drüber, dann hebst du sie auf.' });
  fenster('tasche', 'Tasche', [h('div.faecher', {}, k.map(id => h('button.fach', { type: 'button', 'aria-label': `${SACHEN[id].name}, ${S.d.inv[id]} Stück`, onclick: () => { info.replaceChildren(h('b', { text: SACHEN[id].name + '. ' }), SACHEN[id].text); KLANG.klick(); } }, symbol(id, 1), h('i', { text: S.d.inv[id] }))), Array.from({ length: Math.max(0, 12 - k.length) }, () => h('div.fach'))), info], { breit: 380 });
}
// ---------- Aufträge ----------
export function auftraege() {
  const fertig = Object.keys(S.d.auftraege).filter(k => S.d.auftraege[k].fertig), sp = Object.keys(S.d.spuren);
  fenster('auftrag', 'Aufträge', [laufende().map(k => { const A = AUFTRAEGE[k], s = schrittVon(k), z = s.typ === 'zaehl' && s.n > 1 ? ` (${Math.min(s.n, s.f(S.d, { spuren: spurZahl }))} von ${s.n})` : s.typ === 'bring' ? ` (${Math.min(s.n, S.d.inv[s.ding] || 0)} von ${s.n})` : ''; return h('button.auftrag', { type: 'button', title: 'Oben anzeigen', onclick: () => { S.d.verfolgt = k; leiste(); KLANG.klick(); schliesse('auftrag', true); } }, FIGUREN[A.von] ? F.kopf(FIGUREN[A.von].look, 1) : symbol('auftrag', 1), h('div', {}, h('b', { text: A.titel }), h('span', { text: s.kurz + z }))); }), laufende().length ? null : h('p', { text: 'Gerade nichts offen. Sprich mit den Leuten, über manchen hängt ein Ausrufezeichen.' }),
    sp.length ? [h('h3', { text: `Spuren (${sp.length} von 7)` }), sp.map(k => h('div.spur', {}, h('b', { text: SPUREN[k].titel }), h('span', { text: SPUREN[k].text })))] : null,
    fertig.length ? [h('h3', { text: 'Erledigt' }), h('p.klein', { text: fertig.map(k => AUFTRAEGE[k].titel).join(', ') })] : null], { breit: 460 });
}
// ---------- Leute ----------
export function leute() {
  const wo = (id) => { const w = G.figur(id); return w.raum ? `${kurzname[w.raum]}: ${FIGUREN[id]._tut || ''}` : 'ist zu Hause'; };
  fenster('leute', 'Leute in Lindmoor', Object.entries(FIGUREN).map(([id, f]) => { const da = S.d.getroffen[id], v = Object.entries(S.d.vorlieben || {}).filter(([k, a]) => k.startsWith(id + ':') && (a === 'liebt' || a === 'mag')).map(([k]) => SACHEN[k.split(':')[1]].name);
    return h('div.person' + (da ? '' : '.fremd'), {}, F.kopf(f.look, 2), h('div', {}, h('b', { text: da ? `${f.name}, ${f.alter}` : 'Noch nicht getroffen' }), h('small', { text: da ? f.rolle : 'Sprich mit der Person, dann lernst du sie kennen.' }), da ? h('span', { text: wo(id) }) : null, da && v.length ? h('small', { text: 'Mag: ' + v.join(', ') }) : null), F.herzReihe(herzen(id))); }), { breit: 520 });
}
// ---------- Einstellungen ----------
export function optionen() {
  const D = S.d, wahl = (titel, werte, jetzt, setz) => h('div.reihe', {}, h('span', { text: titel }), h('div.wahlreihe', {}, werte.map(([w, t]) => h('button.schalter' + (jetzt() === w ? '.an' : ''), { type: 'button', 'aria-pressed': jetzt() === w ? 'true' : 'false', onclick: () => { setz(w); KLANG.klick(); speichern(); optionen(); } }, t))));
  const weg = h('button.zweit', { type: 'button', onclick: () => { if (weg.dataset.sicher) { loeschen(); location.reload(); } else { weg.dataset.sicher = 1; weg.textContent = 'Wirklich? Nochmal tippen löscht den Spielstand'; } } }, 'Neu beginnen');
  fenster('zahnrad', 'Optionen', [wahl('Ton', [[true, 'An'], [false, 'Aus']], T.tonAn, (w) => { if (w !== T.tonAn()) T.schalte(); }), wahl('Zeit', [[0.6, 'Gemütlich'], [1, 'Normal'], [1.8, 'Schnell']], () => D.tempo, (w) => { D.tempo = w; }), wahl('Größe', [[0, 'Automatisch'], [1, 'Klein'], [2, 'Mittel'], [3, 'Groß']], () => D.zoom || 0, (w) => { D.zoom = w; G.passe(); }),
    h('p.klein', { text: 'Klicken oder WASD zum Laufen, E zum Ansprechen, Enter zum Schreiben, Escape schließt Fenster. Gespeichert wird automatisch in diesem Browser.' }), weg], { breit: 420, leise: istOffen('zahnrad') });
}
// ---------- Zeit vergehen lassen ----------
export function ausruhen() {
  const m = S.d.min, z = [[540, 'Vormittag, 9 Uhr'], [720, 'Mittag, 12 Uhr'], [900, 'Nachmittag, 15 Uhr'], [1080, 'Abend, 18 Uhr'], [1260, 'Nacht, 21 Uhr']].filter(q => q[0] > m + 10);
  fenster('ausruhen', `${TAGE[S.d.tag % 7]}, ${datum(S.d.tag)}`, [h('p', { text: `${uhr(m)} Uhr. ${WETTERTEXT[wetter()]}. Willst du dich hinsetzen und warten?` }), h('div.stapel', {}, z.map(([t, n]) => h('button', { type: 'button', onclick: () => { schliesse('ausruhen', true); G.warte(t); } }, `Bis ${n}`)), h('button.zweit', { type: 'button', onclick: () => { schliesse('ausruhen', true); G.schlafen(); } }, 'Schlafen gehen'))], { breit: 340 });
}

// ---------- Beet ----------
export const reif = (b) => b && b.n >= Object.values(SACHEN).find(s => s.samen === b.s).naechte;
export const stufe = (b) => { const N = Object.values(SACHEN).find(s => s.samen === b.s).naechte; return b.n >= N ? 3 : b.n ? Math.min(2, 1 + Math.floor(b.n / N * 2)) : 0; };
export function beet(i) {
  const b = S.d.beete[i];
  if (reif(b)) { const e = ERNTE[b.s], n = b.s === 'radies' ? 2 : b.s === 'kuerbis' ? 1 : 2; S.d.beete[i] = null; G.pose('buck', 0.7); gib(e, n); speichern(); return; }
  if (b && !b.g) { b.g = 1; G.pose('gies', 1.1); KLANG.sammeln(); G.wasser(i); speichern(); return; }
  if (b) { hinweis('Gegossen. Morgen ist es ein Stück gewachsen.', symbol(ERNTE[b.s], 1)); return; }
  const s = Object.keys(S.d.inv).filter(k => SACHEN[k].samen);
  fenster('beet', 'Freies Beet', s.length ? [h('p', { text: 'Was willst du säen?' }), h('div.stapel', {}, s.map(k => h('button', { type: 'button', onclick: () => { schliesse('beet', true); nimm(k); S.d.beete[i] = { s: SACHEN[k].samen, n: 0, g: 0 }; G.pose('buck', 0.7); KLANG.sammeln(); hinweis('Gesät. Jetzt noch gießen: Beet noch einmal antippen.', symbol(k, 1)); speichern(); } }, symbol(k, 1), h('span', { text: `${SACHEN[k].name} (${S.d.inv[k]})` }))))] : h('p', { text: 'Du hast keine Samen. Die gibt es am Marktstand „Vorrat“ auf dem Lindenplatz.' }), { breit: 340 });
}

// ---------- Kammer einrichten ----------
export const bau = { an: false, id: null, dr: 0, ziel: null };
const inKammer = () => Sim.raeume.kammer;
export function kammerLaden() { const R = inKammer(); if (!S.d.kammer) S.d.kammer = RAEUME.kammer.dinge.map(d => d.slice()); R.dinge = S.d.kammer.map(d => ({ id: d[0], x: d[1], y: d[2], dr: d[3] || 0 })); R.wegNeu(); }
function neuLegen() { kammerLaden(); inKammer().backe(); G.neuLicht(); }
export function passt(id, x, y, dr) {
  const R = inKammer(), [b, t] = masse(id, dr), D = DINGE[id], ich = Sim.ich; if (x < 0 || y < 0 || x + b > R.B || y + t > R.H) return false; if (D.wand && !(dr % 2 ? y === 0 : x === 0)) return false;
  for (const d of S.d.kammer) { const [b2, t2] = masse(d[0], d[3] || 0), D2 = DINGE[d[0]]; if (!!D2.flach !== !!D.flach || !!D2.wand !== !!D.wand) continue; if (x < d[1] + b2 && d[1] < x + b && y < d[2] + t2 && d[2] < y + t) return false; }
  if (!D.flach && !D.wand) for (let j = y; j < y + t; j++) for (let i = x; i < x + b; i++) if ((i === 0 && j === 5) || (i === Math.round(ich.x) && j === Math.round(ich.y))) return false; return true;
}
export function einrichten() {
  bau.an = true; const liste = h('div.gitter');
  const male = () => {
    const k = Object.keys(S.d.moebel).filter(q => S.d.moebel[q] > 0);
    liste.replaceChildren(...(k.length ? k.map(id => h('button.moebel' + (bau.id === id ? '.an' : ''), { type: 'button', title: DINGE[id].text, onclick: () => { bau.id = bau.id === id ? null : id; bau.dr = 0; KLANG.klick(); male(); } }, F.dingBild(id, 56), h('b', { text: DINGE[id].name }), h('i', { text: S.d.moebel[id] }))) : [h('p', { text: 'Dein Lager ist leer. Yusuf in der Werkstatt hat einen Möbelkatalog. Tipp im Zimmer auf ein Möbelstück, um es aufzunehmen.' })])); knopf.disabled = !bau.id;
  };
  const knopf = h('button', { type: 'button', onclick: () => drehen() }, 'Drehen (R)'); bau.male = male;
  fenster('moebel', 'Einrichten', [h('p', { text: 'Wähl ein Möbelstück und tipp auf den Boden. Aufgestellte Möbel tippst du an, um sie aufzunehmen.' }), liste, h('div.knoepfe', {}, knopf, h('button.gross', { type: 'button', onclick: () => { schliesse('moebel'); fertig(); } }, 'Fertig'))], { breit: 330, klasse: 'seite', zu: fertig }); male(); G.passe();
}
function fertig() { bau.an = false; bau.id = null; G.passe(); speichern(); }
export function drehen() { if (!bau.id) return; bau.dr = (bau.dr + 1) % 4; KLANG.klick(); }
export function bauKlick(kx, ky, ding) {
  if (bau.id) {
    if (DINGE[bau.id].wand) bau.dr = ky === 0 && kx !== 0 ? 1 : kx === 0 ? 0 : bau.dr;
    if (!passt(bau.id, kx, ky, bau.dr)) { KLANG.nein(); return; } S.d.kammer.push([bau.id, kx, ky, bau.dr]); if (--S.d.moebel[bau.id] <= 0) { delete S.d.moebel[bau.id]; bau.id = null; } KLANG.sammeln(); neuLegen(); bau.male?.(); speichern(); return;
  }
  if (!ding) return; const i = inKammer().dinge.indexOf(ding); if (i < 0) return; const [id, , , dr] = S.d.kammer.splice(i, 1)[0]; S.d.moebel[id] = (S.d.moebel[id] || 0) + 1; bau.id = id; bau.dr = dr || 0; KLANG.auf(); neuLegen(); bau.male?.(); speichern();
}
export { nameVon, MASCHINEN };
