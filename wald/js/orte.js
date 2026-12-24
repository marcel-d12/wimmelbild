'use strict';
/* Lageplan: Bildmaße, Grundflächen und alle benannten Plätze.
   Koordinaten in Kacheln. Schirm: sx = (x - y) * 32 + OX, sy = (x + y) * 16 - z + OY.
   Richtungen: 0 = nach rechts vorne (+x), 1 = links vorne (+y), 2 = links hinten (-x), 3 = rechts hinten (-y).
   Drehbücher benutzen nur die Namen. Wer eine Gegend baut, darf ihre Koordinaten feinjustieren. */
const Orte = (() => {
  const W = 3200, H = 2080, OX = 1280, OY = 330;
  const Z1 = 132;                                        // Fußboden im Obergeschoss der Hütte
  const haus = { x0: 7.2, y0: 21.2, x1: 21, y1: 34, gx: 10, gy: 24, zt: 262 };   // Hütte, offen nach vorne. Erdgeschoss innen ab gx, gy; dahinter tragen Vorratsräume das Obergeschoss. zt: Dachkante
  const eiche = { x: 30, y: 14 }, buche = { x: 40.5, y: 6.5 }, teich = { x: 46.5, y: 21.5, rx: 6.2, ry: 4.8 };
  const P = {};
  const ort = (name, x, y, dir = 0, o = {}) => { P[name] = Object.assign({ name, x, y, dir, l: 0, z: 0 }, o); };
  const reihe = (name, l) => l.forEach(([x, y, d, o], i) => ort(name + '.' + (i + 1), x, y, d, o));

  /* Hütte, Erdgeschoss (z 3) */
  ort('herd', 13.4, 25.5, 3); ort('spuele', 11.4, 25.6, 2); ort('ofen', 15.7, 26.0, 3); ort('sessel', 17.75, 25.5, 1, { pose: 'sit' });
  reihe('tisch', [[13.9, 29.55, 1, { pose: 'sit' }], [13.9, 31.45, 3, { pose: 'sit' }], [12.95, 30.5, 0, { pose: 'sit' }], [14.85, 30.5, 2, { pose: 'sit' }]]);
  ort('werkbank', 19.8, 25.4, 3); ort('klo', 10.6, 28.2, 0, { pose: 'sit' }); ort('waschbecken', 11.1, 29.3, 2); ort('fenster', 20.3, 28.0, 0);
  ort('tuer.innen', 19.4, 30.8, 0); ort('tuer.aussen', 22.2, 30.6, 0); reihe('bank', [[22.0, 27.4, 0, { pose: 'sit' }], [22.0, 28.4, 0, { pose: 'sit' }], [22.0, 32.7, 0, { pose: 'sit' }]]);
  ort('treppe.sitz', 10.4, 32.0, 1, { z: 18, pose: 'sit' });                  // dritte Stufe, daneben kommt man noch vorbei
  // Unterschlupf im Sturm am Samstag: 22 Plätze im Erdgeschoss
  reihe('schutz', [[15.2, 27.6, 0, { pose: 'floor' }], [16.2, 27.4, 1, { pose: 'floor' }], [17.2, 27.6, 1, { pose: 'floor' }], [19.4, 26.6, 1], [15.4, 28.8, 0, { pose: 'floor' }], [16.6, 29.4, 2, { pose: 'floor' }], [17.6, 29.0, 2, { pose: 'floor' }], [18.8, 28.6, 2], [15.6, 31.6, 3], [16.6, 31.0, 3, { pose: 'floor' }], [17.6, 30.6, 3, { pose: 'floor' }], [18.8, 30.2, 2], [19.8, 28.8, 2], [19.8, 31.8, 2], [15.0, 32.8, 3], [16.2, 32.8, 3], [17.2, 32.4, 3], [12.2, 28.2, 0], [14.6, 26.2, 1], [15.4, 26.2, 1], [19.6, 25.4, 1], [12.6, 32.0, 3]]);
  /* Hütte, oben. Liegen: dir zeigt vom Kopf zu den Füßen, z ist die Matratze */
  ort('bett', 8.45, 33.3, 0, { l: 1, z: 22, pose: 'lieg' }); ort('schreibtisch', 8.65, 22.3, 1, { l: 1, pose: 'sit' }); ort('oben.fenster', 8.1, 26.0, 2, { l: 1 });
  ort('kammer.tuer', 12.8, 23.3, 0, { l: 1 }); ort('kammer.bett', 19.4, 22.75, 1, { l: 1, pose: 'sit' }); ort('kammer.bett.liegen', 19.5, 21.95, 0, { l: 1, z: 22, pose: 'lieg' }); ort('kammer.mitte', 16.7, 23.3, 3, { l: 1 });
  /* Holzplatz links vorne */
  ort('saegebock', 22.0, 41.6, 1); ort('hackklotz', 19.0, 43.4, 0); ort('stapel', 16.6, 40.0, 3); ort('bruno.station', 13.4, 38.0, 1); ort('holz.mitte', 19.6, 40.2, 0); reihe('holz.gast', [[24.0, 40.0, 1], [24.4, 41.4, 2], [21.6, 39.2, 1]]);
  /* Garten links an der Hütte */
  reihe('garten', [[8.6, 36.2, 3], [6.8, 36.4, 1], [9.4, 36.6, 1]]); ort('wassertonne', 22.9, 21.4, 2); ort('waesche', 24.1, 21.6, 3);
  /* Eiche */
  ort('eiche.vor', 32.2, 17.0, 3); ort('eiche.links', 28.6, 17.6, 3); ort('eiche.rechts', 33.4, 13.8, 2); ort('eiche.grab', 27.4, 15.4, 0); ort('messknoten', 25.8, 13.2, 3); ort('station', 22.6, 16.4, 3);
  reihe('eiche.runde', [[29.6, 19.2, 3], [30.8, 19.0, 3], [32.4, 18.6, 3], [33.4, 17.8, 2], [34.4, 16.6, 2], [35.0, 15.2, 2], [28.4, 19.4, 3], [31.2, 20.4, 3], [32.6, 20.2, 3], [34.2, 19.0, 2]]);
  /* Festplatz: Feuerstelle, Bühne, Tafeln */
  ort('feuer', 33.0, 31.0); reihe('feuer', [[31.4, 30.4, 0, { pose: 'sit' }], [31.4, 31.6, 0, { pose: 'sit' }], [32.4, 32.6, 3, { pose: 'sit' }], [33.6, 32.6, 3, { pose: 'sit' }], [34.6, 31.6, 2, { pose: 'sit' }], [34.6, 30.4, 2, { pose: 'sit' }], [33.6, 29.4, 1, { pose: 'sit' }], [32.4, 29.4, 1, { pose: 'sit' }], [30.4, 32.6, 0], [35.6, 32.4, 2], [35.4, 29.2, 1], [30.8, 28.8, 0]]);
  reihe('buehne', [[35.6, 22.7, 1], [36.9, 22.9, 1], [38.2, 22.7, 1], [34.9, 23.9, 1], [36.8, 24.1, 1]]); ort('buehne.vor', 36.8, 26.4, 3); ort('buehne.treppe', 38.5, 25.3, 3, { z: 8 });   // Bühne 34.2 bis 39.4 / 21.2 bis 24.9, Höhe kommt aus Weg.hoehen
  // Was glänzt: hier liegt das Diebesgut, bis Frau Glitz es holt (Mo bis So)
  reihe('fund', [[21.55, 28.25, 0, { z: 18 }], [31.5, 17.7, 0, { z: 9 }], [27.4, 24.2, 0, { z: 32 }], [31.9, 16.8, 0, { z: 3 }], [26.2, 24.4, 0, { z: 32 }], [37.7, 24.1, 0, { z: 12 }], [27.0, 24.4, 0, { z: 32 }]]);
  reihe('tafel', [[25.6, 23.4, 1, { pose: 'sit' }], [26.8, 23.4, 1, { pose: 'sit' }], [28.0, 23.4, 1, { pose: 'sit' }], [25.6, 25.2, 3, { pose: 'sit' }], [26.8, 25.2, 3, { pose: 'sit' }], [28.0, 25.2, 3, { pose: 'sit' }], [25.6, 27.2, 1, { pose: 'sit' }], [26.8, 27.2, 1, { pose: 'sit' }], [28.0, 27.2, 1, { pose: 'sit' }], [25.6, 29.0, 3, { pose: 'sit' }], [26.8, 29.0, 3, { pose: 'sit' }], [28.0, 29.0, 3, { pose: 'sit' }]]);
  reihe('platz', [[35.4, 26.6, 3], [36.4, 27.4, 3], [37.6, 27.8, 3], [38.8, 28.2, 3], [40.0, 28.0, 3], [35.6, 28.4, 3], [37.0, 29.2, 3], [38.4, 29.8, 3], [39.8, 29.6, 3], [34.8, 25.8, 0], [41.2, 28.6, 3], [36.6, 30.4, 3]]);
  reihe('tanz', [[35.8, 27.2, 0], [36.8, 27.2, 2], [38.2, 28.6, 0], [39.2, 28.6, 2], [36.2, 29.6, 0], [37.2, 29.6, 2], [40.2, 30.0, 0], [41.2, 30.0, 2]]);
  ort('anschlag', 24.6, 33.4, 2); ort('wegweiser', 25.4, 37.2, 1); ort('brotrad', 23.6, 32.0, 1);
  /* Teich rechts */
  ort('steg.ende', 45.0, 24.0, 0, { pose: 'sit' }); ort('steg.mitte', 42.8, 24.0, 0); ort('boot', 46.3, 22.4, 0, { z: -4, pose: 'floor' }); reihe('ufer', [[39.9, 21.2, 0], [44.4, 27.2, 3], [47.2, 27.4, 3], [51.0, 26.6, 3], [50.4, 15.2, 1], [39.3, 19.5, 0]]); ort('haengematte', 54.4, 22.4, 1, { z: 24, pose: 'lieg' });   // Stegboden kommt aus Weg.hoehen
  /* Runas Zelt zwischen Eiche und Teich */
  ort('zelt.innen', 42.6, 12.6, 1, { versteckt: 1 }); ort('zelt.vor', 42.2, 14.6, 1); ort('kocher', 40.6, 14.6, 0, { pose: 'floor' }); ort('zelt.hocker', 40.2, 13.3, 1, { pose: 'sit' }); ort('zelt.gast', 41.4, 16.4, 3, { pose: 'floor' });
  /* Bienen, Hochsitz, Fuchsbau */
  ort('bienen.1', 15.9, 14.0, 3); ort('bienen.2', 16.4, 14.2, 3); ort('honigregal', 20.0, 14.8, 2);
  ort('hochsitz.unten', 28.6, 3.8, 3); ort('hochsitz.oben', 28.6, 2.4, 0, { l: 2, pose: 'sit' });
  ort('bau.vor', 37.0, 5.4, 1); ort('bau.busch', 38.4, 9.2, 3, { pose: 'floor' }); ort('bau.busch2', 37.2, 9.8, 3, { pose: 'floor' }); ort('bau', 36.4, 3.4, 1, { versteckt: 1 });
  /* Neue Zeiten: Atelier am Teich, Lichttisch, Praxis, Blechring, Hexenring, Wichtelbau, Landeplatz. Dinge dazu in zukunft.js, lichtspiel.js, schaukel.js */
  ort('atelier.malou', 46.3, 32.1, 3); ort('atelier.quast', 48.6, 31.0, 2); ort('atelier.hocker', 43.5, 32.9, 0, { pose: 'sit' }); ort('atelier.staffelei', 46.6, 30.7); reihe('atelier.gast', [[44.9, 33.2, 3], [46.0, 33.6, 3], [47.4, 33.5, 3], [48.8, 32.8, 2], [43.2, 31.4, 0]]);
  ort('lichttisch', 36.6, 36.0); reihe('licht', [[35.5, 36.0, 0, { pose: 'sit' }], [37.7, 36.0, 2, { pose: 'sit' }], [36.6, 34.8, 1], [36.6, 37.4, 3], [38.4, 37.2, 2]]);
  reihe('spielfeld', [[38.0, 39.6, 0], [40.6, 37.8, 1], [42.4, 40.4, 2], [39.6, 42.0, 3], [41.4, 35.4, 1], [43.6, 38.0, 2]]);
  ort('praxis.liege', 28.4, 41.8, 1, { pose: 'sit' }); ort('praxis.nele', 29.8, 41.8, 2); ort('praxis.flo', 29.4, 42.9, 3); ort('praxis.neben', 28.3, 43.0, 3, { pose: 'floor' }); reihe('praxis.warten', [[31.0, 41.0, 1, { pose: 'sit' }], [31.9, 41.0, 1, { pose: 'sit' }], [32.9, 41.6, 2]]);
  ort('ring.mitte', 24.0, 47.6, 0, { z: 5 }); reihe('ring', [[22.3, 47.2, 0], [23.4, 46.0, 1], [24.8, 46.0, 1], [25.8, 47.4, 2], [22.8, 49.0, 3], [24.6, 49.2, 3], [21.8, 48.4, 0], [26.0, 48.6, 2], [22.6, 45.2, 1, { pose: 'sit' }], [24.1, 45.0, 1, { pose: 'sit' }]]);   // 9 und 10: Bierkisten
  ort('hexenring', 51.08, 31.55); reihe('hexenring', [[50.1, 33.2, 3, { pose: 'floor' }], [52.4, 32.9, 2, { pose: 'floor' }], [51.7, 34.1, 3], [52.7, 30.7, 2]]);
  ort('wichtel.bau', 31.6, 48.0, 1, { versteckt: 1 }); ort('wichtel.vor', 31.6, 48.6, 1); ort('landeplatz', 31.0, 38.1, 1, { z: 4 }); ort('landeplatz.neben', 29.7, 37.9, 0);
  reihe('setzling', Array.from({ length: 28 }, (_, i) => [33 + (i % 14) * .54, 45.7 + (i / 14 | 0) * .9, 1]));                                   // vier am Tag, in dieser Reihenfolge
  ort('paddel.stein', 47.9, 24.5, 2, { z: 6 }); ort('schaukel', 32.95, 11.75, 1, { pose: 'sit', z: 24 }); ort('schaukel.hinter', 32.95, 10.6, 1);
  /* Welt 2042 (WELT-2042.md): Haltepunkt der Waldbahn, Acker, Laube, Stille Zone, Nebelfänger. Dinge dazu in halt.js, acker.js, laube.js */
  reihe('halt.bank', [[63.2, 14.6, 0, { pose: 'sit' }], [63.2, 15.6, 0, { pose: 'sit' }], [63.2, 16.6, 0, { pose: 'sit' }]]); reihe('halt.vor', [[64.6, 15.4, 0], [64.6, 17.0, 0], [64.4, 19.4, 0], [63.4, 20.6, 0]]); ort('halt.tafel', 63.1, 19.95, 2); ort('halt.fach', 63.6, 13.6, 3); ort('halt.plakat', 59.1, 20.75, 3);
  reihe('acker.rand', [[53.8, 30.6, 0], [53.4, 33.6, 0], [53.4, 36.6, 0], [56.4, 43.6, 3]]); reihe('acker.reihe', [[55.6, 31.6, 0], [58.4, 31.6, 0], [56.4, 36.4, 0], [60.0, 36.4, 0]]); ort('acker.wagen', 61.4, 26.4, 1, { pose: 'sit' }); ort('acker.tank', 55.4, 26.8, 3); ort('acker.feige', 64.2, 40.2, 2);
  ort('laube.tisch.1', 41.0, 54.6, 1, { pose: 'sit' }); ort('laube.tisch.2', 43.4, 54.6, 1, { pose: 'sit' }); ort('laube.bank', 40.0, 57.4, 2); ort('laube.regal', 44.8, 57.0, 3); reihe('laube.gast', [[42.2, 57.6, 3], [43.6, 58.6, 3], [46.2, 55.6, 2], [46.4, 57.2, 2]]);
  ort('still.mitte', 31.0, 62.0, 0); ort('still.eingang', 33.8, 60.4, 3); reihe('still', [[29.6, 61.2, 0, { pose: 'sit' }], [30.2, 63.4, 3, { pose: 'sit' }], [32.4, 63.2, 2, { pose: 'sit' }], [30.6, 60.2, 1, { pose: 'sit' }]]);
  ort('nebel.rinne', 53.4, 7.6, 3); ort('nebel.vor', 51.4, 9.0, 3);
  /* Ränder: hier kommen und gehen alle. links = Lindmoor (Dorf), hinten = Forstweg und Bahnhalt, rechts = Waldbahn nach Moorbach und Jena, vorn = Wanderweg */
  ort('rand.links', 3.0, 45.0, 0, { versteckt: 1 }); ort('rand.hinten', 12.0, 4.0, 1, { versteckt: 1 }); ort('rand.rechts', 65.9, 18.0, 2, { versteckt: 1, mehr: 5.9 }); ort('rand.vorn', 53.6, 56.2, 3, { versteckt: 1, mehr: 12.4 });      // rechts = Tür der Waldbahn-Kapsel. mehr: Wegstück, das die größere Karte dazulegt; wer hier losgeht, geht entsprechend früher los
  /* Luftplätze der Vögel */
  ort('luft.eiche', 32.1, 13.0, 1, { z: 236 }); ort('luft.hoehle', 30.6, 15.2, 1, { z: 180 }); ort('luft.kauz', 31.6, 14.1, 1, { z: 228 }); ort('luft.stamm', 30.9, 15.3, 1, { z: 60 }); ort('luft.stamm2', 40.7, 7.1, 1, { z: 60 }); ort('luft.first', 14.0, 20.02, 0, { z: 302 }); ort('luft.buche', 40.5, 7.5, 1, { z: 190 }); ort('luft.station', 22.6, 15.6, 0, { z: 92 }); ort('luft.weg', 8.0, -6.0, 0, { z: 420, versteckt: 1 });

  const NETZ = { x0: -6, y0: -6, n: 184, c: .5 };        // Wegenetz: 184 x 184 Zellen zu einer halben Kachel
  const get = n => { const p = P[n]; if (!p) throw new Error('Ort unbekannt: ' + n); return p; };
  const scr = (x, y, z = 0) => [Math.round((x - y) * 32) + OX, Math.round((x + y) * 16 - z) + OY, Math.round(48 * (x + y) + z)];
  return { W, H, OX, OY, Z1, haus, eiche, buche, teich, P, ort, reihe, get, scr, NETZ };
})();
