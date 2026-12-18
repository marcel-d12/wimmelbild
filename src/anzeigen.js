// Anzeigen zum Anklicken: Items mit `anzeige(W, wetter, t, uhr)` liefern Daten, und hier wird daraus eine Tafel,
// die aussieht wie das echte Gerät (Abfahrtsanzeige, ABBE-Säule, Hains E-Papier). Reines HTML + CSS (stil.css, .tafel).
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

const ARTEN = { abfahrt, abbe, hain };
export function anzeigeHTML(d) {
  return d && ARTEN[d.art] ? ARTEN[d.art](d) : '';
}
