// Spur, Hains Beobachtungs-KI, führt das Archiv des Zuschauers (Lindmoor neu, Abschnitt 5 „Entdecken“).
// Für jede Fadenszene (faeden.js) steht hier, wo und wann sie spielt (ORT, als Hinweis, solange sie noch nicht
// gesehen ist) und was Spur ins Archiv schreibt, sobald man sie gesehen hat (SPUR). Alles vorgeschrieben, keine
// KI zur Laufzeit. Die Einträge zu Fundstücken stehen in fundstuecke.js (spur).
//
// Spur zählt sonst Rehe, Igel und Fahrgäste. Diese Woche zählt sie, was du siehst, und löscht nichts.

export const SPUR_NAME = 'Spur';
export const SPUR_UNTER = 'Hains Beobachtungs-KI · dein Archiv';
export const SPUR_GRUSS = 'Ich bin Spur. Sonst zähle ich Rehe im Forst und Fahrgäste am Bahnhalt. Diese Woche zähle ich, was du siehst. Was hier steht, lösche ich nicht.';

// Hinweis für Szenen, die man noch nicht gesehen hat
export const ORT = {
  'mo-bahnsteig': 'früh am Bahnhalt',
  'mo-tuer': 'vormittags an der Tür des Gasthauses',
  'mo-tablett': 'mittags im Gasthaus',
  'mo-schrank': 'nachmittags im Hain-Haus',
  'mo-stammtisch': 'abends am Stammtisch',
  'di-saal': 'vormittags im Saal des Lindenhauses',
  'di-mittag': 'beim Mittagstisch im Gasthaus',
  'mi-tobi': 'nach der Schule im Gasthaus',
  'mi-hanne': 'nachmittags im Gasthaus',
  'mi-streit': 'abends am Stammtisch',
  'do-holzhof': 'vormittags am Holzhof',
  'do-jorin': 'mittags an Jorins Hütte im Forst',
  'do-zimmer': 'abends im Gasthaus',
  'do-skat': 'abends auf Bernds Gartenbank',
  'fr-pit': 'vormittags in Pits Arbeitszimmer',
  'fr-tilde': 'mittags in der Backstube',
  'fr-schach': 'nachmittags vor dem Café',
  'fr-waldrand': 'nachmittags am Waldrand',
  'fr-fuhre': 'kurz vor Mitternacht am Holzhof',
  'sa-brot': 'früh in der Backstube',
  'sa-teich': 'abends an der Hängematte am Teich',
  'sa-linde': 'nachmittags unter der Linde',
  'sa-pit': 'beim Abendessen bei Sanders',
  'sa-biergarten': 'spät abends im Biergarten des Gasthauses',
  'sa-geburt': 'in der Nacht zum Sonntag bei Sanders',
  'so-fest': 'vormittags auf dem Lindenfest',
  'so-dorfrat': 'um drei im Lindenhaus',
  'so-tobi': 'abends unter der Linde',
  'mira-pilze': 'jeden Tag, vormittags an Jorins Hütte',
};

// Was Spur schreibt, wenn du die Szene gesehen hast
export const SPUR = {
  'mo-bahnsteig': 'Ein Fahrgast aus Erfurt, fünfzehn Kilo Papier. Er sagt, was man ausdruckt, kann man nicht heimlich löschen. Ich habe den Satz unterstrichen.',
  'mo-tuer': 'Zimmer drei ist frei, Ruben gibt Zimmer eins. Ich zähle das nicht als Fehler. Ich zähle es als Absicht.',
  'mo-tablett': 'Ein Tablett, eine Suppe, fünfzehn Jahre. Die Pilzsammlerin geht danach schneller, als ich sie je gemessen habe.',
  'mo-schrank': 'Schrank zwei, Wartungsschlüssel P., elf Nächte seit Mai. Ines sagt „alles da“. Mein eigenes Protokoll sagt: fast.',
  'mo-stammtisch': 'Kalle sagt: „Fragen Sie mal, wer.“ Der Prüfer schreibt es auf. Ich auch.',
  'di-saal': 'Bernd im Lindenhaus, zum ersten Mal seit 2031. Bleistift gegen Hain: elf Abweichungen, alle in Sturmnächten ohne Sturm.',
  'di-mittag': 'Kalle sagt, Hain habe einen Chef. Der Chef sitzt zwei Stühle weiter und isst einfach weiter.',
  'mi-tobi': 'Tobi fragt, woran man merkt, ob eine KI lügt. Der Prüfer rechnet etwas anderes: April 2028, neun Monate nach Juli 2027.',
  'mi-hanne': 'Hanne muss sich setzen. Sie sagt, es sei der Regen. Es regnet, das stimmt. Der Grund ist es nicht.',
  'mi-streit': 'Vierundvierzig Jahre Skat, und heute nicht. Bernd hat ein Fenster nach Osten, und Kalle weiß jetzt, dass er es benutzt.',
  'do-holzhof': 'Zwei Wanderer aus Leipzig mit einer Karte von 2019. Auf ihrer Karte ist der Holzhof eine Wiese. Ich mag diese Karte.',
  'do-jorin': 'Der Prüfer will Moos’ Daten sehen. Jorin sagt: „Moos ist ein Nachbar, kein Fall.“ Ich habe Moos nie als Nachbarn geführt. Vielleicht sollte ich.',
  'do-zimmer': 'Zimmer drei geht an Fremde ohne Reservierung, nicht an den Prüfer. Ruben weiß, warum. Ich jetzt auch.',
  'do-skat': 'Kalle kommt doch, mit den Karten. Er verspricht: morgen noch, dann ist Schluss. Ich habe das Versprechen mit Datum gespeichert.',
  'fr-pit': 'Gerold mit Hut, Pit ohne Ausrede. „Dann rechnet Hain auch deine Miete ehrlich.“ Das war keine Frage.',
  'fr-tilde': 'Siebzig Jahre Geschwister. Tilde gibt ihm den Roggen und die Wahrheit dazu. Er nimmt nur das Brot.',
  'fr-schach': 'Hain zählt elf zu neun, Gitte zählt zehn zu zehn. Einer wird mitgezählt, der sich noch gar nicht entschieden hat.',
  'fr-waldrand': 'Siebzehnmal habe ich die beiden am selben Baum gezählt und unter „Rehe, zwei“ abgelegt. Lene war genauer.',
  'fr-fuhre': 'Die letzte Fuhre, sagt Kalle. Hain meldet Sturm, mein Windmesser meldet nichts. Ich notiere beides, nebeneinander.',
  'sa-brot': 'Kalle bezahlt bei Krume, zum ersten Mal. Drei Euro zehn. Der kleinste Betrag der Woche und der wichtigste.',
  'sa-teich': 'Moos hat Hanne geschrieben: elf Fuhren seit Mai, ohne Sturm. Ein Zähler, der aussagt. Ich bin ein bisschen neidisch.',
  'sa-linde': 'Unter der Linde, wo 2027 zwei gesessen haben. Jetzt weiß es einer mehr. Ich trage es nicht in den Bestandsfunk ein.',
  'sa-pit': 'Pit sagt alles: Hain, Gerold, die halbe Miete. Imke sagt: morgen allen. Dann meldet sich das Kind, drei Wochen zu früh.',
  'sa-biergarten': 'Zwei Männer und ein Junge, der zu Hause schläft. Ruben sagt: „Er entscheidet.“ Die beste Regel, die ich diese Woche gehört habe.',
  'sa-geburt': 'Ein Mädchen, drei Wochen zu früh und genau richtig. Einwohner Lindmoor: 215. Ich habe noch nie so gern eins addiert.',
  'so-fest': 'Bienenstich zum halben Preis für Wanderer. Lenes Sonderausgabe ist vergriffen, bevor der Kuchen kalt ist.',
  'so-dorfrat': 'Elf zu neun. Hain hatte die Zahl richtig und die Seite falsch. Zum ersten Mal reden Menschen über die Nächte, die gelöscht wurden.',
  'so-tobi': '„Papa ist trotzdem Papa.“ Tobi hat ganz viele Fragen. Ich lege für jede einen Eintrag an.',
  'mira-pilze': 'Mira bringt Pilze in den Forst. Der Umweg ist 1,4 Kilometer lang, und sie nimmt ihn jeden Tag.',
};

// Wenn du zwei Figuren, die verbunden sind, eine Weile zusammen siehst (beim Verfolgen einer der beiden)
export const spurNah = (a, b, als) => `${a} und ${b}, nah beieinander. Ich trage ein: ${als}.`;
