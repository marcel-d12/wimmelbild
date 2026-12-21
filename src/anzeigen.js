// Anzeigen zum Anklicken: Items mit `anzeige(W, wetter, t, uhr)` liefern Daten, und hier wird daraus eine Tafel,
// die aussieht wie das echte Gerät (Abfahrtsanzeige, ABBE-Säule, Hains E-Papier, Preismast). Reines HTML + CSS (stil.css, .tafel).
// Zeilen mit `figur` sind anklickbar: main.js springt dann zu dieser Figur und verfolgt sie.

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const LAUF = 18;   // Sekunden für einmal Laufschrift (CSS .tafel-lauf span); die Verzögerung hält sie beim Neuzeichnen im Takt

function abfahrt(d) {
  const mitGleis = d.zeilen.some(z => z.gleis);
  const zeilen = d.zeilen.map(z => `
    <${z.figur ? `button type="button" data-figur="${esc(z.figur)}" title="Zu dieser Bahn springen"` : 'div'} class="tafel-zeile${z.blinkt ? ' blinkt' : ''}">
      <span class="linie">${esc(z.linie)}</span>
      <span class="ziel">${esc(z.ziel)}</span>
      ${mitGleis ? `<span class="gleis">${esc(z.gleis ?? '')}</span>` : ''}
      <span class="ab">${esc(z.ab)}</span>
      <span class="min">${esc(z.min)}</span>
    </${z.figur ? 'button' : 'div'}>`).join('');
  return `
  <div class="tafel tafel-abfahrt${mitGleis ? ' mit-gleis' : ''}">
    <div class="tafel-kopf"><span class="h-zeichen">H</span><span class="halt">${esc(d.halt)}</span><span class="t-uhr">${esc(d.uhr)}</span></div>
    <div class="tafel-spalten"><span>Linie</span><span>Ziel</span>${mitGleis ? '<span>Gl.</span>' : ''}<span>Ab</span><span style="text-align:right">In</span></div>
    ${zeilen || `<div class="tafel-zeile leer">${esc(d.leer || '')}</div>`}
    <div class="tafel-lauf"><span style="animation-delay:-${((performance.now() / 1000) % LAUF).toFixed(2)}s">${esc(d.laufschrift)}</span></div>
  </div>`;
}

function abbe(d) {
  const ja = d.umfrage.ja, nein = d.umfrage.nein;
  return `
  <div class="tafel tafel-abbe">
    <div class="tafel-kopf"><span class="ring"></span><span class="halt">${esc(d.titel)}</span><span class="t-uhr">${esc(d.uhr)}</span></div>
    <div class="kacheln">${d.kacheln.map(k => `
      <div class="kachel"><div class="k-titel">${k.symbol ? esc(k.symbol) + ' ' : ''}${esc(k.titel)}</div><div class="k-wert">${esc(k.wert)}</div><div class="k-unter">${esc(k.unter)}</div></div>`).join('')}
    </div>
    <div class="umfrage"><div class="u-frage">${esc(d.umfrage.frage)}</div>
      <div class="u-balken"><span class="ja" style="width:${ja}%">Ja ${ja}</span><span class="nein" style="width:${nein}%">Nein ${nein}</span></div></div>
    <button type="button" class="messing" data-knopf="mensch">${esc(d.knopf)}</button>
  </div>`;
}

function hain(d) {
  return `
  <div class="tafel tafel-hain">
    <div class="tafel-kopf"><span class="blatt"></span><span class="halt">${esc(d.titel)}</span><span class="t-uhr">${esc(d.uhr)}</span></div>
    ${d.felder.map(f => `
      <div class="feld"><div class="f-titel">${esc(f.titel)} <small>${esc(f.unter)}</small></div><div class="f-text">${esc(f.text)}</div>
      ${f.balken ? `<div class="f-balken">${f.balken.map((b, i) => `<span class="${i ? 'wind' : 'sonne'}" style="width:${Math.round(b * 100)}%"></span>`).join('')}</div>` : ''}</div>`).join('')}
    <div class="fuss">${esc(d.fuss)}</div>
  </div>`;
}

// ---------- Preismast der alten Tankstelle: Segmentziffern von 2035, darunter Tobis Zusatzdisplay ----------
// Die Tasten am Mast schalten das kleine Display um (Laden, Pakete, Hain) oder testen alle Segmente.
// Der Zustand der Tasten lebt hier (nicht in main.js); die Tafel wird beim Klick sofort neu gebaut.
// main.js baut das Info-Fenster neu, sobald sich das HTML ändert: Darum stehen im HTML nur Werte, die in
// Zehn-Minuten-Schritten springen, die Uhr wird danach live nachgetragen, und eine fokussierte Taste behält den Fokus.
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', f: 'aefg', r: 'eg', e: 'abdefg', i: 'c', ' ': '' };
const ziffer = (z, test, klein) => `<span class="pm-z${klein ? ' klein' : ''}">${[...'abcdefg'].map(k => `<i class="${k}${test || (SEG[z] || '').includes(k) ? ' an' : ''}"></i>`).join('')}</span>`;
const PM_SEITEN = [['laden', 'Laden'], ['pakete', 'Pakete'], ['hain', 'Hain']];
const PM = { seite: 'laden', testBis: 0, daten: null };

function preis(d) {
  PM.daten = d;
  const test = performance.now() < PM.testBis;
  const uhrGrob = d.uhr.replace(/\d$/, '0');
  const zeile = (p) => {
    const zeichen = p.wert === 'frei' ? [...'frei'] : [...p.wert];
    const ziff = zeichen.map((z, i) => ziffer(z, test) + (p.wert !== 'frei' && i === 0 ? '<span class="pm-komma an"></span>' : '')).join('');
    return `<div class="pm-zeile${p.alt ? ' alt' : ' gruen'}"><span class="pm-sorte">${esc(p.sorte)}</span>
      <span class="pm-fenster" aria-hidden="true">${ziff}${p.neun ? ziffer(9, test, true) : ''}</span><span class="unsichtbar">${esc(p.sprich)}${p.alt ? ' (eingefroren seit 2035)' : ''}</span></div>`;
  };
  const L = d.laden, Pk = d.pakete;
  const balken = (anteil, text) => `<span class="pm-balken" role="img" aria-label="${esc(text)}"><span style="width:${Math.round(anteil * 100)}%"></span></span>`;
  let seite = '';
  if (PM.seite === 'laden') seite = `
      <div class="pm-lcd-kopf">Ladepunkte · ${esc(L.preis)}</div>
      ${L.punkte.map(p => p.frei
        ? `<div class="pm-lp"><b>LP${p.nr}</b><span>frei</span><span></span><span></span></div>`
        : `<div class="pm-lp"><b>LP${p.nr}</b><span>${esc(p.wer)}</span><span>${esc(p.kw)} kW ${p.modus === 'schnell' ? '»' : p.modus === 'voll' ? '■' : '›'}</span>${balken(p.voll / 100, `Akku ${p.voll} Prozent`)}</div>`).join('')}
      <div class="pm-lp"><b>Dach</b><span>Sonne</span><span>${esc(L.kw)} kW</span>${balken(L.sonne, `Solar ${L.kw} Kilowatt`)}</div>
      <div class="pm-lp"><b>Sp.</b><span>Speicher</span><span>${L.speicher} %</span>${balken(L.speicher / 100, `Quartierspeicher ${L.speicher} Prozent`)}</div>
      <div class="pm-lcd-fuss">${esc(L.hinweis)} <button type="button" class="pm-link" data-figur="ines" title="Zu Ines springen">Wartung: Ines ›</button></div>`;
  else if (PM.seite === 'pakete') seite = `
      <div class="pm-lcd-kopf">Paketstation · ${Pk.belegt} von 30 Fächern belegt</div>
      <div class="pm-faecher" role="img" aria-label="${Pk.belegt} von 30 Fächern belegt">${Pk.faecher.map((v, i) => `<span class="${v ? 'voll' : ''}${i === 3 ? ' finn' : ''}">${i + 1}</span>`).join('')}</div>
      <div class="pm-lcd-fuss">Alle Fächer gekühlt · ${esc(Pk.naechste)}<br><button type="button" class="pm-link" data-figur="finn" title="Zu Finn springen">${esc(Pk.finn)} ›</button></div>`;
  else seite = `
      <div class="pm-lcd-kopf">Hain sagt</div>
      <div class="pm-hain">„${esc(d.hain)}“</div>
      <div class="pm-lcd-fuss">Zusatzdisplay: Tobi Voss, 2041 · Firmware „preis_hack_v3“</div>`;
  // nach dem Einsetzen ins Fenster: Uhr minutengenau, Fokus zurück auf die Taste
  const fokus = document.activeElement?.closest?.('.tafel-preis') ? document.activeElement.dataset.taste || null : null;
  queueMicrotask(() => {
    document.querySelectorAll('.tafel-preis [data-live="uhr"]').forEach(e => { e.textContent = d.uhr; });
    if (fokus && (!document.activeElement || document.activeElement === document.body)) document.querySelector(`.tafel-preis [data-taste="${fokus}"]`)?.focus({ preventScroll: true });
  });
  return `
  <div class="tafel tafel-preis${d.nacht ? ' nacht' : ''}${test ? ' test' : ''}">
    <div class="tafel-kopf"><span class="pm-logo">L</span><span class="halt">Tankstelle Lindmoor</span><span class="t-uhr" data-live="uhr">${esc(uhrGrob)}</span></div>
    <div class="pm-schild">${d.preise.map(zeile).join('')}</div>
    <div class="pm-stand">€/l · ${esc(d.stand)}${d.nacht ? ' · <span class="pm-nachtmodus">Nachtmodus</span>' : ''}</div>
    <div class="pm-lcd">${seite}</div>
    <div class="pm-tasten" role="group" aria-label="Tasten am Preismast">
      ${PM_SEITEN.map(([k, n]) => `<button type="button" data-taste="${k}" aria-pressed="${PM.seite === k}">${n}</button>`).join('')}
      <button type="button" data-taste="test" class="pm-test" title="Alle Segmente kurz einschalten">Test</button>
    </div>
  </div>`;
}
// Ein Klick-Lauscher für alle Preismast-Tasten (die Tafel wird dauernd neu gebaut, darum am Dokument)
if (typeof document !== 'undefined') document.addEventListener('click', (e) => {
  const b = e.target.closest?.('.tafel-preis [data-taste]');
  if (!b || !PM.daten) return;
  if (b.dataset.taste === 'test') PM.testBis = performance.now() + 1800;
  else PM.seite = b.dataset.taste;
  const tafel = b.closest('.tafel-preis');
  b.focus({ preventScroll: true });
  tafel.outerHTML = preis(PM.daten);
});

const ARTEN = { abfahrt, abbe, hain, preis };
export function anzeigeHTML(d) {
  return d && ARTEN[d.art] ? ARTEN[d.art](d) : '';
}
