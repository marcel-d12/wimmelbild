// Kleine Begegnungen in Lindmoor und im Forst, gebaut mit dem Begegnungs-Baukasten (src/engine/muster.js).
// Jede Zeile ist: [wer, was gesagt wird, Optionen]. Wege, Blicke, Sprechzeiten und Rückweg rechnet der Baukasten.
import { treffen, plausch, kette } from '../../engine/muster.js';

// ---------- Lindmoor, morgens ----------

const giessen = plausch({
  id: 'l-giessen',
  titel: 'Vierzig Kilowattstunden für Moorbach',
  beschreibung: 'Ines gießt den Gemeinschaftsgarten und fragt Volta nach dem Quartierspeicher. Moorbach braucht mittags Strom. Lindmoor gibt ihn ab, ohne Gegenleistung, so steht es im Vertrag. Ines legt trotzdem Zucchini dazu.',
  t: '0:54.5',
  wer: ['ines'],
  zeilen: [
    ['ines', 'Volta, wie voll ist der Speicher?', { blick: 'SO' }],
    ['ines', { ki: '82 Prozent. Moorbach will mittags 40 Kilowattstunden. Gegen nichts, wie immer.' }],
    ['ines', 'Dann sag ja. Zucchini gibt es gratis dazu.', { tu: 'lachen' }],
  ],
});

const hocker = plausch({
  id: 'l-hocker',
  titel: 'Was der Bestandsfunk nicht zeigt',
  beschreibung: 'Tilde trinkt ihren ersten Kaffee auf dem Hocker vor der Backstube. Hefe meldet den Brotbestand, den ganz Lindmoor im Bestandsfunk mitlesen kann. Dass Tilde gerade Pause macht, streamt Hefe nicht.',
  t: '2:06',
  wer: ['tilde'],
  zeilen: [
    ['tilde', 'Hefe, was haben wir noch?', { blick: 'S' }],
    ['tilde', { ki: 'Elf Krusten, sieben Dinkel, drei Runde. Lindmoor sieht es im Bestandsfunk.' }],
    ['tilde', 'Dann sieht Lindmoor auch, dass ich Kaffee trinke.', { tu: 'nicken' }],
    ['tilde', { ki: 'Das streame ich nicht. Das ist deins.' }],
    ['tilde', { denk: 'Gutes Mädchen.' }],
  ],
});

const pausenbrot = treffen({
  id: 'l-pausenbrot',
  titel: 'Das vergessene Pausenbrot',
  beschreibung: 'Lene will gerade los zur Dorfschule, da kommt Ines mit dem Pausenbrot hinterher. Lenes Kinder-KI Pünktchen beantwortet nur Fragen und erledigt nichts für sie. Lene hatte nicht gefragt.',
  t: '2:03.5',
  wer: ['lene', 'ines'],
  mit: { ines: 'brot' },
  zeilen: [
    ['ines', 'Lene! Dein Pausenbrot!', { tu: 'winken' }],
    ['lene', 'Pünktchen hat gesagt, ich hab alles.'],
    ['ines', { gibt: 'brot', an: 'lene', sag: 'Pünktchen antwortet nur. Du hast nicht gefragt.' }],
    ['lene', 'Dann frag ich jetzt: Ist da Zucchini drin?'],
    ['ines', 'Ja.', { tu: 'lachen' }],
  ],
});

// ---------- Lindmoor, mittags ----------

const schnarchen = treffen({
  id: 'l-schnarchen',
  titel: 'Windstärke drei',
  beschreibung: 'Jonte kommt aus Moorbach zurück und schaut nach seinem Opa, der auf seiner Bank „Ruhe bitte“ Mittagsschlaf hält. Spule misst das Schnarchen in Beaufort. Bernd träumt von Wolken.',
  t: '3:53',
  wer: ['bernd', 'jonte'],
  ruhen: ['bernd'],
  tempo: 2.2,
  zeilen: [
    ['jonte', 'Opa?', { blick: 'bernd' }],
    ['jonte', { ki: 'Schläft. Schnarcht in Windstärke drei.' }],
    ['bernd', { denk: 'Zzz … Cumulus … zzz' }],
    ['jonte', 'Nicht in den Funk, Spule.', { tu: 'lachen' }],
  ],
});

const mauser = plausch({
  id: 'l-mauser',
  titel: 'Warum legt Frieda keine Eier?',
  beschreibung: 'Lene füttert die Hühner und fragt Pünktchen, warum Frieda keine Eier mehr legt. Sie mausert. Pünktchen sagt nicht, was Lene tun soll, sondern was sie fragen könnte.',
  t: '4:11',
  wer: ['lene'],
  zeilen: [
    ['lene', 'Pünktchen, warum legt Frieda keine Eier?', { blick: 'SO' }],
    ['lene', { ki: 'Sie mausert. Was meinst du, was sie jetzt braucht?' }],
    ['lene', 'Würmer! Ich hol Würmer!', { tu: 'winken' }],
  ],
});

const dorfrat = plausch({
  id: 'l-zuschauer',
  titel: 'Die stimmen hier über Kuchen ab?',
  beschreibung: 'Das Wandererpaar aus Leipzig sieht dem Dorfrat unter der Linde zu. Sanne glaubt, es gehe um den Streuselkuchen. Es geht um den Speicher. Der Kuchen ist einstimmig.',
  t: '4:56',
  wer: ['sanne', 'paul'],
  zeilen: [
    ['sanne', 'Stimmen die hier über den Kuchen ab?'],
    ['paul', 'Über den Speicher. Der Kuchen ist einstimmig.'],
    ['sanne', 'Bei uns in Leipzig macht das die Stadt-KI.'],
    ['paul', 'Die macht hier auch mit. Sie darf nur nicht abstimmen.'],
    ['paul', { ki: 'Und Kinder ab zehn dürfen es. Steht in der Dorfordnung.' }],
  ],
});

const verlaufen = plausch({
  id: 'l-verlaufen',
  titel: 'Die Abkürzung ist ein Moor',
  beschreibung: 'Paul wollte mit Sanne eine Abkürzung nehmen. Seine KI Lotse hatte gewarnt. Jetzt stehen sie östlich von Lindmoor am Moorrand.',
  t: '1:08.5',
  wer: ['paul', 'sanne'],
  zeilen: [
    ['paul', 'Lotse, wo sind wir?', { blick: 'NW' }],
    ['paul', { ki: 'Östlich von Lindmoor. Die Abkürzung, die du wolltest, ist ein Moor.' }],
    ['sanne', 'Ich hab es gesagt.', { tu: 'lachen' }],
    ['paul', 'Du hast „vielleicht“ gesagt.'],
  ],
});

const stoerche = plausch({
  id: 'l-stoerche',
  titel: 'Wann fliegt ihr nach Afrika?',
  beschreibung: 'Lene besucht die Störche und will wissen, wann sie nach Afrika fliegen. Pünktchen erklärt, dass die Störche aus Lindmoor seit einigen Jahren nur noch bis Spanien ziehen, weil die Winter milder sind.',
  t: '5:56',
  wer: ['lene'],
  zeilen: [
    ['lene', 'Klapper! Wann fliegt ihr nach Afrika?', { blick: 'O', tu: 'winken' }],
    ['lene', { ki: 'Die Störche aus Lindmoor fliegen seit 2036 nur noch bis Spanien. Die Winter sind milder.' }],
    ['lene', 'Dann besuch ich sie eben in Spanien.', { tu: 'lachen' }],
  ],
});

const protokoll = plausch({
  id: 'l-protokoll',
  titel: 'Die einzige Gegenstimme',
  beschreibung: 'Hanne schreibt das Protokoll des Dorfrats auf Papier. Ruth, die KI des Lindenhauses, hat es schon digital fertig und fragt, ob eine Zeile gestrichen werden soll.',
  t: '5:58',
  wer: ['hanne'],
  zeilen: [
    ['hanne', { ki: 'Protokoll fertig. Soll ich „Bernd schnarcht“ streichen?' }],
    ['hanne', 'Lass es drin. Das war die einzige Gegenstimme.', { tu: 'lachen' }],
  ],
});

// ---------- Lindmoor, abends unter der Linde: „Elf zu neun“ ----------
// Bernd führt seit 2031 Buch, wie oft er das Wetter besser vorhersagt als der Wetterdienst.

const elfZuNeun = kette({
  id: 'l-elf-zu-neun',
  titel: 'Elf zu neun',
  beschreibung: 'Bernd sagt seit 2031 jeden Morgen das Wetter voraus und vergleicht es mit dem Wetterdienst. Lene will den Spielstand wissen. Später fragt Jontes Mutter aus Lagos nach dem Spielstand, und Yusuf lässt ihn ausrichten.',
  glieder: [
    {
      t: '7:01',
      plausch: true,
      wer: ['lene', 'bernd'],
      zeilen: [
        ['lene', 'Bernd, was sagt der Funk?'],
        ['bernd', 'Morgen Schauer ab drei. Ich sag: ab halb vier.'],
        ['lene', 'Und wer hat öfter recht?'],
        ['bernd', 'Ich. Diesen Monat elf zu neun.', { tu: 'lachen' }],
      ],
    },
    {
      t: '7:03.5',
      wer: ['jonte', 'yusuf'],
      zeilen: [
        ['yusuf', 'Was schreibt deine Mutter?'],
        ['jonte', 'Sie fragt, ob Opa noch gegen den Wetterdienst wettet.'],
        ['yusuf', 'Sag ihr: elf zu neun. Für Bernd.', { tu: 'lachen' }],
      ],
    },
  ],
});

const clip = plausch({
  id: 'l-clip',
  titel: 'Der Clip hält nicht',
  beschreibung: 'Unter der Linde sieht Yusuf, dass Miras Sensor-Clip nur noch an einem Faden hängt. Mira verliert ständig etwas aus ihrer Tasche. Yusuf repariert ihn auf der Stelle und gibt ihn zurück.',
  t: '7:21.5',
  wer: ['mira', 'yusuf'],
  mit: { mira: 'sensor' },
  zeilen: [
    ['yusuf', 'Mira, dein Sensor hängt an einem Faden. Gib her.'],
    ['mira', { gibt: 'sensor', an: 'yusuf', sag: 'Morchel sagt, der hält.' }],
    ['yusuf', { tu: 'reichen', dauer: 2.5, blick: 'S' }],
    ['yusuf', { gibt: 'sensor', an: 'mira', sag: 'Fertig. Neuer Stift, alter Clip.' }],
    ['mira', 'Was krieg ich zu zahlen?', { tu: 'lachen' }],
    ['yusuf', 'Pilze. Morgen.'],
  ],
});

const bilanz = plausch({
  id: 'l-bilanz',
  titel: 'Die Energiebilanz des Tages',
  beschreibung: 'Ines macht abends die Energiebilanz. Lindmoor erzeugt mehr Strom, als es braucht. Der Rest geht in den Speicher und nach Moorbach.',
  t: '7:36',
  wer: ['ines'],
  zeilen: ({ wetter }) => [
    ['ines', { ki: wetter.id === 'regen' ? 'Heute 198 Kilowattstunden erzeugt, 301 verbraucht. Der Speicher hat ausgeholfen.' : 'Heute 412 Kilowattstunden erzeugt, 287 verbraucht, 40 an Moorbach. Der Rest ist im Speicher.' }],
    ['ines', 'Und Lenes Drache?'],
    ['ines', { ki: 'Hat keinen Strom gebraucht. Nur Wind.' }],
  ],
});

// ---------- Im Forst ----------

const dreihundertsechzehn = plausch({
  id: 'f-316',
  titel: 'Hallo, Setzling',
  beschreibung: 'Jorin hat die neue Fichte in den frischen Stumpf gesetzt. Moos gießt Myzel-Dünger nach und meldet: Das Wurzelnetz hat den Setzling angeschlossen. Jorin begrüßt ihn mit seiner Nummer.',
  t: '4:39.3',
  wer: ['jorin', 'moos'],
  zeilen: ({ nr, baumPos }) => [
    ['moos', `Dünger drin. ${nr + 4} ist angeschlossen.`],
    ['jorin', `Hallo, ${nr + 4}. Lass dir Zeit.`, { blick: baumPos, tu: 'nicken' }],
  ],
});

const amFeuer = plausch({
  id: 'f-nachrichten',
  titel: 'Nachrichten aus Jena',
  beschreibung: 'Am Feuer liest Moos die Nachrichten vor: In Jena hat die Agora über die Zweite Stimme gestritten, 312 Menschen auf dem Markt. Jorin zählt die Zuhörer im Forst.',
  t: '7:00',
  wer: ['jorin', 'moos'],
  zeilen: [
    ['moos', 'Jena: Agora zur Zweiten Stimme. 312 Menschen auf dem Markt, 8.900 zu Hause.'],
    ['jorin', 'Und hier? Einer. Und eine Drohne.'],
    ['moos', 'Und ein Fuchs, wenn das Brot reicht.'],
    ['jorin', 'Wie würdest du abstimmen, Moos?', { tu: 'reden' }],
    ['moos', 'Gar nicht. Ich darf nicht. Ich finde das richtig.'],
    ['jorin', { denk: 'Ich weiß nicht, ob ich das richtig finde.' }],
  ],
});

const linde = plausch({
  id: 'f-linde',
  titel: 'Sag nicht Nummer',
  beschreibung: 'Bevor Jorin schlafen geht, sagt seine KI Linde den Plan für morgen. Jorin mag es nicht, wenn sie Bäume nur bei der Nummer nennt.',
  t: '8:47',
  wer: ['jorin'],
  zeilen: ({ nr }) => [
    ['jorin', { ki: `Morgen ist Nr. ${nr + 1} dran. Der Wind ist gut, ab neun.` }],
    ['jorin', 'Sag nicht Nummer. Sag Fichte.', { blick: 'SO' }],
    ['jorin', { ki: `Fichte ${nr + 1}. Gute Nacht, Jorin.` }],
  ],
});

export const ALLTAG = [giessen, hocker, pausenbrot, schnarchen, mauser, dorfrat, verlaufen, stoerche, protokoll, bilanz, ...elfZuNeun, clip, dreihundertsechzehn, amFeuer, linde];
