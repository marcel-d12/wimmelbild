// Tageslicht über den Loop: t (Sekunden) -> Uhrzeit und Lichtstimmung
export const TAG = [
  { t: 0, uhr: 5.5, farbe: '20,24,70', dunkel: 0.6 },
  { t: 30, uhr: 6.5, farbe: '255,120,150', dunkel: 0.26 },
  { t: 75, uhr: 8, farbe: '255,240,220', dunkel: 0 },
  { t: 360, uhr: 17, farbe: '255,240,220', dunkel: 0 },
  { t: 400, uhr: 19, farbe: '255,140,60', dunkel: 0.18 },
  { t: 440, uhr: 20.5, farbe: '90,50,140', dunkel: 0.46 },
  { t: 480, uhr: 22, farbe: '14,18,60', dunkel: 0.68 },
  { t: 560, uhr: 27.5, farbe: '14,18,60', dunkel: 0.68 },
  { t: 600, uhr: 29.5, farbe: '20,24,70', dunkel: 0.6 },
];

// Uhrzeit (Stunden, über 24 hinaus = nach Mitternacht) zum Zeitpunkt t im Loop
export function uhrBei(t) {
  for (let i = 1; i < TAG.length; i++) {
    const a = TAG[i - 1], b = TAG[i];
    if (t <= b.t) return a.uhr + (b.uhr - a.uhr) * (t - a.t) / (b.t - a.t);
  }
  return TAG[TAG.length - 1].uhr;
}
