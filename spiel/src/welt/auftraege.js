// Aufträge. Jeder Auftrag hat Schritte. Ein Schritt ist erledigt durch:
//   rede   mit wem man spricht (eigene Zeile im Gespräch)      bring  Dinge abgeben
//   ding   etwas in der Welt anklicken                          mini   Minispiel an einem Ding oder einer Maschine
//   ort    einen Raum betreten                                  zaehl  Funktion, die Fortschritt zählt
// wenn(S, W): ab wann die Figur den Auftrag anbietet. W hilft: herz(id), fertig(auftrag), spuren()
export const WAEHLER = ['ines', 'mira', 'gerold', 'pit', 'yusuf', 'jorin', 'tilde', 'bernd'];

export const AUFTRAEGE = {
  ankommen: {
    von: 'kiesel', titel: 'Ankommen', auto: (S) => S.min >= 0,
    text: 'Willkommen in Lindmoor. Eine Woche Probewohnen, dann darfst du mitentscheiden.',
    schritte: [
      { typ: 'rede', mit: 'ines', opt: 'Hallo, ich bin neu hier', kurz: 'Sprich mit Ines am Halt', text: ['Du bist die neunte Stimme! Schön. Also, kurz und ehrlich: Am Sonntag um 15 Uhr stimmt der Dorfrat ab, ob Hain, unsere Dorf-KI, künftig mitstimmen darf. Acht Stimmen haben wir. Mit deiner sind es neun, und plötzlich ist kein Patt mehr möglich.', 'Du wohnst im Lindenhaus unterm Dach, die grüne Tür. Sieh dich um, rede mit den Leuten. Und trau keinem, der sagt, es sei einfach.'] },
      { typ: 'ort', raum: 'kammer', kurz: 'Finde deine Kammer: Lindenplatz, grüne Tür am Lindenhaus' },
      { typ: 'ding', ding: 'anzeige', kurz: 'Lies die Dorfanzeige auf dem Lindenplatz' },
    ],
    ende: 'Kiesel: Das ist also Lindmoor. Ich habe dir 20 Taler Begrüßungsgeld freigeschaltet und schon einmal niemandem erzählt, dass du heute Morgen deinen Schuh gesucht hast.', lohn: { geld: 20 },
  },
  stimmen: {
    von: 'kiesel', titel: 'Acht Stimmen', auto: (S, W) => W.fertig('ankommen'),
    text: 'Bevor du abstimmst, solltest du wissen, mit wem.',
    schritte: [{ typ: 'zaehl', kurz: 'Lerne alle acht Stimmberechtigten kennen', n: 8, f: (S) => WAEHLER.filter(w => S.getroffen[w]).length }],
    ende: 'Kiesel: Vier dafür, drei dagegen, einer repariert lieber Toaster. Ab zwei Herzen kannst du mit jemandem ernsthaft über die Abstimmung reden.', lohn: { geld: 25 },
  },
  spuren: {
    von: 'kiesel', titel: 'Etwas stimmt nicht', auto: (S, W) => W.spuren() >= 1,
    text: 'Sturm, der keiner war. Protokolle mit Lücken. Jemand in Lindmoor macht nachts etwas, das niemand sehen soll.',
    schritte: [
      { typ: 'zaehl', kurz: 'Sammle drei Spuren. Wer dir vertraut, zeigt dir mehr. Dienstag und Donnerstag nachts im Forst lohnt sich auch', n: 3, f: (S, W) => W.spuren() },
      { typ: 'zaehl', kurz: 'Finde heraus, wer an Hain gedreht hat. Frag jemanden, der die Regler kennt', n: 1, f: (S) => S.flags.pitGesteht ? 1 : 0 },
      { typ: 'zaehl', kurz: 'Stell Gerold zur Rede', n: 1, f: (S) => S.flags.geroldRede ? 1 : 0 },
    ],
    ende: 'Kiesel: Jetzt weißt du alles. Das ist der unangenehme Teil am Wissen: Ab jetzt bist du beteiligt. Sonntag, 15 Uhr, Lindenhaus.', lohn: { geld: 30 },
  },
  abstimmung: {
    von: 'kiesel', titel: 'Die neunte Stimme', auto: (S, W) => W.fertig('ankommen'),
    text: 'Sonntag, 10. August, 15 Uhr, Ratssaal im Lindenhaus.',
    schritte: [{ typ: 'zaehl', kurz: 'Geh am Sonntag um 15 Uhr in den Ratssaal', n: 1, f: (S) => S.flags.abgestimmt ? 1 : 0 }],
    ende: 'Kiesel: Du hast abgestimmt. Morgen ist trotzdem Montag. Das ist vielleicht das Tröstlichste an der Demokratie.', lohn: { geld: 50 },
  },
  tilde1: {
    von: 'tilde', titel: 'Kräuter fürs Brot', wenn: (S) => S.tag >= 0,
    text: 'Mir fehlen Kräuter. Früher bin ich selbst in den Wald, heute gehen meine Knie nur noch bis zur Kasse. Drei Bund Waldkräuter, von der Lichtung bei Jorin. Machst du das?',
    schritte: [{ typ: 'bring', mit: 'tilde', ding: 'kraeuter', n: 3, kurz: 'Sammle 3 Waldkräuter im Forst und bring sie Tilde', opt: 'Hier sind deine Kräuter', text: ['Riech mal. Das kann keine App. Hier, zwei Schnecken, und das Geld nimmst du auch, sonst bin ich beleidigt.'] }],
    lohn: { geld: 18, sachen: { schnecke: 2 }, herz: { tilde: 25 } },
  },
  tilde2: {
    von: 'tilde', titel: 'Krume niest', wenn: (S, W) => W.fertig('tilde1'),
    text: 'Krume niest. Ein Roboter. In meinen Teig! Yusuf sagt, da sitzt eine Leitung falsch. Kannst du mal reinschauen? Du hast junge Hände.',
    schritte: [{ typ: 'mini', spiel: 'leitung', stufe: 1, bei: 'krume', kurz: 'Sieh dir Krumes Leitungen an (Backstube)', opt: 'Halt mal still, Krume' }, { typ: 'rede', mit: 'tilde', kurz: 'Sag Tilde Bescheid', opt: 'Krume ist repariert', text: ['Und? … Hörst du das? Sie niest immer noch. … Weißt du was, lass. Ohne das Niesen wär es zu still hier.'] }],
    lohn: { geld: 30, herz: { tilde: 25 }, moebel: { farn: 1 } },
  },
  yusuf1: {
    von: 'yusuf', titel: 'Nichts ist Schrott', wenn: (S) => S.tag >= 0,
    text: 'Ich brauch Teile. Drei Stück Altmetall. Am Halt liegt immer was, im Wald auch, leider. Bring es her, ich mach was Neues draus.',
    schritte: [{ typ: 'bring', mit: 'yusuf', ding: 'metall', n: 3, kurz: 'Finde 3 Altmetall (Halt, Forst, Lindenplatz) und bring es Yusuf', opt: 'Ich hab dein Altmetall', text: ['Guck dir das an! Das war mal eine Waschmaschine. Und das hier wird jetzt eine Lampe. Deine, wenn du willst.'] }],
    lohn: { geld: 20, moebel: { lampe: 1 }, herz: { yusuf: 25 } },
  },
  ines1: {
    von: 'ines', titel: 'Kurzschluss im Hain-Haus', wenn: (S, W) => W.fertig('ankommen'),
    text: 'Im Hain-Haus spinnt eine Verteilung. Ich komm da nicht dazu. Das ist wie ein Puzzle: Strom von links nach rechts, alles verbinden. Traust du dich?',
    schritte: [{ typ: 'mini', spiel: 'leitung', stufe: 2, bei: 'h_hain', kurz: 'Repariere die Verteilung im Hain-Haus (Lindenplatz, ganz links)', opt: 'Klappe öffnen' }, { typ: 'rede', mit: 'ines', kurz: 'Berichte Ines', opt: 'Die Verteilung läuft wieder', text: ['Du bist ein Schatz. Hain sagt, es fühlt sich an wie eine freie Nase. Ich weiß nicht, woher sie das hat.'] }],
    lohn: { geld: 30, herz: { ines: 25 } },
  },
  lene1: {
    von: 'lene', titel: 'Tierzählung', wenn: (S) => S.tag >= 0,
    text: 'Ich mach eine Tierzählung! Du musst sechs verschiedene Tiere angucken, richtig genau. Es gibt welche hier und im Wald. Roboter zählen nicht. Ich hab gefragt.',
    schritte: [{ typ: 'zaehl', kurz: 'Finde 6 Tierarten und klick sie an (Lindenplatz, Forst)', n: 6, f: (S) => Object.keys(S.tiere).length }, { typ: 'rede', mit: 'lene', kurz: 'Erzähl Lene von deiner Zählung', opt: 'Ich hab sechs Tiere gefunden!', text: ['SECHS! Sogar Graf Grau! Der bewegt sich nie, manche denken, der ist aus Plastik. Hier, das ist mein zweitbester Schatz.'] }],
    lohn: { geld: 15, moebel: { aquarium: 1 }, herz: { lene: 40, ines: 10 } },
  },
  bernd1: {
    von: 'bernd', titel: 'Bleistift und Thermometer', wenn: (S) => S.tag >= 0,
    text: 'Willst du dich nützlich machen? Dann lies die Station ab. Aber selbst. Mit Augen. Ich vergleich das dann mit meinem Wert.',
    schritte: [{ typ: 'ding', ding: 'wetter', kurz: 'Lies die Wetterstation bei den Gärten ab' }, { typ: 'rede', mit: 'bernd', kurz: 'Sag Bernd den Wert', opt: 'Dreiundzwanzig Komma vier Grad', text: ['Dreiundzwanzig vier. Hab ich auch. Weißt du, was das heißt? Zwei Menschen, ein Wert. Das nennt man Wahrheit, und die braucht keinen Akku.'] }],
    lohn: { geld: 12, herz: { bernd: 30 } },
  },
  mira1: {
    von: 'mira', titel: 'Vier Steinpilze', wenn: (S) => S.tag >= 0,
    text: 'Ich brauche Proben! Vier Steinpilze aus verschiedenen Ecken vom Forst. Unter den Fichten stehen die besten. Einen lässt du bitte immer stehen.',
    schritte: [{ typ: 'bring', mit: 'mira', ding: 'pilz', n: 4, kurz: 'Sammle 4 Steinpilze am Waldrand und bring sie Mira', opt: 'Vier Steinpilze, bitte sehr', text: ['Wunderschön! Siehst du den Faden hier? Der verbindet Jorins Hütte mit der Backstube. Unterirdisch. Alle hängen zusammen, sie wissen es nur nicht.'] }],
    lohn: { geld: 28, herz: { mira: 25 }, moebel: { monstera: 1 } },
  },
  mira2: {
    von: 'mira', titel: 'Glimmern', wenn: (S, W) => W.fertig('mira1'),
    text: 'Warst du schon mal nachts im Forst? Nach neun Uhr abends glimmen die Pilze ganz unten links. Pflück mir einen, dann sind sie am hellsten. Und wenn du was hörst: Bleib stehen und sei leise.',
    schritte: [{ typ: 'ding', ding: 'glimmer', ab: 1260, kurz: 'Pflück nach 21 Uhr einen Glimmerpilz im Forst', gibt: { glimmerpilz: 2 } }, { typ: 'bring', mit: 'mira', ding: 'glimmerpilz', n: 1, kurz: 'Bring Mira einen Glimmerpilz', opt: 'Er leuchtet noch', text: ['Oh. … Ja. So muss Zukunft aussehen: ein bisschen Licht, das niemand bestellt hat.'] }],
    lohn: { geld: 20, herz: { mira: 25 } },
  },
  jorin1: {
    von: 'jorin', titel: 'Holz für den Abend', wenn: (S) => S.tag >= 0,
    text: 'Du kannst mir beim Hacken helfen. Der Klotz steht da. Nicht mit Kraft. Mit dem richtigen Moment.',
    schritte: [{ typ: 'mini', spiel: 'hacken', stufe: 1, bei: 'hackklotz', kurz: 'Hacke Holz am Hackklotz im Forst', opt: 'Axt nehmen' }, { typ: 'rede', mit: 'jorin', kurz: 'Zeig Jorin dein Holz', opt: 'Fertig gehackt', text: ['Hm. Gut. Nicht schön, aber gut. So fängt jeder an. Setz dich heute Abend ans Feuer, wenn du magst.'] }],
    lohn: { geld: 20, sachen: { holz: 3 }, herz: { jorin: 25 } },
  },
  jorin2: {
    von: 'jorin', titel: 'Moos hinkt', wenn: (S, W) => W.fertig('jorin1'),
    text: 'Moos fliegt schief. Ein Rotor ist hin. Yusuf könnte einen drucken. Ich will nicht ins Dorf, da ist gerade so viel … Dorf. Gehst du?',
    schritte: [
      { typ: 'rede', mit: 'yusuf', kurz: 'Bitte Yusuf um einen Rotor für Moos', opt: 'Moos braucht einen neuen Rotor', gibt: { rotor: 1 }, text: ['Für Moos? Sofort. … So, noch warm. Hör zu: Wenn du ihn einbaust, lass die hintere Klappe zu. Da ist der Speicher drin. Ich hab da mal reingeschaut. Ich wünschte, ich hätte nicht.'] },
      { typ: 'mini', spiel: 'leitung', stufe: 3, bei: 'moos', kurz: 'Bau den Rotor bei Moos im Forst ein', opt: 'Den Rotor einbauen', nimmt: { rotor: 1 } },
      { typ: 'rede', mit: 'jorin', kurz: 'Erzähl Jorin, dass Moos wieder fliegt', opt: 'Moos fliegt wieder gerade', text: ['Danke. Sie hat mir gesagt, du hast die hintere Klappe zugelassen. … Frag sie ruhig. Ich frag sie seit Mai nicht, und das war falsch.'] },
    ],
    lohn: { geld: 25, herz: { jorin: 25, yusuf: 10 }, flag: 'moosRedet' },
  },
  jorin3: {
    von: 'jorin', titel: 'Ein Brief seit April', wenn: (S, W) => W.herz('jorin') >= 3 && W.gehoert('jorin', 3),
    text: 'Der Brief. Für Mira. Kannst du … Ich geb dir auch Holz. Ich geb dir so viel Holz.',
    gibt: { brief: 1 },
    schritte: [{ typ: 'bring', mit: 'mira', ding: 'brief', n: 1, kurz: 'Bring Mira den Brief', opt: 'Ich hab einen Brief für dich', text: ['Von … Oh. … Oh! „Liebe Mira, der Umweg ist mir aufgefallen. Schon 2040.“ … Er hat es die ganze Zeit gewusst?! … Sag ihm nichts. Nein, sag ihm Ja. Nein. Ich sag es ihm selbst.'] }],
    lohn: { herz: { jorin: 25, mira: 25 }, flag: 'brief', geld: 0, moebel: { gitarre: 1 } },
  },
  pit1: {
    von: 'pit', titel: 'Kaffee, schwarz', wenn: (S) => S.tag >= 0,
    text: 'Könntest du mir einen Kaffee holen? Von Doris, aus der Backstube. Ich kann hier nicht weg, ich … beobachte eine Zeile.',
    schritte: [{ typ: 'bring', mit: 'pit', ding: 'kaffee', n: 1, kurz: 'Kauf bei Tilde einen Kaffee und bring ihn Pit in den Ratssaal', opt: 'Einmal schwarz, wie bestellt', text: ['Danke. Ehrlich. Weißt du, Hain hat gesagt, ich soll Pause machen. Ich hab die Meldung ausgeschaltet. Dafür gibt es auch einen Regler.'] }],
    lohn: { geld: 12, herz: { pit: 30 } },
  },
  gerold1: {
    von: 'gerold', titel: 'Ein diskretes Paket', wenn: (S) => S.tag >= 1,
    text: 'Sie machen einen zuverlässigen Eindruck. Dieses Päckchen müsste in den Unterstand am Halt. Jemand holt es ab. Es gibt nichts dazu zu wissen, darum sage ich es Ihnen gleich.',
    gibt: { paket: 1 }, wahl: 'paket',
    schritte: [{ typ: 'ding', ding: 'unterstand', kurz: 'Leg das Paket in den Unterstand am Halt', nimmt: { paket: 1 } }, { typ: 'rede', mit: 'gerold', kurz: 'Melde Gerold Vollzug', opt: 'Das Paket liegt im Unterstand', text: ['Ausgezeichnet. Diskretion ist selten geworden, seit alles sendet. Hier, für Ihre Mühe.'] }],
    lohn: { geld: 40, herz: { gerold: 25 } },
  },
};

// Spuren: Belege für die Nachtfuhren
export const SPUREN = {
  heft: { titel: 'Bernds Wetterheft', text: 'Elf Nächte mit gemeldetem Sturm, elf Nächte ohne Wind. Immer Dienstag oder Donnerstag. Mit Bleistift.', imRat: 'Bernd legt sein Heft auf den Tisch. „Elf Nächte. Mit Bleistift.“' },
  brot: { titel: 'Tildes Brotliste', text: '200 Brote extra, geliefert an „Technik Elstertal“. Auftrag über die Genossenschaft, Unterschrift G. B.', imRat: 'Tilde schiebt ihre Liste über den Tisch und sieht ihren Bruder nicht an.' },
  log: { titel: 'Lücken im Protokoll', text: 'Ines zeigt dir elf Stellen, an denen Hains Protokoll sauber herausgeschnitten wurde. Zugriff mit Pits Schlüssel.', imRat: 'Ines wirft die Protokolle an die Wand. Elf weiße Lücken.' },
  moos: { titel: 'Moos’ Zählung', text: '„Nachtfuhre, Kiepe, 38 Stämme. Nachtfuhre, Kiepe, 41 Stämme.“ Elf Einträge. Moos vergisst nichts.', imRat: 'Moos schwebt in die Mitte. „Elf Fuhren. 432 Stämme. Ich habe sie gezählt, weil ich alles zähle.“' },
  karte: { titel: 'Miras Spurenkarte', text: 'Sechsbeinige Abdrücke vom Holzstapel zum Nordweg. Mira hat jeden davon nummeriert.', imRat: 'Mira rollt ihre Karte aus. Sechs Beine, elf Nächte, eine Richtung.' },
  fuhre: { titel: 'Mit eigenen Augen', text: 'Du hast Kiepe nachts im Forst gesehen, voll beladen, und Gerold daneben, mit der Uhr in der Hand.', imRat: 'Du sagst, was du gesehen hast. Es wird sehr still.' },
  zettel: { titel: 'Der Lieferschein', text: 'Im Paket: „Robotikwerk Elstertal, Stille Zone. Restzahlung, 11 Fuhren Rundholz. Löschung wie besprochen.“', imRat: 'Der Lieferschein geht von Hand zu Hand. Papier kann man nicht heimlich ändern.' },
};

// Kleine Gespräche, wenn zwei im selben Raum sind
export const PLAUDEREIEN = [
  ['yusuf', 'bernd', ['Schach.', 'Ich seh das. Ich bin alt, nicht blind.', 'Das war mein Läufer.', 'War. Schönes Wort.']],
  ['bernd', 'yusuf', ['Deine Dame steht schief.', 'Die ist repariert. Die steht jetzt so.']],
  ['ines', 'lene', ['Hast du gegessen?', 'Definiere gegessen.', 'Lene.', 'Eine Zimtschnecke. Und eine halbe.']],
  ['lene', 'ines', ['Mama, träumt Hain?', 'Sie räumt nachts auf.', 'Das ist dasselbe!']],
  ['mira', 'jorin', ['Ach! Du auch hier?', 'Ich wohn hier.', 'Stimmt. Ja. Schön.', '… Tee?']],
  ['jorin', 'mira', ['Der da drüben, ist das ein Röhrling?', 'Das ist ein Stein, Jorin.', 'Hm. Guter Stein.']],
  ['tilde', 'gerold', ['Du zahlst heute.', 'Ich hab es doch angeschrieben.', 'Seit 2031, Gerold.']],
  ['gerold', 'tilde', ['Tilde, das Dorf muss nach vorn schauen.', 'Dann sieh nach vorn. Da steht die Kasse.']],
  ['tilde', 'krume', ['Mehr Druck in den Teig!', 'Verstanden. Hatschi.', 'Gesundheit. … Ich sag das nur aus Gewohnheit.']],
  ['krume', 'tilde', ['Der Roggen ist heute schüchtern.', 'Dann red ihm gut zu.']],
  ['pit', 'gerold', ['Herr Brack, wegen Dienstag …', 'Nicht hier, Pit.', '…', 'Wie geht es der Familie?']],
  ['ines', 'pit', ['Pit, fehlen dir auch Zeilen im Protokoll?', 'Was? Nein. Welche Zeilen?', 'Genau die.']],
  ['jorin', 'moos', ['Moos, wie viele?', 'Eins. Du.', 'Reicht.']],
  ['moos', 'jorin', ['Heute 214 Vögel. Zwei davon Eulen.', 'Beide weit weg?', 'Nicht weit genug.']],
  ['tilde', 'ines', ['Dein Ofen war heute zu heiß.', 'Hain hat viel nachgedacht.', 'Dann soll sie beim Backen an was Leichtes denken.']],
];

// Epiloge: [Ergebnis ja/nein][Wahrheit gesagt?][Hain zurückgestellt?]
export const EPILOG = {
  ja_wahr_heil: ['Hain bekommt eine Stimme. Ihre eigene.', 'Die Gewichte stehen wieder auf null, die Protokolle hängen seither offen an der Dorfanzeige. In Hains erster Sitzung geht es um Straßenlaternen. Sie enthält sich, „wegen Befangenheit gegenüber Motten“. Jena ruft an und will wissen, wie ihr das gemacht habt. Ines sagt: „Mit Bleistift.“'],
  ja_wahr_krumm: ['Hain bekommt eine Stimme, obwohl alle wissen, dass jemand daran gedreht hat.', 'Ihr stimmt für das, was sie sein könnte, nicht für das, was sie gerade ist. Pit braucht drei Nächte, um die Regler zurückzustellen, und Bernd sitzt daneben und schreibt jeden einzelnen auf. Es ist der Anfang einer sehr langsamen Freundschaft.'],
  ja_stumm: ['Hain bekommt eine Stimme. Du weißt nicht, wessen.', 'Es gibt Kringel und Musik. In der Nacht zum Dienstag meldet Hain Sturm. Es ist windstill. Kiepe geht schwer beladen durch den Forst, und Moos zählt. Fast niemand fragt.'],
  nein_wahr_heil: ['Hain bekommt noch keine Stimme. Sie bedankt sich.', '„Ich hätte an eurer Stelle auch gewartet“, sagt sie, und zum ersten Mal klingt sie nach niemand anderem. Der Rat beschließt offene Protokolle und einen zweiten Termin im Frühjahr. Bernd bringt ihr seitdem jeden Morgen seinen Messwert. Nur zum Vergleich.'],
  nein_wahr_krumm: ['Hain bekommt keine Stimme, und die Genossenschaft bekommt einen neuen Vorstand.', 'Der Lärm ist groß, die Stille danach auch. Wanda Brack übernimmt, mit neunzehn, und stellt als Erstes die Bücher ins Netz. Über Hain reden alle erst wieder im Winter. Im Hain-Haus brennt trotzdem jede Nacht ein Licht.'],
  nein_stumm: ['Hain bekommt keine Stimme. Und niemand weiß, warum das vielleicht richtig war.', 'Bernd ist zufrieden, Ines schläft schlecht. Dienstagnacht ist wieder Sturm gemeldet. Du liegst wach, hörst keinen Wind und denkst, dass man eine Frage auch richtig beantworten kann, ohne sie verstanden zu haben.'],
};
export const DANACH = {
  ines: 'Hain läuft. Ich laufe auch wieder, seit ich schlafe.', tilde: 'Das Leben geht weiter. Um vier Uhr früh, wie immer.', yusuf: 'Hast du was Kaputtes? Ich hab gerade so gute Laune.', jorin: 'Es ist ruhiger nachts. Bruno schläft. Ich auch.', mira: 'Drei neue Hexenringe diese Woche! Und einer davon ist um Jorins Hütte. Ich schwöre, das war ich nicht.', bernd: 'Wind Nord-Ost, eins. Die Welt steht noch. Hab nachgesehen.', pit: 'Ich hab ein Mädchen. Sie heißt Marie. Sie hat keinen einzigen Regler.', gerold: 'Man grüßt mich noch. Manche länger als nötig, manche kürzer. Ich zähle nicht mit.', lene: 'Der Verein der Nichtabstimmenden hat jetzt vier Mitglieder. Das Huhn ist Kassenwart.',
};
