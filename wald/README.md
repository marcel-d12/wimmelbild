# Was die Eiche weiß

![Sonntagabend am Feuer auf der Lichtung](../docs/wald-vorschau.png)

Eine Waldlichtung bei Lindmoor im August 2042: Jorins aufgeschnittene Hütte, eine 412 Jahre alte Eiche, ein Teich
und ein Festplatz, auf dem bis Sonntag eine Bühne stehen soll. Das Bild läuft als Schleife von sieben Tagen
(Montag, 4. bis Sonntag, 10. August). Ein Tag geht von 5 bis 24 Uhr und dauert 15 Minuten. Jeder Tag hat einen
eigenen kleinen Fall, der sich am selben Tag klärt. Sieben Fäden ziehen sich durch die Woche und enden am Sonntag.

Dazu kommen die neuen Zeiten: eine Sprechstunde mit dem Pflegeroboter Flo, die Malerin Malou und der malende Roboter Quast,
ein Mischspiel durch Linsen (Nebelland), Brettspiele gegen die Wald-KI Hain, Roboter-Sumo im Blechring und ein Schwarm
aus neunzig Lichtern.

Rund um die Lichtung liegt ein Stück Welt von 2042: ein Haltepunkt der Holzlandbahn mit fahrerlosen Kapseln, ein Acker, den
zwölf kleine Feldroboter bestellen, eine Laube mit einer Stillen Zone ganz ohne Netz.

* **Zuschauen:** ziehen, zoomen, Dinge und Leute antippen. Sprechblasen erscheinen nur bei der Figur, der man folgt.
* **Zeit:** Tage und Uhrzeit springen, vorspulen bis 60×. Bei Gesprächen der verfolgten Figur wird abgebremst.
* **Notizblock:** der Fall des Tages mit seinen Spuren und die Fäden der Woche.
* **Adresse:** `#d3-1017-lotte` öffnet Mittwoch, 10:17 Uhr, bei Lotte.

Anders als die älteren Fassungen in `src/` und `spiel/` ist dieser Ordner eigenständig. Der Zeichenkern stammt aus
dem Weihnachtscafé Fuchsbau. Kein Build, keine Bibliotheken.

## Starten und prüfen

```
python3 -m http.server 8140            # im Hauptordner, dann http://localhost:8140/wald/
export NODE_PATH=$(npm root -g)        # Playwright
node wald/tools/pruefen.mjs            # Wege, Überschneidungen, Zeitkonflikte aller sieben Tage
node wald/tools/foto.mjs a.png 5 21:10 2 schutz.5
node wald/tools/backen.mjs             # Standbild neu backen
```

**Nach jeder Änderung an `land`, `baeume`, `himmel`, `huette`, `platz`, `teich`, `halt`, `acker`, `laube` oder `orte` muss `backen.mjs` laufen.** Es malt die
unbewegte Szene einmal und legt sie samt Schatten und Laufwegen in `gebacken/` ab. Die Seite startet damit in gut
zwei statt sechs Sekunden. Passen Nummern und Zufallszahlen nicht mehr zum Code, malt sie selbst alles neu (`?frisch` erzwingt das).
Reine Farbänderungen fallen dabei nicht auf, also lieber einmal zu oft backen.

## Zwei Rechenfäden

Gemalt wird in `arbeiter.js`, einem Web Worker mit denselben Skripten. Die Seite selbst rechnet nur Uhr, Kamera, Bedienung und
Ton, darum ruckeln Zoom und Musik nicht mit, wenn ein Bild länger braucht. Mit `?einfach`, `?frisch`, `#still` oder in Browsern ohne
Worker malt die Seite selbst; meldet sich der Helfer nicht, wechselt sie von allein. Neue Module mit `init(G)` bekommen vorne
`null` statt der Bilddaten und müssen das aushalten.

## Aufbau

| Ordner | Inhalt |
|---|---|
| `js/px`, `kit`, `licht`, `wetter`, `bild` | Pixel mit Tiefe, Baukasten, Tageslicht mit wandernden Schatten, Wetter, Bild für Bild |
| `js/land`, `baeume`, `himmel`, `huette`, `platz`, `teich`, `zeitdinge`, `luft` | die Lichtung und alles, was sich über die Woche ändert |
| `js/leute`, `besetzung`, `tun`, `tiere` | Figuren, Aussehen, Tätigkeiten, Tiere und Roboter |
| `js/roboter`, `zukunft`, `schaukel`, `lichtspiel` | neue Roboter, Sprechstunde, Atelier, Lichttisch und Blechring, Schaukel, Nebelland und Lichterschwarm |
| `js/halt`, `acker`, `laube` | Haltepunkt mit Bahn und Nebelfängern, Acker mit Feldrobotern, Laube und Stille Zone |
| `js/buch`, `weg`, `buch/tag*.js` | Drehbuchmaschine, Wegsuche, sieben Tage mit Plänen, Gesprächen, Gedanken und Fällen |
| `js/ui`, `ton`, `ton/` | Bedienung, Musik (im Browser erzeugt) und 21 CC0-Aufnahmen, Quellen in `ton/QUELLEN.md` |

Die Geschichte steht in [GESCHICHTE.md](GESCHICHTE.md), [NEUE-ZEITEN.md](NEUE-ZEITEN.md) und [WELT-2042.md](WELT-2042.md) (alle drei verraten alles), Schnittstellen und Regeln in [BAUPLAN.md](BAUPLAN.md).
Schrift: Jersey 15, OFL, siehe `schrift/LIZENZ.txt`.
