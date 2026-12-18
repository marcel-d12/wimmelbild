// Leute, die über den Markt gehen: eine Mutter mit Tochter, ein Touristenpaar aus Erfurt
// und Pendler, die morgens aus ihren Häusern zur Saalbahn laufen und abends zurückkommen.
import { vorlage } from '../../catalog/figuren.js';
import { TUEREN, STAENDE, RAND, KIOSK_KUNDE } from '../karte.js';
import { S1_NORD, S1_SUED, EINSTIEG_NORD, EINSTIEG_SUED } from '../bahn.js';

// ---------- Katrin und Ida Lehmann ----------
export const katrin = {
  id: 'katrin', name: 'Katrin Lehmann', art: 'mensch',
  aussehen: vorlage('sammlerin', { koerper: 'normal', haut: 'hell', haar: { stil: 'zopf', farbe: 'blond' }, oberteil: { stil: 'hemd', farbe: 'tuerkis' }, hose: { stil: 'hose', farbe: 'nacht' }, extras: ['rucksack:gelb'] }),
  profil: {
    typ: 'Hebamme, Mutter von Ida', alter: 35,
    charakter: ['gelassen', 'schnell', 'lässt Ida jede Frage stellen, auch an Säulen'],
    aussehen: 'Blonder Zopf, türkises Hemd, gelber Rucksack mit Wasserflasche und Notfallkeksen.',
    taetigkeiten: ['arbeitet als Hebamme im Geburtshaus Wenigenjena', 'geht mit Ida jeden freien Tag über den Markt'],
    lore: 'Katrin hat heute frei. Ihre KI heißt Lotte und ist so eingestellt, dass sie Ida nie antwortet, sondern nur Katrin. Ida soll selbst fragen, sagt Katrin, bei Menschen oder bei der ABBE-Säule. Katrin stimmt am 4. Oktober mit Ja. Sie hat 2038 gesehen, wie ABBE in einer Nacht drei Hebammen aus Gera nach Jena geholt hat, als hier alle krank waren.',
    gedanken: [{ von: 0, bis: 600, text: 'Ida fragt die Säule, ob Hanfried Hunger hat. Mal sehen, was ABBE sagt.' }],
  },
  ki: { name: 'Lotte' }, tempo: 1.2,
  start: { pos: RAND.west, versteckt: true, blick: 'SO', taetigkeit: 'Zu Hause in Jena-West' },
  tagesablauf: () => [
    { t: 140, versteckt: false, taetigkeit: 'Geht mit Ida über den Markt' },
    { t: 141, geh: [29, 31] },
    { t: 169.5, blick: 'NO', tu: 'stehen', taetigkeit: 'Wartet am Brunnen, Ida trinkt' },
    { t: 175, geh: [32, 27], taetigkeit: 'Mit Ida an der ABBE-Säule' },
    { t: 181, blick: 'NO', tu: 'stehen' },
    { t: 190, tu: 'lachen', dauer: 3 },
    { t: 196, geh: [31, 25], taetigkeit: 'Zeigt Ida den Hanfried' },
    { t: 200, blick: 'NO', tu: 'reden', dauer: 4, sag: 'Das ist Hanfried. Er hat die Uni gegründet. Vor fast 500 Jahren.', blase: 4 },
    { t: 210, geh: EINSTIEG_SUED[1], taetigkeit: 'Geht mit Ida zur Saalbahn' },
    { t: 230, blick: 'NO', tu: 'stehen' },
    { t: 237, versteckt: true, taetigkeit: 'Fährt mit Ida nach Lobeda, zur Oma' },
    { t: 240, geh: RAND.west, flieg: true, tempo: 500 },
  ],
};
export const ida = {
  id: 'ida', name: 'Ida Lehmann', art: 'mensch',
  aussehen: vorlage('dorfkind', { haut: 'hell', haar: { stil: 'zoepfe', farbe: 'rot' }, oberteil: { stil: 'kleid', farbe: 'rosa' }, hose: { stil: 'shorts', farbe: 'rosa' }, schuhe: 'gelb', extras: ['sommersprossen'] }),
  profil: {
    typ: 'Kind', alter: 7,
    charakter: ['fragt alles', 'trinkt aus jedem Brunnen', 'sammelt Kronkorken, obwohl es keine mehr gibt'],
    aussehen: 'Rote Zöpfe, Sommersprossen, rosa Kleid, gelbe Gummistiefel bei jedem Wetter.',
    taetigkeiten: ['geht in die erste Klasse', 'fragt die ABBE-Säule Sachen'],
    lore: 'Ida hat noch keine eigene KI. In Thüringen bekommt man die erste mit zehn, mit einer kleinen Feier, die „Ohrfest“ heißt. Ida findet das ungerecht. Bis dahin fragt sie die ABBE-Säulen. Sie hat schon 312 Fragen gestellt. ABBE hat jede beantwortet, auch die, ob Wolken Gefühle haben.',
    gedanken: [{ von: 0, bis: 600, text: 'Hat Hanfried Hunger? Er steht da schon so lange.' }],
  },
  tempo: 1.3,
  start: { pos: RAND.west, versteckt: true, blick: 'SO', taetigkeit: 'Zu Hause in Jena-West' },
  tagesablauf: () => [
    { t: 140, versteckt: false, folge: 'katrin', versatz: [1, 0], taetigkeit: 'Geht mit Mama über den Markt' },
    { t: 169.5, geh: [28, 31] },
    { t: 171.5, blick: 'NO', tu: 'trinken', dauer: 3, taetigkeit: 'Trinkt am Marktbrunnen' },
    { t: 175, geh: [33, 27] },
    { t: 182, blick: 'NO', tu: 'reden', dauer: 3, sag: 'ABBE, hat Hanfried Hunger?', blase: 3 },
    { t: 186, tu: 'stehen' },
    { t: 190, tu: 'huepfen', dauer: 3.3 },
    { t: 196, folge: 'katrin', versatz: [1, 0] },
    { t: 237, versteckt: true, taetigkeit: 'Fährt mit Mama nach Lobeda, zur Oma' },
    { t: 240, geh: RAND.west, flieg: true, tempo: 500 },
  ],
};

// ---------- Rolf und Uta Gräf, Touristen aus Erfurt ----------
const [kx, ky] = STAENDE.kuratoren;
const tourist = (id, name, alter, aussehen, lore, gedanke, ki, platz, eigene) => ({
  id, name, art: 'mensch', aussehen,
  profil: { typ: 'Tourist aus Erfurt', alter, charakter: ['freundlich', 'staunt gern', 'vergleicht alles mit Erfurt'], aussehen: '', taetigkeiten: ['besucht Jena für einen Tag', 'schaut sich den Volksentscheid aus der Nähe an'], lore, gedanken: [{ von: 0, bis: 600, text: gedanke }] },
  ki: { name: ki }, tempo: 1.3,
  start: { pos: EINSTIEG_SUED[platz], versteckt: true, blick: 'NO', taetigkeit: 'Zu Hause in Erfurt' },
  tagesablauf: () => [
    { t: 176, versteckt: false, taetigkeit: 'Steigt am Markt aus (Tagesausflug aus Erfurt)' },
    { t: 177, geh: [24 + platz, 12], taetigkeit: 'Schaut sich das Rathaus an' },
    { t: 205, blick: 'NO', tu: 'stehen' },
    ...eigene,
    { t: 238, geh: [kx + platz, ky + 1], taetigkeit: 'Lässt sich am Stand der Kuratoren etwas erklären' },
    { t: 256, blick: 'NO', tu: 'stehen' },
    { t: 267, geh: [9 + platz, 13], taetigkeit: 'Schaut sich die Agora an' },
    { t: 298, blick: 'SO', tu: 'stehen', taetigkeit: 'Hört der Agora zu' },
    { t: 356, geh: EINSTIEG_NORD[platz], taetigkeit: 'Geht zur Saalbahn (zurück nach Erfurt über Jena West)' },
    { t: 388, blick: 'SO', tu: 'stehen' },
    { t: 401, versteckt: true, taetigkeit: 'Fährt zurück nach Erfurt' },
    { t: 405, geh: EINSTIEG_SUED[platz], flieg: true, tempo: 500 },
  ],
});
export const rolf = tourist('rolf', 'Rolf Gräf', 67,
  vorlage('waldarbeiter', { koerper: 'kraeftig', haut: 'rosig', haar: { stil: 'kurz', farbe: 'grau' }, bart: 'kurz', oberteil: { stil: 'hemd', farbe: 'creme' }, hose: { stil: 'shorts', farbe: 'braun' }, kopf: { stil: 'strohhut', farbe: 'braun' }, extras: ['tasche:leder'] }),
  'Rolf war 30 Jahre lang Busfahrer in Erfurt, bis 2035 die Busse ohne Fahrer fuhren. Er bekommt die Rechendividende wie alle und fährt jetzt jeden Dienstag mit Uta irgendwohin, wo er noch nie war. Erfurt stimmt erst 2043 über eine Stimme für seine Stadt-KI ab. Rolf will vorher sehen, wie die Jenaer das machen.',
  'In Erfurt hätten wir für so eine Bühne fünf Jahre gestritten. Die hier streiten auf der Bühne. Auch gut.', 'Fahrtenbuch', 0,
  [{ t: 214, tu: 'handy', dauer: 5, taetigkeit: 'Fotografiert den Lichtturm' }, { t: 222, sag: 'Uta, guck mal, der Turm. Oben wächst Salat!', blase: 3.5 }]);
export const uta = tourist('uta', 'Uta Gräf', 64,
  vorlage('sammlerin', { koerper: 'normal', haut: 'rosig', haar: { stil: 'kurz', farbe: 'hellblond' }, oberteil: { stil: 'jacke', farbe: 'rosa', farbe2: 'weiss' }, hose: { stil: 'hose', farbe: 'weiss' }, extras: ['brille', 'tasche:rot'] }),
  'Uta war Grundschullehrerin. Sie hat ihre persönliche KI erst 2034 bekommen, als die letzte Schule in Erfurt sie Pflicht machte, und nennt sie bis heute „das Ding“. Das Ding heißt eigentlich Wilma. Uta hat Felix Aurand im Fernsehen gesehen und findet ihn zu glatt. Sie will ihn trotzdem einmal reden hören.',
  'Der Physiker ist netter als im Fernsehen. Ich bin trotzdem dagegen. Glaube ich.', 'Wilma', 1,
  [{ t: 214, tu: 'reden', dauer: 3, taetigkeit: 'Schaut sich den Schnapphans im Rathausturm an' }, { t: 225, tu: 'lachen', dauer: 3, sag: 'Rolf. Es ist ein Turm. Mit Salat. Wir haben den Dom.', blase: 3.5 }]);

// ---------- Pendler ----------
// Jede Person geht morgens aus ihrer Haustür zur Saalbahn und kommt abends mit der Bahn zurück.
// hin/zurueck: Fahrt-Nummer k auf Gleis 'nord' (Jena-Nord) oder 'sued' (Lobeda); an = 10 + 30k bzw. 25 + 30k.
const LINIE = { nord: { L: S1_NORD, E: EINSTIEG_NORD }, sued: { L: S1_SUED, E: EINSTIEG_SUED } };
const an = (gleis, k) => LINIE[gleis].L.FAHRTEN[k].an;
const dist = ([x0, y0], [x1, y1]) => { const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0); return Math.max(dx, dy) + .414 * Math.min(dx, dy); };
function pendler({ id, name, alter, typ, aussehen, ki, haus, hin, zurueck, platz = 0, tempo = 1.6, lore, gedanke, charakter }) {
  const tuer = TUEREN[haus] || haus;
  const ein = LINIE[hin[0]].E[platz], aus = LINIE[zurueck[0]].E[platz];
  const tHin = an(...hin), tZur = an(...zurueck);
  const weg = dist(tuer, ein) * 1.3 / tempo + 3;
  return {
    id, name, art: 'mensch', aussehen,
    profil: { typ, alter, charakter, aussehen: '', taetigkeiten: [typ], lore, gedanken: [{ von: 0, bis: 600, text: gedanke }] },
    ki: ki ? { name: ki } : undefined, tempo,
    start: { pos: tuer, versteckt: true, blick: 'SO', taetigkeit: 'Zu Hause' },
    tagesablauf: () => [
      { t: Math.round(tHin - weg), versteckt: false, taetigkeit: 'Geht zur Saalbahn' },
      { t: Math.round(tHin - weg) + .5, geh: ein },
      { t: tHin + 2, versteckt: true, taetigkeit: `Fährt nach ${LINIE[hin[0]].L.FAHRTEN[hin[1]].ziel}, zur Arbeit` },
      { t: tHin + 4, geh: aus, flieg: true, tempo: 500 },
      { t: tZur + 1, versteckt: false, taetigkeit: 'Kommt mit der Saalbahn nach Hause' },
      { t: tZur + 1.5, geh: tuer },
      { t: Math.round(tZur + 1.5 + dist(tuer, aus) * 1.3 / tempo + 2), versteckt: true, taetigkeit: 'Zu Hause' },
    ],
  };
}

export const PENDLER = [
  pendler({ id: 'mats', name: 'Mats Ehrlich', alter: 31, typ: 'Pfleger im Klinikum Lobeda', ki: 'Puls', haus: 'buergerhaus', hin: ['sued', 1], zurueck: ['nord', 12], platz: 0,
    aussehen: vorlage('forscherin', { haut: 'braun', haar: { stil: 'kurz', farbe: 'schwarz' }, bart: 'kurz', oberteil: { stil: 'hemd', farbe: 'blau' }, hose: { stil: 'hose', farbe: 'blau' }, extras: ['rucksack:rot'] }),
    charakter: ['müde', 'freundlich', 'pfeift falsch'], lore: 'Mats arbeitet seit 2034 im Klinikum. Seit ABBE die Dienstpläne macht, schläft er wieder acht Stunden. Er wohnt im Bürgerhaus mit dem Solardach, zwei Etagen unter der Trompeterin.', gedanke: 'Frühschicht. Die Trompete von oben hat mich geweckt. Gut, dass es sie gibt.' }),
  pendler({ id: 'hanna', name: 'Hanna Seidel', alter: 44, typ: 'Ingenieurin bei der Saalbahn', ki: 'Takt', haus: 'brillenwerkstatt', hin: ['nord', 2], zurueck: ['sued', 11], platz: 1,
    aussehen: vorlage('sammlerin', { haut: 'oliv', haar: { stil: 'dutt', farbe: 'kastanie' }, oberteil: { stil: 'weste', farbe: 'orange', farbe2: 'anthrazit' }, hose: { stil: 'hose', farbe: 'anthrazit' }, extras: ['brille'] }),
    charakter: ['präzise', 'liebt Fahrpläne', 'misstraut Pünktlichkeit'], lore: 'Hanna hat die Saalbahn mitgebaut. Sie fährt jeden Tag mit ihr und zählt die Sekunden. Die Bahn ist nie zu spät. Hanna sagt, genau das sei verdächtig. Sie wohnt über der Lichtbrillen-Werkstatt.', gedanke: 'Zug 12 hält 5,0 Sekunden. Gestern 5,0. Vorgestern 5,0. Niemand hält immer 5,0.' }),
  pendler({ id: 'ole', name: 'Ole Brückner', alter: 26, typ: 'Koch in der Kantine am Beutenberg', ki: 'Prise', haus: 'kantine', hin: ['sued', 3], zurueck: ['nord', 13], platz: 1, tempo: 1.8,
    aussehen: vorlage('waldarbeiter', { haut: 'rosig', haar: { stil: 'locken', farbe: 'rot' }, bart: 'keiner', oberteil: { stil: 'pullover', farbe: 'weiss' }, hose: { stil: 'hose', farbe: 'grau' } }),
    charakter: ['laut', 'gut gelaunt', 'kocht mit Linsen, als hätte er sie erfunden'], lore: 'Ole kocht in der Kantine am Beutenberg und wohnt über der Kantine am Markt. Er sagt, das sei Zufall. Seine KI Prise kennt 4.000 Linsenrezepte, und er hat ihr verboten, ihm welche vorzuschlagen.', gedanke: 'Linsen mit Rhabarber. Prise sagt nein. Ich sag ja.' }),
  pendler({ id: 'selma', name: 'Selma Grüneberg', alter: 58, typ: 'Richterin am Sozialgericht', ki: 'Akte', haus: 'apotheke', hin: ['nord', 4], zurueck: ['sued', 12], platz: 0,
    aussehen: vorlage('forscherin', { haut: 'hell', haar: { stil: 'kurz', farbe: 'weiss' }, oberteil: { stil: 'mantel', farbe: 'nacht' }, hose: { stil: 'hose', farbe: 'nacht' }, extras: ['brille', 'tasche:leder'] }),
    charakter: ['still', 'genau', 'liest Urteile auf Papier'], lore: 'Selma ist Richterin. Seit 2036 schreibt eine KI die Entwürfe, Selma liest sie und unterschreibt oder nicht. Sie unterschreibt seltener als ihre Kollegen. Sie wohnt über der Ratsapotheke und sagt zur Zweiten Stimme nichts. Richter dürfen das nicht.', gedanke: 'Entwurf 12 ist gut begründet. Zu gut. Ich lese ihn noch einmal.' }),
];
