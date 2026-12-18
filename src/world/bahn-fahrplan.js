// Fahrplan der Holzlandbahn H2 am Halt Lindmoor Süd (Loop-Sekunden, 0 = 5:30 Uhr).
// Wird von den drei Wagenteilen (world/bahn.js) und von der Abfahrtsanzeige (catalog/bahn.js) gelesen.
//
// Takt 40 s (tagsüber gut 75 Minuten): nach Jena-Paradies (Richtung -x) hält sie um 0:14, 0:54, 1:34 …,
// nach Moorbach (Richtung +x) um 0:34, 1:14, 1:54 …, jeweils 6 s (gut 10 Minuten) mit offenen Türen und
// Ladebügel am Lademast. Nachts um 3:13 Uhr (Loop 9:16) rollt eine Betriebsfahrt ohne Licht und ohne Halt
// nach Westen. Sie steht in keinem Fahrplan und auf keiner Anzeige.

export const GLEIS_Y = 140;           // das Gleis liegt auf Kachelreihe 140
export const HALT_X = 44;             // Wagenmitte beim Halt (Mittelteil mit Stromabnehmer unter dem Lademast)
export const HALT = 6;                // Haltezeit in Sekunden
export const RAND_W = 1, RAND_O = 78; // hier verschwinden die Wagen im Wald bzw. am Kartenrand

export const FAHRTEN = [];
for (let k = 0; k <= 12; k++) FAHRTEN.push({ richtung: 'west', an: 14 + 40 * k, ziel: 'Jena-Paradies' });
for (let k = 0; k <= 11; k++) FAHRTEN.push({ richtung: 'ost', an: 34 + 40 * k, ziel: 'Moorbach' });
FAHRTEN.push({ richtung: 'west', durch: 556, leer: true, ziel: 'Jena (Betriebsfahrt)' });
FAHRTEN.sort((a, b) => (a.an ?? a.durch) - (b.an ?? b.durch));
for (const f of FAHRTEN) if (!f.leer) f.ab = f.an + HALT;

// Die nächsten n Abfahrten ab Loop-Zeit t (ohne die Betriebsfahrt)
export function naechsteFahrten(t, n = 3) {
  return FAHRTEN.filter(f => !f.leer && f.ab >= t).slice(0, n);
}

// Fahrt der Wagenmitte als Liste von [t, x] (stückweise gleichförmig: bremsen in Stufen, anfahren in Stufen).
// d = Abstand vom Halt; vorher/nachher reicht die Bahn bis 46 Kacheln weit, also sicher über beide Ränder.
const ANFAHRT = [[46, 10], [10, 5], [4, 2.5], [1, 1.25], [0]];   // ab Abstand d mit Tempo v (Kacheln/s)
export function fahrtMitte(f) {
  const s = f.richtung === 'ost' ? 1 : -1;
  const pts = [];
  if (f.leer) {
    // gleichmäßig, ohne Halt, 6 Kacheln/s
    const v = 6;
    return [[f.durch - 46 / v, HALT_X - s * 46], [f.durch + 46 / v, HALT_X + s * 46]];
  }
  // Einfahrt: rückwärts vom Halt aus rechnen
  let t = f.an;
  const ein = [[t, HALT_X]];
  for (let i = ANFAHRT.length - 2; i >= 0; i--) {
    const [d0, v] = ANFAHRT[i], d1 = ANFAHRT[i + 1][0];
    t -= (d0 - d1) / v;
    ein.unshift([t, HALT_X - s * d0]);
  }
  pts.push(...ein);
  // Ausfahrt: dieselben Stufen umgekehrt
  t = f.ab;
  pts.push([t, HALT_X]);
  for (let i = ANFAHRT.length - 2; i >= 0; i--) {
    const [d0, v] = ANFAHRT[i], d1 = ANFAHRT[i + 1][0];
    t += (d0 - d1) / v;
    pts.push([t, HALT_X + s * d0]);
  }
  return pts;
}

// Für einen Wagenteil mit Versatz dx: die sichtbaren Punkte [t, x] (auf RAND_W..RAND_O beschnitten)
export function fahrtTeil(f, dx) {
  const roh = fahrtMitte(f).map(([t, x]) => [t, x + dx]);
  const out = [];
  const drin = (x) => x >= RAND_W && x <= RAND_O;
  for (let i = 0; i < roh.length; i++) {
    const [t, x] = roh[i];
    if (i > 0) {
      const [tp, xp] = roh[i - 1];
      // Randübergänge zwischen zwei Punkten
      for (const r of [RAND_W, RAND_O]) {
        if ((xp - r) * (x - r) < 0) { const k = (r - xp) / (x - xp); out.push([tp + (t - tp) * k, r]); }
      }
    }
    if (drin(x)) out.push([t, x]);
  }
  out.sort((a, b) => a[0] - b[0]);
  return out;
}
