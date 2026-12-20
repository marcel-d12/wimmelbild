import { vorlage } from '../../catalog/figuren.js';

// Jorins Tag hängt vom Durchlauf ab: Jeden Tag ist ein anderer Baum der Wechselparzelle dran.
// ctx.baum = Item-ID des Baums, ctx.baumPos = seine Kachel, ctx.nr = seine Nummer.
export default {
  id: 'jorin',
  name: 'Jorin Holt',
  art: 'mensch',
  aussehen: vorlage('waldarbeiter', {
    haar: { stil: 'kurz', farbe: 'kastanie' },
    kopf: { stil: 'muetze', farbe: 'senf' },
    oberteil: { stil: 'kariert', farbe: 'rot', farbe2: 'schwarz' },
    hose: { stil: 'latzhose', farbe: 'petrol' },
  }),
  profil: {
    typ: 'Holzfäller und Waldpfleger',
    alter: 54,
    charakter: ['ruhig', 'gründlich', 'trockener Humor', 'redet mit Bäumen', 'scrollt abends zu lange am Handy und schämt sich ein bisschen dafür'],
    aussehen: 'Breite Schultern, rotbraunes Haar unter einer senfgelben Mütze, Vollbart mit ersten grauen Fäden. Rot-schwarzes Flanellhemd, geflickte Latzhose.',
    taetigkeiten: ['fällt jeden Tag genau einen Baum, den das Wurzelnetz freigibt', 'pflanzt am selben Tag einen neuen', 'spaltet Feuerholz', 'imkert', 'schnitzt Tiere aus Abfallholz', 'liegt nachmittags in der Hängematte am Teich', 'spielt abends Mundharmonika', 'liest im Bett den Lindmoor-Funk'],
    lore: 'Jorin war bis 2031 Ingenieur in einer Fabrik für Erntemaschinen. Als sich das Land in der Stillen Wende darauf einigte, in jedem Lebensbereich klimaneutral zu wirtschaften, wurden die großen Maschinen nicht mehr gebraucht. Jorin zog in die Hütte seines Großvaters am Lindmoorer Forst. Heute ist er einer von 41 Waldpflegern der Region. Auf seiner Wechselparzelle wachsen Fichten dank Myzel-Dünger in vier Wochen heran. Jeden Tag gibt das Wurzelnetz eine davon frei, Jorin fällt sie von Hand, Rückeroboter Bruno zerteilt und trägt sie, und am Nachmittag steht ein neuer Setzling an derselben Stelle. Die Hüterdrohne Moos hat Jorin selbst gebaut. Er behauptet, sie sei nur ein Werkzeug. Niemand glaubt ihm. Wie fast jeder Mensch hat Jorin eine persönliche KI. Seine heißt Linde, sitzt als Clip an seinem Ohr und kennt seinen Kalender, seine Bäume und seine Ausreden. Über Linde gibt er Bruno und den Maschinen der Genossenschaft Aufträge, in ganzen Sätzen, so wie man mit einem Kollegen spricht.',
    gedanken: [
      { von: 0, bis: 8, text: 'Zzz … Fichte … Weißtanne … zzz.' },
      { von: 8, bis: 22, text: 'Nur kurz das Wetter. Und die Biber-Kamera. Und was Lindmoor so schreibt.' },
      { von: 22, bis: 75, text: 'Erst Kaffee. Dann Wald. In dieser Reihenfolge.' },
      { von: 75, bis: 135, text: 'Schön sauber fällen. Sie soll nach Osten fallen, wo nichts Junges steht.' },
      { von: 135, bis: 155, text: 'Früher hätte das eine Maschine in acht Sekunden gemacht. Früher war vieles schneller und nichts besser.' },
      { von: 155, bis: 210, text: 'Mira. Vielleicht frag ich sie diesmal, ob sie zum Lindenfest … nein. Nächstes Mal.' },
      { von: 210, bis: 250, text: 'Spalten ist wie Atmen. Klotz, Axt, Holz. Klotz, Axt, Holz.' },
      { von: 250, bis: 290, text: 'Vier Wochen bis zum Baum. Mein Großvater hätte mir den Vogel gezeigt.' },
      { von: 290, bis: 350, text: 'Funke kommt gleich. Ich hab extra das harte Brot aufgehoben.' },
      { von: 75, bis: 135, wetter: 'regen', text: 'Fällen im Regen. Die Kapuze rauscht lauter als die Axt.' },
      { von: 22, bis: 75, wetter: 'nebel', text: 'Nebel. Der Wald hat sich eine Decke übergezogen.' },
      { von: 350, bis: 395, wetter: 'regen', text: 'Sessel am Ofen. Wer braucht schon eine nasse Hängematte.' },
      { von: 395, bis: 470, wetter: 'regen', text: 'Regen auf dem Vordach und ich spiele dagegen an. Unentschieden.' },
      { von: 395, bis: 470, wetter: 'wind', text: 'Kein Feuer heute. Der Wind hätte es mitgenommen.' },
      { von: 350, bis: 395, text: 'Hängematte. Die beste Erfindung seit der Axt.' },
      { von: 395, bis: 470, text: 'Das Lied heißt „Fichte, ade“. Ich hab es gerade erst erfunden.' },
      { von: 470, bis: 527, text: 'Pilzpfanne. Mit zu viel Butter. Genau richtig.' },
      { von: 527, bis: 570, text: 'Noch ein Video über Biberdämme. Dann schlaf ich. Wirklich.' },
      { von: 570, bis: 600, text: 'Morgen wieder. Und morgen wieder. Und morgen wieder.' },
    ],
  },
  // Jorins persönliche KI: Fast jeder Mensch hat 2042 eine. Sie spricht über einen Clip am Ohr.
  ki: { name: 'Linde' },
  tempo: 1.6,
  start: { pos: [43, 33], hoehe: 9, tu: 'bettschlaf', blick: 'S', taetigkeit: 'Schläft' },

  // Regenkleidung: olivgrüne Regenjacke, mit Kapuze („regen“) oder offen („jacke“)
  kleider: {
    regen: { kopf: { stil: 'kapuze', farbe: 'moos' }, oberteil: { stil: 'jacke', farbe: 'moos', farbe2: 'senf' } },
    jacke: { oberteil: { stil: 'jacke', farbe: 'moos', farbe2: 'senf' } },
  },

  // Der Tag hängt vom Baum (ctx.baum) und vom Wetter (ctx.wetter) ab:
  // Regen: Regenjacke, Mittag und Mundharmonika unter dem Vordach, Sessel statt Hängematte, kein Feuer.
  // Nebel: Laternen an, Kaffee vor der Tür. Wind: Waschtag, kein Feuer (Funkenflug).
  tagesablauf: ({ baum, baumPos: [bx, by], nr, wetter }) => {
    const regen = wetter.id === 'regen', nebel = wetter.id === 'nebel', wind = wetter.id === 'wind';
    const feuer = !regen && !wind;
    const ki0 = regen ? `Guten Morgen, Jorin. Zwölf Grad. Regen ${wetter.ansage()}. Fichte Nr. ${nr} ist freigegeben.`
      : nebel ? `Guten Morgen, Jorin. Nebel bis ${wetter.uhr('2:30')}, Sicht achtzig Meter, danach Sonne. Fichte Nr. ${nr} ist freigegeben.`
      : wind ? `Guten Morgen, Jorin. Westwind, Böen bis sieben Beaufort, erst nachts Flaute. Fichte Nr. ${nr} ist freigegeben. Waschtag?`
      : `Guten Morgen, Jorin. Sechs Grad, trocken. Das Netz hat heute Fichte Nr. ${nr} freigegeben.`;
    return [
    // ---- Morgen in der Hütte ----
    { t: '0:08', tu: 'doomscrollen', blick: 'S', denk: 'Nur kurz das Wetter. Und die Biber-Kamera. Und …', blase: 5, taetigkeit: 'Scrollt im Bett durch den Lindmoor-Funk', welt: { item: 'nachttisch', zustand: 'an' } },
    { t: '0:14', ki: ki0, blase: regen ? 7 : 5.5 },
    { t: '0:20', hoehe: 0, geh: [42, 34], taetigkeit: 'Aufstehen', welt: [{ item: 'bett', zustand: 'leer' }, { item: 'huette', zustand: 'licht' }] },
    { t: '0:22', tu: 'strecken', dauer: 3, blick: 'S' },
    { t: '0:25', geh: [38, 33], taetigkeit: 'Komposttoilette (mit Handy)' },
    { t: '0:37', blick: 'S', tu: 'sitzhandy', dauer: 8, hoehe: 6 },
    { t: '0:45', hoehe: 0, geh: [36, 34], taetigkeit: 'Waschen' },
    { t: '0:48', blick: [36, 33], tu: 'waschen', dauer: 5 },
    { t: '0:53', geh: [37, 38], taetigkeit: 'Macht Frühstück' },
    { t: '0:57', blick: [37, 37], tu: 'kochen', dauer: 8, welt: { item: 'ofen', zustand: 'an' } },
    { t: '1:05', geh: [35, 39] },
    { t: '1:07', blick: 'O', tu: 'essen', dauer: regen ? 6 : wind ? 3 : 8, hoehe: 7, denk: regen ? 'Haferbrei mit Honig. Und um 8:28 Regen. Linde irrt sich nie.' : 'Haferbrei mit Honig. Die Bienen haben sich Mühe gegeben.', blase: 4.5, taetigkeit: 'Frühstückt' },
    ...(regen ? [
      // Regen ist angesagt: erst die Regenjacke von der Garderobe, dann direkt zur Fichte
      { t: '1:13', hoehe: 0, geh: [40, 38], taetigkeit: 'Zieht die Regenjacke an', welt: [{ item: 'huette', zustand: 'dunkel' }, { item: 'nachttisch', zustand: 'aus' }, { item: 'ofen', zustand: 'aus' }] },
      { t: '1:18', blick: [40, 37], tu: 'reichen', dauer: 2, ki: 'Regen ab 8:28. Die Jacke hängt links.', blase: 3 },
      { t: '1:20', kleid: 'regen', tu: 'strecken', dauer: 1 },
      { t: '1:21', geh: [bx - 1, by], sag: 'Morgen, Wald. Heute gießt du selbst.', blase: 3, taetigkeit: `Zur Fichte Nr. ${nr} (mit Kapuze)`, welt: { item: 'hackklotz', zustand: 'leer' } },
    ] : [
      { t: wind ? '1:10' : '1:15', hoehe: 0, geh: wind ? [33, 43] : [40, 42], taetigkeit: wind ? 'Hängt die Wäsche auf' : 'Geht vor die Tür', welt: [{ item: 'huette', zustand: 'dunkel' }, { item: 'nachttisch', zustand: 'aus' }, { item: 'ofen', zustand: 'aus' }] },
      wind
        // Windtag ist Waschtag: erst die Wäsche auf die Leine, dann zum Baum
        ? { t: '1:21', blick: [33, 44], tu: 'sammeln', dauer: 2, sag: 'Morgen, Wald. Du rauschst ja heute. Perfekt für die Wäsche.', blase: 3.5, welt: [{ item: 'hackklotz', zustand: 'leer' }, { t: '1:22', item: 'waescheleine', zustand: 'voll' }] }
        : nebel
        // Im Nebel: Kaffee vor der Tür und die Laternen an, bis sich der Nebel hebt
        ? { t: '1:21', tu: 'trinken', dauer: 2, blick: 'S', sag: 'Morgen, Nebel. Wo hast du meinen Wald versteckt?', blase: 3, welt: [{ item: 'hackklotz', zustand: 'leer' }, { item: 'laterne-1', zustand: 'an' }, { item: 'laterne-2', zustand: 'an' }, { item: 'laterne-3', zustand: 'an' }, { t: '2:31', item: 'laterne-1', zustand: 'aus' }, { t: '2:32', item: 'laterne-2', zustand: 'aus' }, { t: '2:33', item: 'laterne-3', zustand: 'aus' }] }
        : { t: '1:21', tu: 'strecken', dauer: 2, blick: 'S', sag: 'Morgen, Wald. Morgen, Moos.', blase: 3, welt: { item: 'hackklotz', zustand: 'leer' } },
      // ---- Der Baum des Tages ----
      { t: '1:23', geh: [bx - 1, by], taetigkeit: `Zur Fichte Nr. ${nr}` },
    ]),
    { t: regen || wind ? '1:40' : '1:36', blick: [bx, by], tu: 'beruehren', dauer: regen || wind ? 5 : 8, denk: nebel ? 'Im Nebel siehst du aus, als würdest du noch träumen. Danke für die vier Wochen.' : regen ? 'Nass bis in die Krone. Danke, dass du so schnell warst.' : 'Vier Wochen alt und schon so hoch. Danke, dass du so schnell warst.', blase: 5 },
    { t: '1:45', tu: 'hacken', dauer: 22.1, taetigkeit: `Fällt Fichte Nr. ${nr}` },
    { t: '2:07.1', tu: 'winken', dauer: 2.9, sag: wind ? 'Achtung, Baum fällt! Der Wind schiebt mit, nach Osten. Passt.' : nebel ? 'Achtung, Baum fällt! Falls mich jemand hört.' : 'Achtung, Baum fällt!', blase: 3 },
    { t: '2:10', welt: { item: baum, zustand: 'gefaellt' } },
    { t: '2:10.5', tu: 'reden', dauer: 3, sag: 'Linde, schick Bruno los. Wie immer: kein Verschnitt.', blase: 3.5 },
    { t: '2:14', geh: [37, 43], taetigkeit: 'Wasser holen', ki: 'Erledigt. Bruno hat den Schnittplan und ist unterwegs.', blase: 4 },
    { t: '2:28', blick: [36, 43], tu: 'trinken', dauer: 5 },
    ...(regen ? [{ t: '2:31', kleid: 'jacke', denk: '10:06. Der Regen hört auf, wie bestellt.', blase: 3 }] : []),

    // 2:34 – 3:33: Begegnung „Mira bringt Pilze“ (siehe begegnungen/mira-pilze.js)

    { t: '3:33.2', blick: [44, 46], tu: 'spalten', dauer: 31.2, taetigkeit: 'Feuerholz spalten' },
    { t: '4:05', welt: [{ item: 'hackklotz', zustand: 'axt' }, { item: 'holzstapel', zustand: 'n5' }], geh: [33, 40], taetigkeit: 'Setzling holen', ki: regen ? 'Bruno meldet drei Fuhren. Und um 14:00 kommt der nächste Schauer.' : 'Bruno meldet: drei Fuhren, Stapel plus 0,9 Raummeter.', blase: 4 },
    { t: '4:14', blick: [32, 40], tu: 'hocken', dauer: 1 },
    { t: '4:15', traegt: 'setzling', geh: [bx - 1, by], taetigkeit: `Pflanzt Nr. ${nr + 4} in den frischen Stumpf`, ...(regen ? { kleid: 'regen' } : {}) },
    { t: '4:33', blick: [bx, by], tu: 'pflanzen', dauer: 9 },
    { t: '4:38', traegt: null, welt: { item: baum, zustand: 'setzling' } },
    { t: '4:42', sag: regen ? `Willkommen, Nummer ${nr + 4}. Besser als heute wirst du nie gegossen.` : `Willkommen, Nummer ${nr + 4}. Wachs ruhig schnell, das Netz füttert dich.`, blase: 4.5 },
    ...(regen ? [
      // Mittag unter dem Vordach: auf der Bank, im Trockenen
      { t: '4:47', geh: [41, 41], taetigkeit: 'Mittagspause unter dem Vordach' },
      { t: '5:02', blick: 'S', tu: 'essen', hoehe: 7, kleid: 'jacke' },
    ] : [
      { t: '4:47', geh: [36, 45], taetigkeit: 'Mittagspause am Feuerplatz' },
      { t: '5:02', blick: [36, 47], tu: 'essen' },
    ]),

    // 5:03 – 5:50: Begegnung „Funke holt sich Brot“

    { t: '5:51', hoehe: 0, geh: [29, 42], taetigkeit: 'Nach den Bienen sehen' },
    { t: regen ? '5:59' : '5:57', blick: [29, 41], tu: 'pruefen', dauer: regen ? 8 : 10, denk: regen ? 'Nach dem Schauer fliegen sie gleich wieder. Kluge Mädchen.' : wind ? 'Heute bleiben sie im Stock. Bei Böen fliegt keine gern.' : 'Ruhig heute. Die Linden blühen bald.', blase: 5 },
    ...(regen ? [
      // Die Hängematte ist klatschnass: lieber in den Sessel am Ofen, dann mit der Mundharmonika unters Vordach
      { t: '6:07', geh: [31, 50], taetigkeit: 'Schaut nach der Hängematte' },
      { t: '6:14', blick: [31, 51], tu: 'beruehren', dauer: 2, denk: 'Klatschnass. Heute ist der Sessel dran.', blase: 3.5 },
      { t: '6:16', geh: [43, 38], taetigkeit: 'Sitzt im Sessel am Ofen und hört dem Regen zu', welt: [{ t: '6:27', item: 'huette', zustand: 'licht' }, { t: '6:27', item: 'ofen', zustand: 'an' }] },
      { t: '6:29', blick: 'W', tu: 'lesen', hoehe: 7, kleid: null },
      { t: '6:31', denk: 'Sessel. Ofen. Regen aufs Dach. Fast so gut wie die Hängematte.', blase: 4.5 },
      { t: '6:39', hoehe: 0, geh: [41, 41], taetigkeit: 'Mundharmonika unter dem Vordach', welt: [{ item: 'laterne-1', zustand: 'an' }, { item: 'laterne-2', zustand: 'an' }, { item: 'laterne-3', zustand: 'an' }, { item: 'ofen', zustand: 'aus' }] },
      { t: '6:44', blick: 'S', tu: 'spielen', hoehe: 7 },
      { t: '7:20', denk: 'Regen auf dem Vordach. Das beste Schlagzeug der Welt.', blase: 4 },
      { t: '7:46', tu: 'strecken', dauer: 3, hoehe: 0, sag: 'Gute Nacht, Regen.' },
    ] : [
      { t: '6:07', geh: [32, 51], taetigkeit: 'Zur Hängematte am Teich' },   // 32,51: so liegt der Kopf am vorderen Ende der Hängematte (31..32, 51)
      { t: '6:14', hoehe: 16, blick: 'S', tu: 'haengen', taetigkeit: 'Liegt in der Hängematte und tut nichts', welt: { item: 'haengematte', zustand: 'belegt' }, denk: wind ? 'Hängematte mit Seegang. Ahoi.' : 'Frösche. Wind. Sonst nichts. So muss das.', blase: 4.5 },
      { t: '6:27', sag: 'Ein Roboter mit Schnupfen. Was ihr euch alles ausdenkt.', blase: 4.5 },
      ...(wind ? [
        // Windtag ist Waschtag, aber kein Feuer: Die Funken würden bis Lindmoor fliegen
        { t: '6:32', hoehe: 0, geh: [33, 43], welt: { item: 'haengematte', zustand: 'leer' }, taetigkeit: 'Holt die trockene Wäsche' },
        { t: '6:39', blick: [33, 44], tu: 'sammeln', dauer: 3, welt: { t: '6:41', item: 'waescheleine', zustand: 'leer' }, sag: 'Zwei Stunden im Wind. Trockner braucht kein Mensch.', blase: 4 },
        { t: '6:42', traegt: 'korb', geh: [36, 45], taetigkeit: 'Mundharmonika am Feuerplatz (ohne Feuer, es ist zu windig)', welt: [{ item: 'laterne-1', zustand: 'an' }, { item: 'laterne-2', zustand: 'an' }, { item: 'laterne-3', zustand: 'an' }] },
        { t: '6:47', blick: [36, 47], tu: 'spielen', traegt: null, sag: 'Kein Feuer heute. Bei dem Wind fliegen die Funken bis Lindmoor.', blase: 4.5 },
        { t: '7:20', denk: 'Der Wind spielt die zweite Stimme. Falsch, aber laut.', blase: 4 },
        { t: '7:46', tu: 'strecken', dauer: 3, sag: 'Gute Nacht, Wind.' },
      ] : [
        { t: '6:32', hoehe: 0, geh: [36, 45], welt: { item: 'haengematte', zustand: 'leer' }, taetigkeit: 'Feuer anzünden' },
        { t: '6:38', blick: [36, 47], tu: 'hocken', dauer: 3 },
        { t: '6:40', welt: [{ item: 'feuer', zustand: 'brennt' }, { item: 'laterne-1', zustand: 'an' }, { item: 'laterne-2', zustand: 'an' }, { item: 'laterne-3', zustand: 'an' }, { item: 'holzstapel', zustand: 'n4' }] },
        { t: '6:42', blick: [36, 47], tu: 'spielen', taetigkeit: 'Mundharmonika am Feuer' },
        { t: '7:20', denk: 'Hör mal, Moos. Die Rehe hören zu.', blase: 4 },
        { t: '7:46', tu: 'strecken', dauer: 3, sag: 'Gute Nacht, Feuer.' },
      ]),
    ]),

    // ---- Abend in der Hütte ----
    { t: '7:49', geh: [37, 38], taetigkeit: 'Geht hinein', kleid: null },
    { t: '7:54', welt: [{ item: 'huette', zustand: 'licht' }, { item: 'laterne-1', zustand: 'aus' }, { item: 'laterne-2', zustand: 'aus' }] },
    { t: '7:58', blick: [37, 37], tu: 'kochen', dauer: 11, taetigkeit: 'Brät Miras Steinpilze', welt: { item: 'ofen', zustand: 'an' } },
    ...(feuer ? [{ t: '8:05', welt: { item: 'feuer', zustand: 'glut' } }] : []),
    { t: '8:09', geh: [35, 39] },
    { t: '8:11', blick: 'O', tu: 'essen', dauer: 14, hoehe: 7, taetigkeit: 'Abendessen' },
    { t: '8:25', hoehe: 0, geh: [36, 34], taetigkeit: 'Zähne putzen' },
    { t: '8:29', blick: [36, 33], tu: 'waschen', dauer: 6 },
    { t: '8:35', geh: [43, 33], taetigkeit: 'Ab ins Bett' },
    { t: '8:47', hoehe: 9, blick: 'S', tu: 'doomscrollen', taetigkeit: 'Doomscrollt im Bett', welt: [{ item: 'bett', zustand: 'belegt' }, { item: 'ofen', zustand: 'aus' }, { item: 'nachttisch', zustand: 'an' }], denk: 'Noch ein Video über Biberdämme. Dann schlaf ich. Wirklich.', blase: 5 },
    { t: '9:05', denk: regen ? 'Lindmoor-Funk: 19 Liter pro Quadratmeter. Bernd schreibt: „Wie angesagt.“ 87 Herzen.' : 'Lindmoor streitet über die Farbe der neuen Windräder. 214 Kommentare. Ich lese sie alle.', blase: 6 },
    { t: '9:22', ki: 'Es ist spät, Jorin. Ich schalte den Funk jetzt stumm. Wecker wie immer?', blase: 5 },
    { t: '9:28', sag: 'Mhm.', blase: 2 },
    { t: '9:30', tu: 'bettschlaf', taetigkeit: 'Schläft', welt: [{ item: 'huette', zustand: 'dunkel' }, { item: 'nachttisch', zustand: 'aus' }, { item: 'feuer', zustand: 'aus' }, { item: 'laterne-3', zustand: 'aus' }] },
    // 9:05 – 9:58 lädt die Karawane am Hof (begegnungen/karawane.js). Jorin schläft, aber nicht ganz:
    { t: '9:38', sag: 'Mmh … kein Verschnitt … Bruno …', blase: 3 },
  ];
  },
};
