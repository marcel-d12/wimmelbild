'use strict';
/* Bauplan der Szene: ruft die Gegenden in fester Reihenfolge auf und zieht am Ende die Konturen.
   Jede Gegend ist eine Datei mit einem globalen Objekt und einer Funktion bauen(). Fehlt sie noch, wird sie übersprungen. */
const Szene = (() => {
  const { W, H, OX, OY } = Orte; const ALLE = ['Land', 'Baeume', 'Huette', 'Platz', 'Teich', 'Halt', 'Acker', 'Laube'], nur = new URLSearchParams(location.search).get('nur'), FOLGE = nur ? ALLE.filter(n => nur.split(',').includes(n)) : ALLE;   // ?nur=Land,Huette baut nur diese Gegenden
  const da = n => { try { return (0, eval)('typeof ' + n + " !== 'undefined' && " + n); } catch (e) { return null; } };
  const stand = {};                                      // Prüfwerte nach dem Bauen, siehe gebacken.js
  function* bauen(fertig) {                               // fertig: gebackenes Bild, dann nur Trockenlauf
    PX.reseed(2042); const t = PX.target(fertig ? 1 : W, fertig ? 1 : H, OX, OY); if (fertig) Object.assign(t, { w: W, h: H, col: fertig.col, dep: fertig.dep, id: fertig.id, face: fertig.face }); PX.use(t); if (fertig) PX.trocken(true); else PX.hoehen(1);
    for (const n of FOLGE) { const g = da(n); if (!g) continue; PX.immer(0); PX.info(null); try { const r = g.bauen(); if (r && r.next) { let s; do { s = r.next(); yield n; } while (!s.done); } } catch (e) { console.error('Gegend ' + n + ': ' + e.stack); } yield n; }
    stand.id = PX.id; stand.saat = PX.saat; PX.immer(0); PX.info(null); if (fertig) { PX.trocken(false); return { t, h: fertig.hoehe }; } const h = PX.hoehen(0); PX.outline(t); return { t, h };
  }
  return { bauen, da, stand };
})();
