# Fremd-Assets (Baukasten aus freien Quellen)

Hier liegen Dateien, die **nicht** im Projekt entstanden sind, sondern aus frei lizenzierten Quellen stammen.

Regeln:

- Nur **CC0** (Public Domain) aufnehmen. CC-BY, CC-BY-SA oder GPL nur nach Rücksprache mit Marcel, weil dann Namensnennung im Werk bzw. Weitergabe unter gleicher Lizenz Pflicht wird.
- Jede Datei steht mit Quelle, Urheber, Lizenz und Änderungen in der `QUELLEN.md` ihres Ordners. Auch bei CC0 nennen wir die Urheber freiwillig (Dank und Nachvollziehbarkeit).
- Ton als MP3 (läuft in allen Browsern, auch Safari). Originale werden nicht ins Repo gelegt, Umwandlung steht in der Quellenliste.
- Die Tondateien sind in `src/engine/ton.js` eingebaut (Tabelle `AUFNAHMEN`), geladen werden sie erst, wenn man den Ton einschaltet. Wie man eine neue Aufnahme einbindet: `docs/ANLEITUNG.md`, Abschnitt „Ton“.

Ordner:

- `ton/atmo/` – Hintergrund-Schleifen (Wald, Bach, Wind, Regen, Nacht, Markt, Stadt)
- `ton/tiere/` – einzelne Tierlaute
- `ton/alltag/` – Arbeits- und Alltagsgeräusche

Grafik-Pakete wurden gesichtet, aber bewusst noch nicht übernommen: siehe `GRAFIK-SICHTUNG.md`.

Lizenz: Das Projekt steht unter MIT (siehe `LICENSE`). Die Dateien in `assets/` stehen **nicht** unter MIT, sondern unter ihrer eigenen Lizenz (CC0), wie in den Quellenlisten angegeben.
