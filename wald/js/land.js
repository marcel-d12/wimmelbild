'use strict';
/* Platzhalter: Boden, Wege. */
const Land = (() => {
  const { obj, top, noise, hash, mul, NOLINE, FLOOR } = PX;
  function bauen() {
    obj(NOLINE | FLOOR); top(-10, -10, 62, 62, 0, (u, v) => { const x = u / 32 - 10, y = v / 32 - 10; if (x + y < 0) return -1; const n = noise(x * .7, y * .7), k = hash(u | 0, v | 0); return mul(n > .6 ? 0x7fae4e : n > .35 ? 0x72a347 : 0x669640, k < .12 ? .9 : k > .92 ? 1.1 : 1); });
  }
  return { bauen };
})();
