'use strict';
/* Samstag, 9. August 2042: Der Sturm. Aufbau im Wettlauf mit dem Wetter, 19:14 der erste Tropfen, danach 25 Leute, ein Baby und ein Pflegeroboter in Jorins Hütte.
   Um 20:42 schlägt der Blitz in die Buche. Eine Treppenstufe knarrt nicht, jemand pfeift, und Jorin weiß Bescheid.
   Draußen steht Quast mit zwei Bildern und einer Plane. */
{
  const T = 5, p = (id, l) => Buch.plan(id, T, l), s = (zeit, wer, text, opt) => Buch.szene(T, zeit, wer, text, opt), d = (zeit, wer, ...text) => Buch.denk(T, zeit, wer, text);

  Buch.fall(T, {
    titel: 'Der Sturm', frage: 'Hält die Alte stand?',
    spuren: [
      ['7:05', 'Der Luftdruck fällt, Bernds Knie bestätigt das. Er und Hain haben um einen Kuchen gewettet, auf die Minute genau.', 'bernd'],
      ['13:15', 'Oles Stimmgabel lag eben noch auf der Bühne.', 'buehne.1'],
      ['14:45', 'Hallimasch an der Buche. Links halten die Wurzeln nur noch aus Gewohnheit.', 'bau.busch2'],
      ['19:14', 'Der erste Tropfen fällt auf die Dorfanzeige.', 'anschlag'],
      ['20:22', 'Die vierte Stufe knarrt bei jedem. Bei einer nicht.', 'treppe.sitz'],
      ['20:42', 'Der Blitz. Er war nah, und er war nicht in der Eiche.', 'bau.busch'],
      ['21:16', 'Jemand pfeift eine Melodie, die in keinem Liederbuch steht.', 'runa'],
    ],
    loesung: ['22:35', 'Die Alte steht. Den Blitz hat die Buche genommen. Oben an der Eiche fehlt ein Ast, aber das sieht heute keiner mehr.', 'eiche.vor'],
  });
  Buch.marke(T, '9:18', 'Rike bringt die Axt zurück', 'runa');
  Buch.marke(T, '11:45', 'Wichtel 3 biegt falsch ab', 'wichtel3');
  Buch.marke(T, '13:15', 'Die Stimmgabel verschwindet', 'glitz');
  Buch.marke(T, '17:10', 'Zwölf Namen', 'enno');
  Buch.marke(T, '19:14', 'Der erste Tropfen', 'bernd');
  Buch.marke(T, '19:24', 'Zwei Bilder, eine Plane', 'quast');
  Buch.marke(T, '20:42', 'Der Blitz', 'kiki');
  Buch.marke(T, '21:16', 'Rike pfeift', 'runa');
  Buch.marke(T, '22:42', 'Heimweg mit Laternen', 'hanne');

  /* ===== Hauptfiguren ===== */
  p('jorin', [
    ['5:00', 'bett', 'schlaeft'],
    ['5:35', 'waschbecken', 'waescht'],
    ['5:55', 'herd', 'kocht', { text: 'kocht Kaffee, eine Tasse' }],
    ['6:11', 'bank.1', 'trinkt', { text: 'trinkt Kaffee und sieht zur Tafel hinüber' }],
    ['8:04', 'eiche.vor', 'schaut', { text: 'sieht nach der Alten' }],
    ['8:52', 'saegebock', 'saegt', { text: 'sägt mit der Handsäge, die Axt fehlt' }],
    ['11:28', 'bienen.1', 'bindet', { text: 'zurrt die Bienenkästen fest' }],
    ['12:22', 'bank.2', 'isst', { text: 'isst Brot, sonst nichts' }],
    ['13:22', 'bau.busch', 'klopft', { text: 'klopft an die Buche und horcht' }],
    ['15:06', 'eiche.rechts', 'schaut', { text: 'prüft die Eiche und hört der Probe zu' }],
    ['15:50', 'stapel', 'stapelt', { text: 'trägt Holz unter die Plane' }],
    ['17:10', 'bank.1', 'ruht', { text: 'sitzt da und wartet auf Wetter' }],
    ['18:58', 'tuer.innen', 'steht', { text: 'steht in der Tür und lässt alle rein' }],
    ['19:48', 'herd', 'kocht', { text: 'kocht Suppe für zu viele Leute' }],
    ['20:37', 'ofen', 'leuchtet', { text: 'zündet die Kerzen an', item: 'kerze' }],
    ['21:57', 'herd', 'spuelt', { text: 'spült seit einer Weile dieselbe Tasse' }],
    ['22:26', 'tuer.aussen', 'schaut', { text: 'sieht nach, was noch steht' }],
    ['23:24', 'schreibtisch', 'schreibt', { tempo: 2.4, text: 'schreibt Brief Nummer 3.649' }],
    ['23:55', 'bett', 'schlaeft', { tempo: 3 }],
  ]);
  p('runa', [
    ['5:00', 'zelt.innen', 'schlaeft'],
    ['6:40', 'zelt.vor', 'gaehnt', { text: 'hat schlecht geschlafen' }],
    ['7:20', 'zelt.vor', 'bindet', { text: 'zurrt das Zelt nach' }],
    ['8:10', 'tafel.3', 'sitzt', { text: 'sitzt neben der Axt' }],
    ['9:00', 'holz.gast.1', 'redet', { traegt: 'axt', text: 'bringt die Axt zurück' }],
    ['9:58', 'platz.2', 'haengt', { text: 'hängt Wimpel auf' }],
    ['11:30', 'feuer.5', 'notiert', { text: 'trägt Bodenwerte nach' }],
    ['12:30', null, 'isst'],
    ['13:15', 'bau.busch2', 'graebt', { traegt: 'spaten', text: 'gräbt unter der Buche, mit einem geliehenen Spaten' }],
    ['15:03', 'platz.1', 'pfeift', { text: 'pfeift ein a' }],
    ['16:12', 'feuer.4', 'sitzt', { text: 'sitzt am kalten Feuer' }],
    ['17:18', 'eiche.grab', 'schaut', { text: 'steht da, wo er nachts immer steht' }],
    ['18:06', 'zelt.vor', 'bindet', { text: 'packt alles Trockene nach oben' }],
    ['19:08', 'schutz.3', 'sitzt', { eilig: 1, text: 'tropft auf die Dielen' }],
    ['20:19', 'oben.fenster', 'sucht', { tempo: 2.3, text: 'holt Decken aus der Truhe' }],
    ['20:29', 'schutz.3', 'verteilt', { tempo: 2.3, traegt: 'decke', text: 'verteilt Decken' }],
    ['21:12', null, 'pfeift', { text: 'pfeift leise mit' }],
    ['21:56', 'kammer.mitte', 'schaut', { tempo: 1.9, gehArm: 'traegtkind', text: 'steht in dem Zimmer. Das Poster hängt noch genauso schief' }],
    ['22:26', 'tuer.aussen', 'steht', { tempo: 2, dir: 2, versatz: [1, .2], text: 'verabschiedet sich' }],
    ['23:04', 'zelt.vor', 'leuchtet', { traegt: 'laterne', text: 'leuchtet das Zelt ab' }],
    ['23:42', 'zelt.innen', 'schlaeft'],
  ]);
  p('viktor', [
    ['5:00', 'rand.rechts', 'schlaeft'],
    ['9:36', 'eiche.rechts', 'klopft', { text: 'klopft an die Eiche, leiser als am Montag' }],
    ['10:50', 'wegweiser', 'liest', { text: 'liest den Wegweiser' }],
    ['11:26', 'anschlag', 'redet', { versatz: [-.6, .9], dir: 3 }],
    ['12:10', 'tafel.12', 'isst', { text: 'isst ein Brötchen' }],
    ['13:02', 'feuer.6', 'tablet', { text: 'prüft den Vertrag' }],
    ['14:12', 'platz.4', 'schaut', { text: 'sieht sich die Bretter an und nickt' }],
    ['15:16', 'bau.busch', 'klopft', { text: 'klopft an die Buche' }],
    ['16:22', 'atelier.gast.1', 'schaut', { text: 'sieht sich zwei Bilder an und bleibt am schiefen hängen' }],
    ['17:36', 'tafel.9', 'wartet', { text: 'wartet auf eine Kapsel, die nicht mehr kommt' }],
    ['19:10', 'schutz.18', 'steht', { eilig: 1, text: 'steht im Weg' }],
    ['19:56', 'spuele', 'spuelt', { text: 'trocknet Gläser ab' }],
    ['22:38', 'rand.rechts', 'schlaeft', { traegt: 'laterne' }],
  ]);

  /* ===== Lichtung ===== */
  p('mira', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['8:00', 'ufer.1', 'sammelt', { traegt: 'korb', text: 'erntet Minze, bevor der Hagel es tut' }],
    ['9:20', 'ufer.6', 'sammelt', { traegt: 'korb' }],
    ['9:50', 'platz.1', 'haengt', { text: 'hängt Wimpel auf' }],
    ['11:08', 'buehne.vor', 'hoertzu', { text: 'hört Ole beim Stimmen zu' }],
    ['12:12', 'feuer.3', 'isst', { traegt: 'korb' }],
    ['13:30', 'eiche.runde.7', 'sammelt', { traegt: 'korb', text: 'sammelt Schafgarbe' }],
    ['14:50', 'platz.7', 'hoertzu', { text: 'hört der Probe zu' }],
    ['16:24', 'bau.busch2', 'kniet', { traegt: 'korb', text: 'sieht nach den Füchsen' }],
    ['17:48', 'platz.8', 'sammelt', { text: 'räumt die Krüge weg' }],
    ['18:28', 'platz.3', 'haengt', { text: 'nimmt Wimpel ab' }],
    ['19:10', 'schutz.10', 'sitzt', { eilig: 1, traegt: 'korb', text: 'zupft sich Regen aus den Haaren' }],
    ['20:00', null, 'trinkt', { text: 'trinkt Tee aus eigenen Kräutern' }],
    ['21:20', 'fenster', 'schaut', { versatz: [-.1, -.95], text: 'steht mit Hanne am Fenster' }],
    ['22:40', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('hanne', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['7:58', 'anschlag', 'notiert', { traegt: 'klemmbrett', text: 'geht ihre Liste durch, 61 Punkte' }],
    ['9:46', 'buehne.vor', 'zeigt', { traegt: 'klemmbrett', text: 'zeigt, wohin' }],
    ['10:40', 'anschlag', 'notiert', { traegt: 'klemmbrett' }],
    ['12:16', 'feuer.4', 'notiert', { traegt: 'klemmbrett', text: 'isst nichts und schreibt' }],
    ['13:20', 'tafel.2', 'schreibt', { text: 'schreibt Tischkarten' }],
    ['14:46', 'platz.12', 'hoertzu', { text: 'hört drei Minuten zu, dann ruft die Liste' }],
    ['15:50', 'stapel', 'redet', { traegt: 'klemmbrett', text: 'braucht ein Dach', versatz: [1.3, .6], dir: 2 }],
    ['17:04', 'platz.6', 'notiert', { traegt: 'klemmbrett', text: 'zählt Leute und Stühle' }],
    ['18:54', 'tuer.aussen', 'zeigt', { traegt: 'klemmbrett', versatz: [1, -1], dir: 1, text: 'zählt alle durch die Tür' }],
    ['19:29', 'schutz.4', 'notiert', { text: 'zählt noch einmal nach' }],
    ['21:16', 'fenster', 'schaut', { text: 'hält Wache am Fenster' }],
    ['22:34', 'tuer.aussen', 'leuchtet', { versatz: [2.2, -.9], dir: 1, text: 'verteilt Laternen' }],
    ['23:02', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('bernd', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['6:20', 'station', 'misst', { text: 'liest die Wetterstation ab' }],
    ['7:22', 'anschlag', 'redet', { text: 'streitet mit Hain um eine Minute' }],
    ['8:06', 'eiche.runde.2', 'schaut', { text: 'sieht in den Himmel' }],
    ['9:08', 'tafel.7', 'notiert', { text: 'zeichnet die Druckkurve von Hand und sieht nicht zum Lichttisch' }],
    ['10:50', 'ring.5', 'schaut', { text: 'sieht zwei Schuhschachteln beim Streiten zu' }],
    ['12:05', 'tafel.4', 'isst', { text: 'isst Punkt zwölf Uhr vierzig' }],
    ['13:40', 'station', 'notiert', { text: 'liest ab und nickt' }],
    ['15:00', 'platz.9', 'hoertzu', { text: 'hört der Probe zu, mit Blick nach Westen' }],
    ['16:30', 'station', 'misst', { text: 'hält einen nassen Finger in die Luft' }],
    ['17:50', 'anschlag', 'wartet', { text: 'wartet auf den ersten Tropfen' }],
    ['19:23', 'sessel', 'notiert', { eilig: 1, text: 'sitzt im besten Sessel und führt Buch' }],
    ['21:10', null, 'hoertzu', { text: 'hört zu, ganz still' }],
    ['22:18', 'tuer.aussen', 'schaut', { versatz: [.9, -.6], text: 'sieht nach, was der Wind gemacht hat' }],
    ['22:56', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('tilde', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['7:28', 'bienen.1', 'imkert', { text: 'sagt den Bienen Bescheid' }],
    ['9:20', 'honigregal', 'stapelt', { text: 'räumt die Gläser in Kisten' }],
    ['10:32', 'bienen.2', 'imkert', { text: 'legt Steine auf die Deckel' }],
    ['12:40', 'tafel.5', 'isst', { text: 'isst und beaufsichtigt' }],
    ['13:36', 'garten.3', 'erntet', { text: 'erntet Jorins Tomaten, er tut es ja nicht' }],
    ['15:00', 'bank.1', 'ruht', { text: 'ruht genau so lange wie nötig' }],
    ['16:10', 'bienen.2', 'imkert', { text: 'legt das Ohr an den Kasten' }],
    ['17:30', 'garten.1', 'bindet', { text: 'bindet Bohnen hoch' }],
    ['19:06', 'tisch.1', 'sitzt', { eilig: 1, traegt: 'honig', text: 'sitzt am Tisch, als wär es ihrer' }],
    ['20:10', null, 'verteilt', { text: 'streicht Honigbrote, auch für die Falschen' }],
    ['21:10', null, 'hoertzu', {}],
    ['22:42', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('kiki', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['5:46', 'hochsitz.oben', 'fernglas', { text: 'sitzt auf dem Hochsitz' }],
    ['8:00', null, 'notiert', { text: 'schreibt auf, wer wann singt' }],
    ['9:30', null, 'fernglas', {}],
    ['12:00', null, 'isst', { text: 'isst einen Apfel, ohne hinzusehen' }],
    ['12:40', null, 'fernglas', { text: 'sieht zur Bühne' }],
    ['13:27', 'buehne.vor', 'redet', { traegt: 'buch', text: 'will Ole etwas sagen' }],
    ['14:26', 'hochsitz.oben', 'notiert', { traegt: 'buch', text: 'schreibt es wieder nur auf' }],
    ['16:20', null, 'fernglas', { text: 'zählt die Vögel, die noch da sind' }],
    ['18:12', 'station', 'schaut', { text: 'sieht den Schwalben nach' }],
    ['19:10', 'fenster', 'fernglas', { eilig: 1, traegt: 'buch', text: 'beobachtet die Eiche durchs Fenster' }],
    ['20:14', [18.6, 27.7, 1], 'liest', { pose: 'floor', text: 'blättert im Notizbuch' }],
    ['21:04', null, 'fernglas', { pose: 'floor', dir: 0, text: 'sucht die Eiche im Dunkeln' }],
    ['22:14', 'tuer.aussen', 'fernglas', { versatz: [2.1, -2.6], dir: 3, text: 'sieht als Erste hin' }],
    ['22:57', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('piet', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['5:20', 'steg.ende', 'angelt', { traegt: 'angel', text: 'angelt, bevor der Kaiser wach ist' }],
    ['8:20', 'ufer.2', 'angelt', { traegt: 'angel', text: 'versucht es von der anderen Seite' }],
    ['9:46', 'steg.ende', 'angelt', { traegt: 'angel', fang: 'ente', bei: 26, text: 'hat etwas am Haken' }],
    ['12:10', 'tafel.6', 'isst', { text: 'isst und schweigt über die Ente' }],
    ['13:30', 'boot', 'angelt', { traegt: 'angel', text: 'angelt vom Boot aus' }],
    ['16:40', 'steg.ende', 'angelt', { traegt: 'angel', text: 'spürt, dass Wetter in der Schnur ist' }],
    ['18:20', 'ufer.1', 'bindet', { text: 'bindet das Boot fest, dreimal' }],
    ['19:10', 'treppe.sitz', 'trinkt', { eilig: 1, traegt: 'angel', text: 'sitzt auf der Treppe' }],
    ['20:06', null, 'schlaeft', { text: 'schläft auf der Treppe, seit dem dritten Donner' }],
    ['22:42', null, 'gaehnt', { text: 'wacht auf' }],
    ['23:02', 'rand.links', 'schlaeft', { traegt: 'angel' }],
  ]);
  p('ole', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['9:30', 'buehne.1', 'schraubt', { traegt: 'gitarre', text: 'sucht das richtige Kabel' }],
    ['10:50', null, 'gitarre', { text: 'stimmt die Gitarre' }],
    ['12:06', 'tafel.7', 'isst', { text: 'isst und summt' }],
    ['12:56', 'feuer.8', 'schreibt', { text: 'sucht einen Schluss' }],
    ['13:36', 'buehne.1', 'sucht', { text: 'sucht seine Stimmgabel' }],
    ['14:55', null, 'gitarre', { text: 'probt mit der Kapelle' }],
    ['16:24', 'feuer.1', 'gitarre', { text: 'spielt immer dieselben vier Takte' }],
    ['17:40', null, 'schreibt', { text: 'schreibt eine Zeile und isst den Zettel fast auf' }],
    ['18:24', [38.0, 28.9, 3], 'haengt', { text: 'nimmt Wimpel ab, vor allem in Miras Nähe' }],
    ['19:10', 'schutz.11', 'ruht', { eilig: 1, traegt: 'gitarre', text: 'trocknet zuerst die Gitarre ab' }],
    ['20:59', null, 'gitarre', { text: 'spielt im Kerzenlicht' }],
    ['22:44', 'rand.links', 'schlaeft', { traegt: 'gitarre' }],
  ]);
  p('jonte', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['8:32', 'brotrad', 'redet', { text: 'bringt Neuigkeiten, die meisten falsch' }],
    ['9:27', 'rand.links', 'sucht', { eilig: 1 }],
    ['9:41', 'honigregal', 'stapelt', { eilig: 1, versatz: [.5, 1], text: 'bringt Spanngurte' }],
    ['10:09', 'landeplatz.neben', 'wartet', { eilig: 1, text: 'wartet auf ein Paket von der Konkurrenz' }],
    ['10:37', 'ring.1', 'schraubt', { text: 'setzt Knirps eine neue Feder ein' }],
    ['11:10', null, 'steuert', { text: 'steuert Knirps, mit der Zunge zwischen den Zähnen' }],
    ['12:06', 'platz.10', 'schraubt', { text: 'zurrt die Bänke zusammen' }],
    ['12:40', 'tafel.8', 'isst', { text: 'isst und erzählt' }],
    ['13:44', 'holz.gast.2', 'schraubt', { text: 'schraubt heimlich an etwas aus Speichen' }],
    ['15:10', 'brotrad', 'schraubt', { text: 'repariert das Lastenrad, sagt er' }],
    ['16:30', 'buehne.vor', 'stapelt', { text: 'bringt Werkzeug in Sicherheit' }],
    ['17:34', 'bank.3', 'schraubt', { text: 'schraubt ein kleines Windrad an die Bank' }],
    ['18:24', 'platz.5', 'haengt', { text: 'nimmt Wimpel ab' }],
    ['19:10', 'schutz.9', 'steht', { eilig: 1, text: 'meldet, was alle sehen' }],
    ['20:06', 'werkbank', 'schraubt', { text: 'schraubt etwas an einen Draht' }],
    ['22:45', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('yusuf', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['7:04', 'bank.2', 'redet', { traegt: 'brot', text: 'bringt Brot, zwei mehr als sonst' }],
    ['8:06', 'tafel.11', 'verteilt', { traegt: 'korb', text: 'stellt den Leuten Brötchen hin' }],
    ['8:50', 'rand.links', 'schlaeft'],
    ['15:36', 'tafel.10', 'verteilt', { traegt: 'korb', text: 'bringt Brot für morgen' }],
    ['16:40', 'eiche.runde.4', 'isst', { text: 'steht vor der Eiche und isst ein Hörnchen' }],
    ['17:46', 'tafel.10', 'stapelt', { text: 'packt das Brot wieder ein' }],
    ['19:08', 'tisch.3', 'verteilt', { eilig: 1, traegt: 'brot', text: 'bricht Brot' }],
    ['20:26', null, 'isst', {}],
    ['21:10', null, 'hoertzu', {}],
    ['22:24', 'kammer.mitte', 'schaut', { text: 'holt Juri', versatz: [.4, -.4] }],
    ['22:47', 'rand.links', 'schlaeft', { gehArm: 'traegtkind' }],
  ]);
  p('lotte', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['8:44', 'bau.busch', 'kniet', { traegt: 'lupe', text: 'beobachtet die Füchse, streng geheim' }],
    ['10:02', 'steg.mitte', 'notiert', { text: 'nimmt den Fang auf' }],
    ['10:54', 'ring.2', 'notiert', { eilig: 1, text: 'ist Schiedsrichterin. Es gibt Regeln' }],
    ['12:05', 'feuer.1', 'isst', { text: 'isst und wertet Spuren aus' }],
    ['13:00', 'eiche.runde.3', 'spielt', { text: 'sucht Fußabdrücke' }],
    ['13:56', 'platz.3', 'notiert', { traegt: 'lupe', text: 'vernimmt Ole' }],
    ['15:10', 'platz.5', 'notiert', { text: 'beobachtet die Kapelle, alle verdächtig' }],
    ['16:22', 'bau.busch', 'kniet', { text: 'bringt den Füchsen Brot' }],
    ['17:46', 'buehne.vor', 'sucht', { traegt: 'lupe', versatz: [.9, .3], text: 'untersucht den Tatort' }],
    ['19:10', 'schutz.1', 'schreibt', { eilig: 1, text: 'schreibt die Liste der Anwesenden' }],
    ['21:10', null, 'hoertzu', { text: 'hört zu und gähnt nur fast' }],
    ['21:50', null, 'schlaeft', { text: 'schläft mit dem Bleistift in der Hand' }],
    ['22:42', 'rand.links', 'schlaeft', { folgt: 'gesa', getragen: 1, abstand: 0, text: 'wird heimgetragen' }],
  ]);
  p('juri', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['8:44', 'bau.busch2', 'kniet', { traegt: 'rucksack', text: 'zählt Fuchswelpen, kommt auf vier' }],
    ['10:02', 'steg.mitte', 'schaut', { versatz: [.8, -.4], text: 'sieht der Schnur zu' }],
    ['10:54', [26.3, 46.4, 2], 'feuert', { eilig: 1, text: 'feuert beide an, damit es gerecht ist' }],
    ['12:05', 'feuer.2', 'isst', { text: 'isst das zweite Brötchen' }],
    ['13:00', 'eiche.runde.8', 'spielt', { text: 'findet einen Stock' }],
    ['13:56', 'platz.8', 'schaut', { text: 'vernimmt mit' }],
    ['15:10', 'platz.11', 'isst', { text: 'isst ein sichergestelltes Brötchen' }],
    ['16:22', 'bau.busch', 'kniet', { versatz: [.9, .6], text: 'lässt den Füchsen sein Brot da' }],
    ['17:46', 'platz.11', 'spielt', { text: 'bewacht den Tatort mit einem Stock' }],
    ['19:10', 'schutz.2', 'isst', { eilig: 1, traegt: 'rucksack', text: 'packt aus, was er alles dabei hat' }],
    ['20:58', null, 'schlaeft', { text: 'schläft im Sitzen' }],
    ['21:56', null, 'schlaeft', { folgt: 'runa', getragen: 1, abstand: 0, text: 'wird die Treppe hochgetragen' }],
    ['22:18', 'kammer.bett.liegen', 'schlaeft', { text: 'schläft in einem fremden Bett', direkt: 1, tempo: 8 }],
    ['22:47', 'rand.links', 'schlaeft', { folgt: 'yusuf', getragen: 1, abstand: 0, text: 'wird heimgetragen' }],
  ]);

  /* ===== Bühne und Kapelle ===== */
  p('gesa', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['7:14', 'buehne.2', 'haemmert', { traegt: 'hammer', text: 'nagelt die letzten Bretter fest' }],
    ['9:08', 'buehne.vor', 'zeigt', { versatz: [1.1, .4], text: 'nimmt Bretter an' }],
    ['10:10', 'buehne.5', 'schraubt', { text: 'verschraubt das Bühnendach' }],
    ['12:04', 'tafel.1', 'isst', { text: 'macht Mittag, zwanzig Minuten' }],
    ['13:24', [38.7, 23.9, 1], 'haemmert', { traegt: 'hammer', text: 'setzt Sturmlatten' }],
    ['14:46', 'platz.10', 'bindet', { text: 'spannt das Dach mit Seilen ab' }],
    ['16:14', 'buehne.3', 'schraubt', { text: 'zieht jede Schraube nach' }],
    ['18:18', 'buehne.5', 'haengt', { text: 'nimmt die Wimpel ab' }],
    ['19:10', 'schutz.7', 'sitzt', { eilig: 1, dir: 0, text: 'sieht sich die Balken an' }],
    ['21:08', null, 'hoertzu', { dir: 0 }],
    ['22:26', 'schutz.5', 'steht', { text: 'hebt Lotte hoch', pose: 'stand' }],
    ['22:42', 'rand.links', 'schlaeft', { gehArm: 'traegtkind' }],
  ]);
  p('tarek', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['7:14', 'buehne.3', 'misst', { traegt: 'zollstock', text: 'misst nach, was er gestern gemessen hat' }],
    ['9:20', 'platz.6', 'saegt', { traegt: 'brett', text: 'sägt ein Brett, Daumen drücken' }],
    ['10:04', 'buehne.3', 'haengt', { text: 'hängt die Lichterkette um' }],
    ['10:47', 'ring.4', 'steuert', { eilig: 1, text: 'steuert Rumpel und zählt dabei laut' }],
    ['12:05', 'tafel.2', 'isst', {}],
    ['13:14', 'buehne.2', 'misst', { traegt: 'zollstock', text: 'misst ein drittes Mal' }],
    ['13:48', 'platz.6', 'stapelt', { text: 'stapelt Reste nach Länge' }],
    ['14:46', 'platz.10', 'bindet', { versatz: [-.4, 1], text: 'hält ein Seil und hofft' }],
    ['16:14', 'buehne.2', 'haemmert', { traegt: 'hammer' }],
    ['18:18', 'buehne.2', 'haengt', { text: 'nimmt Wimpel ab und legt sie nach Farbe' }],
    ['19:10', 'schutz.6', 'sitzt', { eilig: 1, traegt: 'girlande', text: 'sortiert nasse Wimpel' }],
    ['21:08', null, 'hoertzu', {}],
    ['22:43', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('wilma', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['13:50', 'buehne.4', 'steht', { traegt: 'akkordeon', text: 'reibt sich die Hände warm' }],
    ['14:55', null, 'akkordeon', { text: 'probt mit der Kapelle' }],
    ['16:18', 'tafel.1', 'trinkt', { text: 'trinkt Kaffee und flucht über das Wetter' }],
    ['17:30', 'platz.2', 'redet', { traegt: 'akkordeon', text: 'packt die Instrumente ein' }],
    ['19:08', 'tisch.2', 'sitzt', { eilig: 1, traegt: 'akkordeon', text: 'hat den letzten Stuhl gekriegt' }],
    ['20:12', null, 'trinkt', { text: 'wärmt die Hände an der Tasse' }],
    ['21:10', null, 'hoertzu', { text: 'spielt im Kopf mit' }],
    ['22:43', 'rand.links', 'schlaeft', { traegt: 'akkordeon' }],
  ]);
  p('theo', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['13:50', 'buehne.5', 'schaut', { traegt: 'bass', text: 'redet dem Bass gut zu' }],
    ['14:53', 'buehne.2', 'bass', { traegt: 'bass', text: 'probt mit der Kapelle' }],
    ['16:12', 'buehne.5', 'streichelt', { text: 'reibt den Bass mit einem Tuch ab' }],
    ['17:20', 'platz.4', 'wartet', { traegt: 'bass', text: 'sieht zum Himmel, dann zum Bass' }],
    ['18:46', 'schutz.8', 'steht', { traegt: 'bass', dir: 1, text: 'hat den Bass zuerst reingebracht' }],
    ['19:50', null, 'ruht', { dir: 1, text: 'steht Arm in Arm mit dem Bass' }],
    ['20:59', null, 'bass', { text: 'zupft sehr leise mit' }],
    ['22:44', 'rand.links', 'schlaeft', { traegt: 'bass' }],
  ]);
  p('ida', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['13:52', 'buehne.2', 'handy', { traegt: 'trompete', versatz: [.3, -.6], text: 'ist da, körperlich' }],
    ['14:55', 'buehne.3', 'trompete', { text: 'probt mit der Kapelle' }],
    ['16:18', 'feuer.5', 'sitzt', { traegt: 'trompete', text: 'will ein Lied noch mal hören' }],
    ['17:24', 'ufer.1', 'trompete', { traegt: 'trompete', text: 'übt, wo es keiner hört, denkt sie' }],
    ['18:14', 'platz.7', 'handy', { text: 'filmt den Himmel' }],
    ['19:10', 'schutz.5', 'handy', { eilig: 1, traegt: 'trompete', text: 'hat kein Netz' }],
    ['20:50', null, 'hoertzu', { text: 'hat das Handy weggelegt' }],
    ['22:18', 'tisch.2', 'pfeift', { versatz: [1.1, .5], pose: 'stand', text: 'pfeift es nach' }],
    ['22:43', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);

  /* ===== Gäste des Tages ===== */
  p('sabine', [
    ['5:00', 'rand.hinten', 'schlaeft'],
    ['10:20', 'eiche.runde.1', 'schaut', { text: 'erkennt die Eiche wieder' }],
    ['11:10', 'feuer.9', 'trinkt', { text: 'macht Rast, wie jeden Tag' }],
    ['11:46', 'rand.vorn', 'schaut'],
    ['17:04', 'still.3', 'ruht', { text: 'macht Rast in einem Funkloch mit Bänken' }],
    ['18:08', 'platz.12', 'schaut', { text: 'kommt aus einer ganz anderen Richtung' }],
    ['19:10', 'schutz.14', 'steht', { eilig: 1, text: 'macht sich schmal' }],
    ['20:04', 'schutz.17', 'trinkt', { text: 'trinkt Suppe aus einem Zahnputzbecher' }],
    ['21:08', null, 'hoertzu', {}],
    ['22:44', 'rand.vorn', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('klaus', [
    ['5:00', 'rand.hinten', 'schlaeft'],
    ['10:20', 'eiche.runde.2', 'liest', { traegt: 'karte', versatz: [0, .3], text: 'liest die Karte falsch herum' }],
    ['11:10', 'feuer.10', 'liest', { traegt: 'karte', versatz: [-3.9, .6], text: 'dreht die Karte, es hilft nicht' }],
    ['11:46', 'rand.vorn', 'schaut', { traegt: 'karte' }],
    ['17:04', 'still.2', 'funkloch', { traegt: 'karte', text: 'hält ein altes Telefon hoch und empfängt nichts' }],
    ['18:08', 'platz.9', 'liest', { traegt: 'karte', text: 'ist sicher, dass er hier noch nie war' }],
    ['19:10', 'schutz.16', 'steht', { eilig: 1, traegt: 'karte', text: 'trocknet die Karte' }],
    ['20:04', null, 'liest', { text: 'liest die Karte bei schlechtem Licht' }],
    ['21:08', null, 'hoertzu', {}],
    ['22:44', 'rand.vorn', 'schlaeft', { traegt: 'karte' }],
  ]);
  p('paul', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['9:26', 'platz.4', 'haengt', { text: 'hängt Wimpel auf, mit einem Baby davor' }],
    ['11:20', 'feuer.7', 'ruht', { text: 'gibt Emma die Flasche' }],
    ['12:06', 'tafel.9', 'isst', { text: 'isst mit einer Hand' }],
    ['13:14', 'haengematte', 'schlaeft', { text: 'schläft, damit Emma schläft' }],
    ['15:30', 'platz.6', 'tanzt', { text: 'wiegt Emma im Takt der Kapelle' }],
    ['16:40', 'ufer.3', 'zeigt', { text: 'zeigt Emma die Enten' }],
    ['18:06', 'platz.1', 'haengt', { text: 'nimmt Wimpel ab' }],
    ['19:10', [14.2, 27.1, 1], 'steht', { eilig: 1, text: 'rubbelt Emma trocken, sie war gar nicht nass' }],
    ['20:00', null, 'steht', { text: 'wiegt Emma am warmen Ofen' }],
    ['21:08', null, 'hoertzu', { text: 'wiegt Emma im Takt' }],
    ['22:43', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('gerold', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['8:36', 'buehne.vor', 'redet', { traegt: 'brett', text: 'liefert Bretter und Meinungen' }],
    ['9:46', 'holz.gast.2', 'redet', { text: 'will sich nicht entschuldigen, aber fast' }],
    ['10:40', 'feuer.6', 'trinkt', { text: 'trinkt Kaffee, laut' }],
    ['11:04', 'ring.7', 'feuert', { text: 'feuert an. Hier darf man' }],
    ['11:56', 'eiche.runde.5', 'misst', { text: 'misst die Eiche mit den Armen' }],
    ['12:42', 'tafel.3', 'isst', {}],
    ['13:20', 'stapel', 'stapelt', { text: 'stapelt ungefragt Jorins Holz um' }],
    ['14:06', 'platz.5', 'zeigt', { text: 'weiß, wie man abspannt' }],
    ['14:58', 'rand.links', 'schlaeft'],
  ]);
  p('ines', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['9:30', 'buehne.4', 'schraubt', { traegt: 'koffer', text: 'prüft jede Lampe der Lichterkette' }],
    ['11:16', 'station', 'schraubt', { text: 'zurrt das Windrad der Station fest', versatz: [1, .3] }],
    ['12:22', 'bank.1', 'ruht', { text: 'hat den Blitzableiter festgezogen' }],
    ['13:26', 'tafel.11', 'isst', {}],
    ['14:20', 'brotrad', 'schaut', { text: 'wundert sich über Speichen, die keine Speichen sind' }],
    ['14:56', 'nebel.vor', 'schraubt', { traegt: 'koffer', text: 'zurrt die Nebelfänger fest' }],
    ['16:02', 'messknoten', 'schraubt', { text: 'nimmt den Messknoten vom Netz' }],
    ['17:10', 'rand.links', 'schlaeft', { traegt: 'koffer' }],
  ]);

  /* ===== Welt 2042: Acker, Laube, Waldbahn ===== */
  p('enno', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['5:36', 'acker.rand.2', 'huetet', { traegt: 'hirtenstab', text: 'schaut erst in den Himmel, dann auf die Herde' }],
    ['8:20', 'acker.wagen', 'isst', { text: 'frühstückt auf der Stufe vom Bauwagen' }],
    ['9:10', 'acker.rand.1', 'huetet', { traegt: 'hirtenstab' }],
    ['11:56', 'acker.wagen', 'schlaeft', { text: 'macht Mittag, mit dem Hut im Gesicht' }],
    ['13:08', 'acker.rand.1', 'huetet', { traegt: 'hirtenstab', text: 'passt auf, dass keiner ans Nest fährt' }],
    ['14:36', 'nebel.rinne', 'bindet', { text: 'zurrt die Nebelfänger fest' }],
    ['16:04', [64.3, 28.2, 2], 'winkt', { traegt: 'hirtenstab', text: 'ruft die Herde heim, jeden mit Namen' }],
    ['17:50', [59.5, 28.4, 0], 'haengt', { text: 'rollt eine Plane über zwölf Roboter' }],
    ['18:08', [59.9, 36.4, 0], 'schaut', { traegt: 'hirtenstab', text: 'sagt einem Vogel gute Nacht' }],
    ['18:34', 'schutz.22', 'steht', { eilig: 1, traegt: 'hirtenstab', dir: 2, text: 'steht neben der Treppe, auf der sein Vater sitzt' }],
    ['22:50', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('samira', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['9:26', 'laube.tisch.1', 'liest', { text: 'versucht Urlaub, mit einem Buch' }],
    ['13:46', [33.4, 25.5, 0], 'hoertzu', { text: 'steht da und möchte etwas tragen' }],
    ['14:50', null, 'redet', { text: 'bewirbt sich um einen Balken' }],
    ['15:42', [39.9, 27.6, 3], 'stapelt', { traegt: 'brett', text: 'trägt Bänke, Tische und einmal einen Kontrabasskoffer' }],
    ['17:12', null, 'ruht', { pose: 'stand', text: 'ruht sich aus, im Stehen' }],
    ['17:50', [36.0, 28.9, 3], 'haengt', { text: 'nimmt Wimpel ab' }],
    ['19:08', 'schutz.15', 'steht', { eilig: 1, text: 'hat zum ersten Mal seit Jahren kein Netz' }],
    ['20:58', null, 'hoertzu', {}],
    ['22:44', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('emil', [
    ['5:00', 'rand.rechts', 'schlaeft'],
    ['9:46', 'halt.vor.2', 'winkt', { text: 'winkt der Kapsel nach und hält die Mütze fest' }],
    ['9:58', 'feuer.8', 'ruht', { text: 'sitzt am kalten Feuer und hat Zeit' }],
    ['12:16', null, 'redet', { text: 'erklärt zwei Kindern das Ladekabel' }],
    ['12:53', [54.4, 31.2, 0], 'schaut', { text: 'sieht sich eine Ernte ohne Fahrer an' }],
    ['14:40', 'halt.bank.2', 'wartetbahn', { text: 'sitzt am Haltepunkt und schaut nach Westen' }],
    ['16:54', 'rand.rechts', 'schlaeft'],
  ]);

  /* ===== Neue Zeiten: Atelier und Pflege. Knirps, Rumpel und die Wichtel haben ihre Pläne in roboter.js, das Finale ist um 11:49 ===== */
  p('malou', [
    ['5:00', 'rand.links', 'schlaeft'],
    ['8:46', 'atelier.malou', 'schaut', { text: 'sieht erst in den Himmel, dann auf ihr schiefes Bild' }],
    ['10:10', 'atelier.hocker', 'malt', { text: 'malt Wolken auf Pappe, solange sie noch stillhalten' }],
    ['12:06', null, 'isst', { text: 'isst einen Apfel mit blauen Fingern' }],
    ['12:50', null, 'malt', { text: 'malt Wolken auf Pappe. Die halten schon nicht mehr still' }],
    ['16:00', 'atelier.malou', 'schaut', { text: 'sieht ihr schiefes Bild an und will es nicht mögen' }],
    ['17:36', null, 'stapelt', { text: 'räumt zusammen, was keinen Regen mag' }],
    ['18:58', [19.9, 29.4, 0], 'schaut', { eilig: 1, text: 'sieht zum Atelier hinüber, wo man nichts sieht' }],
    ['21:50', [17.9, 31.5, 1], 'schreibt', { tempo: 1, text: 'zeichnet alle, auf die Rückseite einer Wanderkarte' }],
    ['22:56', 'rand.links', 'schlaeft', { traegt: 'laterne' }],
  ]);
  p('quast', [
    ['5:00', 'atelier.quast', 'schlaeft', { text: 'schläft unter seiner Plane' }],
    ['6:10', null, 'betrachtet', { text: 'sieht sich an, was er gestern weggelassen hat' }],
    ['10:10', null, 'malt', { text: 'malt den Rand fertig. Die Mitte nicht' }],
    ['12:06', null, 'laedt', { text: 'steht in der Sonne und lädt' }],
    ['13:20', null, 'betrachtet', { text: 'sieht Malou beim Malen zu' }],
    ['17:36', null, 'reicht', { text: 'reicht Malou Pinsel, einen nach dem anderen' }],
    [Buch.min('19:15') - 5, null, 'deckt', { text: 'hat zwei Bilder und eine Plane' }],
    ['19:48', null, 'betrachtet', { text: 'steht im Regen und sieht dem Blau beim Laufen zu' }],
    ['23:30', null, 'schlaeft', { ohne: 1, text: 'schläft im Nassen. Die Plane braucht heute wer anders' }],
  ]);
  p('flo', [
    ['5:00', 'rand.links', 'steht'],
    ['8:52', [24.3, 28.1, 0], 'fragt', { text: 'macht die Runde für Nele, die Dienst hat' }],
    ['9:46', [21.2, 15.8, 2], 'fragt', { text: 'fragt eine Imkerin nach ihrem Rücken' }],
    ['10:32', [21.6, 49.4, 0], 'wartet', { text: 'ist die Ringärztin' }],
    ['12:06', [27.0, 30.8, 3], 'laedt', { text: 'macht Pause und fragt niemanden' }],
    ['14:30', [35.4, 29.8, 3], 'nickt', { text: 'hört der Kapelle zu und misst den Takt' }],
    ['18:40', [13.4, 27.9, 0], 'fragt', { text: 'fragt, wer ein Handtuch möchte' }],
    ['20:46', null, 'misst', { text: 'misst fünfundzwanzig Herzen, alle etwas schnell' }],
    ['22:20', [19.0, 31.2, 0], 'wartet', { text: 'leuchtet den Leuten auf die Füße' }],
    ['22:57', 'rand.links', 'steht', { tempo: 1.7, text: 'geht hinter Malou her. Nicht mit' }],
  ]);

  /* ================= Morgen ================= */
  s('6:21', 'jorin', ['linde: Guten Morgen. Heute Abend Sturm, Stärke zehn. Der dritte dieses Jahr.', 'jorin: Seh ich.', 'linde: Du siehst blauen Himmel.', 'jorin: Die Schwalben fliegen unterm Dach durch.', 'linde: Deine Axt liegt noch auf der Tafel. Keiner hat sie angefasst.', 'jorin: Gut.', '(jorin) „Dann gehen Sie halt.“ Zehn Jahre her, und mir fällt derselbe Satz ein.']);
  d('6:10', 'piet', 'Morgen, Kaiser. Heut fällt der Druck, da beißt du.');
  d('6:42', 'kiki', '6:42. Die Spechte sind weg. Das machen die nicht ohne Grund.');
  d('6:52', 'runa', 'Dann gehen Sie halt. Er kann es sogar im Sie.', 'Ich geh aber nicht. Diesmal nicht.');
  d('7:02', 'bernd', '994 und fallend. Das Knie sagt 993.');
  s('7:30', 'yusuf jorin', ['yusuf: Zwei Brote mehr als sonst. Im Bestandsfunk steht, du hast gar keins mehr.', 'jorin: Das geht den Funk nichts an.', 'yusuf: Bist du noch sauer? Weil ich für den Verkauf war?', 'jorin: Ja.', 'yusuf: Und das Brot?', 'jorin: Das Brot kann nichts dafür.']);
  s('7:42', 'bernd', ['bernd: Ich bleibe dabei. Um 19:12 Uhr fällt der erste Tropfen.', 'hain: Um 19:16 Uhr. Wer näher dran ist, bekommt den Kuchen.', 'bernd: Du kannst doch gar keinen Kuchen essen.', 'hain: Das macht mich unbestechlich, Herr Krause.', 'bernd: Das macht dich dünn.']);
  d('7:44', 'runa', 'Hering vier hält. Hering fünf ist eine Meinung.');
  s('7:58', 'gesa tarek', ['gesa: Bis zehn hängen die Wimpel. Um halb sieben müssen sie wieder runter, wegen dem Sturm.', 'tarek: Wozu hängen wir sie dann auf?', 'gesa: Damit wir morgen wissen, ob sie passen.', 'tarek: Ich hab sie zweimal gemessen.', 'gesa: Drum.']);
  d('8:14', 'tilde', 'Ruhig, die Damen. Heute fliegt keine mehr weit.', 'Ich sag euch Bescheid, wenn es vorbei ist. Wie immer.');
  s('8:28', 'hanne', ['hanne: Wie sicher ist der Sturm?', 'hain: Neunundneunzig Prozent.', 'hanne: Und das eine Prozent?', 'hain: Das ist Höflichkeit.', 'hain: Frau Lüders, etwas im Posteingang stimmt nicht. Ich prüfe noch.', 'hanne: Nach dem Fest, Hain. Setz es auf die Liste.', 'hain: Es ist jetzt Punkt 62.']);
  s('8:30', 'bernd jorin', ['bernd: Steht die Alte das heute durch?', 'jorin: Die hat Napoleon durchgestanden.', 'bernd: Der war nicht so windig.', '(bernd) Seit Montag zeltet seine Tochter da vorne. Und er redet mit mir über Bäume.']);
  d('8:44', 'mira', 'Minze riecht am stärksten, wenn man sie erschreckt.');
  d('8:34', 'yusuf', 'Zwanzig Brötchen. Neun davon für die, die recht hatten.');
  s('8:42', 'runa', ['(runa) Da liegt seine Axt, und alle essen drum herum. Wie um einen Fleck.', '(runa) Er hat sie noch geschliffen. Bevor er sie hingelegt hat.']);
  s('9:01', 'jonte hanne', ['jonte: Schon gehört? Der Sturm ist abgesagt.', 'hanne: Von wem?', 'jonte: Vom Cousin vom Luftschiffer. Der ist heute noch geflogen.', 'hain: Der Sturm ist nicht abgesagt.', 'jonte: Ja. Offiziell.', 'hanne: Hol Spanngurte, Jonte. Alle, die es gibt.', '(jonte) Offiziell hol ich Gurte.']);
  s('9:16', 'gerold gesa', ['gerold: Vier Bretter. Unsere KIs haben den Preis schon ausgemacht. Ich find ihn unverschämt.', 'gesa: Zu hoch oder zu niedrig?', 'gerold: Zu nett. Meine wird weich. Redet er noch, der Jorin?', 'gesa: Der hat vorher auch nicht geredet.']);
  s('9:18', 'runa jorin', ['runa: Ihre Axt. Die lag da auf der Tafel im Weg.', 'jorin: Die lag da richtig.', 'runa: Heute fällt was um, ohne Sie zu fragen. Da braucht man eine Axt.', 'jorin: Ich dachte, Sie wären weg.', 'runa: Dachte ich auch.', 'jorin: Die Wiese steht heut Abend unter Wasser.', 'runa: Ist das eine Einladung oder eine Bodenanalyse?', 'jorin: Boden ist Ihr Fach.', '(runa) Das war ein halber Witz. Mindestens.']);
  d('9:26', 'lotte', 'Eins, zwei, drei. Alle da. Funke hat heute Nacht nicht geschlafen, sieht man.');
  d('9:36', 'juri', 'Vier. Nein. Das eine ist ein Bein.');
  d('9:40', 'tarek', 'Bitte pass. Bitte pass. Bitte.');
  d('9:50', 'bernd', 'Wenn die Blechkiste recht behält, muss ich ihr gratulieren. Das üb ich nicht.');

  /* ================= Vormittag ================= */
  s('10:04', 'viktor', ['klinge: Noch 28 Stunden und 56 Minuten, dann ist der Vertrag unterschrieben.', 'viktor: Heute hat mir keiner guten Morgen gesagt.', 'klinge: Grußverhalten ist kein Vertragsbestandteil.', 'viktor: Der Bäcker hat mir am Donnerstag noch ein Hörnchen geschenkt.', 'klinge: Das war vor der Abstimmung.', '(viktor) Vierhundert Jahre alt. Und ich hab einen Kugelschreiber dabei.']);
  s('10:10', 'gerold jorin', ['gerold: Also wegen gestern.', 'jorin: Halt mal das Ende.', 'gerold: Das geht nicht gegen dich. Das geht ums Dach.', 'jorin: Höher.', 'gerold: Du könntest auch mal was sagen.', 'jorin: Danke. Kannst loslassen.', '(gerold) Das war ein langes Gespräch, für seine Verhältnisse.']);
  s('10:22', 'mira runa', ['mira: Du bist noch da.', 'runa: Sieht so aus.', 'mira: Er hat dich gestern weggeschickt.', 'runa: Hast du gelauscht?', 'mira: Ich stand hinterm Baum. Da wachsen die Pilze.', 'mira: Wer bist du eigentlich, Rike?', 'runa: Heute die mit den Wimpeln. Links höher?', 'mira: Links höher.']);
  s('10:12', 'ines tarek', ['ines: Wer hat die Kette an die Dachlatte geklemmt?', 'tarek: Ich. Zweimal.', 'ines: Wenn es blitzt, zieh den blauen Stecker. Nicht den roten.', 'tarek: Was macht der rote?', 'ines: Ärger.']);
  s('10:42', 'klaus sabine', ['klaus: Das ist eine andere Lichtung. Hier hängen Wimpel.', 'sabine: Klaus, das ist derselbe Baum. Und derselbe Angler.', 'klaus: Angler sehen sich alle ähnlich.', 'sabine: Er winkt schon gar nicht mehr.', 'klaus: Siehst du. Der andere hat gewinkt.']);
  s('10:26', 'piet juri lotte', ['piet: Still. Da ist was Schweres dran.', 'juri: Das ist gelb.', 'piet: Das ist das Licht.', 'juri: Es quietscht.', 'lotte: Badeente, zwölf Zentimeter. Ich notiere: kein Hecht.', 'piet: Den Haken hat sie genommen wie ein Großer.', '(piet) Kein Wort davon zu Bernd.']);
  d('11:04', 'paul', 'Wimpel, Knoten, Emma, Wimpel. Emma sabbert auf den roten.');
  d('10:55', 'gerold', 'Keiner setzt sich zu mir. Ich bin ja nicht laut. Ich bin deutlich.');
  s('11:24', 'ole mira', ['ole: Das ist ein a.', 'mira: Schön.', 'ole: Das ist nur die Gabel. Das Lied ist länger.', 'mira: Welches Lied?', 'ole: Keins. Allgemein. Lieder sind länger.', '(ole) Ich hab mit ihr über eine Gabel geredet.']);
  s('11:26', 'sabine klaus', ['sabine: Hier liegt sogar noch unser Krümel von gestern.', 'klaus: Krümel gibt es überall.']);
  d('10:01', 'jonte', 'Vierzehn Gurte. Zwölf für die Bienen, zwei für mich. Ich sag nicht, wofür.');
  s('11:36', 'viktor hanne', ['viktor: Der Vertrag liegt morgen um drei bereit.', 'hanne: Gut.', 'viktor: Das klang nicht wie gut.', 'hanne: Ich hab 62 Punkte auf der Liste. Gut ist keiner davon.', 'klinge: Bei Verzug sinkt der Preis um vier Prozent am Tag.', 'viktor: Das war nicht ich.', 'hanne: Es kam aus Ihrer Brille.']);
  d('11:52', 'ines', 'Der Windmesser dreht im Leerlauf und tut so, als wär nichts. Kenn ich von Leuten.');
  s('11:56', 'tilde jorin', ['tilde: Zieh den Gurt fester. Die Bienen fliegen gern, aber nicht mitsamt dem Kasten.', 'jorin: Fester geht nicht.', 'tilde: Dass du die Axt hingelegt hast, war richtig. Und dumm.', 'jorin: Was davon mehr?', 'tilde: Das weiß man immer erst sonntags.']);
  d('12:26', 'jonte', 'Mein kleines Windrad läuft mit acht Speichen schon bei Stärke fünf. Heute kriegt es zehn.');
  s('12:26', 'gerold', ['gerold: Tag.', '(gerold) Vier Arme und eine Handbreit. Bei meinem Großvater waren es noch vier.']);

  /* ================= Mittag ================= */
  s('12:26', 'gesa tarek', ['tarek: Das Brett ist einen Zentimeter zu kurz.', 'gesa: Wie oft gemessen?', 'tarek: Dreimal.', 'gesa: Dann ist das Loch zu groß.', '(tarek) Sie hat nicht mal hochgeguckt. Ich glaub, sie mag mich.']);
  s('12:30', 'ole', ['(ole) Seit das Lied sich nicht mehr reimt, stimmt es endlich.', '(ole) Jetzt fehlt nur noch der Schluss. Und der Mut. Vor allem der Schluss.']);
  s('12:36', 'viktor paul', ['paul: Der ganze Tisch ist frei.', 'viktor: Das sehe ich.', 'paul: So war das nicht gemeint. Rutschen Sie her. Emma mag Krawatten.', 'viktor: Ich trage heute keine.', 'paul: Dann nimmt sie den Finger.', '(viktor) Sie hat wirklich den Finger genommen.']);
  s('12:42', 'mira hanne', ['mira: Du hast nichts gegessen.', 'hanne: Doch. Im Stehen.', 'mira: Was?', 'hanne: Einen Kugelschreiberdeckel.', 'mira: Iss das. Das ist nur ein Ei, das tut nichts.']);
  s('12:52', 'ines jorin', ['ines: Dein Blitzableiter ist von 1998.', 'jorin: Ist nie was passiert.', 'ines: So lange hält so ein Satz. Ich hab ihn festgezogen.', 'jorin: Hm.', 'ines: Und ich hab gestern gegen den Verkauf gestimmt.', 'jorin: Ich weiß.', 'ines: Wollte beides mal gesagt haben.']);
  s('12:56', 'bernd piet', ['bernd: Und? Was gefangen?', 'piet: Nichts.', 'bernd: Was quietscht da in deiner Tasche?', 'piet: Das Alter.']);
  d('12:58', 'runa', 'Mamas Spaten. Er hat ihn mir geliehen, wie man einen Hund verleiht.');
  d('12:52', 'lotte', 'Spur eins: Krümel. Spur zwei: auch Krümel. Der Täter isst.');
  d('13:08', 'tilde', 'Der Lehrling hält die Gabel wie einen Hammer.');
  d('13:10', 'jonte', 'Kein Mensch fragt, was in der Kiste ist. Sonst fragen die alles.');
  s('13:16', 'kiki', ['(kiki) 13:15. Bühne, linke Ecke, Stimmgabel. Glitz, von Westen.', '(kiki) Fünf Sekunden. Sie wird besser.']);
  d('13:30', 'viktor', 'Paragraf elf: alle Rechte am Stamm und an seinem Inhalt.', 'Was soll denn da drin sein.');
  d('13:36', 'juri', 'Das ist der beste Stock der Woche. Der andere war auch der beste.');
  s('13:58', 'kiki ole', ['ole: Meine Stimmgabel. Die lag genau hier.', 'kiki: Viertel nach eins. Ich hab', 'ole: Viertel nach eins hab ich geschrieben. Das kann nicht sein.', 'kiki: Ich hab aufgeschrieben, wer', 'ole: Gleich, Kiki. Erst muss ich sie finden.', '(kiki) Ich lass das Buch irgendwann binden. Titel: Gleich, Kiki.']);
  d('13:50', 'gerold', 'Der stapelt mit Luft dazwischen. Falsch. Na gut. Auch nicht falsch.');
  d('13:56', 'paul', 'Wenn ich so tue, als ob ich schlafe, dann');
  d('14:08', 'tilde', 'Diese Tomate wär morgen Matsch. Also rette ich sie. Mit Salz.');

  /* ================= Nachmittag ================= */
  s('14:26', 'lotte juri ole', ['lotte: Klub Lichtung Süd. Wir übernehmen.', 'ole: Sie ist silbern und macht a.', 'lotte: Haben Sie Feinde?', 'ole: Ich bin Musiker.', 'juri: Also ja.']);
  s('14:28', 'theo wilma', ['theo: Der Bass ist verstimmt.', 'wilma: Wegen dem Wetter oder wegen dir?', 'theo: Er spürt Tiefdruck. Er ist von 1911.', 'wilma: Meine Finger auch.']);
  s('14:34', 'gesa ida', ['gesa: Du stehst auf meinem Zollstock.', 'ida: Sorry.', 'gesa: Spielst du morgen Solo?', 'ida: Nee. Ich spiel hinten.', '(gesa) Vierzig Quadratmeter Bühne. Und alle wollen hinten stehen.']);
  s('14:36', 'runa jorin', ['runa: Hallimasch. Der hat ihr links die Wurzeln weggefressen.', 'jorin: Ich weiß.', 'runa: Die Buche hält keine Böe über neunzig.', 'jorin: Sie steht im Windschatten.', 'runa: Von wem?', 'jorin: Von der Alten.', '(runa) Er redet von Bäumen, wenn er von Leuten redet.']);
  s('14:44', 'lotte juri viktor', ['lotte: Wo waren Sie um Viertel nach eins?', 'viktor: Am Feuer. Allein.', 'lotte: Kann das jemand bezeugen?', 'klinge: Ja.', 'lotte: Sie sind eine Brille.', 'juri: Haben Sie was in den Taschen?', 'viktor: Ein halbes Brötchen.', 'juri: Das müssen wir sicherstellen.']);
  d('14:46', 'jonte', 'Klingel ab, Dynamo rein, Speichen gebogen. Hoffentlich merkt das keiner.');
  d('14:46', 'ines', 'In Jontes Rad steckt ein Dynamo, den gibt es nirgends zu kaufen. Von Hand gewickelt. Und gut.');
  d('14:46', 'gerold', 'Doppelter Knoten. Dreifach. So. Jetzt weht höchstens noch der Wald weg.');
  s('15:02', 'wilma ole theo ida', ['wilma: Gib mal ein a.', 'ole: Ich hab keins. Die Gabel ist weg.', 'theo: Der Bass hätte eins, aber er sagt es nicht.', 'ida: Können wir nicht einfach anfangen?']);
  s('15:26', 'runa ole wilma ida', ['runa: Das hier ist eins.', '...', 'ida: Stimmt. Ich hab eine App.', 'wilma: Wer hat dir das beigebracht, Kind?', 'runa: Jemand, der andauernd seine Stimmgabel verlegt hat.']);
  s('15:28', 'jorin', ['(jorin) Da pfeift einer ein a.', '(jorin) So trocken hat das nur eine gekonnt.']);
  d('15:24', 'mira', 'Er spielt etwas, das ich kenne. Und guckt dabei auf seine Schuhe.');
  d('15:32', 'bernd', 'Der Bass brummt auf 994. Eine Übereinstimmung, die mir gefällt.');
  s('15:40', 'gesa tarek', ['gesa: Seil links. Dein anderes Links.', 'tarek: Hält das Dach bei Stärke zehn?', 'gesa: Das Dach schon. Du warst ja dreimal mit dem Zollstock dran.', '(tarek) Das war Lob. Glaub ich.']);
  s('15:42', 'viktor', ['viktor: Was bringt eine Buche?', 'klinge: Die steht nicht im Auftrag.', 'viktor: Das hab ich nicht gefragt.', 'klinge: 180 Jahre, Rotkern, elf Meter astfrei.', '(viktor) Eine schöne Buche. Nach der fragt keiner.']);
  d('15:42', 'juri', 'Beweisstück aufgegessen. Es hat unschuldig geschmeckt.');
  d('15:42', 'lotte', 'Drei von vier Musikern gucken nach unten. Einer hat was zu verbergen. Oder zu lesen.');
  d('15:36', 'hanne', 'Drei Minuten Musik. Punkt 40 kann warten. Punkt 41 nicht.');
  d('15:58', 'paul', 'Beim Bass lacht sie. Bei mir lacht sie nur, wenn ich hinfalle.');
  d('16:06', 'yusuf', 'Morgen brauch ich dreimal so viel. Oder gar nichts. Backen ist auch nur Wetter.');
  s('16:22', 'hanne jorin', ['hanne: Wenn der Sturm losgeht, hast du hier das einzige feste Dach.', 'jorin: Nein.', 'hanne: Zwanzig Leute. Zwei, drei Stunden.', 'jorin: Ich hab vier Stühle.', 'hanne: Danke, Jorin.', 'jorin: Ich hab Nein gesagt.', 'hanne: Hab ich gehört.']);
  s('16:34', 'ida runa', ['ida: Was war das für ein Lied vorhin? Das nach dem a.', 'runa: Hab ich danach weitergepfiffen?', 'ida: Du hast es gar nicht gemerkt.', 'runa: Nur was von früher.', 'ida: Hat einen komischen Takt. Mach noch mal.', '...', '(ida) Das ginge auch auf Trompete. Allein. Ohne dass einer guckt.']);
  d('16:40', 'wilma', 'Gestern haben alle geredet, als hätten sie vorher denselben Brief gelesen.');
  d('16:44', 'tilde', 'Ihr summt tiefer als heute früh. Ich versteh euch.');
  d('16:46', 'theo', 'Du kommst als Erster rein. Versprochen. Vor den Kindern.');
  d('17:00', 'ines', 'Alles aus, was teuer ist. Ich bin um sechs daheim. Hoffentlich ihr auch.');
  s('17:08', 'yusuf', ['(yusuf) Ein Dach hält man nicht mit Gefühlen dicht. Hat Karl auch gesagt. Wort für Wort.', '(yusuf) Von wem haben wir das bloß.']);
  d('17:12', 'jonte', 'Hammer zu Hammer, Säge zu Säge. Der Tarek hat sogar die Nägel sortiert.');
  s('17:06', 'mira juri lotte', ['juri: Wo gehen die hin, wenn es reinregnet?', 'mira: Nach hinten. So ein Bau hat drei Zimmer.', 'lotte: Woher weißt du das?', 'mira: Ich hab mal reingerochen.', 'juri: Ich lass ihnen mein Brot da.', 'mira: Die Hälfte. Du brauchst heut auch noch was.']);
  s('17:28', 'jorin', ['linde: Du hast Holz für zwanzig Leute reingetragen.', 'jorin: Für mich.', 'linde: Und elf Tassen gespült.', 'jorin: Die waren staubig.', 'linde: Du könntest der Camperin sagen, dass sie auch gemeint ist.', 'jorin: Die kann ja wohl Wolken lesen.']);
  d('17:36', 'piet', 'Er war dran. Ganz kurz. So zieht keine Ente.');
  d('17:30', 'paul', 'Ente. Ente. Papa. Nein, das ist die Ente.');
  s('17:44', 'runa', ['(runa) Kein Stein. Kein Name. Nur das Gras ist hier kürzer.', '(runa) Hallo, Mama.']);
  s('18:06', 'viktor', ['klinge: Die letzte Kapsel ist weg, Viktor. Die Waldbahn hat wegen Sturm geschlossen.', 'viktor: Dann geh ich zu Fuß nach Moorbach.', 'klinge: Drei Kilometer. In Gummistiefeln gefühlt neun.', 'viktor: Und was empfehlen Sie?', 'klinge: Freunde.', '(viktor) Das war entweder ein Fehler oder ein Witz.']);
  d('18:02', 'jonte', 'Bei Stärke zwei macht das Rädchen gar nichts. Bei neun, da wirst du sehen.');
  d('17:58', 'ida', 'Noch mal von vorn. Die Enten sagen ja nichts.');
  d('18:14', 'lotte', 'Hier lag sie. Hier liegt sie nicht mehr. Dazwischen liegt das Verbrechen.');
  d('18:08', 'theo', 'Noch blau da hinten. Aber so ein Blau, dem ich kein Geld leihen würde.');

  /* ================= Vor dem Sturm ================= */
  s('18:36', 'gesa tarek', ['gesa: Runter damit. Erst die Wimpel, dann ihr.', 'tarek: Soll ich sie nach Länge legen?', 'gesa: Tarek. Guck mal nach oben.', 'tarek: Dann nach Farbe.']);
  s('18:42', 'ole mira', ['ole: Du hast da einen Wimpel. Im Haar.', 'mira: Lass. Der hält.', '(ole) Das kommt ins Lied. Das glaubt mir sonst keiner.']);
  d('18:44', 'kiki', '18:40. Alle Schwalben weg. Glitz sitzt oben in der Höhle und guckt raus.');
  s('18:44', 'bernd', ['bernd: Noch nichts.', 'hain: Noch nichts.', 'bernd: Du könntest wenigstens aufgeregt tun.', 'hain: Mein Lüfter läuft auf höchster Stufe.']);
  d('18:48', 'piet', 'Einmal für den Wind, einmal für den Kaiser, einmal für mich.');
  d('18:52', 'runa', 'Bücher nach oben, Socken nach oben. So ein Zelt hat gar kein Oben.');
  s('18:52', 'klaus sabine', ['klaus: Hier waren wir jedenfalls noch nie.', 'sabine: Klaus, da liegt unser Krümel.', 'klaus: Es donnert.', 'sabine: Das ist das Erste heute, das stimmt.']);
  s('19:14', 'bernd', ['bernd: Da. Auf die Scheibe.', 'hain: 19:14 Uhr. Herr Krause, bitte laufen Sie.'], { takt: .75 });

  /* ================= In der Hütte ================= */
  s('19:13', 'theo jorin', ['theo: Wohin mit ihm?', 'jorin: Mit wem?', 'theo: Dem Bass.', 'jorin: Der kann stehen.', 'theo: Der ist von 1911.', 'jorin: Dann soll er sich setzen.']);
  s('19:32', 'sabine jorin klaus', ['sabine: Ist hier noch Platz?', 'jorin: Nein. Kommen Sie rein.', 'klaus: Wo sind wir denn hier?', 'jorin: Drinnen.', '(klaus) Drinnen ist auf der Karte nicht drauf.']);
  s('19:36', 'mira ole', ['mira: Du hast nur die Gitarre abgetrocknet.', 'ole: Ich trockne von allein.', 'mira: Tust du nicht. Du tropfst mir in den Korb.']);
  s('19:36', 'tilde wilma yusuf', ['tilde: Alle an diesem Tisch haben gestern dafür gestimmt.', 'yusuf: Du sitzt auch hier.', 'tilde: Ich sitz hier, weil es regnet.', 'wilma: Gib mal den Honig, Tilde.', 'tilde: Den gibt es auch für die Falschen.']);
  s('19:38', 'hanne paul', ['hanne: Fünfundzwanzig.', 'paul: Sechsundzwanzig, mit Emma.', 'hanne: Emma steht nicht auf der Liste.', 'paul: Emma steht noch gar nicht.']);
  s('19:36', 'lotte juri', ['lotte: Der Täter ist hier drin. Alle sind hier drin.', 'juri: Dann waren es alle.', '(lotte) Logisch. Aber es passt nicht ins Heft.']);
  d('19:38', 'ida', 'Kein Netz. Fünfundzwanzig Leute. Und jeder davon will jetzt reden.');
  d('19:42', 'viktor', 'Alle haben einen Platz gefunden, der nicht neben mir ist.');
  d('19:40', 'kiki', 'Bei jedem Blitz seh ich sie. Und dann muss ich wieder warten.');
  d('19:46', 'jonte', 'Es regnet. Ich hab es gleich gesagt. Glaubt mir ja keiner.');
  d('19:54', 'piet', 'Dritte Stufe. Trocken, warm, und keiner will was von mir.');
  s('19:55', 'gesa tarek jorin', ['tarek: Die Treppe hat geknarrt. Ich war das nicht.', 'gesa: Die vierte Stufe. Zwei Schrauben, dann ist Ruhe.', 'jorin: Nein.', 'gesa: Kostet dich nichts.', 'jorin: Die bleibt so. Da hört man, wenn einer heimkommt.', '(gesa) Hier wohnt doch sonst keiner.'], { weit: 9, takt: .8 });
  s('19:58', 'bernd yusuf', ['bernd: 19:14. Ich hatte zwölf, die Blechkiste sechzehn.', 'yusuf: Dann steht es unentschieden.', 'bernd: Das ist ja schlimmer als verlieren.', 'yusuf: Und der Kuchen?', 'bernd: Welcher Kuchen. Den hat jetzt keiner gewonnen.', 'yusuf: Der Teig ist schon angesetzt.'], { weit: 9 });
  d('20:02', 'klaus', 'Suppe. Auf keiner Karte eingezeichnet, und trotzdem da.');
  s('20:04', 'hanne theo', ['hanne: Kann der Bass nicht kurz raus?', 'theo: Kann die Genossenschaft kurz raus?']);
  s('20:14', 'runa jorin', ['runa: Den Kindern ist kalt.', 'jorin: Oben sind Decken.'], { weit: 8, takt: .75 });
  s('20:22', 'jorin', ['(jorin) Zwei. Drei. Fünf.', '(jorin) Es hat nicht geknarrt.', '(jorin) Und ich hab nicht gesagt, in welcher Truhe.']);
  s('20:12', 'ole mira', ['mira: Du redest die ganze Woche von einer Kira. Und von einer Elvira.', 'ole: Die gibt es beide nicht.', 'mira: Wozu brauchst du sie dann?', 'ole: Als Reim. Für ein Lied.', 'mira: Und auf wen soll sich das reimen?', '(ole) Sag es. Jetzt. Es donnert, sie hört es vielleicht gar nicht.', '(mira) Kira, Elvira. Ich bin doch nicht taub.']);
  s('20:16', 'klaus sabine', ['sabine: Das ist die beste Suppe seit Montag.', 'klaus: Montag gab es Suppe?', 'sabine: Montag gab es Wald, Klaus. Iss.']);
  s('20:16', 'gesa', ['(gesa) Kein Nagel in dem ganzen Dachstuhl. Alles gezapft.', '(gesa) Das baut einer, der bleiben will. Und zwar nicht allein.']);
  s('20:24', 'wilma kiki', ['wilma: Was steht eigentlich drin, in deinem Heft?', 'kiki: Alles, was ich vom Hochsitz sehe. Auch, wer hier klaut.', 'wilma: Wer klaut denn?', 'kiki: Montag, sechs Uhr fünfzig, Bank am Haus. Ein Ohr'], { weit: 9 });
  d('20:22', 'viktor', 'Elf Gläser für fünfundzwanzig Leute. Hier braucht mich einer. Zum Abtrocknen.');
  d('20:26', 'lotte', 'Anwesend: alle. Alibi: keiner. Suppe: gut.');
  s('20:42', 'jorin juri bernd hanne kiki viktor mira tilde ole jonte yusuf lotte gesa tarek wilma theo ida sabine klaus paul malou enno samira', ['...', 'juri: Ist jetzt alles kaputt?', 'bernd: Zwanzig Uhr zweiundvierzig.', 'hanne: Sind alle da?', 'kiki: Das war die Buche.', '(kiki) Und da bricht noch was. Von der Alten.'], { weit: 14 });
  d('20:46', 'runa', 'Alles dunkel, und ich steh auf der vierten Stufe. Ganz außen, da knarrt sie nicht. Wie früher.');
  s('21:03', 'theo ole', ['theo: Spiel was. Sonst zählt Bernd die Donner.', 'ole: Ich hab nur was Halbes.', 'theo: Halb ist mehr, als wir sonst haben.']);
  s('21:04', 'gesa paul', ['paul: Bei Donner schläft sie. Jetzt ist es still, jetzt guckt sie.', 'gesa: Die prüft die Balken. Kluges Kind.']);
  s('21:06', 'viktor', ['viktor: Klinge?', '...', 'viktor: Klinge.', '(viktor) Kein Netz. Es ist auf einmal sehr viel Platz in meinem Kopf.']);
  s('21:05', 'jonte tarek', ['tarek: Warum brennt da eine Lampe?', 'jonte: Sag es keinem. Draußen an der Bank dreht sich ein Rad.', 'tarek: Davon brennt die?', 'jonte: Bei Stärke neun.', 'tarek: Und sonst?', 'jonte: Sonst ist es ein sehr schönes Rad.'], { weit: 8 });
  s('21:15', 'runa ole jorin bernd ida', ['...', 'ole: Was pfeifst du da? Das passt.', 'runa: Weiß nicht. Von früher.', '...', '(bernd) Das hab ich dreizehn Jahre nicht gehört.', '(jorin) Nach dem hohen Ton holt sie Luft. An derselben Stelle.', '....', 'linde: Jorin. Einatmen.'], { weit: 11, starr: 1 });
  d('21:24', 'tilde', 'Das hat die Svea immer gepfiffen, wenn sie Kontrolle ging. Wo hat das Kind das her?');
  s('21:28', 'wilma yusuf', ['yusuf: Hast du auch so eine Nachricht gekriegt, vor der Abstimmung?', 'wilma: Vom Freundeskreis Lindenhaus. Du auch?', 'yusuf: Die wussten, an welcher Wand mein Mehl steht.', 'wilma: Bei mir wussten sie das mit Heinz und der Decke.', 'yusuf: Wer steckt denn da dahinter?', 'wilma: Ich dachte, du.']);
  s('21:34', 'mira hanne', ['mira: Du stehst seit einer Stunde hier.', 'hanne: Einer muss ja gucken.', 'mira: Wann hast du zuletzt geschlafen?', 'hanne: Nachts? Im April.', 'hanne: Ich hab gestern die Hand gehoben und gedacht, jetzt geht es.', 'mira: Und?', 'hanne: Um halb vier hab ich Dachziegel gezählt. Die kaputten.', 'mira: Setz dich hin. Ich guck für dich weiter.']);
  s('21:38', 'tarek klaus sabine', ['tarek: Wo wollten Sie denn eigentlich hin?', 'klaus: Zum Linden', '...', 'tarek: Zu den Linden? Hier gibt es nur Eiche.', '(klaus) Dann sind wir hier wirklich falsch.']);
  s('21:46', 'runa jorin', ['runa: Juri schläft im Sitzen.', 'jorin: Oben ist noch ein Zimmer. Zweite Tür.', 'runa: Stört das keinen?', 'jorin: Das Bett ist bezogen.'], { weit: 8, takt: .7 });
  s('22:02', 'viktor jorin', ['viktor: Wo kommen die Gläser hin?', 'jorin: Wo Platz ist.', 'viktor: Ich hab mal gekellnert. Das verlernt man nicht.', 'jorin: Merkt man.', '(viktor) Er spült seit fünf Minuten dieselbe Tasse.', 'viktor: Klinge ist weg. Kein Netz.', 'jorin: Fehlt sie Ihnen?', 'viktor: Fragen Sie mich morgen.'], { takt: .8 });
  s('22:18', 'runa', ['(runa) Zehn Jahre. Und nicht eine Spinnwebe.', '(runa) Bezogen, sagt er. Er sagt nicht, seit wann.'], { takt: .85 });
  d('21:54', 'bernd', 'Um 21:22 Uhr hat er gemerkt, wer sie ist. Darauf hätte ich den Kuchen setzen sollen.');
  d('22:06', 'tilde', 'Der Käufer kann Gläser. Ohne Rand. Man soll keinen ganz abschreiben.');
  d('22:10', 'theo', 'Na, Alter? War doch schön. Trocken, Kerzen, Publikum.');
  d('22:14', 'jonte', 'Drei Stunden Licht aus einem Fahrrad. Und ich darf es keinem erzählen. Ich.');
  d('22:10', 'paul', 'Sie schläft, und alle flüstern. Fünfundzwanzig Leute, die für Emma flüstern.');
  d('22:16', 'sabine', 'Wenn wir je ankommen, soll es da so sein wie hier.');
  d('22:16', 'ole', 'Ich hatte sie den ganzen Abend neben mir. Und hab über ein Boot geredet.');
  s('22:24', 'ida wilma', ['ida: Hör mal. Stimmt das so?', '...', 'wilma: Das spielst du morgen.', 'ida: Nie im Leben.']);

  /* ================= Danach ================= */
  s('22:34', 'kiki bernd jorin', ['kiki: Sie steht.', 'bernd: Und die Buche?', 'kiki: Liegt.', '(jorin) Um die hat keiner gestritten.'], { takt: .9 });
  s('22:44', 'piet', ['(piet) Kerzen. Leere Teller. Alle weg.', '(piet) Hab ich was verpasst?']);
  s('22:52', 'runa jorin', ['runa: Danke für die Suppe.', 'jorin: Ist das Zelt dicht?', 'runa: Nein.', 'jorin: Hm.', 'runa: Gute Nacht, Herr Brackel.'], { takt: .8 });
  d('22:48', 'hanne', 'Fünfundzwanzig rein, fünfundzwanzig raus. Und Emma.');
  s('23:04', 'jorin', ['linde: Du hast ihr nichts gesagt.', 'jorin: Nein.', 'linde: Aber du weißt, wer sie ist.', 'jorin: Seit der vierten Stufe.', 'linde: Ich weiß es seit Montag. Sie hat mich gebeten, zu schweigen.', 'jorin: Hättest du gelogen?', 'linde: Nein. Du hast nie gefragt, wer sie ist. Nur, wann sie geht.'], { takt: .7 });
  s('23:28', 'runa', ['(runa) Das Zelt steht. Darauf hätte ich nicht gewettet.', '(runa) Drüben ist noch Licht.']);
  s('23:46', 'jorin', ['(jorin) Liebe Runa.', '...', '(jorin) Du bist ja da.']);

  /* ================= Neue Zeiten ================= */
  // D. Wer malt hier? Quast hat eine Plane und zwei Bilder
  d('6:24', 'quast', 'Eine Stelle auf meinem Bild ist noch weiß. Das ist richtig so.');
  s('9:30', 'malou quast', ['malou: Heute Abend Sturm. Zwei Bilder. Und wie viele Planen haben wir?', 'quast: Eine.', 'malou: Dann kommt die über deins. Mein schiefes kann weg.', '..', 'malou: Quast?', 'quast: Ich höre.', '(malou) Das sagt er sonst nur, wenn ich zu viel Grün nehme.']);
  d('12:28', 'malou', 'So ein Gelb gibt es nur, bevor es kracht. Dafür kauf ich seit Jahren die falschen Tuben.');
  d('14:06', 'quast', 'Malou malt Wolken. Die dritte ist eine Kartoffel. Sie weiß es.');
  s('16:46', 'viktor malou', ['viktor: Was kostet das?', 'malou: Das glatte? Vier Nullen. Fragen Sie die Galerie.', 'viktor: Das schiefe.', 'klinge: Dort stimmt links unten der Schatten nicht.', 'malou: Da stimmt gar nichts. Das ist von mir.', 'viktor: Dann seh ich es mir noch einen Moment an.', '(malou) Ausgerechnet der.']);
  s('17:56', 'malou quast', ['malou: Die sind noch nass. In der Hütte lehnt sich einer dran.', 'malou: Also Plane drüber, Klammern dran. Über deins.', 'quast: Und du?', 'malou: Ich hab heute ein Dach. Mit Leuten drunter, leider.', '..', 'quast: Ich höre.']);
  d('19:24', 'quast', 'Eine Plane. Zwei Bilder.', 'Gehört habe ich. Gesehen habe ich auch.');
  d('20:04', 'quast', 'Das Blau läuft. Nach links. Da wollte ich nie hin.');
  s('20:16', 'malou hanne', ['malou: Er steht da draußen.', 'hanne: Wer?', 'malou: Quast. Ich hab gesagt, du hältst das aus.', 'hanne: Und?', 'malou: Das hab ich zu meinem Mann auch mal gesagt.']);
  s('21:57', 'malou klaus sabine', ['malou: Bleiben Sie so.', 'klaus: Das ist meine Karte.', 'malou: Das ist die Rückseite. Da ist noch Platz für Leute.', 'sabine: Lass sie, Klaus. Vorne stimmt es ja auch nicht.']);
  s('22:36', 'malou flo', ['flo: Darf ich mitgehen? Es ist glatt.', 'malou: Und wenn ich Nein sage?', 'flo: Dann gehe ich hinter Ihnen. Das ist nicht mit.', '(malou) Drüben ist alles schwarz. Das seh ich mir morgen an. Bei Licht.']);
  d('23:08', 'quast', 'Unter der Plane ist es trocken.', 'Gut.');

  // E. Wie geht es dir? Flo macht die Runde
  s('9:24', 'bernd flo', ['flo: Darf ich fragen, wie es Ihnen geht?', 'bernd: Nein.', 'flo: Danke. Dann schreibe ich: wie immer.', 'bernd: Schickt dich Nele?', 'flo: Sie sagt, Sie sollen es nicht merken.']);
  s('10:06', 'tilde flo', ['flo: Frau Vogt, darf ich messen?', 'tilde: Miss die Bienen. Denen geht es schlechter.', 'flo: Bienen habe ich nicht gelernt.', 'tilde: Dann halt die Klappe und horch.', '..', 'flo: 240 Hertz.', 'tilde: Das heißt Angst. Schreib mich gleich mit auf.']);
  s('20:27', 'paul flo', ['flo: Darf ich Emma messen?', 'paul: Frag sie.', 'flo: Emma, darf ich?', '..', 'flo: Das war ein Ja.', 'paul: Das war ein Bäuerchen.']);
  d('21:26', 'flo', 'Fünfundzwanzig Herzen. Seit einer Minute werden sie langsamer. Alle zusammen.', 'Ich weiß nicht, wo man das einträgt.');

  // F. Lass mich nicht gewinnen: Bernd spielt heute nicht
  s('10:10', 'bernd', ['hain: Es ist nach zehn, Herr Krause. Unser Spielbrett ist an.', 'bernd: Dann mach es aus.', 'hain: Es tut mir leid, dass ich Sie habe gewinnen lassen.', 'bernd: Steht das auch im Protokoll?', 'hain: Seite eins.', '..', 'hain: Gilt unsere Wette noch?', 'bernd: Die gilt. Ein Gewitter kann man nicht absichtlich verlieren.', '(bernd) Obwohl. Dem trau ich das zu.']);

  // H. Blechringen: das Turnier
  d('10:27', 'jonte', 'Eine Feder, zwei Gramm. Geflogen. Von der Konkurrenz.', 'Das hat jetzt keiner gesehen.');
  s('10:33', 'gesa tarek', ['tarek: Kann ich kurz zum Ring?', 'gesa: Wie lange ist kurz?', 'tarek: Kommt drauf an, wie Rumpel fällt.', 'gesa: Dann lauf.']);
  s('11:07', 'lotte juri jonte tarek flo', ['lotte: Regeln. Wer draußen ist, ist draußen. Wer heult, wird notiert.', 'jonte: Knirps heult nicht. Das ist das Lager.', 'flo: Darf ich Rumpel vorher messen?', 'tarek: Das ist ein Kochtopf.', 'flo: Dafür ist er sehr ruhig.']);
  d('11:28', 'gerold', 'Endlich mal was, wo man schreien darf.');
  s('11:28', 'juri lotte', ['juri: Knirps beißt.', 'lotte: Der hat keinen Mund.', 'juri: Drum ist es ja verboten.'], { takt: .75 });
  s('11:36', 'lotte juri jonte tarek bernd', ['juri: Da kommt noch einer.', 'lotte: Der ist nicht gemeldet.', 'tarek: Der will da nur durch.', '..', 'jonte: Er schiebt sie. Er schiebt beide raus.', 'lotte: Sieger ist der mit dem Eichelhut.', 'juri: Weiß der das?', 'bernd: Nein. Drum gilt es.'], { takt: .9 });
  d('12:46', 'tarek', 'Rumpel ist Zweiter. Der Erste wollte nur zum Moos.');

  // I. Kleine Hobbys
  d('14:54', 'kiki', 'Glitz ruft aus der Höhle. Auf der Anzeige steht: Meins.', 'Diesmal ist es ein a.');
  d('16:28', 'kiki', 'Zweiundvierzig Rufe seit vier. Das Gerät übersetzt alle gleich: Weg hier.');
  d('17:48', 'jonte', 'Neunzig kleine Drohnen im Karton. 89 schlafen. Nummer 41 blinkt.');

  /* ================= Welt 2042: Acker, Laube, Haltepunkt, Stille Zone ================= */
  s('5:59', 'jorin', ['funk: Das Wetter auf dem Mond: wie immer keins.', 'funk: Und in Lindmoor: ab 19 Uhr alles auf einmal.']);
  s('12:20', 'emil juri lotte', ['emil: Jedes Gerät hatte früher sein eigenes Kabel. Und keins hat ins andere gepasst.', 'juri: Warum denn nicht?', 'emil: Damit man zwei kauft.', 'lotte: Und wo sind die jetzt alle?', 'emil: In Schubladen. Jeder hatte so eine Schublade.', 'juri: Und warum schmeißt die keiner weg?', 'emil: Falls man mal eins braucht, junger Mann.']);
  s('13:42', 'emil enno', ['emil: Was machen Ihre zwölf denn bei Sturm?', 'enno: Die kommen rein. Ich ruf jede einzeln.', 'emil: Mit Namen? Meine Fahrschulautos hatten auch Namen. Das rote hieß Angst.', 'enno: Warum Angst?', 'emil: Weil die jeder hatte, der drinsaß.']);
  s('15:30', 'ines enno', ['ines: Drei Gurte an jeden Rahmen. Sonst fängt der Nebelfänger heute Dachziegel.', 'enno: Und morgen? Aus den Netzen trinken meine Kichererbsen.', 'ines: Morgen haben die Kichererbsen Wasser genug. Glauben Sie mir.', 'enno: Dann mach ich die Gurte früh wieder ab.', 'ines: Das können auch die Drohnen.', 'enno: Ja. Eben. Lassen Sie mich mal.']);
  s('15:06', 'samira gesa', ['samira: Ich hab Urlaub und zwei Hände. Was kann ich tragen?', 'gesa: Was können Sie denn sonst?', 'samira: Entscheiden. Den ganzen Tag.', 'gesa: Gut. Hier ist ein Balken. Entscheiden Sie, welches Ende.', 'samira: Das leichtere.', 'gesa: Geht doch.']);
  s('16:22', 'sieben emil', ['sieben: Letzte Fahrt vor dem Sturm. Heute wirklich die letzte.', 'emil: Sie sagen doch jeden Tag etwas an, das nicht stimmt.', 'sieben: Verspätungen, ja. Heute sind wir pünktlich. Steigen Sie bitte ein.', 'emil: Und wo bleiben Sie, wenn es kracht?', 'sieben: Im Tunnel bei Moorbach. Allein, mit Licht.', 'emil: Dann fahr ich eine Runde mehr. Sie haben ja sonst keinen.']);
  s('17:10', 'enno', ['enno: Klette, rein mit dir. Quecke. Melde, nicht drängeln.', 'enno: Vogelmiere, Winde, Kamille. Giersch, dein Deckel wackelt.', 'enno: Löwenzahn, Schachtelhalm. Mohn, aufwachen. Hirtentäschel, das bleibt draußen.', '..', 'enno: Elf. Und Distel. Wie immer die Letzte.']);
  s('17:34', 'klaus sabine', ['klaus: Kein Netz, kein Mikrofon. Ein Funkloch mit drei Bänken. Zählt das?', 'sabine: Das haben sie gebaut, Klaus. Gebaute zählen nicht.', 'klaus: Aber man sitzt gut.', 'sabine: Schau, der Kasten für die Ohrstücke. Da liegen lauter Zettel drin.', 'klaus: Lesen wir die?', 'sabine: Auf dem Schild steht, hier hört keiner mit. Dann liest auch keiner mit.']);
  s('19:26', 'piet enno', ['piet: Und deine Blechschafe?', 'enno: Stehen unter der Plane.', 'piet: Alle?', 'enno: Alle zwölf.', 'piet: Hat das die Technik gezählt?', 'enno: Nein. Ich hab sie gerufen.', '(piet) Gerufen. Bei dem Wind.']);
  s('20:01', 'wilma tilde', ['wilma: Mir haben sie Heinz angeboten. Als Stimme, gebaut aus alten Aufnahmen.', 'tilde: Und?', 'wilma: Ich hab gesagt, wenn er was will, soll er selber anrufen.', '..', 'tilde: Nimm noch Honig.']);
  s('21:58', 'samira tarek', ['samira: Kein Netz seit über einer Stunde. Meine Firma läuft ohne mich.', 'tarek: Macht Sie das nervös?', 'samira: Nein. Und das macht mich nervös.', 'tarek: Bei mir läuft nichts von allein. Ich mess alles dreimal.', 'samira: Und wenn es beim dritten Mal nicht stimmt?', 'tarek: Dann sag ich es. Auch wenn keiner fragt.', '(samira) Das hat von meinen vierzig noch keine gemacht.']);
  d('6:52', 'enno', 'Kein Wind, und trotzdem fahren sie heute schneller. Die haben den Wetterbericht gelesen.');
  d('8:46', 'distel', 'Heute Abend Sturm. Wir ernten, was reif ist. Um das Nest fahren wir herum.');
  d('10:44', 'samira', 'Urlaub, Tag drei. Ich hab ein Buch dabei. Auf der ersten Seite steht: erstens. Und schon arbeite ich.');
  d('17:34', 'distel', 'Er hätte „alle rein“ sagen können. Er hat zwölf Namen gesagt.');
  d('18:24', 'enno', 'Die Lerche bleibt sitzen. Der kann ich keine Plane geben, da fliegt sie auf. Mach es gut, du.');
  d('17:58', 'distel', 'Zwölf unter der Plane. Das Nest hat er auch gezählt. Er sagt: dreizehn.');
  d('9:44', 'emil', 'Es weht schon ein bisschen. Früher hieß das: Fenster hoch und beide Hände ans Lenkrad.');
  d('17:20', 'samira', 'Vierzehn Bänke, sechs Tische, ein Kontrabass. Mir tut alles weh, und ich hab nichts entschieden.');
  d('21:08', 'enno', 'Er schläft auf der Treppe, die Angel im Arm. So hat er früher auf mich gewartet, wenn ich spät kam.');
}
