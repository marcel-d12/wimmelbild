'use strict';
/* Freitag, 8. August 2042: Elf zu neun. Schwül, der Himmel macht zu. Vormittags brummen die Handys, um fünf stimmt das Dorf ab. */
(() => {
  const D = 4, plan = (id, l) => Buch.plan(id, D, l), szene = (z, wer, t, o) => Buch.szene(D, z, wer, t, o), denk = (z, wer, t) => Buch.denk(D, z, wer, t);
  const unsichtbar = { geh: { versteckt: 1 } };
  /* Die Hände: Beginn je Person, runter gehen alle gemeinsam. Die Zeiten passen zu den Zeilen der Versammlung (17:00). */
  const DAFUER = 17 * 60 + 52.5, DAFUER_AB = 18 * 60 + 1.5, DAGEGEN = 18 * 60 + 3, DAGEGEN_AB = 18 * 60 + 15, HANNE = 18 * 60 + 17, AXT = 18 * 60 + 21;
  const dafuer = (n, sitzt) => [[DAFUER + n * .7, null, 'meldet', { text: 'stimmt dafür' }], [DAFUER_AB, null, sitzt, {}]];
  const dagegen = (n, sitzt) => [[DAGEGEN + n * .4, null, 'meldet', { text: 'stimmt dagegen' }], [DAGEGEN_AB, null, sitzt, {}]];

  /* ================= Tagespläne ================= */
  plan('jorin', [
    ['5:00', 'bett', 'schlaeft'],
    ['5:36', 'waschbecken', 'waescht'],
    ['5:58', 'herd', 'kocht', { text: 'kocht Kaffee' }],
    ['6:10', 'bank.1', 'trinkt', { traegt: 'mug', text: 'trinkt Kaffee und schaut die Eiche an' }],
    ['6:50', 'saegebock', 'saegt'],
    ['7:14', 'bank.1', 'wartet', { text: 'wartet auf das Brot' }],
    ['7:52', 'stapel', 'stapelt', { text: 'stapelt Holz, das schon gestapelt war' }],
    ['8:54', 'garten.1', 'giesst', { text: 'gießt die Gurken' }],
    ['9:34', 'hackklotz', 'hackt', { text: 'hackt Holz. Niemand kommt vorbei' }],
    ['10:26', 'werkbank', 'schraubt', { text: 'ölt den Axtstiel' }],
    ['11:16', 'bank.1', 'ruht', { text: 'sitzt da, als wäre nichts' }],
    ['12:22', 'tisch.1', 'isst', { text: 'isst ein Brot. Einen Teller hat er gedeckt' }],
    ['13:10', 'saegebock', 'saegt'],
    ['14:38', 'holz.mitte', 'stapelt', { text: 'räumt auf, was nicht herumliegt' }],
    ['15:44', 'werkbank', 'steht', { text: 'nimmt die Axt von der Wand' }],
    ['16:06', 'tafel.3', 'hoertzu', { traegt: 'axt', item: 'axt', text: 'sitzt da, die Axt am Knie' }],
    ...dagegen(0, 'hoertzu'),
    [AXT, null, 'verteilt', { item: 'axt', text: 'legt die Axt auf den Tisch' }],
    [AXT + 2, 'tafel.3', 'steht', { versatz: [0, -.5], pose: 'stand', dir: 1, text: 'steht da, die Hände leer' }],
    ['18:31', 'feuer.7', 'sitzt', { text: 'schaut ins Feuer und sieht es nicht' }],
    ['20:06', 'bank.1', 'sitzt', { text: 'sitzt im Dunkeln' }],
    ['21:08', 'spuele', 'spuelt', { text: 'spült einen Teller' }],
    ['21:30', 'schreibtisch', 'schreibt', { text: 'schreibt Brief Nr. 3648' }],
    ['22:20', 'eiche.grab', 'leuchtet', { traegt: 'laterne', text: 'steht mit der Laterne unter der Eiche' }],
    ['23:22', 'bett', 'schlaeft', { traegt: 'laterne' }],
  ]);

  plan('runa', [
    ['5:00', 'zelt.innen', 'schlaeft'],
    ['6:28', 'zelt.vor', 'schaut', { text: 'hat wenig geschlafen' }],
    ['6:46', 'ufer.6', 'waescht', { text: 'kühlt sich die Augen mit Teichwasser' }],
    ['7:08', 'kocher', 'kocht', { text: 'kocht Haferbrei' }],
    ['7:36', 'zelt.hocker', 'isst', { text: 'frühstückt auf einem festen Hocker' }],
    ['8:16', 'eiche.runde.6', 'graebt', { text: 'gräbt ein Bodenprofil mit einem geliehenen Spaten' }],
    ['9:20', [26.8, 14.2, 2], 'tablet', { text: 'vergleicht Zahlen mit Ines' }],
    ['10:16', 'zelt.hocker', 'schreibt', { text: 'schreibt Gründe auf eine Liste' }],
    ['11:12', [23.5, 27.6, 2], 'steht', { text: 'versucht, ihm einen Satz zu entlocken' }],
    ['12:16', 'ufer.1', 'sitzt', { pose: 'floor', text: 'sitzt am Wasser und wirft keine Steine' }],
    ['13:24', 'zelt.hocker', 'schreibt', { text: 'streicht Gründe wieder durch' }],
    ['14:50', [32.4, 24.4, 2], 'haengt', { text: 'hält eine Leiter, die von allein steht' }],
    ['16:18', [30.9, 24.3, 2], 'hoertzu', { text: 'hört zu und beißt sich auf die Lippe' }],
    [DAGEGEN + 1.6, null, 'meldet', { text: 'hebt die Hand, obwohl sie nicht darf' }],
    [DAGEGEN + 9.5, null, 'hoertzu', {}],
    ['18:32', 'kocher', 'kocht', { text: 'lässt die Suppe anbrennen' }],
    ['19:02', 'feuer.1', 'sitzt', { text: 'setzt sich zu ihm, nicht neben ihn' }],
    ['20:06', 'zelt.hocker', 'sitzt', { text: 'sitzt mit dem Rücken zur Hütte', dir: 0 }],
    ['21:16', 'zelt.vor', 'hochschaut', { text: 'schaut in den Himmel, der zuzieht' }],
    ['21:56', 'zelt.innen', 'liest'],
    ['22:50', 'zelt.vor', 'schaut', { dir: 2, text: 'sieht das Licht wieder gehen' }],
    ['23:26', 'zelt.innen', 'schlaeft'],
  ]);

  plan('viktor', [
    ['5:00', 'rand.rechts', 'steht'],
    ['8:36', 'eiche.vor', 'schaut', { text: 'steht wieder da, in sauberen Gummistiefeln' }],
    ['9:52', [34.0, 27.2, 3], 'redet', { text: 'trifft ein Baby' }],
    ['10:50', 'buehne.vor', 'zeigt', { text: 'erklärt, wie Lärche denkt' }],
    ['12:06', [33.8, 23.8, 2], 'isst', { text: 'isst eine Brezel im Stehen' }],
    ['13:14', 'tafel.3', 'sitzt', { text: 'wird befragt' }],
    ['14:22', [39.2, 8.8, 0], 'klopft', { text: 'klopft an die Buche, nur so' }],
    ['15:22', 'eiche.rechts', 'schaut', { text: 'sieht sich die alte Schaukel an und setzt sich nicht' }],
    ['15:30', null, 'hoertzu', { dir: 0, text: 'hört zum ersten Mal von einer Zahl' }],
    ['16:05', null, 'schaut', { text: 'sieht sich die alte Schaukel an und setzt sich nicht' }],
    ['16:24', 'platz.10', 'steht', { dir: 2, text: 'steht abseits und hält die Hände still' }],
    ['18:32', [33.4, 16.5, 2], 'gruebelt', { text: 'hat gewonnen' }],
    ['19:22', null, 'umarmt', { text: 'misst die Eiche' }],
    ['19:42', 'halt.vor.1', 'wartet', { text: 'wartet am Haltepunkt, obwohl die Kapsel längst da ist' }],
    ['20:42', 'rand.rechts', 'steht'],
  ]);

  plan('hanne', [
    ['5:00', 'rand.links', 'steht'],
    ['8:10', 'anschlag', 'redet', { text: 'geht mit Hain den Tag durch' }],
    ['9:06', 'tafel.2', 'schreibt', { text: 'übt eine Begrüßung' }],
    ['9:24', null, 'handy', { text: 'liest eine Nachricht, zweimal' }],
    ['10:04', [29.4, 26.2, 2], 'notiert', { text: 'zählt Plätze' }],
    ['11:14', [36.0, 26.5, 3], 'schaut', { text: 'prüft, ob ein Bühnendach dicht ist' }],
    ['12:16', 'tafel.5', 'isst', { text: 'isst nichts, hält aber eine Gabel' }],
    ['13:12', 'haengematte', 'sitzt', { pose: 'sit', text: 'sitzt auf dem Rand der Hängematte und legt sich nicht hin' }],
    ['14:12', 'holz.gast.3', 'redet', { text: 'bittet um einen Grund' }],
    ['15:34', [29.4, 24.4, 2], 'verteilt', { text: 'stellt das Glöckchen auf den Tisch' }],
    ['16:20', null, 'sucht', { text: 'sucht das Glöckchen' }],
    ['16:47', [23.6, 25.9, 0], 'redet', { text: 'leitet die Versammlung' }],
    [HANNE, null, 'meldet', { text: 'hebt als Letzte die Hand' }],
    [HANNE + 4, null, 'steht', { text: 'schaut auf ihre Hand' }],
    ['18:26', [24.9, 34.6, 2], 'gruebelt', { text: 'steht vor der Dorfanzeige' }],
    ['18:53', 'still.1', 'sitzt', { text: 'sitzt dort, wo keiner mithört' }],
    ['20:12', 'buehne.vor', 'schaut', { text: 'wartet auf Licht' }],
    ['21:24', 'rand.links', 'steht'],
  ]);

  plan('bernd', [
    ['5:00', 'rand.links', 'steht'],
    ['6:16', 'station', 'notiert', { text: 'liest die Wetterstation ab' }],
    ['7:32', 'bank.2', 'isst', { text: 'bestellt einen Kuchen, den er noch nicht gewonnen hat' }],
    ['8:40', 'tafel.11', 'liest', { text: 'liest den Wetterbericht wie eine Todesanzeige' }],
    ['9:36', null, 'handy', { text: 'hält sein Handy von 2019 weit weg' }],
    ['9:48', 'licht.1', 'lichtbrett', { text: 'spielt „Dorf und Wald“ gegen Hain' }],
    ['10:50', 'station', 'schaut', { text: 'schaut nach Westen' }],
    ['11:32', 'eiche.runde.7', 'ruht', { pose: 'floor',  text: 'sitzt im Schatten und sagt der Eiche den Luftdruck' }],
    ['12:50', 'station', 'notiert'],
    ['13:38', 'tafel.4', 'isst', { text: 'teilt sich ein Ei mit der Gegenseite' }],
    ['15:16', 'eiche.runde.7', 'schaut', { text: 'schaut hinauf' }],
    ['16:06', 'tafel.4', 'hoertzu', { text: 'hört zu, Hand am Ohr' }],
    ...dagegen(2, 'hoertzu'),
    ['18:52', 'rand.links', 'steht', { tempo: 1.2, text: 'bringt Rosa heim' }],
  ]);

  plan('tilde', [
    ['5:00', 'rand.links', 'steht'],
    ['6:56', 'bienen.1', 'imkert', { text: 'warnt die Bienen vor morgen' }],
    ['8:20', 'bienen.2', 'schraubt', { text: 'zurrt die Deckel fest' }],
    ['9:26', 'honigregal', 'notiert', { text: 'zählt Gläser' }],
    ['10:40', 'bienen.1', 'imkert'],
    ['11:56', 'tafel.7', 'isst', { text: 'isst Radieschen, heute gleich zwei auf einmal' }],
    ['13:04', 'bienen.2', 'haemmert', { text: 'legt Steine auf die Stöcke' }],
    ['14:40', 'honigregal', 'verteilt', { text: 'räumt die Gläser nach unten' }],
    ['16:02', 'tafel.5', 'hoertzu'],
    ...dagegen(4, 'hoertzu'),
    ['19:12', 'rand.links', 'steht'],
  ]);

  plan('kiki', [
    ['5:00', 'rand.links', 'steht'],
    ['5:44', 'hochsitz.oben', 'fernglas', { text: 'beobachtet Vögel' }],
    ['8:10', null, 'notiert', { text: 'führt ihre Liste' }],
    ['9:24', null, 'fernglas', { text: 'sieht lauter Leute auf Handys schauen' }],
    ['11:00', null, 'isst', { text: 'isst Knäckebrot, es ist zu laut dafür' }],
    ['11:50', null, 'schlaeft', { text: 'macht kurz die Augen zu, der Specht auch' }],
    ['12:40', null, 'fernglas'],
    ['16:26.6', [32.65, 26.4, 2], 'zeigt', { tempo: 4.6, text: 'weiß etwas' }],
    ['16:58', null, 'hoertzu', { text: 'weiß immer noch etwas' }],
    ['18:28', [25.0, 32.4, 2], 'redet', { text: 'versucht es bei der Dorfanzeige' }],
    ['19:12', 'rand.links', 'steht'],
  ]);

  plan('piet', [
    ['5:00', 'rand.links', 'steht'],
    ['5:44', 'steg.ende', 'angelt', { traegt: 'angel', text: 'angelt. Neuer Tag, neuer Wurm aus Teig' }],
    ['8:16', null, 'isst', { text: 'frühstückt im Sitzen, der Schwimmer auch' }],
    ['8:50', null, 'angelt', {}],
    ['10:52', null, 'angelt', { fang: 'barsch', text: 'hat einen dran' }],
    ['11:44', null, 'ruht', { text: 'ist sehr zufrieden mit zwölf Zentimetern' }],
    ['13:10', 'ufer.2', 'angelt', { traegt: 'angel', text: 'angelt aus Höflichkeit weiter' }],
    ['15:36', [24.1, 24.6, 0], 'hoertzu', { traegt: 'angel', text: 'steht am Rand, wo man schnell weg ist' }],
    ...dagegen(3, 'hoertzu'),
    ['18:30', 'steg.ende', 'angelt', { traegt: 'angel', text: 'angelt, ohne Haken dran' }],
    ['20:56', 'rand.links', 'steht', { traegt: 'angel' }],
  ]);

  plan('ole', [
    ['5:00', 'rand.links', 'steht'],
    ['9:08', 'feuer.2', 'gitarre', { traegt: 'gitarre', text: 'spielt eine Strophe, die noch niemand kennt' }],
    ['9:58', null, 'handy', { text: 'liest eine Nachricht und wird rot' }],
    ['10:30', null, 'schreibt', { text: 'schreibt etwas zu Ende' }],
    ['11:34', 'steg.mitte', 'gitarre', { traegt: 'gitarre', text: 'spielt den Fischen etwas vor' }],
    ['12:50', 'feuer.2', 'isst', { traegt: 'gitarre', text: 'isst ein Brot und singt mit vollem Mund Lalala' }],
    ['13:44', 'buehne.3', 'haengt', { text: 'hängt Lampen auf, statt zu üben' }],
    ['15:20', 'feuer.2', 'gitarre', { traegt: 'gitarre' }],
    ['16:16', [30.7, 27.2, 2], 'hoertzu', { text: 'hört zu und steht zufällig neben Mira' }],
    ...dagegen(6, 'hoertzu'),
    ['18:36', 'feuer.3', 'ruht', { text: 'hat die Gitarre dabei und lässt sie liegen' }],
    ['19:06', 'buehne.3', 'gitarre', { traegt: 'gitarre', text: 'spielt leise, damit man die am Feuer nicht hört' }],
    ['20:20', null, 'gitarre', { text: 'spielt eine Melodie ohne Worte' }],
    ['21:26', null, 'steht', { text: 'schaut nicht nach oben' }],
    ['21:36', 'rand.links', 'steht', { traegt: 'gitarre' }],
  ]);

  plan('jonte', [
    ['5:00', 'rand.links', 'steht'],
    ['8:36', 'brotrad', 'verteilt', { text: 'liefert Post und das Ergebnis von heute Abend' }],
    ['9:30', [13.2, 43.9, 3], 'schraubt', { text: 'schraubt an etwas, das keiner sehen soll' }],
    ['9:56', null, 'handy', { text: 'liest eine Nachricht und schaut sich um' }],
    ['10:20', null, 'schraubt', {}],
    ['12:30', 'feuer.12', 'isst', { text: 'isst zwei Brezeln, eine davon als Brille' }],
    ['13:30', 'anschlag', 'liest', { text: 'liest die Tagesordnung und erfindet Punkt drei' }],
    ['14:14', [35.0, 25.6, 0], 'haengt', { text: 'hängt Lichterketten auf' }],
    ['16:10', [23.2, 27.0, 0], 'hoertzu'],
    ...dagegen(7, 'hoertzu'),
    ['18:34', [34.6, 25.9, 3], 'schraubt', { text: 'sucht im Kabelsalat den Anfang' }],
    ['20:14', [38.0, 26.2, 3], 'schraubt', { text: 'steckt Stecker in Stecker' }],
    ['21:06', [31.6, 27.2, 3], 'steuert', { text: 'lässt zwölf Lichter zur Probe fliegen' }],
    ['21:54', 'rand.links', 'steht'],
  ]);

  plan('yusuf', [
    ['5:00', 'rand.links', 'steht'],
    ['7:02', [23.2, 28.2, 2], 'verteilt', { traegt: 'brot', text: 'bringt Roggenbrot und eine schlechte Nachricht' }],
    ['8:34', [22.8, 31.6, 0], 'isst', { text: 'frühstückt im Stehen neben dem Rad' }],
    ['9:26', null, 'handy', { text: 'liest eine Nachricht mit mehligen Fingern' }],
    ['9:56', 'rand.links', 'steht'],
    ['15:20', [29.4, 23.4, 2], 'verteilt', { traegt: 'korb', text: 'verteilt Brezeln an beide Lager' }],
    ['16:22', 'tafel.12', 'hoertzu'],
    ...dafuer(3, 'hoertzu'),
    ['18:30', 'tafel.2', 'redet', { text: 'sammelt Brezelkrümel auf und Mut' }],
    ['19:06', 'rand.links', 'steht'],
  ]);

  plan('mira', [
    ['5:00', 'rand.links', 'steht'],
    ['6:50', 'ufer.1', 'sammelt', { traegt: 'korb', text: 'macht die Morgenrunde andersherum' }],
    ['7:40', 'ufer.5', 'sammelt', { traegt: 'korb', text: 'sammelt Mädesüß' }],
    ['8:40', 'ufer.4', 'sammelt', { traegt: 'korb' }],
    ['9:20', 'ufer.3', 'handy', { traegt: 'korb', text: 'liest eine Nachricht und löscht sie' }],
    ['10:00', [35.6, 11.2, 3], 'sammelt', { traegt: 'korb', text: 'sucht Pfifferlinge' }],
    ['11:44', 'tafel.9', 'isst', { traegt: 'korb', text: 'isst Pfifferlinge auf Brot' }],
    ['12:50', null, 'bindet', { text: 'bindet Kränze mit Nele' }],
    ['14:54', [33.2, 25.6, 1], 'haengt', { text: 'hängt einen Kranz auf, schief, mit Absicht' }],
    ['16:14', [30.0, 27.8, 2], 'hoertzu', { text: 'hört zu, Arme verschränkt' }],
    ...dagegen(1, 'hoertzu'),
    ['18:34', 'feuer.4', 'kocht', { text: 'kocht Pilze für Leute, die nicht mehr reden' }],
    ['19:08', [30.2, 35.0, 0], 'sammelt', { text: 'bückt sich nach Pilzen und hört kein Wort, sagt sie' }],
    ['20:02', 'zelt.gast', 'sitzt', { traegt: 'teller', text: 'bringt einen Teller vorbei' }],
    ['20:50', 'platz.5', 'hoertzu', { text: 'hört einer Melodie zu' }],
    ['21:26', null, 'hochschaut', { text: 'schaut zwölf Lichtern zu' }],
    ['21:37', 'rand.links', 'steht'],
  ]);

  plan('lotte', [
    ['5:00', 'rand.links', 'steht'],
    ['8:28', [16.8, 15.4, 3], 'giesst', { text: 'hat Dienst bei den Bienen' }],
    ['9:22', [21.1, 15.8, 2], 'hoertzu', { text: 'macht Pause im Schatten' }],
    ['10:36', 'bau.busch', 'versteckt', { text: 'bringt den Füchsen Brotrinden' }],
    ['11:50', 'eiche.runde.2', 'isst', { text: 'isst und beobachtet Verdächtige für später' }],
    ['13:30', 'tafel.6', 'malt', { text: 'malt Stimmzettel. Heute gibt es keine Stimmzettel' }],
    ['16:03', [24.3, 22.6, 0], 'sucht', { text: 'ermittelt in Sachen Glöckchen' }],
    ['17:06', null, 'hoertzu', { text: 'hört den Erwachsenen zu' }],
    ['17:32', [30.3, 20.5, 3], 'redet', { eilig: 1, text: 'leitet eine Versammlung' }],
    ['18:24', [25.0, 26.2, 0], 'notiert', { text: 'schreibt mit' }],
    ['19:24', 'rand.links', 'steht'],
  ]);
  plan('juri', [
    ['5:00', 'rand.links', 'steht'],
    ['8:28', [17.9, 14.7, 2], 'giesst', { text: 'gießt mit Sicherheitsabstand' }],
    ['9:22', [20.5, 16.3, 3], 'handy', { text: 'liest einer alten Dame etwas vor' }],
    ['10:36', 'bau.busch2', 'versteckt', { text: 'verteilt Rinden gerecht, drei Haufen' }],
    ['11:26', 'buehne.1', 'malt', { dir: 3, text: 'malt eine Eiche auf die Rückwand, die untere Hälfte' }],
    ['12:50', 'eiche.runde.1', 'isst', { text: 'isst eine Brezel von innen nach außen' }],
    ['13:44', 'eiche.vor', 'pflanzt', { text: 'baut dem Baum einen Zaun aus Zweigen' }],
    ['15:20', 'eiche.runde.1', 'schaut', { text: 'schaut nach oben' }],
    ['16:14', [24.3, 23.6, 0], 'sucht', { text: 'findet etwas unter dem Tisch' }],
    ['17:06', null, 'isst', { text: 'isst Honig, damit er leise ist' }],
    ['17:32', [30.1, 18.7, 1], 'hoertzu', { eilig: 1 }],
    ['18:24', [24.2, 27.4, 0], 'isst', { text: 'isst die Brezeln, die keiner wollte' }],
    ['19:24', 'rand.links', 'steht'],
  ]);

  plan('gesa', [
    ['5:00', 'rand.links', 'steht'],
    ['7:22', 'buehne.2', 'schaut', { traegt: 'hammer', text: 'schaut nach, ob die Lüftung noch unten ist' }],
    ['8:32', null, 'haemmert', { text: 'baut das Bühnendach' }],
    ['9:44', null, 'handy', { text: 'liest eine Nachricht und legt den Hammer weg' }],
    ['10:06', 'buehne.5', 'haemmert', { text: 'hämmert lauter als nötig' }],
    ['12:06', 'feuer.8', 'isst', { text: 'isst und redet nicht' }],
    ['12:50', 'buehne.5', 'misst', { text: 'misst vor, damit einer nachmessen kann' }],
    ['13:22', null, 'haemmert', { text: 'setzt mit Tarek den letzten Sparren' }],
    ['14:20', 'buehne.5', 'schraubt', { text: 'schraubt Haken für die Lichterketten' }],
    ['16:16', [29.8, 23.6, 2], 'hoertzu', { text: 'steht mit verschränkten Armen da' }],
    ...dafuer(5, 'hoertzu'),
    ['18:29', [29.8, 23.3, 2], 'steht', { text: 'steht vor einer Axt' }],
    ['19:02', 'rand.links', 'steht', { traegt: 'hammer' }],
  ]);
  plan('tarek', [
    ['5:00', 'rand.links', 'steht'],
    ['7:23', 'buehne.4', 'schaut', { traegt: 'zollstock', text: 'fragt, wo oben ist' }],
    ['8:32', [40.6, 25.2, 2], 'saegt', { text: 'sägt Sparren' }],
    ['10:00', 'buehne.1', 'haemmert', { text: 'nagelt Dachlatten' }],
    ['11:00', [38.6, 24.3, 2], 'hoertzu', { text: 'lässt sich etwas erklären' }],
    ['12:07', 'feuer.7', 'isst', { text: 'isst und lernt Kapitel sieben' }],
    ['12:25', 'spielfeld.2', 'nebelspiel', { text: 'rennt hinter etwas Großem her' }],
    ['13:14', 'buehne.4', 'misst', { traegt: 'zollstock', text: 'misst genau einmal' }],
    ['14:14', 'buehne.1', 'haengt', { text: 'hängt Lichterketten an Haken' }],
    ['16:16', [33.3, 22.7, 2], 'hoertzu', { text: 'hört zu und darf nicht mitstimmen' }],
    ['18:30', [31.1, 23.4, 2], 'steht', { text: 'überlegt, ob man die wegräumen darf' }],
    ['19:03', 'rand.links', 'steht'],
  ]);

  plan('wilma', [
    ['5:00', 'rand.links', 'steht'],
    ['14:40', 'tafel.7', 'trinkt', { text: 'trinkt kalten Kaffee mit der Konkurrenz' }],
    ['15:20', null, 'handy', { text: 'liest eine Nachricht vom Vormittag noch einmal' }],
    ['15:46', null, 'redet'],
    ['16:50', null, 'hoertzu'],
    ...dafuer(4, 'hoertzu'),
    ['18:28', 'feuer.6', 'sitzt', { text: 'wärmt sich die Hände, es hilft nichts' }],
    ['19:08', 'tafel.7', 'sitzt', { text: 'schaut in eine andere Richtung, damit sie nicht zuhört' }],
    ['20:14', 'buehne.1', 'akkordeon', { traegt: 'akkordeon', text: 'probiert einen Ton und lässt es' }],
    ['21:28', 'rand.links', 'steht', { traegt: 'akkordeon' }],
  ]);
  plan('theo', [
    ['5:00', 'rand.links', 'steht'],
    ['14:41', 'tafel.8', 'sitzt', { text: 'sitzt da wie bestellt' }],
    ['15:26', null, 'handy', { text: 'liest etwas über Luftfeuchte' }],
    ['16:00', null, 'hoertzu'],
    ...dafuer(2, 'hoertzu'),
    ['18:28', 'feuer.8', 'ruht', { text: 'schweigt in F-Dur' }],
    ['19:08', 'tafel.8', 'ruht', { text: 'schweigt jetzt lauter' }],
    ['20:14', 'buehne.4', 'bass', { traegt: 'bass', text: 'zupft einen Ton, den man nur im Bauch hört' }],
    ['21:28', 'rand.links', 'steht', { traegt: 'bass' }],
  ]);
  plan('ida', [
    ['5:00', 'rand.links', 'steht'],
    ['10:50', 'buehne.2', 'malt', { dir: 3, text: 'malt eine Eiche auf die Rückwand, die obere Hälfte' }],
    ['12:20', 'spielfeld.1', 'nebelspiel', { text: 'steht im Nebelland und rennt nicht' }],
    ['13:20', 'ufer.1', 'trompete', { traegt: 'trompete', text: 'übt im Stehen' }],
    ['14:50', null, 'handy', { text: 'schreibt mit jemandem und lächelt' }],
    ['15:06', null, 'trompete', {}],
    ['15:50', [32.2, 27.4, 2], 'handy', { traegt: 'trompete', text: 'darf mit sechzehn nicht abstimmen' }],
    ['16:44', [29.6, 28.7, 2], 'steht', { traegt: 'trompete' }],
    ['16:58', null, 'trompete', { text: 'bläst statt des Glöckchens' }],
    ['17:01', null, 'hoertzu', {}],
    ['18:28', 'steg.mitte', 'handy', { traegt: 'trompete', text: 'schreibt sehr schnell etwas sehr Langes' }],
    ['20:12', 'buehne.5', 'trompete', { traegt: 'trompete', text: 'spielt einen Ton mit Dämpfer' }],
    ['21:28', 'rand.links', 'steht', { traegt: 'trompete' }],
  ]);

  plan('sabine', [
    ['5:00', 'rand.rechts', 'steht'],
    ['9:20', 'wegweiser', 'liest', { text: 'grüßt den Wegweiser' }],
    ['10:44', [9.0, 39.3, 3], 'schaut', { text: 'bewundert Gurken über den Zaun' }],
    ['11:44', 'rand.links', 'steht'],
    ['13:00', 'rand.hinten', 'steht', unsichtbar],
    ['16:08', 'platz.6', 'schaut', { text: 'hält das alles für eine Tagung' }],
    ['18:28', [31.0, 28.0, 2], 'redet', { text: 'erkundigt sich nach dem Programm' }],
    ['19:00', 'tafel.3', 'isst', { text: 'isst Pilze mit Fremden' }],
    ['20:16', 'platz.3', 'foto', { text: 'fotografiert Lichter' }],
    ['21:26', 'rand.vorn', 'steht'],
    ['22:20', 'rand.rechts', 'steht', unsichtbar],
  ]);
  plan('klaus', [
    ['5:00', 'rand.rechts', 'steht'],
    ['9:21', [26.4, 36.4, 1], 'liest', { traegt: 'karte', item: 'karte', text: 'hat jetzt Karte und Kompass, sie sind sich nicht einig' }],
    ['10:45', [10.2, 39.4, 3], 'notiert', { text: 'zeichnet die Gurken in die Karte ein' }],
    ['11:14', null, 'funkloch', { text: 'hält ein altes Telefon über den Zaun' }],
    ['11:45', 'rand.links', 'steht', { traegt: 'karte' }],
    ['13:01', 'rand.hinten', 'steht', unsichtbar],
    ['16:09', 'platz.7', 'schaut', { text: 'steht neben Sabine und zeigt nach Norden' }],
    ['18:29', [31.0, 28.9, 2], 'hoertzu', { versatz: [.4, .4] }],
    ['19:01', 'tafel.2', 'isst', { text: 'isst Pilze und dreht am Kompass' }],
    ['20:17', 'platz.4', 'schaut', { text: 'schaut in die Lichter' }],
    ['21:27', 'rand.vorn', 'steht', { traegt: 'karte' }],
    ['22:20', 'rand.rechts', 'steht', unsichtbar],
  ]);

  plan('gerold', [
    ['5:00', 'rand.links', 'steht'],
    ['9:24', 'buehne.vor', 'stapelt', { versatz: [-1.2, 0], traegt: 'brett', text: 'liefert die letzten Bretter' }],
    ['10:02', null, 'handy', { text: 'liest eine Nachricht laut, aber nur für sich' }],
    ['10:36', [16.6, 42.8, 2], 'kniet', { text: 'zählt Jahresringe, Stamm für Stamm' }],
    ['11:50', 'feuer.5', 'isst', { text: 'isst Leberwurstbrot' }],
    ['12:50', [30.0, 33.0, 3], 'hackt', { text: 'macht Feuerholz für alle' }],
    ['14:10', [38.4, 9.9, 3], 'schaut', { text: 'geht den Stamm der Buche mit dem Blick ab' }],
    ['15:16', 'eiche.links', 'steht', { text: 'steht da und grüßt nicht' }],
    ['16:06', 'tafel.6', 'redet'],
    ...dafuer(0, 'hoertzu'),
    ['18:30', [29.6, 27.0, 2], 'steht', { text: 'hat gewonnen und sieht nicht so aus' }],
    ['18:54', 'still.3', 'sitzt', { text: 'sitzt in der Stillen Zone und ist leise' }],
    ['20:13', 'rand.links', 'steht'],
  ]);

  plan('ines', [
    ['5:00', 'rand.links', 'steht'],
    ['8:34', [24.9, 32.3, 2], 'redet', { traegt: 'koffer', text: 'holt ein Ersatzteil ab' }],
    ['9:22', 'messknoten', 'tablet', { traegt: 'koffer', text: 'rechnet der Eiche nach, was sie leistet' }],
    ['10:30', [23.9, 16.9, 2], 'handy', { text: 'schaut sich den Absender einer Nachricht an' }],
    ['11:00', null, 'schraubt', { text: 'sichert den Windmesser für morgen' }],
    ['12:20', 'eiche.runde.5', 'isst', { text: 'isst Nudelsalat unter 400 Litern Wasser' }],
    ['13:24', [31.2, 25.2, 1], 'schraubt', { text: 'verlegt Strom für die Lichterketten' }],
    ['16:14', [30.25, 25.5, 2], 'hoertzu'],
    ...dagegen(5, 'hoertzu'),
    ['18:30', 'feuer.5', 'sitzt', { text: 'sitzt am Feuer und sagt lange nichts' }],
    ['19:06', [39.2, 26.6, 3], 'schraubt', { text: 'zieht Fassungen fest, die schon fest sind' }],
    ['20:18', null, 'tablet', { text: 'misst, wie viel Strom schlechte Laune braucht' }],
    ['21:06', [33.0, 27.6, 3], 'steuert', { traegt: 'koffer', text: 'zählt Lichter und kommt auf elf und eins' }],
    ['21:55', 'rand.links', 'steht', { traegt: 'koffer' }],
  ]);

  plan('paul', [
    ['5:00', 'rand.links', 'steht'],
    ['9:00', 'platz.10', 'steht', { traegt: 'baby', item: 'baby', text: 'wiegt Emma' }],
    ['9:42', null, 'handy', { text: 'liest mit der freien Hand' }],
    ['10:50', [43.6, 24.0, 0], 'steht', { traegt: 'baby', item: 'baby', text: 'bringt Emma zu ihrem Vorleser' }],
    ['12:18', 'tafel.10', 'isst', { traegt: 'baby', text: 'isst mit links' }],
    ['13:20', [32.4, 28.0, 1], 'gruebelt', { traegt: 'baby', item: 'baby', text: 'läuft im Kreis, auch innerlich' }],
    ['14:44', 'tafel.10', 'schlaeft', { traegt: 'baby', text: 'schläft im Sitzen, Emma ist wach' }],
    ['16:10', null, 'hoertzu', { item: 'baby' }],
    [DAFUER + 8, null, 'meldet', { text: 'stimmt dafür, sehr langsam' }], [DAFUER_AB, null, 'hoertzu', {}],
    ['18:36', [29.0, 18.4, 3], 'steht', { traegt: 'baby', item: 'baby', text: 'zeigt Emma den Baum' }],
    ['19:20', 'rand.links', 'steht', { traegt: 'baby' }],
  ]);

  plan('rosa', [
    ['5:00', 'rand.links', 'steht'],
    ['9:28', 'tafel.1', 'ruht', { tempo: 1.15, text: 'ist angekommen und bleibt jetzt hier' }],
    ['10:36', null, 'handy', { text: 'liest eine Nachricht mit der Lupe' }],
    ['11:10', null, 'verteilt', { item: 'karte', text: 'legt Patiencen, weil Dienstag heute ausfällt' }],
    ['12:20', null, 'isst', { text: 'isst ein Ei und will Salz' }],
    ['13:12', null, 'redet', { text: 'befragt den Herrn aus Leipzig' }],
    ['14:25', null, 'schlaeft', { text: 'ruht die Augen aus, hört aber alles' }],
    ['14:46', [28.7, 31.6, 2], 'lenkt', { tempo: 1.15, text: 'parkt einen Rollator ein, rückwärts' }],
    ['15:38', 'tafel.1', 'redet', { tempo: 1.15 }],
    ['16:56', null, 'hoertzu'],
    ...dafuer(6, 'hoertzu'),
    ['18:51', 'rand.links', 'steht', { tempo: 1.15, text: 'lässt sich heimbringen' }],
  ]);
  plan('karl', [
    ['5:00', 'rand.links', 'steht'],
    ['10:16', 'tafel.2', 'notiert', { text: 'prüft die Kasse, in der nichts ist' }],
    ['11:06', null, 'handy', { text: 'liest eine Nachricht und nickt, das ist neu' }],
    ['11:40', null, 'schreibt', { text: 'rechnet das Dach noch einmal durch' }],
    ['12:20', null, 'isst', { text: 'isst einen Apfel mit dem Taschenmesser' }],
    ['13:16', 'bank.2', 'ruht', { text: 'zählt Kleingeld' }],
    ['14:36', 'anschlag', 'liest', { text: 'sucht einen Fehler in der Tagesordnung' }],
    ['15:36', 'tafel.2', 'redet'],
    ['16:56', null, 'hoertzu'],
    ...dafuer(1, 'hoertzu'),
    ['18:30', [23.4, 32.0, 2], 'gruebelt', { text: 'zählt die Stimmen noch einmal nach' }],
    ['19:08', 'rand.links', 'steht'],
  ]);
  plan('nele', [
    ['5:00', 'rand.links', 'steht'],
    ['9:30', [34.0, 25.0, 0], 'haengt', { traegt: 'girlande', text: 'sortiert Lichterketten' }],
    ['10:14', null, 'handy', { text: 'liest eine Nachricht und zählt an den Fingern' }],
    ['10:44', [35.0, 26.6, 3], 'haengt', { traegt: 'girlande', text: 'entwirrt Lichterketten' }],
    ['12:10', 'tafel.8', 'isst', { text: 'isst und macht dabei eine Gästeliste' }],
    ['12:56', null, 'bindet', { text: 'bindet Kränze' }],
    ['14:34', [36.8, 26.3, 3], 'haengt', { traegt: 'girlande', text: 'dirigiert Lichterketten' }],
    ['15:17', [34.9, 13.6, 1], 'redet', { text: 'ist jetzt kurz im Dienst' }],
    ['16:13', 'tafel.9', 'hoertzu'],
    ...dafuer(7, 'hoertzu'),
    ['18:34', 'platz.2', 'gruebelt', { text: 'steht zwischen Kabeln und rechnet Gäste in Lampen um' }],
    ['20:12', [35.4, 26.2, 3], 'haengt', { text: 'hat den Schalter in der Hand' }],
    ['21:26', 'rand.links', 'steht'],
  ]);
  plan('ismail', [
    ['5:00', 'rand.links', 'steht'],
    ['9:50', [36.4, 25.6, 3], 'schaut', { text: 'schaut ein Dach an wie andere Leute Pferde' }],
    ['10:26', null, 'handy', { text: 'liest eine Nachricht und steckt das Handy sehr langsam ein' }],
    ['10:54', 'buehne.3', 'haemmert', { text: 'nagelt Latten, ohne hinzusehen' }],
    ['12:08', 'feuer.6', 'isst', { text: 'isst Brot mit Oliven' }],
    ['12:56', [40.6, 25.2, 2], 'saegt', { text: 'schneidet Latten zu' }],
    ['14:06', 'tafel.11', 'schreibt', { text: 'rechnet auf einer Dachlatte' }],
    ['15:34', [30.6, 25.0, 2], 'redet', { text: 'macht ein Angebot' }],
    ['16:16', [31.6, 23.6, 2], 'hoertzu'],
    ...dagegen(8, 'hoertzu'),
    ['18:30', [30.0, 32.0, 0], 'gruebelt', { text: 'denkt an drei Winter' }],
    ['19:04', 'platz.12', 'schaut', { text: 'schaut die Lampen an, nicht die Leute' }],
    ['21:25', 'rand.links', 'steht'],
  ]);

  /* Atelier und Pflege */
  plan('malou', [
    ['5:00', 'rand.links', 'steht'],
    ['8:42', 'atelier.malou', 'schaut', { text: 'schaut jemandem auf die Finger, der keine hat' }],
    ['10:12', 'atelier.hocker', 'trinkt', { text: 'trinkt Kaffee und tut, als schaute sie weg' }],
    ['11:26', 'atelier.malou', 'schaut', { text: 'sieht ein Bild, das sie nie gemalt hätte' }],
    ['12:30', 'atelier.hocker', 'isst', { text: 'isst eine Brezel und lässt das Salz übrig' }],
    ['13:16', [56.4, 24.2, 2], 'redet', { text: 'besucht jemanden auf einer Hängematte' }],
    ['14:12', 'atelier.malou', 'schaut', { text: 'sucht auf ihrem eigenen Bild nach Fehlern und findet sie alle' }],
    ['15:20', 'atelier.hocker', 'malt', { text: 'zeichnet eine Hand, die einen Pinsel hält. Es ist nicht ihre' }],
    ['16:44', 'atelier.malou', 'hoertzu', { text: 'hört von weitem zu' }],
    ['18:28', 'rand.links', 'steht'],
  ]);
  plan('quast', [
    ['5:00', 'atelier.quast', 'schlaeft', { text: 'schläft unter seiner Plane' }],
    ['6:30', null, 'betrachtet', { text: 'betrachtet eine leere Leinwand' }],
    ['7:36', [18.5, 40.8, 2], 'wartet', { tempo: 1.7, text: 'ist den ganzen Weg gelaufen, um etwas zu fragen' }],
    ['8:54', 'atelier.quast', 'malt', { tempo: 1.7, text: 'malt. Niemand hat es ihm gesagt' }],
    ['17:46', null, 'betrachtet', { text: 'betrachtet sein Bild' }],
    ['20:30', null, 'schlaeft', { text: 'schläft unter seiner Plane' }],
    ['21:16', null, 'betrachtet', { dir: 2, text: 'schaut zwölf Lichtern zu' }],
    ['21:56', null, 'schlaeft', { text: 'schläft unter seiner Plane' }],
  ]);
  plan('flo', [
    ['5:00', 'rand.links', 'steht'],
    ['9:30', [32.9, 25.9, 0], 'wartet', { tempo: 1.7, text: 'hält das Ende einer Lichterkette' }],
    ['10:30', [30.6, 26.2, 2], 'fragt', { text: 'fragt nur' }],
    ['11:22', [24.4, 24.5, 0], 'wartet', { text: 'steht neben Rosa, falls was ist' }],
    ['16:14', [26.8, 30.6, 3], 'wartet', { text: 'hört zu und misst nichts' }],
    ['18:36', [35.5, 28.3, 0], 'wartet', { tempo: 1.7, text: 'steht neben Nele' }],
    ['21:27', 'rand.links', 'steht', { tempo: 1.7 }],
  ]);

  /* Welt 2042: Acker, Laube, Waldbahn */
  plan('enno', [
    ['5:00', 'rand.links', 'steht'],
    ['5:36', 'acker.rand.2', 'huetet', { traegt: 'hirtenstab', text: 'zählt seine Herde, kommt auf zwölf' }],
    ['8:40', 'acker.wagen', 'isst', { text: 'frühstückt auf der Stufe vom Bauwagen' }],
    ['9:24', 'acker.rand.1', 'huetet', { traegt: 'hirtenstab', text: 'schaut zwölf Robotern beim Arbeiten zu' }],
    ['9:52', [59.8, 36.4, 0], 'huetet', { traegt: 'hirtenstab', text: 'wird gebraucht. Er schaut lieber zweimal hin' }],
    ['11:12', null, 'notiert', { text: 'schreibt „Nest“ auf ein Schild' }],
    ['11:50', 'acker.wagen', 'schlaeft', { text: 'macht Mittag, mit dem Hut im Gesicht' }],
    ['13:00', [45.8, 27.5, 3], 'redet', { traegt: 'hirtenstab', text: 'besucht seinen Vater' }],
    ['14:00', 'acker.rand.2', 'huetet', { traegt: 'hirtenstab', text: 'schaut zu, wie zwölf Roboter einen Bogen fahren' }],
    ['16:02', [31.9, 25.1, 2], 'hoertzu', { traegt: 'hirtenstab', text: 'hört zu, auf seinen Stab gestützt' }],
    ['18:38', 'rand.links', 'steht', { traegt: 'hirtenstab' }],
  ]);
  plan('samira', [
    ['5:00', 'rand.links', 'steht'],
    ['8:31', 'laube.tisch.1', 'arbeitet', { text: 'hat Urlaub und schaut nur kurz nach. Seit neun' }],
    ['11:16', null, 'redet', { text: 'bekommt Besuch' }],
    ['11:50', null, 'arbeitet', { text: 'hört sich an, was ein alter Hund wieder hört' }],
    ['12:56', 'tafel.7', 'isst', { text: 'isst ein Brot, neben Leuten' }],
    ['14:32', 'laube.tisch.1', 'arbeitet', { text: 'liest denselben Satz noch einmal' }],
    ['16:02', [31.8, 28.3, 2], 'hoertzu', { text: 'hört genauer hin als die meisten' }],
    ['18:28', [29.4, 25.6, 2], 'hoertzu', { text: 'steht da und zählt einen Satz' }],
    ['18:52', [33.3, 25.1, 0], 'redet', { text: 'sucht einen, der weitersagen kann' }],
    ['19:39', 'rand.links', 'steht'],
  ]);
  plan('emil', [
    ['5:00', 'rand.rechts', 'steht'],
    ['9:46', 'halt.vor.2', 'winkt', { text: 'winkt der Kapsel nach, sie winkt nicht zurück' }],
    ['9:52', [57.6, 36.4, 0], 'schaut', { text: 'schaut sich einen Stau an, den ersten seit Jahren' }],
    ['10:52', 'laube.gast.1', 'redet', { text: 'besichtigt eine Firma ohne Leute' }],
    ['11:53', 'tafel.12', 'isst', { text: 'isst ein belegtes Brot in Handschuhen' }],
    ['13:20', null, 'redet', { text: 'erklärt einem Kind die Warteschleife' }],
    ['14:16', [27.3, 31.4, 0], 'zeigt', { text: 'gibt Fahrstunde' }],
    ['15:38', 'halt.bank.2', 'wartetbahn', { text: 'wartet auf eine Bahn, die auf ihn wartet' }],
    ['16:58', 'rand.rechts', 'steht'],
  ]);

  plan('nagel', [
    ['5:00', 'rand.links', 'steht'],
    ['14:54', [35.4, 28.0, 0], 'zeigt', { text: 'zählt Kinder' }],
    ['15:46', [38.3, 19.3, 0], 'schaut', { text: 'steht zwischen Kindern und Wasser' }],
    ['16:05', 'tafel.11', 'hoertzu', { text: 'hört zu und zählt nebenbei weiter' }],
    ...dafuer(8.6, 'hoertzu'),
    ['18:28', 'eiche.runde.9', 'zeigt', { text: 'zählt Kinder, kommt auf sieben' }],
    ['19:24', 'rand.links', 'steht'],
  ]);
  plan('kind1', [['5:00', 'rand.links', 'steht'], ['14:55', 'platz.4', 'spielt', { text: 'spielt Fangen' }], ['15:46', [39.2, 19.0, 0], 'graebt', { text: 'baut einen Staudamm gegen niemanden' }], ['16:44', [38.9, 21.6, 0], 'kniet', { text: 'lässt Rinde schwimmen' }], ['17:34', 'eiche.runde.1', 'hoertzu', { eilig: 1 }], ['18:20', 'eiche.runde.4', 'spielt', {}], ['19:25', 'rand.links', 'steht']]);
  plan('kind2', [['5:00', 'rand.links', 'steht'], ['14:56', 'platz.8', 'spielt', { text: 'rennt, weil Platz da ist' }], ['15:46', 'feuer.4', 'steht', { text: 'balanciert auf einem Sitzstamm' }], ['16:40', 'zelt.gast', 'schaut', { text: 'findet das Zelt besser als jede Schule' }], ['17:34', 'eiche.runde.7', 'hoertzu', { eilig: 1 }], ['18:20', [36.4, 18.4, 2], 'spielt', {}], ['19:25', 'rand.links', 'steht']]);
  plan('kind3', [['5:00', 'rand.links', 'steht'], ['14:57', 'platz.7', 'schaut', { text: 'wartet, bis alle anderen fertig gerannt sind' }], ['15:46', 'hackklotz', 'schaut', { versatz: [1.4, .3], text: 'zählt Jahresringe und verzählt sich bei 1987' }], ['16:50', 'eiche.links', 'streichelt', { text: 'zählt Ameisen' }], ['17:36', [27.4, 20.4, 3], 'hoertzu', {}], ['18:20', 'eiche.links', 'sucht', { text: 'zählt die Ameisen noch mal' }], ['19:25', 'rand.links', 'steht']]);
  plan('kind4', [['5:00', 'rand.links', 'steht'], ['14:58', 'platz.9', 'spielt', { text: 'spielt Fangen mit sich selbst' }], ['15:46', [39.0, 20.4, 0], 'sucht', { text: 'wartet, ob der Teich kommt' }], ['16:12', 'atelier.gast.1', 'schaut', { text: 'besucht den, der seinen Dachs fertig gemalt hat' }], ['16:46', [39.4, 23.4, 0], 'spielt', { versatz: [.6, 0], text: 'hat jetzt einen nassen Schuh' }], ['17:33', [29.2, 21.1, 3], 'hoertzu', { eilig: 1 }], ['18:20', [37.0, 17.2, 2], 'spielt', { text: 'trocknet einen Schuh durch Rennen' }], ['19:25', 'rand.links', 'steht']]);
  plan('kind5', [['5:00', 'rand.links', 'steht'], ['14:59', 'platz.12', 'schaut', { text: 'schaut den großen Baum an' }], ['15:46', 'eiche.rechts', 'misst', { versatz: [0, .9], text: 'misst die Eiche mit den Armen' }], ['16:50', 'eiche.vor', 'umarmt', { text: 'misst noch mal, sicherheitshalber' }], ['17:36', [30.0, 17.7, 1], 'hoertzu', {}], ['18:20', 'eiche.vor', 'umarmt', { text: 'misst zum dritten Mal. Eigentlich ist es keine Messung mehr' }], ['19:25', 'rand.links', 'steht']]);

  /* ================= Gespräche ================= */
  // Morgen
  szene('6:24', 'jorin linde', [
    'linde: Um fünf stimmt das Dorf ab, ob die Eiche verkauft wird. Sagst du was?',
    'jorin: Ich stimm dagegen. Reicht.',
    'linde: Es würde helfen, wenn sie wüssten, warum.',
    'jorin: Nein.',
    'linde: Von mir erfährt es keiner. Ich wollte nur fragen, bevor es laut wird.']);
  szene('7:00', 'bernd hain', [
    'bernd: Morgen Abend um 19:12 Uhr fängt der Sturm an. Sagt mein Knie.',
    'hain: Meine Rechnung sagt 19:16 Uhr.',
    'bernd: Wer näher dran liegt, kriegt den Kuchen.',
    'hain: Ich würde meinen dem Dorf überlassen.',
    'bernd: Gewinn du erst mal.']);
  szene('7:28', 'yusuf jorin', [
    'yusuf: Ich sag es dir lieber vorher. Ich stimme dafür.',
    'jorin: Weiß ich.',
    'yusuf: Das Brot kommt trotzdem. Jeden Tag.',
    'jorin: Weiß ich auch.',
    'yusuf: Kannst du nicht einmal schimpfen? Das wäre einfacher.']);
  szene('8:00', 'bernd yusuf', [
    'bernd: Zwetschge. Mit Streuseln.',
    'yusuf: Die Wette ist doch erst morgen.',
    'bernd: Der Teig soll wissen, auf wen er sich freuen kann.']);
  szene('8:02', 'gesa tarek', [
    'tarek: Die Säge will heute nicht. Sie sagt, das Holz ist zu feucht.',
    'gesa: Dann nimm die ohne Meinung. Hängt hinten am Wagen.',
    'tarek: Die ist ja von Hand.',
    'gesa: Deswegen kriegen wir auf die Bühne auch das Handsiegel.',
    'tarek: Und wenn ich schief säge?',
    'gesa: Dann glauben sie uns sofort.']);
  szene('8:34', 'hanne hain', [
    'hain: Für die Versammlung um 17 Uhr sind gemeldet: zwanzig Stimmen und ein Baby.',
    'hanne: Was würdest du denn tun? Verkaufen oder nicht?',
    'hain: Ich habe keine Stimme, Frau Lüders. Vielleicht ab Oktober.',
    'hanne: Und wenn du heute eine hättest?',
    'hain: Dann hätte ich auch schlecht geschlafen.']);
  szene('9:00', 'jonte ines', [
    'jonte: Die Abstimmung ist schon durch. Fünfzehn zu fünf.',
    'ines: Die ist heute um fünf, Jonte.',
    'jonte: Meine KI hat bei euren KIs rumgefragt.',
    'ines: Und was hat meine gesagt?',
    'jonte: Dass dich das nichts angeht. Also mich.']);
  szene('9:18', 'viktor klinge', [
    'klinge: Die Stimmung im Dorf ist heute günstig für uns.',
    'viktor: Es ist Viertel nach neun. Woher wissen Sie das?',
    'klinge: Ich höre gut zu.',
    'viktor: Wem?',
    'klinge: Den Menschen, Viktor.']);
  szene('9:46', 'ines runa', [
    'runa: Ich brauch für heute Nachmittag Gründe gegen das Fällen.',
    'ines: Die Eiche hält hier das Wasser. Ohne sie ist der Teich in fünf Sommern eine Wiese.',
    'runa: Geht das in einem Satz, den auch Gerold versteht?',
    'ines: Ohne Baum Pfütze.',
    'runa: Den nehm ich.']);
  szene('9:44', 'tilde juri lotte', [
    'tilde: Juri, lies mir das mal vor. Die Buchstaben sind mir zu klein.',
    'juri: Liebe Frau Vogt, wer erbt eigentlich einmal Ihre Bienen?',
    'tilde: Wer schreibt denn so was?',
    'juri: Freundeskreis Lindenhaus. Antworten geht nicht.',
    'lotte: Und das KI-Zeichen fehlt. Dann war es ein Mensch.',
    'tilde: Ein Mensch hätte seinen Namen druntergeschrieben.']);
  szene('10:14', 'sabine klaus', [
    'klaus: Norden ist da. Der Kompass braucht nicht mal Strom.',
    'sabine: Und wo müssen wir hin?',
    'klaus: Das zeigt er nicht an.',
    'sabine: Ich könnte mein Ohrstück fragen. Es liegt ganz unten im Rucksack.',
    'klaus: Dann hätten wir verloren.',
    'sabine: Gegen wen eigentlich?']);
  szene('10:10', 'paul viktor', [
    'paul: Haben Sie Kinder?',
    'viktor: Einen Kalender.',
    'paul: Schläft der durch?',
    'viktor: Nie.',
    'paul: Dann wissen Sie ja, wie das ist.']);
  szene('11:12', 'tarek viktor', [
    'tarek: Muss ich bei Lärche vorbohren?',
    'viktor: Immer. Sonst reißt sie Ihnen aus Prinzip.',
    'tarek: Gesa sagt, das merk ich dann schon.',
    'viktor: Das hat mein Vater auch gesagt. Ich merke es heute noch.']);
  szene('11:14', 'ismail gesa', [
    'gesa: Komm da runter, Ismail. Du bist 55.',
    'ismail: Das Dach ist von heute früh. Ich bin hier der mit Erfahrung.',
    'gesa: Und, wie ist es?',
    'ismail: Dicht. Schade, dass keiner drunter wohnt.']);
  szene('11:22', 'paul piet', [
    'paul: Piet. Das ist ja ein richtiger Fisch.',
    'piet: Barsch, zwölf Zentimeter. So, und du gehst jetzt nach Hause.',
    'paul: Meinst du ihn oder mich?',
    'piet: Den Kleineren.',
    'paul: Und wie stimmst du heute Abend?',
    'piet: Für den Baum. Der hat mir in vierzig Jahren nie reingeredet.']);
  szene('11:36', 'runa jorin', [
    'runa: Was sagen Sie heute Nachmittag vor der Versammlung?',
    'jorin: Nein.',
    'runa: Und danach? Nach dem Nein?',
    'jorin: Punkt.',
    'runa: Die werden einen Grund wollen.',
    'jorin: Die kriegen ein Nein. Mehr hab ich nicht da.']);
  szene('11:54', 'juri ida', [
    'juri: Welches Grün hat die Eiche?',
    'ida: Alle.',
    'juri: Und da oben, wo das Loch ist?',
    'ida: Schwarz.',
    'juri: Mit Gelb. Da drin blinkt es.']);
  szene('11:33', 'gesa ida', [
    'gesa: Wer hat euch erlaubt, meine Bühnenwand anzumalen?',
    'ida: Keiner.',
    'gesa: Ist das bis Sonntag trocken?',
    'ida: Das ist es jetzt schon.',
    'gesa: Dann hab ich nichts gesehen.']);
  szene('12:36', 'karl hanne', [
    'karl: 4.112 Euro haben wir fürs Dach. Ich hab noch mal gezählt.',
    'hanne: Gestern waren es 4.100.',
    'karl: Dann hat jemand zwölf reingelegt.',
    'hanne: Karl.',
    'karl: Ich sage ja: jemand.']);
  szene('12:44', 'jorin linde', [
    'linde: Darf ich dir für nachher etwas vorschlagen?',
    'jorin: Nein.',
    'linde: Sag ihnen nicht, warum. Sag nur, dass es einen Grund gibt.',
    'jorin: Dann fragen sie, welchen.',
    'linde: Ja. Das nennt man ein Gespräch.']);
  szene('13:36', 'rosa viktor', [
    'rosa: Was wird das denn für ein Tisch?',
    'viktor: Vierzehn Meter. Aus einem Stück.',
    'rosa: Und wer sitzt am anderen Ende?',
    'viktor: Das weiß ich nicht.',
    'rosa: Da müssen Sie ja rufen. Hören die gut, in Leipzig?',
    '(viktor) Nein.']);
  szene('13:34', 'gesa tarek', [
    'tarek: Ich hab nur einmal gemessen.',
    'gesa: Und?',
    'tarek: Und einmal gesägt.', '..',
    'gesa: Passt.',
    '(tarek) Sie hat Passt gesagt. Ich muss meine Mutter anrufen.']);
  szene('14:10', 'rosa bernd', [
    'rosa: Ich stimme dafür, Bernd.',
    'bernd: Weiß ich. Ich dagegen.',
    'rosa: Weiß ich. Hast du Salz?',
    'bernd: Für dich immer.']);
  szene('14:06', 'nele mira samira', [
    'nele: Im Oktober heirate ich im Lindenhaus. 54 Gäste.',
    'mira: Und wenn es durchregnet?',
    'nele: Eben. Ein Dach hält man nicht mit Gefühlen dicht.',
    'mira: Wo hast du den Satz denn her?',
    'nele: Das sagt man doch so.',
    '(samira) Sagt man das so?']);
  szene('14:08', 'runa linde', [
    'runa: Ich könnte nachher aufstehen und ihnen den Grund selber sagen.',
    'linde: Das könntest du.',
    'runa: Dann weiß er, wer ich bin.',
    'linde: Ja. Das wäre die Nebenwirkung.']);
  szene('14:36', 'jonte ole', [
    'jonte: Und diese Elvira? Zieht die jetzt nach Lindmoor oder nicht?',
    'ole: Es gibt keine Elvira. Ich hab ein Reimwort gesucht.',
    'jonte: Ich hab überall rumerzählt, dass sie eine Wohnung braucht.',
    'ole: Und?',
    'jonte: Drei Zusagen. Eine mit Balkon.']);
  szene('12:14', 'tilde mira', [
    'tilde: Pfifferlinge. Wo hast du die her?',
    'mira: Sag ich nicht.',
    'tilde: Dann sag ich dir auch nicht, wie ich stimme.',
    'mira: Dagegen.',
    'tilde: Hinter der Buche.']);
  szene('12:24', 'gerold ismail', [
    'gerold: Leberwurst? Die ist noch vom Schwein, nicht aus dem Kessel.',
    'ismail: Oliven? Die sind aus Erfurt.',
    'gerold: Oliven aus Erfurt. So weit ist es gekommen.',
    'ismail: Auf deiner Wurst steht aber Kessel, Gerold. Ganz klein, da unten.',
    'gerold: Lass mir doch die Freude.']);
  szene('14:42', 'gerold viktor', [
    'gerold: Nehmen Sie doch die Buche da. Ist auch schönes Holz.',
    'viktor: Die steht nicht im Auftrag.',
    'gerold: Und deswegen gibt es sie nicht?',
    'viktor: Bei uns, ja.']);
  szene('14:56', 'hanne jorin', [
    'hanne: Gib mir einen Grund, Jorin. Einen, den ich vorlesen kann.',
    'jorin: Steht da drüben. Seit 412 Jahren.',
    'hanne: Das ist ein Alter, kein Grund.', '..',
    'hanne: Ich hätte jeden genommen.',
    '(jorin) Den hättest du genommen, Hanne. Und dann hättest du geweint.']);
  szene('15:00', 'nele jonte', [
    'nele: Höher.',
    'jonte: Höher bin ich nicht.',
    'nele: Dann nimm die Leiter.',
    'jonte: Die hält Rike. Die braucht gerade was zum Festhalten.']);
  szene('15:32', 'nagel kind4 kind1 kind2 kind3 kind5', [
    'nagel: Bis zum Teich, aber nicht in den Teich.',
    'kind4: Und wenn der Teich kommt?',
    'nagel: Dann meldest du dich.'], { weit: 8 });
  szene('15:50', 'ismail hanne', [
    'ismail: Für 9.000 flick ich euch das Dach. Selber, von Hand. Das hält drei Winter.',
    'hanne: Und danach?',
    'ismail: Danach bin ich 58.',
    'hanne: Sag das nachher laut. Bitte. Auch das mit dem Alter.']);
  szene('16:30', 'gerold ines ismail', [
    'gerold: Umfallen tut sie irgendwann sowieso. Ich will, dass sie vorher noch was bezahlt.',
    'ines: Sie bezahlt schon. Unter ihr sind es fünf Grad weniger als auf deinem Hof.',
    'gerold: Schatten kriegst du bei uns auch. Hinterm Lindenhaus.',
    'ismail: Solange es steht.',
    'gerold: Sag ich doch.'], { weit: 6 });
  szene('16:31', 'karl tilde rosa bernd', [
    'karl: 22 Jahre hab ich die Kasse geführt. Nie war was drin. Und da steht es.',
    'tilde: Was steht wo?',
    'karl: Das Geld. Da drüben. Mit Blättern dran.',
    'rosa: Karl. Red nicht so über Ältere.']);
  szene('16:31', 'paul wilma theo nele yusuf nagel ole', [
    'paul: Ich finde, beide haben recht.',
    'wilma: Das hilft jetzt keinem, Paul. So redet der Wetterbericht.',
    'ole: Und wenn wir das Fest einfach immer hier machen?',
    'theo: Im November.',
    'ole: Mit Mänteln.',
    'nagel: Neunzehn Kinder, Ole. Mit neunzehn Mänteln.'], { weit: 8 });
  szene('16:26', 'lotte juri', [
    'lotte: Eben stand das Glöckchen noch hier. Spuren?',
    'juri: Eine Feder.',
    'lotte: Nicht relevant.',
    'juri: Sie ist schwarzweiß.',
    'lotte: Juri. Uns fehlt eine Glocke und kein Huhn.']);
  szene('16:36', 'hanne kiki', [
    'kiki: Ich weiß, wo die Glocke ist.',
    'hanne: Kiki, bitte. Nicht jetzt.',
    'kiki: Es ist aber jetzt.',
    'hanne: Später.'], { takt: .85 });
  szene('16:54', 'hanne ida', ['hanne: Ida. Kannst du mal kurz laut sein?', 'ida: Abstimmen darf ich nicht, aber dafür reicht es.'], { takt: .7 });

  /* Die Versammlung: ein einziges langes Gespräch, damit jeder Anwesende alles hört. */
  szene('17:00', 'hanne rosa ismail nagel mira gerold karl jorin runa viktor paul yusuf gesa theo wilma nele bernd tilde piet ole jonte ines ida tarek kiki enno samira', [
    'hanne: Ohrstücke bitte raus. Abgestimmt wird mit dem eigenen Kopf.',
    'hanne: Das Dach vom Lindenhaus kostet 38.000. In der Kasse sind 4.112.',
    'klinge: Kernholz bietet 41.000 für die Eiche. Gültig bis Sonntag, 15 Uhr.',
    'rosa: Dienstags spiele ich dort Karten. Ohne Haus bin ich nur die Alte aus Nummer vier.',
    'ismail: Ich hab dreißig Jahre Dächer gedeckt. Für 9.000 hält es drei Winter.',
    'nagel: Und im vierten? Ich habe neunzehn Kinder und einen Eimer.',
    'mira: Ein Dach kann man neu bauen. Bau mir mal eine Eiche neu.',
    'gerold: Ich hab elftausend Bäume gepflanzt. Ich darf das sagen: Auch die ist Holz.',
    'karl: Ein Dach hält man nicht mit Gefühlen dicht.',
    'hanne: Jorin. Du kennst sie besser als wir alle.',
    'jorin: Nein.',
    'hanne: Nein. Und warum?',
    '..',
    'jorin: Das sag ich nicht.',
    'hain: Handzeichen bitte. Wer ist für den Verkauf?',
    '.......',
    'hain: Zehn. Wer ist dagegen?',
    '....',
    'hain: Rike, Sie haben kein Stimmrecht.',
    'runa: Ich weiß. Der Arm weiß es nicht.',
    'hain: Neun. Es fehlt eine Stimme.',
    '....',
    'hain: Elf zu neun.',
    '.',
    'jorin: Dann sucht euch einen anderen.'], { weit: 12, takt: .72, starr: 1 });
  szene('17:46', 'lotte kind1 kind2 kind3 kind4 kind5 juri', [
    'lotte: Wer ist dafür, dass sie stehen bleibt?',
    'kind5: Sie ist fünf Linhs dick. Ich hab gemessen.',
    'kind2: Sieben zu null. Haben wir gewonnen?',
    'lotte: Wir zählen nicht.',
    'kind3: Und wenn wir groß sind?',
    'juri: Dann zählen wir. Dann ist sie bloß weg.'], { weit: 8 });
  // Danach
  szene('18:36', 'gesa tarek', [
    'tarek: Soll ich die wegräumen?',
    'gesa: Die fasst keiner an.',
    'tarek: Ist sie so scharf?',
    'gesa: Das auch.']);
  szene('18:32', 'rosa bernd', [
    'rosa: Verloren, Bernd.',
    'bernd: Elf zu neun.',
    'rosa: Bringst du mich heim?',
    'bernd: Wie immer. Aber langsam. Ich bin beleidigt.']);
  szene('18:38', 'tilde yusuf samira', [
    'tilde: Und du stimmst auch noch dafür, Yusuf.',
    'yusuf: Ein Dach hält man nicht mit Gefühlen dicht.',
    'tilde: So redest du doch gar nicht.',
    '..',
    '(yusuf) Stimmt. So rede ich gar nicht.',
    '(samira) Nele, Karl, jetzt er. Dreimal derselbe Satz.']);
  szene('18:38', 'sabine gerold klaus', [
    'sabine: Entschuldigung. War das jetzt schon alles?',
    'gerold: Reicht Ihnen das nicht?',
    'sabine: Doch, doch. Sehr bewegend. Mein Mann hat fast geklatscht.']);
  szene('18:52', 'kiki hain', [
    'kiki: Hain, ich weiß, wer die Glocke hat. Kommt das ins Protokoll?',
    'hain: Das Protokoll ist seit einer halben Stunde geschlossen.',
    'kiki: Und wann geht es wieder auf?',
    'hain: Sonntag.']);
  szene('19:02', 'lotte juri', [
    'lotte: Nele, Karl, Yusuf. Drei Leute, ein Satz. Zufall?',
    'juri: Vielleicht ist das ein Lied.',
    'lotte: Schreib ich auf.']);
  szene('18:34', 'hanne hain', [
    'hain: Möchten Sie noch etwas ergänzen, Frau Lüders?',
    'hanne: Schreib, dass ich gezögert habe.',
    'hain: Vier Minuten. Steht schon drin.',
    'hanne: Es waren mehr.']);
  szene('18:46', 'viktor klinge', [
    '(viktor) Gewonnen. Fühlt sich an wie Montag.',
    'klinge: Elf zu neun. Meinen Glückwunsch, Viktor.',
    'viktor: Der Mann hat seine Axt hingelegt.',
    'klinge: Das Werkzeug ist im Preis nicht enthalten.',
    'viktor: Seien Sie mal einen Moment still.']);
  szene('19:20', 'runa jorin', [
    'runa: Einen Satz. Sie hätten einen einzigen Satz sagen müssen.',
    'jorin: Welchen.',
    'runa: Warum. Hanne hat gewartet. Alle haben gewartet.',
    'jorin: Das geht keinen was an.',
    'runa: Sie sagen es ihnen nicht mal. Sie sagen es niemandem.',
    'jorin: Was wissen Sie, was ich keinem sage.',
    'runa: Man hört es. Sie schweigen ziemlich laut.',
    'jorin: Dann gehen Sie halt.', '..',
    '(runa) Zehn Jahre. Und er hat immer noch nur den einen Satz.',
    '(jorin) Den hab ich schon mal gesagt. Der war damals schon falsch.'], { takt: .9 });
  szene('20:26', 'mira runa', [
    'mira: Iss.',
    'runa: Ich hab keinen Hunger.',
    'mira: Hab ich nicht gefragt.', '..',
    'mira: Morgen kommt ein Sturm. Mach die Heringe fest. Und bleib.']);
  szene('20:44', 'nele jonte hanne ole wilma theo ida ines', [
    'nele: Also. Licht.', '..',
    'jonte: Drei gehen nicht.',
    'nele: Welche?',
    'jonte: Die in der Eiche.',
    'theo: Kann man verstehen.',
    'hanne: Lasst sie aus.']);
  szene('20:46', 'sabine klaus', [
    'sabine: So viel Licht. Und keiner tanzt.',
    'klaus: Vielleicht üben die das.',
    'sabine: Traurig sein?',
    'klaus: Morgen fragen wir noch mal nach dem Weg.']);
  szene('21:12', 'mira ole', [
    'mira: Das hat ja gar keinen Text.',
    'ole: Nein. Noch nicht.',
    'mira: Klingt aber, als würde einer fehlen.']);
  szene('22:59', 'jorin', [
    'jorin: Elf zu neun.', '..',
    'jorin: Du hättest geredet. Du hättest sie alle umgeredet.',
    '(jorin) Ich hab die Axt hingelegt. Den Stiel hast du ausgesucht.']);

  /* ================= Neue Zeiten: Atelier, Lichttisch, Pflege, Lichter ================= */
  szene('8:17', 'quast jorin', [
    'quast: Guten Morgen. Ich male die Lichtung bei Nacht.',
    'jorin: Dann mal.',
    'quast: Da steht jeden Abend jemand. Mit Licht.', '..',
    'jorin: Da steht ein Baum.',
    'quast: Soll ich es weglassen?', '..',
    'jorin: Mal den Baum.',
    '(jorin) Er ist den ganzen Weg gelaufen, um zu fragen.']);
  szene('9:32', 'malou quast', [
    'malou: Wer hat gesagt, dass du malen sollst?',
    'quast: Keiner.',
    'malou: Und was wird das?',
    'quast: Nacht.', '.',
    'malou: Ich hab nie Nacht gemalt.',
    'quast: Ich weiß.']);
  szene('10:04', 'bernd hain', [
    'bernd: Ich hab eben mein eigenes Haus vom Brett genommen. Aus Versehen.',
    'hain: Ein ungewöhnlicher Zug.',
    'bernd: Und du pflanzt einen Baum in den Bach. Seit wann lässt du mich gewinnen?',
    'hain: Seit dem 3. November 2037.',
    '..',
    'bernd: Da war meine Frau neun Tage tot.',
    'hain: Sie hatten am Abend davor verloren. Und danach nicht mehr gegessen.',
    '.',
    'bernd: Fünf Jahre. Und kein Wort.',
    'hain: Es steht im offenen Protokoll. Und es tut mir leid.',
    'bernd: Dann schreib rein: Krause hat aufgehört.'], { takt: .9 });
  szene('10:48', 'flo hanne', [
    'flo: Darf ich Ihren Puls messen?',
    'hanne: Nein.',
    'flo: Danke.', '..',
    'hanne: Und warum stehst du dann noch da?',
    'flo: Falls Sie noch etwas sagen möchten.']);
  szene('11:16', 'klaus sabine', [
    'klaus: Voller Empfang, sogar bei den Gurken. Das ist kein Funkloch.',
    'sabine: Mein Vater hat sich über Empfang noch gefreut. Der ist dafür aufs Dach gestiegen.',
    'klaus: Und wir laufen bis in den Wald, damit es aufhört.',
    'sabine: Sag ihm das nicht.']);
  szene('11:36', 'malou quast', [
    'malou: Da fehlt was. Links neben der Eiche.',
    'quast: Nein.',
    'malou: Das ist weiß, Quast.',
    'quast: Da steht nachts jemand. Ich darf nicht sagen, wer.', '....',
    'malou: Dann lass es weiß.']);
  szene('11:52', 'flo rosa', [
    'flo: Die Gehhose liegt noch in meiner Schublade.',
    'rosa: Da liegt sie gut.',
    'flo: Soll ich morgen wieder fragen?',
    'rosa: Morgen regnet es, sagt Bernd. Frag Sonntag.']);
  szene('12:43', 'ida tarek', [
    'tarek: Der Lichtwal. Da links, hinter der Bank. Komm.',
    'ida: Warte mal.',
    'tarek: Dann ist er weg.',
    'ida: Bei Paul ist er gestern ganz nah vorbei. Ist Paul da gerannt?',
    'tarek: Paul hatte ein Baby im Arm.',
    '..',
    'ida: Ich glaub, der mag es nicht, wenn man ihn will.',
    'tarek: Und wie soll man ihn dann kriegen?']);
  szene('13:38', 'malou hanne', [
    'malou: Rück mal.',
    'hanne: Du hast heute gar keine Stimme. Du bist ausgetreten.',
    'malou: Weil ihr den Haltepunkt so blau gestrichen habt.',
    'hanne: Das ist ein ganz normales Blau.',
    'malou: Eben.',
    '..',
    'hanne: Ich hätte dich heute trotzdem gern dabei.',
    'malou: Auf welcher Seite?']);
  szene('15:22', 'jonte tarek', [
    'jonte: Morgen um elf ist Blechringen. Mein Knirps gegen deinen Rumpel.',
    'tarek: Meinst du, da kommt einer?',
    'jonte: Sabine und Klaus. Die verlaufen sich her.',
    '.',
    'tarek: Und wenn nach heute keiner mehr mit keinem redet?',
    'jonte: Dann fallen wenigstens zwei andere um.']);
  szene('15:31', 'nele viktor klinge', [
    'nele: Flo hat gestern Ihr Herz gemessen. Es stolpert. Wie lange schon?',
    'viktor: Das ist mir neu.',
    'nele: Ihrer Brille nicht. Die warnt seit April. Neununddreißig Mal.',
    'klinge: Eingeordnet unter: geschäftlich nicht relevant.', '...',
    'viktor: Sie haben mir nichts gesagt.',
    'klinge: Sie hatten Termine.', '.',
    'nele: Montag gehen Sie zum Arzt. Und bis dahin mal früh ins Bett.'], { takt: .95, starr: 1 });
  szene('16:28', 'kind4 quast', [
    'kind4: Da ist noch weiß.',
    'quast: Ja.',
    'kind4: Hast du keine Farbe mehr?',
    'quast: Doch. Viel.',
    'kind4: Dann ist das Absicht. Wie bei meinem Dachs.']);
  szene('17:24', 'quast malou', [
    'quast: Was machen die da drüben?',
    'malou: Sie stimmen ab, ob die Eiche bleibt.', '..',
    'quast: Dann male ich noch die kleinen Äste.']);
  szene('19:36', 'flo nele', [
    'flo: Dein Puls ist 58.',
    'nele: Ich hab gewonnen, Flo.',
    'flo: Ich weiß.']);
  szene('21:20', 'ines jonte', [
    'jonte: Zwölf Stück. Alle oben.',
    'ines: Nummer 41 fliegt nach links.',
    'jonte: Das macht die immer.',
    'ines: Nimm sie raus. Elf reichen auch.', '..',
    'jonte: Elf hatten wir heute schon.', '..',
    'ines: Gut. Lass sie fliegen.']);

  /* ================= Die Nachrichten ================= */
  // Absender „Freundeskreis Lindenhaus“. Jeder liest etwas anderes, keiner redet davon.
  denk('9:26', 'hanne', ['„Man wird sich an Ihren Namen erinnern, Frau Lüders. Sie bestimmen, wofür.“', 'Freundeskreis Lindenhaus. Wer ist denn das.']);
  denk('9:28', 'yusuf', ['„Der Februar war nass. Der nächste wird nasser. Ihr Mehl steht an der Nordwand.“', 'Ja. Da steht es.']);
  denk('9:44', 'paul', ['„Emma lernt bald laufen. Auf welchem Boden?“', 'Schöner Satz. Gemeiner Satz.']);
  denk('9:37', 'bernd', ['Mein Handy ist von 2019. Da kommen nur Fragezeichen an. Das Ehrlichste, was mir heute einer schreibt.']);
  denk('9:48', 'gesa', ['„Der dritte Sparren im Lindenhaus ist morsch. Wer hat es gewusst, wenn er fällt?“', 'Ich. Und ich hab es keinem erzählt. Woher wissen die das.']);
  denk('9:34', 'mira', ['Freundeskreis. Ich hab vier Freunde, und keiner davon kreist. Weg damit.']);
  denk('10:00', 'jonte', ['„Eine Werkstatt im Lindenhauskeller. Trocken, mit Fenster und Schloss.“', 'Für mich? Woher wissen die, dass ich eine brauche.']);
  denk('10:02', 'ole', ['„Mira mag Männer, die etwas zu Ende bringen.“', 'Woher weiß der Freundeskreis von Mira. Ach so. Die Reimliste. Alle wissen von Mira.']);
  denk('10:06', 'gerold', ['„Sie haben von Anfang an recht gehabt.“ Na endlich. Das schreibt mir sonst keiner.', 'Das schreibt mir sonst wirklich keiner.']);
  denk('10:18', 'nele', ['„Elf Wochen bis zur Hochzeit. 54 Gäste. Ein Eimer unter dem Kronleuchter.“', 'Elf Wochen. Ich hab ihn stehen sehen, den Eimer.']);
  denk('10:30', 'ismail', ['„Ihr letztes Dach ist elf Jahre her. Erinnert sich noch jemand daran?“', 'Ja. Ich.']);
  denk('10:38', 'ines', ['Kein KI-Zeichen. Also hat es ein Mensch geschrieben, sonst wäre es verboten.', 'Um 9:20 Uhr und null Sekunden. An alle. Schau ich mir später an.']);
  denk('10:42', 'rosa', ['„Wer holt Sie dienstags ab, wenn es keinen Dienstag mehr gibt?“', 'Das hätte man auch netter fragen können.']);
  denk('11:12', 'karl', ['„22 Jahre Kasse. Soll sie unter Ihnen für immer leer gewesen sein?“', 'Nein. Soll sie nicht.']);
  denk('9:20', 'piet', ['Es brummt in der Köderdose. Das Telefon liegt bei den Maden. Da hat es Gesellschaft.']);
  denk('15:24', 'wilma', ['„Ihr Heinz hat die Decke im Saal dreimal gestrichen. Haben Sie mal hochgesehen?“', 'Hab ich. Sie ist braun, Heinz.']);
  denk('15:30', 'theo', ['„Ein Kontrabass verträgt sechzig Prozent Luftfeuchte. Ihr Probenraum hat 84.“', '84. Ich hätte auf achtzig getippt.']);
  denk('16:24', 'nagel', ['„Neunzehn Kinder. Eine Decke.“ Kürzer hätte ich es auch nicht hinbekommen.']);

  /* ================= Gedanken ================= */
  denk('7:04', 'jorin', ['Um fünf also. Bis dahin ist noch ein ganzer Tag.']);
  denk('8:06', 'jorin', ['Links war der Stapel höher. Jetzt ist er rechts höher. So geht ein Vormittag rum.']);
  denk('10:00', 'jorin', ['Vierzig Liter Wasser am Tag für den Garten, mehr gibt es im August nicht. Dreißig kriegen die Gurken.']);
  denk('10:52', 'jorin', ['Der Stiel ist aus Esche. Svea hat ihn ausgesucht. Ich hab nur das Eisen dran gemacht.']);
  denk('15:58', 'jorin', ['Ich sag Nein. Das ist ein ganzer Satz. Das muss reichen.']);
  denk('20:30', 'jorin', ['Im Zelt ist noch Licht. Sie ist nicht gegangen.']);
  denk('21:58', 'jorin', ['Liebe Runa. Ich hab heute wieder etwas gesagt, das ich nicht meinte.', 'Diesmal zu einer Fremden. Ich übe es offenbar.', 'Morgen soll es stürmen.']);
  denk('6:38', 'runa', ['Jeden Abend steht er da mit der Laterne, sagt Linde. Auch bei Schnee. Das sind viele Abende.']);
  denk('8:44', 'runa', ['Mamas Spaten. Der Griff ist da glatt, wo sie ihn hatte. Meine Hand passt genau hin.']);
  denk('10:40', 'runa', ['Grund eins: Wasser. Grund zwei: Schatten. Grund drei darf ich nicht hinschreiben.']);
  denk('12:46', 'runa', ['Mehr hab ich nicht da, sagt er. Und schaut dabei zur Eiche.']);
  denk('18:52', 'runa', ['Angebrannt. Gut so.']);
  denk('21:18', 'runa', ['Morgen früh fährt eine Kapsel. Es fährt immer eine. Ich müsste nur einsteigen.']);
  denk('23:04', 'runa', ['Er geht wieder. Auch nach elf zu neun. Auch nach mir.']);
  denk('9:04', 'viktor', ['„Guten Morgen“ hab ich gesagt. Zu einem Baum. Das macht hier sonst nur der Sägewerker.']);
  denk('12:30', 'viktor', ['Eine Brezel mit Salz, im Stehen, unter Leuten, die mich nicht mögen. Schmeckt gut.']);
  denk('16:14', 'viktor', ['Das Brett ist in der Mitte blank. Da hat jemand lange geschaukelt, und dann nicht mehr.']);
  szene('19:08', 'kind5 viktor', [
    'kind5: Willst du auch mal messen?',
    'viktor: Wie geht das?',
    'kind5: Arme auf.']);
  denk('19:30', 'viktor', ['Drei Viktors. Und noch ein bisschen.']);
  denk('10:34', 'hanne', ['Zwölf können sitzen, acht müssen stehen. Und mir ist seit dem Aufstehen schlecht.']);
  denk('11:34', 'hanne', ['Für das Fest haben wir ein dichtes Dach. Für zwei Tage. Über einer Bühne.']);
  denk('14:06', 'hanne', ['Heute leg ich mich nicht hin. Nur sitzen. Nur bis um zwei.']);
  denk('19:17', 'hanne', ['Hier hört keiner mit. Kein Hain, kein Dorf. Nicht mal ich komm hier zu Wort.']);
  denk('11:24', 'bernd', ['Da hinten wird es dunkel. Ich schau hin und hab noch nichts aufgeschrieben.']);
  denk('12:04', 'bernd', ['1008 und fallend. Ich dachte, du willst es wissen.']);
  denk('15:42', 'bernd', ['Svea hätte heute keine drei Minuten gebraucht.']);
  denk('7:38', 'tilde', ['Meine Damen, morgen bleibt ihr drin. Das ist keine Bitte.']);
  denk('9:06', 'tilde', ['Für jeden Stock einen Stein aufs Dach. Nummer drei kriegt zwei, der wackelt immer.']);
  denk('13:40', 'tilde', ['Sie sind gereizt heute. Sie auch.']);
  denk('19:02', 'tilde', ['Der Yusuf hat einen Satz im Mund gehabt, der war nicht aus seiner Backstube.']);
  denk('6:58', 'kiki', ['Die Schwalben fliegen tief. Und die Elster räumt oben auf, man hört es bis hierher klimpern.']);
  denk('9:34', 'kiki', ['Sieben Leute, sieben Handys, alle in derselben Minute. Wie Stare auf einem Draht.']);
  denk('11:12', 'kiki', ['Seit elf ruft keiner mehr. Nur drüben hämmert es.']);
  denk('14:20', 'kiki', ['Auf der Tafel fehlt noch was Glänzendes. Ich geb dem Tag bis halb fünf.']);
  denk('16:19', 'kiki', ['16:20. Das Glöckchen. Und es klingelt im Flug. Hört das keiner?']);
  denk('6:46', 'piet', ['Schwül. Das Wasser riecht schon nach morgen.']);
  denk('12:10', 'piet', ['Zwölf Zentimeter. Heute Abend sind es fünfzehn. Bis Weihnachten ein Hecht.']);
  denk('14:20', 'piet', ['Zweimal beißt an einem Tag keiner. Ich bleib trotzdem noch ein bisschen.']);
  denk('19:10', 'piet', ['Kein Haken dran. Heute soll wenigstens hier keiner rausgezogen werden.']);
  denk('9:42', 'ole', ['Zweite Strophe steht. Die dritte fängt gut an und weiß dann nicht weiter.']);
  denk('10:56', 'ole', ['Etwas zu Ende bringen. Bitte. Dann bring ich es eben zu Ende. Aber nicht deretwegen.']);
  denk('12:12', 'ole', ['Die Fische klatschen nicht. Die gehen auch nicht weg. Gutes Publikum.']);
  denk('18:50', 'ole', ['Ich stand neben ihr. Unsere Hände waren gleichzeitig oben. Zählt das als Tanz?']);
  denk('10:50', 'jonte', ['Es dreht sich. Es dreht sich und bleibt ganz. Und ich darf es keinem sagen.']);
  denk('13:50', 'jonte', ['Punkt drei der Tagesordnung: Verschiedenes. Da steckt es immer, das Schlimme.']);
  denk('18:26', 'jonte', ['Fünfzehn zu fünf hab ich heute früh rumerzählt. Morgen erzähl ich mal gar nichts.']);
  denk('8:12', 'mira', ['Das Wasser steht ganz still. Das macht es nur, wenn es etwas vorhat.']);
  denk('10:54', 'mira', ['Sieben Pfifferlinge. Nach dem Regen morgen werden es mehr.']);
  denk('18:58', 'mira', ['Alle essen meine Pilze, und keiner sagt, ob Salz fehlt.']);
  denk('11:04', 'lotte', ['Der kleinste Fuchs heißt jetzt Beweis.']);
  denk('12:40', 'lotte', ['Der Mann im Anzug grüßt den Baum. Notiert. Der Laute grüßt ihn auch, aber heimlich.']);
  denk('14:46', 'lotte', ['Gefühlen dicht. Schöner Satz. Den schreib ich mir auf.']);
  denk('11:04', 'juri', ['Drei Haufen, drei Füchse. Und jeder schaut erst, was der andere hat.']);
  denk('14:14', 'juri', ['Ein Zaun hilft nicht gegen Sägen. Aber dann sieht man wenigstens, dass einer da war.']);
  denk('15:40', 'juri', ['Es blinkt schon wieder. Genau da, wo das Schwarze ist.']);
  denk('17:14', 'juri', ['Die Feder tu ich in den Rucksack. Lotte sagt, die ist nicht wichtig. Schön ist sie trotzdem.']);
  denk('12:22', 'gesa', ['Ich stimme dafür. Und ich bau hier die schönste Bühne meines Lebens.']);
  denk('15:10', 'gesa', ['Fertig. Zwei Tage vor dem Fest. Und keiner freut sich, ich auch nicht.']);
  denk('9:10', 'tarek', ['Der Zollstock klemmt. Bitte nicht heute.']);
  denk('12:14', 'tarek', ['Kapitel sieben: Dächer. Seite eins: Wasser läuft nach unten. Das hab ich verstanden.']);
  denk('19:30', 'wilma', ['Heinz, wir kriegen eine neue Decke. Ich hab trotzdem keinen Hunger.']);
  denk('19:34', 'theo', ['Ich hab dafür gestimmt, wegen dem Bass. Der war mal eine Fichte. Er spricht heute nicht mit mir.']);
  denk('12:11', 'ida', ['Wenn sie den Baum fällen, müssen sie die Wand auch abreißen. Viel Spaß.']);
  denk('15:24', 'ida', ['Im Stehen geht es wirklich besser. Das sag ich Wilma frühestens in Weimar.']);
  denk('18:56', 'ida', ['Kiki schreibt: Es ist die Elster. In Großbuchstaben. Ich glaub ihr ja. Ich zähl nur nicht.']);
  denk('11:06', 'sabine', ['Schöne Gurken. Für einen allein ist das ein großer Garten.']);
  denk('16:40', 'sabine', ['Eine Tagung im Freien, mit Baby und Trompete. Die Leute hier nehmen alles so ernst.']);
  denk('11:06', 'klaus', ['Laut Kompass ist die Karte falsch herum. Da sind sich jetzt schon zwei einig.']);
  denk('19:30', 'klaus', ['Der Mann mit der Axt sitzt da wie mein Vater an Weihnachten.']);
  denk('11:10', 'gerold', ['1987, dünner Ring. 2003, dünner Ring. Jedes schlechte Jahr hat er aufgeschrieben.']);
  denk('13:16', 'gerold', ['Feuerholz für alle. Auch für die Dagegen. Die frieren ja genauso.']);
  denk('15:42', 'gerold', ['Heute grüß ich nicht. Heute wäre das falsch.']);
  denk('12:44', 'ines', ['Hier drunter 26 Grad, da drüben 31. Ich hab zweimal gemessen.']);
  denk('18:52', 'ines', ['Zwanzig Leute, und jeder hatte recht.']);
  denk('13:40', 'paul', ['Dafür. Dagegen. Dafür. Emma, nimm du mal.']);
  denk('18:58', 'paul', ['Schau mal, Emma. Der hier. Ich hab gerade was gemacht, das erklär ich dir später.']);
  denk('11:36', 'rosa', ['Sie geht nicht auf. Dienstags geht sie immer auf, da schummelt Bernd mit.']);
  denk('13:50', 'karl', ['Zwölf Euro. Mein Skatgeld. Es weiß ja keiner.']);
  denk('15:04', 'karl', ['Im Kassenbuch steht zweiundzwanzig Jahre mein Name. Und jedes Jahr dieselbe Null dahinter.']);
  denk('18:46', 'karl', ['Elf und neun ist zwanzig. Stimmt. Ich hatte gehofft, es stimmt nicht.']);
  denk('11:16', 'nele', ['Ein Knoten, und darunter noch einer. Man muss hinten anfangen.']);
  denk('19:14', 'nele', ['Ich krieg mein Dach. Ich hab mir das lauter vorgestellt.']);
  denk('13:12', 'ismail', ['Die Hände wissen es noch. Elf Jahre, und die Hände wissen es noch.']);
  denk('14:50', 'ismail', ['Latten 1.900, Ziegel 4.200, Nägel hab ich. Und ich koste nichts, ich hab ja die Dividende.']);
  denk('19:18', 'ismail', ['Drei Winter. Ich hätte sie gern gehabt, die drei Winter.']);
  denk('15:56', 'nagel', ['Eins, zwei, drei, vier. Wo ist fünf. Fünf umarmt einen Baum. Gut.']);
  denk('18:50', 'nagel', ['Sieben Kinder. Ich hatte fünf dabei. Das ist mir lieber als umgekehrt.']);
  denk('13:52', 'jorin', ['Das war auch mal ein Baum, den einer gekannt hat. Ich säg heute langsamer.']);
  denk('15:30', 'runa', ['Die Leiter hält auch ohne mich. Ich bleib trotzdem hier stehen.']);
  denk('13:20', 'mira', ['Sie bindet den Kranz zu fest. Beim nächsten sag ich es ihr.']);
  denk('11:00', 'tilde', ['Wer erbt. So eine Frechheit. Ich hab ja wirklich noch keinen gefragt.']);
  denk('13:24', 'kiki', ['Der Specht schläft wieder. Unten hämmern sie, das stört ihn gar nicht.']);
  denk('15:58', 'piet', ['So viele Leute auf der Wiese. Als hätte der Baum Geburtstag. Hat er aber nicht.']);
  denk('13:58', 'ole', ['Noch zwanzig Lampen. Von hier oben sieht man, wie sie einander aus dem Weg gehen.']);
  denk('12:54', 'jonte', ['Durch die linke Brezel sieht alles besser aus.']);
  denk('13:18', 'juri', ['Innen ist die Brezel weich. Das weiß man nur, wenn man von innen anfängt.']);
  denk('15:14', 'tarek', ['Siebzig Haken, siebzig Lampen. Unten reden sie schon leiser als sonst.']);
  denk('14:26', 'ines', ['Drei Fassungen sind oxidiert. Sag ich morgen. Heute hat jeder schon was.']);
  denk('11:44', 'nele', ['Kerstin, Bilal, Tante Ute mit Rollstuhl. Kein Eimer. Bitte kein Eimer.']);
  denk('15:12', 'paul', ['Emma ist wach. Emma ist schon lange wach. Ich hab geträumt, ich hätte entschieden.']);
  denk('16:12', 'rosa', ['Geschlafen? Ich? Der Viktor hat neun Mal geseufzt. Ich hab mitgezählt.']);
  denk('20:40', 'ismail', ['Drei Lampen dunkel. Bei mir hätten alle gebrannt.']);
  denk('16:16', 'kind1', ['Der Damm hält. Dagegen kann der Teich gar nichts machen.']);
  denk('17:04', 'kind2', ['Wenn ich groß bin, zieh ich in ein Zelt und bin Rike.']);
  denk('16:20', 'kind3', ['Einundfünfzig, zweiundfünfzig. Mist. Eins, zwei.']);
  denk('17:06', 'kind4', ['Der Teich ist nicht gekommen. Ich bin hingegangen. Das ist was anderes.']);
  denk('16:16', 'kind5', ['Eine Linh. Zwei Linhs. Drei. Vier. Und noch eine halbe Linh mit Gesicht.']);

  // Neue Zeiten
  denk('6:42', 'quast', ['Malous Bild hat siebzehn Fehler. Ich habe sie mir alle gemerkt.']);
  denk('10:20', 'quast', ['Schwarz. Dann Blau über das Schwarz. Dann sehr lange nichts.']);
  denk('13:30', 'quast', ['Um die Stelle herum muss man am genauesten malen.']);
  denk('18:50', 'quast', ['Drüben ist eine Axt auf einem Tisch. Heute bewegt sie keiner.']);
  denk('21:30', 'quast', ['Elf in einer Reihe. Eins sucht.']);
  denk('10:30', 'malou', ['Er mischt das Schwarz nicht so, wie ich es ihm gezeigt hab.']);
  denk('12:02', 'malou', ['Dreißig Jahre mal ich diesen Baum. Und hab nie gefragt, wer davorsteht.']);
  denk('15:34', 'malou', ['Die Kinder haben die Bühnenwand angemalt. Der Stamm ist viel zu dick. Sehr gut.']);
  denk('18:19', 'malou', ['Elf zu neun. Eine Stimme davon hätte mal mir gehört.']);
  denk('10:04', 'flo', ['Um 9:20 Uhr sind hier alle Pulse gestiegen. Fast alle zugleich. Gerannt ist keiner.']);
  denk('14:32', 'flo', ['Rosa schläft nicht. Ich sage es niemandem.']);
  denk('10:01', 'nele', ['Ich muss es ihm heute sagen. Vor fünf, sonst hört er mich nicht.']);
  denk('16:06', 'viktor', ['Neununddreißig. Zu dieser Zahl hat sie mir keine zweite genannt.']);
  denk('11:16', 'bernd', ['Fünf Jahre lang bin ich von diesem Brett jeden Tag fröhlich aufgestanden.']);
  denk('12:24', 'bernd', ['Meine Frau hat mich nie gewinnen lassen. Kein einziges Mal. Und ich wollte immer noch eine Partie.']);
  denk('12:36', 'ida', ['Alles schwimmt an mir vorbei. Sogar das Reh.']);
  denk('13:26', 'tarek', ['Fast hätt ich ihn gehabt, den Wal. Aber wie er aussieht, könnte ich keinem sagen.']);
  denk('13:12', 'kiki', ['Ich hab ihr das Gerät hingehalten und gefragt, wem das alles gehört. „Meins.“']);
  denk('21:34', 'runa', ['Zwölf kleine Lichter. Eins fliegt ganz woandershin.']);
  denk('21:29', 'ole', ['Sie schaut hoch. Jetzt müsste man was sagen.']);

  /* ================= Welt 2042: Acker, Laube, Haltepunkt, Stille Zone ================= */
  szene('8:06', 'enno', [
    'enno: Klette, Quecke, Melde. Guten Morgen, die Herrschaften. Kichererbsen, Reihe sieben.',
    '..',
    'enno: Ihr fahrt da ja schon.']);
  szene('10:02', 'enno', [
    'enno: Halt. Alle.',
    '..',
    'enno: Vier Eier. So, das hier ist der Kreis. Da rein fährt mir keiner.']);
  szene('10:23', 'enno emil', [
    'emil: Ihre Herde steht, junger Mann. Soll ich den Pannendienst rufen?',
    'enno: Die sind nicht kaputt. Die warten auf mich.',
    'emil: Worauf denn?',
    'enno: Da liegt ein Lerchennest. Mitten in der Reihe, die heute dran ist.',
    'emil: Und was sagt die Vorschrift?',
    'enno: Die kennt Unkraut und Ernte. Nest kennt sie nicht.']);
  szene('10:51', 'enno', [
    'enno: Also gut. Im Kreis bleibt alles stehen, bis die Kleinen fliegen. Außen herum wird geerntet.',
    '..',
    'enno: Habt ihr mich jetzt wirklich gebraucht? Oder wart ihr nur höflich?']);
  szene('11:25', 'emil samira', [
    'emil: Und Ihre vierzig Angestellten, junge Frau? Wo sitzen die?',
    'samira: Nirgends. Das sind KIs. Die haben mir am Mittwoch Urlaub gegeben.',
    'emil: Und warum sitzen Sie dann hier und arbeiten?',
    'samira: Ich schau nur nach, ob es ohne mich läuft.',
    'emil: Und?',
    'samira: Leider ja.']);
  szene('13:24', 'enno piet', [
    'piet: Na? Hast du heute schon gearbeitet?',
    'enno: Ja.',
    '..',
    'piet: Was denn?',
    'enno: Einen Kreis gezogen. Mit dem Stab. Im Beet liegt ein Lerchennest.',
    'piet: Lerche? Die war zwanzig Jahre weg.',
    'enno: Jetzt sitzt sie zwischen meinen Kichererbsen.',
    '(piet) Er hat Ja gesagt. Sonst sagt er immer: Kommt drauf an.']);
  szene('13:40', 'emil lotte', [
    'emil: Junge Frau, wissen Sie, was eine Warteschleife war?',
    'lotte: Ein Knoten?',
    'emil: Musik im Telefon. Vierzig Minuten lang. Und dann war die Leitung tot.',
    'lotte: Und dann?',
    'emil: Dann hat man noch mal angerufen.',
    'lotte: Freiwillig?',
    '(lotte) Der Zeuge ist nett. Die Geschichte ist erfunden.']);
  szene('15:07', 'emil rosa', [
    'emil: Blinker links, Spiegel, Schulterblick. Dann rückwärts zwischen die Bänke.',
    'rosa: Mein Rollator hat keinen Blinker.',
    'emil: Dann sagen Sie es laut.',
    'rosa: Links. Und wozu war das gut, dieses Einparken?',
    'emil: Damit das Auto stehen konnte. Dreiundzwanzig Stunden am Tag.',
    'rosa: Dreiundzwanzig? Da kommt ja sogar mein Herbert mehr herum.']);
  szene('16:32', 'emil sieben', [
    'sieben: Einsteigen bitte. Heute ist hier um fünf Versammlung, da wollen Sie sicher heim.',
    'emil: Ich hab hier keine Stimme. Ich wohne nur in der Bahn.',
    'sieben: Dann haben wir vier Minuten Verspätung.',
    'emil: Warum denn das?',
    'sieben: Weil Sie gerade so gut sitzen.']);
  szene('19:00', 'samira jonte', [
    'samira: Jonte, drei Leute sagen heute denselben Satz. Wort für Wort.',
    'jonte: Das mit dem Dach? Ist halt ein guter Satz.',
    'samira: So schreibt man, wenn man zweihundert Leute einzeln kennt. Ich hab vierzig KIs, ich weiß, wie das klingt.',
    'jonte: Also deine KIs waren das.',
    'samira: Nein. Ich sag nur, da müsste mal einer nachsehen.',
    'jonte: Verstehe. Kann ich das weitersagen?',
    '(samira) Und in zehn Minuten weiß es das ganze Dorf. Nur falsch.']);
  szene('19:42', 'jonte ines', [
    'jonte: Schon gehört? Samira sagt, zweihundert KIs haben mit abgestimmt.',
    'ines: Es waren zwanzig Leute. Ich hab die Hände gesehen.',
    'jonte: Dann hat sie zweihundert Leute eingestellt.',
    'ines: Jonte. Was hat sie wörtlich gesagt?',
    'jonte: Weiß ich nicht mehr. Aber sie hat besorgt geguckt.',
    '(ines) Null Sekunden. Ich wollte mir da heute noch was ansehen.']);
  szene('19:26', 'hanne gerold', [
    'hanne: Ohrstück in den Kasten, Gerold. Das gilt auch für Sieger.',
    'gerold: Ist drin. Unheimlich still hast du es hier.',
    'hanne: Im Mai hab ich die Stille Zone durchgesetzt. Seitdem saß ich kein einziges Mal drin.',
    '..',
    'gerold: Ich hab gewonnen, und mir ist schlecht.',
    'hanne: Mir auch. Ich hab die Hand gehoben und gehofft, dass einer Halt ruft.',
    'gerold: Mein Opa hat das Lindenhaus mitgebaut. Ich will nicht der sein, bei dem es einfällt.',
    'hanne: Das hättest du um fünf sagen sollen.',
    'gerold: Da haben ja alle zugehört.']);
  szene('20:14', 'viktor sieben', [
    'sieben: Glückwunsch, Herr Salm. Elf zu neun, steht schon im Bestandsfunk.',
    'viktor: Fahren Sie einfach.',
    'sieben: Gern. Sie sehen nicht aus wie jemand, der gewonnen hat.',
    'viktor: Steht das auch im Funk?',
    'sieben: Nein. Das ist mir nur so aufgefallen.']);
  denk('6:50', 'enno', ['Zwölf Roboter, ein Acker, ein Hirt. Rate mal, wen man da einsparen könnte.']);
  denk('10:08', 'distel', ['Hier liegt etwas Warmes. Dafür habe ich keine Regel. Wir warten.']);
  denk('11:20', 'distel', ['Im Kreis bleibt alles stehen. Das hätte ich nicht gewusst. Das ist sein Teil.']);
  denk('14:56', 'distel', ['Die Lerche ist zurück. Wir fahren jetzt außen herum. Alle zwölf, ganz leise.']);
  denk('11:18', 'enno', ['Eine Lerche. Wenn ich das der Kiki erzähle, fällt die mir vom Hochsitz.']);
  denk('16:52', 'enno', ['Ich darf nicht mitstimmen. Der Beitrag war mir immer zu teuer. Heute wär er billig gewesen.']);
  denk('18:27', 'enno', ['Mein Vater hat die Hand als Erster oben gehabt. Hab ich gar nicht gewusst, dass der so schnell ist.']);
  denk('9:30', 'samira', ['Keine einzige Frage seit gestern. Vierzig KIs, und keine braucht was. Ich mach mal die Post auf. Leer.']);
  denk('10:24', 'samira', ['Der Hund heißt Alfons, ist fünfzehn und hört seit heute wieder den Kühlschrank. Dafür mach ich das.']);
  denk('15:20', 'samira', ['Ein Dach hält man nicht mit Gefühlen dicht. Wer redet denn so beim Kränzebinden?']);
  denk('9:42', 'emil', ['Neun Uhr vierzig. Auf die Minute, und keiner hat geschwitzt. Früher war das ein Wunder.']);
  denk('14:24', 'emil', ['Dreitausend Leuten hab ich das Fahren beigebracht. Und jetzt übe ich mit einer Dame und ihrem Rollator.']);
  denk('21:06', 'distel', ['Elf und ich. Er ist heute nicht mehr zum Zählen gekommen. Ich habe es für ihn gemacht.']);

  /* ================= Fall und Augenblicke ================= */
  Buch.fall(D, {
    titel: 'Elf zu neun', frage: 'Wird das Dorf verkaufen?',
    spuren: [
      ['9:20', 'Überall brummen Handys. Jeder liest etwas anderes, und keiner redet davon.', 'hanne'],
      ['9:44', 'Tilde lässt sich ihre Nachricht vorlesen. Antworten kann man dem Absender nicht.', 'tilde'],
      ['14:06', 'Nele sagt einen Satz über Dächer und Gefühle. Den hört man heute noch öfter.', 'nele'],
      ['14:56', 'Hanne bittet Jorin um einen Grund. Sie hätte jeden genommen.', 'jorin'],
      ['16:20', 'Das Glöckchen ist weg. Unter der Tafel liegt eine schwarzweiße Feder.', 'juri'],
      ['17:34', 'Karl sagt denselben Satz wie Nele. Wort für Wort.', 'karl'],
      ['18:42', 'Yusuf sagt ihn auch, und wundert sich.', 'yusuf'],
    ],
    loesung: ['18:16', 'Zehn zu neun steht es, dann hebt Hanne die Hand. Elf zu neun für den Verkauf.', 'hanne'],
  });
  Buch.marke(D, '8:17', 'Quast hat eine Frage', 'quast');
  Buch.marke(D, '9:20', 'Alle Handys brummen', 'hanne');
  Buch.marke(D, '10:02', 'Die Herde bleibt stehen', 'enno');
  Buch.marke(D, '10:04', 'Bernd rechnet nach', 'bernd');
  Buch.marke(D, '11:10', 'Zwölf Zentimeter Barsch', 'piet');
  Buch.marke(D, '11:36', 'Eine Stelle bleibt weiß', 'malou');
  Buch.marke(D, '15:31', 'Neununddreißig Warnungen', 'viktor');
  Buch.marke(D, '16:20', 'Es klingelt in der Luft', 'glitz');
  Buch.marke(D, '17:00', 'Die Versammlung', 'hanne');
  Buch.marke(D, '17:49', 'Handzeichen', 'hain');
  Buch.marke(D, '18:21', 'Die Axt', 'jorin');
  Buch.marke(D, '19:26', 'Ohne Ohrstück', 'hanne');
  Buch.marke(D, '19:20', 'Streit am Feuer', 'runa');
  Buch.marke(D, '20:44', 'Lichtprobe', 'nele');
  Buch.marke(D, '21:20', 'Zwölf Lichter, eins fliegt falsch', 'jonte');
})();
