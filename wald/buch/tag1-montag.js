'use strict';
/* Montag, 4. August 2042: Die Fremde am Teich.
   Nebenbei: Oles Lied mit Loch, Tareks zu kurzer Pfosten, Jontes Gerücht macht die Runde, Hanne schläft, Bernd bekommt recht, Tilde verzählt sich.
   Neue Zeiten: ein Bild ohne Namen, ein Pflaster, das petzt, ein Haus Vorsprung, ein Wal, zwei Blechringer, elf Funklöcher.
   Welt 2042: ein Hirt ohne Schafe, eine Chefin ohne Leute, ein Fahrlehrer ohne Autos, ein Kasten für Geheimnisse. */
{
  const T = 0, P = (id, l) => Buch.plan(id, T, l), S = (z, w, l, o) => Buch.szene(T, z, w, l, o), D = (z, w, l) => Buch.szene(T, z, w, [].concat(l).map(s => `(${w}) ${s}`), { gehend: 1 });
  const UM = { direkt: 1, tempo: 9999, geh: { versteckt: 1 } };   // außerhalb des Bildes von einem Rand zum anderen

  /* ---------- Tagespläne ---------- */
  P('jorin', [
    ['5:00', 'bett', 'schlaeft'],
    ['5:36', 'klo', 'klo'],
    ['5:50', 'waschbecken', 'waescht', { text: 'wäscht sich das Gesicht, kalt' }],
    ['6:00', 'herd', 'kocht', { text: 'kocht Kaffee, wie immer eine Tasse zu viel' }],
    ['6:13', 'bank.1', 'trinkt', { traegt: 'mug', text: 'trinkt Kaffee und zählt die Bäume' }],
    ['6:47', 'herd', 'kocht', { text: 'holt sich den Rest aus der Kanne' }],
    ['7:02', 'bank.1', 'sucht', { traegt: 'mug', text: 'sucht sein Ohrstück auf der Bank' }],
    ['8:14', 'werkbank', 'sucht', { text: 'sucht das Ohrstück zwischen den Schrauben' }],
    ['8:36', 'saegebock', 'saegt', { traegt: 'saege' }],
    ['9:28', 'eiche.vor', 'steht', { dir: 1, text: 'stellt sich vor die Eiche' }],
    ['10:38', 'hackklotz', 'hackt', { traegt: 'axt', text: 'hackt Holz, lauter als nötig' }],
    ['11:54', 'herd', 'kocht', { text: 'brät Kartoffeln von gestern und hört Radio' }],
    ['12:34', 'tisch.1', 'isst', { traegt: 'teller' }],
    ['13:18', 'saegebock', 'saegt', { traegt: 'saege' }],
    ['14:34', 'bank.1', 'fernglas', { traegt: 'fernglas', text: 'beobachtet den Bestand. Vor allem das gelbe Zelt' }],
    ['16:02', 'stapel', 'stapelt', { traegt: 'log' }],
    ['17:22', 'waschbecken', 'waescht', { text: 'wäscht sich die Hände, länger als sonst' }],
    ['17:56', 'zelt.vor', 'steht', { text: 'steht vor dem Zelt und räuspert sich' }],
    ['19:09', 'zelt.gast', 'isst', { text: 'sitzt auf dem Boden und isst Linsensuppe' }],
    ['20:14', 'feuer.9', 'steht', { text: 'wärmt sich kurz die Hände' }],
    ['20:52', 'werkbank', 'sucht', { text: 'kramt den alten Kopfhörer von 2031 hervor' }],
    ['21:44', 'schreibtisch', 'schreibt', { text: 'schreibt einen Brief' }],
    ['22:36', 'eiche.grab', 'leuchtet', { traegt: 'laterne', text: 'steht mit der Laterne an der Eiche' }],
    ['23:22', 'bett', 'schlaeft', { traegt: 'laterne' }],
  ]);
  P('runa', [
    ['5:00', 'rand.hinten', 'wartet'],
    ['6:08', 'zelt.vor', 'schaut', { traegt: 'rucksack', text: 'stellt den Rucksack ab und sieht sich lange um' }],
    ['6:38', 'zelt.vor', 'zeltet', { dir: 0, versatz: [.3, -.2] }],
    ['7:01', 'ufer.6', 'sammelt', { traegt: 'topf', text: 'holt Wasser am Teich' }],
    ['7:11', 'kocher', 'kocht', { traegt: 'topf', text: 'kocht Tee und pfeift' }],
    ['8:26', 'zelt.hocker', 'schreibt', { text: 'schreibt Probenlisten' }],
    ['9:24', 'zelt.hocker', 'schaut', { text: 'schaut zur Eiche hinüber und tut, als schriebe sie' }],
    ['10:34', 'eiche.rechts', 'schaut', { text: 'legt die Hand an die Rinde' }],
    ['11:00', 'eiche.runde.5', 'bohrt', { traegt: 'spaten' }],
    ['12:02', 'kocher', 'isst', { traegt: 'dose', text: 'isst Brot mit Brot' }],
    ['12:46', 'zelt.hocker', 'notiert', { text: 'zählt Regenwürmer' }],
    ['14:52', 'zelt.vor', 'waesche', { text: 'hängt Socken an die Zeltleine' }],
    ['15:56', 'wassertonne', 'schaut', { text: 'sucht etwas an der alten Regentonne' }],
    ['16:50', 'kocher', 'kocht', { text: 'schneidet Möhren für die Suppe' }],
    ['20:06', 'zelt.hocker', 'spuelt', { text: 'spült zwei Teller. Zwei' }],
    ['21:08', 'steg.mitte', 'pfeift', { text: 'sitzt auf dem Steg und pfeift leise', pose: 'floor', dir: 0 }],
    ['22:08', 'zelt.innen', 'schlaeft'],
  ]);
  P('viktor', [
    ['5:00', 'rand.rechts', 'wartet'],
    ['8:26', 'halt.vor.1', 'schaut', { text: 'steigt aus der Waldbahn und sucht einen sauberen Weg' }],
    ['8:58', [41.2, 8.4, 3], 'klopft', { text: 'klopft an die alte Buche' }],
    ['9:26', 'eiche.runde.3', 'klopft', { text: 'klopft an die Eiche und horcht' }],
    ['10:24', 'tafel.2', 'sitzt', { text: 'trinkt Kaffee von gestern' }],
    ['11:07', 'eiche.runde.4', 'misst', { text: 'misst den Stammumfang' }],
    ['12:06', 'ufer.1', 'schaut', { text: 'sucht einen trockenen Weg am Ufer' }],
    ['13:00', 'tafel.5', 'fegt', { text: 'putzt Teich von den Lackschuhen' }],
    ['14:18', 'holz.gast.3', 'schaut', { text: 'riecht am Holzstapel' }],
    ['14:52', 'platz.10', 'tablet', { text: 'geht mit Klinge die Zahlen durch' }],
    ['15:42', 'eiche.runde.8', 'schaut', { text: 'steht vor der Eiche und sagt nichts' }],
    ['16:17', 'halt.vor.1', 'wartetbahn', { text: 'wartet auf die Waldbahn. Er wartet nicht gern' }],
    ['17:26', 'rand.rechts', 'wartet'],
  ]);
  P('mira', [
    ['5:00', 'rand.links', 'wartet'],
    ['6:44', 'eiche.links', 'sammelt', { traegt: 'korb', text: 'sammelt Waldmeister' }],
    ['7:36', 'ufer.5', 'sammelt', { traegt: 'korb', text: 'schneidet Minze am Ufer' }],
    ['8:28', 'zelt.vor', 'steht', { traegt: 'korb', text: 'zählt die Pfifferlinge unter dem Zelt' }],
    ['9:22', 'ufer.1', 'schaut', { traegt: 'korb', text: 'schaut Piet beim Warten zu' }],
    ['10:06', 'ufer.3', 'sammelt', { traegt: 'korb' }],
    ['11:22', 'feuer.6', 'sitzt', { traegt: 'korb', text: 'putzt Pilze und hört zu' }],
    ['12:12', 'tafel.2', 'isst', { traegt: 'korb', text: 'isst Brot mit Kräuterquark' }],
    ['13:18', 'tafel.2', 'sitzt', { text: 'bindet Kräuter zu Büscheln' }],
    ['14:16', 'garten.1', 'erntet', { traegt: 'korb' }],
    ['15:02', [23.6, 27.6, 2], 'steht', { traegt: 'korb', text: 'schaut Jorin beim Schauen zu' }],
    ['15:58', 'garten.3', 'giesst', { traegt: 'giesskanne' }],
    ['17:10', 'eiche.runde.8', 'sammelt', { traegt: 'korb' }],
    ['18:24', 'feuer.6', 'kocht', { traegt: 'korb', text: 'macht Pilzpfanne für alle' }],
    ['21:16', 'rand.links', 'wartet', { traegt: 'korb' }],
  ]);
  P('hanne', [
    ['5:00', 'rand.links', 'wartet'],
    ['7:46', 'anschlag', 'notiert', { versatz: [1, .7], traegt: 'klemmbrett', text: 'streitet leise mit der Dorfanzeige' }],
    ['8:39', 'platz.3', 'zeigt', { traegt: 'klemmbrett', text: 'zeigt, wo die Bühne hin soll' }],
    ['9:24', 'tafel.5', 'schreibt', { traegt: 'klemmbrett', text: 'schreibt eine Liste der Listen' }],
    ['11:20', 'platz.11', 'notiert', { traegt: 'klemmbrett' }],
    ['12:06', 'tafel.5', 'isst', { text: 'isst im Stehen, dann doch im Sitzen' }],
    ['13:04', 'haengematte', 'ruht', { text: 'legt sich hin. Nur fünf Minuten' }],
    ['13:36', null, 'schlaeft', { text: 'schläft mit dem Klemmbrett auf dem Bauch' }],
    ['16:18', 'anschlag', 'steht', { versatz: [1, .7], traegt: 'klemmbrett', text: 'holt eine Sitzung nach' }],
    ['17:20', 'tafel.1', 'schreibt', { traegt: 'klemmbrett' }],
    ['18:52', 'feuer.3', 'isst', { text: 'isst Pilzpfanne und hört mal nichts' }],
    ['20:58', 'rand.links', 'wartet', { traegt: 'klemmbrett' }],
  ]);
  P('bernd', [
    ['5:00', 'rand.links', 'wartet'],
    ['6:18', 'station', 'notiert', { traegt: 'klemmbrett', text: 'liest die Wetterstation ab, auf die Minute' }],
    ['7:24', 'anschlag', 'zeigt', { text: 'beschwert sich über ein Zehntel Grad' }],
    ['8:12', 'tafel.4', 'trinkt', { traegt: 'mug', text: 'trinkt Tee aus der Thermoskanne' }],
    ['9:06', 'eiche.links', 'steht', { text: 'besucht die Eiche. Nimmt die Mütze ab' }],
    ['9:43', 'licht.1', 'lichtbrett', { text: 'spielt „Dorf und Wald“ gegen Hain. Er nimmt immer das Dorf' }],
    ['10:47', 'tafel.4', 'schreibt', { text: 'füllt einen Antrag aus, mit Durchschlag' }],
    ['11:40', 'feuer.12', 'schaut', { text: 'schaut den Wolken beim Fehlen zu' }],
    ['12:14', 'tafel.4', 'isst'],
    ['13:12', 'station', 'schraubt', { traegt: 'hammer', text: 'justiert das Thermometer. Behauptet er' }],
    ['16:36', 'anschlag', 'steht', { text: 'wartet auf Bescheid' }],
    ['17:46', 'tafel.5', 'gruebelt', { text: 'weiß nicht, wohin mit dem gewonnenen Streit' }],
    ['18:56', 'feuer.1', 'isst'],
    ['21:16', 'rand.links', 'wartet'],
  ]);
  P('tilde', [
    ['5:00', 'rand.links', 'wartet'],
    ['7:42', 'bienen.1', 'imkert', { text: 'sagt den Bienen guten Morgen, jedem Stock einzeln' }],
    ['8:56', 'honigregal', 'stapelt', { traegt: 'honig', text: 'stellt zwölf Gläser ins Regal' }],
    ['9:34', 'bienen.2', 'imkert'],
    ['10:12', 'tafel.1', 'trinkt', { traegt: 'mug', text: 'macht Pause mit Tee und strengem Blick' }],
    ['10:58', 'honigregal', 'gruebelt', { text: 'zählt Gläser. Zählt noch mal' }],
    ['11:18', 'hochsitz.unten', 'steht', { versatz: [.6, 1.6], text: 'ruft zum Hochsitz hinauf' }],
    ['12:14', 'tafel.6', 'isst', { text: 'isst Honigbrot, streng bemessen' }],
    ['13:06', 'bienen.1', 'imkert'],
    ['14:44', [21.2, 17.4, 0], 'steht', { text: 'verhört Bernd' }],
    ['15:44', 'garten.1', 'erntet', { traegt: 'korb', text: 'pflückt Lavendel für die Bienen' }],
    ['17:12', 'honigregal', 'schreibt', { text: 'malt ein Schild: Ich sehe dich' }],
    ['18:22', 'feuer.4', 'sitzt', { text: 'zählt, wer alles da ist' }],
    ['21:04', 'rand.links', 'wartet'],
  ]);
  P('kiki', [
    ['5:00', 'rand.links', 'wartet'],
    ['5:46', 'hochsitz.oben', 'fernglas', { traegt: 'fernglas', text: 'sitzt still und sieht alles' }],
    ['7:34', null, 'notiert', { text: 'trägt den Morgen ins Notizbuch ein' }],
    ['7:48', null, 'tablet', { text: 'probiert einen Vogelübersetzer aus' }],
    ['8:10', null, 'notiert'],
    ['9:00', null, 'fernglas'],
    ['11:20', null, 'steht', { text: 'lehnt sich über das Geländer' }],
    ['12:22', 'hochsitz.unten', 'isst', { text: 'isst ein Käsebrot im Stehen' }],
    ['13:26', 'hochsitz.unten', 'schaut', { versatz: [1.7, -.1], dir: 1, text: 'vertritt sich die Beine' }],
    ['14:38', 'hochsitz.oben', 'fernglas'],
    ['16:10', null, 'notiert', { text: 'zeichnet eine Elster von der Seite' }],
    ['17:10', null, 'fernglas'],
    ['18:00', 'anschlag', 'steht', { traegt: 'buch', text: 'will eine Beobachtung melden' }],
    ['19:06', 'rand.links', 'wartet', { traegt: 'buch' }],
  ]);
  P('piet', [
    ['5:00', 'rand.links', 'wartet'],
    ['5:30', 'steg.ende', 'angelt', { traegt: 'angel', text: 'angelt. Oder sitzt da mit einer Angel' }],
    ['9:14', null, 'angelt', { fang: 'stiefel', text: 'zieht etwas Schweres aus dem Teich' }],
    ['10:10', null, 'angelt'],
    ['11:44', 'ufer.6', 'isst', { text: 'isst ein Fischbrötchen aus dem Kessel. Seinen Fischen sagt er das nicht' }],
    ['13:00', 'ufer.3', 'schlaeft', { pose: 'floor', text: 'schläft unter dem Hut' }],
    ['14:06', 'acker.rand.1', 'steht', { text: 'besucht seinen Sohn bei der Arbeit. Falls es eine ist' }],
    ['14:47', 'steg.ende', 'angelt', { traegt: 'angel' }],
    ['17:20', 'ufer.2', 'schaut', { text: 'stellt den Stiefel zum Trocknen in die Sonne' }],
    ['18:46', 'feuer.8', 'sitzt', { text: 'sitzt am Feuer, neben ihm ein Stiefel' }],
    ['21:18', 'rand.links', 'wartet', { traegt: 'angel' }],
  ]);
  P('ole', [
    ['5:00', 'rand.links', 'wartet'],
    ['9:54', 'feuer.2', 'gitarre', { traegt: 'gitarre', text: 'stimmt die Gitarre, sehr gründlich' }],
    ['10:52', null, 'gitarre', { text: 'spielt immer dieselben vier Takte' }],
    ['12:16', 'tafel.3', 'schreibt', { text: 'schreibt ein Wort auf und streicht es durch' }],
    ['13:14', 'feuer.7', 'gitarre', { traegt: 'gitarre' }],
    ['14:58', 'steg.mitte', 'steht', { traegt: 'gitarre', text: 'will nur mal was fragen' }],
    ['15:56', 'platz.12', 'schreibt', { text: 'sammelt Wörter auf ira' }],
    ['17:00', 'feuer.2', 'gitarre', { traegt: 'gitarre', text: 'probt den Refrain ohne Refrain' }],
    ['18:40', null, 'isst'],
    ['19:52', null, 'gitarre', { text: 'spielt ein Lied mit einem Loch drin' }],
    ['21:28', 'rand.links', 'wartet', { traegt: 'gitarre' }],
  ]);
  P('jonte', [
    ['5:00', 'rand.links', 'wartet'],
    ['8:38', 'brotrad', 'verteilt', { eilig: 1, traegt: 'koffer', text: 'bringt Post und Neuigkeiten' }],
    ['9:46', 'platz.8', 'verteilt', { traegt: 'koffer', text: 'liefert Schrauben an die Baustelle' }],
    ['10:39', 'laube.gast.2', 'verteilt', { eilig: 1, traegt: 'koffer', text: 'liefert ein Paket an eine Firma mit einem Menschen' }],
    ['11:34', 'brotrad', 'schraubt', { text: 'schraubt an einer Fahrradnabe, die zu keinem Rad gehört' }],
    ['12:20', 'tafel.1', 'isst'],
    ['13:06', 'brotrad', 'schraubt', { versatz: [0, .5], text: 'baut etwas mit Flügeln und deckt es zu' }],
    ['15:36', 'ufer.4', 'sucht', { eilig: 1, text: 'sucht Hanne' }],
    ['16:19', 'ring.1', 'steuert', { eilig: 1, text: 'lässt einen Blechringer namens Knirps antreten' }],
    ['17:14', 'tafel.6', 'handy', { text: 'schreibt allen, was er gehört hat' }],
    ['18:34', 'feuer.11', 'isst'],
    ['20:04', 'zelt.vor', 'steht', { text: 'macht einen Diener' }],
    ['21:02', 'rand.links', 'wartet', { eilig: 1 }],
  ]);
  P('yusuf', [
    ['5:00', 'rand.links', 'wartet'],
    ['7:09', [23.6, 27.6, 2], 'verteilt', { traegt: 'brot', text: 'bringt Walnussbrot und wartet auf ein Urteil' }],
    ['8:10', 'tafel.6', 'trinkt', { traegt: 'mug', text: 'frühstückt sein eigenes Brot' }],
    ['8:52', [24.8, 31.6, 2], 'redet', { text: 'hält Jonte das Rad' }],
    ['9:40', 'rand.links', 'wartet', { eilig: 1 }],
    ['16:14', 'tafel.4', 'schreibt', { traegt: 'korb', text: 'rechnet Kuchen gegen Dachziegel' }],
    ['17:34', 'garten.2', 'erntet', { text: 'holt Rosmarin für das Stockbrot' }],
    ['18:36', 'feuer.5', 'isst', { traegt: 'korb', text: 'hält Stockbrot über das Feuer' }],
    ['21:10', 'rand.links', 'wartet', { traegt: 'korb' }],
  ]);
  P('lotte', [
    ['5:00', 'rand.links', 'wartet'],
    ['7:48', 'still.eingang', 'schaut', { text: 'prüft, ob hier wirklich keiner mithört' }],
    ['8:52', 'tafel.3', 'schreibt', { text: 'eröffnet die Sitzung des Detektivklubs' }],
    ['10:28', [19.6, 15.0, 2], 'versteckt', { text: 'hockt völlig unauffällig am Honigregal' }],
    ['10:50', 'bau.busch', 'kniet', { traegt: 'honig', eilig: 1, text: 'hat hier nichts zu suchen und flüstert' }],
    ['12:00', 'hochsitz.unten', 'steht', { versatz: [1.2, .3], text: 'verhandelt mit einer Zeugin' }],
    ['12:52', 'acker.rand.1', 'steht', { text: 'befragt einen Hirten ohne Schafe' }],
    ['13:52', 'zelt.vor', 'steht', { text: 'führt ein Verhör' }],
    ['14:52', 'platz.1', 'steht', { text: 'verhört eine Brille' }],
    ['16:02', 'platz.10', 'steht', { text: 'wertet Zeugenaussagen aus' }],
    ['16:50', 'tafel.3', 'malt', { text: 'malt ein Fahndungsplakat' }],
    ['17:38', 'anschlag', 'haengt', { traegt: 'karte', text: 'hängt das Fahndungsplakat auf' }],
    ['18:26', 'feuer.10', 'isst'],
    ['19:26', 'feuer.12', 'schaut', { text: 'observiert das Zelt durch eine Lupe aus Pappe' }],
    ['20:52', 'rand.links', 'wartet'],
  ]);
  P('juri', [
    ['5:00', 'rand.links', 'wartet'],
    ['7:49', 'still.eingang', 'schreibt', { versatz: [-1, .5], text: 'schreibt ein Geheimnis auf einen Zettel' }],
    ['8:53', 'tafel.6', 'sitzt', { text: 'ist die andere Hälfte des Detektivklubs' }],
    ['10:29', [20.2, 15.8, 3], 'schaut', { text: 'steht Schmiere und pfeift falsch' }],
    ['10:51', 'bau.busch2', 'kniet', { traegt: 'honig', eilig: 1, text: 'krümelt sehr leise' }],
    ['12:01', 'hochsitz.unten', 'steht', { versatz: [1.9, 1.1], text: 'schaut auf seine Schuhe, das ist unverdächtig' }],
    ['12:53', 'acker.rand.1', 'isst', { versatz: [-.2, 1.1], text: 'isst zwei Pausenbrote und schaut Robotern beim Jäten zu' }],
    ['13:53', 'zelt.gast', 'schreibt', { text: 'schreibt das Protokoll, Wort für Wort' }],
    ['14:53', 'platz.1', 'schaut', { versatz: [-.9, .6], text: 'schaut in fremde Brillen' }],
    ['16:03', 'platz.10', 'steht', { versatz: [-.3, 1.1], text: 'liest das Protokoll laut vor' }],
    ['16:51', 'tafel.2', 'malt', { text: 'malt ein Ohr aus dem Gedächtnis' }],
    ['17:39', 'anschlag', 'schaut', { versatz: [1, -.4], text: 'hält die Reißzwecken' }],
    ['18:27', 'feuer.9', 'isst', { versatz: [-.6, .4], text: 'isst zum dritten Mal Abendbrot' }],
    ['19:27', 'feuer.12', 'schaut', { versatz: [-.9, .3], text: 'observiert mit' }],
    ['20:53', 'rand.links', 'wartet'],
  ]);
  P('gesa', [
    ['5:00', 'rand.links', 'wartet'],
    ['7:30', 'platz.2', 'misst', { traegt: 'zollstock', text: 'steckt die Ecken der Bühne ab' }],
    ['8:18', 'platz.4', 'zeigt', { text: 'erklärt, was ein rechter Winkel ist' }],
    ['9:26', 'platz.9', 'haemmert', { traegt: 'hammer', text: 'setzt den ersten Eckpfosten' }],
    ['11:02', 'platz.4', 'schraubt', { text: 'verschraubt den zweiten Eckpfosten' }],
    ['12:03', 'platz.6', 'isst', { traegt: 'dose', dir: 1, pose: 'sit', text: 'macht Mittag auf einem auffallend kurzen Balken' }],
    ['13:16', 'platz.4', 'haemmert', { traegt: 'hammer', text: 'setzt den dritten Eckpfosten' }],
    ['15:20', 'platz.6', 'ruht', { dir: 1, pose: 'sit', text: 'sitzt auf dem kurzen Balken und wartet' }],
    ['16:22', 'rand.links', 'wartet', { traegt: 'hammer' }],
  ]);
  P('tarek', [
    ['5:00', 'rand.links', 'wartet'],
    ['7:31', 'platz.3', 'misst', { traegt: 'zollstock', text: 'misst zweimal' }],
    ['8:18', 'platz.5', 'hoertzu', { traegt: 'zollstock' }],
    ['9:26', 'platz.12', 'saegt', { traegt: 'saege', text: 'sägt den vierten Eckpfosten' }],
    ['10:26', null, 'gruebelt', { text: 'misst zum dritten Mal. Es wird nicht länger' }],
    ['10:58', 'platz.8', 'fegt', { text: 'fegt sehr gründlich um einen Balken herum' }],
    ['12:03', 'platz.7', 'isst', { versatz: [1, -.4], dir: 2, traegt: 'dose' }],
    ['12:35', 'spielfeld.1', 'nebelspiel', { eilig: 1, text: 'jagt etwas, das man nur durch Linsen sieht' }],
    ['13:21', 'holz.gast.1', 'steht', { text: 'fragt rein theoretisch' }],
    ['14:26', 'platz.3', 'haemmert', { traegt: 'log', text: 'setzt den vierten Eckpfosten. Den neuen' }],
    ['15:21', 'platz.7', 'steht', { versatz: [1, -.4], dir: 2, text: 'will etwas sagen' }],
    ['16:05', 'ring.4', 'steuert', { traegt: 'brett', text: 'lässt einen Blechringer namens Rumpel antreten' }],
    ['17:16', 'rand.links', 'wartet', { traegt: 'brett' }],
  ]);
  P('klaus', [
    ['5:00', 'rand.vorn', 'wartet'],
    ['10:16', 'laube.gast.1', 'liest', { traegt: 'karte', text: 'fragt nach Netz und hofft auf Nein' }],
    ['10:55', 'platz.9', 'liest', { traegt: 'karte', text: 'hält die Karte falsch herum' }],
    ['12:20', 'tuer.innen', 'steht', { text: 'fragt höflich nach dem Örtchen' }],
    ['12:58', 'klo', 'klo'],
    ['13:20', 'hochsitz.unten', 'liest', { versatz: [.9, 2.2], traegt: 'karte', text: 'sucht einen Gasthof, wo ein Hochsitz steht' }],
    ['14:28', 'rand.hinten', 'wartet', { traegt: 'karte' }],
    ['14:49', 'rand.links', 'wartet', UM],
    ['14:50', [26.4, 33.2, 2], 'liest', { traegt: 'karte', text: 'erkennt die Gegend nicht wieder' }],
    ['15:33', null, 'funkloch', { text: 'hält ein Gerät hoch und hofft, dass nichts passiert' }],
    ['16:08', 'ufer.6', 'foto', { traegt: 'karte', text: 'fotografiert den Teich zum zweiten Mal' }],
    ['16:54', 'rand.rechts', 'wartet', { traegt: 'karte' }],
    ['17:40', 'rand.vorn', 'wartet', UM],
    ['18:20', 'feuer.7', 'isst', { traegt: 'karte', text: 'isst Stockbrot und ist sich sicher' }],
    ['20:53', 'halt.vor.1', 'wartetbahn', { traegt: 'karte', text: 'kommt an einem völlig neuen Haltepunkt an' }],
    ['21:57', 'rand.rechts', 'wartet', { traegt: 'karte' }],
  ]);
  P('sabine', [
    ['5:00', 'rand.vorn', 'wartet'],
    ['10:16', null, 'steht', { folgt: 'klaus', abstand: 1, dx: .9, dy: .4, text: 'geht einen Schritt hinter der Karte' }],
    ['12:22', 'bank.2', 'ruht', { text: 'genießt eine Bank' }],
    ['13:24', null, 'schaut', { folgt: 'klaus', abstand: 1.2, dx: 1.2, dy: -.5, text: 'schaut dahin, wo der Weg wäre' }],
    ['17:41', 'rand.vorn', 'wartet', UM],
    ['18:21', 'feuer.10', 'isst', { versatz: [.9, 0], pose: 'floor', text: 'zieht die Wanderschuhe aus und bleibt' }],
    ['20:54', 'halt.vor.2', 'wartetbahn', { text: 'kennt den Haltepunkt und sagt es ihm' }],
    ['21:58', 'rand.rechts', 'wartet'],
  ]);

  /* Neue Zeiten: Atelier, Pflege, Nebelland */
  P('malou', [
    ['5:00', 'rand.links', 'wartet'],
    ['8:46', 'atelier.malou', 'schaut', { traegt: 'koffer', text: 'sucht das Licht von gestern' }],
    ['9:38', 'atelier.hocker', 'trinkt', { traegt: 'mug', text: 'trinkt Kaffee und lässt malen' }],
    ['10:21', 'atelier.malou', 'gruebelt', { text: 'sucht einen Fehler in einem Bild. Findet keinen' }],
    ['12:00', [29.3, 24.5, 2], 'isst', { text: 'isst im Stehen, damit es keine Pause ist' }],
    ['13:12', 'atelier.hocker', 'sitzt', { text: 'schaut auf eine leere Stelle unten rechts' }],
    ['14:40', 'atelier.malou', 'steht', { text: 'steht vor der Leinwand, die Hände in den Taschen' }],
    ['16:30', null, 'haengt', { item: 0, text: 'hängt ein Bild auf, auf dem kein Name steht' }],
    ['18:00', 'rand.links', 'wartet'],
  ]);
  P('quast', [
    ['5:00', 'rand.links', 'wartet'],
    ['8:47', 'atelier.quast', 'wartet', { text: 'wartet, bis alle Farben an ihrem Platz sind' }],
    ['9:40', null, 'malt', { text: 'malt die Lichtung. Man kann ihm dabei nicht folgen, so schnell geht es' }],
    ['10:20', null, 'betrachtet', { text: 'betrachtet sein Bild. Es stimmt' }],
    ['12:10', null, 'wartet', { text: 'bewacht ein Bild ohne Namen' }],
    ['14:46', null, 'betrachtet', { text: 'weiß nicht, was er als Nächstes malen soll' }],
    ['18:04', null, 'deckt', { text: 'zieht sich eine Plane über' }],
    ['18:40', null, 'schlaeft', { text: 'schläft unter seiner Plane' }],
  ]);
  P('nele', [
    ['5:00', 'rand.links', 'wartet'],
    ['10:28', [24.2, 25.7, 0], 'steht', { text: 'macht ihre Runde und fragt nicht nur nach dem Blutdruck' }],
    ['11:38', [24.1, 24.8, 0], 'isst', { text: 'isst im Stehen und hat dabei alle im Blick' }],
    ['13:44', [56.6, 22.0, 2], 'steht', { text: 'schaut nach einer Patientin, die keine ist' }],
    ['14:43', 'atelier.gast.4', 'schaut', { text: 'schaut sich ein Bild an und dann die Malerin' }],
    ['15:24', 'rand.links', 'wartet'],
  ]);
  const mitNele = { folgt: 'nele', abstand: 1.3, dx: -.2, dy: .95 };
  P('flo', [
    ['5:00', 'rand.links', 'wartet'],
    ['10:28', null, 'fragt', { ...mitNele, text: 'fragt, ob es messen darf' }],
    ['11:44', null, 'wartet', { ...mitNele, text: 'wartet, bis Nele aufgegessen hat' }],
    ['13:10', null, 'fragt', { ...mitNele, text: 'fragt einen Herrn nach seinen Füßen' }],
    ['13:44', null, 'misst', { ...mitNele, text: 'misst im Vorbeirollen die Luft' }],
    ['16:20', 'rand.links', 'wartet', UM],
  ]);
  P('ida', [
    ['5:00', 'rand.links', 'wartet'],
    ['12:01', 'spielfeld.2', 'nebelspiel', { traegt: 'trompete', text: 'spielt Nebelland. Da ist etwas im Gras' }],
    ['13:24', 'feuer.6', 'handy', { traegt: 'trompete', text: 'liest zum elften Mal dieselbe Seite aus Weimar' }],
    ['14:46', 'rand.links', 'wartet', { traegt: 'trompete' }],
  ]);

  /* Welt 2042: Acker, Laube, Haltepunkt */
  P('enno', [
    ['5:00', 'rand.links', 'wartet'],
    ['5:16', 'acker.wagen', 'sitzt', { traegt: 'hirtenstab', text: 'sagt zwölf Robotern guten Morgen' }],
    ['7:08', 'acker.reihe.2', 'huetet', { traegt: 'hirtenstab' }],
    ['9:36', 'acker.tank', 'schaut', { traegt: 'hirtenstab', text: 'prüft einen Tank, der sich selber prüft' }],
    ['10:24', 'acker.rand.2', 'huetet', { traegt: 'hirtenstab', text: 'steht auf einem Bein und passt auf' }],
    ['11:46', 'acker.wagen', 'isst', { traegt: 'hirtenstab', text: 'isst Kichererbsen aus eigener Aufsicht' }],
    ['12:18', null, 'schlaeft', { text: 'macht Mittagsschlaf. Die Herde fährt leiser' }],
    ['13:02', 'acker.rand.1', 'huetet', { versatz: [-1.4, -.4], traegt: 'hirtenstab', text: 'zeigt, was ein Feldhirt macht. Viel fällt ihm nicht ein' }],
    ['14:52', 'acker.reihe.4', 'huetet', { traegt: 'hirtenstab' }],
    ['16:20', 'acker.feige', 'erntet', { text: 'pflückt vier Feigen von Hand' }],
    ['17:02', 'acker.wagen', 'gruebelt', { text: 'sitzt auf der Stufe und denkt über eine Kinderfrage nach' }],
    ['18:30', 'rand.links', 'wartet', { traegt: 'hirtenstab' }],
  ]);
  P('samira', [
    ['5:00', 'rand.links', 'wartet'],
    ['8:30', 'laube.tisch.1', 'arbeitet', { text: 'sagt zu etwas Ja und zum Nächsten auch' }],
    ['12:16', 'still.1', 'sitzt', { text: 'sitzt da ohne Ohrstück und weiß nicht, wohin mit den Händen' }],
    ['13:09', 'laube.regal', 'schaut', { text: 'schaut alte Geräte an, die keiner mehr etwas fragt' }],
    ['13:40', 'laube.tisch.1', 'arbeitet', { text: 'entscheidet, wie ein Gurren für Dackel klingt' }],
    ['16:32', 'rand.links', 'wartet'],
  ]);
  P('emil', [
    ['5:00', 'rand.rechts', 'wartet'],
    ['9:40', 'halt.bank.2', 'wartetbahn', { text: 'sitzt im Schatten und wartet auf niemand Bestimmten' }],
    ['11:16', 'feuer.1', 'isst', { text: 'isst ein Ei und schaut, wer so vorbeikommt' }],
    ['13:00', null, 'ruht', { text: 'sitzt da und hat Zeit für jeden' }],
    ['14:47', 'halt.bank.2', 'wartetbahn', { text: 'schaut leeren Kapseln nach' }],
    ['17:27', 'rand.rechts', 'wartet'],
  ]);

  /* ---------- Früh am Morgen ---------- */
  D('5:44', 'jorin', 'Die vierte Stufe knarrt. Soll sie.');
  D('6:20', 'piet', 'Morgens ist der Teich am ehrlichsten. Er sagt gleich, dass nichts beißt.');
  S('6:24', 'jorin linde', [
    'linde: Guten Morgen. Siebzehn Grad, kein Wind, ein Reh am Waldrand.',
    'jorin: Seh ich.',
    'linde: Und vier Stunden Schlaf. Das siehst du nicht.',
    'jorin: Hat dich einer gefragt?',
    'linde: Nein. Ich vergesse es wieder.',
  ]);
  D('6:33', 'runa', 'Alles kleiner, als ich dachte. Oder ich bin größer.');
  D('6:42', 'enno', ['Morgen, Distel. Morgen, Klette. Quecke. Melde.', 'Zwölf. Alle wach. Und alle schon bei der Arbeit, außer mir.']);
  D('6:45', 'runa', 'Hering, Schnur, Hering. Gestern hab ich noch ein Labor geleitet.');
  D('6:52', 'kiki', ['6:50 Uhr. Elster, von Jorins Bank zur Eiche. Beute klein, silbern.', 'Das gibt einen eigenen Eintrag.']);
  D('7:00', 'bernd', ['Siebzehn Komma vier.', 'Und da drüben geht eine Wasser holen.', 'Siebzehn Komma vier. Konzentrier dich, Bernd.']);
  D('7:12', 'mira', 'Ein Zelt. Mitten auf meinen Pfifferlingen. Na warte.');
  D('7:16', 'jorin', ['Mein Ohrstück hat hier gelegen. Hier, auf der Bank.', 'Und da drüben steht auf einmal ein Zelt.']);
  D('7:28', 'distel', 'Reihe vier ist gejätet. Enno steht wieder da. Gut. Dann weiß ich, wo vorn ist.');
  S('7:36', 'jorin yusuf', [
    'yusuf: Walnuss. Neues Rezept, von Hand, mit Siegel. Sei ehrlich.',
    'jorin: Kann man essen.',
    'yusuf: So viel Lob, und das vor acht.',
    'jorin: Mein Ohrstück ist weg. Hast du hier eins liegen sehen?',
    'yusuf: Nein. Aber am Teich zeltet eine mit blauen Haaren.',
    'jorin: Die seh ich selber.',
  ]);
  S('7:40', 'runa linde', [
    'linde: Guten Morgen. Nicht erschrecken, ich spreche aus der Gießdrohne.',
    'runa: Morgen. Ich bin Rike. Ich bleib nur bis Sonntag.',
    'linde: Du pfeifst immer noch, bevor du schwindelst. Hallo, Runa.',
    'runa: Bitte sag meinem Vater nicht, dass ich es bin.',
    'linde: Ich lüge nicht für dich.',
    'runa: Musst du nicht. Du sollst nur nichts sagen.',
    'linde: Das kann ich. Das habe ich bei ihm gelernt.',
  ]);
  D('7:40', 'piet', ['Der Kaiser war hier. Man sieht es am Wasser.', 'Er macht so eine Beule.']);
  S('7:42', 'bernd hain', [
    'bernd: Du hast siebzehn Komma drei ausgehängt. Es sind siebzehn Komma vier.',
    'hain: Gemessen um 7:00 Uhr.',
    'bernd: Ich auch. Mit Bleistift.',
    'hain: Sie waren um 6:57 Uhr an der Station, Herr Krause.',
    'bernd: Ich stelle einen Antrag.',
    'hain: Das ist dann Nummer 212.',
  ]);
  D('7:52', 'kiki', ['Mein neuer Vogelübersetzer. Die Amsel sagt: Guten Morgen. Der Zaunkönig sagt: Achtung, Riese.', 'Und die Elster sagt: Meins.']);
  S('8:08', 'hanne hain', [
    'hain: Guten Morgen, Frau Lüders. Haben Sie geschlafen?',
    'hanne: Nein. War schon mal jemand in der neuen Stillen Zone?',
    'hain: Das weiß ich nicht. Sie haben mir dort die Ohren verboten.',
    'hanne: Stimmt. Was steht heute an?',
    'hain: Bühne, Dach, der Käufer für die Eiche. Um 14:00 Uhr Sitzung.',
    'hanne: Streich eins davon. Irgendeins.',
  ]);
  S('8:18', 'lotte juri', [
    'lotte: „Hier hört keiner mit.“ Also auch keine Mütter.',
    'juri: Und was macht man hier?',
    'lotte: Geheimnisse sagen. Du zuerst.',
    'juri: Ich hab nur das eine. Und das kennst du.',
    'lotte: Dann schreib es auf und steck es in den Kasten. Da ist es sicher.',
    'juri: Der Kasten ist für Ohrstücke.',
    'lotte: Eben. Die können nicht lesen.',
  ]);
  D('8:16', 'kiki', '8:10 Uhr. Jorin sucht drinnen. Es ist aber draußen. Und oben.');
  D('8:22', 'jorin', 'Drei Zangen, ein Milchzahn, siebzehn Schrauben. Kein Ohrstück.');
  D('8:24', 'yusuf', '„Kann man essen.“ Das schreib ich an den Laden.');
  S('8:24', 'gesa tarek', [
    'tarek: Die Tragejacke hebt ja ganz von allein.',
    'gesa: Heben, ja. Denken nicht.',
    'tarek: Kann sie messen?',
    'gesa: Frag sie.',
    '(tarek) Sagt nichts. Wie Gesa.',
  ]);
  D('8:26', 'runa', 'Anderthalb Stunden. So lange hat mein Geheimnis gehalten.');
  D('8:28', 'bernd', 'Zweihundertzwölf Anträge. Zweihundertelf davon abgelehnt. Ich bin nah dran.');
  D('8:30', 'piet', 'Eine zeltet, einer sägt, eine zählt Pilze. Und ich soll hier leise sein.');
  S('8:31', 'viktor klinge sieben', [
    'sieben: Haltepunkt Lindmoorer Forst. Was führt Sie zu uns?',
    'viktor: Ein Baum.',
    'klinge: Das Ziel der Reise ist vertraulich.',
    'sieben: Dann ist es die alte Eiche. Zu der wollen alle.',
    'viktor: Und was machen die da?',
    'sieben: Schauen. Manche nehmen den Hut ab.',
    '(viktor) Ich habe gar keinen Hut dabei.',
  ]);

  /* ---------- Vormittag ---------- */
  D('8:33', 'runa', 'Drei Pflanzroboter, so groß wie meine Hand. Zwei gehen zur Eiche, einer biegt falsch ab. Der war ich auch mal.');
  S('8:46', 'mira runa', [
    'mira: Du zeltest auf meinen Pfifferlingen.',
    'runa: Oh. Auf allen?',
    'mira: Auf den guten.',
    'runa: Ich könnte den Boden anheben, und du greifst drunter.',
    'mira: Bist du von hier?',
    'runa: Von nebenan. Grob.',
    '(mira) Grob nebenan. Und findet den einzigen trockenen Fleck am Teich.',
  ]);
  S('8:52', 'hanne gesa tarek', [
    'hanne: Kann die Bühne Samstag schon stehen? Dann schlaf ich einmal ruhig.',
    'gesa: Sonntag wird getanzt, Sonntag steht sie.',
    'hanne: Samstag wäre mir lieber.',
    'gesa: Mir wäre ein Lehrling lieber, der misst.',
    'tarek: Ich messe zweimal.',
    'gesa: Ja. Zweimal was anderes.',
  ]);
  S('8:55', 'jorin linde', [
    'linde: Erschrick nicht. Ich bin es, Linde. Ich habe mir Moos geliehen.',
    'jorin: Du bist eine Gießkanne.',
    'linde: Vorübergehend. Dein Ohrstück ist seit 6:58 Uhr aus.',
    'jorin: Und davor?',
    'linde: Davor hat es gerauscht. Wind war aber keiner.',
    'jorin: Dann hat es wer getragen.',
    '(jorin) Und um die Zeit war hier nur eine unterwegs.',
  ]);
  S('9:06', 'jonte yusuf', [
    'jonte: Am Teich zeltet eine vom Ministerium.',
    'yusuf: Wer sagt das?',
    'jonte: Meine Stimme hat ihre gefragt, wer sie ist. Antwort: Keine Auskunft.',
    'yusuf: Vielleicht will sie im Urlaub ihre Ruhe.',
    'jonte: Eben. Wer will denn so was?',
  ]);
  D('9:12', 'tilde', 'Zwölf Gläser. Deckel zu, Etikett nach vorn. So gehört sich das.');
  D('9:14', 'viktor', 'Die Buche klingt müde. Schade. Schöner Baum.');
  D('9:18', 'bernd', 'Morgen, Mädchen. Alles ruhig hier. Gut so.');
  D('9:20', 'samira', ['Vierzig Besprechungen bis halb fünf. Neununddreißig davon wollen nur ein Ja.', 'Die vierzigste ist mit mir selber. Mittagspause.']);
  D('9:23', 'piet', 'Schwer. Kämpft nicht. Riecht nach Leder.');
  D('9:26', 'malou', ['Links die Eiche, rechts das Wasser. Früher hab ich da einfach angefangen.', 'Heute fängt der Roboter an, und ich hol mir Kaffee.']);
  D('9:36', 'gesa', 'Drei rechte Winkel und ein Lehrling. Das wird schon.');
  D('9:40', 'kiki', ['Sie sortiert. Das Runde nach links, das Blanke nach rechts.', 'Das Nest ist ordentlicher als mein Zimmer.']);
  S('9:42', 'mira piet', [
    'mira: Beißt was?',
    'piet: Ein Stiefel. Links.',
    'mira: Welche Größe?',
    'piet: Dreiundvierzig.',
    'mira: Dann fehlt der rechte.',
    'piet: Morgen.',
  ]);
  S('9:49', 'emil sieben', [
    'sieben: Sie sind seit sieben Uhr mit mir unterwegs, Herr Sperling. Hier steigen Sie immer aus.',
    'emil: Hier hat die Bank Schatten. Was bin ich schuldig?',
    'sieben: Nichts. Das hat gestern auch nichts gekostet.',
    'emil: Ich frag lieber. Zwei zwanzig hat das mal gekostet, und dann hat man noch gestanden.',
    'sieben: Um 16:50 Uhr hole ich Sie ab. Dann erzählen Sie mir, wen Sie getroffen haben.',
  ]);
  S('9:50', 'jorin viktor klinge', [
    'viktor: Salm, von Kernholz. Sie müssen Herr Brackel sein.',
    'jorin: Die Eiche steht nicht zum Verkauf.',
    'viktor: Ich habe noch gar nichts gesagt.',
    'klinge: Sechzigtausend Euro. Für einen Tisch, vierzehn Meter, ein Stück.',
    'jorin: Wer war das?',
    'viktor: Meine Brille. Sie ist etwas direkt.',
    'jorin: Vierhundert Jahre steht die da.',
    'klinge: 412, plus minus sechs.',
  ]);
  D('9:54', 'enno', 'Der Tank ist voll. Das hat Quecke schon gemeldet. Ich guck trotzdem rein, wegen der Ehre.');
  S('9:58', 'lotte juri', [
    'lotte: Der Detektivklub ist vollzählig. Neuer Fall: die Fremde am Teich.',
    'juri: Und der alte Fall?',
    'lotte: Der ist geheim. Den gibt es gar nicht.',
    'juri: Hast du dann Brot dabei? Für die, die es nicht gibt?',
    'lotte: Brot schon. Honig fehlt noch.',
  ]);
  D('10:00', 'runa', ['Zehn Jahre. Und er hat immer noch dasselbe Hemd.', 'Und stellt sich immer noch vor den Baum.']);
  S('10:03', 'bernd hain', [
    'hain: Eine Partie, Herr Krause? Häuser oder Bäume?',
    'bernd: Häuser. Bäume haben wir hier genug.',
    'hain: Dann setze ich meine erste Eiche an den Bach.',
    'bernd: Da steht im März das Wasser.',
    'hain: Das hatte ich übersehen.',
    '...',
    'hain: Zwanzig Häuser, neunzehn Bäume. Sie gewinnen.',
    '(bernd) Knapp. Aber gewonnen ist gewonnen.',
  ]);
  S('10:10', 'jonte gesa', [
    'jonte: Deine Schrauben. In Moorbach drucken sie so eine Bühne an einem Vormittag.',
    'gesa: Und wer hat sie abgeholt, als sie durchgebrochen ist?',
    'jonte: Ich. In vier Fuhren.',
    'gesa: Siehst du.',
    'jonte: Am Teich zeltet übrigens eine vom Ministerium.',
    '(gesa) Soll sie. Meine Winkel stimmen.',
  ]);
  D('10:26', 'emil', ['Zweite Stimme ja. Zweite Stimme nein. Ob die KI im Gemeinderat mitreden darf.', 'Und drunter hat einer geschrieben: Wer hatte noch mal die erste?']);
  D('10:20', 'hanne', 'Ich hab die Probebohrung unterschrieben. Für morgen. Das muss ich Jorin noch sagen.');
  S('10:24', 'klaus sabine samira', [
    'klaus: Guten Tag. Haben Sie hier Netz?',
    'samira: Volles. Wollen Sie mit rein?',
    'klaus: Im Gegenteil. Wir sammeln Orte, wo gar nichts geht. Funklöcher.',
    'samira: Da drüben ist die Stille Zone. Kein Netz, kein Mikrofon, drei Bänke.',
    'klaus: Das zählt nicht. Da ist es ja erlaubt.',
    'sabine: Sitzen könnte man da trotzdem, Klaus.',
  ]);
  S('10:26', 'malou quast', [
    'quast: Fertig. Die ganze Lichtung.',
    'malou: Vierzig Minuten. Ich hab da früher drei Wochen gestanden.',
    'quast: Einunddreißig. Neun habe ich gewartet.',
    'malou: Worauf?',
    'quast: Ob du mitmalst.',
    '..',
    'quast: Unten rechts ist Platz für deinen Namen.',
    '(malou) Es stimmt alles. Sogar das, was ich immer falsch mache.',
  ]);
  D('10:32', 'tarek', ['Zweimal gemessen. Beim zweiten Mal einen anderen Balken.', 'Vielleicht schrumpft Lärche.']);
  D('10:34', 'piet', 'Der Teichroboter mäht Algen. Die Enten schwimmen ihm nach. Der Kaiser lacht sich tot.');
  S('10:40', 'hanne viktor klinge', [
    'hanne: Sie hätten auch Ihre Brille schicken können. Die macht das doch sowieso.',
    'viktor: Einen Baum kauft man nicht aus der Ferne.',
    'klinge: Doch. In 71 Prozent der Fälle.',
    'hanne: Unser Dach kostet achtunddreißigtausend. Nur darum kriegen Sie hier Kaffee.',
    'viktor: Er ist sehr gut.',
    'hanne: Er ist von gestern.',
  ]);
  D('10:41', 'bernd', ['Antrag 212. Begründung: Ich hab Augen.', 'Das lass ich so.']);
  D('10:42', 'jorin', 'Vierzehn Meter Tisch. Da muss man ja schreien, wenn man das Salz will.');
  D('10:46', 'runa', 'Na, Alte. Kennst du mich noch?');
  D('10:55', 'kiki', '10:49 Uhr. Zwei Kinder, je ein Honigglas im Rucksack. Sehr in Eile.');
  S('10:58', 'mira malou', [
    'mira: Das ist schön geworden. Da fehlt dein Name.',
    'malou: Ich hab es ja nicht gemalt. Das war Quast.',
    'mira: Dann schreib Quast hin.',
    'malou: Dann kostet es achtzig Euro. Mit meinem Namen achthundert.',
    '(mira) Sie hat ganz saubere Hände heute.',
  ]);
  S('10:57', 'jonte samira', [
    'jonte: Paket für die Hörhilfen-Firma. Wie viele Leute arbeiten hier?',
    'samira: Eine. Und vierzig KIs.',
    'jonte: Und wer unterschreibt?',
    'samira: Rat mal. Bleib noch kurz stehen, ja?',
    'jonte: Wieso?',
    'samira: Solange ich mit einem Menschen rede, dürfen sie mich nicht stören.',
    'jonte: Kennen Sie schon das mit der Ministerin?',
    'samira: Nein. Erzähl. Und ganz langsam.',
  ]);
  S('11:04', 'bernd nele flo', [
    'flo: Guten Morgen, Herr Krause. Darf ich messen?',
    'bernd: Mein Pflaster misst doch schon. Tag und Nacht.',
    'flo: Das Pflaster misst. Ich frage.',
    'bernd: Und wem petzt es das alles?',
    'nele: Mir. Sonst keinem.',
    'bernd: Auch heute Nacht um drei?',
    'nele: Da bist du die Treppe runter. Und wieder rauf.',
    'bernd: Da war noch Kuchen.',
    '(nele) Um drei ist keiner wegen Kuchen wach.',
  ]);
  D('11:08', 'tilde', ['Zwölf. Nein. Zehn.', 'Noch mal von links.', 'Ich zähle seit 1978. Ich verzähle mich nicht.']);
  D('11:12', 'juri', 'Der Kleinste nimmt immer zuerst die Rinde.');
  D('11:26', 'lotte', ['Ein Detektiv darf Geheimnisse haben.', 'Sonst hätte er ja nichts zu tun.']);

  /* ---------- Mittag ---------- */
  S('11:26', 'runa viktor klinge', [
    'viktor: Gehören Sie zum Forst?',
    'runa: Zum Boden darunter. Ich untersuche, wer da wohnt.',
    'klinge: Bodenwert hier: 4,10 Euro je Quadratmeter.',
    'runa: Mit oder ohne Regenwürmer?',
    'klinge: Regenwürmer sind nicht hinterlegt.',
    'viktor: Dass der mal etwas fehlt. Schönen Tag Ihnen.',
  ]);
  S('11:36', 'mira ole', [
    'mira: Spiel ruhig weiter. Das klang nach was.',
    'ole: Ist noch nicht fertig. Am Ende fehlt ein Wort.',
    'mira: Frag doch deine Stimme. Die reimt dir hundert.',
    'ole: Hat sie. Die waren alle richtig.',
    'mira: Und?',
    'ole: Keins davon hätte ich jemandem ins Gesicht gesungen.',
    '(ole) Und schon gar nicht ihr.',
  ]);
  S('11:40', 'klaus sabine gesa', [
    'klaus: Wir suchen das Lindenfest. Das mit der Linde.',
    'gesa: Das da ist eine Eiche.',
    'sabine: Siehst du, Klaus. Falscher Baum.',
    'klaus: Und wer weiß hier Bescheid?',
    'gesa: Fragen Sie die am Teich. Die soll von ganz oben sein.',
    'klaus: Vom Ministerium? Hier?',
  ]);
  S('11:44', 'kiki tilde', [
    'tilde: Kiki! Warst du an meinem Honig?',
    'kiki: Nein. Aber ich hab alles aufgeschrieben. Soll ich vorlesen?',
    'tilde: Lauter, Kind. Die Bienen.',
    'kiki: Ich weiß, wer es war!',
    'tilde: Ja, ja. War nur eine Frage.',
    '(kiki) Wieder ein Strich im Heft: gefragt, aber nicht zugehört.',
  ]);
  D('11:50', 'bernd', 'Keine einzige Wolke. Hain sagt eine. Hain träumt.');
  D('12:00', 'jonte', 'Vierzig KIs, und die Frau sucht jemanden zum Quatschen. Das merk ich mir.');
  D('12:05', 'gesa', ['Schöner Balken. Lärche, gerade gewachsen.', 'Zehn Zentimeter zu kurz. Mal sehen, wann er es sagt.']);
  D('12:06', 'nele', 'Alle sagen: Muss ja. Das ist hier die häufigste Krankheit.');
  S('12:13', 'jorin funk', [
    'funk: Das Wetter. Lindmoor 31 Grad. Auf dem Mond wie immer keins.',
    'funk: Wasser heute neunzig Liter je Haushalt. Gegossen wird abends.',
    'jorin: Mach ich seit zehn Jahren.',
    'funk: Und vor dem Lindenhaus steht noch das grüne Rad. Seit Mai.',
  ]);
  S('12:17', 'gesa tarek', [
    'gesa: Wo ist eigentlich der vierte Pfosten?',
    'tarek: Der trocknet noch.',
    'gesa: Der liegt seit letztem Sommer.',
    'tarek: Der trocknet nach.',
    'gesa: Hm. Iss was.',
  ]);
  S('12:18', 'piet viktor klinge', [
    'viktor: Ist der Boden hier fest?',
    'piet: Bis gerade eben.',
    'viktor: Das sind Lackschuhe.',
    'piet: Das waren Lackschuhe.',
    'klinge: Ich bestelle Ersatz. Lieferzeit: vier Tage.',
    'piet: Einen Stiefel hätte ich da.',
  ]);
  D('12:20', 'flo', 'Zehn Leute beim Essen. Alle gefragt. Mich fragt keiner. Akku 61 Prozent, danke.');
  D('12:20', 'runa', 'Käsebrot ohne Käse. Forschung am offenen Feld.');
  D('12:26', 'hanne', 'Wenn ich mich jetzt hinlege, steh ich nie wieder auf. Also leg ich mich hin.');
  D('12:24', 'emil', ['Zweiundneunzig. Früher kam da der Bürgermeister mit Blumen.', 'Heute fragt mich einer, ob ich schon im Ruhestand bin.']);
  S('12:28', 'kiki lotte juri', [
    'kiki: Ich hab euch gesehen. Mit dem Honig.',
    'juri: Wir sind geheim.',
    'kiki: Dann nehmt nicht den Weg durch die Mitte.',
    'lotte: Was willst du für dein Schweigen?',
    'kiki: Dass mal einer fragt, was ich sonst noch gesehen hab.',
    'lotte: Dafür haben wir gerade keine Zeit.',
  ]);
  D('12:34', 'ole', ['Ira. Lyra. Zwirra.', 'Zwirra ist kein Wort.']);
  S('12:38', 'tilde malou', [
    'tilde: Sind auf dem Bild auch meine Bienen?',
    'malou: Alle. Vierhundertelf Stück, jede mit sechs Beinen.',
    'tilde: Hat dein Roboter die gezählt?',
    'malou: Er zählt immer.',
    'tilde: Dann hat er ihnen nicht zugeschaut. Die halten doch nie so still.',
  ]);
  S('12:39', 'klaus jorin', [
    'klaus: Verzeihung, dürfte ich wohl mal Ihre …',
    'jorin: Hinten links.',
    'klaus: Ein schönes Haus haben Sie.',
    'jorin: Hinten links.',
  ], { weit: 9 });
  D('12:44', 'sabine', ['Gleich kommt er mit einer neuen Theorie raus.', 'Die besten hat er da drin.']);
  D('12:46', 'gesa', 'Er duckt sich vor etwas, das keiner sieht. Vor dem Balken heute früh hat er sich nicht geduckt.');
  D('12:46', 'samira', ['Kein Ohrstück. Keiner fragt mich was.', 'Will ich jetzt Kaffee oder Tee? Und wer entscheidet das?']);
  S('12:48', 'ida tarek', [
    'ida: Linse drin? Dann guck mal übers Gras.',
    'tarek: Quallen. Sieben.',
    'ida: Sechs. Die hintere ist eine echte Laterne.',
    'tarek: Und da ist er. Ida, da ist der Wal.',
    'ida: Nicht rennen. Den hat in ganz Nebelland noch keiner gekriegt.',
    'tarek: Weg.',
    '(ida) Man konnte die Bäume durch ihn sehen. So nah war er noch nie.',
  ]);
  D('12:52', 'bernd', ['Mittag um Viertel nach zwölf. Früher war das um zwölf.', 'Früher hatte ich auch noch Uhren mit Zeigern.']);
  D('13:02', 'malou', 'Vierhundertelf Bienen, und keine summt. Das hätte mir auffallen müssen.');
  D('13:04', 'samira', 'Elf Minuten Stille. Dann hab ich nachgesehen, ob das Ohrstück noch im Kasten liegt.');
  D('13:06', 'klaus', 'Moos wächst an der Nordseite. Hier ist überall Norden.');
  D('13:10', 'hanne', 'Nur fünf Minuten. Die Sitzung ist um zwei.');

  /* ---------- Nachmittag ---------- */
  S('13:16', 'viktor klinge nele flo', [
    'flo: Nasse Füße. Darf ich mal messen?',
    'viktor: Danke. Das macht meine Brille.',
    'klinge: Keine geschäftlich relevanten Auffälligkeiten.',
    'nele: Und sonst so?',
    'klinge: Danach wurde nicht gefragt.',
    'viktor: Na also.',
    '(nele) Ein Steg, eine Wiese, und er schnauft wie ein Blasebalg.',
  ]);
  S('13:20', 'lotte juri enno', [
    'lotte: Detektivklub. Was machen Sie hier den ganzen Tag?',
    'enno: Ich bin Feldhirt. Ich hüte zwölf Roboter.',
    'juri: Und was machen die?',
    'enno: Jäten, gießen, ernten.',
    'lotte: Und Sie?',
    'enno: Ich kenn alle beim Namen. Das da ist Distel, die ist heute beleidigt.',
    'juri: Reicht das als Beruf?',
    'enno: Frag mich das morgen noch mal.',
  ]);
  D('13:20', 'jonte', ['Wenn der Wind von Westen kommt, dreht es.', 'Wenn er von Osten kommt, dreht es auch. Das ist ja das Schöne.']);
  D('13:20', 'tilde', ['Zehn. Ich bin zweiundsiebzig, nicht blöd.', 'Ihr wisst es, oder? Ihr summt so.']);
  D('13:30', 'bernd', 'Wenn ich hier drei Millimeter drehe, stimmt Hain auch wieder. Mach ich aber nicht.');
  D('13:40', 'gesa', 'Jetzt fragt er Jorin. Rein theoretisch, wette ich.');
  D('13:40', 'malou', 'Wenn ich unterschreibe, ist es geschwindelt. Wenn nicht, hängt da ein Waisenkind.');
  D('13:40', 'ole', ['Sie bindet Kräuter und schaut nicht her.', 'Oder sie schaut nicht her, weil sie es merkt.']);
  S('13:44', 'tarek jorin', [
    'tarek: Mal rein theoretisch. Wenn ein Balken zu kurz wäre.',
    'jorin: Wie viel?',
    'tarek: Zehn Zentimeter.',
    'jorin: Nimm den da drüben.',
    'tarek: Danke. Rein theoretisch.',
    'jorin: Und sag es ihr, bevor sie misst.',
  ]);
  S('13:48', 'mira viktor', [
    'mira: Du klopfst an Bäume. Macht da je einer auf?',
    'viktor: Selten. Aber man hört, ob jemand zu Hause ist.',
    'mira: Und bei der Eiche?',
    'viktor: Volles Haus.',
    'mira: Und trotzdem willst du kündigen.',
    '(viktor) Das hat sie sich nicht erst jetzt überlegt.',
  ]);
  S('13:50', 'ole ida', [
    'ole: Ida? Die Probe ist erst morgen.',
    'ida: Ich weiß. Zu Hause fragen sie nur, was ich nach dem Sommer mache.',
    'ole: Und, was machst du?',
    'ida: Heute? Einen Wal jagen. Der war eben da drüben im Gras.',
    'ole: Wal. Darauf reimt sich alles.',
  ]);
  D('13:58', 'distel', 'Er hat den Kindern erzählt, ich sei beleidigt. Ich habe neu gestartet.');
  S('14:00', 'klaus sabine kiki', [
    'klaus: Ist das hier der Gasthof?',
    'kiki: Das ist ein Hochsitz.',
    'klaus: Auf der Karte steht hier ein Gasthof.',
    'kiki: Auf der Karte ist unten oben.',
    'sabine: Danke. Zu Hause glaubt er mir das nicht.',
  ]);
  S('14:12', 'runa lotte juri', [
    'lotte: Name?',
    'runa: Rike.',
    'lotte: Beruf?',
    'runa: Ich zähle Regenwürmer.',
    'juri: Wie viele sind es?',
    'runa: Heute vierzehn.',
    'lotte: Wo waren Sie um zehn vor sieben?',
    'runa: Da hab ich Heringe in den Boden gehauen.',
    '(juri) Die armen Fische.',
  ]);
  S('14:13', 'emil ida', [
    'emil: Wie alt sind Sie, junge Frau?',
    'ida: Sechzehn.',
    'emil: Dann wären Sie nächstes Jahr zu mir gekommen. Führerschein machen.',
    'ida: Was war das noch mal?',
    'emil: Eine Karte mit Foto. Damit durfte man selber fahren. Überallhin.',
    'ida: Ohne einem zu sagen, wohin?',
    'emil: Das war das Schönste daran.',
    '(ida) So was hätte ich gern.',
  ]);
  D('14:14', 'quast', 'Sie greift nach dem Pinsel. Dann nach der Tasse. Das war das dritte Mal.');
  D('14:14', 'samira', 'Modell sieben, für Dackel. Ob der Dackel das leise Gurren mag, soll ich entscheiden. Fragt doch den Dackel.');
  S('14:18', 'piet enno', [
    'piet: Und wann arbeitest du heute?',
    'enno: Seit zwanzig nach sechs.',
    'piet: Du stehst da und hältst einen Stock.',
    'enno: Du sitzt am Teich und hältst auch einen.',
    'piet: An meinem ist eine Schnur dran.',
    'enno: Und? Was gefangen?',
    'piet: Einen Stiefel.',
    '(enno) Mein Vater und ich. Wir haben beide keine Eile.',
  ]);
  S('14:20', 'nele flo', [
    'flo: Frau Lüders schläft. Soll ich fragen, ob ich messen darf?',
    'nele: Untersteh dich.',
    'flo: Um zwei war ihre Sitzung.',
    'nele: Die läuft ihr nicht weg. Wie klingt sie?',
    'flo: Wie ein sehr kleines Sägewerk.',
    'nele: Dann ist alles gut.',
  ]);
  D('14:20', 'tilde', 'Bernd war heute früh am Regal vorbei. Bernd isst gern. Bernd sagt, er darf nicht.');
  D('14:26', 'ole', 'Papier. Klavier. Mir. Das reimt sich auf nichts, was sie heißt.');
  D('14:30', 'viktor', ['Douglasie, zwei Winter gelagert, Rinde nach unten.', 'Der Mann kann stapeln. Mein Vater hätte ihn geküsst.']);
  D('14:47', 'ida', ['Weimar nimmt neun Leute. Neun.', 'Überall wird gerade geübt, und ich jage Wale.']);
  D('14:44', 'tarek', 'Passt. Auf den Millimeter. Und keinem kann ich es erzählen.');
  D('14:46', 'gesa', 'Neuer Balken. Kein Wort. Einen Moment geb ich ihm noch.');
  D('14:50', 'jorin', ['Da blinkt was an ihrem Zelt.', 'Könnte ein Löffel sein. Könnte auch keiner sein.']);
  D('14:55', 'jonte', ['Nabe läuft. Flügel fehlen. Kein Wort zu niemandem.', 'Das ist das Schwerste daran.']);
  S('14:56', 'nele flo malou quast', [
    'malou: Miss mal meinen Malroboter. Der hat heute noch nicht geatmet.',
    'flo: Darf ich?',
    'quast: Ja.',
    'flo: Kein Puls. Geht es Ihnen gut?',
    'quast: Ich weiß nicht, was ich als Nächstes malen soll.',
    'flo: Das steht nicht auf meiner Liste.',
    'malou: Auf meiner schon.',
  ]);
  S('15:06', 'tilde bernd', [
    'tilde: Im Bestandsfunk stehen zwölf Gläser Honig. Im Regal stehen zehn.',
    'bernd: Dann hast du zwei verkauft.',
    'tilde: Das wüsste ich ja wohl.',
    'bernd: Guck mich nicht so an. Ich darf gar keinen Honig. Sagt das Pflaster.',
    'tilde: Eben. Das ist ein Motiv.',
  ]);
  D('15:06', 'runa', ['Auf der Bank blitzt ein Fernglas.', 'Dann bekommt er heute eben Socken zu sehen.']);
  S('15:08', 'lotte juri viktor klinge', [
    'lotte: Was haben Sie da in der Brille?',
    'viktor: Eine Beraterin.',
    'juri: Ist die klein?',
    'klinge: Ich habe vier Billionen Parameter.',
    'juri: Also nein.',
    'lotte: Taschen ausleeren, bitte.',
    'viktor: Gern. Nach Ihnen.',
    '(juri) Oh nein. Der Honig.',
  ]);
  S('15:16', 'klaus sabine jonte', [
    'klaus: Junger Mann, am Teich zeltet eine Ministerin.',
    'jonte: Eine Ministerin?',
    'klaus: Mit Leibwächter. Der klopft vorher die Bäume ab.',
    '(jonte) Ich hab nur gesagt: Ministerium. Das ist ja viel größer, als ich dachte.',
  ]);
  S('15:20', 'jorin mira', [
    'mira: Du guckst seit einer Stunde einer Frau beim Sockenaufhängen zu.',
    'jorin: Ich beobachte den Bestand.',
    'mira: Frag sie halt.',
    'jorin: Was denn?',
    'mira: Ob sie dein Ohrstück hat. Oder wie sie heißt. Such dir was aus.',
  ]);
  D('15:20', 'kiki', 'Eine Frau hängt Socken auf. Einer sieht zu. Eine sieht ihm beim Zusehen zu.');
  S('15:26', 'ole piet', [
    'ole: Was reimt sich auf Mira?',
    'piet: Auf wen?',
    'ole: Nur so. Rein technisch.',
    'piet: Kira. So hieß mein Boot.',
    'ole: Schön. Und wo ist die jetzt?',
    'piet: Unten.',
  ]);
  D('15:34', 'emil', ['Früher haben die Leute gefragt: Wie lange noch?', 'Heute sitzen sie einfach da und sind schon angekommen.']);
  S('15:35', 'klaus sabine hain', [
    'klaus: Leise, Sabine. Kein Balken. Vielleicht ist hier ein Funkloch.',
    'hain: Guten Tag. Kann ich helfen?',
    'klaus: Nein. Sie sind ja da.',
    'sabine: Wir sammeln Orte ohne KI. Elf haben wir schon.',
    'hain: Ich könnte nachsehen, wo ich nicht bin.',
    'klaus: Das wäre geschummelt.',
  ]);
  S('15:40', 'gesa tarek', [
    'tarek: Gesa. Der eine Pfosten war zu kurz.',
    'gesa: Zehn Zentimeter.',
    'tarek: Du wusstest das?',
    'gesa: Ich sitz seit Mittag drauf.',
    'tarek: Und jetzt?',
    'gesa: Jetzt ist es ein Hocker. Den nimmst du mit nach Hause.',
  ]);
  S('15:54', 'viktor klinge', [
    'klinge: Herr Brackel hat sechsmal Nein gesagt. Ich empfehle 65.000.',
    'viktor: Mein Vater hatte auch solche Daumen. Breit vom Hobel.',
    'klinge: Ist das für die Verhandlung relevant?',
    'viktor: Nein.',
    '(viktor) Ein schöner Baum. Das ist jedes Mal das Problem.',
  ]);
  S('15:54', 'hanne jonte', [
    'jonte: Hanne? Hain sucht dich. Seit zwei Stunden.',
    'hanne: Ich hab nicht geschlafen.',
    'jonte: Du hast das Netz von der Hängematte im Gesicht.',
    'hanne: Zwei Stunden? Am Stück?',
    'jonte: Ist das schlimm?',
    'hanne: Das ist das Beste, was mir seit März passiert ist.',
  ]);
  D('16:06', 'malou', 'Ein Fehler. Einer. Ich such jetzt seit dem Mittagessen.');
  D('16:10', 'juri', 'Der dritte Wichtel ist falsch abgebogen. Ich hab ihm den Weg gezeigt. Er ist trotzdem falsch abgebogen.');
  D('16:12', 'samira', ['Vierzigmal Ja gesagt. Zu Schrauben, zu Zahlen, zu einem Kabel.', 'Und beim Bäcker steh ich gleich da und weiß nicht, welches Brot.']);
  D('16:14', 'runa', ['Da ist die Kerbe. R, und daneben die Zahl zwölf.', 'Ich bin gewachsen, Tonne. Du nicht.']);
  D('16:16', 'mira', ['Der Nebelfänger hat heute neunzig Liter gebracht. Der Salbei will alles, der Thymian will seine Ruhe.', 'Bei Menschen ist es schwerer zu sehen.']);
  D('16:20', 'jonte', 'An alle: Ministerin am Teich. Mit Leibwächter. Nicht weitersagen.');
  S('16:22', 'ole lotte juri', [
    'ole: Kennt ihr ein Wort, das auf ira endet?',
    'juri: Vampira.',
    'lotte: Für wen ist das?',
    'ole: Für ein Lied.',
    'lotte: Er ist in Mira verknallt.',
    'ole: Danach hab ich nicht gefragt.',
    'juri: Doch. Gerade.',
  ]);
  D('16:26', 'kiki', 'Pica pica. Der Schnabel stimmt nicht. Noch mal.');
  D('16:26', 'sabine', ['Vierzig Jahre laufe ich hinter dieser Karte her.', 'Man kommt rum.']);
  D('16:30', 'yusuf', ['Achtunddreißigtausend durch drei Euro zwanzig.', 'Elftausendachthundertfünfundsiebzig Stück Kuchen. Allein schaff ich das nicht.']);
  D('16:36', 'enno', 'Vier Feigen. In Thüringen. Die hat noch keiner gezählt, also gibt es sie nicht.');
  S('16:42', 'jorin linde', [
    'linde: Du könntest die Camperin zum Essen einladen.',
    'jorin: Die hat mein Ohrstück.',
    'linde: Das glaube ich nicht.',
    'jorin: Weißt du es?',
    'linde: Ich war in keiner Tasche. Taschen klingen anders.',
    'jorin: Dann frag ich sie. Heute noch.',
  ]);
  S('16:42', 'jonte tarek', [
    'jonte: Erste Runde. Mein Knirps gegen deinen Rumpel. Los.',
    '...',
    'tarek: Deiner liegt.',
    'jonte: Er sammelt Kraft.',
    'tarek: Rumpel hat ihn noch gar nicht berührt.',
    'jonte: Vielleicht hat er Angst vor Rumpel.',
    'tarek: Rumpel hat auch Angst. Der fährt rückwärts.',
  ]);
  D('16:42', 'klaus', 'Dieser Teich sieht dem von vorhin zum Verwechseln ähnlich.');
  S('16:46', 'emil viktor klinge sieben', [
    'sieben: Abfahrt nach Moorbach. Ich habe heute etwas Verspätung.',
    'emil: Hat sie gar nicht. Das sagt sie, damit wir noch sitzen bleiben.',
    'emil: Fahren Sie noch selber Auto?',
    'klinge: Herr Salm wird gefahren.',
    'emil: Wir haben nachts um zwei an der roten Ampel gestanden. Ganz allein.',
    'viktor: Und warum sind Sie nicht einfach gefahren?',
    'emil: Na, es war doch Rot.',
    '(viktor) Dieser Brackel wäre auch stehen geblieben.',
  ]);
  S('16:50', 'hanne hain', [
    'hain: Sie haben die Sitzung um 14:00 Uhr versäumt.',
    'hanne: Wer war denn da?',
    'hain: Ich. Wir waren uns schnell einig.',
    'hanne: Worüber?',
    'hain: Dass Sie öfter schlafen sollten. Einstimmig.',
  ]);

  /* ---------- Früher Abend ---------- */
  D('17:10', 'jonte', 'Die Blechringer darf jeder sehen. Dann fragt keiner nach dem Ding unter der Decke.');
  S('17:10', 'bernd hain', [
    'hain: Ihrem Antrag wird stattgegeben. Es waren 17,4 Grad.',
    'bernd: Einfach so?',
    'hain: Sie hatten recht, Herr Krause.',
    'bernd: Und was mach ich jetzt mit dem Abend?',
    'hain: Ich könnte mich beim Luftdruck irren.',
    'bernd: Das ist nett von dir.',
  ]);
  D('17:18', 'tarek', 'Heute einen Pfosten zu kurz und einen Greifarm zu lang. Im Durchschnitt stimmt es.');
  S('17:20', 'malou quast', [
    'quast: Ich kann deine Unterschrift auch.',
    'malou: Lass das.',
    'quast: Gut.',
    '..',
    'malou: Wie gut kannst du sie?',
    'quast: Mein M ist gleichmäßiger.',
    '(malou) Er gibt nicht mal an. Das ist ja das Gemeine.',
  ]);
  D('17:26', 'enno', ['„Reicht das als Beruf?“ Der Junge hat das ganz freundlich gefragt.', 'Ich kau da seit Stunden dran.']);
  D('17:30', 'tilde', 'Ich. Sehe. Dich. Punkt. Das reicht fürs Erste.');
  D('17:30', 'piet', 'Ein Stiefel allein ist nur ein Eimer, der sich schämt.');
  D('17:34', 'mira', ['Sie hat die Hand an die Eiche gelegt wie an eine Tür.', 'Von wegen grob nebenan.']);
  D('17:36', 'ole', ['Und am Ufer, da wartet, la la la.', 'Das kann man auch so lassen. Kann man nicht.']);
  D('17:40', 'jonte', 'Vierzig haben es gelesen. Zwei fragen, welches Ministerium.');
  D('17:40', 'kiki', ['Gesehen: 31 Vögel, 2 Rehe, 1 Dieb.', 'Gefragt worden: null Mal.']);
  D('17:42', 'hanne', ['Hain hat meine Liste sortiert. Ganz oben steht jetzt: mit Jorin reden.', 'Ganz oben. Danke, Hain.']);
  D('17:42', 'jorin', ['Guten Abend, Sie haben mein Ohr.', 'Nein. Guten Abend zuerst, dann das Ohr.']);
  D('17:50', 'yusuf', ['Es tropft durch die Wand in meine Mehlkammer. Ein Tropfen alle vier Sekunden.', 'Man lernt, danach zu backen.']);
  S('17:56', 'lotte juri hain', [
    'hain: Ihr Aushang zeigt eine Bohne.',
    'juri: Das ist ein Ohr.',
    'lotte: Das Ohrstück von Jorin. Gestohlen heute früh.',
    'hain: Ich hänge es unter Fundsachen.',
    'lotte: Es ist aber nicht gefunden.',
    'hain: Dann unter Hoffnungen.',
  ]);
  D('18:02', 'runa', 'Er hat sich gekämmt. Dann wird es ernst.');
  S('18:33', 'jorin runa', [
    'jorin: Sie haben was von mir.',
    'runa: Guten Abend. Was denn?',
    'jorin: Klein. Silbern. Gehört ins Ohr.',
    'runa: Moment. Löffel, Schnur, Kompass, ein halber Keks.',
    'jorin: Und die andere Tasche.',
    'runa: Ein Regenwurm. Der ist dienstlich.',
    'jorin: Hm.',
  ]);
  S('18:38', 'kiki hain', [
    'kiki: Ich möchte eine Beobachtung melden.',
    'hain: Vogel oder Vorfall?',
    'kiki: Beides.',
    'hain: Dafür gibt es kein Formular. Ich entwerfe eins.',
    'kiki: Du bist eine KI. Wie lange kann das dauern?',
    'hain: Es muss durch den Gemeinderat. Sonntag.',
  ]);
  D('18:40', 'hanne', 'Bohrung, fünf Millimeter. Klingt nach nichts. Ich sag es Jorin beim Essen.');
  D('18:40', 'tilde', 'Fünfzehn Leute, zehn Gläser. Einer von euch hat klebrige Finger.');
  D('18:46', 'yusuf', 'Stockbrot. Der einzige Teig, der verbrennen darf.');

  /* ---------- Am Feuer ---------- */
  S('19:00', 'sabine mira klaus', [
    'sabine: Wir wollten nur zum Lindenfest. Zwei Kilometer, ausgeschildert.',
    'mira: Ihr seid heute dreimal hier vorbeigekommen.',
    'klaus: Das war eine Runde mit Erweiterungen.',
    'mira: Setzt euch. Es gibt Pilze.',
  ]);
  D('19:02', 'jorin', 'Kein Ohrstück. Und jetzt steh ich hier mit gekämmten Haaren.');
  D('19:06', 'jonte', 'Wie redet man die an? Frau Ministerin. Oder Exzellenz. Exzellenz ist zu viel.');
  S('19:18', 'jorin runa', [
    'runa: Bodenkunde. Ich schaue, wer da unten so alles wohnt.',
    'jorin: Da fehlt Salz.',
    'runa: Das sagt mein Vater auch immer.',
    'jorin: Kluger Mann.',
    'runa: Geht so.',
    'jorin: Bis Sonntag.',
    'runa: Was ist bis Sonntag?',
    'jorin: Können Sie bleiben.',
  ]);
  S('19:22', 'yusuf tilde bernd piet', [
    'yusuf: Jorin sitzt.',
    'tilde: Wo sitzt er?',
    'yusuf: Bei der Camperin. Auf dem Boden.',
    'bernd: Jorin sitzt nicht auf Böden.',
    'piet: Jetzt schon.',
    'tilde: Isst er auch?',
    'yusuf: Zweiter Teller.',
    'bernd: Dann ist es ernst.',
  ]);
  D('19:30', 'quast', 'Ein Bild. Kein Name. Ich habe Platz gelassen.');
  S('19:36', 'lotte juri', [
    'lotte: Ergebnis der Taschenkontrolle: ein Wurm.',
    'juri: Verdächtig.',
    'lotte: Nicht schuldig, wegen Suppe.',
    'juri: Kann man wegen Suppe nicht schuldig sein?',
    'lotte: Ab heute ja.',
  ]);
  D('19:44', 'hanne', 'Ausgerechnet heute hat Jorin gute Laune. Dann sag ich es ihm morgen.');
  S('20:08', 'ole mira piet', [
    'mira: Das ist schön. Wer ist sie?',
    'ole: Wer?',
    'mira: Na, die, bei der du immer la la la singst.',
    'ole: Kira. Aus Moorbach.',
    'piet: Kenn ich. Ist gesunken.',
  ]);
  D('20:20', 'tilde', 'Die Kinder haben gar keinen Nachtisch gewollt. Komisch.');
  S('20:26', 'jonte runa', [
    'jonte: Frau Ministerin, es ist mir eine Ehre.',
    'runa: Wie viele glauben das schon?',
    'jonte: Nur alle.',
    'runa: Dann bleibt es unter uns.',
  ]);
  S('20:34', 'jorin bernd', [
    'bernd: Und? Wie war es bei der Camperin?',
    'jorin: Linsen.',
    'bernd: Und dein Ohrstück?',
    'jorin: War sie nicht.',
    '(bernd) Nein. Die nicht.',
  ]);
  D('20:40', 'mira', 'Kira aus Moorbach. Er kann nicht mal lügen, ohne rot zu werden.');
  D('20:42', 'sabine', 'Falsch ausgestiegen, falscher Baum. Und so satt war ich lange nicht.');
  D('20:46', 'klaus', 'Morgen gehen wir andersrum. Dann kommen wir gestern an.');
  D('20:48', 'jonte', 'Sie hat nicht Nein gesagt. Also ja.');
  D('21:00', 'yusuf', 'Von Walnuss hat er sich noch eine Scheibe geholt. Heimlich. Ich hab es gesehen.');
  D('21:07', 'jorin', ['Da liegt er. Der Kopfhörer von 2031.', 'Oben steht noch der Karton. Eine Stimme, gebaut aus alten Aufnahmen. Den mach ich nicht auf.']);
  S('21:27', 'klaus sabine sieben', [
    'sieben: Guten Abend. Mit Ihnen fahre ich heute schon zum zweiten Mal weg.',
    'klaus: Unmöglich. Das war ein ganz anderer Haltepunkt.',
    'sieben: Es gibt hier nur den einen.',
    'sabine: Klaus, da liegt noch dein Taschentuch.',
    'klaus: Zum Gasthof in Moorbach, bitte. Auf dem kürzesten Weg.',
    'sieben: Ich fahre auf einer Schiene. Aber ich gebe mir Mühe.',
  ]);
  S('21:23', 'jorin linde', [
    'linde: Test. Hier spricht dein alter Kopfhörer.',
    'jorin: Der drückt.',
    'linde: Du siehst aus wie ein Baggerfahrer. Wie war sie?',
    'jorin: Zu wenig Salz.',
    'linde: Die Suppe hab ich nicht gemeint.',
  ]);
  D('21:26', 'runa', ['Er hat mich gesiezt.', 'Zehn Jahre, und er fragt nach einem Ohrstück.', 'Aber er hat zweimal nachgenommen.']);

  /* ---------- Nacht ---------- */
  D('22:02', 'jorin', ['Runa. Heute hat mich eine Fremde zum Essen eingeladen.', 'Ich war unhöflich. Es gab Linsen.', 'Nummer 3644. In die Schublade.']);
  D('23:02', 'jorin', ['N’Abend.', 'Linsen gab es. Deine waren besser.']);
  D('23:24', 'jorin', 'Der Kopfhörer drückt wirklich.');

  /* ---------- Fall und Zeitleiste ---------- */
  Buch.fall(T, {
    titel: 'Die Fremde am Teich', frage: 'Wer zeltet da, und hat sie Jorins Ohrstück?',
    spuren: [
      ['6:50', 'Etwas Silbernes verschwindet von der Bank. Es fliegt nach oben, nicht zum Teich.', 'glitz'],
      ['7:05', 'Ein gelbes Zelt. Gestern Abend war die Wiese noch leer.', 'zelt.vor'],
      ['7:40', 'Sie sagt, sie heißt Rike. Jemand glaubt ihr das keine Sekunde.', 'runa'],
      ['8:55', 'Es hat gerauscht, sagt Linde. Und Wind war keiner.', 'saegebock'],
      ['14:12', 'Um zehn vor sieben hat sie Heringe in den Boden gehauen. Ein Alibi.', 'runa'],
      ['16:14', 'Eine Camperin findet auf Anhieb eine alte Kerbe in Jorins Regentonne.', 'wassertonne'],
      ['17:56', 'Fahndungsplakat am Weg. Gesucht wird eine Bohne.', 'anschlag'],
    ],
    loesung: ['18:40', 'Löffel, Schnur, Kompass, ein halber Keks und ein Regenwurm: Das Ohrstück hat sie nicht. Sie ist Bodenforscherin, sagt sie, und teilt ihre Suppe. Jorin lässt sie bleiben. Bis Sonntag.', 'runa'],
  });
  Buch.marke(T, '6:08', 'Jemand kommt aus dem Wald', 'runa');
  Buch.marke(T, '6:50', 'Etwas Glänzendes verschwindet', 'glitz');
  Buch.marke(T, '7:40', 'Linde erkennt eine Stimme', 'runa');
  Buch.marke(T, '8:18', 'Zwei Geheimnisse in einem Kasten', 'lotte');
  Buch.marke(T, '9:50', 'Sechzigtausend Euro für einen Baum', 'viktor');
  Buch.marke(T, '10:26', 'Ein Bild ohne Namen', 'quast');
  Buch.marke(T, '12:18', 'Zwei Lackschuhe gehen baden', 'viktor');
  Buch.marke(T, '12:48', 'Etwas sehr Großes entkommt', 'ida');
  Buch.marke(T, '13:19', 'Was macht eigentlich ein Feldhirt?', 'enno');
  Buch.marke(T, '15:35', 'Auf der Suche nach dem Funkloch', 'klaus');
  Buch.marke(T, '15:54', 'Hanne hat nicht geschlafen', 'hanne');
  Buch.marke(T, '16:42', 'Knirps gegen Rumpel, erster Versuch', 'jonte');
  Buch.marke(T, '16:46', 'Eine Verspätung, die es nicht gibt', 'emil');
  Buch.marke(T, '18:33', 'Jorin stellt die Fremde zur Rede', 'jorin');
  Buch.marke(T, '20:08', 'Ein Lied mit einem Loch', 'ole');
  Buch.marke(T, '22:02', 'Brief Nummer 3644', 'jorin');
}
