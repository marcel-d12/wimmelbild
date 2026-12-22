// Titelbild mit Figureneditor.
import { HAUT, HAARE, STOFFE, FRISUREN, OBERTEILE, HUETE } from '../gfx/figur.js';
import { h, $, ganz, dingBild } from './fenster.js';
import { KLANG } from './ton.js';
import { laden, TAGE, uhr } from './zustand.js';

const W = (a) => a[Math.floor(Math.random() * a.length)];
const NAMEN = ['Alex', 'Kim', 'Robin', 'Mika', 'Toni', 'Charlie', 'Luca', 'Sascha', 'Jona', 'Noa'];
export const zufallsLook = () => ({ haut: W(HAUT), haar: W(FRISUREN.filter(f => f !== 'glatze')), haarF: W(HAARE), top: W(OBERTEILE), topF: W(STOFFE), topF2: W([0xf2eee3, 0x4a4754, 0xf3c53c, 0x2c9aa6]), hose: W([0x3d5a8a, 0x4a4754, 0x8a5a36, 0x2f8a5b, 0x574aa8]), schuh: 0x4a3426, hut: 'kein', hutF: W(STOFFE), froh: 1 });
const NAME = { kurz: 'Kurz', seite: 'Seitenscheitel', locken: 'Locken', zopf: 'Zopf', dutt: 'Dutt', bob: 'Bob', lang: 'Lang', iro: 'Iro', glatze: 'Glatze', wuschel: 'Wuschelig', shirt: 'T-Shirt', pulli: 'Pulli', jacke: 'Jacke', karo: 'Karohemd', streifen: 'Ringelshirt', latz: 'Latzhose', hoodie: 'Hoodie', kleid: 'Kleid', kein: 'Ohne', muetze: 'Mütze', kappe: 'Kappe', stroh: 'Strohhut', blume: 'Blume', kopfhoerer: 'Kopfhörer' };
const hex = (c) => '#' + c.toString(16).padStart(6, '0');

export function titel() {
  return new Promise((fertig) => {
    const box = $('#titel'); box.hidden = false; const alt = laden();
    const start = () => {
      box.replaceChildren(h('div.schild', {}, h('h1', {}, h('small', { text: 'Lindmoor 2042' }), 'Die neunte Stimme'),
        h('p', { text: 'Du ziehst für eine Woche in ein kleines Dorf. Acht Stimmen gibt es im Rat, du bist die neunte. Am Sonntag entscheidet ihr, ob die Dorf-KI mitstimmen darf. Bis dahin: Freundschaften, Gemüse, Möbel und ein Geheimnis im Wald.' }),
        h('div.knoepfe', {}, alt ? h('button.gross', { type: 'button', onclick: () => { KLANG.klick(); zu({ d: alt }); } }, `Weiterspielen (${alt.name}, ${TAGE[alt.tag % 7]} ${uhr(alt.min)})`) : null, h('button.' + (alt ? 'zweit' : 'gross'), { type: 'button', onclick: () => { KLANG.klick(); editor(); } }, alt ? 'Neues Spiel' : 'Los geht’s')),
        alt ? h('p.klein', { text: 'Ein neues Spiel überschreibt den alten Spielstand.' }) : null));
      box.querySelector('button').focus();
    };
    const zu = (x) => { box.hidden = true; box.replaceChildren(); fertig(x); };
    const editor = () => {
      let look = zufallsLook(), ri = 1; const bild = h('div.figurbild'), name = h('input', { type: 'text', maxlength: 14, value: W(NAMEN), 'aria-label': 'Dein Name', autocomplete: 'off' });
      const male = () => { look = { ...look }; bild.replaceChildren(ganz(look, 3, ri)); }, reihen = h('div.reihen');
      const setz = (o) => { Object.assign(look, o); KLANG.klick(); male(); baue(); };
      const farben = (titel, feld, liste) => h('div.reihe', {}, h('span', { text: titel }), h('div.farben', {}, liste.map((c, i) => h('button.farbe' + (look[feld] === c ? '.an' : ''), { type: 'button', style: `background:${hex(c)}`, 'aria-label': `${titel} ${i + 1}`, 'aria-pressed': look[feld] === c ? 'true' : 'false', onclick: () => setz({ [feld]: c }) }))));
      const wahl = (titel, feld, liste) => { const i = Math.max(0, liste.indexOf(look[feld])), geh = (d) => setz({ [feld]: liste[(i + d + liste.length) % liste.length] }); return h('div.reihe', {}, h('span', { text: titel }), h('div.pfeile', {}, h('button', { type: 'button', 'aria-label': titel + ' zurück', onclick: () => geh(-1) }, '‹'), h('b', { text: NAME[liste[i]] }), h('button', { type: 'button', 'aria-label': titel + ' weiter', onclick: () => geh(1) }, '›'))); };
      const schalter = (titel, feld, wert) => h('button.schalter' + (look[feld] ? '.an' : ''), { type: 'button', 'aria-pressed': look[feld] ? 'true' : 'false', onclick: () => setz({ [feld]: look[feld] ? 0 : wert }) }, titel);
      const baue = () => reihen.replaceChildren(farben('Haut', 'haut', HAUT), wahl('Haare', 'haar', FRISUREN), farben('Haarfarbe', 'haarF', HAARE), wahl('Oberteil', 'top', OBERTEILE), farben('Farbe', 'topF', STOFFE), farben('Hose', 'hose', [0x3d5a8a, 0x4a4754, 0x2a2733, 0x8a5a36, 0x2f8a5b, 0x574aa8, 0xb7c97a, 0xd94f3d]), wahl('Kopf', 'hut', HUETE), h('div.reihe', {}, h('span', { text: 'Extras' }), h('div.schalterreihe', {}, schalter('Brille', 'brille', 0x2a2733), schalter('Bart', 'bart', 'voll'), schalter('Rucksack', 'rucksack', 0x8a5a36))));
      male(); baue();
      box.replaceChildren(h('form.schild.editor', { onsubmit: (e) => { e.preventDefault(); KLANG.fertig(); zu({ name: name.value.trim() || 'Du', look: { ...look } }); } }, h('h2', { text: 'Wer zieht ein?' }),
        h('div.links', {}, bild, h('div.pfeile', {}, h('button', { type: 'button', 'aria-label': 'Figur nach links drehen', onclick: () => { ri = (ri + 1) % 8; male(); } }, '↺'), h('button', { type: 'button', 'aria-label': 'Figur nach rechts drehen', onclick: () => { ri = (ri + 7) % 8; male(); } }, '↻')), h('label', {}, 'Name', name), h('button.zweit', { type: 'button', onclick: () => { look = zufallsLook(); KLANG.klick(); male(); baue(); } }, 'Zufall')),
        reihen, h('div.knoepfe', {}, h('button.zweit', { type: 'button', onclick: start }, 'Zurück'), h('button.gross', { type: 'submit' }, 'In den Zug steigen'))));
    };
    start();
  });
}
export { dingBild };
