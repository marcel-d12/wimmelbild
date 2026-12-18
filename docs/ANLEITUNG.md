# Anleitung: Die Welt erweitern

## 1. Zeit

- Der Loop dauert `loop` Sekunden (`src/world/index.js`, jetzt 600 = 10 Minuten).
- Zeiten schreibt man als Sekunden (`75`) oder als `'1:15'`.
- Alles ist deterministisch: Zum Zeitpunkt t ist der Zustand immer gleich. Darum kann man
  im Admin-Tool beliebig spulen.
- **Durchläufe (Tage):** Nach jedem Loop beginnt ein neuer Tag. `varianten`, `kontext(k)` und
  `startZustaende(ctx)` in `src/world/index.js` legen fest, was sich von Tag zu Tag ändert.
  Jetzt: welcher Baum der Wechselparzelle dran ist (`ctx.baum`, `ctx.baumPos`, `ctx.nr`).
  Ein Tagesablauf oder der `ablauf` einer Begegnung darf deshalb auch eine Funktion sein:
  `tagesablauf: ({ baumPos: [bx, by] }) => [ { t: '1:23', geh: [bx - 1, by] }, ... ]`.
- **Eigene Loops:** Hat eine Figur `loop: 140`, wiederholt sie ihren Ablauf alle 140 Sekunden,
  unabhängig vom Tag (wie bei floor796). Gut für Tiere und alles, was „einfach immer läuft“.
  Solche Figuren sollten keine Items verändern und nicht in Begegnungen mit Tages-Figuren stecken.
- Tageslicht und Uhrzeit: Liste `tag` in `src/world/index.js`.

## 2. Figuren

Eine Datei pro Figur in `src/world/figuren/`. Pflichtfelder:

```js
export default {
  id: 'mira', name: 'Mira Feldmoos', art: 'mensch',     // art: mensch | fuchs | reh | hase | drohne
  aussehen: vorlage('sammlerin', { haar: { stil: 'zopf', farbe: 'rot' } }),
  profil: { typ, alter, charakter: [...], aussehen, taetigkeiten: [...], lore, gedanken: [{ von, bis, text }] },
  tempo: 1.5,                                            // Kacheln pro Sekunde
  start: { pos: [29, 16], versteckt: true, traegt: 'pilzkorb', blick: 'SW', taetigkeit: '...' },
  tagesablauf: [ /* Schritte, siehe unten */ ],
};
```

Danach in `src/world/index.js` importieren und in `figuren` eintragen.

**Baukasten für Menschen** (`src/catalog/figuren.js`): Vorlagen `waldarbeiter`, `sammlerin`,
`dorfkind`, `forscherin`, `gaertner` und beliebige Änderungen daran:

| Teil | Möglichkeiten |
|---|---|
| koerper | normal, kraeftig, schmal, klein, kind |
| haut | hell, rosig, oliv, braun, dunkel |
| haar.stil | kurz, wuschel, lang, zopf, dutt, locken, glatze, zoepfe |
| bart | keiner, stoppel, kurz, voll, schnurr |
| oberteil.stil | hemd, kariert, pullover, jacke, weste, kleid, mantel (mit farbe, farbe2) |
| hose.stil | hose, latzhose, rock, shorts |
| kopf.stil | keine, muetze, strohhut, kapuze, stirnband, filzhut |
| extras | brille, schal:farbe, rucksack:farbe, tasche:farbe, ohrring, sommersprossen |

Farben: siehe `STOFF` und `HAAR` in `src/catalog/farben.js`. Im Katalog (Reiter
„Figuren-Baukasten“) kann man zufällige Kombinationen würfeln.

## 3. Schritte im Tagesablauf

```js
{ t: '0:30', geh: [18, 9], taetigkeit: 'Zur alten Fichte' }       // laufen (mit Wegsuche)
{ t: '0:38', blick: [19, 8], tu: 'beruehren', dauer: 9 }           // Animation, 9 s lang
{ t: '1:11', sag: 'Achtung, Baum fällt!', blase: 3 }                // Sprechblase
{ t: '1:12', denk: 'Einundachtzig Jahre.' }                         // Gedankenblase
{ t: '0:14', ki: 'Guten Morgen, Jorin.', blase: 5 }                 // die persönliche KI spricht (Figur braucht ki: { name })
{ t: '1:34', traegt: 'holz', geh: [16, 11] }                        // etwas tragen
{ t: '1:14', welt: { item: 'alte-fichte', zustand: 'gefaellt' } }   // Item-Zustand ändern
{ t: '7:53', versteckt: true }                                      // z.B. in der Hütte
{ t: '0:46', folge: 'jorin', versatz: [-1, -1] }                    // einer Figur folgen
{ bis: '1:58', geh: [16, 13] }                                      // so losgehen, dass man um 1:58 ankommt
```

Animationen für Menschen: stehen, gehen, hacken, spalten, trinken, strecken, sitzen, essen,
reichen, spielen, schnitzen, hocken, pflanzen, sammeln, beruehren, pruefen, winken, geben,
reden, lachen, lesen, schlafen. Fuchs: stehen, gehen, sitzen, liegen, schnueffeln.
Reh: stehen, gehen, grasen. Drohne: schweben, scannen, giessen, vorlesen, laden.

Tragbares: holz, buendel, korb, pilzkorb, setzling, kanne, brot, glas.

## 4. Begegnungen (mehrere Figuren)

Eine Datei in `src/world/begegnungen/`:

```js
export default {
  id: 'mira-pilze', titel: 'Mira bringt Pilze', beschreibung: '...',
  zeit: ['1:56', '2:50'],       // in diesem Fenster ersetzt die Begegnung den Tagesablauf der Beteiligten
  ablauf: {
    mira:  [ { t: '1:46', versteckt: false, geh: [16, 13] }, ... ],
    jorin: [ { t: '1:57', geh: [15, 14] }, ... ],
  },
};
```

Danach macht jede Figur mit ihrem normalen Tagesablauf weiter. So kann man Begegnungen
hinzufügen, ohne die Tagesabläufe umzuschreiben.

## 5. Items, Häuser, Karte

Neue Items in `src/catalog/items.js` (jedes zeichnet sich per Code, am einfachsten aus den
3D-Bausteinen in `src/engine/formen.js`: Quader, Zylinder, Dach). Platzieren in
`src/world/karte.js` in der Liste `PLATZIERT`:

```js
{ id: 'feuer', item: 'lagerfeuer', pos: [36, 47], zustand: 'aus' }
{ item: 'stuhl', pos: [42, 39], r: 3, innen: true }   // r = Drehung 0..3 (je 90°)
{ item: 'blumen', pos: [45, 47], variante: 1, beschreibung: 'Eigener Text nur für dieses Exemplar' }
```

- **Häuser** entstehen aus einem Grundriss aus Buchstaben (`GRUNDRISS` in `karte.js`):
  `W` Wand, `F` Fenster, `d` Zimmertür, `T` Haustür, `.` Boden. Daraus werden Wandstücke, Türen und
  das Dach. Ist das Haus „offen“ (Dach-Knopf, Maus darüber, verfolgte Figur drinnen), verschwindet
  das Dach und die vorderen Wände werden niedrig.
- **Zustände:** Items wie Holzstapel (`n0` bis `n6`), Bett (`leer`/`belegt`), Ofen, Fällbaum
  (`setzling`, `jung`, `halb`, `steht`, `markiert`, `gefaellt`, `stumpf`) wechseln per `welt: { item, zustand }`.
- **Schatten:** Jedes Item mit `schatten: [rx, ry]` wirft einen Schatten auf den Boden. Im dichten
  Wald überlagern sie sich, dort ist es dunkel.
- **Der Wald** wird aus Regeln erzeugt (`wald()` in `karte.js`): Dichte, Baumarten nach Gegend,
  Schilf am Ufer. Offene Flächen stehen in `FLAECHEN`, Wege in `WEGE`, baumfreie Wildwechsel in
  `WECHSEL`. Vor Lichtungen (vom Betrachter aus) wächst nur Niedriges, damit man hineinsehen kann.
- Kontrollkarte in der Konsole: `node -e "import('./src/world/karte.js').then(m => console.log(m.ascii()))"`

## 6. Prüfen

```
node tools/pruefen.mjs              # Warnungen
node tools/pruefen.mjs --ereignisse # plus komplette Zeitleiste
```

Das Gleiche zeigt das Admin-Tool unter „Prüfung“.

## 7. So beschreibst du mir Änderungen

Beispiele, die ich direkt umsetzen kann:

- „Bei T+3:00 kommt ein Postbote auf einem Lastenrad über den Ostweg, bringt Jorin ein Paket
  und fährt nach Süden weiter. Jorin unterbricht dafür das Spalten.“
- „Neue Figur: Oma Hedda, 81, Kräuterfrau, schrullig, trägt Kopftuch und Brille, kommt abends ans Feuer.“
- „Neues Item: Baumhaus in der Kiefer bei Kachel 22, 9, mit Strickleiter.“
- „Bertha soll einen eigenen Loop von 3 Minuten haben und zwischendurch auf den Steg klettern.“
- „An Tag 3 regnet es, und Jorin bleibt nach dem Fällen eine Minute länger in der Hütte.“
- „Mach den Loop 12 Minuten lang und füge eine Regenschauer-Phase gegen Mittag ein.“

Die Kachel-Koordinaten zeigt das Admin-Tool unten rechts („Kachel x, y“), wenn die Maus über der Karte ist.
