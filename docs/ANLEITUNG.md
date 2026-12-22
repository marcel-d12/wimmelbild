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

### Die Woche im neuen Lindmoor (`#neu`)

Im neuen Lindmoor ist ein Durchlauf ein Wochentag: `varianten: 7`, `ctx.k = 0` ist Montag, 4. August 2042, `ctx.k = 6`
Sonntag, 10. August, der Tag der Abstimmung. Alles, was vom Wochentag abhängt, steht in `src/welt-lindmoor/woche.js`:

- `schultag(k)`, `fuhrnacht(k)` (Dienstag, Freitag), `tobiBeiMira(k)` (Montag bis Mittwoch), `stammtisch(k)`,
  `geroldAmStammtisch(k)`, `kalleAmStammtisch(k)`, `arbeitstag(k)`, Konstanten `MO` bis `SO`.
- `WOCHE_WETTER`: das Wetter der Woche (Mo Sonne, Di Sonne, Mi Regen, Do Wind, Fr Nebel, Sa Hitze, So Sonne), mit passenden
  Übergängen zwischen den Tagen. `wetterFuer(k, TAG, WOCHE_WETTER)` nimmt diese Liste statt `WETTERTAGE`. Ein Wettertag kann
  `hain: [{ von, bis, meldet: 'sturm' }]` haben: Dann meldet Hain Sturm (Dorfanzeige rot, `ctx.wetter.hainMeldet(t)`),
  obwohl draußen alles still ist.
- `FAELLT`: welche Fichte der Wechselparzelle Jorin an welchem Tag fällt; `parzellenZustand(i, k)` rechnet daraus, wie weit
  jeder Baum am Morgen gewachsen ist (eine Stufe pro Nacht), damit die Woche ohne Sprünge in die nächste übergeht.
- `tagName(k, wetter)`: die Tagesanzeige unter der Uhr („Mittwoch, 6. August 2042 · Regen · noch 4 Tage bis zur Abstimmung“).
  Jede Szene kann `tagName` und `tagKurz` mitbringen, sonst bleibt es bei „Tag 2 · Regen“.

Ein Grundtag mit Änderungen je Wochentag (`woche()` aus `src/welt-lindmoor/plan.js`):

```js
tagesablauf: ({ k }) => plan(kalle, woche(k, [ …Grundtag… ], {
  [DI]: [['17:45', '5:29', [ …Stammtisch, dann Nachtfuhre… ]]],   // ersetzt alle Einträge von 17:45 bis vor 5:29
  [SO]: (grund) => [ …ein ganz eigener Sonntag… ],
}))
```

Wer an manchen Tagen woanders aufwacht (Tobi bei Ruben, Aurel kommt am Montag mit dem Zug), bekommt `startFuer(ctx)`;
dann `plan({ ...figur, start: figur.startFuer(ctx) }, …)` aufrufen, damit der Planer vom richtigen Ort aus rechnet.

**Gedanken und Steckbrief je Tag:** `g('8:00', '12:00', 'Text', { tag: 2 })` (oder `tag: [1, 4]`) gilt nur an diesem
Wochentag und geht dann allen anderen Gedanken vor. `profil.woche = ['Montag …', 'Dienstag …', …]` zeigt im Figurenfenster
einen Absatz „Heute, Mittwoch, 6. August 2042“.
Für Lindmoor neu stehen diese Gedanken und Sätze gesammelt in `src/welt-lindmoor/gedanken.js` (`GEDANKEN`, `HEUTE`);
`index.js` hängt sie mit `mitWoche(figur)` an, so bleiben die Figuren-Dateien und der alte Forst unberührt.

**Fadenszenen** (`src/welt-lindmoor/faeden.js`): `szene(k, { id, titel, beschreibung, t: '13:36', wer, zeilen })` baut eine
Baukasten-Begegnung (`plausch`), die nur am Wochentag `k` spielt, mit `pflicht: true` (passt sie nicht, warnt das Prüfskript).
Die Figuren müssen schon dort stehen oder sitzen: Das erledigt ihr Tagesablauf am selben Tag mit einem `woche()`-Fenster.
Faustregeln, damit die Prüfung sauber bleibt:

- Jede Zeile kostet etwa 3,5 bis 4 Sekunden Loop. In den Arbeitsstunden (8 bis 17 Uhr) sind das rund sieben Minuten
  Uhrzeit, abends deutlich mehr. Lange Gespräche (der Dorfrat hat 17 Zeilen) brauchen zweieinhalb Stunden Uhrzeit.
- Alle Beteiligten kommen vor `t` an, und keiner geht vor dem Ende des Gesprächs los: Den nächsten Weg danach mit
  `{ los: true }` und ein paar Minuten Abstand eintragen. Ein einziger zu früher Aufbruch macht die Szene für alle kaputt.
- `ROH` (exportiert aus `faeden.js`) enthält alle Szenen als Beschreibung; damit lässt sich die Gesprächsdauer mit
  `gespraech()` aus `engine/muster.js` nachrechnen, bevor man Zeiten verschiebt.
- Gemeinsame Orte mehrerer Figuren (Sitzordnung im Saal, Plätze auf dem Lindenfest) stehen in `sonntag.js`.
- Wer einen Tag absichtlich woanders beendet (Sanne bleibt nach der Geburt bei den Sanders, Aurel steigt am Montag aus dem
  Zug), bekommt in `startFuer(ctx)` ein `anschluss: true`; dann prüft der Planer nicht, ob die Figur zum Start zurückkehrt.

### Entdecken: Beziehungen, Fundstücke und Spurs Archiv (`#neu`)

Im neuen Lindmoor gibt es die Knöpfe „Netz“ und „Archiv“ und im Figurenfenster den Reiter „Beziehungen“. Das alles spielt
`src/entdecken.js`, aber nur, wenn die Szene `entdecken: { … }` mitbringt (`src/welt-lindmoor/index.js`); `#alt` und `#jena`
bleiben, wie sie sind. Die Daten stehen in drei Dateien:

- `beziehungen.js`: die Verbindungen (`BEZIEHUNGEN`), die Lage jeder Figur im Netz (`NETZ_LAGE`, Prozent von Breite und
  Höhe) und wann Spur das Geheimnis einer Figur kennt (`GEHEIMNIS_DURCH`).
- `fundstuecke.js`: die Fundstücke mit ihren Tagen und dem Dokument, das man beim Anklicken liest.
- `spur.js`: was Spur, Hains Beobachtungs-KI, ins Archiv schreibt (`SPUR`, ein bis zwei Sätze je Szene) und wo eine Szene
  spielt (`ORT`, als Hinweis, solange man sie nicht gesehen hat).

**Wie entdeckt wird:** Viermal pro Sekunde (nicht in jedem Bild) schaut `tick()`, welche Fadenszenen gerade laufen. Eine
Szene gilt als gesehen, wenn man eine ihrer Figuren verfolgt oder eine ihrer Figuren im Bild ist, und das acht Sekunden
Spielzeit lang (oder 40 % der Szene), während die Zeit läuft. Springen auf der Zeitleiste zählt nicht. Wer eine Figur
verfolgt und eine mit ihr verbundene Figur sechs Sekunden lang in der Nähe (unter 4,5 Kacheln) sieht, hat die beiden
„zusammen gesehen“. Fundstücke zählen beim Anklicken. Gespeichert wird im `speicher` (localStorage, Schlüssel
`wimmel.entdecken`); ist der gesperrt, bleibt alles für die Sitzung im Speicher der Seite.

**Eine Beziehung hinzufügen** (`BEZIEHUNGEN` in `beziehungen.js`):

```js
V('kalle', 'jonte', 'arbeit', ['Kranlehrer', 'Lehrling'], 'Kalle bringt Jonte das Kranfahren bei.', {
  quellen: ['do-skat', 'wetterheft'],      // Szenen-ids (faeden.js) und Fundstück-ids, die dazu gehören
  geheim: { text: 'Was nicht jeder weiß.', durch: ['fr-fuhre'], hinweis: 'Freitag kurz vor Mitternacht am Holzhof' },
  // verborgen: true   die ganze Verbindung ist geheim, bis eine Quelle aus geheim.durch gesehen ist
  // nah: true         eine verborgene Verbindung darf auch durch „zusammen gesehen“ auffliegen
}),
```

`als` ist [was a für b ist, was b für a ist]. Arten (`ART`): familie, liebe, freund, arbeit, streit; „Geheimnis“ ist ein
eigener Filter im Netz für alle Verbindungen mit gelüftetem `geheim`. Szenen, in denen beide mitspielen, zählen von selbst
als Quelle. Die Stufe (0 verborgen, 1 bekannt, 2 gesehen, 3 verstanden, 4 durchschaut) wächst mit dem Anteil der
gesehenen Quellen; „durchschaut“ erst, wenn das Geheimnis offen ist und mindestens eine Szene oder ein Fundstück gesehen
ist. Neue Figur im Netz: in `NETZ_LAGE` einen Platz geben, sonst fehlt sie in der Zeichnung (nicht im Figurenfenster).

**Ein Fundstück hinzufügen** (`FUNDSTUECKE` in `fundstuecke.js`):

```js
{
  id: 'brotliste', name: 'Tildes Brotliste', tage: [DI, FR],     // nur an diesen Wochentagen (0 = Montag)
  neu: { pos: im('backstube', 4, 6), variante: 1, daten: { z: 20 }, innen: true },   // neues kleines Ding …
  // item: 'hain-2',                                              // … oder ein Ding, das schon da ist (seine id)
  hinweis: 'Dienstag und Freitag, auf der Ladentheke der Backstube',
  dok: { stil: 'liste', kopf: '…', unter: '…', tabelle: [['Wer', 'Was'], ['Holzhof', '200 Roggen']], zeilen: ['…', { t: '…', art: 'hand' }] },
  spur: 'Was Spur ins Archiv schreibt.',
}
```

Neue Dinge sind der Katalog-Eintrag `fundsache` (`src/catalog/fundsachen.js`, Varianten: 0 Heft, 1 Zettel, 2 gelber
Zettel, 3 Zählstreifen; `daten.z` ist die Höhe in Pixeln, auf der es liegt: Bank 9, Tisch 14, Theke 20). Sie sind nur an
ihren Tagen zu sehen (`fundStart(k)` in den `startZustaende`), blinken kurz auf, bis man sie gefunden hat, und liegen danach
still da. Ein vorhandenes Ding zeigt an seinen Tagen unter seiner Beschreibung das Dokument. Dokument-Stile
(`.dok-…` in `css/stil.css`): heft, log, sim, zettel, liste, vertrag, akte, umschlag, funk, bericht, album, zaehler.
Zeilen-Arten: `durch` (gestrichen), `hand` (Handschrift), `rot`, `klein`, `stempel`. Damit das Stück eine Verbindung
verrät, seine id in deren `quellen` oder `geheim.durch` eintragen.

**Testen:** Im Admin-Tool zeigt „Entdecken: alles zeigen“ alles auf einmal (ohne den Stand zu löschen), „Entdeckungen
löschen“ fängt von vorn an (zweimal klicken). `#neu,netz` oder `#neu,archiv` öffnet das Fenster gleich. In der Konsole:
`WIMMEL.entdecken.stand()`, `.zaehle()`, `.springeSzene('sa-linde')`.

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
{ t: '1:20', kleid: 'regen' }                                       // andere Kleidung (siehe Wetter), kleid: null = normal
{ t: '1:28', schirm: 'nacht' }                                      // Regenschirm (Stofffarbe), offen nur, solange es regnet
```

**Klo:** `klo('cafe', 3, 'Zurück in die Werkstatt')` aus `figuren/bedarf.js` erzeugt einen Schritt
`{ geh: [53, 97], klo: 'bad-cafe', dauer: 3, taetigkeit: … }`: Die Figur geht vor das Bad, verschwindet für
`dauer` Sekunden (1 s Loop = 2,4 Minuten), die Lampe am Bad wird rot und danach wieder grün. Die Bäder stehen
in `BAD` (backstube, cafe, lindenhaus, mira, okafor, bernd, platz = Diagnose-Toilette, holzhof).
`node tools/pruefen.mjs` zählt am Ende für jeden Menschen Klobesuche und Mahlzeiten an Tag 1.

**Hinsetzen und Aufstehen** passieren von selbst: Wechselt ein Mensch von Höhe 0 auf eine Sitzhöhe (bis 8 px,
Bank, Stuhl, Bettkante), knickt er in 0,9 s in fünf Stufen ein (`hinsetzen`); beim Aufstehen beginnt die
Bewegung bis zu 1 s *vor* dem nächsten Schritt (`aufstehen`), damit er pünktlich losgeht. Steht in einem
Sitz-Abschnitt `tu: 'stehen'`, `'reden'`, `'lachen'` oder `'handy'`, wird automatisch die Sitz-Variante genommen.
Essen im Stehen: `tu: 'stehessen'`.

Animationen für Menschen: stehen, gehen, hacken, spalten, trinken, strecken, sitzen, essen,
reichen, spielen, schnitzen, hocken, pflanzen, sammeln, beruehren, pruefen, winken, geben,
reden, lachen, lesen, schlafen, handy, sitzhandy, kochen, waschen, liegen, doomscrollen, bettschlaf,
kneten, schrauben, giessen (mit Wassertropfen), fegen, nicken, sitzreden, sitzlachen (die letzten beiden
im Sitzen, mit `hoehe: 7` auf Bank oder Stuhl), huepfen (Pfützenhüpfen: Sprungbogen und Spritzer, 1,1 s pro Sprung). Fuchs: stehen, gehen, sitzen, liegen, schnueffeln.
Reh: stehen, gehen, grasen. Drohne: schweben, scannen, giessen, vorlesen, laden.
Bäckerroboter (`art: 'krume'`): stehen, gehen, kneten, einschiessen, niesen (mit Mehlwolke), reichen,
geben, reden, winken, laden, pruefen. Huhn: stehen, gehen, picken, scharren, sitzen
(`aussehen: { farbe: 'braun' | 'weiss' | 'schwarz' }`). Katze: stehen, gehen, sitzen, putzen, liegen,
schlafen (`farbe: 'schwarz' | 'grau'`). Storch: stehen, gehen, picken, klappern, fliegen, sitzen.
Lastenroboter (`art: 'lastrobo'`, Kiepe und Kraxe): stehen, gehen (sechs Beine im Dreifußgang), absenken und
aufrichten (2,4 s in fünf Stufen), knien, beladen (wippt bei jedem Griff), laden (abgesenkt, Lichter aus, grüne LED),
pruefen. Die Ladung steht in `traegt`: `'h1'` (eine Lage Stämme), `'h2'` (zwei Lagen), `'h2p'` (mit Plane),
`'h2g'` (mit Spanngurten). Nachts zeichnet der Renderer gedämpfte Positionslichter (vorn bernstein, hinten rot);
`kleid: 'nebel'` schaltet bei Robotern das Nebellicht ein (sie haben keine Kleider, der Kanal wird nur als Schalter benutzt).
Mensch mit `stirnlampe: true` (Wiebke): Nachts leuchtet ein Punkt an der Stirn und ein kleiner Lichtkegel vor den Füßen.
Holzlandbahn (`art: 'bahn'`, drei Figuren je Zug: `bahn7-kopfw`, `bahn7-mitte`, `bahn7-kopfo`, ebenso `bahn4-…`):
fahren, halten (Türen auf, Bügel hoch), schliessen, leerfahrt (ohne Licht und Fahrgäste). Die Tagesabläufe werden aus
dem Fahrplan in `src/world/bahn-fahrplan.js` erzeugt: Eine neue Fahrt ist eine Zeile in `FAHRTEN`, Bremsen und
Anfahren rechnet `fahrtMitte()`. Wer mitfahren soll, geht zu `EINSTIEG` (aus `world/bahn.js`) und wird während des
Halts `versteckt`.
Papierkarte lesen: `tu: 'karte'` (Mensch, im Stehen: halten, drehen, in die Richtung zeigen; 4,2 s).

Tragbares: holz, buendel, korb, pilzkorb, setzling, kanne, brot, glas, radio, toaster, kocher (Wasserkocher),
eier, sensor, brotkorb, gemuese, drachen (Garnrolle in der Hand, der Drache fliegt im Wind daneben). Krume trägt selbst (mit beiden Armen vor der Brust).

Fliegen: `{ t: '0:24', geh: [57, 123], flieg: true, als: 'fliegen', hoehe: 0 }` fliegt in gerader Linie und
gleitet dabei auf die neue Höhe (so landen die Störche vom Nest in 76 px Höhe auf der Wiese).
Stehen zwei Figuren auf derselben Kachel (zwei Störche im Nest), verschiebt `feinversatz: [dx, dy]`
(Pixel, in der Figur-Datei) eine der beiden ein Stück.

**Figuren, die über die Tagesgrenze laufen** (die Abhol-Karawane ist um 10:00 noch unterwegs): `startFuer: (ctx) => ({ pos, …, anschluss: true })`
gibt die Startlage für jeden Tag (z. B. mit `ctx.wetter.gestern()`: nach der Regennacht kommt die Ladung mit Plane an);
`anschluss: true` schaltet die Loop-Prüfung ab, denn die Figur endet nicht dort, wo sie begonnen hat, sondern dort,
wo sie am nächsten Morgen weitergeht. `start` bleibt als Vorgabe für Werkzeuge stehen.

**Blick auf eine andere Figur** (`blick: 'mira'`) funktioniert nur, wenn diese Figur in der Liste in
`index.js` *vor* der blickenden steht; sonst wird ihre Startposition genommen. Im Zweifel eine Kachel
(`blick: [41, 97]`) oder eine Richtung (`'SW'`) angeben.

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

Überlappen sich zwei Begegnungen mit derselben Figur, löscht die *spätere* in der Liste in
`index.js` alle Schritte dieser Figur in ihrem Zeitfenster, auch die der früheren Begegnung.
Beispiel Lindmoor: „Lene bringt den Wasserkocher“ (3:18–4:00) steht vor „Krume beim Reparatur-Café“
(3:30–4:22); Yusuf hat in der ersten nur Schritte vor 3:30.

### Der Begegnungs-Baukasten (die schnelle Art)

Für die meisten kleinen Begegnungen muss man keine Schritte mehr schreiben. `src/engine/muster.js`
rechnet Wege, Blicke, Sprechzeiten und den Rückweg selbst aus und stellt danach wieder her, was die
Figur sonst gerade täte (Ort, Sitzen, Tragen, Kleidung, Tätigkeit). Beispiele stehen in
`src/world/begegnungen/alltag.js` und `src/welt-jena/begegnungen/alltag.js`.

```js
import { treffen, plausch, kette } from '../../engine/muster.js';

treffen({
  id: 'j-lampe', titel: 'Die Lampe von Gerdas Mutter', beschreibung: '…',
  t: '7:30',
  wer: ['gerda', 'tomasz'],      // ohne ort: Tomasz kommt zu Gerda (die erste Figur bleibt)
  mit: { tomasz: 'lampe' },      // bringt etwas mit
  zeilen: [
    ['tomasz', { gibt: 'lampe', an: 'gerda', sag: 'Ihre Lampe, Frau Möbius.' }],
    ['gerda', 'Was kriege ich zu zahlen?'],
    ['tomasz', 'Nichts.', { tu: 'lachen' }],
    ['tomasz', { ki: 'Sonntag, 15 Uhr, Kuchen. Eingetragen.' }],   // seine KI antwortet
  ],
});

plausch({ id: '…', titel: '…', t: '5:41', wer: ['uta', 'rolf'], zeilen: [ … ] });   // schon beieinander, nur reden
plausch({ id: '…', titel: '…', t: '1:00', wer: ['hanna'], zeilen: [ … ] });          // allein, mit der eigenen KI
kette({ id: '…', titel: 'Elf zu neun', glieder: [ { t, wer, zeilen, plausch: true }, { t, wer, zeilen } ] });
```

Weitere Felder: `ort: [x, y]` (alle gehen dorthin), `ruhen: ['bernd']` (Bernd schläft weiter und wird
nur angesprochen), `tempo: 2.2` (eilig), `zeilen` als Funktion `({ wetter, nr }) => [...]` für Tage mit
anderem Text. Zeilen-Optionen: `tu`, `blick`, `dauer`, `traegt`, `{ ki }`, `{ denk }`, `{ gibt, an }`,
`['pause', 2]`.

Die Figuren müssen am Anfang und am Ende stehen oder sitzen und dürfen in keiner anderen Begegnung
stecken. Passt eine Begegnung an einem Tag nicht (Regen, anderer Tagesablauf), fällt sie an diesem Tag
aus, wie im echten Leben. `pruefen.mjs` zeigt das als „(fällt aus)“, mit `--gruende` auch warum.
Wann eine Figur frei ist, zeigt:

```
node tools/frei.mjs gerda                # freie Zeitfenster von Gerda (Tag 1)
node tools/frei.mjs --jena --tag 2 gerda tomasz   # wann beide zugleich frei sind
```

### Grüßen im Vorbeigehen

Läuft eine Figur nah an einer anderen vorbei, grüßt sie, und die andere antwortet („Morgen, Tilde!“,
„Abend!“). Das passiert automatisch nach dem Kompilieren. Einstellung je Welt im Feld `gruesse`
(`src/world/index.js`, `src/welt-jena/index.js`): Im Dorf grüßt jeder jeden, in der Stadt nur, wer
sich kennt (Liste `KENNT`).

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
- **Große Items im Wald:** Für Items mit mindestens sechs Kacheln Grundfläche (zum Beispiel den Holzhof, 5×3) hält
  `wald()` die ganze Fläche plus einen Rand von einer Kachel frei, für kleinere wie bisher 3×3 um den Ankerpunkt.
- **Zustände:** Items wie Holzstapel (`n0` bis `n6`), Bett (`leer`/`belegt`), Ofen, Fällbaum
  (`setzling`, `jung`, `halb`, `steht`, `markiert`, `gefaellt`, `stumpf`) wechseln per `welt: { item, zustand }`.
- **Schatten:** Jedes Item mit `schatten: [rx, ry]` wirft einen Schatten auf den Boden. Im dichten
  Wald überlagern sie sich, dort ist es dunkel.
- **Der Wald** wird aus Regeln erzeugt (`wald()` in `karte.js`): Dichte, Baumarten nach Gegend,
  Schilf am Ufer. Offene Flächen stehen in `FLAECHEN`, Wege in `WEGE`, baumfreie Wildwechsel in
  `WECHSEL`. Vor Lichtungen (vom Betrachter aus) wächst nur Niedriges, damit man hineinsehen kann.
- **Das Dorf Lindmoor** steht in `src/world/dorf.js` (Häuser, Wege, Platz, alle Dorf-Items) und wird
  von `karte.js` eingebunden. Die Karte ist 80×132 Kacheln groß; der Forst liegt oben (y 0–80), das Dorf
  auf der Lichtung im Süden (Lindenplatz um die Linde bei (44, 108)). Größe ändern: `GROESSE` in `karte.js`,
  alles andere (Boden, Wald, Prüfung) richtet sich danach.
- **Dorfhäuser** sind Einträge in `DORF_HAEUSER` mit Grundriss (`plan`) wie die Hütte, dazu `farbe` (Putz),
  `akzent` (Fensterläden, Tür), `name`, `beschreibung`, `lichtInnen` (Lichtpunkte bei Nacht), optional
  `licht: 'licht'` (Startzustand) und `dach: { deckung: 'ziegel' | 'schiefer' | 'gruen', farbe, solar: [x0, x1],
  schornstein: [x, y], dachfenster, moos, nester, schild }`. Wände und Türen sind Fachwerk (`dorfwand`, `dorftuer`),
  das Dach erzeugt `dorfdach()` in `src/catalog/dorf-items.js`. Möbel innen mit `W('haus-id', x, y)` relativ zum Haus.
  Licht im Haus: `welt: { item: 'haus-id', zustand: 'licht' | 'dunkel' }`.
- **Dorf-Items** (Bänke, Stände, Brunnen, Backofen, Speicher, Windrad, ...) stehen in `src/catalog/dorf-items.js`
  und werden in `ITEMS` eingemischt. Neu: `versatz: .6` zieht ein Item in der Zeichenreihenfolge nach vorne
  (für Sitzmöbel, damit Sitzende davor erscheinen).
- **Böden**: `wiese`, `weg`, `dielen`, `wasser`, dazu im Dorf `pflaster` (Lindenplatz) und `acker` (Felder südlich des Bachs).
- **Kopfbedeckung** neu: `kopf: { stil: 'kochmuetze', farbe: 'weiss' }` (Tilde).
- Kontrollkarte in der Konsole: `node -e "import('./src/world/karte.js').then(m => console.log(m.ascii()))"`

## 6. Wetter

Jeder Tag (Durchlauf) hat einen eigenen **Wetterplan**. Er steht als reine Daten in `src/world/wetter.js`
(`WETTERTAGE`, Reihenfolge = Tag 1 bis 4):

| Tag | Wetter | Plan (Loop-Zeit = Uhrzeit) |
| --- | --- | --- |
| 1 | Sonne | den ganzen Tag klar, schwacher Wind (Referenz) |
| 2 | Regen | Schauer 1:30–2:22 (8:28–10:06), 4:25–5:40 (14:00–16:22, kräftig), 6:28–8:50 (18:24–1:26, leicht); dazwischen bewölkt |
| 3 | Nebel | Morgennebel 0:00–2:30 (bis 10:22), löst sich in der letzten Minute auf; danach heiter |
| 4 | Wind | Böen 0,8 den ganzen Tag, ziehende Wolkenschatten 0:30–9:10 (6:30–2:48 Uhr), ab 8:20 (23:22) flaut es ab |

```js
{
  id: 'regen', name: 'Regentag', kurz: 'Regen',   // kurz steht in der Uhr: „Tag 2 · Regen“
  grund: { wolken: .5, wind: .3 },                 // Grundwerte für den ganzen Tag (0 bis 1)
  abschnitte: [
    { von: '1:30', bis: '2:22', art: 'regen', staerke: .6 },
    { von: '4:25', bis: '5:40', art: 'regen', staerke: 1, ein: 12, aus: 14 },  // ein/aus: weiche Übergänge in Sekunden
    { von: '4:25', bis: '5:40', art: 'wind', staerke: .55 },
  ],
}
```

Arten: `regen`, `nebel`, `wind`, `wolken` (Himmel grauer, Licht trüber), `wolkenzug` (Wolkenschatten ziehen über den
Boden). Jeder Abschnitt blendet sich innerhalb von `[von, bis]` weich ein und aus. Vor jedem Regen ziehen von allein
Wolken auf. Daraus berechnet `wetter.js` einmal pro Sekunde: nasser Boden (trocknet langsam, auch über Nacht in den
nächsten Tag), Füllstand der Regentanks und die Drehung der Windräder (schneller bei Wind).

**In Tagesabläufen und Begegnungen** steht das Wetter als `ctx.wetter` bereit. Dafür wird der Tagesablauf eine
Funktion:

```js
tagesablauf: ({ wetter }) => {
  const regen = wetter.id === 'regen';        // 'sonne' | 'regen' | 'nebel' | 'wind'
  return [
    { t: '1:20', kleid: regen ? 'regen' : null },
    ...(wetter.regnet('6:10') ? [/* Sessel am Ofen */] : [/* Hängematte */]),
  ];
}
```

| Hilfsfunktion | Ergebnis |
| --- | --- |
| `wetter.regnet(t, schwelle = .15)` | regnet es um T+t? (auch `neblig(t)`, `windig(t)`) |
| `wetter.bei(t)` | alle Werte: `{ regen, nebel, wind, wolken, wolkenzug, nass, tank, phase, boe }` |
| `wetter.schauer` | Liste `[[von, bis], …]` in Sekunden |
| `wetter.uhr('1:30')` | Uhrzeit als Text (`'8:28'`), für minutengenaue Ansagen |
| `wetter.ansage()` | `'8:28 bis 10:06, 14:00 bis 16:22 und ab 18:24'` |
| `wetter.vorhersage()` | ein Satz, wie ihn Bernd und die KIs sagen (`'Regen 8:28 bis …'`, `'Nebel bis 10:22, danach Sonne'`) |
| `wetter.morgen()` | dasselbe für den nächsten Tag (Bernds Radio-Ansage am Abend) |
| `wetter.gestern()` | dasselbe für den Vortag (die Karawane bringt morgens die Fuhre von gestern Nacht) |

- **Kleidung:** In der Figur `kleider: { regen: { kopf: { stil: 'kapuze', farbe: 'moos' }, oberteil: { stil: 'jacke', … } } }`,
  im Ablauf `kleid: 'regen'`. Ohne eigenen Eintrag gilt der gelbe Standard-Regenmantel (`STANDARD_KLEIDER` in
  `src/catalog/figuren.js`). `kleid: null` zieht wieder die normale Kleidung an.
- **Schirm:** `schirm: 'rot'` (Farbe aus `STOFF`). Der Schirm ist nur offen, solange es laut Plan regnet; beim
  Betreten eines Hauses trotzdem `schirm: null` setzen.
- **Begegnungen** dürfen ebenfalls vom Wetter abhängen: `ablauf: (ctx) => ({ … })`, `zeit: (ctx) => [von, bis]` und
  `wenn: (ctx) => bool` (Begegnung findet nur statt, wenn wahr). Beispiel: Der Dorfrat tagt bei Regen im Saal des
  Lindenhauses, die Sitzplätze stehen in `RAT_PLATZ` in `dorf-dorfrat.js`, und die Figuren laufen mit
  `ratPlatz(ctx, 'tilde')` gleich dorthin.
- **Tiere mit eigenem Loop** (Hühner, Katze) suchen mit `unterschlupf()` aus `src/world/figuren/wetter-hilfe.js`
  Schutz: Der Loop wird über den Tag ausgerollt, in jedem Schauer geht das Tier an seinen Ort (`ort`, `versteckt`,
  `tu`) und kommt danach wieder heraus.
- **Gedanken** können am Wetter hängen: `{ von: 350, bis: 395, wetter: 'regen', text: '…' }` geht an dem Tag vor;
  `ohne: 'regen'` blendet einen Gedanken am Regentag aus.
- **Items** können auf das Wetter reagieren: `wind: true` (Windrad, Wetterstation: Bild folgt der Windphase),
  `wetterZustand(W, wetter, zustand)` (Regentank füllt sich, Wäsche flattert, Dorfanzeige zeigt das Wettersymbol)
  und `infoJetzt(W, wetter, t, uhr)` (Messwerte im Info-Fenster, passend zum Wetter: `messwerte()` in `items.js`).
- **Effekte** (alle in `src/engine/wetter-render.js`, nur im sichtbaren Ausschnitt): Regenstriche (höchstens 650),
  Spritzer und Ringe auf Wasser und Pfützen, nasser Boden mit Pfützen, Nebelschwaden über Teich, Bach und Wiesen,
  Dunst in der Ferne, Wolkenschatten, fliegende Blätter (höchstens 46), Bäume und Gras neigen sich in Böen.
  Nach dem Regen kommen Frösche, Schnecken und Würmer heraus (`froesche`, `schnecken`, `wuermer` in `EFFEKTE`).
- **Ton** (`src/engine/ton.js`, siehe Abschnitt 8): Regenaufnahme draußen, Prasseln aufs Dach (nur wenn der Hörer
  drinnen ist), Tropfen, Wind nach den Böen, Frösche und Kröten am Wasser bei nassem Boden, Vögel schweigen im Regen.

Ein neues Wetter (zum Beispiel Gewitter) ist ein weiterer Eintrag in `WETTERTAGE` und, falls es neue Arten braucht,
ein Effekt in `wetter-render.js`. Tag k bekommt `WETTERTAGE[k % WETTERTAGE.length]`; die Zahl der Tage im Loop steht in
`varianten` in `index.js` (4, wie die Bäume der Wechselparzelle). Am Ende jedes Tages leiten kurze Abschnitte in den
nächsten über (Nebel nach der Regennacht, nächtliches Auffrischen vor dem Windtag), damit es beim Tageswechsel nicht springt.
Prüfen, ob alles passt: Jeder Wettertag muss in `node tools/pruefen.mjs` ohne Warnungen durchlaufen.

## 7. Prüfen

```
node tools/pruefen.mjs              # Warnungen, plus Klo und Mahlzeiten je Mensch
node tools/pruefen.mjs --jena       # dasselbe für den Jenaer Markt
node tools/pruefen.mjs --ereignisse # plus komplette Zeitleiste
node tools/frei.mjs [--jena] tilde         # freie Zeitfenster für neue Begegnungen
node tools/segmente.mjs tilde 1 2:00 3:00   # Abschnitte einer Figur (Tag, von, bis) mit Warnungen
node tools/foto.mjs '#tilde,d2,t130,p' bild.png 1400 900 2   # Bildschirmfoto (letzte Zahl negativ = herauszoomen) (braucht einen lokalen Server auf Port 8123 und Playwright)
```

Die Adresse kann Teile mit Komma verbinden: `#tilde,d2,t130,p` heißt Tilde verfolgen, Tag 2, Zeit 130 s, Pause.
Eine Item-id geht auch: `#abfahrtsanzeige,t200` öffnet das Info-Fenster der Abfahrtsanzeige.

### Szenen

Es gibt zwei Szenen mit derselben Uhr und demselben Wetter: Lindmoor (`src/world/`) und den Jenaer Markt
(`src/welt-jena/`, Adresse `#jena`, Knopf „Nach Jena“). Jede Szene bringt Karte, Figuren, Begegnungen,
Suchaufträge (`suchauftraege`) und Ortswissen für „Frag die Figur“ (`ortswissen`) selbst mit.
Prüfen: `node tools/pruefen.mjs --jena`, Fotos mit `#jena,...` in der Adresse.

### Tafeln (Geräte zum Anklicken)

Ein Item mit `anzeige(W, wetter, t, uhr)` bekommt im Info-Fenster eine Tafel, die aussieht wie das echte Gerät
(`src/anzeigen.js`, Stil in `css/stil.css` unter `.tafel`). Bisher: `art: 'abfahrt'` (Abfahrtsanzeigen, eine Zeile
mit `figur` springt beim Klick zur Bahn), `art: 'abbe'` (ABBE-Säule mit Bestandsfunk, Umfrage und Messingknopf)
und `art: 'hain'` (Hains E-Papier in Lindmoor). Neue Geräte: Daten zurückgeben und in `anzeigen.js` eine Zeichenfunktion ergänzen.

Das Gleiche zeigt das Admin-Tool unter „Prüfung“.

## 8. Ton

Alles steht in `src/engine/ton.js`. Es gibt zwei Sorten:

- **Aufnahmen** (CC0) in `assets/ton/`: `atmo/` Hintergrund-Schleifen, `tiere/` und `alltag/` Einzellaute.
  Urheber und Quelle jeder Datei stehen in `assets/ton/QUELLEN.md`, die Regeln in `assets/README.md` (nur CC0).
  Geladen wird erst, wenn jemand auf „Ton aus“ klickt (zusammen etwa 17 MB, entpackt etwa 70 MB im Speicher).
  Was noch lädt oder fehlt, wird durch das alte, im Browser erzeugte Geräusch ersetzt.
- **Erzeugt** (WebAudio) wird, wofür es keine Aufnahme gibt: Stimmen, Schritte, Axt, Säge, Feuer, Kochen, Drohne,
  Roboter, Mundharmonika, Prasseln aufs Dach, Tropfen.

Was wann zu hören ist (gesteuert in `update()`, einmal pro Bild):

| Aufnahme | wann und wo |
|---|---|
| `wald` (Vögel) | tagsüber, im Wald voll, im Dorf leiser, in der Stadt kaum; still bei Regen, gedämpft im Nebel |
| `chor` (Vogelchor) | Morgendämmerung, etwa 5 bis 8 Uhr |
| `grillen` | nachts, auf Wiesen mehr als im Wald, still bei Regen |
| `bach` | je näher am Wasser (Bodenart `wasser`), desto lauter |
| `froesche` | am Wasser abends, nachts und bei nassem Boden |
| `wind` | folgt den Böen aus dem Wetterplan, im Wald etwas mehr |
| `regen` | folgt der Regenstärke |
| `markt` (Stimmen) | nach der Zahl der Menschen draußen in der Nähe; am Jenaer Markt zur Marktzeit immer ein wenig |
| `stadt` | nur am Jenaer Markt (`#jena`) |
| Tierrufe | an echten Figuren: Fuchs (bellt, nachts Schrei), Reh (schreckt), Wildschwein (grunzt, Frischlinge höher), Waldkauz (ruft nachts im Sitzen), Storch (klappert), Huhn, Katze (miaut, schnurrt aus der Nähe), Flügelschlag beim Losfliegen von Storch, Reiher und Eule |
| Zufallsereignisse | `UMGEBUNG`: Specht und Kuckuck im Wald, Amsel morgens, abends und nach dem Regen, Krähen über Wiesen, Waldkauz nachts, Fuchsschrei und Reh am Waldrand, Kröten am Ufer, Huhn und Küken am Hühnermobil |
| Alltag | Baum fällt (wenn Jorins Baum auf `gefaellt` springt), Fahrradklingel (wer mit `Lastenrad`/`Fahrrad` in der Tätigkeit unterwegs ist), Bahn fährt vorbei |

Regeln: Einzellaute nur, wenn die Welt läuft und höchstens mit 4× Tempo; angehalten läuft der Hintergrund halb so
laut weiter. Höchstens 4 Einzellaute gleichzeitig, jeder Laut hat eine Mindestpause (`ruhe`), Tonhöhe und Lautstärke
schwanken leicht. Was weiter weg ist, ist leiser, dumpfer und kommt von links oder rechts.

**Neue Aufnahme einbauen:**

1. Datei als MP3 nach `assets/ton/<ordner>/`, Zeile mit Urheber, Quelle und Lizenz in `assets/ton/QUELLEN.md`.
2. Eintrag in `AUFNAHMEN` oben in `ton.js`, z. B.
   `eichelhaeher: { datei: 'tiere/eichelhaeher.mp3', laut: .3, ruhe: 30, stellen: [[1.2, 2.0], [5.5, 6.4]] }`.
   `stellen` sind die Sekunden mit Rufen (sonst wird die ganze Datei gespielt), `wdh`/`abstand` lassen einen Ruf
   mehrmals kommen, `bis` schneidet lange Dateien ab (spart Speicher). Lautheit wird beim Laden angeglichen.
3. Auslösen:
   - an einer Figur: im Abschnitt „Figuren“ von `update()`, z. B.
     `if (f.art === 'haeher') einmal('raetsch', Math.floor(f.at / 10), () => this.spiele('eichelhaeher', f.x, f.y, { reich: 20 }));`
   - als Zufallsereignis: Zeile in `UMGEBUNG` (`pro` = Ereignisse pro Minute, `wo` = Art des Orts, `wann` = Bedingung).
   - als Schleife: `bett: true` im Eintrag und in `update()` bei „Hintergrund“ `this.bett('name', pegel)`.

Prüfen ohne Ohren: In der Konsole zeigt `WIMMEL.ton.statistik` die gespielten Einzellaute, `WIMMEL.ton.pegel` die
aktuellen Lautstärken, `WIMMEL.ton.fehler` Dateien, die nicht geladen werden konnten.

## 9. So beschreibst du mir Änderungen

Beispiele, die ich direkt umsetzen kann:

- „Bei T+3:00 kommt ein Postbote auf einem Lastenrad über den Ostweg, bringt Jorin ein Paket
  und fährt nach Süden weiter. Jorin unterbricht dafür das Spalten.“
- „Neue Figur: Oma Hedda, 81, Kräuterfrau, schrullig, trägt Kopftuch und Brille, kommt abends ans Feuer.“
- „Neues Item: Baumhaus in der Kiefer bei Kachel 22, 9, mit Strickleiter.“
- „Bertha soll einen eigenen Loop von 3 Minuten haben und zwischendurch auf den Steg klettern.“
- „An Tag 3 regnet es, und Jorin bleibt nach dem Fällen eine Minute länger in der Hütte.“
- „Mach den Loop 12 Minuten lang und füge eine Regenschauer-Phase gegen Mittag ein.“

Die Kachel-Koordinaten zeigt das Admin-Tool unten rechts („Kachel x, y“), wenn die Maus über der Karte ist.
