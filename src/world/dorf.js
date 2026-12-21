// Das Dorf Lindmoor: liegt im Süden der Karte auf einer großen Lichtung, 1,7 km (Luftlinie im
// Bild: etwa 50 Kacheln) über den Südweg von Jorins Hütte entfernt. Hier stehen Häuser, Platz,
// Garten, Energie und Messtechnik. Die Karte selbst (Boden, Wald) steckt karte.js zusammen.
//
// Orientierung (der Betrachter schaut aus Richtung +x/+y, also von rechts unten):
//   Lindenplatz um (44, 108) mit der Dorflinde in der Mitte
//   Hinter dem Platz (Norden):  Backstube (40, 93), Reparatur-Café (51, 92)
//   Hinter dem Platz (Westen):  Lindenhaus (27, 103), Miras Haus (25, 93), Okafors (26, 114)
//   Rechts (Osten):             Bernds Häuschen (60, 96), Lastenrad-Station, Quartierspeicher, Holzhof der Genossenschaft (70, 97)
//   Vor dem Platz (Süden):      Gemeinschaftsgarten, Hühnermobil, Lindbach, Äcker
//   Windbuckel im Nordwesten:   drei Kleinwindräder
// Die Linde ist hoch und verdeckt, was direkt hinter ihr liegt (etwa (38, 102)). Dort kommt
// deshalb nur der Südweg an; Häuser stehen links und rechts davon.

export const LINDE = [44, 108];

// ---------- Häuser ----------
// W = Wand, F = Fenster, d = Zimmertür, T = Haustür, . = Boden
// farbe = Kalkputz, akzent = Fensterläden und Türen, dach = Daten für das Dach (dorfdach in dorf-items.js)
export const DORF_HAEUSER = [
  {
    id: 'backstube', pos: [40, 93], groesse: [9, 7], farbe: '#f0c070', akzent: '#c43f3a', licht: 'licht', // nachts wird gebacken
    name: 'Backstube „Krume & Korn“',
    beschreibung: 'Die Dorfbäckerei, seit 1911 am Lindenplatz. Tilde Brack backt hier mit Krume, dem Bäckerroboter der Genossenschaft. 2034 umgebaut: Holzbackofen mit Abgasfilter, Solarziegel, Wärmetauscher zum Lindenhaus. Hinten wohnt Tilde in einer kleinen Kammer, damit sie um vier Uhr nicht weit hat.',
    dach: { deckung: 'ziegel', farbe: '#b4483a', giebel: '#f0c070', solar: [.6, 5.6], schornstein: [1.2, 1.1], nester: [2.5, 6.5, 8.2], schild: '#c43f3a' },
    lichtInnen: [[2.5, 2, 50], [6, 2, 40], [2.5, 4.5, 40], [6.5, 4.5, 40]],
    plan: [
      'WWWWWWWWW',
      'W.......W',
      'F.......F',
      'W...WWdWW',
      'W...W...F',
      'F...W...W',
      'WWTWFWWFW',
    ],
  },
  {
    id: 'cafe', pos: [51, 92], groesse: [8, 7], farbe: '#8fd0c8', akzent: '#e2762e',
    name: 'Reparatur-Café „Zweites Leben“',
    beschreibung: 'Früher die Sparkasse, seit 2032 Werkstatt und Café. Yusuf Demir repariert hier Toaster, Radios, Lastenräder und manchmal Krume. Wer wartet, trinkt Kaffee. Das Recht auf Reparatur gilt seit 2030: Jedes Gerät muss sich öffnen lassen, Ersatzteile gibt es 20 Jahre lang.',
    dach: { deckung: 'schiefer', giebel: '#8fd0c8', solar: [.6, 4.8], schornstein: [6, 1.2], moos: [[.3, 6.6], [7.4, 6.9]], schild: '#e2762e' },
    lichtInnen: [[2.5, 2, 44], [5.5, 1.8, 30], [3.5, 4.5, 50]],
    plan: [
      'WWWWWWWW',
      'W...W..F',
      'F...d..W',
      'W...WWWW',
      'F......F',
      'W......W',
      'WWTWWFWW',
    ],
  },
  {
    id: 'lindenhaus', pos: [27, 103], groesse: [9, 9], farbe: '#e8a0a8', akzent: '#3f8f5a',
    name: 'Lindenhaus (Gemeinschaftshaus)',
    beschreibung: 'Das alte Rathaus, seit 2033 Gemeinschaftshaus: Saal für den Dorfrat, die „Bibliothek der Dinge“ und eine kleine Wohnung für die Hausmeisterin Hanne Voss. Das Gründach speichert Regen und kühlt im Sommer, im Winter heizt die Abwärme der Backstube.',
    dach: { deckung: 'gruen', giebel: '#e8a0a8', schornstein: [7.2, 1.2], dachfenster: [2, 5.5] },
    lichtInnen: [[2.5, 2, 40], [6, 2, 40], [4.5, 6.2, 70]],
    plan: [
      'WWWWWWWWW',
      'W...W...F',
      'F...d...W',
      'W...W...F',
      'WWWWWdWWW',
      'F.......W',
      'W.......T',
      'F.......W',
      'WWWFWWWFW',
    ],
  },
  {
    id: 'mirahaus', pos: [25, 93], groesse: [6, 6], farbe: '#b8d870', akzent: '#7448a8',
    name: 'Miras Haus',
    beschreibung: 'Ein kleines Haus am Nordrand von Lindmoor, so nah am Wald wie möglich. Drinnen riecht es nach Steinpilz. Das Dach hat Mira 2039 mit Solarziegeln neu gedeckt, zusammen mit Jonte, der dabei einmal fast heruntergefallen wäre.',
    dach: { deckung: 'ziegel', farbe: '#7a4a34', giebel: '#b8d870', solar: [.5, 4.5], schornstein: [4.2, 1] },
    lichtInnen: [[3, 3, 56]],
    plan: [
      'WWWWWW',
      'W....F',
      'F....W',
      'W....T',
      'F....W',
      'WWFWWW',
    ],
  },
  {
    id: 'okafor', pos: [26, 114], groesse: [7, 7], farbe: '#a8c8f0', akzent: '#e0a128',
    name: 'Haus Okafor',
    beschreibung: 'Hier wohnen Ines Okafor, die Energiewartin des Dorfs, und ihre Tochter Lene. Am Gartentor hängt ein Schild: „Strom: 6,2 kWp. Hühner: zu viele. Klingeln: Lene macht auf.“',
    dach: { deckung: 'ziegel', farbe: '#c86a3a', giebel: '#a8c8f0', solar: [.5, 6.3], schornstein: [1.2, 1.2] },
    lichtInnen: [[1.8, 2, 30], [4.6, 2, 30], [3.5, 4.6, 50]],
    plan: [
      'WWWWWWW',
      'W..W..F',
      'F..W..W',
      'WdWWWdW',
      'W.....T',
      'F.....W',
      'WWWFWWW',
    ],
  },
  {
    id: 'bernd', pos: [60, 96], groesse: [7, 7], farbe: '#f2e0b8', akzent: '#2f5fb3',
    name: 'Bernds Häuschen',
    beschreibung: 'Bernd Kowalczyk, 78, wohnt hier seit 1989, seit 2040 mit seinem Enkel Jonte. Das Haus war das erste in Lindmoor mit Solardach (2009, „damals haben alle gelacht“). Die alten Module hängen heute am Hühnermobil.',
    dach: { deckung: 'schiefer', giebel: '#f2e0b8', solar: [.6, 6.3], schornstein: [5.3, 1.2], moos: [[.4, 6.9], [3.2, 7.1], [6.5, 6.6]] },
    lichtInnen: [[1.8, 2, 30], [4.8, 2, 30], [3.5, 4.6, 50]],
    plan: [
      'WWWWWWW',
      'W..W..F',
      'F..W..W',
      'WdWWWdW',
      'F.....W',
      'W.....F',
      'WWTWWWW',
    ],
  },
];
const H = Object.fromEntries(DORF_HAEUSER.map(h => [h.id, h]));
// Kachel relativ zum Haus -> absolute Kachel
export const im = (id, x, y) => [H[id].pos[0] + x, H[id].pos[1] + y];

// ---------- Boden ----------
const ell = (x, y, cx, cy, rx, ry) => ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2;
const hash2 = (x, y, s = 0) => { let h = Math.imul(x + 31, 374761393) ^ Math.imul(y + 17, 668265263) ^ Math.imul(s + 1, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// Der Lindbach fließt quer durch den Süden
export const bachY = (x) => 124.6 + Math.sin(x * .07) * 1.3;
export const istBach = (x, y) => Math.abs(y + .5 - bachY(x + .5)) < 1.05;
export const istPlatz = (x, y) => x >= 37 && x <= 51 && y >= 101 && y <= 115 && Math.abs(x - 44) + Math.abs(y - 108) <= 12;

// Lichtung des Dorfs (offene Fläche): großes Oval plus alles Offene bis zum Kartenrand im Süden und Osten
export function imDorf(x, y) {
  if (y < 84) return false;
  const w = (hash2(x, y, 8) - .5) * .25;
  if (ell(x, y, 44, 108, 28, 23) + w < 1) return true;
  if (y >= 117 && x >= 12 + (hash2(x, y, 3) < .5 ? 0 : 1)) return true;  // Garten, Bach, Äcker bis zum Südrand
  if (x >= 58 && y >= 90 + Math.max(0, 70 - x) * .3) return true;     // Wiese im Osten bis zum Rand
  if (ell(x, y, 19, 98, 5, 7) + w < 1) return true;                  // Windbuckel
  return false;
}

export function dorfBoden(x, y) {
  if (istBach(x, y)) return 'wasser';
  if (!imDorf(x, y)) return null;
  if (istPlatz(x, y)) return 'pflaster';
  if (y >= 144) return 'lichtung';                                    // Wildblumenwiese hinter der Hecke
  if (y >= 135) return 'gras';                                        // Feldrain und Bahndamm (siehe bahn.js)
  if (y > bachY(x) + 1.6 && x > 14) return 'acker';
  if (ell(x, y, 19, 98, 5, 7) < 1) return 'lichtung';
  return 'gras';
}

// Wege im Dorf (Trampelpfade aus Kies)
export const DORF_WEGE = [
  [[42, 79], [41, 86], [38, 94], [38, 101]],           // Südweg: von Jorins Hütte zum Lindenplatz
  [[50, 102], [57, 103], [68, 104], [79, 103]],         // Ostweg nach Moorbach (Bahnhof, 6 km)
  [[42, 99], [42, 101]],                                // Backstube
  [[53, 98], [53, 100], [51, 102]],                     // Reparatur-Café
  [[36, 109], [37, 109]],                               // Lindenhaus
  [[31, 96], [35, 97], [38, 97]],                       // Miras Haus
  [[33, 118], [36, 116], [38, 114]],                    // Haus Okafor
  [[62, 102], [62, 103]],                               // Bernds Häuschen
  [[44, 116], [44, 122]],                               // durch den Garten
];
// Wildwechsel, die vom Wald ins Dorf führen (bleiben baumfrei)
export const DORF_WECHSEL = [
  [[60, 79], [61, 84], [60, 88]],                       // Miras Pilzrunde führt nach Hause
];

// ---------- Was im Dorf steht ----------
const W = (id, x, y) => im(id, x, y);
export const DORF_PLATZIERT = [
  // --- Lindenplatz ---
  { id: 'dorflinde', item: 'dorflinde', pos: LINDE },
  { id: 'bank-nord', item: 'dorfbank', pos: [44, 105], name: 'Bank „Bienenkönigin“', beschreibung: 'Namensschild von Lene, 9: „Hier sitzt die Bienenkönigin (Opa Bernd)“.' },
  { id: 'bank-west', item: 'dorfbank', pos: [41, 107], r: 3, name: 'Bank „Ruhe bitte“', beschreibung: 'Das Schild haben die Kinder 2040 für Bernd gemalt, weil er hier jeden Mittag schläft.' },
  { item: 'trinkbrunnen', pos: [42, 113] },
  { id: 'stand-gemuese', item: 'marktstand', pos: [38, 113], variante: 0, name: 'Gemüsestand', beschreibung: 'Tomaten, Salat und Möhren aus dem Gemeinschaftsgarten. Den Preis handelt Vorrat mit den Fürsprechern der Kundschaft aus. Ines tauscht nur mit Mira, und nie gegen Zucchini („Davon haben wir selbst zu viele“).' },
  { id: 'stand-eier', item: 'marktstand', pos: [47, 103], variante: 1, name: 'Eier und Honig', beschreibung: 'Eier vom Hühnermobil, Honig von Jorins Bienen. Die Fürsprecher handeln die Preise aus, Bernd schreibt sie trotzdem mit Bleistift ins Heft. „Falls der Strom ausfällt.“' },
  { id: 'stand-dinge', item: 'marktstand', pos: [49, 107], r: 1, variante: 2, name: 'Tauschregal', beschreibung: 'Bücher, Toaster, Spielzeug: Was repariert ist und keiner mehr braucht, kommt hierher. Nimm eins, bring eins.' },
  { id: 'dorfanzeige', item: 'dorfanzeige', pos: [36, 111] },
  { item: 'laterne', id: 'dorf-laterne-1', pos: [38, 106] }, { item: 'laterne', id: 'dorf-laterne-2', pos: [48, 112] },
  { item: 'laterne', id: 'dorf-laterne-3', pos: [39, 98] }, { item: 'laterne', id: 'dorf-laterne-4', pos: [51, 104] },
  { item: 'blumen', pos: [36, 107], variante: 1 }, { item: 'blumen', pos: [36, 112], variante: 2 }, { item: 'blumen', pos: [46, 100], variante: 3 },
  { item: 'wegweiser', pos: [39, 100], name: 'Wegweiser am Lindenplatz', beschreibung: '„Lindmoorer Forst 1,7 km · Halt Lindmoor Süd (Holzlandbahn) 0,6 km · Moorbach 11 km · Jena 15 km · Lindenfest: noch 19 Tage“. Der letzte Arm wird jeden Morgen von Lene umgedreht.' },

  // --- Backstube ---
  // Bäder: In jedem Haus eine gedruckte Nasszelle (Programm von 2036), Tür nach +x (r: 3) bzw. +y (r: 0).
  // Wer drin ist, ist versteckt; die Lampe über der Tür zeigt rot. Stehplatz davor: BAD[...] in figuren/bedarf.js
  { id: 'bad-backstube', item: 'nasszelle', pos: W('backstube', 5, 5), r: 3, innen: true, zustand: 'frei' },
  { id: 'bad-cafe', item: 'nasszelle', pos: W('cafe', 1, 5), r: 3, innen: true, zustand: 'frei', beschreibung: 'Die Café-Toilette. An der Tür ein Zettel von Yusuf: „Spülung repariert. Wieder. Bitte nicht zu fest drücken.“ Es gibt keine Spülung, es ist eine Trenntoilette. Der Zettel ist ein Witz, den nur Stammgäste verstehen.' },
  { id: 'bad-lindenhaus', item: 'nasszelle', pos: W('lindenhaus', 1, 3), r: 3, innen: true, zustand: 'frei' },
  { id: 'bad-mira', item: 'nasszelle', pos: W('mirahaus', 1, 3), r: 3, innen: true, zustand: 'frei' },
  { id: 'bad-okafor', item: 'nasszelle', pos: W('okafor', 2, 1), innen: true, zustand: 'frei', beschreibung: 'Das Bad der Okafors. Morgens um 6:40 wird hier verhandelt, wer zuerst darf. Lene verliert fast immer, weil Pünktchen ihr erklärt, dass Erwachsene länger brauchen.' },
  { id: 'bad-bernd', item: 'nasszelle', pos: W('bernd', 2, 1), innen: true, zustand: 'frei', beschreibung: 'Bernd hat das gedruckte Bad 2036 zuerst abgelehnt („Ein Klo aus dem Drucker, was kommt als Nächstes?“) und dann als Erster im Dorf gelobt. Jonte hat drinnen ein Radio montiert.' },
  // Öffentliche Diagnose-Toilette am Lindenplatz (Gesundheitsgesetz 2036)
  { id: 'klo-platz', item: 'diagnoseklo', pos: [53, 103], r: 3, zustand: 'frei' },
  { id: 'backofen', item: 'backofen', pos: W('backstube', 1, 1), innen: true, zustand: 'an' },
  { item: 'teigtisch', pos: W('backstube', 4, 1), innen: true },
  { item: 'mehlsaecke', pos: W('backstube', 6, 1), innen: true },
  { item: 'ladepad', pos: W('backstube', 7, 2), innen: true },
  { item: 'ladentheke', pos: W('backstube', 1, 3), innen: true },
  { item: 'brotregal', pos: W('backstube', 3, 5), r: 1, innen: true },
  { id: 'bett-tilde', item: 'bett', pos: W('backstube', 7, 4), innen: true, zustand: 'leer', name: 'Tildes Bett', beschreibung: 'Schmal, hart und um vier Uhr morgens leer. Über dem Kopfende hängt das Meisterbrief-Foto von 1991.' },
  { item: 'nachttisch', pos: W('backstube', 5, 4), innen: true, name: 'Nachttisch', beschreibung: 'Ein Wecker mit Glocke. Tilde traut den KIs, aber nicht beim Aufstehen.' },
  { item: 'regentank', pos: [49, 94], name: 'Zisterne der Backstube', beschreibung: '3.000 Liter. Fürs Brot nimmt Tilde Quellwasser, mit dem Regenwasser wird geputzt und gegossen.' },
  { item: 'hocker', pos: [44, 100], name: 'Tildes Hocker', beschreibung: 'Hier sitzt Tilde um neun mit ihrem ersten Kaffee und schaut, wer zum Markt kommt.' },

  // --- Reparatur-Café ---
  { item: 'werkbank', pos: W('cafe', 1, 1), innen: true },
  { item: 'teileregal', pos: W('cafe', 3, 1), innen: true },
  { id: 'abholregal', item: 'regal', pos: W('cafe', 1, 4), r: 3, innen: true, name: 'Abholregal', beschreibung: 'Fertig repariert, mit Zettel: „Radio Bernd – Kondensator getauscht“, „Lenes Taschenlampe – Batterie war falsch rum“, „Wasserkocher Hanne – zum 4. Mal“.' },
  { item: 'cafetisch', pos: W('cafe', 5, 4), innen: true },
  { item: 'stuhl', pos: W('cafe', 4, 4), r: 3, innen: true }, { item: 'stuhl', pos: W('cafe', 6, 4), r: 1, innen: true },
  { item: 'cafetisch', pos: W('cafe', 3, 5), innen: true },
  { id: 'bett-yusuf', item: 'bett', pos: W('cafe', 6, 1), innen: true, zustand: 'belegt', name: 'Yusufs Bett', beschreibung: 'Ein Bett aus einer alten Werkbank. Natürlich.' },
  { item: 'nachttisch', pos: W('cafe', 5, 1), innen: true, name: 'Nachttisch', beschreibung: 'Darauf ein Radio aus den 1960ern, das Yusuf dreimal repariert hat. Es spielt nur noch Deutschlandfunk.' },
  { item: 'ladesaeule', pos: [56, 100], name: 'Ladesäule am Café', beschreibung: 'Hier lädt Yusuf reparierte Akkus für den ersten Test, und Krume lädt, wenn sie zur Reparatur kommt.' },

  // --- Lindenhaus ---
  { item: 'ratstisch', pos: W('lindenhaus', 3, 6), innen: true },
  { item: 'stuhl', pos: W('lindenhaus', 3, 7), r: 2, innen: true }, { item: 'stuhl', pos: W('lindenhaus', 4, 7), r: 2, innen: true }, { item: 'stuhl', pos: W('lindenhaus', 5, 7), r: 2, innen: true },
  { item: 'stuhl', pos: W('lindenhaus', 4, 5), innen: true }, { item: 'stuhl', pos: W('lindenhaus', 5, 5), innen: true }, { item: 'stuhl', pos: W('lindenhaus', 6, 6), r: 1, innen: true },
  { item: 'kueche', pos: W('lindenhaus', 1, 5), innen: true, name: 'Teeküche', beschreibung: 'Zwölf Tassen, alle verschieden. Jede Tasse hat jemand aus dem Dorf mitgebracht. Die mit dem Sprung gehört Bernd.' },
  { item: 'dingeregal', pos: W('lindenhaus', 5, 1), innen: true }, { item: 'dingeregal', pos: W('lindenhaus', 6, 1), innen: true },
  { item: 'regal', pos: W('lindenhaus', 7, 1), innen: true, name: 'Dorfarchiv', beschreibung: 'Protokolle des Dorfrats seit 2032, ausgedruckt, weil Hanne sagt: „Papier hat noch nie einen Stromausfall gehabt.“' },
  { id: 'bett-hanne', item: 'bett', pos: W('lindenhaus', 1, 1), innen: true, zustand: 'belegt', name: 'Hannes Bett', beschreibung: 'Mit einer Decke aus 64 Strickquadraten, jedes von jemand anderem aus dem Dorf.' },
  { item: 'schrank', pos: W('lindenhaus', 3, 1), innen: true, name: 'Hannes Schrank', beschreibung: 'Darin der Schlüsselbund für alles in Lindmoor, was noch einen Schlüssel hat (drei Dinge).' },
  { item: 'sessel', pos: W('lindenhaus', 3, 3), r: 1, innen: true },

  // --- Miras Haus ---
  { id: 'bett-mira', item: 'bett', pos: W('mirahaus', 1, 1), innen: true, zustand: 'belegt', name: 'Miras Bett', beschreibung: 'Ungemacht. Auf dem Kopfkissen ein Notizbuch, auf dem Notizbuch ein Apfel.' },
  { item: 'pilzregal', pos: W('mirahaus', 1, 4), innen: true },
  { item: 'mikroskop', pos: W('mirahaus', 3, 3), innen: true },
  { item: 'kueche', pos: W('mirahaus', 2, 1), innen: true, name: 'Miras Küche', beschreibung: 'Drei Pfannen, alle für Pilze. Im Regal: getrocknete Steinpilze, Apfelchips, ein Glas Honig von Jorin (nicht angebrochen, „zu schade“).' },
  { item: 'garderobe', pos: W('mirahaus', 4, 4), innen: true, name: 'Garderobe', beschreibung: 'Der grüne Filzhut hängt hier nie, weil Mira ihn nachts im Bett vergisst.' },

  // --- Haus Okafor ---
  { id: 'bett-ines', item: 'bett', pos: W('okafor', 1, 1), innen: true, zustand: 'belegt', name: 'Ines’ Bett', beschreibung: 'Daneben ein Tablet mit den Werten des Quartierspeichers. Ines schaut nachts nur einmal drauf. Sagt sie.' },
  { id: 'bett-lene', item: 'bett', pos: W('okafor', 5, 1), innen: true, zustand: 'belegt', name: 'Lenes Bett', beschreibung: 'Voller Kuscheltiere. Eins davon ist ein gestrickter Bäckerroboter.' },
  { item: 'regal', pos: W('okafor', 4, 1), innen: true, name: 'Lenes Regal', beschreibung: 'Steine, Federn, ein Storchenei (leer, offiziell gefunden), und 31 Bücher über Tiere.' },
  { item: 'kueche', pos: W('okafor', 3, 5), innen: true, name: 'Küche', beschreibung: 'Kocht mit Strom vom eigenen Dach. Auf dem Kühlschrank: der Gartendienst-Plan und ein Bild von Krume mit Schnupfen.' },
  { item: 'tisch', pos: W('okafor', 2, 5), innen: true, name: 'Küchentisch', beschreibung: 'Hier macht Lene Hausaufgaben. Und Ines die Energiebilanz des Dorfs.' },
  { item: 'stuhl', pos: W('okafor', 1, 5), r: 1, innen: true },

  // --- Bernds Häuschen ---
  { id: 'bett-bernd', item: 'bett', pos: W('bernd', 1, 1), innen: true, zustand: 'belegt', name: 'Bernds Bett', beschreibung: 'Seit 1989 dasselbe Bett. Neue Matratze 2040, „weil der Junge darauf bestanden hat“.' },
  { id: 'bett-jonte', item: 'bett', pos: W('bernd', 5, 1), innen: true, zustand: 'belegt', name: 'Jontes Bett', beschreibung: 'Darüber ein Poster vom Lastenrad-Rennen Moorbach 2041 (Platz 3).' },
  { item: 'regal', pos: W('bernd', 4, 1), innen: true, name: 'Jontes Regal', beschreibung: 'Werkzeug, Fahrradteile, ein Lehrbuch „Elektroniker für Energietechnik, 2. Lehrjahr“.' },
  { item: 'tisch', pos: W('bernd', 2, 4), innen: true, name: 'Bernds Tisch', beschreibung: 'Darauf das Haushaltsbuch, in Bleistift, seit 1989.' },
  { item: 'stuhl', pos: W('bernd', 1, 4), r: 3, innen: true },
  { item: 'sessel', pos: W('bernd', 4, 4), innen: true, name: 'Bernds Sessel', beschreibung: 'Hier hört Bernd abends Radio. Ein echtes, mit Knöpfen.' },
  { id: 'ofen-bernd', item: 'ofen', pos: W('bernd', 5, 5), innen: true, name: 'Kachelofen', beschreibung: 'Heizt mit Holz aus dem Lindmoorer Forst, nur im Winter. Im Sommer steht eine Katze darauf, meistens Socke.' },

  // --- Platz-Osten: Verkehr und Energie ---
  { item: 'lastenradstation', pos: [57, 105] },
  { item: 'quartierspeicher', pos: [54, 108] },
  { item: 'ladesaeule', pos: [56, 107], name: 'Ladesäule am Speicher', beschreibung: 'Die schnelle Säule. Hier hängt Jonte morgens den Genossenschafts-Transporter an.' },
  { item: 'wetterstation', pos: [68, 112], name: 'Wetterstation Lindmoor', beschreibung: 'Die offizielle Station des Dorfs, seit 2031 Teil des Wetterdienstes. Sie steht frei auf der Ostwiese, mehr als zehn Meter von Häusern und Bäumen, sonst würden Wind und Temperatur verfälscht. Bernd liest sie jeden Morgen ab, obwohl sie das allein kann. „Kontrolle“, sagt er.' },

  // --- Holzhof der Forstgenossenschaft (Trockenlager, Stützpunkt der Abhol-Karawane, siehe figuren/karawane.js) ---
  { id: 'holzhof', item: 'holzhof', pos: [70, 97] },
  { id: 'bad-holzhof', item: 'nasszelle', pos: [75, 99], r: 3, zustand: 'frei', name: 'Nasszelle am Holzhof', beschreibung: 'Für die Nachtschicht: Seit 2037 steht am Holzhof ein Mini-Bad, weil der Betriebsrat der Genossenschaft fand, dass „hinter den Holzstapel“ kein Arbeitsplatz ist. Wiebke hat für die Tür gestimmt.' },

  // --- Windbuckel ---
  { item: 'kleinwindrad', pos: [19, 96] }, { item: 'kleinwindrad', pos: [17, 101] }, { item: 'kleinwindrad', pos: [22, 101] },

  // --- Gemeinschaftsgarten ---
  { item: 'gemuesebeet', pos: [39, 118], variante: 0 }, { item: 'gemuesebeet', pos: [41, 118], variante: 1 },
  { item: 'gemuesebeet', pos: [45, 118], variante: 2 }, { item: 'gemuesebeet', pos: [47, 118], variante: 0 },
  { item: 'gemuesebeet', pos: [39, 120], variante: 2 }, { item: 'gemuesebeet', pos: [41, 120], variante: 1 },
  { item: 'gemuesebeet', pos: [45, 120], variante: 1 }, { item: 'gemuesebeet', pos: [47, 120], variante: 2 },
  { item: 'hochbeet', pos: [50, 117], name: 'Hochbeet der Dorfschule', beschreibung: 'Kürbisse mit Namen. Der größte heißt „Bernd“.' },
  { item: 'kompost', pos: [50, 121] },
  { item: 'regentank', pos: [37, 119], name: 'Gartenzisterne', beschreibung: 'Fängt das Wasser vom Lindenhaus-Gründach. Ines hat ihr einen Füllstandsfühler gebaut, der piept, wenn die Kinder zu viel gießen.' },
  { id: 'huehnermobil', item: 'huehnermobil', pos: [53, 117] },
  { item: 'vogelhaus', pos: [36, 121], name: 'Schwalbenhotel', beschreibung: 'Kunstnester für Mehlschwalben, weil die neuen Häuser keine rauen Wände mehr haben. Zwölf Zimmer, elf belegt.' },
  { item: 'bienenstock', pos: [34, 117], name: 'Bienenkorb der Dorfschule', beschreibung: 'Ein Volk Carnica, betreut von der Dorfschule und von Jorin, der dafür Brot bekommt.' },

  // --- Bach und Wiese ---
  { item: 'pegelmesser', pos: [55, 122] },
  { id: 'storchenmast', item: 'storchenmast', pos: [62, 120] },
  { item: 'obstbaum', pos: [35, 90] }, { item: 'obstbaum', pos: [32, 89], variante: 1 }, { item: 'obstbaum', pos: [22, 106] },
  { item: 'obstbaum', pos: [48, 89], variante: 1 }, { item: 'obstbaum', pos: [57, 89] },
  { item: 'blumen', pos: [58, 113], variante: 0 }, { item: 'blumen', pos: [63, 110], variante: 1 }, { item: 'blumen', pos: [66, 116], variante: 2 }, { item: 'blumen', pos: [52, 113], variante: 3 },
  { item: 'schilf', pos: [30, 123] }, { item: 'schilf', pos: [48, 125] }, { item: 'schilf', pos: [66, 124] }, { item: 'schilf', pos: [72, 125] },
];

// Effekte im Dorf (gleiches Format wie EFFEKTE in karte.js)
export const DORF_EFFEKTE = {
  rauch: [
    { wenn: 'backofen', zustand: 'an', haus: 'backstube', pos: [40 + 1.55, 93 + 1.45], z: 55 + 32 + 25 },
    { wenn: 'ofen-bernd', zustand: 'an', haus: 'bernd', pos: [60 + 5.65, 96 + 1.55], z: 55 + 32 + 25 },
  ],
  schmetterlinge: [[42, 119], [46, 121], [48, 117], [40, 121], [60, 114], [64, 112], [20, 99], [33, 118]],
  libellen: [[50, 124], [60, 125], [36, 124]],
  gluehwuermchen: [[45, 121, 6], [58, 123, 7], [20, 98, 5]],
  schwalben: [[44, 96, 7], [55, 95, 6], [47, 122, 8]],
  nebel: [[20, 124, 5], [35, 124, 6], [50, 125, 6], [65, 124, 6], [76, 124, 4], [40, 129, 6], [60, 129, 6], [68, 110, 6], [66, 92, 5],
    [44, 108, 5], [44, 119, 4], [19, 98, 4], [30, 88, 5], [55, 86, 5]],
  froesche: [[30, 123], [45, 123], [57, 123], [66, 123], [38, 126], [43, 117]],
  schnecken: [[40, 117], [46, 117], [48, 121], [38, 121], [41, 110], [36, 114]],
  wuermer: [[42, 100], [45, 111], [47, 106], [52, 103], [44, 117], [44, 120], [38, 99], [40, 104]],
};
