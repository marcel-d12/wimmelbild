// Fahrpläne fahrerloser Bahnen (Holzlandbahn in Lindmoor Süd, Saalbahn am Jenaer Markt).
// Eine `linie` beschreibt ein Gleis mit einem Halt: Kachelreihe, Haltepunkt, Ränder und die Fahrten.
// Die Wagenteile (world/bahn.js) und die Abfahrtsanzeigen (catalog/bahn.js) lesen daraus.
// Alle Zeiten in Loop-Sekunden (0 = 5:30 Uhr).

const ANFAHRT = [[46, 10], [10, 5], [4, 2.5], [1, 1.25], [0]];   // ab Abstand d mit Tempo v (Kacheln/s)

export function linie({ gleisY, haltX, halt = 6, randW = 1, randO, fahrten, name }) {
  const FAHRTEN = fahrten.map(f => ({ ...f })).sort((a, b) => (a.an ?? a.durch) - (b.an ?? b.durch));
  for (const f of FAHRTEN) if (!f.leer) f.ab = f.an + (f.halt ?? halt);

  // Fahrt der Wagenmitte als Liste von [t, x] (stückweise gleichförmig: bremsen und anfahren in Stufen).
  // d = Abstand vom Halt; vorher/nachher reicht die Bahn bis 46 Kacheln weit, also sicher über beide Ränder.
  function fahrtMitte(f) {
    const s = f.richtung === 'ost' ? 1 : -1;
    if (f.leer) { const v = 6; return [[f.durch - 46 / v, haltX - s * 46], [f.durch + 46 / v, haltX + s * 46]]; }
    const pts = [];
    let t = f.an;
    const ein = [[t, haltX]];
    for (let i = ANFAHRT.length - 2; i >= 0; i--) { const [d0, v] = ANFAHRT[i], d1 = ANFAHRT[i + 1][0]; t -= (d0 - d1) / v; ein.unshift([t, haltX - s * d0]); }
    pts.push(...ein);
    t = f.ab;
    pts.push([t, haltX]);
    for (let i = ANFAHRT.length - 2; i >= 0; i--) { const [d0, v] = ANFAHRT[i], d1 = ANFAHRT[i + 1][0]; t += (d0 - d1) / v; pts.push([t, haltX + s * d0]); }
    return pts;
  }

  // Für einen Wagenteil mit Versatz dx: die sichtbaren Punkte [t, x] (auf randW..randO beschnitten)
  function fahrtTeil(f, dx) {
    const roh = fahrtMitte(f).map(([t, x]) => [t, x + dx]);
    const out = [];
    const drin = (x) => x >= randW && x <= randO;
    for (let i = 0; i < roh.length; i++) {
      const [t, x] = roh[i];
      if (i > 0) {
        const [tp, xp] = roh[i - 1];
        for (const r of [randW, randO]) if ((xp - r) * (x - r) < 0) { const k = (r - xp) / (x - xp); out.push([tp + (t - tp) * k, r]); }
      }
      if (drin(x)) out.push([t, x]);
    }
    return out.sort((a, b) => a[0] - b[0]);
  }

  // Die nächsten n Abfahrten ab Loop-Zeit t (ohne Betriebsfahrten)
  const naechsteFahrten = (t, n = 3) => FAHRTEN.filter(f => !f.leer && f.ab >= t).slice(0, n);

  return { name, GLEIS_Y: gleisY, HALT_X: haltX, HALT: halt, RAND_W: randW, RAND_O: randO, FAHRTEN, fahrtMitte, fahrtTeil, naechsteFahrten };
}

// ------------------------------------------------------------------ Holzlandbahn H2, Halt Lindmoor Süd
// Takt 40 s (tagsüber gut 75 Minuten): nach Jena-Paradies (Richtung -x) hält sie um 0:14, 0:54, 1:34 …,
// nach Moorbach (Richtung +x) um 0:34, 1:14, 1:54 …, jeweils 6 s (gut 10 Minuten) mit offenen Türen und
// Ladebügel am Lademast. Nachts um 3:13 Uhr (Loop 9:16) rollt eine Betriebsfahrt ohne Licht und ohne Halt
// nach Westen. Sie steht in keinem Fahrplan und auf keiner Anzeige.
const fahrtenH2 = [];
for (let k = 0; k <= 12; k++) fahrtenH2.push({ richtung: 'west', an: 14 + 40 * k, ziel: 'Jena-Paradies' });
for (let k = 0; k <= 11; k++) fahrtenH2.push({ richtung: 'ost', an: 34 + 40 * k, ziel: 'Moorbach' });
fahrtenH2.push({ richtung: 'west', durch: 556, leer: true, ziel: 'Jena (Betriebsfahrt)' });

export const H2 = linie({ name: 'Holzlandbahn H2', gleisY: 140, haltX: 44, halt: 6, randW: 1, randO: 78, fahrten: fahrtenH2 });

// Alte Namen (Lindmoor) bleiben gültig
export const { GLEIS_Y, HALT_X, HALT, RAND_W, RAND_O, FAHRTEN, fahrtMitte, fahrtTeil, naechsteFahrten } = H2;
