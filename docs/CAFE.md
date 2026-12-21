# Café Immergrün, 2042

Eine kleine, eigenständige Szene: ein zweistöckiges Café, das rund um die Uhr offen hat.
Adresse `#cafe`, Ordner `src/welt-cafe/`, Items in `src/catalog/cafe.js`.
Die Idee kommt von einem Habbo-Café-Bild, das Marcel geschickt hat; nachgebaut ist es sinngemäß
in unserer eigenen Pixel-Technik (dunkles Holz, Galerie mit Geländer, Kreidetafel, Theke mit Vitrine,
Kamin, Bücherwand, viele Pflanzen, warmes Licht durch die Fenster).

## Lore in Kürze

Das Café Immergrün steht in der ehemaligen Buchbinderei Adler (1911). Henrike „Rike“ Adler war 24 Jahre
Schichtleiterin in einem Logistikzentrum, das 2030 vollautomatisch wurde. Mit der Abfindung hat sie das Haus
gekauft und 2031 ein Café daraus gemacht, das nie schließt: „Wenn die Maschinen nie schlafen, brauchen
Menschen einen Ort, der auch nicht schläft.“

Hausregel ist die **Stille Schale** am Eingang: Unten bleiben KI-Knöpfe im Ohr aus und liegen in der Schale.
Oben auf der Galerie sind sie erlaubt. Deshalb sitzen die Leute mit persönlicher KI (Ada mit „Lotse“,
Valentin mit „Adjutant“, Bertram mit „Flotte“) oben, und wer unten sitzt, redet mit Menschen.

## Figuren

| Figur | Rolle |
|---|---|
| Rike Adler | Inhaberin, Theke morgens und nachmittags, Abrechnung mit Bleistift |
| Mateo Ruiz | Koch und Bäcker, Herd, Brotofen, Suppe |
| Jola Brandt | Bedienung am Tag, Studentin, hat abends die Theke |
| Ole Sander | Nachtschicht, Kamin, liest am Feuer |
| Tamara Kühn | Pflegerin, kommt morgens nach der Nachtschicht |
| Prof. em. Albrecht Wendt | Stammgast, Tee auf der Galerie, Schach |
| Ada Okoye | arbeitet oben mit ihrer KI „Lotse“ |
| Valentin Roth | Berater mit KI „Adjutant“ |
| Emil Haas, Yara Nasser | Kuriere |
| Lotte und Juna Berger | Mutter und Tochter am Nachmittag |
| Kai Lindner, Noor Haddad | Verabredung am Kamin |
| Bertram Köhler | Flottenwart mit KI „Flotte“, die Nacht über oben |
| Mokka | die Café-Katze, Teppich, Sonnenfleck, Küche, nachts der blaue Sessel |

Ein Loop dauert 600 s und deckt einen Tag ab (5:30 bis 5:30). Am Tag vergeht eine Stunde in etwa 32 s,
nachts schneller.

## Technik

- **Zwei Ebenen.** Die Galerie ist ein großes Podest-Item (`galerie`), Möbel oben entstehen mit `oben(name)`
  (gleiches Item, um `GAL` Pixel angehoben). Die Szene meldet `ebenen: [0, GAL]`; das Drehbuch erkennt Sitzen
  und Aufstehen damit relativ zum jeweiligen Boden. Szenen ohne `ebenen` verhalten sich wie bisher.
- **Wege.** `weg(von, nach)` in `plan.js` findet unten Wege über das Gitter, steigt über die Treppe
  (Stufen-Items mit `daten.h`) und läuft oben über feste Galerie-Punkte.
- **Licht und Effekte.** `zeichneEffekte(g, t, {licht, sicht, welt})` in der Szene malt Sonnenstrahlen mit
  Staub aus den Fenstern, Dampf über Tassen, Herd und Siebträger und Funken am Kamin. Fenster wechseln über
  `weltEreignisse` zwischen `tag`, `daemmerung` und `nacht`.
- **Neue Böden** in `welt.js`: `parkett` und `kacheln`. Neue Traglasten in `figuren.js`: `tablett`, `tasse`,
  `kuchen`, `buch`, `laptop`, `mehlsack`.

## Prüfen und Fotos

```
node tools/pruefen.mjs --cafe
node tools/foto.mjs '#cafe,t220,p,weit' foto.png 1400 900 -1
```

## Erweitern

Neue Gäste kommen in `figuren.js` mit `plan(fig, [[uhrzeit, ort, schritt], ...])`. Orte stehen in `karte.js`
unter `ORTE`, Tische unter `TISCHE` (mit `sitz(tisch, platz, …)`). Ein neuer Tischzustand (z. B. `kuchen`,
`schach`) ist ein Eintrag in `rundtisch.zustaende` in `src/catalog/cafe.js`.
