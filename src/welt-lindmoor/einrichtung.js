// Einrichtung der Häuser von Lindmoor (neu). Koordinaten relativ zum Haus (wie im Grundriss in haeuser.js).
// Drehung r: Stühle und Sessel schauen bei r = 0 nach +y, r = 1 nach −x, r = 2 nach −y, r = 3 nach +x.
// Schreibtische: r = 0 Bildschirme hinten (−y), man sitzt auf der +y-Seite; r = 1 an der Ostwand (man sitzt
// westlich davon); r = 2 an der Südwand; r = 3 an der Westwand. Betten sind 1 × 2 (Kopf bei −y), mit r = 1 liegen sie quer.
// Bäder: gedruckte Nasszellen (1 Kachel), Tür bei r = 0 nach +y, r = 1 nach −x, r = 2 nach −y, r = 3 nach +x.
// Nicht zustellen: die Kachel hinter jeder Tür (tools/raeume.mjs prüft das).

import { im } from './haeuser.js';

const E = [];
const M = (haus, item, x, y, extra = {}) => E.push({ item, pos: im(haus, x, y), innen: true, ...extra });

// ------------------------------------------------ Gut Brack
M('gutbrack', 'bett', 1, 1, { id: 'bett-gerold', zustand: 'belegt', name: 'Gerolds Bett', beschreibung: 'Ein Doppelbett, auf dem seit 2035 nur eine Seite benutzt wird. Auf Helenes Nachttisch liegt noch ihre Lesebrille.' });
M('gutbrack', 'nachttisch', 2, 1, { name: 'Nachttisch', beschreibung: 'Darin, ganz hinten, ein Umschlag von der Uniklinik Jena. Ungeöffnet, weil er weiß, was drinsteht.' });
M('gutbrack', 'buecherregal', 3, 1, { variante: 0, name: 'Gerolds Bücher', beschreibung: 'Forstwirtschaft, Genossenschaftsrecht, drei Bände Thomas Mann und ein Buch mit dem Titel „Wie man mit einer KI verhandelt“, voller Anstreichungen.' });
M('gutbrack', 'schrank', 4, 1);
M('gutbrack', 'sessel', 4, 3, { r: 1, name: 'Helenes Sessel', beschreibung: 'Niemand sitzt darin. Wanda hat einmal, mit sechzehn. Gerold hat eine Woche nicht mit ihr gesprochen.' });
M('gutbrack', 'waschtisch', 6, 1);
M('gutbrack', 'nasszelle', 7, 1, { id: 'bad-gutbrack', zustand: 'frei' });
M('gutbrack', 'wanne', 7, 3);
M('gutbrack', 'bett', 12, 1, { id: 'bett-wanda', zustand: 'belegt', name: 'Wandas Bett', beschreibung: 'Darunter ein Karton mit Briefen. Echte, auf Papier, mit Bleistift. Alle von J.' });
M('gutbrack', 'schreibtisch', 9, 1, { id: 'pult-wanda', variante: 1, zustand: 'aus', name: 'Wandas Schreibtisch', beschreibung: 'Lernstoff für die Forstwirtausbildung, eine Baumartenkarte und ein Foto von Jorin mit Bruno, ausgeschnitten aus dem Lindmoor-Funk.' });
M('gutbrack', 'buerostuhl', 9, 2, { r: 2 });
M('gutbrack', 'garderobe', 12, 3, { name: 'Wandas Garderobe', beschreibung: 'Schnittschutzhose, Helm, Sicherheitsschuhe. Und ein Schal in den Farben des Lastenrad-Teams Moorbach, das Jonte fährt.' });
M('gutbrack', 'kueche', 3, 5, { name: 'Küche auf Gut Brack', beschreibung: 'Eine Küche für zwölf, in der zwei Leute kochen. Meistens kocht Wanda. Gerold isst mittags im Gasthaus, damit man ihn sieht.' });
M('gutbrack', 'kuehlschrank', 1, 5);
M('gutbrack', 'esstisch', 3, 6, { r: 0 });
M('gutbrack', 'stuhl', 2, 6, { r: 3 }); M('gutbrack', 'stuhl', 5, 6, { r: 1 }); M('gutbrack', 'stuhl', 4, 7, { r: 2 });
M('gutbrack', 'ofen', 1, 7, { id: 'ofen-gutbrack', name: 'Kachelofen', beschreibung: 'Grüne Kacheln von 1910. Im August aus, aber Gerold legt trotzdem jeden Abend ein Scheit bereit.' });
M('gutbrack', 'sessel', 5, 7, { r: 2 });
M('gutbrack', 'aktenschrank', 8, 5, { name: 'Aktenschrank der Genossenschaft', beschreibung: 'Verträge, Pachten, Grundbuchauszüge. Die unterste Schublade ist leer, seit April. Wer sie aufzieht, riecht frisches Holz.' });
M('gutbrack', 'buecherregal', 9, 5, { variante: 2, name: 'Regal mit Ordnern', beschreibung: '„Fuhren 2042“: zwölf Ordner. Die Ordner Mai bis Juli sind dünner als die anderen.' });
M('gutbrack', 'schreibtisch', 11, 5, { id: 'pult-gerold', variante: 2, zustand: 'aus', name: 'Gerolds Schreibtisch', beschreibung: 'Eiche, schwer, mit grüner Leselampe. Hier unterschreibt Gerold, auf Papier. Der Bildschirm steht seitlich, als wolle er nicht hinsehen.' });
M('gutbrack', 'buerostuhl', 11, 6, { r: 2, name: 'Gerolds Stuhl' });
M('gutbrack', 'tisch', 12, 7, { name: 'Besuchertisch', beschreibung: 'Hier sitzen, wer etwas von der Genossenschaft will. Der Stuhl davor ist niedriger als Gerolds.' });
M('gutbrack', 'stuhl', 11, 7, { r: 3 });

// ------------------------------------------------ Kapelle
M('kapelle', 'altar', 2, 1, { id: 'altar' });
M('kapelle', 'kirchenbank', 1, 3, { r: 2 }); M('kapelle', 'kirchenbank', 3, 3, { r: 2 }); M('kapelle', 'kirchenbank', 3, 4, { r: 2 });

// ------------------------------------------------ Haus Hollmann
M('hollmann', 'bett', 1, 1, { id: 'bett-gitte', zustand: 'belegt', name: 'Gittes Bett', beschreibung: 'Ordentlich gemacht, mit Krankenhausecken. Gitte war 31 Jahre bei der Kripo Jena. Manche Dinge legt man nicht ab.' });
M('hollmann', 'nachttisch', 2, 1);
M('hollmann', 'schrank', 3, 1);
M('hollmann', 'nasszelle', 1, 3, { id: 'bad-hollmann', r: 3, zustand: 'frei' });
M('hollmann', 'schreibtisch', 6, 1, { id: 'pult-gitte', r: 1, variante: 2, zustand: 'aus', name: 'Gittes Schreibtisch am Fenster', beschreibung: 'Von hier sieht man die Dorfstraße bis zur Tankstelle. Auf dem Tisch ein Notizbuch mit Uhrzeiten: „23:41 Kiepe, beladen, Richtung Süden. Hain meldet Sturm. Kein Wind.“' });
M('hollmann', 'buerostuhl', 5, 1, { r: 3 });
M('hollmann', 'aktenschrank', 6, 3, { name: 'Gittes Ordner', beschreibung: 'Datenschutz-Beschwerden aus dem Dorf, 2041: sieben. 2042 bis jetzt: eine, von ihr selbst, gegen Unbekannt.' });
M('hollmann', 'kuehlschrank', 1, 5);
M('hollmann', 'ofen', 1, 6, { name: 'Herd', beschreibung: 'Ein alter Gasherd, auf Strom umgebaut. Gitte kocht jeden Tag dasselbe: Kartoffeln, Quark, Leinöl. „Ermittlerfrühstück“, sagt sie, auch abends.' });
M('hollmann', 'tisch', 4, 6); M('hollmann', 'stuhl', 4, 5, { r: 0 });
M('hollmann', 'buecherregal', 6, 5, { r: 1, variante: 1, name: 'Krimis', beschreibung: 'Zweihundert Kriminalromane. Gitte sagt, sie liest sie, um die Fehler zu finden.' });
M('hollmann', 'sessel', 6, 6, { r: 1 });

// ------------------------------------------------ Backstube
M('backstube', 'backofen', 1, 1, { id: 'backofen', zustand: 'an' });
M('backstube', 'kuehlschrank', 3, 1, { name: 'Gärschrank', beschreibung: 'Hier geht der Teig über Nacht. Krume prüft ihn jede Stunde, Tilde nur einmal, mit dem Finger.' });
M('backstube', 'teigtisch', 4, 1);
M('backstube', 'mehlsaecke', 6, 1); M('backstube', 'mehlsaecke', 7, 1);
M('backstube', 'brotregal', 1, 3, { r: 3 });
M('backstube', 'ladepad', 6, 3, { name: 'Krumes Ladeplatz' });
M('backstube', 'ladentheke', 3, 6, { r: 0 });
M('backstube', 'brotregal', 1, 5, { r: 3 }); M('backstube', 'brotregal', 1, 6, { r: 3 });
M('backstube', 'bett', 6, 5, { id: 'bett-tilde', zustand: 'leer', name: 'Tildes Bett', beschreibung: 'Schmal, hart und um vier Uhr morgens leer. Über dem Kopfende das Meisterbrief-Foto von 1991, daneben ein Foto von zwei Kindern auf Gut Brack: Tilde und ihr kleiner Bruder Gerold.' });
M('backstube', 'nasszelle', 7, 6, { id: 'bad-backstube', r: 2, zustand: 'frei' });

// ------------------------------------------------ Café und Finns Wohnung
M('cafe', 'bett', 1, 1, { id: 'bett-finn', zustand: 'belegt', name: 'Finns Bett', beschreibung: 'Eine Matratze auf Paletten. Finn schläft von vier bis elf. Seine Bildschirme nie.' });
M('cafe', 'kuehlschrank', 2, 1, { name: 'Finns Kühlschrank', beschreibung: 'Mate, Hafermilch, ein Glas Senf. Den Rest bringt der Lieferroboter.' });
M('cafe', 'pakete', 3, 1); M('cafe', 'pakete', 3, 3, { variante: 1 });
M('cafe', 'nasszelle', 1, 3, { id: 'bad-finn', r: 3, zustand: 'frei' });
M('cafe', 'schreibtisch', 5, 1, { id: 'pult-finn', variante: 0, zustand: 'an', name: 'Finns Arbeitsplatz', beschreibung: 'Drei Bildschirme. Links das Spiel, an dem er für ein Studio in Montréal arbeitet. Rechts ein Chat mit einem Spieler namens „tobi_baut“. In der Mitte eine Simulation von Lindmoor aus den offenen Daten des Bestandsfunks, mit kleinen Figuren. Nachts verschwindet darin Holz.' });
M('cafe', 'buerostuhl', 6, 2, { r: 2, name: 'Finns Stuhl', beschreibung: 'Teuer. Das einzige Möbelstück, das Finn neu gekauft hat.' });
M('cafe', 'buecherregal', 7, 1, { variante: 1, name: 'Regal mit Spielen', beschreibung: 'Brettspiele, ein Stapel Notizbücher voller Karten und ein Lego-Modell von Lindmoor, unvollständig: Die Häuser stehen, die Menschen fehlen noch.' });
M('cafe', 'pakete', 5, 3);
M('cafe', 'werkbank', 1, 5, { r: 0 });
M('cafe', 'teileregal', 3, 5);
M('cafe', 'hocker', 2, 6);
M('cafe', 'regal', 1, 7, { id: 'abholregal', r: 3, name: 'Abholregal', beschreibung: 'Fertig repariert, mit Zettel: „Radio Bernd – Kondensator getauscht“, „Lenes Taschenlampe – Batterie war falsch rum“, „Kalles Wecker – zum 4. Mal, bitte nicht mehr werfen“.' });
M('cafe', 'roboterarm', 3, 7, { name: 'Yusufs Hilfsarm', beschreibung: 'Ausgeliehen aus der Bibliothek der Dinge, 2039, und nie zurückgegeben. Hanne hat eine Mahnung geschrieben. Yusuf hat den Arm repariert und sie damit beantwortet.' });
M('cafe', 'ladentheke', 6, 5, { r: 0, name: 'Café-Theke', beschreibung: 'Siebträger, gebraucht gekauft, viermal repariert. Kaffee kostet, was die Fürsprecher aushandeln. Gitte bekommt ihn umsonst, sie verliert dafür beim Schach nie absichtlich.' });
M('cafe', 'kaffeeautomat', 5, 5, { name: 'Mühle', beschreibung: 'Eine Kaffeemühle von 1974, mit Kurbel. Yusuf sagt, die Bohnen merken den Unterschied.' });
M('cafe', 'cafetisch', 7, 7); M('cafe', 'stuhl', 7, 6, { r: 0 }); M('cafe', 'stuhl', 6, 7, { r: 3 });
M('cafe', 'nasszelle', 2, 7, { id: 'bad-cafe', r: 2, zustand: 'frei', beschreibung: 'Die Café-Toilette. An der Tür ein Zettel von Yusuf: „Spülung repariert. Wieder.“ Es gibt keine Spülung, es ist eine Trenntoilette. Der Zettel ist ein Witz, den nur Stammgäste verstehen.' });

// ------------------------------------------------ Lindenhaus mit Dorfschule
M('lindenhaus', 'bett', 1, 1, { id: 'bett-hanne', zustand: 'belegt', name: 'Hannes Bett', beschreibung: 'Mit einer Decke aus 64 Strickquadraten, jedes von jemand anderem aus dem Dorf.' });
M('lindenhaus', 'schrank', 2, 1, { id: 'schrank-hanne', name: 'Hannes Schrank', beschreibung: 'Darin der Schlüsselbund für alles in Lindmoor, was noch einen Schlüssel hat (drei Dinge), und ein Fotoalbum. Auf der letzten Seite: Tobi mit vier, daneben ein Zeitungsfoto von 2019, ein Junge aus Zürich bei einem Mathewettbewerb. Hanne hat es aus der Zeitung geschnitten und weiß selbst nicht genau, warum.' });
M('lindenhaus', 'sessel', 4, 1, { r: 2 });
M('lindenhaus', 'tisch', 3, 2, { name: 'Hannes Tisch', beschreibung: 'Darauf die Tagesordnung für Sonntag, mit der Hand geschrieben. Punkt 1: „Stimmrecht für Hain“. Punkt 2: „Verschiedenes“. Bei Punkt 2 hat sie ein Fragezeichen gemalt und wieder ausradiert.' });
M('lindenhaus', 'kueche', 2, 4, { r: 2 });
M('lindenhaus', 'nasszelle', 1, 4, { id: 'bad-lindenhaus', r: 2, zustand: 'frei' });
for (const x of [6, 7, 8, 9]) M('lindenhaus', 'dingeregal', x, 1);
M('lindenhaus', 'buecherregal', 10, 1, { variante: 2 }); M('lindenhaus', 'buecherregal', 11, 1, { variante: 0 });
M('lindenhaus', 'tisch', 10, 3, { name: 'Ausleihtisch', beschreibung: 'Hier trägt man ein, was man leiht. Auf Papier, in ein Buch. Hain führt eine Liste parallel, und die beiden Listen stimmen nie überein. Hanne findet das beruhigend.' });
M('lindenhaus', 'stuhl', 9, 3, { r: 3 });
M('lindenhaus', 'roboterarm', 11, 3, { name: 'Leih-Roboterarm', beschreibung: 'Aus der Bibliothek der Dinge. Leihfrist zwei Wochen. Vorgemerkt bis Weihnachten.' });
M('lindenhaus', 'tafel', 1, 6, { id: 'tafel-schule' });
M('lindenhaus', 'schreibtisch', 3, 6, { id: 'pult-lehrerin', variante: 1, zustand: 'aus', name: 'Pult der Lehrerin', beschreibung: 'Frau Adomeit kommt jeden Morgen mit dem Pendel aus Moorbach. Sie unterrichtet sieben Kinder von sechs bis vierzehn in einem Raum, mit zwei Lern-KIs, und sagt, so viel habe sie in der Stadt nie gelernt.' });
for (const [x, y] of [[1, 8], [2, 8], [1, 10], [2, 10], [3, 10], [2, 12], [3, 12]]) M('lindenhaus', 'schulpult', x, y);
M('lindenhaus', 'buecherregal', 4, 12, { variante: 2 });
M('lindenhaus', 'ratstisch', 7, 9, { id: 'ratstisch', name: 'Tisch des Dorfrats', beschreibung: 'Zwanzig Sitze im Dorfrat, zwölf am Tisch, der Rest in der ersten Reihe. Seit 2034 steht am Kopfende ein leerer Stuhl mit einem grünen Ring auf der Lehne: Hains Platz. Am Sonntag wird entschieden, ob jemand darauf zählt.' });
for (const x of [7, 8, 9]) { M('lindenhaus', 'stuhl', x, 8, { r: 0 }); M('lindenhaus', 'stuhl', x, 10, { r: 2 }); }
M('lindenhaus', 'stuhl', 10, 9, { id: 'stuhl-hain', r: 1, name: 'Hains Stuhl', beschreibung: 'Leer, mit einem grünen Ring auf der Lehne. Hain spricht über den Lautsprecher in der Decke. Wer hier sitzen will, muss aufstehen, wenn Hain etwas sagt. Das hat sich so eingebürgert.' });
for (const x of [7, 8, 9, 10]) for (const y of [11, 12]) M('lindenhaus', 'stuhl', x, y, { r: 2 });
M('lindenhaus', 'tafel', 10, 6, { name: 'Abstimmungstafel', beschreibung: 'Darauf, mit Kreide: „So. 10.8., 15 Uhr. Frage: Erhält Hain ein Stimmrecht im Dorfrat? Stimmberechtigt: alle ab 14.“ Jemand hat „und Bäume?“ darunter geschrieben. Lene bestreitet es.' });
M('lindenhaus', 'kaffeeautomat', 6, 12, { name: 'Teeküche', beschreibung: 'Zwölf Tassen, alle verschieden. Jede Tasse hat jemand aus dem Dorf mitgebracht. Die mit dem Sprung gehört Bernd.' });

// ------------------------------------------------ Miras Haus
M('mira', 'bett', 1, 1, { id: 'bett-mira', r: 1, zustand: 'belegt', name: 'Miras Bett', beschreibung: 'Ungemacht. Auf dem Kopfkissen ein Notizbuch, auf dem Notizbuch ein Apfel.' });
M('mira', 'nasszelle', 2, 2, { id: 'bad-mira', r: 1, zustand: 'frei' });
M('mira', 'bett', 4, 1, { id: 'bett-tobi-mira', r: 1, zustand: 'leer', name: 'Tobis Bett bei Mira', beschreibung: 'Montag bis Mittwoch schläft Tobi hier. Über dem Bett hängt ein Poster: „Robotik-Olympiade Thüringen 2041, 2. Platz“.' });
M('mira', 'roboterarm', 4, 2, { name: 'Tobis Roboter', beschreibung: 'Ein Greifarm aus Fahrradteilen und einem alten Staubsaugerroboter. Er kann Pilze sortieren, wenn man ihm sehr viel Zeit lässt.' });
M('mira', 'kuehlschrank', 1, 5, { name: 'Pilzkühlschrank' });
M('mira', 'mikroskop', 2, 5, { name: 'Miras Mikroskop', beschreibung: 'Für Sporenabdrücke. Daneben ein Heft mit 312 bestimmten Pilzen und einer Liste „Noch nicht gefunden“, ganz oben: Kaiserling.' });
M('mira', 'tisch', 4, 5); M('mira', 'stuhl', 5, 5, { r: 1 });

// ------------------------------------------------ Kalles Haus
M('kalle', 'bett', 1, 1, { id: 'bett-kalle', r: 1, zustand: 'belegt', name: 'Kalles Bett', beschreibung: 'Ein Wecker mit Glocke, zum vierten Mal repariert. Er klingelt um 6:15 und um 23:00. Den zweiten Wecker erklärt Kalle niemandem.' });
M('kalle', 'nasszelle', 2, 2, { id: 'bad-kalle', r: 1, zustand: 'frei' });
M('kalle', 'werkbank', 4, 1, { r: 0, name: 'Kalles Werkbank', beschreibung: 'Ein Modell des Sägewerks Moorbach, Maßstab 1:87, wie es 2030 aussah. Mit Menschen. Kalle baut seit acht Jahren daran.' });
M('kalle', 'kuehlschrank', 1, 5, { name: 'Kalles Kühlschrank', beschreibung: 'Darin: Bier, Leberwurst und ein halbes Brot von Krume & Korn. Er kauft es nicht, sagt er. Es liegt einfach da.' });
M('kalle', 'ofen', 3, 5);
M('kalle', 'tisch', 4, 5, { id: 'tisch-kalle', name: 'Kalles Küchentisch', beschreibung: 'Ein Skatblock, zwei Spiele Karten, ein Umschlag mit Bargeld. Bargeld gibt es seit 2038 fast nicht mehr. Kalle bekommt seins trotzdem.' });
M('kalle', 'sessel', 5, 5, { r: 1 });

// ------------------------------------------------ Wiebkes Haus
M('wiebke', 'bett', 1, 1, { id: 'bett-wiebke', r: 1, zustand: 'belegt', name: 'Wiebkes Bett', beschreibung: 'Verdunkelungsrollo, Ohrstöpsel, Schlafmaske. Sie schläft von acht bis vier.' });
M('wiebke', 'nasszelle', 2, 2, { id: 'bad-wiebke', r: 1, zustand: 'frei' });
M('wiebke', 'schreibtisch', 4, 1, { id: 'pult-wiebke', variante: 1, zustand: 'aus', name: 'Wiebkes Dispo-Platz', beschreibung: 'Von hier plant sie die Nachtfuhren: Routen, Lasten, Akkus von Kiepe und Kraxe. Links die offiziellen Fuhren, rechts ein zweiter Plan ohne Dateinamen. Ihre Lohnabrechnung liegt daneben: „Nachtzuschlag Sonderfuhren“.' });
M('wiebke', 'buerostuhl', 4, 2, { r: 2 });
M('wiebke', 'sofa', 1, 5, { r: 0, variante: 1 });
M('wiebke', 'kuehlschrank', 3, 5);
M('wiebke', 'tisch', 5, 5);

// ------------------------------------------------ Kassenhaus der alten Tankstelle
M('kiosk', 'kaffeeautomat', 1, 1);
M('kiosk', 'regal', 2, 1, { name: 'Zu verschenken', beschreibung: 'Ein Toaster, drei Krimis (von Gitte, alle gelesen), ein Babyfon (neu, von Imke abgestellt und wieder abgeholt).' });
M('kiosk', 'bank', 3, 1, { name: 'Wartebank' });
M('kiosk', 'garderobe', 4, 2, { name: 'Leihschirme', beschreibung: 'Zwölf Schirme. Hain weiß, wann es regnet, und füllt sie vorher auf. Am Mittwoch fehlen trotzdem drei.' });

// ------------------------------------------------ Hain-Haus und Gewächshaus
M('hainhaus', 'serverschrank', 1, 1, { id: 'hain-1', name: 'Hain, Schrank 1' });
M('hainhaus', 'serverschrank', 1, 2, { id: 'hain-2', name: 'Hain, Schrank 2', beschreibung: 'Der zweite Schrank. Auf dem Protokollbildschirm innen stehen die Zugriffe der letzten Wochen. Wer genau hinsieht, findet nachts Zugriffe von einem Konto namens „gb-verwaltung“.' });
M('hainhaus', 'aktenschrank', 1, 3, { name: 'Ersatzteile', beschreibung: 'Speicherkarten, Lüfter, ein Satz Schlüssel. Eine Schublade ist mit „Pit“ beschriftet.' });
M('hainhaus', 'quartierspeicher', 2, 3, { name: 'Notstromspeicher', beschreibung: 'Hält Hain drei Tage am Leben, wenn das Netz ausfällt. Ines prüft ihn jeden Montag.' });
M('hainhaus', 'tisch', 3, 1, { name: 'Ines’ Tisch', beschreibung: 'Ein Klemmbrett mit dem Wartungsprotokoll, auf Papier, weil die Treuhänderin nicht nur Hain glauben soll. Die Einträge für Mai bis Juli sind mit einem anderen Stift geschrieben.' });
M('hainhaus', 'stuhl', 3, 2, { r: 2 });
M('hain-glas', 'pflanzen', 2, 1, { variante: 2, name: 'Erdbeeren', beschreibung: 'Erdbeeren im August, gewärmt von Hain. Lene isst sie, bevor sie reif sind.' });
M('hain-glas', 'pflanzen', 4, 1, { variante: 0, name: 'Tomaten' });
M('hain-glas', 'pflanzen', 2, 3, { variante: 1, name: 'Gurken' });
M('hain-glas', 'pflanzen', 4, 3, { variante: 3, name: 'Basilikum' });

// ------------------------------------------------ Gasthaus „Zum Lindbach“
M('gasthaus', 'garderobe', 1, 1, { name: 'Garderobe im Flur', beschreibung: 'Ein Brett mit Haken. Am vierten hängt seit 2037 eine Lodenjacke, die keinem gehört. Ruben lässt sie hängen.' });
M('gasthaus', 'regal', 1, 3, { name: 'Prospekte', beschreibung: '„Wandern im Holzland“, „Lindenfest 2042“, „Stimmen Sie mit! Hain in den Dorfrat“, mit Rubens Handschrift: „Fragen? Am Tresen.“' });
M('gasthaus', 'bett', 5, 1, { id: 'bett-aurel', zustand: 'leer', name: 'Bett in Zimmer 1', beschreibung: 'Zimmer 1, das mit dem Blick auf die Mülltonnen. Ab Montag schläft hier Aurel Marin, der Prüfer aus Erfurt.' });
M('gasthaus', 'schreibtisch', 7, 1, { id: 'pult-aurel', r: 1, variante: 3, zustand: 'aus', name: 'Aurels Prüfplatz', beschreibung: 'Ein Prüfkoffer der Landesstelle für KI-Aufsicht, ein Laptop, ein Stapel Ausdrucke. Seine persönliche KI heißt Ilse und redet leise. Auf dem Bildschirm: „Prüfbericht Hain, Entwurf 1. Befangenheit: keine.“' });
M('gasthaus', 'stuhl', 6, 2, { r: 3 });
M('gasthaus', 'bett', 11, 1, { zustand: 'leer', name: 'Bett in Zimmer 2' }); M('gasthaus', 'nachttisch', 10, 1); M('gasthaus', 'schrank', 9, 1);
M('gasthaus', 'bett', 14, 1, { zustand: 'leer', name: 'Bett in Zimmer 3', beschreibung: 'Das beste Zimmer, mit Blick auf die Linde. Diese Woche frei. Ruben hat es Aurel nicht angeboten.' }); M('gasthaus', 'nachttisch', 13, 1);
M('gasthaus', 'gastroherd', 1, 7, { id: 'herd-gasthaus', r: 3, zustand: 'aus' });
M('gasthaus', 'teigtisch', 2, 8, { name: 'Arbeitstisch', beschreibung: 'Hier schneidet Rudi, der Kocharm. Heute: Rouladen, Klöße, Rotkohl. Am Freitag immer Fisch aus der Saale.' });
M('gasthaus', 'faesser', 1, 9);
M('gasthaus', 'kuehlschrank', 1, 10, { r: 3 });
M('gasthaus', 'kueche', 2, 10, { r: 2, name: 'Spülstraße' });
M('gasthaus', 'tresen', 7, 6, { id: 'tresen' });
M('gasthaus', 'esstisch', 12, 7, { id: 'stammtisch', name: 'Stammtisch', beschreibung: 'Ein schwerer Tisch mit Messingschild: „Stammtisch“. Gerold sitzt am Kopfende, Kalle rechts von ihm, Bernd nie. Seit drei Wochen redet hier jeden Abend jemand über Hains Stimme.' });
M('gasthaus', 'stuhl', 12, 6, { r: 0 }); M('gasthaus', 'stuhl', 13, 6, { r: 0 }); M('gasthaus', 'stuhl', 12, 8, { r: 2 }); M('gasthaus', 'stuhl', 13, 8, { r: 2 });
M('gasthaus', 'stuhl', 11, 7, { r: 3 }); M('gasthaus', 'stuhl', 14, 7, { r: 1, name: 'Gerolds Platz' });
M('gasthaus', 'esstisch', 7, 9); M('gasthaus', 'stuhl', 7, 8, { r: 0 }); M('gasthaus', 'stuhl', 8, 8, { r: 0 }); M('gasthaus', 'stuhl', 7, 10, { r: 2 }); M('gasthaus', 'stuhl', 8, 10, { r: 2 });
M('gasthaus', 'esstisch', 11, 10); M('gasthaus', 'stuhl', 11, 9, { r: 0 }); M('gasthaus', 'stuhl', 12, 9, { r: 0 });
M('gasthaus', 'nasszelle', 14, 10, { id: 'bad-gasthaus', r: 2, zustand: 'frei', name: 'Toilette im Gasthaus' });
M('gasthaus', 'faesser', 6, 10);

// ------------------------------------------------ Gesundheitsstation
M('gesundheit', 'stuhl', 1, 1, { r: 3 }); M('gesundheit', 'stuhl', 1, 2, { r: 3 }); M('gesundheit', 'stuhl', 1, 3, { r: 3 });
M('gesundheit', 'tisch', 3, 1, { name: 'Zeitschriften', beschreibung: 'Ein Gesundheitsmagazin von 2039 und ein Comic, den Lene hier vergessen hat. Niemand liest das Magazin.' });
M('gesundheit', 'schreibtisch', 7, 1, { id: 'pult-selma', r: 1, variante: 1, zustand: 'aus', name: 'Selmas Schreibtisch', beschreibung: 'Zwei Bildschirme: links die Diagnosevorschläge der KI, rechts ihre eigenen Notizen. Sie liest immer zuerst ihre eigenen.' });
M('gesundheit', 'buerostuhl', 6, 1, { r: 3 });
M('gesundheit', 'stuhl', 5, 1, { r: 3, name: 'Patientenstuhl' });
M('gesundheit', 'aktenschrank', 5, 3, { name: 'Patientenakten', beschreibung: 'Abgeschlossen. Den Schlüssel trägt Selma an einer Kette. In der Schublade B liegt eine Akte, die sie seit Juni jeden Abend wieder hineinlegt.' });
M('gesundheit', 'mikroskop', 1, 5);
M('gesundheit', 'kuehlschrank', 3, 5, { name: 'Probenkühlschrank' });
M('gesundheit', 'aktenschrank', 1, 6, { id: 'schrank-selma', name: 'Selmas verschlossener Schrank', beschreibung: 'Ein zweiter Aktenschrank, nur für Befunde aus Jena. Auf einem Ordnerrücken steht „B.“' });
M('gesundheit', 'liege', 5, 5, { r: 0 });
M('gesundheit', 'waschtisch', 5, 6);

// ------------------------------------------------ Haus Voss
M('voss', 'kuehlschrank', 1, 1);
M('voss', 'tisch', 1, 3, { name: 'Küchentisch der Voss', beschreibung: 'Zwei Teller, zwei Tassen. Auf einer steht „Bester Papa“, die hat Tobi mit sieben bemalt. Ruben trinkt jeden Morgen daraus.' });
M('voss', 'stuhl', 2, 3, { r: 1 });
M('voss', 'ofen', 1, 2, { name: 'Herd' });
M('voss', 'bett', 5, 1, { id: 'bett-tobi', r: 1, zustand: 'leer', name: 'Tobis Bett bei Ruben', beschreibung: 'Donnerstag bis Sonntag schläft Tobi hier.' });
M('voss', 'schreibtisch', 5, 3, { id: 'pult-tobi', r: 2, variante: 4, zustand: 'aus', name: 'Tobis Basteltisch', beschreibung: 'Lötkolben, Servomotoren, ein Roboterkopf mit zwei roten Augen. Abends ein Bildschirm, auf dem er mit „finn_a“ spielt, den er nie getroffen hat.' });
M('voss', 'nasszelle', 1, 5, { id: 'bad-voss', r: 3, zustand: 'frei' });
M('voss', 'schrank', 6, 5);
M('voss', 'bett', 4, 5, { id: 'bett-ruben', r: 1, zustand: 'belegt', name: 'Rubens Bett', beschreibung: 'Ruben schläft schlecht, seit er weiß, wer nächste Woche kommt. Auf dem Nachttisch liegt der Buchungsbeleg: „Marin, A., 4.–11. August“.' });

// ------------------------------------------------ Haus Okafor
M('okafor', 'bett', 1, 1, { id: 'bett-ines', zustand: 'belegt', name: 'Ines’ Bett', beschreibung: 'Daneben ein Tablet mit den Werten von Hain. Ines schaut nachts nur einmal drauf. Sagt sie. Seit Juli schaut sie dreimal.' });
M('okafor', 'nachttisch', 2, 1);
M('okafor', 'kueche', 6, 1, { r: 1, name: 'Küche', beschreibung: 'Kocht mit Strom vom eigenen Dach. Auf dem Kühlschrank: der Gartendienst-Plan, ein Bild von Krume mit Schnupfen und eine Einladung zum Lindenfest, auf der Ines „Mira + J.?“ notiert hat.' });
M('okafor', 'stuhl', 4, 2, { r: 2 });
M('okafor', 'tisch', 4, 1, { id: 'tisch-okafor', name: 'Küchentisch', beschreibung: 'Hier macht Lene Hausaufgaben und schreibt Artikel für den Lindmoor-Funk. Heute: „Wer hat das Holz?“' });
M('okafor', 'nasszelle', 1, 5, { id: 'bad-okafor', r: 3, zustand: 'frei' });
M('okafor', 'bett', 3, 5, { id: 'bett-lene', r: 1, zustand: 'belegt', name: 'Lenes Bett', beschreibung: 'Voller Kuscheltiere. Eins davon ist ein gestrickter Bäckerroboter.' });
M('okafor', 'buecherregal', 6, 5, { r: 1, variante: 1, name: 'Lenes Regal', beschreibung: 'Steine, Federn, ein Storchenei (leer, offiziell gefunden) und 31 Bücher über Tiere.' });

// ------------------------------------------------ Bernds Häuschen
M('bernd', 'nasszelle', 1, 1, { id: 'bad-bernd', r: 3, zustand: 'frei', beschreibung: 'Bernd hat das gedruckte Bad 2036 zuerst abgelehnt („Ein Klo aus dem Drucker, was kommt als Nächstes?“) und dann als Erster im Dorf gelobt.' });
M('bernd', 'kueche', 3, 1, { r: 0 });
M('bernd', 'sessel', 4, 2, { r: 2, name: 'Bernds Sessel', beschreibung: 'Hier hört Bernd abends Radio. Ein echtes, mit Knöpfen.' });
M('bernd', 'tisch', 2, 4, { id: 'tisch-bernd', name: 'Bernds Tisch', beschreibung: 'Darauf das Wetterheft, in Bleistift, seit 1989. Die letzten Seiten haben Spalten, die es früher nicht gab: „Hain sagt“ und „Ich sehe“. In elf von zwanzig Nächten steht in der ersten Spalte „Sturm“ und in der zweiten „still“.' });
M('bernd', 'bett', 1, 5, { id: 'bett-bernd', r: 1, zustand: 'belegt', name: 'Bernds Bett', beschreibung: 'Seit 1989 dasselbe Bett. Neue Matratze 2040, „weil der Junge darauf bestanden hat“.' });
M('bernd', 'regal', 4, 4, { name: 'Jontes Regal', beschreibung: 'Werkzeug, Fahrradteile, ein Lehrbuch „Elektroniker für Energietechnik, 2. Lehrjahr“ und ein Haargummi, das nicht ihm gehört.' });
M('bernd', 'bett', 4, 5, { id: 'bett-jonte', r: 1, zustand: 'belegt', name: 'Jontes Bett', beschreibung: 'Darüber ein Poster vom Lastenrad-Rennen Moorbach 2041 (Platz 3).' });

// ------------------------------------------------ Haus Sander
M('sander', 'tisch', 1, 1); M('sander', 'stuhl', 1, 2, { r: 2 }); M('sander', 'stuhl', 2, 1, { r: 1 });
M('sander', 'kuehlschrank', 4, 1);
M('sander', 'kueche', 5, 1, { r: 0, name: 'Küche der Sanders', beschreibung: 'Am Kühlschrank ein Ultraschallbild und ein Zettel in Imkes Schrift: „Kliniktasche: gepackt. Pit: noch nicht.“' });
M('sander', 'nasszelle', 7, 2, { id: 'bad-sander', r: 1, zustand: 'frei' });
M('sander', 'bett', 1, 5, { id: 'bett-imke', zustand: 'belegt', name: 'Imkes Bettseite', beschreibung: 'Drei Kissen, eins für den Bauch. Imke schläft seit dem siebten Monat auf der linken Seite, so hat es Selma gesagt.' });
M('sander', 'bett', 2, 5, { id: 'bett-pit', zustand: 'belegt', name: 'Pits Bettseite', beschreibung: 'Unter dem Kopfkissen ein zweites Handy. Darauf eine einzige Nummer, ohne Namen.' });
M('sander', 'schrank', 3, 4);
M('sander', 'wiege', 3, 6, { id: 'wiege' });
M('sander', 'schreibtisch', 7, 5, { id: 'pult-pit', r: 1, variante: 1, zustand: 'aus', name: 'Pits Arbeitsplatz', beschreibung: 'Links ABBE, die Stadt-KI von Jena, für die er Gewichtungen prüft. Rechts der Zugang zu Hain, mit Administratorrechten. Darunter, in einer Schublade, ein Mietvertrag mit der Genossenschaft und einem handschriftlichen Zusatz: „Miete bis 2045 halbiert. G. B.“' });
M('sander', 'buerostuhl', 6, 5, { r: 3 });
M('sander', 'pakete', 5, 4, { variante: 1, name: 'Babysachen', beschreibung: 'Ein Kinderwagen, noch im Karton. Pit wollte ihn letzte Woche aufbauen.' });
M('sander', 'buecherregal', 5, 6, { variante: 1 });

// ------------------------------------------------ Haus Haug-Demir
M('haug', 'bett', 1, 1, { id: 'bett-selma', zustand: 'belegt', name: 'Selmas Bettseite', beschreibung: 'Auf dem Nachttisch ein Pieper. Echte Pieper gibt es nur noch für Ärzte auf dem Land, sagt Selma, weil Funklöcher nicht abstimmen.' });
M('haug', 'bett', 2, 1, { id: 'bett-yusuf', zustand: 'belegt', name: 'Yusufs Bettseite', beschreibung: 'Ein Schraubenzieher unter dem Kissen. Er weiß nicht, wie er da hinkommt. Selma weiß es.' });
M('haug', 'schrank', 3, 1);
M('haug', 'nasszelle', 5, 1, { id: 'bad-haug', r: 0, zustand: 'frei' });
M('haug', 'kueche', 1, 5, { r: 0, name: 'Küche', beschreibung: 'Yusuf hat jedes Gerät hier mindestens einmal aufgeschraubt. Der Toaster hat einen zweiten Timer, der Kühlschrank ein Display, das Witze erzählt.' });
M('haug', 'tisch', 4, 5, { name: 'Esstisch', beschreibung: 'Darauf ein Schachbrett mit einer Partie, die seit drei Wochen läuft. Selma gegen ihre Mutter, per Foto. Gitte zieht jeden Morgen um sieben.' });
M('haug', 'stuhl', 4, 4, { r: 0 }); M('haug', 'stuhl', 5, 5, { r: 1 });

// ------------------------------------------------ Hofladen und Gewächshaus Sander
M('hofladen', 'regal', 1, 1, { name: 'Chutneys', beschreibung: 'Tomate-Apfel, Kürbis-Ingwer, Rhabarber-„Experiment“. Das Experiment ist ausverkauft.' });
M('hofladen', 'marktstand', 3, 1, { variante: 0, name: 'Gemüsekisten' });
M('hofladen', 'kuehlschrank', 1, 2, { name: 'Eier und Milch' });
M('hofladen', 'tisch', 4, 2, { name: 'Holzkasse', beschreibung: 'Eine Holzkiste mit Schlitz. Imke sagt, es sei ein Experiment über Vertrauen. Es fehlt nie Geld. Manchmal ist zu viel drin.' });
M('sander-glas', 'pflanzen', 1, 1, { variante: 0, name: 'Tomaten' }); M('sander-glas', 'pflanzen', 3, 1, { variante: 0, name: 'Tomaten' }); M('sander-glas', 'pflanzen', 5, 1, { variante: 2, name: 'Erdbeeren' });
M('sander-glas', 'pflanzen', 1, 4, { variante: 1, name: 'Gurken' }); M('sander-glas', 'pflanzen', 3, 4, { variante: 3, name: 'Basilikum' }); M('sander-glas', 'pflanzen', 5, 4, { variante: 0, name: 'Paprika' });
M('sander-glas', 'hocker', 7, 2, { name: 'Imkes Hocker', beschreibung: 'Imke pflückt im Sitzen, seit dem siebten Monat. Der Hocker hat Rollen, Pit hat sie drangeschraubt.' });

export const EINRICHTUNG = E;
