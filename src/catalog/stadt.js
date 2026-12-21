// Stadt-Baukasten für Jena 2042: Stadthäuser (aus Parametern gebaut, nicht betretbar), Rathaus mit Turm,
// Lichtturm, Agora-Bühne, Fraktionsstände, Plakatsäulen, Denkmal, ABBE-Säule, Kapselschacht, Stadtbaum.
// Gleicher Stil wie items.js: 3D-Bausteine (formen.js) plus Pixel-Details, Licht von links oben.
//
// Stadthäuser: stadthaus({ a, b, stock, farbe, ... }) liefert eine Item-Definition. Die Karte legt für jedes Haus
// einen eigenen Katalog-Eintrag an (wie dorfdach), weil Größe und Höhe je Haus verschieden sind.
//   a, b       Grundfläche in Kacheln (x, y)
//   front      'y' (Fassade zeigt nach +y, links unten im Bild) oder 'x' (nach +x, rechts unten)
//   stock      Stockwerke (je 22 px), farbe/akzent Putz und Fensterrahmen
//   dach       'giebel' | 'flach' (Gründach) | 'mansard'; dachFarbe; solar: true legt Module aufs Dach
//   laden      { name, farbe } Erdgeschoss mit Schaufenster und Markise, oder null (dann Haustür)

import { P as F } from './farben.js';
import { px, rect, line, poly, ellipse, shade } from '../engine/pixel.js';
import { baue } from '../engine/formen.js';

const ST = 22;                 // Stockwerkshöhe in Pixeln (Menschen sind etwa 46 hoch)
const L = (g, a, b, c) => line(g, Math.round(a[0]), Math.round(a[1]), Math.round(b[0]), Math.round(b[1]), c);
const quad = (g, P, pts, c) => poly(g, pts.map(([x, y, z]) => P(x, y, z)), c);
const GLAS = '#2c4057', GLAS_H = '#86b2ea', LICHT_FENSTER = '#ffd27a';

// Fenster auf einer Fassade: Achse 'y' = Fläche bei y = b (läuft entlang x), 'x' = Fläche bei x = a (läuft entlang y)
function fassade(g, P, o) {
  const { achse, lang, tief, stock, akzent, laden, rng, tuerBei } = o;
  const pos = (u, z) => achse === 'y' ? [u, tief, z] : [tief, u, z];
  const n = Math.max(2, Math.round(lang / .9));
  const w = lang / n;
  for (let s = 0; s < stock; s++) {
    if (s === 0 && laden) continue;
    for (let i = 0; i < n; i++) {
      const u0 = i * w + w * .28, u1 = (i + 1) * w - w * .28;
      const z0 = s * ST + 7, z1 = s * ST + 18;
      if (s === 0 && tuerBei != null && i === tuerBei) {
        // Haustür (bis zum Boden)
        quad(g, P, [pos(u0 - .04, 0), pos(u1 + .04, 0), pos(u1 + .04, 17), pos(u0 - .04, 17)], '#5a3626');
        const [kx, ky] = P(...pos(u1 - .02, 8)); px(g, Math.round(kx), Math.round(ky), '#f0cf3a');
        continue;
      }
      quad(g, P, [pos(u0 - .03, z0 - 1), pos(u1 + .03, z0 - 1), pos(u1 + .03, z1 + 1), pos(u0 - .03, z1 + 1)], akzent);
      const hell = rng() < .18;
      quad(g, P, [pos(u0, z0), pos(u1, z0), pos(u1, z1), pos(u0, z1)], hell ? '#4a6688' : GLAS);
      const [rx, ry] = P(...pos(u0 + .04, z1 - 2)); px(g, Math.round(rx), Math.round(ry), GLAS_H); px(g, Math.round(rx) + 1, Math.round(ry) - 1, GLAS_H);
      // Fensterbank, manchmal Blumen
      L(g, P(...pos(u0 - .04, z0 - 1)), P(...pos(u1 + .04, z0 - 1)), shade(akzent, -.3));
      if (rng() < .3) for (let k = 0; k < 3; k++) { const [bx, by] = P(...pos(u0 + (u1 - u0) * (k + .5) / 3, z0)); px(g, Math.round(bx), Math.round(by) - 1, ['#e8a0c0', '#f0cf3a', '#d6303a', '#7ed957'][(i + k + s) % 4]); }
    }
  }
}

// Ladenzeile im Erdgeschoss: Schaufenster, Tür, Markise, Schild
function ladenzeile(g, P, o) {
  const { achse, lang, tief, laden } = o;
  const pos = (u, z, d = 0) => achse === 'y' ? [u, tief + d, z] : [tief + d, u, z];
  quad(g, P, [pos(.15, 2), pos(lang - .15, 2), pos(lang - .15, 16), pos(.15, 16)], GLAS);
  // Sprossen und Tür
  for (let u = .15; u < lang - .2; u += .7) L(g, P(...pos(u, 2)), P(...pos(u, 16)), '#5d6278');
  const tm = lang / 2;
  quad(g, P, [pos(tm - .18, 0), pos(tm + .18, 0), pos(tm + .18, 15), pos(tm - .18, 15)], '#6a5236');
  quad(g, P, [pos(tm - .14, 2), pos(tm + .14, 2), pos(tm + .14, 13), pos(tm - .14, 13)], '#ffe2a0');
  // Ware im Fenster
  for (let u = .3; u < lang - .3; u += .23) { const [wx, wy] = P(...pos(u, 4)); px(g, Math.round(wx), Math.round(wy), ['#e2762e', '#f0cf3a', '#7ed957', '#d6303a', '#efe4c4'][Math.floor(u * 13) % 5]); }
  // Schild
  quad(g, P, [pos(.3, 18), pos(lang - .3, 18), pos(lang - .3, 21), pos(.3, 21)], laden.farbe);
  for (let u = .45; u < lang - .45; u += .12) { const [sx, sy] = P(...pos(u, 19.5)); if ((Math.floor(u * 40) % 3)) px(g, Math.round(sx), Math.round(sy), '#fff8e0'); }
  // Markise (schräg nach außen)
  const m0 = 22, m1 = 17, aus = .35;
  for (let i = 0; i < Math.round(lang / .25); i++) {
    const u0 = .1 + i * .25, u1 = Math.min(lang - .1, u0 + .25);
    if (u0 >= lang - .1) break;
    quad(g, P, [pos(u0, m0), pos(u1, m0), pos(u1, m1, aus), pos(u0, m1, aus)], i % 2 ? '#f6e9c8' : laden.farbe);
  }
}

export function stadthaus(opt) {
  const { a, b, stock = 3, farbe = '#e8d9b8', akzent = '#f6efe0', dach = 'giebel', dachFarbe = '#a8452e', solar = false,
    front = 'y', laden = null, name = 'Stadthaus', beschreibung = '', turm = null, licht = false } = opt;
  const H = stock * ST;
  const dachH = dach === 'giebel' ? Math.round(Math.min(a, b) * 9 + 8) : dach === 'mansard' ? 20 : 4;
  const turmH = turm ? turm.hoehe : 0;
  return {
    name, kategorie: 'Stadt', beschreibung,
    groesse: [a, b], hoch: H + dachH + turmH + 6, rand: 10, blockiert: true, schatten: null, istHaus: true,
    zustaende: licht ? ['tag', 'nacht'] : undefined,
    zeichne: (g, P, o) => {
      let s = a * 31 + b * 17 + stock;
      const rng = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
      const teile = [
        { box: [0, 0, 0, a, b, 3], farbe: shade(farbe, -.35) },                      // Sockel
        { box: [0, 0, 3, a, b, H - 3], farbe },
        { box: [-.04, -.04, H - 2, a + .08, b + .08, 3], farbe: akzent },           // Gesims
      ];
      if (dach === 'giebel') teile.push({ dach: [-.05, -.05, H + 1, a + .1, b + .1, dachH], achse: a >= b ? 'x' : 'y', farbe: dachFarbe, giebel: farbe, reihen: 4 });
      else if (dach === 'mansard') teile.push({ box: [.1, .1, H + 1, a - .2, b - .2, dachH], farbe: dachFarbe });
      else teile.push({ box: [.06, .06, H + 1, a - .12, b - .12, 3], farbe: F.moos[2], oben: F.moos[3] });
      baue(g, P, teile, 0, a, b);
      // Fassaden: die sichtbare Front bekommt Laden oder Tür, die andere sichtbare Seite nur Fenster
      const vorn = front === 'y' ? { achse: 'y', lang: a, tief: b } : { achse: 'x', lang: b, tief: a };
      const seite = front === 'y' ? { achse: 'x', lang: b, tief: a } : { achse: 'y', lang: a, tief: b };
      fassade(g, P, { ...vorn, stock, akzent, laden, rng, tuerBei: laden ? null : Math.floor(Math.max(2, Math.round(vorn.lang / .9)) / 2) });
      fassade(g, P, { ...seite, stock, akzent, laden: null, rng, tuerBei: null });
      if (laden) ladenzeile(g, P, { ...vorn, laden });
      // Solar auf dem Giebeldach (vordere Dachfläche)
      if (solar && dach === 'giebel') {
        const ax = a >= b;
        for (let i = 0; i < (ax ? Math.floor(a / .7) : Math.floor(b / .7)); i++) {
          const u0 = .2 + i * .7, u1 = u0 + .55;
          if (ax) { if (u1 > a - .1) break; quad(g, P, [[u0, b - .05, H + 4], [u1, b - .05, H + 4], [u1, b / 2 + .1, H + dachH - 4], [u0, b / 2 + .1, H + dachH - 4]], F.solar[2]); }
          else { if (u1 > b - .1) break; quad(g, P, [[a - .05, u0, H + 4], [a - .05, u1, H + 4], [a / 2 + .1, u1, H + dachH - 4], [a / 2 + .1, u0, H + dachH - 4]], F.solar[1]); }
        }
      }
      if (dach === 'flach') for (let i = 0; i < a * b * 6; i++) { const [mx, my] = P(.2 + rng() * (a - .4), .2 + rng() * (b - .4), H + 4); px(g, Math.round(mx), Math.round(my) - 1, rng() < .2 ? '#f0cf3a' : F.moos[rng() < .5 ? 4 : 1]); }
      // Turm (Rathaus): schlanker Schaft mit Uhr und Haube
      if (turm) {
        const [tx, ty, tb] = turm.pos;   // Fußpunkt (Kachel innerhalb des Hauses) und Breite
        baue(g, P, [
          { box: [tx, ty, H, tb, tb, turmH - 22], farbe },
          { box: [tx - .05, ty - .05, H + turmH - 24, tb + .1, tb + .1, 3], farbe: akzent },
          { dach: [tx - .08, ty - .08, H + turmH - 21, tb + .16, tb + .16, 24], achse: 'x', farbe: '#3f6b5a', giebel: '#3f6b5a' },
        ], 0, a, b);
        // Uhr auf der +y-Seite des Turms
        const [ux, uy] = P(tx + tb / 2, ty + tb, H + turmH - 40);
        ellipse(g, ux, uy, 4.5, 5, '#f6efe0'); ellipse(g, ux, uy, 3.5, 4, '#fff8e0');
        L(g, [ux, uy], [ux, uy - 3], '#1b1030'); L(g, [ux, uy], [ux + 2, uy], '#1b1030');
        const [sx, sy] = P(tx + tb / 2, ty + tb / 2, H + turmH + 2); px(g, Math.round(sx), Math.round(sy) - 1, '#f0cf3a'); px(g, Math.round(sx), Math.round(sy) - 2, '#f0cf3a');
      }
    },
    licht: licht ? (z) => z === 'nacht' ? [{ gx: a / 2, gy: b / 2, z: H / 2, r: 30 + a * 6, farbe: '255,200,120', staerke: .5 }] : [] : undefined,
  };
}

// Zahlen der ABBE-Säule (Bestandsfunk der Stadt) zu einer Loop-Zeit
function abbeDaten(t) {
  const frei = Math.max(900, Math.round(18400 - (t - 60) * 42));
  const brotZahl = t < 60 ? '18.400' : t < 450 ? frei.toLocaleString('de-DE') : '900';
  const brotUnter = t < 60 ? 'in den Öfen' : t < 450 ? 'frei in 61 Bäckereien' : 'übrig, ab 22 Uhr gratis an den Kühlschränken';
  const voll = t > 190 && t < 260;
  const agoraLaeuft = t >= 297 && t < 352;
  return {
    brot: `Brot: ${brotZahl} ${brotUnter}`, brotZahl, brotUnter,
    kantine: voll ? 'Kantinen: fast voll (Lichtturm: 3 Plätze)' : 'Kantinen: 2.140 Plätze frei',
    kantineZahl: voll ? 'fast voll' : '2.140', kantineUnter: voll ? 'Lichtturm: noch 3 Plätze' : 'Plätze frei',
    raeder: t % 7 + 4,
    agora: agoraLaeuft ? 'Agora: läuft, 312 Menschen auf dem Markt, 8.900 hören mit' : t < 297 ? 'Agora: heute 15 Uhr, Thema Zweite Stimme' : 'Agora: Zusammenfassung abrufbar',
    agoraKurz: agoraLaeuft ? 'läuft' : t < 297 ? '15:00' : 'vorbei',
    agoraUnter: agoraLaeuft ? '312 hier, 8.900 hören mit' : t < 297 ? 'Thema: Zweite Stimme' : 'Zusammenfassung abrufbar',
  };
}

// ------------------------------------------------------------------ Einzelstücke
export const STADT_ITEMS = {
  lichtturm: {
    name: 'Der Lichtturm', kategorie: 'Stadt',
    beschreibung: '144 Meter, rund, früher ein Uni-Hochhaus, das alle den Turm nannten. Seit 2037 heißt er Lichtturm: Unten, im alten Parkhaus und den ersten acht Etagen, rechnet ABBE, die Stadt-KI. Ihre Abwärme heizt die Altstadt. Oben wachsen auf zwölf Etagen Salat, Erdbeeren und Linsen für die Kantinen der Stadt. Nachts leuchtet die Farm rosa, weil Pflanzen nur Rot und Blau brauchen.',
    groesse: [6, 6], hoch: 470, rand: 12, blockiert: true,
    zustaende: ['tag', 'nacht'],
    licht: (z) => z === 'nacht' ? [{ gx: 3, gy: 3, z: 380, r: 90, farbe: '255,120,200', staerke: .55 }, { gx: 3, gy: 3, z: 60, r: 60, farbe: '120,200,255', staerke: .3 }] : [],
    zeichne: (g, P, o) => {
      const nacht = o.zustand === 'nacht';
      baue(g, P, [
        { zyl: [3, 3, 0, 2.6, 30], farbe: '#4a4f5e' },
        { zyl: [3, 3, 30, 2.4, 300], farbe: '#8d95ab' },
        { zyl: [3, 3, 330, 2.45, 110], farbe: '#5f8a4a' },
        { zyl: [3, 3, 440, 2.0, 8], farbe: '#3b3d4e' },
      ], 0, 6, 6);
      // Fensterbänder (Büros und ABBE unten, Farm oben)
      const [cx, cy] = P(3, 3, 0);
      const rx = 2.4 * 16 * Math.SQRT2, ry = 2.4 * 8 * Math.SQRT2;
      for (let z = 40; z < 330; z += 9) {
        for (let dx = -rx + 2; dx < rx - 2; dx += 3) {
          const k = dx / rx, yo = ry * Math.sqrt(1 - k * k);
          const lit = nacht ? ((Math.floor(dx) * 7 + z) % 11 < 3) : false;
          px(g, Math.round(cx + dx), Math.round(cy + yo - z), lit ? LICHT_FENSTER : (k < 0 ? '#c8d0dc' : '#5d6278'));
        }
      }
      for (let z = 334; z < 440; z += 8) {
        for (let dx = -rx + 2; dx < rx - 2; dx += 2) {
          const k = dx / rx, yo = ry * 1.02 * Math.sqrt(1 - k * k);
          px(g, Math.round(cx + dx), Math.round(cy + yo - z), nacht ? (Math.floor(dx) % 2 ? '#ff7ad0' : '#a070ff') : (Math.floor(dx + z) % 3 ? '#7ed957' : '#c7e874'));
        }
      }
      // Antenne und rotes Licht
      L(g, [cx, cy - 448], [cx, cy - 466], '#c8d0dc'); px(g, Math.round(cx), Math.round(cy - 467), '#ff3a3a');
      // Schriftzug unten: ABBE
      for (let i = 0; i < 14; i++) px(g, Math.round(cx - 7 + i), Math.round(cy + ry - 22), i % 3 ? '#7ff7e6' : '#2fb3b0');
    },
  },
  agora: {
    name: 'Die Agora', kategorie: 'Stadt',
    beschreibung: 'Eine offene Bühne aus Lärchenholz unter einem Dach aus Moos und Solarglas, gebaut 2036, als der Markt autofrei wurde. Jeder darf hier reden, eine halbe Stunde lang. ABBE moderiert: Sie fasst zusammen, prüft Zahlen und ruft die Nächste auf. Abstimmen darf sie nicht. Noch nicht, sagen die einen. Niemals, die anderen.',
    groesse: [5, 4], hoch: 96, rand: 10, blockiert: false, begehbar: true, versatz: 1.2,
    zeichne: (g, P) => {
      const holz = '#b07d44';
      baue(g, P, [
        { box: [0, 0, 0, 5, 4, 8], farbe: '#8a6a44', oben: '#c9955a' },
        { box: [.1, .1, 8, .2, .2, 70], farbe: '#6b4a2c' }, { box: [4.7, .1, 8, .2, .2, 70], farbe: '#6b4a2c' },
        { box: [.1, 3.7, 8, .2, .2, 70], farbe: '#6b4a2c' }, { box: [4.7, 3.7, 8, .2, .2, 70], farbe: '#6b4a2c' },
        // Rückwand mit Bildschirm (hinten, y = 0)
        { box: [.6, .15, 8, 3.8, .15, 40], farbe: '#3b3d4e' },
        // Rednerpult vorn
        { box: [2.2, 2.6, 8, .6, .4, 18], farbe: holz },
        // Dach: Solarglas mit Moosrand
        { box: [-.2, -.2, 78, 5.4, 4.4, 3], farbe: '#2f4a6a', oben: '#4a6f9a' },
        { box: [-.25, -.25, 81, 5.5, .35, 3], farbe: F.moos[2], oben: F.moos[3] },
        { box: [-.25, 3.9, 81, 5.5, .35, 3], farbe: F.moos[2], oben: F.moos[3] },
      ], 0, 5, 4);
      // Bildschirm: ABBE-Ring und Redezeit-Balken
      const [mx, my] = P(2.5, .3, 34);
      for (let a = 0; a < 6.28; a += .25) px(g, Math.round(mx + Math.cos(a) * 9), Math.round(my + Math.sin(a) * 6), '#7ff7e6');
      ellipse(g, mx, my, 3, 2, '#2fb3b0');
      for (let i = 0; i < 18; i++) { const [bx, by] = P(.9 + i * .18, .3, 14); px(g, Math.round(bx), Math.round(by), i < 11 ? '#f0cf3a' : '#5d6278'); }
      // Mikrofon
      const [kx, ky] = P(2.5, 2.7, 26); L(g, [kx, ky], [kx + 2, ky - 6], '#1b1030'); px(g, Math.round(kx + 2), Math.round(ky - 7), '#3b3d4e');
    },
  },
  fraktionsstand: {
    name: 'Infostand', kategorie: 'Stadt', varianten: 4, drehbar: true,
    beschreibung: 'Ein Stand zum Volksentscheid „Zweite Stimme“ am 4. Oktober.',
    groesse: [2, 1], hoch: 54, rand: 8, blockiert: true, schatten: [18, 6],
    zeichne: (g, P, o) => {
      // 0 Mitsprachler (grün, Blatt), 1 Kuratoren (weiß, „Lass rechnen“), 2 Menschenmaß (rot, Papier), 3 Erweiterte (silber, Punkte)
      const [dachF, tisch, schrift] = [['#3f8f3e', '#e8efe4', '#2f6e2c'], ['#f4f6fa', '#c8d0dc', '#2f86d0'], ['#c43f3a', '#efe4c4', '#8f2830'], ['#8d95ab', '#3b3d4e', '#7ff7e6']][o.variante];
      baue(g, P, [
        { box: [.08, .1, 0, .08, .08, 40], farbe: '#5d6278' }, { box: [1.84, .1, 0, .08, .08, 40], farbe: '#5d6278' },
        { box: [.08, .82, 0, .08, .08, 34], farbe: '#5d6278' }, { box: [1.84, .82, 0, .08, .08, 34], farbe: '#5d6278' },
        { box: [.1, .25, 0, 1.8, .6, 14], farbe: tisch },
        { flaeche: [[0, 0, 40], [2, 0, 40], [2, 1, 34], [0, 1, 34]], farbe: dachF },
      ], o.r, 2, 1);
      // Banner an der Tischfront
      const pos = (u, z) => [u, .85, z];
      quad(g, P, [pos(.2, 3), pos(1.8, 3), pos(1.8, 12), pos(.2, 12)], dachF);
      for (let u = .3; u < 1.7; u += .09) { const [x, y] = P(...pos(u, 7.5)); if (Math.floor(u * 33) % 4) px(g, Math.round(x), Math.round(y), schrift === '#2f6e2c' ? '#fff8e0' : schrift); }
      // Auslage
      if (o.variante === 0) for (let i = 0; i < 5; i++) { const [x, y] = P(.4 + i * .3, .5, 15); px(g, Math.round(x), Math.round(y) - 1, '#7ed957'); px(g, Math.round(x) + 1, Math.round(y) - 2, '#3f8f3e'); }
      if (o.variante === 1) for (let i = 0; i < 4; i++) { const [x, y] = P(.4 + i * .38, .5, 15); rect(g, Math.round(x) - 1, Math.round(y) - 2, 3, 2, '#fff'); px(g, Math.round(x), Math.round(y) - 3, '#7ff7e6'); }
      if (o.variante === 2) for (let i = 0; i < 6; i++) { const [x, y] = P(.3 + i * .25, .45, 15); rect(g, Math.round(x) - 1, Math.round(y) - 1, 3, 2, i % 2 ? '#fff8e0' : '#efe4c4'); }
      if (o.variante === 3) for (let i = 0; i < 5; i++) { const [x, y] = P(.4 + i * .3, .5, 15); px(g, Math.round(x), Math.round(y) - 1, '#7ff7e6'); }
    },
  },
  plakatsaeule: {
    name: 'Plakatsäule', kategorie: 'Stadt', varianten: 2,
    beschreibung: 'Eine Litfaßsäule, halb Papier, halb E-Papier. Oben wechseln die Plakate zum Volksentscheid, unten kleben Zettel: Fahrradreparatur, Chorprobe, „Wer hat meinen Kater gesehen? Er hat keine KI.“',
    groesse: [1, 1], hoch: 62, rand: 6, blockiert: true, bilder: { standard: 4 }, schatten: [9, 4],
    zeichne: (g, P, o) => {
      baue(g, P, [
        { zyl: [.5, .5, 0, .36, 50], farbe: '#d8ccb0' },
        { zyl: [.5, .5, 50, .42, 6], farbe: '#3f6b5a' },
      ], 0, 1, 1);
      const [x, y] = P(.5, .5, 0);
      // Plakate: Ja (blau-weiß) und Nein (rot), wechseln
      const ja = (o.frame + o.variante) % 2 === 0;
      rect(g, x - 6, y - 44, 11, 16, ja ? '#2f86d0' : '#c43f3a');
      rect(g, x - 5, y - 42, 9, 3, '#fff8e0');
      rect(g, x - 3, y - 36, 5, 5, ja ? '#fff8e0' : '#1b1030');
      // Zettel
      for (let i = 0; i < 5; i++) rect(g, x - 6 + (i * 3) % 10, y - 24 + (i % 3) * 5, 3, 4, ['#fff8e0', '#f0cf3a', '#e8a0c0', '#efe4c4', '#9ad06a'][i]);
    },
  },
  hanfried: {
    name: 'Hanfried', kategorie: 'Stadt',
    beschreibung: 'Das Denkmal des Kurfürsten Johann Friedrich, Gründer der Universität, seit 1858 auf dem Markt. Die Jenaer nennen ihn Hanfried. Seit dem Volksentscheid-Streit setzt ihm jede Nacht jemand eine Lichtbrille auf, und jeden Morgen nimmt ein Reinigungsroboter sie wieder ab. Niemand weiß, wer es ist. ABBE sagt, sie wisse es, verrate es aber nicht.',
    groesse: [2, 2], hoch: 96, rand: 10, blockiert: true, schatten: [16, 7],
    zustaende: ['ohne', 'brille'],
    info: { brille: 'Heute Nacht hat ihm wieder jemand eine Lichtbrille aufgesetzt. Die Gläser leuchten türkis.' },
    zeichne: (g, P, o) => {
      const bronze = '#4f6b5a', bronzeH = '#7a9a7e';
      baue(g, P, [
        { box: [.1, .1, 0, 1.8, 1.8, 6], farbe: '#a49c8a' },
        { box: [.35, .35, 6, 1.3, 1.3, 30], farbe: '#bcb39e' },
        { box: [.3, .3, 36, 1.4, 1.4, 3], farbe: '#d4cbb4' },
      ], 0, 2, 2);
      const [x, y] = P(1, 1, 39);
      const D = '#2f4438', M = bronze, H = bronzeH, HH = '#a3c2a4';
      // Standplatte der Figur
      rect(g, x - 8, y - 2, 16, 2, '#7d8a78');
      // Beine und Stiefel unter dem Waffenrock
      rect(g, x - 5, y - 9, 4, 8, M); rect(g, x + 1, y - 9, 4, 8, D); rect(g, x - 5, y - 9, 1, 8, H);
      rect(g, x - 6, y - 2, 5, 2, D); rect(g, x + 1, y - 2, 5, 2, D);
      // Waffenrock (Schaube) mit Pelzbesatz, nach unten weit
      poly(g, [[x - 9, y - 8], [x + 9, y - 8], [x + 7, y - 27], [x - 7, y - 27]], M);
      poly(g, [[x - 9, y - 8], [x - 1, y - 8], [x - 2, y - 27], [x - 7, y - 27]], H);
      L(g, [x, y - 26], [x, y - 9], D);
      rect(g, x - 9, y - 9, 18, 2, D);
      // Bauch und Gürtel (Hanfried war kein schlanker Mann)
      ellipse(g, x, y - 17, 6, 5, M); ellipse(g, x - 2, y - 18, 3, 3, H);
      rect(g, x - 6, y - 15, 12, 2, D); px(g, x, y - 15, '#c8b26a');
      // Schultern mit breitem Kragen
      poly(g, [[x - 10, y - 26], [x + 10, y - 26], [x + 7, y - 31], [x - 7, y - 31]], M);
      poly(g, [[x - 10, y - 26], [x - 2, y - 26], [x - 2, y - 31], [x - 7, y - 31]], HH);
      // linker Arm hängt, die Hand am Buch
      rect(g, x - 10, y - 26, 3, 10, H); rect(g, x - 11, y - 17, 5, 4, '#6a5a3a'); px(g, x - 10, y - 16, '#c8b26a');
      // rechter Arm hält das Schwert, Spitze nach unten
      rect(g, x + 7, y - 26, 3, 9, D);
      L(g, [x + 9, y - 18], [x + 10, y - 1], '#8d95ab'); L(g, [x + 10, y - 18], [x + 11, y - 2], '#c8d0dc');
      rect(g, x + 7, y - 19, 6, 1, '#c8b26a'); rect(g, x + 9, y - 22, 2, 3, D);
      // Kopf: breites Gesicht, Vollbart, Barett
      rect(g, x - 4, y - 38, 8, 7, M); rect(g, x - 4, y - 38, 3, 7, H);
      rect(g, x - 4, y - 33, 8, 3, D); rect(g, x - 3, y - 31, 6, 2, D);
      rect(g, x - 5, y - 41, 10, 3, D); rect(g, x - 5, y - 41, 4, 1, M);
      px(g, x - 2, y - 36, D); px(g, x + 1, y - 36, D);
      if (o.zustand === 'brille') {
        rect(g, x - 4, y - 37, 8, 2, '#1b1030');
        rect(g, x - 3, y - 37, 2, 1, '#7ff7e6'); rect(g, x + 1, y - 37, 2, 1, '#7ff7e6');
        px(g, x - 2, y - 36, '#2fb3b0'); px(g, x + 2, y - 36, '#2fb3b0');
      }
    },
  },
  abbesaeule: {
    name: 'ABBE-Säule', kategorie: 'Technik 2042',
    beschreibung: 'Eine von 140 Säulen in Jena, an denen man ABBE ansprechen kann, auch ohne eigene KI. Oben zeigt sie, was die Stadt gerade hat: Brot, Betten, Leihräder, freie Plätze in Kantinen und Bahnen. Das ist der Bestandsfunk der Stadt. Unten ist ein Knopf aus Messing. Wer ihn drückt, wird von einem Menschen zurückgerufen. Das kostet die Stadt viel Geld, und darüber wird gestritten.',
    groesse: [1, 1], hoch: 60, rand: 6, blockiert: true, bilder: { standard: 4 }, schatten: [8, 4],
    licht: () => [{ gx: .5, gy: .5, z: 44, r: 14, farbe: '127,247,230', staerke: .45 }],
    infoJetzt: (W, wetter, t, uhr) => {
      const d = abbeDaten(t);
      return `ABBE, Stand ${uhr}. ${d.brot}. ${d.kantine}. Leihräder am Markt: ${d.raeder}. ${d.agora}. Volksentscheid „Zweite Stimme“ am 4. Oktober: Umfrage 49 zu 51.`;
    },
    anzeige: (W, wetter, t, uhr) => {
      const d = abbeDaten(t);
      return {
        art: 'abbe', uhr, titel: 'ABBE · Bestandsfunk Jena',
        kacheln: [
          { symbol: '🍞', titel: 'Brot', wert: d.brotZahl, unter: d.brotUnter },
          { symbol: '🍽', titel: 'Kantinen', wert: d.kantineZahl, unter: d.kantineUnter },
          { symbol: '🚲', titel: 'Leihräder am Markt', wert: String(d.raeder), unter: 'Lastenräder und normale' },
          { symbol: '🗣', titel: 'Agora', wert: d.agoraKurz, unter: d.agoraUnter },
        ],
        umfrage: { frage: 'Volksentscheid „Zweite Stimme“, 4. Oktober', ja: 49, nein: 51 },
        knopf: 'Mensch anrufen (Rückruf in ca. 20 Minuten)',
      };
    },
    zeichne: (g, P, o) => {
      baue(g, P, [
        { box: [.3, .3, 0, .4, .4, 4], farbe: F.stein[2] },
        { zyl: [.5, .5, 4, .22, 44], farbe: '#3b3d4e' },
        { zyl: [.5, .5, 48, .3, 6], farbe: '#2fb3b0' },
      ], 0, 1, 1);
      const [x, y] = P(.5, .5, 0);
      for (let i = 0; i < 4; i++) rect(g, x - 3, y - 40 + i * 4, 6, 2, (i + o.frame) % 4 === 0 ? '#7ff7e6' : '#2fb3b0');
      px(g, x, y - 18, '#f0cf3a'); px(g, x + 1, y - 18, '#c9822e');
    },
  },
  kapselschacht: {
    name: 'Kapselschacht', kategorie: 'Technik 2042', flach: true,
    beschreibung: 'Ein Deckel im Pflaster, darunter geht es drei Meter hinab zur Güterröhre (Ebene −1). Kapseln auf Schienen bringen Brot, Pakete und Werkzeug, rund um die Uhr, mit 30 Kilometern pro Stunde. Jede Kapsel sendet ihren Inhalt in den Bestandsfunk. Fast jede. Manchmal dampft der Deckel: Dann läuft darunter warmes Wasser aus dem Wärmespeicher im Kalk.',
    groesse: [1, 1], hoch: 8, rand: 4, blockiert: false,
    zeichne: (g, P) => {
      baue(g, P, [{ box: [.15, .15, 0, .7, .7, 1], farbe: '#5d6278', oben: '#7a8094' }], 0, 1, 1);
      for (let i = 0; i < 4; i++) L(g, P(.25, .25 + i * .15, 1.5), P(.75, .25 + i * .15, 1.5), '#3b3d4e');
      const [x, y] = P(.5, .5, 2); px(g, x, y, '#2fb3b0');
    },
  },
  stadtbaum: {
    name: 'Stadtlinde', kategorie: 'Stadt', varianten: 3, baum: true,
    beschreibung: 'Wo bis 2036 Autos parkten, wachsen jetzt Linden in großen Baumscheiben. Jede hat einen Feuchtefühler im Boden und meldet Durst an ABBE. Gegossen wird trotzdem von Hand, von Paten aus der Nachbarschaft.',
    groesse: [1, 1], hoch: 124, rand: 26, blockiert: true, schatten: [24, 9],
    zeichne: (g, P, o) => {
      baue(g, P, [{ box: [0, 0, 0, 1, 1, 3], farbe: '#8a8274', oben: '#5a4a34' }], 0, 1, 1);
      const [x, y] = P(.5, .5, 3);
      rect(g, x - 2, y - 46, 4, 46, F.rinde[2]); rect(g, x - 2, y - 46, 1, 46, F.rinde[3]);
      const kr = [[0, -70, 22, 20], [-10, -60, 14, 12], [11, -62, 14, 12], [0, -88, 15, 13]];
      const lau = ['#2c6226', '#468a30', '#70b23c', '#aad65c'];
      for (const [dx, dy, rx2, ry2] of kr) ellipse(g, x + dx, y + dy, rx2, ry2, lau[1]);
      for (const [dx, dy, rx2, ry2] of kr) ellipse(g, x + dx - 3, y + dy - 3, rx2 * .7, ry2 * .7, lau[2]);
      let s = o.variante * 97 + 5; const rng = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
      for (let i = 0; i < 90; i++) { const a = rng() * 6.28, d = rng(); px(g, Math.round(x + Math.cos(a) * d * 22 - 4), Math.round(y - 72 + Math.sin(a) * d * 22), rng() < .5 ? lau[3] : lau[0]); }
    },
  },
  stadtlaterne: {
    name: 'Laterne', kategorie: 'Stadt',
    beschreibung: 'Leuchtet nur, wenn jemand in der Nähe ist, und dann warm und nach unten. Seit dem Lichtschutzgesetz 2036 sieht man über Jena wieder die Milchstraße. Fast.',
    groesse: [1, 1], hoch: 70, rand: 10, blockiert: true, schatten: [5, 3],
    zustaende: ['aus', 'an'],
    licht: (z) => z === 'an' ? [{ gx: .5, gy: .5, z: 60, r: 46, farbe: '255,200,120', staerke: .75 }] : [],
    zeichne: (g, P, o) => {
      baue(g, P, [{ box: [.42, .42, 0, .16, .16, 60], farbe: '#3b3d4e' }, { box: [.3, .3, 60, .4, .4, 5], farbe: '#2a2b33' }], 0, 1, 1);
      const [x, y] = P(.5, .5, 58); rect(g, x - 2, y, 4, 2, o.zustand === 'an' ? '#ffe2a0' : '#8d95ab');
    },
  },
  brotkiosk: {
    name: 'Brotkiosk „Kruste“', kategorie: 'Stadt',
    beschreibung: 'Ein Kiosk der Genossenschaftsbäckerei. Bedient wird von einem Arm hinter Glas. Die Preise stehen nirgends: Sie werden zwischen der Kiosk-KI und den Fürsprechern der Kundschaft ausgehandelt, im Sekundentakt. Das letzte Brot des Tages ist das teuerste. Oder das billigste, je nachdem, wer feilscht.',
    groesse: [2, 2], hoch: 60, rand: 8, blockiert: true, schatten: [18, 8],
    zeichne: (g, P) => {
      baue(g, P, [
        { box: [.1, .1, 0, 1.8, 1.8, 36], farbe: '#e2762e' },
        { box: [0, 0, 36, 2, 2, 4], farbe: '#f6e9c8' },
        { box: [.2, .2, 40, 1.6, 1.6, 8], farbe: F.moos[2], oben: F.moos[3] },
      ], 0, 2, 2);
      quad(g, P, [[.3, 1.9, 12], [1.7, 1.9, 12], [1.7, 1.9, 30], [.3, 1.9, 30]], GLAS);
      for (let i = 0; i < 6; i++) { const [x, y] = P(.45 + i * .22, 1.9, 16); ellipse(g, x, y, 2.5, 1.5, F.holzHell[3]); }
      const [ax, ay] = P(1.2, 1.9, 26); L(g, [ax, ay], [ax + 4, ay + 4], '#c8d0dc');
      quad(g, P, [[1.9, .3, 26], [1.9, 1.7, 26], [1.9, 1.7, 32], [1.9, .3, 32]], '#1e1f28');
      for (let i = 0; i < 8; i++) { const [x, y] = P(1.9, .45 + i * .16, 29); px(g, Math.round(x), Math.round(y), '#ffb347'); }
    },
  },
};
