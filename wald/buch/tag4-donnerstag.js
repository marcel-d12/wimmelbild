'use strict';
/* Donnerstag, 7. August 2042: Das Gutachten. Heiß, fast windstill. Alle suchen Schatten, eine sucht den Fehler im Baum. */
(() => {
  const D = 3, plan = (id, l) => Buch.plan(id, D, l), szene = (z, wer, t, o) => Buch.szene(D, z, wer, t, o), denk = (z, wer, t) => Buch.denk(D, z, wer, t);
  const unsichtbar = { geh: { versteckt: 1 } };          // Umweg außerhalb des Bildes

  /* ================= Tagespläne ================= */
  plan('jorin', [
    ['5:00', 'bett', 'schlaeft'],
    ['5:36', 'waschbecken', 'waescht', { text: 'hält den Kopf unter kaltes Wasser' }],
    ['5:58', 'herd', 'kocht', { text: 'kocht Kaffee' }],
    ['6:10', 'bank.1', 'trinkt', { traegt: 'mug', text: 'trinkt Kaffee, bevor es heiß wird' }],
    ['6:50', 'saegebock', 'saegt'],
    ['7:14', 'bank.1', 'wartet', { text: 'wartet auf das Brot' }],
    ['7:52', 'waschbecken', 'waescht', { text: 'wäscht vier karierte Hemden von Hand' }],
    ['8:42', 'waesche', 'waesche', { traegt: 'korb', text: 'hängt vier karierte Hemden auf, alle gleich' }],
    ['9:09', 'eiche.links', 'gruebelt', { text: 'steht zufällig genau hier' }],
    ['10:14', 'garten.1', 'erntet', { text: 'erntet Gurken' }],
    ['11:20', 'garten.3', 'giesst', { text: 'gießt, was noch zu retten ist' }],
    ['11:44', 'tisch.1', 'isst', { text: 'isst zu Mittag' }],
    ['12:15', 'zelt.hocker', 'schraubt', { versatz: [.1, 1.0], pose: 'knie', dir: 3, traegt: 'hammer', text: 'repariert einen fremden Hocker' }],
    ['13:00', 'praxis.liege', 'sitzt', { text: 'sitzt da, weil Linde ihn angemeldet hat' }],
    ['14:19', 'saegebock', 'saegt', { text: 'sägt sehr langsam' }],
    ['14:44', 'bank.2', 'ruht', { text: 'sitzt im Schatten' }],
    ['15:42', 'werkbank', 'schraubt', { text: 'schärft die Axt' }],
    ['16:22', 'eiche.links', 'hoertzu', { text: 'hört zu, ohne hinzusehen' }],
    ['18:08', 'herd', 'kocht', { text: 'kocht zu viel für einen' }],
    ['18:44', 'zelt.gast', 'sitzt', { traegt: 'korb', text: 'bringt Gurken vorbei' }],
    ['20:00', 'bank.1', 'ruht', { text: 'sieht zu, wie das Licht geht' }],
    ['21:04', 'spuele', 'spuelt', { text: 'spült zwei Teller' }],
    ['21:28', 'schreibtisch', 'schreibt', { text: 'schreibt Brief Nr. 3647' }],
    ['22:20', 'eiche.grab', 'leuchtet', { traegt: 'laterne', text: 'steht mit der Laterne unter der Eiche' }],
    ['23:22', 'bett', 'schlaeft', { traegt: 'laterne' }],
  ]);

  plan('runa', [
    ['5:00', 'zelt.innen', 'schlaeft'],
    ['6:34', 'zelt.vor', 'gaehnt', { text: 'streckt sich, das Zelt ist jetzt schon warm' }],
    ['6:48', 'ufer.6', 'waescht', { text: 'wäscht sich am Teich' }],
    ['7:06', 'kocher', 'kocht', { text: 'kocht Haferbrei' }],
    ['7:36', 'zelt.hocker', 'isst', { text: 'frühstückt auf einem wackligen Hocker' }],
    ['8:20', 'eiche.runde.5', 'bohrt', { text: 'nimmt eine Bodenprobe, mit Abstand zum Stamm' }],
    ['9:44', [35.2, 14.6, 2], 'hoertzu', { text: 'hält das Seil für Frau Doktor Demir' }],
    ['10:42', 'eiche.runde.6', 'notiert', { text: 'beschriftet Erdproben' }],
    ['11:40', [35.1, 13.9, 2], 'schaut', { text: 'schaut den Stamm an' }],
    ['12:22', 'ufer.2', 'ruht', { pose: 'floor', text: 'sitzt im Gras und tut nichts' }],
    ['13:40', 'zelt.hocker', 'sitzt', { text: 'sitzt auf einem Hocker, der nicht mehr wackelt' }],
    ['14:16', 'eiche.runde.5', 'sucht', { text: 'hilft beim Suchen' }],
    ['15:20', 'eiche.runde.6', 'liest', { text: 'liest im Schatten' }],
    ['16:44', 'eiche.runde.4', 'hoertzu'],
    ['18:42', 'kocher', 'kocht', { text: 'kocht Linsensuppe' }],
    ['19:54', 'zelt.hocker', 'isst', { text: 'isst eine Gurke, ohne Salz, aus der Hand' }],
    ['20:50', 'zelt.vor', 'schreibt', { text: 'schreibt etwas und streicht es durch' }],
    ['22:05', 'zelt.innen', 'liest'],
    ['22:50', 'zelt.vor', 'schaut', { dir: 2, text: 'sieht ein Licht zur Eiche gehen' }],
    ['23:04', null, 'weint', { dir: 1, text: 'weint, ohne ein Geräusch zu machen' }],
    ['23:36', 'zelt.innen', 'schlaeft'],
  ]);

  plan('viktor', [
    ['5:00', 'rand.rechts', 'steht'],
    ['8:00', [50.2, 15.0, 1], 'steht', { text: 'steckt schon wieder im Schlamm' }],
    ['8:58', 'eiche.vor', 'hoertzu', { text: 'steht in fremden Gummistiefeln' }],
    ['9:48', 'tafel.5', 'tablet', { text: 'liest Zahlen' }],
    ['11:02', [39.2, 8.8, 0], 'klopft', { text: 'klopft an die alte Buche' }],
    ['11:44', [36.6, 17.6, 3], 'isst', { text: 'isst ein belegtes Brot vom Gasthof' }],
    ['12:40', 'eiche.rechts', 'horcht', { text: 'horcht in die Eiche hinein' }],
    ['14:00', 'buehne.vor', 'schaut', { text: 'schaut sich eine Wand an' }],
    ['15:08', [36.9, 15.6, 2], 'schaut', { text: 'schaut den Baum an und vergisst das Tablet' }],
    ['16:40', 'eiche.vor', 'hoertzu', { versatz: [-.6, .2] }],
    ['18:14', 'eiche.runde.6', 'gruebelt', { text: 'redet leise mit seiner Brille' }],
    ['18:54', 'feuer.5', 'sitzt', { text: 'sitzt am Feuer und schaut seine Stiefel an' }],
    ['19:52', 'rand.rechts', 'steht'],
  ]);

  plan('ayla', [
    ['5:00', 'rand.rechts', 'steht'],
    ['8:36', 'eiche.rechts', 'schaut', { traegt: 'koffer', text: 'begrüßt den Baum' }],
    ['9:06', [30.2, 17.9, 3], 'klopft', { text: 'klopft den Stamm ab, Handbreit für Handbreit' }],
    ['10:12', 'eiche.rechts', 'misst', { text: 'legt das Seil und die Messfühler an' }],
    ['10:46', 'eiche.vor', 'kniet', { item: 'dose', text: 'sammelt etwas Kleines, Schwarzes ein' }],
    ['11:14', null, 'tablet', { text: 'liest den Schalltomografen' }],
    ['11:44', 'eiche.rechts', 'schaut', { text: 'findet alte Kerben in der Rinde' }],
    ['12:18', [32.6, 17.4, 0], 'isst', { text: 'isst Fladenbrot und betrachtet Krümel' }],
    ['12:42', [34.9, 13.9, 2], 'redet', { text: 'verleiht ihr Stethoskop' }],
    ['13:24', 'eiche.vor', 'kniet', { item: 'lupe', text: 'schaut sich die Krümel mit der Lupe an' }],
    ['14:04', 'eiche.rechts', 'horcht', { text: 'horcht noch einmal' }],
    ['14:20', 'eiche.vor', 'sucht', { text: 'sucht ihre Lupe' }],
    ['15:30', null, 'schreibt', { text: 'schreibt das Gutachten' }],
    ['16:30', [33.2, 16.6, 1], 'liest', { starr: 1, text: 'liest alles noch einmal durch' }],
    ['18:06', null, 'kniet', { item: 'dose', text: 'macht die kleine Dose noch einmal auf' }],
    ['19:06', 'rand.rechts', 'steht', { traegt: 'koffer' }],
  ]);

  plan('hanne', [
    ['5:00', 'rand.links', 'steht'],
    ['8:16', 'anschlag', 'redet', { text: 'redet mit der Dorfanzeige' }],
    ['9:10', 'tafel.2', 'schreibt', { text: 'schreibt die Tagesordnung für Freitag' }],
    ['10:52', [37.8, 26.3, 3], 'notiert', { text: 'zählt Bretter' }],
    ['11:42', 'haengematte', 'ruht', { text: 'probiert nur kurz die Hängematte aus' }],
    ['12:22', null, 'schlaeft', { text: 'schläft wie ein Stein, mit Klemmbrett' }],
    ['14:42', null, 'gaehnt', { text: 'weiß gerade nicht, welcher Tag ist' }],
    ['14:58', 'tafel.2', 'schreibt', { text: 'schreibt weiter, mit einem Muster auf der Backe' }],
    ['16:36', 'eiche.runde.2', 'hoertzu'],
    ['18:48', 'feuer.8', 'isst', { text: 'isst eine Kartoffel und reibt sich die Backe' }],
    ['19:56', 'rand.links', 'steht'],
  ]);

  plan('bernd', [
    ['5:00', 'rand.links', 'steht'],
    ['6:16', 'station', 'notiert', { text: 'liest die Wetterstation ab' }],
    ['7:32', 'bank.2', 'isst', { text: 'isst einen Sesamring und verteilt den Sesam' }],
    ['8:40', 'tafel.11', 'liest', { text: 'liest die Zeitung von gestern' }],
    ['9:46', 'licht.1', 'lichtbrett', { text: 'spielt „Dorf und Wald“ gegen Hain' }],
    ['10:46', 'station', 'schaut', { versatz: [-.8, .3], text: 'schaut einer Fachkraft auf die Finger' }],
    ['11:40', 'bank.1', 'schlaeft', { text: 'misst mit geschlossenen Augen' }],
    ['13:18', 'station', 'notiert', { text: 'wartet auf eine Zahl' }],
    ['14:34', 'bank.1', 'trinkt', { text: 'trinkt Wasser, unter Protest' }],
    ['16:22', 'eiche.runde.7', 'hoertzu', { text: 'hört zu, Hand am Ohr' }],
    ['18:46', 'feuer.7', 'isst', { text: 'isst Kartoffeln aus der Glut' }],
    ['20:46', 'rand.links', 'steht'],
  ]);

  plan('tilde', [
    ['5:00', 'rand.links', 'steht'],
    ['6:56', 'bienen.1', 'imkert', { text: 'begrüßt jeden Stock einzeln' }],
    ['8:16', 'honigregal', 'notiert', { text: 'zählt Gläser und kommt auf die richtige Zahl' }],
    ['9:52', 'bienen.2', 'pflanzt', { text: 'legt Kiesel in die Bienentränke' }],
    ['11:32', 'honigregal', 'schreibt', { text: 'beschriftet ein Etikett' }],
    ['12:00', 'tafel.7', 'isst', { text: 'isst Radieschen, einzeln' }],
    ['13:14', 'bienen.1', 'imkert'],
    ['14:40', 'bienen.2', 'giesst', { text: 'gibt den Bienen Wasser' }],
    ['15:52', 'honigregal', 'wartet', { text: 'wartet auf einen Mitarbeiter' }],
    ['17:02', 'bienen.1', 'schaut', { text: 'hält die Hand vor das Flugloch und zählt' }],
    ['17:52', 'rand.links', 'steht'],
  ]);

  plan('kiki', [
    ['5:00', 'rand.links', 'steht'],
    ['5:44', 'hochsitz.oben', 'fernglas', { text: 'beobachtet Vögel' }],
    ['8:10', null, 'notiert', { text: 'führt ihre Liste' }],
    ['9:30', null, 'fernglas'],
    ['10:40', null, 'gaehnt', { text: 'schmilzt' }],
    ['11:56', null, 'isst', { text: 'isst Wassermelone' }],
    ['13:20', null, 'fernglas', { text: 'folgt etwas Schwarzweißem mit dem Fernglas' }],
    ['14:22', [34.2, 17.9, 2], 'steht', { eilig: 1, text: 'hat etwas zu melden' }],
    ['15:32', 'hochsitz.oben', 'notiert', { text: 'unterstreicht etwas dreimal' }],
    ['16:30', null, 'fernglas'],
    ['18:00', 'rand.links', 'steht'],
  ]);

  plan('piet', [
    ['5:00', 'rand.links', 'steht'],
    ['5:44', 'steg.ende', 'angelt', { traegt: 'angel', text: 'angelt, seit es hell ist' }],
    ['8:20', null, 'isst', { text: 'isst ein Käsebrot, die Angel zwischen den Knien' }],
    ['8:50', null, 'angelt', { text: 'schaut auf den Schwimmer' }],
    ['13:34', 'ufer.4', 'angelt', { traegt: 'angel', text: 'versucht es auf der anderen Seite' }],
    ['16:10', 'steg.ende', 'angelt', { traegt: 'angel', text: 'versucht es wieder auf der ersten Seite' }],
    ['18:20', null, 'gruebelt', { text: 'denkt über das Wort nichts nach' }],
    ['19:20', 'ufer.2', 'angelt', { traegt: 'angel', text: 'macht Platz auf dem Steg' }],
    ['20:52', 'rand.links', 'steht', { traegt: 'angel' }],
  ]);

  plan('ole', [
    ['5:00', 'rand.links', 'steht'],
    ['9:36', 'feuer.2', 'gitarre', { traegt: 'gitarre', text: 'sucht doch wieder einen Reim' }],
    ['10:36', [24.9, 34.6, 2], 'redet', { text: 'fragt die Dorfanzeige etwas Privates' }],
    ['11:30', 'feuer.2', 'schreibt', { text: 'streicht drei Zeilen und behält ein Komma' }],
    ['12:30', null, 'isst', { text: 'isst einen Pfirsich über dem Notenblatt' }],
    ['13:16', 'ufer.1', 'gitarre', { traegt: 'gitarre', text: 'spielt leise dieselben vier Takte' }],
    ['14:28', 'buehne.3', 'gitarre', { traegt: 'gitarre', text: 'stimmt' }],
    ['15:58', [35.2, 26.9, 3], 'trinkt', { text: 'trinkt eine ganze Flasche Wasser' }],
    ['16:44', 'feuer.6', 'gitarre', { traegt: 'gitarre' }],
    ['18:20', 'feuer.3', 'isst', { traegt: 'gitarre', text: 'dreht eine Kartoffel in der Glut' }],
    ['19:20', null, 'gitarre', { text: 'spielt am Feuer' }],
    ['21:06', 'rand.links', 'steht', { traegt: 'gitarre' }],
  ]);

  plan('jonte', [
    ['5:00', 'rand.links', 'steht'],
    ['8:36', 'brotrad', 'verteilt', { text: 'liefert Post und Neuigkeiten' }],
    ['9:26', [13.2, 43.9, 3], 'schraubt', { text: 'schraubt am Holzstapel an etwas, das keiner sehen soll' }],
    ['11:30', null, 'gruebelt', { text: 'lässt etwas kreisen und hält die Luft an' }],
    ['12:36', 'tafel.11', 'isst', { text: 'isst und hat schwarze Finger' }],
    ['13:24', 'anschlag', 'liest', { text: 'liest den Aushang' }],
    ['14:00', [13.2, 43.9, 3], 'schraubt', { text: 'schraubt weiter, jetzt leiser' }],
    ['14:50', 'tafel.3', 'handy', { text: 'wartet, dass etwas passiert' }],
    ['16:14', 'ring.2', 'steuert', { text: 'übt mit Knirps' }],
    ['17:12', [29.9, 20.7, 3], 'hoertzu', { eilig: 1, text: 'hört das halbe Gutachten, die zweite Hälfte' }],
    ['17:46', 'feuer.12', 'redet', { text: 'gibt das halbe Gutachten weiter' }],
    ['18:18', [32.4, 17.8, 3], 'steht', { text: 'nimmt ein Päckchen entgegen' }],
    ['19:06', 'rand.links', 'steht', { eilig: 1, traegt: 'dose' }],
  ]);

  plan('yusuf', [
    ['5:00', 'rand.links', 'steht'],
    ['7:02', [23.6, 27.6, 2], 'verteilt', { traegt: 'brot', text: 'bringt Sesamringe' }],
    ['8:32', [22.8, 31.6, 0], 'wartet', { text: 'wartet auf die Post' }],
    ['9:24', 'rand.links', 'steht'],
    ['15:52', [29.6, 23.6, 0], 'verteilt', { eilig: 1, traegt: 'korb', text: 'rettet ein Eis' }],
    ['16:42', 'eiche.runde.3', 'verteilt', { versatz: [-1.5, -.5], eilig: 1, item: 'brot', text: 'hat noch ein Hörnchen übrig' }],
    ['17:00', null, 'hoertzu', {}],
    ['18:08', 'rand.links', 'steht'],
  ]);

  plan('mira', [
    ['5:00', 'rand.links', 'steht'],
    ['6:52', 'zelt.gast', 'sitzt', { traegt: 'korb', text: 'setzt sich, ohne zu fragen' }],
    ['8:14', [51.4, 14.7, 2], 'verteilt', { traegt: 'korb', text: 'hat zufällig Gummistiefel dabei' }],
    ['9:00', 'ufer.4', 'sammelt', { text: 'sammelt Minze am Ufer' }],
    ['9:30', 'steg.mitte', 'steht', { traegt: 'korb' }],
    ['10:26', 'ufer.3', 'sammelt', { text: 'pflückt Blutweiderich' }],
    ['11:04', 'anschlag', 'liest', { traegt: 'korb', text: 'liest eine merkwürdige Liste' }],
    ['12:06', 'tafel.9', 'isst', { text: 'isst zu Mittag' }],
    ['12:28', [53.2, 23.0, 0], 'steht', { traegt: 'decke', text: 'deckt jemanden zu' }],
    ['12:58', 'hexenring.1', 'pilzhoert', { traegt: 'korb', text: 'hört dem Boden zu' }],
    ['13:52', [48.6, 27.3, 3], 'sammelt', { traegt: 'korb' }],
    ['14:46', 'platz.5', 'hoertzu', { versatz: [-1, 1], text: 'hört der Probe zu' }],
    ['16:36', 'eiche.runde.8', 'hoertzu', { traegt: 'korb' }],
    ['18:06', 'feuer.4', 'sitzt', { traegt: 'korb', text: 'schält Kartoffeln für das Feuer' }],
    ['20:36', 'ufer.6', 'schaut', { traegt: 'korb', text: 'macht die Abendrunde' }],
    ['21:06', 'rand.links', 'steht', { traegt: 'korb' }],
  ]);

  plan('lotte', [
    ['5:00', 'rand.links', 'steht'],
    ['8:28', [20.6, 16.6, 3], 'hoertzu', { text: 'bekommt einen Auftrag' }],
    ['9:42', 'ufer.6', 'giesst', { text: 'schöpft Wasser für Bienen' }],
    ['10:12', [16.2, 16.0, 3], 'giesst', { traegt: 'giesskanne', text: 'trägt Wasser und Verantwortung' }],
    ['11:26', 'tafel.4', 'isst', { text: 'isst und denkt laut' }],
    ['12:34', 'spielfeld.4', 'nebelspiel', { text: 'ermittelt im Nebelland' }],
    ['13:20', 'bau.busch', 'versteckt', { text: 'besucht die Füchse, jetzt offiziell' }],
    ['14:12', [31.4, 18.2, 3], 'sucht', { eilig: 1, text: 'sichert den Tatort' }],
    ['15:06', [31.0, 18.2, 0], 'kniet', { item: 'lupe', text: 'untersucht Fußspuren, vor allem die eigenen' }],
    ['16:10', 'feuer.12', 'versteckt', { text: 'beobachtet zwei Verdächtige' }],
    ['16:50', [30.2, 30.5, 0], 'redet', { text: 'führt ein Verhör' }],
    ['18:26', 'feuer.10', 'notiert', { text: 'schließt eine Akte' }],
    ['18:58', 'rand.links', 'steht'],
  ]);
  plan('juri', [
    ['5:00', 'rand.links', 'steht'],
    ['8:28', [19.4, 16.6, 3], 'hoertzu', { text: 'hört zu und hat Hunger' }],
    ['9:42', 'ufer.6', 'giesst', { versatz: [-.7, .7], text: 'füllt eine Gießkanne, die größer ist als er' }],
    ['10:13', [16.9, 15.6, 3], 'giesst', { traegt: 'giesskanne', text: 'gießt sehr nah am Bienenstock' }],
    ['10:52', null, 'weint', { text: 'weint fast nicht' }],
    ['11:27', 'tafel.5', 'isst', { text: 'isst zwei Brote mit einer Hand' }],
    ['12:34', 'spielfeld.3', 'nebelspiel', { text: 'staunt in eine leere Wiese' }],
    ['13:20', 'bau.busch2', 'versteckt', { text: 'zeigt den Welpen seinen Stich' }],
    ['14:13', [30.2, 18.3, 3], 'sucht', { eilig: 1, text: 'sucht mit' }],
    ['15:06', [33.3, 17.4, 2], 'schaut', { text: 'schaut nach oben, warum auch immer' }],
    ['15:51', 'schaukel', 'schaukelt', { eilig: 1, text: 'schaukelt, nicht sehr hoch' }],
    ['16:08', [20.2, 16.4, 3], 'hoertzu', { eilig: 1, text: 'bekommt etwas überreicht' }],
    ['16:40', [30.2, 31.7, 0], 'hoertzu', { eilig: 1, traegt: 'honig', text: 'verhört mit' }],
    ['18:26', 'feuer.9', 'isst', { text: 'isst Honig aus dem eigenen Glas' }],
    ['18:59', 'rand.links', 'steht', { traegt: 'honig' }],
  ]);

  plan('gesa', [
    ['5:00', 'rand.links', 'steht'],
    ['7:22', 'buehne.2', 'schaut', { versatz: [-.6, 0], traegt: 'hammer', text: 'prüft das Tagwerk von gestern' }],
    ['8:32', null, 'schraubt', { text: 'schraubt Latten für die Rückwand' }],
    ['10:46', 'buehne.5', 'haemmert', { text: 'baut die Rückwand' }],
    ['11:58', 'tafel.8', 'isst', { text: 'isst aus einer Blechdose' }],
    ['12:50', 'buehne.2', 'schaut', { text: 'wartet auf einen Lehrling' }],
    ['13:26', null, 'haemmert', { text: 'stellt mit Tarek die Rückwand auf' }],
    ['14:50', [40.6, 25.2, 2], 'saegt', { text: 'sägt etwas, das nicht mehr nötig ist' }],
    ['15:44', [38.4, 26.4, 3], 'schaut', { text: 'steht vor ihrer Wand und lässt den Kopf hängen' }],
    ['16:14', [30.8, 24.0, 2], 'isst', { text: 'trinkt Zitroneneis' }],
    ['16:58', 'rand.links', 'steht', { traegt: 'hammer' }],
  ]);
  plan('tarek', [
    ['5:00', 'rand.links', 'steht'],
    ['7:23', 'buehne.4', 'misst', { traegt: 'zollstock', text: 'misst, dann misst er noch mal' }],
    ['8:32', 'buehne.1', 'haemmert', { text: 'hämmert vorsichtig' }],
    ['9:40', [40.6, 25.2, 2], 'saegt', { text: 'sägt eine Öffnung in die Rückwand' }],
    ['10:46', 'buehne.3', 'haemmert'],
    ['11:59', 'tafel.12', 'isst', { text: 'isst drei Brote und lernt für die Berufsschule' }],
    ['12:28', 'spielfeld.2', 'nebelspiel', { text: 'jagt einen Wal aus Licht' }],
    ['13:20', 'buehne.4', 'haemmert', { eilig: 1, text: 'hält die Rückwand fest und ist noch halb im Nebel' }],
    ['13:58', [38.0, 26.5, 3], 'schaut', { text: 'schaut die Rückwand an, erst stolz, dann nicht' }],
    ['14:38', [41.2, 27.2, 1], 'gruebelt', { text: 'schämt sich hinter dem Bretterstapel' }],
    ['14:58', 'spielfeld.2', 'nebelspiel', { text: 'ist lieber woanders' }],
    ['15:37', [37.3, 26.5, 3], 'misst', { traegt: 'zollstock', text: 'misst den Fehler nach' }],
    ['16:14', [29.6, 25.4, 3], 'isst', { text: 'trinkt Zitroneneis' }],
    ['16:38', 'ring.3', 'steuert', { text: 'übt mit Rumpel das Stehenbleiben' }],
    ['17:13', 'rand.links', 'steht'],
  ]);

  plan('wilma', [
    ['5:00', 'rand.links', 'steht'],
    ['14:04', 'buehne.1', 'akkordeon', { traegt: 'akkordeon', text: 'spielt sich warm, als wäre es nicht warm' }],
    ['15:46', [39.3, 26.5, 3], 'redet', { text: 'hält die Füße in einen Luftzug' }],
    ['16:28', [36.2, 26.0, 1], 'trinkt', { text: 'trinkt kalten Kaffee' }],
    ['17:12', 'rand.links', 'steht', { traegt: 'akkordeon' }],
  ]);
  plan('theo', [
    ['5:00', 'rand.links', 'steht'],
    ['12:24', 'hexenring.2', 'pilzhoert', { text: 'hört dem Geflecht unter der Wiese zu' }],
    ['13:41', [46.0, 28.4, 3], 'hoertzu', { text: 'hört jemandem beim Üben zu' }],
    ['14:20', 'buehne.4', 'bass', { traegt: 'bass', text: 'stimmt den Bass, der Bass will nicht' }],
    ['15:55', [34.4, 26.6, 0], 'ruht', { traegt: 'bass', text: 'lehnt am Bass' }],
    ['17:08', 'ufer.1', 'ruht', { traegt: 'bass', pose: 'floor', text: 'sitzt am Wasser, wo der Bass es kühl hat' }],
    ['18:30', 'feuer.6', 'isst', { traegt: 'bass', text: 'isst eine Kartoffel in vier gleichen Teilen' }],
    ['19:20', null, 'bass', { text: 'brummt mit' }],
    ['21:08', 'rand.links', 'steht', { traegt: 'bass' }],
  ]);
  plan('ida', [
    ['5:00', 'rand.links', 'steht'],
    ['11:10', 'hochsitz.unten', 'winkt', { versatz: [.6, 1.6], traegt: 'korb', text: 'liefert eine halbe Wassermelone' }],
    ['12:16', 'spielfeld.1', 'nebelspiel', { text: 'jagt etwas, das nur mit Linse zu sehen ist' }],
    ['13:20', 'ufer.3', 'trompete', { traegt: 'trompete', text: 'übt den schweren Lauf, die Frösche antworten' }],
    ['14:20', 'buehne.5', 'trompete', { traegt: 'trompete', text: 'spielt mit, so leise eine Trompete kann' }],
    ['14:54', 'buehne.2', 'trompete', { text: 'spielt mit, so leise eine Trompete kann' }],
    ['15:56', [36.9, 25.9, 1], 'handy', { versatz: [0, 2.3], text: 'schreibt mit jemandem und lächelt' }],
    ['17:08', 'steg.mitte', 'handy', { text: 'schaut aufs Handy und aufs Wasser, abwechselnd' }],
    ['18:34', 'feuer.11', 'isst', { text: 'isst Kartoffel mit sehr viel Salz' }],
    ['20:58', 'rand.links', 'steht', { traegt: 'trompete' }],
  ]);

  plan('sabine', [
    ['5:00', 'rand.rechts', 'steht'],
    ['9:26', 'wegweiser', 'funkloch', { text: 'sucht einen Ort, an dem kein Gerät etwas findet' }],
    ['10:13', null, 'liest', { text: 'liest den Wegweiser, zum vierten Mal in vier Tagen' }],
    ['10:40', [28.5, 41.5, 1], 'hoertzu', { text: 'hält Klaus die Hand' }],
    ['11:32', 'tafel.1', 'ruht', { text: 'macht Pause und lüftet die Wanderschuhe' }],
    ['13:14', 'rand.hinten', 'steht'],
    ['13:56', 'rand.vorn', 'steht', unsichtbar],
    ['15:10', 'feuer.2', 'sitzt', { text: 'sitzt. Mehr hat sie heute nicht vor' }],
    ['17:26', 'wegweiser', 'liest', { text: 'notiert sich, was auf dem Wegweiser fehlt' }],
    ['18:14', 'feuer.2', 'isst', { text: 'isst eine geschenkte Kartoffel' }],
    ['19:36', 'steg.ende', 'schaut', { text: 'schaut in den Sonnenuntergang' }],
    ['21:06', 'rand.vorn', 'steht'],
    ['22:00', 'rand.rechts', 'steht', unsichtbar],
  ]);
  plan('klaus', [
    ['5:00', 'rand.rechts', 'steht'],
    ['9:27', [26.4, 36.4, 1], 'liest', { traegt: 'karte', item: 'karte', text: 'hält die Karte falsch herum' }],
    ['10:39', 'praxis.liege', 'sitzt', { traegt: 'karte', text: 'sitzt auf einer Liege und macht Witze' }],
    ['11:32', 'tafel.2', 'isst', { text: 'isst ein Ei und befühlt seine Jackentasche' }],
    ['13:15', 'rand.hinten', 'steht', { traegt: 'karte' }],
    ['13:57', 'rand.vorn', 'steht', unsichtbar],
    ['15:12', 'feuer.1', 'sitzt', { traegt: 'karte', text: 'versteht die Welt nicht mehr, die Karte auch nicht' }],
    ['16:26', null, 'funkloch', { text: 'hält ein altes Telefon in die Luft' }],
    ['16:56', null, 'sitzt', { text: 'versteht die Welt nicht mehr, die Karte auch nicht' }],
    ['18:20', null, 'isst', { text: 'isst und übt im Kopf einen Satz' }],
    ['19:35', 'steg.mitte', 'steht', { text: 'hat etwas in der Jackentasche' }],
    ['21:07', 'rand.vorn', 'steht', { traegt: 'karte' }],
    ['22:00', 'rand.rechts', 'steht', unsichtbar],
  ]);

  plan('gerold', [
    ['5:00', 'rand.links', 'steht'],
    ['8:02', 'buehne.vor', 'stapelt', { traegt: 'brett', text: 'liefert Bretter und Meinungen' }],
    ['9:20', [40.7, 26.8, 0], 'stapelt', { text: 'stapelt Douglasie' }],
    ['10:44', 'eiche.runde.3', 'schaut', { text: 'begutachtet das Gutachten' }],
    ['11:52', 'tafel.10', 'isst', { text: 'isst Leberwurstbrot, im Stehen angefangen' }],
    ['13:44', 'holz.gast.1', 'schaut', { text: 'schaut Jorin beim Sägen zu' }],
    ['14:48', 'wegweiser', 'handy', { text: 'telefoniert mit dem Sägewerk, das Sägewerk hört ihn auch so' }],
    ['15:28', 'eiche.links', 'steht', { text: 'steht vor der Eiche und schaut, ob jemand schaut' }],
    ['16:10', 'eiche.runde.1', 'wartet'],
    ['18:08', 'rand.links', 'steht'],
  ]);

  plan('ines', [
    ['5:00', 'rand.links', 'steht'],
    ['9:30', [24.0, 16.6, 2], 'schraubt', { traegt: 'koffer', text: 'wartet die Wetterstation' }],
    ['11:38', 'holz.gast.3', 'sucht', { text: 'sucht ein Geräusch' }],
    ['12:24', 'tafel.6', 'isst', { text: 'isst Nudelsalat mit dem Schraubenzieher daneben' }],
    ['13:20', [24.0, 16.6, 2], 'schraubt', { text: 'wechselt ein Lager am Windmesser' }],
    ['14:44', 'messknoten', 'tablet', { text: 'liest den Messknoten aus' }],
    ['16:14', [27.4, 19.9, 3], 'hoertzu', { text: 'hört zu und rechnet mit' }],
    ['18:16', [36.2, 31.0, 2], 'ruht', { traegt: 'koffer', pose: 'sit', text: 'sitzt auf ihrem Werkzeugkoffer am Feuer' }],
    ['20:56', 'rand.links', 'steht', { traegt: 'koffer' }],
  ]);

  plan('paul', [
    ['5:00', 'rand.links', 'steht'],
    ['10:06', [43.6, 24.0, 0], 'sitzt', { traegt: 'baby', item: 'baby', pose: 'floor', text: 'sitzt und wagt nicht zu atmen' }],
    ['13:20', 'platz.10', 'steht', { traegt: 'baby', item: 'baby', text: 'wiegt Emma im Schatten' }],
    ['14:06', 'tafel.9', 'trinkt', { traegt: 'baby', text: 'trinkt kalten Tee mit der freien Hand' }],
    ['14:44', 'spielfeld.5', 'steht', { traegt: 'baby', item: 'baby', text: 'hat eine Linse geliehen und bewegt sich nicht' }],
    ['15:50', 'rand.links', 'steht', { traegt: 'baby' }],
  ]);

  /* Sprechstunde, Atelier und kleine Maschinen */
  plan('nele', [
    ['5:00', 'rand.links', 'steht'],
    ['9:14', 'praxis.nele', 'schraubt', { traegt: 'koffer', text: 'klappt die Praxis auf' }],
    ['9:44', 'landeplatz.neben', 'wartet', { text: 'wartet auf ein Paket' }],
    ['10:10', 'praxis.nele', 'tablet', { traegt: 'dose', text: 'macht die Liste für heute' }],
    ['10:52', null, 'redet', { text: 'sagt etwas, das man im Sitzen hören sollte' }],
    ['11:34', null, 'schreibt', { text: 'schreibt einen Termin auf eine Wanderkarte' }],
    ['11:54', [31.4, 42.3, 0], 'hoertzu', { text: 'hält eine Hand in die Nähe, falls man sie braucht' }],
    ['12:36', 'praxis.warten.2', 'isst', { text: 'isst kalte Nudeln neben Rosa' }],
    ['13:14', 'praxis.nele', 'misstpuls', { text: 'misst nach, was Flo schon weiß' }],
    ['13:55', 'praxis.neben', 'sitzt', { dir: 0, text: 'sitzt daneben' }],
    ['14:30', [35.6, 28.0, 3], 'redet', { traegt: 'koffer', text: 'macht einen Hausbesuch ohne Haus' }],
    ['15:12', 'atelier.gast.2', 'schaut', { traegt: 'koffer', text: 'schaut jemandem beim Malen zu' }],
    ['16:02', 'rand.links', 'steht', { traegt: 'koffer' }],
  ]);
  plan('flo', [
    ['5:00', 'rand.links', 'steht'],
    ['9:14', 'praxis.flo', 'wartet', { tempo: 1.7, text: 'steht bereit' }],
    ['9:44', [31.0, 38.6, 3], 'reicht', { tempo: 1.7, text: 'nimmt ein Paket an und sagt danke' }],
    ['10:10', 'praxis.flo', 'fragt', { tempo: 1.7, text: 'fragt, ob jemand gemessen werden möchte' }],
    ['10:44', null, 'misst', { text: 'misst einen Rücken' }],
    ['11:30', null, 'nickt', { text: 'nickt allen zu, die warten' }],
    ['11:50', [33.1, 42.4, 1], 'reicht', { text: 'reicht eine Hose an' }],
    ['12:36', 'praxis.flo', 'wartet', { text: 'macht Mittag, indem Flo nichts misst' }],
    ['13:20', null, 'misst', { text: 'misst alles, was man messen kann' }],
    ['13:56', null, 'wartet', { text: 'wartet und rechnet noch mal nach' }],
    ['14:30', [36.0, 27.2, 3], 'misst', { tempo: 1.7, text: 'fragt erst und misst dann' }],
    ['15:13', 'atelier.gast.3', 'misst', { tempo: 1.7, text: 'misst eine Malerin' }],
    ['16:03', 'rand.links', 'steht', { tempo: 1.7 }],
  ]);
  plan('rosa', [
    ['5:00', 'rand.links', 'steht'],
    ['10:12', 'praxis.warten.1', 'ruht', { tempo: 1.15, text: 'wartet, aber nur, weil da eine Bank steht' }],
    ['11:44', [32.4, 43.0, 1], 'gehhose', { tempo: 1.15, dir: 1, text: 'probiert eine Gehhose, damit Ruhe ist' }],
    ['12:32', 'praxis.warten.1', 'isst', { tempo: 1.15, text: 'isst ein Ei und schaut den Kindern zu' }],
    ['13:22', 'rand.links', 'steht', { tempo: 1.15 }],
  ]);
  plan('malou', [
    ['5:00', 'rand.links', 'steht'],
    ['8:42', 'atelier.malou', 'schaut', { text: 'steht vor einer leeren Leinwand' }],
    ['9:58', null, 'leinwand', { text: 'malt selbst' }],
    ['12:26', 'atelier.hocker', 'isst', { text: 'isst ein Brot mit Farbe dran' }],
    ['13:02', 'atelier.malou', 'leinwand', { text: 'malt selbst, seit Stunden' }],
    ['17:22', null, 'schaut', { text: 'steht vor einem schiefen Bild' }],
    ['18:06', 'rand.links', 'steht'],
  ]);
  plan('quast', [
    ['5:00', 'atelier.quast', 'schlaeft', { text: 'schläft unter seiner Plane' }],
    ['7:20', null, 'betrachtet', { text: 'sieht der Lichtung zu, wie sie hell wird' }],
    ['9:52', 'atelier.gast.4', 'wartet', { text: 'steht daneben. Das ist heute seine Aufgabe' }],
    ['11:56', [46.2, 28.2, 3], 'steht', { text: 'holt Wasser und lässt sich Zeit damit' }],
    ['12:24', 'atelier.gast.4', 'betrachtet', { text: 'betrachtet ein Bild, das er nicht versteht' }],
    ['18:10', 'atelier.quast', 'betrachtet', { text: 'betrachtet das schiefe Bild' }],
    ['20:40', null, 'schlaeft', { text: 'schläft unter seiner Plane' }],
    ['22:52', null, 'steht', { dir: 2, text: 'schaut zur Eiche hinüber' }],
    ['23:28', null, 'schlaeft', { text: 'schläft unter seiner Plane' }],
  ]);

  /* ================= Gespräche ================= */
  szene('6:24', 'jorin linde', [
    'linde: 33 Grad heute. Das heißt für dich ab elf Schatten.',
    'jorin: Das heißt für mich ab elf Arbeit.',
    'linde: Im Schatten. Die Camperin hat übrigens einen Hocker, der wackelt.',
    'jorin: Und.',
    'linde: Nichts. Ich erwähne Möbel.']);
  szene('7:00', 'bernd hain', [
    'bernd: 22,4 Grad. Sieben Uhr null.',
    'hain: 22,4 Grad um 6:57 Uhr, Herr Krause.',
    'bernd: Dann geht der Wald eben vor.',
    'hain: Höchstwert heute 33,4.',
    'bernd: 34. Sagt meine Mütze.']);
  szene('7:28', 'yusuf jorin', [
    'yusuf: Sesamringe. Der Sauerteig ist mir heute Nacht aus der Schüssel gestiegen.',
    'jorin: Wohin.',
    'yusuf: Bis zur Tür. Leyla hat ihn mit der Schaufel geholt.',
    'jorin: Gib mir zwei.',
    'yusuf: Du nimmst doch nie zwei.']);
  szene('7:46', 'mira runa', [
    'mira: Wer so früh kocht, kann nicht schlafen.',
    'runa: Oder hat Hunger.',
    'mira: Du guckst zur Hütte rüber wie auf eine Rechnung.',
    'runa: Ich gucke auf den Boden. Beruflich.',
    'mira: Der Boden ist da unten.']);
  szene('8:02', 'gesa tarek', [
    'gesa: Rückwand. Drei zwanzig mal zwei vierzig. Miss.',
    'tarek: Drei zwanzig.',
    'tarek: Noch mal drei zwanzig.',
    'gesa: Zweimal dasselbe. Das macht mir Angst.']);
  szene('8:01', 'yusuf bernd', [
    'yusuf: Jetzt tropft es nur. Im Februar läuft es mir ins Mehl. Da denkt keiner dran.',
    'bernd: Ich schon. Ich bin Wetterwart.',
    'yusuf: Und was denkst du?',
    'bernd: Dass der Februar kommt.']);
  szene('8:14', 'viktor klinge', [
    'klinge: Der Schlamm ist hier elf Zentimeter tief.',
    'viktor: Das weiß ich seit Montag.',
    'klinge: Heute zwölf.']);
  szene('8:32', 'mira viktor klinge', [
    'mira: 43. Die sind von meinem Ex. Der hat sie auch nie benutzt.',
    'viktor: Das kann ich unmöglich annehmen.',
    'mira: Du stehst auf einem Frosch.',
    'viktor: Danke. Ich nehme sie.',
    'klinge: Der Gegenwert beträgt 14 Euro.',
    'mira: Deine Brille kann gern barfuß gehen.']);
  szene('8:42', 'gerold gesa', [
    'gerold: Douglasie, astrein. Freundschaftspreis.',
    'gesa: Das ist der Preis vom Frühjahr.',
    'gerold: Da waren wir ja auch Freunde.',
    'gesa: Leg sie rechts hin. Und dann hilf tragen, Freund.']);
  szene('8:38', 'hanne hain', [
    'hain: Guten Morgen, Frau Lüders. Der Schlüssel zum Lindenhaus gilt weiter als verlegt.',
    'hanne: Die Tür geht ja auf. Sie geht nur nicht mehr zu.',
    'hain: Möchten Sie das im Protokoll?',
    'hanne: Untersteh dich.',
    'hain: Ich vermerke: Haus wird gelüftet.']);
  szene('9:00', 'jonte yusuf', [
    'jonte: Die Eiche ist tot. Innen alles leer, sagt die Gutachterin.',
    'yusuf: Die Gutachterin packt gerade erst ihren Koffer aus.',
    'jonte: So schlimm steht es schon.']);
  szene('9:18', 'ayla jorin viktor', [
    'ayla: Demir. Ich untersuche Bäume. Und wer sind Sie, außer misstrauisch?',
    'jorin: Brackel. Ich wohne hier.',
    'ayla: Gut. Was kann sie nicht leiden?',
    'jorin: Besuch.',
    'viktor: Ich hatte dafür eine knappe Stunde eingeplant.',
    'ayla: Für 412 Jahre. Sportlich.']);
  szene('9:08', 'tilde lotte juri', [
    'tilde: Wer füttert, der arbeitet. Meine Bienen haben Durst.',
    'lotte: Wir sind Detektive.',
    'tilde: Dann findet Wasser.',
    'juri: Im Teich ist welches.',
    'tilde: Na bitte. Der Kleine hat den Fall schon gelöst.']);
  szene('9:47', 'ayla jorin', [
    'ayla: Hier links würde ich gern ein Stück aufgraben. Wegen der Wurzeln.',
    'jorin: Da nicht.',
    'ayla: Gibt es einen Grund?',
    'jorin: Zu feucht.',
    'ayla: Da ist alles staubtrocken.',
    'jorin: Eben.']);
  szene('9:54', 'mira piet', [
    'mira: Und?',
    'piet: Nichts.',
    'mira: Gar nichts?',
    'piet: Nein, nein. Nichts. Gar nichts ist, wenn man nicht mal rausgeht.']);
  szene('10:19', 'ayla runa', [
    'ayla: Sie knoten, als hätten Sie hier schon mal was angebunden.',
    'runa: Ich war als Kind viel auf Bäumen. Auf anderen.',
    'ayla: Die Schaukel da, hängt die am dritten Ast?',
    'runa: Am zweiten. Der dritte knarrt.',
    '(runa) Mund zu, Rike.']);
  szene('10:18', 'sabine klaus', [
    'klaus: Das sieht aus wie gestern.',
    'sabine: Das ist gestern, Klaus. Nur heißer.',
    'klaus: Laut Karte geht es geradeaus.',
    'sabine: Du hältst sie auf dem Kopf.',
    'klaus: Von dort drüben aus gesehen nicht.']);
  szene('10:20', 'viktor hanne klinge', [
    'viktor: Morgen um fünf also. Brauchen Sie etwas von mir?',
    'hanne: Zwanzig trockene Stühle in einem trockenen Saal.',
    'klinge: Den Saal hätten wir im Angebot.',
    'viktor: Klinge.',
    'hanne: Lassen Sie nur. Er hat ja recht. Das ist das Unhöfliche daran.']);
  szene('11:10', 'ines bernd', [
    'ines: Die Uhr in deiner Station geht drei Minuten vor. Seit 2039.',
    'bernd: Vor.',
    'ines: Ich kann sie stellen. Dauert eine Sekunde.',
    'bernd: Dann hätte Hain ja recht.',
    'ines: Willst du es nicht richtig haben?',
    'bernd: Lass sie. Worüber sollen wir denn morgens reden, er und ich.']);
  szene('10:58', 'juri tilde lotte', [
    'juri: Da hat mich was gepiekt.',
    'tilde: Halt still. Nicht drücken. Zur Seite schieben.',
    'juri: Ist die jetzt tot?',
    'tilde: Ja.',
    'juri: Wegen mir?',
    'tilde: Wegen mir. Ich hab dich zu nah hingestellt.']);
  szene('10:56', 'ayla', [
    'ayla: Na, wen haben wir denn da. Klein, schwarz, trocken.',
    'ayla: Mäusekram. Kommt mit, ihr.']);
  szene('10:58', 'ole hain', [
    'ole: Hain, mal rein theoretisch. Was reimt sich auf Mira?',
    'hain: Lyra. Elvira. Saphira. Mit gutem Willen: Kefir, ja.',
    'ole: Nicht so laut.',
    'hain: Ich bin eine Dorfanzeige, Ole. Reimlisten sind öffentlicher Bestand.',
    'ole: Du hängst das jetzt nicht aus.']);
  szene('11:06', 'paul piet', [
    'paul: Sie schläft nur, wenn ich gehe. Ich gehe seit vier Uhr früh.',
    'piet: Setz dich. Ich sag ihr Fischgrößen auf.',
    'paul: Das hilft?',
    'piet: Bei meiner Frau immer. Rotauge, siebzehn. Rotauge, achtzehn einhalb.',
    'piet: Schleie. Zweiunddreißig. Mit Schwanz.',
    '(paul) Sie schläft. Ich bewege mich nie wieder.']);
  szene('11:10', 'gesa hanne', [
    'gesa: Ich war gestern noch mal oben. Unterm Lindenhausdach.',
    'hanne: Und.',
    'gesa: Dritter Sparren. Da kannst du den Daumen reindrücken.',
    'hanne: Wer weiß das?',
    'gesa: Mein Daumen.']);
  szene('11:18', 'gerold ayla', [
    'gerold: Ich sag es Ihnen umsonst. Hohl.',
    'ayla: Und worauf stützen Sie das?',
    'gerold: Auf die da. Vierzig Jahre Sägewerk, zwei Knöchel gebrochen.',
    'ayla: Mein Gerät hat 26.000 gekostet und sagt dasselbe.',
    'gerold: Dann nehm ich die Hälfte.']);
  szene('11:52', 'ayla runa', [
    'ayla: Hier hat jemand ein Kind gemessen. R, 87 Zentimeter. R, ein Meter zwölf.',
    'ayla: Bei 1,64 hört es auf.',
    'runa: Vielleicht war es ausgewachsen.',
    'ayla: Dann misst man trotzdem weiter. Aus Spaß.',
    '(runa) Nicht, wenn das Kind nicht mehr stillsteht.']);
  szene('12:00', 'jonte ines', [
    'ines: Was surrt denn da?',
    'jonte: Eine Wespe.',
    'ines: Mit dreihundert Umdrehungen?',
    'jonte: Eine große.'], { weit: 11 });
  szene('12:00', 'ida kiki', [
    'ida: Lebst du noch?',
    'kiki: Kommt drauf an. Was ist im Korb?',
    'ida: Wassermelone. Eine halbe. Die andere Hälfte war der Weg.',
    'kiki: Du bist der beste Mensch unter mir.']);
  szene('12:10', 'lotte juri', [
    'lotte: Neuer Fall. Die zwei Wanderer da. Jeden Tag kommen die her.',
    'juri: Weil sie sich verlaufen.',
    'lotte: Vier Tage lang? Das ist Tarnung.',
    'juri: Mein Finger ist jetzt so dick wie mein Daumen.',
    'lotte: Schreib ich auf.']);
  szene('12:05', 'jorin linde', [
    'linde: Du hast zwei Teller hingestellt.',
    'jorin: Einer ist für die Gurken.',
    'linde: Verstehe.']);
  szene('12:26', 'gerold tilde', [
    'gerold: Morgen wird es ernst, Tilde. Wie stimmst du?',
    'tilde: Mit der rechten Hand.',
    'gerold: Und wofür?',
    'tilde: Das siehst du dann an der Hand.']);
  szene('12:48', 'sabine klaus gerold', [
    'sabine: Entschuldigung, ist hier in der Gegend noch was los diese Woche?',
    'gerold: Morgen Abend. Da kracht es.',
    'sabine: Ein Feuerwerk, Klaus.',
    'gerold: So kann man das auch nennen.']);
  szene('12:54', 'viktor ayla klinge', [
    'viktor: Darf ich mal.',
    'ayla: Bitte. Es ist kalt an den Ohren.',
    'viktor: Da ist was. Da läuft was.',
    'ayla: Wasser. Dreißig Meter hoch, ohne Pumpe.',
    'klinge: Viktor, Ihr Puls ist um elf Schläge gefallen. Ist alles in Ordnung?',
    'viktor: Ja. Komisch, oder.']);
  szene('13:03', 'runa linde', [
    'linde: Du willst mich etwas fragen. Du hast das Telefon dreimal umgedreht.',
    'runa: Isst er mittags allein?',
    'linde: Das darf ich dir nicht sagen.',
    'linde: Aber ich freue mich, dass du fragst.']);
  szene('12:45', 'jorin linde', [
    'linde: Drei Schrauben. Vorher waren es zwei.',
    'jorin: Zwei ist Camping. Drei ist ein Möbel.',
    'linde: Soll ich ihr etwas ausrichten?',
    'jorin: Es war keiner da.']);
  szene('14:26', 'gerold jorin', [
    'gerold: Du sägst, als täte es dem Holz weh.',
    'jorin: Tut es auch.',
    'gerold: Ich hab elftausend Stück gepflanzt. Elftausend. Mich grüßt kein Baum.',
    'jorin: Grüßt du?']);
  szene('13:58', 'bernd hain', [
    'hain: 34,0 Grad, Herr Krause. Um 13:52 Uhr.',
    'bernd: Wer hat das gesagt?',
    'hain: Ihre Mütze.',
    'bernd: Schreib das auf. Mit Mütze.']);
  szene('13:50', 'theo ida', [
    'theo: Das war ein hohes C.',
    'ida: Das war ein Unfall.',
    'theo: Weimar?',
    'ida: Sag es nicht Wilma.',
    'theo: Ich sage Wilma seit dreißig Jahren nichts.']);
  szene('14:22', 'viktor tarek gesa', [
    'viktor: Verzeihung. Die Öffnung ist unten.',
    'tarek: Das ist ein Lichtschlitz.',
    'gesa: Tarek.',
    'tarek: Die Wand steht auf dem Kopf.',
    'viktor: Aber sehr gerade.']);
  szene('14:32', 'ayla lotte juri runa', [
    'ayla: Meine Lupe. Eben lag sie noch hier.',
    'lotte: Keiner verlässt den Wald.',
    'juri: Und wenn einer muss?',
    'lotte: Dann in Begleitung.',
    'runa: Silberner Rand? Vielleicht hat sie nur jemand weggeräumt.',
    'lotte: Das sagen sie alle.']);
  szene('15:04', 'kiki ayla', [
    'kiki: Das war die Elster. 14:10 Uhr.',
    'ayla: Elstern stehlen nicht. Das ist widerlegt, seit 2014.',
    'kiki: Ich weiß. Die da hat die Studie nicht gelesen.',
    'ayla: Haben Sie ein Foto?',
    'kiki: Ich hatte beide Hände voll Wassermelone.']);
  szene('15:12', 'bernd jorin', [
    'bernd: Und. Was macht die Frau Doktor?',
    'jorin: Klopft.',
    'bernd: Svea hat nie geklopft. Die hat sich angelehnt und gewartet.',
    'jorin: Bernd.',
    'bernd: Ich sag ja nichts. Ich sag nur, es sind 34.']);
  szene('15:06', 'wilma theo ole ida', [
    'wilma: Zu langsam. Wir sind eine Kapelle und kein Trauerzug.',
    'theo: Bei 34 Grad ist das dasselbe.',
    'wilma: Ole, wo bist du mit dem Kopf?',
    'ole: Auf der Zwei.',
    'ida: Wir sind bei der Drei.']);
  szene('15:34', 'hanne jonte', [
    'jonte: Du hast da wieder was. Im Gesicht.',
    'hanne: Was denn?',
    'jonte: Nichts. Steht dir.']);
  szene('15:36', 'sabine klaus', [
    'klaus: So. Moorbach.',
    'sabine: Klaus.',
    'klaus: Sag nichts.',
    'sabine: Der Baum winkt schon.']);
  szene('15:34', 'lotte ayla juri', [
    'lotte: Sie können meine haben. Leihweise.',
    'ayla: Die ist aus Pappe.',
    'lotte: Deshalb klaut sie auch keiner.',
    'ayla: Und was sieht man damit?',
    'juri: Dasselbe. Nur runder.']);
  szene('15:42', 'runa viktor', [
    'runa: Sie stehen seit zwanzig Minuten da.',
    'viktor: Ich prüfe die Ware.',
    'runa: Und, wie ist die Ware?',
    'viktor: Sie hat mich vorhin angesehen. Schreiben Sie das bitte nirgends auf.']);
  szene('15:52', 'wilma gesa tarek', [
    'wilma: Was ist das für ein Loch da unten?',
    'gesa: Ein Fehler.',
    'wilma: Da zieht es durch. Genau auf die Füße. Herrlich.',
    'gesa: Dann ist es eine Lüftung.',
    '(tarek) Lüftung. Das schreib ich so ins Berichtsheft.'], { takt: .9 });
  szene('16:18', 'tilde juri', [
    'tilde: Das Glas ist deins. Steht drauf.',
    'juri: Juri. Wasserträger. Und hinten?',
    'tilde: Lies.',
    'juri: Nicht für Füchse. Auch nicht ein bisschen?',
    'tilde: Ein bisschen steht da nicht.']);
  szene('16:22', 'yusuf gesa tarek', [
    'yusuf: Zitroneneis. Vor zehn Minuten war es noch welches.',
    'tarek: Kann man trinken.',
    'gesa: Mit neunzehn kann man alles trinken.']);
  szene('16:49', 'yusuf viktor', [
    'yusuf: Hier. Ist noch ein Hörnchen übrig.',
    'viktor: Was kostet das?',
    'yusuf: Nichts.'], { takt: .9 });
  szene('16:38', 'wilma ida theo', [
    'wilma: In Weimar spielt man im Stehen vor, Kind. Üb im Stehen.',
    'ida: Theo.',
    'theo: Ich war es nicht.',
    'wilma: Das Formular lag in meinem Drucker.']);
  szene('17:00', 'ayla gerold hanne bernd viktor jorin mira yusuf runa ines', [
    'ayla: Also. Innen ist sie hohl. Vom Boden bis auf vier Meter.',
    'gerold: Sag ich doch.',
    'ayla: Das macht einer alten Eiche nichts. Ein Rohr steht sogar besser als ein Stab.',
    'hanne: Wie lange hält sie?',
    'ayla: Die steht noch, wenn wir alle weg sind.',
    'bernd: Das ist bei mir keine Kunst.',
    'klinge: Kernholz dankt. Hohlraum mindert den Wert. Neues Angebot: 41.000 Euro.',
    'hanne: Gestern waren es 60.',
    'klinge: Gestern war sie noch voll.',
    'mira: Sie war gestern genauso hohl. Ihr wart es bloß auch.',
    'hanne: Unser Dach kostet 38.',
    'klinge: Das steht in Ihrem offenen Protokoll. Vielen Dank dafür.'], { weit: 9, takt: .92 });
  szene('17:04', 'lotte klaus juri sabine', [
    'lotte: Sie kommen jeden Tag her und gehen jeden Tag falsch weg.',
    'sabine: Das ist Klaus.',
    'lotte: Taschen leeren, bitte.',
    'klaus: Das geht nicht. Da ist was drin.',
    'juri: Das ist ja der Sinn davon.']);
  szene('17:36', 'klaus lotte juri', [
    'klaus: Es ist ein Geschenk. 35 Jahre, heute. Sie denkt, ich hab es vergessen.',
    'lotte: Und warum kriegt sie es nicht?',
    'klaus: Ich wollte dafür eine schöne Stelle finden. Ich finde ja nicht mal den Bus.',
    'juri: Steg. Abends um acht. Dann ist alles rosa, sogar Piet.']);
  szene('18:04', 'jonte lotte juri', [
    'jonte: Entwarnung. Die Alte ist kerngesund. Sie ist nur leer.',
    'juri: Wie meine Brotdose.']);
  szene('18:10', 'ayla runa', [
    'ayla: Danke fürs Seil. Und falls Sie dieses R mal treffen.',
    'runa: Unwahrscheinlich.',
    'ayla: Über der letzten Kerbe ist noch Platz.']);
  szene('18:16', 'bernd hanne', [
    'bernd: Hanne. Du hast ein Fischernetz auf der Backe.',
    'hanne: Schon wieder? Seit wann?',
    'bernd: Seit halb vier. Alle haben es gesehen.',
    'hanne: Und keiner sagt was.',
    'bernd: Morgen sagen alle was. Genieß es.']);
  szene('18:30', 'viktor klinge', [
    'viktor: 41.000. Das hätte ich gern vorher gewusst.',
    'klinge: Sie hätten gezögert. Etwa 0,8 Sekunden.',
    'viktor: Und wenn ich sie einfach mag?',
    'klinge: Dann mögen Sie sie jetzt günstiger.']);
  szene('18:40', 'ayla jonte', [
    'ayla: Das hier muss heute noch nach Halle ins Labor.',
    'jonte: Was ist das?',
    'ayla: Wahrscheinlich nichts.',
    'jonte: Ich sag es keinem.',
    'ayla: Doch, erzähl es ruhig. Sag allen, es ist Mäusekram.']);
  szene('18:34', 'mira ole', [
    'mira: Wer ist eigentlich Elvira?',
    'ole: Niemand. Ein Reim.',
    'mira: Auf was?',
    'ole: Auf Kefir.',
    'mira: Dann grüß sie schön.',
    '(ole) Kefir. Ich hab Kefir gesagt.']);
  szene('19:14', 'viktor mira', [
    'viktor: Ihre Stiefel. Ich bringe sie morgen gewaschen zurück.',
    'mira: Morgen ist auch noch Boden da.',
    'viktor: Sie stimmen gegen mich, nehme ich an.',
    'mira: Gegen den Tisch. An dir ist noch was zu machen.']);
  szene('19:14', 'jorin runa', [
    'jorin: Gurken. Zu viele.',
    'runa: Fünf Stück sind zu viele?',
    'jorin: Für einen.',
    'runa: Mein Hocker wackelt übrigens nicht mehr.',
    'jorin: Kommt vor.',
    'runa: Und da lag ein Sesamring drauf.',
    'jorin: Kommt auch vor.']);
  szene('19:44', 'ida theo ines bernd', [
    'ida: Wie stimmt ihr morgen?',
    'theo: Dafür.',
    'ida: Theo.',
    'theo: Im Probenraum zieht mein Bass Wasser. Der war auch mal ein Baum.',
    'ines: Ich dagegen.',
    'bernd: Ich auch. Sind noch Kartoffeln da?']);
  szene('20:12', 'klaus sabine', [
    'klaus: So. Hier. Fünfunddreißig Jahre.',
    'sabine: Du hast es gewusst. Den ganzen Tag. Ein Kompass.',
    'klaus: Ein echter. Der zeigt immer nach Norden.',
    'sabine: Er zeigt auf dich.',
    'klaus: Das ist die Gürtelschnalle.',
    'sabine: Nein, lass. Das stimmt schon so.']);
  szene('22:59', 'jorin', [
    'jorin: Hohl, sagt sie. Aber sie steht.',
    'jorin: Das hättest du mir auch ohne Stethoskop gesagt.', '...',
    '(jorin) Morgen wollen sie einen Grund. Ich hab nur dich.']);
  szene('23:14', 'runa linde', ['linde: Jeden Abend, Runa. Auch bei Schnee.']);

  /* ================= Neue Zeiten: Sprechstunde, Atelier, Spiele ================= */
  szene('9:32', 'malou quast', [
    'quast: Es fehlen noch neun Bilder für Leipzig.',
    'malou: Heute nicht. Heute male ich.',
    'quast: Und was mache ich?',
    'malou: Danebenstehen. Das hab ich seit März auch gelernt.',
    'quast: Ist es schwer?']);
  szene('9:50', 'nele flo', [
    'flo: Vier Grad. Ich lege es in meine Schublade.',
    'nele: Da liegt doch schon die Gehhose.',
    'flo: Die friert nicht.',
    'nele: Rosa hat schon zweimal Nein gesagt.',
    'flo: Ich frage sie noch mal.']);
  szene('10:14', 'bernd hain', [
    'bernd: So. Haus an den Bach. Jetzt du.',
    'hain: Ich setze eine Birke auf den Hang.',
    'bernd: Da steht sie dir doch selber im Weg.',
    'hain: Das sehe ich jetzt auch.',
    'bernd: Gewonnen. Mit einem Haus.']);
  szene('10:46', 'mira malou', [
    'mira: Der Baum sieht aus wie Gerold.',
    'malou: Welche Stelle?',
    'mira: Unten. Der Bauch.',
    'malou: Dann bleibt der so.']);
  szene('10:52', 'klaus sabine nele flo', [
    'flo: Da ist ein Fleck unter dem Schulterblatt. Darf Sabine zuhören?',
    'klaus: Die weiß ja sonst auch alles.',
    'nele: Er ist klein, und wir sind früh dran. Montag, in Moorbach. In zehn Minuten weg.',
    'klaus: Zehn Minuten. So lange brauch ich für den Rucksack.', '..',
    'sabine: Schreiben Sie uns den Weg auf?',
    'nele: Ich zeichne ihn euch in die Karte.',
    '(sabine) Seine Hand ist ganz kalt.']);
  szene('11:26', 'quast malou', [
    'quast: Der Stamm ist zu breit.',
    'malou: Ich weiß.',
    'quast: Und die Krone kippt nach links.',
    'malou: Ich weiß, Quast.', '.',
    'quast: Ich hätte einen kleineren Pinsel.',
    'malou: Hol mir mal Wasser.']);
  szene('12:00', 'rosa nele flo', [
    'nele: Du bist eben ohne Rollator bis hierher gekommen.',
    'rosa: Die Hose ist bis hierher gekommen. Ich war nur dabei.',
    'flo: Soll ich sie sanfter stellen?',
    'rosa: Nein, Kindchen. Zieh sie mir aus.',
    'rosa: Ich bin alt, nicht kaputt.', '.',
    'nele: Leg sie in die Schublade, Flo.'], { starr: 1 });
  szene('12:52', 'ida tarek lotte juri', [
    'juri: Da schwimmt was. Mit ganz vielen Fäden.',
    'ida: Eine Qualle. Nicht anfassen, sonst geht sie aus.',
    'tarek: Da hinten. Beim Tisch. Da ist er.',
    'lotte: Wer?',
    'ida: Der Wal. Lauf.', '..',
    'tarek: Weg.',
    'juri: Vielleicht war er müde.'], { weit: 8 });
  szene('13:16', 'theo mira', [
    'theo: Da. Ganz tief. Fast ein D.',
    'mira: Das ist Durst.',
    'theo: Dann Durst in D.', '..',
    'mira: Jetzt kommt was von der Eiche. Es geht zur Buche rüber.',
    'theo: Und zurück?',
    'mira: Zurück kommt nichts. Schon die ganze Woche.']);
  // Das Herz des Tages: Jorin auf der Liege, erst mit Worten, dann ohne
  szene('13:24', 'jorin nele flo linde', [
    'nele: Du bist der Letzte auf der Liste.',
    'jorin: Ich steh auf keiner Liste.',
    'linde: Seit gestern schon.',
    'flo: Darf ich messen?', '.',
    'jorin: Mach.', '..',
    'flo: Herz gut. Lunge gut. Schlaf vier Stunden.',
    'nele: Seit wann?', '..',
    'linde: Das darf er selbst erzählen.']);
  szene('13:57', 'jorin nele', [
    '...',
    'jorin: Musst du nicht einpacken?',
    'nele: Gleich.', '.....',
    'jorin: Um die Zeit säg ich sonst.', '...'], { starr: 1 });
  szene('14:18', 'flo nele', [
    'flo: Ich habe alles gemessen. Da ist nichts.',
    'nele: Einsam steht da nicht drauf.', '.',
    'nele: Ist aber was.']);
  szene('14:06', 'malou ida', [
    'malou: Spiel das noch mal falsch.',
    'ida: Warum falsch?',
    'malou: Ich war gerade so schön drin.']);
  szene('14:46', 'flo viktor klinge nele', [
    'flo: Guten Tag. Darf ich heute messen?',
    'klinge: Nicht nötig. Alle Werte liegen mir vor.',
    'flo: Ich habe Herrn Salm gefragt.',
    'viktor: Na gut. Einmal.', '..',
    'nele: Sind Sie morgen noch da?']);
  szene('15:16', 'tarek paul', [
    'tarek: Nicht bewegen. Er ist genau hinter dir.',
    'paul: Wer?',
    'tarek: Der Wal.', '..',
    'tarek: Jetzt ist er weg. Wie hast du das gemacht?',
    'paul: Was denn? Sie schläft.']);
  szene('15:32', 'flo malou nele', [
    'flo: Ihr Puls ist 104.',
    'malou: Das ist der Ast da. Der macht mich fertig.',
    'flo: Möchten Sie eine Pause?',
    'malou: Bloß nicht. Den hatte ich seit März nicht mehr.',
    'flo: Den Ast?',
    'malou: Den Puls.']);
  szene('16:30', 'klaus sabine', [
    'klaus: Fünf Striche. Sogar hier hinten.',
    'sabine: Vielleicht gibt es kein zwölftes mehr.',
    'klaus: Weißt du noch, das erste? Der Keller in Zwickau.',
    'sabine: Zwei Stunden, und keiner wusste, wo wir sind.', '..',
    'klaus: Schön war das.'], { takt: .92 });
  szene('16:57', 'jonte tarek', [
    'jonte: Rumpel fährt schon wieder rückwärts.',
    'tarek: Das ist sein Vorwärts.',
    'jonte: Und wo ist dann bei dem hinten?',
    'tarek: Da bin ich noch dran.'], { takt: .9 });
  szene('17:28', 'quast malou', [
    'quast: Ist es fertig?',
    'malou: Nein.',
    'quast: Du hast den Pinsel ausgewaschen.',
    'malou: Weil mir der Arm wehtut.', '..',
    'quast: Du summst.',
    'malou: Tu ich nicht.']);

  /* ================= Gedanken ================= */
  denk('7:04', 'jorin', ['Heute kommt eine und hört sie ab. Wie beim Arzt.']);
  denk('8:58', 'jorin', ['Vier Hemden, alle gleich. Svea hat das immer meinen Wintervorrat genannt.']);
  denk('10:50', 'jorin', ['Fünf Gurken. Eine lass ich noch hängen, bis Samstag.']);
  denk('16:04', 'jorin', ['Drüben klopft es noch. Drei Schläge, dann horcht sie wieder.']);
  denk('20:28', 'jorin', ['Sie hat gelacht über die Gurken. Leise, aber gelacht.']);
  denk('21:54', 'jorin', ['Liebe Runa. Heute hat eine Frau die Alte abgehorcht und dann lange nichts gesagt.', 'Hier zeltet eine, die isst Gurken wie du. Ohne Salz, gleich aus der Hand.', 'Sonst nichts Neues.']);
  denk('7:12', 'runa', ['Der Hocker wackelt bei jedem Löffel. Heute Abend schieb ich einen Stein drunter.']);
  denk('8:46', 'runa', ['Schwarz wie Kaffee, dieser Boden. 412 Herbste, alle übereinander.']);
  denk('11:00', 'runa', ['Der zweite Ast. Das hätte ich nicht wissen dürfen.']);
  denk('13:58', 'runa', ['Er wackelt nicht. Wieso wackelt der nicht.', 'Drei Schrauben und ein Sesamring. Er kann keine Entschuldigung. Aber er kann Hocker.']);
  denk('20:10', 'runa', ['Seine Gurken schmecken nach Regentonne. Genau wie früher.']);
  denk('21:16', 'runa', ['Hallo Papa. Nein. Lieber Jorin. Nein. Sehr geehrter Herr. Oh Gott.']);
  denk('22:56', 'runa', ['Da geht ein Licht.']);
  denk('11:24', 'viktor', ['Die Buche klingt müde. Darf man das sagen? Ich sage das jetzt so.', 'Nach der hat noch nie einer gefragt.']);
  denk('12:12', 'viktor', ['Die Stiefel sind zu groß und haben ein Loch. Man merkt, wo man hintritt.']);
  denk('13:34', 'viktor', ['Zwanzig Minuten. Ich habe zwanzig Minuten lang einem Baum zugehört.', 'Mein Vater hat das mit Brettern gemacht. Wir haben ihn ausgelacht.']);
  denk('19:42', 'viktor', ['Noch was zu machen. Das hat lange keiner über mich gesagt.']);
  denk('9:02', 'ayla', ['Meine Güte, bist du eine Schöne.']);
  denk('12:28', 'ayla', ['Andere essen mit Blick aufs Meer.']);
  denk('13:36', 'ayla', ['Mäuse machen das spitz. Das hier ist stumpf, vorne wie hinten.', 'Viel zu ordentlich für eine Maus.']);
  denk('16:38', 'ayla', ['Kein Wort über die Krümel im Bericht. Warum eigentlich nicht.']);
  denk('9:40', 'hanne', ['Punkt eins: Begrüßung. Punkt zwei. Da steht noch nichts.']);
  denk('12:10', 'hanne', ['Fünf Minuten. Nur die Augen.']);
  denk('14:46', 'hanne', ['Viertel vor drei. Das waren sehr lange fünf Minuten.', 'Wem gehört diese Decke?']);
  denk('19:26', 'hanne', ['So lange hab ich seit Ostern nicht am Stück geschlafen.']);
  denk('9:06', 'bernd', ['Sonnig. Steht da, von gestern für heute. Das kann jeder.']);
  denk('11:54', 'bernd', ['Ich schlafe nicht. Ich messe mit geschlossenen Augen.']);
  denk('13:38', 'bernd', ['33,9. Komm. Komm schon. Ein Zehntel, für einen alten Mann.']);
  denk('19:16', 'bernd', ['Die Rike schaut zur Hütte hinüber. Schon den ganzen Abend.']);
  denk('7:38', 'tilde', ['Guten Morgen, meine Damen. Ihr fächelt ja wie in der Oper.']);
  denk('8:36', 'tilde', ['Zwölf Gläser, keins fehlt. Eins stell ich trotzdem nach hinten, für die Füchse.']);
  denk('11:46', 'tilde', ['Er hat nicht geweint. Er hat gefragt, ob sie tot ist.']);
  denk('14:00', 'tilde', ['Sechs Kiesel, damit mir keine ertrinkt. Morgen leg ich noch ein paar dazu.']);
  denk('17:22', 'tilde', ['Eichen gehen mich nichts an. Da ist für Bienen nichts zu holen.', 'Schatten wirft sie trotzdem. Genau bis hierher.']);
  denk('6:56', 'kiki', ['Buntspecht, Kleiber, Zaunkönig. Und Frau G. auf dem First. Sie schaut auf Knöpfe.']);
  denk('9:44', 'kiki', ['Montag Ohrstück. Dienstag Bohrspitze. Mittwoch Schlüssel. Ich warte.']);
  denk('10:50', 'kiki', ['Unter dem Dach steht die Luft. Sogar der Specht hat aufgehört.']);
  denk('14:10', 'kiki', ['Da. 14:10. Vom Boden, im Vorbeiflug, ohne Landung. Das war schön.']);
  denk('15:58', 'kiki', ['Morgen häng ich mir die Kamera um. Gleich früh, noch vor dem Kaffee.']);
  denk('17:34', 'kiki', ['Zwölf Arten, ein Einbruch, null Rückfragen.']);
  denk('15:34', 'piet', ['Rechts war doch besser. Man hört es bis hierher, wie gut es rechts war.']);
  denk('17:10', 'piet', ['Alle stehen um den Baum. Der Teich liegt da, als ginge ihn das nichts an.']);
  denk('15:28', 'mira', ['Er spielt immer dieselbe Stelle. Als käme da noch was.']);
  denk('15:20', 'tilde', ['Zwei Liter sind schon wieder weg. Der Kleine kann morgen gleich noch mal laufen.']);
  denk('8:44', 'kiki', ['Der Anzug steht im Schlamm. Der Reiher schaut zu. Beide auf einem Bein.']);
  denk('12:16', 'gesa', ['Der Junge liest beim Essen Fachkunde. Ich lass ihn in Ruhe.']);
  denk('6:44', 'piet', ['Noch nichts. Ist ja auch erst Viertel vor sieben.']);
  denk('8:26', 'piet', ['Keine Welle. Der Schwimmer steht wie angeschraubt.']);
  denk('12:20', 'piet', ['Der Junge atmet nicht mal. Emma schon. Barsch, neunzehn. Hecht. Wart ab.']);
  denk('14:24', 'piet', ['Links beißen sie heute besser. Hab ich von rechts aus gehört.']);
  denk('18:40', 'piet', ['Zuerst wird es drüben am Schilf dunkel. Dann hier.']);
  denk('20:20', 'piet', ['Fang: nichts. Ein Kind zum Schlafen gebracht. Das schreib ich unter Beifang.']);
  denk('10:14', 'ole', ['Ohne Reim, hab ich gestern gesagt. Und heute Nacht um drei: doch mit.']);
  denk('12:04', 'ole', ['Er hat es ausgehängt. Er hat es wirklich ausgehängt.']);
  denk('13:44', 'ole', ['Gut. Ohne Reim. Nur die vier Takte, bis sie sitzen.']);
  denk('17:20', 'ole', ['Wo der Name hingehört, sing ich Lalala. Vielleicht merkt es ja keiner.']);
  denk('20:40', 'ole', ['Grüß sie schön. Sie hat dabei gelächelt. Oder war das der Rauch.']);
  denk('9:54', 'jonte', ['Sechs Speichen, ein Nabendynamo, eine Keksdose. Das wird was. Oder es fliegt.']);
  denk('13:46', 'jonte', ['Lyra, Elvira, Saphira. Das Dorf kriegt drei neue Leute. Muss ich weitersagen.']);
  denk('14:28', 'jonte', ['Fast hätte Ines es gesehen. Ich leg noch eine Plane drüber.']);
  denk('11:44', 'mira', ['Reimliste. Oben steht nur ein M. Wer bitte ist Elvira.']);
  denk('10:36', 'mira', ['Das Wasser steht eine Handbreit tiefer als am Montag.']);
  denk('12:52', 'mira', ['Sogar im Schlaf hält sie das Klemmbrett fest.']);
  denk('20:56', 'mira', ['Kefir. Wegen mir soll er Kefir sagen.']);
  denk('10:00', 'lotte', ['Ein Detektiv, der Wasser holt, heißt verdeckter Ermittler.']);
  denk('13:48', 'lotte', ['Drei kleine Füchse und die Mutter. Wir sitzen ganz still.']);
  denk('18:36', 'lotte', ['Akte Wanderer: unschuldig. Akte Lupe: offen. Täter: sehr schnell.']);
  denk('11:46', 'juri', ['Der Finger tut weh. Das andere tut auch weh, das mit der Biene.']);
  denk('13:48', 'juri', ['Der kleine Fuchs hat an dem Stich geleckt. Seine Zunge ist ganz rau.']);
  denk('15:14', 'juri', ['Da oben sitzt ein Vogel und schaut genau hierher.']);
  denk('18:40', 'juri', ['Ich hab einen Stich und ein ganzes Glas Honig. Das zeig ich morgen allen in der Schule.']);
  denk('9:50', 'gesa', ['Er pfeift beim Sägen. Am Montag hat er noch nicht gepfiffen.']);
  denk('13:40', 'gesa', ['Steht. Irgendwas ist komisch, aber sie steht.']);
  denk('15:06', 'gesa', ['Ich hab mit neunzehn eine Treppe gebaut, die an der Wand endete. Sag ich ihm nie.']);
  denk('10:10', 'tarek', ['Zweimal gemessen, einmal gesägt. Passt genau. Unheimlich.']);
  denk('12:16', 'tarek', ['Kapitel sechs: Einbaulage. Das überspringe ich, das ist ja klar.']);
  denk('14:47', 'tarek', ['Ich hab extra zweimal gemessen. Bloß nicht, wo oben ist.']);
  denk('14:44', 'wilma', ['Heinz hätte gesagt: Zieh die Jacke aus. Ich zieh sie nicht aus, Heinz.']);
  denk('17:02', 'wilma', ['Weimar. Da wollte Heinz immer mal mit mir hin.']);
  denk('14:48', 'theo', ['Die G-Saite gibt nach bei der Hitze. Alle halbe Stunde ein bisschen.']);
  denk('17:44', 'theo', ['Hier unten riecht er wieder nach Holz. Im Keller riecht er nach Keller.']);
  denk('13:34', 'ida', ['Weimar, 22. August. Noch fünfzehn Tage.']);
  denk('17:40', 'ida', ['Kiki schreibt: null Rückfragen. Ich schreib ihr, dass ich morgen wiederkomme.']);
  denk('11:54', 'sabine', ['Es ist schön hier. Es war auch gestern schön hier. Ich sag nur nichts mehr.']);
  denk('17:56', 'sabine', ['Er weiß es nicht mehr. 35 Jahre. Macht nichts. Macht wirklich fast nichts.']);
  denk('11:54', 'klaus', ['Sie hat nichts gesagt. Sie denkt, ich hab es vergessen. Gut. Schlimm, aber gut.']);
  denk('16:16', 'klaus', ['Vier Tage laufe ich mit dieser Schachtel herum. Und alles führt hierher.']);
  denk('9:46', 'gerold', ['Der Riese da drüben. Vier Festmeter, allein der untere Ast. Schön wär das.']);
  denk('15:04', 'gerold', ['Grüßt du. So ein Quatsch. Grüßt du.']);
  szene('15:58', 'gerold', ['gerold: Tag.', '(gerold) Hat keiner gesehen.']);
  denk('10:06', 'ines', ['Ein Bleistiftstummel im Windmesser. Seit Jahren. Der Mann ist eine Störquelle.']);
  denk('12:42', 'ines', ['Trockenes Lager, billiges Fett, gute Hände. Da baut einer was Ordentliches.']);
  denk('15:24', 'ines', ['400 Liter zieht sie am Tag hoch. Bei der Hitze vielleicht mehr. Ich schreib mir das mal auf.']);
  denk('12:40', 'paul', ['Mein linkes Bein ist weg. Egal. Sie schläft.']);
  denk('13:46', 'paul', ['Ich weiß immer noch nicht, wie ich morgen stimme. Sie hat die Faust um meinen Daumen.']);
  denk('15:06', 'paul', ['Rotauge, siebzehn. Rotauge, achtzehn einhalb. Es wirkt auch bei mir.']);
  denk('9:16', 'yusuf', ['Morgen muss ich die Hand heben. Vor Jorin. Zwei Sesamringe hat er genommen.']);
  denk('16:12', 'yusuf', ['Elif hat gesagt: Papa, lauf. Eis versteht keinen Spaß.']);

  // Neue Zeiten
  denk('8:20', 'quast', ['Grün aus Blau, Gelb und einem Tropfen Rot. Sie nimmt immer zu viel Rot.']);
  denk('9:21', 'malou', ['Weiß. Früher hat mir das keine Angst gemacht.']);
  denk('12:42', 'malou', ['Ich hab drei Stunden nicht auf die Uhr geschaut. Oder vier.']);
  denk('14:36', 'malou', ['Das Grün stimmt nicht. Es ist aber das von heute.']);
  denk('16:40', 'malou', ['Mein Rücken. Meine Knie. Und jetzt kommt auch noch das gute Licht.']);
  denk('10:34', 'quast', ['Sie malt den dritten Ast zweimal. Sie weiß es. Sie macht weiter.']);
  denk('15:02', 'quast', ['Ich habe nichts zu tun. Meine Hand malt trotzdem mit.']);
  denk('19:16', 'quast', ['Ich habe ihr Bild im Kopf nachgemalt. Neunmal. Es wird jedes Mal gerade.']);
  denk('23:04', 'quast', ['Drüben steht jemand mit einem Licht. Und dort steht jemand ohne.']);
  denk('10:36', 'nele', ['Zwölf Namen, und die Hälfte kommt nur zum Reden. Das ist völlig in Ordnung.']);
  denk('12:50', 'nele', ['Der Kernholzmann ist heute zweimal stehen geblieben und hat sich den Arm gerieben.']);
  denk('10:28', 'flo', ['Herr Krause schläft nicht. Herr Krause gewinnt. Puls 88.']);
  denk('12:56', 'flo', ['Vier Leute rennen auf der Wiese. Ich sehe nicht, wovor. Die Werte sind sehr gut.']);
  denk('11:00', 'rosa', ['Der Mann macht Witze, und sie hält ihm die Hand. Ich schau mal lieber zu den Bäumen.']);
  denk('12:52', 'rosa', ['Sie greifen in die Luft und lachen. Früher haben wir das mit Heuschrecken gemacht.']);
  denk('10:36', 'bernd', ['Schon wieder mit einem Haus. Jeden Tag mit einem Haus.']);
  denk('10:18', 'jonte', ['Ein Paket für Nele. Das hätte ich auch gekonnt. Ich hätte sogar gefragt, wie es ihr geht.']);
  denk('13:32', 'tarek', ['Im Nebelland ist oben überall. Und jetzt halt ich eine Wand.']);
  denk('15:54', 'nele', ['Sie merkt gar nicht, dass wir noch da sind.']);
  denk('16:00', 'juri', ['Einer hat Tag gesagt. Hier ist aber nur die Eiche. Und ich.']);
  denk('12:22', 'sabine', ['Zehn Minuten. Ich hab nur die zehn Minuten behalten.']);
  denk('8:18', 'kiki', ['Das Gerät übersetzt den Kleiber mit „Hier“. Den Zaunkönig auch. Frau G. sagt „Meins.“']);
  denk('14:07', 'theo', ['Der Kasten steht gut da. Heute Nacht lass ich ihn an.']);
  denk('16:50', 'knirps', ['Vor. Vor. Zurück. Der andere lehnt sich an.']);
  denk('15:06', 'flo', ['Ein Wert ist mir nicht recht. Nele hat gesagt: morgen, und im Sitzen.']);

  /* ================= Fall und Augenblicke ================= */
  Buch.fall(D, {
    titel: 'Das Gutachten', frage: 'Ist die Alte krank?',
    spuren: [
      ['9:47', 'Neben der Eiche gibt es eine Stelle, an der Jorin niemanden graben lässt.', 'eiche.grab'],
      ['10:56', 'Ayla sammelt kleine schwarze Krümel vom Stammfuß. Mäusekram, sagt sie.', 'ayla'],
      ['11:52', 'Alte Kerben in der Rinde: R, bis 1,64 Meter. Dann hört es auf.', 'eiche.rechts'],
      ['13:36', 'Durch die Lupe sehen die Krümel anders aus. Zu stumpf für eine Maus.', 'ayla'],
      ['14:10', 'Die Lupe ist weg. Auf dem Hochsitz schreibt jemand die Uhrzeit auf.', 'kiki'],
      ['18:40', 'Jonte trägt ein winziges Päckchen aus dem Wald.', 'jonte'],
      ['23:00', 'Ein Licht unter der Eiche, wie jeden Abend. Heute sieht jemand zu.', 'runa'],
    ],
    loesung: ['17:18', 'Innen hohl, aber gesund: „Die steht noch, wenn wir alle weg sind.“', 'ayla'],
  });
  Buch.marke(D, '8:14', 'Gute Schuhe, schlechter Boden', 'viktor');
  Buch.marke(D, '9:58', 'Malou nimmt selbst den Pinsel', 'malou');
  Buch.marke(D, '10:52', 'In zehn Minuten weg', 'klaus');
  Buch.marke(D, '10:58', 'Ein Stich am Bienenstock', 'juri');
  Buch.marke(D, '12:54', 'Viktor hört der Eiche zu', 'viktor');
  Buch.marke(D, '13:57', 'Nele setzt sich daneben', 'nele');
  Buch.marke(D, '14:10', 'Etwas Rundes verschwindet', 'glitz');
  Buch.marke(D, '15:58', 'Gerold grüßt', 'gerold');
  Buch.marke(D, '17:00', 'Das Gutachten', 'ayla');
  Buch.marke(D, '17:28', 'Ein schiefes Bild', 'malou');
  Buch.marke(D, '20:12', 'Fünfunddreißig Jahre', 'klaus');
  Buch.marke(D, '23:00', 'Die Laterne', 'jorin');
})();
