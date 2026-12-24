'use strict';
/* Mittwoch, 6. August 2042: Der Honigdieb.
   Nebenbei: Kaffee im Nebel, die Schulklasse, ein Bär mit Rucksack, Hannes Schlüssel, Tareks perfekter Spalt, die Zugsäge, die Wette, zwei Schweigende am Feuer.
   Neue Zeiten: ein lila Dachs, ein schiefes S, zwei Blasen, ein Wal hinter fünf Fischen, wieder ein Haus Vorsprung.
   Welt 2042: ein Zuschauer von Beruf, vierzig zu null für Urlaub, das Passwort, die Klasse in der Stillen Zone. */
{
  const T = 2, P = (id, l) => Buch.plan(id, T, l), S = (z, w, l, o) => Buch.szene(T, z, w, l, o), D = (z, w, l) => Buch.szene(T, z, w, [].concat(l).map(s => `(${w}) ${s}`), { gehend: 1 });
  const UM = { direkt: 1, tempo: 9999, geh: { versteckt: 1 } };   // außerhalb des Bildes von einem Rand zum anderen

  /* ---------- Tagespläne ---------- */
  P('jorin', [
    ['5:00', 'bett', 'schlaeft'],
    ['5:36', 'klo', 'klo'],
    ['5:50', 'waschbecken', 'waescht'],
    ['6:00', 'herd', 'kocht', { text: 'kocht Kaffee, wie immer eine Tasse zu viel, und hört Radio' }],
    ['6:13', 'bank.1', 'trinkt', { traegt: 'mug', text: 'trinkt Kaffee und zählt die Bäume. Im Nebel sind es zwei' }],
    ['8:06', 'saegebock', 'saegt', { traegt: 'saege' }],
    ['9:40', 'stapel', 'stapelt', { traegt: 'log', text: 'räumt auf, falls Kinder kommen' }],
    ['10:26', 'saegebock', 'steht', { text: 'sucht einen Stamm mit schönen Ringen für die Kinder' }],
    ['11:30', null, 'zeigt', { text: 'zeigt Jahresringe und zählt mit dem Daumen' }],
    ['11:54', 'herd', 'kocht', { text: 'kocht Eier. Zu viele' }],
    ['12:18', 'tisch.1', 'isst', { traegt: 'teller' }],
    ['13:06', 'bank.1', 'ruht', { text: 'sitzt auf der Bank und macht nichts. Zwanzig Minuten lang' }],
    ['13:42', 'saegebock', 'saegt', { traegt: 'saege' }],
    ['14:50', null, 'saegt', { text: 'zieht die lange Säge, ausnahmsweise zu zweit' }],
    ['15:58', 'hackklotz', 'hackt', { traegt: 'axt' }],
    ['16:58', 'waschbecken', 'waescht'],
    ['17:22', [33.6, 10.8, 3], 'schaut', { text: 'schaut Füchsen zu und tut, als wäre das Arbeit' }],
    ['19:06', 'stapel', 'sammelt', { text: 'holt Holz für das Feuer' }],
    ['19:44', 'feuer.3', 'sitzt', { traegt: 'log', text: 'sitzt am Feuer und legt nach' }],
    ['21:32', 'schreibtisch', 'schreibt', { text: 'schreibt einen Brief' }],
    ['22:36', 'eiche.grab', 'leuchtet', { traegt: 'laterne', text: 'steht mit der Laterne an der Eiche' }],
    ['23:22', 'bett', 'schlaeft', { traegt: 'laterne' }],
  ]);
  P('runa', [
    ['5:00', 'zelt.innen', 'schlaeft'],
    ['6:04', 'bank.2', 'trinkt', { text: 'hat sich im Nebel verlaufen, behauptet sie' }],
    ['7:26', 'kocher', 'kocht', { text: 'kocht Tee, obwohl sie schon Kaffee hatte' }],
    ['8:40', 'ufer.5', 'bohrt', { traegt: 'spaten' }],
    ['9:52', 'zelt.hocker', 'notiert', { text: 'bereitet einen Vortrag über Regenwürmer vor' }],
    ['11:14', 'eiche.links', 'graebt', { traegt: 'spaten', text: 'sticht ein Stück Waldboden für die Klasse aus' }],
    ['12:38', null, 'isst', { text: 'isst ein Ei, das auf dem Spaten lag' }],
    ['13:18', null, 'gruebelt', { text: 'redet über die Hüterdrohne heimlich mit Linde' }],
    ['14:10', 'steg.mitte', 'waescht', { text: 'wäscht Erde aus einem Sieb' }],
    ['15:20', 'zelt.hocker', 'notiert'],
    ['16:26', 'ufer.6', 'pfeift', { text: 'pfeift und merkt es nicht' }],
    ['17:30', [35.4, 10.0, 3], 'kniet', { text: 'hockt im Gras und hält sehr still' }],
    ['18:56', 'kocher', 'isst'],
    ['19:42', 'feuer.5', 'sitzt', { text: 'sitzt am Feuer, einen Platz neben Jorin' }],
    ['21:40', 'zelt.innen', 'schlaeft'],
  ]);
  P('viktor', [
    ['5:00', 'rand.rechts', 'wartet'],
    ['9:04', 'feuer.7', 'sitzt', { text: 'sitzt mitten in einer Schulklasse und übt Nahbarkeit' }],
    ['10:38', 'eiche.runde.5', 'klopft', { text: 'klopft an die Eiche und entschuldigt sich leise' }],
    ['11:26', 'eiche.runde.4', 'hoertzu', { text: 'hört einem Vortrag über Regenwürmer zu' }],
    ['12:54', 'honigregal', 'schaut', { versatz: [1, .2], text: 'möchte Honig kaufen und tritt in Mehl' }],
    ['13:11', 'tafel.2', 'isst', { text: 'isst ein Käsebrot, das ihm ein Kind geschenkt hat' }],
    ['13:38', [19.2, 17.0, 3], 'steht', { text: 'muss seine Schuhsohlen vorzeigen' }],
    ['14:22', 'holz.gast.2', 'saegt', { versatz: [-.4, .1], text: 'zieht die lange Säge' }],
    ['15:56', 'tafel.2', 'ruht', { text: 'betrachtet zwei Blasen an den Händen' }],
    ['17:02', 'halt.vor.1', 'wartetbahn', { text: 'wartet auf die Waldbahn und riecht nach Harz' }],
    ['18:12', 'rand.rechts', 'wartet'],
  ]);
  P('mira', [
    ['5:00', 'rand.links', 'wartet'],
    ['6:30', 'eiche.links', 'sammelt', { traegt: 'korb', text: 'findet Pilze im Nebel, nach Geruch' }],
    ['7:42', 'ufer.6', 'sammelt', { traegt: 'korb' }],
    ['8:50', 'ufer.1', 'schaut', { traegt: 'korb', text: 'schaut nach, was Piet heute aus dem Teich holt' }],
    ['9:44', 'feuer.9', 'zeigt', { traegt: 'korb', text: 'zeigt den Kindern, was man essen darf' }],
    ['10:40', 'garten.1', 'erntet', { traegt: 'korb' }],
    ['12:00', 'tafel.7', 'isst', { traegt: 'korb' }],
    ['13:10', 'feuer.6', 'bindet', { traegt: 'korb' }],
    ['14:40', 'herd', 'kocht', { traegt: 'korb', text: 'kocht Suppe in einer fremden Küche und stellt Fragen' }],
    ['16:10', 'garten.3', 'giesst', { traegt: 'giesskanne' }],
    ['17:20', [38.0, 11.4, 3], 'schaut', { text: 'schaut Füchsen zu. Und Leuten' }],
    ['18:50', 'feuer.6', 'kocht', { traegt: 'topf' }],
    ['20:42', 'rand.links', 'wartet', { traegt: 'korb' }],
  ]);
  P('hanne', [
    ['5:00', 'rand.links', 'wartet'],
    ['7:46', 'anschlag', 'notiert', { versatz: [1, .7], traegt: 'klemmbrett', text: 'plant die Dorfversammlung um' }],
    ['8:40', 'tafel.5', 'schreibt', { traegt: 'schluessel', text: 'schreibt Einladungen, der Schlüssel liegt daneben' }],
    ['10:20', 'platz.4', 'zeigt', { traegt: 'klemmbrett', text: 'bewundert einen Fußboden' }],
    ['10:58', 'tafel.5', 'sucht', { text: 'sucht den Schlüssel zum Lindenhaus' }],
    ['12:00', 'eiche.runde.10', 'sucht', { text: 'sucht den Schlüssel an Orten, wo sie nie war' }],
    ['12:44', 'hochsitz.unten', 'steht', { versatz: [.6, 1.6], text: 'fragt Kiki und hört nicht zu' }],
    ['13:44', 'tafel.8', 'ruht', { text: 'hat alle Taschen dreimal umgedreht' }],
    ['15:02', 'platz.4', 'steht', { versatz: [-.4, -1.3], dir: 2, text: 'bittet um einen kleinen Einbruch' }],
    ['16:10', 'anschlag', 'steht', { versatz: [1, .7], text: 'meldet einen Schlüssel als vermisst' }],
    ['17:20', 'tafel.8', 'schreibt', { traegt: 'klemmbrett' }],
    ['18:40', 'feuer.2', 'isst'],
    ['20:38', 'rand.links', 'wartet', { traegt: 'klemmbrett' }],
  ]);
  P('bernd', [
    ['5:00', 'rand.links', 'wartet'],
    ['5:30', [30.2, 6.2, 3], 'sucht', { text: 'sucht im Nebel die Wetterstation' }],
    ['7:02', 'station', 'notiert', { eilig: 1, traegt: 'klemmbrett', text: 'liest die Wetterstation ab. Um 7:04 Uhr' }],
    ['7:26', 'anschlag', 'zeigt', { text: 'streitet mit Hain über die Sichtweite' }],
    ['8:20', 'tafel.4', 'trinkt', { traegt: 'mug' }],
    ['9:06', 'eiche.grab', 'steht', { text: 'besucht die Eiche. Nimmt die Mütze ab' }],
    ['9:38', 'licht.1', 'lichtbrett', { text: 'spielt „Dorf und Wald“ gegen Hain und zieht den Dorfbrunnen vor' }],
    ['10:46', 'honigregal', 'schaut', { versatz: [-.4, 1.7], text: 'untersucht Kratzspuren' }],
    ['11:44', 'tafel.10', 'isst'],
    ['13:20', 'station', 'notiert', { traegt: 'klemmbrett', text: 'rechnet den Samstag aus' }],
    ['14:02', 'honigregal', 'kniet', { versatz: [.1, 1.6], dir: 3, text: 'misst Fußabdrücke mit dem Zollstock' }],
    ['14:46', 'tafel.10', 'schreibt', { text: 'rechnet den Samstag noch einmal aus. Mit Bleistift' }],
    ['16:36', 'anschlag', 'steht', { text: 'wettet mit Hain um einen Kuchen' }],
    ['17:36', [36.2, 12.0, 3], 'schaut'],
    ['18:46', 'feuer.1', 'isst'],
    ['20:44', 'rand.links', 'wartet'],
  ]);
  P('tilde', [
    ['5:00', 'rand.links', 'wartet'],
    ['7:30', 'bienen.1', 'imkert', { text: 'sagt im Nebel jedem Stock einzeln guten Morgen' }],
    ['8:56', 'honigregal', 'stapelt', { traegt: 'honig', text: 'stellt zwölf Gläser hin. Zum letzten Mal gutgläubig' }],
    ['9:40', 'garten.1', 'pflanzt', { text: 'setzt Lavendel und schaut alle zwei Minuten auf' }],
    ['10:40', 'honigregal', 'gruebelt', { text: 'steht vor zehn Gläsern und sagt nichts' }],
    ['11:38', 'tafel.7', 'steht', { text: 'braucht Mehl, aber nicht zum Backen' }],
    ['12:10', 'honigregal', 'streut', { text: 'streut Mehl. Sehr fein, sehr böse' }],
    ['12:29', 'ufer.1', 'zeigt', { eilig: 1, versatz: [.2, 1], text: 'erkennt ihre Gießkanne wieder' }],
    ['13:08', 'honigregal', 'schaut', { text: 'liest Spuren' }],
    ['15:16', 'bienen.1', 'imkert', { text: 'lässt zwei Detektive schmoren' }],
    ['16:22', 'bienen.2', 'steht', { text: 'verhört Juri, freundlich' }],
    ['17:16', [36.6, 9.4, 3], 'schaut', { text: 'schimpft kurz' }],
    ['18:38', 'honigregal', 'sammelt', { text: 'holt noch ein Glas' }],
    ['19:04', [38.8, 8.2, 2], 'redet', { traegt: 'honig', text: 'verschenkt ein Glas und tut streng' }],
    ['20:00', 'feuer.9', 'steht', { text: 'wärmt sich die Hände und ist gut gelaunt. Man merkt es kaum' }],
    ['20:46', 'rand.links', 'wartet'],
  ]);
  P('kiki', [
    ['5:00', 'rand.links', 'wartet'],
    ['5:32', 'hochsitz.oben', 'schaut', { traegt: 'fernglas', text: 'sitzt über dem Nebel wie auf einer Insel' }],
    ['7:20', null, 'notiert'],
    ['8:50', null, 'fernglas'],
    ['10:36', null, 'winkt', { text: 'ruft etwas, das im Kinderlärm untergeht' }],
    ['10:58', null, 'notiert'],
    ['12:13', null, 'winkt', { text: 'winkt zurück' }],
    ['12:24', null, 'isst', { text: 'isst ein Käsebrot auf dem Hochsitz' }],
    ['12:56', null, 'steht', { text: 'lehnt sich über das Geländer und wird überhört' }],
    ['13:50', null, 'fernglas'],
    ['15:30', null, 'liest', { text: 'liest ihr eigenes Notizbuch. Laut' }],
    ['17:10', null, 'fernglas', { text: 'hat den besten Platz für die Füchse' }],
    ['18:30', 'rand.links', 'wartet', { traegt: 'buch' }],
  ]);
  P('piet', [
    ['5:00', 'rand.links', 'wartet'],
    ['5:30', 'steg.ende', 'angelt', { traegt: 'angel', text: 'angelt im Nebel. Die Angel ist kurz zu sehen' }],
    ['8:20', null, 'angelt', { fang: 'kanne', text: 'zieht etwas mit Henkel aus dem Teich' }],
    ['9:30', null, 'angelt'],
    ['11:50', 'ufer.1', 'isst', { text: 'isst und wird schon wieder verhört' }],
    ['13:10', 'ufer.3', 'schlaeft', { pose: 'floor', text: 'schläft unter dem Hut' }],
    ['14:20', 'steg.ende', 'angelt', { traegt: 'angel' }],
    ['16:20', 'garten.2', 'giesst', { traegt: 'giesskanne', text: 'gießt eine Runde für Tilde, ohne es zu sagen' }],
    ['17:24', [34.0, 12.4, 3], 'schaut'],
    ['18:46', 'feuer.8', 'isst'],
    ['20:44', 'rand.links', 'wartet', { traegt: 'angel' }],
  ]);
  P('ole', [
    ['5:00', 'rand.links', 'wartet'],
    ['9:16', 'feuer.11', 'gitarre', { traegt: 'gitarre', text: 'spielt für die Klasse und wird ausgefragt' }],
    ['10:44', 'platz.7', 'gitarre', { traegt: 'gitarre', text: 'spielt vier Takte und streicht zwei' }],
    ['12:02', 'anschlag', 'steht', { versatz: [1.4, -1], traegt: 'gitarre', text: 'fragt zwei Schulkinder nach einem Reim' }],
    ['13:25', 'steg.mitte', 'schreibt', { traegt: 'gitarre', text: 'streicht alle Reime. Alle' }],
    ['14:02', 'tafel.3', 'schreibt', { traegt: 'gitarre' }],
    ['15:34', 'platz.12', 'gitarre', { traegt: 'gitarre' }],
    ['17:22', [39.4, 11.0, 2], 'schaut', { text: 'schaut Füchsen zu. Und Mira' }],
    ['18:40', [36.4, 30.9, 2], 'isst', { traegt: 'gitarre' }],
    ['19:32', null, 'gitarre', { text: 'spielt ein Lied, das sich nicht mehr reimt' }],
    ['20:48', 'rand.links', 'wartet', { traegt: 'gitarre' }],
  ]);
  P('jonte', [
    ['5:00', 'rand.links', 'wartet'],
    ['8:32', 'brotrad', 'steht', { eilig: 1, traegt: 'koffer', text: 'hat einen Bären gesehen' }],
    ['9:42', 'platz.8', 'verteilt', { traegt: 'koffer', text: 'liefert Bretter und eine Warnung' }],
    ['10:40', 'brotrad', 'schraubt', { text: 'baut heimlich ein kleines Windrad' }],
    ['11:14', 'tafel.3', 'steht', { text: 'hilft Hanne suchen, vor allem mit Fragen' }],
    ['12:00', 'tafel.1', 'isst'],
    ['13:06', 'brotrad', 'schraubt', { versatz: [0, .5], text: 'pustet auf sein Windrad und freut sich' }],
    ['13:39', 'laube.gast.1', 'redet', { traegt: 'koffer', text: 'liefert Schrauben und nimmt eine Neuigkeit mit' }],
    ['14:50', 'platz.9', 'zeigt', { text: 'warnt die Baustelle vor einem Bären' }],
    ['15:47', 'tafel.6', 'handy', { text: 'schreibt eine Berichtigung' }],
    ['16:12', 'ring.1', 'steuert', { text: 'redet Knirps gut zu' }],
    ['17:15', [40.0, 9.8, 2], 'foto', { eilig: 1, text: 'fotografiert Füchse, damit es ihm einer glaubt' }],
    ['18:44', 'feuer.11', 'isst'],
    ['20:20', 'rand.links', 'wartet', { eilig: 1 }],
  ]);
  P('yusuf', [
    ['5:00', 'rand.links', 'wartet'],
    ['7:09', [23.6, 27.6, 2], 'verteilt', { traegt: 'brot', text: 'bringt zwei Brote, eins mit Nüssen' }],
    ['8:10', 'tafel.6', 'trinkt', { traegt: 'mug' }],
    ['8:50', [24.8, 31.6, 2], 'redet', { text: 'glaubt Jonte kein Wort' }],
    ['9:36', 'rand.links', 'wartet', { eilig: 1 }],
    ['10:44', 'tafel.10', 'verteilt', { traegt: 'korb', text: 'bringt Brötchen für die Klasse' }],
    ['11:28', 'tafel.8', 'steht', { text: 'gibt Mehl her und ahnt nichts Gutes' }],
    ['12:12', [27.4, 32.4, 1], 'verteilt', { traegt: 'korb', text: 'verteilt Brötchen an der Dorfanzeige' }],
    ['13:06', 'tafel.11', 'schreibt'],
    ['14:10', 'rand.links', 'wartet', { traegt: 'korb' }],
    ['18:20', 'feuer.10', 'isst', { traegt: 'brot', text: 'bringt Brot und schlechte Nachrichten' }],
    ['20:40', 'rand.links', 'wartet', { traegt: 'korb' }],
  ]);
  P('lotte', [
    ['5:00', 'rand.links', 'wartet'],
    ['8:42', 'tafel.3', 'schreibt', { text: 'hält eine sehr leise Klubsitzung ab' }],
    ['10:22', [21.0, 15.2, 2], 'versteckt', { text: 'hockt völlig unauffällig am Honigregal' }],
    ['10:50', 'bau.busch', 'kniet', { traegt: 'honig', eilig: 1, text: 'füttert drei Fuchswelpen und flüstert' }],
    ['11:30', 'ufer.6', 'spuelt', { text: 'spült zwei leere Honiggläser. Sie ist ja keine Verbrecherin' }],
    ['12:16', [20.7, 15.5, 2], 'versteckt', { traegt: 'honig', text: 'stellt heimlich zwei leere Gläser zurück' }],
    ['12:46', 'tafel.9', 'isst', { text: 'isst mit schlechtem Gewissen ihr Pausenbrot' }],
    ['14:22', [19.2, 17.0, 3], 'schaut', { text: 'ermittelt gegen sich selbst' }],
    ['15:20', 'eiche.runde.9', 'gruebelt', { text: 'sucht einen Verdächtigen. Irgendeinen' }],
    ['17:14', [36.7, 7.2, 0], 'zeigt', { text: 'führt die Täter vor' }],
    ['19:56', 'feuer.12', 'isst', { text: 'hat den schwersten Fall ihres Lebens gelöst' }],
    ['20:46', 'rand.links', 'wartet'],
  ]);
  P('juri', [
    ['5:00', 'rand.links', 'wartet'],
    ['8:43', 'tafel.6', 'sitzt', { versatz: [0, .3], text: 'zählt Brotrinden' }],
    ['10:23', [20.2, 16.5, 1], 'schaut', { text: 'steht Schmiere und pfeift falsch' }],
    ['10:51', 'bau.busch2', 'kniet', { traegt: 'honig', eilig: 1, text: 'verfüttert Honigbrot, sehr leise' }],
    ['11:31', 'ufer.6', 'sitzt', { versatz: [-.3, -1], pose: 'floor', text: 'trocknet ein Glas mit dem T-Shirt ab' }],
    ['12:17', [19.7, 16.5, 3], 'schaut', { text: 'wundert sich über den weißen Boden' }],
    ['12:47', 'tafel.12', 'isst', { text: 'isst nur ein Pausenbrot. Es muss ernst sein' }],
    ['14:23', [20.3, 17.3, 3], 'steht', { text: 'hält die Lupe und die Luft an' }],
    ['15:21', 'bienen.2', 'steht', { versatz: [-.1, 1.4], dir: 3, text: 'geht im Kreis und landet immer hier' }],
    ['17:14', [35.4, 7.2, 0], 'kniet', { text: 'stellt die Täter mit Namen vor' }],
    ['19:57', 'feuer.12', 'isst', { versatz: [-1, -.2], text: 'isst wieder zwei Portionen' }],
    ['20:47', 'rand.links', 'wartet'],
  ]);
  P('gesa', [
    ['5:00', 'rand.links', 'wartet'],
    ['7:30', 'platz.2', 'misst', { traegt: 'zollstock' }],
    ['8:16', 'platz.4', 'zeigt', { text: 'verteilt Bodenbretter' }],
    ['9:06', 'platz.3', 'haemmert', { traegt: 'hammer', text: 'nagelt Bodenbretter fest' }],
    ['12:10', 'platz.6', 'isst', { traegt: 'dose' }],
    ['13:10', 'platz.3', 'haemmert', { traegt: 'hammer' }],
    ['15:00', 'platz.3', 'hoertzu', { text: 'soll eine Tür aufbrechen' }],
    ['15:50', 'platz.2', 'misst', { versatz: [.9, -.9], text: 'sucht einen Spalt und findet keinen' }],
    ['16:34', 'rand.links', 'wartet', { traegt: 'hammer', text: 'geht eine Tür öffnen' }],
  ]);
  P('tarek', [
    ['5:00', 'rand.links', 'wartet'],
    ['7:31', 'platz.3', 'misst', { traegt: 'zollstock' }],
    ['8:16', 'platz.5', 'hoertzu'],
    ['9:06', 'platz.11', 'saegt', { traegt: 'saege', text: 'sägt ein Brett. Es passt. Beim ersten Mal' }],
    ['10:46', 'platz.1', 'foto', { text: 'fotografiert eine Fuge' }],
    ['12:03', 'platz.7', 'isst', { traegt: 'dose' }],
    ['12:27', 'spielfeld.1', 'nebelspiel', { text: 'schaut angestrengt nicht hin' }],
    ['13:19', 'platz.1', 'zeigt', { text: 'zeigt Fremden einen Spalt, den es nicht gibt' }],
    ['14:20', 'platz.11', 'saegt', { traegt: 'saege' }],
    ['15:50', 'platz.1', 'steht', { text: 'steht neben einem Brett und wartet, dass es jemand merkt' }],
    ['16:29', 'ring.4', 'steuert', { eilig: 1, text: 'strahlt vor Stolz und lässt Rumpel ringen' }],
    ['17:16', 'rand.links', 'wartet', { traegt: 'brett' }],
  ]);
  P('klaus', [
    ['5:00', 'rand.rechts', 'wartet'],
    ['6:54', 'ufer.4', 'singt', { traegt: 'karte', text: 'singt im Nebel. Es klingt wie Brummen' }],
    ['7:46', 'wegweiser', 'liest', { traegt: 'karte', text: 'liest den Wegweiser und versteht Südost' }],
    ['8:38', null, 'funkloch', { text: 'hält ein Gerät in den Nebel' }],
    ['8:57', 'platz.12', 'liest', { traegt: 'karte', text: 'sucht das Fest auf einer Baustelle' }],
    ['10:06', 'eiche.runde.10', 'foto', { traegt: 'karte', text: 'sucht das Denkmal von gestern' }],
    ['11:58', 'tafel.4', 'isst'],
    ['12:56', 'platz.10', 'schaut', { versatz: [-.4, 1], traegt: 'karte', text: 'sucht einen Spalt, den es nicht gibt' }],
    ['14:46', 'platz.8', 'steht', { traegt: 'karte', text: 'erfährt, dass er der Bär war' }],
    ['16:04', 'tuer.innen', 'steht', { text: 'kennt den Weg. Ausnahmsweise' }],
    ['16:22', 'klo', 'klo'],
    ['16:44', 'rand.hinten', 'wartet', { traegt: 'karte' }],
    ['17:30', 'rand.rechts', 'wartet', UM],
    ['18:00', 'feuer.7', 'isst', { traegt: 'karte', text: 'fragt noch einmal nach dem Fest' }],
    ['20:36', 'rand.rechts', 'wartet', { traegt: 'karte' }],
  ]);
  P('sabine', [
    ['5:00', 'rand.rechts', 'wartet'],
    ['6:54', null, 'schaut', { folgt: 'klaus', abstand: 1.2, dx: -.9, dy: .5, text: 'folgt dem Brummen' }],
    ['11:59', 'tafel.5', 'isst'],
    ['12:58', null, 'schaut', { folgt: 'klaus', abstand: 1.2, dx: -.9, dy: .3, text: 'schaut dahin, wo der Weg wäre' }],
    ['16:04', 'bank.2', 'ruht', { text: 'sitzt auf der Bank und hat keine Eile mehr' }],
    ['16:52', 'rand.hinten', 'wartet'],
    ['17:31', 'rand.rechts', 'wartet', UM],
    ['18:01', 'feuer.7', 'isst', { versatz: [.3, -1.2], text: 'bekommt Suppe, ohne dass jemand Geld will' }],
    ['20:37', 'rand.rechts', 'wartet'],
  ]);
  P('nagel', [
    ['5:00', 'rand.links', 'wartet'],
    ['8:56', [30.6, 28.6, 0], 'zeigt', { traegt: 'klemmbrett', text: 'zählt bis fünf' }],
    ['9:52', null, 'trinkt', { traegt: 'mug', text: 'trinkt zum ersten Mal heute Kaffee' }],
    ['10:25', 'atelier.gast.5', 'schaut', { traegt: 'klemmbrett', text: 'zählt fünf Kinder und elf Pinsel' }],
    ['11:10', [23.4, 38.8, 1], 'steht', { traegt: 'klemmbrett', text: 'zählt bis vier und wird blass' }],
    ['11:54', 'eiche.runde.7', 'steht', { versatz: [-.8, .6], traegt: 'klemmbrett', text: 'lernt etwas über Regenwürmer' }],
    ['12:46', 'anschlag', 'steht', { versatz: [1.8, .4], traegt: 'klemmbrett', text: 'zählt bis fünf und setzt sich fast hin' }],
    ['13:40', [29.9, 62.3, 0], 'redet', { traegt: 'klemmbrett', text: 'fragt ihre Klasse, was man nur sagt, wenn keiner es speichert' }],
    ['14:53', 'rand.links', 'wartet', { traegt: 'klemmbrett' }],
  ]);
  const klasse = (id, feuer, bild, holz, eiche, tafel, wann, still, extra = {}) => P(id, [
    ['5:00', 'rand.links', 'wartet'],
    ['8:5' + wann, feuer, 'sitzt', { text: extra.feuer }],
    ['9:52', null, extra.spiel || 'spielt', { text: extra.spielt }],
    ['10:23', bild, extra.kunst || 'schaut', { text: extra.bild }],
    ['11:10', holz, 'steht', { text: extra.holz }],
    ['11:55', eiche, 'kniet', { text: extra.eiche }],
    ['12:46', 'anschlag', 'isst', { versatz: tafel, text: extra.brot || 'isst ein Brötchen von Yusuf' }],
    ['13:39', ...still],
    ['14:53', 'rand.links', 'wartet'],
  ]);
  klasse('kind1', 'feuer.1', [45.4, 31.0, 0], 'holz.gast.1', 'eiche.runde.1', [.9, 1.4], 6, ['still.4', 'sitzt', { text: 'sitzt in der Stillen Zone und überlegt, was sein Geheimnis ist' }], { feuer: 'sitzt auf einem Stamm und rutscht', spielt: 'wirft Zapfen auf einen Zapfen', bild: 'will wissen, wie viel PS der Roboter hat', holz: 'will die Axt anfassen. Darf nicht', eiche: 'findet Regenwürmer eklig und will sie alle sehen' });
  klasse('kind2', 'feuer.2', 'atelier.gast.2', 'holz.gast.2', 'eiche.runde.2', [2.6, 1.2], 7, ['still.1', 'sitzt', { text: 'hat ausnahmsweise nur eine Frage' }], { feuer: 'hat eine Frage', spielt: 'fragt Viktors Brille aus', spiel: 'redet', bild: 'fragt warum', holz: 'fragt warum', eiche: 'fragt warum' });
  klasse('kind3', 'feuer.3', 'atelier.gast.3', 'holz.gast.3', 'eiche.runde.3', [3.2, .2], 7, ['still.2', 'sitzt', { text: 'zählt die Steine der Stillen Zone. Es sind alle da' }], { feuer: 'zählt die Regeln mit', spielt: 'erklärt anderen das Spiel', spiel: 'zeigt', bild: 'sortiert Pinsel nach Größe', kunst: 'sucht', holz: 'zählt Ringe und verzählt sich nie', eiche: 'schreibt alles mit' });
  P('kind4', [
    ['5:00', 'rand.links', 'wartet'],
    ['8:57', 'feuer.4', 'sitzt', { text: 'sitzt und sagt nichts davon, dass er mal muss' }],
    ['9:52', null, 'spielt'],
    ['10:24', 'atelier.malou', 'leinwand', { text: 'malt einen Dachs. In Lila' }],
    ['11:10', 'holz.mitte', 'steht', { eilig: 1, text: 'muss jetzt wirklich' }],
    ['11:31', 'schreibtisch', 'schaut', { text: 'hat sich in der Tür geirrt. Und in der Etage' }],
    ['12:00', 'klo', 'klo'],
    ['12:23', 'anschlag', 'isst', { versatz: [.2, 2.2], text: 'isst ein Brötchen und denkt an eine Schublade' }],
    ['13:39', [31.5, 61.3, 1], 'sitzt', { pose: 'floor', text: 'sitzt im Gras und muss ausnahmsweise nicht' }],
    ['14:53', 'rand.links', 'wartet'],
  ]);
  klasse('kind5', 'feuer.5', 'atelier.gast.4', [22.2, 38.0, 1], 'eiche.runde.8', [1.6, 2.4], 8, ['still.3', 'sitzt', { text: 'überlegt, ob ein Vogel ein Geheimnis ist' }], { feuer: 'sagt nichts und sieht alles', spielt: 'schaut einem Vogel nach', spiel: 'schaut', bild: 'zeichnet mit, auf ihrem eigenen Papier', kunst: 'notiert', holz: 'schaut nach oben statt auf die Ringe', eiche: 'winkt jemandem ganz oben' });

  /* Neue Zeiten: Atelier, Pflege, Nebelland */
  P('malou', [
    ['5:00', 'rand.links', 'wartet'],
    ['8:46', 'atelier.malou', 'schaut', { text: 'sieht vor lauter Nebel ihr Motiv nicht' }],
    ['9:40', 'atelier.hocker', 'trinkt', { traegt: 'mug', text: 'trinkt Kaffee, bis die Lichtung wieder da ist' }],
    ['10:26', null, 'sitzt', { text: 'sieht zu, wie fünf Kinder an ihr Bild gehen' }],
    ['11:09', 'atelier.malou', 'schaut', { text: 'schaut nach, was sie angerichtet haben' }],
    ['11:41', null, 'lacht', { text: 'lacht, bis die Enten auffliegen' }],
    ['11:58', 'atelier.hocker', 'isst', { text: 'isst ein Brot und kichert noch' }],
    ['12:50', null, 'liest', { item: 'brief', text: 'liest den Brief aus Leipzig noch einmal' }],
    ['14:09', null, 'malt', { text: 'malt ein Schild. Mit der Hand' }],
    ['14:44', 'atelier.malou', 'gruebelt', { text: 'betrachtet ihre rechte Hand' }],
    ['16:10', 'atelier.hocker', 'trinkt', { traegt: 'mug' }],
    ['18:00', 'rand.links', 'wartet'],
  ]);
  P('quast', [
    ['5:00', 'atelier.quast', 'schlaeft', { text: 'schläft unter seiner Plane' }],
    ['7:10', null, 'betrachtet', { text: 'betrachtet Weiß. Es ist sehr viel davon da' }],
    ['9:30', null, 'wartet', { text: 'hat fünf Pinsel hingelegt, falls jemand kommt' }],
    ['10:24', null, 'reicht', { text: 'reicht Pinsel an' }],
    ['10:52', null, 'betrachtet', { text: 'betrachtet einen lila Dachs' }],
    ['10:58', null, 'malt', { text: 'malt einem lila Dachs einen Schatten' }],
    ['11:32', null, 'wartet', { text: 'merkt sich etwas' }],
    ['14:00', null, 'reicht', { text: 'hält einen Pinsel hin, falls ihn jemand will' }],
    ['14:44', null, 'wartet'],
    ['18:10', null, 'deckt', { text: 'zieht sich eine Plane über' }],
    ['18:40', null, 'schlaeft', { text: 'schläft unter seiner Plane. Ein Auge ist offen' }],
  ]);
  P('nele', [
    ['5:00', 'rand.links', 'wartet'],
    ['13:20', 'atelier.gast.1', 'steht', { text: 'braucht ein Schild für die Sprechstunde' }],
    ['14:36', 'holz.gast.3', 'schaut', { traegt: 'brett', text: 'wartet, bis die Säge Pause macht' }],
    ['15:57', [24.4, 24.4, 0], 'steht', { traegt: 'brett', text: 'versorgt zwei Blasen und schaut auf den Rest' }],
    ['16:37', 'rand.links', 'wartet', { traegt: 'brett' }],
  ]);
  const mitNele = { folgt: 'nele', abstand: 1.3, dx: -.3, dy: .9 };
  P('flo', [
    ['5:00', 'rand.links', 'wartet'],
    ['13:20', null, 'wartet', { ...mitNele, dx: -1.6, dy: .8, text: 'hält Abstand zu frischer Farbe' }],
    ['14:36', null, 'fragt', { ...mitNele, text: 'fragt nach dem Schlaf' }],
    ['15:57', null, 'reicht', { ...mitNele, text: 'reicht zwei Pflaster' }],
    ['16:37', null, 'wartet', { ...mitNele }],
    ['17:20', 'rand.links', 'wartet', UM],
  ]);
  P('ida', [
    ['5:00', 'rand.links', 'wartet'],
    ['12:01', 'spielfeld.2', 'nebelspiel', { traegt: 'trompete', text: 'spielt Nebelland. Heute mit fünf Fischen' }],
    ['13:22', 'ufer.4', 'trompete', { traegt: 'trompete', text: 'übt laut. Der Reiher übt mit' }],
    ['15:12', 'laube.gast.4', 'redet', { traegt: 'trompete', text: 'soll zum ersten Mal in ihrem Leben leise spielen' }],
    ['16:12', null, 'trompete', { text: 'spielt einen tiefen Ton für alte Hunde' }],
    ['16:32', 'rand.links', 'wartet', { traegt: 'trompete' }],
  ]);

  /* Welt 2042: Acker, Laube, Haltepunkt */
  P('enno', [
    ['5:00', 'rand.links', 'wartet'],
    ['5:26', 'acker.rand.1', 'huetet', { traegt: 'hirtenstab', text: 'hütet zwölf Roboter, von denen er drei sieht' }],
    ['8:16', 'nebel.rinne', 'schaut', { traegt: 'hirtenstab', text: 'schaut zu, wie aus Nebel Wasser wird' }],
    ['9:16', 'steg.mitte', 'steht', { traegt: 'hirtenstab', text: 'besucht seinen Vater und bereut es fast' }],
    ['10:26', 'acker.reihe.2', 'huetet', { traegt: 'hirtenstab', text: 'geht durch die Kichererbsen und lobt jeden einzeln' }],
    ['12:40', 'acker.wagen', 'schlaeft', { traegt: 'hirtenstab', text: 'hält Mittagsschlaf auf der Stufe vom Bauwagen' }],
    ['14:08', 'acker.reihe.4', 'huetet', { traegt: 'hirtenstab' }],
    ['15:34', 'halt.bank.1', 'ruht', { traegt: 'hirtenstab', text: 'macht Pause vom Aufpassen' }],
    ['16:44', 'acker.rand.2', 'huetet', { traegt: 'hirtenstab', text: 'zählt durch. Zwölf' }],
    ['18:30', 'rand.links', 'wartet', { traegt: 'hirtenstab' }],
  ]);
  P('distel', [
    ['5:00', [62.35, 26.75, 1], 'schlaeft', { text: 'schläft neben der Stufe vom Bauwagen, die Blüte zu' }],
    ['6:20', null, 'steht', { text: 'wartet, bis Enno alle zwölf Namen gerufen hat' }],
    ['6:40', 'acker.reihe.1', 'jaetet', { text: 'jätet im Nebel, nach Gefühl' }],
    ['9:20', 'acker.reihe.3', 'jaetet', { text: 'jätet einzeln, von links nach rechts' }],
    ['12:00', [62.35, 26.75, 1], 'laedt', { text: 'lädt und behält den Schlafplatz von Enno im Blick' }],
    ['13:30', 'acker.reihe.4', 'jaetet', { text: 'jätet leise, weil jemand schläft' }],
    ['15:40', 'acker.reihe.2', 'jaetet', { text: 'jätet, was die anderen übersehen haben. Es ist nichts' }],
    ['18:14', [62.35, 26.75, 1], 'steht', { text: 'zählt durch. Elf, und er' }],
    ['18:40', null, 'schlaeft', { text: 'schläft neben der Stufe vom Bauwagen, die Blüte zu' }],
  ]);
  P('samira', [
    ['5:00', 'rand.links', 'wartet'],
    ['8:32', 'laube.tisch.1', 'arbeitet', { text: 'sagt vierzig KIs Guten Morgen' }],
    ['11:56', 'laube.tisch.2', 'isst', { traegt: 'dose', text: 'isst allein zu Mittag, mit vierzig Leuten im Ohr' }],
    ['12:44', 'laube.tisch.1', 'arbeitet', { text: 'wartet, dass jemand sie etwas fragt' }],
    ['14:02', 'laube.gast.2', 'redet', { versatz: [.55, -.45], text: 'hat eine Woche Urlaub bekommen und versteht es nicht' }],
    ['14:56', 'laube.bank', 'schraubt', { text: 'baut an einer Hörhilfe für einen Dackel' }],
    ['15:30', 'laube.gast.3', 'hoertzu', { text: 'sucht einen Ton, bei dem alte Hunde aufstehen' }],
    ['16:36', 'rand.links', 'wartet'],
  ]);
  P('emil', [
    ['5:00', 'rand.rechts', 'wartet'],
    ['9:40', 'halt.bank.2', 'sitzt', { text: 'ist mit der Kapsel gekommen und schaut, wer noch aussteigt' }],
    ['11:36', 'anschlag', 'redet', { versatz: [3.2, 1.3], text: 'erklärt Kindern, was ein Passwort war' }],
    ['13:39', 'platz.6', 'redet', { text: 'schwärmt von einem Stau' }],
    ['14:42', 'halt.bank.2', 'ruht', { text: 'wartet nicht auf die Bahn. Er sitzt nur gern hier' }],
    ['16:50', 'rand.rechts', 'wartet'],
  ]);

  for (const [id, platz] of [['knirps', [22.9, 47.0, 0]], ['rumpel', [25.0, 48.2, 2]]]) P(id, [
    ['5:00', platz, 'schlaeft'],
    ['8:00', null, 'steht'],
    ['16:40', 'ring.mitte', 'ringt', { siegt: 'rumpel' }],
    ['17:10', platz, 'steht'],
    ['20:30', null, 'schlaeft'],
  ]);

  /* ---------- Früh, im Nebel ---------- */
  S('6:04', 'jorin funk', [
    'funk: Nebel bis zehn, Lindmoor. Auf dem Mond wie immer kein Wetter.',
    '(jorin) Die haben es gut.',
  ]);
  D('6:12', 'runa', ['Ich tu jetzt so, als hätte ich mich verlaufen.', 'Zweiunddreißig Schritte, dann kommt seine Bank.']);
  D('6:10', 'kiki', 'Oben Sonne, unten Suppe. Sechs Baumwipfel und ein Schornstein. Mehr Welt gibt es heute nicht.');
  D('6:30', 'piet', ['Ich seh die Pose nicht. Der Kaiser sieht mich nicht.', 'Gerechter geht es nicht.']);
  D('6:40', 'enno', ['Zwölf hab ich aufs Feld geschickt, drei kann ich sehen.', 'Die finden sich auch blind zurecht. Ich bin eben in einen Eimer getreten.']);
  S('6:38', 'jorin runa', [
    'jorin: Wer ist da?',
    'runa: Rike, die mit dem Zelt. Ich wollte zum Teich.',
    'jorin: Der liegt hinter Ihnen.',
    'runa: Mein Telefon sagt, ich steh schon drin.',
    'jorin: Kaffee?',
    'runa: Gern. Milch, kein Zucker.',
    '(jorin) So hat ihn meine Tochter getrunken. Na ja. Trinken viele so.',
  ]);
  S('6:28', 'bernd kiki', [
    'bernd: Hallo? Ist da wer? Ich such die Wetterstation.',
    'kiki: Hier oben. Sie stehen unter meinem Hochsitz.',
    'bernd: Um sieben muss ich ablesen. Seit 1999 jeden Tag.',
    'kiki: Hain hat die Zahlen doch auch.',
    'bernd: Eben. Wenn ich zu spät komme, höre ich das jahrelang.',
    'kiki: Zwanzig Schritt zurück, dann links. Und laufen Sie.',
    '(kiki) Mich hat einer was gefragt. Nach dem Weg. Zählt trotzdem.',
  ]);
  D('7:12', 'runa', ['Er hatte die zweite Tasse schon dabei.', 'Bevor ich gekommen bin.']);
  D('7:16', 'mira', 'Steinpilz, zwei Schritte links. Den hab ich gerochen. Die Forstdrohne bleibt bei Nebel im Bett.');
  D('7:12', 'bernd', ['7:04 Uhr. Vier Minuten zu spät, zum ersten Mal seit 1999.', 'Und Hain hat es garantiert schon im Protokoll.']);
  D('7:24', 'klaus', ['Nach der Karte sind wir auf tausend Metern. Das erklärt die Wolke.', 'Den Teich erklärt es nicht.']);
  D('7:34', 'sabine', 'Wenn er singt, weiß ich wenigstens, wo er ist.');
  S('7:34', 'jorin yusuf', [
    'yusuf: Zwei Brote. Eins mit Nüssen, eins ohne.',
    'jorin: Ich wollte eins.',
    'yusuf: Deine Linde hat zwei bestellt. Sie und meine Kasse waren sich sofort einig.',
    'jorin: Das mit Nüssen ess ich nicht.',
    'yusuf: Für wen ist es dann?',
    'jorin: Falls sich noch mal wer verläuft.',
    '(yusuf) Zwei Tassen auf der Bank. Ich sage nichts. Ich backe nur.',
  ]);
  D('7:40', 'kiki', ['7:35 Uhr. Zwei Tassen, eine Bank, wenig Text.', 'Kein Vogel. Trotzdem notiert.']);
  S('7:46', 'bernd hain', [
    'bernd: Na los. Was hast du beim Nebel gemessen?',
    'hain: Sichtweite zwanzig Meter.',
    'bernd: Achtzehn.',
    'hain: Ich sehe Sie im Moment gar nicht, Herr Krause.',
    'bernd: Ich steh direkt vor dir.',
    'hain: Dann einigen wir uns auf wenig.',
  ]);
  D('8:10', 'runa', ['Er hat nicht gefragt, woher ich den Weg zur Bank kenne.', 'Er hat gefragt, ob der Kaffee stark genug ist.']);
  S('8:09', 'hanne hain', [
    'hain: Ihre Versammlung am Freitag steht noch im Lindenhaus, Frau Lüders.',
    'hanne: Da steht vor allem Wasser. Wie viel?',
    'hain: Vier Millimeter. Der Saal wird übertragen, 31 Leute sehen gerade zu.',
    'hanne: Beim Tropfen?',
    'hain: Ein Herr aus Kassel schläft dabei ein, schreibt er.',
    'hanne: Dann machen wir die Versammlung eben hier draußen.',
  ]);
  D('8:20', 'tilde', 'Bei Nebel bleiben meine Bienen daheim. Vernünftiger als die meisten Leute.');
  D('8:30', 'klaus', ['Hier steht es doch. Fest, SO.', 'Südost. Endlich mal eine klare Ansage.']);
  D('8:32', 'piet', ['Hat einen Henkel. Hat vorn Löcher.', 'Montag ein Stiefel, gestern der andere, heute eine Gießkanne. Da unten räumt einer auf.']);
  D('8:36', 'jorin', 'Milch, kein Zucker. Den hab ich zehn Jahre keinem mehr so gemacht.');
  S('8:39', 'klaus sabine hain', [
    'klaus: Kein Ton, kein Balken, nichts. Sabine, das ist unser zwölftes Funkloch.',
    'hain: Guten Morgen.',
    'klaus: Ach.',
    'sabine: Es bleibt bei elf, Klaus.',
  ]);
  D('8:44', 'enno', ['Neunhundert Liter haben die Nebelfänger heute Nacht geholt.', 'Alle schimpfen auf das Wetter, und ich steh hier und bin reich.']);
  S('8:36', 'gesa tarek', [
    'gesa: Heute kommt der Boden auf die Bühne. Achtundvierzig Bretter, kein Spalt.',
    'tarek: Die Fräse in Moorbach sägt so was in vier Minuten. Auf ein Zehntel genau.',
    'gesa: Dann hat das Brett aber nie einer angefasst.',
    'tarek: Merkt das wer?',
    'gesa: Wilma tanzt da am Sonntag drauf, in Absätzen. Miss.',
  ]);
  D('9:02', 'kiki', ['Im Nebel hat mein Vogelübersetzer nur „Hä?“ angezeigt.', 'Dann kam die Elster. „Meins.“ Da wusste ich, die Sicht wird wieder gut.']);
  S('9:02', 'jonte yusuf', [
    'jonte: Da vorn am Wegweiser steht ein Bär.',
    'yusuf: Ein Bär.',
    'jonte: Mit Rucksack.',
    'yusuf: Ein Bär mit Rucksack.',
    'jonte: Und gebrummt hat er. Zweistimmig.',
    'yusuf: Jonte, geh heute früh ins Bett.',
  ]);
  S('9:14', 'lotte juri', [
    'juri: Müssen wir heute wieder zu den Füchsen?',
    'lotte: Hast du gesehen, wie dünn der Kleine ist?',
    'juri: Meine KI fragt schon, wofür ich so viel Brot mitnehme.',
    'lotte: Und was hast du gesagt?',
    'juri: Wachstum.',
    'lotte: Gut. Und die leeren Honiggläser spülen wir. Wir sind ja keine Verbrecher.',
  ]);
  S('9:12', 'mira piet', [
    'mira: Zwei Stiefel, und jetzt eine Gießkanne.',
    'piet: Morgen kommt der Garten dazu.',
    'mira: Wem gehört die?',
    'piet: Dem, der am lautesten schreit.',
  ]);
  D('9:10', 'runa', 'Spaten in die Erde, Kopf aus. Zwanzig Zentimeter Humus, da drunter ist es ruhig.');
  D('9:16', 'viktor', 'Klinge empfiehlt mir Nahbarkeit, am besten mit Kindern. Zwischen zehn und elf.');
  D('9:21', 'bernd', 'Morgen, Mädchen. Heute kommen Kinder. Das hätte dir gefallen.');
  D('9:26', 'samira', ['Vierzigmal Guten Morgen, jede Stimme anders.', 'Ich hab sie so eingestellt. Selber schuld.']);
  D('9:30', 'sabine', 'Eine Baustelle mit Musik. Wenn das kein Fest wird, weiß ich es auch nicht.');
  D('9:34', 'malou', 'Nebel. Endlich mal ein Motiv, bei dem ich mit Quast mithalten kann.');

  /* Faden J: ein Hirt und sein Vater */
  S('9:42', 'enno piet', [
    'enno: Morgen, Papa. Beißt was?',
    'piet: Eine Gießkanne. Und du? Arbeiten deine Roboter?',
    'enno: Alle zwölf. Ich hab zugeschaut.',
    'piet: Dann bist du Zuschauer. Von Beruf.',
    'enno: Du guckst seit elf Sommern auf denselben Schwimmer.',
    'piet: Ich bin in Rente. Ich darf das.',
    '..',
    '(enno) Die Hälfte vom Käsebrot hat er mir trotzdem hingehalten.',
  ]);
  D('10:46', 'piet', 'Mein Sohn schaut Robotern beim Jäten zu. Ich schau aufs Wasser. Das ist was völlig anderes.');

  /* ---------- Die Klasse ---------- */
  D('9:06', 'nagel', ['Eins, zwei, drei, vier, fünf.', 'Fünf hin, fünf zurück. Mehr verlange ich nicht vom Leben.']);
  D('9:20', 'kiki', '9:16 Uhr. Fünf Junge, ein Alttier. Laute Art. Zieht mittags wieder ab.');
  S('9:24', 'nagel kind1 kind2 kind3', [
    'nagel: Drei Regeln. Keiner rennt, keiner klettert, und die Ohrstücke kommen in die Dose.',
    'kind1: Und wenn ich was wissen will?',
    'nagel: Dann fragst du einen Menschen.',
    'kind2: Und wenn der es auch nicht weiß?',
    'nagel: Dann wird es interessant.',
    'kind3: Meine hat noch schnell gesagt, hier gibt es Igel.',
    'nagel: Vier Regeln. Keiner hebt den Igel hoch.',
  ]);
  D('9:30', 'kind5', 'Oben in der Eiche ist ein Spalt. Aus dem Spalt guckt ein Schwanz.');
  D('9:36', 'kind4', 'Ich muss mal. Aber es sind gerade Regeln dran.');
  S('9:55', 'viktor kind2 kind1 kind5 klinge', [
    'kind2: Was machen Sie?',
    'viktor: Ich kaufe Bäume.',
    'kind2: Warum?',
    'viktor: Damit andere Leute Tische haben.',
    'kind1: Wie viele haben Sie schon?',
    'klinge: 41.208.',
    'kind5: Und welcher war der schönste?',
    'viktor: Eine Kirsche bei Pirna. Die hab ich stehen lassen.',
  ]);
  S('10:04', 'mira ole', [
    'mira: Die Kinder wollen wissen, welche KI dein Lied geschrieben hat.',
    'ole: Keine. Das ist von mir.',
    'mira: Hab ich auch gesagt. Und um wen geht es?',
    'ole: Um den Teich.',
    'mira: Der Teich hat braune Augen?',
    'ole: Wenn die Sonne so steht.',
  ]);
  D('10:02', 'nagel', 'Kaffee. Im Sitzen. Wenn sich jetzt keiner bewegt, hält das vier Minuten.');
  D('10:00', 'tilde', 'Von hier sieht man das Regal nicht. Aber man sieht, wer so tut, als wäre da kein Regal.');
  D('10:04', 'gesa', 'Er hat gerade ein Brett eingelegt und ist ganz still. Entweder er blutet, oder es passt.');
  D('10:06', 'kind3', 'Mats hat dreimal geworfen, durfte aber nur zweimal. Ich schreib das auf.');
  D('10:10', 'kind4', 'Es geht noch. Es geht noch. Es geht nicht mehr lange.');
  S('10:01', 'bernd hain', [
    'hain: Sie sind heute sehr leise, Herr Krause.',
    'bernd: Der Nebel. Der sitzt noch. Dein Zug.',
    'hain: Eine Birke, direkt vor Ihr Rathaus.',
    'bernd: Da hätte meine Frau auch eine hingesetzt. Die hat immer den Wald genommen.',
    'hain: Ich erinnere mich.',
    '..',
    'hain: Ein Haus Vorsprung. Das Spiel geht an Sie.',
    '(bernd) Gegen sie hab ich nie gewonnen. Kein einziges Mal.',
  ]);
  D('10:14', 'tilde', ['Eine Eichel, mitten im Lavendel. Das war der dritte von den kleinen Pflanzrobotern.', 'Ich lass sie. In hundert Jahren ist das nicht mehr mein Beet.']);
  D('10:20', 'runa', ['„Liebe Kinder, der Regenwurm hat fünf Herzpaare.“', 'Zu traurig. Von vorn.']);
  D('10:24', 'emil', ['Dreißig Jahre lang bin ich hier vorbeigefahren. Mit hundert.', 'Ich wusste gar nicht, dass da ein Wald ist.']);
  D('10:28', 'hanne', 'Kein Spalt im Boden. Kein Loch im Himmel. Heute wird ein guter Tag.');
  S('10:36', 'kiki', ['kiki: He. Hallo. Die Elster hat den Schlüssel.', '(kiki) Zwölf Leute, fünf davon unter zehn. Da hört mich keiner.']);
  S('10:42', 'tarek', ['(tarek) Das Brett passt.', '(tarek) Nein. Warte. Es passt wirklich.', '(tarek) Und keiner schaut her.']);
  D('10:42', 'kind5', ['Der Vogel hat einen Schlüssel.', 'Vögel haben doch gar keine Türen.']);
  S('10:36', 'kind4 quast kind2 malou', [
    'kind4: Das ist der Dachs.',
    'quast: Dachse sind grau.',
    'kind4: Der nicht. Der hat Honig gegessen. Und ganz viele Blaubeeren.',
    'quast: Das hat mir noch keiner gesagt.',
    'kind2: Warum malt die Frau nicht mit?',
    'quast: Sie sagt, ich kann es besser.',
    'kind2: Na und?',
  ]);
  S('11:01', 'kind4 nagel', [
    'kind4: Ich muss mal.',
    'nagel: Seit wann?',
    'kind4: Seit dem Igel.',
  ]);
  D('11:00', 'mira', 'Mats wollte wissen, ob man Fliegenpilze einmal probieren darf. Einmal, ja.');
  D('10:58', 'gesa', 'Er fotografiert den Boden. Ich frag heute Nachmittag. Ein bisschen darf er noch platzen.');
  S('10:58', 'klaus sabine viktor', [
    'klaus: Hier stand doch gestern ein Denkmal.',
    'viktor: Das war ein Rückeroboter. Der hat den Baum vor mir beschützt.',
    'klaus: Mit Erfolg?',
    'viktor: Bis jetzt ja.',
    '(sabine) Ein Denkmal, das nach Hause geht. Und wir sitzen Montag wieder im Büro.',
  ]);
  D('11:02', 'tilde', ['Zwölf Gläser hab ich hingestellt. Zehn stehen da.', 'Gut. Jetzt bin ich nicht mehr traurig. Jetzt bin ich fleißig.']);
  D('11:06', 'yusuf', 'Zwölf Brötchen, fünf Kinder. Im Vorratsstream steht jetzt schon: wird knapp.');
  S('11:12', 'malou quast', [
    'malou: Der Dachs ist ja noch da.',
    'quast: Er hat jetzt einen Schatten.',
    'malou: Einen lila Schatten.',
    'quast: Und zwei Geschwister. Er sah allein aus.',
    '..',
    'malou: Drei lila Dachse. Auf meiner Lichtung.',
    'quast: Soll ich sie wegmachen?',
    'malou: Wehe.',
  ]);
  D('11:14', 'juri', 'Heute hat der kleine Fuchs zuerst mich angeschaut und dann das Brot.');
  D('11:16', 'lotte', ['Die Fuchsmutter humpelt nicht mehr so.', 'Dann ist heute das letzte Mal. Das ist gut. Das ist blöd.']);
  S('11:14', 'tarek ole', [
    'tarek: Hast du kurz Zeit? Ich brauch einen, der sich freut.',
    'ole: Worüber?',
    'tarek: Über das Brett da. Es passt, beim ersten Mal.',
    'ole: Und was sagt Gesa?',
    'tarek: Die hat noch nicht hingeschaut.',
    'ole: Dann freu ich mich leise.',
  ]);
  S('11:17', 'tilde bernd', [
    'bernd: Kratzspuren am Regal. Das war ein Dachs.',
    'tilde: Und der hat den Deckel aufgeschraubt?',
    'bernd: Ein geschickter Dachs.',
    'tilde: Und das Glas mitgenommen, weil er Besuch hat?',
    'bernd: Ich ermittle nur. Ich urteile nicht.',
  ]);
  S('11:24', 'kind4 jorin', [
    'kind4: Ich soll Sie fragen, wo …',
    'jorin: Im Haus. Hinten links.',
  ]);
  S('11:31', 'jorin kind2 kind3 kind1', [
    'jorin: Jeder Ring ist ein Jahr.',
    'kind2: Warum?',
    'jorin: Im Winter schläft der Baum. Das gibt den Strich.',
    'kind3: Der hier ist ganz dünn.',
    'jorin: 2029. Schlechtes Jahr.',
    'kind2: Zu trocken?',
    'jorin: Nein.',
  ]);
  S('11:29', 'hanne jonte', [
    'hanne: Hast du den Schlüssel vom Lindenhaus gesehen?',
    'jonte: Wieso Schlüssel? Türen gehen doch aufs Gesicht.',
    'hanne: Die nicht. Die ist von 1911 und kennt mich nicht.',
    'jonte: Und der Ersatzschlüssel?',
    'hanne: Hängt drinnen. Neben dem Eimer, der um zwölf überläuft.',
    '(jonte) Ein Eimer, der die Stunden zählt. Das ist ja eine Uhr.',
  ]);
  D('11:40', 'samira', ['Alle vierzig sind gerade in einer Besprechung. Ohne mich.', 'Die stand nicht im Kalender.']);
  D('11:46', 'malou', ['Die Enten sind aufgeflogen, so hab ich gelacht.', 'Lila hab ich ihm nie beigebracht.']);
  D('11:55', 'jorin', 'Den Ring hat noch nie einer gesehen. Das Mädchen braucht zwei Minuten.');
  D('11:56', 'kind4', ['Das war kein Klo.', 'Da ist eine Schublade, die geht nicht mehr zu. Lauter Umschläge.', 'Und auf allen steht derselbe Name.']);
  S('11:54', 'tilde yusuf', [
    'tilde: Ich brauche Mehl.',
    'yusuf: Was backst du?',
    'tilde: Gerechtigkeit.',
    'yusuf: Vollkorn oder fein?',
    'tilde: Fein. Man soll die Zehen sehen.',
  ]);
  D('12:02', 'quast', 'Neun Sekunden. Das ist ihr längstes Lachen, seit ich zähle. Ich brauche mehr Lila.');
  D('12:04', 'nagel', 'Vier. Eins, zwei, drei, vier. Der fünfte ist auf dem Klo. Seit einer halben Stunde. Ganz ruhig.');
  S('12:13', 'kiki', ['(kiki) Eine schaut hoch. Eine winkt.', '(kiki) Ich winke zurück. Das kommt ins Buch.']);
  S('12:15', 'runa kind1 kind2 kind3', [
    'runa: In einer Handvoll Erde wohnen mehr Tiere als Leute in ganz Thüringen.',
    'kind1: Eklig.',
    'runa: Ja, oder?',
    'kind2: Und wenn einer den Baum wegmacht?',
    'runa: Dann müssen die alle umziehen.',
    'kind3: Wohin denn?',
    'runa: Das müsstet ihr mal den Herrn da fragen.',
    '(viktor) Muss sie dabei so nett gucken.',
  ]);
  D('12:22', 'kind5', 'Die auf dem Hochsitz hat den Vogel auch gesehen. Man merkt das, wie sie winkt.');
  S('12:20', 'mira bernd', [
    'mira: Kennst du die Rike von irgendwoher?',
    'bernd: Ich kenne viele.',
    'mira: Das war keine Antwort.',
    'bernd: Nein.',
    'mira: Du schreibst sonst jedes Zehntel auf.',
    'bernd: Manches misst man besser nicht nach.',
  ]);
  D('12:47', 'viktor', ['Mehr Tiere in einer Hand als Leute in Thüringen.', 'Klinge, gibt es dafür eine Zeile im Vertrag?']);
  D('12:48', 'bernd', 'Sie fragt genauer als Hain. Ich ess jetzt mein Brot und schau in die andere Richtung.');

  /* Faden L: Emil und die Tankstelle */
  S('13:00', 'emil kind2 kind3', [
    'emil: Junger Mann, wissen Sie, was eine Tankstelle war?',
    'kind2: Ein Laden für Tanks?',
    'emil: Da gab es Benzin. Das war mal winziges Meeresgetier, hundert Millionen Jahre alt.',
    'kind3: Und was macht man damit?',
    'emil: Anzünden, im Auto. Jeden Morgen.',
    'kind2: Warum?',
    'emil: Um Brötchen zu holen.',
    '(kind3) Das denkt er sich aus.',
  ]);

  /* ---------- Mehl ---------- */
  D('12:04', 'juri', 'Mein Glas quietscht. Lottes nicht. Ihres ist noch nicht sauber.');
  D('12:17', 'tarek', 'Sie isst. Sie schaut auf den Boden. Sie schaut auf mein Brett. Sie isst weiter.');
  D('12:22', 'tilde', 'Einmal ums Regal. Und eine Bahn zum Weg. Und jetzt gehe ich ganz harmlos weg.');
  D('12:24', 'jorin', 'Sieben Eier gekocht. Für wen denn.');
  D('12:30', 'gesa', 'Die Zahl der Bretter stimmt. Die Zahl der Finger auch. Guter Vormittag.');
  D('12:30', 'klaus', 'Eier. Jeden Tag ein anderes Gericht, und nie eine Rechnung. Sehr merkwürdiges Hotel.');
  D('12:38', 'juri', ['Warum ist der Boden hier weiß?', 'Schnee? Im August?']);
  D('12:40', 'sabine', ['Südost, sagt er. Seit heute früh laufen wir nach Südost.', 'Und jedes Mal kommen Eier.']);
  D('12:40', 'lotte', 'Gläser stehen. Deckel zu, Etikett nach vorn. So gehört sich das. Nichts wie weg.');
  S('12:42', 'ida tarek', [
    'tarek: Da sind Fische aus Licht. Die werfen mit Brötchen.',
    'ida: Das ist die Schulklasse. Fünf Stück, stimmt genau.',
    'tarek: Und dahinter?',
    'ida: Nicht hinschauen. Das ist der Wal.',
    '...',
    'tarek: Ich schau gar nicht.',
    'ida: Du hast gezwinkert.',
    'tarek: Das war die Linse.',
  ]);
  S('12:44', 'tilde piet', [
    'tilde: Das ist meine Gießkanne.',
    'piet: Die lag im Teich.',
    'tilde: Seit sechs Jahren such ich die. Wer Kannen nimmt, der nimmt auch Honig.',
    'piet: Ich nehme nichts. Ich ziehe nur.',
    'tilde: Schuhe hoch.',
    'piet: Schlamm. Sauberer, ehrlicher Schlamm.',
  ]);
  S('13:02', 'ole kind1 kind5', [
    'ole: Kurze Fachfrage. Was reimt sich auf Mira?',
    'kind1: Was sagt denn deine KI?',
    'ole: Vampira.',
    'kind5: Muss sich das reimen?',
    'ole: Ein Lied reimt sich eben.',
    'kind5: Das von meiner Oma nicht. Das ist das schönste.',
  ]);
  S('13:04', 'kind4 nagel', [
    'nagel: Finn. Wo warst du so lange?',
    'kind4: Oben im Haus. Da ist eine Schublade voller Briefe.',
    'nagel: An fremde Schubladen geht man nicht.',
    'kind4: Die war doch offen. Alle an dieselbe.',
    'nagel: Dann hat er sie wohl sehr gern.',
  ]);
  D('13:04', 'viktor', 'Zwölf Gläser Honig, kein Verkäufer und ein weißer Boden. Seltsamer Laden.');
  S('13:06', 'hanne kiki', [
    'hanne: Kiki, liegt da oben vielleicht ein Schlüssel?',
    'kiki: Hier nicht. Aber ich weiß, wer ihn …',
    'hanne: Wenn du einen siehst, ruf einfach.',
    'kiki: Ich hab gerufen. Um 10:35 Uhr, zweimal.',
    'hanne: Das kann nicht sein. Um 10:35 Uhr hatte ich ihn noch.',
    '(kiki) Ja. Genau bis dahin.',
  ]);
  D('13:10', 'jorin', 'Heute hat mich einer elfmal warum gefragt. Ich hab alle elf gewusst.');
  S('13:22', 'runa linde', [
    'runa: Wie geht es ihm? Ehrlich.',
    'linde: Er trägt jeden Morgen zwei Tassen Kaffee raus. Seit du weg bist.',
    'runa: Und wer trinkt die zweite?',
    'linde: Er. Wenn sie kalt ist.',
    '..',
    'runa: Warum erzählst du mir das?',
    'linde: Weil du gefragt hast. Das tut hier sonst keiner.',
  ]);
  D('13:28', 'tilde', ['Fußspuren. Kleine. Hin und zurück.', 'Und zwölf Gläser. Zwei davon leer. Und gespült.', 'Was ist denn das für ein Dieb.']);
  S('13:32', 'tarek klaus sabine', [
    'tarek: Schauen Sie mal. Kein Spalt.',
    'klaus: Wo?',
    'tarek: Eben.',
    'sabine: Das ist wirklich sehr schön.',
    'klaus: Ich sehe überhaupt nichts.',
    'tarek: Ja. Genau das ist es ja.',
  ]);
  D('13:36', 'malou', ['Die Galerie will zwölf Bilder von Quast, bis September.', 'Sehr höflicher Brief. Mein Name ist sogar richtig geschrieben.']);
  D('13:36', 'yusuf', ['Zwei Pfund Mehl für Gerechtigkeit.', 'Das setze ich unter Sonstiges.']);
  D('13:36', 'jonte', ['Man pustet, und es dreht sich. Zwölf Volt, wenn man nicht aufhört.', 'Mir ist ein bisschen schwindlig.']);
  D('13:44', 'mira', ['Bernd misst nicht nach. Bernd.', 'Dann stimmt es also.']);
  D('13:44', 'bernd', ['Schwüle Samstag früh, Druck fällt ab Mittag. Plus Knie.', 'Neunzehn Uhr. Und ein paar Zerquetschte.']);
  D('13:50', 'gesa', 'Hammer, Nagel, Hammer, Nagel. Der einzige Beruf, bei dem man am Ende drauf tanzt.');
  S('13:56', 'tilde viktor', [
    'tilde: Schuhe zeigen.',
    'viktor: Wie bitte?',
    'tilde: Beide. Von unten.',
    'viktor: Das ist Mehl. Darunter war mal ein Lackschuh.',
    'tilde: Zu groß. Sie können gehen.',
    '(viktor) Schade. Honig hätte zu mir gepasst.',
  ]);
  D('13:56', 'ole', ['Muss sich das reimen. Nein. Muss es nicht.', 'Ich hab einen halben Block Papier umsonst gequält.']);

  /* Faden M: Die Klasse in der Stillen Zone */
  S('14:04', 'nagel kind1 kind2 kind3 kind4 kind5', [
    'nagel: Hier hört kein Gerät mit. Was würdet ihr nur sagen, wenn keiner es speichert?',
    '..',
    'kind1: Ich mag gar keine Traktoren mehr. Ich trau mich nur nicht, es meiner KI zu sagen.',
    'kind4: Ich hab heute den ganzen Vormittag gemusst.',
    'kind3: Ich zähl immer alles, weil ich Angst hab, dass einer fehlt.',
    'nagel: Ich auch, Greta.',
    'kind5: Den Schlüssel von der Frau mit dem Klemmbrett hat ein Vogel.',
    'kind2: Und Sie, Frau Nagel?',
    '...',
    'nagel: Ich stimme am Freitag für den Verkauf. Und ich mag den Baum.',
  ]);
  D('14:54', 'nagel', ['Linh weiß, wo der Schlüssel ist. Und ich darf es keinem sagen.', 'Was in der Stillen Zone gesagt wird, bleibt da. Meine eigene Regel.']);
  D('14:58', 'kind2', 'Alle haben was gesagt. Ich hab nur gefragt. Das hat keiner gemerkt.');
  D('15:00', 'kind1', 'Kein Igel. Den ganzen Tag kein Igel. Die hat uns reingelegt.');
  D('15:04', 'kind3', 'Achtundvierzig Ringe, vier Regeln, ein Kind kurz verschwunden. Das wird ein langer Aufsatz.');
  D('15:07', 'nagel', ['Fünf. Fünf. Es sind fünf.', 'Und einer hat Kaugummi im Haar. Das ist morgen.']);

  S('14:02', 'nele malou quast', [
    'nele: Ich brauch ein Schild für morgen. Sprechstunde, in groß.',
    'quast: Vierzig Sekunden.',
    'malou: Nein. Gib her. Das mach ich.',
    '....',
    'nele: Das S ist schief.',
    'malou: Ja.',
    'nele: Sieht aus, als müsste es selber hin. Lass das so.',
  ]);
  D('14:14', 'ida', 'Der Reiher hat geantwortet. Einen halben Takt zu spät. Dann sind wir ja zusammen pünktlich.');
  D('14:16', 'hanne', 'Hosentasche, Westentasche, Klemmbrett. Und noch mal von vorn. Er war doch eben noch da.');
  S('14:06', 'emil klaus sabine', [
    'emil: Tiefbauamt? Dann kennen Sie die Ringstraße in Leipzig.',
    'klaus: Kennen? Die dritte Spur ist von mir.',
    'emil: Da hab ich im Stau gestanden. Mit Fahrschülern, jeden Freitag.',
    'klaus: Das war so nicht geplant.',
    'sabine: Heute stehen da Kirschbäume, Klaus. In deiner Spur.',
    'emil: Schade eigentlich. Im Stau haben die Leute wenigstens mal geredet.',
  ]);
  /* Faden K: Die Firma kommt klar */
  S('14:17', 'samira jonte', [
    'samira: Meine Firma hat heute über mich abgestimmt.',
    'jonte: Die vierzig KIs? Bist du gefeuert?',
    'samira: Schlimmer. Ich hab eine Woche Urlaub. Vierzig zu null.',
    'jonte: Ist doch nett.',
    'samira: Ich hab gefragt, wer so lange entscheidet. Da waren alle sehr höflich.',
    'jonte: Und?',
    'samira: Die entscheiden längst selber. Die haben mich nur gefragt, damit ich mich freue.',
  ]);
  D('15:07', 'jonte', ['Samira ist gefeuert. Nein, falsch. Samira hat frei.', 'Das klingt halt beides gleich.']);
  S('14:24', 'tilde bernd', [
    'bernd: Größe zweiunddreißig. Und Größe einunddreißig.',
    'tilde: Also zwei Dachse.',
    'bernd: Mit Schnürsenkeln.',
    'tilde: Ich weiß, Bernd.',
    'bernd: Und was machst du jetzt?',
    'tilde: Ich beauftrage zwei Detektive.',
  ]);
  D('14:40', 'hanne', 'Alle drei Stunden der Eimer. Jetzt ist es fünf Stunden her. Man hört es fast bis hier.');
  D('14:40', 'tarek', 'Zweites Brett. Zwei Millimeter daneben. Gut. Dann war das andere kein Zufall, sondern Glück.');
  D('14:50', 'malou', 'Zwölf Buchstaben. Beim S hat die Hand gezittert, beim zweiten E nicht mehr.');
  S('14:48', 'tilde lotte juri', [
    'tilde: Ihr seid doch Detektive. Findet mir den Honigdieb.',
    'juri: Wir nehmen den Fall nicht.',
    'lotte: Wir nehmen ihn.',
    'tilde: Ich zahle ein Glas. Bis sechs Uhr will ich ihn sehen.',
    'juri: Lebendig?',
    'tilde: Das wäre mir am liebsten.',
    '(juri) Wir sind geliefert.',
  ]);

  /* ---------- Nachmittag ---------- */
  S('14:56', 'jorin viktor', [
    'jorin: Fassen Sie mal da an.',
    'viktor: Ich?',
    'jorin: Nicht drücken. Ziehen.',
    'viktor: Das hat mein Vater auch immer gesagt.',
    'jorin: Was hat er gemacht?',
    'viktor: Tische. Verkauft hat er kaum einen.',
    'jorin: Warum?',
    'viktor: Er fand sie zu schön.',
  ]);
  D('15:24', 'jorin', 'Der Mann zieht sauber. Hat ihm nur noch keiner gesagt.');
  S('15:00', 'mira linde', [
    'mira: Linde, könntest du eigentlich sprechen wie Svea?',
    'linde: Ja. Die Aufnahmen liegen oben in einem Karton, seit 2031. Man nennt das Nachstimme.',
    'mira: Und er hat nie reingehört?',
    'linde: Er hat den Karton nie aufgemacht. Und mich gebeten, es nie zu versuchen.',
    'mira: Karl redet jeden Abend mit seinem toten Bruder. Dem hilft das.',
    'linde: Ja. Und Jorin hilft es, dass der Karton zu ist.',
  ]);
  S('15:35', 'mira linde', [
    'mira: Linde, wer ist diese Rike?',
    'linde: Eine gute Frage. Ich darf sie nicht beantworten.',
    'mira: Dann ist es eine sehr gute. Weiß er es?',
    'linde: Frag mich was Leichtes.',
    'mira: Wo ist das Salz?',
    'linde: Zweites Fach. Hinter den Nudeln.',
  ]);
  D('15:10', 'piet', 'Angeln ist wie verdächtig sein. Man sitzt da und wartet, ob einer zieht.');
  D('15:10', 'ole', ['Am Ufer, da wartet sie. Mit einem Korb.', 'Fertig. Das ist die ganze Strophe. Ich fass die nicht mehr an.']);
  S('15:21', 'jonte klaus sabine', [
    'jonte: Haben Sie heute früh am Wegweiser gebrummt?',
    'klaus: Ich singe beim Wandern.',
    'sabine: Er brummt.',
    'jonte: Mit dem Rucksack da?',
    'klaus: Selbstverständlich.',
    'jonte: Dann sind Sie der Bär.',
    'sabine: Das sag ich ihm seit vierzig Jahren.',
  ]);
  S('15:22', 'hanne gesa', [
    'hanne: Kannst du eine Tür aufmachen?',
    'gesa: Klar.',
    'hanne: Ohne Schlüssel?',
    'gesa: Auch.',
    'hanne: Ohne dass man es hinterher sieht?',
    'gesa: Nein.',
    'hanne: Gut. Dann so.',
  ]);
  D('15:30', 'runa', 'Zwei Tassen. Zehn Jahre. Das sind siebentausenddreihundert Tassen, und die Hälfte kalt.');
  S('15:32', 'nele jorin flo', [
    'nele: Morgen ist Sprechstunde. Da hinten auf der Wiese.',
    'jorin: Mir fehlt nichts.',
    'flo: Darf ich fragen, wie Sie schlafen?',
    'jorin: Im Liegen.',
    'nele: Ab zehn. Falls dir doch noch was einfällt.',
    '(nele) Im Liegen. Wie lange, hat er nicht gesagt.',
  ]);
  D('15:44', 'kiki', ['Der Honig: Montag 10:49 Uhr, Dienstag 10:51 Uhr, heute 10:48 Uhr. Immer dieselben zwei.', 'Ich könnte das jetzt laut vorlesen.', 'Ich lese es jetzt laut vor. So. Keiner.']);
  S('15:44', 'samira ida', [
    'samira: Du bist die mit der Trompete, oder? Kannst du mal einen tiefen Ton spielen?',
    'ida: Wofür?',
    'samira: Ich baue Hörhilfen für alte Hunde. Das Startzeichen soll klingen wie Heimkommen.',
    'ida: Können das Ihre KIs nicht?',
    'samira: Die sagen, der Ton stimmt. Aber mir kommen dabei keine Tränen.',
    'ida: Eigentlich bin ich eher laut.',
    'samira: Das weiß ich. Ich arbeite hier seit Mai.',
  ]);
  D('15:50', 'lotte', ['Der Dachs hat ein Alibi. Der schläft am Tag.', 'Der Bär ist Klaus. Piet hat Schlamm.', 'Es bleiben immer nur dieselben zwei übrig.']);
  D('15:56', 'jonte', 'An alle: Es war kein Bär. Es war ein Klaus. Bitte weitersagen, sonst macht das keiner.');
  D('16:02', 'juri', ['Wenn ich ganz langsam von Tilde weggehe, merkt sie es nicht.', 'Warum komm ich dann immer wieder her?']);
  S('16:04', 'emil enno sieben', [
    'emil: Ich war Fahrlehrer. Ich suche noch einen, der es richtig lernen will.',
    'enno: Wozu? Die Bahn kommt doch von allein.',
    'emil: Eben. Wann haben Sie zuletzt etwas gelenkt?',
    'enno: Heute früh. Zwölf Roboter, mit dem Stab. Die wären auch ohne mich abgebogen.',
    'sieben: Die Kapsel nach Moorbach hat zehn Minuten Verspätung.',
    'enno: Ist was passiert?',
    'emil: Nein. Das sagt sie, weil wir gerade so gut sitzen.',
  ]);
  D('16:42', 'emil', ['Der Hirt will nicht. Die Kinder dürfen nicht.', 'Es muss doch noch einer lenken wollen.']);
  S('16:06', 'gesa tarek', [
    'gesa: Welches Brett ist von dir?',
    'tarek: Das hier.',
    'gesa: Da ist kein Spalt.',
    'tarek: Nein.',
    'gesa: Passt.',
    'tarek: Kannst du das noch mal sagen?',
    'gesa: Da kommt das Handsiegel drauf. Deins, nicht meins.',
  ]);
  D('16:10', 'ole', 'Ohne Reim klingt es, als hätte ich es einfach gesagt. Das ist ja das Gefährliche.');
  S('16:13', 'flo viktor nele', [
    'flo: Zwei Blasen. Darf ich?',
    'viktor: Die hab ich mir heute selbst verdient.',
    'flo: Herzlichen Glückwunsch.',
    'nele: Sie sind ganz grau um die Nase.',
    'viktor: Das ist Leipzig. Das geht nicht ab.',
  ]);
  D('16:20', 'sabine', ['Er war der Bär. Und er ist stolz drauf.', 'Vierzig Jahre. Und dann so was.']);
  S('16:22', 'jorin linde', [
    'linde: Du könntest die Camperin zum Essen einladen.',
    'jorin: Heute ist Feuer.',
    'linde: Da sitzt man auch nebeneinander.',
    'jorin: Und muss nicht reden.',
    'linde: Das ist der Vorteil von Feuer.',
  ]);
  D('16:34', 'klaus', 'Hinten links. Das ist der einzige Weg, den ich hier auswendig kann.');
  S('16:36', 'viktor klinge', [
    'klinge: Sie haben 48 Minuten gesägt. Unbezahlt.',
    'viktor: Ja.',
    'klinge: Soll ich das in Rechnung stellen?',
    'viktor: Wem denn?',
    'klinge: Das habe ich noch nicht ermittelt.',
    '(viktor) Zwei Blasen. Mein Vater hatte immer welche. Ich nie.',
  ]);
  S('16:38', 'hanne hain', [
    'hanne: Ich möchte einen Schlüssel als vermisst melden.',
    'hain: Zu welcher Tür?',
    'hanne: Zu der, die Gesa gleich aushängt.',
    'hain: Dann brauchen Sie ihn doch nicht mehr.',
    'hanne: Trotzdem. Es war ein schöner Schlüssel.',
  ]);
  D('16:44', 'runa', ['Was pfeife ich da eigentlich.', 'Ach. Das. Na, hier hört es ja keiner.']);
  D('16:44', 'mira', ['Linde weiß, wer Rike ist, und darf es nicht sagen.', 'Eine Fremde, die im Nebel seine Bank findet. Hm.']);
  D('16:44', 'flo', 'Vier Leute gefragt. Dreimal gehört: Mir fehlt nichts. Morgen nehmen wir uns mehr Zeit.');
  D('16:46', 'gesa', 'Brecheisen, Ölkanne, Taschentücher. Die sind für Hanne.');
  D('16:46', 'samira', 'Eine Woche Urlaub. Was zieht man da an?');
  S('16:46', 'jonte tarek', [
    'jonte: Du grinst. Was ist?',
    'tarek: Sie hat Passt gesagt.',
    'jonte: Zu dir?',
    'tarek: Zu einem Brett. Aber von mir.',
    'jonte: Dann lass ich Rumpel heute gewinnen.',
    'tarek: Lass das. Das merkt der.',
    '..',
    'jonte: Zu spät. Knirps liegt schon.',
  ]);
  S('16:48', 'tilde juri', [
    'tilde: Du hast Mehl am Rucksack.',
    'juri: Das ist Kreide.',
    'tilde: Leck mal dran.',
    'juri: Mehl.',
    'tilde: Und was sagt Lotte dazu?',
    'juri: Sie sagt, ich soll nichts sagen.',
    'tilde: Dann sag nichts. Zeig es mir. Um sechs.',
  ]);
  D('16:52', 'piet', 'Eine Kanne für Tildes Salbei. Sie muss es ja nicht wissen. Sie weiß es sowieso.');
  S('17:06', 'bernd hain', [
    'bernd: Samstag kommt Regen.',
    'hain: Das sage ich seit heute früh.',
    'bernd: Aber wann? Auf die Minute.',
    'hain: 19:16 Uhr.',
    'bernd: 19:12.',
    'hain: Was ist der Einsatz?',
    'bernd: Ein Kuchen. Von Yusuf.',
    'hain: Ich kann keinen Kuchen essen.',
    'bernd: Dann hast du ja nichts zu verlieren.',
  ]);
  D('17:10', 'viktor', 'Vier Sätze hat Brackel heute gesagt. Am Stück. Das glaubt mir in Leipzig keiner.');
  D('17:20', 'ole', 'Alle laufen zum Fuchsbau. Lotte hat gesagt: Vollversammlung. Und zwar leise.');
  S('17:24', 'malou quast', [
    'quast: Morgen das vierte für Leipzig?',
    'malou: Stell mir erst mal eine leere Leinwand hin.',
    'quast: Und welche Farbe zuerst?',
    'malou: Weiß ich nicht.',
    'quast: Weiß ist sie schon.',
  ]);
  D('17:30', 'kiki', ['Jetzt kommen sie alle. Und keiner schaut hoch.', 'Ich weiß es seit Montag. Aber die Kleine zittert so. Die sollen das selber.']);
  S('17:38', 'viktor klinge sieben', [
    'klinge: Ich habe eine Ruhekapsel gebucht. Keine Ansprache bis Moorbach.',
    'sieben: Dann sag ich es noch schnell hier draußen. Sie riechen nach Harz.',
    'viktor: Ich hab gesägt. Mit der Hand.',
    'sieben: Zeigen Sie mal. Oh. Das sind ja echte Blasen.',
    'klinge: Der Buchwert ist null.',
    'viktor: Klinge, bestell die Ruhe wieder ab.',
  ]);
  D('17:36', 'hanne', 'Einladung zur Versammlung. Ort: hier. Dach: keins. Tagesordnung: Dach.');
  D('17:46', 'malou', 'Er hat vorhin einen Witz gemacht. Oder er hat es ernst gemeint. Bei mir weiß man es ja auch nie.');
  D('18:10', 'enno', ['Zuschauer von Beruf. Dabei hab ich heute Klette aus einer Furche gehoben.', 'Sie wäre auch allein rausgekommen. Es hätte nur länger gedauert.']);

  /* ---------- Der Bau ---------- */
  S('17:50', 'juri lotte', [
    'juri: Kommen wir ins Gefängnis?',
    'lotte: Wir sind acht und neun.',
    'juri: Gibt es eins für Kinder?',
    'lotte: Ja. Schule.',
  ]);
  S('18:04', 'lotte juri tilde', [
    'lotte: Fall gelöst. Da sind die Diebe. Eins, zwei und drei.',
    'tilde: Ihr habt meinen Honig an Füchse verfüttert?',
    'juri: Mit Brot. Der Kleine mag nur die Rinde.',
    'lotte: Die Mutter hat gehumpelt. Da hat ihnen keiner was gebracht.',
    'tilde: Sechs Gläser. Und ihr habt kein Wort gesagt.',
    'juri: Zwei haben wir gespült.',
    '..',
    'tilde: Welcher ist der mit der Rinde?',
  ]);
  D('18:12', 'mira', 'Tilde schimpft im Flüsterton. Wegen der Füchse. Die wird mir noch richtig weich.');
  D('18:20', 'jorin', ['Diese Rike lacht. Und ich dreh mich um.', 'Warum dreh ich mich da um?']);
  D('18:28', 'runa', ['Hier hab ich auch mal gehockt. Mit Käserinde.', 'Er hat es gewusst und nie was gesagt. Das kann er ja.']);
  S('18:10', 'bernd piet', [
    'bernd: Also doch kein Dachs.',
    'piet: Und kein Angler.',
    'bernd: Ich hab das nie behauptet.',
    'piet: Tilde schon.',
    'bernd: Wie war es, verdächtig zu sein?',
    'piet: Man wird mal gefragt, wie es einem geht.',
  ]);
  D('18:14', 'jonte', 'Drei Füchse, scharf, von vorn. Und keiner glaubt mir, dass das Foto echt ist.');
  D('18:10', 'ole', 'Sie schaut die Füchse an. Ich schau die Füchse an. Ich schau wirklich nur die Füchse an.');
  S('19:28', 'tilde lotte juri', [
    'tilde: Das Glas ist für euch. Nicht für die.',
    'juri: Und was kriegen die?',
    'tilde: Morgen Rinde. Ohne alles. Ich hab altes Brot.',
    'lotte: Dann sind Sie jetzt im Klub.',
    'tilde: Was kostet das?',
    'juri: Nichts. Man muss nur schweigen können.',
    '(tilde) Zweiundsiebzig, und zum ersten Mal in einem Klub.',
  ]);

  /* ---------- Am Feuer ---------- */
  S('19:06', 'hanne yusuf', [
    'yusuf: Das Lindenhaus ist offen. Gesa hat die Tür ausgehängt.',
    'hanne: Und der Eimer?',
    'yusuf: Voll. Daneben auch.',
    'hanne: Dann kann jetzt jeder rein.',
    'yusuf: Was soll da einer klauen? Das Loch?',
  ]);
  S('19:10', 'klaus sabine bernd', [
    'klaus: Wir suchen das Fest im Lindenhaus. Ist das heute?',
    'bernd: Sonntag. Und nicht da. Da steht das Wasser im Saal.',
    'sabine: Ein Wasserfest, Klaus.',
    'klaus: Ich hab keine Badehose dabei.',
    'bernd: Gummistiefel reichen.',
  ]);
  D('19:34', 'bernd', 'Neunzehn Uhr zwölf. Das spür ich im Knie. Hain hat kein Knie.');
  D('19:20', 'piet', 'Drei Tage, drei Sachen. Wenn morgen nichts kommt, bin ich beleidigt.');
  S('19:52', 'mira ole', [
    'mira: Es reimt sich nicht mehr.',
    'ole: Nein.',
    'mira: Besser so.',
    'ole: Ja?',
    'mira: Jetzt klingt es, als würdest du es ernst meinen.',
    '(ole) Ernst, hat sie gesagt. Ich hätte fast gesagt, für wen.',
  ]);
  D('19:46', 'jonte', ['Yusuf hat gefragt, ob ich beim Basteln eine Lampe brauche.', 'Er hat es also gesehen. Mist. Nett.']);
  D('19:44', 'yusuf', 'Unter Jontes Decke dreht sich was. Ich hab nur gefragt, ob er Licht braucht.');
  D('19:56', 'jorin', 'Einen Platz hat sie zwischen uns frei gelassen. Genau einen. Das macht man bei fremden Leuten so.');
  D('19:58', 'runa', 'Er legt Holz nach, wenn es noch gar nicht nötig ist. Das hab ich von ihm.');
  D('20:16', 'lotte', ['Vor Gericht hätte ich uns verteidigt.', 'Ich hätte gewonnen.']);
  D('20:18', 'juri', 'Honigbrot. Mit Rinde. Die Rinde heb ich auf.');
  D('20:18', 'hanne', ['Ein Loch, eine kaputte Tür, kein Schlüssel. Und übermorgen stimmen wir ab.', 'Und keiner hier weiß, was richtig ist. Ich schon gar nicht.']);
  D('20:14', 'tilde', 'Zwölf Gläser morgen. Nein. Dreizehn. Eins für den Klub.');
  D('20:16', 'klaus', 'Hier sagt keiner Nein, wenn man sich dazusetzt. Das steht auf keiner Karte.');
  D('20:20', 'sabine', 'Nächstes Mal packe ich ihm doch die Badehose ein.');
  D('20:22', 'mira', ['Einen Platz lassen Jorin und die Rike zwischen sich frei.', 'Man könnte ein Kind dazwischensetzen.']);
  S('21:00', 'jorin runa', [
    'runa: Reden Sie eigentlich nie?',
    'jorin: Doch.',
    '......',
    'runa: Jetzt gerade nicht.',
    'jorin: Nein.',
    '......',
    'runa: Ist auch gut.',
    '(jorin) Das konnte ich bisher nur mit zweien.',
  ]);
  D('21:44', 'runa', ['Früher hat mich sein Schweigen verrückt gemacht.', 'Heute war es nur still.']);

  /* ---------- Nacht ---------- */
  S('22:06', 'jorin', ['(jorin) Liebe Runa. Heute hat jemand mit mir geschwiegen.', '(jorin) Du konntest das nie. Ich auch nicht. Ich hab nur so getan.', '(jorin) Brief Nummer 3646. Die Schublade klemmt.']);
  D('22:52', 'quast', 'Das Licht geht wieder zur Eiche. Nachts hat die Lichtung andere Farben. Eine davon ist gelb.');
  D('23:04', 'jorin', ['Ein Kind hat nach neunundzwanzig gefragt. Nach dem dünnen Ring.', 'Ich hab gesagt, schlechtes Jahr.', 'Mehr ist mir nicht eingefallen.']);
  /* ---------- Fall und Zeitleiste ---------- */
  Buch.fall(T, {
    titel: 'Der Honigdieb', frage: 'Wer plündert Tildes Honigregal?',
    spuren: [
      ['9:02', 'Jonte hat im Nebel einen Bären gesehen. Mit Rucksack.', 'jonte'],
      ['10:36', 'Finn malt einen Verdächtigen. Dachs, lila, voller Honig.', 'kind4'],
      ['11:06', 'Zwölf Gläser waren es. Jetzt sind es zehn, wie gestern und vorgestern.', 'honigregal'],
      ['11:17', 'Kratzspuren am Regal, sagt Bernd. Aber welcher Dachs schraubt Deckel auf?', 'bernd'],
      ['12:04', 'Zwei Kinder spülen am Teich leere Honiggläser.', 'ufer.6'],
      ['13:28', 'Fußspuren im Mehl. Kleine. Und zwei Gläser stehen wieder da, leer und sauber.', 'honigregal'],
      ['14:24', 'Größe einunddreißig und zweiunddreißig. Mit Schnürsenkeln.', 'bernd'],
      ['16:48', 'Juri hat Kreide am Rucksack. Sie schmeckt nach Mehl.', 'juri'],
    ],
    loesung: ['18:04', 'Lotte und Juri haben mit Honigbrot drei Fuchswelpen durchgebracht, weil deren Mutter humpelte. Tilde schimpft eine Minute lang. Dann fragt sie, welcher der mit der Rinde ist.', 'bau.vor'],
  });
  Buch.marke(T, '6:38', 'Kaffee im Nebel', 'jorin');
  Buch.marke(T, '9:24', 'Die Schulklasse ist da', 'nagel');
  Buch.marke(T, '9:42', 'Zuschauer von Beruf', 'enno');
  Buch.marke(T, '10:36', 'Der lila Dachs', 'kind4');
  Buch.marke(T, '10:35', 'Etwas Glänzendes verschwindet', 'glitz');
  Buch.marke(T, '11:41', 'Malou lacht', 'malou');
  Buch.marke(T, '11:56', 'Finn öffnet die falsche Tür', 'kind4');
  Buch.marke(T, '12:38', 'Kleine Füße im Mehl', 'juri');
  Buch.marke(T, '14:02', 'Ein S von Hand', 'malou');
  Buch.marke(T, '14:04', 'Fünf Geheimnisse', 'nagel');
  Buch.marke(T, '14:18', 'Vierzig zu null', 'samira');
  Buch.marke(T, '14:56', 'Nicht drücken. Ziehen.', 'viktor');
  Buch.marke(T, '16:46', 'Knirps verliert, Tarek strahlt', 'tarek');
  Buch.marke(T, '17:06', 'Eine Wette um den ersten Tropfen', 'bernd');
  Buch.marke(T, '18:04', 'Die wahren Diebe', 'lotte');
  Buch.marke(T, '21:00', 'Zwei schweigen', 'runa');
}
