// Gäste der Woche: Paul Behrens und Sanne Okonkwo-Behrens, das Wandererpaar aus Leipzig (Aussehen aus
// world/figuren/wanderer.js). Im neuen Lindmoor kommen sie am Donnerstag mit der Holzlandbahn, wandern durch den
// Forst und bleiben bis Sonntag im Gasthaus: Sanne in Zimmer 3 (mit Blick auf die Linde), Paul in Zimmer 2, weil er
// schnarcht. Sanne ist Hebamme. In der Nacht zum Sonntag holt Selma sie zu Imke.
// Montag bis Mittwoch sind sie nicht da (unsichtbar am Bahnhalt), Sonntagabend fahren sie zurück nach Jena.

import { paul as altPaul, sanne as altSanne } from '../../world/figuren/wanderer.js';
import { plan, sitz, steh, bett, KLO, g, S } from '../plan.js';
import { MO, DI, MI, DO, FR, SA, SO } from '../woche.js';
import { im } from '../haeuser.js';
import { EINSTIEG, fahrtAn } from '../bahn.js';

const GH = (x, y) => im('gasthaus', x, y);
export const WANDERER_ANKUNFT = fahrtAn('ost', 2);     // Donnerstag 9:13 aus Jena
const ABFAHRT = fahrtAn('west', 10);                     // Sonntag 19:31 nach Jena

// Je Figur: wo sie steht oder sitzt (Paul zuerst, Sanne daneben)
const ORT = {
  paul: {
    zug: EINSTIEG[0], holzhof: [66, 142], waldrand: [43, 81], linde: [31, 112], tresen: GH(8, 7),
    abend: sitz(GH(7, 8), GH(7, 9), 'essen', 'Abendessen in der Gaststube'),
    frueh: sitz(GH(11, 9), GH(11, 10), 'essen', 'Frühstück in der Gaststube'),
    bett: bett(GH(11, 1)), bach: [36, 144], biergarten: [34, 138], fest: [33, 113], rat: sitz([16, 112], [16, 111], 'sitzen', 'Schaut dem Dorfrat zu, hinten in der letzten Reihe'),
  },
  sanne: {
    zug: EINSTIEG[1], holzhof: [67, 142], waldrand: [44, 81], linde: [32, 112], tresen: GH(9, 7),
    abend: sitz(GH(8, 8), GH(8, 9), 'essen', 'Abendessen in der Gaststube'),
    frueh: sitz(GH(12, 9), GH(12, 10), 'essen', 'Frühstück in der Gaststube'),
    bett: bett(GH(14, 1)), bach: [37, 144], biergarten: [35, 138], fest: [34, 113], rat: sitz([17, 112], [17, 111], 'sitzen', 'Schaut dem Dorfrat zu, hinten in der letzten Reihe'),
  },
};
const st = (pos, blick, tu = 'stehen', was) => steh(pos, blick, tu, was);

function tag(id, k) {
  const O = ORT[id], fig = id === 'paul' ? paul : sanne;
  const p = (liste) => plan({ ...fig, start: fig.startFuer({ k }) }, liste);
  const ins = (ab = '21:30') => [
    [ab, KLO.gasthaus, { taetigkeit: 'Geht schlafen' }],
    [id === 'paul' ? '21:55' : '22:05', O.bett, { taetigkeit: id === 'paul' ? 'Schläft in Zimmer 2 und schnarcht' : 'Schläft in Zimmer 3, mit Blick auf die Linde' }],
  ];
  if (k === DO) return p([
    [S(WANDERER_ANKUNFT + .6), null, { versteckt: false, tu: 'stehen', taetigkeit: 'Steigt in Lindmoor aus der Holzlandbahn' }],
    ['10:15', st(O.holzhof, [69, 139]), { taetigkeit: 'Bestaunt die Lastenroboter am Holzhof', kleid: 'wind' }],
    // ★ Holzhof (faeden.js)
    ['13:00', st(O.waldrand, [43, 78]), { taetigkeit: 'Wandert zum Waldrand' }],
    ['13:05', null, { versteckt: true, taetigkeit: 'Wandert im Forst: Rundweg über den Teich und an Jorins Hütte vorbei' }],
    ['16:10', null, { versteckt: false, tu: 'stehen', taetigkeit: 'Kommt aus dem Forst zurück' }],
    ['17:20', st(O.linde, [29, 110]), { taetigkeit: 'Rast unter der Linde' }],
    ['17:30', null, id === 'paul' ? { tu: 'handy', ki: 'Lotse: Unterkunft in Lindmoor: Gasthaus „Zum Lindbach“, drei Zimmer, eins belegt.', blase: 4.5 } : { tu: 'stehen', denk: 'Eine Linde, ein Gasthaus, eine Bahn. Mehr braucht ein Dorf nicht.', blase: 3.5 }],
    ['18:40', st(O.tresen, GH(id === 'paul' ? 8 : 9, 6)), { taetigkeit: 'Fragt im Gasthaus nach einem Zimmer' }],
    // ★ Zimmer drei (faeden.js)
    ['20:05', O.abend, { kleid: null }],
    ['20:10', null, { tu: 'essen', dauer: 10 }],
    ...ins(),
  ]);
  if (k === FR) return p([
    ['7:20', null, { tu: 'liegen', hoehe: 9 }],
    [id === 'paul' ? '7:35' : '7:50', KLO.gasthaus],
    ['8:10', O.frueh, { tu: 'essen', dauer: 8 }],
    ['9:00', st(O.waldrand, [43, 78]), { los: true, taetigkeit: 'Wandert im Nebel los, Richtung Moorbach' }],
    ['10:40', null, { versteckt: true, taetigkeit: 'Wandert durch den Forst nach Moorbach und zurück' }],
    ['16:00', null, { versteckt: false, tu: 'stehen', taetigkeit: 'Kommt aus dem Forst zurück' }],
    ['17:30', O.abend, { taetigkeit: 'Abendessen in der Gaststube' }],
    ['17:45', null, { tu: 'essen', dauer: 10 }],
    ['19:00', null, id === 'paul' ? { tu: 'sitzreden', dauer: 3, sag: 'Fisch aus der Saale. Freitags immer, sagt der Wirt.', blase: 3.5 } : { tu: 'sitzlachen', dauer: 2 }],
    ...ins(),
  ]);
  if (k === SA) return p([
    ['7:40', null, { tu: 'liegen', hoehe: 9 }],
    [id === 'paul' ? '7:55' : '8:10', KLO.gasthaus],
    ['8:30', O.frueh, { tu: 'essen', dauer: 8 }],
    ['9:40', st(O.bach, [O.bach[0], 146], 'hocken', 'Kühlt die Füße im Lindbach'), { taetigkeit: 'Zum Lindbach, es wird heiß' }],
    ['12:30', null, id === 'paul' ? { tu: 'hocken', ki: 'Lotse: 33 Grad. Empfehlung: Schatten, Wasser, keine Wanderung.', blase: 4 } : { tu: 'hocken', denk: 'Dreiunddreißig Grad. Und die Gärtnerin ist im neunten Monat. Hoffentlich trinkt sie genug.', blase: 4 }],
    ['15:30', st(O.linde, [29, 110]), { taetigkeit: 'Im Schatten der Linde' }],
    ['18:30', st(O.biergarten, [34, 140]), { taetigkeit: 'Im Biergarten, endlich kühler' }],
    ['18:40', null, { tu: 'trinken', dauer: 4 }],
    ...(id === 'paul' ? ins('21:00') : [
      ['21:00', KLO.gasthaus, { taetigkeit: 'Geht schlafen' }],
      ['21:15', O.bett, { taetigkeit: 'Schläft in Zimmer 3' }],
      // Selma ruft: Bei Imke Sander geht es los
      ['22:45', null, { tu: 'liegen', ki: 'Kranich: Anruf von Selma Haddad, Ärztin. „Sie sind Hebamme? Bitte kommen Sie. Gärtnerei Sander.“', blase: 5 }],
      ['0:30', st(im('sander', 2, 4), im('sander', 1, 5), 'stehen', 'Hilft Imke bei der Geburt'), { taetigkeit: 'Läuft durch die Nacht zur Gärtnerei Sander' }],
      // ★ Die Nacht (faeden.js). Danach bleibt sie bis zum Morgen bei Imke.
      ['3:00', null, { tu: 'stehen', taetigkeit: 'Bleibt bei Imke und dem Kind, bis es hell wird' }],
    ]),
  ]);
  if (k === SO) return p([
    ...(id === 'paul' ? [['7:40', null, { tu: 'liegen', hoehe: 9 }]] : [
      ['6:40', O.bett, { taetigkeit: 'Geht im ersten Licht zurück ins Gasthaus, schlafen' }],
    ]),
    [id === 'paul' ? '7:55' : '9:15', KLO.gasthaus],
    ['9:40', O.frueh, { tu: 'essen', dauer: 8 }],
    ['10:40', st(O.fest, [29, 110]), { taetigkeit: 'Lindenfest auf dem Platz' }],
    ['11:30', null, id === 'paul' ? { tu: 'lachen', dauer: 2, sag: 'Ein Dorffest mit Abstimmung. Ich will auch so ein Dorf.', blase: 3.5 } : { tu: 'stehen', denk: 'Ein Mädchen. 3100 Gramm. Und die Mutter hat gelacht.', blase: 3.5 }],
    ['14:50', O.rat, { taetigkeit: 'Geht zum Dorfrat ins Lindenhaus' }],
    // ★ Dorfrat (faeden.js)
    ['17:40', st(O.zug, [O.zug[0], 173]), { los: true, taetigkeit: 'Geht zum Bahnhalt, zurück nach Jena' }],
    [S(ABFAHRT - .5), null, { versteckt: true, taetigkeit: 'Fährt mit der Holzlandbahn nach Jena' }],
  ]);
  return [];
}

const profil = (alt, typ, lore, gedanken) => ({ ...alt.profil, typ, lore, gedanken });
export const paul = {
  ...altPaul,
  tempo: 1.4,
  start: { pos: ORT.paul.bett.pos, hoehe: 9, blick: 'S', tu: 'bettschlaf', taetigkeit: 'Schläft in Zimmer 2' },
  startFuer: ({ k }) => k <= DO || k > SO ? { pos: ORT.paul.zug, versteckt: true, blick: 'N', tu: 'stehen', taetigkeit: k === DO ? 'Im Zug aus Jena' : 'Wandert noch auf der SaaleHorizontale', ...(k === DO ? { anschluss: true } : {}) }
    : k === SO ? { ...paul.start, anschluss: true } : paul.start,
  tagesablauf: ({ k }) => tag('paul', k),
  profil: profil(altPaul, 'Wanderer aus Leipzig, Informatiklehrer, Gast im Gasthaus',
    'Paul unterrichtet in Leipzig „Verantwortung im Netz“ und vertraut seiner KI Lotse trotzdem fast blind. Mit Sanne wandert er die SaaleHorizontale und einen Abstecher ins Holzland. Donnerstag kommen sie mit der Holzlandbahn nach Lindmoor, eigentlich nur für eine Nacht. Dann bleiben sie bis Sonntag, weil Sanne gebraucht wird.',
    [
      g('5:30', '7:30', 'Zzz … 4,8 Sterne … zzz.'),
      g('7:30', '12:00', 'Lastenroboter! Mitten im Dorf! Lotse, mach ein Foto. Nein, zehn.', { tag: DO }),
      g('12:00', '17:00', 'Der Forst ist größer, als Lotse sagt. Sanne sagt, sie hat es gewusst.', { tag: DO }),
      g('17:00', '22:00', 'Zimmer zwei, Blick auf den Flur. Ich schnarche gar nicht. Sagt Lotse auch.', { tag: DO }),
      g('7:30', '22:00', 'Nebel. Sanne läuft nach Kompass, ich nach Sanne. Funktioniert.', { tag: FR }),
      g('7:30', '22:00', 'Dreiunddreißig Grad. Ich bin ein Wanderer im Lindbach. Füße zählen auch.', { tag: SA }),
      g('7:30', '14:30', 'Sanne war die ganze Nacht weg. Ein Mädchen. Ich hab nur geschnarcht.', { tag: SO }),
      g('14:30', '18:00', 'Ein echter Dorfrat. Mit Kuchen. Und einem Roboter am Rednerpult.', { tag: SO }),
      g('22:00', '5:30', 'Zzz … Lotse … zzz.'),
    ]),
};
export const sanne = {
  ...altSanne,
  tempo: 1.4,
  start: { pos: ORT.sanne.bett.pos, hoehe: 9, blick: 'S', tu: 'bettschlaf', taetigkeit: 'Schläft in Zimmer 3' },
  // Samstag endet sie bei Imke (Geburt), Sonntag geht sie von dort ins Gasthaus
  startFuer: ({ k }) => k <= DO ? { pos: ORT.sanne.zug, versteckt: true, blick: 'N', tu: 'stehen', taetigkeit: k === DO ? 'Im Zug aus Jena' : 'Wandert noch auf der SaaleHorizontale', ...(k === DO ? { anschluss: true } : {}) }
    : k === SO ? { pos: im('sander', 2, 4), blick: 'SW', tu: 'stehen', taetigkeit: 'Bei Imke und dem Kind', anschluss: true }
    : k === SA ? { ...sanne.start, anschluss: true } : sanne.start,
  tagesablauf: ({ k }) => tag('sanne', k),
  profil: profil(altSanne, 'Wanderin aus Leipzig, Hebamme, Gast im Gasthaus',
    'Sanne arbeitet im Geburtshaus Plagwitz und hat in zwölf Jahren 600 Kindern auf die Welt geholfen, oft nachts, oft ohne Netz. Sie liest Papierkarten wie andere Leute Romane. In Lindmoor nimmt sie Zimmer 3, das mit der Linde, und Paul nimmt Zimmer 2, weil er schnarcht. In der Nacht zum Sonntag ruft Selma sie zur Gärtnerei Sander.',
    [
      g('5:30', '7:30', 'Zzz … Norden ist da … zzz.'),
      g('7:30', '12:00', 'Holzhof. Steht nicht auf meiner Karte. Steht aber da. Mit Robotern.', { tag: DO }),
      g('12:00', '17:00', 'Ein Mann mit Axt vor einer Hütte. Hat gegrüßt, ohne aufzusehen.', { tag: DO }),
      g('17:00', '22:00', 'Zimmer drei. Die Linde vor dem Fenster. Der Wirt hat kurz gezögert. Warum?', { tag: DO }),
      g('7:30', '22:00', 'Nebel. Karte, Kompass, Paul. In der Reihenfolge.', { tag: FR }),
      g('7:30', '22:00', 'Die Gärtnerin im Hofladen geht, als wäre es bald so weit. Selma sagt, drei Wochen. Ich sag: Samstag.', { tag: SA }),
      g('22:00', '5:30', 'Atmen, Imke. Ich bin da. Selma ist da. Das Kind weiß, was es tut.', { tag: SA }),
      g('7:30', '18:00', 'Sechshundertundeins. Ein Mädchen in Lindmoor. Ich hab wieder kein Netz gebraucht.', { tag: SO }),
      g('22:00', '5:30', 'Zzz … Kompass … zzz.'),
    ]),
};
