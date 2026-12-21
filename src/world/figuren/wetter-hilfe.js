// Hilfen, damit Figuren auf das Wetter reagieren.
//
// Tiere mit eigenem Loop (Hühner: 2:30, Socke: 4:00) wiederholen sonst stur ihren kurzen Ablauf.
// unterschlupf() rollt so einen Loop für einen Regentag über den ganzen Tag aus und schickt das Tier
// bei jedem Schauer in den Unterschlupf. Weil der Loop dabei genau an der Stelle weiterläuft, an der er
// am Vortag aufgehört hat (Phase = Tag * 600 s modulo Loop-Länge), gibt es an der Tagesgrenze keinen Sprung.
//
// Benutzung in einer Figur:
//   loop: (ctx) => unterschlupfAktiv(ctx, 150) ? undefined : 150,
//   startFuer: (ctx) => unterschlupfStart(ctx, 150, BASIS, START),
//   tagesablauf: (ctx) => unterschlupf(ctx, 150, BASIS, { ort: [55, 117], text: '…', versteckt: true }),

import { zeit } from '../../engine/drehbuch.js';

const TAG = 600;
const phaseVon = (ctx, LF) => (ctx.k * TAG) % LF;
// Nur möglich, wenn die Phase für alle Tage dieser Variante gleich ist (4 Tage * 600 s ist ein Vielfaches von LF)
export const unterschlupfAktiv = (ctx, LF) => !!ctx.wetter && ctx.wetter.schauer.length > 0 && (4 * TAG) % LF === 0;

// Zustand des Loops zur Phase p: der letzte Schritt mit Position bzw. Animation davor
function zustandBei(basis, p, start) {
  let pos = start.pos, tu = start.tu, blick = start.blick, taetigkeit = start.taetigkeit;
  for (const s of basis) {
    if (zeit(s.t) > p) break;
    if (s.geh) pos = s.geh;
    if (s.tu) tu = s.tu;
    if (s.blick) blick = s.blick;
    if (s.taetigkeit) taetigkeit = s.taetigkeit;
  }
  return { pos, tu, blick, taetigkeit };
}

export function unterschlupfStart(ctx, LF, basis, start) {
  if (!unterschlupfAktiv(ctx, LF)) return null;
  const p = phaseVon(ctx, LF);
  if (!p) return null;
  return { ...start, ...zustandBei(basis, p, start), anschluss: true };
}

export function unterschlupf(ctx, LF, basis, { ort, text, drin = text, versteckt = false, tu = 'sitzen', blick = 'SW', raus = 'Kommt wieder heraus', weg = 8 }) {
  if (!unterschlupfAktiv(ctx, LF)) return basis;
  const p = phaseVon(ctx, LF);
  // Loop über den ganzen Tag ausrollen (ab Phase p)
  let liste = [];
  for (let c = 0; c * LF - p < TAG; c++) for (const s of basis) {
    const t = zeit(s.t) + c * LF - p;
    if (t >= 0 && t < TAG) liste.push({ ...s, t });
  }
  for (const [a, b] of ctx.wetter.schauer) {
    // nicht losgehen, solange das Tier noch unterwegs ist
    const vorher = liste.filter(s => s.t < a);
    const letzter = vorher[vorher.length - 1];
    const los = letzter && letzter.geh && letzter.t > a - 9 ? letzter.t + 9 : a + 1;
    const ende = Math.min(TAG - 1, b + 2);
    liste = liste.filter(s => s.t < los || s.t >= ende);
    liste.push({ t: los, geh: ort, taetigkeit: text });
    liste.push({ t: los + weg, blick, tu, taetigkeit: drin, ...(versteckt ? { versteckt: true } : {}) });
    liste.push({ t: ende, versteckt: false, tu: 'stehen', taetigkeit: raus });
    liste.sort((x, y) => x.t - y.t);
  }
  return liste.sort((x, y) => x.t - y.t);
}
