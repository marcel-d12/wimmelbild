export default {
  id: 'moos',
  name: 'Moos',
  art: 'drohne',
  aussehen: {},
  profil: {
    typ: 'Hüterdrohne (KI), Teil des Wurzelnetzes',
    alter: '6 Jahre (Software), 19 Jahre (Gehäuse)',
    charakter: ['neugierig', 'höflich', 'wörtlich', 'liebt Statistiken', 'fürchtet sich ein bisschen vor Eulen'],
    aussehen: 'Eine weiße Kapsel, so groß wie ein Brotlaib, auf der echtes Moos wächst. Ein türkises Auge. Aus dem Moos sprießt ein Ahornkeimling, den Moos „meine Antenne“ nennt.',
    taetigkeiten: ['scannt Bäume und gibt sie im Namen des Wurzelnetzes frei', 'gießt Setzlinge mit Myzel-Dünger', 'liest Jorin Nachrichten vor', 'lädt mittags auf dem Solardach', 'schläft nachts in seinem Nest in der Wohnküche'],
    lore: 'Das Wurzelnetz ist die KI des Forsts: Tausende Sensoren an Pilzfäden, Wetterstationen auf jedem Dach und ein Modell, das weiß, welcher Baum wann gehen darf. Hüterdrohnen wie Moos sind seine Hände und Augen. Moos wurde von Jorin aus einem alten Erntesensor gebaut und hat sich das Moos selbst ausgesucht: „Tarnung“, sagt es. Moos zählt alles. Bis heute hat es 18.402 Bäume begrüßt.',
    gedanken: [
      { von: 0, bis: 70, text: 'Ladestand 94 %. Träume von Photosynthese. Im Nest ist es warm.' },
      { von: 76, bis: 98, text: 'Jahresringe: keine. Alter: 29 Tage. Höhe: 14 Meter. Der Dünger ist unheimlich. Ich mag ihn.' },
      { von: 98, bis: 154, text: 'Jorin hackt 38 Schläge pro Minute. Gestern waren es 39. Ich sage nichts.' },
      { von: 154, bis: 273, text: 'Dachladung. 1,2 Kilowatt aus den Schindeln. Köstlich.' },
      { von: 273, bis: 376, text: 'Der Setzling braucht 0,4 Liter. Ich gebe 0,41. Aus Zuneigung.' },
      { von: 376, bis: 470, text: 'Die Nachrichten von heute: 3 gute, 1 komische, 0 schlechte. Guter Tag.' },
      { von: 154, bis: 273, wetter: 'regen', text: 'Dachladung bei Wolken: 0,3 Kilowatt. Diät.' },
      { von: 273, bis: 376, wetter: 'regen', text: 'Bodenfeuchte 38 Prozent. Der Regen gießt besser als ich. Ich messe nur.' },
      { von: 154, bis: 273, wetter: 'wind', text: 'Dach: Böen 14 Meter pro Sekunde. Ich lade im Nest. Ich bin mutig, nicht dumm.' },
      { von: 0, bis: 154, wetter: 'nebel', text: 'Sichtweite 80 Meter. Mein Scheinwerfer sieht 12. Ich fliege nach Wurzelnetz.' },
      { von: 470, bis: 600, text: 'Eule in 40 Metern. Ich bleibe sehr, sehr still.' },
    ],
  },
  tempo: 2.6,
  start: { pos: [43, 39], hoehe: 22, tu: 'laden', blick: 'SW', taetigkeit: 'Schläft in seinem Nest in der Wohnküche' },
  // Regen: scannen statt gießen, abends im Nest statt an der Hängematte. Wind: Mittagsladung im Nest statt auf dem Dach.
  tagesablauf: ({ baum, baumPos: [bx, by], nr, wetter }) => {
    const regen = wetter.id === 'regen', nebel = wetter.id === 'nebel', wind = wetter.id === 'wind';
    return [
    { t: '1:10', tu: 'schweben', hoehe: 30, sag: regen ? '♪ Guten Morgen, Jorin. Regen in zehn Minuten. Ich bin imprägniert, du nicht.' : nebel ? '♪ Guten Morgen, Jorin. Ich fliege mit Scheinwerfer vor.' : wind ? '♪ Guten Morgen, Jorin. Ich fliege tief heute. Sehr tief.' : '♪ Guten Morgen, Jorin. Ich fliege schon mal vor.', blase: 3.5 },
    { t: '1:16', geh: [40, 41], flieg: true, hoehe: 30 },
    { t: '1:20', geh: [bx - 1, by + 1], flieg: true, hoehe: 22, taetigkeit: 'Fliegt zur Wechselparzelle' },
    { t: '1:29', blick: [bx, by], tu: 'scannen', dauer: 7, taetigkeit: `Scannt Fichte Nr. ${nr}` },
    { t: '1:32', sag: 'Ausgewachsen, gesund, freigegeben. Der Stumpf ist heute Nachmittag wieder besetzt.', blase: 5, welt: { item: baum, zustand: 'markiert' } },
    { t: '1:38', folge: 'jorin', versatz: [-1, -1], hoehe: 26, taetigkeit: 'Begleitet Jorin' },
    ...(wind ? [
      { t: '2:34', geh: [43, 39], flieg: true, hoehe: 22, taetigkeit: 'Mittagsladung im Nest (auf dem Dach ist es zu windig)' },
      { t: '2:44', tu: 'laden', blick: 'SW' },
    ] : [
      { t: '2:34', geh: [42, 36], flieg: true, hoehe: 100, taetigkeit: 'Mittagsladung auf dem Solardach' },
      { t: '2:44', tu: 'laden' },
    ]),
    ...(regen ? [
      // Es regnet: Der Setzling bekommt genug Wasser. Moos misst nur die Bodenfeuchte und gibt den Dünger als Granulat.
      { t: '4:33', geh: [bx, by + 1], flieg: true, hoehe: 16, taetigkeit: 'Misst die Bodenfeuchte am Setzling (Gießen fällt aus)' },
      { t: '4:41', blick: [bx, by], tu: 'scannen', dauer: 8, sag: 'Bodenfeuchte 38 Prozent. Gießen nicht nötig. Danke, Wolke.', blase: 4 },
    ] : [
      { t: '4:33', geh: [bx, by + 1], flieg: true, hoehe: 16, taetigkeit: 'Gießt den Setzling mit Myzel-Dünger' },
      { t: '4:41', blick: [bx, by], tu: 'giessen', dauer: 8 },
    ]),
    { t: '4:49', folge: 'jorin', versatz: [1, -1], hoehe: 26, taetigkeit: 'Begleitet Jorin' },
    ...(regen ? [
      // Jorin sitzt im Sessel am Ofen: Moos liest ihm dort vor und bleibt danach im Nest
      { t: '6:22', geh: [42, 38], flieg: true, hoehe: 24, taetigkeit: 'Liest Jorin am Ofen Nachrichten vor' },
      { t: '6:31', blick: [43, 38], tu: 'vorlesen', dauer: 12 },
      { t: '6:32', sag: 'Nachrichten aus Lindmoor: 19 Liter Regen, alle Zisternen voll. Und der Bäckerroboter hat Schnupfen.', blase: 7 },
      { t: '6:44', geh: [43, 39], flieg: true, hoehe: 22, taetigkeit: 'Lauscht der Mundharmonika vom Nest aus' },
      { t: '6:48', blick: 'SW', tu: 'laden' },
    ] : [
      { t: '6:14', geh: [32, 50], flieg: true, hoehe: 24, taetigkeit: 'Liest an der Hängematte Nachrichten vor' },
      { t: '6:19', blick: [31, 51], tu: 'vorlesen', dauer: 12 },
      { t: '6:20', sag: wind ? 'Nachrichten aus Lindmoor: Windrekord, 690 Kilowattstunden. Und der Bäckerroboter hat Schnupfen.' : 'Nachrichten aus Lindmoor: Die Lachse sind zurück im Oberlauf. Und der Bäckerroboter hat Schnupfen.', blase: 7 },
      { t: '6:50', geh: [38, 48], flieg: true, hoehe: 26, taetigkeit: wind ? 'Schwebt am Feuerplatz (gegen den Wind) und lauscht' : 'Schwebt am Feuer und lauscht' },
      { t: '6:53', tu: 'schweben', blick: 'W' },
      { t: '7:50', geh: [40, 41], flieg: true, hoehe: 30, taetigkeit: 'Fliegt mit Jorin ins Haus' },
      { t: '7:55', geh: [43, 39], flieg: true, hoehe: 22, taetigkeit: 'Schläft in seinem Nest in der Wohnküche' },
      { t: '7:59', blick: 'SW', tu: 'laden' },
    ]),
    ];
  },
};
