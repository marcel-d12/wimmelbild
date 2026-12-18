import { TW, TH } from './pixel.js';

// Gitter -> Welt-Pixel. (gx, gy) sind kontinuierliche Gitterkoordinaten;
// eine Kachel (i, j) reicht von i..i+1 / j..j+1, ihre Mitte ist (i+0.5, j+0.5).
export const toScreen = (gx, gy, z = 0) => [(gx - gy) * TW / 2, (gx + gy) * TH / 2 - z];

export function toGrid(sx, sy) {
  const a = sx / (TW / 2), b = sy / (TH / 2);
  return [(a + b) / 2, (b - a) / 2];
}

// Blickrichtung aus einer Bewegung im Gitter, in 8 Richtungen auf dem Bildschirm:
// S = zum Betrachter (unten), O = rechts, N = oben, W = links, dazu die Diagonalen.
const ACHT = ['S', 'SO', 'O', 'NO', 'N', 'NW', 'W', 'SW'];
export function facingFrom(dx, dy, fallback = 'SO') {
  const sx = dx - dy, sy = (dx + dy) / 2;
  if (Math.abs(sx) < 1e-6 && Math.abs(sy) < 1e-6) return fallback;
  const w = Math.atan2(sx, sy); // 0 = unten
  return ACHT[((Math.round(w / (Math.PI / 4)) % 8) + 8) % 8];
}
