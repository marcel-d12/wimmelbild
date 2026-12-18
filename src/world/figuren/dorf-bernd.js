import { vorlage } from '../../catalog/figuren.js';
import { klo } from './bedarf.js';

// Bernd Kowalczyk, 78, Rentner, Wetterwart, Eierverkäufer. Wohnt mit Enkel Jonte im Haus am Ostweg.
// Orte: Bett (61, 97) · Stuhl am Küchentisch (61, 100) · Tisch (62, 100), davor (62, 101)
// Wetterstation (68, 112), davor (67, 111) · Hühnermobil (53, 117), davor (54, 116)
// Eierstand (47, 103), dahinter (47, 102) · Bank „Ruhe bitte“ (41, 107..108), mittags vorne (41, 108)
export default {
  id: 'bernd',
  name: 'Bernd Kowalczyk',
  art: 'mensch',
  aussehen: vorlage('waldarbeiter', {
    koerper: 'schmal', haut: 'rosig',
    haar: { stil: 'kurz', farbe: 'weiss' }, bart: 'kurz',
    oberteil: { stil: 'weste', farbe: 'braun', farbe2: 'creme' }, hose: { stil: 'hose', farbe: 'grau' },
    kopf: { stil: 'muetze', farbe: 'petrol' }, schuhe: 'braun',
    extras: ['brille'],
  }),
  profil: {
    typ: 'Rentner, ehrenamtlicher Wetterwart, Eierverkäufer',
    alter: 78,
    charakter: ['stur', 'gemütlich', 'misstraut allem, was ohne Kabel funkt', 'schläft mittags auf „seiner“ Bank', 'kann jede Wolke beim Namen nennen'],
    aussehen: 'Hager, weißer Stoppelbart, Brille, Schiebermütze in Petrol, braune Weste über dem Hemd. Geht langsam, aber jeden Tag dieselbe Runde.',
    taetigkeiten: ['liest morgens die Wetterstation ab (obwohl sie das allein kann)', 'holt die Eier aus dem Hühnermobil', 'verkauft Eier und Honig am Stand', 'hält Mittagsschlaf auf der Bank „Ruhe bitte“', 'hört abends den Lindmoor-Funk auf seinem alten Radio'],
    lore: 'Bernd war 41 Jahre Elektriker bei den Stadtwerken Moorbach und hat 2029 das erste Solardach in Lindmoor verkabelt. Seit 2031 ist er Wetterwart: Die Station auf der Ostwiese meldet ihre Werte automatisch an den Wetterdienst, aber Bernd schreibt sie trotzdem jeden Morgen in sein Heft, „falls das Netz mal Schnupfen hat wie Krume“. Bernd hat keine persönliche KI und will keine. Sein Radio ist von 1987, Yusuf hat es inzwischen elfmal repariert. Seit seine Tochter in Lagos arbeitet, wohnt Enkel Jonte bei ihm. Die beiden reden wenig und verstehen sich gut.',
    gedanken: [
      { von: 0, bis: 25, text: 'Zzz … Kumulus … Stratus … zzz.' },
      { von: 25, bis: 50, text: 'Der Junge schläft noch. Soll er. Ich war mit 17 auch nicht wach.' },
      { von: 50, bis: 70, text: 'Vierzehn Grad, Wind Südwest, zwei Beaufort. Ins Heft damit.' },
      { von: 70, bis: 118, text: 'Frieda vier, Kluck drei, Paula eins. Paula, Paula.' },
      { von: 118, bis: 150, text: 'Wenn Yusuf das Radio wieder hinkriegt, kriegt er sechs Eier. Sonst vier.' },
      { von: 150, bis: 175, text: 'Läuft. Elfte Reparatur. Das Ding überlebt uns alle.' },
      { von: 175, bis: 280, text: 'Zzz … nur kurz die Augen zu … zzz.' },
      { von: 280, bis: 340, text: 'Grün oder rot, Hauptsache, die Flügel drehen sich.' },
      { von: 340, bis: 470, text: 'Lindmoor-Funk. Die Wetteransage ist von mir. Von wem sonst.' },
      { von: 70, bis: 118, wetter: 'regen', text: 'Acht Uhr achtundzwanzig. Auf die Minute. Das Modell und ich.' },
      { von: 175, bis: 280, wetter: 'regen', text: 'Sessel statt Bank. Die Bank ist nass, ich bin alt.' },
      { von: 340, bis: 470, wetter: 'regen', text: 'Neunzehn Liter auf den Quadratmeter. Ins Heft damit.' },
      { von: 0, bis: 75, wetter: 'nebel', text: 'Nebel. Hundert Prozent Luftfeuchte. Um 10:22 ist er weg. Steht so im Modell.' },
      { von: 175, bis: 280, wetter: 'wind', text: 'Sieben Beaufort in Böen. Die Mütze bleibt auf. Ich auch.' },
      { von: 470, bis: 600, text: 'Zzz … Kumulus … Stratus … zzz.' },
    ],
  },
  tempo: 1.1,
  start: { pos: [61, 97], hoehe: 9, tu: 'bettschlaf', blick: 'S', taetigkeit: 'Schläft' },
  tagesablauf: ({ wetter }) => {
    const regen = wetter.id === 'regen', nebel = wetter.id === 'nebel', wind = wetter.id === 'wind';
    const morgen = wetter.morgen().vorhersage();
    const ablesen = regen ? `Druck fällt, Feuchte 94. Regen um ${wetter.uhr('1:30')}, genau wie das Modell. Ins Heft damit.`
      : nebel ? `Sicht achtzig Meter. Nebel bis ${wetter.uhr('2:30')}. Ins Heft damit.`
      : wind ? 'Westwind, sechs Beaufort, Böen sieben. Das Windrad freut sich. Ins Heft damit.'
      : 'Vierzehn Grad, Wind Südwest, zwei Beaufort. Ins Heft damit.';
    return [
    { t: '0:20', hoehe: 0, geh: [61, 98], taetigkeit: 'Steht auf', welt: [{ item: 'bett-bernd', zustand: 'leer' }, { item: 'bernd', zustand: 'licht' }] },
    { t: '0:22', blick: 'S', tu: 'strecken', dauer: 4 },
    { t: '0:26', ...klo('bernd', 2.5) },
    { t: '0:29.5', geh: [62, 101], taetigkeit: 'Macht Kaffee am Ofen' },
    { t: '0:34.5', blick: 'O', tu: 'kochen', dauer: 3.5 },
    { t: '0:38', geh: [61, 100] },
    { t: '0:40', blick: 'O', tu: 'essen', hoehe: 7, taetigkeit: 'Kaffee und Brot' },
    { t: '0:46', hoehe: 0, geh: [67, 111], taetigkeit: 'Liest die Wetterstation ab', welt: { item: 'bernd', zustand: 'dunkel' } },
    { t: '0:59', blick: [68, 112], tu: 'pruefen', dauer: 5 },
    { t: '1:04', tu: 'lesen', dauer: 4, denk: ablesen, blase: 4.5 },
    { t: '1:08', geh: [54, 116], taetigkeit: 'Holt die Eier aus dem Hühnermobil' },
    { t: '1:22', blick: [53, 117], tu: 'sammeln', dauer: 6 },
    { t: '1:28', traegt: 'eier', geh: [47, 102], taetigkeit: regen ? 'Verkauft Eier und Honig (unter der Plane)' : 'Verkauft Eier und Honig', ...(regen ? { schirm: 'nacht' } : {}) },
    ...(regen ? [{ t: '1:36', sag: 'Acht Uhr achtundzwanzig. Hab ich gestern schon gesagt.', blase: 3.5 }] : []),
    { t: '1:45', blick: 'S', tu: 'geben', dauer: 2, traegt: null, ...(regen ? { schirm: null } : {}) },
    { t: '1:48', tu: 'stehen', sag: regen ? 'Eier! Trocken unter der Plane! Paula hat heute nur eins gelegt, bei Regen legt sie nicht gern.' : wind ? 'Eier! Frisch! Und festhalten, sonst fliegt der Karton.' : 'Eier! Frisch! Paula hat heute nur eins gelegt, die ist unbezahlbar.', blase: 4 },
    // 2:00 – 2:26: Begegnung „Bernds Radio“
    { t: '2:36', blick: 'S', tu: 'stehen', taetigkeit: 'Verkauft Eier, das Radio läuft' },
    { t: '2:44', geh: [62, 101], taetigkeit: 'Bringt das Radio nach Hause' },
    { t: '3:00', blick: 'N', tu: 'geben', dauer: 2, traegt: null },
    { t: '3:02.5', ...klo('bernd', 2.5) },
    ...(regen ? [
      // Die Bank ist nass: Mittagsschlaf im Sessel, dann mit Schirm zum Dorfrat ins Lindenhaus
      { t: '3:10', geh: [64, 100], taetigkeit: 'Mittagsschlaf im Sessel (die Bank ist nass)' },
      { t: '3:17.5', blick: 'S', tu: 'sitzen', hoehe: 7 },
      { t: '3:20', tu: 'schlafen', hoehe: 7 },
      { t: '3:58', hoehe: 0, tu: 'strecken', dauer: 3, sag: 'Gleich Regen. 14:00. Schirm, Bernd.', blase: 3 },
      { t: '4:01', geh: [32, 110], schirm: 'nacht', taetigkeit: 'Mit Schirm zum Dorfrat ins Lindenhaus' },
      { t: '4:39', blick: 'N', tu: 'sitzen', hoehe: 7, schirm: null },
    ] : [
      { t: '3:10', geh: [41, 108], taetigkeit: 'Mittagsschlaf auf der Bank „Ruhe bitte“' },
      { t: '3:38.5', blick: 'O', tu: 'sitzen', hoehe: 7 },
      { t: '3:41', tu: 'schlafen', hoehe: 7, taetigkeit: 'Mittagsschlaf auf der Bank „Ruhe bitte“' },
    ]),
    // 4:40 – 5:40: Begegnung „Der Dorfrat tagt unter der Linde“ (bei Regen im Lindenhaus)
    { t: '5:41', hoehe: 0, geh: [62, 101], taetigkeit: 'Holt das Radio' },
    { t: regen ? '6:13' : '6:06', blick: 'N', tu: 'sammeln', dauer: 2 },
    ...(regen ? [
      // Um 18:24 kommt der nächste Schauer: Radio im Sessel
      { t: '6:15', traegt: 'radio', geh: [64, 100], taetigkeit: 'Hört den Lindmoor-Funk im Sessel', welt: { item: 'bernd', zustand: 'licht' } },
      { t: '6:20', blick: 'S', tu: 'sitzen', hoehe: 7 },
      { t: '6:30', denk: 'Da. 18:24. Und keiner ruft an und sagt: Bernd, du hattest recht.', blase: 4.5 },
      { t: '6:50', denk: `„Morgen: ${morgen}.“ Die Ansage ist von mir. Von wem sonst.`, blase: 5 },
      { t: '7:20', hoehe: 0, geh: [62, 101], taetigkeit: 'Stellt das Radio weg' },
    ] : [
      { t: '6:08', traegt: 'radio', geh: [41, 107], taetigkeit: 'Hört den Lindmoor-Funk auf der Bank' },
      { t: '6:35', blick: 'O', tu: 'sitzen', hoehe: 7 },
      { t: '6:50', denk: `„… und morgen: ${morgen}.“ Hab ich gesagt. Hab ich gestern gesagt.`, blase: 5 },
      { t: '7:20', hoehe: 0, geh: [62, 101], taetigkeit: 'Geht nach Hause', welt: { t: '7:42', item: 'bernd', zustand: 'licht' } },
    ]),
    { t: '7:46', blick: 'N', tu: 'geben', dauer: 2, traegt: null },
    { t: '7:48.5', geh: [61, 100], taetigkeit: 'Abendbrot am Küchentisch' },
    { t: '7:51', blick: 'O', tu: 'essen', hoehe: 7, dauer: 7 },
    { t: '7:58.5', hoehe: 0, ...klo('bernd', 2.5, 'Geht schlafen') },
    { t: '8:04', geh: [61, 97] },
    { t: '8:07', hoehe: 9, blick: 'S', tu: 'liegen', taetigkeit: 'Liest noch im Wetterheft', welt: { item: 'bett-bernd', zustand: 'belegt' } },
    { t: '8:14', tu: 'bettschlaf', taetigkeit: 'Schläft' },
    ];
  },
};
