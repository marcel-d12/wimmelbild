# Die neunte Stimme

Kleines Lebensspiel in Lindmoor 2042: eine Woche Probewohnen, neun Menschen, ihre KIs, ein Garten, eine Dachkammer und am Sonntag um 15 Uhr die Abstimmung, ob die Dorf-KI Hain mitstimmen darf. Eigenständiger Neubau, das Wimmelbild im Hauptordner bleibt davon unberührt.

Starten: im Repo `python3 -m http.server 8123`, dann `http://localhost:8123/spiel/` öffnen. Kein Build, keine Abhängigkeiten.

## Aufbau

- `src/gfx/`: Grafik. `bake.js` rechnet Modelle aus einfachen Körpern (Kugel, Quader, Zylinder …) in Pixel-Sprites mit Tiefe um. `figur.js` (Baukasten für Menschen, 8 Richtungen, 15 Posen), `moebel.js` (Dinge), `wesen.js` (Tiere und Roboter), `raum.js` (Raum backen, Wege suchen), `buehne.js` (Bild zusammensetzen, Tageslicht), `arbeiter.js` (Räume im Hintergrund backen).
- `src/welt/`: Inhalt als Daten. `raeume.js` (7 Orte), `figuren.js` (Tagespläne, Texte, Vorlieben), `auftraege.js` (Aufträge, Spuren, 6 Enden), `sachen.js` (Tasche, Samen, Preise).
- `src/spiel/`: Regeln. `welt.js` (Simulation), `geschichte.js` (Gespräche, Läden, Rat), `bedienung.js` (Fenster), `fenster.js`, `titel.js`, `minispiele.js`, `ki.js` (freies Sprechen), `ton.js`, `zustand.js` (Spielstand im Browser).
- `src/main.js`: Start, Hauptschleife, Eingabe.

## Erweitern

- Neues Möbelstück: Eintrag in `DINGE` (`gfx/moebel.js`); mit `preis` ist es kaufbar, wenn es in der Liste in `geschichte.js` (`katalog`) steht.
- Neuer Auftrag: Eintrag in `AUFTRAEGE`. Schritttypen stehen oben in der Datei.
- Neue Figur: Eintrag in `FIGUREN` mit Aussehen, Tagesplan und Texten.

## Prüfen

`tools/raum.html?forst`, `tools/dinge.html`, `tools/blatt.html` zeigen Räume, Dinge und Figuren einzeln. `tools/spielen.mjs` startet das Spiel ohne Fenster und führt ein Skript aus. In der Konsole hilft `spiel` (z. B. `spiel.S.d`).

## Fremdes Material

Schriften: Ubuntu (Ubuntu Font Licence 1.0) und Pixelify Sans (SIL Open Font License 1.1), Dateien aus den Fontsource-Paketen. Naturgeräusche: CC0, Quellen in `../assets/ton/QUELLEN.md`. Grafik, Figuren und Texte sind für dieses Projekt entstanden, der Stil ist von isometrischen Hotel-Chats inspiriert.
