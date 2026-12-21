// Die Abhol-Karawane der Forstgenossenschaft (Figuren: figuren/karawane.js)
//
// 1. „Die Abhol-Karawane“ (9:05 – 9:58, Jorins Hof): Kiepe und Kraxe kommen über den Südweg, Wiebke als Letzte.
//    Bruno übergibt den Schnittbericht und lädt mit an, Moos zählt die Stämme für das Netz, Uhla schaut vom
//    Vogelhaus zu (ihre Gedanken stehen in figuren/tiere.js), Jorin schläft ein und murmelt (figuren/jorin.js).
//    Der Holzstapel wird in vier Griffen kleiner, bis nur Jorins eigenes Feuerholz übrig ist (n1). So startet
//    er auch am nächsten Morgen: Die Karawane ist der Grund, warum der Stapel jede Nacht schrumpft.
//    Orte: Stapel (46, 42..43) · Bruno (47, 42) lädt auf Kiepe (48, 41) · Wiebke (47, 43) lädt auf Kraxe (46, 44)
//    Moos schwebt über (47, 40) · Uhla sitzt auf dem Vogelhaus (45, 41) · Plane/Gurte von (49, 42) und (47, 44)
// 2. „Ein warmes Brot für die Nachtschicht“ (0:26 – 0:39, Backstube): Tilde bringt Wiebke einen Kanten Roggen
//    an die Ladentür (42, 99), Wiebke steht davor (42, 100). Am Nebelmorgen bleibt Wiebke bei den Robotern.
// 3. „Die Nachtfuhre kommt an“ (0:57 – 1:24, im Nebel 1:08 – 1:35, Holzhof): Plane bzw. Gurte ab, Wiebke trägt
//    die Stämme in vier Gängen in den Holzhof, Kiepe und Kraxe gehen danach an die Ladesäule.
import { HOF, PARK, nacht, morgen } from '../figuren/karawane.js';
import { zeit } from '../../engine/drehbuch.js';

const STAPEL = [[46, 42], [46, 43]];
// Wie voll ist der Stapel am Abend? Mit Feuer (Sonne, Nebel) hat Jorin um 6:40 Holz genommen (n4), sonst n5.
const stapelAbends = (wetter) => (wetter.id === 'regen' || wetter.id === 'wind') ? 5 : 4;

export const karawaneHof = {
  id: 'karawane-hof',
  titel: 'Die Abhol-Karawane',
  beschreibung: 'Mitten in der Nacht kommen die Lastenroboter Kiepe und Kraxe der Forstgenossenschaft mit Wiebke Stamer über den Südweg. Bruno übergibt den Schnittbericht und lädt mit, Moos zählt jeden Stamm fürs Netz, Uhla schaut vom Vogelhaus zu. Jorin merkt nichts. Deshalb ist der Holzstapel jeden Morgen wieder klein.',
  zeit: ['9:05', '9:58'],
  ablauf: ({ wetter, nr }) => {
    const n = nacht(wetter);
    const ladung = n.regen ? 'h2p' : 'h2g';
    // Vier Griffe in den Stapel (Bruno, Wiebke, Bruno, Wiebke); bei n4 bleibt der erste Griff ohne sichtbare Stufe
    const s0 = stapelAbends(wetter), griffe = ['9:24.4', '9:25.4', '9:30', '9:31'].slice(4 - (s0 - 1));
    const stapel = (t) => { const i = griffe.indexOf(t); return i < 0 ? [] : [{ item: 'holzstapel', zustand: 'n' + (s0 - 1 - i) }]; };
    const uhrScroll = wetter.uhr('8:47');
    return {
      bruno: [
        { t: '9:06', tu: 'stehen', taetigkeit: 'Wird von Funzel geweckt: Die Karawane kommt' },
        { t: '9:06.5', geh: [47, 42], taetigkeit: 'Hilft beim Beladen der Karawane' },
        { t: '9:09', blick: 'S', tu: 'stehen' },
        { t: '9:13.5', sag: `Guten Morgen, Wiebke. Schnittbericht Fichte Nr. ${nr}: vierzehn Stücke, null Verschnitt, null Käfer. Liegt bei Funzel.`, blase: 5 },
        { t: '9:22', blick: STAPEL[0], tu: 'abladen', dauer: 2.4 },
        { t: '9:24.4', traegt: 'holz', welt: stapel('9:24.4') },
        { t: '9:25', blick: HOF.kiepe, tu: 'abladen', dauer: 2 },
        { t: '9:27', traegt: null },
        { t: '9:27.5', blick: STAPEL[0], tu: 'abladen', dauer: 2.5 },
        { t: '9:30', traegt: 'holz', welt: stapel('9:30') },
        { t: '9:30.5', blick: HOF.kiepe, tu: 'abladen', dauer: 2 },
        { t: '9:32.5', traegt: null, blick: 'S', tu: 'stehen' },
        { t: '9:48', denk: 'Stapel minus 2,6 Raummeter. Morgen wieder plus 0,9. Kreislauf.', blase: 4 },
        { t: '9:55', geh: [48, 44], taetigkeit: 'Lädt an der Sonnenbank' },
        { t: '9:57', blick: 'SW', tu: 'laden' },
      ],
      wiebke: [
        { t: '9:05', sag: 'Psst. Schleichgang, ihr zwei. Hier schläft einer.', blase: 3.5, ...(n.cape ? { kleid: null } : {}) },
        { t: '9:09', ki: `Schläft nicht. Er scrollt. Seit ${uhrScroll} Uhr Biber-Videos.`, blase: 4 },
        { t: '9:14.8', geh: HOF.wiebke },   // außen um Kraxe herum
      { t: '9:16', blick: HOF.kraxe, tu: 'stehen', taetigkeit: 'Lädt mit Bruno die Nachtfuhre' },
        { t: '9:19', blick: [47, 42], tu: 'reden', dauer: 2, sag: 'Danke, Bruno. Sag’s nicht weiter: Du bist mir der Liebste.', blase: 3.5 },
        { t: '9:23', blick: STAPEL[1], tu: 'sammeln', dauer: 2.4 },
        { t: '9:25.4', traegt: 'holz', welt: stapel('9:25.4') },
        { t: '9:26', blick: HOF.kraxe, tu: 'geben', dauer: 2 },
        { t: '9:28', traegt: null },
        { t: '9:28.5', blick: STAPEL[1], tu: 'sammeln', dauer: 2.5 },
        { t: '9:31', traegt: 'holz', welt: stapel('9:31') },
        { t: '9:31.5', blick: HOF.kraxe, tu: 'geben', dauer: 2 },
        { t: '9:33.5', traegt: null },
        { t: '9:35', geh: [49, 42], taetigkeit: n.regen ? 'Zieht die Plane über die Ladung' : 'Zurrt die Ladung mit Spanngurten fest' },
        { t: '9:37', blick: HOF.kiepe, tu: 'reichen', dauer: 2.5 },
        { t: '9:39', ki: n.regen ? `Plane sitzt. Ab ${wetter.uhr('9:15')} kommt Nebel, ich schalte euch auf Nebellicht.`
          : n.wind ? 'Gurte doppelt, Böen bis sieben Beaufort. Und dann leise zurück.'
          : 'Gurte fest. 2,6 Raummeter, und keiner ist aufgewacht.', blase: 4 },
        { t: '9:39.8', geh: [47, 44] },
        { t: '9:41.5', blick: HOF.kraxe, tu: 'reichen', dauer: 2.5 },
        { t: '9:44.2', tu: 'stehen', blick: 'N' },
        { t: '9:46', tu: 'winken', dauer: 2, sag: 'Gute Nacht, Bruno. Gute Nacht, Eule.', blase: 3 },
      ],
      kiepe: [
        { t: '9:12', blick: 'NO', tu: 'absenken', taetigkeit: 'Kniet sich zum Beladen hin' },
        { t: '9:22', tu: 'beladen', taetigkeit: 'Wird beladen' },
        { t: '9:27', traegt: 'h1' },
        { t: '9:32.5', traegt: 'h2' },
        { t: '9:34', tu: 'aufrichten', taetigkeit: 'Steht mit voller Ladung auf' },
        { t: '9:36.4', tu: 'stehen' },
        { t: '9:39.5', traegt: ladung },
      ],
      kraxe: [
        { t: '9:14', blick: 'NO', tu: 'absenken', taetigkeit: 'Kniet sich zum Beladen hin' },
        { t: '9:23', tu: 'beladen', taetigkeit: 'Wird beladen' },
        { t: '9:28', traegt: 'h1' },
        { t: '9:33.5', traegt: 'h2' },
        { t: '9:35', tu: 'aufrichten', taetigkeit: 'Steht mit voller Ladung auf' },
        { t: '9:37.4', tu: 'stehen' },
        { t: '9:44', traegt: ladung },
      ],
      moos: [
        { t: '9:16', tu: 'schweben', hoehe: 30, taetigkeit: 'Wacht auf: Zählstelle für die Nachtfuhre' },
        { t: '9:17', geh: [40, 41], flieg: true, hoehe: 30 },
        { t: '9:19.5', geh: [47, 40], flieg: true, hoehe: 24, taetigkeit: 'Zählt die Stämme für das Wurzelnetz' },
        { t: '9:23', blick: HOF.kiepe, tu: 'scannen', sag: 'Moos, Zählstelle Wurzelnetz. Ich zähle mit. Bitte langsam legen.', blase: 3.5 },
        { t: '9:34', sag: `Zählung: 28 Stück, 2,6 Raummeter, Charge Lindmoor ${nr}. Im Netz verbucht.`, blase: 4.5 },
        { t: '9:43.5', tu: 'schweben', sag: 'Eule auf dem Vogelhaus. Drei Meter. Ich fliege jetzt sehr leise nach Hause.', blase: 4 },
        { t: '9:44', geh: [40, 41], flieg: true, hoehe: 30, taetigkeit: 'Fliegt leise zurück ins Nest' },
        { t: '9:47', geh: [43, 39], flieg: true, hoehe: 22 },
        { t: '9:49', blick: 'SW', tu: 'laden', taetigkeit: 'Schläft in seinem Nest in der Wohnküche' },
      ],
    };
  },
};

export const karawaneBrot = {
  id: 'karawane-brot',
  titel: 'Ein warmes Brot für die Nachtschicht',
  beschreibung: 'Wenn die Karawane frühmorgens über den Lindenplatz zurückkommt, steht Tilde schon in der Backstube. Sie bringt Wiebke einen Kanten Roggen an die Tür, noch warm. Bezahlt wird mit einer Dorfstunde. Im Nebel bleibt Wiebke bei ihren Robotern.',
  wenn: ({ wetter }) => !morgen(wetter).nebel,
  zeit: ['0:25', '0:39'],
  ablauf: ({ wetter }) => ({
    tilde: [
      { t: '0:25.5', geh: [42, 99], taetigkeit: 'Bringt Wiebke ein warmes Brot an die Tür' },
      { t: '0:30.4', blick: 'S', tu: 'stehen', traegt: 'brot' },
      { t: '0:31', tu: 'reden', dauer: 2.6, sag: wetter.id === 'regen' ? 'Morgen, Wiebke! Kanten Roggen, noch warm. Und um halb neun gibt’s Regen, sagt Hefe.' : 'Morgen, Wiebke! Kanten Roggen, noch warm. Für die Roboter hab ich nichts.', blase: 4 },
      { t: '0:33.8', tu: 'geben', dauer: 1.5 },
      { t: '0:35', traegt: null },
      { t: '0:35.6', geh: [43, 96], taetigkeit: 'Stellt die ersten Körbe ins Brotregal' },
    ],
    wiebke: [
      { t: '0:33', blick: 'N', tu: 'stehen', taetigkeit: 'Holt sich bei Tilde ein warmes Brot' },
      { t: '0:33.8', tu: 'reichen', dauer: 1.5 },
      { t: '0:35', traegt: 'brot' },
      { t: '0:35.6', tu: 'lachen', dauer: 2, sag: 'Danke, Tilde. Funzel, buch mir eine Dorfstunde ab.', blase: 3 },
    ],
  }),
};

export const karawaneAnkunft = {
  id: 'karawane-ankunft',
  titel: 'Die Nachtfuhre kommt an',
  beschreibung: 'Am frühen Morgen lädt Wiebke die Nachtfuhre im Holzhof der Genossenschaft ab: erst die Plane oder die Gurte, dann die Stämme, sortiert nach Fichtennummer. Danach gehen Kiepe und Kraxe an die Ladesäule und Wiebke nach Hause.',
  zeit: ({ wetter }) => morgen(wetter).nebel ? ['1:08', '1:35'] : ['0:57', '1:24'],
  ablauf: ({ wetter }) => {
    const m = morgen(wetter), U = zeit(m.nebel ? '1:08.5' : '0:57.5');
    const T = (d) => U + d;
    const KI = PARK.kiepe, KR = PARK.kraxe, LAGER = [72, 99];
    const gang = (d, robo, rest) => [
      { t: T(d), blick: robo === 'kiepe' ? KI : KR, tu: 'sammeln', dauer: 2 },
      { t: T(d + 2), traegt: 'holz' },
      { t: T(d + 2.5), blick: LAGER, tu: 'geben', dauer: 2 },
      { t: T(d + 4.5), traegt: rest === 'ende' ? 'brot' : null },
    ];
    return {
      wiebke: [
        { t: T(0), blick: KI, tu: 'reichen', dauer: 2, traegt: null, taetigkeit: 'Lädt die Nachtfuhre im Holzhof ab' },
        { t: T(2.5), blick: KR, tu: 'reichen', dauer: 2 },
        ...gang(5, 'kiepe'), ...gang(10, 'kraxe'), ...gang(15, 'kiepe'), ...gang(20, 'kraxe', m.nebel ? null : 'ende'),
        { t: T(25), blick: 'S', tu: 'stehen', ki: `Fuhre im Lager: 2,6 Raummeter, 28 Stück, alles nummeriert. Moos hat schon gebucht. Schlaf gut, Wiebke.`, blase: 5 },
      ],
      kiepe: [
        { t: T(0), tu: 'beladen', taetigkeit: 'Wird im Holzhof abgeladen' },
        { t: T(2), traegt: 'h2' }, { t: T(7), traegt: 'h1' }, { t: T(17), traegt: null },
        { t: T(24.5), tu: 'laden', taetigkeit: 'Lädt am Holzhof unter dem Solardach' },
      ],
      kraxe: [
        { t: T(0), tu: 'beladen', taetigkeit: 'Wird im Holzhof abgeladen' },
        { t: T(4.5), traegt: 'h2' }, { t: T(12), traegt: 'h1' }, { t: T(22), traegt: null },
        { t: T(25.5), tu: 'laden', taetigkeit: 'Lädt am Holzhof unter dem Solardach' },
      ],
    };
  },
};

// 4. „Yusuf ölt Kraxes Knie“ (2:28 – 3:16, Holzhof): Wiebke hat nachts gemeldet, dass Kraxes Knie vier pfeift.
//    Yusuf kommt aus dem Repair-Café über den Ostweg, Kraxe richtet sich auf, Yusuf schraubt und ölt,
//    Kraxe macht drei Probeschritte auf der Stelle und legt sich wieder an die Ladesäule.
//    Orte: Kraxe (73, 101), Yusuf davor (74, 101)
export const karawaneKnie = {
  id: 'karawane-knie',
  titel: 'Yusuf ölt Kraxes Knie',
  beschreibung: 'Kraxe, der kleinere Lastenroboter der Genossenschaft, quietscht seit Wochen im vierten Kniegelenk, bei 3,2 Kilohertz. Wiebke hat es nachts ins Netz geschrieben, Yusuf kommt am Vormittag mit Lagerfett und Sinterbuchse vom Repair-Café zum Holzhof. Bezahlt wird in Dorfstunden.',
  zeit: ['2:28', '3:16.5'],
  ablauf: ({ wetter }) => ({
    yusuf: [
      { t: '2:28', geh: [74, 101], tempo: 2.2, taetigkeit: 'Eilt zum Holzhof: Kraxes Knie pfeift' },
      { t: '2:41.5', blick: 'W', tu: 'reden', dauer: 2.5, sag: 'Morgen, Kraxe. Wiebke schreibt, dein Knie vier pfeift.', blase: 3 },
      { t: '2:49', tu: 'schrauben', dauer: 10, taetigkeit: 'Ölt Kraxes Knie vier und tauscht die Buchse' },
      { t: '2:50.5', ki: 'Hefe von der Backstube fragt: Hast du gegen Mittag Zeit für Krume?', blase: 4.5 },
      { t: '2:56', sag: 'Für Krume immer. Ampere, leg den Sinterfilter raus.', blase: 3.5 },
      { t: '2:59', tu: 'stehen', blick: 'W' },
      { t: '3:01', tu: 'lachen', dauer: 1.6 },
      { t: '3:02.7', geh: [73, 103], tempo: 2.2, taetigkeit: 'Zurück ins Repair-Café' },   // vorn um die Roboter herum
      { bis: '3:16.5', geh: [52, 94], tempo: 2.2 },
    ],
    kraxe: [
      { t: '2:43', tu: 'aufrichten', taetigkeit: 'Steht für Yusuf auf: Knie vier pfeift' },
      { t: '2:45.4', tu: 'stehen', sag: wetter.id === 'regen' ? 'Knie vier. Bei Nässe 3,4 Kilohertz.' : 'Knie vier. 3,2 Kilohertz. Ich höre es selbst.', blase: 3.5 },
      { t: '2:59.5', tu: 'pruefen', dauer: 2.5, taetigkeit: 'Probeschritte auf der Stelle' },
      { t: '3:00', sag: 'Knie vier: still. Danke, Yusuf.', blase: 2.8 },
      { t: '3:04', tu: 'absenken', taetigkeit: 'Legt sich wieder an die Ladesäule' },
      { t: '3:06.5', tu: 'laden', taetigkeit: 'Lädt am Holzhof unter dem Solardach' },
    ],
  }),
};
