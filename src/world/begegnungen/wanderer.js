// Begegnungen des verirrten Wandererpaars (Figuren: figuren/wanderer.js)
//
// 1. „Rehe statt Abkürzung“ (2:16 – 2:33, Nebel 2:21 – 2:36, Rehwiese): Paul und Sanne kommen aus dem
//    Dickicht, Eila hebt den Kopf, Lotse rät zu Abstand. Orte: Paul (24, 34), Sanne (25, 33);
//    am Regentag stehen die Rehe unter den Fichten (15, 34..35), die beiden dann bei (17, 33) und (18, 32).
// 2. „Ein Mensch statt einer Karte“ (3:40 – 4:02, Hackklotz): Sie fragen Jorin nach dem Weg. Jorin hört
//    auf zu spalten, Linde meldet die zugewachsene Rückegasse an die Kartenkooperative.
//    Orte: Jorin (43, 46) · Paul (42, 46) · Sanne (43, 45)
// 3. „Zwei Roggen für Wanderer“ (5:50 – 6:08, Backstube): Tilde hat eigentlich Feierabend.
//    Orte: Tilde hinter der Theke (42, 95) · Paul (41, 97) · Sanne (41, 98)
import { ORTE, tagWetter } from '../figuren/wanderer.js';
import { zeit } from '../../engine/drehbuch.js';

export const wandererRehe = {
  id: 'wanderer-rehe',
  titel: 'Rehe statt Abkürzung',
  beschreibung: 'Lotses Abkürzung endet nicht an der Eulen-Eiche, sondern im Farn am Rand der Rehwiese. Sanne sieht die Rehe zuerst. Paul fragt seine KI, was man jetzt macht. Eila entscheidet, dass zwei Menschen mit leuchtender Hand kein Wolf sind.',
  zeit: ({ wetter }) => { const w = tagWetter(wetter); return [w.verlaufen, w.weiter]; },
  ablauf: ({ wetter }) => {
    const w = tagWetter(wetter), V = zeit(w.verlaufen), v = (d) => V + d;
    const [P, S] = ORTE.rehe(wetter);
    const reh = w.regen ? [15, 34] : w.nebel ? [25, 38] : [22, 35];
    return {
      paul: [
        { t: v(0), versteckt: false, geh: P, taetigkeit: 'Kommt aus dem Dickicht an die Rehwiese' },
        { t: v(3.6), blick: reh, tu: 'stehen' },
        { t: v(5), tu: 'handy', sag: 'Lotse, Rehe! Was mache ich?', blase: 2.2 },
        { t: v(7.4), ki: 'Abstand halten, dreißig Meter. Nicht füttern. Und: Du bist 1,9 Kilometer vom geplanten Weg entfernt.', blase: 3.6 },
        { t: v(11), tu: 'stehen' },
      ],
      sanne: [
        { t: v(0.5), versteckt: false, geh: S, taetigkeit: 'Sieht die Rehe zuerst' },
        { t: v(3.4), blick: reh, tu: 'stehen', sag: w.nebel ? 'Psst, Paul. Da, im Nebel. Rehe.' : 'Psst, Paul. Rehe. Nicht bewegen.', blase: 2.4 },
        { t: v(11), blick: 'paul', tu: 'lachen', dauer: 2, sag: 'Elf Minuten gespart, hm?', blase: 2 },
      ],
      eila: [
        { t: v(3.8), blick: S, tu: 'stehen', taetigkeit: 'Hebt den Kopf: zwei Menschen am Waldrand' },
        { t: v(5.5), denk: 'Zwei Große. Einer mit leuchtender Hand. Kein Wolf. Weiter fressen.', blase: 3.5 },
        { t: v(10), blick: 'SO', tu: 'grasen' },
      ],
    };
  },
};

export const wandererJorin = {
  id: 'wanderer-jorin',
  titel: 'Ein Mensch statt einer Karte',
  beschreibung: 'Am Wegweiser vor dem Hof fragt Sanne einfach den Mann mit der Axt. Jorin lacht, weil hier im Jahr zwei Wanderer vorbeikommen und beide von der falschen Seite. Seine KI Linde meldet die zugewachsene Rückegasse an die Kartenkooperative, damit Lotse sie morgen nicht mehr empfiehlt.',
  zeit: ['3:40', '4:02.5'],
  ablauf: ({ wetter }) => {
    const regen = wetter.id === 'regen';
    return {
      paul: [
        { t: '3:41.5', geh: ORTE.jorin[0], taetigkeit: 'Fragt den Holzfäller nach dem Weg' },
        { t: '3:45', blick: [43, 46], tu: 'stehen' },
        { t: '3:50', tu: 'reden', dauer: 2.5, sag: 'Von der Rehwiese. Lotse kannte eine Abkürzung.', blase: 3 },
        { t: '4:01', ki: 'Route aktualisiert. Danke, Linde.', blase: 2.4 },
      ],
      sanne: [
        { t: '3:40', geh: ORTE.jorin[1], taetigkeit: 'Fragt den Holzfäller nach dem Weg' },
        { t: '3:44.2', blick: 'jorin', tu: 'reden', dauer: 2.5, sag: 'Entschuldigung! Sind wir hier richtig nach Lindmoor?', blase: 3 },
        { t: '3:50', tu: 'lachen', dauer: 1.6 },
        { t: '4:00.5', tu: 'winken', dauer: 2 },
      ],
      jorin: [
        { t: '3:43', blick: [42, 46], tu: 'stehen', taetigkeit: 'Hört auf zu spalten: Wanderer fragen nach dem Weg' },
        { t: '3:46.4', tu: 'lachen', dauer: 2, sag: 'Richtig schon. Nur von der falschen Seite. Wo kommt ihr denn her?', blase: 3.5 },
        { t: '3:53.5', ki: 'Die Rückegasse ist seit 2038 zugewachsen. Ich melde es der Kartenkooperative.', blase: 3.5 },
        { t: '3:57', tu: 'reden', dauer: 3, sag: regen ? `Den Hofweg runter, immer am Bach lang. Um ${wetter.uhr('4:25')} kommt der nächste Schauer. Bei Tilde ist es trocken.` : 'Den Hofweg runter, immer am Bach lang. Bei Tilde gibt’s die besten Brötchen. Sagt, Jorin schickt euch.', blase: 4 },
        { t: '4:01', blick: [44, 46], tu: 'spalten', dauer: 4, taetigkeit: 'Feuerholz spalten' },
      ],
    };
  },
};

export const wandererBroetchen = {
  id: 'wanderer-broetchen',
  titel: 'Zwei Roggen für Wanderer',
  beschreibung: 'Tilde hat eigentlich schon Feierabend. Aber zwei Wanderer, die Jorin geschickt hat, bekommen noch die Brötchen vom Buchenholz. Bezahlt wird in Lindmoor in Dorfstunden; Gäste zahlen mit einer Geschichte.',
  // Tilde kommt um 5:51 (Regen: 5:59) aus dem Dorfrat zurück, die beiden Wanderer gehen ihr nach
  zeit: ['5:50', '6:08'],
  ablauf: ({ wetter }) => {
    const regen = wetter.id === 'regen', B = 7, T = (t) => zeit(t) + B;
    return {
      tilde: [
        { t: T('5:52.5'), blick: 'S', tu: 'reden', dauer: 3, sag: regen ? 'Ihr habt den Schauer bei mir abgesessen? Gut so. Was darf’s sein?' : 'Feierabend wär eigentlich. Aber für Wanderer immer. Was darf’s sein?', blase: 3.5 },
        { t: T('5:58.6'), tu: 'geben', dauer: 1.5, sag: 'Die vom Buchenholz. Gäste zahlen mit einer Geschichte.', blase: 2.6 },
        { t: T('6:00.5'), blick: 'S', tu: 'waschen', dauer: 12, taetigkeit: 'Putzt Theke und Teigtisch' },
      ],
      sanne: [
        { t: T('5:56.2'), tu: 'reden', dauer: 2, sag: regen ? 'Zwei Roggen, bitte. Und danke fürs Unterstellen.' : 'Zwei Roggen, bitte. Jorin schickt uns.', blase: 2.3 },
      ],
      paul: [
        { t: T('5:59.4'), tu: 'geben', dauer: 1.3 },
        { t: T('6:00.6'), traegt: 'brot', tu: 'lachen', dauer: 1.2 },
      ],
    };
  },
};
