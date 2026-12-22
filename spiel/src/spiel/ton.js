// Ton: kleine synthetische Klicks und Melodien, dazu Naturaufnahmen (CC0, siehe assets/ton/QUELLEN.md). Startet erst nach dem ersten Klick.
const BASIS = location.pathname.includes('/spiel/') ? '../assets/ton/' : 'assets/ton/';
const ATMO = { wald: 'atmo/vogelchor.mp3', wiese: 'atmo/vogelchor.mp3', platz: 'atmo/markt-stimmen.mp3', nacht: 'atmo/grillen-nacht.mp3' };
let ac = null, haupt = null, an = true, atmo = null, atmoArt = null, musikT = 0;
try { an = localStorage.getItem('lindmoor-ton') !== 'aus'; } catch { /* egal */ }
export const tonAn = () => an;
export function start() {
  if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); haupt = ac.createGain(); haupt.gain.value = an ? 0.5 : 0; haupt.connect(ac.destination); } catch { ac = null; }
}
export function schalte() { an = !an; try { localStorage.setItem('lindmoor-ton', an ? 'an' : 'aus'); } catch { /* egal */ } if (haupt) haupt.gain.value = an ? 0.5 : 0; if (atmo) atmo.volume = an ? 0.16 : 0; return an; }
function note(f, t, d, v = 0.12, art = 'square') {
  if (!ac || !an) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = art; o.frequency.value = f; g.gain.setValueAtTime(0, ac.currentTime + t); g.gain.linearRampToValueAtTime(v, ac.currentTime + t + 0.01); g.gain.exponentialRampToValueAtTime(0.0008, ac.currentTime + t + d); o.connect(g); g.connect(haupt); o.start(ac.currentTime + t); o.stop(ac.currentTime + t + d + 0.02);
}
const N = (n) => 440 * 2 ** ((n - 69) / 12);
export const KLANG = {
  klick: () => note(N(84), 0, 0.05, 0.05), auf: () => { note(N(76), 0, 0.06, 0.05); note(N(83), 0.05, 0.08, 0.05); }, zu: () => note(N(71), 0, 0.07, 0.05),
  sammeln: () => { note(N(79), 0, 0.08); note(N(86), 0.07, 0.14); }, geld: () => { note(N(88), 0, 0.06, 0.08); note(N(93), 0.06, 0.16, 0.08); },
  herz: () => [72, 76, 79, 84].forEach((n, i) => note(N(n), i * 0.07, 0.2, 0.08, 'triangle')), fertig: () => [67, 72, 76, 79, 84].forEach((n, i) => note(N(n), i * 0.09, 0.26, 0.09)),
  spur: () => [64, 67, 70, 73].forEach((n, i) => note(N(n), i * 0.14, 0.4, 0.09, 'triangle')), nein: () => { note(N(60), 0, 0.1, 0.08); note(N(56), 0.1, 0.16, 0.08); },
  sprich: (h = 0) => { for (let i = 0; i < 3; i++) note(N(70 + h + (i * 5 + h) % 7), i * 0.055, 0.05, 0.028); }, hack: () => { note(90, 0, 0.09, 0.3, 'sawtooth'); note(190, 0, 0.05, 0.16); }, tuer: () => { note(N(60), 0, 0.09, 0.08, 'triangle'); note(N(55), 0.09, 0.14, 0.08, 'triangle'); },
};
/** Leise Begleitmusik: jede Tageszeit hat eine eigene Tonleiter, die Töne wählt der Zufall. */
const LEITER = { morgen: [60, 62, 64, 67, 69, 72, 74, 76], abend: [57, 60, 62, 64, 67, 69, 72], nacht: [57, 59, 60, 64, 65, 69, 71] };
let schritt = 0, letzte = 3;
export function musik(dt, min, innen) {
  if (!ac || !an || document.hidden) return; musikT -= dt; if (musikT > 0) return; const L = min > 1230 || min < 330 ? LEITER.nacht : min > 1050 ? LEITER.abend : LEITER.morgen;
  musikT = 0.42; schritt++;
  if (schritt % 64 > 47) return;                                  // Atempause
  if (schritt % 8 === 0) { const b = L[[0, 3, 4, 2][Math.floor(schritt / 8) % 4]] - 12; note(N(b), 0, 2.6, 0.05, 'triangle'); note(N(b + 7), 0.02, 2.4, 0.026, 'triangle'); }
  if (Math.random() < 0.56) { letzte = Math.max(0, Math.min(L.length - 1, letzte + Math.round((Math.random() - 0.5) * 4))); note(N(L[letzte] + (innen ? 0 : 12)), 0, 0.9, 0.028, 'triangle'); }
}
export function atmosphaere(ort, nacht) {
  const art = nacht && ort !== 'innen' ? 'nacht' : ATMO[ort] ? ort : null; if (art === atmoArt || !ac) return; atmoArt = art;
  if (atmo) { atmo.pause(); atmo = null; } if (!art) return;
  const a = new Audio(BASIS + ATMO[art]); a.loop = true; a.volume = an ? 0.16 : 0; a.play().catch(() => {}); atmo = a;
}
