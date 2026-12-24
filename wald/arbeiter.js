'use strict';
/* Zweiter Rechenfaden: lädt dieselben Skripte wie die Seite (ohne Ton und Bedienung), dazu das gebackene Bild, und malt auf Bestellung.
   Die Gegenseite steht in js/bild.js unter „Malen im zweiten Rechenfaden“. */
self.window = self; self.innerWidth = 1; self.innerHeight = 1; self.devicePixelRatio = 1;
const sende = (m, l) => postMessage(m, l || []), laut = console.error.bind(console); console.error = (...a) => { laut(...a); sende({ was: 'fehler', text: a.join(' ') }); };
onmessage = async e => {
  const m = e.data; if (m.was !== 'start') return Bild.dienst(m, sende);
  try { importScripts(...m.skripte); Uhr.setze(m.tag, m.t); await Bild.start(); sende({ was: 'bereit' }); } catch (x) { sende({ was: 'ohne', text: x.message }); }
};
sende({ was: 'da' });
