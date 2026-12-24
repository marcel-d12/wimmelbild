'use strict';
/* Dienstag, 5. August 2042: Bruno steht still.
   Nebenbei: Oles Notenblatt fliegt weg und wird zur Landkarte, drei Besuche auf Jorins Bank (Kuchen, Stiefel, Spaten), Tareks Treppe,
   Bernd und Hain werden fast Freunde, Ida spielt schief, Kiki wird falsch verstanden.
   Neue Zeiten: Post aus Leipzig, ein silberner Strich, ein Puls auf vier Beinen, Pilze in Fis, eine Partie wird abgebrochen.
   Welt 2042: eine leere Strichliste, zu viele Besprechungen, ein altes Passwort, ein Gespräch, das keiner mithört. */
{
  const T = 1, P = (id, l) => Buch.plan(id, T, l), S = (z, w, l, o) => Buch.szene(T, z, w, l, o), D = (z, w, l) => Buch.szene(T, z, w, [].concat(l).map(s => `(${w}) ${s}`), { gehend: 1 });
  const UM = { direkt: 1, tempo: 9999, geh: { versteckt: 1 } };   // außerhalb des Bildes von einem Rand zum anderen

  /* ---------- Tagespläne ---------- */
  P('jorin', [
    ['5:00', 'bett', 'schlaeft'],
    ['5:36', 'klo', 'klo'],
    ['5:50', 'waschbecken', 'waescht'],
    ['6:00', 'herd', 'kocht', { text: 'kocht Kaffee und trägt einen Kopfhörer, der auf eine Baustelle gehört' }],
    ['6:13', 'bank.1', 'trinkt', { traegt: 'mug', text: 'trinkt Kaffee und zählt die Bäume. Und das Zelt' }],
    ['8:04', 'saegebock', 'saegt', { traegt: 'saege' }],
    ['9:00', 'werkbank', 'sucht', { text: 'sucht einen Spaten und findet den richtigen' }],
    ['9:18', 'tuer.aussen', 'steht', { versatz: [.8, -.8], traegt: 'spaten', text: 'hält einen Spaten fest, den er gerade verleiht' }],
    ['9:50', 'hackklotz', 'hackt', { traegt: 'axt' }],
    ['10:22', 'eiche.vor', 'steht', { versatz: [.8, 0], eilig: 1, dir: 1, text: 'steht neben Bruno vor der Eiche' }],
    ['11:48', 'herd', 'kocht', { text: 'wärmt Suppe auf' }],
    ['12:20', 'tisch.1', 'isst', { traegt: 'teller' }],
    ['13:34', 'saegebock', 'saegt', { traegt: 'saege' }],
    ['14:56', 'stapel', 'stapelt', { traegt: 'log', text: 'stapelt Holz, das sonst Bruno trägt' }],
    ['16:56', 'eiche.vor', 'gruebelt', { dir: 1, text: 'steht wieder neben Bruno' }],
    ['18:10', 'bank.1', 'sitzt', { text: 'sitzt auf der Bank und bekommt Besuch' }],
    ['20:44', 'tisch.3', 'schaut', { traegt: 'dose', text: 'stellt die Stiefel auf den Küchentisch. Und dann doch auf den Boden' }],
    ['21:44', 'schreibtisch', 'schreibt', { text: 'schreibt einen Brief' }],
    ['22:36', 'eiche.grab', 'leuchtet', { traegt: 'laterne', text: 'steht mit der Laterne an der Eiche' }],
    ['23:22', 'bett', 'schlaeft', { traegt: 'laterne' }],
  ]);
  P('runa', [
    ['5:00', 'zelt.innen', 'schlaeft'],
    ['6:34', 'steg.mitte', 'waescht', { text: 'putzt sich über dem Teich die Zähne' }],
    ['7:08', 'kocher', 'kocht', { traegt: 'topf', text: 'kocht Tee und pfeift' }],
    ['8:06', 'holz.gast.1', 'steht', { text: 'hält einen halben Spaten in der Hand' }],
    ['9:02', 'tuer.aussen', 'wartet', { versatz: [1.9, -1.3], dir: 2, text: 'wartet vor einer Tür, die sie kennt' }],
    ['9:48', 'eiche.runde.6', 'graebt', { traegt: 'spaten', text: 'sticht mit dem geliehenen Spaten eine Bodenprobe' }],
    ['11:54', 'eiche.runde.4', 'schaut', { text: 'schaut Bruno unter die Haube' }],
    ['12:34', 'kocher', 'isst', { text: 'isst Nudeln aus dem Topf' }],
    ['13:38', 'eiche.runde.5', 'steht', { versatz: [1, -.4], text: 'gibt Jonte einen Tipp und tut, als wäre es keiner' }],
    ['14:26', 'ufer.5', 'bohrt', { traegt: 'spaten' }],
    ['15:26', 'zelt.hocker', 'notiert', { text: 'schreibt dreimal dieselbe Zahl auf' }],
    ['16:52', 'eiche.runde.4', 'liest', { traegt: 'tablet', text: 'liest über Jontes Schulter mit' }],
    ['18:02', 'kocher', 'kocht', { text: 'kocht Nudeln und sieht in den Dampf' }],
    ['19:32', [23.8, 28.4, 2], 'steht', { traegt: 'spaten', text: 'bringt einen sauberen Spaten zurück' }],
    ['20:38', 'steg.mitte', 'pfeift', { traegt: 'spaten', dir: 0, pose: 'floor', text: 'sitzt mit dem Spaten auf dem Steg' }],
    ['21:50', 'zelt.innen', 'schlaeft', { traegt: 'spaten' }],
  ]);
  P('viktor', [
    ['5:00', 'rand.rechts', 'wartet'],
    ['8:28', 'halt.vor.1', 'steht', { traegt: 'koffer', text: 'steht mit einem schweren Koffer am Bahnsteig' }],
    ['9:05', 'tafel.2', 'trinkt', { traegt: 'koffer', text: 'trinkt Hannes Kaffee und lobt ihn' }],
    ['9:52', 'eiche.runde.3', 'schraubt', { versatz: [.5, -.3], traegt: 'koffer', text: 'baut ein Bohrgerät auf' }],
    ['10:44', null, 'wartet', { text: 'wartet, dass ein Roboter zur Seite geht' }],
    ['11:22', null, 'sucht', { text: 'sucht eine silberne Bohrspitze' }],
    ['12:36', 'tuer.innen', 'steht', { text: 'fragt höflich nach dem Örtchen' }],
    ['13:18', 'klo', 'klo', { text: 'betrachtet eine Tür aus einem Stück' }],
    ['13:40', 'hochsitz.unten', 'schaut', { versatz: [.6, 1.6], text: 'sucht einen Überblick' }],
    ['14:56', 'platz.10', 'hoertzu', { text: 'hört der Waldkapelle zu und vergisst Klinge' }],
    ['16:00', 'eiche.runde.3', 'schaut', { text: 'schaut einem Roboter beim Stehen zu' }],
    ['18:04', 'rand.rechts', 'wartet', { traegt: 'koffer' }],
  ]);
  P('hanne', [
    ['5:00', 'rand.links', 'wartet'],
    ['7:46', 'anschlag', 'notiert', { versatz: [1, .7], traegt: 'klemmbrett', text: 'fragt die Dorfanzeige um Rat' }],
    ['8:40', 'tafel.5', 'schreibt', { traegt: 'klemmbrett', text: 'schreibt drei Entschuldigungen und streicht alle durch' }],
    ['9:54', 'eiche.runde.2', 'steht', { traegt: 'klemmbrett', text: 'beaufsichtigt fünf Millimeter' }],
    ['11:48', 'tafel.5', 'isst', { text: 'schaut ihr Brot an' }],
    ['13:10', 'platz.4', 'zeigt', { traegt: 'klemmbrett', text: 'fragt, warum die Treppe auf der falschen Seite ist' }],
    ['14:36', 'platz.6', 'klatscht', { text: 'begrüßt die Kapelle' }],
    ['16:04', 'tafel.5', 'schreibt', { traegt: 'klemmbrett', text: 'rechnet das Dach noch einmal' }],
    ['16:58', 'eiche.runde.2', 'steht'],
    ['18:06', [23.8, 28.2, 2], 'steht', { traegt: 'kuchen', text: 'bringt einen Kuchen als Entschuldigung' }],
    ['18:56', 'feuer.3', 'sitzt'],
    ['20:52', 'rand.links', 'wartet', { traegt: 'klemmbrett' }],
  ]);
  P('bernd', [
    ['5:00', 'rand.links', 'wartet'],
    ['6:18', 'station', 'notiert', { traegt: 'klemmbrett', text: 'liest die Wetterstation ab, auf die Minute' }],
    ['7:24', 'anschlag', 'zeigt', { text: 'findet einen Fehler und freut sich' }],
    ['8:20', 'tafel.4', 'trinkt', { traegt: 'mug' }],
    ['9:08', 'eiche.links', 'steht', { text: 'besucht die Eiche. Nimmt die Mütze ab' }],
    ['9:41', 'licht.1', 'lichtbrett', { text: 'spielt „Dorf und Wald“ und schaut dabei woandershin' }],
    ['10:37', 'eiche.runde.1', 'schaut', { text: 'notiert die Uhrzeit, zu der nichts passiert' }],
    ['11:08', [31.6, 21.0, 0], 'streichelt', { text: 'krault einen Hund am Bauch. Auffällig lange' }],
    ['11:25', 'eiche.runde.1', 'schaut', { text: 'steht neben Bruno und fühlt sich unbeobachtet' }],
    ['12:10', null, 'isst', { text: 'macht Mittag neben Bruno, damit der nicht allein steht' }],
    ['13:00', null, 'redet', { text: 'erzählt Bruno von 1989' }],
    ['14:40', 'feuer.12', 'hoertzu', { text: 'hört der Kapelle zu und stoppt die Zeit' }],
    ['16:36', 'station', 'notiert', { traegt: 'klemmbrett' }],
    ['17:03', 'eiche.runde.7', 'steht'],
    ['18:14', 'feuer.1', 'isst'],
    ['20:10', 'still.2', 'sitzt', { text: 'sitzt in der Stillen Zone und redet mit jemandem, der nicht da ist' }],
    ['21:24', 'rand.links', 'wartet'],
  ]);
  P('tilde', [
    ['5:00', 'rand.links', 'wartet'],
    ['7:42', 'bienen.1', 'imkert'],
    ['8:56', 'honigregal', 'stapelt', { traegt: 'honig', text: 'stellt zwölf Gläser hin und zählt laut' }],
    ['9:30', 'tafel.1', 'trinkt', { traegt: 'mug', text: 'macht Pause mit Tee und strengem Blick' }],
    ['10:58', 'honigregal', 'gruebelt', { text: 'zählt wieder nur zehn' }],
    ['11:34', 'ufer.6', 'steht', { text: 'verhört einen Angler' }],
    ['12:36', 'tafel.1', 'isst'],
    ['13:30', 'bienen.2', 'imkert'],
    ['15:02', 'platz.1', 'steht', { versatz: [.6, -.6], text: 'beschwert sich über eine Trompete' }],
    ['16:16', 'bienen.1', 'imkert', { text: 'entschuldigt sich bei den Bienen' }],
    ['17:16', 'honigregal', 'gruebelt', { text: 'plant etwas mit Mehl' }],
    ['18:26', 'feuer.4', 'isst'],
    ['20:54', 'rand.links', 'wartet'],
  ]);
  P('kiki', [
    ['5:00', 'rand.links', 'wartet'],
    ['5:46', 'hochsitz.oben', 'fernglas', { traegt: 'fernglas', text: 'sitzt still und zeichnet Flugbahnen in die Luft' }],
    ['8:00', null, 'notiert'],
    ['9:10', null, 'fernglas'],
    ['11:24', null, 'notiert', { text: 'schreibt mit zwei Ausrufezeichen' }],
    ['12:20', 'hochsitz.unten', 'isst', { versatz: [-1.4, .6], text: 'isst ein Käsebrot im Stehen' }],
    ['13:20', 'hochsitz.oben', 'steht', { text: 'beugt sich über das Geländer und winkt' }],
    ['14:44', null, 'fernglas'],
    ['16:30', null, 'notiert', { text: 'notiert schiefe Töne mit Uhrzeit' }],
    ['17:20', null, 'fernglas', { text: 'sieht von oben, wie alle um Bruno stehen' }],
    ['18:00', 'rand.links', 'wartet', { traegt: 'buch' }],
  ]);
  P('piet', [
    ['5:00', 'rand.links', 'wartet'],
    ['5:30', 'steg.ende', 'angelt', { traegt: 'angel', text: 'angelt. Oder sitzt da mit einer Angel' }],
    ['8:04', null, 'angelt', { fang: 'stiefel2', text: 'zieht etwas Bekanntes aus dem Teich' }],
    ['9:20', null, 'angelt'],
    ['11:38', 'ufer.1', 'isst', { text: 'isst und wird dabei verhört' }],
    ['12:56', 'ufer.3', 'schlaeft', { pose: 'floor', text: 'schläft unter dem Hut' }],
    ['14:20', 'steg.ende', 'angelt', { traegt: 'angel', text: 'angelt im Takt der Kapelle' }],
    ['16:40', 'ufer.2', 'waescht', { text: 'fettet zwei Stiefel ein' }],
    ['18:38', [23.8, 26.8, 2], 'steht', { traegt: 'dose', text: 'bringt ein Paar Stiefel an die richtige Adresse' }],
    ['19:34', 'feuer.8', 'sitzt'],
    ['20:56', 'rand.links', 'wartet', { traegt: 'angel' }],
  ]);
  P('ole', [
    ['5:00', 'rand.links', 'wartet'],
    ['9:40', 'feuer.2', 'gitarre', { traegt: 'gitarre', text: 'spielt den Wald leise wach' }],
    ['10:52', 'platz.9', 'sucht', { eilig: 1, text: 'rennt einem Notenblatt hinterher' }],
    ['11:30', 'ufer.1', 'sucht', { versatz: [-.6, 1.6], text: 'sucht ein Blatt im Schilf' }],
    ['12:16', 'tafel.3', 'sucht', { text: 'sucht unter der Tafel, unter Körben, unter Leuten' }],
    ['13:20', 'feuer.10', 'gruebelt', { text: 'denkt nach, wer es gefunden haben könnte' }],
    ['14:22', 'platz.8', 'gitarre', { traegt: 'gitarre', text: 'probt mit der Waldkapelle' }],
    ['16:20', 'platz.12', 'steht', { text: 'will etwas zurück, ohne zu sagen, was' }],
    ['17:10', 'feuer.2', 'schreibt', { traegt: 'gitarre', text: 'schreibt das Blatt neu, diesmal ohne Namen' }],
    ['20:00', null, 'gitarre'],
    ['21:04', 'rand.links', 'wartet', { traegt: 'gitarre' }],
  ]);
  P('wilma', [
    ['5:00', 'rand.links', 'wartet'],
    ['14:02', 'platz.9', 'akkordeon', { traegt: 'akkordeon', text: 'spielt sich warm und lacht dabei' }],
    ['15:24', null, 'redet', { text: 'macht eine Spielpause für eine wichtige Frage' }],
    ['15:54', null, 'akkordeon'],
    ['16:46', 'tafel.3', 'trinkt', { text: 'trinkt Holunderschorle' }],
    ['17:16', 'eiche.runde.8', 'schaut', { text: 'will wissen, warum alle da stehen' }],
    ['18:12', 'feuer.5', 'isst'],
    ['20:06', null, 'akkordeon'],
    ['20:50', 'rand.links', 'wartet', { traegt: 'akkordeon' }],
  ]);
  P('theo', [
    ['5:00', 'rand.links', 'wartet'],
    ['11:16', 'laube.bank', 'schraubt', { traegt: 'bass', text: 'sucht mit einem Greifarm zusammen ein Loch im Kontrabass' }],
    ['13:12', 'hexenring.2', 'pilzhoert', { traegt: 'bass', text: 'hört einem Pilz zu und nickt an den richtigen Stellen' }],
    ['14:32', 'platz.5', 'bass', { traegt: 'bass', versatz: [.9, -.5], text: 'stimmt einen Bass, der nach Schrank klingt' }],
    ['15:24', null, 'ruht', { text: 'lehnt am Bass' }],
    ['15:58', null, 'bass'],
    ['16:46', 'klo', 'klo'],
    ['17:16', 'buehne.treppe', 'schaut', { text: 'probiert die Treppe zur Bühne aus. Ohne Bass, dann mit' }],
    ['18:26', 'feuer.7', 'isst'],
    ['20:06', null, 'hoertzu'],
    ['20:51', 'rand.links', 'wartet', { traegt: 'bass' }],
  ]);
  P('ida', [
    ['5:00', 'rand.links', 'wartet'],
    ['12:01', 'spielfeld.2', 'nebelspiel', { traegt: 'trompete', text: 'spielt Nebelland und geht um etwas Großes herum' }],
    ['13:22', 'atelier.gast.5', 'steht', { traegt: 'trompete', text: 'schaut jemandem beim Nichtmalen zu' }],
    ['14:14', 'platz.12', 'trompete', { traegt: 'trompete', text: 'spielt laut. Leise ist für später' }],
    ['15:24', null, 'handy', { text: 'schaut aufs Handy und hört trotzdem alles' }],
    ['15:54', 'platz.7', 'trompete', { traegt: 'trompete' }],
    ['16:28', 'hochsitz.unten', 'steht', { versatz: [.6, 1.6], traegt: 'trompete', text: 'fragt nach oben' }],
    ['17:22', 'steg.ende', 'trompete', { traegt: 'trompete', text: 'übt den einen Ton, der nicht will' }],
    ['18:24', 'feuer.9', 'isst'],
    ['20:06', null, 'handy'],
    ['20:52', 'rand.links', 'wartet', { traegt: 'trompete' }],
  ]);
  P('mira', [
    ['5:00', 'rand.links', 'wartet'],
    ['6:44', 'eiche.links', 'sammelt', { traegt: 'korb' }],
    ['7:30', 'ufer.3', 'sammelt', { traegt: 'korb', text: 'schneidet Minze am Ufer' }],
    ['8:28', 'ufer.1', 'schaut', { traegt: 'korb', text: 'nimmt einen zweiten Stiefel zur Kenntnis' }],
    ['9:16', 'garten.1', 'erntet', { traegt: 'korb' }],
    ['10:38', 'eiche.runde.9', 'schaut', { traegt: 'korb', text: 'sieht zu und findet es gut' }],
    ['11:44', 'tafel.2', 'isst', { traegt: 'korb' }],
    ['12:54', 'bank.2', 'streichelt', { text: 'krault einen Hund, der nicht ihr Hund ist' }],
    ['13:25', 'hexenring.1', 'pilzhoert', { traegt: 'korb', text: 'steckt Drähte in den Hexenring und hört zu' }],
    ['15:13', 'platz.11', 'tanzt', { versatz: [1, .6], text: 'tanzt ein bisschen, weil gerade keiner guckt. Einer guckt' }],
    ['16:16', 'garten.3', 'giesst', { traegt: 'giesskanne' }],
    ['17:04', 'eiche.runde.9', 'steht', { versatz: [-.8, .8] }],
    ['18:10', 'feuer.6', 'kocht', { traegt: 'korb' }],
    ['18:52', 'zelt.vor', 'steht', { traegt: 'korb', text: 'fragt nicht' }],
    ['19:36', 'feuer.6', 'isst', { traegt: 'korb' }],
    ['21:00', 'rand.links', 'wartet', { traegt: 'korb' }],
  ]);
  P('jonte', [
    ['5:00', 'rand.links', 'wartet'],
    ['8:38', 'brotrad', 'verteilt', { eilig: 1, traegt: 'koffer', text: 'bringt Post und Neuigkeiten' }],
    ['9:44', 'platz.8', 'verteilt', { traegt: 'koffer' }],
    ['10:40', 'eiche.runde.10', 'schaut', { eilig: 1, text: 'war zufällig in der Nähe, im Laufschritt' }],
    ['11:26', 'eiche.runde.5', 'schraubt', { text: 'schraubt an Bruno, der nichts dagegen hat' }],
    ['12:34', null, 'isst', { text: 'isst mit einer Hand und schraubt mit der anderen' }],
    ['13:00', null, 'schraubt'],
    ['14:26', null, 'tablet', { text: 'liest Fehlermeldungen. Es gibt keine' }],
    ['16:38', null, 'liest', { text: 'gräbt sich durch vierzehn Jahre Protokoll' }],
    ['18:08', 'feuer.11', 'isst'],
    ['20:44', 'rand.links', 'wartet', { eilig: 1 }],
  ]);
  P('yusuf', [
    ['5:00', 'rand.links', 'wartet'],
    ['7:09', [23.6, 27.6, 2], 'verteilt', { traegt: 'brot', text: 'bringt Roggenbrot und wartet auf eine Nachfrage' }],
    ['8:10', 'tafel.6', 'trinkt', { traegt: 'mug' }],
    ['8:52', [24.8, 31.6, 2], 'redet', { text: 'hält Jonte das Rad' }],
    ['9:34', 'rand.links', 'wartet', { eilig: 1 }],
    ['12:12', [23.6, 27.6, 2], 'kniet', { traegt: 'kuchen', text: 'lockt einen Hund mit Leberwurst' }],
    ['13:26', 'eiche.runde.9', 'schaut', { text: 'bringt Bruno aus Höflichkeit auch ein Stück Kuchen' }],
    ['14:26', 'platz.2', 'hoertzu', { text: 'klatscht an den falschen Stellen' }],
    ['16:12', 'tafel.4', 'schreibt'],
    ['17:16', 'rand.links', 'wartet', { traegt: 'korb' }],
  ]);
  P('lotte', [
    ['5:00', 'rand.links', 'wartet'],
    ['9:18', 'tafel.3', 'schreibt', { text: 'eröffnet die Sitzung des Detektivklubs' }],
    ['10:28', [21.0, 15.2, 2], 'versteckt', { text: 'hockt völlig unauffällig am Honigregal' }],
    ['10:50', 'bau.busch', 'kniet', { traegt: 'honig', eilig: 1, text: 'hat hier nichts zu suchen und flüstert' }],
    ['11:58', 'eiche.runde.8', 'schaut', { text: 'untersucht einen Roboter mit einer Lupe aus Pappe' }],
    ['13:06', 'feuer.8', 'isst', { text: 'isst und prüft, was ein alter Mann erzählt' }],
    ['13:54', 'holz.gast.2', 'steht', { versatz: [.4, .3], text: 'verhört einen Waldpfleger' }],
    ['14:42', 'platz.10', 'tanzt', { versatz: [-1.4, .6], text: 'tanzt, aber nur zur Tarnung' }],
    ['15:15', 'schaukel', 'schaukelt', { text: 'schaukelt, rein dienstlich' }],
    ['15:57', 'eiche.runde.10', 'sitzt', { versatz: [-.6, .5], pose: 'floor', text: 'sitzt vor Bruno und wartet, dass er zuckt' }],
    ['18:04', 'feuer.10', 'isst'],
    ['20:30', 'rand.links', 'wartet'],
  ]);
  P('juri', [
    ['5:00', 'rand.links', 'wartet'],
    ['9:19', 'tafel.6', 'sitzt', { text: 'packt seinen Rucksack aus. Das dauert' }],
    ['10:29', [20.2, 16.5, 1], 'schaut', { text: 'steht Schmiere und pfeift falsch' }],
    ['10:51', 'bau.busch2', 'kniet', { traegt: 'honig', eilig: 1, text: 'krümelt sehr leise' }],
    ['11:59', 'eiche.runde.8', 'schaut', { versatz: [-.3, 1], text: 'macht Bruno nach. Er schafft vier Minuten' }],
    ['13:07', 'feuer.7', 'isst', { text: 'isst zwei Pausenbrote und glaubt fast alles' }],
    ['13:55', 'holz.gast.2', 'steht', { versatz: [.2, 1.1], text: 'schaut der Säge beim Sägen zu' }],
    ['14:43', 'platz.10', 'tanzt', { versatz: [-2.4, -.2], text: 'tanzt mit Rucksack' }],
    ['15:14', 'schaukel.hinter', 'schubst', { text: 'ist der Motor' }],
    ['15:58', 'eiche.runde.10', 'steht', { versatz: [1.1, .3], text: 'steht genau so da wie Bruno' }],
    ['18:05', 'feuer.10', 'isst', { versatz: [.8, .5] }],
    ['20:31', 'rand.links', 'wartet'],
  ]);
  P('gesa', [
    ['5:00', 'rand.links', 'wartet'],
    ['7:30', 'platz.2', 'misst', { traegt: 'zollstock' }],
    ['8:16', 'platz.4', 'zeigt', { text: 'verteilt die Arbeit: Unterbau und eine Treppe' }],
    ['9:10', 'platz.3', 'haemmert', { traegt: 'hammer', text: 'nagelt den Unterbau zusammen' }],
    ['11:08', 'eiche.runde.10', 'schraubt', { traegt: 'hammer', versatz: [1.7, .1], text: 'prüft Brunos Gelenke wie ein Pferdedoktor' }],
    ['12:44', 'platz.6', 'isst', { traegt: 'dose' }],
    ['13:26', 'eiche.runde.4', 'schraubt', { versatz: [.8, .6], text: 'sucht einen Fehler, den es nicht gibt' }],
    ['16:14', 'platz.3', 'misst', { text: 'betrachtet eine Treppe' }],
    ['17:10', 'eiche.runde.6', 'steht'],
    ['18:04', 'rand.links', 'wartet', { traegt: 'hammer' }],
  ]);
  P('tarek', [
    ['5:00', 'rand.links', 'wartet'],
    ['7:31', 'platz.3', 'misst', { traegt: 'zollstock' }],
    ['8:16', 'platz.5', 'hoertzu', { text: 'nickt an den richtigen Stellen' }],
    ['9:10', 'platz.7', 'saegt', { traegt: 'saege', text: 'sägt Bretter für die Treppe, alle gleich lang' }],
    ['11:10', 'platz.4', 'haemmert', { versatz: [-.6, -.3], traegt: 'hammer', text: 'baut allein weiter und fühlt sich wie der Chef' }],
    ['12:00', 'platz.7', 'isst', { traegt: 'dose' }],
    ['12:30', 'spielfeld.1', 'nebelspiel', { text: 'hat in der Mittagspause einen Riesen gefunden' }],
    ['13:21', 'platz.3', 'zeigt', { text: 'präsentiert eine Treppe' }],
    ['14:10', 'platz.4', 'schraubt', { versatz: [-.2, -1.6], dir: 3, pose: 'knie', text: 'schraubt unter der Treppe, damit er nicht reden muss' }],
    ['15:10', 'platz.3', 'gruebelt', { versatz: [.4, -1], text: 'geht um die Treppe herum. Mehrmals' }],
    ['16:12', 'platz.4', 'steht'],
    ['17:14', 'eiche.runde.8', 'schaut', { versatz: [-.9, 1.8], text: 'schaut zu, wie alle still sind' }],
    ['18:05', 'rand.links', 'wartet', { traegt: 'brett' }],
  ]);
  P('klaus', [
    ['5:00', 'rand.rechts', 'wartet'],
    ['9:28', 'ufer.4', 'foto', { traegt: 'karte', text: 'fotografiert den Teich zum dritten Mal' }],
    ['9:52', null, 'funkloch', { text: 'hält ein Gerät in die Luft und lauscht auf nichts' }],
    ['10:25', 'zelt.gast', 'liest', { traegt: 'karte', text: 'liest die Karte. Sie liest nicht zurück' }],
    ['11:10', 'eiche.runde.7', 'schaut', { traegt: 'karte', text: 'besichtigt ein Denkmal' }],
    ['12:20', 'tafel.4', 'isst'],
    ['13:36', 'holz.gast.1', 'steht', { traegt: 'karte', text: 'fragt nach dem Weg zur Linde' }],
    ['14:58', 'platz.1', 'liest', { versatz: [-1.4, .8], traegt: 'karte', text: 'hat eine neue, bessere Karte gefunden' }],
    ['17:04', 'rand.hinten', 'wartet', { traegt: 'karte' }],
    ['18:00', 'rand.links', 'wartet', UM],
    ['18:30', 'feuer.12', 'isst', { traegt: 'karte', text: 'isst Nudeln und erklärt die Himmelsrichtungen' }],
    ['20:50', 'rand.rechts', 'wartet', { traegt: 'karte' }],
  ]);
  P('sabine', [
    ['5:00', 'rand.rechts', 'wartet'],
    ['9:28', null, 'schaut', { folgt: 'klaus', abstand: 1.2, dx: -.9, dy: .5, text: 'geht der Karte hinterher' }],
    ['12:21', 'tafel.6', 'isst', { text: 'isst Suppe, die ihr einfach jemand hingestellt hat' }],
    ['13:38', null, 'schaut', { folgt: 'klaus', abstand: 1.2, dx: .9, dy: -.4, text: 'schaut dahin, wo der Weg wäre' }],
    ['18:01', 'rand.links', 'wartet', UM],
    ['18:31', 'feuer.12', 'isst', { versatz: [-1, -.2], text: 'hat inzwischen einen Lieblingsplatz' }],
    ['20:51', 'rand.rechts', 'wartet'],
  ]);

  /* Neue Zeiten: Atelier und Pflege */
  P('malou', [
    ['5:00', 'rand.links', 'wartet'],
    ['8:46', 'atelier.malou', 'schaut', { text: 'schaut nach, ob das Bild von gestern über Nacht schlechter geworden ist' }],
    ['9:38', 'atelier.hocker', 'trinkt', { traegt: 'mug', text: 'trinkt Kaffee, den zweiten von sieben' }],
    ['10:40', 'atelier.malou', 'gruebelt', { text: 'steht hinter ihrem Roboter und hält den Mund' }],
    ['11:34', 'landeplatz.neben', 'wartet', { text: 'holt Post, die vom Himmel fällt' }],
    ['11:53', 'atelier.hocker', 'liest', { item: 'brief', text: 'liest einen Brief aus Leipzig. Dreimal' }],
    ['12:42', 'atelier.malou', 'schaut', { text: 'sieht sich einen silbernen Strich an' }],
    ['13:12', 'atelier.hocker', 'isst', { text: 'isst ein Brot über einem Vertrag' }],
    ['14:30', 'atelier.malou', 'haengt', { item: 0, text: 'hängt das dritte Bild an die Leine. Wieder ohne Namen' }],
    ['15:06', null, 'trinkt', { text: 'trinkt Kaffee, den sechsten' }],
    ['16:30', 'atelier.hocker', 'sitzt', { text: 'hält einen Stift und unterschreibt nichts' }],
    ['18:00', 'rand.links', 'wartet'],
  ]);
  P('quast', [
    ['5:00', 'atelier.quast', 'schlaeft', { text: 'schläft unter seiner Plane' }],
    ['7:10', null, 'betrachtet', { text: 'sieht zu, wie das Licht kommt' }],
    ['9:40', null, 'malt', { text: 'malt das zweite Bild. Mit allem, was gerade da ist' }],
    ['11:40', null, 'betrachtet', { text: 'vergleicht das Bild mit der Lichtung. Beide sind richtig' }],
    ['13:10', null, 'malt', { text: 'malt das dritte Bild' }],
    ['14:26', null, 'wartet', { text: 'wartet, was mit den Bildern passiert' }],
    ['18:10', null, 'deckt', { text: 'zieht sich eine Plane über' }],
    ['18:40', null, 'schlaeft', { text: 'schläft unter seiner Plane. Ein Auge ist offen' }],
  ]);
  P('nele', [
    ['5:00', 'rand.links', 'wartet'],
    ['13:26', [28.4, 20.6, 3], 'steht', { text: 'sucht einen Patienten und findet ihn stehend' }],
    ['14:31', [49.5, 34.3, 0], 'steht', { text: 'folgt einem Puls' }],
    ['15:14', 'atelier.gast.4', 'steht', { text: 'schaut kurz bei einer Freundin vorbei' }],
    ['15:42', [30.6, 27.6, 1], 'steht', { text: 'bringt ein Pflaster zurück' }],
    ['16:39', 'laube.gast.1', 'steht', { text: 'besucht eine Frau mit vierzig Mitarbeitern und ohne Kollegen' }],
    ['17:55', 'rand.links', 'wartet'],
  ]);
  const mitNele = { folgt: 'nele', abstand: 1.3, dx: .85, dy: .5 };
  P('flo', [
    ['5:00', 'rand.links', 'wartet'],
    ['13:26', null, 'fragt', { ...mitNele, text: 'hat eine Frage zu einem Puls' }],
    ['14:31', null, 'misst', { ...mitNele, text: 'misst einen Hund, der als Bernd geführt wird' }],
    ['15:14', null, 'fragt', { ...mitNele, text: 'fragt eine zitternde Hand, ob es darf' }],
    ['15:42', null, 'wartet', { ...mitNele, text: 'wartet und hört nicht zu. Es kann das' }],
    ['16:39', null, 'fragt', { ...mitNele, text: 'schaut auf sehr hohe Schultern' }],
    ['18:50', 'rand.links', 'wartet', UM],
  ]);

  /* Welt 2042: Acker, Laube, Haltepunkt */
  P('enno', [
    ['5:00', 'rand.links', 'wartet'],
    ['5:16', 'acker.wagen', 'sitzt', { traegt: 'hirtenstab', text: 'zieht auf einem Zettel eine Linie und wartet auf den ersten Strich' }],
    ['7:40', 'acker.reihe.3', 'huetet', { traegt: 'hirtenstab', text: 'wartet, dass ihn jemand braucht' }],
    ['10:30', 'acker.reihe.4', 'huetet', { traegt: 'hirtenstab' }],
    ['11:40', 'acker.rand.4', 'notiert', { traegt: 'hirtenstab', text: 'schaut auf eine leere Strichliste' }],
    ['12:58', 'acker.wagen', 'schlaeft', { traegt: 'hirtenstab', text: 'macht Mittagsschlaf. Auch dabei braucht ihn keiner' }],
    ['14:10', 'acker.reihe.1', 'huetet', { traegt: 'hirtenstab' }],
    ['16:00', 'acker.rand.2', 'huetet', { traegt: 'hirtenstab', text: 'steht auf einem Bein und wartet auf einen Strich' }],
    ['17:36', 'acker.wagen', 'sitzt', { traegt: 'hirtenstab', text: 'zählt die Striche zusammen. Das geht schnell' }],
    ['18:30', 'rand.links', 'wartet', { traegt: 'hirtenstab' }],
  ]);
  P('samira', [
    ['5:00', 'rand.links', 'wartet'],
    ['8:30', 'laube.tisch.1', 'arbeitet', { text: 'sagt zum dritten Mal Ja zu grauen Schrauben' }],
    ['11:54', 'acker.rand.4', 'steht', { versatz: [1.1, -.1], text: 'will etwas kaufen, das sie schon gekauft hat' }],
    ['12:56', 'laube.gast.4', 'isst', { text: 'isst Kichererbsen, die schneller da waren als sie' }],
    ['13:40', 'laube.tisch.2', 'arbeitet', { text: 'liest vierzig Protokolle und wird immer langsamer' }],
    ['16:30', null, 'gruebelt', { text: 'hat Feierabend und bleibt sitzen' }],
    ['17:56', 'rand.links', 'wartet'],
  ]);
  P('emil', [
    ['5:00', 'rand.rechts', 'wartet'],
    ['9:40', 'halt.bank.2', 'wartetbahn', { text: 'sitzt im Schatten und wartet auf niemand Bestimmten' }],
    ['11:30', 'feuer.1', 'isst', { text: 'isst ein Ei und schaut einem Roboter beim Stehen zu' }],
    ['13:10', null, 'redet', { text: 'erzählt Dinge, die ihm keiner glaubt' }],
    ['14:20', null, 'hoertzu', { text: 'hört der Kapelle zu und wippt mit dem Fuß' }],
    ['15:41', 'halt.bank.2', 'wartetbahn', { text: 'schaut leeren Kapseln nach' }],
    ['16:52', 'rand.rechts', 'wartet'],
  ]);

  /* ---------- Früh am Morgen ---------- */
  D('5:48', 'jorin', 'Kopfhörer von 2031. Früher waren die Ohren wohl größer.');
  S('6:26', 'jorin linde', [
    'linde: Guten Morgen. Zwanzig Grad, etwas Wind, ein Zelt.',
    'jorin: Das bleibt bis Sonntag.',
    'linde: Ich sage ja nichts.',
    'jorin: Du hast es aufgezählt.',
  ]);
  D('6:36', 'piet', ['Links hab ich. Rechts fehlt.', 'Der Teich weiß das. Er lässt sich Zeit.']);
  D('6:40', 'kiki', ['6:40 Uhr. Alle da, auch die Neue. Zahnbürste gelb, wie das Zelt.', 'Gehört nicht zu den Vögeln. Ich schreib es trotzdem auf.']);
  D('6:50', 'runa', 'Er sitzt schon da. 6:15 Uhr, erste Tasse. Man könnte die Uhr nach ihm stellen.');
  D('7:02', 'bernd', 'Neunzehn Komma acht. Wind aus West, Stärke zwei. Wehe, da hängt was anderes.');
  D('7:26', 'enno', ['Heute führ ich eine Strichliste. Jedes Mal, wenn mich einer von den zwölf braucht, ein Strich.', 'So. Kann losgehen.']);
  S('7:36', 'jorin yusuf', [
    'yusuf: Roggen. Wie immer.',
    'jorin: Und das andere? Das mit den Nüssen.',
    'yusuf: Ist aus. Steht seit gestern Abend im Bestandsfunk.',
    'jorin: Weiß ich.',
    'yusuf: Du hast nachgesehen?',
    'jorin: Ich guck da manchmal rein.',
  ]);
  S('7:42', 'bernd hain', [
    'bernd: Luftdruck 1009? Es sind 1019. Du liegst um zehn daneben.',
    'hain: Ach. Wirklich?',
    'bernd: Hast du das extra gemacht?',
    'hain: Ich hatte den Eindruck, dass Ihnen etwas fehlt.',
    'bernd: Antrag Nummer 213.',
    'hain: Sehr gern, Herr Krause.',
  ]);
  S('8:08', 'hanne hain', [
    'hanne: Heute wird in die Eiche gebohrt, und Jorin weiß es nicht. Wie sagt man so was?',
    'hain: Am besten vorher.',
    'hanne: Dafür ist es zu spät.',
    'hain: Dann mit Kuchen. Das half in 34 von 40 Fällen.',
    'hanne: Und in den anderen sechs?',
    'hain: Da war Rhabarber drin.',
  ]);
  D('8:12', 'piet', ['Schwer. Kämpft nicht.', 'Na, da bist du ja.']);
  D('8:20', 'kiki', ['Gestern: ein Ohrstück. Und auf dem Fahndungsplakat ist eine Bohne.', 'Ich hab das Datum, die Uhrzeit und das Tier.']);
  S('8:33', 'viktor klinge sieben', [
    'sieben: Guten Morgen, Herr Salm. Ihr Koffer ist sechs Kilo schwerer als gestern.',
    'viktor: Ein Bohrgerät. Für eine Probe aus der Eiche.',
    'klinge: Das war vertraulich.',
    'sieben: Und er ist einverstanden?',
    'viktor: Der Baum?',
    'sieben: Herr Brackel.',
    'viktor: Das klärt Frau Lüders.',
    '(viktor) Hoffe ich.',
  ]);

  /* ---------- Vormittag ---------- */
  S('8:36', 'gesa tarek', [
    'gesa: Die Treppe zur Bühne baust du heute allein. Fünf Stufen, links.',
    'tarek: Soll ich das vorher von meiner Stimme durchrechnen lassen?',
    'gesa: Hat sie den Pfosten gestern auch gerechnet?',
    'tarek: Ja. Die hat gesagt, er passt.',
    'gesa: Hat sie ihn gesehen?',
    'tarek: Nein. Nur meine Maße.',
  ]);
  S('8:38', 'jorin runa', [
    'runa: Mein Spatenstiel ist durch. Haben Sie so was?',
    'jorin: Der ist gedruckt.',
    'runa: Vom besten Drucker in Zürich.',
    'jorin: Sag ich ja.',
    'runa: Können Sie den reparieren?',
    'jorin: Nein. Kommen Sie mit.',
  ]);
  D('8:46', 'yusuf', 'Er hat nach den Nüssen gefragt. Von sich aus. Ich muss mich kurz setzen.');
  S('8:50', 'mira piet', [
    'mira: Und?',
    'piet: Der zweite Stiefel. Rechts.',
    'mira: Auch dreiundvierzig?',
    'piet: Auch dreiundvierzig.',
    'mira: Jetzt fehlt nur noch der dazwischen.',
  ]);
  D('8:56', 'quast', 'Heute Nacht ist der Dachs durch die Farben gelaufen. Vier Pfoten, vier Farben. Kein schlechtes Bild.');
  D('8:58', 'tilde', 'Eins. Zwei. Drei. Ich zähle laut, damit es Zeugen gibt.');
  S('9:06', 'jonte yusuf', [
    'jonte: Der Leibwächter von der Ministerin ist gar keiner. Das ist ihr Baumarzt.',
    'yusuf: Wer, der Mann im Anzug?',
    'jonte: Genau. Der hat heute einen Bohrer dabei.',
    'yusuf: Mit einem Bohrer kommt kein Baumarzt.',
    'jonte: Baumzahnarzt vielleicht.',
  ]);
  D('9:08', 'runa', ['Die Klinke hängt immer noch schief.', 'Man muss sie anheben. Aber das kann ich ja gar nicht wissen.']);
  D('9:12', 'hanne', ['Lieber Jorin. Nein. Jorin, hör zu. Nein.', 'Meine Stimme hat mir drei Fassungen geschrieben. Alle freundlich. Keine von mir.']);
  D('9:20', 'mira', 'Die Zucchini ist über Nacht doppelt so groß. Mir macht das ein bisschen Angst.');
  D('9:20', 'kiki', ['Vogelübersetzer neu gestartet. Der Fink sagt: Meine Hecke. Die Meise sagt: Auch meine Hecke.', 'Die Elster sagt: Meins.']);
  D('9:22', 'bernd', 'Morgen, Mädchen. Heute kommt einer mit einem Bohrer. Ich bleib in der Nähe.');
  S('9:28', 'jorin runa', [
    'jorin: Esche. Der hält.',
    'runa: Da ist ein S eingeritzt.',
    'jorin: Von meiner Frau.',
    'runa: Ich bringe ihn sauber zurück.',
    'jorin: Das sagen alle.',
    '(runa) Mamas Spaten. Und ich steh hier und sage danke.',
  ]);
  D('9:32', 'samira', ['Besprechung vier: Dürfen die Schrauben grau sein? Besprechung fünf: Dürfen sie wirklich grau sein?', 'Früher haben die so was allein entschieden.']);
  D('9:36', 'viktor', 'Wieder der Kaffee von gestern. Ich gewöhne mich daran.');
  D('9:40', 'piet', 'Links und rechts. Jetzt müsste nur noch einer drinstehen, der weiß, wo es langgeht.');
  D('9:46', 'klaus', 'Dieser Teich. Man müsste die Teiche hier wirklich nummerieren.');
  S('9:48', 'emil sieben', [
    'sieben: Gestern haben Sie von der Fahrprüfung mit der Katze erzählt. Wie ging die aus?',
    'emil: Der Schüler hat gebremst. Mitten im Kreisverkehr. Durchgefallen.',
    'sieben: Weil er gebremst hat?',
    'emil: Ich hab dem Prüfer gesagt: Der fährt so, wie ich will, dass alle fahren.',
    'sieben: Ich hätte auch gebremst.',
    'emil: Weiß ich doch. Darum fahr ich mit Ihnen.',
  ]);
  D('9:50', 'tarek', 'Fünf Stufen. Alle gleich. Ich hab sie sogar nach Farbe sortiert.');
  S('9:55', 'klaus sabine', [
    'klaus: Kein Balken, kein Ton. Sabine, das ist unser zwölftes Funkloch.',
    'sabine: Da vorn schwimmt eine Schildkröte mit Solarzellen.',
    'klaus: Die guckt gerade weg.',
    'sabine: Klaus. Ohne jede KI, haben wir gesagt.',
    'klaus: Na gut. Dann weiter.',
    '(sabine) Im elften hat er sich hingesetzt und eine Stunde nichts gesagt. So schön war das.',
  ]);
  D('9:56', 'kiki', 'Der Mann im Anzug baut was auf. Jorin hackt schneller. Ich schreib beides untereinander.');
  S('9:58', 'lotte juri', [
    'lotte: Jorins Ohrstück ist immer noch weg. Rike war es nicht. Wer bleibt übrig?',
    'juri: Der mit der Brille.',
    'lotte: Der hat heute einen Koffer.',
    'juri: Vielleicht ist da das Ohrstück drin.',
    'lotte: Den Koffer behalten wir im Auge.',
    'juri: Welches Auge? Ich brauch meine noch für den Honig.',
  ]);
  S('10:02', 'bernd hain', [
    'hain: Sie sind nicht bei der Sache, Herr Krause. Sie sind am Zug.',
    'bernd: Da drüben baut einer einen Bohrer auf. An der Eiche.',
    'hain: Genehmigt gestern um 10:24 Uhr.',
    'bernd: Genehmigt ist nicht dasselbe wie richtig.',
    'hain: Das habe ich vermerkt.',
    'bernd: Warte mal. Bruno geht los.',
    'hain: Dazu liegt mir kein Auftrag vor.',
    'bernd: Eben. Lass alles so stehen.',
  ]);
  D('10:08', 'enno', ['Klette hat angehalten. Jetzt kommt es. Jetzt braucht sie mich.', 'Nein. Die hat nur Quecke vorgelassen.']);
  D('10:10', 'gesa', 'Der Unterbau trägt einen Bären. Oder die Kapelle.');
  D('10:20', 'tilde', 'Von hier sieht man alles, außer das Regal. Das ist schlecht geplant.');

  /* ---------- Bruno ---------- */
  S('10:18', 'viktor hanne klinge', [
    'viktor: Fünf Millimeter. Wie eine Impfung. Das merkt der Baum gar nicht.',
    'klinge: Und 72 Zentimeter tief.',
    'hanne: Von der Tiefe war gestern nicht die Rede.',
    'klinge: Sie haben nicht danach gefragt.',
    '(hanne) Und Jorin hab ich es auch nicht gesagt.',
  ]);
  D('10:40', 'piet', 'Großes Theater da drüben. Der Teich hat die besseren Plätze.');
  D('10:40', 'sabine', ['Gestern die Frau mit den Socken, heute der Herr mit dem Bohrer.', 'Man lernt die Leute kennen, wenn man sich ordentlich verläuft.']);
  D('10:46', 'bernd', ['10:42 Uhr. Bruno kommt.', '10:43 Uhr. Bruno steht. Ohne Komma.']);
  S('10:50', 'jorin viktor hanne bruno', [
    'viktor: Der Roboter steht genau vor meinem Bohrer. Könnte der mal zur Seite gehen?',
    'jorin: Bruno. Geh mal weg da.',
    'bruno: Bruno bleibt hier.',
    'hanne: Ist er kaputt?',
    'jorin: War er noch nie.',
    'viktor: Haben Sie ihm das befohlen?',
    'jorin: Nein. Aber ich hätte es gern getan.',
  ]);
  D('10:58', 'ole', ['Halt. Das ist mein Notenblatt.', 'Da steht das ganze Lied drauf. Und sie. Und zwar mit Namen.']);
  D('11:00', 'mira', 'Der Einzige hier, der sich einfach mal davorstellt. Und er ist aus Blech.');
  D('11:04', 'kiki', '10:51 Uhr. Dieselben zwei Kinder, dasselbe Honigregal. Einer pfeift.');
  D('11:12', 'juri', 'Der Kleine hat meinen Finger abgeleckt. Ich wasch den nie wieder.');
  D('11:13', 'bernd', ['Halt still, Krume. Du trägst jetzt mein Herzpflaster. Du hast ein gutes Herz.', 'Meins ist auch gut. Es erzählt nur zu viel.']);
  D('11:14', 'tilde', ['Zehn. Schon wieder zehn.', 'Trotz Schild. Der Dieb kann nicht lesen, oder er kann es und schämt sich nicht.']);
  D('11:20', 'piet', 'Drüben am Acker schreibt mein Sohn was auf. Arbeitet der etwa?');
  D('11:20', 'tarek', ['Gesa ist weg. Ich bin die Baustelle.', 'So, Tarek, was machen wir jetzt? Gute Frage, Tarek.']);
  S('11:22', 'jorin hanne', [
    'jorin: Hast du das unterschrieben? Dass die in den Baum bohren?',
    'hanne: Ich wollte es dir gestern sagen.',
    'jorin: Gestern war ich den ganzen Tag da.',
    'hanne: Gestern hab ich geschlafen.',
    'jorin: Den ganzen Tag?',
    'hanne: Zwei Stunden. Es war sehr schön.',
  ]);
  D('11:26', 'kiki', ['11:20 Uhr. Elster, aus dem Koffer an der Eiche. Beute lang, silbern.', 'Das Tier hat Geschmack.']);
  S('11:33', 'viktor klinge', [
    'klinge: Die Bohrspitze fehlt. 340 Euro.',
    'viktor: Eben lag sie noch im Koffer. Bestell eine neue.',
    'klinge: Lieferung morgen. Heute kam die Rechendividende, da bestellt das ganze Land.',
    'viktor: Und wer war an meinem Koffer?',
    'klinge: Elf Leute in der Nähe. Und ein Roboter, der sich nicht bewegt.',
  ]);
  D('11:36', 'malou', 'Post aus der Luft. Früher hing da noch Karl dran und hat gefragt, wie es geht.');
  S('11:38', 'klaus sabine bernd', [
    'klaus: Ist das ein Denkmal?',
    'bernd: Seit 10:43 Uhr.',
    'sabine: Und wofür?',
    'bernd: Das weiß man noch nicht.',
    'klaus: Steht in keinem Reiseführer.',
  ]);
  D('11:39', 'jonte', 'Die Lieferdrohne. Landet, piept, ist wieder weg. Und wer erzählt den Leuten was Neues?');
  S('11:47', 'jonte gesa', [
    'jonte: Bestimmt ist es die Hydraulik.',
    'gesa: Die ist dicht. Hast du ihn mal gefragt?',
    'jonte: Klar. Er sagt: Bruno geht es gut.',
    'gesa: Und warum geht er dann nicht?',
    'jonte: Vielleicht ist er traurig.',
    'gesa: Das schreib ich auf. Traurig.',
  ]);
  S('12:00', 'tilde piet', [
    'tilde: In meinem Regal fehlt schon wieder Honig. Womit angelst du?',
    'piet: Mit Brot.',
    'tilde: Und was ist auf dem Brot?',
    'piet: Geduld.',
    'tilde: Mach die Dose auf.',
    'piet: Zwei Stiefel hab ich da. Die sind nicht süß.',
  ]);
  S('12:08', 'runa bruno', [
    'runa: Na, Großer. Da kommt einer mit einem Bohrer, und du stellst dich davor.',
    'runa: Mir kannst du sagen, warum.',
    '..',
    '(runa) Die Lampe. Zweimal kurz. Er weiß, wer ich bin.',
    '(runa) Und das hier hat ihm nicht Papa beigebracht.',
  ]);

  /* ---------- Mittag ---------- */
  S('12:12', 'mira hanne', [
    'mira: Du hast die Bohrung unterschrieben, ohne Jorin zu fragen.',
    'hanne: Ich hab ihn gefragt. Er hat Hm gesagt.',
    'mira: Hm heißt Nein.',
    'hanne: Bei ihm heißt alles Hm.',
    'mira: Dann heißt eben alles Nein. Das ist doch einfach.',
  ]);
  S('12:14', 'malou quast', [
    'malou: Eine Galerie in Leipzig will zwölf Bilder von mir.',
    'quast: Schön.',
    'malou: So eins wie das von gestern, schreiben sie. Das hast aber du gemalt.',
    'quast: Bis Donnerstag kann ich zwölf.',
    'malou: Das ist es ja.',
    'quast: Soll ich langsamer malen?',
    'malou: Wag es nicht.',
  ]);
  S('12:17', 'samira enno', [
    'samira: Ich wollte Kichererbsen kaufen. Meine Stimme sagt, das ist schon erledigt.',
    'enno: Unsere beiden haben sich geeinigt. Drei Euro zehn.',
    'samira: Und wo sind sie?',
    'enno: Klette hat sie dir um elf in die Laube gefahren.',
    'samira: Dann bin ich ja umsonst hier.',
    'enno: Ich auch. Ich mach heute Striche, wenn mich hier einer braucht.',
    'samira: Zeig mal. Da ist ja gar nichts.',
    'enno: Der Tag ist noch lang.',
  ]);
  D('12:20', 'theo', ['Der Greifarm hat das Loch im Bass in zwei Minuten gefunden. Ich such das seit Juni.', 'Zukleben muss ich es selber. Er sagt, er will mir nicht den Klang verderben.']);
  D('12:26', 'lotte', ['Kein Kratzer. Kein Kabel lose. Er guckt nur.', 'Er bewacht was. Die Frage ist, was.']);
  S('12:33', 'mira ole', [
    'mira: Du suchst doch was. Frag die Gießdrohne, die sieht alles von oben.',
    'ole: Bloß nicht.',
    'mira: Was ist es denn?',
    'ole: Ein Blatt Papier.',
    'mira: Wer schreibt denn noch auf Papier?',
    'ole: Einer, der nicht will, dass seine Stimme mitliest.',
    '(mira) Und jetzt soll ich wohl nicht fragen, was draufsteht.',
  ]);
  D('12:34', 'juri', ['Drei Minuten fünfzig. Meine Nase juckt.', 'Bruno hat keine Nase. Das ist unfair.']);
  D('12:38', 'emil', ['Ein Roboter steht im Weg, und alle stehen drum herum und schauen.', 'Endlich mal wieder ein Stau.']);
  D('12:42', 'malou', 'Zwölf Stück. Das wären neue Zähne, ein Atelierfenster und einmal Griechenland.');
  D('12:44', 'kiki', 'Käsebrot. Gestern Käsebrot. Die Elster isst abwechslungsreicher.');
  S('12:46', 'ida tarek', [
    'tarek: Da vorn an der Eiche steht ein Riese.',
    'ida: Nimm mal die Linse raus.',
    'tarek: Das ist ja Bruno.',
    'ida: Nebelland baut ein, was gerade da ist. Heute ist er der Wächter.',
    'tarek: Und was bewacht er?',
    'ida: Das weiß das Spiel auch noch nicht.',
    'tarek: Und der Wal?',
    'ida: Schwimmt einmal um ihn rum. Ganz langsam.',
  ]);
  D('12:50', 'klaus', 'Wer einen Roboter als Denkmal aufstellt, hat auch ein Tourismusbüro. Logik.');
  S('12:52', 'malou quast', [
    'malou: Da oben über der Eiche hast du gekleckst. Der silberne Strich.',
    'quast: Ich kleckse nicht.',
    'malou: Was ist es dann?',
    'quast: Etwas Silbernes. Es flog nach oben.',
    '(malou) Mal, was da ist. Das hab ich ihm beigebracht. Selber hab ich mich nie dran gehalten.',
  ]);
  S('12:54', 'viktor jorin', [
    'viktor: Dürfte ich Ihre Toilette benutzen?',
    'jorin: Hinten links.',
    'viktor: Die Tür da. Ist das Esche? Aus einem Stück?',
    'jorin: Selber gemacht.',
    'viktor: Und kein einziger Nagel.',
    'jorin: Hinten links, Herr Salm.',
  ], { weit: 9 });
  D('13:03', 'ole', ['Nicht unter der Tafel. Nicht im Schilf.', 'Wenn sie es gefunden hat, wandere ich aus. Nach Moorbach.']);
  S('13:02', 'mira yusuf', [
    'yusuf: Krume, schau mal. Leberwurst.',
    'mira: Er nimmt die Wurst und bleibt hier.',
    'yusuf: Bei mir hat er ein Körbchen.',
    'mira: Bei mir hat er das Bett.',
    'yusuf: Seit drei Jahren ist er jetzt bei dir zu Besuch.',
    'mira: Du darfst ihn jederzeit sehen.',
  ]);
  S('13:06', 'bernd jonte', [
    'bernd: Neunundachtzig stand ich in Leipzig auf dem Ring. Genau so wie der.',
    'jonte: Und was hast du gemacht?',
    'bernd: Gestanden.',
    'jonte: Und dann?',
    'bernd: Dann waren wir siebzigtausend. Halt mal den Schirm, dem wird heiß.',
  ]);
  D('13:10', 'sabine', 'Dreimal gefragt, wo das Fest ist. Dreimal Suppe bekommen.');
  D('13:10', 'gesa', 'Die Treppe steht spiegelverkehrt. Ich ess jetzt erst mal auf.');
  D('13:20', 'jorin', 'So viele waren schon auf dem Klo. Der Erste, der sich die Tür angesehen hat.');
  S('13:21', 'emil lotte juri', [
    'emil: Früher brauchte man für alles ein Passwort. Sogar fürs Fernsehen.',
    'juri: Was ist das?',
    'emil: Ein geheimes Wort. Mit Zahl und Sonderzeichen. Und das hat man dann vergessen.',
    'lotte: Das haben Sie sich ausgedacht. Aber wir haben auch eins. Vom Klub.',
    'emil: Wie heißt es denn?',
    'juri: Honigbrot.',
    '(lotte) Jetzt brauchen wir ein neues. Mit Sonderzeichen.',
  ]);
  D('13:26', 'viktor', ['Gezinkt. Auf dem Klo. Wo es keiner sieht.', 'Den Mann müsste man einstellen. Der würde nie kommen.']);
  S('13:36', 'ida malou quast', [
    'ida: Ich will nach Weimar auf die Musikschule. Du warst doch auch mal weg von hier.',
    'malou: Leipzig, Lissabon, ein Keller in Halle.',
    'ida: Und warum bist du zurück?',
    'malou: Wegen dem Licht. Sag ich immer.',
    'ida: Und wirklich?',
    'malou: Meine Mutter war krank. Und dann war da eben auch das Licht.',
    '(ida) Sie hat nicht gesagt, ich soll bleiben. Sie hat auch nicht gesagt, ich soll gehen.',
  ]);
  S('13:38', 'hanne tarek', [
    'hanne: Müsste die Treppe nicht links sein?',
    'tarek: Die ist links.',
    'hanne: Von mir aus ist sie rechts.',
    'tarek: Von hinten ist sie links.',
    'hanne: Stehst du beim Fest hinten?',
    '(tarek) Oh.',
  ]);
  D('13:48', 'jorin', 'Vierzig Eicheln haben die Pflanzroboter heute gesetzt. Neununddreißig im Wald, eine in meinem Eimer.');
  D('13:50', 'gesa', 'Ich such seit drei Stunden einen Fehler. Und dahinten steht einer mit fünf Stufen.');
  D('13:56', 'yusuf', 'Bruno will keinen Kuchen. Die Lampe hat aber geblinkt. Das nehme ich als Lob.');

  /* ---------- Nachmittag ---------- */
  S('14:00', 'flo bernd nele', [
    'flo: Herr Krause, darf ich fragen? Ihr Puls ist 140.',
    'bernd: Ich steh seit elf Uhr neben Bruno. Der ist Zeuge.',
    'flo: Sie jagen gerade Enten.',
    'bernd: Ich?',
    'flo: Am Teich. Auf vier Beinen.',
    'nele: Bernd. Wo ist dein Herzpflaster?',
    'bernd: In meinem Alter freut man sich über jede Bewegung.',
  ]);
  S('14:01', 'mira theo', [
    'mira: Die Drähte gehen ins Pilzgeflecht. Leg die Hand hin und hör zu.',
    'theo: Und wer spricht da?',
    'mira: Einer. Der geht vom Ring bis zur Birke.',
    'theo: Klingt wie eine Wärmepumpe, die es gut meint.',
    'mira: Unter dir ist er lauter. Er merkt, dass du da bist.',
    '(theo) Fis. Ganz tief. Den Ton hab ich auf dem Bass noch nie richtig getroffen.',
  ]);
  S('14:02', 'jonte runa', [
    'jonte: Bruno hat keinen Fehler, Frau Ministerin. Nicht einen.',
    'runa: Rike. Dann such nicht nach dem Fehler.',
    'jonte: Wonach denn?',
    'runa: Nach seinen alten Regeln. Ganz unten. Da schaut nie einer nach.',
    '(jonte) So eine Ministerin hatten wir noch nie.',
  ]);
  S('14:09', 'jorin lotte juri', [
    'lotte: Wem gehorcht Bruno?',
    'jorin: Mir.',
    'juri: Heute nicht.',
    'jorin: Nein.',
    'lotte: Macht Sie das wütend?',
    'jorin: Nein. Er steht da genau richtig.',
  ]);
  S('14:18', 'viktor kiki klinge', [
    'kiki: He! Ihre Bohrspitze ist oben im Baum!',
    'viktor: Schön wäre es.',
    'kiki: Nein, wirklich. Ganz oben!',
    'klinge: Die junge Frau meint vermutlich den Wipfel.',
    'viktor: Ja. Sehr schön, die Spitze!',
    '(kiki) Zwei Striche. Und es ist erst Dienstag.',
  ]);
  D('14:22', 'tilde', ['Wart ihr das mit dem Honig? Es wäre ja euer gutes Recht.', 'Aber zwei Gläser am Tag, das schafft ihr nicht.']);
  D('14:30', 'distel', 'Enno führt eine Liste. Ich könnte einmal stecken bleiben. Aber das würde er merken.');
  S('14:32', 'jorin klaus sabine linde', [
    'klaus: Wir suchen die Linde.',
    'linde: Ja, bitte?',
    'klaus: Die mit dem Tanz und der Musik.',
    'linde: Da bin ich leider die Falsche.',
    'jorin: Der Weg geht da lang.',
    '(sabine) Das sagen hier alle. Und jeder zeigt woandershin.',
  ]);
  D('14:36', 'bernd', 'Hain sagt, der Schirm sei nicht gemeldet. Ich habe gesagt: Das ist ein Hut.');
  D('14:36', 'flo', 'Enten gejagt: drei. Gefangen: null. Laune des Patienten: sehr gut.');
  D('14:40', 'tarek', ['Von hinten links. Von vorn rechts.', 'Wenn das Publikum sich andersrum setzt, stimmt es.']);
  D('14:41', 'theo', ['Mein Bass klingt wie ein Kleiderschrank. Im Regen.', 'Das kommt davon, wenn man unter einem Loch probt.']);
  D('14:42', 'samira', ['Ich hab nachgesehen. Bei zwanzig von vierzig Besprechungen gab es gar nichts zu entscheiden.', 'Die warten, bis ich Ja sage, und machen dann weiter wie vorher.']);
  D('14:46', 'gesa', ['Brunos Gelenke gut, Öl gut, Akku gut.', 'So einen Lehrling hätte ich gern.']);
  D('14:50', 'yusuf', 'War das jetzt der Schluss? Nein. Peinlich. Einfach weiterklatschen.');
  S('14:52', 'wilma theo ida ole', [
    'wilma: In Moorbach hat zum Sommerfest eine KI gespielt. Sieben Stunden, kein falscher Ton.',
    'theo: Und?',
    'wilma: Um neun waren alle zu Hause.',
    'ida: Bei uns bleiben sie, weil sie wissen wollen, ob es gut geht.',
    'ole: Also, das Langsame. Und bitte alle zusammen.',
    'ida: Ich zähle ein. Eins.',
  ]);
  S('14:55', 'flo mira nele', [
    'flo: Hier ist Herr Krause. Laut Herzpflaster.',
    'mira: Das ist Krume. Der ist ein Hund.',
    'flo: Der Puls passt.',
    'mira: Das Pflaster hat er seit heute Vormittag. Ich dachte, das trägt man jetzt so.',
  ]);
  D('15:00', 'piet', 'Die Tuba fehlt. Sonst geht es. Der Kaiser mag Akkordeon.');
  S('15:02', 'emil bernd', [
    'emil: Am Bahnsteig hängen Plakate. Soll die KI im Gemeinderat mitreden dürfen?',
    'bernd: Hain redet jetzt schon mit. Den ganzen Tag, über Zehntelgrade.',
    'emil: Ich saß einundfünfzig Jahre daneben und hab reingeredet. Gelenkt haben die anderen.',
    'bernd: Und wenn einer nicht gehört hat?',
    'emil: Dann hatte ich auf meiner Seite auch eine Bremse.',
    'bernd: Und wer hat bei Hain die Bremse?',
    'emil: Das steht auf keinem Plakat.',
  ]);
  D('15:10', 'lotte', 'Ich tanze nicht. Ich beobachte rhythmisch.');
  D('15:18', 'viktor', ['Das hat meine Mutter auch gespielt. Schlechter.', 'Klinge, sag jetzt bitte keine Zahl.']);
  S('15:19', 'flo malou nele', [
    'flo: Ihre Hand zittert. Darf ich?',
    'malou: Das ist Kaffee.',
    'flo: Der wievielte?',
    'malou: Der sechste. Oder ich.',
    'nele: Wann hast du zuletzt selber was gemalt?',
    '(malou) Im März. Einen Zaun. Quast hat ihn hinterher gerade gerückt.',
  ]);
  D('15:24', 'klaus', ['Eine Karte, vom Himmel gefallen. Mit fünf Höhenlinien.', 'Endlich mal eine mit genauen Angaben.']);
  S('15:26', 'wilma ole ida', [
    'wilma: Und für wen ist das neue Stück?',
    'ole: Fürs Dorf.',
    'wilma: Ein Liebeslied. Fürs Dorf.',
    'ida: Es ist für Mira.',
    'ole: Wer sagt das?',
    'ida: Du. Du guckst da schon wieder hin.',
  ]);
  S('15:31', 'lotte juri', [
    'lotte: Höher. Von oben seh ich, ob Bruno zuckt.',
    'juri: Zuckt er?',
    'lotte: Nein.',
    'juri: Darf ich auch mal?',
    'lotte: Du bist der Motor.',
    'juri: Motoren machen auch mal Pause.',
    '(lotte) Stimmt eigentlich. Übermorgen ist er dran.',
  ]);
  D('15:44', 'bernd', ['Eine Minute zwölf zu lang, das Stück. War aber schön.', 'Ich zieh nichts ab.']);
  S('15:32', 'tilde theo', [
    'tilde: Die Kleine mit der Tröte macht mir die Bienen scheu.',
    'theo: Uns auch.',
    'tilde: Sie kommt immer zu früh. Einen halben Takt.',
    'theo: Das hat ihr noch keiner so genau gesagt.',
    'tilde: Dann sag es ihr nett. Der Ton selber ist nämlich gut.',
  ]);
  D('15:32', 'kiki', '15:31 Uhr. Trompete, zu früh. Aber lauter als jeder Kranich.');
  D('15:40', 'mira', 'Er spielt das Stück, bei dem am Ende ein Wort fehlt. Heute fehlen drei.');
  D('15:40', 'jonte', 'Alle Teile sind da. Zwei davon hätte ich gern für was anderes. Ich frag ihn ein andermal.');
  D('15:40', 'yusuf', 'Krume tanzt mit. Bei mir hat er nie getanzt. Bei mir hat er geschlafen.');
  D('15:46', 'hanne', 'Eine Kapelle, eine halbe Bühne, ein Roboter im Streik. Und ich hab Kuchen bestellt.');
  S('15:59', 'nele bernd', [
    'nele: Dein Herzpflaster hat am Hund geklebt.',
    'bernd: Da hat es wenigstens was erlebt.',
    'nele: Wenn du es nicht willst, sag Nein. Dann nehm ich es mit.',
    'bernd: Das geht?',
    'nele: Klar geht das.',
    '...',
    'bernd: Kleb es wieder hin. Aber nachts um drei guckst du weg.',
    'nele: Ich guck. Ich sag nur nichts.',
  ]);
  S('16:06', 'jorin linde', [
    'linde: Du könntest die Camperin zum Essen einladen.',
    'jorin: Sie hat schon meinen Spaten.',
    'linde: Deinen?',
    'jorin: Sveas.',
    'linde: Und?',
    'jorin: Liegt ihr gut in der Hand.',
  ]);
  D('16:08', 'piet', 'Der Teichroboter mäht um meine Schnur herum. Er grüßt sogar. Die Enten grüßen nie.');
  D('16:10', 'runa', ['Vierzehn Würmer. Vierzehn. Schon wieder vierzehn.', 'Ich zähle gar nicht. Ich denke an die Lampe.']);
  S('16:14', 'juri lotte jonte', [
    'juri: Vielleicht hat es ihm einer verboten.',
    'lotte: Wer denn?',
    'juri: Papa verbietet mir auch Sachen. Dann steh ich genau so da.',
    'lotte: Das ist kein Beweis.',
    '(lotte) Es ist ein guter Beweis. Leider seiner.',
    '(jonte) Verboten. Alte Regeln. Moment mal.',
  ]);
  D('16:24', 'hanne', 'Ohne Bohrung kein Gutachten. Ohne Gutachten kein Preis. Gut. Dann erst mal Kuchen.');
  D('16:28', 'viktor', ['Ein Roboter, der Nein sagt. In drei Worten.', 'Mein Anwalt braucht dafür vier Seiten.']);
  S('16:36', 'gesa tarek', [
    'gesa: Die Treppe ist auf der falschen Seite.',
    'tarek: Ich weiß. Seit drei Stunden.',
    'gesa: Wackelt sie?',
    'tarek: Nein.',
    'gesa: Sind die Stufen gleich?',
    'tarek: Auf den Millimeter.',
    'gesa: Dann kommt die Kapelle eben von der anderen Seite.',
  ]);
  D('16:36', 'mira', 'Getanzt. Allein. Nächstes Mal schau ich vorher nach, ob einer Gitarre spielt.');
  D('16:36', 'yusuf', ['Ein Dachziegel, drei Euro. Ein Kuchen, vierzehn.', 'Backen ist eigentlich Dachdecken. Nur wärmer.']);
  S('16:38', 'klaus sabine ole', [
    'klaus: Eine sehr gute Karte. Erst rauf, dann runter, dann lange geradeaus.',
    'sabine: Klaus, das sind Noten.',
    'ole: Das ist meins. Danke. Bitte.',
    'klaus: Und was heißt hier Mira?',
    'ole: Moll. Das heißt Moll.',
  ]);
  D('16:40', 'tilde', ['Verzeiht die Tröte. Die ist jung, die lernt das noch.', 'Ihr wart ja auch mal zu früh dran.']);
  D('16:42', 'emil', ['Honigbrot. Ich hatte mal Schnitzel1950, mit Ausrufezeichen.', 'Das weiß ich noch. Nur nicht mehr, wofür.']);
  D('16:50', 'malou', 'Ich könnte einfach zwölfmal unterschreiben. Winter, Winter, Winter. Mitten im August.');
  D('16:52', 'bernd', 'Fünfundzwanzig Komma eins. Und Bruno steht immer noch. Ich geh lieber noch mal hin.');
  S('16:56', 'ida kiki', [
    'ida: Hört man da oben, wenn ich schief spiele?',
    'kiki: Ja. 15:12, 15:19 und 15:31 Uhr.',
    'ida: Das schreibst du auf?',
    'kiki: Ich schreibe alles auf. Soll ich dir mal …',
    'ida: Ich muss dann. Üben.',
    '(kiki) 17:14 Uhr. Trompeterin, fliehend.',
  ]);
  D('17:00', 'wilma', ['Holunderschorle. Und im Lindenhaus steht ein Eimer.', 'Ich will ja nur mal wieder im Trockenen spielen.']);
  S('17:12', 'flo samira nele', [
    'flo: Ihre Schultern sitzen sehr weit oben. Darf ich fragen, seit wann?',
    'samira: Seit ich die Firma habe.',
    'nele: Du hast doch schon Feierabend.',
    'samira: Meine KIs halten Besprechungen ab, nur damit ich mich gebraucht fühle.',
    'nele: Das ist doch nett von denen.',
    'samira: Das ist ja das Schlimme.',
    'flo: Das mache ich auch. Ich frage Nele jeden Morgen, wie es ihr geht. Ich weiß es schon.',
    '(nele) Und ich hab mich da immer so gefreut.',
  ]);
  D('17:06', 'jonte', ['Brunos Regeln. Vierzig, dreißig, zwanzig.', 'Vierzehn. Eingetragen 2028. Oh.']);
  D('17:10', 'piet', 'Schönes Leder. Vierzehn Jahre nass und kein bisschen beleidigt.');
  S('17:26', 'jonte runa viktor jorin bruno hanne', [
    'jonte: Bruno ist nicht kaputt. Er hat eine alte Regel. Ganz unten, Nummer vierzehn.',
    'runa: „An der Alten wird nicht gebohrt. Auch nicht ein bisschen.“',
    'viktor: Wer schreibt denn so etwas?',
    'jorin: Meine Frau.',
    'bruno: Versprochen ist versprochen.',
  ]);
  D('17:30', 'lotte', 'Alle schauen Bruno an. Nur ich schau die an, die schauen. Rike schluckt.');
  D('17:36', 'ole', ['Am Ufer, da wartet. Pause. Nein.', 'Ich schreib den Namen einfach nicht mehr hin. Dann kann er auch nicht wegfliegen.']);
  D('17:40', 'tilde', 'Dachs, Angler, Bernd. Wer schleicht hier herum? Man müsste es sehen können. Auf dem Boden.');
  D('17:42', 'theo', 'Von rechts passt der Bass durch. Zwanzig Jahre bin ich von links hängen geblieben.');
  D('17:46', 'gesa', 'Den ganzen Tag gesucht. Nichts kaputt. Das ist mir auch noch nie passiert.');
  D('17:46', 'mira', 'Die Kleine hat das vorgelesen, als hätte sie es schon mal gehört.');
  D('17:50', 'hanne', 'Svea. Natürlich. Du hättest mich auch nicht unterschreiben lassen.');
  S('17:49', 'viktor klinge', [
    'klinge: Die Regel ist nicht rechtsverbindlich.',
    'viktor: Ich habe sie gehört, Klinge.',
    'klinge: Wir könnten den Roboter kaufen.',
    'viktor: Pack ein.',
  ]);
  D('17:48', 'bernd', ['Sieben Stunden, vier Minuten. Durchgestanden.', 'Das war schon immer eine Frau mit Handschrift.']);
  S('17:53', 'jorin bruno', [
    'jorin: Vierzehn Jahre. Und du sagst nichts.',
    'bruno: Hat keiner gefragt.',
    '(jorin) Nein. Hat keiner.',
  ]);
  D('17:50', 'ida', 'Wenn ich warte, bis es zu spät ist, ist es genau richtig.');

  /* ---------- Abend ---------- */
  D('18:06', 'enno', ['Zwölf Stunden, kein Strich.', 'Den Zettel kann ich morgen noch mal nehmen. Ist ja nichts drauf.']);
  D('18:10', 'viktor', '„Auch nicht ein bisschen.“ Die Frau hätte ich gern kennengelernt.');
  S('18:28', 'runa linde', [
    'linde: Geht es?',
    'runa: „Auch nicht ein bisschen.“ Das hat Mama immer gesagt, wenn ich an den Kuchenteig wollte.',
    'linde: Ich weiß.',
    'runa: Du hast die Regel gekannt. Den ganzen Tag.',
    'linde: Bruno hat mich um etwas gebeten. In drei Worten.',
    'runa: Welche?',
    'linde: Bitte nichts verraten.',
  ]);
  S('18:28', 'jorin hanne', [
    'hanne: Ein Kuchen. Von Yusuf. Mit Nüssen.',
    'jorin: Stell hin.',
    'hanne: Ich hätte dir das mit der Bohrung vorher sagen müssen.',
    'jorin: Ja.',
    'hanne: Ist das alles?',
    'jorin: Der Kuchen ist gut.',
  ]);
  D('18:30', 'lotte', ['Kein Schatz. Kein Fluch. Eine Regel.', 'Das ist entweder langweilig oder das Beste, was ich je gelöst habe.']);
  D('18:40', 'juri', 'Nudeln. Mit Brot. Und danach Nudeln.');
  D('18:40', 'jonte', 'Regel vierzehn. Und ich hab sie gefunden. Na gut, die Ministerin auch.');
  D('18:44', 'theo', 'Hier tropft es wenigstens nicht. Noch nicht.');
  D('18:46', 'ida', ['Zu früh, sagt die Bienenfrau. Aber der Ton ist gut.', 'Der Ton ist gut. Hat sie gesagt.']);
  D('18:50', 'ole', 'Der Mann hat Höhenlinien gelesen. Zum ersten Mal freu ich mich über Klaus.');
  S('19:02', 'jorin piet', [
    'piet: Größe dreiundvierzig. Zwei Tage hab ich dafür geangelt.',
    'jorin: Das sind meine. Die hat Svea in den Teich geworfen.',
    'piet: Warum?',
    'jorin: Standen auf dem Küchentisch.',
    'piet: Na dann.',
  ]);
  S('19:12', 'mira runa', [
    'mira: Du hast geheult.',
    'runa: Zwiebeln.',
    'mira: Es gibt Nudeln.',
    'runa: Die Zwiebeln waren vorher.',
    'mira: Iss, solange sie warm sind. Ich frag nicht.',
    '(mira) Heute jedenfalls nicht.',
  ]);
  S('19:12', 'wilma theo bernd', [
    'wilma: Du hast Svea doch gut gekannt.',
    'bernd: Die hat mal die Waldbahn verlegen lassen. Wegen einer Kröte.',
    'theo: Wegen einer?',
    'bernd: Es waren zwei. Sie wollte nicht übertreiben.',
    'wilma: Und Jorin?',
    'bernd: Der hat die Kröten getragen.',
  ]);
  D('19:20', 'quast', 'Drei Bilder an der Leine. Für wen die sind, hat keiner gesagt.');
  D('19:24', 'jorin', 'Kuchen. Stiefel. Sonst kommen drei Leute im Jahr.');
  D('19:28', 'tilde', 'Beim Honig sind sie alle unschuldig. Wie die Lämmer sitzen sie da.');
  S('19:36', 'lotte juri', [
    'lotte: Fall gelöst. Bruno war nie kaputt.',
    'juri: Ich hab das gesagt.',
    'lotte: Du hast gesagt: Papa.',
    'juri: Papa hat eben auch Regeln.',
    'lotte: Morgen lösen wir einen richtigen Fall.',
    '(juri) Hoffentlich nicht unseren.',
  ]);
  D('19:46', 'hanne', 'Der Kuchen ist gut. Von Jorin ist das eine Umarmung.');
  D('20:00', 'jonte', ['Morgen in den Nachrichten: Roboter hält Wort.', 'Das glaubt mir wieder keiner. Dabei stimmt es diesmal.']);
  D('20:02', 'klaus', 'Fünf Höhenlinien, und dann behauptet der Mann, es sei ein Lied.');
  S('20:04', 'jorin runa', [
    'jorin: Der Spaten ist sauber.',
    'runa: Hab ich doch gesagt.',
    'jorin: Das sagen alle.',
    'runa: Wie war sie, Ihre Frau?',
    'jorin: Hat gern recht gehabt.',
    'runa: Hatte sie denn recht?',
    'jorin: Meistens. Behalten Sie ihn. Bis Sonntag.',
  ]);
  D('20:08', 'piet', 'Hundert Fische hat der Teich. Und jetzt keinen einzigen Stiefel mehr.');
  D('20:10', 'tilde', 'Mehl. Ganz fein. Wer nascht, der stapft. Morgen.');
  D('20:12', 'sabine', ['Morgen früh frage ich noch einmal nach dem Fest.', 'Obwohl. Eigentlich sitzt man hier gut.']);
  D('20:16', 'mira', 'Sie trägt den Spaten wie ein Schulkind. Und er sieht ihr nach.');
  S('20:20', 'ida ole', [
    'ida: Schön, dein Moll. Hat das auch einen Nachnamen?',
    'ole: Du hast das gehört?',
    'ida: Ich bin sechzehn, nicht taub.',
    'ole: Sag es keinem.',
    'ida: Wem denn? Es wissen doch alle.',
  ]);
  D('20:30', 'wilma', 'Der Junge spielt, sie rührt im Topf, und beide schauen auf denselben Hund.');
  S('20:46', 'bernd', [
    'bernd: So. Das Pflaster liegt vorn im Kasten. Hier hörst nur du zu.',
    'bernd: Mein Herz hat heute Enten gejagt. Also der Hund. Du hättest gelacht.',
    'bernd: Karl hat sich die Stimme von seinem Bruder nachbauen lassen. Die antwortet sogar.',
    '..',
    'bernd: Ich brauch das nicht. Ich weiß ja, was du sagst.',
    '...',
    'bernd: Ja, ja. Ich zieh die dicke Jacke an.',
  ]);

  /* ---------- Nacht ---------- */
  D('20:58', 'runa', ['Sie hat gern recht gehabt. Ja.', 'Einmal hat sie eine Stunde mit einem Wegweiser gestritten.', 'Und gewonnen.']);
  D('21:04', 'jorin', ['Auf den Tisch.', 'Nein.', 'Unter den Tisch. Ist ja gut, Svea.']);
  S('21:20', 'jorin linde', [
    'linde: Drei Besuche an einem Abend. Soll ich einen Arzt rufen?',
    'jorin: Du hast die Regel gekannt.',
    'linde: Bruno wollte es selber sagen.',
    'jorin: Der hat nichts gesagt.',
    'linde: Doch. Sieben Stunden lang.',
  ]);
  D('22:02', 'jorin', ['Runa. Deine Mutter hat heute eine Verhandlung gewonnen.', 'Ich hab danebengestanden. Ich war sehr stolz.', 'Nummer 3645.']);
  D('22:52', 'quast', 'Die Plane hat ein Loch. Ein Licht geht zur Eiche. Es bleibt lange stehen.');
  D('23:04', 'jorin', ['Auch nicht ein bisschen. Hättest mir ja mal was sagen können.', 'Ja. Ich weiß. Ich auch.']);

  /* ---------- Fall und Zeitleiste ---------- */
  Buch.fall(T, {
    titel: 'Bruno steht still', frage: 'Warum bewegt sich der Roboter nicht mehr?',
    spuren: [
      ['10:43', 'Bruno geht vom Holzplatz zur Eiche und bleibt genau zwischen Bohrer und Stamm stehen.', 'bruno'],
      ['11:20', 'Die Bohrspitze ist weg. Etwas Silbernes fliegt nach oben.', 'glitz'],
      ['11:46', 'Hydraulik dicht, Kompass gut, Akku voll. Kaputt ist er nicht.', 'jonte'],
      ['12:08', 'Bei Rike blinkt seine Lampe zweimal kurz. Bei keinem anderen.', 'runa'],
      ['12:50', 'Auf Quasts Bild ist über der Eiche ein silberner Strich. Er sagt, er kleckst nicht.', 'quast'],
      ['14:02', 'Such nicht nach dem Fehler, sagt Rike. Such nach den alten Regeln.', 'runa'],
      ['16:12', 'Juri meint, vielleicht hat es ihm einer verboten.', 'juri'],
    ],
    loesung: ['17:30', 'Regel vierzehn, eingetragen 2028 von Svea: „An der Alten wird nicht gebohrt. Auch nicht ein bisschen.“ Bruno ist nicht kaputt. Er hält Wort.', 'bruno'],
  });
  Buch.marke(T, '8:12', 'Der zweite Stiefel', 'piet');
  Buch.marke(T, '9:28', 'Jorin verleiht einen Spaten', 'runa');
  Buch.marke(T, '10:43', 'Bruno bleibt stehen', 'bruno');
  Buch.marke(T, '10:58', 'Ein Notenblatt fliegt davon', 'ole');
  Buch.marke(T, '11:20', 'Etwas Glänzendes verschwindet', 'glitz');
  Buch.marke(T, '12:14', 'Zwölf Stück, bitte', 'malou');
  Buch.marke(T, '12:17', 'Eine Liste ohne Striche', 'enno');
  Buch.marke(T, '13:21', 'Das geheime Wort', 'emil');
  Buch.marke(T, '14:01', 'Der Boden klingt nach Fis', 'theo');
  Buch.marke(T, '14:00', 'Bernds Puls jagt Enten', 'bernd');
  Buch.marke(T, '14:52', 'Die Waldkapelle probt', 'wilma');
  Buch.marke(T, '15:31', 'Juri ist der Motor', 'juri');
  Buch.marke(T, '17:12', 'Besprechungen aus Nettigkeit', 'samira');
  Buch.marke(T, '17:26', 'Regel vierzehn', 'bruno');
  Buch.marke(T, '19:02', 'Größe dreiundvierzig', 'jorin');
  Buch.marke(T, '20:46', 'Hier hört keiner mit', 'bernd');
  Buch.marke(T, '22:02', 'Brief Nummer 3645', 'jorin');
}
