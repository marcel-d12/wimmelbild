// Die sieben Orte. karte: Bodenzeichen je Kachel (siehe BOEDEN in gfx/raum.js, ' ' = nichts, '~' = Wasser).
// dinge: [id, x, y, drehung, extras]. tore: Übergänge zu anderen Orten. sammel: Stellen, an denen täglich etwas liegen kann.
import { mische, dunkler, heller, zufall } from '../gfx/bake.js';

const feld = (B, H, grund, ...r) => { const m = Array.from({ length: H }, () => Array(B).fill(grund)); for (const [c, x, y, w = 1, h = 1] of r) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (m[j] && i < B) m[j][i] = c; return m.map(z => z.join('')); };
const reihe = (id, von, bis, y, dr = 0) => Array.from({ length: bis - von + 1 }, (_, i) => [id, von + i, y, dr]);
const spalte = (id, x, von, bis, dr = 0) => Array.from({ length: bis - von + 1 }, (_, i) => [id, x, von + i, dr]);

// Tapeten: (a, w) -> Farbe. a waagrecht, w Höhe über dem Boden
const streifen = (c1, c2, n = 12) => (a, w) => ((a + 600) % (n * 2)) < n ? c1 : c2;
const taefel = (oben, holz) => (a, w) => { if (w < 44) { const t = (a + 640) % 16; return w > 41 ? heller(holz, 0.2) : t < 1 ? dunkler(holz, 0.35) : t < 2 ? heller(holz, 0.12) : (w < 14 || w > 38 ? holz : (t > 4 && t < 13 && w > 16 && w < 36 ? dunkler(holz, 0.1) : holz)); } return typeof oben === 'function' ? oben(a, w) : oben; };
const backstein = (c, f) => (a, w) => { const r = Math.floor(w / 7), q = (a + 700 + (r % 2) * 8) % 16; return w % 7 < 1 || q < 1 ? f : mische(c, 0x3a1f1c, zufall(r, Math.floor((a + 700 + (r % 2) * 8) / 16)) * 0.22); };
const blumig = (c, p) => (a, w) => { const x = (a + 640) % 22, y = (w + (Math.floor((a + 640) / 22) % 2) * 11) % 22, d = Math.hypot(x - 11, y - 11); return d < 1.5 ? 0xf0bf43 : d < 3.6 && Math.sin(Math.atan2(y - 11, x - 11) * 5) > -0.2 ? p : c; };

export const RAEUME = {
  platz: {
    id: 'platz', name: 'Lindenplatz', hoch: 205, ton: 'platz',
    karte: feld(20, 20, 'g', ['p', 5, 3, 13, 11], ['p', 3, 7, 3, 8], ['b', 3, 14, 17, 1], ['s', 2, 15, 18, 2], ['b', 2, 17, 18, 1], ['w', 7, 18, 2, 2], ['p', 2, 15, 1, 3], ['g', 15, 5, 5, 3], ['g', 17, 8, 3, 6], ['g', 3, 3, 3, 3]),
    dinge: [
      ['linde', 3, 3], ['rundbank', 5, 3], ['rundbank', 5, 4], ['rundbank', 3, 5, 1], ['rundbank', 4, 5, 1],
      ['h_back', 7, 0], ['h_werk', 13, 0], ['h_linde', 0, 8], ['h_hain', 0, 16],
      ['brunnen', 10, 8], ['anzeige', 6, 7], ['stand', 14, 9], ['briefkasten', 12, 3], ['wegweiser', 9, 17], ['lastenrad', 16, 13],
      ['laterne', 6, 13], ['laterne', 12, 13], ['laterne', 9, 4], ['laterne', 18, 14], ['laterne', 4, 18],
      ['bank', 8, 10], ['bank', 11, 12, 3], ['rundtisch', 16, 4], ['stuhl', 15, 4, 0], ['stuhl', 17, 4, 2],
      ['huehner', 12, 18], ['solar', 18, 5], ['solar', 19, 7], ['busch', 19, 2], ['busch', 18, 9], ['blumen', 18, 11], ['blumen', 17, 8], ['blumen', 6, 4], ['blumen', 3, 7], ['birke', 19, 0], ['busch', 6, 1], ['busch', 5, 1], ['busch', 1, 6], ['busch', 0, 7],
      ['hecke', 3, 19], ['hecke', 4, 19], ['hecke', 5, 19], ...reihe('hecke', 10, 11, 19), ...reihe('zaun', 15, 18, 19, 1), ['blumen', 10, 18], ['gras', 15, 18], ['gras', 17, 18], ['gras', 5, 18], ['gras', 19, 10], ['gras', 19, 12], ['stein', 19, 18], ['gras', 2, 5], ['gras', 1, 3], ['eiche', 0, 1], ['buche', 1, 4], ['busch', 3, 1], ['birke', 4, 0], ['gras', 7, 3, 0, { frei: 1 }],
    ],
    tore: [
      { t: [[10, 3]], ding: 'h_back', nach: 'back', an: [0, 6, 0], text: 'Backstube' },
      { t: [[14, 3]], ding: 'h_werk', nach: 'werk', an: [0, 6, 0], text: 'Werkstatt' },
      { t: [[3, 10]], ding: 'h_linde', nach: 'saal', an: [0, 8, 0], text: 'Ratssaal' },
      { t: [[3, 13]], nach: 'kammer', an: [0, 5, 0], text: 'Deine Kammer' },
      { t: [[7, 19], [8, 19]], nach: 'forst', an: [11, 1, 2], text: 'Lindmoorer Forst' },
      { t: [[19, 15], [19, 16]], nach: 'halt', an: [1, 11, 0], text: 'Halt und Gärten' },
    ],
    sammel: [['wildblume', [[18, 10], [19, 8], [16, 6], [11, 18], [15, 19], [2, 6]]], ['metall', [[19, 13], [6, 18]]]],
  },
  back: {
    id: 'back', name: 'Backstube „Krume & Korn“', innen: 1, holz: 0x6b3f28, ton: 'innen', tuer: ['x', 6], tapete: taefel(blumig(0xf0d9a8, 0xc9654a), 0x8f5a36), fenster: [['y', 6], ['x', 4], ['y', 9]],
    karte: feld(11, 9, 'd', ['k', 0, 0, 7, 3]),
    dinge: [
      ['ofen', 0, 0], ['mehl', 0, 2, 0], ['brotregal', 1, 0, 1], ['tisch', 3, 0], ['kommode', 4, 0, 1], ['tafel', 2, 0, 1, { z: 30 }],
      ['vitrine', 1, 3, 1], ['vitrine', 2, 3, 1], ['theke', 3, 3, 1], ['kaffee', 4, 3, 1], ['theke', 5, 3, 1], ['hocker', 5, 4, 3], ['hocker', 3, 4, 3],
      ['kamin', 8, 0, 1], ['sessel', 10, 1, 2], ['sessel', 7, 1, 0], ['laeufer', 8, 1], ['lampe', 10, 0],
      ['rundtisch', 3, 7], ['stuhl', 2, 7, 0], ['stuhl', 4, 7, 2], ['rundtisch', 8, 5], ['stuhl', 7, 5, 0], ['stuhl', 9, 5, 2], ['rundtisch', 7, 7], ['stuhl', 6, 7, 0], ['stuhl', 8, 7, 2],
      ['monstera', 10, 8], ['farn', 10, 4], ['farn', 0, 8], ['bild', 0, 3, 0], ['lampe', 5, 8],
    ],
    tore: [{ t: [[0, 6]], nach: 'platz', an: [10, 3, 2], text: 'Lindenplatz' }],
  },
  werk: {
    id: 'werk', name: 'Reparatur-Café „Zweites Leben“', innen: 1, holz: 0x3f4a5a, ton: 'innen', tuer: ['x', 6], tapete: taefel(backstein(0xb8694c, 0xc9b29a), 0x55707a), fenster: [['y', 5], ['y', 8]],
    karte: feld(10, 9, 'e', ['h', 5, 4, 5, 5]),
    dinge: [
      ['werkbank', 0, 1], ['werkzeug', 0, 1], ['werkbank', 0, 3], ['werkzeug', 0, 3], ['teile', 1, 0, 1], ['teile', 3, 0, 1], ['drucker', 6, 0, 1], ['robohuelle', 9, 0, 1], ['schrott', 7, 0], ['kiste', 9, 2], ['kiste', 9, 3], ['kiste', 9, 2, 0, { z: 23 }],
      ['theke', 5, 3, 1], ['theke', 6, 3, 1], ['kaffee', 7, 3, 1], ['hocker', 5, 4, 3], ['hocker', 6, 4, 3],
      ['sofa', 9, 5, 2], ['teppich', 6, 6, 0, { f: 0x3f6f8a }], ['rundtisch', 7, 5], ['monstera', 9, 8], ['lampe', 9, 7], ['lampe', 4, 0], ['kaktus', 5, 0], ['farn', 0, 8], ['kiste', 0, 7], ['hocker', 2, 6, 0], ['laeufer', 2, 4, 0, { f: 0xb5703c }],
    ],
    tore: [{ t: [[0, 6]], nach: 'platz', an: [14, 3, 2], text: 'Lindenplatz' }],
  },
  kammer: {
    id: 'kammer', name: 'Deine Dachkammer', innen: 1, holz: 0x7d4c2c, ton: 'innen', tuer: ['x', 5], tapete: taefel(streifen(0xcfe0d4, 0xc2d6ca), 0xa06a3f), fenster: [['y', 3], ['x', 2]], eigen: 1,
    karte: feld(9, 8, 'h'),
    dinge: [['bett', 6, 0], ['kommode', 0, 0], ['stuhl', 2, 5, 0], ['tisch', 3, 5], ['lampe', 5, 0], ['farn', 0, 7]],
    tore: [{ t: [[0, 5]], nach: 'platz', an: [3, 13, 0], text: 'Lindenplatz' }],
  },
  saal: {
    id: 'saal', name: 'Lindenhaus, Ratssaal', innen: 1, holz: 0x5f3a28, ton: 'innen', tuer: ['x', 8], tapete: taefel(streifen(0x9fb79a, 0x94ad90, 10), 0x7d4c2c), fenster: [['y', 4], ['y', 7], ['x', 3], ['x', 6]],
    karte: feld(13, 11, 'h', ['d', 4, 2, 6, 7]),
    dinge: [
      ['hain', 0, 0], ['banner', 2, 0, 1], ['pult', 10, 1, 1], ['urne', 11, 1, 1], ['banner', 9, 0, 1], ['banner', 12, 0, 1],
      ['ratstisch', 6, 3], ['stuhl', 5, 3, 0], ['stuhl', 5, 4, 0], ['stuhl', 5, 5, 0], ['stuhl', 5, 6, 0], ['stuhl', 8, 3, 2], ['stuhl', 8, 4, 2], ['stuhl', 8, 5, 2], ['stuhl', 8, 6, 2], ['stuhl', 6, 2, 1], ['stuhl', 7, 2, 1],
      ['schreibtisch', 1, 4, 2], ['stuhl', 0, 4, 0], ['farn', 0, 3], ['regal', 3, 0, 1], ['dinge', 5, 0, 1], ['aktenschrank', 7, 0, 1], ['aktenschrank', 8, 0, 1],
      ['schreibtisch', 11, 4, 3], ['sessel', 11, 3, 1, { f: 0x7a3a30 }], ['monstera', 12, 2], ['lampe', 10, 3], ['lampe', 0, 6], ['kommode', 12, 7, 2], ['bank', 11, 8, 2], ['farn', 12, 10], ['bank', 3, 10, 3], ['bank', 6, 10, 3], ['monstera', 0, 10],
    ],
    tore: [{ t: [[0, 8]], nach: 'platz', an: [3, 10, 0], text: 'Lindenplatz' }],
  },
  halt: {
    id: 'halt', name: 'Halt Lindmoor und Gärten', hoch: 150, ton: 'wiese',
    karte: feld(17, 15, 'g', ['r', 0, 1, 17, 1], ['b', 2, 2, 15, 3], ['s', 0, 11, 9, 2], ['b', 0, 10, 9, 1], ['b', 0, 13, 9, 1], ['w', 7, 5, 2, 5], ['p', 9, 10, 2, 4], ['w', 11, 9, 5, 1], ['w', 4, 7, 3, 2]),
    dinge: [
      ...reihe('gleis', 0, 16, 1), ['unterstand', 9, 2], ['haltschild', 6, 2, 1], ['laterne', 14, 3], ['laterne', 4, 3], ['bank', 15, 4, 3, {}], ['lastenrad', 2, 3],
      ['gewaechs', 0, 6], ['beet', 10, 6], ['beet', 12, 6], ['beet', 14, 6], ['beet', 10, 8], ['beet', 12, 8], ['beet', 14, 8],
      ['wetter', 13, 11], ['bank', 11, 11], ['windrad', 16, 12], ['wegweiser', 9, 14], ['laterne', 9, 9], ['laterne', 2, 10],
      ...reihe('busch', 0, 1, 0), ['fichte2', 2, 0], ['busch', 4, 0], ['buche', 6, 0], ['busch', 8, 0], ['birke', 10, 0], ['busch', 12, 0], ['fichte2', 13, 0], ['busch', 15, 0], ['birke', 16, 0], ['beeren', 16, 6], ['beeren', 16, 8], ['blumen', 8, 9, 0, { frei: 0 }], ['blumen', 16, 10], ['blumen', 5, 9], ['bienen', 3, 9, 1], ['gras', 12, 13], ['gras', 14, 14], ['gras', 15, 12], ['stein', 15, 14], ['gras', 2, 14], ['gras', 5, 14], ['busch', 12, 14], ['kiste', 5, 6], ['schrott', 4, 5], ['solar', 6, 5], ...spalte('zaun', 16, 13, 14), ['busch', 0, 5], ['briefkasten', 6, 9],
    ],
    tore: [{ t: [[0, 11], [0, 12]], nach: 'platz', an: [18, 15, 4], text: 'Lindenplatz' }],
    sammel: [['metall', [[3, 5], [15, 2], [8, 14], [1, 14], [2, 5]]], ['wildblume', [[13, 13], [11, 14], [14, 12], [3, 14], [15, 7]]], ['beeren', [[15, 9], [15, 5]]]],
    beete: [[10, 6], [12, 6], [14, 6], [10, 8], [12, 8], [14, 8]],
  },
  forst: {
    id: 'forst', name: 'Lindmoorer Forst', hoch: 195, ton: 'wald',
    karte: feld(21, 21, 'f', ['g', 6, 7, 10, 7], ['g', 3, 8, 4, 8], ['w', 10, 0, 2, 9], ['w', 3, 8, 9, 2], ['w', 7, 10, 2, 4], ['~', 11, 13, 7, 6], ['f', 11, 13, 1, 1], ['f', 17, 18, 1, 1], ['f', 11, 18, 2, 1], ['f', 17, 13, 1, 1]),
    dinge: [
      ['h_huette', 2, 4], ['stapel', 8, 5], ['hackklotz', 9, 7], ['feuer', 7, 13], ['stumpf', 6, 13, 0], ['stumpf', 7, 12, 1], ['stumpf', 8, 13, 2], ['stumpf', 7, 14, 3], ['bienen', 1, 10], ['laterne', 12, 8], ['messknoten', 18, 4],
      ['steg', 11, 15], ['steg', 12, 15], ['steg', 13, 15], ['schilf', 14, 13], ['schilf', 16, 13], ['schilf', 17, 14], ['schilf', 12, 17], ['schilf', 13, 18], ['seerose', 15, 16], ['seerose', 16, 15], ['seerose', 14, 17],
      ['fichte', 0, 0], ['fichte', 2, 1], ['eiche', 4, 0], ['fichte', 6, 1], ['buche', 8, 0], ['fichte2', 7, 3], ['fichte', 13, 0], ['eiche', 15, 1], ['fichte', 17, 0], ['fichte', 19, 1], ['birke', 13, 3], ['fichte2', 16, 3], ['buche', 20, 3], ['fichte', 20, 6], ['birke', 18, 7], ['fichte2', 19, 9], ['eiche', 0, 3], ['fichte', 0, 9], ['fichte2', 0, 12], ['buche', 1, 14], ['fichte', 0, 17], ['birke', 20, 12], ['fichte2', 20, 15], ['birke', 16, 6],
      ['busch', 5, 3], ['busch', 9, 2], ['busch', 12, 2], ['busch', 15, 5], ['busch', 19, 7], ['busch', 2, 13], ['busch', 3, 17], ['busch', 19, 17], ['busch', 18, 19], ['busch', 6, 19], ['beeren', 14, 9], ['beeren', 4, 18], ['beeren', 17, 9], ['stein', 14, 7], ['stein', 19, 14], ['stein', 3, 12], ['stumpf', 13, 11], ['stumpf', 17, 11], ['glimmer', 5, 17], ['glimmer', 8, 19], ['glimmer', 2, 19],
      ['gras', 8, 11], ['gras', 14, 11], ['gras', 5, 10], ['gras', 10, 11], ['gras', 16, 12], ['gras', 10, 16], ['gras', 9, 18], ['gras', 5, 15], ['gras', 13, 6], ['gras', 15, 20], ['gras', 12, 20], ['blumen', 1, 8], ['bank', 9, 15, 0],
    ],
    tore: [{ t: [[10, 0], [11, 0]], nach: 'platz', an: [8, 18, 6], text: 'Lindenplatz' }],
    sammel: [['pilz', [[14, 5], [17, 5], [19, 11], [2, 16], [4, 19], [7, 17], [9, 20], [18, 8], [12, 5], [16, 20]]], ['kraeuter', [[13, 9], [15, 11], [9, 12], [4, 14], [9, 15], [18, 12], [6, 11], [12, 10]]], ['beeren', [[13, 8], [5, 18], [16, 10]]], ['metall', [[17, 3], [19, 19]]], ['wildblume', [[7, 9], [15, 8], [5, 12]]]],
  },
};
