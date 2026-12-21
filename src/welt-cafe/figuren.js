// Die Leute im Café Immergrün: drei vom Personal, ein Nachtkellner, Stammgäste und Laufkundschaft, eine Katze.
// Abläufe in Uhrzeiten (plan.js rechnet Wege, Treppe und Galerie selbst aus). Lore: docs/CAFE.md

import { vorlage } from '../catalog/figuren.js';
import { plan, sitz, sitzOrt, steh, g, L, S, ORTE as O, TISCHE } from './plan.js';

// Stehplatz neben einem Tisch (zum Servieren und Abräumen)
const BEI = { g1: [7, 3], g2: [10, 3], g3: [15, 3], g4: [16, 3], tk: [3, 12] };
const bei = (tisch) => ({ pos: BEI[tisch] || [TISCHE[tisch].pos[0] + 1, TISCHE[tisch].pos[1] - 1], blick: TISCHE[tisch]?.pos || [2, 12] });
// Bringen: am Gerät zubereiten, dann mit Tablett (oder Tasse) zum Tisch
const bringen = (uhrMachen, uhrDa, tisch, zustand, extra = {}) => [
  [uhrMachen, O.siebtraeger, { tu: 'kochen', dauer: 2, taetigkeit: extra.taetigkeit || 'Bereitet eine Bestellung vor' }],
  [uhrDa, bei(tisch), { traegt: extra.traegt || 'tablett', abstellen: null, tu: 'geben', dauer: 1.5, welt: { item: tisch, zustand }, sag: extra.sag, taetigkeit: 'Serviert' }],
];
const abraeumen = (uhr, tisch, zustand = 'leer') => [
  [uhr, bei(tisch), { tu: 'reichen', dauer: 1.5, welt: { item: tisch, zustand }, taetigkeit: 'Räumt ab' }],
];
const mit = (start, ...teile) => teile.flat().filter(Boolean);

// ------------------------------------------------------------------ Personal
export const rike = {
  id: 'rike', name: 'Henrike „Rike“ Adler', art: 'mensch',
  aussehen: vorlage('forscherin', { koerper: 'normal', haut: 'rosig', haar: { stil: 'dutt', farbe: 'grau' }, oberteil: { stil: 'weste', farbe: 'karmin', farbe2: 'creme' }, hose: { stil: 'hose', farbe: 'schwarz' }, schuhe: 'braun', extras: ['brille'] }),
  profil: {
    typ: 'Inhaberin des Café Immergrün', alter: 63,
    charakter: ['ruhig wie ein Fluss', 'unbestechlich bei Hausregeln', 'merkt sich jede Bestellung seit 2031', 'lacht selten, dann laut'],
    aussehen: 'Grauer Dutt, Lesebrille an einer Kette, weinrote Weste über einer cremefarbenen Bluse.',
    taetigkeiten: ['steht morgens und nachmittags an der Theke', 'erklärt Neuen die Stille Schale', 'macht oben auf der Galerie die Abrechnung, mit Bleistift', 'isst um zwei mit Mateo'],
    lore: 'Rike war 24 Jahre Schichtleiterin in einem Logistikzentrum bei Erfurt, das 2030 in einem Sommer vollautomatisch wurde. Mit der Abfindung hat sie die alte Buchbinderei gekauft, in der ihre Mutter gearbeitet hat, und ein Café daraus gemacht, das nie schließt. „Wenn die Maschinen nie schlafen, brauchen Menschen einen Ort, der auch nicht schläft“, hat sie damals der Zeitung gesagt. Seitdem kommen Nachtschichtler, Schlaflose, Studierende und Leute, deren Arbeit es nicht mehr gibt. Die Stille Schale am Eingang war ihre Idee.',
    gedanken: [
      g('5:30', '9:00', 'Tamara sah müde aus. Müder als sonst.'),
      g('9:00', '12:00', 'Der Berater mit dem Knopf im Ohr. Jede Woche einer. Und jede Woche sitzt er dann oben.'),
      g('12:00', '15:00', 'Linsen sind teurer geworden. Die Suppe nicht. Mateo rechnet anders als ich.'),
      g('15:00', '17:30', 'Ein Plus von 312 Euro im Oktober. Das reicht für einen neuen Sessel. Oder für Jolas Prüfungsgebühr.'),
      g('17:30', '5:30', 'Zu Hause. Der Kater, die Zeitung, der Tee. Das Café läuft auch ohne mich. Das war der Plan.'),
    ],
  },
  tempo: 1.4,
  start: { pos: [21, 16], versteckt: true, taetigkeit: 'Zu Hause' },
};
rike.tagesablauf = plan(rike, [
  ['6:58', O.kasse, { versteckt: false, sag: 'Morgen, ihr Nachteulen.', taetigkeit: 'Kommt zur Tagschicht' }],
  ['7:20', O.muehle, { tu: 'kochen', dauer: 3, taetigkeit: 'Mahlt die Bohnen für den Tag' }],
  ['7:45', O.kasse, { taetigkeit: 'Steht an der Kasse' }],
  ...abraeumen('8:20', 't1'),
  ['8:40', O.theke, { traegt: 'tablett', abstellen: null, taetigkeit: 'Hinter der Theke' }],
  ['9:52', null, { sag: 'Flat White, kommt hoch zu Ihnen.', blick: [6, 9] }],
  // Ein neuer Gast mit Knopf im Ohr
  ['10:22', steh({ pos: [14, 12], blick: [15, 13] }), { taetigkeit: 'Begrüßt einen neuen Gast' }],
  ['10:26', null, { sag: 'Willkommen. Unten bitte ohne Knopf. Dafür ist die Schale.' }],
  ['10:33', null, { sag: 'Ich lerne sie gern. Sie müssen sie mir nur sagen.', tu: 'reden', dauer: 2.5 }],
  ['10:55', O.theke, { taetigkeit: 'Hinter der Theke' }],
  ['11:58', null, { sag: 'Zwei Suppen, zwei Brot. Setzt euch, ich bring das.' }],
  ...bringen('12:05', '12:22', 't4', 'suppe', { sag: 'Linsen, seit 2031. Guten Appetit.' }),
  ['12:40', O.theke, { taetigkeit: 'Hinter der Theke' }],
  // Mittagessen mit Mateo
  ['14:08', sitz('t2', 1), { tu: 'essen', taetigkeit: 'Isst mit Mateo' }],
  ['14:16', null, { sag: 'Die Linsen sind teurer geworden.' }],
  ['14:22', null, { sag: 'Und die Suppe nicht. Ich weiß. Ich hab nichts gesagt.', tu: 'sitzlachen', dauer: 2 }],
  ['14:40', null, { tu: 'sitzen', welt: { item: 't2', zustand: 'geschirr' } }],
  // Abrechnung oben
  ['15:05', sitz('g4', 0, 'lesen', 'Macht oben die Abrechnung, mit Bleistift'), {}],
  ['15:10', null, { welt: { item: 'g4', zustand: 'buch' } }],
  ['15:55', null, { denk: 'Plus 312 Euro. Ein Sessel. Oder Jolas Prüfungsgebühr. Die Prüfungsgebühr.' }],
  ['16:12', steh({ pos: [8, 3], blick: [7, 1] }), { welt: { item: 'g4', zustand: 'leer' }, taetigkeit: 'Besucht Albrecht an seinem Tisch' }],
  ['16:18', null, { sag: 'Albrecht. Das Kapitel?' }],
  ['16:25', null, { sag: 'Also sechs.' }],
  ['16:31', null, { tu: 'lachen', dauer: 2 }],
  ['16:55', O.kasse, { taetigkeit: 'Steht an der Kasse' }],
  ['18:58', null, { sag: 'Jola, ich geh. Der Kamin geht heute Abend noch mal an, wetten?' }],
  ['19:20', O.gasse, { weg: true, taetigkeit: 'Geht nach Hause' }],
]);

export const mateo = {
  id: 'mateo', name: 'Mateo Ruiz', art: 'mensch',
  aussehen: vorlage('waldarbeiter', { koerper: 'kraeftig', haut: 'oliv', haar: { stil: 'kurz', farbe: 'schwarz' }, bart: 'kurz', oberteil: { stil: 'jacke', farbe: 'weiss', farbe2: 'creme' }, hose: { stil: 'hose', farbe: 'anthrazit' }, kopf: { stil: 'kochmuetze', farbe: 'weiss' } }),
  profil: {
    typ: 'Koch und Bäcker', alter: 38,
    charakter: ['steht um vier auf und ist glücklich darüber', 'redet mit dem Teig auf Spanisch', 'streitet mit Jola über Zucker', 'gibt der Katze heimlich Butter'],
    aussehen: 'Kräftig, kurzer Bart, weiße Kochjacke, Kochmütze, Mehl bis zu den Ellbogen.',
    taetigkeiten: ['backt ab halb fünf Brot, Butterkuchen und Zimtschnecken', 'kocht die Linsensuppe', 'macht die Mittagsküche', 'isst um zwei mit Rike'],
    lore: 'Mateo kam 2033 aus Valencia nach Jena, als Entwickler für Küchenroboter. Er hat drei Jahre lang Robotern beigebracht, wie man Teig fühlt. Dann hat er gekündigt, weil er es selbst lieber tat. Rike hat ihn eingestellt, nachdem er ihr eine Zimtschnecke gebacken und dazu gesagt hat: „Die kann keine Maschine. Noch fünf Jahre lang nicht.“ Das war vor neun Jahren. Er backt sie immer noch.',
    gedanken: [
      g('5:30', '7:00', 'El primer pan. Das erste Brot ist immer für Ole.'),
      g('7:00', '11:00', 'Weniger Zucker, sagt Jola. Mehr Zimt, sage ich. Wir haben beide recht, nur ich ein bisschen mehr.'),
      g('11:00', '14:00', 'Suppe, Brot, Suppe, Brot. Wer Suppe isst, hat Zeit. Das gefällt mir.'),
      g('14:00', '15:00', 'Rike rechnet. Ich koche. So bleibt es fair.'),
      g('15:00', '4:30', 'Zu Hause. Mittagsschlaf. Abendessen. Schlaf. Teig träumen.'),
      g('4:30', '5:30', 'Vier Uhr dreißig. Alle schlafen, nur der Teig und ich nicht.'),
    ],
  },
  tempo: 1.5,
  start: { pos: [4, 6], blick: [4, 5], tu: 'kneten', taetigkeit: 'Knetet den Teig für Brot und Butterkuchen' },
};
mateo.tagesablauf = plan(mateo, [
  ['5:42', O.ofen, { tu: 'kochen', dauer: 2, welt: { item: 'ofen', zustand: 'an' }, taetigkeit: 'Schiebt die ersten Brote in den Ofen' }],
  ['5:52', O.teig, { tu: 'kneten', taetigkeit: 'Formt Zimtschnecken' }],
  ['6:24', O.ofen, { tu: 'kochen', dauer: 2, taetigkeit: 'Holt das Brot aus dem Ofen' }],
  ['6:40', O.brot, { traegt: 'brot', abstellen: null, tu: 'reichen', dauer: 1.5, taetigkeit: 'Bringt das erste Brot nach vorn', sag: 'Das erste Brot. Für Ole.' }],
  ['6:55', O.herd, { tu: 'kochen', welt: { item: 'herd', zustand: 'an' }, taetigkeit: 'Setzt die Linsensuppe auf' }],
  ['7:45', O.teig, { tu: 'kneten', taetigkeit: 'Butterkuchen: Hefeteig, Butterflocken, Mandeln' }],
  ['8:45', O.ofen, { tu: 'kochen', dauer: 2, taetigkeit: 'Schiebt den Butterkuchen in den Ofen' }],
  ['9:05', O.herd, { tu: 'kochen', taetigkeit: 'Rührt die Suppe, probiert, salzt nach' }],
  ['10:05', O.teig, { tu: 'kneten', taetigkeit: 'Zimtschnecken, zweite Runde (mit etwas weniger Zucker)' }],
  ['10:50', O.klo, { danach: 'Zurück in die Küche' }],
  ['11:20', O.herd, { tu: 'kochen', taetigkeit: 'Mittagsküche: Suppe, Brot, Salat' }],
  ['12:45', null, { denk: 'Die Katze. Sie sieht mich an. Sie weiß genau, wo die Butter ist.' }],
  ['12:52', null, { sag: 'Nein, Mokka. … Na gut. Ein bisschen.', tu: 'geben', dauer: 2 }],
  ['13:20', O.ofen, { tu: 'kochen', dauer: 2, welt: { item: 'ofen', zustand: 'aus' }, taetigkeit: 'Macht den Ofen aus' }],
  ['13:35', O.spuele, { tu: 'waschen', welt: { item: 'herd', zustand: 'aus' }, taetigkeit: 'Spült die Töpfe' }],
  ['14:05', sitz('t2', 2), { tu: 'essen', welt: { item: 't2', zustand: 'suppe' }, taetigkeit: 'Isst mit Rike' }],
  ['14:19', null, { sag: 'Und die Suppe ist es nicht. Ich weiß, was du denkst.' }],
  ['14:28', null, { sag: 'Suppe ist kein Geschäft, Rike. Suppe ist ein Versprechen.', tu: 'sitzreden', dauer: 3 }],
  ['14:50', O.gasse, { weg: true, unterwegs: { sag: 'Bis morgen früh!' }, taetigkeit: 'Geht nach Hause' }],
  ['4:30', O.teig, { versteckt: false, tu: 'kneten', taetigkeit: 'Knetet den Teig für Brot und Butterkuchen' }],
  ['4:40', null, { sag: 'Buenas, Ole. Gute Nacht gehabt?' }],
]);

export const jola = {
  id: 'jola', name: 'Jola Brandt', art: 'mensch',
  aussehen: vorlage('sammlerin', { koerper: 'schmal', haut: 'hell', haar: { stil: 'zopf', farbe: 'rot' }, oberteil: { stil: 'hemd', farbe: 'weiss' }, hose: { stil: 'rock', farbe: 'schwarz' }, schuhe: 'anthrazit', extras: ['sommersprossen', 'ohrring'] }),
  profil: {
    typ: 'Bedienung, studiert Philosophie', alter: 24,
    charakter: ['schnell auf der Treppe', 'stellt Gästen gern eine Frage zum Kaffee', 'mag Münzen, weil sie klingen', 'schreibt eine Abschlussarbeit über das Warten'],
    aussehen: 'Roter Zopf, Sommersprossen, weiße Bluse, schwarzer Rock, ein Ohrring in Form einer Kaffeebohne.',
    taetigkeiten: ['bedient unten und oben', 'gießt die 64 Pflanzen', 'macht um zwei Pause mit einer Zimtschnecke und Kant', 'räumt ab und redet dabei'],
    lore: 'Jola studiert in Jena Philosophie und schreibt ihre Abschlussarbeit über das Warten, „in einer Zeit, in der nichts mehr warten muss“. Prof. Wendt hat sie dazu gebracht, ohne ihr Betreuer zu sein, einfach indem er jeden Morgen oben saß und wartete. Sie arbeitet hier, weil man im Immergrün mit Menschen redet und nicht mit deren Fürsprechern. An der Kasse nimmt sie am liebsten Münzen. Sie sagt, Geld müsse man hören können.',
    gedanken: [
      g('5:30', '8:00', 'Noch zehn Minuten schlafen. Dann zwanzig Minuten Rad. Dann Kaffee.'),
      g('8:00', '12:00', 'Wenn niemand mehr wartet, wer merkt dann noch, dass Zeit vergeht?'),
      g('12:00', '15:00', 'Kant beim Kuchen. Er hätte das hier gemocht. Oder gehasst. Bei Kant weiß man das nie.'),
      g('15:00', '20:30', 'Die beiden am Kamin. Er hat Notizen. Ich habe sie gesehen.'),
      g('20:30', '5:30', 'Schlafen. Morgen wieder Treppe.'),
    ],
  },
  tempo: 1.7,
  start: { pos: [21, 16], versteckt: true, taetigkeit: 'Zu Hause' },
};
jola.tagesablauf = plan(jola, [
  ['7:58', O.siebtraeger, { versteckt: false, sag: 'Morgen! Ole, geh schlafen.', taetigkeit: 'Kommt zur Tagschicht' }],
  ['8:25', O.kasse, { taetigkeit: 'An der Kasse' }],
  ['8:50', null, { sag: 'Die Frage zuerst, Herr Professor.', blick: [5, 9] }],
  ['8:57', null, { sag: 'Ja. Der Tee kommt.' }],
  ...bringen('9:20', '10:00', 'g1', 'tee', { traegt: 'tasse', sag: 'Kräutertee. Gedacht und gebracht.' }),
  ...bringen('10:25', '10:55', 'g3', 'laptop', { traegt: 'tasse', sag: 'Ihr Flat White.' }),
  ['11:08', steh({ pos: [12, 2], blick: [12, 1] }, 'giessen'), { dauer: 3, taetigkeit: 'Gießt die Pflanzen oben' }],
  ['11:18', bei('g2'), { tu: 'geben', dauer: 1.5, welt: { item: 'g2', zustand: 'laptop' }, sag: 'Ihr Espresso. Unten gibt es übrigens Kuchen.' }],
  ['11:45', O.kasse, { taetigkeit: 'An der Kasse' }],
  ...bringen('12:30', '13:05', 'g1', 'suppe', { sag: 'Linsensuppe für den Denker.' }),
  ...abraeumen('13:12', 'g2'),
  ['13:40', O.kasse, { traegt: 'tablett', abstellen: null, taetigkeit: 'An der Kasse' }],
  ...abraeumen('13:55', 't4'),
  ['14:06', O.theke, { traegt: 'tablett', abstellen: null }],
  // Pause mit Kant und einer Zimtschnecke
  ['14:22', sitz('t5', 0, 'lesen', 'Macht Pause: Zimtschnecke und Kant'), { welt: { item: 't5', zustand: 'kuchen' } }],
  ['14:35', null, { denk: 'Wenn niemand mehr wartet, wer merkt dann noch, dass Zeit vergeht?' }],
  ['15:02', null, { welt: { item: 't5', zustand: 'leer' } }],
  ...abraeumen('15:12', 't2'),
  ['15:24', O.kasse, { traegt: 'tablett', abstellen: null, taetigkeit: 'An der Kasse' }],
  ['15:42', null, { sag: 'Butterkuchen, Kakao, großer Kaffee. Kommt sofort.', blick: [5, 9] }],
  ...bringen('15:46', '16:00', 't3', 'kuchen'),
  ['16:15', O.kasse, { taetigkeit: 'An der Kasse' }],
  ...abraeumen('17:00', 't3'),
  ['17:12', O.theke, { traegt: 'tablett', abstellen: null }],
  ...abraeumen('17:32', 'g3'),
  ...abraeumen('17:44', 'g1'),
  ['18:35', O.siebtraeger, { traegt: 'tablett', abstellen: null, taetigkeit: 'Hinter der Theke' }],
  ['19:02', null, { sag: 'Keine Wette. Der Kamin geht immer noch mal an.' }],
  ['19:05', O.kasse, { taetigkeit: 'An der Kasse' }],
  ['19:12', null, { sag: 'Für Sie mache ich ihn an.', blick: [5, 9] }],
  ['19:20', O.kamin, { tu: 'hocken', dauer: 3, welt: { item: 'kamin', zustand: 'an' }, taetigkeit: 'Macht den Kamin an' }],
  ...bringen('19:35', '19:46', 'tk', 'tee', { traegt: 'tablett', sag: 'Zwei Tee Immergrün. Die Kerze ist umsonst.' }),
  ['20:20', O.gasse, { weg: true, unterwegs: { sag: 'Ole! Erstes Date am Kamin. Er hat Notizen. Lass sie in Ruhe.' }, taetigkeit: 'Geht nach Hause' }],
]);

export const ole = {
  id: 'ole', name: 'Ole Sander', art: 'mensch',
  aussehen: vorlage('gaertner', { koerper: 'kraeftig', haut: 'hell', haar: { stil: 'glatze', farbe: 'grau' }, bart: 'voll', oberteil: { stil: 'weste', farbe: 'anthrazit', farbe2: 'creme' }, hose: { stil: 'hose', farbe: 'nacht' }, kopf: { stil: 'keine' } }),
  profil: {
    typ: 'Nachtkellner', alter: 58,
    charakter: ['brummig und zärtlich', 'kennt jeden Schlaflosen der Stadt beim Vornamen', 'liest nachts am Kamin Bücher aus Papier', 'sagt, er sei ein Möbelstück'],
    aussehen: 'Glatze, grauer Vollbart, anthrazitfarbene Weste, die Ärmel hochgekrempelt.',
    taetigkeiten: ['macht von acht Uhr abends bis acht Uhr morgens die Nacht', 'legt um Viertel vor sechs Holz nach', 'bringt Tamara ihr Schicht-Frühstück', 'fegt die Nacht aus dem Café'],
    lore: 'Ole war 31 Jahre Lkw-Fahrer. 2034 kamen die autonomen Lastzüge, und er saß noch zwei Jahre als „Aufsicht“ im Führerhaus und durfte nichts anfassen. Dann nicht mehr. Seit 2036 macht er die Nachtschicht im Immergrün. Er sagt, das sei dasselbe wie früher: wach sein, wenn die anderen schlafen, und aufpassen, dass niemand allein ist. Nur mit Kaffee statt Diesel.',
    gedanken: [
      g('5:30', '8:00', 'Tamara. Wenn sie nichts sagt, war es schlimm. Heute sagt sie nichts.'),
      g('8:00', '20:00', 'Schlafen. Mittags Tauben füttern. Wieder schlafen.'),
      g('20:00', '23:00', 'Die zwei am Kamin. Ich bin ein Möbelstück. Ein Möbelstück mit Ohren.'),
      g('23:00', '3:00', 'Bertram oben, vierzig Autos und eine Tasse. Früher war ich eins von den Autos.'),
      g('3:00', '5:30', 'Die beste Stunde. Gleich kommt Mateo, und es riecht nach Brot.'),
    ],
  },
  tempo: 1.5,
  start: { pos: [14, 10], blick: 'SO', tu: 'fegen', taetigkeit: 'Fegt die Nacht aus dem Café' },
};
ole.tagesablauf = plan(ole, [
  ['5:46', O.kamin, { tu: 'hocken', dauer: 3, welt: { item: 'kamin', zustand: 'an' }, taetigkeit: 'Legt Buchenscheite nach', denk: 'Für die Frühen. Die Frühen frieren immer.' }],
  ['6:10', O.theke, { taetigkeit: 'Steht hinter der Theke' }],
  ['6:45', null, { sag: 'Schwere Nacht?', blick: [5, 9] }],
  ['6:48', O.siebtraeger, { tu: 'kochen', dauer: 2, taetigkeit: 'Macht Tamaras Frühstück' }],
  ['7:02', bei('t1'), { traegt: 'tablett', abstellen: null, tu: 'geben', dauer: 1.5, welt: { item: 't1', zustand: 'fruehstueck' }, sag: 'Rührei, Brot, ein Schicht. Iss.' }],
  ['7:16', sitz('t1', 0), { taetigkeit: 'Feierabendkaffee mit Tamara' }],
  ['7:24', null, { sag: 'Und?' }],
  ['7:31', null, { sag: 'Siehst du. Dafür gibt es uns noch.', tu: 'sitzlachen', dauer: 2 }],
  ['8:05', O.gasse, { weg: true, unterwegs: { sag: 'Bis heute Abend, Jola!' }, taetigkeit: 'Schläft' }],
  // Nachtschicht
  ['20:05', O.theke, { versteckt: false, taetigkeit: 'Übernimmt die Nachtschicht' }],
  ['20:25', null, { sag: 'Ich bin ein Möbelstück.', blick: [3, 11] }],
  ...abraeumen('21:52', 'tk', 'kerze'),
  ['22:10', O.theke, { traegt: 'tablett', abstellen: null, taetigkeit: 'Hinter der Theke' }],
  ['22:24', null, { sag: 'Kommt hoch, Bertram.', blick: [5, 9] }],
  ...bringen('22:30', '23:50', 'g2', 'laptop', { traegt: 'tasse', sag: 'Ein Schicht. Schwarz wie deine Flotte.' }),
  ['1:10', sitzOrt(O.sesselRot, 'lesen', 'Liest am Kamin, ein Buch aus Papier von 1974'), {}],
  ['2:30', O.kamin, { tu: 'hocken', dauer: 2, welt: { item: 'kamin', zustand: 'glut' }, taetigkeit: 'Lässt das Feuer herunterbrennen' }],
  ['2:50', O.theke, { taetigkeit: 'Hinter der Theke' }],
  ['3:10', O.klo, { danach: 'Hinter der Theke' }],
  ['3:40', O.theke, { taetigkeit: 'Hinter der Theke' }],
  ['4:25', null, { sag: 'Zwei Füchse. Ich schreib es an die Tafel.' }],
  ['4:42', null, { sag: 'Ruhig. Bertram hat zwei Füchse gezählt.' }],
  ['5:10', steh({ pos: [14, 10], blick: 'SO' }, 'fegen'), { taetigkeit: 'Fegt die Nacht aus dem Café' }],
]);

// ------------------------------------------------------------------ Gäste
export const tamara = {
  id: 'tamara', name: 'Tamara Kühn', art: 'mensch',
  aussehen: vorlage('sammlerin', { koerper: 'normal', haut: 'braun', haar: { stil: 'kurz', farbe: 'schwarz' }, oberteil: { stil: 'jacke', farbe: 'petrol', farbe2: 'tuerkis' }, hose: { stil: 'hose', farbe: 'petrol' }, schuhe: 'weiss', extras: ['tasche:grau'] }),
  profil: {
    typ: 'Intensivpflegerin, Nachtschicht', alter: 44,
    charakter: ['still nach schweren Nächten', 'lacht über Oles Witze, auch über die schlechten', 'hält Hände'],
    aussehen: 'Kurze Haare, Klinikjacke in Petrol, müde Augen.',
    taetigkeiten: ['kommt nach der Nachtschicht zum Frühstück', 'redet mit Ole', 'geht um acht schlafen'],
    lore: 'Tamara arbeitet seit 19 Jahren auf der Intensivstation. Seit 2039 überwachen KIs dort jeden Herzschlag, dosieren, warnen, rufen sogar die Angehörigen an, und zwar sehr gut. Tamara hält die Hände. Sie sagt, das sei jetzt der ganze Beruf, und er sei schwerer geworden, nicht leichter. Seit sechs Jahren frühstückt sie nach jeder Nachtschicht im Immergrün, am Tisch eins, mit dem Rücken zur Uhr.',
    gedanken: [
      g('5:30', '8:00', 'Zwölf Stunden. Die Maschinen haben alles gemessen. Ich habe die Hand gehalten. Das war die Arbeit.'),
      g('8:00', '5:30', 'Schlafen. Bitte keine Träume von Monitoren.'),
    ],
  },
  tempo: 1.3,
  start: { pos: [21, 16], versteckt: true, taetigkeit: 'Im Klinikum, Nachtschicht' },
};
tamara.tagesablauf = plan(tamara, [
  ['6:42', O.bestellen, { versteckt: false, sag: 'Morgen, Ole. Das Übliche. Und keine Fragen.', taetigkeit: 'Kommt von der Nachtschicht' }],
  ['6:56', sitz('t1', 1), { taetigkeit: 'Frühstückt nach der Nachtschicht' }],
  ['7:05', null, { tu: 'essen', denk: 'Zwölf Stunden. Die Maschinen haben alles gemessen. Ich habe die Hand gehalten.' }],
  ['7:19', null, { tu: 'sitzen', sag: 'Die Station hat jetzt eine KI, die Angehörige anruft. Sie macht das sehr gut.' }],
  ['7:27', null, { sag: 'Danach rufen sie trotzdem mich an. Um zu hören, dass es stimmt.' }],
  ['7:40', null, { sag: 'Ich geh schlafen. Danke, Ole.', welt: { item: 't1', zustand: 'geschirr' } }],
  ['8:05', O.gasse, { weg: true, taetigkeit: 'Schläft' }],
]);

export const wendt = {
  id: 'wendt', name: 'Prof. em. Albrecht Wendt', art: 'mensch',
  aussehen: vorlage('forscherin', { koerper: 'schmal', haut: 'hell', haar: { stil: 'kurz', farbe: 'weiss' }, bart: 'schnurr', oberteil: { stil: 'jacke', farbe: 'braun', farbe2: 'creme' }, hose: { stil: 'hose', farbe: 'grau' }, schuhe: 'braun', extras: ['brille', 'schal:senf'] }),
  profil: {
    typ: 'Philosoph im Ruhestand', alter: 79,
    charakter: ['langsam auf der Treppe, schnell im Kopf', 'stellt jeden Morgen eine Frage', 'schreibt nur mit Füller', 'nennt Jola „Frau Brandt“ und meint es herzlich'],
    aussehen: 'Weißes Haar, Schnurrbart, brauner Tweed, senfgelber Schal, Brille an der Nasenspitze.',
    taetigkeiten: ['sitzt von neun bis fünf oben an Tisch G1', 'schreibt ein Buch: „Über das Warten“', 'isst mittags Linsensuppe', 'fragt Ada nach ihrer Arbeit'],
    lore: 'Albrecht Wendt hat 34 Jahre in Jena Philosophie gelehrt, zuletzt über „Zeit und Erwartung“. 2036 wurde sein Institut mit dem für Informatik zusammengelegt, und er ging, nicht im Zorn, sagt er, sondern im Takt. Seitdem schreibt er im Immergrün an einem Buch über das Warten. Er schreibt es mit Füller, weil eine Maschine, die sofort antwortet, „das Thema verfehlen würde“. Das Buch hat 1.140 Seiten. Er hat 1.020 davon gestrichen.',
    gedanken: [
      g('5:30', '8:30', 'Der Füller. Das Heft. Der Schal. Die Frage für Frau Brandt.'),
      g('8:30', '11:30', 'Kapitel 7: Die Maschinen warten nie. Deshalb verstehen sie das Warten nicht. Oder gerade deshalb?'),
      g('11:30', '13:30', '„Bitte nicht länger als ein Kapitel.“ Dann eben ein kurzes Kapitel.'),
      g('13:30', '15:00', 'Frau Okoye baut Fürsprecher. Wer spricht für die, die keinen haben?'),
      g('15:00', '17:30', 'Siebzehn Seiten heute. Sechs davon gut. Das ist ein guter Tag.'),
      g('17:30', '5:30', 'Zu Hause wartet niemand. Darüber müsste man ein Kapitel schreiben. Habe ich schon. Gestrichen.'),
    ],
  },
  tempo: 1.15,
  start: { pos: [21, 16], versteckt: true, taetigkeit: 'Zu Hause' },
};
wendt.tagesablauf = plan(wendt, [
  ['8:48', O.bestellen, { versteckt: false, sag: 'Einen Kräutertee, Frau Brandt. Und eine Frage.', taetigkeit: 'Kommt wie jeden Morgen' }],
  ['8:53', null, { sag: 'Ob ein Gedanke, den niemand liest, gedacht wurde.' }],
  ['9:48', sitz('g1', 0, 'lesen', 'Schreibt mit Füller in ein Heft: „Über das Warten“'), {}],
  ['10:40', null, { denk: 'Kapitel 7. Die Maschinen warten nie. Deshalb verstehen sie das Warten nicht. Oder gerade deshalb?' }],
  ['11:15', O.klo, { kloDauer: 5, danach: 'Zurück an den Tisch' }],
  ['12:20', sitz('g1', 0, 'lesen', 'Schreibt an seinem Buch'), {}],
  ['13:08', null, { tu: 'essen', taetigkeit: 'Isst Linsensuppe' }],
  ['13:30', null, { tu: 'lesen', taetigkeit: 'Schreibt an seinem Buch' }],
  // Gespräch mit Ada
  ['13:55', steh({ pos: [14, 3], blick: [15, 1] }), { taetigkeit: 'Fragt Ada, was sie da baut' }],
  ['13:57', null, { sag: 'Frau Okoye, darf ein alter Mann fragen, was Sie da bauen?' }],
  ['14:06', null, { sag: 'Und wer verhandelt mit den Fürsprechern?' }],
  ['14:15', null, { sag: 'Dann sitzen hier bald nur noch die, die niemand vertritt.', tu: 'reden', dauer: 3 }],
  ['14:40', sitz('g1', 0, 'lesen', 'Schreibt an seinem Buch'), {}],
  ['15:30', null, { tu: 'sitzen', denk: 'Ein kurzer Schlaf. Ein Philosoph schläft nicht, er wartet mit geschlossenen Augen.' }],
  ['16:00', null, { tu: 'lesen' }],
  ['16:21', null, { sag: 'Siebzehn Seiten. Elf gestrichen.' }],
  ['16:28', null, { sag: 'Sechs gute, Rike. Sechs gute.', tu: 'sitzlachen', dauer: 2 }],
  ['17:10', null, { welt: { item: 'g1', zustand: 'geschirr' } }],
  ['17:55', O.gasse, { weg: true, unterwegs: { sag: 'Bis morgen, Frau Brandt.' }, taetigkeit: 'Zu Hause' }],
]);

export const ada = {
  id: 'ada', name: 'Ada Okoye', art: 'mensch', ki: { name: 'Lotse' },
  aussehen: vorlage('forscherin', { koerper: 'normal', haut: 'dunkel', haar: { stil: 'locken', farbe: 'schwarz' }, oberteil: { stil: 'pullover', farbe: 'senf' }, hose: { stil: 'hose', farbe: 'nacht' }, schuhe: 'weiss', extras: ['rucksack:gruen', 'ohrring'] }),
  profil: {
    typ: 'Entwicklerin von Fürsprechern (Verhandlungs-KIs)', alter: 31,
    charakter: ['schnell, genau, ungeduldig mit sich selbst', 'arbeitet nur oben, wegen der Regel', 'trinkt Flat White, nie zwei'],
    aussehen: 'Lockiges schwarzes Haar, senfgelber Pullover, grüner Rucksack, ein Knopf im Ohr.',
    taetigkeiten: ['arbeitet oben an G3 mit Laptop und ihrer KI Lotse', 'trainiert Fürsprecher für eine Mietergenossenschaft', 'redet mit Prof. Wendt'],
    lore: 'Ada baut Fürsprecher: KIs, die für Menschen verhandeln, um Miete, Gehalt, Strompreis. Ihre Genossenschaft gibt sie kostenlos an Mieterinnen und Mieter aus, weil die Vermieter seit 2038 längst eigene haben. Sie arbeitet im Immergrün, weil sie zu Hause anfängt, mit Lotse über alles zu reden, auch über Dinge, über die man mit Menschen reden sollte. Oben darf Lotse mitreden. Unten nicht. Sie findet die Regel albern und kommt jeden Tag.',
    gedanken: [
      g('5:30', '9:30', 'Lotse hat nachts 14 Verträge gelesen. Ich habe vier Stunden geschlafen. Wer arbeitet hier für wen?'),
      g('9:30', '13:30', 'Vermieter-KI bietet 10,20. Sie lügt nicht, sie lässt nur Dinge weg.'),
      g('13:30', '15:00', 'Der Professor hat recht. Die, die niemand vertritt. Das ist das Problem, das niemand bezahlt.'),
      g('15:00', '17:00', '9,85. Frau Sommer behält ihre Wohnung. Ich sollte ihr eine Karte schreiben. Selbst.'),
      g('17:00', '5:30', 'Zu Hause. Lotse, nicht jetzt.'),
    ],
  },
  tempo: 1.6,
  start: { pos: [21, 16], versteckt: true, taetigkeit: 'Zu Hause' },
};
ada.tagesablauf = plan(ada, [
  ['9:48', O.bestellen2, { versteckt: false, sag: 'Einen Flat White, bitte. Ich geh hoch.', taetigkeit: 'Kommt zum Arbeiten' }],
  ['10:12', sitz('g3', 0, 'sitzen', 'Arbeitet am Laptop, mit ihrer KI Lotse'), {}],
  ['10:20', null, { ki: 'Drei neue Mietverträge in der Warteschlange. Soll ich anfangen?' }],
  ['10:25', null, { sag: 'Fang an. Aber frag mich, bevor du unter 9,80 gehst.' }],
  ['11:45', null, { ki: 'Die Vermieter-KI bietet 10,20. Sie lügt nicht. Sie lässt nur Dinge weg.' }],
  ['11:51', null, { denk: 'Wie wir alle.' }],
  ['14:01', null, { sag: 'Fürsprecher. KIs, die für Leute verhandeln. Miete, Gehalt, Strompreis.', blick: [14, 3] }],
  ['14:10', null, { sag: 'Andere Fürsprecher.', tu: 'sitzlachen', dauer: 2 }],
  ['14:22', null, { denk: 'Er hat recht. Das ist das Problem, das niemand bezahlt.' }],
  ['15:25', null, { ki: 'Abgeschlossen: 9,85. Frau Sommer behält ihre Wohnung.' }],
  ['15:31', null, { tu: 'sitzlachen', dauer: 2, sag: 'Ja!' }],
  ['16:44', null, { welt: { item: 'g3', zustand: 'geschirr' } }],
  ['17:00', O.gasse, { weg: true, taetigkeit: 'Zu Hause' }],
]);

export const valentin = {
  id: 'valentin', name: 'Valentin Roth', art: 'mensch', ki: { name: 'Adjutant' },
  aussehen: vorlage('forscherin', { koerper: 'normal', haut: 'rosig', haar: { stil: 'kurz', farbe: 'blond' }, oberteil: { stil: 'mantel', farbe: 'grau', farbe2: 'anthrazit' }, hose: { stil: 'hose', farbe: 'anthrazit' }, schuhe: 'anthrazit', extras: ['tasche:schwarz'] }),
  profil: {
    typ: 'Unternehmensberater, zum ersten Mal hier', alter: 41,
    charakter: ['höflich und in Eile', 'lässt seinen Fürsprecher für sich bestellen', 'hat seit Jahren keinen Kuchen gegessen'],
    aussehen: 'Grauer Mantel, blondes Haar, ein leuchtender Knopf im Ohr.',
    taetigkeiten: ['kommt zum ersten Mal ins Immergrün', 'wird an der Stillen Schale aufgehalten', 'arbeitet oben an G2'],
    lore: 'Valentin berät Firmen dabei, „Abteilungen in die Zukunft zu überführen“. Das heißt meistens: Menschen gehen, Systeme bleiben. Sein Fürsprecher Adjutant bestellt seit 2037 für ihn, plant für ihn, antwortet für ihn. Ins Immergrün ist er gekommen, weil ein Termin ausgefallen ist und es regnete. Er wird wiederkommen. Er weiß es nur noch nicht.',
    gedanken: [
      g('5:30', '10:00', 'Drei Termine, zwei Präsentationen, eine Abteilung bis Freitag.'),
      g('10:00', '11:30', 'Eine Schale für Ohrstücke. Wie in einer Kirche, nur für Technik.'),
      g('11:30', '13:00', 'Unten lacht jemand. Ohne Knopf. Worüber?'),
      g('13:00', '5:30', 'Die Abteilung. Sechsundzwanzig Namen. Adjutant hat die Liste schon.'),
    ],
  },
  tempo: 1.6,
  start: { pos: [21, 16], versteckt: true, taetigkeit: 'Unterwegs zu einem Termin' },
};
valentin.tagesablauf = plan(valentin, [
  ['10:24', steh(O.tuerInnen), { versteckt: false, blick: [14, 12], taetigkeit: 'Kommt herein, im Ohr seinen Fürsprecher' }],
  ['10:29', null, { sag: 'Mein Fürsprecher bestellt für mich. Er kennt meine Allergien.' }],
  ['10:37', null, { ki: 'Ich empfehle die Galerie. Dort ist Netz erlaubt.' }],
  ['10:41', null, { sag: 'Dann eben oben. Einen Espresso, bitte.' }],
  ['11:05', sitz('g2', 0, 'sitzen', 'Arbeitet oben, Adjutant im Ohr'), {}],
  ['11:30', null, { ki: 'Der Kunde fragt, ob wir die Abteilung bis Freitag halbieren können.' }],
  ['11:36', null, { denk: 'Halbieren. Sechsundzwanzig Menschen. Bis Freitag.' }],
  ['12:10', null, { denk: 'Unten lacht jemand. Ohne Knopf. Worüber eigentlich?' }],
  ['12:40', null, { welt: { item: 'g2', zustand: 'geschirr' } }],
  ['12:55', O.gasse, { weg: true, unterwegs: { denk: 'Der Kuchen in der Vitrine. Nächstes Mal.' }, taetigkeit: 'Beim nächsten Termin' }],
]);

const kurier = (id, name, aussehen, profil, sitzNr, ort, ankunft, zeilen) => {
  const f = { id, name, art: 'mensch', aussehen, profil, tempo: 1.8, start: { pos: [21, 16], versteckt: true, taetigkeit: 'Fährt Lastenrad durch die Stadt' } };
  f.tagesablauf = plan(f, [
    [ankunft, ort, { versteckt: false, taetigkeit: 'Mittagspause' }],
    ['12:08', sitz('t4', sitzNr), { taetigkeit: 'Mittagspause mit Linsensuppe' }],
    ['12:24', null, { tu: 'essen' }],
    ...zeilen,
    ['13:15', null, { tu: 'sitzen', welt: sitzNr ? undefined : { item: 't4', zustand: 'geschirr' } }],
    ['13:40', O.gasse, { weg: true, taetigkeit: 'Fährt Lastenrad durch die Stadt' }],
  ]);
  return f;
};
export const emil = kurier('emil', 'Emil Haas', vorlage('dorfkind', { koerper: 'schmal', haut: 'hell', haar: { stil: 'wuschel', farbe: 'braun' }, oberteil: { stil: 'jacke', farbe: 'orange', farbe2: 'gelb' }, hose: { stil: 'shorts', farbe: 'anthrazit' }, schuhe: 'anthrazit', extras: ['rucksack:orange'] }),
  { typ: 'Lastenrad-Kurier', alter: 27, charakter: ['redet beim Essen', 'kennt jede Abkürzung der Altstadt'], aussehen: 'Orange Kurierjacke, kurze Hose bei jedem Wetter, Rucksack.', taetigkeiten: ['fährt Dinge aus, die keine Drohne tragen darf', 'isst mittags Suppe im Immergrün'],
    lore: 'Seit 2037 dürfen Lieferdrohnen nichts tragen, was lebt, zerbricht oder über zwanzig Kilo wiegt. Emil und Yara fahren genau das: Bienenvölker, Klaviere, Aquarien, Großmütter-Porzellan. Sie verdienen besser als vor zehn Jahren. Emil sagt, das liege an den Bienen.',
    gedanken: [g('5:30', '12:00', 'Klavier in den vierten Stock. Ohne Aufzug. Dafür gibt es Suppe.'), g('12:00', '13:45', 'Suppe. Brot. Noch mal Suppe?'), g('13:45', '5:30', 'Nachmittags das Bienenvolk. Bienen sind besser gelaunt als Klaviere.')] },
  0, O.bestellen, '11:58', [
    ['12:30', null, { sag: 'Heute ein Klavier in den vierten Stock. Ohne Aufzug.' }],
    ['12:42', null, { sag: 'Noch nicht. Gib ihnen zwei Jahre.', tu: 'sitzlachen', dauer: 2 }],
  ]);
export const yara = kurier('yara', 'Yara Nasser', vorlage('sammlerin', { koerper: 'normal', haut: 'oliv', haar: { stil: 'zoepfe', farbe: 'schwarz' }, oberteil: { stil: 'jacke', farbe: 'orange', farbe2: 'gelb' }, hose: { stil: 'hose', farbe: 'anthrazit' }, schuhe: 'anthrazit', extras: ['tasche:orange'] }),
  { typ: 'Lastenrad-Kurierin', alter: 29, charakter: ['ruhig', 'trägt Bienen ohne Handschuhe'], aussehen: 'Zwei schwarze Zöpfe, orange Kurierjacke.', taetigkeiten: ['fährt mit Emil Dinge aus, die keine Drohne tragen darf', 'isst mittags Suppe im Immergrün'],
    lore: 'Yara war Imkerin, bis sie merkte, dass Bienenvölker umziehen wollen, öfter als Menschen. Jetzt fährt sie sie mit Emil durch die Stadt, im Lastenrad mit Federung. Sie ist die Einzige, die Ole duzt, ohne gefragt zu haben.',
    gedanken: [g('5:30', '12:00', 'Zwei Völker nach Lobeda, eins nach Winzerla.'), g('12:00', '13:45', 'Das Klavier hat Emil getragen. Ich habe nur geflucht.'), g('13:45', '5:30', 'Bienen. Sie summen, wenn sie zufrieden sind. Wie Mateo.')] },
  1, O.bestellen2, '11:59', [
    ['12:36', null, { sag: 'Und keine Drohne trägt Klaviere in den vierten Stock.' }],
  ]);

export const lotte = {
  id: 'lotte', name: 'Lotte Berger', art: 'mensch',
  aussehen: vorlage('sammlerin', { koerper: 'normal', haut: 'hell', haar: { stil: 'lang', farbe: 'braun' }, oberteil: { stil: 'kleid', farbe: 'gruen' }, hose: { stil: 'rock', farbe: 'gruen' }, schuhe: 'braun', extras: ['tasche:leder'] }),
  profil: {
    typ: 'Hebamme, mit ihrer Tochter Juna', alter: 36,
    charakter: ['warm', 'müde auf eine gute Art', 'erlaubt nachmittags Kakao'],
    aussehen: 'Lange braune Haare, grünes Kleid, Ledertasche.',
    taetigkeiten: ['holt Juna aus der Schule ab', 'isst mit ihr Butterkuchen'],
    lore: 'Lotte ist Hebamme. In ihrem Beruf hat sich am wenigsten verändert, sagt sie: Kinder kommen, wann sie wollen, und keine KI kann sie davon überzeugen, es anders zu machen. Jeden Mittwoch holt sie Juna ab und geht mit ihr ins Immergrün, wegen Mokka.',
    gedanken: [g('5:30', '15:00', 'Zwei Geburten heute Nacht. Beide gesund. Beide zu früh dran.'), g('15:00', '17:00', 'Juna redet mit der Katze. Die Katze antwortet nicht. Juna findet, sie tut es doch.'), g('17:00', '5:30', 'Bereitschaft ab acht.')],
  },
  tempo: 1.3,
  start: { pos: [21, 16], versteckt: true, taetigkeit: 'Bei der Arbeit' },
};
lotte.tagesablauf = plan(lotte, [
  ['15:40', O.bestellen, { versteckt: false, sag: 'Einmal Butterkuchen und einen Kakao. Und für mich einen großen Kaffee.', taetigkeit: 'Kommt mit Juna' }],
  ['15:52', sitz('t3', 0), { taetigkeit: 'Kaffee und Kuchen mit Juna' }],
  ['16:04', null, { tu: 'essen' }],
  ['16:25', null, { tu: 'sitzen', sag: 'Juna, lass sie schlafen!' }],
  ['16:55', null, { welt: { item: 't3', zustand: 'geschirr' }, sag: 'Komm, Mäuschen. Wir gehen.' }],
  ['17:05', O.gasse, { weg: true, taetigkeit: 'Zu Hause' }],
]);
export const juna = {
  id: 'juna', name: 'Juna Berger', art: 'mensch',
  aussehen: vorlage('dorfkind', { haut: 'hell', haar: { stil: 'zoepfe', farbe: 'rot' }, oberteil: { stil: 'pullover', farbe: 'gelb' }, hose: { stil: 'rock', farbe: 'blau' }, schuhe: 'rot' }),
  profil: {
    typ: 'Schulkind, 2. Klasse', alter: 7,
    charakter: ['neugierig', 'redet mit Tieren', 'hält ihre Lern-KI für eine Freundin, die nicht mitkommen darf'],
    aussehen: 'Rote Zöpfe, gelber Pullover, blauer Rock.',
    taetigkeiten: ['isst Butterkuchen', 'besucht Mokka am Kamin'],
    lore: 'Juna lernt in der Schule mit einer KI, die sie „Fräulein Pünktchen“ nennt. Ins Immergrün darf Fräulein Pünktchen nicht mit, und Juna erklärt der Katze jedes Mal, warum. Mokka hört zu. Behauptet Juna.',
    gedanken: [g('5:30', '15:00', 'Schule. Fräulein Pünktchen hat gesagt, Katzen träumen. Stimmt das?'), g('15:00', '17:00', 'Mokka träumt. Ich sehe es an den Ohren.'), g('17:00', '5:30', 'Morgen erzähl ich Fräulein Pünktchen von Mokka.')],
  },
  tempo: 1.6,
  start: { pos: [21, 16], versteckt: true, taetigkeit: 'In der Schule' },
};
juna.tagesablauf = plan(juna, [
  ['15:40', steh({ pos: [4, 9], blick: [3, 8] }), { versteckt: false, sag: 'Ist Mokka da?', taetigkeit: 'Kommt mit ihrer Mutter' }],
  ['15:53', sitz('t3', 1), { taetigkeit: 'Kakao und Butterkuchen' }],
  ['16:04', null, { tu: 'essen' }],
  ['16:15', steh({ pos: [2, 11], blick: [2, 10] }, 'hocken'), { taetigkeit: 'Besucht Mokka am Kamin', sag: 'Sie schnurrt! Mama, sie schnurrt!' }],
  ['16:30', null, { denk: 'Fräulein Pünktchen sagt, Katzen träumen. Mokka träumt von Butter.' }],
  ['16:48', sitz('t3', 1), {}],
  ['17:05', O.gasse, { weg: true, taetigkeit: 'Zu Hause' }],
]);

export const kai = {
  id: 'kai', name: 'Kai Lindner', art: 'mensch',
  aussehen: vorlage('waldarbeiter', { koerper: 'normal', haut: 'rosig', haar: { stil: 'wuschel', farbe: 'blond' }, bart: 'stoppel', oberteil: { stil: 'kariert', farbe: 'blau', farbe2: 'nacht' }, hose: { stil: 'hose', farbe: 'nacht' } }),
  profil: {
    typ: 'Restaurator für Orgeln, erstes Date', alter: 33,
    charakter: ['nervös', 'hat sich Notizen gemacht', 'lacht über sich selbst, bevor es andere tun'],
    aussehen: 'Blonde Wuschelhaare, blau kariertes Hemd, frisch rasiert und trotzdem Stoppeln.',
    taetigkeiten: ['wartet am Kamin auf Noor', 'redet ohne Hilfe'],
    lore: 'Kai restauriert Orgeln in Thüringer Dorfkirchen, ein Beruf, den es 2042 eigentlich nicht mehr geben dürfte und der so gefragt ist wie nie. Noor hat er nicht über eine App kennengelernt, sondern weil sie in einer Kirche in Kahla zugehört hat, als er eine Pfeife stimmte. Seine KI hat ihm drei Gesprächsthemen vorgeschlagen. Er hat sie auf einen Zettel geschrieben und den Knopf in die Schale gelegt.',
    gedanken: [g('5:30', '19:00', 'Orgel in Kahla, Pfeife 41. Und heute Abend Noor.'), g('19:00', '20:30', 'Thema 1: Orgeln. Nein. Thema 2: Kamin. Gut, das geht.'), g('20:30', '22:00', 'Sie hat gelacht. Über mich. Mit mir. Beides.'), g('22:00', '5:30', 'Sie hat Ja gesagt. Zu Donnerstag.')],
  },
  tempo: 1.5,
  start: { pos: [21, 16], versteckt: true, taetigkeit: 'In einer Dorfkirche' },
};
kai.tagesablauf = plan(kai, [
  ['19:10', O.bestellen, { versteckt: false, sag: 'Zwei Tee, bitte. Und … geht der Kamin noch an?', taetigkeit: 'Kommt zum ersten Date' }],
  ['19:30', sitzOrt(O.sesselRot, 'sitzen', 'Wartet am Kamin auf Noor'), {}],
  ['19:36', null, { denk: 'Thema 1: Orgeln. Nein. Thema 2: der Kamin. Gut.', blick: [15, 13] }],
  ['20:00', null, { sag: 'Ich meinen in die Schale. Er war beleidigt.', blick: [3, 11] }],
  ['20:05', null, { tu: 'sitzlachen', dauer: 2 }],
  ['20:16', null, { sag: 'Ich hab Notizen.' }],
  ['20:40', null, { sag: 'Was machst du, wenn du nicht in Kirchen zuhörst?' }],
  ['21:05', null, { tu: 'sitzlachen', dauer: 2, sag: 'Donnerstag. Gleicher Kamin?' }],
  ['21:35', O.gasse, { weg: true, taetigkeit: 'Geht nach Hause, sehr zufrieden' }],
]);
export const noor = {
  id: 'noor', name: 'Noor Haddad', art: 'mensch',
  aussehen: vorlage('sammlerin', { koerper: 'schmal', haut: 'braun', haar: { stil: 'lang', farbe: 'schwarz' }, oberteil: { stil: 'kleid', farbe: 'karmin' }, hose: { stil: 'rock', farbe: 'karmin' }, schuhe: 'schwarz', extras: ['ohrring'] }),
  profil: {
    typ: 'Trainerin für Pflege-KIs, erstes Date', alter: 31,
    charakter: ['direkt', 'hört genau zu', 'hat ihren Knopf absichtlich zu Hause gelassen'],
    aussehen: 'Langes schwarzes Haar, weinrotes Kleid, goldene Ohrringe.',
    taetigkeiten: ['trifft Kai am Kamin', 'erzählt von ihrer Arbeit'],
    lore: 'Noor bringt Pflege-KIs bei, wie man tröstet: welche Worte, welche Pausen, wann man schweigt. Sie sagt, die Maschinen lernen erschreckend schnell, und das sei das eigentliche Problem. Kai hat sie in einer Kirche in Kahla gesehen, wo sie saß, um zuzuhören, wie jemand etwas langsam macht.',
    gedanken: [g('5:30', '19:00', 'Station 4: Die KI hat heute einem Mann die Hand gehalten. Es gibt eine Hand für Roboter. Er hat sich bedankt.'), g('19:00', '20:30', 'Er hat Notizen. Wie süß. Wie schrecklich süß.'), g('20:30', '22:00', 'Donnerstag. Gleicher Kamin.'), g('22:00', '5:30', 'Ich hab meinem Knopf nichts erzählt. Das gehört mir.')],
  },
  tempo: 1.5,
  start: { pos: [21, 16], versteckt: true, taetigkeit: 'Bei der Arbeit' },
};
noor.tagesablauf = plan(noor, [
  ['19:30', steh(O.tuerInnen), { versteckt: false, taetigkeit: 'Kommt zum ersten Date' }],
  ['19:52', sitzOrt(O.sesselGruen, 'sitzen', 'Am Kamin mit Kai'), { sag: 'Ich hab meinen Knopf zu Hause gelassen. Absichtlich.' }],
  ['20:10', null, { tu: 'sitzlachen', dauer: 2, sag: 'Dann reden wir jetzt ganz ohne Hilfe?' }],
  ['20:20', null, { tu: 'sitzlachen', dauer: 2 }],
  ['20:48', null, { sag: 'Ich bringe Maschinen bei, wie man tröstet. Sie lernen schnell. Zu schnell.' }],
  ['21:00', null, { sag: 'Frag mich nächstes Mal. Ohne Zettel.' }],
  ['21:30', null, { welt: { item: 'tk', zustand: 'geschirr' } }],
  ['21:36', O.gasse, { weg: true, taetigkeit: 'Geht nach Hause' }],
]);

export const bertram = {
  id: 'bertram', name: 'Bertram Köhler', art: 'mensch', ki: { name: 'Flotte' },
  aussehen: vorlage('waldarbeiter', { koerper: 'kraeftig', haut: 'rosig', haar: { stil: 'kurz', farbe: 'grau' }, bart: 'stoppel', oberteil: { stil: 'jacke', farbe: 'nacht', farbe2: 'blau' }, hose: { stil: 'hose', farbe: 'grau' }, kopf: { stil: 'muetze', farbe: 'anthrazit' }, extras: ['brille'] }),
  profil: {
    typ: 'Fernaufsicht für 40 Robotaxis, Nachtschicht', alter: 52,
    charakter: ['ruhig', 'ruft lieber selbst an', 'zählt Füchse'],
    aussehen: 'Graue Mütze, Brille, dunkelblaue Jacke.',
    taetigkeiten: ['sitzt von elf bis halb vier oben an G2', 'überwacht vierzig Robotaxis auf dem Laptop', 'trinkt einen Schicht nach dem anderen'],
    lore: 'Bertram war Taxifahrer, 22 Jahre lang. Heute passt er nachts auf vierzig Robotaxis auf, aus der Ferne, und greift ein, wenn sie nicht weiterwissen: bei Füchsen, bei Baustellen, bei Fahrgästen, die weinen. Seine Firma hat ihm ein Büro angeboten. Er sitzt lieber im Immergrün, oben, wo die KI mitreden darf, weil man in einem Büro nachts allein ist und hier nicht.',
    gedanken: [g('5:30', '22:00', 'Schlafen. Um zehn aufstehen. Füchse zählen.'), g('22:00', '1:00', 'Vierzig Wagen, eine Nacht, ein Mensch. Früher waren wir vierzig.'), g('1:00', '3:30', 'Zwei Füchse, ein Igel, ein Betrunkener, der „Danke“ zum Auto gesagt hat.'), g('3:30', '5:30', 'Schichtende. Ole hat noch Brot von gestern. Das beste Brot ist das von gestern.')],
  },
  tempo: 1.4,
  start: { pos: [21, 16], versteckt: true, taetigkeit: 'Schläft' },
};
bertram.tagesablauf = plan(bertram, [
  ['22:20', O.bestellen, { versteckt: false, sag: 'Abend, Ole. Ein Schicht.', taetigkeit: 'Kommt zur Nachtschicht' }],
  ['23:40', sitz('g2', 0, 'sitzen', 'Passt auf vierzig Robotaxis auf'), {}],
  ['0:05', null, { ki: 'Wagen 31 am Westbahnhof. Ein Fahrgast weint seit vier Minuten. Ich kann mit ihm reden. Soll ich?' }],
  ['0:13', null, { sag: 'Nein. Ich ruf selbst an.' }],
  ['0:16', null, { tu: 'handy', dauer: 6, taetigkeit: 'Telefoniert mit einem Fahrgast' }],
  ['1:00', null, { ki: 'Wagen 12: Fuchs auf der Fahrbahn. Gebremst. Weitergefahren.' }],
  ['1:06', null, { sag: 'Zähl ihn mit. Das ist der zweite heute.' }],
  ['2:00', null, { denk: 'Vierzig Wagen, eine Nacht, ein Mensch. Früher waren wir vierzig.' }],
  ['3:15', null, { welt: { item: 'g2', zustand: 'leer' } }],
  ['4:20', O.bestellen, { traegt: 'tasse', abstellen: null, sag: 'Gute Nacht, Ole. Zwei Füchse heute.', taetigkeit: 'Bringt seine Tasse nach unten' }],
  ['4:55', O.gasse, { weg: true, taetigkeit: 'Schläft' }],
]);

// ------------------------------------------------------------------ Mokka, die Katze
export const mokka = {
  id: 'mokka', name: 'Mokka', art: 'katze', aussehen: { farbe: 'grau' },
  profil: {
    typ: 'Cafékatze', alter: '9 Jahre',
    charakter: ['schläft vor dem Kamin', 'liegt im Sonnenfleck, wo immer er gerade ist', 'weiß, wo die Butter ist', 'schläft nachts oben im blauen Sessel'],
    aussehen: 'Grau getigert, ein weißes Kinn, sehr rund.',
    taetigkeiten: ['schläft auf dem Teppich am Kamin', 'wandert mit dem Sonnenfleck', 'bettelt mittags bei Mateo', 'lässt sich von Juna streicheln'],
    lore: 'Mokka kam 2033 als Fundkatze aus dem Hinterhof und ist geblieben, weil das Café nie zumacht. Sie ist die einzige Bewohnerin des Hauses, die keine Hausregel kennt und für die trotzdem alle gelten. Auf dem Teppich am Kamin hat sie ein Brandloch zu ihrem Platz erklärt. Mateo füttert sie offiziell nie.',
    gedanken: [g('5:30', '8:30', 'Warm. Ole hat Holz nachgelegt. Ole ist gut.'), g('8:30', '12:30', 'Sonne. Der Fleck wandert. Ich wandere mit.'), g('12:30', '13:30', 'Butter. Ich rieche Butter.'), g('13:30', '19:00', 'Das kleine Mädchen. Es redet viel. Es krault gut.'), g('19:00', '5:30', 'Oben. Blauer Sessel. Mein Sessel.')],
  },
  tempo: 1.2,
  start: { pos: [2, 10], blick: 'SW', tu: 'schlafen', taetigkeit: 'Schläft vor dem Kamin' },
};
mokka.tagesablauf = plan(mokka, [
  ['8:40', steh({ pos: [4, 11], blick: 'SO' }, 'liegen'), { taetigkeit: 'Liegt im Sonnenfleck' }],
  ['10:30', null, { tu: 'putzen', dauer: 4 }],
  ['10:36', null, { tu: 'liegen' }],
  ['11:40', steh({ pos: [5, 12], blick: 'SO' }, 'liegen'), { taetigkeit: 'Wandert mit dem Sonnenfleck' }],
  ['12:45', steh({ pos: [3, 7], blick: [2, 6] }, 'sitzen'), { taetigkeit: 'Bettelt in der Küche um Butter' }],
  ['13:30', steh({ pos: [2, 10], blick: 'SW' }, 'liegen'), { taetigkeit: 'Liegt vor dem Kamin' }],
  ['14:00', null, { tu: 'schlafen', taetigkeit: 'Schläft vor dem Kamin' }],
  ['19:05', null, { tu: 'putzen', dauer: 4 }],
  ['19:40', sitzOrt(O.sesselOben, 'schlafen', 'Schläft oben im blauen Sessel'), {}],
  ['4:50', steh({ pos: [2, 10], blick: 'SW' }, 'schlafen'), { taetigkeit: 'Schläft vor dem Kamin' }],
]);

export const FIGUREN = [rike, mateo, jola, ole, tamara, wendt, ada, valentin, emil, yara, lotte, juna, kai, noor, bertram, mokka];
