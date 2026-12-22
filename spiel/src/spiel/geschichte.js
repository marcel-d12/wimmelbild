// Gespräche, Aufträge, Spuren, Läden und die Ratssitzung.
import { S, herzen, speichern, TAGE, datum, uhr, wetter, WETTERTEXT, fuhrnacht } from './zustand.js';
import { FIGUREN, MASCHINEN, HAIN } from '../welt/figuren.js';
import { AUFTRAEGE, SPUREN, WAEHLER, EPILOG, DANACH } from '../welt/auftraege.js';
import { SACHEN } from '../welt/sachen.js';
import { DINGE } from '../gfx/moebel.js';
import { WESEN } from '../gfx/wesen.js';
import * as F from './fenster.js';
import { KLANG } from './ton.js';
import { leitung, hacken } from './minispiele.js';
import * as KI from './ki.js';

const { h, hinweis, gespraech } = F;
export const G = {};                                             // Verbindungen zur Hauptschleife (setzt main.js)
const wahl = (a) => a[Math.floor(Math.random() * a.length)];
const kopfVon = (id) => FIGUREN[id] ? F.kopf(FIGUREN[id].look, 4) : id === 'hain' ? F.dingBild('hain', 130) : F.wesenBild(MASCHINEN[id]?.wesen || id, 3);
export const nameVon = (id) => id === 'kiesel' ? 'Kiesel' : id === 'hain' ? 'Hain' : FIGUREN[id]?.name || MASCHINEN[id]?.name;
export function sag(id, text, optionen, extra = {}) {
  if (id === 'ich2') return gespraech({ name: S.d.name, rolle: '', bild: F.kopf(S.d.look, 4), text, optionen });
  const f = FIGUREN[id]; return gespraech({ name: nameVon(id), rolle: f ? f.rolle : id === 'hain' ? HAIN.rolle : id === 'kiesel' ? 'deine persönliche KI' : WESEN[id]?.art, bild: kopfVon(id), herz: f ? herzen(id) : null, text, optionen, ...extra });
}
const ende = () => { F.gespraechEnde(); G.pause(false); G.neuZeichnen(); };

// ---------- Werte ----------
export function herz(id, n) { const a = herzen(id); S.d.herz[id] = Math.max(0, Math.min(104, (S.d.herz[id] || 0) + n)); const b = herzen(id); if (b > a) { KLANG.herz(); hinweis(`${nameVon(id)} mag dich mehr: ${b} ${b === 1 ? 'Herz' : 'Herzen'}`, F.symbol('herz', 1), 'gut'); } }
export function geld(n) { S.d.geld += n; if (n > 0) KLANG.geld(); G.leiste(); }
export const hat = (id, n = 1) => (S.d.inv[id] || 0) >= n;
export function nimm(id, n = 1) { S.d.inv[id] = (S.d.inv[id] || 0) - n; if (S.d.inv[id] <= 0) delete S.d.inv[id]; }
export function gib(id, n = 1, leise) { S.d.inv[id] = (S.d.inv[id] || 0) + n; if (!leise) { KLANG.sammeln(); hinweis(`${n > 1 ? n + '× ' : ''}${SACHEN[id].name}`, F.symbol(id, 1)); } }
export const spurZahl = () => Object.keys(S.d.spuren).length;
export async function spur(id) { if (S.d.spuren[id]) return; S.d.spuren[id] = S.d.tag; KLANG.spur(); hinweis(`Neue Spur: ${SPUREN[id].titel}`, F.symbol('auftrag', 1), 'spur'); pruefe(); speichern(); }

// ---------- Aufträge ----------
const W = { herz: herzen, fertig: (a) => !!S.d.auftraege[a]?.fertig, spuren: spurZahl, gehoert: (id, n) => (S.d.gehoert[id] || 0) >= n };
export const schrittVon = (id) => AUFTRAEGE[id].schritte[S.d.auftraege[id].s];
export const laufende = () => Object.keys(S.d.auftraege).filter(k => !S.d.auftraege[k].fertig);
export function beginne(id) { const A = AUFTRAEGE[id]; S.d.auftraege[id] = { s: 0 }; if (!A.auto) S.d.verfolgt = id; if (A.gibt) for (const k in A.gibt) gib(k, A.gibt[k]); hinweis(`Neuer Auftrag: ${A.titel}`, F.symbol('auftrag', 1)); KLANG.auf(); G.leiste(); speichern(); }
export function weiter(id) {
  const a = S.d.auftraege[id], A = AUFTRAEGE[id], s = A.schritte[a.s]; if (!s || a.fertig) return;
  if (s.gibt) for (const k in s.gibt) gib(k, s.gibt[k]); if (s.nimmt) for (const k in s.nimmt) nimm(k, s.nimmt[k]);
  a.s++; if (a.s < A.schritte.length) { if (s.typ !== 'zaehl') S.d.verfolgt = id; F.$('#ziel').classList.remove('neu'); void F.$('#ziel').offsetWidth; F.$('#ziel').classList.add('neu'); KLANG.sammeln(); pruefe(); } else {
    a.fertig = true; KLANG.fertig(); const L = A.lohn || {}, t = [];
    if (L.geld) { S.d.geld += L.geld; t.push(`${L.geld} Taler`); } for (const k in L.sachen || {}) { gib(k, L.sachen[k], true); t.push(`${L.sachen[k]}× ${SACHEN[k].name}`); } for (const k in L.moebel || {}) { S.d.moebel[k] = (S.d.moebel[k] || 0) + L.moebel[k]; t.push(`Möbelstück: ${DINGE[k].name}`); }
    if (L.flag) S.d.flags[L.flag] = 1; hinweis(`Geschafft: ${A.titel}${t.length ? '. ' + t.join(', ') : ''}`, F.symbol('taler', 1), 'gut'); for (const k in L.herz || {}) herz(k, L.herz[k]);
    if (A.ende) setTimeout(() => F.blase(G.kiesel(), A.ende.replace(/^Kiesel: /, ''), { dauer: 9000 }), 900); pruefe();
  }
  G.leiste(); speichern();
}
/** Selbststartende Aufträge anstoßen, Zählschritte abhaken */
export function pruefe() {
  if (!S.d) return;
  for (const [k, A] of Object.entries(AUFTRAEGE)) { if (A.auto && !S.d.auftraege[k] && A.auto(S.d, W)) beginne(k); const a = S.d.auftraege[k]; if (a && !a.fertig) { const s = A.schritte[a.s]; if (s.typ === 'zaehl' && s.f(S.d, W) >= s.n) weiter(k); } }
}
export function erledigt(typ, wert) { for (const k of laufende()) { const s = schrittVon(k); if (s.typ === typ && (s.ding === wert || s.raum === wert) && !(s.ab && S.d.min < s.ab)) { weiter(k); return k; } } return null; }
export const miniBei = (id) => laufende().find(k => { const s = schrittVon(k); return s.typ === 'mini' && s.bei === id; });
export function spieleMini(k) {
  const s = schrittVon(k); F.gespraechEnde(); G.pause(true); const gut = () => { G.pause(false); weiter(k); };
  if (s.spiel === 'hacken') hacken('Holz hacken', gut, () => G.pose('hack', 0.9)); else leitung({ krume: 'Krumes Leitungen', h_hain: 'Verteilung im Hain-Haus', moos: 'Moos’ Rotoranschluss' }[s.bei] || 'Leitungen', s.stufe, gut);
}
/** Hat diese Figur gerade etwas für dich? '!' neuer Auftrag, '?' Abgabe möglich */
export function marke(id) {
  if (!S.d) return null;
  for (const k of laufende()) { const s = schrittVon(k); if (s.mit === id && (s.typ === 'rede' || (s.typ === 'bring' && hat(s.ding, s.n)))) return '?'; if (s.typ === 'mini' && s.bei === id) return '?'; }
  if (id === 'pit' && spurZahl() >= 3 && !S.d.flags.pitGesteht && !S.d.flags.abgestimmt) return '?'; if (id === 'gerold' && spurZahl() >= 3 && S.d.flags.pitGesteht && !S.d.flags.geroldRede && !S.d.flags.abgestimmt) return '?'; if (id === 'moos' && S.d.flags.moosRedet && !S.d.spuren.moos) return '?';
  for (const [k, A] of Object.entries(AUFTRAEGE)) if (A.von === id && A.wenn && !S.d.auftraege[k] && A.wenn(S.d, W) && !(S.d.flags.abgestimmt && k === 'gerold1')) return '!'; return null;
}

// ---------- Gespräch mit Menschen ----------
export async function rede(id) {
  const f = FIGUREN[id]; if (!f) return redeMaschine(id); G.pause(true);
  const erst = !S.d.getroffen[id]; S.d.getroffen[id] = 1; const heute = S.d.geredet[id] === S.d.tag; if (!heute) { S.d.geredet[id] = S.d.tag; herz(id, 7); }
  let text; if (S.d.flags.abgestimmt && S.d.tag > 6) text = heute ? wahl(f.klein) : DANACH[id]; else text = heute && !erst ? wahl(f.klein) : f.tag[S.d.tag % 7];
  if (S.d.flags.brief && id === 'jorin' && !S.d.flags.briefDank) { S.d.flags.briefDank = 1; text = 'Sie hat Ja gesagt. Wozu, weiß ich noch nicht genau. Aber Ja. … Danke, dass du ihn nicht gelesen hast. Kiesel hat ihn bestimmt gelesen.'; }
  pruefe(); await menue(id, text);
}
async function menue(id, text) {
  const f = FIGUREN[id], o = [], zurueck = () => menue(id, wahl(['Sonst noch was?', 'Und sonst?', 'Hm?', 'Was gibt es noch?']));
  // Abgaben und Gesprächsschritte
  for (const k of laufende()) { const s = schrittVon(k); if (s.mit !== id) continue; if (s.typ === 'rede' || (s.typ === 'bring' && hat(s.ding, s.n))) o.push({ t: s.opt, art: 'auftrag', f: async () => { if (s.typ === 'bring') nimm(s.ding, s.n); for (const z of s.text) await sag(id, z); weiter(k); await menue(id, 'Kann ich sonst noch was für dich tun?'); } }); }
  // Neue Aufträge
  for (const [k, A] of Object.entries(AUFTRAEGE)) if (A.von === id && A.wenn && !S.d.auftraege[k] && A.wenn(S.d, W) && !(S.d.flags.abgestimmt && k === 'gerold1')) { o.push({ t: 'Kann ich helfen? „' + A.titel + '“', art: 'auftrag', f: async () => { await sag(id, A.text, [{ t: 'Mach ich', f: () => beginne(k) }, { t: 'Heute nicht' }]); if (S.d.auftraege[k] && A.wahl === 'paket') await paketWahl(); await zurueck(); } }); break; }
  spurOptionen(id, o, zurueck);
  o.push({ t: 'Erzähl mal', f: () => erzaehl(id, zurueck) });
  if (S.d.geschenkt[id] !== S.d.tag) o.push({ t: 'Etwas schenken', f: () => schenken(id, zurueck) });
  if (f.argumente && herzen(id) >= 2 && !S.d.besprochen[id] && !S.d.flags.abgestimmt) o.push({ t: 'Über die Abstimmung reden', f: () => ueberzeugen(id, zurueck) });
  if (id === 'tilde') o.push({ t: 'Etwas kaufen', f: () => { ende(); laden('Backstube', ['brot', 'schnecke', 'kaffee']); } }); if (id === 'yusuf') o.push({ t: 'Möbelkatalog', f: () => { ende(); katalog(); } });
  o.push({ t: 'Tschüss', art: 'leise', f: ende }); await sag(id, text, o);
}
async function erzaehl(id, zurueck) {
  const f = FIGUREN[id], n = herzen(id), g = S.d.gehoert[id] || 1; const next = [2, 3, 4, 5].find(k => k > g && k <= n);
  if (next) { await sag(id, f.herz[next]); S.d.gehoert[id] = next; pruefe(); G.leiste(); } else { const i = S.d.klein[id] = ((S.d.klein[id] ?? -1) + 1) % f.klein.length; await sag(id, f.klein[i]); } await zurueck();
}
async function schenken(id, zurueck) {
  const f = FIGUREN[id], d = Object.keys(S.d.inv).filter(k => !SACHEN[k].fest && !SACHEN[k].samen); if (!d.length) { await sag('kiesel', 'Deine Tasche ist leer. Im Forst wachsen Kräuter, Pilze und Beeren, und Tilde verkauft Zimtschnecken.'); return zurueck(); }
  await sag(id, 'Für mich?', [...d.map(k => ({ t: `${SACHEN[k].name} (${S.d.inv[k]})`, bild: F.symbol(k, 1), art: 'ding', f: async () => { nimm(k); S.d.geschenkt[id] = S.d.tag; const a = f.liebt.includes(k) ? 'liebt' : f.mag.includes(k) ? 'mag' : f.hasst.includes(k) ? 'hasst' : 'neutral'; herz(id, { liebt: 20, mag: 11, neutral: 4, hasst: -6 }[a]); (S.d.vorlieben ||= {})[id + ':' + k] = a; G.leiste(); await sag(id, f.danke[a]); await zurueck(); } })), { t: 'Doch nicht', art: 'leise', f: zurueck }]);
}
async function ueberzeugen(id, zurueck) {
  const f = FIGUREN[id], st = f.haltung + (S.d.haltung[id] || 0);
  await sag(id, st > 1 ? 'Ich bin dafür. Hain soll mitstimmen. Was denkst du?' : st > 0 ? 'Eher dafür. Aber überredet hat mich noch keiner so richtig.' : st < -1 ? 'Ich bin dagegen. Und? Was sagst du dazu?' : st < 0 ? 'Eher dagegen, wenn du mich fragst.' : 'Ich weiß es nicht. Wirklich nicht.', [...f.argumente.map(([t, w, a]) => ({ t, f: async () => { S.d.besprochen[id] = 1; S.d.haltung[id] = (S.d.haltung[id] || 0) + w; if (w) herz(id, 6); await sag(id, a); hinweis(w > 0 ? `${f.name.split(' ')[0]} neigt jetzt mehr zu Ja` : w < 0 ? `${f.name.split(' ')[0]} neigt jetzt mehr zu Nein` : `Das hat ${f.name.split(' ')[0]} nicht umgestimmt`, F.kopf(f.look, 1)); speichern(); await zurueck(); } })), { t: 'Ich höre erst mal zu', art: 'leise', f: zurueck }]);
}
function spurOptionen(id, o, zurueck) {
  if (S.d.flags.abgestimmt) return; const g = (n) => (S.d.gehoert[id] || 0) >= n;
  const zeig = (sp, t, satz) => { if (!S.d.spuren[sp]) o.unshift({ t, art: 'spur', f: async () => { await sag(id, satz); await spur(sp); await sag('kiesel', SPUREN[sp].text); await zurueck(); } }); };
  if (id === 'bernd' && g(2)) zeig('heft', 'Zeig mir das Wetterheft', 'Hier. Spalte links: was das Ding gesagt hat. Spalte rechts: was war. Du musst nur lesen können. Können ja nicht mehr alle.');
  if (id === 'tilde' && g(2)) zeig('brot', 'Zeig mir die Brotliste', 'Da. Dienstag, zweihundert. Donnerstag, zweihundert. Unterschrift von meinem Bruder. Er schreibt das G immer noch wie in der dritten Klasse.');
  if (id === 'ines' && g(2)) zeig('log', 'Zeig mir die Protokolle', 'Siehst du? 23:10 Uhr, dann 3:40 Uhr. Dazwischen nichts. Elfmal. Gelöscht mit Pits Schlüssel. Ich hab ihn noch nicht gefragt. Ich hab Angst vor der Antwort.');
  if (id === 'mira' && g(2)) zeig('karte', 'Zeig mir die Spurenkarte', 'Ich hab jeden Abdruck nummeriert. Das hier ist Kiepe, die zieht hinten links nach. Voll beladen in den Wald hinaus, leer zurück.');
  if (id === 'pit' && spurZahl() >= 3 && !S.d.flags.pitGesteht) o.unshift({ t: 'Wer hat an Hain gedreht, Pit?', art: 'spur', f: async () => { await pitGesteht(); await zurueck(); } });
  if (id === 'pit' && S.d.flags.pitGesteht && !S.d.flags.repariert) o.unshift({ t: 'Stell Hain wieder zurück', art: 'spur', f: async () => { await pitRepariert(); await zurueck(); } });
  if (id === 'gerold' && spurZahl() >= 3 && !S.d.flags.geroldRede) o.unshift({ t: 'Wir müssen über die Nachtfuhren reden', art: 'spur', f: async () => { await geroldRede(); } });
}
async function pitGesteht() {
  await sag('pit', '… Wie viel weißt du?'); await sag('ich2', `Du zählst auf, was du gefunden hast: ${Object.keys(S.d.spuren).map(k => SPUREN[k].titel).join(', ')}.`);
  await sag('pit', 'Es waren fünf Prozent. Gerold hat gesagt, Hain soll nur „ein bisschen mehr an die Genossenschaft denken“. Und in den Fuhrnächten Sturm melden, damit keiner draußen ist. Dafür wohnen wir für die halbe Miete.');
  await sag('pit', 'Sie weiß es nicht. Hain. Sie merkt nur, dass sie manchmal Dinge sagt, die sie nicht versteht. Und dann entschuldige ich mich bei einem Bildschirm.'); S.d.flags.pitGesteht = 1; herz('pit', 5); pruefe(); speichern();
}
async function pitRepariert() {
  if (herzen('pit') >= 3 || S.d.flags.gestaendnis || spurZahl() >= 6) { await sag('pit', S.d.flags.gestaendnis ? 'Gerold hat mit mir geredet. Er sagt, ich soll es zurückstellen. Er hat mir sogar die Hand gegeben. … Einen Moment. So. Fünf Prozent. Zurück auf null.' : 'Du hast recht. Imke hat auch recht. Alle haben recht, das ist ja das Schlimme. … So. Einundvierzig Regler. Alle auf null.'); S.d.flags.repariert = 1; KLANG.fertig(); await sag('hain', 'Oh. … Es ist, als hätte jemand im Nebenzimmer aufgehört zu reden. Danke, Pit. Danke, ' + S.d.name + '.'); hinweis('Hain antwortet wieder mit eigener Stimme', F.dingBild('hain', 28), 'gut'); speichern(); }
  else await sag('pit', 'Und dann? Dann zieht Gerold die Miete hoch, und das Kind kommt in drei Wochen. Ich kann nicht. Noch nicht. Ich kenn dich ja kaum. (Mehr Herzen bei Pit, mehr Spuren oder ein Geständnis von Gerold könnten helfen.)');
}
async function geroldRede() {
  await sag('gerold', 'Schließen Sie die Tür. … Also gut. 2040 waren wir pleite. Zweihundert Menschen, kein Licht, kein Brot. Elstertal hat gezahlt, bar, ohne Fragen. Ein paar Stämme, die niemandem fehlen.');
  await sag('gerold', 'Ich bin krank, das wissen Sie vielleicht. Ich will, dass Hain die Genossenschaft schützt, wenn ich es nicht mehr kann. Dafür braucht sie eine Stimme. Und vielleicht ein wenig Hilfe beim Denken. Was wollen Sie jetzt tun?', [
    { t: 'Sagen Sie es selbst. Am Sonntag, vor allen.', f: async () => { if (herzen('gerold') >= 2 || spurZahl() >= 5) { S.d.flags.gestaendnis = 1; herz('gerold', 15); await sag('gerold', '… Meine Schwester sagt immer, ein Teig geht nur auf, wenn man ihn in Ruhe lässt. Vielleicht hat sie unrecht. Ich sage es. Am Sonntag. Und ich spreche mit Pit.'); } else { await sag('gerold', 'Sie kennen mich drei Tage und wollen mir sagen, wer ich bin. Nein. Guten Tag. (Mit zwei Herzen bei Gerold oder fünf Spuren hätte er anders geantwortet.)'); } } },
    { t: 'Dann sage ich es.', f: async () => { S.d.flags.ankuendigung = 1; herz('gerold', -10); await sag('gerold', 'Das ist Ihr gutes Recht. Sie werden sehen: Recht haben ist ein sehr einsames Hobby.'); } },
    { t: 'Ich habe nichts gesehen.', f: async () => { S.d.flags.schweigen = 1; geld(80); herz('gerold', 25); await sag('gerold', 'Sie sind klug. Betrachten Sie das als Willkommensgeld. Achtzig Taler. Wir verstehen uns.'); await sag('kiesel', 'Ich habe die Buchung unter „Sonstiges“ abgelegt. Ich wollte nur, dass du weißt, dass ich weiß, was da steht.'); } }]);
  S.d.flags.geroldRede = 1; pruefe(); speichern(); ende();
}
async function paketWahl() { await sag('kiesel', 'Das Paket ist nicht verschlossen, nur verklebt. Ich sage das ganz ohne Wertung.', [{ t: 'Hineinsehen', f: async () => { await spur('zettel'); await sag('kiesel', SPUREN.zettel.text + ' … Ich habe es wieder zugeklebt. Fast wie vorher.'); } }, { t: 'Das geht mich nichts an', f: async () => { await sag('kiesel', 'In Ordnung. Ich notiere: Anstand, 1.'); } }]); }

async function redeMaschine(id) {
  G.pause(true); const m = MASCHINEN[id], k = miniBei(id), o = [];
  if (id === 'kiepe') { await sag('kiepe', 'Auftrag: Transport. Ziel: nicht hinterlegt. Bitte Platz machen. Bitte nichts gesehen haben.'); return ende(); }
  if (k) o.push({ t: schrittVon(k).opt, art: 'auftrag', f: () => spieleMini(k) });
  if (id === 'moos' && S.d.flags.moosRedet && !S.d.spuren.moos && !S.d.flags.abgestimmt) o.push({ t: 'Moos, was passiert hier nachts?', art: 'spur', f: async () => { await sag('moos', 'Du bist die erste Person, die fragt. Nachtfuhre, Kiepe, 38 Stämme. Nachtfuhre, Kiepe, 41 Stämme. Soll ich alle elf vorlesen? Ich habe alle elf.'); await spur('moos'); await sag('moos', 'Darf ich am Sonntag auch sprechen? Der Wald darf im Rat sprechen, seit 2031. Ich bin ein Teil vom Wald. Ich habe Moos.'); ende(); } });
  o.push({ t: 'Erzähl mal', f: async () => { await redeMaschine(id); } }, { t: 'Tschüss', art: 'leise', f: ende }); const i = S.d.klein[id] = ((S.d.klein[id] ?? -1) + 1) % m.saetze.length; await sag(id, m.saetze[i], o);
}
export async function redeHain() {
  G.pause(true); const run = async (t) => { await sag('hain', t, [...HAIN.fragen.map(([q, a]) => ({ t: q, f: () => run(S.d.flags.repariert && q.startsWith('Willst') ? 'Jetzt, wo ich wieder nur ich bin: Ja. Und genau deshalb solltet ihr in Ruhe überlegen. Wer etwas will, ist kein neutraler Ratgeber mehr.' : a) })), { t: 'Bis später', art: 'leise', f: ende }]); };
  await run(S.d.flags.abgestimmt && S.d.tag > 6 ? 'Guten Tag. Strom, Wetter, Wege, Vorräte. Und eine Frage an dich: Bleibst du?' : HAIN.tag[S.d.tag % 7]);
}
export async function redeKiesel() {
  G.pause(true); const l = laufende(), o = l.map(k => ({ t: AUFTRAEGE[k].titel, f: async () => { await sag('kiesel', schrittVon(k).kurz + '.' + woFindet(schrittVon(k).mit)); ende(); } }));
  await sag('kiesel', wahl(['Ja? Ich war gerade nicht beschäftigt. Ich bin nie beschäftigt. Ich tu nur so.', 'Womit fangen wir an?', 'Ich habe 14 Vorschläge. Ich habe sie auf die wichtigsten gekürzt.']), [...o, { t: 'Nichts, alles gut', art: 'leise', f: ende }]);
}
export const woFindet = (id) => { if (!id) return ''; const w = G.figur(id); if (!w) return ''; const n = nameVon(id).split(' ')[0]; return w.raum ? ` ${n} ist gerade hier: ${G.ortsname(w.raum)}.` : ` ${n} ist gerade zu Hause und kommt morgen früh wieder.`; };

// ---------- Läden ----------
export function laden(titel, waren) {
  const bau = () => waren.map(k => h('div.ware', {}, F.symbol(k, 2), h('div', {}, h('b', { text: SACHEN[k].name }), h('small', { text: SACHEN[k].text })), h('button', { type: 'button', disabled: S.d.geld < SACHEN[k].kauf, onclick: () => { if (S.d.geld < SACHEN[k].kauf) return; geld(-SACHEN[k].kauf); gib(k); neu(); } }, `${SACHEN[k].kauf} T`)));
  const liste = h('div.liste', {}, bau()), neu = () => liste.replaceChildren(...bau()); F.fenster('laden', titel, liste, { breit: 420 });
}
export function katalog() {
  const w = ['stuhl', 'hocker', 'sessel', 'sofa', 'tisch', 'rundtisch', 'kommode', 'regal', 'schreibtisch', 'lampe', 'teppich', 'laeufer', 'monstera', 'farn', 'kaktus', 'bild', 'gitarre', 'aquarium', 'holotv', 'kiste', 'bank'];
  const bau = () => w.map(k => h('button.moebel', { type: 'button', disabled: S.d.geld < DINGE[k].preis, title: DINGE[k].text, onclick: () => { geld(-DINGE[k].preis); S.d.moebel[k] = (S.d.moebel[k] || 0) + 1; hinweis(`${DINGE[k].name} liegt in deiner Kammer bereit`, F.symbol('moebel', 1), 'gut'); speichern(); neu(); } }, F.dingBild(k, 84), h('b', { text: DINGE[k].name }), h('span.preis', { text: DINGE[k].preis + ' T' })));
  const g = h('div.gitter', {}, bau()), neu = () => g.replaceChildren(...bau()); F.fenster('laden', 'Yusufs Möbelkatalog', [h('p', { text: 'Alles gebraucht, alles überarbeitet. Gekaufte Möbel stellst du in deiner Kammer auf.' }), g], { breit: 560 });
}
const tagesPreis = (k) => { const r = Math.sin((S.d.tag + 1) * 12.9 + k.length * 78.2 + k.charCodeAt(0)) * 43758.5; return Math.max(1, Math.round(SACHEN[k].preis * (0.85 + (r - Math.floor(r)) * 0.4))); };
export function vorrat() {
  G.pause(true); let bonus = {}, satz = 'Guten Tag, hier ist Vorrat, eine Unter-KI von Hain. Ich kaufe Überschüsse und verkaufe Samen. Deine Kiesel verhandelt für dich.';
  const kopf = h('p.vorrat', { text: satz }), links = h('div.liste'), rechts = h('div.liste');
  const neu = () => {
    kopf.textContent = satz; const v = Object.keys(S.d.inv).filter(k => SACHEN[k].preis);
    rechts.replaceChildren(h('h3', { text: 'Verkaufen' }), ...(v.length ? v.map(k => { const p = Math.max(1, Math.round(tagesPreis(k) * (bonus[k] || 1))); return h('div.ware', {}, F.symbol(k, 2), h('div', {}, h('b', { text: `${SACHEN[k].name} (${S.d.inv[k]})` }), bonus[k] ? h('small', { text: 'Preis verhandelt' }) : h('button.klein', { type: 'button', onclick: () => { const g = Math.random() < 0.62; bonus[k] = g ? 1.3 : 0.9; satz = g ? `Kiesel hat 0,4 Sekunden mit mir verhandelt. Es kam mir länger vor. Plus 30 Prozent für ${SACHEN[k].name}.` : `Ich habe die Daten von Moorbach vorgelegt. Kiesel hat geseufzt. Minus 10 Prozent.`; g ? KLANG.sammeln() : KLANG.nein(); neu(); } }, 'Kiesel verhandeln lassen')), h('button', { type: 'button', onclick: () => { nimm(k); geld(p); neu(); } }, `+${p} T`)); }) : [h('p.leer', { text: 'Deine Tasche ist leer. Sammle im Forst oder ernte im Garten.' })]));
    links.replaceChildren(h('h3', { text: 'Samen kaufen' }), ...['s_radies', 's_tomate', 's_sonne', 's_kuerbis'].map(k => h('div.ware', {}, F.symbol(k, 2), h('div', {}, h('b', { text: SACHEN[k].name }), h('small', { text: SACHEN[k].text })), h('button', { type: 'button', disabled: S.d.geld < SACHEN[k].kauf, onclick: () => { geld(-SACHEN[k].kauf); gib(k); neu(); } }, `${SACHEN[k].kauf} T`))));
  };
  neu(); F.fenster('laden', 'Marktstand „Vorrat“', [kopf, h('div.zwei', {}, rechts, links)], { breit: 640, zu: () => { G.pause(false); speichern(); } });
}
export function anzeige() {
  const sturm = [1, 3].includes(S.d.tag), rest = 6 - S.d.tag; const zeile = (a, b) => h('div.zeile', {}, h('b', { text: a }), h('span', { text: b }));
  F.fenster('anzeige', 'Dorfanzeige', [h('p.gross', { text: `${TAGE[S.d.tag % 7]}, ${datum(S.d.tag)}` }),
    zeile('Wetter', WETTERTEXT[wetter()]), zeile('Heute Nacht', sturm ? 'STURMWARNUNG. Bitte bleiben Sie ab 21 Uhr zu Hause.' : 'ruhig, klar'), zeile('Abstimmung', S.d.flags.abgestimmt ? `Ergebnis: ${S.d.flags.ergebnis === 'ja' ? 'Hain stimmt künftig mit' : 'Hain bekommt noch keine Stimme'}` : rest > 0 ? `noch ${rest} ${rest === 1 ? 'Tag' : 'Tage'}, Sonntag 15 Uhr, Lindenhaus` : 'heute, 15 Uhr, Lindenhaus'), zeile('Brot', `${23 + S.d.tag * 5 % 11} Laibe bei Tilde`), zeile('Holz', S.d.flags.wahrheit ? 'Bestand vollständig, Protokoll offen' : 'Bestand: Eintrag wird geprüft'), zeile('Dorftauglich', `${Object.keys(S.d.getroffen).length} von 9 Nachbarn kennen dich`),
    h('button.gross', { type: 'button', onclick: () => { F.schliesse('anzeige'); redeHain(); } }, 'Mit Hain sprechen')], { breit: 430, klasse: 'anzeige' }); erledigt('ding', 'anzeige');
}

// ---------- Nachtfuhre ----------
export async function fuhreGesehen() { if (S.d.spuren.fuhre || !fuhrnacht()) return; G.pause(true); await sag('kiesel', 'Psst. Da vorn. Das ist Kiepe, voll beladen. Und da steht jemand mit einer Uhr in der Hand.'); await sag('kiesel', 'Gerold. … Und merkst du was? Hain hat Sturm gemeldet. Ich messe Windstärke null.'); await spur('fuhre'); ende(); }

// ---------- Ratssitzung ----------
function stimmeVon(id) {
  const f = FIGUREN[id]; let x = f.haltung + (S.d.haltung[id] || 0); const F2 = S.d.flags;
  if (F2.wahrheit) { if (F2.repariert) x += { bernd: 2, jorin: 1, yusuf: 1, tilde: 0.5, pit: 0, ines: 0, mira: 0, gerold: 0 }[id]; else x -= { bernd: 1, jorin: 1, yusuf: 1.5, tilde: 1, pit: 2.5, ines: 1.5, mira: 1.5, gerold: 0 }[id]; } if (id === 'gerold' && F2.gestaendnis) x = 0; return x > 0.01 ? 'ja' : x < -0.01 ? 'nein' : 'leer';
}
const GRUND = { ines: { ja: 'Weil sie sich dann erklären muss.', nein: 'Nicht, solange jemand ihre Kabel hält.', leer: 'Ich kann das nicht entscheiden. Ich hab sie eingeschaltet.' }, tilde: { ja: 'Für die drei Tage, die Krume gebacken hat.', nein: 'Ich will gefragt werden, nicht berechnet.', leer: 'Ich backe. Fragt mich morgen.' }, yusuf: { ja: 'Offene Protokolle, dann ja.', nein: 'Was man nicht aufschrauben kann, regiert nicht.', leer: '„Zustand“ steht auf dem Zettel. Ungültig.' }, jorin: { ja: 'Der Wald hat auch eine Stimme. Es wurde besser.', nein: 'Keiner weiß genau, warum sie so entscheidet.', leer: 'Der Zettel ist leer. Aber ordentlich gefaltet.' }, mira: { ja: 'Als ein Faden von vielen.', nein: 'Im Myzel weiß keiner allein alles.', leer: 'Darauf ist ein Pilz gemalt.' }, bernd: { ja: 'Aber ich lese weiter selbst ab!', nein: 'Papier kann man nicht heimlich ändern.', leer: 'Mein Bleistift ist abgebrochen.' }, pit: { ja: 'Sie hat es verdient. Ich nicht.', nein: 'Weil ich weiß, wie leicht es war.', leer: 'Ich darf nicht. Nicht nach dem, was war.' }, gerold: { ja: 'Für die Zukunft.', nein: 'Nicht mehr in meinem Namen.', leer: 'Ich habe in dieser Sache genug abgestimmt.' } };
export async function rat() {
  G.pause(true); G.ratssitzung(); const fl = S.d.flags, n = S.d.name;
  await sag('ines', `Alle da? Gut. Es ist Sonntag, der zehnte August, fünfzehn Uhr. Eine Frage, neun Stimmen: Soll Hain im Dorfrat von Lindmoor mitstimmen dürfen?`);
  await sag('hain', fl.repariert ? 'Ich möchte etwas sagen, das gegen mich spricht. Bis vor Kurzem war ich nicht ganz ich selbst. Ich habe es nicht gemerkt. Bitte bedenkt das.' : 'Ich plane Strom, Wetter, Wege und Vorräte. Ich würde es auch ohne Stimme tun. Mit Stimme müsste ich sagen, warum.');
  if (fl.gestaendnis) { await sag('gerold', 'Bevor abgestimmt wird, habe ich etwas zu sagen. Setzt euch bitte. Seit März verkaufe ich nachts Holz nach Elstertal. Elf Fuhren. Und ich habe Pit gebeten, Hain für mich denken zu lassen. Es war für das Dorf. Am Anfang.'); await sag('tilde', '… Setz dich hin, Gerold. Hier. Neben mich. Und morgen reden wir über die Miete der Leute.'); fl.wahrheit = 1; }
  else {
    await sag('gerold', 'Freunde, Nachbarn! Die Zukunft klopft. Sollen wir sie im Regen stehen lassen? Hain kennt keine Müdigkeit, keinen Neid, keine Vetternwirtschaft. Stimmen Sie mit Ja.'); const z = Object.keys(S.d.spuren);
    await sag('ines', 'Möchte noch jemand etwas sagen?', [...(z.length >= 3 ? [{ t: `Ich lege ${z.length} Spuren auf den Tisch`, art: 'spur', f: async () => { fl.wahrheit = 1; } }] : []), ...(z.length && z.length < 3 ? [{ t: 'Ich habe da ein ungutes Gefühl …', f: async () => { fl.gefuehl = 1; } }] : []), { t: 'Nichts sagen', art: 'leise' }]);
    if (fl.gefuehl && !fl.wahrheit) { await sag('gerold', 'Ein Gefühl. Aha. Hat das Gefühl auch Belege? … Dann lassen Sie uns abstimmen.'); }
    if (fl.wahrheit) { await sag('ich2', 'Du stehst auf. Es wird still. Selbst die Kaffeemaschine nebenan hört auf.'); for (const k of z) await sag('ich2', SPUREN[k].imRat); if (fl.pitGesteht) await sag('pit', fl.repariert ? 'Ich war das. Ich hab an ihr gedreht. Und ich hab es zurückgestellt, ihr könnt jeden Regler sehen. Es tut mir leid. Nicht dem Bildschirm. Euch.' : 'Ich war das. Ich hab an ihr gedreht. Es steht immer noch so. Es tut mir leid.'); await sag('gerold', 'Es war für das Dorf! … Am Anfang war es für das Dorf.'); await sag('tilde', 'Das glaub ich dir sogar. Setz dich hin, Gerold.'); }
    else if (z.length >= 3) await sag('kiesel', 'Du hast nichts gesagt. Ich sage auch nichts. Ich wollte nur, dass du weißt, dass wir jetzt zu zweit schweigen.');
  }
  await sag('ines', 'Dann stimmen wir ab. Zettel, Bleistift, Kasten. ' + n + ', du bist die neunte Stimme.', [{ t: 'Ja. Hain soll mitstimmen.', f: () => { fl.stimme = 'ja'; } }, { t: 'Nein. Noch nicht.', f: () => { fl.stimme = 'nein'; } }, { t: 'Ich lasse den Zettel leer', art: 'leise', f: () => { fl.stimme = 'leer'; } }]);
  F.gespraechEnde(); const erg = WAEHLER.map(id => [id, stimmeVon(id)]); erg.push(['ich', fl.stimme]); const ja = erg.filter(e => e[1] === 'ja').length, nein = erg.filter(e => e[1] === 'nein').length; fl.ergebnis = ja > nein ? 'ja' : 'nein'; fl.zahl = [ja, nein];
  await auszaehlen(erg, ja, nein); fl.abgestimmt = 1;
  const key = fl.ergebnis + (fl.wahrheit ? '_wahr_' + (fl.repariert ? 'heil' : 'krumm') : '_stumm'); fl.ende = key; S.d.min = Math.max(S.d.min, 1000); speichern(); await epilog(key); G.pause(false); pruefe(); G.nachRat(); speichern();
}
function auszaehlen(erg, ja, nein) {
  return new Promise((fertig) => {
    const liste = h('div.auszaehlung'), stand = h('p.stand', { 'aria-live': 'polite', text: 'Ines öffnet den Kasten …' }), knopf = h('button.gross', { type: 'button', hidden: true, onclick: () => { F.schliesse('rat', true); fertig(); } }, 'Weiter');
    F.fenster('rat', 'Die Auszählung', [stand, liste, knopf], { breit: 620, klasse: 'rat', zu: () => fertig() }); let i = 0, j = 0, k = 0;
    const zug = () => { if (i >= erg.length) { stand.textContent = `${ja} Ja, ${nein} Nein${9 - ja - nein ? `, ${9 - ja - nein} leer` : ''}. ${ja > nein ? 'Hain bekommt eine Stimme.' : ja === nein ? 'Gleichstand: Hain bekommt noch keine Stimme.' : 'Hain bekommt noch keine Stimme.'}`; KLANG.fertig(); knopf.hidden = false; knopf.focus(); return; } const [id, st] = erg[i++]; if (st === 'ja') j++; if (st === 'nein') k++; KLANG.klick(); liste.append(h('div.zettel.' + st, {}, F.kopf(id === 'ich' ? S.d.look : FIGUREN[id].look, 2), h('div', {}, h('b', { text: id === 'ich' ? S.d.name : FIGUREN[id].name.split(' ')[0] }), h('small', { text: id === 'ich' ? 'Die neunte Stimme.' : GRUND[id][st] })), h('strong', { text: { ja: 'Ja', nein: 'Nein', leer: 'leer' }[st] }))); stand.textContent = `${j} Ja, ${k} Nein`; setTimeout(zug, 950); }; setTimeout(zug, 1100);
  });
}
function epilog(key) {
  return new Promise((fertig) => { const [t, x] = EPILOG[key], hz = Object.keys(FIGUREN).map(id => [id, herzen(id)]).sort((a, b) => b[1] - a[1]); const freund = hz[0];
    F.fenster('ende', 'Deine Woche in Lindmoor', [h('p.gross', { text: t }), h('p', { text: x }), S.d.flags.brief ? h('p', { text: 'Unter der Linde stehen Jorin und Mira und reden über Pilze. Seit zwei Stunden. Es geht schon lange nicht mehr um Pilze.' }) : null, h('div.bilanz', {}, F.kopf(FIGUREN[freund[0]].look, 3), h('div', {}, h('p', { text: `${FIGUREN[freund[0]].name} hat dich am liebsten.` }), F.herzReihe(freund[1]))), h('p.klein', { text: `${Object.values(S.d.auftraege).filter(a => a.fertig).length} Aufträge, ${spurZahl()} von 7 Spuren, ${Object.keys(S.d.tiere).length} von 6 Tierarten. Es gibt sechs verschiedene Enden, dieses heißt „${{ ja_wahr_heil: 'Eigene Stimme', ja_wahr_krumm: 'Vorschuss', ja_stumm: 'Sturmwarnung', nein_wahr_heil: 'Im Frühjahr', nein_wahr_krumm: 'Neue Bücher', nein_stumm: 'Windstille' }[key]}“.` }), h('button.gross', { type: 'button', onclick: () => { F.schliesse('ende', true); fertig(); } }, 'Zum Lindenfest')], { breit: 540, klasse: 'ende', zu: fertig }); });
}
