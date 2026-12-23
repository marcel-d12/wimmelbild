'use strict';
/* Neue Roboter: Quast, Flo, die drei Wichtel, Paddel, die Schwalbe, Knirps und Rumpel. Aussehen, Tätigkeiten, Tagespläne. */
const Roboter = (() => {
  // vorläufig: alle sehen aus wie Moos, bis sie gezeichnet sind
  for (const [id, name, rolle, bio] of [["quast", "Quast", "Malroboter", "Dreißig Jahre lang hat Quast gelernt, wie Malou malt. Seit dem Frühjahr kann er es besser als sie. Er findet das auch nicht gut."], ["flo", "Flo", "Pflegeroboter der Gemeinde", "Flo misst Blutdruck, trägt Taschen und fragt immer erst."], ["wichtel1", "Wichtel 1", "Pflanzroboter", "Geht vorneweg."], ["wichtel2", "Wichtel 2", "Pflanzroboter", "Geht hinterher."], ["wichtel3", "Wichtel 3", "Pflanzroboter", "Geht woandershin."], ["paddel", "Paddel", "Teichroboter", "Hält den Teich sauber und liegt mittags in der Sonne."], ["schwalbe", "Die Schwalbe", "Lieferdrohne", "Bringt, was eilig ist."], ["knirps", "Knirps", "Blechringer von Jonte", "Sechs Schrauben, ein Herz aus einer Brotdose."], ["rumpel", "Rumpel", "Blechringer von Tarek", "Zweimal gemessen, einmal falsch gesägt."]]) { Buch.figur({ id, name, rolle, bio, art: 'maschine', wesen: 'moos' }); if (!Buch.plaene[id]) Buch.plan(id, 'alle', [['5:00', 'rand.links', 'steht']]); }
  function init() { }
  return { init };
})();
