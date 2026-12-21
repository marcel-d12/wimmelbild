// Bruno, der Rückeroboter: die „KI-Fällhilfe“. Er zerteilt den gefällten Stamm und trägt
// das Holz in drei Fuhren zum Stapel. Mit jeder Fuhre wächst der Holzstapel sichtbar.
const STAPEL = [47, 42];

export default {
  id: 'bruno',
  name: 'Bruno',
  art: 'roboter',
  aussehen: {},
  profil: {
    typ: 'Rückeroboter (KI) der Forstgenossenschaft Lindmoor',
    alter: '3 Jahre',
    charakter: ['gemütlich', 'sehr vorsichtig mit Ameisen', 'summt beim Tragen', 'kann nicht lügen und versucht es trotzdem'],
    aussehen: 'Vier Beine wie ein Maultier, ein flacher Rücken mit Greifbügeln, eine Bandsäge unter dem Bauch. Ein bernsteingelbes Auge. Auf der Flanke ein Aufkleber: „Ich bremse auch für Käfer“.',
    taetigkeiten: ['zerteilt gefällte Stämme ohne Verschnitt', 'trägt das Holz zum Stapel', 'tritt auf keinen Ameisenhügel', 'lädt nachts an der Sonnenbank'],
    lore: 'Früher zogen 20-Tonnen-Erntemaschinen Schneisen durch den Wald. Seit der Stillen Wende gibt es nur noch Rückeroboter wie Bruno: so schwer wie ein Pony, Beine statt Ketten, damit der Boden nicht verdichtet. Bruno gehört nicht Jorin, sondern der Genossenschaft, die ihn reihum an die Waldpfleger verleiht. Fällen darf Bruno nicht. Das hat das Wurzelnetz so entschieden: Den letzten Schnitt macht ein Mensch, der dem Baum vorher in die Krone geschaut hat.',
    gedanken: [
      { von: 0, bis: 132, text: 'Ladezyklus. Akku: 100 %. Geduld: 100 %.' },
      { von: 132, bis: 154, text: 'Schnittplan: vierzehn Stücke. Ameisenstraße bei 0,4 Metern. Ich gehe außen herum.' },
      { von: 154, bis: 226, text: 'Tragen, tragen, tragen. Tragen ist das Beste.' },
      { von: 226, bis: 600, text: 'Stapel: plus 0,9 Raummeter. Käfer überfahren: 0. Guter Tag.' },
    ],
  },
  tempo: 1.5,
  start: { pos: [48, 44], tu: 'laden', blick: 'SW', taetigkeit: 'Lädt an der Sonnenbank' },
  tagesablauf: ({ baum, baumPos: [bx, by], wetter }) => {
    const beimStamm = [bx + 2, by + 1];
    return [
      { t: '2:13', tu: 'stehen', sag: wetter.id === 'regen' ? 'Auftrag von Linde erhalten. Schutzart IP67. Ich komme.' : wetter.id === 'wind' ? 'Auftrag von Linde erhalten. Böen bis 15 Meter pro Sekunde. Ich lade niedrig.' : 'Auftrag von Linde erhalten. Ich komme.', blase: 3.5 },
      { t: '2:15', geh: beimStamm, taetigkeit: 'Stapft zur Wechselparzelle' },
      { t: '2:26', blick: [bx + 2, by], tu: 'saegen', dauer: 9, sag: 'Schnittplan berechnet. Vierzehn Stücke, kein Verschnitt.', blase: 5, taetigkeit: 'Zerteilt den Stamm' },
      { t: '2:35', traegt: 'holz', geh: STAPEL, taetigkeit: 'Trägt Holz zum Stapel (1. Fuhre)' },
      { t: '2:47', blick: [46, 42], tu: 'abladen', dauer: 3 },
      { t: '2:49', traegt: null, welt: { item: 'holzstapel', zustand: 'n2' } },
      { t: '2:50', geh: beimStamm },
      { t: '3:01', blick: [bx + 2, by], tu: 'saegen', dauer: 4 },
      { t: '3:05', traegt: 'holz', geh: STAPEL, taetigkeit: 'Trägt Holz zum Stapel (2. Fuhre)' },
      { t: '3:17', blick: [46, 42], tu: 'abladen', dauer: 3 },
      { t: '3:19', traegt: null, welt: { item: 'holzstapel', zustand: 'n3' } },
      { t: '3:20', geh: beimStamm },
      { t: '3:31', blick: [bx + 2, by], tu: 'saegen', dauer: 4 },
      { t: '3:35', traegt: 'holz', welt: { item: baum, zustand: 'stumpf' }, geh: STAPEL, taetigkeit: 'Trägt Holz zum Stapel (3. Fuhre)' },
      { t: '3:47', blick: [46, 42], tu: 'abladen', dauer: 3 },
      { t: '3:49', traegt: null, welt: { item: 'holzstapel', zustand: 'n4' }, denk: 'Stapel: plus 0,9 Raummeter. Käfer überfahren: 0.', blase: 4 },
      { t: '3:52', geh: [48, 44], taetigkeit: 'Lädt an der Sonnenbank' },
      { t: '3:56', blick: 'SW', tu: 'laden' },
    ];
  },
};
