import { TW, TH } from './pixel.js';

// Gitter -> Welt-Pixel. (gx, gy) sind kontinuierliche Gitterkoordinaten;
// eine Kachel (i, j) reicht von i..i+1 / j..j+1, ihre Mitte ist (i+0.5, j+0.5).
export const toScreen = (gx, gy, z = 0) => [(gx - gy) * TW / 2, (gx + gy) * TH / 2 - z];

export function toGrid(sx, sy) {
  const a = sx / (TW / 2), b = sy / (TH / 2);
  return [(a + b) / 2, (b - a) / 2];
}

// Blickrichtung aus einer Bewegung im Gitter.
// Es gibt 4 Ansichten: SO, SW (Gesicht sichtbar) und NO, NW (Rücken).
export function facingFrom(dx, dy, fallback = 'SO') {
  const sx = dx - dy, sy = dx + dy;
  if (Math.abs(sx) < 1e-6 && Math.abs(sy) < 1e-6) return fallback;
  const front = sy > 0 || Math.abs(sy) < 1e-6; // bei Gleichstand: Gesicht zeigen
  const right = sx > 0 || (Math.abs(sx) < 1e-6 && fallback[1] === 'O');
  return (front ? 'S' : 'N') + (right ? 'O' : 'W');
}
