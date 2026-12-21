// Dorfmitte: Backstube (Tilde, Krume), Café mit Finns Wohnung (Yusuf, Finn), Lindenhaus mit Schule (Hanne, Lehrerin
// Adomeit), Haus Okafor (Ines, Lene), Haus Haug-Demir und Praxis (Selma, Yusuf).

import { vorlage } from '../../catalog/figuren.js';
import { plan, sitz, steh, bett, KLO, g, L, S, woche } from '../plan.js';
import { MO, DI, MI, DO, FR, SA, SO, schultag, fuhrnacht, arbeitstag } from '../woche.js';
import { im } from '../haeuser.js';
import altTilde from '../../world/figuren/dorf-tilde.js';
import altKrume from '../../world/figuren/dorf-krume.js';
import altYusuf from '../../world/figuren/dorf-yusuf.js';
import altHanne from '../../world/figuren/dorf-hanne.js';
import altInes from '../../world/figuren/dorf-ines.js';
import altLene from '../../world/figuren/dorf-lene.js';
import { EINSTIEG, WARTEN, fahrtAn } from '../bahn.js';
import { RAT, FEST } from '../sonntag.js';

const A = (haus) => (x, y) => im(haus, x, y);
const BS = A('backstube'), CA = A('cafe'), LH = A('lindenhaus'), OK = A('okafor'), HH = A('hainhaus'), HG = A('hain-glas'),
  GE = A('gesundheit'), HD = A('haug'), GH = A('gasthaus'), SG = A('sander-glas');

const SCHACH_YUSUF = sitz([38, 103], [37, 103], 'sitzen', 'Spielt Schach mit Gitte vor dem Café');

// ------------------------------------------------------------------ Tilde Brack
const OTi = {
  teig: steh(BS(4, 2), BS(4, 1), 'kneten', 'Knetet Roggenteig'),
  ofen: steh(BS(1, 2), BS(1, 1), 'kochen', 'Schießt Brote in den Holzbackofen ein'),
  theke: steh(BS(4, 5), BS(4, 6), 'stehen', 'Verkauft im Laden'),
  bett: bett(BS(6, 5)),
  hocker: { pos: [29, 102], hoehe: 5, blick: [29, 104], tu: 'sitzen', taetigkeit: 'Sitzt vor der Backstube auf ihrem Hocker' },
};
export const tilde = {
  id: 'tilde', name: 'Tilde Brack', art: 'mensch',
  aussehen: altTilde.aussehen, kleider: altTilde.kleider, ki: altTilde.ki,
  profil: {
    typ: 'Bäckermeisterin, Backstube „Krume & Korn“',
    alter: 72,
    charakter: ['herzlich mit Mehl an den Händen', 'streng mit allen ohne', 'misstraut Hain und vertraut Krume', 'redet mit dem Teig', 'fragt nicht, wenn Geld kommt'],
    aussehen: altTilde.profil.aussehen,
    taetigkeiten: ['backt ab vier Uhr mit Krume', 'verkauft vormittags und nachmittags im Laden', 'sitzt abends auf ihrem Hocker vor der Tür', 'stimmt am Sonntag gegen Hain'],
    lore: 'Tilde ist Gerolds ältere Schwester. Sie hätte Gut Brack erben können und wollte lieber backen, 1991 hat sie ihren Meister gemacht, seitdem riecht der Lindenplatz morgens nach Roggen. Die Backstube gehört ihr, nicht der Genossenschaft, darauf legt sie Wert. Krume, den Bäckerroboter, hat sie 2034 bekommen, und nach einem Jahr Streit sind die beiden unzertrennlich. Gegen Hains Stimme ist sie aus einem einfachen Grund: „Wer nicht schwitzt, soll auch nicht mitreden.“ Mit ihrem Bruder spricht sie jeden Tag, über das Wetter.',
    geheimnis: 'Krume backt in den Fuhrnächten 200 Brote mehr, für die Wartungstechniker der Stillen Zone. Tilde nimmt das Geld und fragt nicht, woher es kommt.',
    gedanken: [
      g('5:30', '7:00', 'Roggen braucht Zeit. Wie Menschen. Krume versteht das, Hain nicht.'),
      g('7:00', '12:30', 'Drei Roggen, zwei Dinkel, ein Kuchen für Hanne. Und Kalle kauft wieder nichts.'),
      g('12:30', '14:45', 'Zzz … Sauerteig … zzz.'),
      g('14:45', '18:00', 'Gerold war heute blass. Er sagt, das ist das Licht. Das Licht war gut.'),
      g('18:00', '20:30', 'Hundertachtzig Brote, und am Freitag wieder vierhundert. Wer isst die alle?'),
      g('20:30', '3:50', 'Zzz … Mehl Type 1150 … zzz.'),
      g('3:50', '5:30', 'Vier Uhr. Die beste Stunde. Niemand will etwas, außer dem Teig.'),
    ],
  },
  tempo: 1.4,
  schirm: 'weiss',
  start: { pos: OTi.teig.pos, blick: OTi.teig.blick, tu: 'kneten', taetigkeit: 'Knetet Roggenteig' },
  tagesablauf: ({ k }) => plan(tilde, woche(k, [
    ['5:30', null, { tu: 'kneten', taetigkeit: 'Knetet Roggenteig', welt: { item: 'backstube', zustand: 'licht' } }],
    ['6:00', OTi.ofen, { dauer: 6 }],
    ['6:20', OTi.teig, { tu: 'kneten' }],
    ['6:45', KLO.backstube],
    ['7:00', OTi.theke, { sag: 'Morgen! Der Roggen ist noch warm.', blase: 3 }],
    ['8:15', null, { tu: 'reden', dauer: 3, sag: 'Na, Frau Lehrerin? Wie immer?', blase: 3 }],
    ['9:30', null, { tu: 'trinken', dauer: 3, taetigkeit: 'Kaffeepause hinter der Theke' }],
    ['10:30', null, { tu: 'reden', dauer: 3, sag: 'Hain will abstimmen? Hain soll erst mal Brot backen.', blase: 4 }],
    ['11:30', KLO.backstube],
    ['11:45', OTi.theke],
    ['12:30', OTi.bett, { tu: 'schlafen', hoehe: 9, taetigkeit: 'Mittagsschlaf in ihrer Kammer', welt: { item: 'bett-tilde', zustand: 'belegt' } }],
    ['14:45', OTi.theke, { taetigkeit: 'Laden am Nachmittag', welt: { item: 'bett-tilde', zustand: 'leer' } }],
    ['16:30', null, { tu: 'reden', dauer: 3, sag: 'Gerold, du isst zu wenig. Nimm das mit.', blase: 3.5 }],
    ['17:15', KLO.backstube],
    ['17:30', OTi.teig, { tu: 'kneten', taetigkeit: 'Setzt den Sauerteig für morgen an' }],
    ['18:30', OTi.hocker, { taetigkeit: 'Feierabend auf dem Hocker vor der Tür' }],
    ['19:00', null, { tu: 'essen', dauer: 8, taetigkeit: 'Isst ein Butterbrot vor der Tür' }],
    ['19:40', null, { tu: 'sitzen', denk: 'Die Linde. Seit siebzig Jahren dieselbe Linde. Und jetzt soll ein Computer mitreden.', blase: 4.5 }],
    ['20:15', KLO.backstube, { taetigkeit: 'Geht schlafen' }],
    ['20:30', OTi.bett, { welt: [{ item: 'bett-tilde', zustand: 'belegt' }, { item: 'backstube', zustand: 'dunkel' }] }],
    ['3:50', OTi.teig, { taetigkeit: 'Steht auf und geht in die Backstube', welt: [{ item: 'bett-tilde', zustand: 'leer' }, { item: 'backstube', zustand: 'licht' }] }],
  ], {
    // Freitag: Gerold kommt in den Laden, und Tilde sagt ihm, was sie gesehen hat (faeden.js)
    [FR]: [['12:30', '12:31', [['13:40', OTi.bett, { tu: 'schlafen', hoehe: 9, taetigkeit: 'Mittagsschlaf in ihrer Kammer', welt: { item: 'bett-tilde', zustand: 'belegt' } }]]]],
    // Sonntag: Bienenstich auf dem Lindenfest (faeden.js), nach dem Mittagsschlaf in den Dorfrat
    [SO]: [['9:30', '11:46', [
      ['10:30', FEST.tilde, { traegt: 'brot', taetigkeit: 'Trägt Bienenstich zum Lindenfest' }],
      ['10:32', null, { traegt: null }],
      ['12:20', KLO.backstube, { los: true }],
      ['12:28', OTi.theke],
    ]], ['12:30', '18:00', [
      ['12:30', OTi.bett, { tu: 'schlafen', hoehe: 9, taetigkeit: 'Mittagsschlaf in ihrer Kammer', welt: { item: 'bett-tilde', zustand: 'belegt' } }],
      ['14:50', RAT.tilde, { taetigkeit: 'Geht zum Dorfrat', welt: { item: 'bett-tilde', zustand: 'leer' } }],
      ['17:50', KLO.backstube, { los: true, taetigkeit: 'Geht zurück in die Backstube' }],
    ]]],
  })),
};

// ------------------------------------------------------------------ Krume (Bäckerroboter)
const OKr = {
  teig: steh(BS(5, 2), BS(5, 1), 'kneten', 'Knetet den Vorteig'),
  ofen: steh(BS(2, 2), BS(2, 1), 'einschiessen', 'Schießt Brote ein'),
  theke: steh(BS(3, 5), BS(3, 6), 'stehen', 'Verkauft an der Theke'),
  laden: steh(BS(6, 3), BS(6, 2), 'laden', 'Lädt auf dem Ladeplatz'),
};
export const krume = {
  ...altKrume,
  profil: {
    ...altKrume.profil,
    taetigkeiten: ['knetet nachts den Vorteig', 'schießt Brote in den Holzbackofen ein', 'verkauft an der Theke', 'lädt in den Pausen auf dem Ladeplatz', 'zählt jedes Brot in den Bestandsfunk, fast jedes'],
    gedanken: [
      g('5:30', '7:00', 'Brot 41 von 212. Kruste: gut. Tilde: zufrieden.'),
      g('7:00', '12:30', 'Die Kundschaft lächelt. Ich lächle auch (Display, Muster 3).'),
      g('12:30', '14:45', 'Akku 34 Prozent. Kalle hat heute wieder nichts gekauft. Sein Brot liegt trotzdem bei ihm im Kühlschrank. Statistisch erstaunlich.'),
      g('14:45', '18:00', 'Sensor 3 meldet Sichtweite 40 Prozent … 20 … ha … ha …'),
      g('18:00', '5:30', 'Vorteig: 212 Brote. Plus 200 in der Liste, die nicht im Bestandsfunk steht. Ich frage nicht. Ich bin ein Bäckerroboter.'),
    ],
  },
  start: { pos: OKr.teig.pos, blick: OKr.teig.blick, tu: 'kneten', taetigkeit: 'Knetet den Vorteig' },
  tagesablauf: () => plan(krume, [
    ['5:30', null, { tu: 'kneten' }],
    ['6:00', OKr.ofen],
    ['6:40', OKr.teig, { tu: 'kneten' }],
    ['7:00', OKr.theke],
    ['8:20', null, { tu: 'reichen', dauer: 2 }],
    ['9:10', null, { tu: 'niesen', dauer: 2, sag: 'Hatschi! Verzeihung. Das war der Sensor.', blase: 3 }],
    ['10:10', null, { tu: 'reichen', dauer: 2 }],
    ['12:30', OKr.laden],
    ['14:45', OKr.theke],
    ['15:40', null, { tu: 'niesen', dauer: 2 }],
    ['16:30', null, { tu: 'reichen', dauer: 2 }],
    ['18:00', OKr.ofen, { tu: 'pruefen', taetigkeit: 'Reinigt den Ofen' }],
    ['19:00', OKr.laden],
    ['22:00', OKr.teig, { tu: 'kneten', taetigkeit: 'Knetet den Vorteig für morgen' }],
    ['1:30', null, { tu: 'niesen', dauer: 2 }],
    ['1:35', null, { tu: 'kneten' }],
  ]),
};

// ------------------------------------------------------------------ Finn Albers (Homeoffice, über dem Café)
const OF = {
  bett: bett(CA(1, 1)),
  pult: sitz(CA(6, 2), CA(6, 1), 'lesen', 'Arbeitet an drei Bildschirmen'),
  kuehl: steh(CA(2, 2), CA(2, 1), 'stehessen', 'Frühstück aus dem Kühlschrank'),
  paket: steh([56, 105], [55, 105], 'pruefen', 'Holt Pakete an der Paketstation'),
};
export const finn = {
  id: 'finn', name: 'Finn Albers', art: 'mensch',
  aussehen: vorlage('forscherin', {
    koerper: 'schmal', haut: 'hell', haar: { stil: 'lang', farbe: 'blond' }, bart: 'stoppel',
    oberteil: { stil: 'pullover', farbe: 'anthrazit' }, hose: { stil: 'shorts', farbe: 'grau' },
    kopf: { stil: 'keine' }, schuhe: 'weiss', extras: ['brille'],
  }),
  profil: {
    typ: 'Spieleentwickler im Homeoffice',
    alter: 29,
    charakter: ['freundlich, aber nur schriftlich', 'nachtaktiv', 'baut aus allem eine Simulation', 'grüßt zu spät, dann zu laut', 'isst, was der Lieferroboter bringt'],
    aussehen: 'Lange blonde Haare, Stoppelbart, Brille, grauer Kapuzenpullover und Shorts, auch nachts. Weiße Turnschuhe, die selten Erde sehen.',
    taetigkeiten: ['arbeitet für ein Studio in Montréal an einem Aufbauspiel', 'wohnt zur Miete über dem Reparatur-Café', 'holt nachmittags Pakete an der alten Tankstelle', 'spielt abends online mit „tobi_baut“', 'baut nachts eine Simulation von Lindmoor aus den offenen Daten'],
    lore: 'Finn ist 2041 aus Leipzig nach Lindmoor gezogen, weil die Miete bei Yusuf billig und das Netz in Lindmoor schnell ist (Ines hat das Glasfaserkabel 2037 selbst verlegt). Er arbeitet von elf bis vier Uhr nachts, für ein Studio in Montréal, das er nie betreten hat. Im Dorf kennen ihn die meisten nur vom Paketholen. Seit dem Frühjahr baut er nebenbei eine Simulation von Lindmoor aus dem Bestandsfunk, mit kleinen Figuren, die tun, was die Daten sagen. Online spielt er mit einem Jungen namens „tobi_baut“ und hat keine Ahnung, dass der zwei Straßen weiter wohnt.',
    geheimnis: 'In seiner Simulation verschwindet nachts Holz: Der Holzhof wird leichter, ohne dass eine Fuhre im Bestandsfunk steht. Er hält es für einen Fehler in seinem Code.',
    gedanken: [
      g('5:30', '11:00', 'Zzz … Kollisionsabfrage … zzz.'),
      g('11:00', '12:00', 'Elf Uhr. Mitten in der Nacht, eigentlich.'),
      g('12:00', '14:00', 'Montréal schläft noch. Ich hab drei Stunden Ruhe.'),
      g('14:00', '15:00', 'Menschen. Viele. Mindestens vier. Kurz lächeln, Paket holen, zurück.'),
      g('15:00', '19:30', 'Der Holzhof in meiner Simulation verliert nachts Gewicht. Wieso? Hab ich die Schwerkraft falsch?'),
      g('19:30', '22:00', 'tobi_baut ist echt gut für vierzehn. Der baut irgendwann was Großes.'),
      g('22:00', '4:00', 'Bestandsfunk 23:41: Holzhof minus 31 Festmeter. Keine Fuhre eingetragen. Komisch.'),
      g('4:00', '5:30', 'Zzz … noch ein Bug … zzz.'),
    ],
  },
  ki: { name: 'Pixel' },
  tempo: 1.8,
  schirm: 'anthrazit',
  start: { pos: OF.bett.pos, hoehe: 9, blick: 'S', tu: 'bettschlaf', taetigkeit: 'Schläft (bis elf)' },
  tagesablauf: ({ k }) => plan(finn, [
    ['11:00', null, { tu: 'doomscrollen', hoehe: 9, taetigkeit: 'Wacht auf und liest die Nachrichten aus Montréal' }],
    ['11:20', KLO.finn, { welt: { item: 'bett-finn', zustand: 'leer' } }],
    ['11:40', OF.kuehl, { dauer: 5 }],
    ['12:00', OF.pult],
    ['13:00', null, { tu: 'reden', dauer: 4, sag: 'Nein, die Bäume dürfen nicht durch die Häuser wachsen. Das ist ein Bug.', blase: 4 }],
    ['13:50', null, { taetigkeit: 'Bricht zur Paketstation auf' }],
    ['14:20', OF.paket, { taetigkeit: 'Holt Pakete an der Paketstation', unterwegs: { sag: 'Hallo! … Hallo. … Hallo!', blase: 3 } }],
    ['14:30', null, { tu: 'stehen', traegt: 'korb', ki: 'Zwei Pakete: Kabel und Mate. Und eins für Pit Sander, falsch zugestellt.', blase: 4 }],
    ['15:10', OF.pult, { traegt: null, taetigkeit: 'Zurück an die Bildschirme' }],
    ['16:30', KLO.finn],
    ['16:45', OF.pult],
    ['17:30', null, { tu: 'reden', dauer: 3, sag: 'Ja, ich bin noch da. Ich bin immer noch da.', blase: 3 }],
    ['19:30', OF.kuehl, { taetigkeit: 'Holt sich Abendessen' }],
    ['19:45', OF.pult, { tu: 'essen', dauer: 8, taetigkeit: 'Isst am Schreibtisch' }],
    ['20:15', null, { tu: 'sitzhandy', taetigkeit: 'Spielt online mit „tobi_baut“' }],
    // Freitag: Finn schickt Tobi seine Simulation der Abstimmung
    k === FR ? ['20:16', null, { ki: 'Simulation an tobi_baut gesendet. Hain: elf zu neun. Unsicherheit: eine Stimme.', blase: 4.5 }]
      : ['20:16', null, { sag: 'Haha! Zu langsam, tobi_baut!', blase: 3 }],
    k === FR ? ['20:30', null, { denk: 'Der Junge soll sehen, wie knapp das ist. Eine Stimme. Eine einzige.', blase: 4 }] : null,
    ['21:45', KLO.finn],
    ['22:00', OF.pult, { tu: 'lesen', taetigkeit: 'Baut an seiner Simulation von Lindmoor' }],
    ...(fuhrnacht(k) ? [
      ['0:40', null, { tu: 'sitzen', ki: 'Bestandsfunk: Holzhof minus 31 Festmeter. Keine Fuhre eingetragen.', blase: 4 }],
      ['0:50', null, { tu: 'lesen', denk: 'Schon wieder. Jetzt gerade. Das ist kein Bug in meinem Code.', blase: 4 }],
    ] : [
      ['23:45', null, { tu: 'sitzen', denk: 'Holzhof stabil. Heute verschwindet nichts. Komisch, dass mich das beruhigt.', blase: 4 }],
      ['0:00', null, { tu: 'lesen' }],
    ]),
    ['2:30', KLO.finn],
    ['2:45', OF.pult, { tu: 'lesen' }],
    ['4:00', OF.bett, { taetigkeit: 'Geht schlafen', welt: { item: 'bett-finn', zustand: 'belegt' } }],
  ]),
};

// ------------------------------------------------------------------ Yusuf Demir (Reparateur, wohnt bei Selma)
const OY = {
  bett: bett(HD(2, 1)),
  kueche: steh(HD(2, 4), HD(2, 5), 'kochen', 'Kocht Tee'),
  tisch: sitz(HD(5, 5), HD(4, 5), 'essen', 'Frühstück mit Selma'),
  werkbank: steh(CA(1, 6), CA(1, 5), 'schrauben', 'Repariert an der Werkbank'),
  theke: steh(CA(6, 6), CA(5, 5), 'kochen', 'Macht Kaffee an der Mühle von 1974'),
  cafetisch: sitz(CA(7, 6), CA(7, 7), 'essen', 'Mittagspause im Café'),
};
export const yusuf = {
  id: 'yusuf', name: 'Yusuf Demir', art: 'mensch',
  aussehen: altYusuf.aussehen, kleider: altYusuf.kleider, ki: altYusuf.ki,
  profil: {
    typ: 'Reparateur, Reparatur-Café „Zweites Leben“',
    alter: 46,
    charakter: ['geduldig mit Dingen, ungeduldig mit Ausreden', 'pfeift beim Löten', 'verliert gern beim Schach', 'kann kein Gerät wegwerfen', 'redet mit Krume wie mit einer Kollegin'],
    aussehen: altYusuf.profil.aussehen,
    taetigkeiten: ['repariert Toaster, Radios, Lastenräder, Drohnen und manchmal Krume', 'macht Kaffee für jeden, der wartet', 'vermietet die Wohnung über dem Café an Finn', 'spielt jeden Nachmittag Schach mit Gitte'],
    lore: 'Yusuf kam 2031 aus Gera, als die Reparaturgesetze Werkstätten auf dem Land möglich machten. Seit 2032 betreibt er das Reparatur-Café in der alten Sparkasse. Das Haus gehört der Genossenschaft, also Gerold, und Gerold hat ihm die Miete dreimal gesenkt, ohne dass Yusuf gefragt hat. Seit 2039 lebt er mit der Dorfärztin Selma Haug zusammen, im alten Austragshaus von Gut Brack. Gitte, Selmas Mutter, gewinnt jeden Nachmittag beim Schach gegen ihn und sagt, er lasse sie gewinnen. Er sagt, er spiele einfach schlecht. Beides stimmt.',
    geheimnis: 'Hat bei der letzten Wartung von Moos, Jorins Drohne, die Aufnahmen der Nachtfuhren gesehen. Er hat nichts gesagt, weil sein Café der Genossenschaft gehört.',
    gedanken: [
      g('5:30', '6:15', 'Zzz … Kondensator … zzz.'),
      g('6:15', '8:00', 'Selma hat wieder bis zwei gelesen. Eine Akte, die sie nicht aus der Hand legt.'),
      g('8:00', '12:15', 'Bernds Radio, zum vierten Mal. Er will kein neues. Ich verstehe ihn.'),
      g('12:15', '14:50', 'Moos hatte 41 Aufnahmen ohne Eintrag. Ich hab nichts gesehen. Ich repariere nur.'),
      g('14:50', '16:30', 'Gitte fragt nicht direkt. Gitte fragt so, dass man selbst antwortet.'),
      g('16:30', '18:15', 'Ein Toaster mit Heimweh. Gibt es. Der hier will zurück nach 2029.'),
      g('18:15', '22:00', 'Wenn Hain abstimmt, wer repariert Hain?'),
      g('22:00', '5:30', 'Zzz … Lötzinn … zzz.'),
    ],
  },
  tempo: 1.8,
  schirm: 'orange',
  start: { pos: OY.bett.pos, hoehe: 9, blick: 'S', tu: 'bettschlaf', taetigkeit: 'Schläft' },
  tagesablauf: () => plan(yusuf, [
    ['6:15', null, { tu: 'strecken', hoehe: 9, dauer: 2 }],
    ['6:25', KLO.haug, { welt: { item: 'bett-yusuf', zustand: 'leer' } }],
    ['6:40', OY.kueche, { dauer: 5 }],
    ['6:55', OY.tisch],
    ['7:15', null, { tu: 'reden', dauer: 3, sag: 'Du hast wieder bis zwei gelesen.', blase: 3 }],
    ['8:05', OY.werkbank, { taetigkeit: 'Geht ins Café' }],
    ['9:30', null, { tu: 'pruefen', dauer: 5, ki: 'Bernds Radio: Kondensator C4, zum vierten Mal. Ersatz im Regal, Fach 12.', blase: 4 }],
    ['9:40', null, { tu: 'schrauben' }],
    ['10:00', OY.theke, { dauer: 5, taetigkeit: 'Kaffee für die Wartenden' }],
    ['10:15', OY.werkbank],
    ['11:30', KLO.cafe],
    ['11:45', OY.werkbank],
    ['12:20', OY.cafetisch],
    ['12:50', null, { tu: 'sitzen', denk: 'Einundvierzig Aufnahmen. Ich hab nichts gesehen.', blase: 3.5 }],
    ['13:10', OY.werkbank],
    ['14:15', OY.theke, { dauer: 4 }],
    ['15:00', SCHACH_YUSUF, { taetigkeit: 'Geht zum Schach vor die Tür' }],
    ['15:20', null, { tu: 'reden', dauer: 3, sag: 'Springer auf f3. Nein, warte.', blase: 3 }],
    ['15:45', null, { tu: 'lachen', dauer: 2 }],
    ['16:10', null, { tu: 'sitzen', dauer: 0 }],
    ['16:12', null, { denk: 'Sag nichts. Sie fragt nur.', blase: 2.5 }],
    ['16:40', OY.werkbank, { taetigkeit: 'Zurück an die Werkbank' }],
    ['17:45', KLO.cafe],
    ['18:00', OY.werkbank, { tu: 'pruefen' }],
    ['18:15', null, { taetigkeit: 'Feierabend' }],
    ['19:15', OY.kueche, { taetigkeit: 'Geht nach Hause', tu: 'kochen', dauer: 6, welt: { item: 'haug', zustand: 'licht' } }],
    ['19:40', OY.tisch, { tu: 'essen' }],
    ['20:20', null, { tu: 'reden', dauer: 3, sag: 'Hat Gerold einen Termin bei dir? Er sah heute grau aus.', blase: 3.5 }],
    ['20:30', null, { tu: 'lesen', taetigkeit: 'Liest einen Schaltplan zum Vergnügen' }],
    ['22:00', KLO.haug, { taetigkeit: 'Geht schlafen' }],
    ['22:15', OY.bett, { welt: { item: 'bett-yusuf', zustand: 'belegt' } }],
  ]),
};

// ------------------------------------------------------------------ Dr. Selma Haug (Dorfärztin)
const OS = {
  bett: bett(HD(1, 1)),
  tisch: sitz(HD(4, 4), HD(4, 5), 'essen', 'Frühstück mit Yusuf'),
  pult: sitz(GE(6, 1), GE(7, 1), 'lesen', 'Sprechstunde: liest Befunde und KI-Vorschläge'),
  liege: steh(GE(6, 5), GE(5, 5), 'pruefen', 'Untersucht eine Patientin'),
  akten: steh(GE(5, 2), GE(5, 3), 'stehen', 'Schließt den Aktenschrank auf'),
  imke: steh(SG(6, 2), SG(7, 2), 'reden', 'Hausbesuch bei Imke im Gewächshaus'),
  gasthaus: sitz(GH(12, 9), GH(12, 10), 'essen', 'Mittagessen im Gasthaus'),
};
export const selma = {
  id: 'selma', name: 'Dr. Selma Haug', art: 'mensch',
  aussehen: vorlage('forscherin', {
    koerper: 'normal', haut: 'hell', haar: { stil: 'dutt', farbe: 'kastanie' },
    oberteil: { stil: 'mantel', farbe: 'weiss', farbe2: 'petrol' }, hose: { stil: 'hose', farbe: 'petrol' },
    kopf: { stil: 'keine' }, schuhe: 'weiss', extras: ['tasche:petrol'],
  }),
  profil: {
    typ: 'Dorfärztin, Gesundheitsstation Lindmoor',
    alter: 39,
    charakter: ['ruhig in jeder Lage', 'schläft zu wenig', 'liest die KI-Diagnose zuerst und widerspricht ihr oft', 'trägt Schlüssel an einer Kette', 'kann schweigen wie ihre Mutter, nur netter'],
    aussehen: 'Kastanienbraunes Haar im Dutt, weißer Kittel mit petrolfarbenem Kragen, eine Kette mit einem echten Schlüssel daran.',
    taetigkeiten: ['hält vormittags Sprechstunde', 'macht nachmittags Hausbesuche, diese Woche vor allem bei Imke', 'schließt jeden Abend den Aktenschrank selbst ab', 'isst mittags im Gasthaus, wenn sie es schafft'],
    lore: 'Selma ist Gittes Tochter und hat in Jena Medizin studiert, als die Diagnose-KIs gerade alles anders machten. Sie ist 2036 als Dorfärztin nach Lindmoor gekommen, weil sie Menschen behandeln wollte und nicht Datensätze. Die Diagnose-Toiletten des Dorfs melden an ihre Station, aber nur, wenn die Leute zustimmen, und sie liest jeden Vorschlag der KI, bevor sie ihn glaubt. Seit 2039 lebt sie mit Yusuf zusammen. Diese Woche ist Imke Sander ihre wichtigste Patientin: achter Monat, alles gut, aber Imke wohnt am Ende der Welt, wenn es nachts losgeht.',
    geheimnis: 'Kennt Gerolds Diagnose aus Jena. Er hat noch Monate, nicht Jahre. Schweigepflicht.',
    gedanken: [
      g('5:30', '6:30', 'Zzz … Befund B. … zzz.'),
      g('6:30', '8:00', 'Gerold kommt nicht zur Kontrolle. Ich kann ihn nicht zwingen. Ich kann es nur wissen.'),
      g('8:00', '12:00', 'Die KI sagt Heuschnupfen. Bernd sagt Linde. Bernd hat recht.'),
      g('12:00', '13:30', 'Zwanzig Minuten Pause. Ruben bringt die Suppe, ohne zu fragen. Danke, Ruben.'),
      g('13:30', '16:00', 'Imke: Kind liegt richtig, Blutdruck gut. Sie wohnt zu weit draußen für eine Nacht mit Wehen.'),
      g('16:00', '18:30', 'Schublade B. Abschließen. Kette. Nicht nachdenken.'),
      g('18:30', '22:30', 'Mama hat heute nach Gerold gefragt. Mama fragt nie ohne Grund.'),
      g('22:30', '5:30', 'Zzz … Schweigepflicht … zzz.'),
    ],
  },
  ki: { name: 'Anamnese' },
  tempo: 1.8,
  schirm: 'petrol',
  start: { pos: OS.bett.pos, hoehe: 9, blick: 'S', tu: 'bettschlaf', taetigkeit: 'Schläft' },
  tagesablauf: ({ k }) => plan(selma, woche(k, [
    ['6:30', null, { tu: 'doomscrollen', hoehe: 9, ki: 'Guten Morgen, Selma. Zwei Termine, ein Hausbesuch bei Imke Sander. Herr Brack hat abgesagt.', blase: 5, welt: { item: 'haug', zustand: 'licht' } }],
    ['6:45', KLO.haug, { welt: { item: 'bett-selma', zustand: 'leer' } }],
    ['6:57', OS.tisch],
    ['7:20', null, { tu: 'reden', dauer: 3, sag: 'Nur bis eins. Lies du lieber deine Schaltpläne.', blase: 3.5 }],
    ['8:05', OS.pult, { taetigkeit: 'Geht in die Praxis', welt: [{ item: 'pult-selma', zustand: 'an' }, { item: 'haug', zustand: 'dunkel' }] }],
    ['9:15', OS.liege, { dauer: 6 }],
    ['9:40', OS.pult],
    ['10:15', null, { tu: 'reden', dauer: 4, sag: 'Ihre KI sagt Heuschnupfen. Ich sage: Ihre Linde blüht.', blase: 4 }],
    ['11:00', OS.liege, { dauer: 6 }],
    ['11:30', OS.pult],
    ['12:20', OS.gasthaus, { taetigkeit: 'Geht zum Mittagessen ins Gasthaus' }],
    ['13:00', KLO.gasthaus],
    ['14:30', OS.imke, { taetigkeit: 'Hausbesuch bei Imke Sander', sag: 'Na, wie liegt der kleine Mensch heute?', blase: 3.5 }],
    ['14:40', null, { tu: 'pruefen', dauer: 8 }],
    ['14:55', null, { tu: 'reden', dauer: 3, sag: 'Alles gut. Wenn es nachts losgeht: Ruf mich an, nicht Hain.', blase: 4 }],
    ['16:00', OS.pult, { taetigkeit: 'Zurück in die Praxis, Befunde schreiben' }],
    ['17:30', OS.akten, { tu: 'stehen', dauer: 0, taetigkeit: 'Schließt den Aktenschrank ab' }],
    ['17:35', null, { denk: 'Schublade B. Abschließen. Kette.', blase: 3, welt: { item: 'pult-selma', zustand: 'aus' } }],
    ['18:30', OS.tisch, { taetigkeit: 'Geht nach Hause', tu: 'sitzen', welt: { item: 'haug', zustand: 'licht' } }],
    ['19:40', null, { tu: 'essen', dauer: 10, taetigkeit: 'Abendessen mit Yusuf' }],
    ['20:25', null, { tu: 'reden', dauer: 3, sag: 'Das darf ich dir nicht sagen. Und du weißt, warum.', blase: 3.5 }],
    ['20:35', null, { tu: 'lesen', taetigkeit: 'Liest Fachliteratur' }],
    ['22:30', KLO.haug, { taetigkeit: 'Geht schlafen' }],
    ['22:45', OS.bett, { welt: [{ item: 'bett-selma', zustand: 'belegt' }, { item: 'haug', zustand: 'dunkel' }] }],
  ], {
    // Samstag: Pit ruft an. Imke hat Wehen, drei Wochen zu früh. Selma holt die Hebamme aus dem Gasthaus dazu (faeden.js).
    [SA]: [['20:25', '5:29', [
      ['20:50', null, { tu: 'sitzhandy', ki: 'Notruf von Pit Sander: Imke, Wehen alle zwölf Minuten.', blase: 4 }],
      ['21:00', null, { tu: 'stehen', hoehe: 0, denk: 'Drei Wochen zu früh. Und die Hebamme aus Moorbach ist im Urlaub.', blase: 4 }],
      ['22:20', steh(im('sander', 1, 4), im('sander', 1, 5), 'stehen', 'Hilft Imke bei der Geburt'), { traegt: 'koffer', taetigkeit: 'Läuft mit der Arzttasche zur Gärtnerei Sander' }],
      ['22:22', null, { traegt: null }],
      ['22:30', null, { tu: 'pruefen', sag: 'Imke, das dauert noch. Ich hol Verstärkung. Im Gasthaus schläft eine Hebamme.', blase: 4.5 }],
      ['4:05', OS.bett, { los: true, taetigkeit: 'Geht nach Hause, schlafen', welt: [{ item: 'bett-selma', zustand: 'belegt' }, { item: 'haug', zustand: 'dunkel' }] }],
    ]]],
    // Sonntag: keine Sprechstunde. Morgens zu Imke und dem Kind, um drei in den Dorfrat (faeden.js)
    [SO]: [['8:05', '18:30', [
      ['9:30', steh(im('sander', 1, 4), im('sander', 1, 5), 'pruefen', 'Schaut nach Imke und der Kleinen'), { taetigkeit: 'Hausbesuch bei Imke und dem Kind' }],
      ['9:45', null, { tu: 'pruefen', dauer: 6, sag: 'Alles dran, alles gesund. Und die Mutter lacht schon wieder.', blase: 4 }],
      ['11:30', OS.tisch, { tu: 'essen', dauer: 8, taetigkeit: 'Spätes Frühstück mit Yusuf' }],
      ['12:30', null, { tu: 'schlafen', taetigkeit: 'Holt den Schlaf von heute Nacht nach' }],
      ['14:50', RAT.selma, { taetigkeit: 'Geht zum Dorfrat' }],
      ['17:45', OS.tisch, { los: true, tu: 'sitzen', taetigkeit: 'Geht nach Hause' }],
      ['18:20', null, { tu: 'sitzen', denk: 'Gerold. Ich hätte es früher sehen müssen. Er hat es gut versteckt.', blase: 4 }],
    ]]],
  })),
};

// ------------------------------------------------------------------ Hanne Voss (Lindenhaus)
const OH = {
  bett: bett(LH(1, 1)),
  kueche: steh(LH(3, 3), LH(3, 4), 'kochen', 'Macht Frühstück'),
  sessel: sitz(LH(4, 1), LH(4, 2), 'lesen', 'Liest im Sessel'),
  ausleihe: sitz(LH(9, 3), LH(10, 3), 'lesen', 'Bibliothek der Dinge: trägt Ausleihen ein'),
  regal: steh(LH(8, 2), LH(8, 1), 'pruefen', 'Sortiert die Bibliothek der Dinge'),
  tafel: steh(LH(10, 7), LH(10, 6), 'pruefen', 'Schreibt die Tagesordnung für Sonntag an die Tafel'),
  anzeige: steh([22, 105], [21, 104], 'lesen', 'Liest die Dorfanzeige'),
  rat: sitz(LH(9, 8), LH(9, 9), 'lesen', 'Bereitet im Saal die Abstimmung vor'),
};
export const hanne = {
  id: 'hanne', name: 'Hanne Voss', art: 'mensch',
  aussehen: altHanne.aussehen, kleider: altHanne.kleider, ki: altHanne.ki,
  profil: {
    typ: 'Moderatorin des Dorfrats, Hausmeisterin des Lindenhauses',
    alter: 68,
    charakter: ['freundlich und bestimmt', 'hört zu, bis alle fertig sind, und dann noch ein bisschen', 'strickt in Sitzungen', 'misstraut schnellen Mehrheiten', 'vergisst nie eine Ausleihe'],
    aussehen: altHanne.profil.aussehen,
    taetigkeiten: ['moderiert den Dorfrat', 'führt die Bibliothek der Dinge im Lindenhaus', 'schließt morgens die Schule auf', 'bereitet die Abstimmung am Sonntag vor'],
    lore: 'Hanne war 30 Jahre Lehrerin in Moorbach und ist seit 2033 die Seele des Lindenhauses. Sie moderiert den Dorfrat, und 2032 hat sie den Satz in die Dorfordnung geschrieben, über den Lindmoor am Sonntag abstimmt: „Abstimmen dürfen nur Menschen.“ Sie ist Rubens Mutter und Tobis Oma. Sie hält es für ihre Pflicht, am Sonntag neutral zu sein, und für ihr Recht, bis dahin jeden zu fragen, warum er so stimmt, wie er stimmt.',
    geheimnis: 'Ahnt seit Jahren, dass Tobi nicht Rubens Kind ist. Auf der letzten Seite ihres Fotoalbums klebt ein Foto von Mira mit einem jungen Mann, Sommer 2027.',
    gedanken: [
      g('5:30', '6:15', 'Zzz … Tagesordnungspunkt zwei … zzz.'),
      g('6:15', '8:00', 'Noch sechs Tage. Ich hab den Satz geschrieben. Ich muss ihn jetzt verteidigen oder aufgeben.'),
      g('8:00', '12:00', 'Bohrmaschine an Krause, zurück Montag. Leiter an Kalle, seit April. Kalle!'),
      g('12:00', '14:00', 'Tobi wird groß. Und er sieht Ruben jeden Tag weniger ähnlich.'),
      g('14:00', '18:00', 'Zwanzig Stimmen, und eine davon gehört dann einer Maschine. Oder einundzwanzig?'),
      g('18:00', '21:30', 'Mein Sohn hat Angst. Vor wem, sagt er nicht.'),
      g('21:30', '5:30', 'Zzz … Masche um Masche … zzz.'),
    ],
  },
  tempo: 1.4,
  schirm: 'lila',
  start: { pos: OH.bett.pos, hoehe: 9, blick: 'S', tu: 'bettschlaf', taetigkeit: 'Schläft' },
  tagesablauf: ({ k }) => plan(hanne, woche(k, [
    ['6:15', null, { tu: 'strecken', hoehe: 9, dauer: 2, welt: { item: 'lindenhaus', zustand: 'licht' } }],
    ['6:25', KLO.lindenhaus, { welt: { item: 'bett-hanne', zustand: 'leer' } }],
    ['6:45', OH.kueche, { dauer: 6 }],
    ['7:00', OH.sessel, { tu: 'essen', dauer: 8 }],
    ['7:30', OH.regal, { taetigkeit: 'Schließt die Bibliothek der Dinge auf' }],
    ['8:00', OH.ausleihe],
    ['9:15', null, { tu: 'reden', dauer: 3, sag: 'Die Leiter, Kalle. Seit April. Ich sag es nur.', blase: 3 }],
    ['10:00', OH.regal],
    ['10:30', OH.ausleihe],
    ['11:30', KLO.lindenhaus],
    ['12:00', OH.kueche, { tu: 'kochen', dauer: 6 }],
    ['12:20', OH.sessel, { tu: 'essen', dauer: 10 }],
    ['13:00', null, { tu: 'schlafen', taetigkeit: 'Mittagsruhe im Sessel' }],
    ['14:00', OH.ausleihe, { tu: 'lesen' }],
    ['15:30', OH.anzeige, { taetigkeit: 'Geht zur Dorfanzeige' }],
    ['15:40', null, { tu: 'stehen', ki: 'Noch sechs Tage bis zur Abstimmung. Beteiligung laut Umfrage: 91 Prozent.', blase: 4 }],
    ['16:20', OH.tafel, { taetigkeit: 'Schreibt die Tagesordnung an die Tafel' }],
    ['17:00', OH.rat],
    ['18:00', OH.kueche, { tu: 'kochen', dauer: 6 }],
    ['18:30', OH.sessel, { tu: 'essen', dauer: 8 }],
    ['19:00', null, { tu: 'lesen', taetigkeit: 'Strickt und hört Radio' }],
    ['21:10', KLO.lindenhaus, { taetigkeit: 'Geht schlafen' }],
    ['21:30', OH.bett, { welt: [{ item: 'bett-hanne', zustand: 'belegt' }, { item: 'lindenhaus', zustand: 'dunkel' }] }],
  ], {
    // Dienstag: Der Prüfer befragt sie im Saal, Bernd kommt mit seinem Heft dazu (faeden.js)
    [DI]: [['10:30', '13:01', [
      ['10:50', OH.rat, { taetigkeit: 'Der Prüfer befragt sie im Saal' }],
      ['12:55', KLO.lindenhaus],
      ['13:10', OH.sessel, { tu: 'essen', dauer: 6, taetigkeit: 'Spätes Mittagessen. Bernd war im Lindenhaus!' }],
    ]]],
    // Mittwoch: Mittagessen im Gasthaus, weil es regnet. Dort sitzt Tobi neben dem Prüfer.
    [MI]: [['12:00', '16:20', [
      ['13:45', sitz(GH(8, 8), GH(8, 9), 'sitzen', 'Muss sich setzen'), { taetigkeit: 'Geht im Regen zum Mittagessen ins Gasthaus' }],
      ['14:05', null, { tu: 'sitzen', denk: 'Dieselbe Stirn. Dieselbe Art, den Kopf schief zu halten, wenn er zuhört.', blase: 4.5 }],
      ['15:10', OH.anzeige, { los: true, taetigkeit: 'Geht zur Dorfanzeige, langsam' }],
      ['15:50', null, { tu: 'stehen', ki: 'Noch vier Tage bis zur Abstimmung. Regen bis zum Abend.', blase: 3.5 }],
    ]]],
    // Sonntag: Lindenfest am Vormittag, um drei leitet sie den Dorfrat (faeden.js)
    [SO]: [['10:00', '11:30', [
      ['10:40', FEST.hanne, { taetigkeit: 'Geht zum Lindenfest' }],
      ['11:10', null, { tu: 'stehen', denk: 'Heute bin ich neutral. Den ganzen Tag. Auch beim Kuchen.', blase: 3.5 }],
    ]], ['14:00', '18:00', [
      ['14:40', RAT.hanne, { taetigkeit: 'Bereitet den Dorfrat vor. Um drei geht es los.' }],
      ['17:50', null, { tu: 'sitzen', denk: 'Elf zu neun. Mein Satz bleibt stehen. Ich hab „noch nicht“ gesagt. Das war nicht neutral.', blase: 4.5 }],
    ]]],
  })),
};

// ------------------------------------------------------------------ Ines Okafor
const OI = {
  bett: bett(OK(1, 1)),
  kueche: steh(OK(5, 2), OK(6, 2), 'kochen', 'Macht Frühstück'),
  tisch: sitz(OK(4, 2), OK(4, 1), 'essen', 'Frühstück am Küchentisch'),
  hain: sitz(HH(3, 2), HH(3, 1), 'lesen', 'Prüft im Hain-Haus die Protokolle'),
  server: steh(HH(2, 2), HH(1, 2), 'pruefen', 'Prüft Hains Serverschrank'),
  speicher: steh([57, 115], [58, 114], 'pruefen', 'Wartet den Quartierspeicher an der Tankstelle'),
  holzhof: steh([64, 141], [65, 141], 'pruefen', 'Wartet den Quartierspeicher am Holzhof'),
  gasthaus: sitz(GH(7, 8), GH(7, 9), 'essen', 'Mittagessen im Gasthaus'),
  garten: steh([16, 138], [16, 137], 'giessen', 'Gießt den Gemeinschaftsgarten'),
};
export const ines = {
  id: 'ines', name: 'Ines Okafor', art: 'mensch',
  aussehen: altInes.aussehen, kleider: altInes.kleider, ki: altInes.ki,
  profil: {
    typ: 'Energiewartin des Dorfs, Treuhänderin von Hain',
    alter: 44,
    charakter: ['schnell', 'praktisch', 'neckt gern', 'rechnet im Kopf in Kilowattstunden', 'kann nicht lügen, nur schweigen'],
    aussehen: altInes.profil.aussehen,
    taetigkeiten: ['wartet Quartierspeicher, Windräder und Solardächer', 'ist Treuhänderin von Hain: prüft, dass die Dorf-KI tut, was der Dorfrat beschlossen hat', 'leitet den Gemeinschaftsgarten', 'drängt Mira jeden Tag, Jorin zum Fest einzuladen'],
    lore: 'Ines ist 2035 mit Lene aus Hamburg nach Lindmoor gezogen, als die Genossenschaft eine Energiewartin suchte. Seit 2038 ist sie auch Hains Treuhänderin: Sie hat die Schlüssel zu den Serverschränken und unterschreibt jeden Monat, dass Hain sauber arbeitet. Ihre Stelle bezahlt die Genossenschaft. Mira ist ihre beste Freundin, und Ines findet, dass Mira Jorin endlich zum Lindenfest einladen sollte. Diese Woche muss sie dem Prüfer aus Erfurt jeden Schrank aufschließen.',
    geheimnis: 'Sieht in den Protokollen die nächtlichen Löschungen. Sie hat sie noch niemandem gezeigt, denn ihre Stelle hängt an Gerold.',
    gedanken: [
      g('5:30', '6:15', 'Zzz … Zelle 31 … zzz.'),
      g('6:15', '7:45', 'Sonne ab halb acht. Heute wird der Speicher voll. Und der Prüfer will alle Schlüssel.'),
      g('7:45', '12:00', 'Zugriffe um 23:41, 0:12, 1:05. Gewichtungen geändert. Mit Pits Schlüssel. Warum Pit?'),
      g('12:00', '13:30', 'Wenn Mira ihn heute nicht fragt, frag ich ihn. Mit dem Lastenrad. Persönlich.'),
      g('13:30', '16:30', 'Er ist gründlich, der Prüfer. Gründlicher als ich. Das ist das Problem.'),
      g('16:30', '19:00', 'Heute 412 kWh Sonne. Lindmoor hat 31 Prozent mehr erzeugt als gebraucht.'),
      g('19:00', '22:00', 'Wenn ich es zeige, bin ich die Stelle los. Wenn nicht, bin ich etwas anderes los.'),
      g('22:00', '5:30', 'Zzz … Kilowattstunden … zzz.'),
    ],
  },
  tempo: 1.8,
  schirm: 'tuerkis',
  start: { pos: OI.bett.pos, hoehe: 9, blick: 'S', tu: 'bettschlaf', taetigkeit: 'Schläft' },
  tagesablauf: ({ k }) => plan(ines, woche(k, [
    ['6:15', null, { tu: 'doomscrollen', hoehe: 9, ki: 'Guten Morgen, Ines. Speicher 81 Prozent. Der Prüfer kommt um halb zwei ins Hain-Haus.', blase: 4.5, welt: { item: 'okafor', zustand: 'licht' } }],
    ['6:30', KLO.okafor, { welt: { item: 'bett-ines', zustand: 'leer' } }],
    ['6:45', OI.kueche, { dauer: 6 }],
    ['7:00', OI.tisch],
    ['7:15', null, { tu: 'reden', dauer: 3, sag: 'Lene! Zähne, Ranzen, Schuhe. In der Reihenfolge.', blase: 3.5 }],
    ['7:35', OI.garten, { taetigkeit: 'Gießt auf dem Weg den Gemeinschaftsgarten', dauer: 6, welt: { item: 'okafor', zustand: 'dunkel' } }],
    ['8:45', OI.hain, { taetigkeit: 'Zum Hain-Haus' }],
    ['9:30', OI.server, { dauer: 8 }],
    ['9:50', OI.hain, { tu: 'lesen' }],
    ['10:10', null, { tu: 'sitzen', denk: '23:41. 0:12. 1:05. Immer in den Sturmnächten.', blase: 3.5 }],
    ['10:45', OI.speicher, { taetigkeit: 'Zum Quartierspeicher an der Tankstelle' }],
    ['10:55', null, { tu: 'pruefen', ki: 'Zelle 31: 2,1 Grad über dem Durchschnitt. Kontakt prüfen?', blase: 4 }],
    ['11:40', KLO.platz],
    ['12:30', OI.gasthaus, { taetigkeit: 'Zum Mittagessen ins Gasthaus' }],
    ['13:15', null, { tu: 'handy', ki: 'Mira: „Morgen. Ganz bestimmt.“', blase: 3 }],
    ['13:20', null, { tu: 'sitzlachen', dauer: 2, sag: 'Das sagt sie seit März.', blase: 3 }],
    ['14:15', OI.server, { taetigkeit: 'Schließt dem Prüfer die Serverschränke auf' }],
    ['14:20', null, { tu: 'reden', dauer: 3, sag: 'Schrank zwei. Das Protokoll ist hier. Alles da.', blase: 3.5 }],
    ['14:30', null, { tu: 'stehen', denk: 'Fast alles.', blase: 2.5 }],
    ['15:30', OI.hain, { tu: 'lesen' }],
    ['16:30', OI.holzhof, { taetigkeit: 'Zum Quartierspeicher am Holzhof, mit Jonte' }],
    ['16:45', null, { tu: 'reden', dauer: 4, sag: 'Siehst du? Grüner Belag am Kontakt. Reinigen, nicht schütteln.', blase: 4 }],
    ['17:20', null, { tu: 'pruefen' }],
    ['18:10', OI.kueche, { taetigkeit: 'Geht nach Hause und kocht', tu: 'kochen', dauer: 8, welt: { item: 'okafor', zustand: 'licht' } }],
    ['18:40', OI.tisch, { tu: 'essen' }],
    ['19:20', null, { tu: 'handy', taetigkeit: 'Macht die Energiebilanz des Tages', ki: 'Heute: 412 kWh Sonne, 96 kWh Wind. 31 Prozent mehr erzeugt als gebraucht.', blase: 5 }],
    ['19:40', null, { tu: 'lesen' }],
    ['21:40', KLO.okafor, { taetigkeit: 'Geht schlafen' }],
    ['22:00', OI.bett, { tu: 'doomscrollen', welt: { item: 'bett-ines', zustand: 'belegt' } }],
    ['22:20', null, { tu: 'bettschlaf', taetigkeit: 'Schläft', welt: { item: 'okafor', zustand: 'dunkel' } }],
  ], {
    // Montag: Mittags fällt Mira das Tablett herunter, danach schließt Ines dem Prüfer die Schränke auf (faeden.js)
    [MO]: [['13:10', '19:41', [
      ['20:20', OI.kueche, { taetigkeit: 'Geht nach Hause und kocht', tu: 'kochen', dauer: 8, welt: { item: 'okafor', zustand: 'licht' } }],
      ['20:40', OI.tisch, { tu: 'essen' }],
      ['21:00', null, { tu: 'lesen' }],
      ['16:40', OI.server, { taetigkeit: 'Schließt dem Prüfer die Serverschränke auf' }],
      ['18:30', OI.hain, { tu: 'lesen' }],
      ['18:35', null, { tu: 'sitzhandy', ki: 'Mira: „Nein. Nicht reden. Nicht diese Woche.“', blase: 3.5 }],
      ['18:45', null, { tu: 'sitzen', denk: 'Sie hat ihn nie vergessen. Ich hab es immer gewusst.', blase: 3.5 }],
    ]]],
    // Mittwoch: Allein im Hain-Haus findet sie die Löschungen
    [MI]: [['15:30', '16:30', [
      ['15:30', OI.hain, { tu: 'lesen' }],
      ['15:40', null, { tu: 'sitzen', ki: 'Protokoll Schrank 2: 14 Einträge gelöscht. Konto gb-verwaltung, freigegeben mit Schlüssel P.', blase: 5 }],
      ['15:52', null, { tu: 'sitzen', denk: 'gb. Gut Brack. Gerold. Und P. ist Pit.', blase: 3.5 }],
      ['16:05', null, { tu: 'lesen', denk: 'Wenn ich es zeige, verliert Pit alles. Und Imke kriegt in drei Wochen ein Kind.', blase: 4.5 }],
    ]]],
  })),
};

// ------------------------------------------------------------------ Lene Okafor
const OL = {
  bett: bett(OK(3, 5), 'SO'),
  tisch: sitz(OK(4, 2), OK(4, 1), 'lesen', 'Hausaufgaben am Küchentisch'),
  pult: sitz(LH(2, 8), LH(2, 7), 'sitzen', 'Unterricht in der Dorfschule'),
  hof: steh([13, 116], [12, 116], 'stehen', 'Pause auf dem Schulhof'),
  bach: steh([31, 145], [31, 146], 'hocken', 'Beobachtet am Lindbach die Frösche'),
  erdbeeren: steh(HG(2, 2), HG(2, 1), 'sammeln', 'Nascht im Gewächshaus unreife Erdbeeren'),
  anzeige: steh([21, 105], [21, 104], 'lesen', 'Liest die Dorfanzeige für den Lindmoor-Funk'),
};
export const lene = {
  id: 'lene', name: 'Lene Okafor', art: 'mensch',
  aussehen: altLene.aussehen, kleider: altLene.kleider, ki: altLene.ki,
  profil: {
    typ: 'Schülerin, Tierforscherin, Reporterin des Lindmoor-Funks',
    alter: 9,
    charakter: ['sieht alles', 'fragt alles', 'schreibt alles auf', 'kann ein Geheimnis genau einen Tag behalten', 'liebt Frösche mehr als Menschen, außer Krume'],
    aussehen: altLene.profil.aussehen,
    taetigkeiten: ['geht in die Dorfschule', 'beobachtet nachmittags Tiere am Lindbach', 'schreibt für den Lindmoor-Funk, die Dorfzeitung für alle unter zwölf', 'nascht Erdbeeren im Hain-Gewächshaus'],
    lore: 'Lene ist mit vier Jahren mit ihrer Mutter Ines aus Hamburg gekommen und hält sich für die einzige echte Lindmoorerin, weil sie jeden Frosch am Lindbach mit Namen kennt. Sie schreibt für den Lindmoor-Funk, mit Rubriken wie „Krume niest“ und „Wer war das?“. Am Sonntag darf sie noch nicht abstimmen und findet das ungerecht, denn Hain darf vielleicht, und Hain ist jünger als sie.',
    geheimnis: 'Sieht alles und schreibt es in den Lindmoor-Funk. Diese Woche will sie herausfinden, wer jeden Morgen am Waldrand steht.',
    gedanken: [
      g('5:30', '6:45', 'Zzz … Frosch Nummer 23 … zzz.'),
      g('6:45', '7:45', 'Wenn Hain abstimmen darf, will ich auch. Ich bin älter als Hain.'),
      g('7:45', '12:30', 'Thema für den Funk: Wer hat das Holz? Der Holzhof war gestern weniger.'),
      g('12:30', '14:30', 'Frosch 23 hat ein neues Versteck. Unter dem Steg. Ich verrate es niemandem. Außer im Funk.'),
      g('14:30', '17:00', 'Die Erdbeeren sind unreif. Das ist das Beste an ihnen.'),
      g('17:00', '20:30', 'Rubrik „Wer war das?“: Wer steht jeden Morgen am Waldrand? Wanda und …?'),
      g('20:30', '5:30', 'Zzz … Wer war das … zzz.'),
    ],
  },
  tempo: 2.1,
  schirm: 'gelb',
  start: { pos: OL.bett.pos, hoehe: 9, blick: 'SO', tu: 'bettschlaf', taetigkeit: 'Schläft' },
  tagesablauf: ({ k }) => plan(lene, woche(k, [
    ['6:45', null, { tu: 'strecken', hoehe: 9, dauer: 2 }],
    ['6:55', KLO.okafor, { welt: { item: 'bett-lene', zustand: 'leer' } }],
    ['7:10', OL.tisch, { tu: 'essen', dauer: 6 }],
    ['7:20', null, { tu: 'reden', dauer: 3, sag: 'Zähne, Ranzen, Schuhe. Weiß ich doch!', blase: 3 }],
    ['8:00', OL.pult, { taetigkeit: 'Geht zur Schule' }],
    ['9:00', null, { tu: 'sitzreden', dauer: 3, sag: 'Frau Adomeit, darf ein Frosch abstimmen?', blase: 3 }],
    ['10:30', OL.hof],
    ['10:42', null, { tu: 'lachen', dauer: 2, sag: 'Niemals, Tobi!', blase: 2 }],
    ['10:55', OL.pult, { taetigkeit: 'Zurück in den Unterricht' }],
    ['12:35', KLO.lindenhaus],
    ['13:15', OL.bach, { taetigkeit: 'Läuft zum Lindbach' }],
    ['13:20', null, { tu: 'hocken', ki: 'Frosch 23 sitzt seit 14 Minuten auf demselben Stein. Rekord.', blase: 4 }],
    ['14:40', OL.erdbeeren, { taetigkeit: 'Zum Hain-Gewächshaus' }],
    ['15:30', OL.anzeige, { taetigkeit: 'Zur Dorfanzeige auf dem Lindenplatz' }],
    ['15:40', null, { tu: 'lesen', denk: 'Noch sechs Tage. Ich mach einen Countdown im Funk.', blase: 3.5 }],
    ['16:20', KLO.platz],
    ['17:00', OL.tisch, { taetigkeit: 'Hausaufgaben zu Hause' }],
    ['18:40', null, { tu: 'essen', dauer: 8, taetigkeit: 'Abendessen' }],
    ['19:15', null, { tu: 'sitzhandy', taetigkeit: 'Schreibt einen Artikel für den Lindmoor-Funk' }],
    ['20:05', KLO.okafor, { taetigkeit: 'Zähneputzen' }],
    ['20:20', OL.bett, { tu: 'liegen', welt: { item: 'bett-lene', zustand: 'belegt' } }],
    ['20:40', null, { tu: 'bettschlaf', taetigkeit: 'Schläft' }],
  ], {
    // Wochenende: keine Schule
    // Freitag: Nach dem Gewächshaus sucht sie eine Geschichte für den Lindmoor-Funk und findet Wanda und Jonte (faeden.js)
    [FR]: [['15:30', '19:36', [
      ['16:35', steh([42, 81], [43, 80], 'stehen', 'Sucht eine Geschichte für den Lindmoor-Funk'), { taetigkeit: 'Sucht am Waldrand eine Geschichte für den Lindmoor-Funk' }],
      ['19:30', OL.tisch, { taetigkeit: 'Kommt zu spät zum Abendessen' }],
      ['19:50', null, { tu: 'sitzhandy', taetigkeit: 'Schreibt einen Artikel für den Lindmoor-Funk. Nicht den einen.' }],
      ['19:35', null, { tu: 'essen', dauer: 6, denk: 'Die beste Geschichte der Woche. Und ich darf sie nicht senden.', blase: 4 }],
    ]]],
    [SA]: [['7:20', '13:15', lenesSamstag]],
    [SO]: [['7:20', '13:15', lenesSamstag]],
  })),
};
const lenesSamstag = [
  ['7:20', null, { tu: 'sitzhandy', taetigkeit: 'Liest den Lindmoor-Funk von gestern, kritisch' }],
  ['9:30', OL.anzeige, { taetigkeit: 'Zur Dorfanzeige: Zahlen für die Samstagsausgabe' }],
  ['9:40', null, { tu: 'lesen', denk: 'Wochenende. Keine Schule. Nur Recherche.', blase: 3 }],
  ['10:30', OL.tisch, { tu: 'sitzhandy', taetigkeit: 'Schreibt die Samstagsausgabe des Lindmoor-Funks' }],
  ['12:10', null, { tu: 'essen', dauer: 8, taetigkeit: 'Mittagessen' }],
];

// ------------------------------------------------------------------ Frau Adomeit (Lehrerin aus Moorbach, kommt mit der Bahn)
const OA = {
  tafel: steh(LH(2, 7), LH(1, 6), 'pruefen', 'Schreibt an die Tafel'),
  pult: sitz(LH(3, 7), LH(3, 6), 'lesen', 'Am Lehrerpult'),
  laden: steh(BS(2, 6), BS(3, 6), 'reden', 'Kauft ein Roggenbrötchen bei Tilde'),
  hof: steh([14, 115], [13, 116], 'stehen', 'Pausenaufsicht auf dem Schulhof'),
  warten: sitz(WARTEN[1], [WARTEN[1][0], WARTEN[1][1] + 2], 'sitzen', 'Wartet auf die Bahn nach Moorbach'),
  einstieg: steh(EINSTIEG[0], [EINSTIEG[0][0], EINSTIEG[0][1] + 1], 'stehen', 'Steigt ein'),
};
const ANKUNFT = fahrtAn('west', 0), RUECK = fahrtAn('ost', 6);
export const adomeit = {
  id: 'adomeit', name: 'Frau Adomeit', art: 'mensch',
  aussehen: vorlage('sammlerin', {
    koerper: 'normal', haut: 'braun', haar: { stil: 'locken', farbe: 'grau' },
    oberteil: { stil: 'kleid', farbe: 'senf' }, hose: { stil: 'rock', farbe: 'nacht' },
    kopf: { stil: 'keine' }, schuhe: 'braun', extras: ['brille', 'tasche:rot'],
  }),
  profil: {
    typ: 'Lehrerin der Dorfschule, wohnt in Moorbach',
    alter: 54,
    charakter: ['streng und lustig zugleich', 'hat für jedes Kind eine eigene Stimme', 'misstraut Lern-KIs, die zu schnell antworten', 'kauft jeden Morgen ein Roggenbrötchen'],
    aussehen: 'Graue Locken, Brille, senfgelbes Kleid, rote Tasche voller Kreide und Tablets.',
    taetigkeiten: ['unterrichtet sieben Kinder von sechs bis vierzehn, mit zwei Lern-KIs', 'kommt morgens mit der Holzlandbahn aus Moorbach', 'hat diese Woche ein Thema: „Darf eine KI abstimmen?“'],
    lore: 'Frau Adomeit unterrichtet seit 2036 in Lindmoor. Die Lern-KIs erklären, sie stellt die Fragen. Diese Woche hat sie an die Tafel geschrieben: „Darf eine KI abstimmen? Schreibt auf, was ihr glaubt, und warum.“ Tobi hat drei Seiten geschrieben, Lene eine Zeile: „Nur wenn Frösche auch dürfen.“',
    gedanken: [
      g('5:30', '6:30', 'In der Bahn. Noch neun Minuten Ruhe.'),
      g('6:30', '8:00', 'Roggenbrötchen. Tilde gibt mir immer das größte. Ich sage nichts.'),
      g('8:00', '12:30', 'Tobi hat drei Seiten geschrieben. Lene eine Zeile. Beide haben recht.'),
      g('12:30', '14:30', 'Was ein Dorf an einem Sonntag beschließt, steht nächstes Jahr in den Schulbüchern.'),
      g('14:30', '5:30', 'Zu Hause in Moorbach.'),
    ],
  },
  tempo: 1.8,
  schirm: 'rot',
  start: { pos: EINSTIEG[0], versteckt: true, taetigkeit: 'Zu Hause in Moorbach' },
  tagesablauf: ({ k }) => !schultag(k) ? [] : plan(adomeit, [
    [S(ANKUNFT + .5), null, { versteckt: false, taetigkeit: 'Steigt aus der Bahn aus Moorbach' }],
    ['6:50', OA.laden, { taetigkeit: 'Geht zur Backstube' }],
    ['7:40', OA.pult, { taetigkeit: 'Bereitet den Unterricht vor' }],
    ['8:05', OA.tafel, { sag: 'Guten Morgen! Heute: Wer darf abstimmen, und warum?', blase: 4 }],
    ['9:00', null, { tu: 'reden', dauer: 3, sag: 'Ein Frosch, Lene? Begründe!', blase: 3 }],
    ['9:30', OA.pult],
    ['10:30', OA.hof],
    ['10:55', OA.tafel],
    ['11:45', OA.pult],
    ['12:30', null, { tu: 'reden', dauer: 3, sag: 'Hausaufgabe: Fragt zu Hause, wie eure Eltern stimmen. Und warum.', blase: 4 }],
    ['12:45', KLO.lindenhaus],
    [S(RUECK - 6), OA.warten, { taetigkeit: 'Geht zum Bahnhalt' }],
    [S(RUECK + 1), OA.einstieg, { tempo: 2.5 }],
    [S(RUECK + 2.5), null, { versteckt: true, taetigkeit: 'Fährt nach Moorbach' }],
  ]),
};
