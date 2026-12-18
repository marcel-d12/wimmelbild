// Kleine Begegnungen am Jenaer Markt, gebaut mit dem Begegnungs-Baukasten (src/engine/muster.js).
// Jede Zeile ist: [wer, was gesagt wird, Optionen]. Wege, Blicke, Sprechzeiten und Rückweg rechnet der Baukasten.
import { treffen, plausch } from '../../engine/muster.js';

// ---------- Morgens ----------

const morgenkaffee = treffen({
  id: 'j-morgenkaffee',
  titel: 'Zwei Becher vor dem Café Hegel',
  beschreibung: 'Aylin bringt Tomasz jeden Morgen einen Kaffee rüber. Heute geht es um Hanfried: Wieder hatte er nachts eine Lichtbrille auf, Nummer 210. Wer setzt sie ihm auf? Tomasz tippt auf einen Studenten, Aylin auf ABBE selbst.',
  t: '0:31',
  wer: ['aylin', 'tomasz'],
  ort: [10, 27],
  mit: { aylin: 'becher' },
  zeilen: [
    ['aylin', 'Morgen, Meister. Hafer, ohne Zucker.', { tu: 'winken' }],
    ['aylin', { gibt: 'becher', an: 'tomasz' }],
    ['tomasz', 'Hast du ihn gesehen? Hanfried hatte wieder eine auf. Nummer 210.'],
    ['aylin', 'Fegewerk war schneller als ich. Wie jeden Morgen.'],
    ['tomasz', 'Ich tipp auf einen Studenten. Einer, der nicht schlafen kann.'],
    ['aylin', 'Ich tipp auf ABBE. Sie hat Humor. Sie zeigt ihn nur nicht.', { tu: 'lachen' }],
    ['tomasz', { ki: 'Wette notiert: ein Kaffee. Auflösung offen.' }],
  ],
});

const gleisreh = plausch({
  id: 'j-gleisreh',
  titel: 'Das Gleisreh von Burgau',
  beschreibung: 'Mats wartet auf die Saalbahn nach Lobeda. Seine KI meldet zwei Minuten Verspätung: ein Reh auf dem Gleis bei Burgau. Es ist immer dasselbe Reh. Die Saalbahn hat ihm eine Nummer gegeben.',
  t: '0:45',
  wer: ['mats'],
  zeilen: [
    ['mats', { ki: 'Deine Bahn kommt zwei Minuten später. Ein Reh auf dem Gleis bei Burgau.' }],
    ['mats', 'Wieder das Reh?', { tu: 'lachen', blick: 'O' }],
    ['mats', { ki: 'Dasselbe. Die Saalbahn führt es als „Gleisreh 3“. Es wartet auf den Zug, dann geht es.' }],
    ['mats', { denk: 'Pünktlicher als ich.' }],
  ],
});

const achse = plausch({
  id: 'j-achse',
  titel: 'Achse drei quietscht',
  beschreibung: 'Hanna baut Saalbahnen. Auf dem Weg zur Arbeit hört sie am Bahnsteig, dass eine Achse quietscht, und schickt der Werkstatt eine Tonaufnahme. Die KI der Saalbahn hatte es schon gemerkt, vor drei Tagen.',
  t: '1:00.5',
  wer: ['hanna'],
  zeilen: [
    ['hanna', 'Hör mal. Hörst du das? Achse drei.', { blick: 'O' }],
    ['hanna', { ki: 'Aufnahme an die Werkstatt geschickt. Die Saalbahn sagt: bekannt seit Montag, Tausch am Freitag.' }],
    ['hanna', { denk: 'Seit Montag. Und mir sagt es keiner.' }],
  ],
});

const kantine = plausch({
  id: 'j-kantine',
  titel: '412 Mittagessen',
  beschreibung: 'Ole kocht in der Kantine am Beutenberg. Die Anmeldungen kommen über Nacht: 412 Essen, davon zu wenige vegetarisch. Seine KI rechnet, Ole entscheidet nach Gefühl.',
  t: '1:46.5',
  wer: ['ole'],
  zeilen: [
    ['ole', { ki: '412 Anmeldungen. Vegetarisch fehlen 38 Portionen, wenn das Wetter so bleibt.' }],
    ['ole', 'Dann mach ich mehr Linsen. Und mehr Brot. Bei Sonne essen alle Brot.', { blick: 'O' }],
    ['ole', { ki: 'Dafür gibt es keine Daten.' }],
    ['ole', 'Doch. Mich.', { tu: 'lachen' }],
  ],
});

const richterin = plausch({
  id: 'j-richterin',
  titel: 'Ein Mann verklagt seine KI',
  beschreibung: 'Selma ist Richterin am Sozialgericht. Ihr erster Fall heute: Ein Mann will von seiner persönlichen KI seine Erinnerungen zurück, also alles, was sie über ihn weiß, ohne Kopie. Es ist der dritte solche Fall in diesem Monat.',
  t: '2:01.5',
  wer: ['selma'],
  zeilen: [
    ['selma', { ki: 'Erster Termin, 9:30: Herr K. gegen seine KI „Fino“. Herausgabe aller Erinnerungen, ohne Kopie.' }],
    ['selma', 'Kann eine KI etwas herausgeben, ohne es zu behalten?', { blick: 'O', tu: 'nicken' }],
    ['selma', { ki: 'Technisch ja. Ob sie dann noch Fino ist, weiß niemand.' }],
    ['selma', { denk: 'Der dritte Fall diesen Monat. Das wird ein Grundsatzurteil.' }],
  ],
});

// ---------- Vormittags auf dem Markt ----------

const bindfaden = treffen({
  id: 'j-bindfaden',
  titel: 'Bindfaden unter Gegnern',
  beschreibung: 'Aylin (Mitsprachler) braucht etwas, um ihr Banner festzubinden. Juri (Menschenmaß) hat Bindfaden. Am 4. Oktober stimmen sie gegeneinander. Heute hilft man sich.',
  t: '1:45',
  wer: ['juri', 'aylin'],
  zeilen: [
    ['aylin', 'Juri, hast du Kabelbinder? Mein Banner flattert weg.'],
    ['juri', 'Kabelbinder nicht. Bindfaden. Hält seit 1850.'],
    ['juri', { tu: 'reichen', dauer: 1.8 }],
    ['aylin', 'Hummel sagt, Bindfaden hält bei Windstärke fünf nicht.'],
    ['juri', 'Dann soll Hummel eben festhalten.', { tu: 'lachen' }],
    ['aylin', 'Danke. Am 4. Oktober kriegst du trotzdem kein Kreuz von mir.'],
    ['juri', 'Und du keins von mir. Gute Nachbarschaft.', { tu: 'nicken' }],
  ],
});

const strengerMann = treffen({
  id: 'j-strenger-mann',
  titel: 'Warum guckt der so streng?',
  beschreibung: 'Ida will von Gerda wissen, warum Hanfried so streng guckt. Gerda erklärt es auf ihre Art, und Ida sagt sofort etwas Kluges.',
  t: '3:00.6',
  wer: ['gerda', 'ida'],
  zeilen: [
    ['ida', 'Frau Möbius! Warum guckt der Mann so streng?'],
    ['gerda', 'Der wartet seit 1858 auf was Kluges.'],
    ['ida', 'Eis!', { tu: 'lachen' }],
  ],
});

const blicke = treffen({
  id: 'j-blicke',
  titel: '38 Prozent',
  beschreibung: 'Felix (Kuratoren) kommt zum Stand der Erweiterten. Levins Lichtbrille zeigt jedem Stand eine Zahl: wie viele Passanten hinschauen. Beim Kuratoren-Stand sind es 38 Prozent. Felix fragt nach der Einwilligung. Levin sagt, die stehe im Kleingedruckten von Felix’ eigener Kampagne.',
  t: '4:07.1',
  wer: ['felix', 'levin'],
  ort: [45, 19],
  zeilen: [
    ['felix', 'Levin. 38 Prozent für meinen Stand?'],
    ['levin', 'Synapse zählt Blicke. Leute schauen weg.', { tu: 'lachen' }],
    ['felix', 'Ohne Einwilligung?'],
    ['levin', 'Mit. Ihr Kleingedrucktes.'],
  ],
});

const redeImKopf = plausch({
  id: 'j-rede-im-kopf',
  titel: 'Die Rede im Kopf',
  beschreibung: 'Vor der Agora fragt Aylin, ob Ilse ihre Rede dabeihat. Ilse hat sie im Kopf. Ihre KI Diotima will, dass sie abliest. Aylins KI Hummel will das auch.',
  t: '4:06',
  wer: ['ilse', 'aylin'],
  zeilen: [
    ['aylin', 'Hast du deine Rede?'],
    ['ilse', 'Im Kopf. Diotima will, dass ich ablese.'],
    ['aylin', 'Hummel auch. Die wollen immer, dass wir ablesen.'],
    ['ilse', 'Weil sie dann wissen, was als Nächstes kommt.', { tu: 'lachen' }],
    ['ilse', { ki: 'Das stimmt nicht, Ilse. Ich will nur, dass du Kant richtig zitierst.' }],
  ],
});

const ebeneDrei = plausch({
  id: 'j-ebene-drei',
  titel: 'Was ist auf Ebene −3?',
  beschreibung: 'Nesrin arbeitet in der Güterröhre unter der Stadt. Ihre Freigabe reicht bis Ebene −2. Sie fragt ABBE an der Säule, was auf Ebene −3 ist. ABBE sagt: ein Lager. Nesrin hat dort nachts Kapseln fahren sehen.',
  t: '4:10',
  wer: ['nesrin', 'sonde'],
  zeilen: [
    ['nesrin', 'ABBE, was ist auf Ebene minus drei?', { blick: 'sonde' }],
    ['sonde', 'Ein Lager, Frau Kaya. Ihre Freigabe reicht bis minus zwei.', { tu: 'scannen' }],
    ['nesrin', 'Ein Lager, das nachts Kapseln schickt?'],
    ['sonde', 'Lager haben Lieferungen. Schönen Nachmittag.', { tu: 'scannen' }],
    ['nesrin', { denk: 'Kapsel 4471. Jede Nacht um 3:10. Ich schreib es weiter auf.' }],
  ],
});

// ---------- Während der Agora: Zwischenrufe und Getuschel ----------

const zwischenruf = plausch({
  id: 'j-zwischenruf',
  titel: 'Zwischenruf aus der dritten Reihe',
  beschreibung: 'Als Felix Aurand sagt, ABBE zu folgen sei keine Herrschaft, sondern Arbeitsteilung, ruft Gerda dazwischen. Tomasz muss lachen.',
  t: '5:27',
  wer: ['gerda', 'tomasz'],
  zeilen: [
    ['gerda', 'Arbeitsteilung! Das hat mein Chef bei Zeiss auch immer gesagt!', { tu: 'winken', blick: 'NO' }],
    ['tomasz', 'Recht hat sie.', { tu: 'lachen', blick: 'gerda' }],
  ],
});

const erfurt = plausch({
  id: 'j-erfurt',
  titel: 'Wie heißt die KI in Erfurt?',
  beschreibung: 'Rolf und Uta aus Erfurt hören der Agora zu. In Erfurt hat die Stadt-KI keinen Namen. Uta findet, das sei ehrlicher. Rolf findet, sie heiße doch einen: Stadtverwaltung.',
  t: '5:41',
  wer: ['uta', 'rolf'],
  zeilen: [
    ['uta', 'Bei uns in Erfurt hat die Stadt-KI gar keinen Namen.'],
    ['rolf', 'Doch. Sie heißt Stadtverwaltung.', { tu: 'lachen' }],
    ['uta', 'Ehrlicher ist das. ABBE klingt wie eine Tante.'],
    ['rolf', 'Eine Tante, die alle Zahlen kennt.'],
  ],
});

const quoteIlse = plausch({
  id: 'j-quote-ilse',
  titel: 'Live-Quote: Ilse Wendt',
  beschreibung: 'Levin hört die Agora über seine Lichtbrille. Synapse zeigt ihm live, wie viele der 8.900 Zuschauer zu Hause zustimmen.',
  t: '5:06',
  wer: ['levin'],
  zeilen: [
    ['levin', { ki: 'Ilse Wendt: 41 Prozent Zustimmung im Stream. Steigend.' }],
    ['levin', { denk: 'Sie redet wie meine Oma. Meine Oma hätte gewonnen.' }],
  ],
});

const quoteJuri = plausch({
  id: 'j-quote-juri',
  titel: 'Live-Quote: Juri Brandt',
  beschreibung: 'Bei Juri Brandts Rede steigt die Zustimmung im Stream. Synapse hat eine Erklärung. Levin hat eine andere.',
  t: '5:42',
  wer: ['levin'],
  zeilen: [
    ['levin', { ki: 'Juri Brandt: 47 Prozent. Die Leute mögen das Wort „Papier“.' }],
    ['levin', 'Oder sie mögen, dass einer ohne Hilfe redet.', { tu: 'nicken', blick: 'W' }],
  ],
});

const umfrage = plausch({
  id: 'j-umfrage',
  titel: '49 zu 51',
  beschreibung: 'Nach der Agora meldet Hummel die neue Umfrage: 49 zu 51 gegen die Zweite Stimme. Aylin rechnet nach. Zwei Prozent sind 2.200 Menschen. Die will sie bis Oktober finden, einzeln.',
  t: '6:10',
  wer: ['aylin'],
  zeilen: [
    ['aylin', { ki: 'Umfrage nach der Agora: 49 zu 51. Gegen uns.' }],
    ['aylin', 'Zwei Prozent. Das sind 2.200 Leute.', { blick: 'SW', tu: 'nicken' }],
    ['aylin', 'Die finde ich bis Oktober. Einzeln, wenn es sein muss.', { tu: 'reden' }],
  ],
});

// ---------- Abends ----------

const lampe = treffen({
  id: 'j-lampe',
  titel: 'Die Lampe von Gerdas Mutter',
  beschreibung: 'Nach Feierabend bringt Tomasz Gerda ihre alte Stehlampe zurück, neue Spule, alter Schirm. Seine Verhandlungs-KI Basar will zwölf Euro. Tomasz will nichts. Gerda lädt ihn zum Kuchen ein, und Basar trägt den Termin ein.',
  t: '7:30',
  wer: ['gerda', 'tomasz'],
  mit: { tomasz: 'lampe' },
  zeilen: [
    ['tomasz', { gibt: 'lampe', an: 'gerda', sag: 'Ihre Lampe, Frau Möbius. Neue Spule, alter Schirm.' }],
    ['gerda', 'Die von meiner Mutter! Was kriege ich zu zahlen?'],
    ['tomasz', 'Nichts. Basar sagt zwölf Euro. Basar hat keine Mutter.'],
    ['gerda', 'Dann kommen Sie Sonntag zum Kuchen. Keine Widerrede.', { tu: 'lachen' }],
    ['tomasz', { ki: 'Sonntag, 15 Uhr, Kuchen bei Frau Möbius. Eingetragen. Nicht verhandelbar.' }],
  ],
});

export const ALLTAG = [morgenkaffee, gleisreh, achse, kantine, richterin, bindfaden, strengerMann, blicke, redeImKopf, ebeneDrei, zwischenruf, erfurt, quoteIlse, quoteJuri, umfrage, lampe];
