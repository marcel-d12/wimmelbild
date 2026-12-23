'use strict';
/* Lageplan: Bildmaße, Grundflächen und alle benannten Plätze.
   Koordinaten in Kacheln. Schirm: sx = (x - y) * 32 + OX, sy = (x + y) * 16 - z + OY.
   Richtungen: 0 = nach rechts vorne (+x), 1 = links vorne (+y), 2 = links hinten (-x), 3 = rechts hinten (-y).
   Drehbücher benutzen nur die Namen. Wer eine Gegend baut, darf ihre Koordinaten feinjustieren. */
const Orte = (() => {
  const W = 2560, H = 1760, OX = 1280, OY = 330;
  const Z1 = 132;                                        // Fußboden im Obergeschoss der Hütte
  const haus = { x0: 10, y0: 24, x1: 21, y1: 34 };       // Hütte, offen nach vorne
  const eiche = { x: 30, y: 14 }, buche = { x: 40.5, y: 6.5 }, teich = { x: 46.5, y: 21.5, rx: 6.2, ry: 4.8 };
  const P = {};
  const ort = (name, x, y, dir = 0, o = {}) => { P[name] = Object.assign({ name, x, y, dir, l: 0, z: 0 }, o); };
  const reihe = (name, l) => l.forEach(([x, y, d, o], i) => ort(name + '.' + (i + 1), x, y, d, o));

  /* Hütte, Erdgeschoss (z 3) */
  ort('herd', 12.6, 25.4, 3); ort('spuele', 11.3, 27.0, 2); ort('ofen', 16.4, 25.6, 3); ort('sessel', 18.2, 26.2, 1, { pose: 'sit' });
  reihe('tisch', [[13.6, 29.0, 1, { pose: 'sit' }], [13.6, 31.0, 3, { pose: 'sit' }], [12.6, 30.0, 0, { pose: 'sit' }], [14.7, 30.0, 2, { pose: 'sit' }]]);
  ort('werkbank', 18.6, 32.4, 1); ort('klo', 11.0, 33.0, 0, { pose: 'sit' }); ort('waschbecken', 11.6, 32.0, 2); ort('fenster', 17.6, 25.0, 3);
  ort('tuer.innen', 20.0, 30.6, 0); ort('tuer.aussen', 22.2, 30.6, 0); reihe('bank', [[22.0, 27.4, 0, { pose: 'sit' }], [22.0, 28.4, 0, { pose: 'sit' }]]);
  // Unterschlupf im Sturm am Samstag: 22 Plätze im Erdgeschoss und auf der Treppe
  reihe('schutz', [[15.2, 27.6, 0, { pose: 'floor' }], [16.2, 27.4, 1, { pose: 'floor' }], [17.2, 27.6, 1, { pose: 'floor' }], [19.4, 26.6, 1], [15.4, 28.8, 0, { pose: 'floor' }], [16.6, 29.4, 2, { pose: 'floor' }], [17.6, 29.0, 2, { pose: 'floor' }], [18.8, 28.6, 2], [15.6, 31.6, 3], [16.6, 31.0, 3, { pose: 'floor' }], [17.6, 30.6, 3, { pose: 'floor' }], [18.8, 30.2, 2], [19.8, 28.8, 2], [19.8, 31.8, 2], [15.0, 32.8, 3], [16.2, 32.8, 3], [17.2, 32.4, 3], [12.2, 28.2, 0], [14.6, 26.2, 1], [15.4, 26.2, 1], [19.6, 25.4, 1], [12.6, 32.0, 3]]);
  /* Hütte, oben */
  ort('bett', 11.2, 25.4, 0, { l: 1, pose: 'lieg' }); ort('schreibtisch', 11.4, 31.0, 2, { l: 1, pose: 'sit' }); ort('oben.fenster', 13.6, 24.8, 3, { l: 1 });
  ort('kammer.tuer', 16.8, 26.2, 0, { l: 1 }); ort('kammer.bett', 19.6, 25.2, 2, { l: 1, pose: 'sit' }); ort('kammer.mitte', 18.6, 26.6, 3, { l: 1 });
  /* Holzplatz links vorne */
  ort('saegebock', 22.0, 41.6, 1); ort('hackklotz', 19.0, 43.4, 0); ort('stapel', 15.2, 40.2, 3); ort('bruno.station', 13.4, 38.0, 1); ort('holz.mitte', 19.6, 40.2, 0); reihe('holz.gast', [[24.0, 40.0, 1], [24.4, 41.4, 2], [21.6, 39.2, 1]]);
  /* Garten links an der Hütte */
  reihe('garten', [[8.4, 34.6, 0], [7.4, 36.4, 0], [9.8, 36.8, 3]]); ort('wassertonne', 9.2, 33.0, 3); ort('waesche', 7.6, 31.0, 3);
  /* Eiche */
  ort('eiche.vor', 32.2, 17.0, 3); ort('eiche.links', 28.6, 17.6, 3); ort('eiche.rechts', 33.4, 13.8, 2); ort('eiche.grab', 27.4, 15.4, 0); ort('messknoten', 25.8, 13.2, 3); ort('station', 22.6, 16.4, 3);
  reihe('eiche.runde', [[29.6, 19.2, 3], [30.8, 19.0, 3], [32.0, 18.8, 3], [33.4, 17.8, 2], [34.4, 16.6, 2], [35.0, 15.2, 2], [28.4, 19.4, 3], [31.2, 20.4, 3], [32.6, 20.2, 3], [34.2, 19.0, 2]]);
  /* Festplatz: Feuerstelle, Bühne, Tafeln */
  ort('feuer', 33.0, 31.0); reihe('feuer', [[31.4, 30.4, 0, { pose: 'sit' }], [31.4, 31.6, 0, { pose: 'sit' }], [32.4, 32.6, 3, { pose: 'sit' }], [33.6, 32.6, 3, { pose: 'sit' }], [34.6, 31.6, 2, { pose: 'sit' }], [34.6, 30.4, 2, { pose: 'sit' }], [33.6, 29.4, 1, { pose: 'sit' }], [32.4, 29.4, 1, { pose: 'sit' }], [30.4, 32.6, 0], [35.6, 32.4, 2], [35.4, 29.2, 1], [30.8, 28.8, 0]]);
  reihe('buehne', [[39.6, 23.0, 1, { z: 12 }], [40.8, 23.4, 1, { z: 12 }], [42.0, 23.0, 1, { z: 12 }], [38.6, 24.0, 1, { z: 12 }], [40.4, 24.6, 1, { z: 12 }]]); ort('buehne.vor', 39.8, 27.2, 3);
  reihe('tafel', [[25.6, 23.4, 1, { pose: 'sit' }], [26.8, 23.4, 1, { pose: 'sit' }], [28.0, 23.4, 1, { pose: 'sit' }], [25.6, 25.2, 3, { pose: 'sit' }], [26.8, 25.2, 3, { pose: 'sit' }], [28.0, 25.2, 3, { pose: 'sit' }], [25.6, 27.2, 1, { pose: 'sit' }], [26.8, 27.2, 1, { pose: 'sit' }], [28.0, 27.2, 1, { pose: 'sit' }], [25.6, 29.0, 3, { pose: 'sit' }], [26.8, 29.0, 3, { pose: 'sit' }], [28.0, 29.0, 3, { pose: 'sit' }]]);
  reihe('platz', [[36.4, 26.6, 3], [37.4, 27.4, 3], [38.6, 27.8, 3], [39.8, 28.2, 3], [41.0, 28.0, 3], [36.6, 28.4, 3], [38.0, 29.2, 3], [39.4, 29.8, 3], [40.8, 29.6, 3], [35.8, 25.4, 0], [42.2, 28.6, 3], [37.2, 30.4, 3]]);
  reihe('tanz', [[36.8, 27.2, 0], [37.8, 27.2, 2], [39.2, 28.6, 0], [40.2, 28.6, 2], [37.2, 29.6, 0], [38.2, 29.6, 2], [41.2, 30.0, 0], [42.2, 30.0, 2]]);
  ort('anschlag', 24.6, 33.4, 2); ort('wegweiser', 25.4, 37.2, 1); ort('brotrad', 23.6, 32.0, 1);
  /* Teich rechts */
  ort('steg.ende', 44.6, 23.6, 0, { z: 5, pose: 'sit' }); ort('steg.mitte', 42.6, 24.6, 0, { z: 5 }); ort('boot', 47.8, 20.4, 1, { z: 2, pose: 'sit' }); reihe('ufer', [[41.0, 21.6, 0], [44.4, 27.2, 3], [47.2, 27.4, 3], [51.0, 26.6, 3], [50.4, 15.4, 1], [40.4, 19.6, 0]]); ort('haengematte', 53.6, 22.4, 1, { pose: 'lieg' });
  /* Runas Zelt zwischen Eiche und Teich */
  ort('zelt.innen', 42.6, 12.6, 1, { versteckt: 1 }); ort('zelt.vor', 42.2, 14.6, 1); ort('kocher', 40.6, 14.6, 0, { pose: 'floor' }); ort('zelt.hocker', 43.8, 15.4, 1, { pose: 'sit' }); ort('zelt.gast', 41.4, 16.4, 3, { pose: 'floor' });
  /* Bienen, Hochsitz, Fuchsbau */
  ort('bienen.1', 15.4, 14.4, 3); ort('bienen.2', 17.0, 13.8, 3); ort('honigregal', 18.6, 14.6, 2);
  ort('hochsitz.unten', 21.4, 8.4, 3); ort('hochsitz.oben', 21.4, 7.0, 0, { l: 2, pose: 'sit' });
  ort('bau.vor', 37.0, 5.4, 1); ort('bau.busch', 38.4, 9.2, 3, { pose: 'floor' }); ort('bau.busch2', 37.2, 9.8, 3, { pose: 'floor' }); ort('bau', 36.4, 3.4, 1, { versteckt: 1 });
  /* Ränder: hier kommen und gehen alle. links = Lindmoor (Dorf), hinten = Forstweg und Bahnhalt, rechts = Moorbach, vorn = Wanderweg */
  ort('rand.links', 3.0, 45.0, 0, { versteckt: 1 }); ort('rand.hinten', 21.0, -1.0, 1, { versteckt: 1 }); ort('rand.rechts', 60.0, 18.0, 2, { versteckt: 1 }); ort('rand.vorn', 45.5, 47.0, 3, { versteckt: 1 });
  /* Luftplätze der Vögel */
  ort('luft.eiche', 30.6, 15.6, 1, { z: 236 }); ort('luft.hoehle', 30.4, 15.4, 1, { z: 150 }); ort('luft.first', 15.0, 24.4, 0, { z: 300 }); ort('luft.buche', 40.5, 7.5, 1, { z: 190 }); ort('luft.station', 22.6, 15.6, 0, { z: 92 }); ort('luft.weg', 8.0, -6.0, 0, { z: 420, versteckt: 1 });

  const NETZ = { x0: -6, y0: -6, n: 140, c: .5 };        // Wegenetz: 140 x 140 Zellen zu einer halben Kachel
  const get = n => { const p = P[n]; if (!p) throw new Error('Ort unbekannt: ' + n); return p; };
  const scr = (x, y, z = 0) => [Math.round((x - y) * 32) + OX, Math.round((x + y) * 16 - z) + OY, Math.round(48 * (x + y) + z)];
  return { W, H, OX, OY, Z1, haus, eiche, buche, teich, P, ort, reihe, get, scr, NETZ };
})();
