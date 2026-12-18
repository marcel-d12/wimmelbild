// Begegnung: Der Dorfrat tagt unter der Dorflinde. Thema: Farbe der neuen Windradflügel.
// Bank „Bienenkönigin“ (44..45, 105): Tilde, Yusuf · Bank „Ruhe bitte“: Ines (41, 107), Bernd vorne (41, 108)
// Hanne steht mit der Teekanne (44, 111) · Lene (42, 110 -> 40, 109) · Jonte (47, 111)
// Mira kommt aus dem Forst dazu (über die Wechselwiese) und stellt sich an (47, 109)
// Krume bringt den Streuselkuchen und stellt ihn bei Tilde ab (43, 105)
export default {
  id: 'dorf-dorfrat',
  titel: 'Der Dorfrat tagt unter der Linde',
  beschreibung: 'Einmal im Monat tagt der Dorfrat unter der Linde, offen für alle. Heute geht es um die Farbe der neuen Windradflügel: Lindengrün, Signalrot oder Regenbogen. Ines’ KI bringt eine Studie ins Spiel: Ein schwarz gestrichener Flügel senkt den Vogelschlag stark. Am Ende steht es sieben zu drei.',
  zeit: ['4:40', '5:40'],
  ablauf: {
    hanne: [
      { t: '4:40', blick: 'N', tu: 'reden', dauer: 5, sag: 'Dorfrat Lindmoor, 14. September 2042. Bernd, bist du wach?', blase: 4.5, taetigkeit: 'Leitet den Dorfrat' },
      { t: '4:48', tu: 'reden', dauer: 6, sag: 'Punkt eins: neue Flügel für Windrad zwei. Lindengrün, Signalrot oder Regenbogen?', blase: 5 },
      { t: '4:55', tu: 'stehen' },
      { t: '5:08', blick: 'mira', tu: 'reden', dauer: 4, sag: 'Mira! Grün oder rot? Und wen lädst du zum Lindenfest ein?', blase: 4.5 },
      { t: '5:13', blick: 'N', tu: 'lachen', dauer: 3 },
      { t: '5:26', tu: 'reden', dauer: 4, sag: 'Abstimmung! Wer ist für Lindengrün mit einem schwarzen Flügel?', blase: 4 },
      { t: '5:32', tu: 'reden', dauer: 4, sag: 'Sieben zu drei. Lindengrün. Ruth, ins Protokoll.', blase: 4 },
      { t: '5:36', ki: 'Notiert. Bernd hat zugestimmt. Vermutlich.', blase: 3.5 },
    ],
    bernd: [
      { t: '4:44', tu: 'sitzen', hoehe: 7 },
      { t: '4:45', sag: 'Immer.', blase: 1.8 },
      { t: '4:58', blick: 'lene', tu: 'sitzreden', hoehe: 7, dauer: 3, sag: 'Na also, Paula!', blase: 2.5 },
      { t: '5:01', blick: 'O', tu: 'sitzen', hoehe: 7 },
      { t: '5:30', tu: 'schlafen', hoehe: 7 },
    ],
    tilde: [
      { t: '4:52', tu: 'sitzreden', hoehe: 7, dauer: 3, sag: 'Grün. Rot ist für Feuerwehrautos.', blase: 3 },
      { t: '4:55', tu: 'sitzen', hoehe: 7 },
      { t: '5:02', blick: 'W', tu: 'sitzlachen', hoehe: 7, dauer: 3, sag: 'Extra Streusel. Dann streitet ihr weniger.', blase: 3.5 },
      { t: '5:05', blick: 'SW', tu: 'sitzen', hoehe: 7 },
      { t: '5:28', tu: 'nicken', hoehe: 7, dauer: 2 },
      { t: '5:30', tu: 'sitzen', hoehe: 7 },
    ],
    yusuf: [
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
      { t: '4:55', geh: [40, 109] },
      { t: '4:58', blick: [41, 108], tu: 'geben', dauer: 2, sag: 'Paula hat doch gelegt!', blase: 2.5 },
      { t: '4:59', traegt: null },
      { t: '5:01', blick: 'SO', tu: 'hocken', dauer: 22 },
      { t: '5:23', tu: 'stehen' },
      { t: '5:34', tu: 'reden', dauer: 3, sag: 'Ich hab drei Stimmen für Regenbogen gezählt. Meine zählt doppelt!', blase: 4 },
    ],
    jonte: [
      { t: '5:14', blick: 'hanne', tu: 'reden', dauer: 3, sag: 'Orange. Orange sieht jeder Vogel.', blase: 3 },
      { t: '5:18', tu: 'handy' },
      { t: '5:28', tu: 'winken', dauer: 2 },
      { t: '5:30', blick: 'NW', tu: 'handy' },
    ],
    mira: [
      { t: '4:40', geh: [47, 109], taetigkeit: 'Kommt aus dem Forst zum Dorfrat' },
      { t: '5:04', blick: [44, 111], tu: 'winken', dauer: 3, sag: 'Hallo zusammen! Hab ich was verpasst?', blase: 3 },
      { t: '5:12', tu: 'lachen', dauer: 3, sag: 'Grün. Und … das sag ich nicht.', blase: 3 },
      { t: '5:16', tu: 'stehen' },
      { t: '5:28', tu: 'winken', dauer: 2 },
      { t: '5:30', tu: 'stehen' },
    ],
    krume: [
      { t: '4:40', blick: 'N', tu: 'einschiessen', dauer: 6, taetigkeit: 'Holt den Streuselkuchen aus dem Ofen' },
      { t: '4:46', blick: 'S', tu: 'stehen', traegt: 'brotkorb' },
      { t: '4:48', geh: [43, 105], taetigkeit: 'Bringt den Streuselkuchen zum Dorfrat' },
      { t: '5:00', blick: 'tilde', tu: 'reichen', dauer: 3, sag: 'Streuselkuchen. 24 Stück, 8 Prozent mehr Streusel als nötig.', blase: 4 },
      { t: '5:03', traegt: null, tu: 'stehen' },
      { t: '5:06', geh: [45, 95], taetigkeit: 'Räumt den Teigtisch auf' },
      { t: '5:22', blick: 'N', tu: 'pruefen' },
    ],
  },
};
