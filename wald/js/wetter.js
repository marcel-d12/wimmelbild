'use strict';
/* Das Wetter der Woche. Jeder Tag hat Stützstellen [Uhrzeit, Wolken, Regen, Nebel, Wind] mit Werten von 0 bis 1. */
const Wetter = (() => {
  const u = s => { const [a, b] = s.split(':'); return a * 60 + +b; };
  const TAGE = [
    [['5:00', .1, 0, .25, .1], ['7:30', .1, 0, 0, .15], ['13:00', .2, 0, 0, .25], ['24:00', .1, 0, 0, .1]],                                   // Mo sonnig
    [['5:00', .2, 0, .1, .1], ['11:00', .35, 0, 0, .35], ['16:00', .25, 0, 0, .3], ['24:00', .4, 0, .1, .1]],                                // Di heiter
    [['5:00', .5, 0, .95, 0], ['7:30', .4, 0, .8, .05], ['9:30', .1, 0, .1, .1], ['11:00', .05, 0, 0, .15], ['24:00', 0, 0, .05, .05]],      // Mi Frühnebel
    [['5:00', 0, 0, .15, 0], ['9:00', 0, 0, 0, .05], ['15:00', .05, 0, 0, .1], ['24:00', .05, 0, 0, .05]],                                   // Do heiß
    [['5:00', .3, 0, .1, .1], ['12:00', .5, 0, 0, .2], ['17:00', .65, 0, 0, .3], ['20:00', .45, 0, 0, .2], ['24:00', .5, 0, 0, .15]],        // Fr schwül
    [['5:00', .3, 0, 0, .15], ['12:00', .45, 0, 0, .3], ['17:00', .75, 0, 0, .5], ['19:13', .95, 0, 0, .75], ['19:14', 1, .1, 0, .8], ['19:24', 1, .55, 0, .9], ['20:00', 1, 1, 0, 1], ['21:10', 1, .9, 0, 1], ['21:50', .9, .4, 0, .6], ['22:40', .7, .1, .1, .3], ['24:00', .4, 0, .3, .1]],  // Sa Gewitter
    [['5:00', .15, 0, .5, .05], ['8:00', .05, 0, .1, .1], ['14:00', .1, 0, 0, .2], ['24:00', 0, 0, 0, .05]],                                 // So klar und frisch gewaschen
  ].map(l => l.map(e => [u(e[0]), ...e.slice(1)]));
  // Blitze am Samstag, Uhrzeit in Minuten; um 20:42 trifft es die Buche
  const BLITZE = [19 * 60 + 36, 19 * 60 + 48, 19 * 60 + 57, 20 * 60 + 6, 20 * 60 + 13, 20 * 60 + 24, 20 * 60 + 33, 20 * 60 + 42, 20 * 60 + 55, 21 * 60 + 9, 21 * 60 + 26, 21 * 60 + 47];
  function at(tag, min) {
    const l = TAGE[tag]; let i = 0; while (i < l.length - 2 && l[i + 1][0] <= min) i++; const a = l[i], b = l[i + 1], k = Math.max(0, Math.min(1, (min - a[0]) / (b[0] - a[0]))), m = j => a[j] + (b[j] - a[j]) * k;
    let blitz = 0; if (tag === 5) for (const z of BLITZE) { const d = (min - z) * 900 / 1140; if (d >= 0 && d < .9) blitz = Math.max(blitz, d < .12 ? 1 : d < .22 ? .25 : d < .34 ? .9 : .5 * (1 - (d - .34) / .56)); }
    return { wolken: m(1), regen: m(2), nebel: m(3), wind: m(4), blitz };
  }
  // Windweg: aufsummierter Wind. Wer eine Phase vom Wind beschleunigen lässt, rechnet t * a + lauf * b und nicht t * (a + b * wind), sonst springt alles, sobald der Wind sich ändert
  const o = { at, BLITZE, TAGE, lauf: 0, weiter(dt, wind) { o.lauf += dt * wind; } }; return o;
})();
