'use strict';
/* Bewegliche und zeitabhängige Dinge: alles, was nicht jeden Augenblick der Woche gleich aussieht.
   Ding.neu({ id, x, y, z, bild, wann, name, text }): bild ist ein Sprite aus PX.model oder eine Funktion (T, ding) -> Sprite | null,
   wann eine Funktion (T) -> bool. T = { tag, min, t (Sekunden 0..900), w (Wetter) }. x, y, z dürfen Funktionen von T sein.
   effekt(T, P): optional, zeichnet jedes Bild Teilchen mit den Pinseln P (siehe bild.js: dot, add, glow, scr, blit).
   schein: true = leuchtet selbst (kein Licht darauf). boden: true = liegt flach, zählt nicht als Verdeckung. */
const Ding = (() => {
  const alle = [], nach = {};
  function neu(o) { alle.push(o); if (o.id) nach[o.id] = o; return o; }
  // Hilfen für wann: ab(tag, 'HH:MM'), bis(tag, 'HH:MM'), zwischen(tagA, zeitA, tagB, zeitB), taeglich('HH:MM', 'HH:MM', [tage])
  const w = (d, m) => d * 1440 + (typeof m === 'string' ? Buch.min(m) : m), jetzt = T => T.tag * 1440 + T.min;
  const ab = (d, z) => T => jetzt(T) >= w(d, z), bis = (d, z) => T => jetzt(T) < w(d, z), zwischen = (d, z, e, y) => T => jetzt(T) >= w(d, z) && jetzt(T) < w(e, y);
  const taeglich = (z, y, tage) => T => (!tage || tage.includes(T.tag)) && T.min >= Buch.min(z) && T.min < Buch.min(y);
  return { alle, nach, neu, ab, bis, zwischen, taeglich };
})();
