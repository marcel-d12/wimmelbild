# Wimmelbild: Lindmoorer Forst, 2042

![Jorins Blockhütte im Lindmoorer Forst am Morgen](docs/vorschau.gif)

**Live:** [marcelhorstmann.com/wimmelbild](https://marcelhorstmann.com/wimmelbild/) · gebaut mit Claude Code · [MIT-Lizenz](LICENSE) (Code; Tonaufnahmen in `assets/ton/` sind CC0, Quellen in [QUELLEN.md](assets/ton/QUELLEN.md))

> **In English:** An animated, isometric pixel-art "hidden picture" world in the browser. Everything is code: every
> character, item and moment. Characters follow daily schedules, meet each other, react to the weather (four days
> with sun, rain, fog and wind) and make sounds generated with WebAudio. Three scenes: a forest with a woodcutter's
> cabin and the village of Lindmoor, the market square of Jena in 2042 (`#jena`), and a new, larger Lindmoor (`#neu`,
> work in progress). Click anything for its story, follow a character with the camera, or play "Where is …?". Opened
> as a Claude artifact, visitors can also ask a character a question and Claude answers in character. Plain
> JavaScript and Canvas, no build step, no dependencies. Built with Claude Code, so the commits are authored by
> Claude; idea and direction by Marcel Horstmann.

Ein animiertes, isometrisches Pixel-Wimmelbild. Figuren leben in einer kleinen Welt,
machen jeden Loop dasselbe und begegnen sich. Alles ist Code: jede Figur, jedes Item,
jeder Zeitpunkt. Die Welt soll über die Zeit wachsen.

Start-Szene: **Jorin Holt**, Holzfäller und Waldpfleger, lebt in einer Blockhütte mitten in einem
80×80 Kacheln großen Wald (dem Nordteil der Karte). Die Hütte ist einsehbar (Küche, Bad, Schlafkammer). Bei ihm:
**Moos** (Hüterdrohne, KI), **Bruno** (Rückeroboter, KI), Besuch von **Mira Feldmoos** (Pilzsammlerin)
und viele Tiere: Fuchs **Funke**, Hase **Knopf**, Eichhörnchen **Pieps**, die Rehe **Eila** und **Tau**,
Wildschwein **Borste** mit Frischlingen, Eule **Uhla**, Reiher **Graf Grau** und Biberin **Bertha**.

Im Süden, über den Südweg durch den Wald, liegt das Dorf **Lindmoor** (Karte jetzt 80×132 Kacheln):
Lindenplatz mit Dorflinde, Tauschmarkt, Trinkwasserstelle, sechs einsehbare Fachwerkhäuser mit Solardächern
(Backstube, Reparatur-Café, Lindenhaus, Miras Haus, Haus Okafor, Bernds Häuschen), Gemeinschaftsgarten,
Hühnermobil, Storchenmast, Quartierspeicher, Kleinwindräder, Lastenrad-Station und Wetterstation.
Dort leben Bäckerin **Tilde** mit Bäckerroboter **Krume** (die manchmal „niest“), Reparateur **Yusuf**,
**Hanne** vom Lindenhaus, Energiewartin **Ines** mit Tochter **Lene**, Wetterwart **Bernd** mit Enkel **Jonte**,
dazu Hühner, die Katze **Socke** und die Störche **Klapper** und **Adele**. Mira wohnt hier und geht jeden Tag
in den Forst. Um T+4:40 tagt der Dorfrat unter der Linde (am Regentag im Saal des Lindenhauses). Die Kamera startet weiterhin bei der Hütte.

Besuch gibt es auch: Nachts holt die **Abhol-Karawane** der Forstgenossenschaft (die sechsbeinigen
Lastenroboter **Kiepe** und **Kraxe** mit Nachtdisponentin **Wiebke** und ihrer Stirnlampe) Jorins Holzstapel ab und
bringt ihn morgens in den **Holzhof** am Ostrand von Lindmoor. Deshalb ist der Stapel jeden Morgen wieder klein.
Tagsüber verlaufen sich die Wanderer **Paul** (vertraut seiner KI Lotse) und **Sanne** (vertraut ihrer Papierkarte)
im Forst, treffen die Rehe, fragen Jorin nach dem Weg und holen Brötchen bei Tilde. Details in `docs/LORE.md`.

Ein Tag dauert 10 Minuten (05:30 bis 05:30 Uhr). Jeder Tag ist ein bisschen anders: Auf der
Wechselparzelle fällt Jorin jeden Tag einen anderen Baum, nach vier Tagen ist der Kreis herum.
Manche Tiere leben in eigenen, kürzeren Loops, unabhängig vom Tag der Menschen.

**Wetter:** Jeder der vier Tage hat sein eigenes Wetter (Plan in `src/world/wetter.js`): Tag 1 sonnig, Tag 2 Regen
in drei Schauern, Tag 3 Morgennebel und danach heiter, Tag 4 windig mit ziehenden Wolkenschatten. Man sieht es
(Regen, Pfützen, Nebelschwaden, Böen in Bäumen und Wäsche), hört es (Regen, Prasseln aufs Dach, Wind), und die
Figuren richten sich danach: Regenjacken und Schirme, Planen auf dem Markt, Dorfrat im Lindenhaus, Sessel statt
Hängematte, Drachen auf dem Windbuckel. Die Uhr zeigt „Tag 2 · Regen“.

## Spiel „Die neunte Stimme“

Im Ordner [`spiel/`](spiel/README.md) liegt ein eigenständiges kleines Lebensspiel in Lindmoor mit selbst gesteuerter Figur. Es teilt sich mit dem Wimmelbild nur die Geräusche.

## Ansehen

Kein Build-Schritt. Irgendeinen statischen Server im Ordner starten:

```
python3 -m http.server 8000
# dann http://localhost:8000 öffnen
```

Läuft so auch auf GitHub Pages oder auf einer eigenen Domain (einfach die Dateien hochladen).

**Bedienung:** ziehen = schwenken, Mausrad/Pinch = zoomen, klicken = Info (Figuren und Items),
„Verfolgen“ = Kamera hängt an der Figur, Bäume vor ihr werden durchsichtig.
**Dach**: nimmt das Hüttendach ab (auch: Maus über die Hütte halten oder eine Figur drinnen verfolgen).
**Ton**: Alle Geräusche werden im Browser erzeugt. Beim Verfolgen hört man, was die Figur hört:
Entferntes ist leiser, drinnen klingt draußen dumpf, wer schläft, hört fast nichts.
**Admin** (Taste A): Zeit anhalten, spulen, Tempo, Tag wechseln, Zeitleiste mit allen Ereignissen,
Gitter, Kachel unter der Maus, Wege, Prüfung des Drehbuchs.
Link auf einen Zeitpunkt: `#t75` (= T+1:15), Link auf eine Figur: `#jorin`.

**Suchen** („Wo ist …?“): ein kleines Suchspiel wie im Wimmelbuch. Gefunden wird durch Anklicken in der
Welt, manches nur zur richtigen Zeit (Funke beim Brot, Uhla bei Nacht). Jeder Auftrag hat einen „Tipp“
mit Gegend und Tageszeit. Der Fortschritt bleibt im Browser gespeichert („Neu beginnen“ setzt ihn zurück).
Neue Aufträge sind reine Daten in `src/world/suchen.js` (Item-id, Item-Typ oder Figur, dazu optional
Zeitfenster, Nacht, Tätigkeit, Animation, Getragenes, Zustand oder Anzahl); Aufträge, deren Ziel es nicht
gibt, werden übersprungen.

## Aufbau

```
index.html, css/stil.css        Oberfläche
src/main.js                     App: Eingabe, Info-Fenster, Admin, Katalog
src/engine/
  pixel.js                      Pixel-Werkzeuge (Polygone, Kugeln, Konturen, Sprites)
  iso.js                        Gitter <-> Bildschirm, Blickrichtung
  pfad.js                       Wegsuche (A*)
  formen.js                     3D-Bausteine (Quader, Zylinder, Dach), drehbar in 4 Richtungen
  drehbuch.js                   Tagesabläufe + Begegnungen -> feste Zeitleiste
  gitter.js                     Item-Instanzen und Kollisionsgitter (läuft auch ohne Browser)
  welt.js                       Boden-Bild mit Schatten, Bild-Cache, Durchläufe (Tage)
  render.js                     Zeichnen, Häuser öffnen, Licht, Effekte, Sprechblasen, Anklicken
  ton.js                        Geräusche (WebAudio), Hörer = verfolgte Figur, Regen/Wind/Dach
  wetter-render.js              Wetter-Effekte: Regen, Ringe, Nebel, Wolkenschatten, Blätter, Schirm, Drachen
src/catalog/
  farben.js                     Palette, Hauttöne, Stoff- und Haarfarben
  items.js                      Item-Katalog (Bäume, Wände, Dach, Möbel, Technik 2042, Natur ...)
  dorf-items.js                 Dorf-Items: Fachwerk, Dächer, Linde, Markt, Backstube, Energie, Garten
  dorf-tiere.js                 Bäckerroboter Krume, Hühner, Katze, Störche
  figuren.js                    Figuren-Baukasten, Arten, Vorlagen
  mensch.js                     Menschen aus Teilen, 8 Blickrichtungen, alle Posen
  tiere.js                      Tiere, Drohne, Rückeroboter
  karawane.js                   Lastenroboter (Kiepe, Kraxe) und Holzhof der Genossenschaft
src/world/
  index.js                      Welt zusammenstecken, Loop-Länge, Tageslicht, Durchläufe
  wetter.js                     Wetterplan pro Tag (Daten) und ctx.wetter mit Hilfsfunktionen
  karte.js                      Boden, Wege, Teich, Hütten-Grundriss, platzierte Items, Wald
  dorf.js                       das Dorf Lindmoor: Häuser, Platz, Wege, Dorf-Items
  figuren/*.js                  eine Datei pro Figur: Aussehen, Profil, Lore, Tagesablauf
  figuren/karawane.js           Abhol-Karawane: Wiebke, Kiepe, Kraxe (nachts, über die Tagesgrenze)
  figuren/wanderer.js           das verirrte Wandererpaar Paul und Sanne (tagsüber)
  figuren/wetter-hilfe.js       unterschlupf(): Tiere mit eigenem Loop suchen bei Regen Schutz
  suchen.js                     Aufträge für das Suchspiel „Wo ist …?“
  begegnungen/*.js              Szenen mit mehreren Figuren
tools/pruefen.mjs               Drehbuch ohne Browser prüfen: node tools/pruefen.mjs
docs/                           Lore und Anleitung
```

## Wie man die Welt ändert

Siehe [docs/ANLEITUNG.md](docs/ANLEITUNG.md). Kurz: Du beschreibst, was passieren soll
(„Mira kommt bei T+2:36 vorbei, bringt Pilze, geht wieder“), daraus wird eine Begegnung
in `src/world/begegnungen/`. Beide Figuren passen sich automatisch an, und
`node tools/pruefen.mjs` meldet Zeitkonflikte, fehlende Wege und Loop-Brüche.

Die Welt und ihre Geschichte: [docs/LORE.md](docs/LORE.md).
