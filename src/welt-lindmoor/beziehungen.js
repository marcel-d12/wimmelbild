// Das Beziehungsnetz von Lindmoor (neu), Abschnitt 5 „Entdecken“, siehe docs/LINDMOOR-NEU.md.
//
// Jede Verbindung hat zwei Figuren (a, b), eine Art (ART), was die beiden füreinander sind (als: [was a für b
// ist, was b für a ist]) und einen Satz, der dahintersteckt (text). Im Figurenfenster von a steht dann b mit
// als[1], im Fenster von b steht a mit als[0].
//
//   quellen:  Fadenszenen (faeden.js) und Fundstücke (fundstuecke.js), die zeigen, was die beiden verbindet.
//             Jede gesehene Quelle macht die Verbindung bekannter (Stufe 1 bis 4). Szenen, in denen beide
//             mitspielen, zählen von selbst mit. Und wer eine der beiden verfolgt und die andere eine Weile
//             in der Nähe sieht, hat die beiden „zusammen gesehen“: Auch das zählt einmal.
//   geheim:   was nicht jeder weiß: { text, durch: [Quellen, die es verraten], hinweis: wo man suchen sollte }.
//             Bis dahin steht im Fenster „???“ mit dem Hinweis.
//   verborgen: true heißt, die ganze Verbindung ist geheim (Name, Bild und Art erscheinen erst, wenn eine der
//             Quellen in geheim.durch gesehen ist). nah: true erlaubt, sie auch durch „zusammen gesehen“ zu finden.
//
// Neue Verbindung: unten in BEZIEHUNGEN eintragen (id ist a-b), Figur in NETZ_LAGE setzen, falls sie neu im
// Netz ist. Prüfen: node tools/pruefen.mjs --neu (meldet unbekannte Figuren und Quellen nicht, also im Browser
// das Netz öffnen und nachsehen).

export const ART = {
  familie: { name: 'Familie', farbe: '#e0a128' },
  liebe: { name: 'Liebe', farbe: '#e0569a' },
  freund: { name: 'Freundschaft', farbe: '#3f9f5a' },
  arbeit: { name: 'Arbeit', farbe: '#21909a' },
  streit: { name: 'Streit', farbe: '#c43f3a' },
};
// Stufen: „Wie gut kennst du diese Verbindung?“
export const STUFEN = ['verborgen', 'bekannt', 'gesehen', 'verstanden', 'durchschaut'];

const V = (a, b, art, als, text, extra = {}) => ({ id: a + '-' + b, a, b, art, als, text, quellen: [], ...extra });

export const BEZIEHUNGEN = [
  // ------------------------------------------------ Familie
  V('gerold', 'wanda', 'familie', ['Vater', 'Tochter'], 'Gerold hat Gut Brack für Wanda erhalten. Sie lernt bei Jorin im Wald und kocht abends für zwei.', { quellen: ['so-dorfrat'] }),
  V('tilde', 'gerold', 'familie', ['große Schwester', 'kleiner Bruder'], 'Zwei Kinder von Gut Brack, siebzig Jahre Geschwister. Sie nennt ihn nie Herr Brack.', {
    quellen: ['fr-tilde', 'brotliste'],
    geheim: { text: 'Krume backt in den Fuhrnächten zweihundert Brote mehr, für die Techniker der Stillen Zone. Tilde nimmt Gerolds Geld und fragt nicht.', durch: ['brotliste', 'fr-tilde'], hinweis: 'Dienstag oder Freitag in der Backstube, oder Freitagmittag, wenn Gerold Brot kauft' },
  }),
  V('hanne', 'ruben', 'familie', ['Mutter', 'Sohn'], 'Hanne hat Ruben allein großgezogen. Er trinkt jeden Mittwoch bei ihr Tee, auch wenn sie es nicht merkt.', { quellen: ['mi-hanne'] }),
  V('ruben', 'tobi', 'familie', ['Papa', 'Sohn'], 'Tobi wohnt im Wechsel bei Ruben und Mira. Auf Rubens Tasse steht „Bester Papa“.', {
    quellen: ['sa-biergarten', 'so-tobi'],
    geheim: { text: 'Ruben weiß seit Tobis Geburt, dass er nicht der leibliche Vater ist. Er hat es nie gesagt, auch Tobi nicht.', durch: ['sa-biergarten', 'sa-linde'], hinweis: 'Samstag, spät abends im Biergarten' },
  }),
  V('mira', 'tobi', 'familie', ['Mutter', 'Sohn'], 'Montag bis Mittwoch wacht Tobi bei Mira auf. Sein Greifarm sortiert ihre Pilze, sehr langsam.', { quellen: ['sa-linde'] }),
  V('hanne', 'tobi', 'familie', ['Oma', 'Enkel'], 'Tobi darf am Sonntag zum ersten Mal abstimmen, und Hanne leitet die Sitzung.', {
    quellen: ['so-dorfrat'],
    geheim: { text: 'Hanne ahnt seit Jahren, dass Tobi nicht Rubens Kind ist. Als sie ihn neben dem Prüfer sitzen sieht, muss sie sich setzen.', durch: ['mi-hanne', 'fotoalbum'], hinweis: 'Mittwoch im Gasthaus, oder in Hannes Schrank' },
  }),
  V('aurel', 'tobi', 'familie', ['leiblicher Vater', 'Sohn'], 'Tobi findet den Prüfer sofort großartig. Keiner von beiden weiß am Anfang, wer der andere ist.', {
    verborgen: true, quellen: ['mi-tobi', 'so-tobi'],
    geheim: { text: 'Tobi ist Aurels Sohn, aus dem Sommer 2027. Aurel erfährt es am Samstag von Mira, Tobi fragt ihn am Sonntag selbst.', durch: ['sa-linde', 'so-tobi', 'pruefbericht'], hinweis: 'Samstagnachmittag unter der Linde' },
  }),
  V('gitte', 'selma', 'familie', ['Mutter', 'Tochter'], 'Mutter und Tochter. Ihre Schachpartie läuft seit drei Wochen, per Foto, Gitte zieht jeden Morgen um sieben.'),
  V('bernd', 'jonte', 'familie', ['Opa', 'Enkel'], 'Jonte wohnt bei Bernd. Er hat ihm eine neue Matratze aufgedrängt, Bernd hat ihm das Wetterheft gezeigt.'),
  V('ines', 'lene', 'familie', ['Mutter', 'Tochter'], 'Lene macht am Küchentisch Hausaufgaben und schreibt nebenbei den Lindmoor-Funk.', { quellen: ['funkentwurf'] }),
  V('kalle', 'wanda', 'familie', ['Patenonkel', 'Patenkind'], 'Kalle hat Wanda das Fahrradfahren beigebracht, auf dem Hof von Gut Brack.'),

  // ------------------------------------------------ Liebe
  V('pit', 'imke', 'liebe', ['Ehemann', 'Ehefrau'], 'Imke ist im achten Monat. Der Kinderwagen steht noch im Karton.', {
    quellen: ['sa-pit', 'sa-geburt', 'mietvertrag'],
    geheim: { text: 'Pit verheimlicht Imke den Handel mit Gerold, bis Samstag beim Abendessen.', durch: ['sa-pit', 'mietvertrag'], hinweis: 'Samstagabend bei Sanders am Esstisch' },
  }),
  V('selma', 'yusuf', 'liebe', ['Partnerin', 'Partner'], 'Seit 2039 ein Paar. Unter seinem Kissen liegt ein Schraubenzieher, und sie weiß, wie er da hinkommt.'),
  V('mira', 'ruben', 'liebe', ['Ex-Frau', 'Ex-Mann'], 'Seit 2038 geschieden, sie wohnen an entgegengesetzten Enden der Dorfstraße. Tobi pendelt.', { quellen: ['mo-tablett'] }),
  V('kalle', 'wiebke', 'liebe', ['Ex-Mann', 'Ex-Frau'], 'Seit 2036 geschieden. Sie grüßen sich am Holzhof, mehr nicht.', {
    quellen: ['fr-fuhre', 'nachtzuschlag'],
    geheim: { text: 'Beide arbeiten nachts für Gerold, er am Kran, sie in der Dispo, und keiner redet darüber.', durch: ['fr-fuhre'], hinweis: 'Freitag kurz vor Mitternacht am Holzhof' },
  }),
  V('mira', 'jorin', 'liebe', ['Nachbarin mit Pilzen', 'Waldnachbar'], 'Mira tauscht Pilze gegen Feuerholz und traut sich nicht, Jorin zum Lindenfest einzuladen.', {
    quellen: ['mira-pilze'],
    geheim: { text: 'Mira ist in Jorin verliebt. Sie macht jeden Tag den Umweg zu seiner Hütte, Ines drängt sie, ihn endlich einzuladen.', durch: ['mira-pilze', 'mo-schrank'], hinweis: 'jeden Vormittag an Jorins Hütte' },
  }),
  V('mira', 'aurel', 'liebe', ['erste Liebe', 'erste Liebe'], 'Sommer 2027, unter der Linde. Dann ging er nach Zürich.', {
    verborgen: true, quellen: ['mo-tablett', 'sa-linde', 'pruefbericht'],
    geheim: { text: 'Aurel war 2027 Miras erste Liebe. Als sie ihn nach fünfzehn Jahren im Gasthaus sieht, fällt ihr das Tablett aus der Hand.', durch: ['mo-tablett', 'sa-linde', 'pruefbericht'], hinweis: 'Montag mittags im Gasthaus' },
  }),
  V('wanda', 'jonte', 'liebe', ['Freundin, heimlich', 'Freund, heimlich'], 'Gerolds Tochter und der Enkel seines ältesten Rivalen. Jeden Morgen stehen sie „zufällig“ am Waldrand.', {
    verborgen: true, nah: true, quellen: ['fr-waldrand', 'funkentwurf'],
    geheim: { text: 'Wanda und Jonte sind heimlich zusammen. Unter Wandas Bett liegen Briefe von J., mit Bleistift.', durch: ['fr-waldrand', 'funkentwurf'], hinweis: 'morgens am Waldrand, oder Freitagnachmittag, wenn Lene dort eine Geschichte sucht' },
  }),
  V('paul', 'sanne', 'liebe', ['Mann', 'Frau'], 'Zwei Wanderer aus Leipzig mit einer Karte von 2019. Er schnarcht, sie lacht darüber.', { quellen: ['do-holzhof', 'do-zimmer', 'so-fest'] }),

  // ------------------------------------------------ Freundschaft
  V('ines', 'mira', 'freund', ['beste Freundin', 'beste Freundin'], 'Ines drängt Mira jeden Tag, Jorin zum Fest einzuladen. Auf ihrem Kühlschrank steht „Mira + J.?“.', { quellen: ['mo-tablett', 'mo-schrank'] }),
  V('kalle', 'bernd', 'freund', ['Skatbruder', 'Skatbruder'], 'Jeden Donnerstagabend Skat, seit 1998. Bernd gibt, Kalle verliert.', {
    quellen: ['mi-streit', 'do-skat'],
    geheim: { text: 'Bernd hat Kalle nachts am Holzhof gesehen und weiß, dass er für Gerold lädt. Kalle schwört beim Wetterheft, aufzuhören.', durch: ['mi-streit', 'do-skat'], hinweis: 'Mittwoch am Stammtisch oder Donnerstagabend auf Bernds Gartenbank' },
  }),
  V('kalle', 'ruben', 'freund', ['Stammgast', 'Wirt'], 'Kalle sitzt jeden Abend außer donnerstags am Stammtisch, rechts von Gerold.'),
  V('gitte', 'yusuf', 'freund', ['Schachgegnerin', 'Schachgegner'], 'Jeden Nachmittag Schach vor dem Café. Gitte bekommt den Kaffee umsonst und verliert nie absichtlich.', { quellen: ['fr-schach'] }),
  V('gitte', 'bernd', 'freund', ['Mitspielerin', 'Kiebitz'], 'Bernd schaut beim Schach zu und weiß es immer besser. Gitte lässt ihn.', { quellen: ['fr-schach'] }),
  V('finn', 'tobi', 'freund', ['„finn_a“', '„tobi_baut“'], 'Sie spielen abends online zusammen.', {
    quellen: ['simulation'],
    geheim: { text: 'Tobi weiß nicht, dass „finn_a“ im selben Dorf über dem Café wohnt. Am Freitag schickt Finn ihm einen Ausschnitt seiner Simulation.', durch: ['simulation'], hinweis: 'auf Finns Bildschirmen über dem Café' },
  }),
  V('lene', 'tobi', 'freund', ['Mitschülerin', 'Mitschüler'], 'Zwei von sieben Kindern der Dorfschule. Tobi verteilt am Sonntag Lenes Sonderausgabe.', { quellen: ['so-fest'] }),
  V('lene', 'wanda', 'freund', ['Mitwisserin', 'Nachbarin'], 'Lene hat Wanda und Jonte am Waldrand erwischt und hält dicht, bis Sonntag.', {
    verborgen: true, quellen: ['fr-waldrand', 'funkentwurf'],
    geheim: { text: 'Lene weiß von Wanda und Jonte. Sie hat einen Artikel geschrieben und schickt ihn nicht ab.', durch: ['fr-waldrand', 'funkentwurf'], hinweis: 'Freitagnachmittag am Waldrand' },
  }),

  // ------------------------------------------------ Arbeit und Abhängigkeit
  V('pit', 'gerold', 'arbeit', ['Mieter', 'Vermieter (Genossenschaft)'], 'Sanders wohnen im Haus der Genossenschaft. Pit betreut nebenbei Hain.', {
    quellen: ['fr-pit', 'mietvertrag', 'geloescht', 'so-dorfrat'],
    geheim: { text: 'Pit hat Hains Gewichtung für Gerold verstellt: Sturmwarnung in den Fuhrnächten, Stimme für die Genossenschaft. Dafür zahlen Sanders die halbe Miete.', durch: ['fr-pit', 'mietvertrag', 'sa-pit', 'so-dorfrat'], hinweis: 'Freitagvormittag in Pits Arbeitszimmer' },
  }),
  V('kalle', 'gerold', 'arbeit', ['Kranführer', 'Vorstand'], 'Am Stammtisch sitzt Kalle rechts von Gerold. Er ist gegen jede KI-Stimme, Gerold dafür.', {
    quellen: ['mo-stammtisch', 'di-mittag', 'umschlag', 'so-dorfrat'],
    geheim: { text: 'Kalle lädt nachts mit dem Kran das Holz für Gerolds Fuhren in die Stille Zone, bar bezahlt. Er finanziert damit die Roboter, die ihn ersetzt haben.', durch: ['umschlag', 'mi-streit', 'fr-fuhre', 'so-dorfrat'], hinweis: 'am Tag nach einer Fuhrnacht auf Kalles Küchentisch' },
  }),
  V('wiebke', 'gerold', 'arbeit', ['Nachtdisponentin', 'Vorstand'], 'Wiebke plant die Fuhren der Genossenschaft, nachts, von ihrem Schreibtisch aus.', {
    quellen: ['nachtzuschlag', 'so-dorfrat'],
    geheim: { text: 'Wiebke läuft die Nachtfuhren mit und weiß, dass sie an der Grenze der Stillen Zone enden. Dafür gibt es einen Nachtzuschlag, bar.', durch: ['nachtzuschlag', 'so-dorfrat'], hinweis: 'am Morgen nach einer Fuhrnacht am Holzhof' },
  }),
  V('ruben', 'gerold', 'arbeit', ['Wirt', 'Geldgeber'], 'Gerold hat Ruben das Gasthaus finanziert. Ruben sammelt Stimmen für Hain.'),
  V('jorin', 'gerold', 'arbeit', ['Waldpfleger', 'Vorstand'], 'Jorin pflegt den Forst der Genossenschaft, mit Bruno und der Wechselparzelle.', {
    quellen: ['sa-teich', 'zaehler'],
    geheim: { text: 'Jorin weiß seit Mai, was Moos aufgezeichnet hat. Er schweigt, weil Gerold ihm sonst Bruno und die Parzelle nimmt.', durch: ['sa-teich', 'zaehler'], hinweis: 'Samstagabend an der Hängematte am Teich' },
  }),
  V('ines', 'gerold', 'arbeit', ['Treuhänderin von Hain', 'Vorstand'], 'Ines wartet Hain. Ihre Stelle bezahlt die Genossenschaft.', {
    quellen: ['mo-schrank', 'geloescht'],
    geheim: { text: 'Ines sieht in den Protokollen die nächtlichen Löschungen von „gb-verwaltung“ und schweigt, weil ihre Stelle an Gerold hängt.', durch: ['geloescht', 'mo-schrank'], hinweis: 'ab Mittwoch im Hain-Haus, Schrank 2' },
  }),
  V('yusuf', 'gerold', 'arbeit', ['Pächter des Cafés', 'Vermieter (Genossenschaft)'], 'Das Reparatur-Café gehört der Genossenschaft. Yusuf zahlt pünktlich und sagt wenig.'),
  V('selma', 'gerold', 'arbeit', ['Hausärztin', 'Patient'], 'Selma ist die Dorfärztin, auch für Gerold.', {
    quellen: ['akte', 'so-dorfrat'],
    geheim: { text: 'Selma kennt Gerolds Diagnose aus Jena. Er hat noch Monate, nicht Jahre. Schweigepflicht.', durch: ['akte', 'so-dorfrat'], hinweis: 'werktags in der Gesundheitsstation, im verschlossenen Schrank' },
  }),
  V('yusuf', 'moos', 'arbeit', ['Mechaniker', 'Kunde'], 'Yusuf wartet Moos einmal im Jahr, zuletzt im Juli.', {
    quellen: ['zaehler'],
    geheim: { text: 'Yusuf hat bei der Wartung die Aufnahmen der Nachtfuhren gesehen. Er schweigt, weil sein Café der Genossenschaft gehört.', durch: ['zaehler'], hinweis: 'ab Donnerstag in Jorins Hütte' },
  }),
  V('yusuf', 'finn', 'arbeit', ['Vermieter', 'Mieter'], 'Finn wohnt über der Werkstatt, mit eigener Tür zur Dorfstraße. Er verlässt sie fast nur für Pakete.'),
  V('wanda', 'jorin', 'arbeit', ['Azubi', 'Ausbilder'], 'Wanda lernt Forstwirtin bei Jorin. Über ihrem Schreibtisch hängt ein Foto von ihm und Bruno.'),
  V('kalle', 'jonte', 'arbeit', ['Kranlehrer', 'Lehrling'], 'Kalle bringt Jonte das Kranfahren bei und schimpft dabei auf Roboter.'),
  V('pit', 'finn', 'arbeit', ['Kollege', 'Kollege'], 'Beide im Homeoffice. Finn fragt Pit nach Hains Schnittstellen.', { quellen: ['simulation'] }),
  V('tilde', 'krume', 'arbeit', ['Bäckermeisterin', 'Bäckerroboter'], 'Tilde und Krume backen seit 2036 zusammen. Krume prüft den Teig jede Stunde, Tilde einmal, mit dem Finger.', {
    quellen: ['brotliste'],
    geheim: { text: 'In den Fuhrnächten backt Krume zweihundert Roggen extra, Abholung 3:30 am Holzhof.', durch: ['brotliste'], hinweis: 'Dienstag oder Freitag in der Backstube' },
  }),
  V('wiebke', 'kiepe', 'arbeit', ['Disponentin', 'Lastenroboter'], 'Wiebke plant Kiepes Routen und Akkus.', {
    quellen: ['zaehler', 'nachtzuschlag'],
    geheim: { text: 'In den Fuhrnächten trägt Kiepe das Holz bis an die Grenze der Stillen Zone.', durch: ['zaehler'], hinweis: 'ab Donnerstag in Jorins Hütte' },
  }),
  V('jorin', 'moos', 'arbeit', ['Erbauer', 'Hüterdrohne'], 'Jorin hat Moos gebaut. Moos zählt jedes Lebewesen im Forst.', {
    quellen: ['sa-teich', 'zaehler', 'do-jorin'],
    geheim: { text: 'Moos hat jede Nachtfuhre gezählt. Jorin weiß es und hat ihn schweigen lassen, bis Moos selbst Hanne schreibt.', durch: ['sa-teich', 'zaehler'], hinweis: 'Samstagabend am Teich' },
  }),
  V('jorin', 'bruno', 'arbeit', ['Waldpfleger', 'Rückeroboter'], 'Bruno zieht die Stämme aus dem Wald. Er gehört der Genossenschaft, nicht Jorin.'),
  V('selma', 'imke', 'arbeit', ['Ärztin', 'Patientin'], 'Selma hat gesagt: ab dem siebten Monat auf der linken Seite schlafen.', { quellen: ['sa-geburt'] }),
  V('sanne', 'imke', 'arbeit', ['Hebamme', 'Gebärende'], 'Die Wanderin ist Hebamme und schläft zufällig im Gasthaus, als das Kind kommt.', {
    verborgen: true, quellen: ['sa-geburt'],
    geheim: { text: 'Sanne aus Leipzig ist Hebamme. In der Nacht zum Sonntag holt sie Imkes Tochter auf die Welt.', durch: ['sa-geburt'], hinweis: 'in der Nacht zum Sonntag bei Sanders' },
  }),
  V('adomeit', 'lene', 'arbeit', ['Lehrerin', 'Schülerin'], 'Frau Adomeit unterrichtet sieben Kinder in einem Raum. Lene begründet jeden Frosch.'),
  V('moos', 'hanne', 'arbeit', ['Briefschreiber', 'Vorleserin'], 'Moos schreibt der Moderatorin des Dorfrats einen Brief. Hanne liest ihn am Sonntag vor.', {
    verborgen: true, quellen: ['sa-teich', 'so-dorfrat'],
    geheim: { text: 'Moos hat Hanne geschrieben: „Elf Fuhren seit Mai. Ohne Sturm.“ Nach dem Gesetz der Mitsprache darf der Wald im Dorfrat sprechen.', durch: ['sa-teich', 'so-dorfrat'], hinweis: 'Samstagabend am Teich' },
  }),

  // ------------------------------------------------ Der Prüfer
  V('aurel', 'ruben', 'arbeit', ['Gast in Zimmer 1', 'Wirt'], 'Ruben gibt dem Prüfer das Zimmer mit dem Blick auf die Mülltonnen.', {
    quellen: ['mo-tuer', 'sa-biergarten'],
    geheim: { text: 'Ruben bedient jeden Abend den Mann, vor dem er sich fürchtet: Tobis leiblichen Vater.', durch: ['sa-biergarten'], hinweis: 'Samstag, spät abends im Biergarten' },
  }),
  V('aurel', 'ines', 'arbeit', ['Prüfer', 'Treuhänderin'], 'Ines schließt dem Prüfer die Schränke auf. Sie zeigt ihm das Protokoll, fast alles.', { quellen: ['mo-schrank'] }),
  V('aurel', 'hanne', 'arbeit', ['Prüfer', 'Moderatorin'], 'Aurel befragt Hanne zum Antrag, den sie selbst geschrieben hat.', { quellen: ['di-saal', 'so-dorfrat'] }),
  V('aurel', 'bernd', 'arbeit', ['Prüfer', 'Zeuge mit Heft'], 'Bernd bringt dem Prüfer sein Wetterheft. Ilse fotografiert die Seiten.', { quellen: ['di-saal', 'wetterheft'] }),
  V('aurel', 'kalle', 'arbeit', ['Prüfer', 'der Mann ohne KI'], 'Kalle fragt den Prüfer, ob er ihn auch prüft. Und sagt ihm, wen er fragen soll.', { quellen: ['mo-stammtisch', 'di-mittag'] }),
  V('aurel', 'gerold', 'arbeit', ['Prüfer', 'Vorstand'], 'Gerold begrüßt den Prüfer: „Wer nichts zu verbergen hat, freut sich über einen Prüfer.“', { quellen: ['mo-stammtisch', 'di-mittag', 'so-dorfrat'] }),

  // ------------------------------------------------ Streit
  V('bernd', 'gerold', 'streit', ['alter Rivale', 'alter Rivale'], 'Öffentlich spinnefeind, seit Gerold 2031 Bernds Wiese in die Genossenschaft geholt hat. Nie im selben Raum.', { quellen: ['wetterheft'] }),
  V('kalle', 'krume', 'streit', ['Kunde wider Willen', 'Bäckerroboter'], 'Kalle kauft aus Prinzip kein Brot, das ein Roboter geknetet hat.', {
    quellen: ['sa-brot'],
    geheim: { text: 'Jeden Morgen liegt ein Leberwurstbrot vor Kalles Tür, und er isst es. Am Samstag kauft er es zum ersten Mal selbst.', durch: ['sa-brot'], hinweis: 'Samstagfrüh in der Backstube' },
  }),
  V('aurel', 'jorin', 'streit', ['Prüfer, unerwünscht', 'schickt ihn weg'], '„Hier wird nicht geprüft. Hier wird Holz gemacht.“', { quellen: ['do-jorin'] }),
];

// Wo jede Figur im Netz steht (Prozent der Breite und Höhe). Gerold in der Mitte, links der Forst,
// rechts die Familie Voss, unten die Nacht am Holzhof, oben das Café und die Gärtnerei.
export const NETZ_LAGE = {
  gerold: [50, 47],
  moos: [7, 30], jorin: [17, 46], bruno: [6, 60], wanda: [29, 57],
  aurel: [67, 11], hanne: [87, 18], ruben: [74, 33], tobi: [92, 44], mira: [79, 58],
  ines: [66, 72], lene: [82, 82], adomeit: [94, 93],
  kalle: [40, 79], wiebke: [55, 88], kiepe: [70, 94], jonte: [24, 86], bernd: [11, 80], krume: [29, 30], tilde: [37, 41],
  pit: [37, 17], imke: [22, 11], sanne: [8, 7], paul: [6, 19], selma: [46, 31], yusuf: [58, 22], finn: [50, 6], gitte: [61, 4],
};

// Wann Spur das Geheimnis einer Figur kennt (Steckbrief im Reiter „Beziehungen“): eine dieser Quellen genügt
export const GEHEIMNIS_DURCH = {
  gerold: ['geloescht', 'so-dorfrat'], wanda: ['fr-waldrand', 'funkentwurf'], gitte: ['fr-schach'], mira: ['sa-linde', 'pruefbericht'],
  tobi: ['mi-tobi', 'so-tobi'], kalle: ['umschlag', 'mi-streit', 'fr-fuhre'], wiebke: ['nachtzuschlag', 'fr-fuhre'], tilde: ['brotliste', 'fr-tilde'],
  finn: ['simulation'], yusuf: ['zaehler'], selma: ['akte'], hanne: ['mi-hanne', 'fotoalbum'], ines: ['geloescht'], lene: ['fr-waldrand', 'funkentwurf'],
  ruben: ['sa-biergarten'], aurel: ['sa-linde', 'pruefbericht'], bernd: ['wetterheft', 'di-saal'], jonte: ['fr-waldrand', 'funkentwurf'],
  pit: ['fr-pit', 'mietvertrag', 'sa-pit'], imke: ['sa-pit', 'sa-geburt'], jorin: ['sa-teich', 'zaehler'], moos: ['sa-teich', 'zaehler'],
};
// Für Figuren aus dem alten Forst, deren Steckbrief kein Geheimnis hat
export const GEHEIMNIS_TEXT = {
  jorin: 'Weiß seit Mai, was Moos aufgezeichnet hat. Schweigt, weil Gerold ihm sonst Bruno und die Parzelle nimmt.',
  moos: 'Hat jede Nachtfuhre gezählt. Nach dem Gesetz der Mitsprache darf er im Dorfrat aussagen, und am Samstag entscheidet er sich dafür.',
};
