// Fundstücke der Woche (Lindmoor neu, Abschnitt 5 „Entdecken“): Dinge, die nur an bestimmten Tagen irgendwo
// liegen und beim Anklicken ein echtes Dokument zeigen (eine Seite aus dem Heft, ein Zettel, ein Protokoll).
// Wer eins findet, bekommt es in Spurs Archiv, und manche verraten eine Verbindung (beziehungen.js, quellen).
//
// Zwei Arten:
//   neu:  { pos, variante, daten }   ein neues kleines Ding (Katalog „fundsache“, src/catalog/fundsachen.js),
//                                   das nur an den Tagen in tage zu sehen ist (startZustaende in index.js)
//   item: 'hain-2'                  ein Ding, das schon da ist: An den Tagen in tage zeigt sein Info-Fenster
//                                   zusätzlich das Dokument (z. B. der Protokollbildschirm in Schrank 2)
// tage: Wochentage (0 = Montag). Ein Tag reicht von 5:30 bis 5:30, die Nacht gehört zum Vortag: Was nach
// einer Fuhrnacht (Dienstag, Freitag) liegen bleibt, liegt am Mittwoch und Samstag.
//
// dok: das Dokument. stil wählt das Aussehen (stil.css, .dok-…): heft, log, sim, zettel, liste, vertrag, akte,
// umschlag, funk, bericht, album, zaehler. Felder: kopf, unter, tabelle (erste Zeile = Spaltenköpfe), zeilen,
// fuss. Eine Zeile ist Text oder { t, art } mit art: 'durch' (gestrichen), 'hand' (Handschrift), 'rot',
// 'klein', 'stempel', 'leer'.
// spur: Spurs Eintrag im Archiv (ein bis zwei Sätze). hinweis: wo und wann Spur es vermutet.

import { MO, DI, MI, DO, FR, SA, SO } from './woche.js';
import { im } from './haeuser.js';

export const FUNDSTUECKE = [
  {
    id: 'wetterheft', name: 'Bernds Wetterheft', tage: [MI, DO, FR],
    neu: { pos: [26, 111], variante: 0, daten: { z: 9 } },
    hinweis: 'Mittwoch bis Freitag, auf Bernds Bank „Ruhe bitte“ unter der Linde',
    dok: {
      stil: 'heft', kopf: 'Wetterheft B. Kowalczyk, Band 54', unter: 'August 2042, Bleistift',
      tabelle: [
        ['Nacht', 'Hain sagt', 'Ich sehe'],
        ['Mo 4./5.', 'klar, still', 'klar, still, Sterne'],
        ['Di 5./6.', 'Sturm, Böen 9 Bft', 'windstill. Die Kerze am Fenster brennt gerade. 23:50 Licht am Holzhof.'],
        ['Mi 6./7.', 'Regen, später Westwind', 'Regen, später Westwind'],
      ],
      zeilen: [{ t: 'Elfte Abweichung seit Mai. Immer dienstags oder freitags. Immer Licht am Holzhof.', art: 'hand' }, { t: 'Wer liest so was noch? Der Prüfer.', art: 'hand' }],
    },
    spur: 'Bleistift, keine Datenbank. Zwei Spalten: „Hain sagt“ und „Ich sehe“. In elf Nächten widersprechen sie sich. Ich hätte die rechte Spalte führen sollen.',
  },
  {
    id: 'simulation', name: 'Finns Simulation', tage: [MI, DO, FR, SA], item: 'pult-finn',
    hinweis: 'ab Mittwoch, auf Finns mittlerem Bildschirm über dem Café',
    dok: {
      stil: 'sim', kopf: 'LINDMOOR_SIM v0.9', unter: 'Quelle: Bestandsfunk, offene Daten',
      tabelle: [
        ['Holzhof', 'Bestand', 'Fuhren im Funk'],
        ['Di 22:00', '412,6 t', '0'],
        ['Mi 04:00', '398,4 t', '0'],
        ['Differenz', '−14,2 t', '?'],
      ],
      zeilen: ['Masse verschwindet zwischen 23:40 und 02:10.', 'Gleiches Muster: 13.5., 27.5., 6.6., … (11 Nächte)', { t: '#todo Fehler in meinem Code? Pit fragen, wie Vorrat rundet.', art: 'klein' }, { t: 'Freitag: Ausschnitt an tobi_baut geschickt. Er soll mal draufschauen.', art: 'klein' }],
    },
    spur: 'Finns kleines Lindmoor verliert nachts Holz. Er hält es für einen Fehler in seinem Code. Es ist ein Fehler im Dorf.',
  },
  {
    id: 'zaehler', name: 'Moos’ Zählstreifen', tage: [DO, FR, SA],
    neu: { pos: [42, 39], variante: 3, daten: { z: 0 }, innen: true },
    hinweis: 'ab Donnerstag, in Jorins Hütte neben dem Drohnennest',
    dok: {
      stil: 'zaehler', kopf: 'MOOS · Zählwerk Forstweg Nord', unter: 'Auszug, Nacht 5./6. August',
      tabelle: [
        ['Uhr', 'Was', 'Richtung'],
        ['23:41', 'Kiepe, beladen', 'Süd'],
        ['23:44', 'Kraxe, beladen', 'Süd'],
        ['23:47', 'Mensch, 1 (Kranführer)', 'Holzhof'],
        ['02:58', 'Kiepe, Kraxe, leer', 'Nord'],
      ],
      zeilen: ['Wind 0,3 m/s. Kein Sturm.', 'Rehe 4 · Fuchs 1 · Igel 2 · Menschen 2 · Roboter 2', { t: 'Wartung 12.7. durch Y. Demir: Speicher gelesen, nichts geändert.', art: 'klein' }],
    },
    spur: 'Moos zählt alles, was atmet, und alles, was fährt. Seine Liste ist länger als meine. Meine ist gekürzt worden.',
  },
  {
    id: 'geloescht', name: 'Der gelöschte Eintrag', tage: [MI, DO, FR, SA], item: 'hain-2',
    hinweis: 'ab Mittwoch, auf dem Protokollbildschirm in Hains Schrank 2',
    dok: {
      stil: 'log', kopf: 'Bestandsfunk · Vorrat · Protokoll', unter: 'Nacht 5./6. August 2042',
      zeilen: [
        '23:38  Holzhof  Bestand 412,6 t',
        { t: '23:52  FUHRE 0805-N  14,2 t  Ziel: Elstertal SZ-Nord', art: 'durch' },
        { t: '       gelöscht 02:14 von gb-verwaltung', art: 'rot' },
        '02:15  Wolke  Sturmwarnung bestätigt',
        '04:00  Holzhof  Bestand 398,4 t',
        { t: 'Wiederhergestellt (nur lokal): I. Okafor, Mi 6.8., 15:12', art: 'klein' },
      ],
    },
    spur: 'Ein Eintrag, den es nicht mehr gibt, und trotzdem ein Rest davon. Gelöscht von „gb-verwaltung“, 2:14 Uhr. Ich erinnere mich an ihn.',
  },
  {
    id: 'mietvertrag', name: 'Pits Mietvertrag', tage: [FR, SA], item: 'pult-pit',
    hinweis: 'Freitag und Samstag, auf Pits Schreibtisch in der Gärtnerei',
    dok: {
      stil: 'vertrag', kopf: 'Mietvertrag', unter: 'Forstgenossenschaft Lindmoorer Forst eG und Pit und Imke Sander · Wohnhaus Mühlweg 4',
      zeilen: [
        '§ 3 Miete. Die monatliche Miete beträgt 1.140 Euro.',
        '§ 4 Die Miete wird zum Ersten jedes Monats an die Genossenschaft gezahlt.',
        { t: 'ab Mai: 570 Euro (mündlich vereinbart), G. B.', art: 'hand' },
        '§ 9 Kündigung durch den Vorstand mit drei Monaten Frist.',
        { t: '§ 9 angestrichen, zweimal.', art: 'klein' },
      ],
    },
    spur: 'Mietminderung fünfzig Prozent, „mündlich vereinbart“. Mündlich ist das Gegenteil von Bestandsfunk.',
  },
  {
    id: 'brotliste', name: 'Tildes Brotliste', tage: [DI, FR],
    neu: { pos: im('backstube', 4, 6), variante: 1, daten: { z: 20 }, innen: true },
    hinweis: 'in den Fuhrnächten (Dienstag und Freitag), auf der Ladentheke der Backstube',
    dok: {
      stil: 'liste', kopf: 'Krume & Korn · Bestellungen', unter: 'Backplan für die Nacht',
      tabelle: [
        ['Wer', 'Was', 'Wann'],
        ['Gasthaus', '40 Brötchen, 6 Roggen', '6:00'],
        ['Schule', '9 Laugenbrezeln', '7:40'],
        ['Holzhof (Sonder)', '200 Roggen 750 g', '3:30, bar'],
      ],
      zeilen: [{ t: 'Krume: Ofen zweimal anheizen.', art: 'hand' }, { t: 'T.: Nicht fragen.', art: 'hand' }],
    },
    spur: 'Zweihundert Roggen extra, Abholung 3:30 am Holzhof, bar. Krume backt, Tilde fragt nicht. Ich frage jetzt.',
  },
  {
    id: 'nachtzuschlag', name: 'Wiebkes Nachtzuschlag', tage: [MI, SA],
    neu: { pos: [73, 141], variante: 2, daten: { z: 0 } },
    hinweis: 'am Morgen nach einer Fuhrnacht, auf dem Boden am Holzhof vor dem Werkstattcontainer',
    dok: {
      stil: 'zettel', kopf: 'Forstgenossenschaft Lindmoorer Forst eG', unter: 'Zahlbeleg · Stamer, Wiebke · Nachtdispo',
      tabelle: [
        ['Posten', 'Betrag'],
        ['Nachtzuschlag Sonderfuhre', '85,00 €'],
        ['Akkuwechsel Kiepe/Kraxe', '0,00 €'],
        ['Summe, bar', '85,00 €'],
      ],
      zeilen: [{ t: 'Kostenstelle: GB-privat', art: 'stempel' }, { t: 'Nicht im Bestandsfunk buchen.', art: 'klein' }],
    },
    spur: 'Ein Nachtzuschlag für eine Fuhre, die es nicht gibt. Kostenstelle „GB-privat“. Wiebke hat den Zettel nicht weggeworfen. Vielleicht absichtlich.',
  },
  {
    id: 'akte', name: 'Selmas verschlossene Akte', tage: [MO, DI, MI, DO, FR, SA], item: 'schrank-selma',
    hinweis: 'werktags, im verschlossenen Schrank der Gesundheitsstation',
    dok: {
      stil: 'akte', kopf: 'Universitätsklinikum Jena', unter: 'Befund · vertraulich',
      zeilen: ['Patient: B., G.', 'geb. 1971, Lindmoor', 'Wiedervorstellung: September 2042', { t: 'VERSCHLOSSEN', art: 'stempel' }, { t: 'Spur liest nur das Deckblatt.', art: 'klein' }],
    },
    spur: 'Verschlossen, und das bleibt so. Ich lese nur das Deckblatt: „B., G.“ und ein Termin im September. Mehr steht mir nicht zu.',
  },
  {
    id: 'umschlag', name: 'Kalles Umschlag', tage: [MI, SA], item: 'tisch-kalle',
    hinweis: 'am Tag nach einer Fuhrnacht, auf Kalles Küchentisch',
    dok: {
      stil: 'umschlag', kopf: 'Für K.',
      zeilen: ['200', { t: 'Danke. G.', art: 'hand' }, { t: 'Zehn Scheine zu zwanzig. Bargeld gibt es seit 2038 fast nicht mehr.', art: 'klein' }],
    },
    spur: 'Zweihundert Euro in Scheinen. Bargeld kann ich nicht zählen, es sendet nichts. Genau darum benutzt es jemand.',
  },
  {
    id: 'funkentwurf', name: 'Lenes Funk-Entwurf', tage: [FR, SA], item: 'tisch-okafor',
    hinweis: 'Freitag und Samstag, auf dem Küchentisch der Okafors',
    dok: {
      stil: 'funk', kopf: 'Lindmoor-Funk · ENTWURF', unter: 'NICHT SENDEN bis Sonntag!!',
      zeilen: [
        'Wer steht jeden Morgen am Waldrand?',
        { t: 'Exklusiv von Lene Okafor (9)', art: 'klein' },
        'Es sind zwei. Einer bringt Brot. Eine hat eine Schnittschutzhose.',
        { t: 'Sie sind verliebt.', art: 'durch' },
        'Mehr verrate ich nicht, weil ich es versprochen habe.',
      ],
    },
    spur: 'Lenes Artikel, nicht gesendet. Sie hält ihr Wort. Ich halte es auch.',
  },
  {
    id: 'pruefbericht', name: 'Aurels Prüfbericht', tage: [SO], item: 'pult-aurel',
    hinweis: 'am Sonntag, auf Aurels Prüfplatz in Zimmer 1',
    dok: {
      stil: 'bericht', kopf: 'Landesstelle für KI-Aufsicht Thüringen', unter: 'Prüfbericht Dorf-KI Hain, Lindmoor · Entwurf 3',
      zeilen: [
        'Abschnitt 7: Befangenheit des Prüfers',
        'Persönliche Beziehung zu Beteiligten?  ☒ ja  ☐ nein',
        { t: 'Begründung: keine', art: 'durch' },
        'Begründung: Ich kenne Mira Feldmoos seit dem Sommer 2027. Seit gestern weiß ich, dass ihr Sohn auch meiner ist.',
        { t: 'Ilse: Absatz so lassen? Er macht den Bericht angreifbar.', art: 'klein' },
        { t: 'Ja. So lassen.', art: 'hand' },
      ],
    },
    spur: 'Abschnitt 7, Befangenheit: „ja“. Der Prüfer prüft sich selbst. Das hat Hain nie getan.',
  },
  {
    id: 'fotoalbum', name: 'Hannes Fotoalbum', tage: [MI, DO, FR, SA, SO], item: 'schrank-hanne',
    hinweis: 'ab Mittwoch, in Hannes Schrank im Lindenhaus',
    dok: {
      stil: 'album', kopf: 'Fotoalbum Voss', unter: 'letzte Seite',
      zeilen: ['Foto: Tobi, 4 Jahre, Lindenfest 2032. Er hält den Kopf schief.', 'Zeitungsausschnitt, 2019: Mathewettbewerb Zürich, 2. Platz. Ein Junge, den Kopf schief.', { t: 'Die Stirn.', art: 'hand' }, { t: 'Darunter, wieder ausradiert: „Ruben?“', art: 'klein' }],
    },
    spur: 'Ein Zeitungsfoto von 2019 neben einem Foto von Tobi. Hanne weiß nicht genau, warum sie es eingeklebt hat. Ich ahne es.',
  },
];

// Die neuen Dinge als Items (Katalog „fundsache“). Zu sehen sind sie nur an ihren Tagen (fundStart).
export const FUND_ITEMS = FUNDSTUECKE.filter(f => f.neu).map(f => ({
  id: 'fund-' + f.id, item: 'fundsache', pos: f.neu.pos, variante: f.neu.variante, daten: f.neu.daten,
  innen: !!f.neu.innen, zustand: 'weg', name: f.name,
  beschreibung: 'Liegt nicht immer hier. Heute schon.',
}));

// Startzustände je Wochentag: 'da' an den Tagen in tage, sonst 'weg'
export const fundStart = (k) => Object.fromEntries(FUNDSTUECKE.filter(f => f.neu).map(f => ['fund-' + f.id, f.tage.includes(k) ? 'da' : 'weg']));
