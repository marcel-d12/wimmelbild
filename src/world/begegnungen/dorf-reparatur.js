// Begegnung: Yusuf setzt Krume vor dem Reparatur-Café einen Vorfilter vor den Staubsensor.
// Krume (54, 100) mit Blick nach Süden, Yusuf (54, 101) mit Blick nach Norden
export default {
  id: 'dorf-reparatur',
  titel: 'Krume beim Reparatur-Café',
  beschreibung: 'Yusuf setzt Krume einen Sinterfilter (Porengröße 40 Mikrometer) vor den optischen Mehlstaubsensor. Dann setzt sich die Linse seltener zu, und Krume muss seltener „niesen“. Bei der Untersuchung niest sie ihn trotzdem einmal voll.',
  zeit: ['3:30', '4:22'],
  ablauf: {
    krume: [
      { t: '3:37', blick: 'S', tu: 'stehen', taetigkeit: 'Lässt sich den Staubsensor reparieren' },
      { t: '3:38', sag: 'Guten Tag, Yusuf. Mein Staubsensor ist zu 31 Prozent verschmutzt.', blase: 4 },
      { t: '3:46', tu: 'niesen', dauer: 6 },
      { t: '3:52', tu: 'stehen', sag: 'Verzeihung.', blase: 2 },
      { t: '4:12', tu: 'pruefen', dauer: 4, sag: 'Sensor frei. Messwert: 0,4 Milligramm pro Kubikmeter. Sehr angenehm.', blase: 4.5 },
      { t: '4:17', sag: 'Lene wird enttäuscht sein.', blase: 3 },
    ],
    yusuf: [
      { t: '3:30', geh: [54, 101], taetigkeit: 'Repariert Krumes Staubsensor' },
      { t: '3:38', blick: 'N', tu: 'stehen' },
      { t: '3:42', tu: 'reden', dauer: 3, sag: 'Dann schauen wir mal in die Nase.', blase: 3 },
      { t: '3:47', tu: 'lachen', dauer: 3, sag: 'Gesundheit!', blase: 2 },
      { t: '3:52', tu: 'schrauben', dauer: 20 },
      { t: '3:58', ki: 'Sinterfilter, Bronze, 40 Mikrometer. Hält etwa 400 Backtage. Ausbauen und auspusten genügt.', blase: 5 },
      { t: '4:08', sag: 'Fertig. Jetzt niest du nur noch einmal pro Woche.', blase: 3.5 },
      { t: '4:19', tu: 'lachen', dauer: 3 },
    ],
  },
};
