// Das verirrte Wandererpaar: Paul Behrens und Sanne Okonkwo-Behrens aus Leipzig (wandern die SaaleHorizontale rund um Jena)
//
// Sie kommen am Vormittag über den Ostweg (Kartenrand bei 79, 103), sehen am Holzhof die Lastenroboter,
// streiten an der Gabelung am Südweg liebevoll über KI gegen Papierkarte, nehmen Lotses „Abkürzung“
// und verlaufen sich im Forst. Sie tauchen an der Rehwiese wieder auf (Rehe), rasten auf dem Steg am
// Teich, lesen den Wegweiser am Hof, fragen Jorin nach dem Weg, gehen über den Hofweg nach Lindmoor,
// schauen dem Dorfrat zu (bei Regen: Unterschlupf in der Backstube), holen Brötchen bei Tilde, sitzen
// auf der Bank unter der Linde und fahren am Abend mit der Holzlandbahn nach Moorbach ins Gasthaus.
//
// Zeitplan (Sonne; Nebel: verlaufen sich länger, Regen: Capes, Backstube statt Dorfrat)
//   1:00  aus dem Osten über den Ostweg          1:07 – 1:22  am Holzhof (Roboter werden abgeladen)
//   1:30  zum Waldrand am Südweg                  1:40 – 1:58  Waldrand (70, 92): Lotse gegen Papier
//   1:58  „Abkürzung“ in den Wald (versteckt)    2:16 – 2:29  Rehwiese (Nebel: ab 2:21)  Begegnung
//   2:29  zum Teich                              2:45 – 3:14  Rast auf dem Steg (28/29, 49)
//   3:15  zum Wegweiser am Hof (41, 48)          3:40 – 4:03  fragen Jorin am Hackklotz   Begegnung
//   4:03  über den Hofweg nach Lindmoor          4:50 – 5:36  schauen dem Dorfrat zu (49/50, 109/110)
//   5:44 – 6:00  Brötchen bei Tilde (Begegnung)  6:04 – 6:36  Bank „Bienenkönigin“ unter der Linde
//   6:37  zum Halt Lindmoor Süd, Wartehalle, 7:14 mit der Holzlandbahn (Zug 4) nach Moorbach
import { vorlage } from '../../catalog/figuren.js';
import { zeit } from '../../engine/drehbuch.js';
import { klo } from './bedarf.js';
import { WARTEN, EINSTIEG } from '../bahn.js';

const zeitPlus = (t, d) => zeit(t) + d;

export const RAND = [79, 103];
export const TEMPO_WANDER = 1.4;

// Wo stehen die beiden? Paul zuerst, Sanne daneben (in der Ansicht nebeneinander: x+1, y-1)
export const ORTE = {
  holzhof: [[70, 104], [71, 103]],
  gabelung: [[71, 91], [70, 92]],   // Wiese zwischen Holzhof und Waldrand, wo der Südweg im Wald verschwindet
  wald: [[66, 86], [67, 85]],
  rehe: (w) => w.id === 'regen' ? [[17, 33], [18, 32]] : [[24, 34], [25, 33]],
  steg: [[29, 49], [27, 49]],   // Sanne kommt zuerst an und setzt sich nach außen
  wegweiser: [[40, 49], [41, 49]],
  jorin: [[42, 46], [43, 45]],   // links hinter Jorin (43, 46), vor dem Baum im Vordergrund sicher
  dorfrat: [[49, 110], [50, 109]],
  laden: [[41, 97], [41, 98]],
  bank: [[44, 105], [45, 105]],
};

export const tagWetter = (w) => ({
  regen: w.id === 'regen', nebel: w.id === 'nebel', wind: w.id === 'wind',
  // Regencape zwischen den Schauern: 1:30 – 2:22, 4:25 – 5:40 und ab 6:28
  verlaufen: w.id === 'nebel' ? '2:21' : '2:16',   // wann sie an der Rehwiese aus dem Wald kommen
  weiter: w.id === 'nebel' ? '2:36' : '2:33',      // wann sie von der Rehwiese zum Teich aufbrechen
});

const gemeinsam = {
  art: 'mensch',
  tempo: TEMPO_WANDER,
  start: { pos: RAND, versteckt: true, blick: 'W', taetigkeit: 'Noch unterwegs auf dem Fernwanderweg' },
};

// ------------------------------------------------------------------ Paul
export const paul = {
  ...gemeinsam,
  id: 'paul',
  name: 'Paul Behrens',
  aussehen: vorlage('waldarbeiter', {
    koerper: 'normal', haut: 'rosig', bart: 'kurz',
    haar: { stil: 'kurz', farbe: 'hellblond' },
    kopf: { stil: 'keine' },
    oberteil: { stil: 'jacke', farbe: 'petrol', farbe2: 'orange' }, hose: { stil: 'shorts', farbe: 'grau' },
    schuhe: 'anthrazit', extras: ['brille', 'rucksack:orange'],
  }),
  kleider: {
    regen: { kopf: { stil: 'kapuze', farbe: 'orange' }, oberteil: { stil: 'mantel', farbe: 'orange', farbe2: 'petrol' } },
    wind: { kopf: { stil: 'muetze', farbe: 'petrol' } },
  },
  profil: {
    typ: 'Wanderer aus Leipzig, Informatiklehrer',
    alter: 43,
    charakter: ['begeisterungsfähig', 'vertraut seiner KI blind', 'liest jede Bewertung', 'gibt nie zu, dass er sich verlaufen hat', 'kann zehn Minuten Stille kaum aushalten'],
    aussehen: 'Hellblonde Stoppelhaare, kurzer Bart, Brille. Petrolfarbene Funktionsjacke mit orangen Nähten, graue Wandershorts in jedem Wetter, ein orangefarbener Rucksack mit Solarpaneel auf der Klappe.',
    taetigkeiten: ['wandert mit Sanne die SaaleHorizontale und einen Abstecher ins Holzland', 'fragt Lotse alles', 'fotografiert Roboter'],
    lore: 'Paul unterrichtet am Leibniz-Gymnasium „Verantwortung im Netz“, ein Pflichtfach seit 2034. Er weiß genau, dass man einer KI nicht blind vertrauen soll, und tut es trotzdem, weil Lotse in elf Jahren nur dreimal falsch lag. Lotse plant Wege aus den Daten der Kartenkooperative, und die kennt die Rückegasse im Lindmoorer Forst noch als Weg. Die SaaleHorizontale rund um Jena, mit einem Abstecher ins Holzland, ist Pauls und Sannes Urlaub, zehn Tage zu Fuß, mit Übernachtungen in Dorfgasthäusern, die es seit der Stillen Wende wieder überall gibt.',
    gedanken: [
      { von: 60, bis: 100, text: 'Lotse sagt, die Fuhre ist klimaneutral. Natürlich ist sie das. Trotzdem toll.' },
      { von: 100, bis: 118, text: 'Elf Minuten Abkürzung. Lotse hat 4,8 Sterne. Was soll schiefgehen?' },
      { von: 118, bis: 135, text: 'Das ist kein Weg mehr. Das ist ein Farn.' },
      { von: 135, bis: 150, text: 'Rehe! Echte Rehe! Nicht bewegen. Ganz flach atmen.' },
      { von: 150, bis: 196, text: 'Wann habe ich zum letzten Mal zehn Minuten nichts gemacht?' },
      { von: 196, bis: 245, text: 'Ein echter Holzfäller. Mit Axt. Und ohne Navi. Wie im Film.' },
      { von: 245, bis: 345, text: 'Hier wird über Windradflügel abgestimmt. Mit Kuchen. Ich will auch einen Dorfrat.' },
      { von: 345, bis: 400, text: 'Bestes Brötchen der Tour. Ich schreib eine Bewertung. Nein. Ich sag es einfach.' },
      { von: 400, bis: 430, text: 'Noch sieben Kilometer bis Moorbach. Diesmal nimmt Sanne die Karte.' },
      { von: 100, bis: 135, wetter: 'nebel', text: 'Lotse, wo sind wir? „Signal schwach.“ Ich auch, Lotse. Ich auch.' },
      { von: 80, bis: 140, wetter: 'regen', text: 'Lotse sagte null Prozent Regen. Lotse hat jetzt 4,7 Sterne.' },
    ],
  },
  ki: { name: 'Lotse' },
  tagesablauf: ({ wetter }) => {
    const w = tagWetter(wetter), O = ORTE;
    return [
      { t: '1:00', versteckt: false, geh: O.holzhof[0], taetigkeit: w.nebel ? 'Kommt im Nebel über den Ostweg' : 'Kommt über den Ostweg nach Lindmoor', ...(w.wind ? { kleid: 'wind' } : {}) },
      { t: '1:08', blick: 'N', tu: 'handy', taetigkeit: 'Bestaunt die Lastenroboter am Holzhof', sag: 'Sanne, guck! Lotse, was ist das?', blase: 3 },
      { t: '1:10.5', ki: 'Lastenroboter der Forstgenossenschaft Lindmoor, Baujahr 2039. Sie holen nachts das Holz aus dem Forst. Bitte nicht streicheln.', blase: 4.5 },
      { t: '1:16', blick: O.holzhof[1], tu: 'reden', dauer: 2.5, sag: 'Deine Karte ist von 2019, Schatz.', blase: 3 },
      ...(w.regen ? [
        { t: '1:20.5', ki: `Korrektur: Regen ab ${wetter.uhr('1:30')}. Ich empfehle das Cape.`, blase: 3.5, kleid: 'regen' },
      ] : []),
      { t: '1:30', geh: O.gabelung[0], taetigkeit: 'Folgt Lotse über den Südweg nach Norden' },
      // Gabelung: Lotse gegen Papier
      { t: '1:41', blick: 'NW', tu: 'handy', taetigkeit: 'Streitet liebevoll mit Sanne: Lotse oder Papierkarte?' },
      { t: '1:41.5', ki: w.nebel ? 'Signal schwach. Abkürzung trotzdem empfohlen: Rückegasse nach Nordwesten, spart 11 Minuten.' : 'Abkürzung gefunden: Rückegasse nach Nordwesten. Spart 11 Minuten bis zur Eulen-Eiche.', blase: 4.5 },
      { t: '1:49', blick: O.gabelung[1], tu: 'reden', dauer: 2.5, sag: 'Lotse hat 4,8 Sterne, Sanne. Deine Karte hat Kaffeeflecken.', blase: 3.5 },
      { t: '1:55.5', tu: 'winken', dauer: 2, sag: w.regen ? 'Elf Minuten weniger nass! Komm!' : 'Elf Minuten! Komm!', blase: 2.5 },
      { t: '1:58', geh: O.wald[0], taetigkeit: 'Nimmt Lotses Abkürzung durch den Wald' },
      { t: '2:04', versteckt: true, taetigkeit: w.nebel ? 'Hat sich im Nebel verlaufen' : 'Hat sich im Wald verlaufen' },
      { t: '2:04.2', geh: w.regen ? [19, 31] : [21, 33], tempo: 10, taetigkeit: 'Irrt durchs Dickicht' },
      // 2:16 – 2:29 (Nebel 2:21 – 2:34): Begegnung „Rehe statt Abkürzung“
      ...(w.regen ? [
        // am Regentag sitzt Knopf auf dem Weg (29, 43): außen herum
        { t: zeitPlus(w.weiter, 1.5), geh: [27, 44], taetigkeit: 'Folgt Sanne zum Teich', kleid: null },
        { t: '2:47.5', geh: O.steg[0] },
      ] : [{ t: zeitPlus(w.weiter, 1.5), geh: O.steg[0], taetigkeit: 'Folgt Sanne zum Teich' }]),
      { t: '2:54.5', blick: 'W', tu: 'sitzen', taetigkeit: 'Rastet auf dem Steg' },
      { t: '2:55', ki: 'Ruhemodus bis 13:00? Ich melde mich, wenn etwas Interessantes …', blase: 3.5 },
      { t: '2:58.5', tu: 'sitzreden', dauer: 2.5, sag: 'Nein, Lotse. Einfach Ruhe.', blase: 2.5 },
      { t: '3:01', tu: 'sitzen' },
      { t: '3:09', denk: 'Wann habe ich zum letzten Mal zehn Minuten nichts gemacht?', blase: 4 },
      { t: '3:15', geh: O.wegweiser[0], taetigkeit: 'Zum Wegweiser am Hof' },
      { t: '3:31', blick: 'N', tu: 'handy', sag: 'Lotse sagt: Hier wohnt ein Holzfäller. Mit null Bewertungen.', blase: 3.5 },
      { t: '3:35', blick: [43, 46], tu: 'stehen' },
      // 3:40 – 4:03: Begegnung „Ein Mensch statt einer Karte“ (Jorin)
      { t: '4:02.5', geh: w.regen ? O.laden[0] : O.dorfrat[0], taetigkeit: 'Über den Hofweg nach Lindmoor', ...(w.regen ? { kleid: 'regen' } : {}) },
      ...(w.regen ? [
        { t: '4:50.5', blick: 'N', tu: 'stehen', taetigkeit: 'Wartet in der Backstube, bis der Schauer vorbei ist' },
        { t: '4:52', sag: 'Lotse, wann hört es auf?', blase: 2.5 },
        { t: '4:54', ki: `Um ${wetter.uhr('5:40')}. Diesmal stimmt es. Ich habe beim Wetterdienst nachgefragt.`, blase: 4 },
        { t: '5:14', blick: 'N', tu: 'nicken', dauer: 4, taetigkeit: 'Liest die Tafel über der Theke' },
        { t: '5:30', blick: 'N', tu: 'stehen' },
      ] : [
        { t: '4:54.5', blick: 'W', tu: 'stehen', taetigkeit: 'Schaut dem Dorfrat unter der Linde zu' },
        { t: '4:57', tu: 'handy', sag: 'Lotse, was ist ein Dorfrat?', blase: 2.5 },
        { t: '4:59.5', ki: 'Offene Versammlung des Dorfes, einmal im Monat. Gäste dürfen zuhören, nicht abstimmen.', blase: 4 },
        { t: '5:20', tu: 'lachen', dauer: 2, denk: 'Hier wird über Windradflügel abgestimmt. Mit Kuchen.', blase: 3.5 },
        { t: '5:45', geh: O.laden[0], taetigkeit: 'Holt Brötchen in der Backstube' },
        { t: '5:57.5', blick: 'N', tu: 'stehen' },
      ]),
      // 5:50 – 6:01: Begegnung „Zwei Roggen für Wanderer“ (Tilde)
      { t: '6:10', geh: O.bank[0], taetigkeit: 'Sitzt mit Sanne unter der Linde', ...(w.regen ? { kleid: null } : {}) },
      { t: '6:17', blick: 'S', hoehe: 7, tu: 'essen', dauer: w.regen ? 4 : 7, traegt: null },
      { t: w.regen ? '6:21' : '6:24', tu: 'sitzen' },
      ...(w.regen ? [] : [
        { t: '6:25', sag: 'Bestes Brötchen der Tour. Ich schreib eine Bewertung.', blase: 3 },
        { t: '6:31', tu: 'sitzlachen', dauer: 2.5 },
        { t: '6:33.5', tu: 'sitzen' },
      ]),
      // Abends mit der Holzlandbahn nach Moorbach (Zug 4, hält 7:14 – 7:20 in Lindmoor Süd, Abfahrt 20:30 Uhr)
      { t: w.regen ? '6:22' : '6:37', hoehe: 0, geh: WARTEN[0], taetigkeit: 'Geht zum Halt Lindmoor Süd', ...(w.regen ? { kleid: 'regen' } : {}) },
      { t: w.regen ? '6:50' : '7:04', blick: 'S', hoehe: 7, tu: 'sitzen', taetigkeit: 'Wartet in der Wartehalle auf die Bahn' },
      { t: w.regen ? '6:52' : '7:05', ki: 'Lotse: Holzlandbahn 20:30 nach Moorbach, Wagen 2. Das Gasthaus „Zum Sägewerk“ weiß Bescheid.', blase: 4 },
      { t: '7:14.3', hoehe: 0, geh: EINSTIEG[0], taetigkeit: 'Steigt in die Holzlandbahn' },
      { t: '7:17.6', versteckt: true, taetigkeit: 'Fährt mit der Holzlandbahn nach Moorbach, Gasthaus „Zum Sägewerk“' },
      { t: '7:22', geh: RAND, flieg: true, tempo: 500 },
    ];
  },
};

// ------------------------------------------------------------------ Sanne
export const sanne = {
  ...gemeinsam,
  id: 'sanne',
  name: 'Sanne Okonkwo-Behrens',
  aussehen: vorlage('sammlerin', {
    koerper: 'schmal', haut: 'dunkel',
    haar: { stil: 'locken', farbe: 'schwarz' },
    kopf: { stil: 'stirnband', farbe: 'rot' },
    oberteil: { stil: 'weste', farbe: 'senf', farbe2: 'creme' }, hose: { stil: 'hose', farbe: 'moos' },
    schuhe: 'braun', extras: ['ohrring', 'rucksack:rot'],
  }),
  kleider: {
    regen: { kopf: { stil: 'kapuze', farbe: 'rot' }, oberteil: { stil: 'mantel', farbe: 'rot', farbe2: 'senf' } },
  },
  profil: {
    typ: 'Wanderin aus Leipzig, Hebamme',
    alter: 41,
    charakter: ['ruhig', 'trocken humorvoll', 'liest Papierkarten wie andere Leute Romane', 'hat einen Kompass von ihrer Großmutter', 'gewinnt jeden Streit, ohne laut zu werden'],
    aussehen: 'Schwarze Locken unter einem roten Stirnband, senfgelbe Weste, Wanderhose in Moosgrün, ein roter Rucksack. In der Westentasche eine gefaltete Wanderkarte von 2019 und ein Messingkompass.',
    taetigkeiten: ['wandert mit Paul die SaaleHorizontale', 'liest die Papierkarte', 'erkennt Tiere vor allen anderen'],
    lore: 'Sanne arbeitet im Geburtshaus Plagwitz und hat in zwölf Jahren 600 Kindern auf die Welt geholfen, oft nachts, oft ohne Netz. 2039 hat sie ein halbes Jahr im Lebenshaus Lobeda in Jena hospitiert, wo Kinder in künstlichen Gebärmüttern heranwachsen. Darüber redet sie nicht gern. Sie sagt nur, die Zahlen hätten nicht gestimmt. Ihre eigene KI heißt Kranich und ist im Urlaubsmodus: Kranich meldet sich nur bei Notfällen und bei Nachrichten von ihrer Mutter in Enugu. Die Wanderkarte von 2019 hat sie auf einem Flohmarkt gekauft, weil darauf die alten Rückegassen eingezeichnet sind, „damit ich weiß, wo ich nicht langgehen soll“.',
    gedanken: [
      { von: 60, bis: 100, text: 'Holzhof. Steht nicht auf meiner Karte. Steht aber da.' },
      { von: 100, bis: 118, text: 'Ich gebe uns zwanzig Minuten. Dann zählt Papier.' },
      { von: 118, bis: 135, text: 'Norden ist da. Der Teich müsste da sein. Paul müsste zuhören.' },
      { von: 135, bis: 150, text: 'Eine Ricke mit Kitz. Ganz ruhig. Wir sind nur Bäume mit Rucksäcken.' },
      { von: 150, bis: 196, text: 'Ein Reiher. Der steht da seit zehn Minuten. Wie macht der das?' },
      { von: 196, bis: 245, text: 'Einfach fragen. Menschen sind auch eine Art Karte.' },
      { von: 245, bis: 345, text: 'Sieben zu drei für die schwarzen Flügel. Vernünftige Leute hier.' },
      { von: 345, bis: 400, text: 'Kranich, sag Mama: Wir haben uns verlaufen, und es war wunderschön.' },
      { von: 400, bis: 430, text: 'Karte, Kompass, Paul. In der Reihenfolge.' },
      { von: 100, bis: 135, wetter: 'nebel', text: 'Nebel. Dann eben nach Kompass. Paul, komm.' },
    ],
  },
  ki: { name: 'Kranich' },
  tagesablauf: ({ wetter }) => {
    const w = tagWetter(wetter), O = ORTE;
    return [
      { t: '1:01.5', versteckt: false, geh: O.holzhof[1], taetigkeit: w.nebel ? 'Kommt im Nebel über den Ostweg' : 'Kommt über den Ostweg nach Lindmoor' },
      { t: '1:12', blick: 'N', tu: 'karte', taetigkeit: 'Sucht den Holzhof auf ihrer Papierkarte', sag: 'Holzhof. Steht auf meiner Karte nicht drauf.', blase: 3 },
      { t: '1:19', blick: O.holzhof[0], tu: 'lachen', dauer: 2, sag: 'Und trotzdem weiß sie, wo Norden ist.', blase: 3, ...(w.regen ? { kleid: 'regen' } : {}) },
      { t: '1:31.5', geh: O.gabelung[1], taetigkeit: 'Geht mit Paul über den Südweg nach Norden' },
      { t: '1:42', blick: 'N', tu: 'karte', taetigkeit: 'Streitet liebevoll mit Paul: Papierkarte oder Lotse?' },
      { t: '1:46', sag: w.nebel ? 'Auf der Karte ist da nur Grün. Und im Moment nur Grau.' : 'Auf der Karte ist da nur Grün. Viel Grün. Und eine gestrichelte Linie.', blase: 3.5 },
      { t: '1:52', blick: 'paul', tu: 'lachen', dauer: 2, sag: 'Meine Karte hat einen Kompass. Und mich.', blase: 3 },
      { t: '1:56', tu: 'stehen', denk: 'Ich gebe uns zwanzig Minuten. Dann zählt Papier.', blase: 3 },
      { t: '1:59.5', geh: O.wald[1], taetigkeit: 'Folgt Paul seufzend in den Wald' },
      { t: '2:06', versteckt: true, taetigkeit: w.nebel ? 'Hat sich im Nebel verlaufen' : 'Hat sich im Wald verlaufen' },
      { t: '2:06.2', geh: w.regen ? [20, 30] : [23, 31], tempo: 10, taetigkeit: 'Sucht mit dem Kompass den Weg' },
      // 2:16 – 2:29 (Nebel 2:21 – 2:34): Begegnung „Rehe statt Abkürzung“
      ...(w.regen ? [
        { t: w.weiter, geh: [27, 44], taetigkeit: 'Führt jetzt: nach Karte zum Teich', kleid: null },
        { t: '2:45.5', geh: O.steg[1] },
      ] : [{ t: w.weiter, geh: O.steg[1], taetigkeit: 'Führt jetzt: nach Karte zum Teich' }]),
      { t: w.regen ? '2:54' : '2:52.5', blick: 'W', tu: 'sitzen', taetigkeit: 'Rastet auf dem Steg' },
      { t: w.regen ? '2:54.5' : '2:53', tu: 'essen', dauer: 7 },
      { t: w.regen ? '3:01.5' : '3:00', tu: 'sitzen' },
      { t: '3:04', blick: 'SW', tu: 'sitzreden', dauer: 3, sag: 'Siehst du den Reiher? Der steht da seit zehn Minuten.', blase: 3.5 },
      { t: '3:07', tu: 'sitzen' },
      { t: '3:16.5', geh: O.wegweiser[1], taetigkeit: 'Zum Wegweiser am Hof' },
      { t: '3:28', blick: 'N', tu: 'karte', sag: 'Lindmoor 1,2 Kilometer. Und das hier ist der Hof von J. Holt.', blase: 3.5 },
      { t: '3:34', blick: [43, 46], tu: 'stehen', denk: 'Einfach fragen. Menschen sind auch eine Art Karte.', blase: 3 },
      // 3:40 – 4:03: Begegnung „Ein Mensch statt einer Karte“ (Jorin)
      { t: '4:03.2', geh: [42, 46] },   // erst neben Jorin vorbei, nicht durch ihn hindurch
      { t: '4:04.3', geh: w.regen ? O.laden[1] : O.dorfrat[1], taetigkeit: 'Über den Hofweg nach Lindmoor', ...(w.regen ? { kleid: 'regen' } : {}) },
      ...(w.regen ? [
        { t: '4:53', blick: 'N', tu: 'stehen', taetigkeit: 'Wartet in der Backstube, bis der Schauer vorbei ist' },
        { t: '5:02', tu: 'reden', dauer: 2.5, sag: 'Hier steht: „Bin im Dorfrat. Wasser steht am Fenster. Tilde.“ Nett.', blase: 3.5 },
        { t: '5:30', tu: 'stehen' },
      ] : [
        { t: '4:56', blick: 'W', tu: 'stehen', taetigkeit: 'Schaut dem Dorfrat unter der Linde zu' },
        { t: '5:12', tu: 'nicken', dauer: 4, denk: 'Schwarze Flügel gegen Vogelschlag. Vernünftige Leute hier.', blase: 3.5 },
        { t: '5:46.5', geh: O.laden[1], taetigkeit: 'Holt Brötchen in der Backstube' },
        { t: '5:59.2', blick: 'N', tu: 'stehen' },
      ]),
      // 5:50 – 6:08: Begegnung „Zwei Roggen für Wanderer“ (Tilde)
      { t: '6:08.5', geh: O.bank[1], taetigkeit: 'Sitzt mit Paul unter der Linde', ...(w.regen ? { kleid: null } : {}) },
      { t: '6:15.5', blick: 'S', hoehe: 7, tu: 'sitzen' },
      { t: w.regen ? '6:17' : '6:19', tu: 'sitzreden', dauer: 3, sag: 'Kranich, sag Mama: Wir haben uns verlaufen, und es war wunderschön.', blase: 3.5 },
      { t: w.regen ? '6:20' : '6:22', tu: 'sitzen' },
      ...(w.regen ? [] : [{ t: '6:29', tu: 'sitzlachen', dauer: 2.5, sag: 'Morgen nehm ich die Karte.', blase: 2.5 }, { t: '6:31.5', tu: 'sitzen' }]),
      ...(w.regen ? [] : [
        // Vor dem Weiterwandern noch zur Diagnose-Toilette am Platz. Sanne ist Hebamme und liest das Display.
        { t: '6:38.5', hoehe: 0, ...klo('platz', 2) },
      ]),
      ...(w.regen ? [
        { t: '6:23.5', hoehe: 0, geh: WARTEN[1], taetigkeit: 'Geht zum Halt Lindmoor Süd', kleid: 'regen' },
        { t: '6:52', blick: 'S', hoehe: 7, tu: 'sitzen', taetigkeit: 'Wartet in der Wartehalle auf die Bahn' },
        { t: '6:58', tu: 'sitzreden', dauer: 3, sag: 'Mit Karte hätten wir den Halt auch gefunden.', blase: 3 },
        { t: '7:01', tu: 'sitzen' },
        { t: '7:14.6', hoehe: 0, geh: EINSTIEG[1], taetigkeit: 'Steigt in die Holzlandbahn' },
        { t: '7:19', versteckt: true, taetigkeit: 'Fährt mit der Holzlandbahn nach Moorbach, Gasthaus „Zum Sägewerk“' },
      ] : [
        // Nach der Toilette wird es knapp: Sanne eilt direkt an die Bahnsteigkante
        { t: '6:48.2', hoehe: 0, geh: EINSTIEG[1], tempo: 1.75, taetigkeit: 'Eilt zum Halt Lindmoor Süd', sag: 'Grünes Lämpchen. In Leipzig piepen die dabei.', blase: 3 },
        { t: '7:12.5', blick: 'NO', tu: 'stehen', denk: 'Wer liest eigentlich, was die Toilette misst?', blase: 3 },
        { t: '7:15.5', versteckt: true, taetigkeit: 'Fährt mit der Holzlandbahn nach Moorbach, Gasthaus „Zum Sägewerk“' },
      ]),
      { t: '7:22', geh: RAND, flieg: true, tempo: 500 },
    ];
  },
};
