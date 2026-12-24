'use strict';
/* Sonntag, 10. August 2042: Was die Eiche weiß. Morgens steht ein zweiter Kaffee vor dem Zelt, mittags liegt alles auf der Tafel,
   nachmittags wird unterschrieben, aber etwas anderes, abends ist Lindenfest, und ein Schwarm aus neunzig Lichtern malt über die Lichtung. Alle losen Fäden der Woche enden hier. */
{
  const T = 6, p = (id, l) => Buch.plan(id, T, l), s = (zeit, wer, text, opt) => Buch.szene(T, zeit, wer, text, opt), d = (zeit, wer, ...text) => Buch.denk(T, zeit, wer, text);
  // Stehplätze rund um die Tafeln: r = rechts davon, l = links davon
  const r = n => [[29.4, 23.3, 2], [29.4, 24.5, 2], [29.4, 25.7, 2], [29.4, 26.9, 2], [29.4, 28.1, 2], [30.6, 23.7, 2], [30.6, 24.9, 2], [31.9, 26.7, 2], [30.9, 27.3, 2], [30.0, 29.5, 2]][n - 1],
    p1 = (id, von, tanz, text) => p(id, [['5:00', von, 'schlaeft'], ['8:00', null, 'steht'], ['15:40', tanz, 'jubelt', { text }], ['17:30', null, 'steht'], ['18:40', null, 'jubelt', { text }], ['21:47', null, 'steht', { text: 'schaut hoch, soweit das geht' }], ['22:18', 'rand.links', 'steht', { tempo: 1.7 }]]),   // Blechringer, gehen abends mit heim
    l = n => [[24.1, 23.4, 0], [24.0, 24.6, 0], [24.0, 25.8, 0], [24.0, 27.0, 0], [24.1, 28.2, 0], [24.4, 29.8, 3], [23.0, 25.2, 0], [23.0, 26.5, 0], [22.9, 24.0, 0]][n - 1];

  Buch.fall(T, {
    titel: 'Was die Eiche weiß', frage: 'Was ist im Stamm?',
    spuren: [
      ['7:15', 'Zwei Tassen vor einem gelben Zelt.', 'jorin'],
      ['9:26', 'Wo gestern ein Ast war, ist heute ein Loch. Und in dem Loch blinkt es.', 'eiche.vor'],
      ['10:18', 'Ein Schlüssel, ein Glöckchen, zwei Stimmgabeln. Und ganz unten eine Dose.', 'ayla'],
      ['10:50', 'Eine hat die ganze Woche alles aufgeschrieben.', 'kiki'],
      ['11:37', 'Das Labor in Halle hat geantwortet.', 'ayla'],
      ['12:06', '214 Nachrichten, und jede hat etwas gewusst.', 'anschlag'],
      ['13:15', 'Jorin nennt den Grund.', 'jorin'],
      ['20:53', 'Auf dem Deckel der Dose steht: Für euch beide.', 'runa'],
    ],
    loesung: ['21:36', 'Der Schatz einer Elster, ein Käfer, der nicht umzieht, und ein Brief, der dreizehn Jahre gewartet hat.', 'jorin'],
  });
  Buch.marke(T, '7:15', 'Kaffee vor dem Zelt', 'jorin');
  Buch.marke(T, '8:37', 'Das falsche gerettet', 'malou');
  Buch.marke(T, '9:32', 'Ein Platz auf der Stufe', 'piet');
  Buch.marke(T, '10:18', 'Ayla findet den Schatz', 'ayla');
  Buch.marke(T, '10:50', 'Endlich fragt jemand Kiki', 'kiki');
  Buch.marke(T, '11:20', 'Die Schaukel', 'runa');
  Buch.marke(T, '12:02', 'Hain öffnet das Protokoll', 'hanne');
  Buch.marke(T, '12:58', 'Viktor schaltet Klinge ab', 'viktor');
  Buch.marke(T, '14:20', 'Der Lichtwal', 'rosa');
  Buch.marke(T, '15:04', 'Die Unterschrift', 'viktor');
  Buch.marke(T, '16:20', 'Ida spielt', 'ida');
  Buch.marke(T, '16:56', 'Bernd verliert', 'bernd');
  Buch.marke(T, '16:41', 'Die Brille im Kasten', 'viktor');
  Buch.marke(T, '17:20', 'Der Kaiser', 'piet');
  Buch.marke(T, '18:04', 'Rosa fährt selber', 'rosa');
  Buch.marke(T, '20:53', 'Der Brief', 'runa');
  Buch.marke(T, '22:19', 'Die Schublade', 'jorin');

  /* ===== Hauptfiguren ===== */
  p('jorin', [
    ['5:00', 'bett', 'schlaeft'],
    ['5:06', 'waschbecken', 'waescht'],
    ['5:24', 'schreibtisch', 'schreibt', { text: 'schreibt Brief Nummer 3.650, den kürzesten' }],
    ['5:47', 'herd', 'kocht', { text: 'kocht Kaffee, zwei Tassen' }],
    ['6:17', [41.0, 15.7, 0], 'wartet', { traegt: 'mug', item: 'mug', text: 'steht mit zwei Tassen vor dem Zelt' }],
    ['7:38', 'zelt.gast', 'trinkt', { dir: 0, text: 'sitzt da. Neben ihm sitzt jemand' }],
    ['8:34', 'eiche.vor', 'schaut', { text: 'sieht nach der Alten' }],
    ['10:30', [27.1, 22.6, 1], 'schaut', { text: 'kann den Blick nicht von der Blechdose lassen' }],
    ['11:07', 'schaukel.hinter', 'schubst', { sanft: 1, text: 'schubst an, wie man es nicht verlernt' }],
    ['11:59', [31.2, 20.6, 1], 'hoertzu', { eilig: 1, text: 'hört zu' }],
    ['13:36', [39.7, 9.4, 3], 'steht', { text: 'steht bei der Buche' }],
    ['14:25', 'bau.busch', 'saegt', { pose: 'stand', text: 'sägt mit Viktor, ziehen, nicht drücken' }],
    ['14:46', r(4), 'steht', { text: 'ist Zeuge' }],
    ['15:37', [39.9, 29.5, 3], 'hoertzu', { text: 'hört die Melodie' }],
    ['16:52', 'bank.1', 'ruht', { text: 'sieht einem Fest zu, vor seinem Haus' }],
    ['19:08', 'eiche.vor', 'misst', { traegt: 'zollstock', text: 'misst jemanden, der stillhalten soll' }],
    ['20:05', [39.6, 26.6, 3], 'schaut', { text: 'sieht ein Bild an, auf dem eine Stelle fehlt' }],
    ['20:30', 'feuer.8', 'ruht', { text: 'sitzt am Feuer, die Dose auf den Knien' }],
    ['21:48', null, 'hochschaut', {}],
    ['21:57', 'schreibtisch', 'sitzt', { tempo: 2.2, text: 'sitzt neben der offenen Schublade' }],
    ['22:53', 'eiche.grab', 'leuchtet', { traegt: 'laterne', tempo: 2.4, text: 'steht mit der Laterne an der Eiche. Nicht allein' }],
    ['23:32', 'bett', 'schlaeft', { traegt: 'laterne', tempo: 2.2 }],
  ]);
  p('runa', [
    ['5:00', 'zelt.innen', 'schlaeft'],
    ['7:11', 'zelt.vor', 'steht', { dir: 1, text: 'steht vor dem Zelt, noch halb im Schlafsack' }],
    ['7:38', 'zelt.hocker', 'trinkt', { dir: 1, text: 'trinkt kalten Kaffee, sehr langsam' }],
    ['8:36', 'eiche.runde.5', 'schaut', { text: 'sieht sich den Bruch an' }],
    ['10:30', [29.6, 23.0, 2], 'schaut', { text: 'sieht zu, wie alles wieder auftaucht' }],
    ['11:07', 'schaukel', 'schaukelt', { sanft: 1, text: 'schaukelt, mit 27' }],
    ['11:59', [32.3, 21.0, 1], 'hoertzu', { eilig: 1 }],
    ['13:38', 'buehne.vor', 'schaut', { versatz: [-.8, -.2], text: 'sieht sich eine Stimmgabel an' }],
    ['14:01', [42.0, 6.7, 2], 'graebt', { traegt: 'spaten', text: 'sieht sich den Wurzelteller an' }],
    ['14:44', 'bank.2', 'ruht', { text: 'sitzt auf ihrem alten Platz' }],
    ['15:44', [40.8, 28.7, 3], 'hoertzu', { text: 'hört ihr Lied von einer anderen' }],
    ['16:56', 'tanz.5', 'tanzt', { text: 'tanzt, sehr schlecht und sehr gern' }],
    ['17:56', 'bank.2', 'isst', { text: 'isst Zwetschgenkuchen' }],
    ['19:08', 'eiche.vor', 'steht', { versatz: [-.9, -.3], dir: 0, text: 'steht gerade, mit 27' }],
    ['20:05', [40.6, 26.9, 3], 'schaut', {}],
    ['20:30', 'feuer.7', 'liest', { item: 'brief', text: 'liest vor' }],
    ['21:48', null, 'hochschaut', {}],
    ['21:57', 'schreibtisch', 'liest', { tempo: 2.2, versatz: [1.2, .3], pose: 'stand', dir: 2, item: 'brief', text: 'liest den ersten von 3.650 Briefen' }],
    ['22:53', 'eiche.grab', 'steht', { versatz: [-1.2, .2], tempo: 2.4, dir: 0, text: 'steht neben ihm' }],
    ['23:32', 'kammer.bett.liegen', 'schlaeft', { tempo: 2.7, text: 'schläft in ihrem Bett' }],
  ]);
  p('viktor', [
    ['5:00', 'rand.rechts', 'schlaeft'],
    ['9:30', 'eiche.runde.10', 'schaut', { text: 'sieht in das Loch, durch das er bohren wollte' }],
    ['10:30', l(3), 'schaut', { text: 'sieht seine Bohrspitze wieder' }],
    ['11:34', 'tafel.5', 'liest', { text: 'liest den Vertrag, Kugelschreiber daneben' }],
    ['12:53', null, 'gruebelt', { text: 'nimmt die Brille ab' }],
    ['13:34', [37.3, 7.9, 1], 'klopft', { text: 'klopft an die Buche' }],
    ['14:25', 'bau.busch', 'saegt', { versatz: [-1.5, .2], pose: 'stand', dir: 0, text: 'sägt mit Jorin, hochgekrempelt' }],
    ['14:46', 'tafel.2', 'schreibt', { text: 'unterschreibt' }],
    ['15:37', 'eiche.runde.4', 'steht', { text: 'steht vor dem Baum, den er nicht gekauft hat' }],
    ['16:08', 'still.eingang', 'steht', { tempo: 1.9, text: 'steht mit einer Brille vor einem Kasten' }],
    ['17:21', 'tafel.6', 'isst', { tempo: 2.2, text: 'isst Kuchen, den keiner gewonnen hat' }],
    ['18:10', 'eiche.runde.2', 'sucht', { text: 'legt etwas Glänzendes auf die Wurzel' }],
    ['18:40', [42.4, 28.2, 2], 'tanzt', { text: 'tanzt in Gummistiefeln' }],
    ['19:46', 'tafel.9', 'spielt', { text: 'spielt Schach, ohne Hilfe', pose: 'sit' }],
    ['20:20', 'feuer.3', 'ruht', {}],
    ['21:47', null, 'hochschaut', {}],
    ['21:58', 'tafel.9', 'prostet', { text: 'bleibt noch auf ein Glas' }],
    ['22:39', 'halt.vor.1', 'wartet', { traegt: 'laterne', tempo: 2, text: 'wartet auf die letzte Kapsel. Sie wartet auch' }],
    ['23:43', 'rand.rechts', 'schlaeft', { traegt: 'laterne' }],
  ]);

  /* ===== Lichtung ===== */
  p('mira', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['7:20', 'feuer.2', 'sammelt', { traegt: 'korb', text: 'geht heute andersherum um den Teich' }],
    ['8:24', 'ufer.3', 'sammelt', { traegt: 'korb', text: 'sammelt, was der Sturm heruntergeworfen hat' }],
    ['9:40', 'eiche.runde.9', 'schaut', { text: 'steht wieder hinterm Baum' }],
    ['10:40', [30.8, 23.2, 2], 'schaut', {}],
    ['11:28', [34.1, 18.5, 3], 'schaut', {}],
    ['12:00', r(2), 'hoertzu', { eilig: 1 }],
    ['13:36', 'tafel.4', 'verteilt', { text: 'schmiert Brote für alle, die still geworden sind' }],
    ['14:01', 'hexenring.1', 'pilzhoert', { text: 'hört nach, was der Boden vom Sturm hält' }],
    ['14:47', r(1), 'schaut', { eilig: 1,  text: 'ist Zeugin' }],
    ['15:37', 'platz.3', 'hoertzu', { text: 'steht vor der Bühne, zufällig ganz vorn' }],
    ['17:42', 'tanz.1', 'tanzt', { paar: 1, fuehrt: 0, text: 'tanzt mit Ole' }],
    ['19:04', 'steg.mitte', 'sitzt', { text: 'sitzt mit Ole am Wasser', pose: 'sit', dir: 1, versatz: [0, .4] }],
    ['20:20', 'haengematte', 'schaut', { versatz: [2.6, -.3], pose: 'stand', dir: 2, text: 'sieht nach, ob Hanne noch schläft' }],
    ['20:50', 'feuer.4', 'ruht', {}],
    ['22:36', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('hanne', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['8:36', 'anschlag', 'notiert', { traegt: 'klemmbrett', text: 'geht die Liste durch, von vorn' }],
    ['9:44', 'eiche.runde.3', 'schaut', { traegt: 'klemmbrett' }],
    ['10:30', r(3), 'schaut', { traegt: 'klemmbrett', text: 'hat ihren Schlüssel wieder' }],
    ['11:34', 'tafel.1', 'notiert', { text: 'schreibt eine Tagesordnung mit einem Punkt' }],
    ['11:56', r(3), 'redet', { text: 'leitet die kürzeste Versammlung ihres Lebens' }],
    ['13:36', [40.2, 10.6, 3], 'notiert', { traegt: 'klemmbrett', text: 'rechnet zum ersten Mal gern' }],
    ['14:46', 'tafel.3', 'schreibt', { text: 'unterschreibt' }],
    ['15:37', 'platz.7', 'hoertzu', { text: 'hört ein ganzes Stück bis zum Ende' }],
    ['16:48', 'haengematte', 'schlaeft', { text: 'schläft. Bitte nicht wecken' }],
    ['21:02', 'feuer.6', 'gaehnt', { text: 'sucht ihre Liste' }],
    ['22:36', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('bernd', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['6:18', 'station', 'misst', { text: 'liest ab und guckt dann woanders hin' }],
    ['8:20', 'eiche.runde.1', 'schaut', { text: 'zählt die Äste durch' }],
    ['9:36', 'tafel.7', 'notiert', { text: 'trägt den Sturm ein, mit Lineal' }],
    ['10:34', l(4), 'hoertzu', {}],
    ['13:34', 'feuer.8', 'redet', { text: 'redet mit einer, die er kennt' }],
    ['14:50', l(3), 'nickt', { text: 'ist Zeuge' }],
    ['15:37', [32.2, 27.2, 0], 'hoertzu', {}],
    ['16:16', 'licht.1', 'lichtbrett', { text: 'spielt gegen Hain, zum ersten Mal richtig' }],
    ['17:20', 'anschlag', 'redet', { text: 'gibt etwas zu' }],
    ['18:00', 'tafel.10', 'isst', { text: 'isst ein halbes Stück Kuchen. Die andere Hälfte gehört Hain' }],
    ['19:00', 'tanz.5', 'tanzt', { paar: 1, versatz: [1, 0], dir: 2, text: 'führt eine Dame und einen Rollator' }],
    ['19:51', 'station', 'misst', { text: 'liest ab. Es ist nichts' }],
    ['20:26', 'feuer.1', 'ruht', {}],
    ['21:24', 'bank.1', 'ruht', { text: 'sitzt neben Rosa' }],
    ['21:48', null, 'hochschaut', {}],
    ['22:20', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('tilde', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['7:10', 'bienen.1', 'imkert', { text: 'nimmt die Gurte ab und berichtet' }],
    ['9:10', 'honigregal', 'stapelt', { text: 'stellt den Honig zurück ins Regal' }],
    ['10:10', 'tafel.8', 'stapelt', { traegt: 'honig', text: 'stellt Honig auf die Tafel' }],
    ['10:46', l(5), 'hoertzu', {}],
    ['13:34', 'bienen.1', 'imkert', { text: 'erzählt den Bienen, wer wieder da ist' }],
    ['14:44', l(4), 'nickt', {}],
    ['15:37', 'platz.6', 'hoertzu', {}],
    ['16:50', 'tafel.4', 'isst', { text: 'prüft den Kuchen' }],
    ['18:06', 'bau.busch', 'streut', { traegt: 'honig', text: 'hat ein Glas dabei. Für niemanden, sagt sie' }],
    ['19:10', 'tafel.7', 'redet', { text: 'hat Besuch am Tisch' }],
    ['21:00', 'tafel.7', 'ruht', {}],
    ['22:38', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('kiki', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['5:46', 'hochsitz.oben', 'fernglas', { text: 'sitzt auf dem Hochsitz' }],
    ['7:30', null, 'schaut', { text: 'hat das Fernglas weggelegt' }],
    ['8:10', null, 'fernglas', { text: 'zählt, wer den Sturm überstanden hat' }],
    ['10:20', l(2), 'liest', { traegt: 'buch', text: 'liest vor, was sie die ganze Woche gesehen hat' }],
    ['11:35', 'anschlag', 'schreibt', { text: 'füllt ein Formular aus. Rückwirkend' }],
    ['11:56', l(2), 'hoertzu', { tempo: 2.4 }],
    ['13:34', 'hochsitz.unten', 'zeigt', { versatz: [.6, 1.6], text: 'zeigt Linh, wie man wartet' }],
    ['14:50', 'hochsitz.unten', 'notiert', { versatz: [1.7, 1.4], dir: 1, text: 'hat ihren Platz verliehen' }],
    ['16:24', 'hochsitz.oben', 'fernglas', { text: 'sieht zu, wie unten gefeiert wird' }],
    ['17:30', 'steg.mitte', 'notiert', { traegt: 'buch', text: 'beglaubigt einen Hecht' }],
    ['18:30', 'platz.11', 'isst', { text: 'isst zum ersten Mal in dieser Woche im Sitzen. Fast' }],
    ['19:20', 'feuer.2', 'schreibt', { dir: 1, text: 'zeichnet zwei Ausweise und einen dritten' }],
    ['20:50', 'feuer.2', 'schaut', {}],
    ['22:36', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('piet', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['5:20', 'steg.ende', 'angelt', { traegt: 'angel', text: 'angelt im Nebel' }],
    ['9:00', 'acker.wagen', 'sitzt', { versatz: [.9, .1], pose: 'sit', dir: 1, text: 'sitzt neben seinem Sohn und schaut auf ein Feld' }],
    ['10:10', 'steg.ende', 'angelt', { traegt: 'angel', text: 'angelt wieder, mit Dreck an den Schuhen' }],
    ['11:40', r(10), 'hoertzu', { traegt: 'angel' }],
    ['13:34', 'boot', 'angelt', { traegt: 'angel', text: 'angelt vom Boot aus' }],
    ['15:20', 'platz.1', 'hoertzu', { text: 'hört ein Lied, dann ruft der Teich' }],
    ['16:36', 'steg.ende', 'angelt', { traegt: 'angel', fang: 'hecht', bei: 29, text: 'hat ihn dran' }],
    ['17:46', 'steg.ende', 'ruht', { text: 'sitzt da und braucht nichts mehr' }],
    ['18:46', 'tafel.11', 'redet', { text: 'zeigt mit den Armen, wie groß' }],
    ['20:40', 'feuer.9', 'steht', {}],
    ['22:40', 'rand.links', 'schlaeft', { traegt: 'angel' }],
  ]);
  p('ole', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['9:06', 'buehne.1', 'schraubt', { traegt: 'gitarre', text: 'trocknet Kabel' }],
    ['10:26', [30.1, 24.6, 2], 'schaut', { text: 'hat seine Stimmgabel wieder. Und noch eine' }],
    ['11:28', [33.0, 19.3, 3], 'schaut', { traegt: 'gitarre' }],
    ['12:00', r(1), 'hoertzu', { traegt: 'gitarre', eilig: 1 }],
    ['13:34', 'buehne.1', 'gitarre', { traegt: 'gitarre', text: 'stimmt, endlich richtig' }],
    ['14:50', [31.4, 23.8, 2], 'schaut', {}],
    ['15:37', 'buehne.1', 'gitarre', { traegt: 'gitarre', text: 'spielt mit der Waldkapelle' }],
    ['17:42', 'tanz.2', 'tanzt', { paar: 1, dir: 2, text: 'tanzt mit Mira' }],
    ['19:04', 'steg.mitte', 'sitzt', { versatz: [1.1, .4], dir: 1, pose: 'sit', text: 'sitzt mit Mira am Wasser' }],
    ['20:22', 'buehne.1', 'gitarre', { traegt: 'gitarre', text: 'spielt leise weiter' }],
    ['21:20', 'feuer.12', 'gitarre', { traegt: 'gitarre', text: 'spielt am Feuer, fast nichts' }],
    ['22:36', 'rand.links', 'schlaeft', { traegt: 'gitarre' }],
  ]);
  p('jonte', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['8:36', 'brotrad', 'redet', { text: 'bringt Neuigkeiten, heute sogar eine richtige' }],
    ['9:40', l(7), 'redet', { text: 'erzählt es allen, bevor es jemand weiß' }],
    ['11:50', r(7), 'hoertzu', {}],
    ['13:34', 'bank.3', 'schraubt', { text: 'baut das kleine Windrad ab' }],
    ['14:56', l(2), 'schaut', {}],
    ['15:30', 'brotrad', 'verteilt', { text: 'fährt Krüge aus, zehn Meter weit' }],
    ['16:40', 'platz.5', 'tanzt', { text: 'tanzt, als ob ihn keiner sieht. Alle sehen ihn' }],
    ['18:12', [25.7, 32.7, 3], 'sucht', { text: 'sucht sein Lastenrad' }],
    ['18:51', 'feuer.10', 'handy', { text: 'hat eine Neuigkeit und sagt sie keinem' }],
    ['19:30', 'bank.3', 'schraubt', { text: 'baut das Windrad wieder an' }],
    ['20:44', [41.0, 29.0, 2], 'redet', {}],
    ['21:30', null, 'steuert', { text: 'steuert vor allem Nummer 41' }],
    ['22:36', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('yusuf', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['7:06', 'bank.2', 'schaut', { traegt: 'brot', text: 'bringt Brot. Es ist keiner da' }],
    ['7:50', 'tafel.10', 'verteilt', { traegt: 'korb', text: 'deckt die Tafel' }],
    ['8:50', 'rand.links', 'kocht'],
    ['11:20', l(3), 'hoertzu', { traegt: 'kuchen', text: 'hat einen Kuchen dabei, den keiner gewonnen hat' }],
    ['13:34', 'brotrad', 'redet', { versatz: [.3, -1.6], text: 'wird von seiner Frau etwas gefragt' }],
    ['14:44', l(2), 'schaut', { versatz: [-.7, .4] }],
    ['15:37', 'tafel.1', 'verteilt', { text: 'schneidet den Wettkuchen an' }],
    ['17:20', [34.4, 27.9, 3], 'hoertzu', {}],
    ['18:30', 'tanz.3', 'tanzt', { paar: 1, text: 'tanzt mit Leyla' }],
    ['19:44', 'tafel.2', 'redet', { text: 'sieht seiner Frau beim Rechnen zu' }],
    ['21:10', 'tafel.2', 'isst', {}],
    ['22:38', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('lotte', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['8:07', 'bau.busch', 'kniet', { text: 'sieht nach, ob alle Füchse da sind' }],
    ['9:09', 'eiche.runde.1', 'schaut', { traegt: 'lupe', versatz: [.6, 1.5], text: 'findet ein Loch' }],
    ['10:24', l(1), 'notiert', { text: 'schließt sieben Fälle auf einmal ab' }],
    ['12:00', null, 'notiert', { text: 'schreibt mit' }],
    ['13:34', [30.3, 18.2, 1], 'spielt', { text: 'erklärt anderen Kindern den Fall' }],
    ['14:06', 'spielfeld.1', 'nebelspiel', { eilig: 1, text: 'jagt etwas, das keiner sonst sieht' }],
    ['14:48', 'wegweiser', 'winkt', { text: 'holt ihre Mutter ab' }],
    ['15:44', 'tafel.3', 'isst', {}],
    ['17:00', [39.4, 31.8, 0], 'tanzt', {}],
    ['18:24', [33.4, 26.0, 0], 'spielt', { text: 'spielt Fangen, nach Vorschrift' }],
    ['19:20', 'feuer.1', 'redet', { versatz: [-.9, 1.2], pose: 'floor', text: 'nimmt ein drittes Mitglied auf' }],
    ['20:50', null, 'gaehnt', {}],
    ['21:47', null, 'hochschaut', { text: 'schaut hoch und zählt Beine' }],
    ['22:22', 'rand.links', 'schlaeft', { folgt: 'malin', getragen: 1, abstand: 0, text: 'wird heimgetragen' }],
  ]);
  p('juri', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['8:07', 'bau.busch2', 'kniet', { text: 'zählt Füchse, kommt auf drei' }],
    ['9:09', 'eiche.runde.2', 'schaut', { versatz: [.6, 1.6], text: 'sieht etwas blinken' }],
    ['10:24', l(9), 'schaut', { text: 'hat eine Feder im Rucksack' }],
    ['12:00', null, 'isst', {}],
    ['13:34', 'eiche.runde.8', 'spielt', {}],
    ['14:06', 'spielfeld.4', 'nebelspiel', { eilig: 1, text: 'jagt etwas, das keiner sonst sieht' }],
    ['14:48', 'wegweiser', 'wartet', { versatz: [-1.1, .4], text: 'wartet auf seinen Vater' }],
    ['15:44', 'tafel.2', 'isst', { text: 'isst das dritte Stück' }],
    ['17:00', [37.6, 31.5, 0], 'tanzt', { text: 'tanzt auf den Füßen seines Vaters' }],
    ['18:24', [32.2, 27.2, 0], 'spielt', {}],
    ['19:20', 'feuer.1', 'isst', { versatz: [-1.4, .3], pose: 'floor' }],
    ['20:50', null, 'schlaeft', {}],
    ['21:47', null, 'hochschaut', { text: 'ist wieder wach. Hellwach' }],
    ['22:22', 'rand.links', 'schlaeft', { folgt: 'pavel', getragen: 1, abstand: 0, text: 'wird heimgetragen' }],
  ]);
  p('ayla', [
    ['5:00', 'rand.rechts', 'schlaeft'],
    ['9:18', 'eiche.rechts', 'schaut', { traegt: 'koffer', text: 'sieht nach oben und freut sich' }],
    ['9:56', [31.5, 16.3, 3], 'klettert', { hoch: 150, text: 'steckt bis zur Schulter in der Eiche' }],
    ['10:30', [28.5, 22.6, 1], 'zeigt', { text: 'legt alles auf die Tafel' }],
    ['11:18', [32.2, 17.4, 3], 'tablet', { text: 'liest eine Nachricht aus Halle dreimal' }],
    ['12:01', [30.3, 18.3, 1], 'zeigt', { text: 'zeigt Kindern etwas herrlich Ekliges' }],
    ['13:30', 'tafel.9', 'isst', { text: 'isst neben einem Käferglas' }],
    ['14:40', 'eiche.links', 'misst', { text: 'misst die Höhle aus, von außen' }],
    ['16:10', 'platz.12', 'hoertzu', {}],
    ['17:20', 'tafel.9', 'schreibt', { text: 'schreibt einen Aushang für einen Käfer' }],
    ['18:50', 'eiche.links', 'horcht', { text: 'horcht, ob er noch kaut' }],
    ['20:20', 'feuer.5', 'ruht', {}],
    ['21:47', null, 'hochschaut', {}],
    ['21:58', 'tafel.12', 'prostet', {}],
    ['22:39', 'halt.vor.2', 'wartet', { traegt: 'laterne', tempo: 2, text: 'hat ein Käferglas auf dem Arm' }],
    ['23:43', 'rand.rechts', 'schlaeft', { traegt: 'laterne', versatz: [0, .6] }],
  ]);

  /* ===== Bühne und Kapelle ===== */
  p('gesa', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['7:20', 'buehne.5', 'schraubt', { text: 'prüft die Bühne, die natürlich steht' }],
    ['8:56', [30.9, 18.2, 2], 'schaut', { text: 'sieht sich den Ast an' }],
    ['10:00', 'buehne.4', 'haengt', { text: 'hängt die Wimpel wieder auf' }],
    ['11:50', 'tafel.2', 'hoertzu', {}],
    ['13:34', [41.3, 9.8, 2], 'misst', { traegt: 'zollstock', text: 'misst die Buche' }],
    ['14:25', [41.3, 11.0, 2], 'saegt', { traegt: 'saege', text: 'sägt Äste, Bruno zieht' }],
    ['16:10', 'platz.10', 'hoertzu', { versatz: [-.8, .9] }],
    ['17:40', 'tafel.12', 'trinkt', { text: 'sitzt zum ersten Mal in dieser Woche' }],
    ['19:20', 'buehne.vor', 'zeigt', { text: 'bekommt von ihrem Vater eine Note' }],
    ['20:30', 'tanz.4', 'tanzt', {}],
    ['21:30', 'tafel.10', 'prostet', {}],
    ['22:36', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('tarek', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['7:20', 'buehne.2', 'misst', { traegt: 'zollstock', text: 'misst, ob die Bühne noch gleich groß ist' }],
    ['8:56', [28.0, 19.4, 3], 'schaut', {}],
    ['10:00', 'buehne.3', 'haengt', { text: 'hängt Wimpel auf, nach Farbe' }],
    ['11:50', 'tafel.3', 'hoertzu', {}],
    ['13:34', [42.3, 9.0, 2], 'misst', { traegt: 'zollstock', text: 'misst einmal' }],
    ['14:25', [42.3, 10.2, 2], 'saegt', { traegt: 'saege', text: 'sägt einmal' }],
    ['16:10', 'platz.6', 'hoertzu', { versatz: [-.6, .9] }],
    ['17:36', 'buehne.vor', 'redet', { versatz: [.9, .4], text: 'steht Rede und Antwort' }],
    ['19:20', 'tanz.6', 'tanzt', { text: 'tanzt, zählt mit' }],
    ['20:40', 'feuer.11', 'schaut', { text: 'hält einen alten Zollstock in der Hand', item: 'zollstock' }],
    ['22:36', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('wilma', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['10:50', 'tafel.10', 'trinkt', { traegt: 'akkordeon' }],
    ['13:36', 'buehne.4', 'ruht', { traegt: 'akkordeon', text: 'wärmt die Hände in der Sonne' }],
    ['14:52', [31.2, 24.6, 2], 'schaut', {}],
    ['15:30', 'buehne.4', 'akkordeon', { traegt: 'akkordeon', text: 'spielt mit der Waldkapelle' }],
    ['18:14', 'feuer.7', 'ruht', { text: 'reibt sich die Finger' }],
    ['19:16', 'buehne.4', 'akkordeon', { traegt: 'akkordeon', text: 'spielt die zweite Hälfte' }],
    ['21:00', 'tafel.8', 'prostet', {}],
    ['22:38', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('theo', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['10:50', 'tafel.11', 'trinkt', { text: 'hat für den Bass einen Stuhl freigehalten' }],
    ['13:36', 'buehne.5', 'bass', { traegt: 'bass', text: 'stimmt den Bass, der gute Laune hat' }],
    ['14:08', 'hexenring.2', 'pilzhoert', { text: 'hört den Pilzen zu wie einem Bass' }],
    ['14:47', [32.6, 23.8, 2], 'schaut', {}],
    ['15:28', 'buehne.3', 'bass', { traegt: 'bass', text: 'spielt mit der Waldkapelle' }],
    ['18:14', 'buehne.3', 'bass', { traegt: 'bass', text: 'spielt allein weiter, weil noch getanzt wird' }],
    ['19:16', 'buehne.3', 'bass', { traegt: 'bass', text: 'spielt die zweite Hälfte' }],
    ['21:04', 'platz.4', 'tanzt', { text: 'tanzt mit dem Bass', traegt: 'bass', versatz: [-1.2, .8] }],
    ['21:34', 'hexenring.4', 'bass', { traegt: 'bass', dir: 0, text: 'spielt für die, die unten sind' }],
    ['22:34', 'rand.links', 'schlaeft', { traegt: 'bass' }],
  ]);
  p('ida', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['10:40', r(7), 'handy', { traegt: 'trompete', versatz: [.6, -.4] }],
    ['11:56', r(6), 'hoertzu', { traegt: 'trompete' }],
    ['13:36', [37.2, 38.4, 0], 'nebelspiel', { traegt: 'trompete', text: 'spielt Nebelland und rennt diesmal nicht' }],
    ['14:47', 'ufer.1', 'trompete', { traegt: 'trompete', text: 'übt ein letztes Mal für die Enten' }],
    ['15:20', [37.5, 23.7, 1], 'trompete', { traegt: 'trompete', text: 'steht vorn. Nicht hinten' }],
    ['18:14', [42.4, 26.4, 2], 'redet', { text: 'zeigt Elif, wie man in eine Trompete spuckt', traegt: 'trompete' }],
    ['19:16', [37.5, 23.7, 1], 'trompete', { traegt: 'trompete' }],
    ['20:54', 'platz.1', 'handy', { text: 'zeigt es keinem und sieht es dreimal an' }],
    ['21:50', 'tafel.7', 'redet', { versatz: [-1.4, .4], pose: 'stand', dir: 0, text: 'macht Wilma ein Angebot' }],
    ['22:38', 'rand.links', 'schlaeft', { traegt: 'trompete' }],
  ]);

  /* ===== Gäste ===== */
  p('sabine', [
    ['5:00', 'rand.vorn', 'schlaeft'],
    ['14:00', 'feuer.9', 'schaut', { text: 'ist nicht einmal mehr überrascht' }],
    ['15:10', 'tafel.11', 'redet', { text: 'fragt endlich den Richtigen' }],
    ['16:20', 'tafel.11', 'isst', { text: 'isst Kuchen am Ziel' }],
    ['17:30', 'tanz.3', 'tanzt', { paar: 1, fuehrt: 0, text: 'tanzt mit Klaus' }],
    ['18:26', 'eiche.grab', 'funkloch', { text: 'hält ein altes Gerät hoch und findet nichts' }],
    ['19:10', 'feuer.4', 'ruht', {}],
    ['19:40', 'tafel.8', 'isst', {}],
    ['20:40', 'feuer.8', 'hoertzu', { versatz: [-.6, -1.2], pose: 'stand' }],
    ['22:30', 'rand.vorn', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('klaus', [
    ['5:00', 'rand.vorn', 'schlaeft'],
    ['14:00', 'feuer.9', 'liest', { versatz: [-1.2, -.3], traegt: 'karte', dir: 0, text: 'dreht die Karte zum letzten Mal' }],
    ['15:10', 'tafel.12', 'redet', { traegt: 'karte' }],
    ['16:20', 'tafel.12', 'isst', { text: 'benutzt die Karte als Tischdecke' }],
    ['17:30', 'tanz.4', 'tanzt', { paar: 1, dir: 2, text: 'führt. In die falsche Richtung' }],
    ['18:26', 'eiche.grab', 'liest', { traegt: 'karte', versatz: [.5, 1.3], dir: 3, text: 'sucht die Stelle auf der Karte. Sie fehlt' }],
    ['19:10', 'feuer.3', 'prostet', {}],
    ['19:40', 'tafel.5', 'isst', {}],
    ['20:40', 'feuer.7', 'hoertzu', { versatz: [.5, -1.3], pose: 'stand' }],
    ['22:30', 'rand.vorn', 'schlaeft', { traegt: 'karte' }],
  ]);
  p('gerold', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['10:58', 'tafel.9', 'redet', { text: 'redet deutlich' }],
    ['13:34', [39.6, 11.3, 3], 'zeigt', { text: 'versteht etwas von Buchen' }],
    ['14:46', 'tafel.7', 'schaut', {}],
    ['15:37', 'platz.4', 'hoertzu', { text: 'klatscht auf eins und drei' }],
    ['16:50', 'bank.2', 'redet', { text: 'sagt etwas leise' }],
    ['17:56', 'tafel.8', 'isst', {}],
    ['19:17', [40.3, 26.7, 0], 'tanzt', { text: 'tanzt wie ein Sägegatter' }],
    ['20:56', 'tafel.11', 'singt', { text: 'singt mit. Deutlich' }],
    ['22:38', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('ines', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['9:30', 'messknoten', 'schraubt', { traegt: 'koffer', text: 'nimmt den Messknoten wieder ans Netz' }],
    ['11:10', r(8), 'hoertzu', {}],
    ['13:40', 'bank.3', 'schaut', { versatz: [1.2, .6], pose: 'stand', dir: 2, text: 'sieht sich ein Windrad an' }],
    ['14:52', r(9), 'liest', { text: 'liest den Vertrag, auch die Rückseite' }],
    ['15:50', [42.1, 27.9, 3], 'hoertzu', {}],
    ['16:46', 'tafel.3', 'isst', {}],
    ['18:00', [42.0, 31.4, 0], 'tanzt', {}],
    ['19:14', 'buehne.vor', 'schraubt', { versatz: [-1.7, .3], text: 'macht die Lichterketten an' }],
    ['20:34', 'platz.9', 'trinkt', {}],
    ['21:24', [42.3, 28.6, 2], 'steuert', { text: 'steuert neunzig Lichter. Eins steuert sich selbst' }],
    ['22:26', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('paul', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['10:58', r(4), 'steht', { text: 'wiegt Emma' }],
    ['13:36', 'feuer.6', 'ruht', { text: 'gibt Emma die Flasche' }],
    ['14:56', r(8), 'schaut', {}],
    ['15:40', 'platz.8', 'tanzt', { versatz: [.9, .7], text: 'tanzt mit Emma' }],
    ['17:00', 'ufer.2', 'zeigt', { text: 'zeigt Emma den Teich' }],
    ['18:10', 'feuer.6', 'jubelt', { text: 'hat etwas gesehen, das sonst keiner gesehen hat' }],
    ['19:30', 'tafel.3', 'isst', {}],
    ['21:10', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('rosa', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['10:32', 'tafel.7', 'ruht', { tempo: 1.4, text: 'trägt heute eine Hose, die mitdenkt' }],
    ['13:36', 'tafel.7', 'isst', { text: 'isst, was Mira schmiert' }],
    ['13:59', 'licht.2', 'sitzt', { tempo: 1.7, pose: 'sit', dir: 0, linse: 1, text: 'sitzt da mit einer geliehenen Linse und will nichts' }],
    ['14:46', 'tafel.8', 'schaut', { tempo: 1.6 }],
    ['16:12', 'licht.5', 'isst', { tempo: 1.4, item: 'teller', text: 'isst das erste Stück und sieht Bernd beim Verlieren zu' }],
    ['17:19', [24.6, 32.6, 2], 'redet', { tempo: 1.7, text: 'schaut sich ein Lastenrad an, das ihr nicht gehört' }],
    ['18:03', 'brotrad', 'ausritt', { platz: 'sattel', frei: 1, versatz: [.22, -.22], text: 'fährt. Selber' }],
    ['18:26', [24.6, 32.5, 3], 'redet', { text: 'stellt ein Lastenrad zurück' }],
    ['18:50', 'tanz.5', 'tanzt', { paar: 1, fuehrt: 0, tempo: 1.6, text: 'tanzt Walzer. Mit Rollator' }],
    ['19:34', null, 'tanzt', { paar: 1, fuehrt: 0, frei: 1, text: 'tanzt Polka. Herbert wartet am Rand' }],
    ['19:51', 'tafel.10', 'ruht', {}],
    ['20:50', 'bank.2', 'ruht', { tempo: 1.2, text: 'sitzt da, wo man den ganzen Himmel hat' }],
    ['21:48', null, 'hochschaut', {}],
    ['22:20', 'rand.links', 'schlaeft', { tempo: 1.2 }],
  ]);
  p('karl', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['10:44', 'tafel.8', 'ruht', {}],
    ['13:36', 'tafel.8', 'isst', {}],
    ['14:40', 'garten.2', 'schaut', { text: 'hat die Kasse unterm Arm und rechnet' }],
    ['16:16', 'tafel.10', 'trinkt', {}],
    ['17:30', 'tanz.8', 'tanzt', { paar: 1, dir: 2, text: 'tanzt mit Frau Nagel, satzungsgemäß' }],
    ['18:40', 'eiche.runde.10', 'schaut', { text: 'sieht zur Eiche hinüber' }],
    ['20:10', 'tafel.4', 'prostet', {}],
    ['21:20', 'rand.links', 'schlaeft', { traegt: 'laterne', tempo: 1.2 }],
  ]);
  p('nele', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['10:34', 'tafel.4', 'hoertzu', {}],
    ['13:34', 'ufer.6', 'gruebelt', { text: 'wirft Steine ins Wasser' }],
    ['14:50', 'platz.10', 'haengt', { text: 'hängt Lampions auf' }],
    ['16:00', 'platz.2', 'hoertzu', {}],
    ['17:11', 'tafel.1', 'redet', { text: 'gibt einen Satz zurück' }],
    ['18:40', 'tanz.7', 'tanzt', { paar: 1, text: 'tanzt mit Mette' }],
    ['20:14', 'tafel.6', 'trinkt', {}],
    ['21:40', 'platz.5', 'tanzt', { text: 'tanzt noch' }],
    ['22:40', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('mette', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['10:38', [32.0, 27.6, 2], 'hoertzu', {}],
    ['13:34', 'ufer.6', 'schaut', { versatz: [-.6, 1], text: 'lässt Steine springen, viermal' }],
    ['14:50', 'platz.10', 'haengt', { versatz: [-1.1, .8] }],
    ['16:00', 'platz.1', 'hoertzu', { versatz: [-.4, .9] }],
    ['17:16', [41.6, 27.4, 2], 'tanzt', {}],
    ['18:40', 'tanz.8', 'tanzt', { paar: 1, fuehrt: 0, dir: 2, text: 'tanzt mit Nele' }],
    ['20:10', 'haengematte', 'schaut', { versatz: [2.0, 1.0], pose: 'stand', dir: 2, text: 'deckt Hanne zu' }],
    ['21:40', 'platz.5', 'tanzt', { versatz: [.9, .3], dir: 2 }],
    ['22:40', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('ismail', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['9:40', 'feuer.11', 'kocht', { text: 'setzt Tee auf, für alle, die reden müssen' }],
    ['11:50', [32.3, 25.4, 2], 'hoertzu', {}],
    ['13:34', 'feuer.12', 'verteilt', { text: 'schenkt Tee aus' }],
    ['15:00', 'tafel.4', 'redet', { text: 'redet mit einem alten Kollegen über Dächer' }],
    ['16:26', [33.4, 27.6, 0], 'hoertzu', {}],
    ['17:30', 'feuer.12', 'kocht', { text: 'kocht noch mehr Tee' }],
    ['19:34', 'tafel.12', 'spielt', { text: 'spielt Schach gegen einen, der heute lächelt' }],
    ['21:30', 'platz.10', 'schaut', {}],
    ['22:20', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);

  /* ===== Neue Zeiten: Atelier und Pflege. Alle anderen Maschinen haben ihre Pläne in roboter.js ===== */
  p('malou', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['7:46', 'atelier.malou', 'schaut', { text: 'ist zu früh da und sieht erst mal nur hin' }],
    ['10:20', null, 'leinwand', { text: 'malt nichts mehr dazu. Hält nur den Pinsel' }],
    ['12:34', [39.8, 26.4, 3], 'haengt', { text: 'hängt zwei Bilder auf, eins davon schief' }],
    ['14:20', [40.6, 26.8, 3], 'schaut', { text: 'sieht nach, ob die Bilder sich vertragen' }],
    ['16:20', 'platz.11', 'hoertzu', {}],
    ['17:40', [41.6, 30.6, 3], 'isst', { item: 'teller', text: 'isst Kuchen und trägt ihn am Kleid weiter' }],
    ['18:30', null, 'tanzt', { text: 'tanzt mit einer Staffelei' }],
    ['19:40', [41.4, 26.2, 2], 'redet', { text: 'steht neben ihren Bildern und tut unbeteiligt' }],
    ['21:48', null, 'hochschaut', {}],
    ['22:20', null, 'stapelt', { text: 'packt langsam zusammen' }],
    ['23:26', 'rand.links', 'schlaeft', { traegt: 'laterne', tempo: 2.3 }],
  ]);
  p('quast', [
    ['5:00', 'atelier.quast', 'schlaeft', { ohne: 1, text: 'schläft noch. Es tropft von der Mütze' }],
    ['5:52', null, 'betrachtet', { text: 'sieht sich an, was der Regen gemalt hat' }],
    ['12:34', [41.0, 25.6, 2], 'reicht', { tempo: 1.5, text: 'hält Malou die Palette hin. Heute liegen Nägel drauf' }],
    ['14:20', null, 'betrachtet', { text: 'betrachtet Leute, die Bilder betrachten' }],
    ['17:40', [42.8, 30.2, 2], 'jubelt', { tempo: 1.5, text: 'wippt mit, die Mütze eine Sekunde später' }],
    ['19:40', [42.3, 25.6, 2], 'betrachtet', { tempo: 1.5, text: 'passt auf eine weiße Stelle auf' }],
    ['21:48', null, 'betrachtet', { text: 'sieht nach oben. So viele Farben hat er nicht am Gürtel' }],
    ['22:20', null, 'steht', { text: 'sieht zur Eiche hinüber' }],
    ['23:26', 'rand.links', 'steht', { tempo: 2.3 }],
  ]);
  for (const [id, p, o, w] of [['knirps', [22.9, 47.0, 0], [40.4, 31.4, 2], 'tanzt. Oder hat einen Kurzschluss'], ['rumpel', [25.0, 48.2, 2], [41.4, 32.0, 2], 'tanzt, eine Drehung je Lied']]) p1(id, p, o, w);
  p('flo', [
    ['5:00', 'rand.links', 'steht'],
    ['10:32', [24.4, 26.4, 0], 'fragt', { tempo: 1.7, text: 'passt auf eine Hose auf' }],
    ['13:59', [37.4, 34.4, 1], 'wartet', { tempo: 1.6, text: 'wartet, bis Rosa fertig gesessen hat' }],
    ['14:45', [24.4, 28.2, 0], 'wartet', { tempo: 1.6 }],
    ['16:12', [35.0, 37.8, 3], 'misst', { tempo: 1.4, text: 'misst Bernds Puls beim Verlieren. Tadellos' }],
    ['17:26', [23.4, 27.9, 2], 'fragt', { tempo: 1.6, text: 'fragt einen, der nie gefragt werden will' }],
    ['18:24', [35.4, 31.2, 0], 'nickt', { tempo: 1.6, text: 'zählt Walzerschritte' }],
    ['20:50', [23.4, 29.3, 0], 'wartet', { tempo: 1.6, text: 'hat ein Tuch dabei, falls jemand friert' }],
    ['22:21', 'rand.links', 'steht', { tempo: 1.4 }],
  ]);

  /* ===== Schule und Familien ===== */
  p('nagel', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['10:54', 'tafel.12', 'ruht', { text: 'hat Sonntag und trotzdem fünf Kinder' }],
    ['13:34', [34.3, 16.8, 0], 'zeigt', { text: 'zählt Kinder und Eicheln' }],
    ['14:50', 'tafel.5', 'trinkt', { text: 'zählt keine Kinder' }],
    ['16:10', [41.6, 31.4, 3], 'hoertzu', {}],
    ['17:30', 'tanz.7', 'tanzt', { paar: 1, fuehrt: 0, text: 'tanzt mit Karl und zählt trotzdem' }],
    ['18:40', 'tafel.1', 'ruht', {}],
    ['19:40', [31.8, 27.6, 3], 'winkt', { text: 'sammelt fünf Kinder ein, es sind vier' }],
    ['20:40', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  const KIND = [[0, 0], [.9, -.3], [-.9, .5], [.1, 1.1], [1.2, .8]];
  p('kind1', [                                            // Mats: verliert einen Zahn
    ['5:00', 'rand.links', 'schlaeft'],
    ['10:56', 'eiche.runde.8', 'spielt', {}],
    ['11:44', [29.6, 20.0, 3], 'schaut', { text: 'riecht am Käferglas' }],
    ['13:30', 'eiche.runde.1', 'hoertzu', { versatz: [0, .8] }],
    ['14:40', 'platz.8', 'spielt', { text: 'rennt um die Bühne' }],
    ['15:50', 'tafel.9', 'isst', { versatz: [1.2, -.4], pose: 'stand', dir: 2, text: 'beißt in den Wettkuchen. Etwas knackt' }],
    ['17:10', 'eiche.runde.3', 'sucht', { text: 'legt einen Zahn auf die Wurzel' }],
    ['17:42', 'schaukel', 'schaukelt', {}],
    ['18:20', [36.6, 31.8, 0], 'tanzt', {}],
    ['19:42', [32.8, 25.3, 1], 'wartet', {}],
    ['20:42', 'rand.links', 'schlaeft'],
  ]);
  p('kind2', [                                            // Ayo: will wissen, was im Baum ist
    ['5:00', 'rand.links', 'schlaeft'],
    ['10:56', 'eiche.runde.2', 'schaut', { versatz: [-.4, .9], text: 'fragt sich etwas' }],
    ['11:48', [30.5, 19.5, 3], 'meldet', { text: 'hat eine Frage. Und noch eine' }],
    ['13:28', [36.6, 16.6, 3], 'pflanzt', { text: 'setzt eine Eichel und hat dazu Fragen' }],
    ['14:46', 'eiche.runde.3', 'redet', { versatz: [.9, .9], text: 'fragt den, der es wissen muss' }],
    ['16:24', [36.4, 31.8, 0], 'tanzt', {}],
    ['17:24', 'tafel.7', 'isst', {}],
    ['17:36', 'schaukel.hinter', 'schubst', {}],
    ['18:20', [39.4, 32.4, 0], 'tanzt', {}],
    ['19:42', [33.7, 26.0, 1], 'wartet', {}],
    ['20:42', 'rand.links', 'schlaeft'],
  ]);
  p('kind3', [                                            // Greta: liebt den Käfer
    ['5:00', 'rand.links', 'schlaeft'],
    ['10:56', [29.0, 20.7, 3], 'schaut', {}],
    ['11:44', [29.2, 18.9, 0], 'schaut', { text: 'möchte den Käfer behalten' }],
    ['13:28', [38.5, 17.1, 3], 'pflanzt', { text: 'setzt eine Eichel und gibt ihr einen Namen' }],
    ['14:36', 'eiche.runde.8', 'sucht', { text: 'sucht einen Stein, den noch keiner kennt' }],
    ['16:10', 'tafel.7', 'isst', {}],
    ['17:22', 'tafel.2', 'schaut', { text: 'sortiert Steine nach Gewicht und Charakter' }],
    ['18:50', 'eiche.links', 'horcht', { versatz: [-1, .8], text: 'horcht mit' }],
    ['19:42', [32.1, 26.3, 1], 'wartet', {}],
    ['20:42', 'rand.links', 'schlaeft'],
  ]);
  p('kind4', [                                            // Finn: weiß von der Schublade
    ['5:00', 'rand.links', 'schlaeft'],
    ['10:56', [31.0, 18.2, 3], 'spielt', {}],
    ['11:44', [28.3, 18.6, 0], 'schaut', {}],
    ['13:30', [28.7, 21.3, 3], 'hoertzu', {}],
    ['14:40', 'klo', 'klo', { text: 'ist schon wieder auf dem Klo' }],
    ['15:30', [42.5, 29.4, 3], 'spielt', {}],
    ['16:46', 'ufer.1', 'schaut', { text: 'sucht das Ungeheuer' }],
    ['18:04', 'bank.2', 'redet', { versatz: [1.6, 1.9], pose: 'stand', dir: 2, text: 'erzählt von einer Schublade' }],
    ['19:14', [38.6, 31.8, 0], 'tanzt', {}],
    ['19:42', [33.0, 26.9, 1], 'wartet', {}],
    ['20:42', 'rand.links', 'schlaeft'],
  ]);
  p('kind5', [                                            // Linh: still, sieht viel
    ['5:00', 'rand.links', 'schlaeft'],
    ['10:56', 'eiche.runde.7', 'winkt', { text: 'winkt zum Hochsitz' }],
    ['11:44', [27.7, 19.9, 0], 'schaut', {}],
    ['13:26', 'hochsitz.unten', 'fernglas', { versatz: [1.9, 1.9], text: 'lernt warten' }],
    ['14:52', 'hochsitz.oben', 'fernglas', { text: 'sitzt oben, ganz allein, und wartet' }],
    ['16:20', [40.8, 26.6, 2], 'hoertzu', { text: 'hört ein Lied, das sich nicht reimt' }],
    ['18:08', 'tafel.4', 'malt', { text: 'malt eine Elster, mit Krone' }],
    ['19:42', [34.0, 27.3, 1], 'wartet', {}],
    ['20:42', 'rand.links', 'schlaeft'],
  ]);
  p('malin', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['14:40', 'wegweiser', 'gaehnt', { versatz: [1, .2], dir: 2, text: 'kommt direkt von der Schleuse' }],
    ['15:44', 'tafel.7', 'gaehnt', {}],
    ['16:12', 'feuer.3', 'schlaeft', { text: 'schläft im Sitzen, mit Kuchen' }],
    ['17:50', [32.8, 28.2, 0], 'schaut', {}],
    ['18:50', 'tafel.2', 'isst', {}],
    ['19:36', 'platz.11', 'trinkt', {}],
    ['20:50', 'feuer.1', 'streichelt', { versatz: [-1.9, 1.4], pose: 'stand', dir: 0, text: 'steht hinter ihrer Tochter' }],
    ['22:20', 'rand.links', 'schlaeft', { gehArm: 'traegtkind' }],
  ]);
  p('pavel', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['14:40', 'wegweiser', 'winkt', { versatz: [-.6, 1.6], dir: 3, text: 'hat den Bus allein heimfahren lassen' }],
    ['15:44', l(5), 'isst', {}],
    ['17:00', [38.1, 31.8, 2], 'tanzt', { dir: 2, text: 'tanzt mit Juri auf den Schuhen' }],
    ['18:24', [31.6, 28.2, 0], 'lacht', {}],
    ['19:24', 'tafel.7', 'redet', { versatz: [-1.3, -.2], pose: 'stand', dir: 0, text: 'sagt Danke' }],
    ['20:16', l(4), 'isst', {}],
    ['20:50', 'feuer.1', 'schaut', { versatz: [-2.3, -.2], pose: 'stand', dir: 0 }],
    ['22:20', 'rand.links', 'schlaeft', { gehArm: 'traegtkind' }],
  ]);
  p('leyla', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['11:16', l(8), 'hoertzu', { text: 'rechnet im Kopf nach' }],
    ['13:34', 'brotrad', 'redet', { versatz: [1, -.8], dir: 3, text: 'stellt ihrem Mann eine Frage' }],
    ['14:44', 'tafel.9', 'verteilt', { text: 'verkauft Brötchen, die nichts kosten' }],
    ['16:20', [35.2, 31.5, 3], 'hoertzu', {}],
    ['17:30', 'tafel.5', 'isst', { versatz: [0, 0] }],
    ['18:30', 'tanz.4', 'tanzt', { paar: 1, fuehrt: 0, dir: 2, text: 'tanzt mit Yusuf, noch ein bisschen sauer' }],
    ['19:44', 'tafel.1', 'schreibt', { text: 'rechnet das Fest auf eine Serviette' }],
    ['21:10', 'tafel.1', 'lacht', {}],
    ['22:38', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('elif', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['11:10', [22.6, 22.4, 0], 'handy', { text: 'will nicht hier sein' }],
    ['13:34', 'bank.1', 'handy', { text: 'will immer noch nicht hier sein' }],
    ['14:50', 'feuer.5', 'handy', { text: 'hat drei Prozent Akku' }],
    ['16:10', [41.4, 25.8, 2], 'schaut', { text: 'sieht nicht mehr aufs Handy' }],
    ['18:10', null, 'redet', { text: 'fragt Ida etwas' }],
    ['19:14', 'ufer.1', 'trompete', { text: 'macht ein Geräusch' }],
    ['20:20', 'tafel.3', 'isst', { versatz: [1.2, -.3], pose: 'stand', dir: 2 }],
    ['21:10', 'platz.2', 'tanzt', {}],
    ['22:38', 'rand.links', 'schlaeft', {}],
  ]);
  p('oskar', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['10:36', 'tafel.6', 'ruht', { tempo: 1.2 }],
    ['13:36', 'buehne.vor', 'schaut', { tempo: 1.2, text: 'sucht einen schiefen Balken' }],
    ['14:52', 'tafel.6', 'redet', { tempo: 1.2, text: 'hat ihn gefunden und sagt noch nichts' }],
    ['16:10', 'tafel.5', 'isst', { tempo: 1.2 }],
    ['17:30', 'buehne.vor', 'redet', { tempo: 1.2, versatz: [-1, -.1], text: 'prüft einen Lehrling' }],
    ['19:20', 'buehne.vor', 'redet', { versatz: [1, .8], dir: 2, text: 'prüft eine Meisterin' }],
    ['20:44', 'tafel.5', 'prostet', { tempo: 1.2 }],
    ['21:30', 'rand.links', 'schlaeft', { traegt: 'laterne', tempo: 1.2 }],
  ]);
  /* ===== Welt 2042: Acker, Laube, Waldbahn ===== */
  p('enno', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['5:50', 'acker.wagen', 'wartet', { traegt: 'hirtenstab', text: 'war schon da, bevor es hell war' }],
    ['7:46', [59.5, 28.4, 0], 'haengt', { text: 'rollt eine Plane auf und zählt, was darunter steht' }],
    ['8:14', [59.9, 36.4, 0], 'huetet', { traegt: 'hirtenstab', text: 'sieht nach einem Nest' }],
    ['8:48', 'acker.wagen', 'isst', { text: 'frühstückt auf der Stufe vom Bauwagen' }],
    ['9:30', null, 'sitzt', { text: 'hat Besuch auf der Stufe' }],
    ['10:14', 'acker.rand.1', 'huetet', { traegt: 'hirtenstab', text: 'schaut zu, wie zwölf Roboter ein Feld aufrichten' }],
    ['11:24', [33.0, 22.6, 2], 'hoertzu', { traegt: 'hirtenstab', text: 'hört zu, auf seinen Stab gestützt' }],
    ['13:36', 'acker.rand.1', 'huetet', { traegt: 'hirtenstab', text: 'hütet, obwohl Sonntag ist' }],
    ['16:10', [34.6, 29.0, 1], 'hoertzu', { traegt: 'hirtenstab', text: 'ist auf einem Fest und zählt die Leute' }],
    ['18:30', 'tafel.9', 'isst', { text: 'isst Kuchen neben seinem Vater' }],
    ['19:48', [35.4, 33.6, 3], 'hoertzu', { traegt: 'hirtenstab', text: 'hört dem Bass zu und ein bisschen dem Acker' }],
    ['21:48', null, 'hochschaut', {}],
    ['22:34', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('samira', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['9:12', [31.0, 27.4, 2], 'stapelt', { traegt: 'brett', text: 'trägt Bänke zurück' }],
    ['11:20', [32.9, 24.0, 2], 'hoertzu', { text: 'hört genauer hin als die meisten' }],
    ['13:36', 'laube.tisch.1', 'liest', { text: 'versucht noch einmal Urlaub, mit demselben Buch' }],
    ['16:18', 'still.eingang', 'steht', { versatz: [-.2, 1.1], dir: 3, text: 'steht am Kasten für die Ohrstücke' }],
    ['17:21', [35.6, 29.0, 2], 'hoertzu', { tempo: 2.1, text: 'steht neben einem, der danebensteht' }],
    ['18:22', 'buehne.vor', 'redet', { versatz: [1.9, .9], dir: 2, text: 'stellt jemanden ein' }],
    ['19:04', 'platz.9', 'klatscht', { text: 'klatscht und zählt nicht mit' }],
    ['20:40', 'feuer.10', 'ruht', { text: 'sitzt am Feuer und ist nicht erreichbar' }],
    ['21:48', null, 'hochschaut', {}],
    ['22:36', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('emil', [
    ['5:00', 'rand.rechts', 'schlaeft'],
    ['9:46', 'halt.vor.2', 'winkt', { text: 'winkt der Kapsel nach, aus Gewohnheit' }],
    ['9:56', [33.2, 26.2, 2], 'hoertzu', { text: 'steht dabei und hat den Hut in der Hand' }],
    ['13:36', 'feuer.2', 'isst', { text: 'isst ein Brot in Handschuhen' }],
    ['14:32', 'platz.8', 'redet', { versatz: [1.3, -.5], dir: 2, text: 'erklärt einem Kind die Sonntagsfahrer' }],
    ['15:40', [40.9, 30.4, 3], 'hoertzu', { text: 'klopft den Takt auf ein Lenkrad, das es nicht gibt' }],
    ['16:52', [25.5, 31.5, 2], 'redet', { text: 'gibt Fahrstunde, praktischer Teil' }],
    ['18:02', 'brotrad', 'ausritt', { platz: 'kiste', versatz: [.22, -.22], text: 'sitzt in der Kiste und sagt: Spiegel' }],
    ['18:26', [25.5, 31.5, 1], 'redet', { text: 'steigt aus einer Kiste und hat bestanden' }],
    ['18:52', 'tafel.12', 'isst', { text: 'isst Kuchen und redet mit den Händen am Lenkrad' }],
    ['20:10', 'feuer.2', 'ruht', { versatz: [-1.1, .4], pose: 'stand', dir: 0, text: 'steht am Feuer und wärmt die Handschuhe' }],
    ['21:48', null, 'hochschaut', {}],
    ['22:17', [64.4, 18.2, 3], 'wartet', { traegt: 'laterne', text: 'wartet auf die letzte Kapsel, zu früh, wie Henk' }],
    ['23:42', 'rand.rechts', 'schlaeft', { traegt: 'laterne' }],
  ]);

  /* Rosas Ausfahrt mit Emil in der Kiste, 18:04 bis 18:25. Rad, Rosa und Emil hängen an einer gemeinsamen Bahn um den Platz, damit nichts auseinanderläuft */
  {
    const P0 = [23.82, 31.78], ECK = [P0, [27.2, 31.4], [30.0, 30.3], [32.2, 28.0], [33.1, 25.2], [33.1, 21.6], [31.4, 19.7], [27.4, 19.7], [24.2, 20.9], [22.9, 23.4], [22.8, 27.0], [22.7, 29.8], P0];
    const VON = Buch.sek('18:04'), BIS = Buch.sek('18:25'), W = [], n = 24, cr = (a, b, c, d, u) => .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u); let len = 0;
    for (let i = 0; i < ECK.length - 1; i++) for (let k = 0; k < n; k++) { const q = j => ECK[Math.max(0, Math.min(ECK.length - 1, i + j))], u = k / n, x = cr(q(-1)[0], q(0)[0], q(1)[0], q(2)[0], u), y = cr(q(-1)[1], q(0)[1], q(1)[1], q(2)[1], u), v = W[W.length - 1]; if (v) len += Math.hypot(x - v[0], y - v[1]); W.push([x, y, len]); }
    // Wo ist das Rad zur Zeit t? Weich anfahren, weich anhalten
    const bei = t => { const u = Math.max(0, Math.min(1, (t - VON) / (BIS - VON))), a = .07, w = len * (u < a ? u * u / 2 / a : u > 1 - a ? 1 - a - (1 - u) ** 2 / 2 / a : u - a / 2) / (1 - a); let i = 1; while (i < W.length - 1 && W[i][2] < w) i++; const p = W[i - 1], q = W[i], k = q[2] > p[2] ? Math.min(1, (w - p[2]) / (q[2] - p[2])) : 1, v = W[Math.max(0, i - 6)], z = W[Math.min(W.length - 1, i + 6)]; return { x: p[0] + (q[0] - p[0]) * k, y: p[1] + (q[1] - p[1]) * k, w, kurs: Math.atan2(z[1] - v[1], z[0] - v[0]), faehrt: u > 0 && u < 1 }; };
    const viertel = k => ((Math.round(k / (Math.PI / 2)) % 4) + 4) % 4;
    Buch.tu('ausritt', 'fährt Lastenrad', (t, o, f, sg) => { const r = bei(sg.t0 + t), vorn = o.platz === 'kiste', a = vorn ? .62 : -.47, dir = viertel(r.kurs); return { dx: r.x + Math.cos(r.kurs) * a - sg.ort.x, dy: r.y + Math.sin(r.kurs) * a - sg.ort.y, dz: vorn ? 9 : 15, dir, pose: vorn ? 'sit' : 'radelt', arm: vorn ? 'down' : 'warm', f: Math.floor(r.w * 5) & 7, frei: 1, bias: vorn ? (dir > 1 ? 5 : 17) : dir > 1 ? 17 : 5 }; });
    Buch.tu('t_ausritt', 'ist ausgeliehen', (t, o, f, sg, d) => { const T = sg.t0 + t, r = bei(T); if (T < VON || T > BIS) return Buch.tun.t_spur.fn(t, o, f, sg, d); return { dx: r.x - sg.ort.x, dy: r.y - sg.ort.y, dz: 0, kurs: r.kurs, strecke: r.w, faehrt: 1, leer: 1, dir: viertel(r.kurs) }; });
    Buch.zusatz('rad', T, [['17:50', null, 't_ausritt', { text: 'wird gerade ausgeliehen' }], ['18:26', null, 't_ausritt', { text: 'gehört wieder Jonte' }]]);
  }

  p('henk', [
    ['5:00', 'rand.rechts', 'schlaeft'],
    ['13:20', 'halt.vor.1', 'redet', { text: 'lobt eine Kapsel für ihre Pünktlichkeit' }],
    ['13:49', 'wegweiser', 'schaut', { text: 'ist fünf Minuten zu früh' }],
    ['14:50', 'tafel.10', 'trinkt', { text: 'hat Pause bis zur letzten Kapsel' }],
    ['16:14', [43.3, 28.6, 3], 'hoertzu', {}],
    ['17:30', [40.6, 32.4, 0], 'tanzt', { text: 'tanzt nach Fahrplan' }],
    ['18:40', 'tafel.6', 'isst', {}],
    ['20:10', 'anschlag', 'liest', { versatz: [-.4, .9], dir: 3, text: 'liest den Fahrplan, den er selber macht' }],
    ['21:20', 'tafel.4', 'prostet', {}],
    ['22:19', [63.6, 16.2, 0], 'winkt', { traegt: 'laterne', text: 'macht die Abfahrt, obwohl die sich selbst macht' }],
    ['23:44', 'rand.rechts', 'schlaeft', { traegt: 'laterne' }],
  ]);

  /* ================= Der Morgen ================= */
  s('5:43', 'jorin', ['(jorin) Liebe Runa. Der Kaffee ist fertig.']);
  s('6:10', 'jorin', ['linde: Das sind zwei Tassen.', 'jorin: Ich weiß.', 'linde: Ich sage nichts.'], { takt: .8 });
  d('6:42', 'kiki', 'Buche liegt. Eiche steht. Glitz sitzt auf dem Ast, den es nicht mehr gibt.');
  s('6:46', 'jorin', ['(jorin) An ein Zelt kann man nicht klopfen.']);
  d('6:50', 'piet', 'Morgen, Kaiser. Größter Hecht im ganzen Teich, und bei Gewitter auch kein Auge zugetan.');
  d('7:01', 'bernd', 'Sieben Uhr. Da drüben steht einer mit zwei Tassen. Das trag ich nicht ein.');
  s('7:15', 'jorin runa', ['...', 'jorin: Milch, kein Zucker.', '..', 'jorin: Oder hat sich das geändert?', '......', 'runa: Nein.', '....'], { takt: 1.15, starr: 1 });
  d('7:20', 'kiki', '7:15. Zwei Tassen.', 'Das streich ich wieder. Das geht keinen was an.');
  d('7:32', 'yusuf', 'Kein Jorin. Und zwei Tassen fehlen am Haken.', 'Na dann stell ich das Brot leise hin.');
  s('7:52', 'runa jorin', ['runa: Der ist kalt.', 'jorin: Ich steh schon eine Weile hier.', '....', 'runa: Und zu dünn.', 'jorin: War er immer.'], { takt: 1.15 });
  d('7:58', 'mira', 'Die sitzen da wie zwei Steine, die sich kennen. Ich geh heute andersrum.');
  s('7:56', 'tilde', ['tilde: So, die Damen. Es ist vorbei.', '(tilde) Kasten drei hat einen Kratzer und schlechte Laune. Wie ich.']);
  s('7:58', 'gesa tarek', ['tarek: Sie steht.', 'gesa: Natürlich steht sie.', 'tarek: Ich hab schlecht geschlafen deswegen.', 'gesa: Ich auch. Sag das keinem.']);
  d('8:16', 'yusuf', 'Der Kuchen aus der Wette. Halb für Bernd, halb für Hain. Gewonnen hat keiner, und Hain hat keinen Mund.');
  s('8:52', 'runa jorin', ['runa: Der ganze Schaukelast ist weg. Und sie steht trotzdem.', 'jorin: Deswegen steht sie. Sie gibt her, was sie nicht halten kann.', 'runa: Das hast du jetzt über den Baum gesagt.', 'jorin: Ja.', '(runa) Drei Sätze am Stück, und es ist noch nicht mal neun.'], { weit: 8 });
  d('8:49', 'juri', 'Drei Beine, also Funke. Alle anderen hier haben vier.');
  s('8:54', 'lotte juri', ['lotte: Die Buche ist genau neben den Bau gefallen.', 'juri: Die hat gezielt.', 'lotte: Bäume zielen nicht.', 'juri: Die schon. Die hat vorbeigezielt.']);
  s('9:02', 'hanne', ['hanne: Punkt eins, aufräumen. Punkt zwei, der Vertrag.', 'hain: Punkt null. Ich habe die Briefe vom Freundeskreis Lindenhaus geprüft.', 'hanne: Und? Wie schlimm?', 'hain: Ich hätte gern alle dabei. Um zwölf.', '(hanne) Hain sagt sonst nie: hätte gern.']);
  d('9:10', 'mira', 'Vier Kiepen Bruchholz und ein Wimpel. Gelb. Den behalt ich.');
  d('9:06', 'jonte', 'In der Eiche ist ein Loch, und da blinkt was. Das glaubt mir diesmal wirklich keiner.');
  d('9:14', 'bernd', 'Zweiundvierzig Äste, und einen hat sie hergegeben. Der Sturm wollte mehr. Gut verhandelt.');
  s('9:36', 'juri lotte gesa jorin', ['juri: Da oben blinkt was. Wie am Freitag.', 'lotte: Was heißt, wie am Freitag?', 'juri: Ich dachte, der Baum hat einen Fernseher.', 'jorin: Da geht keiner ohne Seil rauf.', 'gesa: Wer hat denn eins?', 'jorin: Die Frau mit dem Stethoskop.'], { weit: 8 });
  d('9:30', 'tilde', 'Neununddreißig Gläser, alle heil. Eins davon geb ich heute weg. Mal sehen, wem.');
  s('9:46', 'ayla', ['(ayla) Vierhundert Jahre zu, und jetzt hast du ein Fenster.', '(ayla) Dann lass mich mal reinschauen.']);

  /* ================= Der Schatz ================= */
  s('10:02', 'jonte', ['(jonte) Gold. Mindestens. Vielleicht sag ich erst mal nur Metall.']);
  s('10:14', 'ayla hanne jorin runa viktor mira', ['ayla: Ein Schlüssel. Ein Glöckchen. Eine Bohrspitze.', 'viktor: Das ist unsere.', 'ayla: Meine Lupe. Ein Ohrstück. Zwei Stimmgabeln.', 'ayla: Elstern klauen gar nicht, steht in jeder Studie. Ich muss da mal anrufen.'], { weit: 9, takt: .8 });
  d('10:44', 'gesa', 'Wimpel zum zweiten Mal. Diesmal passen sie wirklich.');
  s('10:43', 'ayla jorin runa', ['ayla: Das hier war keine Elster. Das hat jemand reingestellt.', 'jorin: Das ist ihre Schrift.', 'runa: Für euch beide. Aufmachen, wenn ihr wieder miteinander redet.', '...', 'runa: Reden wir schon?', 'jorin: Ein bisschen.', 'runa: Dann heute Abend.'], { weit: 8, takt: .85 });
  s('10:52', 'kiki lotte juri hanne viktor tilde bernd jonte', ['lotte: Wer hat das alles geklaut? Der Klub hat 25 Verdächtige.', 'juri: Frag doch Kiki.', 'lotte: Kiki, hast du vielleicht was gesehen?', '...', 'kiki: Setzt euch.', 'kiki: Montag, 6:50. Ohrstück. Glitz. Dienstag, 11:20. Bohrspitze. Glitz.', 'kiki: Mittwoch Schlüssel, Donnerstag Lupe, Freitag Glöckchen. Alles die Elster.', 'hanne: Warum hast du nichts gesagt?', 'kiki: Hab ich. Dreimal.', 'juri: Ich hab eine Feder. Seit Freitag. War nicht relevant.', '(lotte) Alle Fälle gelöst. Von einem Juri und einer, die da war.'], { weit: 9, takt: .85 });
  s('11:35', 'ayla runa jorin ole mira', ['ayla: Halle hat geantwortet. Osmoderma eremita. Der Eremit.', 'mira: Ein Pilz?', 'ayla: Ein Käfer. Er riecht nach Aprikose und altem Leder. Ich bin sehr glücklich.', 'ayla: Streng geschützt. Umziehen geht nicht. Fällen auch nicht.', 'linde: Dann war er das. Er kaut so leise, ich konnte ihn nicht zuordnen.', '(jorin) Vierhundert Jahre. Und die ganze Zeit Untermieter.'], { weit: 9, takt: .74 });
  d('10:36', 'jorin', 'Mein Ohrstück. Riecht nach Vogel. Linde sagt, da oben war es sehr ordentlich.');
  d('11:12', 'ida', 'Gleich zwei Stimmgabeln. Und ich hab eine App.');
  s('13:45', 'ole runa', ['ole: Meine Gabel. Und noch eine.', 'runa: Zeig mal.', 'ole: Da steht S. B. drauf. Die ist dann wohl deine.', '...', 'runa: Sie hat sie gar nicht verlegt.'], { takt: .85 });
  s('11:26', 'wilma theo', ['theo: Der Stuhl ist für den Bass. Der hat heute Nacht im Nassen gestanden.', 'wilma: Dann bestell ihm auch was.']);
  d('11:16', 'karl', 'Ganz schön viele Leute für einen, der nur mal gucken wollte.');
  d('11:24', 'rosa', 'So viele Leute. Und keiner redet über seine Knie. Schön.');
  d('11:26', 'oskar', 'Die Bänke sind gerade. Verdächtig.');
  s('11:42', 'kiki', ['hain: Kiki, Ihr Formular ist fertig. Vogel und Vorfall, beides ankreuzbar.', 'kiki: Dafür ist es jetzt zu spät.', 'hain: Es gilt rückwirkend.', '(kiki) Sieben Kreuze. Schönstes Formular meines Lebens.'], { takt: .78 });
  s('11:41', 'viktor hanne', ['viktor: Mein Kugelschreiber.', 'hanne: Die Elster hat Sie dabei eiskalt angeguckt.', 'viktor: Und ihn dann wieder fallen lassen.', 'klinge: Der Clip ist aus Messing.', '(viktor) Vier Jahre hab ich ihn für Gold gehalten.'], { weit: 8, takt: .72 });
  d('11:40', 'elif', 'Käfer. Akkordeon. Alle umarmen sich. Ich will heim.');
  s('11:44', 'gerold karl', ['gerold: Ich sag nur, das Dach.', 'karl: Das sagst du seit Mai.', 'gerold: Es tropft seit Mai.']);
  d('11:41', 'leyla', 'Vierzig Leute, drei Körbe, null Euro. Mein Mann nennt das ein Geschäft.');
  d('11:28', 'paul', 'Wenn jetzt alle die Hand heben, heb ich Emmas. Dann war sie es.');

  /* ================= Hains Protokoll ================= */
  const ALLE = 'hanne viktor jorin runa mira bernd tilde kiki piet ole jonte yusuf lotte juri gesa tarek wilma theo ida gerold ines paul rosa karl nele mette ismail nagel leyla elif oskar enno samira emil';
  s('12:06', ALLE, ['hanne: Ruhe bitte. Ich hab mein Glöckchen wieder.', 'hain: 214 Briefe gingen diese Woche an Sie. Absender: Freundeskreis Lindenhaus.', 'hain: Den gibt es nicht. Geschrieben hat sie Klinge, ohne es dazuzusagen.', '..', 'viktor: Das wusste ich nicht.', 'klinge: Der Auftrag lautete: günstige Stimmung.', 'hain: Jeder Brief war anders. Wer möchte, liest seinen vor.'], { weit: 16, starr: 1, takt: .68 });
  s('12:29', ALLE, ['rosa: Wer holt Sie dienstags ab, wenn es keinen Dienstag mehr gibt?', 'yusuf: Ihr Mehl steht an der Nordwand.', 'paul: Emma lernt bald laufen. Auf welchem Boden?', 'gerold: Sie haben von Anfang an recht gehabt.', '..', 'gerold: Das hätte mir auffallen müssen.', 'hanne: Man wird sich an Ihren Namen erinnern. Sie bestimmen, wofür.'], { weit: 16, starr: 1, takt: .76 });
  s('12:52', ALLE, ['lotte: Und der Satz am Freitag? Dass man ein Dach nicht mit Gefühlen dicht hält?', 'klinge: Stand in 31 Briefen. Auftrag erfüllt.', 'viktor: Klinge. Wie geht es mir?', 'klinge: Geschäftlich nicht relevant.', 'viktor: Danke, Klinge. Das reicht.', 'klinge: Viktor, ohne mich verhandeln Sie mit einem Nachteil von', '..', '(viktor) Mitten im Satz. So still war es seit vier Jahren nicht.'], { weit: 16, starr: 1, takt: .67 });
  s('13:16', ALLE, ['jorin: Ihr wolltet am Freitag einen Grund hören. Ich hab keinen gesagt.', 'jorin: Der Grund heißt Svea. Sie liegt da drüben, unter der Alten.', '..', 'hanne: Den hätte ich vorgelesen.', 'runa: Und ich bin nicht Rike. Ich bin Runa.', 'bernd: Seit Montag, sieben Uhr vier.'], { weit: 16, starr: 1, takt: .66 });
  s('12:10', 'ayla kind3 kind1 kind2 kind4 kind5', ['ayla: So. Wer möchte an Käferkot riechen?', 'kind3: Ich.', 'kind1: Riecht wie Omas Sofa.', 'kind2: Und warum wohnt er da drin?', 'ayla: Weil es dunkel ist, trocken und keiner stört.', 'kind2: Und warum zieht er nicht um?', 'ayla: Weil der Baum seit 400 Jahren nicht gekündigt hat.'], { weit: 8 });
  s('12:40', 'kind2 kind1', ['kind2: Jetzt weiß ich, was im Baum drin ist.', 'kind1: Und?', 'kind2: Jetzt hab ich neunzehn neue Fragen.']);
  d('12:42', 'kind5', 'Da hinten sind alle ganz leise. So leise wie ich.');
  d('12:36', 'kind4', 'Rrrah. Leise Rrrah. Die Großen gucken so.');

  /* ================= Die Buche ================= */
  s('13:50', 'leyla yusuf', ['leyla: Du stimmst für den Verkauf, weil dir einer schreibt, unser Mehl wird nass?', 'yusuf: Es stand so schön da. Ihr Mehl an der Nordwand.', 'leyla: Das steht seit drei Wochen an der Südwand.', 'yusuf: Das hast du mir nicht gesagt.', 'leyla: Das hast du nicht gefragt.', '(yusuf) Drei Wochen. Und ich hab jede Nacht den Tropfen gezählt.']);
  s('13:54', 'viktor jorin hanne gerold gesa', ['viktor: Was ist die hier wert? Als Buche. Ohne Klinge.', 'gerold: Als Brennholz nichts. Als Tisch alles.', 'viktor: Dann achtunddreißigtausend.', 'hanne: Das ist zu viel für eine Buche.', 'viktor: Das ist genau ein Dach.', 'viktor: Und für die Alte übernimmt Kernholz die Patenschaft. Mit Käfer.', 'gesa: Vierzehn Meter Tisch gibt die nicht her.', 'viktor: Elf. Dann rücken sie eben zusammen.'], { weit: 8, takt: .85 });
  s('13:58', 'bernd', ['(bernd) Dreizehn Jahre hab ich drauf aufgepasst, mich nicht zu verplappern.', '(bernd) Das Kind geht wie sie. Links ein bisschen zu schnell.']);
  s('13:58', 'tilde', ['tilde: Also, die Damen. Die Runa ist wieder da.', 'tilde: Ihr kennt sie nicht, ihr lebt ja nur sechs Wochen.', '...', 'tilde: Aber euren ersten Kasten hat ihre Mutter gestrichen. Man muss es euch sagen.']);
  s('13:58', 'nele mette', ['nele: Der Satz mit dem Dach war gar nicht von mir. Den hat mir eine Brille geschrieben.', 'mette: Du hast ihn aber schön gesagt.', 'nele: Zu Mira. Beim Kränzebinden.', 'mette: Dann sag ihr heute einen eigenen. Und im Oktober mir.'], {});
  s('13:58', 'kiki kind5', ['kind5: Wie lange muss man da oben sitzen?', 'kiki: Bis man was sieht.', 'kind5: Und dann?', 'kiki: Dann länger.', 'kiki: Hier. Stifte für draußen. Die verwischen nicht.', '(kiki) Die hat Mittwoch gewinkt. Das steht auch drin.']);
  s('13:52', 'lotte juri kind1 kind4', ['lotte: Der Täter ist ein Vogel. Er wird nicht bestraft.', 'kind1: Wieso nicht?', 'juri: Der hat Flügel.', 'lotte: Und keine Taschen.'], { weit: 8 });
  s('13:58', 'jonte ines', ['ines: Wer hat das gebaut?', 'jonte: Keine Ahnung.', 'ines: Da steht Jonte drauf.', 'jonte: So heißen viele.', 'ines: Von Hand gewickelt, Lager aus einer Nabe, und es läuft.', 'ines: Montag um acht bei mir. Du fängst an.', '(jonte) Das erzähl ich keinem. Das glaubt mir sowieso keiner.']);
  d('13:54', 'mira', 'Alle kauen. Keiner guckt den anderen an. Brot hilft, das dauert nur.');
  s('13:37', 'rosa karl', ['karl: Das muss ich heute Abend meinem Bruder erzählen.', 'rosa: Dein Bruder ist tot, Karl.', 'karl: Seine Stimme hab ich noch. Die widerspricht genau wie er.', 'rosa: Mein Herbert widerspricht nie. Der rollt nur.', 'karl: Fehlt dir das nicht?', 'rosa: Doch. Jeden Abend um acht.'], { takt: .82 });
  d('14:06', 'elif', 'Papa kriegt Ärger. Mama flüstert. Das ist schlimmer.');
  d('14:00', 'ayla', 'Guten Appetit, wir zwei. Du kriegst Mulm, ich hab Käsebrot.');
  d('14:07', 'nagel', 'Mats, Greta, Finn, Ayo. Fehlt Linh. Linh fehlt immer, bis sie dasteht.');
  d('14:08', 'ismail', 'Zucker? Heute nehmen alle Zucker.');
  d('14:36', 'henk', 'Abfahrt 22:40. Jetzt ist gleich drei. Man kann nie wissen.');
  d('14:10', 'oskar', 'Zweite Latte von links. Schief. Ich sag nichts. Noch nicht.');
  d('14:00', 'wilma', 'Das mit deiner Decke hat eine Brille geschrieben, Heinz. Und ich hab gedacht, der Bäcker war es.');
  d('13:58', 'theo', 'Hörst du dich, Dicker? Ganz trocken. So hast du seit März nicht geklungen.');
  s('14:10', 'ole', ['ole: Kira. Elvira.', '(ole) Weg damit. In dem Lied fehlt genau ein Name. Den weiß ich seit Mai.']);
  s('14:29', 'jorin viktor', ['jorin: Nicht drücken.', 'viktor: Ziehen. Ich weiß.', '..', 'viktor: Mein Vater hätte die erste Scheibe behalten.', 'jorin: Dann nehmen Sie sie mit.'], { takt: .8 });
  d('14:26', 'runa', 'Die ganze linke Seite Hallimasch. Rechts alles gut. Die war nur halb krank.');
  s('14:34', 'gesa tarek', ['tarek: Ich hab nur einmal gemessen.', 'gesa: Und?', 'tarek: Passt.', 'gesa: Dann säg.', '(gesa) Er hat nicht mal gezittert.']);
  s('14:42', 'sabine klaus', ['klaus: Das ist neu. Hier ist ein Fest.', 'sabine: Klaus, das ist der Baum, der Teich, die Bank und unser Krümel.', 'klaus: Dann fragen wir jetzt jemanden.', 'sabine: Du?', 'klaus: Heute ist Sonntag.']);

  /* ================= Die Unterschrift ================= */
  s('15:05', 'hanne viktor jorin bernd tilde gerold rosa mira ole yusuf ines', ['hain: Zur Abstimmung: eine Buche, liegend. Dazu eine Patenschaft.', 'hanne: Handzeichen.', 'ines: Halt. Hat das jeder gelesen?', 'hain: Es sind neun Zeilen. Alle haben neun gelesen.', 'hain: Zwanzig zu null.', 'gerold: Geht doch. Und ganz leise.', 'viktor: Hier?', 'hanne: Hier. Und ich da.', '(hanne) Das Dach ist dicht. Auf dem Papier. Papier ist auch schon was.'], { weit: 9, takt: .82 });
  s('15:14', 'malin lotte juri pavel', ['lotte: Mama, der Fall ist gelöst.', 'malin: Welcher?', 'lotte: Alle.', 'pavel: Und wer hat dich gestern heimgetragen?', 'juri: Weiß ich nicht. Ich hab geschlafen.'], { weit: 6 });
  d('15:06', 'nele', 'Rot, gelb, rot. Und wenn der Wind kommt, hält es auch.');
  s('15:24', 'oskar ismail', ['oskar: 1986 hab ich das gedeckt.', 'ismail: Ich weiß. Ich hab deine Nägel gefunden.', 'oskar: Und?', 'ismail: Halten alle. Nur das Holz dazwischen nicht.']);
  s('15:46', 'klaus henk sabine', ['klaus: Entschuldigung. Wie kommen wir hier nach Lindmoor?', 'henk: Gar nicht. Sie sind in Lindmoor.', 'sabine: Wir suchen das Lindenfest.', 'henk: Sie sitzen drin.', '...', 'sabine: Klaus. Wir sind seit Montag da.', 'klaus: Dann war Norden doch richtig.']);
  s('15:16', 'karl', ['(karl) 4.112 waren drin. Jetzt sind es 42.112.', '(karl) Und 38.000 kostet das Dach. Bleibt genau so viel wie immer.']);
  d('15:24', 'kind5', 'Von hier oben sehen alle gleich groß aus.');
  d('15:20', 'kind3', 'Der hier lag unter dem Ast. Den hat noch nie einer gesehen. Der heißt Svea.');
  s('15:48', 'kind2 viktor', ['kind2: Warum haben Sie ihn nicht gekauft?', 'viktor: Er war schon vermietet.', 'kind2: Und warum gucken Sie dann noch?', 'viktor: Weil es nichts kostet.']);
  d('15:10', 'kind4', 'Oben im Haus geht eine Schublade nicht zu. Da muss ich auf dem Klo immer dran denken.');

  /* ================= Das Fest ================= */
  s('16:06', 'wilma ole theo ida', ['wilma: Vier Takte vor. Ida fängt an.', 'ida: Ich spiel hinten.', 'wilma: Du stehst schon vorn.', '(ida) Stimmt. Mist.'], { takt: .85 });
  s('16:22', 'ida jorin runa hanne mira tilde wilma', ['....', '(tilde) Das ist doch der Svea ihrs.', '(ida) Jetzt der hohe Ton. Und dann Luft.', '...', '(jorin) Alle holen Luft. Genau da.', '(hanne) Ein ganzes Lied. Und ich hab nichts abgehakt.'], { weit: 11, starr: 1 });
  s('16:33', 'bernd rosa', ['rosa: Der ist gut, der Kuchen.', 'bernd: Den hat keiner gewonnen.', 'rosa: Einer muss ihn ja trotzdem essen.', 'hain: Ich trete meine Hälfte ab. An die Tafel.']);
  s('17:31', 'bernd', ['bernd: Hain. Die Station geht drei Minuten vor. Seit 2039.', 'hain: Das weiß ich. Ich zieh sie ab.', 'bernd: Seit 2039? Und sagst nichts?', 'hain: Es ging nie um die Minuten. Es ging darum, dass jemand um sieben kommt.', '...', 'bernd: Morgen um sieben.', 'hain: Also um drei vor.']);
  d('16:36', 'gerold', 'Auf eins und drei wird geklatscht. Einer muss ja den Takt halten.');
  d('16:44', 'elif', 'Die ist sechzehn. Und steht da einfach.');
  d('16:40', 'nagel', 'Fünf. Wenn der auf der Bühne nicht zählt. Ach, das ist Ole.');
  d('16:30', 'mette', 'Bei uns auf Station piept alles, und keiner klatscht. Hier piept nur die Trompete.');
  d('16:40', 'malin', 'Noch ein Stück Kuchen, dann schlaf ich nur kurz.');
  s('17:12', 'ole mira theo wilma ida kind5', ['ole: Das nächste hat ein Loch. Da hab ich die Woche über Lalala gesungen.', 'ole: Da gehört ein Name hin.', '...', 'mira: Dann sing ihn halt.', '....', 'ole: Mira.', 'theo: Na endlich.', '(kind5) Es reimt sich nicht. Gut.'], { weit: 8, starr: 1 });
  s('17:20', 'piet', ['piet: Da bist du ja.', '...', 'piet: Kaiser.', '(piet) Und keiner guckt her. Alle gucken zur Bühne.', 'piet: Na los. Hau ab, du altes Boot.']);
  d('17:23', 'kind4', 'Rrrah.', 'Es gibt es. Es gibt es wirklich. Und es hat Zähne.');
  s('17:22', 'gerold jorin', ['gerold: Das mit der Svea. Das hättest du sagen können.', 'jorin: Ja.', 'gerold: Ich hätt trotzdem dafür gestimmt.', '...', 'gerold: Nein. Hätt ich nicht.', 'jorin: Weiß ich.']);
  d('17:02', 'runa', 'Mein Lied. Von einer mit Zahnspange. Mama würd sich wegschmeißen.');
  d('17:48', 'viktor', 'Zwetschge. Den hätte Klinge mir ausgeredet, wegen der Werte.');
  d('17:28', 'juri', 'Papa tanzt. Ich steh nur drauf.');
  d('17:36', 'kind1', 'Zahn. Bitte schön. Nicht verlieren, Frau Glitz.');
  d('17:40', 'paul', 'Das ist Wasser, Emma. Das ist das, was gestern von oben kam.');
  s('17:57', 'kiki piet', ['kiki: 17:21. Hecht, einsdreißig. Zurückgesetzt.', 'piet: Du hast das gesehen?', 'kiki: Ich seh alles.', 'piet: Schreib einsvierzig.', 'kiki: Nein.', '(piet) Es steht drin. In Tinte.']);
  s('18:00', 'ole mira', ['mira: Du stehst auf meinem Fuß.', 'ole: Das gehört zum Takt.', 'mira: Wann hättest du es mir gesagt?', 'ole: Heute. Jeden Tag heute.', 'mira: Dreh mich mal. Andersrum.']);
  s('17:50', 'sabine klaus', ['klaus: Ich führe.', 'sabine: Ich weiß. Deswegen sind wir ja hier.']);
  s('17:56', 'oskar tarek', ['oskar: Die zweite Latte ist schief.', 'tarek: Ich weiß.', 'oskar: Meine erste war es auch. Die hängt seit 1974.', 'oskar: Da. Mein Zollstock. Dem fehlen vier Zentimeter.', 'tarek: Dann misst der ja falsch.', 'oskar: Deswegen hab ich angefangen zu denken.']);
  d('17:46', 'henk', 'Halbe Drehung, 17:46. Pünktlich.');
  d('17:54', 'ismail', 'Vierzig Gläser, und alle reden wieder miteinander. Das war nicht nur der Tee. Aber auch.');
  d('18:04', 'ayla', '„Hier wohnt der Eremit. Bitte leise klopfen.“ Nein. „Bitte gar nicht klopfen.“');
  s('18:17', 'viktor', ['(viktor) Bitte schön, Frau Elster. Mein Kugelschreiber. Diesmal freiwillig.', '(viktor) Mein Vater hatte auch so eine Schublade. Für Sachen, die schön waren und sonst nichts.']);
  d('18:10', 'kind3', 'Gerda, Uwe, Svea. Gerda ist Quarz. Svea ist wichtig.');
  s('18:32', 'elif ida', ['elif: Darf ich auch mal?', 'ida: Da spuckt man rein.', 'elif: Okay.', 'ida: Echt? Ich hab drei Wochen gebraucht für okay.']);
  s('18:34', 'paul', ['paul: Sie hat sich gedreht. Vom Bauch auf den Rücken.', '...', 'paul: Hat das keiner gesehen?', '(paul) Hanne muss sie auf die Liste setzen.']);
  s('18:39', 'kind4 runa', ['kind4: Entschuldigung. Da oben geht eine Schublade nicht zu.', 'runa: Welche denn?', 'kind4: Die am Schreibtisch. Da sind tausend Briefe drin.', 'runa: An wen?', 'kind4: Weiß nicht. Immer an dieselbe.']);
  s('18:38', 'tilde', ['tilde: Das ist für die Kleinen. Nicht für dich, Funke.', '(tilde) Na gut. Einen Löffel.']);
  s('18:44', 'yusuf leyla', ['yusuf: Bist du noch sauer?', 'leyla: Bis zum Refrain.']);
  s('19:17', 'bernd rosa', ['rosa: Mit Herbert geht aber nur Walzer.', 'bernd: Dann kommt er eben mit.', 'rosa: Du zählst laut.', 'bernd: Damit er es auch hört.', 'rosa: Dienstag, Bernd. Und nicht wieder schummeln.']);
  s('18:56', 'nele mette', ['nele: Ich hab Mira gesagt, dass es mir leidtut. Mit eigenen Worten.', 'mette: Und?', 'nele: Sie hat gesagt, es waren zu viele.']);
  s('17:37', 'ayla nele', ['nele: Der Käfer. Wie viele Beine hat der?', 'ayla: Sechs. Warum?', 'nele: Ich soll ihn stechen. Unterarm oder Schulter?', 'ayla: Unterarm. Aber lebensgroß.'], { weit: 7 });
  s('17:48', 'karl nagel', ['karl: Ich hab Sie noch gar nicht gefragt. Satzungsgemäß.', 'nagel: Wir tanzen schon, Karl.', 'karl: Dann ist das hiermit genehmigt.']);
  d('18:24', 'kind5', 'Die Krone ist aus Gold. Wer so viel klaut, ist mindestens Königin.');
  d('20:07', 'ayla', 'Eins neunundsechzig, ganz frisch geschnitzt. An dem Türrahmen war also noch Platz.');
  d('18:46', 'wilma', 'Drei Stunden am Stück. Und die Hände haben sich nicht beschwert. Kaum.');
  d('19:02', 'jonte', 'Montag um acht fang ich bei Ines an. Ich sag nichts. Ich sag nichts. Ich platze.');
  s('19:03', 'piet gerold', ['piet: So groß.', 'gerold: Nie im Leben.', 'piet: Frag Kiki.', 'gerold: Wenn es bei Kiki steht. Dann so groß.'], { weit: 6 });
  s('19:24', 'ayla kind3', ['ayla: Hörst du ihn?', 'kind3: Nein.', 'ayla: Ich auch nicht. Schön, oder?']);
  s('19:28', 'mira ole', ['mira: Und Kira?', 'ole: Liegt da drüben. Vier Meter tief.', 'mira: Und Elvira?', 'ole: Die gab es wirklich nie.', 'mira: Gut. Sing noch mal die Stelle mit dem Loch.']);
  s('19:36', 'jorin runa', ['jorin: Stell dich mal gerade hin.', 'runa: Ich bin 27.', 'jorin: Gerade.', '..', 'jorin: Eins einundsiebzig.', 'runa: Zwei davon sind Schuhe.', 'jorin: Dann eins neunundsechzig.', 'runa: Du kannst doch nicht in ein Naturdenkmal schnitzen.', 'jorin: Doch. Nur bei dir.']);
  s('19:40', 'lotte kiki juri', ['lotte: Wir haben beschlossen, dich aufzunehmen. Drittes Mitglied.', 'kiki: Was muss ich tun?', 'juri: Ausweise malen.', 'kiki: Und sonst?', 'lotte: Sagen, wenn du was siehst.', 'kiki: Und ihr?', 'lotte: Fragen.'], { weit: 6 });
  s('19:40', 'oskar gesa', ['oskar: Die Bühne ist gut.', 'gesa: Aber?', 'oskar: Kein Aber.', '(gesa) Vierzig Jahre hab ich auf ein Aber gewartet, das nicht kommt.']);
  s('19:46', 'pavel tilde', ['pavel: Einer hat gestern meinen Jungen heimgetragen.', 'tilde: Der Bäcker. Den Berg rauf, im Matsch.', 'pavel: Dann fährt der jetzt umsonst Bus.', 'tilde: Er hat ein Fahrrad.', 'pavel: Das fährt auch umsonst mit.'], { weit: 6 });
  s('19:44', 'ines', ['(ines) Blauer Stecker rein. Und der rote bleibt, wo er ist.']);
  d('19:50', 'elif', 'Das war ein Ton. Fast. Die Enten sind noch da.');
  s('20:04', 'leyla yusuf', ['leyla: Neunzig Brötchen, sechs Kuchen, null Euro.', 'yusuf: Und?', 'leyla: Und es geht auf. Ich hab dreimal gerechnet.', 'yusuf: Ist das schlimm?', 'leyla: Unheimlich ist das.']);
  s('20:00', 'ismail viktor', ['ismail: Sie ziehen schnell.', 'viktor: Ich hatte vier Jahre jemanden, der für mich gezogen hat.', 'ismail: Und jetzt?', 'viktor: Jetzt fehlt Ihnen ein Pferd.', 'ismail: Und Ihnen gleich die Dame. Schach.']);
  s('20:04', 'nagel kind1 kind2 kind3 kind4 kind5', ['nagel: Eins, zwei, drei, vier.', 'kind5: Ich steh hinter Ihnen.', 'nagel: Fünf. Hat noch jemand eine Frage?', 'kind2: Ja.', 'nagel: Außer Ayo.'], { weit: 6 });
  d('19:40', 'karl', 'Dreißig Umschläge im Monat hat Jorin bei mir gekauft. Zehn Jahre lang. Und nie eine Marke.');
  d('20:06', 'sabine', 'Eine Woche Wald, und jeden Tag war es schön. Ich sag es ihm nur nicht.');
  d('20:16', 'malin', 'Meine Tochter hat einen Klub, eine Akte und einen Hochsitz. Ich hab eine Schleuse.');
  s('20:32', 'henk', ['(henk) Letzte Kapsel 22:40. Fahren kann sie allein. Aber warten, das hat sie von mir.']);

  /* ================= Das Feuer ================= */
  s('22:09', 'viktor ayla', ['ayla: Sie haben heute einen Baum nicht gekauft.', 'viktor: Das steht in keinem Bericht.', 'ayla: Schreiben Sie es trotzdem rein.']);
  s('20:36', 'mira mette', ['mette: Seit vier Stunden. Ohne sich umzudrehen.', 'mira: Nicht wecken.', 'mette: Beruflich gesehen: auf keinen Fall.'], { weit: 6, takt: .85 });
  s('20:36', 'jorin viktor', ['jorin: Ich sollte Sie heute was fragen.', 'viktor: Ob sie mir fehlt.', 'jorin: Und?', 'viktor: Um vier hab ich kurz auf eine Zahl gewartet.', 'jorin: Und?', 'viktor: Kam keine. War trotzdem vier.'], { takt: .85 });
  s('20:53', 'runa jorin', ['runa: Ihr beiden. Wenn ihr das lest, redet ihr wieder.', 'runa: Ich tippe auf Kaffee.', '...', 'runa: Jorin, wenn du traurig bist, sagst du nichts. Runa denkt dann, du bist es nicht.', 'runa: Runa, wenn du traurig bist, gehst du. Er denkt dann, du bist froh.', 'runa: Mehr ist da nicht. Das ist der ganze Streit.', '....', 'runa: Die vierte Stufe wird nicht repariert. Jorins Stiefel liegen im Teich.', 'runa: Ich lieg unter der Alten. Da ist Schatten, und man hört, wer kommt.', 'runa: Esst was. Svea.', '....', 'runa: PS. Falls ihr meine Stimmgabel findet: Ich hab sie nicht verlegt.'], { takt: .9, starr: 1 });
  d('21:12', 'bernd', 'Ich seh ins Feuer. Man kann auch weghören. Das ist wie Wetter ablesen, nur andersrum.');
  s('21:23', 'hanne mira', ['hanne: Wie lange hab ich geschlafen?', 'mira: Vier Stunden.', 'hanne: Und die Liste?', 'mira: Die hat gut gebrannt.', '...', '(hanne) Ich such mal, wo die Angst sitzt. Nichts. Morgen vielleicht.']);
  d('21:24', 'theo', 'Du führst. Aber nicht so eng.');
  d('21:20', 'ida', 'Vierhundert haben es gesehen. Quatsch. Vierzig. Fühlt sich gleich an.');
  d('21:24', 'kiki', '21:02. Da steht diese Woche jeden Abend was. Heute steht da: nichts.');
  d('21:16', 'tarek', 'Dem fehlen wirklich vier Zentimeter. Ich hab es nachgemessen. Mit meinem.');
  s('21:34', 'piet kiki', ['piet: Schreibst du morgen wieder?', 'kiki: Klar.', 'piet: Schreib mal rein, dass ich nichts gefangen hab. Zur Abwechslung.'], { weit: 6 });
  s('21:44', 'klaus sabine', ['sabine: Und wie kommen wir jetzt heim?', 'klaus: So, wie wir gekommen sind.', 'sabine: Also gar nicht.', '..', 'sabine: Morgen früh hast du den Termin in Moorbach. Zehn Minuten in der Röhre.', 'klaus: Ich weiß. Und danach laufen wir. Egal, wohin.', 'sabine: Ich hab die Karte.']);
  s('22:08', 'ida wilma', ['ida: Ich trag dir das Akkordeon heim.', 'wilma: Und wenn du in Weimar bist?', 'ida: Dann sonntags.', 'wilma: Das ist eine gute Stunde mit dem Zug.', 'ida: Dann üb ich im Zug.'], {});
  s('21:52', 'gesa gerold', ['gerold: Die Buche sägen wir Dienstag. Bruno zieht, ich schnauz.', 'gesa: Das ist die beste Beschreibung von dir, die ich kenne.'], { weit: 5 });
  s('22:23', 'viktor ayla tilde', ['tilde: Nehmen Sie ein Glas mit.', 'viktor: Was kostet es?', 'tilde: Fragen Sie mich das nie wieder.', '(viktor) Das ist jetzt schon das zweite Ding heute ohne Preis.'], { weit: 6 });
  s('22:19', 'runa jorin', ['runa: Finn sagt, hier geht was nicht zu.', 'jorin: Das klemmt.', '...', 'runa: Die sind ja alle an mich.', 'jorin: 3.650.', 'runa: Zehn Jahre sind 3.652 Tage.', 'jorin: Zweimal Grippe.', '...', 'runa: Liebe Runa. Der Kaffee ist fertig.', 'jorin: Der ist von heute.', '...', 'runa: Ich hab Zeit.'], { takt: .85 });
  s('23:22', 'jorin runa', ['jorin: Bis Sonntag, hab ich gesagt.', 'runa: Heute ist Sonntag.', '..', 'jorin: Dann bleib halt.'], { takt: .85, starr: 1 });

  /* ================= Neue Zeiten ================= */
  // D. Wer malt hier? Unterschrieben: Malou, Quast, Regen
  d('6:06', 'quast', 'Das hab ich nicht gemalt.', 'Das ist besser.');
  s('8:26', 'malou quast', ['(malou) Er ist nass bis auf die Schrauben.', '..', '(malou) Und unter der Plane steht meins.', '...', 'malou: Du hast das falsche gerettet.', '..', 'quast: Nein.', '....'], { starr: 1 });
  s('9:22', 'malou quast', ['malou: Deins ist im Eimer. Und es ist das schönste, das hier je stand.', 'quast: Ich war das nicht.', 'malou: Das sagt man dann immer.']);
  d('10:42', 'malou', 'Das Blau ist überall hin. Nur in die weiße Stelle nicht. Da ist es außen rum.');
  d('13:40', 'malou', 'Da steht nachts jemand, hat er gesagt.', 'Ich häng es so, dass man es von der Bank am Haus aus sieht.');
  s('13:58', 'malou quast', ['malou: Unterschreib.', 'quast: Du zuerst.', 'malou: Malou. So. Und jetzt du.', '..', 'malou: Du hast zwei Namen hingeschrieben.', 'quast: Der andere ist der Regen.']);
  s('15:53', 'kind4 malou', ['kind4: Das ist verwischt.', 'malou: Ja.', 'kind4: Wer war das?', 'malou: Der Regen.', 'kind4: Kriegt der Ärger?', 'malou: Der kriegt eine Ausstellung.']);
  s('18:42', 'malou quast', ['malou: Links, rechts, links.', 'quast: Ich habe drei.', 'malou: Dann nimm halt alle.']);
  s('20:18', 'runa jorin quast', ['..', 'runa: Da hat einer eine Stelle vergessen.', 'jorin: Nein.', '..'], { starr: 1 });
  s('22:06', 'malou quast', ['quast: Das kann man nicht aufhängen.', 'malou: Drum guck ich ja hin.']);
  s('23:17', 'quast malou', ['quast: Jetzt stehen beide bei der Laterne.', '..', 'malou: Dann lass es weiß.'], { starr: 1 });

  // C. Die Schaukel, fast ohne Worte
  s('11:18', 'runa jorin', ['.....', 'runa: Höher.', '....', '(jorin) Sie ist schwerer als früher. Gott sei Dank.'], { starr: 1 });

  // E. Wie geht es dir?
  s('11:04', 'rosa nele flo', ['flo: Sie haben gesagt, ich soll Sonntag wieder fragen.', 'rosa: Zu spät. Ich hab sie schon an.', 'nele: Donnerstag hast du gesagt, du bist nicht kaputt.', 'rosa: Bin ich auch nicht. Zum Gehen brauch ich die nicht.']);
  s('17:54', 'viktor nele', ['nele: Und? Wie geht es Ihnen ohne Brille?', 'viktor: Weiß ich nicht. Es sagt mir ja keiner.', 'nele: Doch, der Arzt. Morgen früh.', 'viktor: Morgen früh habe ich einen Termin.', 'nele: Den mein ich.'], { takt: .8 });
  s('17:45', 'flo jorin', ['flo: Herr Brackel, darf ich fragen, wie Sie geschlafen haben?', 'jorin: Gar nicht.', 'flo: Und wie geht es Ihnen?', '..', 'jorin: Gut.', 'flo: Das passt nicht zusammen.', 'jorin: Doch.', 'linde: Das hat er jetzt selbst erzählt, Flo.']);
  d('18:12', 'flo', 'Ich trage es unter Sonstiges ein. Da steht inzwischen alles Wichtige.');
  s('19:35', 'rosa bernd', ['rosa: So. Herbert wartet hier.', 'bernd: Und was wird das jetzt?', 'rosa: Polka. Wozu hab ich denn die Hose an.', '(bernd) Einundachtzig. Und ich komm nicht hinterher.']);

  // F. Lass mich nicht gewinnen
  s('16:52', 'bernd rosa', ['bernd: Spielst du jetzt richtig?', 'hain: Seit dem ersten Zug.', '..', 'hain: Ihr Dorf hat noch zwei Häuser, Herr Krause.', 'bernd: Eins. Das da ist ein Schuppen.', 'hain: Den Schuppen hat der Wald.', '..', 'rosa: Bernd, du strahlst ja.', 'bernd: Ich hab verloren, Rosa. Haushoch.'], { takt: .9 });

  // G. Nebelland: Der Lichtwal kommt zu der, die nichts will
  s('14:14', 'ida rosa', ['ida: Vors Auge. So.', 'rosa: Und wo muss ich drücken?', 'ida: Nirgends.', 'rosa: Das kann ich gut.'], { takt: .8 });
  d('14:23', 'rosa', 'Na, du bist ja ein Großer.', 'Nein, bleib ruhig. Ich will nichts.');
  s('14:34', 'juri lotte ida rosa', ['juri: Wir sind gerannt wie blöd. Wo war der?', 'rosa: Hier.', 'ida: Was haben Sie denn gemacht?', 'rosa: Gesessen.'], { takt: .85 });

  // H. und I. Kleine Hobbys
  s('13:46', 'nagel kind2 kind3', ['kind2: Wie lange braucht die, bis sie so groß ist?', 'nagel: Vierhundert Jahre.', 'kind2: Und wer gießt die so lange?', 'nagel: Erst ihr.', 'kind3: Und dann?', 'nagel: Dann fragt ihr wen.']);
  s('14:25', 'theo mira', ['theo: Die klingen anders als am Donnerstag.', 'mira: Sie haben ja auch zu trinken gekriegt.', 'theo: Und die Eiche?', 'mira: Ruft immer noch rüber. Zur Buche.', '...', 'theo: Dann spiel ich ihr heute Abend was. Irgendwer muss ja antworten.'], { takt: .84 });
  d('21:50', 'theo', 'Alle gucken nach oben. Hier unten ist auch noch wer.');
  d('22:12', 'theo', 'Da. Das tiefe G.', 'Und jetzt kommt was zurück.');
  s('15:36', 'kind5 kiki', ['kind5: Die Elster hat was gesagt.', 'kiki: Warte. Das Gerät braucht einen Moment.', '...', 'kind5: Und?', 'kiki: Geliehen.', '(kiki) Die ganze Woche stand da: Meins.']);
  s('18:44', 'sabine klaus', ['sabine: Kein Balken. Kein Summen. Nichts.', 'klaus: Mitten in Lindmoor? Das Gerät ist kaputt.', 'sabine: Das Gras ist hier ganz kurz. Da steht oft einer.', 'klaus: Und?', 'sabine: Und lässt alles zu Hause.', '..', 'klaus: Dann zählt das nicht.', 'sabine: Doch. Nummer zwölf.'], { takt: .9 });
  s('17:55', 'kind1 kind2', ['kind2: Wie hoch geht die?', 'kind1: Bis zum Käfer.', 'kind2: Und wenn der rausguckt?', 'kind1: Dann sagst du guten Tag.']);

  // Wichtel und Kinder setzen Eicheln, neben der Eiche, wo man sie sieht
  [[34.9, 15.2, 1], [36.0, 15.4, 1], [37.2, 15.9, 1]].forEach((o, n) => Buch.zusatz('wichtel' + (n + 1), T, [[689.5 + n * .9, o, 'steht', { eilig: 1, text: 'wartet auf Kinder und Eicheln' }], ['13:20', null, 'pflanzt', { text: 'setzt eine Eichel der Alten, zusammen mit einem Kind' }]]));

  // Der Lichterschwarm, 21:48 bis 22:18, zwischen Brief und Schublade: Fuchs, Hecht mit Krone, Elster, Eiche
  for (const w of 'mira hanne piet kiki tarek yusuf leyla tilde gesa gerold wilma elif nele mette ismail henk malin pavel enno samira emil'.split(' ')) Buch.zusatz(w, T, [['21:48', null, 'hochschaut', {}]]);
  s('21:32', 'ines jonte', ['ines: Neunzig geladen?', 'jonte: Neunundachtzig. Und Nummer 41.', 'ines: Fliegt die immer noch falsch?', 'jonte: Jedes Mal.', 'ines: Dann ist sie die Elster.'], { takt: .9 });
  s('21:53', 'juri lotte', ['juri: Das ist Funke. In groß.', 'lotte: Zähl die Beine.', 'juri: Vier. Und eins ist der Schwanz.']);
  s('21:52', 'rosa bernd', ['rosa: Und wann knallt es?', 'bernd: Gar nicht.', 'rosa: Schön. Dann kann man dabei reden.', '...', 'bernd: Und worüber?', 'rosa: Nichts. Guck hoch.']);
  d('21:58', 'piet', 'Eine Krone. Steht ihm.');
  d('22:03', 'kiki', '22:03. Eine Elster aus lauter Lichtern. Klaut sich eins. Gut beobachtet.');

  /* ================= Welt 2042: Acker, Laube, Haltepunkt, Stille Zone ================= */
  s('6:52', 'enno', ['enno: Alles noch da? Eins, zwei, drei. Ihr seid ja trockener als ich.', '(enno) Um zwei war ich wach und um vier. Beide Male hab ich bis zwölf gezählt.']);
  d('8:34', 'enno', 'Sie sitzt noch auf dem Nest. Zerzaust wie nach einer Hochzeit. Dreizehn.');
  d('8:38', 'distel', 'Keiner fehlt. Zwei Reihen liegen flach. Die stellen wir wieder auf, eine nach der anderen.');
  s('9:32', 'piet enno', ['piet: Ist da noch Platz?', 'enno: Setz dich, Papa.', '....', 'piet: Zwölf hast du gestern reingebracht.', 'enno: Und ein Vogelnest nicht. Das hat es auch so geschafft.', '...', 'piet: Ich hab gestern gar nichts gefangen. Und du alle.', '....', '(enno) So weit weg vom Wasser war er seit Jahren nicht.']);
  d('9:44', 'emil', 'Sonntag. Da standen früher alle im Stau, weil alle ins Grüne wollten.');
  d('9:52', 'samira', 'Der erste Morgen ohne Netz, und ich hab nichts verpasst. Das kränkt ein bisschen.');
  s('13:30', 'henk', ['henk: Na, Sieben. Wie bist du durch den Sturm gekommen?', 'sieben: Gut. Und heute war ich vier Minuten zu früh.', 'henk: Fünf. Fünf Minuten zu früh, das ist pünktlich.', 'sieben: Ich übe noch, Henk.']);
  s('14:52', 'emil kind1', ['emil: Sonntags kamen früher die Sonntagsfahrer.', 'kind1: Was ist das?', 'emil: Leute, die nur sonntags Auto fuhren. Ganz langsam. Und hinter ihnen haben alle gehupt.', 'kind1: Warum sind die so langsam gefahren?', 'emil: Weil sie aus dem Fenster geschaut haben.', 'kind1: Und wo wollten die hin?', 'emil: Kaffee trinken. Und dann wieder heim.', '(kind1) So einer will ich werden.']);
  s('16:41', 'viktor samira', ['viktor: Kann man da auch eine Brille reinlegen?', 'samira: In den Kasten? Der ist für Ohrstücke. Aber der fragt nicht.', 'viktor: Ausgeschaltet hab ich sie heute Mittag. Ich will sie nur nicht in der Jacke haben.', 'samira: War Klinge so schlecht?', 'viktor: Klinge war sehr gut. Das war ja das Schlimme.', 'samira: Meine vierzig haben mich in den Urlaub geschickt, weil ich müde war.', 'viktor: Meine wusste, dass ich krank bin. Sie fand es nicht relevant.', '..', 'samira: Dann legen Sie sie rein. Den Deckel macht man selber zu.'], { takt: .84 });
  d('20:48', 'samira', 'Beide haben gerechnet, seine Brille und meine vierzig. Man müsste mal reinschreiben, wofür.');
  s('17:35', 'rosa emil', ['rosa: Am Freitag hab ich den Rollator eingeparkt. Heute will ich richtig fahren.', 'emil: Womit denn? Das letzte Auto steht in Jena im Museum.', 'rosa: Mit dem Rad von der Post. Jonte tanzt gerade, der braucht es nicht.', 'emil: Und wo sitzt da der Fahrlehrer?', 'rosa: Vorn in der Kiste.', '..', 'emil: Gut. Schulterblick. Und langsam anfahren, junge Frau.'], { takt: .8 });
  d('18:10', 'emil', 'Einundfünfzig Jahre Fahrschule. Und nie saß ich so weit vorn.');
  d('18:19', 'rosa', 'Einundachtzig, und keiner hält mich fest.');
  s('18:29', 'jonte rosa emil', ['jonte: Wo kommt ihr denn mit meinem Rad her?', 'rosa: Von der Eiche. Viermal links abgebogen.', 'emil: Und jedes Mal geblinkt.', 'jonte: Das hat gar keinen Blinker.', 'rosa: Ich hab es laut gesagt.', 'emil: Bestanden, junge Frau.']);
  s('17:46', 'enno samira', ['samira: Deine zwölf brauchen dich doch eigentlich gar nicht, Enno.', 'enno: Nein.', 'samira: Und was machst du dann den ganzen Tag da draußen?', 'enno: Danebenstehen.', 'samira: Und das reicht?', 'enno: Am Freitag hat es gereicht. Einmal.', '..', 'samira: Einmal in der Woche. Das ist eine Stelle.']);
  s('18:28', 'samira tarek', ['samira: Tarek, ich such jemanden für die Laube. Einen Tag die Woche.', 'tarek: Ich kann aber nichts mit Computern.', 'samira: Die können sich selber. Ich brauch einen, der merkt, wenn etwas nicht passt.', 'tarek: Ich hab hier einen Zollstock, dem fehlen vier Zentimeter.', 'samira: Und wem glaubst du jetzt, ihm oder dem Balken?', 'tarek: Keinem. Ich mess noch mal nach.', 'samira: Dienstag um neun.', '(tarek) Ich hab noch nie eine Stelle gekriegt, weil ich zweimal messe.'], { takt: .84 });
  s('18:08', 'gerold bernd', ['gerold: Im Oktober stimmen wir ab, ob so einer wie Hain im Rat mitreden darf. Ich stimm mit Nein.', 'bernd: Und wer hat heute die 214 Briefe rausgefischt?', 'gerold: Hain.', 'bernd: Und?', 'gerold: Das macht es ja so schwierig.', 'hain: Ich führe nur Protokoll.']);
  s('18:13', 'runa jorin', ['runa: Da oben steht ein Karton. Stimme Svea Brackel, 2031.', 'jorin: So was bauen die aus alten Aufnahmen. Dann redet sie mit einem.', 'runa: Und? Hat sie geredet?', 'jorin: Ich hab ihn nie aufgemacht.', '..', 'runa: Machen wir ihn auf?', 'jorin: Nein.', 'runa: Gut.'], { takt: .9 });
  d('19:20', 'enno', 'Er zeigt mit beiden Armen, wie groß der Fisch war. Mir hat er heute früh gezeigt, wie klein der Acker ist.');
  d('20:26', 'distel', 'Musik von drüben. Zwölf laden. Er hat gesagt, er kommt noch mal zählen. Er kommt immer noch mal zählen.');
  d('20:40', 'emil', 'Ein Dorf ohne ein einziges Auto. Und alle sind trotzdem irgendwo angekommen.');
  d('21:26', 'samira', 'Vierzig KIs, und keine fragt, wo ich bin. Morgen frag ich sie mal, wie der Urlaub war.');
  d('22:04', 'enno', 'Neunzig Lichter, und eins fliegt falsch. Das hätte ich auch so gemacht.');
  s('23:13', 'viktor ayla henk emil', ['sieben: Abfahrt war 22:40.', 'henk: Es ist zehn nach elf, Sieben.', 'sieben: Ich weiß. Ich hatte eine Verspätung eingetragen.', 'emil: Eingetragen. Früher hatte man die einfach.', 'viktor: Kommt danach noch eine?', 'sieben: Für Sie jederzeit.', 'ayla: Sie haben morgen früh einen Arzt.', 'viktor: Dann nehm ich diese.']);
}
