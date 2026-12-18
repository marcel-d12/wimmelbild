// Begegnung: Der Dorfrat tagt unter der Dorflinde. Thema: Farbe der neuen Windradflügel.
// Bank „Bienenkönigin“ (44..45, 105): Tilde, Yusuf · Bank „Ruhe bitte“: Ines (41, 107), Bernd vorne (41, 108)
// Hanne steht mit der Teekanne (44, 111) · Lene (42, 110 -> 40, 109) · Jonte (47, 111)
// Mira kommt aus dem Forst dazu (über die Wechselwiese) und stellt sich an (47, 109)
// Krume bringt den Streuselkuchen und stellt ihn bei Tilde ab (43, 105)
//
// Bei Regen (ctx.wetter: Schauer 14:00 bis 16:22) tagt der Rat im Saal des Lindenhauses.
// Der Schauer ist seit dem Morgen angesagt, deshalb gehen alle gleich dorthin (siehe RAT_PLATZ).
// Saal: Ratstisch (30..32, 109) · Stühle Nord (31, 108) Tilde, (32, 108) Yusuf · Stühle Süd (30, 110) Ines,
// (31, 110) frei, (32, 110) Bernd · Lene steht (33, 110) · Hanne steht mit der Kanne (29, 109)
// Mira (34, 108) · Jonte (34, 110) · Krume stellt den Kuchen ab (33, 108)
export const RAT_PLATZ = {
  linde: { hanne: [44, 111], tilde: [44, 105], yusuf: [45, 105], ines: [41, 107], bernd: [41, 108], lene: [42, 110], jonte: [47, 111], mira: [47, 109], krume: [43, 105] },
  saal: { hanne: [29, 109], tilde: [31, 108], yusuf: [32, 108], ines: [30, 110], bernd: [32, 110], lene: [33, 110], jonte: [34, 110], mira: [34, 108], krume: [33, 108] },
};
export const ratImSaal = (ctx) => ctx.wetter.regnet('4:40') || ctx.wetter.regnet('5:10');
export const ratPlatz = (ctx, wer) => RAT_PLATZ[ratImSaal(ctx) ? 'saal' : 'linde'][wer];

export default {
  id: 'dorf-dorfrat',
  titel: 'Der Dorfrat tagt unter der Linde',
  beschreibung: 'Einmal im Monat tagt der Dorfrat unter der Linde, offen für alle. Heute geht es um die Farbe der neuen Windradflügel: Lindengrün, Signalrot oder Regenbogen. Ines’ KI bringt eine Studie ins Spiel: Ein schwarz gestrichener Flügel senkt den Vogelschlag stark. Am Ende steht es sieben zu drei.',
  zeit: ['4:40', '5:40'],
  ablauf: (ctx) => { const saal = ratImSaal(ctx), P = (w) => ratPlatz(ctx, w); return {
    hanne: [
      { t: '4:40', blick: saal ? 'O' : 'N', tu: 'reden', dauer: 5, sag: saal ? 'Dorfrat Lindmoor, 14. September 2042, im Saal, wie angesagt. Bernd, bist du wach?' : 'Dorfrat Lindmoor, 14. September 2042. Bernd, bist du wach?', blase: 4.5, taetigkeit: saal ? 'Leitet den Dorfrat (im Saal, draußen regnet es)' : 'Leitet den Dorfrat' },
      { t: '4:48', tu: 'reden', dauer: 6, sag: 'Punkt eins: neue Flügel für Windrad zwei. Lindengrün, Signalrot oder Regenbogen?', blase: 5 },
      { t: '4:55', tu: 'stehen' },
      { t: saal ? '5:10' : '5:08', blick: 'mira', tu: 'reden', dauer: 4, sag: 'Mira! Grün oder rot? Und wen lädst du zum Lindenfest ein?', blase: 4.5 },
      { t: saal ? '5:14' : '5:13', blick: saal ? 'O' : 'N', tu: 'lachen', dauer: 3 },
      { t: '5:26', tu: 'reden', dauer: 4, sag: 'Abstimmung! Wer ist für Lindengrün mit einem schwarzen Flügel?', blase: 4 },
      { t: '5:32', tu: 'reden', dauer: 4, sag: 'Sieben zu drei. Lindengrün. Ruth, ins Protokoll.', blase: 4 },
      { t: '5:36', ki: 'Notiert. Bernd hat zugestimmt. Vermutlich.', blase: 3.5 },
    ],
    bernd: [
      { t: '4:44', tu: 'sitzen', hoehe: 7 },
      { t: '4:45', sag: saal ? 'Immer. Und trocken. 14:00, auf die Minute. Hab ich doch gesagt.' : 'Immer.', blase: saal ? 3.5 : 1.8 },
      { t: '4:58', blick: 'lene', tu: 'sitzreden', hoehe: 7, dauer: 3, sag: 'Na also, Paula!', blase: 2.5 },
      { t: '5:01', blick: saal ? 'N' : 'O', tu: 'sitzen', hoehe: 7 },
      { t: '5:30', tu: 'schlafen', hoehe: 7 },
    ],
    tilde: [
      { t: '4:52', tu: 'sitzreden', hoehe: 7, dauer: 3, sag: 'Grün. Rot ist für Feuerwehrautos.', blase: 3 },
      { t: '4:55', tu: 'sitzen', hoehe: 7 },
      { t: saal ? '5:24' : '5:02', blick: saal ? 'S' : 'W', tu: 'sitzlachen', hoehe: 7, dauer: 3, sag: 'Extra Streusel. Dann streitet ihr weniger.', blase: 3.5 },
      { t: saal ? '5:27' : '5:05', blick: saal ? 'S' : 'SW', tu: 'sitzen', hoehe: 7 },
      { t: '5:28', tu: 'nicken', hoehe: 7, dauer: 2 },
      { t: '5:30', tu: 'sitzen', hoehe: 7 },
    ],
    yusuf: [
      // Im Saal kommt Yusuf (vom Reparatur-Café, der weiteste Weg) erst nach der Begrüßung an
      ...(saal ? [{ t: '4:58', blick: 'S', tu: 'sitzen', hoehe: 7, kleid: null }] : []),
      { t: '5:20', tu: 'sitzreden', hoehe: 7, dauer: 4, sag: 'Hanffaser nimmt jede Farbe. Grün kostet nichts extra.', blase: 4 },
      { t: '5:24', tu: 'sitzen', hoehe: 7 },
      { t: '5:28', tu: 'nicken', hoehe: 7, dauer: 2 },
      { t: '5:30', tu: 'sitzen', hoehe: 7 },
    ],
    ines: [
      { t: '4:56', tu: 'sitzreden', hoehe: 7, dauer: 3, sag: 'Volta, welche Farbe sehen Vögel am besten?', blase: 3.5 },
      { t: '4:59', tu: 'sitzen', hoehe: 7 },
      { t: '5:00', ki: 'Kontrast. Ein schwarz gestrichener Flügel senkt den Vogelschlag um rund 70 Prozent (Studie Smøla, Norwegen).', blase: 5.5 },
      { t: '5:28', tu: 'nicken', hoehe: 7, dauer: 2 },
      { t: '5:30', tu: 'sitzen', hoehe: 7 },
    ],
    lene: [
      { t: '4:52', tu: 'reden', dauer: 2, sag: 'REGENBOGEN!', blase: 2.5 },
      ...(saal ? [{ t: '4:55', blick: P('bernd'), tu: 'stehen' }] : [{ t: '4:55', geh: [40, 109] }]),
      { t: '4:58', blick: P('bernd'), tu: 'geben', dauer: 2, sag: 'Paula hat doch gelegt!', blase: 2.5 },
      { t: '4:59', traegt: null },
      { t: '5:01', blick: saal ? 'O' : 'SO', tu: 'hocken', dauer: 22 },
      { t: '5:23', tu: 'stehen' },
      { t: '5:34', tu: 'reden', dauer: 3, sag: 'Ich hab drei Stimmen für Regenbogen gezählt. Meine zählt doppelt!', blase: 4 },
    ],
    jonte: [
      ...(saal ? [{ t: '4:46', blick: 'W', tu: 'handy', kleid: null }] : []),
      { t: saal ? '5:17' : '5:14', blick: 'hanne', tu: 'reden', dauer: 3, sag: 'Orange. Orange sieht jeder Vogel.', blase: 3 },
      { t: saal ? '5:20' : '5:18', tu: 'handy' },
      { t: '5:28', tu: 'winken', dauer: 2 },
      { t: '5:30', blick: saal ? 'W' : 'NW', tu: 'handy' },
    ],
    mira: [
      { t: '4:40', geh: P('mira'), taetigkeit: saal ? 'Kommt aus dem Forst zum Dorfrat (im Lindenhaus)' : 'Kommt aus dem Forst zum Dorfrat', ...(saal ? { schirm: null, kleid: null } : {}) },
      { t: saal ? '5:10' : '5:04', blick: P('hanne'), tu: 'winken', dauer: saal ? 1 : 3, sag: saal ? 'Hallo zusammen! Tropfe ich? Ich tropfe.' : 'Hallo zusammen! Hab ich was verpasst?', blase: 3 },
      { t: saal ? '5:14' : '5:12', tu: 'lachen', dauer: 3, sag: 'Grün. Und … das sag ich nicht.', blase: 3 },
      { t: saal ? '5:17' : '5:16', tu: 'stehen' },
      { t: '5:28', tu: 'winken', dauer: 2 },
      { t: '5:30', tu: 'stehen' },
    ],
    krume: [
      { t: '4:40', blick: 'N', tu: 'einschiessen', dauer: 6, taetigkeit: 'Holt den Streuselkuchen aus dem Ofen' },
      { t: '4:46', blick: 'S', tu: 'stehen', traegt: 'brotkorb' },
      { t: '4:48', geh: P('krume'), taetigkeit: saal ? 'Bringt den Streuselkuchen ins Lindenhaus (unter einer Haube)' : 'Bringt den Streuselkuchen zum Dorfrat' },
      { t: saal ? '5:10' : '5:00', blick: 'tilde', tu: 'reichen', dauer: 3, sag: 'Streuselkuchen. 24 Stück, 8 Prozent mehr Streusel als nötig.', blase: 4 },
      { t: saal ? '5:13' : '5:03', traegt: null, tu: 'stehen' },
      { t: saal ? '5:14' : '5:06', geh: [45, 95], taetigkeit: 'Räumt den Teigtisch auf' },
      { t: saal ? '5:36' : '5:22', blick: 'N', tu: 'pruefen' },
    ],
  }; },
};
