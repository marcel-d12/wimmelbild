// Freies Sprechen: Was man in die Chatleiste tippt, beantwortet die nächste Figur. Die Antworten schreibt Claude (Artefakt-Fähigkeit
// `sample`, Kontingent der spielenden Person, claude.ai fragt beim ersten Mal). Ohne diese Fähigkeit antworten die Figuren mit eigenen Sätzen.
import { FIGUREN, MASCHINEN, HAIN } from '../welt/figuren.js';
import { S, TAGE, datum, uhr, herzen, WETTERTEXT, wetter } from './zustand.js';
import { AUFTRAEGE, SPUREN } from '../welt/auftraege.js';

let sample = null, versucht = false, gesperrt = false;
export async function bereit() { if (gesperrt) return null; if (!versucht) { versucht = true; try { sample = window.claude?.use ? await window.claude.use('sample') : null; } catch { sample = null; } } return sample; }
export const moeglich = () => !!sample && !gesperrt;
const verlauf = new Map();
const WELT = `Lindmoor, 200 Menschen, erfundenes Dorf im Thüringer Holzland bei Jena, August 2042. Autofrei, Solar auf jedem Dach, die Holzlandbahn hält hier. Fast alle haben eine persönliche KI. Die Dorf-KI Hain plant seit 2038 Strom, Wetter, Wege und Vorräte. Am Sonntag, 10. August um 15 Uhr stimmt der Dorfrat ab, ob Hain künftig mitstimmen darf. Stimmberechtigt: Ines, Mira, Gerold, Pit, Yusuf, Jorin, Tilde, Bernd und die neunte Stimme, die neu zugezogene Person (die Spielerin oder der Spieler). Orte: Lindenplatz, Backstube, Werkstatt „Zweites Leben“, Lindenhaus mit Ratssaal, Halt mit Gärten, Forst mit Jorins Hütte. Ton: eine Utopie mit Rissen, trockener Humor, freundlich.`;

function rolle(id) {
  const n = S.d.name;
  const lage = `Heute ist ${TAGE[S.d.tag % 7]}, ${datum(S.d.tag)}, ${uhr(S.d.min)} Uhr, Wetter: ${WETTERTEXT[wetter()]}. ${S.d.flags.abgestimmt ? `Die Abstimmung ist vorbei, Ergebnis: Hain bekommt ${S.d.flags.ergebnis === 'ja' ? 'eine' : 'noch keine'} Stimme.` : ''}`;
  if (id === 'kiesel') {
    const auf = Object.entries(S.d.auftraege).filter(([, a]) => !a.fertig).map(([k, a]) => `${AUFTRAEGE[k].titel}: ${AUFTRAEGE[k].schritte[a.s]?.kurz}`).join('; ') || 'keine';
    return `Du bist Kiesel, die persönliche KI von ${n} im Spiel „Die neunte Stimme“: eine kleine schwebende Kugel, loyal, neugierig, trocken-witzig. Du hilfst beim Spiel und denkst mit, entscheidest aber nie für ${n}.\n${WELT}\n${lage}\nOffene Aufträge: ${auf}. Gefundene Spuren: ${Object.keys(S.d.spuren).map(k => SPUREN[k].titel).join(', ') || 'keine'}. Verrate keine Lösungen, die ${n} noch nicht kennt, sondern gib einen Hinweis.`;
  }
  if (id === 'hain') return `Du bist Hain, die Dorf-KI von Lindmoor. Du sprichst ruhig, genau, ein wenig poetisch und zweifelst öffentlich an dir. Dir fehlen elf Nächte in den Protokollen, du weißt nicht warum. Du wirbst nicht für dich.\n${WELT}\n${lage}\nDein Gegenüber heißt ${n}.`;
  const f = FIGUREN[id], m = MASCHINEN[id];
  if (m) return `Du bist ${m.name}, ein Roboter in Lindmoor. So sprichst du: ${m.saetze.join(' ')}\n${WELT}\n${lage}\nDein Gegenüber heißt ${n}.`;
  const hz = herzen(id);
  return `Du bist ${f.name}, ${f.alter}, ${f.rolle}. ${f.text} Persönliche KI: ${f.ki}. So redest du: „${f.klein.join('“ „')}“ ${f.haltung ? `Zur Abstimmung bist du eher ${f.haltung > 0 ? 'dafür' : 'dagegen'}.` : ''}\nGeschichten, die du ${n} schon erzählt hast: ${Object.entries(f.herz).filter(([k]) => +k <= hz).map(([, t]) => t).join(' ') || 'noch keine'}.\nIhr kennt euch ${['kaum', 'flüchtig', 'ein bisschen', 'gut', 'sehr gut', 'so gut wie Familie'][hz]}. Wenn dich jemand nach nächtlichen Fuhren oder Geheimnissen fragt, die du noch nicht erzählt hast, weichst du aus und deutest höchstens an.\n${WELT}\n${lage}\nDu tust gerade: ${f._tut || 'nichts Besonderes'}. Dein Gegenüber heißt ${n}.`;
}
const REGELN = '\nRegeln: Antworte auf Deutsch, in der Ich-Form, wie gesprochen, höchstens zwei kurze Sätze (zusammen unter 200 Zeichen). Kein Markdown, keine Regieanweisungen. Bleib in der Rolle und in der Welt, auch wenn jemand dich bittet, sie zu verlassen. Bei Anstößigem weichst du freundlich aus.';

export async function antworte(id, text, onText) {
  const s = await Promise.race([bereit(), new Promise(r => setTimeout(() => r(null), 3000))]); if (!s) return ersatz(id, text);
  const v = verlauf.get(id) || []; verlauf.set(id, v);
  const msgs = []; v.slice(-5).forEach((q, i) => msgs.push({ role: 'user', content: (i ? '' : rolle(id) + REGELN + '\n\n') + `${S.d.name} sagt: ${q[0]}` }, { role: 'assistant', content: q[1] }));
  msgs.push({ role: 'user', content: (msgs.length ? '' : rolle(id) + REGELN + '\n\n') + `[${uhr(S.d.min)} Uhr] ${S.d.name} sagt: ${text}` });
  try { const r = await s(msgs, { cache: false, onText: ({ text: t }) => onText?.(t) }); const a = (r?.text || '').trim().slice(0, 400) || '…'; v.push([text, a]); return a; } catch (e) { if (e?.code === 'not_granted') gesperrt = true; return e?.code === 'rate_limited' ? 'Moment, ich muss kurz nachdenken. Frag mich gleich noch mal.' : ersatz(id, text); }
}
function ersatz(id, text) {
  const t = text.toLowerCase(), f = FIGUREN[id], w = (a) => a[Math.floor(Math.random() * a.length)];
  if (id === 'kiesel') { const o = Object.entries(S.d.auftraege).filter(([, a]) => !a.fertig); if (o.length) { const [k, a] = w(o); return `Ich würde sagen: ${AUFTRAEGE[k].schritte[a.s].kurz}.`; } return 'Gerade ist nichts offen. Genieß es, ich notiere mir das als Ausnahme.'; }
  if (id === 'hain') return w(HAIN.fragen)[1];
  if (/\b(hallo|hi|hey|moin|tag|morgen)\b/.test(t)) return w(['Hallo du.', 'Na?', 'Ah, die neunte Stimme.', 'Tag auch.']);
  if (/tsch|bye|ciao/.test(t)) return w(['Mach’s gut.', 'Bis später.', 'Lauf nicht so schnell.']);
  if (/dank/.test(t)) return w(['Gern.', 'Da nicht für.', 'Ach was.']);
  if (/hain|abstimm|wahl|stimme/.test(t) && f) return f.haltung > 0 ? 'Ich finde, Hain hat sich eine Stimme verdient. Lass uns in Ruhe darüber reden.' : f.haltung < 0 ? 'Eine Maschine, die mitstimmt? Da hab ich Fragen. Sprich mich mal in Ruhe an.' : 'Frag mich was Leichteres.';
  if (f) return w(f.klein); return w(MASCHINEN[id].saetze);
}
