# Wimmelbild: Lindmoorer Forst, 2042

Ein animiertes, isometrisches Pixel-Wimmelbild. Figuren leben in einer kleinen Welt,
machen jeden Loop dasselbe und begegnen sich. Alles ist Code: jede Figur, jedes Item,
jeder Zeitpunkt. Die Welt soll über die Zeit wachsen.

Start-Szene: **Jorin Holt**, Holzfäller und Waldpfleger, lebt in einer Hütte mitten im Wald.
Bei ihm: **Moos** (Hüterdrohne, KI), **Funke** (Fuchs), **Knopf** (Hase), die Rehe **Eila** und **Tau**
und Besuch von **Mira Feldmoos** (Pilzsammlerin). Loop: 10 Minuten, von 05:30 bis 05:30 Uhr.

## Ansehen

Kein Build-Schritt. Irgendeinen statischen Server im Ordner starten:

```
python3 -m http.server 8000
# dann http://localhost:8000 öffnen
```

Läuft so auch auf GitHub Pages oder auf einer eigenen Domain (einfach die Dateien hochladen).

**Bedienung:** ziehen = schwenken, Mausrad/Pinch = zoomen, klicken = Info (Figuren und Items),
„Verfolgen“ = Kamera hängt an der Figur. **Admin** (Taste A): Zeit anhalten, spulen, Tempo,
Zeitleiste mit allen Ereignissen, Gitter, Kachel unter der Maus, Wege, Prüfung des Drehbuchs.
Link auf einen Zeitpunkt: `#t75` (= T+1:15), Link auf eine Figur: `#jorin`.

## Aufbau

```
index.html, css/stil.css        Oberfläche
src/main.js                     App: Eingabe, Info-Fenster, Admin, Katalog
src/engine/
  pixel.js                      Pixel-Werkzeuge (Polygone, Kugeln, Konturen, Sprites)
  iso.js                        Gitter <-> Bildschirm, Blickrichtung
  pfad.js                       Wegsuche (A*)
  drehbuch.js                   Tagesabläufe + Begegnungen -> feste Zeitleiste
  welt.js                       Item-Instanzen, Kollision, Boden-Bild, Bild-Cache
  render.js                     Zeichnen, Licht, Effekte, Sprechblasen, Anklicken
src/catalog/
  farben.js                     Palette, Hauttöne, Stoff- und Haarfarben
  items.js                      Item-Katalog (Bäume, Hütte, Möbel, Natur ...)
  figuren.js                    Figuren-Baukasten (Mensch aus Teilen, Tiere, Drohne)
src/world/
  index.js                      Welt zusammenstecken, Loop-Länge, Tageslicht
  karte.js                      Boden, Wege, Teich, platzierte Items, Wald
  figuren/*.js                  eine Datei pro Figur: Aussehen, Profil, Lore, Tagesablauf
  begegnungen/*.js              Szenen mit mehreren Figuren
tools/pruefen.mjs               Drehbuch ohne Browser prüfen: node tools/pruefen.mjs
docs/                           Lore und Anleitung
```

## Wie man die Welt ändert

Siehe [docs/ANLEITUNG.md](docs/ANLEITUNG.md). Kurz: Du beschreibst, was passieren soll
(„Mira kommt bei T+1:58 vorbei, bringt Pilze, geht wieder“), daraus wird eine Begegnung
in `src/world/begegnungen/`. Beide Figuren passen sich automatisch an, und
`node tools/pruefen.mjs` meldet Zeitkonflikte, fehlende Wege und Loop-Brüche.

Die Welt und ihre Geschichte: [docs/LORE.md](docs/LORE.md).
