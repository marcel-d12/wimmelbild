# Bauplan „Was die Eiche weiß“

Figuren, Zeiten, Orte und Tätigkeiten der zweiten Ausbaustufe stehen in [NEUE-ZEITEN.md](NEUE-ZEITEN.md), Welt, neue Orte und Sprachregeln der dritten in [WELT-2042.md](WELT-2042.md).

> Plan vom Baubeginn. Wo Zeiten oder Orte abweichen, gelten die Drehbücher in `buch/` und `js/orte.js`.

Interaktives Wimmelbild im Stil des Weihnachtscafés Fuchsbau: isometrische Pixel-Art, Kachel 64 x 32, Figuren rund 90 Pixel hoch,
schwarze 1-Pixel-Kontur, dichte liebevolle Details, warmes Licht. Alles wird per Code gezeichnet. Keine Bilder, keine Bibliotheken, kein Build.
Klassische Skripte (kein `import`), jede Datei ein globales Objekt oder reine Daten. Kommentare und Bezeichner deutsch, dichter Stil wie im Bestand.
Geschichte und Figuren: [GESCHICHTE.md](GESCHICHTE.md). Lageplan mit allen Ortsnamen: `js/orte.js`.

## Kern (fertig)

- `px.js` Zeichnen: `obj(flags, gruppe)` beginnt ein Objekt (eigene Kontur). Dann `box, top, sideY, sideX, slope, lathe, ball, line, leaf, foliage, vine, frond, sprite, put`.
  Koordinaten x, y in Kacheln, z in Pixeln. Texturen sind Farben oder Funktionen `(u, v, W, H) => Farbe` (−1 = durchsichtig).
  Flaggen: `NOLINE` ohne Kontur, `FLOOR` flacher Boden, wirft keinen Schatten, `GLOW` leuchtet selbst (nach Lichtgruppe), `FAR` Entferntes im Dunst, `IN` im Haus,
  `LAUB` wiegt sich im Wind und lässt Licht darunter durch, `WASSER` Teich. `PX.immer(flag)` gilt für alle folgenden Objekte. `PX.info(name, text)` macht alles Folgende anklickbar, `PX.info(null)` beendet das.
  `PX.model(w, h, ax, ay, fn)` rendert ein bewegliches Ding als Sprite; in `fn` wird um (0,0) herum gezeichnet, (ax, ay) ist der Fußpunkt im Sprite.
- `kit.js` Baukasten: Muster (`planks, vplank, brick, grain, plaid, frame`), Möbel (`chair, rtable, sofa, armchair, lowtable, bench, rug, bookstack, shelfY`), Pflanzen, `fir`, Lampen, Krüge, Körbe.
  Sammelt: `Kit.block(x0,y0,x1,y1,l)` Hindernis fürs Wegenetz, `Kit.light(x,y,z,r,farbe,stärke,gruppe)` (r in Kacheln), `Kit.halo(x,y,z,r,farbe,stärke,gruppe)` (r in Pixeln), `Kit.bulb(x,y,z,farbe,größe,gruppe)` Lichterkette.
- `licht.js` Tageslicht, wandernde Schatten, Lampen. Lichtgruppen: `haus, kerze, laterne, feuer, fest, zelt, kocher, technik`. Neue: `Licht.gruppe(name, (tag, minute) => 0..1)`. Lampen nicht selbst hell malen, sondern `obj(PX.GLOW, 'gruppe')`.
- `wetter.js` Wolken, Regen, Nebel, Wind, Blitze je Tag. `weg.js` Wegenetz: `Weg.pfad([[x,y],…], breite)` bevorzugter Weg, `Weg.hoehen.push([x0,y0,x1,y1,z,l])` erhöhter Boden (Steg, Bühne), `Weg.boden.push([x0,y0,x1,y1,l])` begehbare Fläche oben, `Weg.treppen.push({a:[x,y,l], b:[x,y,l], art:'treppe'|'leiter'})`.
- `buch.js` Drehbuch, siehe unten. `dinge.js` zeitabhängige Dinge (`Ding.neu`, `Ding.ab/bis/zwischen/taeglich`). `szene.js` Reihenfolge. `bild.js` Bildaufbau, `Uhr`, `Kamera`, Anklicken; gemalt wird im Helfer `arbeiter.js` (siehe README).
- Prüfen: Server `python3 -m http.server 8140` läuft im Repo. `NODE_PATH=$(npm root -g) node wald/tools/foto.mjs ziel.png tag zeit zoom ort breite hoehe "js"`; `NUR=Land,Huette` baut nur Teile (viel schneller). Bilder nur in den Scratchpad legen und ansehen.

## Wer baut was

| Datei | Globales Objekt | Inhalt |
|---|---|---|
| `land.js`, `baeume.js`, `himmel.js` | `Land`, `Baeume`, `Himmel` | Boden, Pfade, Wald ringsum, Eiche, Buche, Waldboden-Details; Hügel, Lindmoor am Horizont, Wolken, Sterne, Mond |
| `huette.js` | `Huette` | aufgeschnittene Hütte mit zwei Ebenen |
| `platz.js`, `zeitdinge.js` | `Platz`, – | Holzplatz, Garten, Festplatz, Bienen, Hochsitz, Wetterstation, Messknoten, Zelt, Dorfanzeige; alles, was sich über die Woche ändert |
| `teich.js`, `luft.js` | `Teich`, `Wasser`, `Luft` | Teich, Steg, Boot, Schilf; Wasserbewegung, Regen, Nebel, Rauch, Glühwürmchen, Falter, Blätter |
| `leute.js`, `besetzung.js`, `tun.js` | `Leute`, – | Aussehen aller Menschen, neue Posen und Gegenstände, menschliche Tätigkeiten |
| `tiere.js` | `Wesen` | Tiere und Maschinen: Aussehen, Tätigkeiten, `Buch.figur`-Einträge und Wochenpläne |
| `buch/tag*.js` | – | Tagespläne, Gespräche, Fälle |
| `ui.js`, `ui.css`, `ton.js` | `UI`, `Ton` | Bedienung, Sprechblasen, Karten, Zeitleiste, Geräusche und Musik |

Jede Datei gehört genau einer Person. Nicht in fremde Dateien schreiben. Im eigenen Gebiet dürfen Koordinaten in `orte.js` angepasst werden (nur die eigenen Zeilen, Namen behalten).
Echte Fehler im Kern darf man mit einer kleinen Änderung beheben, wenn man sie im Bericht nennt. Kein `git`.
Während gebaut wird, sind andere Dateien halb fertig. Fehler aus fremden Dateien ignorieren.

## Drehbuch

```js
Buch.plan('jorin', 0, [                       // Tag 0 = Montag … 6 = Sonntag, oder 'alle' als Grundplan (ein genauer Tag ersetzt ihn)
  ['5:00', 'bett', 'schlaeft'],               // erster Eintrag immer 5:00
  ['5:50', 'waschbecken', 'waescht'],
  ['6:15', 'bank.1', 'trinkt', { text: 'trinkt Kaffee und zählt die Bäume' }],     // text überschreibt die Beschreibung
  ['7:10', 'saegebock', 'saegt'],
  ['9:40', 'eiche.vor', 'gruebelt', { traegt: 'axt', eilig: 1, dir: 3, versatz: [.4, 0] }],   // traegt: beim Gehen in der Hand
  ['12:00', null, 'isst'],                    // null = hier bleiben
]);
Buch.szene(0, '9:45', 'jorin viktor klinge', [ 'viktor: Schönes Stück.', 'jorin: Steht nicht rum. Steht da.', '(jorin) Vierhundert Jahre, und er sagt Stück.', 'klinge: 412 Jahre, plus minus sechs.' ]);
Buch.denk(0, '7:20', 'jorin', 'Der dritte Zahn klemmt wieder.');
Buch.fall(0, { titel: 'Die Fremde am Teich', frage: 'Wer zeltet da?', spuren: [['7:05', 'Ein gelbes Zelt, gestern war es noch nicht da.', 'zelt.vor'], …], loesung: ['18:40', '…', 'runa'] });
Buch.marke(0, '6:50', 'Etwas Glänzendes verschwindet', 'glitz');
```

- Bei der angegebenen Uhrzeit geht die Figur los, die Tätigkeit beginnt mit der Ankunft. Gehen kostet etwa 1 Stunde je 80 Kacheln (1,7 Kacheln je Sekunde, 47 Sekunden je Stunde), quer über die Lichtung also rund 25 Minuten.
- `zelt.innen`, `bau`, `rand.*` verstecken die Figur. Wer kommt, beginnt um 5:00 am `rand.*` und geht abends dorthin zurück. Wo ein Tag endet, beginnt der nächste.
- `{ folgt: 'lotte', abstand: 1.5, dx: .5, dy: .3 }` lässt eine Figur hinter einer anderen herlaufen (Tiere, Drohnen, Kinder, Paare).
- Eine Sprechzeile dauert 0,9 s + 0,056 s je Zeichen. Sechs Zeilen brauchen rund 20 s, also 25 Minuten auf der Uhr. Zeilen unter 90 Zeichen halten. Pro Szene 3 bis 8 Zeilen. In der Szene müssen alle schon da sein und stehen.
- Sprechblasen und Gedanken sieht man nur bei der Figur, der man folgt (und bei ihren Gesprächspartnern). Deshalb soll jede Figur jeden Tag, an dem sie da ist, mehrere Gespräche oder Gedanken haben.
- Stimmen ohne Körper: `linde` (bei Jorin), `klinge` (bei Viktor), `hain` (Dorfanzeige `anschlag`), `funk` (Lindmoor-Funk aus dem Küchenradio).
- Prüfen: `node wald/tools/foto.mjs x.png 0 9:00 1 "" 800 600 "Buch.pruefen(0)"` muss eine leere Liste liefern.

### Tätigkeiten (alle in `tun.js`)

Allgemein: `steht, wartet, schaut, sitzt, ruht, schlaeft, gaehnt, redet, hoertzu, lacht, winkt, zeigt, nickt, gruebelt, sucht, versteckt, trinkt, isst, liest, schreibt, notiert, tablet, handy, foto, streichelt, umarmt, klatscht, jubelt, prostet, tanzt, singt, pfeift, weint, meldet (Hand hoch), verteilt, kniet, spielt`
Arbeit: `kocht, spuelt, waescht, klo, fegt, saegt, hackt, stapelt, haemmert, misst (Zollstock), schraubt, malt, haengt (Girlande aufhängen), giesst, pflanzt, sammelt, erntet, imkert, streut, bindet (Kranz), graebt, zeltet (Zelt aufbauen), bohrt (Bodenprobe), klopft (an den Stamm), horcht (Stethoskop), leuchtet (Laterne halten), klettert, fernglas, angelt (opt.fang: 'stiefel'|'stiefel2'|'kanne'|'barsch'|'ente'|'hecht'), waesche`
Musik: `gitarre, akkordeon, bass, trompete`. Gestimmt wird mit `gitarre`.
Tiere und Maschinen (`tiere.js`): `sitzt, schlaeft, frisst, putzt, ruft, spaeht, klaut, huepft, tollt, schwimmt, taucht, jagt, laedt, traegt, stillsteht, schwebt, scannt, sprueht`
Gegenstände für `traegt`/`item`: `mug, axt, saege, log, korb, brot, honig, brief, laterne, buch, tablet, klemmbrett, koffer, brett, hammer, zollstock, giesskanne, angel, gitarre, akkordeon, bass, trompete, topf, teller, kuchen, girlande, fernglas, lupe, karte, rucksack, blume, dose, schluessel, glocke, baby, sieb, spaten, decke, kerze`

## Was sich über die Woche ändert (`zeitdinge.js`, Szenen beziehen sich darauf)

- Zelt: Rand Mo 6:20, Aufbau ab 6:40, steht ab 7:05 bis Woche Ende. In der Montagnacht vor 6:20 ist die Wiese leer. Kochtopf täglich 7:10 bis 8:00 und 18:15 bis 20:30 (nicht Sa).
- Bühne: Mo Balkenstapel und Eckpfosten, Di Unterbau, Mi Bodenbretter, Do Rückwand, Fr Dach und Lichterketten, Sa Wimpel (vor dem Sturm abgenommen 18:30), So alles geschmückt. Tafeln: Mo eine, ab Mi zwei, So gedeckt mit Blumen, Kuchen, Krügen.
- Lichterketten zwischen Bühne, Eiche und Hütte: ab Fr 15:00. Wimpel Sa 10:00 bis 18:30 und So ab 8:30.
- Brotkorb auf der Bank vor der Hütte täglich 7:35 bis 12:00. Honiggläser am Regal: volle Reihe morgens, Mo bis Mi fehlen ab 11:00 je zwei; Mi Mehlspuren 12:30 bis 18:30.
- Bohrgerät und Köfferchen an der Eiche Di 10:30 bis 17:45. Aylas Seil und Messgeräte an der Eiche Do 9:30 bis 17:30, So 10:00 bis 13:00.
- Diebesgut blitzt am Fundort, bis Frau Glitz es holt (Zeiten in GESCHICHTE.md).
- Jorins Axt auf der Tafel ab Fr 17:55 bis Sa 9:00.
- Holzstapel wächst täglich. Wäsche an der Leine Mo, Do 9:00 bis 17:00.
- Buche steht bis Sa 20:42, danach brennt der Stumpf kurz (20:42 bis 21:00, Regen löscht), der Stamm liegt quer nach vorn; So 13:30 bis 16:00 zersägen Gesa und Bruno die Äste.
- Eichenast bricht Sa 20:50, liegt danach vor dem Stamm, die Höhle ist offen (vorher nur ein dunkler Spalt). So ab 10:30 Dose, Käferglas und Schatz auf der Tafel.
- Kerzen in der Hütte Sa ab 20:45. Pfützen nach dem Sturm bis So 11:00.
- Lagerfeuer nach Lichtgruppe `feuer`, Rauch dazu. Feuerstelle hat acht Sitzstämme.
