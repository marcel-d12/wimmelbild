// Zwei kleine Spiele: Leitungen drehen, bis der Strom durchläuft, und Holz im richtigen Moment hacken.
import { h, fenster, schliesse } from './fenster.js';
import { KLANG } from './ton.js';

// Leitungen: Kacheln mit offenen Seiten (Bits: 1 oben, 2 rechts, 4 unten, 8 links)
export function leitung(titel, stufe, geschafft) {
  const n = [4, 4, 5, 5][stufe], N = n * n, start = n * Math.floor(n / 2), ziel = start + n - 1;
  const D = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];
  // Zufälliger Spannbaum: alles ist verbunden, also immer lösbar
  const t = new Uint8Array(N), da = new Set([start]), rand = [start];
  while (da.size < N) { const c = rand[Math.floor(Math.random() * rand.length)], x = c % n, y = Math.floor(c / n), m = D.filter(([dx, dy]) => x + dx >= 0 && x + dx < n && y + dy >= 0 && y + dy < n && !da.has((y + dy) * n + x + dx)); if (!m.length || (da.size > 3 && Math.random() < 0.12)) { if (!m.length) rand.splice(rand.indexOf(c), 1); continue; } const [dx, dy, a, b] = m[Math.floor(Math.random() * m.length)], j = (y + dy) * n + x + dx; t[c] |= a; t[j] |= b; da.add(j); rand.push(j); }
  t[start] |= 8; t[ziel] |= 2;
  const dr = (v) => ((v << 1) & 15) | (v >> 3);
  const dreh = Array.from({ length: N }, () => 0);
  for (let i = 0; i < N; i++) { const q = Math.floor(Math.random() * 4); for (let k = 0; k < q; k++) t[i] = dr(t[i]); }
  const fluss = () => { const an = new Set(), off = []; if (t[start] & 8) { an.add(start); off.push(start); } while (off.length) { const c = off.pop(), x = c % n, y = Math.floor(c / n); for (const [dx, dy, a, b] of D) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= n || Y >= n) continue; const j = Y * n + X; if ((t[c] & a) && (t[j] & b) && !an.has(j)) { an.add(j); off.push(j); } } } return an; };
  const brett = h('div.brett', { style: `--n:${n}` }), knopf = []; let ende = false;
  const male = () => { const an = fluss(); knopf.forEach((b, i) => { b.classList.toggle('an', an.has(i)); }); const gut = an.has(ziel) && (t[ziel] & 2); lampe.classList.toggle('an', !!gut); if (gut && !ende) { ende = true; KLANG.fertig(); setTimeout(() => { schliesse('mini', true); geschafft(); }, 900); } };
  for (let i = 0; i < N; i++) {
    const start0 = t[i], arme = D.map(([, , a], k) => (start0 & a) ? h('i.a' + k) : null);
    const b = h('button.rohr', { type: 'button', 'aria-label': `Leitung ${i + 1} drehen`, onclick: () => { if (ende) return; t[i] = dr(t[i]); dreh[i] += 90; b.firstChild.style.transform = `rotate(${dreh[i]}deg)`; KLANG.klick(); male(); } }, h('span', {}, arme, h('i.m')));
    knopf.push(b); brett.append(b);
  }
  const lampe = h('div.lampe', { 'aria-hidden': 'true' });
  fenster('mini', titel, [h('p', { text: 'Dreh die Leitungen, bis Strom von links bis zur Lampe rechts fließt.' }), h('div.brettreihe', {}, h('div.quelle', { 'aria-hidden': 'true' }), brett, lampe)], { breit: 400, klasse: 'mini' });
  male();
}

export function hacken(titel, geschafft, schlag) {
  let treffer = 0, x = 0, r = 1, lauf = 0, t0 = performance.now(), tempo = 0.85, mitte = 0.5, breite = 0.24; const brauche = 5;
  const zone = h('div.zone'), zeiger = h('div.zeiger'), balken = h('div.balken', {}, zone, zeiger), stand = h('p', { 'aria-live': 'polite', text: `0 von ${brauche} Scheiten` });
  const setz = () => { zone.style.left = (mitte - breite / 2) * 100 + '%'; zone.style.width = breite * 100 + '%'; };
  const hau = () => { schlag?.(); KLANG.hack(); if (Math.abs(x - mitte) < breite / 2 + 0.015) { treffer++; tempo += 0.14; breite = Math.max(0.12, breite - 0.025); mitte = 0.2 + Math.random() * 0.6; setz(); stand.textContent = treffer === brauche ? 'Gestapelt!' : `${treffer} von ${brauche} Scheiten`; if (treffer >= brauche) { cancelAnimationFrame(lauf); lauf = 0; KLANG.fertig(); setTimeout(() => { schliesse('mini', true); geschafft(); }, 700); } } else { KLANG.nein(); stand.textContent = `Daneben. ${treffer} von ${brauche} Scheiten`; } };
  const knopf = h('button.gross', { type: 'button', onclick: () => { if (treffer < brauche) hau(); } }, 'Zuschlagen');
  const f = fenster('mini', titel, [h('p', { text: 'Schlag zu, wenn der Zeiger im grünen Feld ist. Geht auch mit der Leertaste.' }), balken, stand, knopf], { breit: 400, klasse: 'mini', zu: () => cancelAnimationFrame(lauf) });
  setz(); knopf.focus();
  const tick = (t) => { const dt = Math.min(0.05, (t - t0) / 1000); t0 = t; x += r * dt * tempo; if (x > 1) { x = 1; r = -1; } if (x < 0) { x = 0; r = 1; } zeiger.style.left = x * 100 + '%'; if (f.isConnected && treffer < brauche) lauf = requestAnimationFrame(tick); }; lauf = requestAnimationFrame(tick);
}
