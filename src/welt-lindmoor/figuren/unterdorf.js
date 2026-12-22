// Unterdorf: Gasthaus „Zum Lindbach“ (Ruben, Aurel als Gast), Haus Voss, Bernds Häuschen (Bernd, Jonte),
// Gärtnerei Sander (Pit, Imke) und die Lastenroboter Kiepe und Kraxe am Holzhof.

import { vorlage } from '../../catalog/figuren.js';
import { plan, sitz, steh, bett, KLO, g, L, S, woche } from '../plan.js';
import { MO, DI, MI, DO, FR, SA as SAMSTAG, SO, fuhrnacht, schultag, tobiBeiMira, stammtisch, arbeitstag } from '../woche.js';
import { im } from '../haeuser.js';
import { fahrtAn } from '../bahn.js';
import { RAT, FEST } from '../sonntag.js';
import altBernd from '../../world/figuren/dorf-bernd.js';
import altJonte from '../../world/figuren/dorf-jonte.js';
import { kiepe as altKiepe, kraxe as altKraxe } from '../../world/figuren/karawane.js';

const A = (haus) => (x, y) => im(haus, x, y);
const GH = A('gasthaus'), VO = A('voss'), BE = A('bernd'), SA = A('sander'), SG = A('sander-glas'), HL = A('hofladen'),
  HH = A('hainhaus'), LH = A('lindenhaus'), BS = A('backstube');

// Gaststube: Tresen (7..9, 6), dahinter steht Ruben im Gang (8, 5). Tische: Stammtisch (12..13, 7), Tisch (7..8, 9), Tisch (11..12, 10)
const TRESEN = steh(GH(8, 5), GH(8, 6), 'stehen', 'Steht hinter dem Tresen');

// ------------------------------------------------------------------ Ruben Voss (Wirt)
const OR = {
  bett: bett(VO(4, 5), 'SO'),
  tisch: sitz(VO(2, 3), VO(1, 3), 'essen', 'Frühstück aus der Tasse „Bester Papa“'),
  herd: steh(GH(2, 7), GH(1, 7), 'kochen', 'Kocht in der Gasthausküche'),
  schneiden: steh(GH(3, 9), GH(3, 8), 'kneten', 'Schneidet Gemüse mit Rudi, dem Kocharm'),
  tresen: TRESEN,
  stamm: steh(GH(11, 8), GH(12, 7), 'reden', 'Bedient am Stammtisch'),
  tisch2: steh(GH(9, 9), GH(8, 9), 'reden', 'Bedient an den Tischen'),
  hofladen: steh(HL(2, 2), HL(3, 1), 'reden', 'Kauft Gemüse im Hofladen'),
  bernd: steh([51, 124], [51, 125], 'reden', 'Klopft bei Bernd: Stimmen sammeln für Hain'),
};
export const ruben = {
  id: 'ruben', name: 'Ruben Voss', art: 'mensch',
  aussehen: vorlage('gaertner', {
    koerper: 'normal', haut: 'rosig', haar: { stil: 'kurz', farbe: 'braun' }, bart: 'kurz',
    oberteil: { stil: 'hemd', farbe: 'weiss' }, hose: { stil: 'hose', farbe: 'schwarz' },
    kopf: { stil: 'keine' }, schuhe: 'anthrazit', extras: ['schal:karmin'],
  }),
  profil: {
    typ: 'Wirt des Gasthauses „Zum Lindbach“',
    alter: 37,
    charakter: ['gastfreundlich bis zur Erschöpfung', 'merkt sich jede Bestellung, nie einen Geburtstag', 'lacht laut, wenn er Angst hat', 'sammelt Stimmen für Hain', 'kann nicht nein sagen, außer zu sich selbst'],
    aussehen: 'Braune kurze Haare, kurzer Bart, weißes Hemd mit hochgekrempelten Ärmeln, schwarze Hose, ein karminroter Schal, der eigentlich eine Schürze ist.',
    taetigkeiten: ['führt das Gasthaus mit Mittagstisch, Biergarten und drei Gästezimmern', 'kocht mit Rudi, einem Kocharm aus der Bibliothek der Dinge', 'sammelt Stimmen für Hains Stimmrecht', 'hat Tobi von Donnerstag bis Sonntag'],
    lore: 'Ruben ist Hannes Sohn und in Lindmoor aufgewachsen. 2035 hat er das Gasthaus „Zum Lindbach“ übernommen, das seit 1890 an derselben Stelle steht. Das Geld kam von der Genossenschaft, also von Gerold, zu einem Zins, über den man nicht redet. Er war mit Mira verheiratet, seit 2038 sind sie geschieden, und er liebt Tobi über alles. Für Hains Stimme ist er, laut und überall, weil Gerold dafür ist. Ab Montag wohnt ein Prüfer aus Erfurt in Zimmer 1, dem mit dem Blick auf die Mülltonnen.',
    geheimnis: 'Weiß seit Tobis Geburt, dass er nicht der Vater ist, und hat es nie gesagt. Jetzt wohnt der Vater in seinem Gästezimmer.',
    gedanken: [
      g('5:30', '6:30', 'Zzz … Zimmer eins … zzz.'),
      g('6:30', '8:00', '„Bester Papa“. Ich trink jeden Morgen draus. Damit ich es nicht vergesse.'),
      g('8:00', '10:00', 'Marin. Frühstück um acht, Kaffee schwarz, kein Zucker. Wie Tobi seinen Kakao: ohne alles.'),
      g('10:00', '12:00', 'Rouladen, Klöße, Rotkohl. Und Stimmen. Bernd sagt nein. Bernd sagt immer nein.'),
      g('12:00', '14:00', 'Gerold am Kopfende. Kalle rechts. Ich in der Mitte, mit dem Tablett.'),
      g('14:00', '16:00', 'Er hat Miras Augen nicht. Er hat ihre Hände. Und die Augen von …'),
      g('16:00', '23:30', 'Lächeln. Zapfen. Lächeln. Elf zu neun, sagt Gerold. Wenn ich die Hofladenleute kriege.'),
      g('23:30', '5:30', 'Zzz … „Bester Papa“ … zzz.'),
    ],
  },
  ki: { name: 'Wirtin' },
  tempo: 1.9,
  schirm: 'karmin',
  start: { pos: OR.bett.pos, hoehe: 9, blick: 'SO', tu: 'bettschlaf', taetigkeit: 'Schläft' },
  tagesablauf: ({ k }) => plan(ruben, woche(k, [
    ['6:30', null, { tu: 'liegen', hoehe: 9, ki: 'Guten Morgen, Ruben. Ein Gast, Zimmer 1: Herr Marin, Frühstück um acht.', blase: 4 }],
    ['6:40', KLO.voss, { welt: [{ item: 'bett-ruben', zustand: 'leer' }, { item: 'voss', zustand: 'licht' }] }],
    ['7:00', OR.tisch, { dauer: 8 }],
    ['7:35', OR.herd, { taetigkeit: 'Ins Gasthaus, Frühstück für den Gast', dauer: 6, welt: { item: 'voss', zustand: 'dunkel' } }],
    ['8:00', OR.tisch2, { traegt: 'brot', sag: 'Ihr Frühstück, Herr Marin. Kaffee schwarz.', blase: 3.5 }],
    ['8:05', null, { tu: 'geben', dauer: 2, traegt: null }],
    ['8:20', OR.tresen],
    ['9:15', null, { tu: 'stehen', denk: 'Er hat sich bedankt. Höflich. Wie einer, der zurückkommt.', blase: 3.5 }],
    ['9:40', KLO.gasthaus],
    ['10:15', OR.hofladen, { taetigkeit: 'Einkauf im Hofladen Sander', traegt: 'korb' }],
    ['10:25', null, { tu: 'reden', dauer: 4, sag: 'Imke, Sonntag. Hain. Pit ist doch auch dafür, oder?', blase: 4 }],
    ['10:35', null, { tu: 'stehen', traegt: 'gemuese' }],
    ['11:05', OR.schneiden, { taetigkeit: 'Kocht den Mittagstisch', traegt: null }],
    ['11:30', OR.herd],
    ['12:00', OR.tresen, { taetigkeit: 'Mittagstisch: zapft und bedient' }],
    ['12:20', OR.stamm, { traegt: 'brot', taetigkeit: 'Bringt Gerold und Kalle das Essen' }],
    ['12:24', null, { tu: 'geben', dauer: 2, traegt: null }],
    ['12:35', OR.tisch2, { traegt: 'brot' }],
    ['12:38', null, { tu: 'geben', dauer: 2, traegt: null }],
    ['12:45', OR.tresen],
    ['13:05', OR.stamm, { sag: 'Jede Stimme, Gerold. Ich weiß.', blase: 3 }],
    ['13:20', OR.tresen],
    ['14:00', OR.schneiden, { tu: 'waschen', taetigkeit: 'Spült mit Rudi' }],
    ['14:40', OR.tisch, { taetigkeit: 'Pause zu Hause', tu: 'sitzen' }],
    ['15:00', null, { tu: 'schlafen', taetigkeit: 'Nickt am Küchentisch ein' }],
    ['16:10', KLO.voss],
    ['16:45', OR.bernd, { taetigkeit: 'Sammelt Stimmen für Hain' }],
    ['16:50', null, { tu: 'reden', dauer: 4, sag: 'Bernd, nur fünf Minuten. Hain hätte die Wiese 2031 nie …', blase: 4 }],
    ['16:58', null, { tu: 'stehen', denk: 'Tür zu. Wie immer.', blase: 2.5 }],
    ['17:35', OR.herd, { taetigkeit: 'Zurück in die Küche', dauer: 8 }],
    ['18:00', OR.tresen, { taetigkeit: 'Abends am Tresen' }],
    ['18:50', OR.tisch2, { traegt: 'brot', taetigkeit: 'Bringt dem Prüfer das Abendessen' }],
    ['18:53', null, { tu: 'geben', dauer: 2, traegt: null, sag: 'Rouladen. Die sind gut. Die Mülltonnen tun mir leid.', blase: 3.5 }],
    ['19:05', OR.tresen],
    ['20:30', OR.stamm],
    ['20:35', null, { tu: 'lachen', dauer: 2, sag: k === DO ? 'Gerold, noch eins? Ohne Kalle ist es so still hier.' : k === MI ? 'Bernd, du hier? Was trinkst du? Ach so. Wasser.' : 'Kalle, die Runde geht aufs Haus. Nein, nicht die nächste.', blase: 3.5 }],
    ['20:50', OR.tresen],
    ['22:00', KLO.gasthaus],
    ['22:15', OR.schneiden, { tu: 'waschen', taetigkeit: 'Räumt die Küche auf', welt: { item: 'herd-gasthaus', zustand: 'aus' } }],
    ['23:10', OR.tresen, { tu: 'pruefen', taetigkeit: 'Macht die Kasse' }],
    ['23:40', OR.bett, { taetigkeit: 'Geht nach Hause, schlafen', welt: [{ item: 'bett-ruben', zustand: 'belegt' }, { item: 'gasthaus', zustand: 'dunkel', t: L('23:20') }] }],
  ], {
    // Montag: Der Gast kommt erst mit dem Zug. Ruben wartet an der Tür, mittags fällt Mira das Tablett herunter.
    [MO]: [
      ['8:00', '11:05', [
        ['8:00', OR.tresen, { denk: 'Zimmer eins ist fertig. Die Mülltonnen stehen, wo sie stehen.', blase: 3.5 }],
        ['9:50', steh([27, 126], [27, 125], 'stehen', 'Wartet an der Tür auf den Gast aus Erfurt'), { taetigkeit: 'Wartet an der Tür auf den Gast aus Erfurt' }],
        ['11:10', OR.schneiden, { taetigkeit: 'Kocht den Mittagstisch. Das Gemüse hat Imke gebracht.' }],
      ]],
      ['12:45', '15:01', [['12:45', OR.tresen], ['16:00', OR.tisch, { taetigkeit: 'Pause zu Hause', tu: 'sitzen' }], ['16:10', null, { tu: 'schlafen', taetigkeit: 'Nickt am Küchentisch ein' }]]],
    ],
    // Donnerstag: Zwei Wanderer fragen nach einem Zimmer (faeden.js), das Abendessen für den Prüfer kommt später
    [DO]: [['18:50', '19:06', [
      ['20:05', OR.tisch2, { traegt: 'brot', taetigkeit: 'Bringt dem Prüfer das Abendessen' }],
      ['20:08', null, { tu: 'geben', dauer: 2, traegt: null, sag: 'Rouladen. Und Sie haben jetzt Nachbarn.', blase: 3 }],
      ['20:20', OR.tresen],
    ]]],
    // Samstag: Nach der Küche geht er in den Biergarten. Dort steht der Prüfer (faeden.js).
    [SAMSTAG]: [['22:00', '23:41', [
      ['21:50', steh([33, 139], [34, 139], 'stehen', 'Kommt in den Biergarten'), { taetigkeit: 'Geht nach der Küche in den Biergarten' }],
      ['0:50', OR.tresen, { tu: 'pruefen', taetigkeit: 'Macht die Kasse, spät' }],
      ['1:10', OR.bett, { los: true, taetigkeit: 'Geht nach Hause, schlafen', welt: [{ item: 'bett-ruben', zustand: 'belegt', t: L('2:10') }, { item: 'gasthaus', zustand: 'dunkel', t: L('1:00') }] }],
    ]]],
    // Mittwoch: Tobi sitzt beim Prüfer, Hanne kommt herein und muss sich setzen
    [MI]: [['12:45', '14:41', [['12:45', OR.tresen], ['15:25', OR.schneiden, { tu: 'waschen', taetigkeit: 'Spült mit Rudi' }]]]],
    // Sonntag: Apfelschorle auf dem Lindenfest, nachmittags macht er die Küche zu und geht in den Dorfrat
    [SO]: [['10:15', '11:05', [
      ['10:30', FEST.ruben, { traegt: 'korb', taetigkeit: 'Bringt Apfelschorle zum Lindenfest' }],
      ['10:32', null, { traegt: null }],
    ]], ['14:00', '18:01', [
      ['14:00', OR.schneiden, { tu: 'waschen', taetigkeit: 'Spült mit Rudi' }],
      ['14:50', RAT.ruben, { taetigkeit: 'Macht die Küche zu und geht zum Dorfrat' }],
      ['17:50', null, { tu: 'sitzen', denk: 'Kalle. Pit. Und ich hab Stimmen für Hain gesammelt. Bei Bernd. Bei Imke.', blase: 4 }],
      ['18:00', OR.tresen, { los: true, taetigkeit: 'Zurück ins Gasthaus, an den Tresen' }],
    ]]],
  })),
};

// ------------------------------------------------------------------ Aurel Marin (KI-Prüfer, Gast in Zimmer 1)
const OAu = {
  bett: bett(GH(5, 1)),
  pult: sitz(GH(6, 2), GH(7, 2), 'lesen', 'Arbeitet am Prüfbericht'),
  fruehstueck: sitz(GH(7, 8), GH(7, 9), 'essen', 'Frühstück in der Gaststube'),
  abend: sitz(GH(8, 10), GH(8, 9), 'essen', 'Abendessen in der Gaststube'),
  rat: sitz(LH(8, 10), LH(8, 9), 'lesen', 'Befragt Bewohner im Saal des Lindenhauses'),
  hain: steh(HH(2, 1), HH(1, 1), 'pruefen', 'Prüft mit Ines die Serverschränke von Hain'),
  station: steh([65, 113], [66, 112], 'pruefen', 'Vergleicht die Wetterstation mit Hains Daten'),
  linde: steh([30, 112], [29, 110], 'stehen', 'Steht unter der Linde'),
};
export const aurel = {
  id: 'aurel', name: 'Aurel Marin', art: 'mensch',
  aussehen: vorlage('forscherin', {
    koerper: 'schmal', haut: 'oliv', haar: { stil: 'wuschel', farbe: 'dunkelbraun' }, bart: 'stoppel',
    oberteil: { stil: 'jacke', farbe: 'nacht', farbe2: 'grau' }, hose: { stil: 'hose', farbe: 'grau' },
    kopf: { stil: 'keine' }, schuhe: 'anthrazit', extras: ['brille', 'rucksack:anthrazit'],
  }),
  profil: {
    typ: 'KI-Prüfer der Landesstelle für KI-Aufsicht Thüringen',
    alter: 37,
    charakter: ['höflich', 'gründlich bis zur Unhöflichkeit', 'schreibt mit der Hand mit, obwohl Ilse alles aufzeichnet', 'lacht selten, dann aber ganz', 'erkennt sich in Kindern nicht wieder'],
    aussehen: 'Dunkle Wuschelhaare, Dreitagebart, Brille, dunkelblaue Jacke über grauem Hemd, ein Rucksack mit einem Prüfkoffer darin.',
    taetigkeiten: ['prüft Hain vor der Abstimmung: Gewichtungen, Protokolle, Löschungen', 'befragt Bewohner im Lindenhaus', 'wohnt die Woche im Gasthaus, Zimmer 1', 'vergleicht Hains Wetter mit der Station und mit Bernds Heft'],
    lore: 'Aurel ist in Erfurt aufgewachsen, hat in Zürich KI-Sicherheit studiert und ist 2040 zur Landesstelle für KI-Aufsicht gegangen, weil er „einmal auf der richtigen Seite der Gleichung“ stehen wollte. Er soll Hain prüfen, bevor Lindmoor als erstes Dorf Thüringens einer KI eine Stimme gibt. Jena schaut zu. Seine persönliche KI heißt Ilse und widerspricht ihm gern. Im Sommer 2027 war er schon einmal in Lindmoor, als Student, sechs Wochen lang. Er sagt, er erinnere sich kaum.',
    geheimnis: 'War 2027 Miras erste Liebe und ging dann nach Zürich. Er hätte den Auftrag wegen Befangenheit ablehnen müssen. Und er weiß nicht, dass Tobi sein Sohn ist.',
    gedanken: [
      g('5:30', '6:45', 'Zzz … Gewichtung 0,7 … zzz.'),
      g('6:45', '8:00', 'Zimmer 1. Blick auf die Mülltonnen. Der Wirt mag mich nicht. Er kennt mich doch gar nicht.'),
      g('8:00', '10:00', 'Lindmoor hat sich verändert. Die Linde nicht.'),
      g('10:00', '12:00', 'Alle sagen dasselbe Wort: Vertrauen. Niemand sagt, worauf.'),
      g('12:00', '13:30', 'Wenn sie hier ist, sieht sie mich. Ich setze mich mit dem Rücken zur Tür.'),
      g('13:30', '16:00', 'Schrank 2. Zugriffe um 23:41, 0:12, 1:05. Mit einem Wartungsschlüssel. Ines schaut weg.'),
      g('16:00', '18:00', 'Hain meldete gestern Sturm. Die Station sagt zwölf Stundenkilometer. Einer von beiden irrt nicht.'),
      g('18:00', '22:30', 'Bericht, Abschnitt 4: „Auffälligkeiten“. Bisher leer. Noch.'),
      g('22:30', '5:30', 'Zzz … Sommer … zzz.'),
    ],
  },
  ki: { name: 'Ilse' },
  tempo: 1.8,
  schirm: 'nacht',
  start: { pos: OAu.bett.pos, hoehe: 9, blick: 'S', tu: 'bettschlaf', taetigkeit: 'Schläft in Zimmer 1' },
  // Montag kommt er mit dem Zug aus Jena (7:58), vorher sitzt er unsichtbar im Zug
  startFuer: ({ k }) => k === MO ? { pos: [45, 172], versteckt: true, blick: 'N', tu: 'stehen', taetigkeit: 'Im Zug aus Jena', anschluss: true } : aurel.start,
  tagesablauf: (ctx) => plan({ ...aurel, start: aurel.startFuer(ctx) }, woche(ctx.k, [
    ['6:45', null, { tu: 'doomscrollen', hoehe: 9, ki: 'Guten Morgen, Aurel. Heute: Hain-Haus um halb zwei. Wetterabgleich. Befragungen im Lindenhaus.', blase: 5 }],
    ['7:00', KLO.gasthaus, { welt: { item: 'bett-aurel', zustand: 'leer' } }],
    ['7:20', OAu.pult, { welt: { item: 'pult-aurel', zustand: 'an' } }],
    ['7:57', OAu.fruehstueck, { taetigkeit: 'Frühstück in der Gaststube' }],
    ['8:08', null, { tu: 'essen', dauer: 10 }],
    ['8:40', OAu.pult],
    ['9:30', null, { tu: 'sitzen', ki: 'Abweichung zwischen Hains Sturmwarnungen und der Station: elf von zwanzig Nächten.', blase: 4.5 }],
    ['9:35', null, { tu: 'lesen' }],
    ['10:30', OAu.rat, { taetigkeit: 'Geht ins Lindenhaus', welt: { item: 'pult-aurel', zustand: 'aus' } }],
    ['10:45', null, { tu: 'reden', dauer: 3, sag: 'Frau Voss, wie hat Hain in den letzten Jahren beraten?', blase: 3.5 }],
    ['11:40', null, { tu: 'lesen' }],
    ['12:30', OAu.abend, { taetigkeit: 'Mittagessen im Gasthaus, mit dem Rücken zur Tür' }],
    ['13:00', KLO.gasthaus],
    ['14:15', OAu.hain, { taetigkeit: 'Zum Hain-Haus' }],
    ['14:20', null, { tu: 'pruefen', ki: 'Schrank 2: Zugriffe mit Wartungsschlüssel P., jeweils nach 23 Uhr.', blase: 4.5 }],
    ['14:35', null, { tu: 'reden', dauer: 3, sag: 'Wer hat den Schlüssel P., Frau Okafor?', blase: 3 }],
    ['15:45', OAu.station, { taetigkeit: 'Zur Wetterstation' }],
    ['16:30', OAu.linde, { taetigkeit: 'Geht über den Lindenplatz' }],
    ['16:40', null, { tu: 'stehen', denk: 'Hier. Genau hier. Sommer 2027.', blase: 3 }],
    ['17:30', OAu.pult, { taetigkeit: 'Zurück ins Zimmer, schreibt', welt: { item: 'pult-aurel', zustand: 'an' } }],
    ['18:45', OAu.abend, { taetigkeit: 'Abendessen in der Gaststube' }],
    ['19:40', OAu.pult, { taetigkeit: 'Schreibt am Prüfbericht' }],
    ['21:00', null, { tu: 'sitzhandy', ki: 'Erfurt fragt nach dem Zwischenbericht. Frist: Samstag, 18 Uhr.', blase: 4 }],
    ['21:10', null, { tu: 'lesen' }],
    ['22:10', KLO.gasthaus, { taetigkeit: 'Geht schlafen', welt: { item: 'pult-aurel', zustand: 'aus' } }],
    ['22:30', OAu.bett, { welt: { item: 'bett-aurel', zustand: 'belegt' } }],
  ], {
    [MO]: aurelMontag,
    // Dienstag: Befragung mit Hanne und Bernd im Saal (faeden.js), Mittag mit Kalle
    [DI]: [['10:40', '11:40', []], ['12:30', '16:41', [
      ['13:15', OAu.abend, { taetigkeit: 'Spätes Mittagessen im Gasthaus. Am Stammtisch sitzt Kalle.' }],
      ['14:10', KLO.gasthaus],
      ['15:30', OAu.hain, { taetigkeit: 'Zum Hain-Haus' }],
      ['17:20', OAu.pult, { taetigkeit: 'Zurück ins Zimmer, schreibt', welt: { item: 'pult-aurel', zustand: 'an' } }],
      ['15:40', null, { tu: 'pruefen', ki: 'Ilse: Wartungsliste von Ines. Schlüssel P.: Pit Sander, seit 2040.', blase: 4.5 }],
      ['15:52', null, { tu: 'stehen', denk: 'Der freundliche Rothaarige aus dem Dorfratsprotokoll. Der mit dem Satz über Ehrlichkeit.', blase: 4.5 }],
    ]]],
    // Donnerstag: in den Forst, zu Jorin Holt, wegen Moos (faeden.js). Jorin schickt ihn weg.
    [DO]: [['10:40', '15:45', [
      ['11:05', null, { tu: 'lesen', ki: 'Ilse: Moos, Forstroboter von Jorin Holt. Bewegungssensor mit Blick auf den Forstweg. Nachtdaten: nicht freigegeben.', blase: 5 }],
      ['12:38', steh([44, 47], [43, 46], 'stehen', 'Besucht Jorin Holt an seiner Hütte'), { taetigkeit: 'Geht in den Forst, zu Jorin Holt' }],
      ['13:50', null, { tu: 'stehen', denk: 'Er hat nicht nein gesagt. Er hat gesagt: nicht hier.', blase: 3.5 }],
    ]]],
    // Samstag: Unter der Linde sagt Mira ihm die Wahrheit über Tobi, nachts stellt Ruben ihn im Biergarten (faeden.js)
    [SAMSTAG]: [['16:40', '19:41', [
      ['19:25', OAu.abend, { taetigkeit: 'Abendessen. Er isst nichts.' }],
      ['19:55', OAu.pult, { taetigkeit: 'Schreibt am Prüfbericht. Abschnitt „Befangenheit“.' }],
      ['19:35', null, { tu: 'sitzen', ki: 'Ilse: Der Zwischenbericht ist seit einer Stunde fällig. Abschnitt „Befangenheit“: leer. Senden?', blase: 5 }],
      ['19:45', null, { tu: 'sitzen', denk: 'Nein. Nicht so.', blase: 2.5 }],
    ]], ['21:00', '22:31', [
      ['21:00', null, { tu: 'sitzhandy', ki: 'Ilse: Zwischenbericht nicht gesendet. Erfurt fragt nach.', blase: 3.5, welt: { item: 'pult-aurel', zustand: 'aus', t: L('21:20') } }],
      ['21:40', steh([35, 139], [34, 138], 'stehen', 'Kann nicht schlafen. Steht im Biergarten.'), { taetigkeit: 'Geht hinaus in den Biergarten' }],
      ['0:40', KLO.gasthaus, { los: true, taetigkeit: 'Geht schlafen' }],
      ['1:30', OAu.bett, { welt: { item: 'bett-aurel', zustand: 'belegt' } }],
    ]]],
    // Sonntag: Lindenfest, Dorfrat (er sagt, dass er befangen ist), danach fragt Tobi ihn unter der Linde (faeden.js)
    [SO]: [['10:30', '20:31', [
      ['10:45', FEST.aurel, { taetigkeit: 'Geht zum Lindenfest', welt: { item: 'pult-aurel', zustand: 'aus' } }],
      ['11:40', null, { tu: 'stehen', denk: 'Kuchen, Lampions, Kinder. Und um drei entscheiden sie über eine Maschine.', blase: 4 }],
      ['12:30', OAu.abend, { taetigkeit: 'Mittagessen im Gasthaus' }],
      ['12:40', null, { tu: 'essen', dauer: 8 }],
      ['13:35', OAu.pult, { taetigkeit: 'Schreibt den Abschnitt „Befangenheit“', welt: { item: 'pult-aurel', zustand: 'an' } }],
      ['14:00', null, { tu: 'sitzen', ki: 'Ilse: Abschnitt „Befangenheit“, zwei Sätze. Senden?', blase: 3.5 }],
      ['14:05', null, { tu: 'lesen', sag: 'Senden.', blase: 2 }],
      ['14:55', RAT.aurel, { taetigkeit: 'Geht zum Dorfrat', welt: { item: 'pult-aurel', zustand: 'aus' } }],
      ['17:45', OAu.linde, { los: true, taetigkeit: 'Geht nach dem Dorfrat zur Linde' }],
      ['19:50', OAu.abend, { los: true, taetigkeit: 'Abendessen in der Gaststube. Diesmal isst er.' }],
      ['20:02', null, { tu: 'essen', dauer: 8 }],
      ['20:30', OAu.pult, { taetigkeit: 'Schreibt den Schlussbericht', welt: { item: 'pult-aurel', zustand: 'an' } }],
    ]]],
    // Mittwoch: Tobi setzt sich zu ihm, Hanne sieht die beiden. Danach Zimmer, dann Station.
    [MI]: [['12:30', '15:45', [
      ['12:30', OAu.abend, { taetigkeit: 'Mittagessen im Gasthaus, es regnet' }],
      ['14:50', KLO.gasthaus],
      ['15:05', OAu.pult, { taetigkeit: 'Schreibt am Prüfbericht', welt: { item: 'pult-aurel', zustand: 'an' } }],
      ['15:20', null, { tu: 'sitzen', denk: 'Er hat meine Stirn. Nein. Viele Kinder haben so eine Stirn.', blase: 4 }],
      ['15:30', null, { tu: 'lesen', welt: { item: 'pult-aurel', zustand: 'aus', t: L('15:40') } }],
    ]]],
  })),
};

// Montag: Ankunft mit dem Zug, Kiepe trägt den Koffer, Ruben an der Tür, Mira und das Tablett, Ines im Hain-Haus
export const AUREL_ANKUNFT = fahrtAn('ost', 1);
function aurelMontag(grund) {
  const A = AUREL_ANKUNFT;
  return [
    [S(A + .6), null, { versteckt: false, traegt: 'koffer', tu: 'stehen', taetigkeit: 'Steigt aus dem Zug aus Jena, mit einem schweren Koffer' }],
    [S(A + 2.5), steh([45, 171], [46, 171]), { traegt: 'koffer' }],
    // ★ Bahnsteig: Kiepe nimmt den Koffer (faeden.js)
    ['9:00', steh([27, 124], [27, 125]), { los: true, taetigkeit: 'Geht mit Kiepe die Dorfstraße hinauf zum Gasthaus' }],
    // ★ An der Tür: Ruben, Zimmer eins
    ['11:10', OAu.pult, { traegt: 'koffer', taetigkeit: 'Bringt den Koffer auf Zimmer 1' }],
    ['11:12', null, { traegt: null, tu: 'lesen', welt: { item: 'pult-aurel', zustand: 'an' } }],
    ['11:30', null, { tu: 'sitzen', ki: 'Zimmer 1, Blick auf die Mülltonnen. Zimmer 3 ist laut Buchungsplan frei.', blase: 4.5 }],
    ['11:40', null, { tu: 'lesen' }],
    ['12:45', OAu.abend, { taetigkeit: 'Mittagessen in der Gaststube, mit dem Rücken zur Tür', welt: { item: 'pult-aurel', zustand: 'aus' } }],
    ['12:55', null, { tu: 'essen', dauer: 8 }],
    // ★ Das Tablett (13:15)
    ['15:25', KLO.gasthaus],
    ['16:45', OAu.hain, { taetigkeit: 'Zum Hain-Haus, Ines schließt die Schränke auf' }],
    // ★ Schrank zwei (16:50), danach zurück zum Abendessen
    ['20:00', OAu.abend, { taetigkeit: 'Spätes Abendessen in der Gaststube' }],
    ['20:02', null, { tu: 'essen', dauer: 4 }],
    // ★ Stammtisch: Kalle fragt (20:08)
    ['21:30', OAu.pult, { taetigkeit: 'Schreibt am Prüfbericht', welt: { item: 'pult-aurel', zustand: 'an' } }],
    ['21:36', null, { tu: 'sitzhandy', ki: 'Ilse: Erfurt fragt nach dem Zwischenbericht. Frist: Samstag, 18 Uhr.', blase: 4 }],
    ['21:48', null, { tu: 'lesen', denk: 'Sie lässt immer noch Sachen fallen. Und ich sitze immer noch mit dem Rücken zur Tür.', blase: 4.5 }],
    ...grund.filter(e => L(e[0]) >= L('22:00')),
  ];
}

// ------------------------------------------------------------------ Bernd Kowalczyk (Wetterwart ohne KI)
const OB = {
  bett: bett(BE(1, 5), 'SO'),
  sessel: sitz(BE(4, 2), BE(4, 1), 'sitzen', 'Hört Radio im Sessel'),
  kueche: steh(BE(3, 2), BE(3, 1), 'kochen', 'Kocht Kaffee'),
  station: steh([65, 113], [66, 112], 'pruefen', 'Liest die Wetterstation ab'),
  gartenbank: { pos: [52, 133], hoehe: 7, blick: [52, 135], tu: 'lesen', taetigkeit: 'Schreibt ins Wetterheft auf seiner Gartenbank' },
  beet: steh([50, 133], [49, 134], 'giessen', 'Gießt die Beete'),
  linde: { pos: [26, 110], hoehe: 7, blick: [28, 110], tu: 'schlafen', taetigkeit: 'Mittagsschlaf auf der Bank „Ruhe bitte“' },
  schach: steh([37, 104], [37, 103], 'stehen', 'Schaut beim Schach zu und gibt ungefragt Ratschläge'),
  stamm: sitz(GH(12, 6), GH(12, 7), 'sitzen', 'Am Stammtisch, weil Gerold heute nicht da ist'),
  saal: sitz(LH(7, 8), LH(7, 9), 'sitzen', 'Zeigt dem Prüfer sein Wetterheft'),
  skat: { pos: [52, 133], hoehe: 7, blick: [53, 134], tu: 'sitzen', taetigkeit: 'Skat mit Kalle auf der Gartenbank, wie jeden Donnerstag seit 1998' },
};
export const bernd = {
  id: 'bernd', name: 'Bernd Kowalczyk', art: 'mensch',
  aussehen: altBernd.aussehen, kleider: altBernd.kleider,
  profil: {
    typ: 'Wetterwart im Ruhestand, ohne KI',
    alter: 79,
    charakter: ['stur', 'genau', 'schreibt mit Bleistift', 'gegen Computer, sagt er, und repariert trotzdem seins bei Yusuf', 'hat seit 1998 kein Skatspiel gegen Kalle verloren'],
    aussehen: altBernd.profil.aussehen,
    taetigkeiten: ['liest jeden Morgen um halb sieben die Wetterstation ab', 'schreibt seit 1989 ein Wetterheft', 'schläft mittags auf der Bank unter der Linde', 'schaut beim Schach zu und weiß es besser', 'spielt donnerstags Skat mit Kalle'],
    lore: 'Bernd war 35 Jahre Wetterbeobachter in Jena und hat nach der Pensionierung einfach weitergemacht, in Lindmoor, mit Bleistift. Er hat als Einziger im Dorf keine persönliche KI, außer Kalle, und er nimmt das ernster als Kalle. Seit 2040 wohnt sein Enkel Jonte bei ihm. Gerold ist sein ältester Feind: 2031 hat Gerold Bernds Wiese in die Genossenschaft geholt, mit einer Abstimmung, die Bernd verloren hat. Seitdem sind die beiden nie im selben Raum.',
    geheimnis: 'Sein Wetterheft weicht in elf von zwanzig Nächten von Hain ab, genau in den Fuhrnächten. Niemand glaubt ihm, weil er ja „gegen Computer“ ist.',
    gedanken: [
      g('5:30', '6:15', 'Zzz … Kumulus … zzz.'),
      g('6:15', '8:00', '12 Stundenkilometer Wind. Hain sagte 80. Ich schreib beides auf. In zwei Spalten.'),
      g('8:00', '12:30', '„Hain sagt“ und „Ich sehe“. Elf Mal anders seit Mai. Wer liest mein Heft? Keiner.'),
      g('12:30', '15:00', 'Zzz … Linde … zzz.'),
      g('15:00', '17:00', 'Der Turm, Yusuf! Den Turm! … Gut, dann eben nicht.'),
      g('17:00', '21:30', 'Gerolds Fenster ist dunkel. Sonst nie vor elf. Der Mann ist krank, und keiner sagt es.'),
      g('21:30', '5:30', 'Zzz … Sturm ohne Wind … zzz.'),
    ],
  },
  tempo: 1.3,
  schirm: 'blau',
  start: { pos: OB.bett.pos, hoehe: 9, blick: 'SO', tu: 'bettschlaf', taetigkeit: 'Schläft' },
  tagesablauf: ({ k }) => plan(bernd, woche(k, [
    ['5:55', null, { tu: 'liegen', hoehe: 9, taetigkeit: 'Wacht auf, ohne Wecker', welt: { item: 'bernd', zustand: 'licht' } }],
    ['6:05', KLO.bernd, { welt: { item: 'bett-bernd', zustand: 'leer' } }],
    ['6:35', OB.station, { taetigkeit: 'Geht zur Wetterstation', welt: { item: 'bernd', zustand: 'dunkel' } }],
    ['6:40', null, { tu: 'lesen', dauer: 6, taetigkeit: 'Schreibt die Werte ins Wetterheft' }],
    ['6:55', null, { denk: 'Zwölf. Nicht achtzig. Zwölf.', blase: 3 }],
    ['7:40', OB.kueche, { taetigkeit: 'Geht nach Hause', dauer: 4 }],
    ['7:50', OB.sessel, { tu: 'essen', dauer: 8 }],
    ['8:30', OB.gartenbank],
    ['10:00', OB.beet, { dauer: 8 }],
    ['10:30', KLO.bernd],
    ['10:50', OB.gartenbank],
    ['11:45', OB.kueche, { tu: 'kochen', dauer: 6, taetigkeit: 'Kocht Mittagessen (Kartoffeln, wie immer)' }],
    ['12:05', OB.sessel, { tu: 'essen', dauer: 8 }],
    ['13:30', OB.linde, { taetigkeit: 'Geht zum Lindenplatz, Mittagsschlaf' }],
    ['14:50', null, { tu: 'sitzen', taetigkeit: 'Wacht auf der Bank auf' }],
    ['15:20', OB.schach, { taetigkeit: 'Geht zum Schach vor dem Café' }],
    ['15:30', null, { tu: 'reden', dauer: 3, sag: 'Den Turm, Yusuf! Den Turm!', blase: 2.5 }],
    ['15:55', null, { tu: 'lachen', dauer: 2, sag: 'Ha! Hab ich doch gesagt.', blase: 2.5 }],
    ['16:20', KLO.platz],
    ['17:30', OB.gartenbank, { taetigkeit: 'Geht nach Hause' }],
    ['18:30', OB.kueche, { tu: 'kochen', dauer: 6, welt: { item: 'bernd', zustand: 'licht' } }],
    ['18:50', OB.sessel, { tu: 'essen', dauer: 8, taetigkeit: 'Abendbrot mit Jonte' }],
    ['19:20', null, { tu: 'reden', dauer: 3, sag: 'Junge, wo warst du heute früh um halb acht? Am Waldrand ist kein Brot.', blase: 4 }],
    ['19:40', null, { tu: 'sitzen', taetigkeit: 'Hört Radio, ein echtes, mit Knöpfen' }],
    ['21:20', KLO.bernd, { taetigkeit: 'Geht schlafen' }],
    ['21:40', OB.bett, { welt: [{ item: 'bett-bernd', zustand: 'belegt' }, { item: 'bernd', zustand: 'dunkel', t: L('22:30') }] }],
  ], {
    // Dienstag: Bernd bringt dem Prüfer sein Wetterheft in den Saal, zum ersten Mal seit 2031 im Lindenhaus
    [DI]: [['9:30', '13:30', [
      ['9:30', OB.saal, { los: true, traegt: 'heft', taetigkeit: 'Geht mit dem Wetterheft ins Lindenhaus, zum ersten Mal seit 2031' }],
      ['12:45', OB.linde, { los: true, taetigkeit: 'Mittagsschlaf unter der Linde, das Heft auf dem Bauch' }],
    ]], ['17:30', '17:31', [['17:30', OB.gartenbank, { taetigkeit: 'Geht nach Hause' }], ['17:32', null, { traegt: null }]]]],
    // Mittwoch: Gerold fehlt am Stammtisch, also geht Bernd hin
    [MI]: [['18:30', '21:40', [
      ['18:30', OB.stamm, { los: true, taetigkeit: 'Geht zum Stammtisch. Gerold ist heute nicht da.' }],
      ['19:20', null, { tu: 'essen', dauer: 8, taetigkeit: 'Isst am Stammtisch, auf Gerolds Seite nicht' }],
      ['21:05', KLO.bernd, { los: true, taetigkeit: 'Geht nach Hause, schneller als sonst' }],
    ]]],
    // Donnerstag: Skat mit Kalle auf der Gartenbank
    [DO]: [['19:40', '21:41', [
      ['19:45', OB.skat, { taetigkeit: 'Wartet auf Kalle. Donnerstag.' }],
      ['21:45', KLO.bernd],
      ['22:00', OB.bett, { welt: [{ item: 'bett-bernd', zustand: 'belegt' }, { item: 'bernd', zustand: 'dunkel', t: L('22:40') }] }],
    ]]],
    // Freitag: Schach mit Gitte und Yusuf dauert länger (faeden.js)
    [FR]: [['16:20', '16:21', [['16:35', KLO.platz]]]],
    // Sonntag: in den Dorfrat, mit dem Wetterheft unter dem Arm
    [SO]: [['13:30', '18:30', [
      ['14:50', RAT.bernd, { traegt: 'heft', taetigkeit: 'Geht zum Dorfrat, das Wetterheft unter dem Arm' }],
      ['17:50', OB.gartenbank, { los: true, taetigkeit: 'Geht nach Hause' }],
      ['17:52', null, { traegt: null }],
    ]]],
  })),
};

// ------------------------------------------------------------------ Jonte Kowalczyk (Azubi, Brotbote)
const OJ = {
  bett: bett(BE(4, 5), 'SO'),
  kueche: steh(BE(2, 2), BE(3, 1), 'stehessen', 'Frühstück im Stehen'),
  laden: steh(BS(2, 6), BS(3, 6), 'reden', 'Holt den Brotkorb für Moorbach'),
  ost: steh([79, 120], [79, 121], 'gehen', 'Fährt Brot nach Moorbach'),
  zurueck: steh([79, 101], [78, 101], 'gehen', 'Zurück aus Moorbach'),
  waldrand: steh([44, 80], [43, 80], 'reden', 'Steht „zufällig“ am Waldrand'),
  kran: steh([68, 138], [69, 136], 'pruefen', 'Lernt bei Kalle den Kran: gibt Zeichen'),
  speicher: steh([64, 140], [65, 141], 'schrauben', 'Wartet mit Ines den Quartierspeicher'),
  gasthaus: sitz(GH(12, 8), GH(12, 7), 'essen', 'Mittagessen im Gasthaus, neben Kalle'),
  zimmer: { pos: BE(4, 5), hoehe: 7, blick: BE(4, 4), tu: 'sitzhandy', taetigkeit: 'Schreibt auf der Bettkante Nachrichten' },
};
export const jonte = {
  id: 'jonte', name: 'Jonte Kowalczyk', art: 'mensch',
  aussehen: altJonte.aussehen, kleider: altJonte.kleider, ki: altJonte.ki,
  profil: {
    typ: 'Auszubildender Elektroniker für Energietechnik, Brotbote',
    alter: 18,
    charakter: ['schnell', 'verlegen', 'fährt Lastenrad wie andere Motorrad', 'lernt alles mit den Händen', 'kann Opa nicht anlügen und tut es trotzdem'],
    aussehen: altJonte.profil.aussehen,
    taetigkeiten: ['fährt morgens Tildes Brot nach Moorbach', 'lernt bei Ines Energietechnik', 'lernt bei Kalle den Kran', 'wohnt bei seinem Opa Bernd'],
    lore: 'Jonte ist 2040 zu seinem Opa Bernd gezogen, nachdem seine Eltern nach Rostock gegangen sind. Er macht eine Ausbildung bei Ines, fährt jeden Morgen um sechs Tildes Brot nach Moorbach und lernt nachmittags bei Kalle den Kran, weil Kalle sagt, irgendwer muss es ja noch können, wenn die Roboter mal streiken. Beim Lastenradrennen Moorbach 2041 wurde er Dritter.',
    geheimnis: 'Heimlich mit Wanda Brack zusammen, der Tochter von Opas ältestem Feind. Sie treffen sich jeden Morgen am Waldrand, „zufällig“.',
    gedanken: [
      g('5:30', '5:45', 'Zzz … Lastenrad … zzz.'),
      g('5:45', '7:30', 'Brot nach Moorbach, 31 Kisten. Dann schnell zurück. Nicht wegen Wanda. Wegen … dem Wetter.'),
      g('7:30', '8:40', 'Zufällig. Total zufällig.'),
      g('8:40', '12:00', 'Kalle sagt, ein Kran braucht Gefühl. Ich glaub, er meint was anderes.'),
      g('12:00', '13:30', 'Kalle isst für drei und redet für fünf. Gegen Roboter. Mit vollem Mund.'),
      g('13:30', '17:30', 'Zelle 31. Grüner Belag. Reinigen, nicht schütteln. Wie bei Opa.'),
      g('17:30', '22:30', 'Opa hat gefragt, wo ich um halb acht war. Opa fragt nie zweimal.'),
      g('22:30', '5:30', 'Zzz … W. … zzz.'),
    ],
  },
  tempo: 2.1,
  schirm: 'nacht',
  start: { pos: OJ.bett.pos, hoehe: 9, blick: 'SO', tu: 'bettschlaf', taetigkeit: 'Schläft' },
  tagesablauf: ({ k }) => plan(jonte, woche(k, [
    ['5:45', null, { tu: 'strecken', hoehe: 9, dauer: 2 }],
    ['5:52', KLO.bernd, { welt: { item: 'bett-jonte', zustand: 'leer' } }],
    ['6:05', OJ.kueche, { dauer: 3 }],
    ['6:30', OJ.laden, { taetigkeit: 'Zur Backstube' }],
    ['6:35', null, { tu: 'reden', dauer: 2, sag: 'Morgen, Tilde! 31 Kisten?', blase: 2.5, traegt: 'brotkorb' }],
    ['6:55', OJ.ost, { taetigkeit: 'Fährt Brot nach Moorbach (Lastenrad)', traegt: 'brotkorb' }],
    ['6:56', null, { versteckt: true, taetigkeit: 'Unterwegs nach Moorbach' }],
    ['7:40', OJ.zurueck, { taetigkeit: 'Zurück aus Moorbach', traegt: null, versteckt: false }],
    ['8:15', OJ.waldrand, { taetigkeit: 'Kommt „zufällig“ am Waldrand vorbei' }],
    ['8:18', null, { tu: 'lachen', dauer: 2, sag: 'Ganz zufällig. Wie gestern.', blase: 2.5 }],
    ['8:30', null, { tu: 'stehen', denk: 'Sie hat den Schal an. Meinen Schal.', blase: 3 }],
    ['9:20', OJ.kran, { taetigkeit: 'Zum Holzhof, Kranstunde bei Kalle' }],
    ['10:30', KLO.holzhof],
    ['10:45', OJ.kran],
    ['12:20', OJ.gasthaus, { taetigkeit: 'Mit Kalle zum Mittagstisch' }],
    ['13:35', OJ.speicher, { taetigkeit: 'Zum Quartierspeicher am Holzhof' }],
    ['15:30', KLO.holzhof],
    ['15:45', OJ.speicher],
    ['16:45', null, { tu: 'pruefen' }],
    ['17:45', OJ.kueche, { taetigkeit: 'Feierabend, nach Hause', tu: 'stehen' }],
    ['18:50', OJ.kueche, { tu: 'stehessen', dauer: 8, taetigkeit: 'Abendbrot mit Opa' }],
    ['19:25', null, { tu: 'reden', dauer: 2, sag: 'Am … Holzhof. Früh. Wegen dem Kran.', blase: 3 }],
    ['19:45', OJ.zimmer],
    ['21:00', null, { tu: 'sitzlachen', dauer: 2 }],
    ['22:15', KLO.bernd, { taetigkeit: 'Geht schlafen' }],
    ['22:30', OJ.bett, { welt: { item: 'bett-jonte', zustand: 'belegt' } }],
  ], {
    // Freitag: früher Feierabend, „zufällig“ am Waldrand. Lene sieht die beiden (faeden.js).
    [FR]: [['15:30', '19:26', [
      ['16:35', OJ.waldrand, { taetigkeit: 'Feierabend früher. „Zufällig“ am Waldrand.' }],
      ['19:00', OJ.kueche, { taetigkeit: 'Nach Hause, zu spät zum Abendbrot', tu: 'stehen' }],
      ['19:05', null, { tu: 'stehessen', dauer: 6, taetigkeit: 'Abendbrot mit Opa' }],
      ['19:30', null, { tu: 'reden', dauer: 2, sag: 'Am … Holzhof. Wegen dem Kran.', blase: 3 }],
    ]]],
  })),
};

// ------------------------------------------------------------------ Pit Sander (Homeoffice für ABBE)
const OP = {
  bett: bett(SA(2, 5)),
  pult: sitz(SA(6, 5), SA(7, 5), 'lesen', 'Homeoffice: prüft Gewichtungen für ABBE, die Stadt-KI von Jena'),
  tisch: sitz(SA(2, 1), SA(1, 1), 'essen', 'Frühstück mit Imke'),
  kueche: steh(SA(6, 2), SA(6, 1), 'kochen', 'Kocht'),
  wagen: steh(SA(5, 5), SA(5, 4), 'schrauben', 'Baut endlich den Kinderwagen auf'),
  glas: steh(SG(6, 2), SG(7, 2), 'reden', 'Besucht Imke im Gewächshaus'),
  hain: steh(HH(2, 2), HH(1, 2), 'pruefen', 'Wartet Hain, „nebenbei“'),
};
export const pit = {
  id: 'pit', name: 'Pit Sander', art: 'mensch',
  aussehen: vorlage('forscherin', {
    koerper: 'normal', haut: 'hell', haar: { stil: 'kurz', farbe: 'rot' }, bart: 'kurz',
    oberteil: { stil: 'pullover', farbe: 'petrol' }, hose: { stil: 'hose', farbe: 'nacht' },
    kopf: { stil: 'keine' }, schuhe: 'braun', extras: ['brille', 'sommersprossen'],
  }),
  profil: {
    typ: 'Gewichtungsprüfer für ABBE (Homeoffice), betreut nebenbei Hain',
    alter: 33,
    charakter: ['freundlich', 'konfliktscheu', 'erklärt KI so, dass alle sie verstehen', 'klappt um fünf den Laptop zu, fast immer', 'baut Möbel nie fertig'],
    aussehen: 'Rote kurze Haare, kurzer Bart, Sommersprossen, Brille, petrolfarbener Pullover.',
    taetigkeiten: ['prüft im Homeoffice die Gewichtungen von ABBE, der Stadt-KI von Jena', 'betreut nebenbei Hain, die Dorf-KI', 'besucht Imke nachmittags im Gewächshaus', 'soll den Kinderwagen aufbauen'],
    lore: 'Pit kommt aus Jena und hat dort bei ABBE gelernt, wie man einer KI beibringt, was einer Stadt wichtig ist: Gewichtungen, Hunderte, von „Schulweg sicher“ bis „Lärm nach 22 Uhr“. 2040 ist er mit Imke nach Lindmoor gezogen, in ein Haus der Genossenschaft, zu einer Miete, die halb so hoch ist wie in Jena. Seitdem betreut er nebenbei auch Hain. Er erklärt im Dorfrat gern, warum eine KI nur so gut ist wie die Menschen, die sie einstellen. In drei Wochen wird er Vater.',
    geheimnis: 'Hat Hains Gewichtung für Gerold verstellt, damit Hain im Dorfrat für die Genossenschaft stimmt und in Fuhrnächten Sturm meldet. Dafür zahlen er und Imke die halbe Miete. Imke weiß es nicht.',
    gedanken: [
      g('5:30', '6:45', 'Zzz … Gewichtung 0,7 … zzz.'),
      g('6:45', '7:45', 'Imke hat den Zettel wieder an den Kühlschrank gehängt: „Pit: noch nicht.“ Heute. Ganz bestimmt.'),
      g('7:45', '12:30', 'Eine KI ist nur so ehrlich wie die, die sie einstellen. Hab ich im Dorfrat gesagt. Ich Idiot.'),
      g('12:30', '15:00', 'Ein Prüfer. Aus Erfurt. Er findet den Schlüssel. Er findet „P.“'),
      g('15:00', '17:00', 'Sie lacht. Sie weiß nichts. Sie soll es auch nicht wissen. Nicht jetzt.'),
      g('17:00', '19:00', 'Ich stell es zurück. Heute Abend. Dann ist es weg. Dann war es nie.'),
      g('19:00', '22:00', 'Ich hab es nicht zurückgestellt.'),
      g('22:00', '5:30', 'Zzz … „Pit: noch nicht“ … zzz.'),
    ],
  },
  ki: { name: 'Komma' },
  tempo: 1.8,
  schirm: 'petrol',
  start: { pos: OP.bett.pos, hoehe: 9, blick: 'S', tu: 'bettschlaf', taetigkeit: 'Schläft' },
  tagesablauf: ({ k }) => plan(pit, woche(k, [
    ['6:45', null, { tu: 'liegen', hoehe: 9 }],
    ['7:00', KLO.sander, { welt: { item: 'bett-pit', zustand: 'leer' } }],
    ['7:15', OP.kueche, { dauer: 5 }],
    ['7:28', OP.tisch],
    ['7:45', null, { tu: 'reden', dauer: 3, sag: 'Heute Abend. Der Kinderwagen. Versprochen.', blase: 3 }],
    ['8:00', OP.pult, { welt: { item: 'pult-pit', zustand: 'an' } }],
    ['9:30', null, { tu: 'reden', dauer: 5, sag: 'Nein, „Schulweg sicher“ bleibt bei 0,9. Das ist keine Verhandlungssache.', blase: 4 }],
    ['10:00', null, { tu: 'lesen' }],
    ['11:00', KLO.sander],
    ['11:15', OP.pult],
    ['12:30', OP.kueche, { tu: 'kochen', dauer: 6, taetigkeit: 'Kocht Mittagessen' }],
    ['12:45', OP.tisch, { tu: 'essen', dauer: 10 }],
    ['13:20', OP.pult],
    ['14:00', null, { tu: 'sitzhandy', ki: 'Hain meldet: Der Prüfer hat Schrank 2 geöffnet.', blase: 3.5 }],
    ['14:05', null, { tu: 'sitzen', denk: 'Schrank 2.', blase: 2 }],
    ['14:20', null, { tu: 'lesen' }],
    ['15:30', OP.glas, { taetigkeit: 'Pause: zu Imke ins Gewächshaus' }],
    ['15:35', null, { tu: 'lachen', dauer: 2, sag: 'Eine Banane? Im August? In Thüringen?', blase: 3 }],
    ['16:00', OP.pult],
    ['17:00', null, { tu: 'stehen', hoehe: 0, taetigkeit: 'Klappt den Laptop zu', welt: { item: 'pult-pit', zustand: 'aus' } }],
    ['18:00', OP.hain, { taetigkeit: 'Geht zum Hain-Haus, „Wartung“' }],
    ['18:10', null, { tu: 'pruefen', denk: 'Zurückstellen. Jetzt. Ein Befehl.', blase: 3 }],
    ['18:30', null, { tu: 'stehen', denk: 'Wenn ich es zurückstelle, sieht man, dass etwas verstellt war.', blase: 4 }],
    ['19:15', OP.kueche, { tu: 'kochen', dauer: 6, taetigkeit: 'Geht nach Hause und kocht' }],
    ['19:35', OP.tisch, { tu: 'essen' }],
    ['20:15', OP.wagen, { taetigkeit: 'Baut den Kinderwagen auf (fast)' }],
    ['21:20', KLO.sander],
    ['21:40', OP.bett, { welt: { item: 'bett-pit', zustand: 'belegt' } }],
  ], {
    // Freitag: Gerold kommt vorbei, „nicht am Telefon“ (faeden.js)
    [FR]: [['11:00', '11:16', [['11:55', KLO.sander], ['12:10', OP.pult]]]],
    // Sonntag: bei Imke und dem Kind, um drei sagt er es im Dorfrat allen (faeden.js)
    [SO]: [['6:45', '19:15', [
      ['7:00', null, { tu: 'liegen', hoehe: 9, taetigkeit: 'Wacht auf. Er ist Vater.' }],
      ['7:20', KLO.sander, { welt: { item: 'bett-pit', zustand: 'leer' } }],
      ['7:40', OP.kueche, { tu: 'kochen', dauer: 5, taetigkeit: 'Macht Imke Frühstück' }],
      ['8:00', steh(SA(3, 5), SA(2, 5), 'stehen', 'Bei Imke und der Kleinen'), { taetigkeit: 'Bringt Imke Frühstück ans Bett' }],
      ['8:10', null, { tu: 'stehen', denk: 'Heute Nachmittag sag ich es allen. Imke hat gesagt: allen.', blase: 4 }],
      ['12:30', OP.kueche, { tu: 'kochen', dauer: 6, taetigkeit: 'Kocht Mittagessen' }],
      ['12:50', steh(SA(3, 5), SA(2, 5), 'stehen', 'Bei Imke und der Kleinen'), {}],
      ['14:50', RAT.pit, { taetigkeit: 'Geht zum Dorfrat. Er hat etwas zu sagen.' }],
      ['17:45', steh(SA(3, 5), SA(2, 5), 'stehen', 'Wieder bei Imke und der Kleinen'), { los: true, taetigkeit: 'Geht nach Hause, zu Imke und dem Kind' }],
      ['18:40', null, { tu: 'stehen', denk: 'Elf zu neun. Und die Miete? Egal. Sie schläft. Ich bin wach.', blase: 4 }],
    ]]],
    // Samstag: Beim Abendessen sagt er Imke alles. Dann kommen die Wehen, und Selma und Sanne (faeden.js).
    [SAMSTAG]: [['20:15', '5:29', [
      ['21:00', null, { tu: 'sitzen', ki: 'Komma: Notruf an Selma Haddad gesendet. Sie ist unterwegs.', blase: 4 }],
      ['21:20', steh(SA(3, 5), SA(2, 5), 'stehen', 'Hält Imkes Hand'), { taetigkeit: 'Bleibt bei Imke' }],
      ['21:40', null, { tu: 'stehen', denk: 'Sie hat gesagt: Bleib. Nach allem. Bleib.', blase: 3.5 }],
      ['4:15', OP.bett, { taetigkeit: 'Schläft endlich, eine Stunde', welt: { item: 'bett-pit', zustand: 'belegt' } }],
    ]]],
  })),
};

// ------------------------------------------------------------------ Imke Sander (Gärtnerin, achter Monat)
const OIm = {
  bett: bett(SA(1, 5)),
  tisch: sitz(SA(1, 2), SA(1, 1), 'essen', 'Frühstück'),
  hocker: { pos: SG(7, 2), hoehe: 5, blick: SG(6, 1), tu: 'sitzen', taetigkeit: 'Pflückt im Sitzen Tomaten' },
  laden: steh(HL(3, 2), HL(2, 1), 'stehen', 'Im Hofladen'),
  ruhe: { pos: SA(1, 5), hoehe: 9, blick: 'S', tu: 'liegen', taetigkeit: 'Legt die Füße hoch' },
};
export const imke = {
  id: 'imke', name: 'Imke Sander', art: 'mensch',
  aussehen: vorlage('gaertner', {
    koerper: 'kraeftig', haut: 'rosig', haar: { stil: 'zopf', farbe: 'hellblond' }, bart: 'keiner',
    oberteil: { stil: 'kleid', farbe: 'gruen' }, hose: { stil: 'latzhose', farbe: 'creme' },
    kopf: { stil: 'strohhut', farbe: 'gelb' }, schuhe: 'braun',
  }),
  profil: {
    typ: 'Gärtnerin, Hofladen Sander, im achten Monat schwanger',
    alter: 31,
    charakter: ['zupackend', 'lacht über alles, auch über Rückenschmerzen', 'vertraut allen, deshalb die Holzkasse', 'redet mit Tomaten', 'plant alles, nur die Geburt nicht'],
    aussehen: 'Hellblonder Zopf unter einem Strohhut, grünes Kleid über einer cremefarbenen Latzhose, die nicht mehr zugeht. Erde an den Händen.',
    taetigkeiten: ['zieht im Gewächshaus Tomaten, Gurken, Paprika und eine Banane', 'führt den Hofladen mit der Holzkasse', 'pflückt seit dem siebten Monat im Sitzen', 'wartet auf ihr erstes Kind'],
    lore: 'Imke ist Gärtnerin aus Leidenschaft und hat in Jena Gemüse auf Dächern gezogen, bevor sie mit Pit nach Lindmoor kam. Das Gewächshaus steuert Hain, das Pflücken macht sie. Den Hofladen führt sie mit einer Holzkasse ohne Aufsicht, „ein Experiment über Vertrauen“: Es fehlt nie Geld, manchmal ist zu viel drin. Ihr Kind kommt in drei Wochen, sagt Selma. Imke glaubt eher: früher.',
    geheimnis: 'Weiß nichts von Pits Handel mit Gerold. Ihr Kind kommt früher, als alle denken: in der Nacht vor der Abstimmung.',
    gedanken: [
      g('5:30', '6:30', 'Zzz … Tomaten … zzz.'),
      g('6:30', '7:45', 'Er tritt. Er will raus. Noch nicht, Kleiner. Erst die Tomaten.'),
      g('7:45', '10:00', 'Die Banane trägt! Pit glaubt mir nicht. Pit glaubt gerade gar nichts.'),
      g('10:00', '12:15', 'In der Kasse liegen wieder zwanzig zu viel. Von wem? Ich frage nicht. Das ist das Experiment.'),
      g('12:15', '14:30', 'Füße hoch. Selma sagt, Füße hoch. Selma hat leicht reden, sie hat kein Gewächshaus.'),
      g('14:30', '17:00', 'Pit ist so still in letzter Zeit. Er arbeitet zu viel. Für zwei KIs.'),
      g('17:00', '22:00', 'Kliniktasche: gepackt. Pit: noch nicht.'),
      g('22:00', '5:30', 'Zzz … Kleiner … zzz.'),
    ],
  },
  ki: { name: 'Keimling' },
  tempo: 1.2,
  schirm: 'gelb',
  start: { pos: OIm.bett.pos, hoehe: 9, blick: 'S', tu: 'bettschlaf', taetigkeit: 'Schläft' },
  // Sonntag: Das Kind ist in der Nacht gekommen, Imke wacht mit ihm im Arm auf
  startFuer: ({ k }) => k === SO ? { ...imke.start, traegt: 'buendel', taetigkeit: 'Schläft, mit der Kleinen im Arm' } : imke.start,
  tagesablauf: (ctx) => plan({ ...imke, start: imke.startFuer(ctx) }, woche(ctx.k, [
    ['6:30', null, { tu: 'liegen', hoehe: 9, welt: { item: 'sander', zustand: 'licht' } }],
    ['6:40', KLO.sander, { welt: { item: 'bett-imke', zustand: 'leer' } }],
    ['7:28', OIm.tisch, { dauer: 0 }],
    ['7:40', null, { tu: 'lachen', dauer: 2, sag: 'Das hast du gestern auch gesagt.', blase: 3 }],
    ['8:15', OIm.hocker, { taetigkeit: 'Ins Gewächshaus', welt: { item: 'sander', zustand: 'dunkel' } }],
    ['9:10', null, { tu: 'sitzen', ki: 'Bewässerung Reihe drei: 12 Liter. Die Banane hat einen neuen Trieb.', blase: 4 }],
    ['10:10', OIm.laden, { taetigkeit: 'Öffnet den Hofladen' }],
    ['10:25', null, { tu: 'reden', dauer: 4, sag: 'Ruben, ich weiß noch nicht. Ich muss erst Pit fragen, wie Hain so denkt.', blase: 4 }],
    ['11:30', KLO.sander],
    ['12:20', OIm.tisch, { tu: 'essen', dauer: 8, taetigkeit: 'Mittagessen mit Pit' }],
    ['13:00', OIm.ruhe, { taetigkeit: 'Füße hoch, wie Selma gesagt hat', welt: { item: 'bett-imke', zustand: 'belegt' } }],
    ['14:05', OIm.hocker, { taetigkeit: 'Zurück ins Gewächshaus', welt: { item: 'bett-imke', zustand: 'leer' } }],
    ['14:35', null, { tu: 'sitzen', sag: 'Selma! Er liegt gut, oder? Er tritt wie ein Kranführer.', blase: 3.5 }],
    ['15:35', null, { tu: 'sitzlachen', dauer: 2, sag: 'Doch! Sie trägt! Schau!', blase: 2.5 }],
    ['16:15', OIm.laden, { taetigkeit: 'Hofladen am Nachmittag' }],
    ['17:30', KLO.sander],
    ['18:00', OIm.ruhe, { taetigkeit: 'Feierabend, Füße hoch' }],
    ['19:35', OIm.tisch, { tu: 'essen', taetigkeit: 'Abendessen mit Pit' }],
    ['20:30', OIm.ruhe, { tu: 'liegen', taetigkeit: 'Liest ein Buch über Säuglinge und lacht' }],
    ['21:30', KLO.sander, { taetigkeit: 'Geht schlafen' }],
    ['21:50', OIm.bett, { welt: [{ item: 'bett-imke', zustand: 'belegt' }, { item: 'sander', zustand: 'dunkel', t: L('22:00') }] }],
  ], {
    // Samstag: Pit sagt ihr beim Abendessen alles. Danach die Wehen, drei Wochen zu früh. In der Nacht kommt das Kind.
    [SAMSTAG]: [['20:30', '5:29', [
      ['21:10', OIm.ruhe, { tu: 'liegen', taetigkeit: 'Die Wehen haben angefangen', welt: { item: 'bett-imke', zustand: 'belegt' } }],
      ['21:20', null, { tu: 'liegen', ki: 'Keimling: Wehen alle zwölf Minuten. Das sind keine Übungswehen mehr, Imke.', blase: 4.5 }],
      ['22:00', null, { tu: 'liegen', denk: 'Gerold. Die Miete. Hain. Und jetzt das Kind. Alles auf einmal. Atmen.', blase: 4 }],
      ['2:20', null, { tu: 'liegen', traegt: 'buendel', taetigkeit: 'Hält ihre Tochter im Arm' }],
    ]]],
    // Sonntag: Wochenbett. Sie bleibt liegen, mit der Kleinen im Arm.
    [SO]: () => [
      ['6:30', null, { tu: 'liegen', hoehe: 9, traegt: 'buendel', taetigkeit: 'Hält ihre Tochter im Arm', welt: { item: 'sander', zustand: 'licht' } }],
      ['7:30', null, { tu: 'liegen', ki: 'Keimling: Guten Morgen, ihr zwei. 3100 Gramm, 51 Zentimeter. Ich hab ihr ein Lied gespeichert.', blase: 5 }],
      ['10:10', null, { tu: 'liegen', denk: 'Ein Mädchen. Und ich hatte nur Jungennamen.', blase: 3.5 }],
      ['14:30', null, { tu: 'liegen', ki: 'Keimling: Pit ist im Dorfrat. Er hat gesagt, er sagt es allen.', blase: 4 }],
      ['19:00', null, { tu: 'liegen', denk: 'Er hat es gesagt. Vor allen. Jetzt fangen wir neu an. Zu dritt.', blase: 4 }],
      ['21:50', null, { tu: 'bettschlaf', taetigkeit: 'Schläft, mit der Kleinen im Arm', welt: { item: 'sander', zustand: 'dunkel', t: L('22:00') } }],
    ],
  })),
};

// ------------------------------------------------------------------ Kiepe und Kraxe (Lastenroboter am Holzhof)
// Tagsüber laden sie an der Ladesäule. Vormittags bringt Kiepe eine Lage Stämme vom Kran zum Holzhof, nachmittags Kraxe.
// Nachtfuhren (Dienstag, Freitag, siehe woche.js): Kalle belädt sie am Kran, dann tragen sie das Holz mit Wiebke nach
// Osten bis an den Kartenrand, Route Süd zur Grenze der Stillen Zone, und kommen gegen drei leer zurück.
// Sonntags ruhen sie.
const robo = (alt, park, fahrt, nacht, montag) => ({
  ...alt,
  startFuer: undefined,
  start: { pos: park, blick: [64, 139], tu: 'laden', taetigkeit: 'Lädt an der Ladesäule am Holzhof' },
  tempo: 1.6,
  tagesablauf: ({ k }) => montag && k === MO ? montag(park) : plan({ id: alt.id, start: { pos: park }, tempo: 1.6 }, [
    ...(arbeitstag(k) ? [
      [fahrt[0], steh([68, 139], [69, 137], 'beladen', 'Wird am Kran beladen'), { taetigkeit: 'Zum Kran' }],
      [fahrt[1], null, { traegt: 'h1', tu: 'stehen' }],
      [fahrt[2], steh([71, 139], [72, 138], 'absenken', 'Lädt am Holzhof ab'), {}],
      [fahrt[3], null, { traegt: null, tu: 'aufrichten', dauer: 2.4 }],
      [fahrt[4], steh(park, [64, 139], 'laden', 'Lädt an der Ladesäule am Holzhof'), {}],
    ] : []),
    ...(fuhrnacht(k) ? [
      ['23:35', steh(nacht.kran, [69, 137], 'beladen', 'Wird nachts am Kran beladen, ohne Eintrag im Bestandsfunk'), { taetigkeit: 'Nachtfuhre: zum Kran' }],
      [nacht.voll, null, { traegt: 'h2g', tu: 'stehen' }],
      ['0:30', steh(nacht.rand, [79, nacht.rand[1]], 'stehen', 'Trägt das Holz nach Osten'), { los: true, taetigkeit: 'Trägt das Holz nach Osten, Route Süd' }],
      ['1:00', null, { versteckt: true, taetigkeit: 'Unterwegs zur Grenze der Stillen Zone' }],
      ['3:05', null, { versteckt: false, traegt: null, taetigkeit: 'Kommt leer zurück' }],
      ['3:35', steh(park, [64, 139], 'laden', 'Lädt an der Ladesäule am Holzhof'), {}],
    ] : []),
  ]),
});
export const kiepe = robo(altKiepe, [66, 138], ['9:30', '9:50', '10:05', '10:20', '10:40'], { kran: [68, 139], voll: '0:00', rand: [79, 143] }, kiepeMontag);
// Montag: Kiepe holt den Prüfer am Bahnhalt ab und trägt seinen Koffer zum Gasthaus. Die Lage Stämme kommt später.
function kiepeMontag(park) {
  const A = AUREL_ANKUNFT;
  const fig = { id: 'kiepe', start: { pos: park }, tempo: 1.6 };
  return [
    ...plan(fig, [
      [S(A - 1.5), steh([46, 171], [45, 172], 'stehen', 'Wartet am Bahnhalt auf den Gast aus Erfurt'), { taetigkeit: 'Fährt zum Bahnhalt: Gepäckdienst für Herrn Marin' }],
    ]),
    // ★ Bahnsteig (faeden.js): Aurel gibt ihr den Koffer, dann folgt sie ihm die Dorfstraße hinauf
    { t: L('9:00') + .2, folge: 'aurel', versatz: [1, 0], taetigkeit: 'Trägt den Koffer des Prüfers zum Gasthaus' },
    { t: L('10:08'), tu: 'stehen', blick: [27, 125], taetigkeit: 'Wartet mit dem Koffer vor dem Gasthaus' },
    ...plan({ id: 'kiepe', start: { pos: [28, 124] }, tempo: 1.6 }, [
      ['12:10', steh(park, [64, 139], 'laden', 'Lädt an der Ladesäule am Holzhof'), { taetigkeit: 'Fährt zurück zum Holzhof' }],
      ['14:00', steh([68, 139], [69, 137], 'beladen', 'Wird am Kran beladen'), { taetigkeit: 'Zum Kran' }],
      ['14:20', null, { traegt: 'h1', tu: 'stehen' }],
      ['14:35', steh([71, 139], [72, 138], 'absenken', 'Lädt am Holzhof ab'), {}],
      ['14:50', null, { traegt: null, tu: 'aufrichten', dauer: 2.4 }],
      ['15:10', steh(park, [64, 139], 'laden', 'Lädt an der Ladesäule am Holzhof'), {}],
    ]),
  ];
}
export const kraxe = robo(altKraxe, [66, 140], ['14:30', '14:50', '15:05', '15:20', '15:40'], { kran: [70, 139], voll: '0:22', rand: [79, 144] });
