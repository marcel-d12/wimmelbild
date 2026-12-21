// Oberdorf: Gut Brack (Gerold, Wanda), Haus Hollmann (Gitte), Am Anger (Mira mit Tobi, Kalle, Wiebke).
// Uhrzeiten statt Loop-Sekunden, siehe ../plan.js. Koordinaten relativ zum Haus über im().

import { vorlage } from '../../catalog/figuren.js';
import { plan, sitz, steh, bett, da, KLO, g, L, S, woche } from '../plan.js';
import { MO, DI, MI, DO, FR, SA, SO, schultag, fuhrnacht, tobiBeiMira, geroldAmStammtisch, kalleAmStammtisch } from '../woche.js';
import { im } from '../haeuser.js';
import { RAT, FEST } from '../sonntag.js';
import altMira from '../../world/figuren/mira.js';
import { wiebke as altWiebke } from '../../world/figuren/karawane.js';

const A = (haus) => (x, y) => im(haus, x, y);
const GB = A('gutbrack'), HO = A('hollmann'), MIH = A('mira'), KA = A('kalle'), WI = A('wiebke'), GH = A('gasthaus'), LH = A('lindenhaus'),
  VO = A('voss'), HH = A('hainhaus');

// ------------------------------------------------------------------ Gerold Brack
const OG = {
  bett: bett(GB(1, 1)),
  kueche: steh(GB(2, 5), GB(3, 5), 'kochen', 'Kocht Kaffee'),
  tisch: sitz(GB(2, 6), GB(3, 6), 'essen', 'Frühstück mit Wanda'),
  buero: sitz(GB(11, 6), GB(11, 5), 'lesen', 'Arbeitet im Genossenschaftsbüro'),
  sessel: sitz(GB(5, 7), GB(5, 6), 'lesen', 'Liest im Sessel am Kachelofen'),
  stammtisch: sitz(GH(14, 7), GH(13, 7), 'sitzen', 'Mittagstisch im Gasthaus, am Kopfende'),
  linde: sitz([27, 107], [28, 109], 'sitzen', 'Ruht sich unter der Linde aus'),
  abends: sitz(GH(14, 7), GH(13, 7), 'sitzen', 'Stammtisch: redet über Hains Stimme'),
  hain: sitz(HH(3, 2), HH(3, 1), 'handy', 'Sitzt nachts allein im Hain-Haus'),
};
// Was Gerold am Stammtisch sagt (Montag, Dienstag, Donnerstag, Freitag)
const GEROLD_STAMM = {
  [MO]: 'Der Prüfer ist da. Gut so. Wer nichts zu verbergen hat, freut sich über einen Prüfer.',
  [DI]: 'Eine KI lügt nicht, Kalle. Sie hat keinen Grund dazu.',
  [DO]: 'Ohne Kalle ist es still hier. Skat, ich weiß. Mit dem alten Kowalczyk.',
  [FR]: 'Sonntag, meine Herren. Elf Stimmen brauchen wir. Wir haben zehn.',
};
export const gerold = {
  id: 'gerold', name: 'Gerold Brack', art: 'mensch',
  aussehen: vorlage('waldarbeiter', {
    koerper: 'kraeftig', haut: 'rosig', haar: { stil: 'kurz', farbe: 'weiss' }, bart: 'schnurr',
    oberteil: { stil: 'weste', farbe: 'moos', farbe2: 'creme' }, hose: { stil: 'hose', farbe: 'braun' },
    kopf: { stil: 'filzhut', farbe: 'moos' }, schuhe: 'leder', extras: ['brille'],
  }),
  profil: {
    typ: 'Vorstand der Forstgenossenschaft Lindmoor, Gutsherr',
    alter: 71,
    charakter: ['gewinnend', 'redet in ganzen Absätzen', 'unterschreibt nur auf Papier', 'schenkt gern und merkt sich jedes Geschenk', 'geht langsamer, als er zugibt'],
    aussehen: 'Weißes Haar unter einem grünen Filzhut, Schnurrbart, Lodenweste über dem Hemd, braune Hose, alte Lederschuhe. Ein Gehstock, den er nur benutzt, wenn keiner hinsieht.',
    taetigkeiten: ['leitet die Forstgenossenschaft: Holz, Roboter, Land', 'verpachtet Häuser im Dorf, auch das Café und das Haus der Sanders', 'kämpft für Hains Stimme im Dorfrat', 'isst mittags im Gasthaus, damit man ihn sieht'],
    lore: 'Gerold ist auf Gut Brack geboren, wie sein Vater und sein Großvater. Als 2031 die Genossenschaft gegründet wurde, hat er sein Land eingebracht und ist seitdem ihr Vorstand. Fast jedes Haus im Dorf gehört entweder der Genossenschaft oder ihm, und er hat jedem schon einmal geholfen: Ruben mit dem Kredit fürs Gasthaus, Yusuf mit dem Café, Jorin mit der Parzelle, den Sanders mit der Miete. Seine Frau Helene ist 2035 gestorben. Seine Tochter Wanda lernt bei Jorin Forstwirtin. Gerold sagt, Hain im Dorfrat sei die Zukunft, weil eine KI nicht lügt. Wer ihn kennt, weiß, dass er nie etwas sagt, ohne einen zweiten Grund zu haben. Seine persönliche KI heißt Prokura.',
    geheimnis: 'Verkauft seit dem Frühjahr nachts Holz an die Robotikfabriken der Stillen Zone Elstertal und lässt die Fuhren aus dem Bestandsfunk löschen. Er ist schwer krank und will Wanda vorher absichern.',
    gedanken: [
      g('5:30', '6:05', 'Zzz … Festmeter … zzz.'),
      g('6:05', '7:30', 'Noch sechs Tage. Dann stimmt Hain mit, und dann ist das Dorf sicher. Und Wanda auch.'),
      g('7:30', '11:00', 'Die Ordner Mai bis Juli sind dünn. Gut so. Was nicht da ist, kann keiner lesen.'),
      g('11:00', '12:30', 'Man muss gesehen werden. Ein Vorstand, der nicht isst, ist ein Vorstand, der krank ist.'),
      g('12:30', '14:00', 'Kalle isst wie ein Mann, der nachts arbeitet. Hoffentlich merkt das keiner.'),
      g('14:00', '15:30', 'Die Linde ist älter als die Genossenschaft. Ich will, dass sie mich überlebt. Das wird nicht schwer.'),
      g('15:30', '18:00', 'Der Prüfer aus Erfurt. Marin. Höflich, ordentlich, gefährlich.'),
      g('18:00', '22:00', 'Wanda hat wieder gelacht, als ihr Handy summte. Ich frage nicht. Noch nicht.'),
      g('22:00', '5:30', 'Zzz … Helene … zzz.'),
    ],
  },
  ki: { name: 'Prokura' },
  tempo: 1.5,
  schirm: 'nacht',
  start: { pos: OG.bett.pos, hoehe: 9, blick: 'S', tu: 'bettschlaf', taetigkeit: 'Schläft' },
  tagesablauf: (ctx) => plan(gerold, woche(ctx.k, [
    ['6:05', null, { tu: 'doomscrollen', taetigkeit: 'Liest im Bett die Holzpreise', welt: { item: 'gutbrack', zustand: 'licht' } }],
    ['6:30', KLO.gutbrack, { taetigkeit: 'Waschen und Rasieren' }],
    ['6:48', OG.kueche, { dauer: 5, welt: { item: 'bett-gerold', zustand: 'leer' } }],
    ['7:05', OG.tisch, { sag: 'Pass auf dich auf da draußen.', blase: 3 }],
    ['7:22', null, { tu: 'reden', dauer: 3, sag: 'Und grüß Holt von mir. Er weiß schon, wofür.', blase: 3.5 }],
    ['7:42', OG.buero, { welt: { item: 'pult-gerold', zustand: 'an' } }],
    ['9:05', null, { tu: 'handy', dauer: 5, ki: 'Bestandsfunk: Holzhof 412 Festmeter, plus 18 seit gestern. Keine Abweichungen gemeldet.', blase: 5 }],
    ['9:20', null, { tu: 'lesen' }],
    ['9:55', null, { tu: 'reden', dauer: 4, sag: 'Nicht am Telefon. Freitag, wie immer.', blase: 3.5 }],
    ['10:05', null, { tu: 'lesen' }],
    ['10:30', KLO.gutbrack],
    ['10:42', OG.buero, { tu: 'lesen' }],
    ['10:50', null, { welt: { item: 'pult-gerold', zustand: 'aus' } }],
    ['12:10', OG.stammtisch, { taetigkeit: 'Geht zum Mittagstisch ins Gasthaus', taetigkeitDort: 'Mittagstisch im Gasthaus, am Kopfende' }],
    ['12:25', null, { tu: 'essen', dauer: 14 }],
    ['12:55', null, { tu: 'reden', dauer: 3, sag: 'Sonntag, Ruben. Jede Stimme zählt. Auch die von Hain.', blase: 4 }],
    ['13:20', null, { tu: 'lachen', dauer: 2 }],
    ['13:35', KLO.gasthaus],
    ['14:20', OG.linde, { denk: 'Nur kurz sitzen. Nur kurz.', blase: 3 }],
    ['14:55', null, { tu: 'schlafen', dauer: 6 }],
    ['16:00', OG.buero, { taetigkeit: 'Zurück ins Büro', welt: { item: 'pult-gerold', zustand: 'an' } }],
    ['16:40', null, { tu: 'handy', dauer: 4, ki: 'Herr Marin bittet um einen Termin am Mittwoch. Er möchte die Fuhrenbücher sehen.', blase: 5 }],
    ['16:50', null, { tu: 'lesen', denk: 'Die Fuhrenbücher. Natürlich.', blase: 3 }],
    ['17:45', null, { welt: { item: 'pult-gerold', zustand: 'aus' } }],
    ['18:35', OG.tisch, { taetigkeit: 'Abendessen mit Wanda', tu: 'essen', welt: { item: 'gutbrack', zustand: 'licht' } }],
    ['18:50', null, { tu: 'reden', dauer: 3, sag: 'Sonntag sitzt du neben mir. Ganz vorn.', blase: 3.5 }],
    ['19:20', OG.sessel],
    ['21:20', KLO.gutbrack, { taetigkeit: 'Geht schlafen' }],
    ['21:40', OG.bett, { tu: 'doomscrollen', welt: { item: 'bett-gerold', zustand: 'belegt' } }],
    ['22:10', null, { tu: 'bettschlaf', taetigkeit: 'Schläft' }],
  ], {
    // Dienstag: Der Prüfer fragt Kalle beim Mittagessen aus, Gerold bleibt sitzen (faeden.js). Abends Fuhrnacht.
    [DI]: [['13:20', '14:56', [['14:20', KLO.gasthaus], ['15:15', OG.linde, { denk: 'Kalle redet zu viel. Mit einem Prüfer. Heute Nacht wieder.', blase: 3.5 }], ['15:30', null, { tu: 'schlafen', dauer: 6 }]]], ...stammtischAbend(DI, [
      // Dienstag, Fuhrnacht: nach dem Stammtisch nicht nach Hause, sondern ins Hain-Haus
      ['20:15', OG.hain, { los: true, taetigkeit: 'Geht nicht nach Hause, sondern zum Hain-Haus', taetigkeitDort: 'Sitzt nachts allein im Hain-Haus' }],
      ['22:00', null, { tu: 'sitzhandy', ki: 'Wartungsmodus aktiv. Konto gb-verwaltung. Nachtprotokoll ab 23 Uhr: nicht senden.', blase: 5 }],
      ['22:12', null, { tu: 'sitzen', denk: 'Ein Knopf. Und die Nacht hat nie stattgefunden.', blase: 3.5 }],
      ['22:40', KLO.gutbrack, { los: true, taetigkeit: 'Geht nach Hause, im Dunkeln' }],
      ['2:50', OG.bett, { tu: 'doomscrollen', welt: { item: 'bett-gerold', zustand: 'belegt' } }],
      ['3:00', null, { tu: 'bettschlaf', taetigkeit: 'Schläft' }],
    ], true)[DI]],
    ...stammtischAbend(MO), ...stammtischAbend(DO),
    // Freitag: zu Pit, „nicht am Telefon“, dann in die Backstube, wo Tilde ihn stellt (faeden.js)
    [FR]: [['7:42', '14:56', [
      ['7:42', steh(im('sander', 5, 5), im('sander', 6, 5), 'stehen', 'Besucht Pit Sander am Schreibtisch'), { los: true, taetigkeit: 'Geht zu Pit Sander. Freitag, wie immer. Nicht am Telefon.', welt: { item: 'pult-gerold', zustand: 'aus' } }],
      ['12:15', steh(im('backstube', 2, 6), im('backstube', 3, 5), 'stehen', 'Kauft Brot bei Tilde'), { taetigkeit: 'Geht zur Backstube' }],
      ['14:10', OG.linde, { taetigkeit: 'Setzt sich unter die Linde' }],
      ['14:20', null, { tu: 'sitzen', denk: 'Helene. Seit elf Jahren sagt mir keiner mehr, wenn ich lüge. Außer Tilde.', blase: 4.5 }],
      ['15:00', null, { tu: 'schlafen', dauer: 6 }],
    ]], ...stammtischAbend(FR)[FR]],
    // Sonntag: Dorfrat. Er liest die Rede, geht mit Wanda in den Saal, und dort hält sein Herz nicht mit (faeden.js)
    [SO]: [['7:42', '19:21', [
      ['7:42', OG.sessel, { taetigkeit: 'Sonntag. Liest im Sessel seine Rede für heute Nachmittag' }],
      ['10:00', null, { tu: 'lesen', denk: 'Elf Stimmen brauchen wir. Pit hält. Pit hält immer.', blase: 3.5 }],
      ['11:20', null, { tu: 'schlafen', dauer: 6, taetigkeit: 'Nickt im Sessel ein' }],
      ['12:30', OG.tisch, { tu: 'essen', dauer: 8, taetigkeit: 'Mittagessen mit Wanda' }],
      ['14:50', RAT.gerold, { taetigkeit: 'Geht mit Wanda zum Dorfrat' }],
      ['17:45', OG.sessel, { los: true, tempo: 1.1, taetigkeit: 'Wanda bringt ihn nach Hause, langsam' }],
      ['18:45', null, { tu: 'sitzen', denk: 'Elf zu neun. Helene, ich hab verloren. Und ich bin froh. Ist das komisch?', blase: 4.5 }],
    ]]],
  })),
};
// Stammtischtage: Gerold geht direkt vom Büro ins Gasthaus und isst dort, Wanda isst allein
function stammtischAbend(k, nachher, kurz) {
  return { [k]: [['17:45', '5:29', [
    ['17:45', null, { welt: { item: 'pult-gerold', zustand: 'aus' } }],
    ['19:30', OG.abends, { taetigkeit: 'Geht zum Stammtisch ins Gasthaus' }],
    ['19:40', null, { tu: 'essen', dauer: 8 }],
    ['19:58', null, { tu: 'sitzreden', dauer: 4, sag: GEROLD_STAMM[k], blase: 4.5 }],
    kurz ? null : ['20:25', null, { tu: 'sitzlachen', dauer: 2 }],
    ...(nachher || [
      [k === MO ? '21:12' : '20:55', KLO.gutbrack, { los: true, taetigkeit: 'Geht nach Hause' }],
      ['23:30', OG.bett, { tu: 'doomscrollen', welt: { item: 'bett-gerold', zustand: 'belegt' } }],
      ['23:45', null, { tu: 'bettschlaf', taetigkeit: 'Schläft' }],
    ]),
  ]]] };
}

// ------------------------------------------------------------------ Wanda Brack
const OW = {
  bett: bett(GB(12, 1)),
  pult: sitz(GB(9, 2), GB(9, 1), 'lesen', 'Lernt für die Forstwirtprüfung'),
  tisch: sitz(GB(5, 6), GB(4, 6), 'essen', 'Frühstück mit Papa'),
  kueche: steh(GB(2, 5), GB(3, 5), 'kochen', 'Kocht Abendessen'),
  waldrand: steh([43, 80], [44, 80], 'reden', 'Trifft Jonte am Waldrand, „zufällig“'),
};
export const wanda = {
  id: 'wanda', name: 'Wanda Brack', art: 'mensch',
  aussehen: vorlage('waldarbeiter', {
    koerper: 'schmal', haut: 'rosig', haar: { stil: 'zopf', farbe: 'blond' }, bart: 'keiner',
    oberteil: { stil: 'jacke', farbe: 'orange', farbe2: 'anthrazit' }, hose: { stil: 'hose', farbe: 'gruen' },
    kopf: { stil: 'keine' }, schuhe: 'anthrazit', extras: ['sommersprossen', 'schal:petrol'],
  }),
  profil: {
    typ: 'Auszubildende zur Forstwirtin bei Jorin Holt',
    alter: 19,
    charakter: ['furchtlos', 'ungeduldig mit Erwachsenen', 'lacht laut und ohne Grund', 'merkt sich jede Baumart beim ersten Mal', 'lügt schlecht'],
    aussehen: 'Blonder Zopf, Sommersprossen, orange Schnittschutzjacke, grüne Arbeitshose, ein petrolfarbener Schal, der nicht zur Arbeitskleidung gehört.',
    taetigkeiten: ['lernt bei Jorin im Forst: Fällen, Pflanzen, Vermessen', 'kocht abends für ihren Vater', 'lernt nachts für die Prüfung', 'schreibt Briefe auf Papier'],
    lore: 'Wanda ist Gerolds spätes Kind, ihre Mutter Helene starb, als sie zwölf war. Sie hätte in Jena studieren können, alles war bezahlt, und sie hat sich für den Wald entschieden und für Jorin als Lehrmeister. Ihr Vater hat zwei Wochen nicht mit ihr geredet und dann Jorin eine neue Parzelle gegeben. Wanda bewundert Jorin, weil er mit Bäumen redet wie mit Leuten. Kalle ist ihr Patenonkel, er hat ihr das Fahrradfahren beigebracht. Ihre KI heißt Elster und plaudert zu viel.',
    geheimnis: 'Heimlich mit Jonte Kowalczyk zusammen, dem Enkel von Bernd, dem ältesten Rivalen ihres Vaters. Sie treffen sich jeden Morgen am Waldrand.',
    gedanken: [
      g('5:30', '6:15', 'Zzz … Douglasie, Küstentanne, Weißtanne … zzz.'),
      g('6:15', '7:15', 'Papa hustet wieder. Er sagt, das ist der Staub. Im August gibt es keinen Staub.'),
      g('7:15', '7:55', 'Zufällig. Natürlich zufällig.'),
      g('7:55', '12:00', 'Jorin sagt, ein Baum fällt dahin, wo er will, nicht wohin du willst. Man muss ihn fragen.'),
      g('12:00', '16:30', 'Warum schaut Jorin weg, wenn ich von Papa rede?'),
      g('16:30', '19:30', 'Papa isst nur noch die Hälfte. Ich koche trotzdem für zwei.'),
      g('19:30', '22:45', 'J. schreibt: Morgen wieder? Ich schreibe: Zufällig.'),
      g('22:45', '5:30', 'Zzz … zufällig … zzz.'),
    ],
  },
  ki: { name: 'Elster' },
  tempo: 2,
  schirm: 'orange',
  start: { pos: OW.bett.pos, hoehe: 9, blick: 'S', tu: 'bettschlaf', taetigkeit: 'Schläft' },
  tagesablauf: ({ k, baumPos = [54, 38] }) => {
    const [bx, by] = baumPos;
    return plan(wanda, woche(k, [
      ['6:15', null, { tu: 'strecken', dauer: 2, hoehe: 9 }],
      ['6:20', null, { tu: 'doomscrollen', ki: 'Guten Morgen, Wanda. Eine Nachricht von J.: „7:30?“', blase: 4 }],
      ['6:40', KLO.gutbrack, { taetigkeit: 'Waschen', welt: { item: 'bett-wanda', zustand: 'leer' } }],
      ['7:05', OW.tisch, { taetigkeit: 'Frühstück mit Papa' }],
      ['7:12', null, { tu: 'reden', dauer: 2, sag: 'Immer, Papa.', blase: 2.5 }],
      ['7:27', null, { tu: 'lachen', dauer: 2, sag: 'Mach ich. Bis heute Abend!', blase: 3 }],
      ['7:48', OW.waldrand, { taetigkeit: 'Geht in den Forst (über den Waldrand)', taetigkeitDort: 'Trifft Jonte am Waldrand, „zufällig“', blick: [44, 80] }],
      ['7:50', null, { sag: 'Zufällig hier?', blase: 2.5 }],
      ['7:56', null, { tu: 'lachen', dauer: 2 }],
      ['8:40', steh([bx + 4, by + 2], [bx, by], 'pruefen', 'Vermisst die Bäume der Wechselparzelle'), { taetigkeit: 'Zur Wechselparzelle' }],
      ['9:40', null, { ki: 'Stammdurchmesser 41 Zentimeter. Jorin sagt, du sollst trotzdem nachmessen.', blase: 4 }],
      ['10:30', steh([47, 45], [48, 45], 'hacken', 'Schneidet den Rückeweg frei'), {}],
      ['12:10', steh([38, 48], [37, 47], 'essen', 'Mittagspause am Feuerplatz'), { taetigkeit: 'Mittagspause' }],
      ['12:40', null, { denk: 'Er hat heute zweimal nach Papa gefragt. Er fragt sonst nie.', blase: 4 }],
      ['13:20', steh([bx + 3, by + 3], [bx + 1, by + 1], 'pflanzen', 'Pflanzt Douglasien zwischen die Fichten'), { taetigkeit: 'Zur Parzelle' }],
      ['15:30', steh([bx + 5, by + 4], [bx + 5, by + 5], 'sammeln', 'Sammelt Totholz für den Holzhof'), {}],
      ['15:50', null, { tu: 'trinken', dauer: 3 }],
      ['17:20', OW.kueche, { taetigkeit: 'Geht nach Hause', taetigkeitDort: 'Kocht Abendessen', welt: { item: 'gutbrack', zustand: 'licht' } }],
      ['17:40', null, { tu: 'kochen', dauer: 12 }],
      ['18:35', OW.tisch, { tu: 'essen' }],
      ['18:55', null, { tu: 'nicken', dauer: 2, sag: 'Ganz vorn. Klar.', blase: 2.5 }],
      ['19:30', OW.pult, { welt: { item: 'pult-wanda', zustand: 'an' } }],
      ['20:40', null, { tu: 'handy', ki: 'J. fragt: „Morgen wieder?“', blase: 3 }],
      ['20:50', null, { tu: 'lesen' }],
      ['22:15', KLO.gutbrack, { taetigkeit: 'Geht schlafen', welt: { item: 'pult-wanda', zustand: 'aus' } }],
      ['22:40', OW.bett, { tu: 'doomscrollen', welt: { item: 'bett-wanda', zustand: 'belegt' } }],
      ['23:00', null, { tu: 'bettschlaf', taetigkeit: 'Schläft', welt: { item: 'gutbrack', zustand: 'dunkel' } }],
    ], {
      // Freitag: Auf dem Heimweg trifft sie Jonte am Waldrand, und Lene sieht die beiden (faeden.js)
      [FR]: [['15:30', '19:30', [
        ['15:35', null, { tu: 'sammeln' }],
        ['16:30', OW.waldrand, { taetigkeit: 'Auf dem Heimweg über den Waldrand' }],
        ['19:05', OW.tisch, { tu: 'essen', taetigkeit: 'Isst allein und spät, Papa ist beim Stammtisch', welt: { item: 'gutbrack', zustand: 'licht' } }],
        ['19:15', null, { tu: 'sitzhandy', ki: 'J.: „Lene sagt nichts. Ich glaub ihr.“', blase: 3.5 }],
        ['19:22', null, { tu: 'sitzen', denk: 'Eine Neunjährige hütet unser Geheimnis. Und Papa will, dass eine KI mitstimmt.', blase: 4.5 }],
      ]]],
      ...Object.fromEntries([MO, DI, DO].filter(geroldAmStammtisch).map(t => [t, wandaStammtisch(t)[t]])),
      // Sonntag: kein Forst. Sie lernt, isst mit Papa, sitzt im Dorfrat neben ihm und bringt ihn nach Hause.
      [SO]: [['7:48', '19:30', [
        ['8:30', OW.pult, { taetigkeit: 'Sonntag, kein Forst. Lernt für die Prüfung', welt: { item: 'pult-wanda', zustand: 'an' } }],
        ['12:20', OW.tisch, { tu: 'essen', dauer: 8, taetigkeit: 'Mittagessen mit Papa', welt: { item: 'pult-wanda', zustand: 'aus' } }],
        ['14:50', RAT.wanda, { taetigkeit: 'Geht mit Papa zum Dorfrat. Ganz vorn.' }],
        ['17:45', OW.kueche, { los: true, tempo: 1.1, taetigkeit: 'Bringt Papa nach Hause, langsam' }],
        ['18:20', null, { tu: 'kochen', dauer: 10, denk: 'Grau. Er war ganz grau. Morgen früh zu Selma, und ich komme mit.', blase: 4 }],
        ['19:00', OW.tisch, { tu: 'essen', taetigkeit: 'Abendessen mit Papa. Er isst alles auf.' }],
      ]]],
    }));
  },
};
// Papa ist beim Stammtisch: Wanda isst allein
const wandaStammtisch = (t) => ({ [t]: [['18:35', '19:30', [
  ['18:35', OW.tisch, { tu: 'essen', taetigkeit: 'Isst allein, Papa ist beim Stammtisch' }],
  ['18:55', null, { tu: 'sitzhandy', ki: 'J. fragt: „Allein? Soll ich vorbeikommen?“', blase: 3.5 }],
  ['19:05', null, { tu: 'sitzlachen', dauer: 2, denk: 'Hier? Auf Gut Brack? Bist du verrückt?', blase: 3 }],
]]] });
// ------------------------------------------------------------------ Gitte Hollmann
const OGi = {
  bett: bett(HO(1, 1)),
  pult: sitz(HO(5, 1), HO(7, 1), 'sitzen', 'Sitzt am Fenster und schaut auf die Dorfstraße'),
  herd: steh(HO(2, 6), HO(1, 6), 'kochen', 'Kocht ihr „Ermittlerfrühstück“'),
  tisch: sitz(HO(4, 5), HO(4, 6), 'essen', 'Isst Kartoffeln mit Quark'),
  sessel: sitz(HO(6, 6), HO(5, 6), 'lesen', 'Liest einen Krimi und sucht die Fehler'),
  schach: sitz([36, 103], [37, 103], 'sitzen', 'Spielt Schach mit Yusuf vor dem Café'),
  paket: steh([56, 105], [55, 105], 'pruefen', 'Holt ein Paket an der Paketstation'),
  markt: steh([23, 113], [23, 112], 'reden', 'Kauft Gemüse am Markt'),
};
export const gitte = {
  id: 'gitte', name: 'Gitte Hollmann', art: 'mensch',
  aussehen: vorlage('forscherin', {
    koerper: 'normal', haut: 'hell', haar: { stil: 'kurz', farbe: 'grau' },
    oberteil: { stil: 'mantel', farbe: 'karmin', farbe2: 'creme' }, hose: { stil: 'hose', farbe: 'anthrazit' },
    kopf: { stil: 'keine' }, schuhe: 'anthrazit', extras: ['brille', 'tasche:leder'],
  }),
  profil: {
    typ: 'Pensionierte Kriminalkommissarin, Datenschutz-Ombudsfrau des Dorfs',
    alter: 66,
    charakter: ['freundlich und unerbittlich', 'schreibt alles mit Uhrzeit auf', 'verliert beim Schach nur absichtlich', 'trinkt Kaffee schwarz', 'glaubt keiner Maschine und keinem Menschen ganz'],
    aussehen: 'Kurze graue Haare, Brille an einer Kette, karminroter Mantel auch im August, eine Ledertasche mit einem Notizbuch darin.',
    taetigkeiten: ['sitzt am Fenster und beobachtet die Dorfstraße', 'prüft als Ombudsfrau, ob Hain mit den Daten des Dorfs korrekt umgeht', 'spielt jeden Nachmittag Schach mit Yusuf', 'liest Krimis und findet die Fehler'],
    lore: 'Gitte war 31 Jahre bei der Kriminalpolizei Jena, zuletzt im Dezernat für digitale Beweismittel. 2038 ist sie nach Lindmoor gezogen, um in der Nähe ihrer Tochter Selma zu sein, der Dorfärztin. Der Dorfrat hat sie zur Datenschutz-Ombudsfrau gemacht, ehrenamtlich: Wer glaubt, dass Hain zu viel weiß, beschwert sich bei Gitte. 2041 waren es sieben Beschwerden. 2042 bisher eine, von ihr selbst. Gegen Unbekannt.',
    geheimnis: 'Sammelt seit Wochen, was nicht zusammenpasst: Fuhren ohne Eintrag, Sturmwarnungen ohne Wind, Kalles Bargeld.',
    gedanken: [
      g('5:30', '6:30', 'Zzz … 23:41 … zzz.'),
      g('6:30', '7:45', 'Hain sagte für gestern Nacht Sturm. Mein Thermometer hat sich nicht bewegt.'),
      g('7:45', '9:30', 'Lene, 7:31, Richtung Schule. Tobi, 7:38, rennend. Wanda, 7:20, mit dem Schal. Der Schal ist neu.'),
      g('9:30', '11:30', 'Wer nichts zu verbergen hat, löscht auch nichts. Wer löscht hier?'),
      g('11:30', '14:30', 'Selma sieht müde aus. Sie trägt etwas mit sich herum, das ihr nicht gehört.'),
      g('14:30', '16:30', 'Yusuf weiß etwas. Er spielt heute zu schlecht, sogar für ihn.'),
      g('16:30', '21:00', 'Im Krimi wäre es der Gärtner. Im echten Leben ist es immer der, der hilft.'),
      g('21:00', '23:00', 'Licht im Holzhof. Kein Eintrag im Bestandsfunk. Notiert.'),
      g('23:00', '5:30', 'Zzz … gegen Unbekannt … zzz.'),
    ],
  },
  ki: { name: 'Akte' },
  tempo: 1.6,
  schirm: 'karmin',
  start: { pos: OGi.bett.pos, hoehe: 9, blick: 'S', tu: 'bettschlaf', taetigkeit: 'Schläft' },
  tagesablauf: () => plan(gitte, [
    ['6:30', null, { tu: 'doomscrollen', taetigkeit: 'Wacht auf', welt: { item: 'hollmann', zustand: 'licht' } }],
    ['6:45', KLO.hollmann, { welt: { item: 'bett-gitte', zustand: 'leer' } }],
    ['7:00', OGi.herd, { dauer: 5 }],
    ['7:12', OGi.tisch],
    ['7:30', OGi.pult, { welt: [{ item: 'pult-gitte', zustand: 'an' }, { item: 'hollmann', zustand: 'dunkel' }] }],
    ['8:10', null, { tu: 'lesen', taetigkeit: 'Schreibt Uhrzeiten in ihr Notizbuch' }],
    ['8:40', null, { tu: 'sitzen', ki: 'Hain meldet für letzte Nacht Sturm, Böen bis 80. Die Station am Dorfrand meldet 12.', blase: 5 }],
    ['8:45', null, { denk: '80 und 12. Eins von beiden lügt.', blase: 3 }],
    ['9:30', null, { welt: { item: 'pult-gitte', zustand: 'aus' } }],
    ['10:15', OGi.paket, { taetigkeit: 'Spaziert zur Paketstation' }],
    ['10:25', null, { tu: 'stehen', blick: [57, 106], denk: 'Die Zapfsäule zeigt 2,19. Wie 2029. Manche Dinge lügen schön.', blase: 4 }],
    ['10:55', OGi.markt, { taetigkeit: 'Zum Markt am Lindenplatz' }],
    ['11:05', null, { tu: 'stehen', blick: [22, 112] }],
    ['11:50', OGi.herd, { taetigkeit: 'Geht nach Hause' }],
    ['12:05', null, { tu: 'kochen', dauer: 6 }],
    ['12:20', OGi.tisch],
    ['12:50', KLO.hollmann],
    ['13:05', OGi.sessel, { tu: 'schlafen', taetigkeit: 'Mittagsschlaf im Sessel' }],
    ['14:00', null, { tu: 'lesen', taetigkeit: 'Liest einen Krimi' }],
    ['14:58', OGi.schach, { taetigkeit: 'Geht zum Schach vor dem Café' }],
    ['15:05', null, { tu: 'reden', dauer: 3, sag: 'Weiß beginnt. Wie immer. Wie das Leben.', blase: 3.5 }],
    ['15:40', null, { tu: 'lachen', dauer: 2, sag: 'Schach. Schon wieder.', blase: 2.5 }],
    ['16:05', null, { tu: 'reden', dauer: 4, sag: 'Yusuf. Was hast du bei Moos gesehen, letzte Woche?', blase: 4 }],
    ['16:20', null, { denk: 'Er schaut auf seine Hände. Das ist eine Antwort.', blase: 3.5 }],
    ['17:15', OGi.pult, { taetigkeit: 'Zurück ans Fenster', welt: { item: 'pult-gitte', zustand: 'an' } }],
    ['18:10', OGi.herd, { tu: 'kochen', dauer: 6, welt: { item: 'hollmann', zustand: 'licht' } }],
    ['18:25', OGi.tisch],
    ['19:00', OGi.sessel],
    ['21:00', OGi.pult, { tu: 'sitzen', taetigkeit: 'Beobachtet die Dorfstraße im Dunkeln' }],
    ['22:30', KLO.hollmann, { taetigkeit: 'Geht schlafen', welt: { item: 'pult-gitte', zustand: 'aus' } }],
    ['22:50', OGi.bett, { welt: [{ item: 'bett-gitte', zustand: 'belegt' }, { item: 'hollmann', zustand: 'dunkel' }] }],
  ]),
};

// ------------------------------------------------------------------ Mira Feldmoos
// Vormittags im Forst. „Mira bringt Pilze“ (2:34 bis 3:16) und „Der verlorene Apfel“ (3:16 bis 4:21) aus dem alten
// Lindmoor laufen weiter: Mira muss vor 2:08 im Forst stehen und macht nach 4:21 bei (60, 62) weiter.
const OM = {
  bett: bett(MIH(1, 1), 'SO'),
  tisch: sitz(MIH(5, 5), MIH(4, 5), 'essen', 'Frühstück: ein Apfel und Kaffee'),
  mikroskop: steh(MIH(2, 4), MIH(2, 5), 'pruefen', 'Bestimmt Pilze unter dem Mikroskop'),
  tobi: steh(MIH(5, 2), MIH(4, 1), 'reden', 'Weckt Tobi'),
  kuehl: steh(MIH(1, 4), MIH(1, 5), 'stehen', 'Räumt Pilze in den Kühlschrank'),
};
export const mira = {
  ...altMira,
  aussehen: altMira.aussehen,
  profil: {
    typ: 'Pilzsammlerin und Myzel-Kartografin',
    alter: 37,
    charakter: ['neugierig', 'verträumt', 'redet mit Pilzen', 'mutig bei allem außer bei Gefühlen', 'hat immer zu viel in der Tasche'],
    aussehen: altMira.profil.aussehen,
    taetigkeiten: ['sammelt Pilze und wartet die Pilzsensoren im Forst', 'kartiert das Myzel des Lindmoorer Forsts', 'bringt Jorin jeden Tag Pilze', 'zieht Tobi groß, im Wechsel mit Ruben'],
    lore: 'Mira ist in Lindmoor geboren und nie weggegangen, nur einmal, für einen Sommer 2027 nach Erfurt. Sie war mit Ruben Voss verheiratet, seit 2038 sind sie geschieden und ziehen Tobi abwechselnd groß: Montag bis Mittwoch bei ihr, den Rest bei ihm. Sie kennt jeden Pilz des Forsts mit Namen und jeden Sensor mit Nummer. Jeden Tag macht sie den Umweg über Jorins Hütte, und jeden Tag nimmt sie sich vor, ihn zum Lindenfest einzuladen. Ines sagt, sie soll es endlich tun. Ihre KI heißt Morchel.',
    geheimnis: 'Tobi ist nicht Rubens Sohn, sondern der von Aurel Marin, ihrer ersten Liebe aus dem Sommer 2027. Aurel weiß es nicht.',
    gedanken: [
      g('5:30', '6:00', 'Zzz … Kaiserling … zzz.'),
      g('6:00', '7:45', 'Tobi schläft wie ein Stein. Wie sein … wie ich.'),
      g('7:45', '10:00', 'Steinpilze am Nordhang. Das Myzel ist dieses Jahr in Feierlaune.'),
      g('13:50', '15:30', 'Wieder nicht gefragt. Morgen. Ganz bestimmt morgen.'),
      g('15:30', '18:00', 'Ein Prüfer aus Erfurt, sagt Ines. Erfurt. Ich hab den Namen nicht gefragt. Ich will ihn nicht wissen.'),
      g('18:00', '22:00', 'Tobi hat heute dreimal „der Prüfer“ gesagt. Er hat ihn noch gar nicht gesehen.'),
      g('22:00', '5:30', 'Zzz … Morchel … zzz.'),
    ],
  },
  tempo: 1.7,
  schirm: 'gruen',
  start: { pos: OM.bett.pos, hoehe: 9, blick: 'SO', tu: 'bettschlaf', taetigkeit: 'Schläft' },
  tagesablauf: ({ k }) => plan(mira, woche(k, [
    ['6:00', null, { tu: 'strecken', dauer: 2, hoehe: 9, welt: { item: 'mira', zustand: 'licht' } }],
    ['6:10', KLO.mira, { welt: { item: 'bett-mira', zustand: 'leer' } }],
    ['6:35', OM.tobi, { dauer: 3, sag: 'Tobi! Schule! Der Roboter kann warten.', blase: 3.5 }],
    ['6:45', OM.tisch],
    ['7:00', null, { ki: 'Morgen, Mira. Sensor 14 am Pilzkreis meldet seit gestern Abend nichts mehr.', blase: 4.5 }],
    ['7:20', null, { tu: 'reden', dauer: 3, sag: 'Und iss was, bevor du gehst!', blase: 3 }],
    ['7:40', OM.kuehl, { tu: 'stehen', traegt: 'pilzkorb' }],
    ['8:30', steh([27, 57], [26, 58], 'sammeln', 'Sammelt Pilze am Südteich'), { taetigkeit: 'Geht in den Forst', traegt: 'pilzkorb', welt: { item: 'mira', zustand: 'dunkel' } }],
    ['8:55', steh([30, 49], [29, 49], 'hocken', 'Wartet einen Pilzsensor'), {}],
    ['9:05', null, { tu: 'pruefen', dauer: 5 }],
    ['9:35', steh([47, 50], [47, 49], 'sammeln', 'Sammelt Steinpilze für Jorin'), {}],
    // 2:08 bis 4:21: „Mira bringt Pilze“ und „Der verlorene Apfel“; danach steht sie bei (60, 62)
    ['13:53', da([60, 62])],
    ['14:45', OM.kuehl, { taetigkeit: 'Geht nach Hause', traegt: 'pilzkorb', welt: { item: 'mira', zustand: 'licht' } }],
    ['14:50', null, { traegt: null, tu: 'stehen' }],
    ['15:00', OM.mikroskop, { dauer: 0 }],
    ['16:10', KLO.mira],
    ['16:25', OM.mikroskop],
    ['17:30', OM.tisch, { tu: 'handy', taetigkeit: 'Schreibt mit Ines', ki: 'Ines: „Hast du ihn gefragt?“', blase: 3 }],
    ['17:40', null, { tu: 'sitzen', denk: 'Nein. Und morgen kommt noch einer aus Erfurt dazu.', blase: 3.5 }],
    ['18:20', OM.kuehl, { tu: 'kochen', taetigkeit: 'Brät Pilze für sich und Tobi' }],
    ['18:50', OM.tisch, { tu: 'essen' }],
    ['19:30', OM.mikroskop, { taetigkeit: 'Zeichnet die Myzelkarte nach' }],
    ['21:40', KLO.mira, { taetigkeit: 'Geht schlafen' }],
    ['22:00', OM.bett, { tu: 'doomscrollen', welt: { item: 'bett-mira', zustand: 'belegt' } }],
    ['22:30', null, { tu: 'bettschlaf', taetigkeit: 'Schläft', welt: { item: 'mira', zustand: 'dunkel' } }],
  ], {
    // Montag: Statt zu Jorin bringt sie die Pilze ins Gasthaus und sieht dort Aurel (faeden.js: „Das Tablett“)
    [MO]: [['11:50', '16:10', [
      ['11:53', da([40, 57])],
      ['13:34', steh(GH(9, 7), GH(9, 6), 'stehen', 'Bringt Ruben Pfifferlinge für die Küche'), { taetigkeit: 'Bringt Ruben Pfifferlinge ins Gasthaus', traegt: 'pilzkorb' }],
      ['13:35', null, { traegt: null }],
      ['16:35', OM.mikroskop, { taetigkeit: 'Geht nach Hause. Schnell.', welt: { item: 'mira', zustand: 'licht' } }],
      ['16:45', null, { tu: 'stehen', denk: 'Fünfzehn Jahre. Er hat sich nicht verändert. Doch. Die Brille.', blase: 4 }],
      ['16:50', null, { tu: 'pruefen' }],
    ]], ['16:10', '16:30', []], ['17:30', '17:45', [
      ['17:30', OM.tisch, { tu: 'handy', taetigkeit: 'Schreibt mit Ines', ki: 'Ines: „Du hast ihn gesehen. Reden wir?“', blase: 3.5 }],
      ['17:40', null, { tu: 'sitzen', denk: 'Nein. Nicht reden. Nicht heute. Nicht diese Woche.', blase: 3.5 }],
    ]]],
    // Sonntag: vom Forst direkt in den Dorfrat, sie kommt zu spät
    [SO]: [['14:00', '18:20', [
      ['13:56', RAT.mira, { los: true, traegt: 'pilzkorb', taetigkeit: 'Geht vom Forst direkt zum Dorfrat', taetigkeitDort: 'Kommt zu spät in den Dorfrat, mit dem Pilzkorb' }],
      ['17:50', OM.kuehl, { los: true, traegt: 'pilzkorb', taetigkeit: 'Geht nach Hause', welt: { item: 'mira', zustand: 'licht' } }],
      ['17:52', null, { traegt: null, tu: 'stehen', denk: 'Er hat es vor allen gesagt: befangen. Für mich hat er das nie getan. Doch. Heute.', blase: 4.5 }],
    ]]],
    // Samstag: Sie wartet unter der Linde auf Aurel und sagt es ihm (faeden.js)
    [SA]: [['14:45', '18:51', [
      ['16:25', steh([31, 111], [30, 112], 'stehen', 'Wartet unter der Linde'), { taetigkeit: 'Geht zur Linde. Heute sagt sie es ihm.' }],
      ['19:20', OM.tisch, { tu: 'essen', taetigkeit: 'Isst allein' }],
      ['19:10', OM.kuehl, { tu: 'kochen', traegt: null, taetigkeit: 'Geht nach Hause. Tobi ist bei Ruben.', welt: { item: 'mira', zustand: 'licht' } }],
    ]]],
  })),
};

// ------------------------------------------------------------------ Tobi Voss (Montag bis Mittwoch bei Mira)
const OT = {
  bett: bett(MIH(4, 1), 'SO'),
  roboter: steh(MIH(5, 2), MIH(4, 2), 'schrauben', 'Baut an seinem Greifarm'),
  essen: steh(MIH(3, 4), MIH(4, 5), 'stehessen', 'Frühstück im Stehen'),
  pult: sitz(LH(3, 10), LH(3, 9), 'sitzen', 'Unterricht in der Dorfschule'),
  schaukel: steh([12, 116], [12, 115], 'stehen', 'Pause auf dem Schulhof'),
  tisch: sitz(MIH(5, 5), MIH(4, 5), 'sitzhandy', 'Spielt online mit „lindmoor_finn“'),
};
// Donnerstag bis Sonntag wohnt Tobi bei Ruben im Haus Voss
const OT2 = {
  bett: bett(VO(5, 1), 'SO'),
  basteln: steh(VO(5, 2), VO(5, 3), 'schrauben', 'Baut am Greifarm, in seinem Zimmer bei Papa'),
  kante: { pos: VO(5, 1), hoehe: 7, blick: VO(5, 2), tu: 'sitzhandy', taetigkeit: 'Spielt online mit „lindmoor_finn“' },
  essen: steh(VO(2, 2), VO(1, 3), 'stehessen', 'Frühstück mit Papa'),
  gasthaus: sitz(GH(11, 9), GH(11, 10), 'essen', 'Isst bei Papa im Gasthaus'),
  bach: steh([33, 145], [32, 146], 'hocken', 'Sucht mit Lene Frösche am Lindbach'),
};
const START_VOSS = { pos: OT2.bett.pos, hoehe: 9, blick: 'SO', tu: 'bettschlaf', taetigkeit: 'Schläft bei Papa' };
// Nachmittag und Abend bei Ruben (Donnerstag bis Sonntag)
const tobiAbendVoss = (k) => [
  ['15:30', KLO.voss],
  ['15:45', OT2.basteln, { tu: 'pruefen', taetigkeit: 'Testet den Greifarm' }],
  ['17:30', null, { tu: 'schrauben', ki: k === DO ? 'Greifarm: zwei Pilze, vier Sekunden. Neuer Rekord.' : 'Servo drei läuft. Endlich.', blase: 3.5 }],
  ['18:40', OT2.gasthaus, { taetigkeit: 'Abendessen bei Papa im Gasthaus', welt: { item: 'pult-tobi', zustand: 'aus' } }],
  ['18:50', null, { tu: 'essen', dauer: 8 }],
  ['19:30', OT2.kante, { taetigkeit: 'Spielt online mit „lindmoor_finn“', welt: { item: 'pult-tobi', zustand: 'an' } }],
  ...(k === FR ? [
    // Freitag: lindmoor_finn schickt eine Simulation der Abstimmung
    ['20:18', null, { tu: 'sitzhandy', ki: 'Lötzinn: lindmoor_finn schickt eine Datei: „Abstimmung, Simulation“. Ergebnis: elf zu neun.', blase: 5 }],
    ['20:30', null, { tu: 'sitzhandy', denk: 'Elf zu neun. Und Finn wohnt … über dem Café? Der ist gar nicht aus Jena!', blase: 4.5 }],
  ] : [
    ['20:15', null, { tu: 'sitzlachen', dauer: 3, sag: 'Finn! Wie hast du das gemacht?!', blase: 3 }],
    ['20:20', null, { tu: 'sitzhandy' }],
  ]),
  ['21:15', KLO.voss, { taetigkeit: 'Zähneputzen', welt: { item: 'pult-tobi', zustand: 'aus' } }],
  ['21:30', OT2.bett, { tu: 'doomscrollen', welt: { item: 'bett-tobi', zustand: 'belegt' } }],
  ['22:05', null, { tu: 'bettschlaf', taetigkeit: 'Schläft' }],
];
// Freitag: Schultag, aber er wacht bei Papa auf
const tobiSchultagVoss = (grund) => [
  ['6:42', null, { tu: 'liegen', hoehe: 9, sag: 'Noch fünf Minuten, Papa …', blase: 2.5 }],
  ['6:55', KLO.voss, { welt: { item: 'bett-tobi', zustand: 'leer' } }],
  ['7:10', OT2.essen],
  ['7:25', null, { tu: 'reden', dauer: 3, sag: 'Papa, darf ich den Prüfer was fragen? Nur eine Sache!', blase: 3.5 }],
  ...grund.filter(e => L(e[0]) >= L('8:05') && L(e[0]) < L('13:10')),
  ['13:10', OT2.basteln, { taetigkeit: 'Nach der Schule zu Papa', welt: { item: 'pult-tobi', zustand: 'an' } }],
  ...tobiAbendVoss(FR),
];
// Samstag (und vorerst Sonntag): keine Schule
const tobiFreiVoss = (k) => [
  ['8:00', null, { tu: 'liegen', hoehe: 9, taetigkeit: 'Schläft aus, es ist Wochenende' }],
  ['8:20', KLO.voss, { welt: { item: 'bett-tobi', zustand: 'leer' } }],
  ['8:40', OT2.essen, { taetigkeit: 'Frühstück, allein, Papa ist schon im Gasthaus' }],
  ['9:10', OT2.basteln, { welt: { item: 'pult-tobi', zustand: 'an' } }],
  ['11:30', null, { tu: 'pruefen', dauer: 6 }],
  ['12:30', OT2.gasthaus, { taetigkeit: 'Mittagessen bei Papa im Gasthaus', welt: { item: 'pult-tobi', zustand: 'aus' } }],
  ['12:40', null, { tu: 'essen', dauer: 8 }],
  ['13:40', OT2.bach, { taetigkeit: 'Zum Lindbach, zu Lene' }],
  ['14:35', null, { tu: 'stehen' }],
  ...tobiAbendVoss(k),
];
// Sonntag: Lindenfest, Dorfrat (zum ersten Mal stimmt er mit), danach fragt er Aurel unter der Linde (faeden.js)
const tobiSonntag = [
  ['8:00', null, { tu: 'liegen', hoehe: 9, taetigkeit: 'Schläft aus, es ist Sonntag' }],
  ['8:20', KLO.voss, { welt: { item: 'bett-tobi', zustand: 'leer' } }],
  ['8:40', OT2.essen, { taetigkeit: 'Frühstück, allein, Papa ist schon im Gasthaus' }],
  ['9:10', OT2.basteln, { tu: 'pruefen' }],
  ['10:40', FEST.tobi, { taetigkeit: 'Zum Lindenfest' }],
  ['12:20', OT2.gasthaus, { los: true, taetigkeit: 'Mittagessen bei Papa im Gasthaus' }],
  ['12:50', null, { tu: 'essen', dauer: 8 }],
  ['13:40', OT2.bach, { taetigkeit: 'Zum Lindbach' }],
  ['14:00', null, { tu: 'stehen', denk: 'Mama, Papa, Oma, alle stimmen heute ab. Und ich. Zum ersten Mal.', blase: 4 }],
  ['14:55', RAT.tobi, { taetigkeit: 'Geht zum Dorfrat. Zum ersten Mal darf er mitstimmen.' }],
  ['17:45', steh([31, 111], [30, 112], 'stehen', 'Wartet unter der Linde auf den Prüfer'), { los: true, taetigkeit: 'Geht nach dem Dorfrat zur Linde' }],
  ['19:50', OT2.gasthaus, { los: true, taetigkeit: 'Abendessen bei Papa im Gasthaus' }],
  ['20:05', null, { tu: 'essen', dauer: 8 }],
  ['20:40', OT2.kante, { taetigkeit: 'Schreibt lindmoor_finn', welt: { item: 'pult-tobi', zustand: 'an' } }],
  ['20:50', null, { tu: 'sitzhandy', denk: 'Zwei Papas. Ich hab ganz viele Fragen. Für beide.', blase: 4 }],
  ['21:15', KLO.voss, { taetigkeit: 'Zähneputzen', welt: { item: 'pult-tobi', zustand: 'aus' } }],
  ['21:30', OT2.bett, { tu: 'doomscrollen', welt: { item: 'bett-tobi', zustand: 'belegt' } }],
  ['22:05', null, { tu: 'bettschlaf', taetigkeit: 'Schläft' }],
];
export const tobi = {
  id: 'tobi', name: 'Tobi Voss', art: 'mensch',
  aussehen: vorlage('dorfkind', {
    koerper: 'schmal', haut: 'rosig', haar: { stil: 'wuschel', farbe: 'dunkelbraun' },
    oberteil: { stil: 'pullover', farbe: 'tuerkis' }, hose: { stil: 'hose', farbe: 'nacht' }, schuhe: 'weiss',
    extras: ['rucksack:rot'],
  }),
  profil: {
    typ: 'Schüler, Roboterbastler',
    alter: 14,
    charakter: ['begeistert sich in Sekunden', 'redet schneller, als er denkt', 'kann nicht stillsitzen, außer beim Löten', 'will alles aufschrauben', 'ist nett zu Robotern, als wären sie Hunde'],
    aussehen: 'Wuschelige dunkle Haare, schmal und schnell gewachsen, türkiser Pullover mit Lötbrandloch, roter Rucksack voller Kabel.',
    taetigkeiten: ['geht in die Dorfschule (der Älteste von sieben)', 'baut Roboter aus Fahrradteilen', 'spielt abends online mit einem Freund namens „lindmoor_finn“', 'darf am Sonntag zum ersten Mal mit abstimmen'],
    lore: 'Tobi wohnt Montag bis Mittwoch bei seiner Mutter Mira und den Rest der Woche bei seinem Vater Ruben im Haus Voss an der Lindenstraße. Bei der Robotik-Olympiade Thüringen 2041 wurde er Zweiter mit einem Greifarm, der Pilze sortieren kann, wenn man ihm sehr viel Zeit lässt. Seine Oma Hanne findet, er sieht seinem Vater kein bisschen ähnlich. Sie sagt es nicht laut. Am Sonntag darf er mit vierzehn zum ersten Mal im Dorfrat mitstimmen und hat sich noch nicht entschieden.',
    geheimnis: 'Er weiß nichts. Er findet den Prüfer aus Erfurt sofort großartig.',
    gedanken: [
      g('5:30', '6:40', 'Zzz … Servo drei … zzz.'),
      g('6:40', '7:40', 'Noch fünf Minuten. Oder zehn. Der Greifarm hat heute Nacht einen Pilz gehalten! Drei Sekunden!'),
      g('7:40', '12:30', 'Darf eine KI abstimmen? Ich weiß nicht. Darf ein Greifarm? Der ist dümmer als Krume.'),
      g('12:30', '15:00', 'Ein KI-Prüfer! Mit einem Prüfkoffer! Ich muss den sehen.'),
      g('15:00', '19:00', 'Wenn der Greifarm zwei Pilze schafft, nehme ich ihn Sonntag mit zur Abstimmung.'),
      g('19:00', '22:00', 'lindmoor_finn ist so gut. Der wohnt bestimmt in Jena.'),
      g('22:00', '5:30', 'Zzz … elf zu neun … zzz.'),
    ],
  },
  ki: { name: 'Lötzinn' },
  tempo: 2.1,
  schirm: 'rot',
  start: { pos: OT.bett.pos, hoehe: 9, blick: 'SO', tu: 'bettschlaf', taetigkeit: 'Schläft' },
  // Montag bis Donnerstag wacht er bei Mira auf, Freitag bis Sonntag bei Ruben. Donnerstag schläft er schon bei Ruben.
  startFuer: ({ k }) => tobiBeiMira(k) ? tobi.start : k === DO ? { ...tobi.start, anschluss: true } : START_VOSS,
  tagesablauf: (ctx) => plan({ ...tobi, start: tobi.startFuer(ctx) }, woche(ctx.k, [
    ['6:42', null, { tu: 'liegen', hoehe: 9, sag: 'Noch fünf Minuten …', blase: 2.5 }],
    ['6:55', KLO.mira, { welt: { item: 'bett-tobi-mira', zustand: 'leer' } }],
    ['7:10', OT.essen],
    ['7:25', null, { tu: 'reden', dauer: 3, sag: 'Mama, weißt du, wie ein KI-Prüfer arbeitet?', blase: 3.5 }],
    ['7:35', OT.roboter, { dauer: 3 }],
    ['8:05', OT.pult, { taetigkeit: 'Rennt zur Schule' }],
    ['9:45', null, { tu: 'reden', dauer: 3, sag: 'Ich glaub, Hain sollte abstimmen. Aber nur bei Strom und Wetter.', blase: 4 }],
    ['10:30', OT.schaukel, { taetigkeit: 'Pause auf dem Schulhof' }],
    ['10:40', null, { tu: 'reden', dauer: 3, sag: 'Lene, wetten, mein Greifarm kann dich hochheben?', blase: 3.5 }],
    ['10:55', OT.pult, { taetigkeit: 'Zurück in den Unterricht' }],
    ['12:35', KLO.lindenhaus],
    ['13:10', OT.roboter, { taetigkeit: 'Geht nach Hause, zu Mama' }],
    ['14:40', null, { tu: 'schrauben', ki: 'Servo drei zieht 40 Milliampere zu viel.', blase: 3 }],
    ['15:30', KLO.mira],
    ['15:45', OT.roboter, { tu: 'pruefen', taetigkeit: 'Testet den Greifarm' }],
    ['17:30', OT.roboter, { tu: 'schrauben' }],
    ['18:50', OT.essen, { taetigkeit: 'Isst Pilzpfanne', tu: 'stehessen' }],
    ['19:20', OT.tisch, { taetigkeit: 'Spielt online mit „lindmoor_finn“' }],
    ['20:15', null, { tu: 'sitzlachen', dauer: 3, sag: 'Finn! Wie hast du das gemacht?!', blase: 3 }],
    ['20:20', null, { tu: 'sitzhandy' }],
    ['21:15', KLO.mira, { taetigkeit: 'Zähneputzen' }],
    ['21:30', OT.bett, { tu: 'doomscrollen', welt: { item: 'bett-tobi-mira', zustand: 'belegt' } }],
    ['22:05', null, { tu: 'bettschlaf', taetigkeit: 'Schläft' }],
  ], {
    // Mittwoch: Nach der Schule läuft er im Regen ins Gasthaus und setzt sich neben den Prüfer
    [MI]: [['12:50', '15:45', [
      ['13:30', sitz(GH(7, 10), GH(7, 9), 'sitzen', 'Sitzt neben dem Prüfer'), { taetigkeit: 'Läuft nach der Schule ins Gasthaus, zum Prüfer' }],
      ['14:40', OT.roboter, { los: true, taetigkeit: 'Rennt nach Hause, zu Mama' }],
      ['15:40', null, { tu: 'schrauben', denk: 'Er hat gesagt, ich soll Fragen stellen. Wie er. Ich hab ganz viele.', blase: 4 }],
    ]]],
    [DO]: [['13:10', '5:29', [
      ['13:40', OT2.basteln, { taetigkeit: 'Donnerstag: nach der Schule zu Papa', welt: { item: 'pult-tobi', zustand: 'an' } }],
      ...tobiAbendVoss(DO),
    ]]],
    [FR]: tobiSchultagVoss,
    [SA]: () => tobiFreiVoss(SA),
    [SO]: () => tobiSonntag,
  })),
};

// ------------------------------------------------------------------ Kalle Strunk
const OK = {
  bett: bett(KA(1, 1), 'SO'),
  ofen: steh(KA(3, 4), KA(3, 5), 'kochen', 'Brät Eier'),
  tisch: sitz(KA(5, 5), KA(4, 5), 'essen', 'Frühstück: Leberwurstbrot (von Krume, aber das sagt er nicht)'),
  werkbank: steh(KA(4, 2), KA(4, 1), 'schnitzen', 'Baut am Modell des Sägewerks Moorbach'),
  kran: { pos: [70, 136], hoehe: 140, blick: [70, 139], tu: 'sitzen', taetigkeit: 'Sitzt in der Kabine des Krans' },
  fuss: steh([68, 137], [69, 136], 'stehen', 'Am Fuß des Krans'),
  holzhof: steh([72, 139], [73, 138], 'pruefen', 'Prüft die Stapel im Holzhof'),
  stammtisch: sitz(GH(13, 8), GH(13, 7), 'essen', 'Mittagstisch im Gasthaus, rechts neben Gerolds Platz'),
  tresen: steh(GH(8, 7), GH(8, 6), 'stehen', 'Bier am Tresen'),
  abendGH: sitz(GH(13, 8), GH(13, 7), 'essen', 'Abendessen und Stammtisch im Gasthaus'),
  container: steh([73, 140], [74, 139], 'trinken', 'Wartet am Werkstattcontainer, bis das Dorf schläft'),
  skat: sitz([53, 133], [52, 134], 'sitzen', 'Skat mit Bernd auf der Gartenbank, wie jeden Donnerstag seit 1998'),
};
const KALLE_STAMM = {
  [MO]: 'Noch sechs Tage, dann redet der Computer mit. Prost.',
  [DI]: 'Apfelschorle. Ja, Ruben, Apfelschorle. Frag nicht.',
  [MI]: 'Kein Gerold heute? Husten? Dann ist ja mal Ruhe am Tisch.',
  [FR]: 'Wieder Apfelschorle. Ich werd alt, Ruben.',
};
// Kalles Abende: Stammtisch (Montag, Mittwoch), Stammtisch und danach Nachtfuhre (Dienstag, Freitag),
// Skat bei Bernd (Donnerstag), Samstag nur halber Tag am Kran
const kalleStammtisch = (k, fuhre) => [
  ['18:05', OK.abendGH, { taetigkeit: 'Feierabend: zum Essen ins Gasthaus' }],
  ['18:15', null, { tu: 'essen', dauer: 10 }],
  ['19:45', null, { tu: 'sitzreden', dauer: 3, sag: KALLE_STAMM[k], blase: 3.5 }],
  // Mittwoch streitet er mit Bernd, das dauert (faeden.js)
  // Montag fragt er den Prüfer aus, Mittwoch streitet er mit Bernd, das dauert (faeden.js)
  ...(k === MI ? [['21:15', KLO.gasthaus], ['21:30', OK.werkbank, { los: true, taetigkeit: 'Geht nach Hause, wütend' }]]
    : k === MO ? [['21:10', KLO.gasthaus], ['21:20', OK.werkbank, { los: true, taetigkeit: 'Geht nach Hause' }]] : [['20:20', KLO.gasthaus]]),
  ...(fuhre ? [
    ['20:30', OK.container, { los: true, taetigkeit: 'Geht zum Holzhof, „noch was nachsehen“' }],
    ['22:10', null, { tu: 'stehen', denk: 'Licht aus bei Gitte. Licht aus bei Bernd. Gleich.', blase: 3.5 }],
    ['23:20', OK.fuss, { taetigkeit: 'Nachtfuhre: zum Kran, ohne Licht' }],
    // Freitag: Wiebke fragt am Kranfuß, ob das die letzte Fuhre ist (faeden.js)
    ...(k === FR ? [
      ['1:05', OK.kran, { los: true, tempo: .7, taetigkeit: 'Belädt Kiepe und Kraxe, zum letzten Mal' }],
      ['1:20', null, { sag: 'Kiepe, stillhalten. Die letzte. Wirklich die letzte.', blase: 3 }],
      ['1:45', OK.fuss, { tempo: .7 }],
      ['1:55', OK.tisch, { los: true, taetigkeit: 'Geht nach Hause' }],
      ['3:45', null, { tu: 'lesen', taetigkeit: 'Zählt Bargeld am Küchentisch', denk: 'Zweihundert. Die letzten. Morgen kauf ich mein Brot selbst.', blase: 4, welt: { item: 'kalle', zustand: 'licht' } }],
      ['4:00', OK.bett, { taetigkeit: 'Schläft', welt: [{ item: 'bett-kalle', zustand: 'belegt' }, { item: 'kalle', zustand: 'dunkel' }] }],
    ] : [
      ['23:30', OK.kran, { tempo: .7, taetigkeit: 'Belädt nachts Kiepe und Kraxe' }],
      ['23:50', null, { sag: 'Kiepe, stillhalten. Das ist Holz, kein Gummi.', blase: 3 }],
      ['0:40', OK.fuss, { tempo: .7 }],
      ['0:50', OK.tisch, { los: true, taetigkeit: 'Geht nach Hause' }],
      ['2:50', null, { tu: 'lesen', taetigkeit: 'Zählt Bargeld am Küchentisch', denk: 'Zweihundert. Bar. Für eine Nacht.', blase: 3.5, welt: { item: 'kalle', zustand: 'licht' } }],
      ['3:05', OK.bett, { taetigkeit: 'Schläft', welt: [{ item: 'bett-kalle', zustand: 'belegt' }, { item: 'kalle', zustand: 'dunkel' }] }],
    ]),
  ] : [
    k === MI || k === MO ? null : ['20:40', OK.werkbank, { los: true, taetigkeit: 'Geht nach Hause' }],
    ['22:00', null, { tu: 'schnitzen', welt: { item: 'kalle', zustand: 'licht' } }],
    ['22:20', OK.bett, { taetigkeit: 'Schläft', welt: [{ item: 'bett-kalle', zustand: 'belegt' }, { item: 'kalle', zustand: 'dunkel' }] }],
  ]),
];
export const kalle = {
  id: 'kalle', name: 'Kalle Strunk', art: 'mensch',
  aussehen: vorlage('waldarbeiter', {
    koerper: 'kraeftig', haut: 'rosig', haar: { stil: 'glatze', farbe: 'grau' }, bart: 'stoppel',
    oberteil: { stil: 'kariert', farbe: 'blau', farbe2: 'schwarz' }, hose: { stil: 'latzhose', farbe: 'grau' },
    kopf: { stil: 'muetze', farbe: 'orange' }, schuhe: 'leder',
  }),
  profil: {
    typ: 'Kranführer am Holzhof der Genossenschaft',
    alter: 61,
    charakter: ['laut', 'gutmütig, bis es um Roboter geht', 'zahlt bar', 'kann nicht verlieren, außer beim Skat gegen Bernd', 'gibt nie zu, dass er etwas mag', 'hat als Einziger im Dorf keine persönliche KI'],
    aussehen: 'Glatze unter einer orangen Wollmütze, Stoppelbart, blau karierte Holzfällerjacke, graue Latzhose voller Hydrauliköl.',
    taetigkeiten: ['fährt den Kran am Holzhof', 'bringt Jonte das Kranfahren bei', 'sitzt mittags im Gasthaus neben Gerold', 'spielt donnerstags Skat mit Bernd', 'baut abends ein Modell des alten Sägewerks'],
    lore: 'Kalle hat 28 Jahre im Sägewerk Moorbach gearbeitet, bis 2034 die Roboter kamen. Er war der Letzte, der gehen musste, weil er als Einziger den alten Kran fahren konnte, und als der Kran verkauft wurde, kaufte ihn die Genossenschaft und Kalle gleich mit. Er ist gegen jede KI-Stimme, laut und überall. Er war mit Wiebke verheiratet, seit 2036 nicht mehr. Er ist Wandas Patenonkel und Bernds Skatbruder seit 1998. Mit Krume, dem Bäckerroboter, führt er eine Dauerfehde: Er kauft kein Brot, das ein Roboter geknetet hat. In seinem Kühlschrank liegt trotzdem immer eins.',
    geheimnis: 'Lädt nachts mit dem Kran das Holz für Gerolds Fuhren in die Stille Zone. Er finanziert damit die Roboter, die ihn ersetzt haben. Er wird in Bargeld bezahlt.',
    gedanken: [
      g('5:30', '6:15', 'Zzz … Hebel links … zzz.'),
      g('6:15', '7:30', 'Leberwurst. Brot. Das Brot ist einfach da. Ich hab es nicht gekauft.'),
      g('7:30', '12:00', 'Ein Kran braucht einen Menschen. Noch. Der da oben im Kopf braucht keinen.'),
      g('12:00', '13:30', 'Gerold hustet. Ich sag nichts. Er sagt auch nichts. So läuft das.'),
      g('13:30', '17:00', 'Der Junge hat Gefühl im Handgelenk. Jonte. Der wird gut. Wenn sie ihn lassen.'),
      g('17:00', '22:00', 'Eine Stimme für eine Maschine. Dann hätte das Sägewerk auch abstimmen dürfen, ob es mich rauswirft.'),
      g('22:00', '5:30', 'Zzz … der zweite Wecker … zzz.'),
    ],
  },
  tempo: 1.8,
  schirm: 'anthrazit',
  start: { pos: OK.bett.pos, hoehe: 9, blick: 'SO', tu: 'bettschlaf', taetigkeit: 'Schläft' },
  tagesablauf: ({ k }) => plan(kalle, woche(k, [
    ['6:15', null, { tu: 'liegen', hoehe: 9, taetigkeit: 'Der Wecker mit Glocke klingelt', sag: 'Ja doch!', blase: 2, welt: { item: 'kalle', zustand: 'licht' } }],
    ['6:25', KLO.kalle, { welt: { item: 'bett-kalle', zustand: 'leer' } }],
    ['6:45', OK.ofen, { dauer: 5 }],
    ['6:58', OK.tisch],
    ['7:30', OK.fuss, { taetigkeit: 'Geht zum Holzhof', welt: { item: 'kalle', zustand: 'dunkel' } }],
    ['7:40', OK.kran, { taetigkeit: 'Klettert in die Kabine', tempo: .7 }],
    ['9:30', null, { tu: 'reden', dauer: 3, sag: 'Jonte! Langsam ablassen! Das ist Holz, kein Gummi!', blase: 3.5 }],
    ['10:15', OK.fuss, { taetigkeit: 'Klettert herunter, Pause', tempo: .7 }],
    ['10:30', KLO.holzhof],
    ['10:45', OK.holzhof, { tu: 'trinken', dauer: 4 }],
    ['11:00', OK.fuss],
    ['11:10', OK.kran, { tempo: .7 }],
    ['11:45', OK.fuss, { tempo: .7 }],
    ['12:15', OK.stammtisch, { taetigkeit: 'Geht zum Mittagstisch ins Gasthaus' }],
    ['12:30', null, { tu: 'essen', dauer: 12 }],
    ['12:58', null, { tu: 'reden', dauer: 3, sag: 'Hain soll abstimmen? Dann stimmt nächstes Jahr der Kran ab. Und der Toaster.', blase: 4 }],
    ['13:30', OK.fuss, { taetigkeit: 'Zurück zum Holzhof' }],
    ['14:05', OK.kran, { tempo: .7 }],
    ['15:30', null, { denk: fuhrnacht(k) ? 'Heute Nacht wieder. Gleich nach dem Stammtisch.' : 'Heute Nacht schlaf ich. Durch. Bis sechs.', blase: 3 }],
    ['16:30', OK.fuss, { tempo: .7 }],
    ['16:45', OK.holzhof, { taetigkeit: 'Kontrolliert die Stapel' }],
    ['17:45', OK.werkbank, { taetigkeit: 'Feierabend, geht nach Hause', welt: { item: 'kalle', zustand: 'licht' } }],
    ['18:30', OK.ofen, { tu: 'kochen', dauer: 6 }],
    ['18:45', OK.tisch],
    ['19:30', OK.werkbank],
    ['21:00', KLO.kalle],
    ['21:20', OK.tisch, { tu: 'sitzen', taetigkeit: 'Zählt Bargeld am Küchentisch' }],
    ['21:40', null, { tu: 'lesen', denk: 'Zweihundert. Für eine Nacht. Ich hab mal für zweihundert eine Woche gearbeitet.', blase: 4 }],
    ['22:00', OK.bett, { taetigkeit: 'Schläft', welt: [{ item: 'bett-kalle', zustand: 'belegt' }, { item: 'kalle', zustand: 'dunkel' }] }],
  ], {
    [MO]: [['17:45', '5:29', kalleStammtisch(MO)]],
    // Dienstag: Mittags fragt ihn der Prüfer aus (faeden.js), er bleibt länger sitzen
    [DI]: [['13:30', '14:06', [['14:15', OK.fuss, { los: true, taetigkeit: 'Zurück zum Holzhof' }], ['14:50', OK.kran, { tempo: .7 }]]], ['17:45', '5:29', kalleStammtisch(DI, true)]],
    [MI]: [['17:45', '5:29', kalleStammtisch(MI)]],
    [FR]: [['17:45', '5:29', kalleStammtisch(FR, true)]],
    // Donnerstag: Skat bei Bernd, auf seiner Gartenbank
    [DO]: [['19:00', '5:29', [
      ['19:00', OK.skat, { los: true, taetigkeit: 'Geht zum Skat bei Bernd' }],
      ['21:50', OK.bett, { los: true, taetigkeit: 'Geht nach Hause, schlafen', welt: [{ item: 'bett-kalle', zustand: 'belegt' }, { item: 'kalle', zustand: 'dunkel', t: L('22:40') }] }],
    ]]],
    // Samstag: erst Brot kaufen, offen, bei Krume (faeden.js). Kran nur bis Mittag, dann zu Hause am Modell.
    [SA]: [['6:45', '7:41', [
      ['7:35', steh(im('backstube', 2, 6), im('backstube', 3, 5), 'stehen', 'Kauft Brot bei Krume. Offen.'), { taetigkeit: 'Samstag: geht Brot kaufen, zum ersten Mal selbst' }],
      ['8:35', OK.fuss, { los: true, taetigkeit: 'Zum Holzhof' }],
      ['9:15', OK.kran, { tempo: .7, taetigkeit: 'Klettert in die Kabine' }],
    ]], ['13:30', '17:45', [
      ['13:30', OK.werkbank, { taetigkeit: 'Samstag: Feierabend am Mittag', welt: { item: 'kalle', zustand: 'licht' } }],
      ['15:00', null, { tu: 'schnitzen', denk: 'Das Sägewerk, Maßstab eins zu fünfzig. Mit Kran. Ohne Roboter.', blase: 4 }],
    ]]],
    // Sonntag: kein Kran. Lindenfest, Mittag im Gasthaus, dann sagt er es im Dorfrat (faeden.js)
    [SO]: [['7:30', '18:30', [
      ['8:30', OK.werkbank, { taetigkeit: 'Sonntag. Baut am Modell des Sägewerks' }],
      ['10:40', FEST.kalle, { taetigkeit: 'Geht zum Lindenfest', welt: { item: 'kalle', zustand: 'dunkel' } }],
      ['11:30', null, { tu: 'stehen', denk: 'Heute sag ich es. Vor allen. Dann ist es raus.', blase: 3.5 }],
      ['12:15', OK.stammtisch, { taetigkeit: 'Mittagessen im Gasthaus' }],
      ['12:30', null, { tu: 'essen', dauer: 12 }],
      ['14:50', RAT.kalle, { taetigkeit: 'Geht zum Dorfrat' }],
      ['17:45', OK.werkbank, { los: true, taetigkeit: 'Geht nach Hause. Allein.', welt: { item: 'kalle', zustand: 'licht' } }],
      ['18:10', null, { tu: 'schnitzen', denk: 'Raus ist raus. Jetzt bin ich leichter. Und ärmer.', blase: 3.5 }],
    ]]],
  })),
};

// ------------------------------------------------------------------ Wiebke Stamer (schläft tagsüber)
const OWi = {
  bett: bett(WI(1, 1), 'SO'),
  pult: sitz(WI(4, 2), WI(4, 1), 'lesen', 'Plant die Fuhren der Nacht'),
  sofa: sitz(WI(1, 5), WI(1, 4), 'sitzen', 'Kaffee auf dem Sofa'),
  kuehl: steh(WI(3, 4), WI(3, 5), 'kochen', 'Macht Kaffee und Brote'),
  holzhof: steh([66, 140], [65, 139], 'pruefen', 'Prüft die Akkus von Kiepe und Kraxe'),
  hof: steh([72, 139], [73, 138], 'stehen', 'Im Holzhof'),
  hain: steh([64, 104], [65, 107], 'stehen', 'Bleibt vor dem Hain-Haus stehen'),
  rand: steh([78, 144], [79, 144], 'stehen', 'Läuft mit der Fuhre nach Osten'),
};
// Fuhrnacht (Dienstag, Freitag): Wiebke läuft mit Kiepe und Kraxe bis an den Rand der Karte, Route Süd
const wiebkeFuhre = (k) => [
  ['21:40', null, { welt: [{ item: 'pult-wiebke', zustand: 'aus' }, { item: 'wiebke', zustand: 'dunkel' }] }],
  ...(k === DI ? [
    ['22:10', OWi.hain, { taetigkeit: 'Geht zur Nachtschicht' }],
    ['22:11', null, { denk: 'Gerold. Um diese Zeit. Allein im Hain-Haus.', blase: 4 }],
    ['22:16', null, { ki: 'Soll ich das notieren, Wiebke?', blase: 2.5 }],
    ['22:18', null, { sag: 'Nein, Funzel. Wir haben nichts gesehen.', blase: 3 }],
  ] : []),
  k === FR ? ['23:15', OWi.holzhof, { taetigkeit: 'Zur Nachtschicht in den Holzhof, heute früher' }]
    : ['23:35', OWi.holzhof, { los: k !== DI, taetigkeit: 'Zur Nachtschicht in den Holzhof' }],
  ['23:45', null, { tu: 'pruefen', ki: 'Kiepe 94 Prozent, Kraxe 91. Route Süd gespeichert. Hain meldet Sturm.', blase: 4 }],
  [k === FR ? '1:30' : '0:30', OWi.rand, { taetigkeit: 'Läuft mit der Fuhre nach Osten, zur Grenze der Stillen Zone' }],
  [k === FR ? '1:45' : '1:00', null, { versteckt: true, taetigkeit: 'Unterwegs mit der Fuhre, Route Süd' }],
  ['3:05', null, { versteckt: false, taetigkeit: 'Zurück von der Fuhre' }],
  ['3:25', OWi.hof, { taetigkeit: 'Nachtschicht im Holzhof' }],
];
export const wiebke = {
  id: 'wiebke', name: 'Wiebke Stamer', art: 'mensch',
  aussehen: altWiebke.aussehen, kleider: altWiebke.kleider, stirnlampe: true,
  profil: {
    typ: 'Nachtdisponentin der Forstgenossenschaft',
    alter: 58,
    charakter: ['leise', 'nachtaktiv aus Überzeugung', 'redet mit den Robotern wie mit Pferden', 'trinkt Kaffee aus einer Thermoskanne von 1998', 'fragt nicht, wenn sie die Antwort nicht hören will'],
    aussehen: altWiebke.profil.aussehen,
    taetigkeiten: ['plant von zu Hause die Nachtfuhren der Genossenschaft', 'läuft nachts mit Kiepe und Kraxe', 'schläft von acht bis vier', 'gießt nachmittags ihre Tomaten, die nie reif werden'],
    lore: 'Wiebke war bis 2031 Lkw-Fahrerin und fuhr Holz quer durch Europa. Nach der Stillen Wende wurden die Wege kürzer, die Lasten leichter und die Lastwagen zu Robotern. Wiebke wurde Disponentin, die Nachtschicht hat sie behalten. Sie war mit Kalle verheiratet, seit 2036 ist sie es nicht mehr, und beide reden darüber nicht. Sie wohnen drei Häuser auseinander und grüßen sich wie Nachbarn. Ihre KI heißt Funzel.',
    geheimnis: 'Sie läuft die Nachtfuhren mit und weiß, dass die Route an der Grenze der Stillen Zone endet. Sie bekommt dafür einen Nachtzuschlag, der auf keiner Abrechnung steht.',
    gedanken: [
      g('5:30', '7:30', 'Noch abladen, dann Kaffee, dann Bett. Tilde backt schon.'),
      g('7:30', '16:00', 'Zzz … Route Süd … zzz.'),
      g('16:00', '19:00', 'Funzel sagt, Hain meldet für heute Nacht Sturm. Dann fahren wir.'),
      g('19:00', '22:00', 'Kalles Licht geht um zehn aus. Und um elf wieder an. Wie meins.'),
      g('22:00', '5:30', 'Kiepe zieht links. Kraxe summt wieder dieses Lied. Wer hat ihr das beigebracht?'),
    ],
  },
  ki: { name: 'Funzel' },
  tempo: 1.8,
  schirm: 'moos',
  start: { pos: [72, 139], blick: [73, 138], tu: 'stehen', taetigkeit: 'Im Holzhof, Ende der Nachtschicht' },
  tagesablauf: ({ k }) => plan(wiebke, woche(k, [
    ['5:40', OWi.holzhof, { tu: 'pruefen', taetigkeit: 'Schließt Kiepe und Kraxe an die Ladesäule an' }],
    ['6:20', KLO.holzhof],
    ['7:00', OWi.kuehl, { taetigkeit: 'Geht nach Hause', welt: { item: 'wiebke', zustand: 'licht' } }],
    ['7:15', OWi.sofa, { tu: 'essen', dauer: 6 }],
    ['7:40', KLO.wiebke],
    ['8:00', OWi.bett, { welt: [{ item: 'bett-wiebke', zustand: 'belegt' }, { item: 'wiebke', zustand: 'dunkel' }], taetigkeit: 'Schläft (Verdunkelungsrollo, Ohrstöpsel)' }],
    ['16:00', null, { tu: 'liegen', hoehe: 9, taetigkeit: 'Wacht auf', welt: { item: 'wiebke', zustand: 'licht' } }],
    ['16:15', KLO.wiebke, { welt: { item: 'bett-wiebke', zustand: 'leer' } }],
    ['16:35', OWi.kuehl, { tu: 'kochen', dauer: 5 }],
    ['16:50', OWi.sofa, { tu: 'trinken' }],
    ['17:30', OWi.pult, { welt: { item: 'pult-wiebke', zustand: 'an' } }],
    ...(fuhrnacht(k) ? [
      ['18:30', null, { tu: 'sitzen', ki: 'Hain meldet ab 22:45 Sturm. Böen bis 80.', blase: 3.5 }],
      ['18:35', null, { tu: 'lesen', denk: 'Sturm. Natürlich. Ich nehme trotzdem die dünne Jacke.', blase: 3.5 }],
    ] : [
      ['18:30', null, { tu: 'sitzen', ki: 'Hain meldet eine ruhige Nacht. Keine Fuhre geplant.', blase: 3.5 }],
      ['18:35', null, { tu: 'lesen', denk: 'Keine Fuhre. Dann zähl ich Paletten und trink Kaffee.', blase: 3.5 }],
    ]),
    ['20:30', OWi.kuehl, { tu: 'kochen', dauer: 5, taetigkeit: 'Macht Brote für die Nacht' }],
    ['20:50', OWi.sofa, { tu: 'essen', dauer: 8 }],
    ['21:20', KLO.wiebke],
    ['21:35', OWi.pult, { tu: 'lesen' }],
    ['22:15', null, { welt: [{ item: 'pult-wiebke', zustand: 'aus' }, { item: 'wiebke', zustand: 'dunkel' }] }],
    ['22:50', OWi.holzhof, { taetigkeit: 'Zur Nachtschicht in den Holzhof' }],
    ['23:10', null, { tu: 'pruefen', ki: 'Kiepe 94 Prozent, Kraxe 91 Prozent. Route Süd gespeichert.', blase: 4 }],
    ['0:30', OWi.hof, { taetigkeit: 'Nachtschicht im Holzhof' }],
    ['2:00', KLO.holzhof],
    ['2:20', OWi.hof, { tu: 'trinken', dauer: 3 }],
    ['3:30', null, { tu: 'stehen', denk: 'Die Thermoskanne ist leer. Noch zwei Stunden.', blase: 3 }],
  ], {
    [DI]: [['21:35', '3:30', wiebkeFuhre(DI)]], [FR]: [['21:35', '3:30', wiebkeFuhre(FR)]],
    // Sonntag: Sie steht früher auf, für den Dorfrat (faeden.js)
    [SO]: [['12:30', '18:30', [
      ['12:40', null, { tu: 'liegen', hoehe: 9, taetigkeit: 'Steht früher auf. Heute ist Dorfrat.', welt: { item: 'wiebke', zustand: 'licht' } }],
      ['12:55', KLO.wiebke, { welt: { item: 'bett-wiebke', zustand: 'leer' } }],
      ['13:10', OWi.kuehl, { tu: 'kochen', dauer: 5, taetigkeit: 'Kaffee, doppelt' }],
      ['14:50', RAT.wiebke, { taetigkeit: 'Geht zum Dorfrat', welt: { item: 'wiebke', zustand: 'dunkel' } }],
      ['17:45', OWi.sofa, { los: true, tu: 'trinken', taetigkeit: 'Geht nach Hause', welt: { item: 'wiebke', zustand: 'licht' } }],
      ['18:25', OWi.pult, { welt: { item: 'pult-wiebke', zustand: 'an' } }],
    ]]],
  })),
};
