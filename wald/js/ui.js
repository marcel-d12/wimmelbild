'use strict';
/* Bedienung: Zeiger und Tasten, Sprechblasen, Karte der Figur, Zeitleiste, Notizblock, Liste, Menü, Start.
   Liest nur Uhr, Kamera, Bild und Buch. Was man schon erlebt hat, liegt (wenn erlaubt) im Browser. */
const UI = (() => {
  const $ = id => document.getElementById(id), W = Orte.W, H = Orte.H, KURZ = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], D = Buch.DAUER;
  const klemm = (v, a, b) => v < a ? a : v > b ? b : v, wert = v => { try { return typeof v === 'function' ? v(Uhr.tag, Buch.uhr(Uhr.t)) : v; } catch (e) { return ''; } }, sek = z => Buch.sek(z);
  const E = (tag, o = {}, ...kinder) => { const e = document.createElement(tag); for (const k in o) if (k === 'an') e.onclick = o[k]; else if (k === 'html') e.innerHTML = o[k]; else if (k in e && k !== 'list') e[k] = o[k]; else e.setAttribute(k, o[k]); for (const c of kinder.flat()) if (c || c === 0) e.append(c); return e; };
  const still = () => /^#still/.test(location.hash), klein = () => innerWidth < 900, sanft = !matchMedia('(prefers-reduced-motion:reduce)').matches, farbe = f => typeof f === 'number' ? '#' + f.toString(16).padStart(6, '0') : f;

  /* ---------- Pixelzeichen ---------- */
  const ZEICHEN = {
    pause: ['.###.###.', '.###.###.', '.###.###.', '.###.###.', '.###.###.', '.###.###.', '.###.###.', '.###.###.', '.###.###.'], spiel: ['.##......', '.####....', '.######..', '.########', '.########', '.########', '.######..', '.####....', '.##......'],
    leute: ['...###.....', '...###.....', '...###.##..', '....#..##..', '..####.....', '.#####.###.', '.#####.###.', '.#####.###.', '..###..###.', '..#.#..#.#.', '..#.#..#.#.'], menue: ['.........', '#########', '#########', '.........', '#########', '#########', '.........', '#########', '#########'],
    block: ['.#.#.#.#.', '#########', '#.......#', '#.#####.#', '#.......#', '#.####..#', '#.......#', '#.###...#', '#.......#', '#########'], zu: ['##...##', '###.###', '.#####.', '..###..', '.#####.', '###.###', '##...##'],
    ab: ['.........', '##.....##', '.##...##.', '..##.##..', '...###...', '....#....'], auf: ['....#....', '...###...', '..##.##..', '.##...##.', '##.....##', '.........'], haken: ['.........##', '........###', '.......###.', '##....###..', '###..###...', '.######....', '..####.....', '...##......'],
    weiter: ['.##....', '.###...', '..###..', '...###.', '..###..', '.###...', '.##....'], wer: ['.####.', '##..##', '....##', '...##.', '..##..', '......', '..##..'] };
  const icon = (n, l = ZEICHEN[n]) => { let d = ''; l.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === '#') { let b = x; while (r[b] === '#') b++; d += `M${x} ${y}h${b - x}v1h${x - b}z`; x = b; } }); return `<svg class="i" viewBox="0 0 ${l[0].length} ${l.length}" aria-hidden="true"><path d="${d}"/></svg>`; };

  /* ---------- Gedächtnis: erlebte Augenblicke und Schalter ---------- */
  const lager = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('eiche.' + k)); localStorage.setItem('eiche.' + k, JSON.stringify(v)); } catch (e) { return null; } };
  const erlebt = new Set(lager('erlebt') || []), weit = lager('weit') || [0, 0, 0, 0, 0, 0, 0], wahl = Object.assign({ punkte: true, bremse: true, musik: true, geraeusch: true }, lager('wahl'));
  let schmutzig = 0; const merke = k => { if (!erlebt.has(k)) { erlebt.add(k); schmutzig = 1; return true; } };

  /* ---------- Orte in Worten ---------- */
  const ZU = { herd: 'zum Herd', spuele: 'zur Spüle', ofen: 'zum Ofen', sessel: 'zum Sessel', tisch: 'zum Küchentisch', werkbank: 'zur Werkbank', klo: 'mal kurz weg', waschbecken: 'zum Waschbecken', fenster: 'zum Fenster', 'tuer.innen': 'in die Hütte', tuer: 'zur Hütte', bank: 'zur Bank vor der Hütte', schutz: 'in die Hütte', bett: 'ins Bett', schreibtisch: 'zum Schreibtisch', oben: 'ans Dachfenster', kammer: 'in die alte Kammer',
    saegebock: 'zum Sägebock', hackklotz: 'zum Hackklotz', stapel: 'zum Holzstapel', bruno: 'zu Brunos Ladestation', holz: 'zum Holzplatz', garten: 'in den Garten', wassertonne: 'zur Wassertonne', waesche: 'zur Wäscheleine', eiche: 'zur alten Eiche', messknoten: 'zum Messknoten', station: 'zur Wetterstation', feuer: 'zur Feuerstelle', buehne: 'zur Bühne', tafel: 'zur Tafel', platz: 'zum Festplatz', tanz: 'zum Festplatz', anschlag: 'zur Dorfanzeige', wegweiser: 'zum Wegweiser', brotrad: 'zum Lastenrad',
    steg: 'auf den Steg', boot: 'zum Boot', ufer: 'ans Ufer', haengematte: 'zur Hängematte', 'zelt.innen': 'ins Zelt', zelt: 'zum Zelt', kocher: 'zum Kocher', bienen: 'zu den Bienen', honigregal: 'zum Honigregal', hochsitz: 'zum Hochsitz', bau: 'zum Fuchsbau', halt: 'zum Haltepunkt', 'halt.bank': 'zur Bank am Haltepunkt', acker: 'zum Acker', 'acker.wagen': 'zum Bauwagen', laube: 'zur Laube', still: 'in die Stille Zone', nebel: 'zu den Nebelfängern', 'rand.links': 'zurück ins Dorf', 'rand.hinten': 'auf den Forstweg', 'rand.rechts': 'zur Waldbahn', 'rand.vorn': 'auf den Wanderweg', 'luft.eiche': 'in die Krone der Eiche', 'luft.hoehle': 'zur Höhle in der Eiche', 'luft.first': 'auf den Dachfirst', 'luft.buche': 'in die Buche', 'luft.station': 'auf die Wetterstation', luft: 'über den Wald' };
  const zuOrt = n => { if (typeof n !== 'string') return ''; let s = n; while (s) { if (ZU[s]) return ZU[s]; const i = s.lastIndexOf('.'); if (i < 0) return ''; s = s.slice(0, i); } return ''; };

  /* ---------- Fäden der Woche ---------- */
  const FAEDEN = [
    { f: '#3f6d9c', name: () => 'Was glänzt, verschwindet', l: [[0, '6:50', 'Jorins Ohrstück ist weg.'], [1, '11:20', 'Die silberne Bohrspitze fehlt.'], [2, '10:35', 'Hanne sucht ihren Schlüssel.'], [3, '14:10', 'Aylas Lupe ist verschwunden.'], [4, '16:20', 'Kein Glöckchen für die Versammlung.'], [5, '13:15', 'Ole vermisst seine Stimmgabel.'], [6, '10:18', 'Alles lag in der Eiche. Frau Glitz hat gesammelt.']] },
    { f: '#b98247', name: () => 'Der Käufer und die Eiche', l: [[0, '9:50', '60.000 Euro bietet Kernholz für die Alte.'], [1, '17:30', 'An der Alten wird nicht gebohrt. Sagt eine Regel von 2028.'], [3, '17:18', 'Innen hohl, aber standfest. Klinge senkt den Preis.'], [4, '18:16', 'Elf zu neun für den Verkauf.'], [5, '20:42', 'Der Blitz trifft die Buche. Die Eiche steht.'], [6, '12:02', '214 Nachrichten vor der Abstimmung, alle von Klinge.'], [6, '15:10', 'Viktor spricht selbst. Die Eiche bleibt.']] },
    { f: '#4f8f63', name: () => weit[6] > sek('7:15') ? 'Heimkehr' : 'Die Frau am Teich', l: [[0, '18:40', 'Suppe am Zelt. Bis Sonntag darf sie bleiben.'], [1, '17:30', 'Sie findet, warum Bruno stillsteht.'], [2, '21:00', 'Zwei am Feuer, und keiner muss reden.'], [3, '23:00', 'Eine Laterne an der Eiche. Jemand sieht zu.'], [4, '19:20', 'Streit nach der Abstimmung.'], [5, '21:16', 'Eine gepfiffene Melodie, und Jorin begreift.'], [6, '7:15', 'Milch, kein Zucker.'], [6, '13:15', 'Der Grund heißt Svea. Und Rike heißt Runa.'], [6, '22:19', '3.650 Briefe, und Runa hat Zeit.']] },
    { f: '#8a7a2f', name: () => 'Wozu brauchst du mich?', l: [[0, '13:20', 'Enno hütet zwölf Roboter. Viel zu tun ist da nicht.'], [1, '12:17', 'Seine Strichliste hat keinen Strich.'], [3, '9:36', 'Hain bietet ihm höflich eine Umschulung an.'], [4, '10:02', 'Alle zwölf stehen still und warten auf ihn.'], [5, '17:10', 'Er ruft jede einzeln heim, mit Namen.'], [6, '9:32', 'Piet setzt sich neben seinen Sohn.']] },
    { f: '#3b8c93', name: () => 'Die Firma kommt klar', l: [[0, '10:57', 'Samira hat heute vierzig Besprechungen.'], [1, '17:12', 'Die Hälfte davon gibt es nur aus Nettigkeit.'], [2, '14:17', 'Vierzig zu null: Sie muss in den Urlaub.'], [5, '15:06', 'Kein Netz, zwei Hände. Sie trägt.'], [6, '18:28', 'Sie stellt den ersten Menschen ein.']] },
    { f: '#a2564b', name: () => 'Früher war Stau', l: [[0, '14:13', 'Emil erklärt Ida, was ein Führerschein war.'], [1, '13:21', 'Honigbrot war mal ein Passwort.'], [2, '14:06', 'Er vermisst sogar den Stau.'], [3, '11:06', 'Emil sucht einen Fahrschüler. Rosa sagt: Ich.'], [4, '15:07', 'Einparken, mit dem Rollator.'], [6, '18:04', 'Rosa fährt.']] },
    { f: '#6a5b8f', name: () => 'Hier hört keiner mit', l: [[0, '8:18', 'Zwei Geheimnisse stecken in einem Kasten.'], [1, '20:46', 'Bernd redet mit seiner Frau.'], [2, '14:04', 'Was sagt man, wenn es keiner speichert?'], [3, '19:46', 'Viktor ohne Klinge. Ihm fällt lange nichts ein.'], [4, '19:26', 'Hanne und Gerold reden endlich ehrlich.'], [6, '16:41', 'Eine Brille liegt jetzt im Kasten.']] }];
  const kennt = (d, z) => weit[d] >= sek(z);

  /* ---------- Figuren ---------- */
  const fig = id => Buch.figuren[id] || { id, name: id, art: 'stimme' }, name = id => String(wert(fig(id).name) || id), kurz = id => { const n = name(id).replace(/^Dr\. /, ''); return /^Frau |^Herr /.test(n) || fig(id).art !== 'mensch' ? n : n.split(' ')[0]; };
  const und = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' und ' + l[l.length - 1];
  const zustand = id => { try { return Buch.zustand(id, Uhr.tag, Uhr.t); } catch (e) { return { versteckt: 1 }; } }, da = id => { const z = zustand(id); return !z.versteckt; };
  function gerade(id) {
    const f = fig(id); if (f.art === 'stimme') return ''; const z = zustand(id); if (z.versteckt) { const w = wieder(id); return w ? `nicht zu sehen, um ${Buch.uhrzeit(w)} wieder da` : 'heute nicht mehr zu sehen'; }
    const s = z.seg; if (!s) return ''; if (s.typ === 'weg') { const o = zuOrt(s.nach); return s.opt.wegText || (o ? (/^mal/.test(o) ? o : 'unterwegs ' + o) : 'unterwegs') + (s.opt.eilig ? ', in Eile' : ''); }
    const t = wert(s.opt.text) || s.tun && s.tun.text || 'steht da'; return s.typ === 'folgt' ? (s.opt.text ? t : 'begleitet ' + kurz(s.opt.folgt)) : t;
  }
  function wieder(id) { let l; try { l = Buch.bahn(id, Uhr.tag); } catch (e) { return 0; } for (const s of l) if (s.t0 > Uhr.t && (s.typ === 'weg' || !(s.opt.versteckt || s.ort && s.ort.versteckt))) return s.t0 + .6; return 0; }
  // Manche Wesen bestehen aus mehreren Teilen (Arm, Rotor, Mütze): alles, was nah beieinander liegt, zu einem Bild zusammensetzen
  function zusammen(l) {
    const e = l.map(q => ({ s: q.s, X: Math.round((q.x - q.y) * 32) - q.s.ax, Y: Math.round((q.x + q.y) * 16 - q.z) - q.s.ay, d: Math.round(48 * (q.x + q.y) + q.z) + (q.bias || 0) })), g = e.reduce((a, b) => b.s.w * b.s.h > a.s.w * a.s.h ? b : a), nah = e.filter(q => Math.abs(q.X + q.s.w / 2 - g.X - g.s.w / 2) < 60 && Math.abs(q.Y + q.s.h / 2 - g.Y - g.s.h / 2) < 60);
    const x0 = Math.min(...nah.map(q => q.X)), y0 = Math.min(...nah.map(q => q.Y)), w = Math.max(...nah.map(q => q.X + q.s.w)) - x0, h = Math.max(...nah.map(q => q.Y + q.s.h)) - y0, col = new Int32Array(w * h).fill(-1), dep = new Float64Array(w * h).fill(-1e9);
    for (const q of nah) for (let j = 0; j < q.s.h; j++) for (let i = 0; i < q.s.w; i++) { const c = q.s.col[j * q.s.w + i]; if (c < 0) continue; const k = (j + q.Y - y0) * w + i + q.X - x0, d = q.d + (q.s.dep ? q.s.dep[j * q.s.w + i] : 0); if (d >= dep[k]) { dep[k] = d; col[k] = c; } } return { w, h, col };
  }
  // Kopf der Figur auf ein kleines Canvas; Tiere und Maschinen ganz, kleine vergrößert, Stimmen als Welle in ihrer Farbe
  function portraet(id, cv) {
    const f = fig(id), n0 = +(cv.dataset.n || (cv.dataset.n = cv.width)); let n = n0, s = null; cv.width = cv.height = n; cv.classList.remove('gross'); let c = cv.getContext('2d');
    if (f.art === 'stimme') { c.fillStyle = '#1c2a2b'; c.fillRect(0, 0, n, n); c.fillStyle = farbe(wert(f.farbe)) || KIFARBE[id]; [5, 11, 18, 9, 22, 13, 6].forEach((h, i) => c.fillRect(Math.round(n / 2 - 17 + i * 5), Math.round(n / 2 - h / 2), 3, h)); return; }
    try {
      if (f.art === 'mensch') s = Leute.get(wert(f.aussehen), { dir: 0, pose: 'stand', f: 0 });
      else if (typeof Wesen !== 'undefined') { const w = Wesen[f.wesen || id], z = Object.assign({ pose: 'sitzt', f: 0, tl: 0, x: 30, y: 20, z: 0 }, zustand(id)); if (z.versteckt) { z.versteckt = 0; z.x = 30; z.y = 20; } z.dir = 0; const r = w && w(z, Bild.T, f, Bild.P), l = (Array.isArray(r) ? r : [r]).filter(Boolean).map(q => q.s ? Object.assign({ x: z.x, y: z.y, z: z.z }, q) : { s: q, x: z.x, y: z.y, z: z.z }).filter(q => q.s && q.s.col && !q.schein); s = l.length > 1 ? zusammen(l) : l.length ? l[0].s : null; }
    } catch (e) { s = null; }
    if (!s || !s.col) { c.fillStyle = '#23271d'; c.font = `${n * .6 | 0}px Jersey`; c.textAlign = 'center'; c.fillText(name(id)[0], n / 2, n * .7); return; }
    let x0 = s.w, x1 = 0, y0 = s.h, y1 = 0; for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) if (s.col[j * s.w + i] >= 0) { if (j < y0) y0 = j; if (j > y1) y1 = j; if (f.art !== 'mensch' || j < y0 + 34) { if (i < x0) x0 = i; if (i > x1) x1 = i; } }
    const mensch = f.art === 'mensch', g = Math.max(x1 - x0, y1 - y0) + 5; if (!mensch && g > n) { cv.width = cv.height = n = g; cv.classList.add('gross'); c = cv.getContext('2d'); }
    const q = mensch ? 1 : 1 / Math.max(1, Math.min(3, Math.floor(n / g))), img = c.createImageData(n, n), ox = Math.round((x0 + x1 + 1) / 2 - n * q / 2), oy = mensch ? y0 - 3 : Math.round((y0 + y1 + 1) / 2 - n * q / 2);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const X = Math.floor(i * q) + ox, Y = Math.floor(j * q) + oy; if (X < 0 || Y < 0 || X >= s.w || Y >= s.h) continue; const p = s.col[Y * s.w + X]; if (p < 0) continue; const k = (j * n + i) * 4; img.data[k] = p >> 16 & 255; img.data[k + 1] = p >> 8 & 255; img.data[k + 2] = p & 255; img.data[k + 3] = 255; }
    c.putImageData(img, 0, 0);
  }

  /* ---------- Gerüst ---------- */
  const TIPPS = [
    { wann: 'Zur Mittagszeit', text: 'Folge Ida über die Wiese. Sie sieht mehr als du.', d: () => Uhr.tag < 5 ? Uhr.tag : 0, z: '12:42', wer: 'ida' },
    { wann: 'Montag, 13:20', text: 'Was macht eigentlich ein Feldhirt? Enno überlegt noch.', d: 0, z: '13:20', wer: 'enno' },
    { wann: 'Donnerstag, 11:06', text: 'Emil sucht jemanden, der Auto fahren lernen will.', d: 3, z: '11:06', wer: 'emil' },
    { wann: 'Samstag, 11:00', text: 'Zwei Ringer aus Blech und einer, der sich verläuft.', d: 5, z: '11:02', wer: 'ring.mitte' },
    { wann: 'Samstag, 20:36', text: 'Das Gewitter ist gleich da.', d: 5, z: '20:36', wer: 'eiche.vor' },
    { wann: 'Sonntag, 21:48', text: 'Alle schauen nach oben. Schau mit.', d: 6, z: '21:49', wer: () => Orte.P.schwarm ? 'schwarm' : { x: 31, y: 22, z: 380 } }];
  function zumTipp(t) { if (offen) klappe(null); if (karteId) schliesseKarte(); springe(wert(t.d), sek(t.z)); wunsch = 1; Uhr.tempo = 1; Uhr.pause = false; const w = wert(t.wer); if (typeof w === 'object') Kamera.auf(w); else hin(w); }
  let ui, offen = null, karteId = null, wunsch = 1, bremsFrei = null, los = false, hinweisUhr = 0, eingabe = 0;
  function geruest() {
    ui = $('ui'); ui.innerHTML = `
<div id="blasen" aria-live="off"></div>
<div id="auftakt" aria-live="polite"><b></b><strong></strong><span></span></div>
<div id="el" class="eck"><button id="block" class="knopf" type="button" aria-expanded="false" aria-label="Notizblock: der Fall des Tages">${icon('block')}<span></span></button></div>
<div id="er" class="eck"><button id="kleute" class="knopf" type="button" aria-expanded="false" aria-label="Wer ist gerade da?" title="Wer ist gerade da?">${icon('leute')}</button><button id="kmenue" class="knopf" type="button" aria-expanded="false" aria-label="Menü: Ton und Ansicht" title="Ton und Ansicht">${icon('menue')}</button></div>
<section id="karte" class="zettel" aria-label="Figur" hidden><header><canvas id="bildnis" width="38" height="38"></canvas><div><h2></h2><div class="rolle"></div><p id="gerade"></p></div></header><button class="zu" type="button" aria-label="Karte schließen">${icon('zu')}</button><button id="klapp" class="zu" type="button"></button>
<div id="mehr"><p id="bio"></p><p id="satz"></p><ul id="mit" aria-label="Mitschnitt"></ul></div>
<div id="kfuss"><button id="naechste" class="holzknopf" type="button"><b></b><span></span></button><button id="folgen" class="holzknopf stark" type="button"></button><button id="andere" class="holzknopf" type="button">Nächste Figur</button></div></section>
<section id="notiz" class="zettel" aria-label="Notizblock" hidden></section>
<section id="liste" class="zettel" aria-label="Wer ist gerade da?" hidden><h2>Wer ist gerade da?</h2><button class="zu" type="button" aria-label="Liste schließen">${icon('zu')}</button><input id="suche" type="search" placeholder="Name oder Tätigkeit" aria-label="Figur suchen" autocomplete="off" spellcheck="false"><div id="namen"></div></section>
<section id="menue" class="zettel" aria-label="Menü" hidden><h2>Ton und Ansicht</h2><button class="zu" type="button" aria-label="Menü schließen">${icon('zu')}</button>
${[['musik', 'Musik', ''], ['geraeusch', 'Geräusche', ''], ['bremse', 'Bei Gesprächen abbremsen', 'solange du jemandem folgst'], ['punkte', 'Zeigen, wo geredet wird', '']].map(([k, n, z]) => `<button class="schalter" role="switch" data-k="${k}" type="button"><span>${n}${z ? `<small>${z}</small>` : ''}</span><i></i></button>`).join('')}
<div class="reihe"><button id="nur" class="holzknopf" type="button">Nur Bild</button><button id="teilen" class="holzknopf" type="button">Link kopieren</button></div>
<h3>Nicht verpassen</h3><ul id="tipps">${TIPPS.map((t, i) => `<li><button type="button" data-i="${i}"><b>${t.wann}</b><span>${t.text}</span></button></li>`).join('')}</ul>
<p id="tasten"><kbd>Leertaste</kbd> Pause <kbd>←</kbd> <kbd>→</kbd> 15 Minuten<br><kbd>1</kbd> bis <kbd>7</kbd> Wochentag <kbd>+</kbd> <kbd>-</kbd> Zoom<br><kbd>H</kbd> nur Bild <kbd>M</kbd> Ton <kbd>Esc</kbd> loslassen</p></section>
<section id="ding" class="zettel" aria-live="polite" hidden><button class="zu" type="button" aria-label="Schließen">${icon('zu')}</button><h3></h3><p></p></section>
<nav id="leiste" aria-label="Zeit"><button id="pause" type="button"></button><button id="tempo" type="button"></button><div id="tage" role="group" aria-label="Wochentag">${KURZ.map((k, i) => `<button type="button" data-d="${i}" aria-label="${Buch.TAGE[i]}">${k}</button>`).join('')}</div>
<div id="lauf"><div id="uhr"></div><div id="lineal" role="slider" tabindex="0" aria-label="Uhrzeit" aria-valuemin="300" aria-valuemax="1440"><canvas></canvas><div id="lupe" hidden></div></div></div></nav>
<button id="himmel" class="knopf" type="button" hidden>${icon('auf')}<span></span></button>
<div id="hinweis" role="status"></div>`;
    $('himmel').onclick = himmelwaerts; $('pause').onclick = pause; $('tempo').onclick = () => tempo(); $('block').onclick = () => klappe('notiz'); $('kleute').onclick = () => klappe('liste'); $('kmenue').onclick = () => klappe('menue');
    for (const b of $('tage').children) b.onclick = () => tagWahl(+b.dataset.d); for (const s of ['liste', 'menue']) $(s).querySelector('.zu').onclick = () => klappe(null); $('ding').querySelector('.zu').onclick = () => { $('ding').hidden = true; };
    $('karte').querySelector('.zu').onclick = () => schliesseKarte(); $('klapp').onclick = () => { $('karte').classList.toggle('klein'); lager('klein', $('karte').classList.contains('klein')); klappZeichen(); };
    $('folgen').onclick = () => { if (Kamera.folgt) Kamera.frei(); else folge(karteId); karteNeu = 1; }; $('andere').onclick = () => { const l = Buch.folge.filter(i => fig(i).art !== 'stimme' && da(i)); if (l.length) folge(l[(l.indexOf(karteId) + 1) % l.length]); };
    $('suche').oninput = () => fuelleListe(); $('nur').onclick = () => nurBild(true); $('teilen').onclick = teilen; for (const b of ui.querySelectorAll('.schalter')) b.onclick = () => schalte(b.dataset.k); for (const b of $('tipps').querySelectorAll('button')) b.onclick = () => zumTipp(TIPPS[b.dataset.i]);
    ui.addEventListener('click', e => { const b = e.target.closest('button'); if (b && e.detail) b.blur(); }); schalterStand(); lineal(); klappZeichen();
  }
  const klappZeichen = () => { const k = $('karte').classList.contains('klein'); $('klapp').innerHTML = icon(k === klein() ? 'auf' : 'ab'); if (!klein()) $('klapp').innerHTML = icon(k ? 'ab' : 'auf'); $('klapp').setAttribute('aria-label', k ? 'Mehr zeigen' : 'Weniger zeigen'); };
  function hinweis(t, s = 3) { const h = $('hinweis'); h.textContent = t; h.classList.add('da'); clearTimeout(hinweisUhr); hinweisUhr = setTimeout(() => h.classList.remove('da'), s * 1000); }
  function klappe(n) { offen = offen === n ? null : n; for (const [s, k] of [['notiz', 'block'], ['liste', 'kleute'], ['menue', 'kmenue']]) { $(s).hidden = offen !== s; $(k).setAttribute('aria-expanded', offen === s); } $('ding').hidden = true; if (offen === 'notiz') { woche = false; fuelleNotiz(1); } if (offen === 'liste') { listeZeit = performance.now(); $('suche').value = ''; fuelleListe(); $('liste').scrollTop = 0; if (!klein()) $('suche').focus(); } karteSicht(); }
  // Auf dem Handy und bei der Liste rechts teilen sich Karte und Blätter den Platz
  const karteSicht = () => { $('karte').hidden = !karteId || !!offen && (klein() || offen !== 'notiz'); };
  function schalterStand() { for (const b of ui.querySelectorAll('.schalter')) b.setAttribute('aria-checked', !!wahl[b.dataset.k]); }
  function schalte(k, v = !wahl[k]) { wahl[k] = v; lager('wahl', wahl); schalterStand(); if (typeof Ton !== 'undefined' && Ton.stelle) { Ton.stelle(wahl); if (los && (k === 'musik' || k === 'geraeusch') && v && Ton.start) Ton.start(); } }
  function nurBild(an) { ui.classList.toggle('nur', an); if (an) { klappe(null); $('ding').hidden = true; hinweis(matchMedia('(pointer:coarse)').matches ? 'Tippen bringt alles zurück' : 'H oder ein Klick bringt alles zurück', 2.4); } }
  function teilen() { adresse(1); const u = location.href; const ok = () => hinweis('Link kopiert: genau dieser Augenblick'); try { navigator.clipboard.writeText(u).then(ok, () => hinweis(location.hash)); } catch (e) { hinweis(location.hash); } }

  /* ---------- Zeit ---------- */
  function pause() { Uhr.pause = !Uhr.pause; zeitNeu = 1; }
  const STUFEN = [1, 4, 16, 60];
  function tempo(n) { const s = bremst && !n ? szeneJetzt(Kamera.folgt) : null; if (s) { bremsFrei = s; Uhr.tempo = wunsch; bremst = 0; return; } wunsch = n || STUFEN[(STUFEN.indexOf(wunsch) + 1) % 4]; Uhr.tempo = wunsch; Uhr.pause = false; }
  function springe(tag, t) { Uhr.setze(tag, t); vor = null; karteNeu = 1; leisteNeu = 1; }
  function tagWahl(d) { if (d === Uhr.tag) return springe(d, sek('5:55')); springe(d, Uhr.t); }
  function schritt15(r) { let t = Uhr.t + r * D / 76, d = Uhr.tag; if (t >= D) { t -= D; d++; } if (t < 0) { t += D; d--; } springe(d, t); }

  // Lineal: Himmel des Tages über einem Zollstock, beides in groben Pixeln
  const HIMMEL = [[300, 0x3c4688], [325, 0x7d6fa4], [345, 0xf0a988], [390, 0xffd9a8], [500, 0x93c6ea], [780, 0x7fbdee], [1020, 0x9ac6e8], [1150, 0xffcf8e], [1230, 0xf58e60], [1262, 0x7a639c], [1305, 0x2f3d7c], [1440, 0x1b2658]], ZIFF = ['757', '262', '717', '717', '551', '747', '747', '711', '757', '757'];
  const ZIF = ['###,#.#,#.#,#.#,###', '.#.,##.,.#.,.#.,###', '###,..#,###,#..,###', '###,..#,.##,..#,###', '#.#,#.#,###,..#,..#', '###,#..,###,..#,###', '###,#..,###,#.#,###', '###,..#,..#,.#.,.#.', '###,#.#,###,#.#,###', '###,#.#,###,..#,###'].map(s => s.split(','));
  const WET = { sonne: ['#..#..#', '.#...#.', '..###..', '#.###.#', '..###..', '.#...#.', '#..#..#'], mond: ['..###..', '.##....', '##.....', '##.....', '##.....', '.##...#', '..####.'], wolke: ['.......', '..##...', '.####..', '#######', '#######', '.......', '.......'], heiter: ['....#..', '..#...#', '...###.', '.######', '#####..', '#####..', '.......'], regen: ['..##...', '.#####.', '#######', '.......', '.#.#.#.', '#.#.#..', '.......'], nebel: ['.......', '.#####.', '.......', '#####..', '.......', '..#####', '.......'], blitz: ['.######', '######.', '...##..', '..##...', '.####..', '...#...', '..#....'] };
  const mischF = (a, b, k) => [16, 8, 0].map(s => (a >> s & 255) + ((b >> s & 255) - (a >> s & 255)) * k);
  function wetterbild(d, m) { const w = Wetter.at(d, m); if (d === 5 && Wetter.BLITZE.some(b => Math.abs(b - m) < 45)) return 'blitz'; if (w.regen > .15) return 'regen'; if (w.nebel > .4) return 'nebel'; if (w.wolken > .58) return 'wolke'; if (m < 335 || m > 1275) return 'mond'; return w.wolken > .28 ? 'heiter' : 'sonne'; }
  let L = null, zeigerX = null, leisteNeu = 1, zeitNeu = 1, zieht = null, schwebt = null;
  function lineal() {
    const el = $('lineal'); const min = e => { const r = el.getBoundingClientRect(); return klemm((e.clientX - r.left) / r.width, 0, .9995) * D; };
    el.addEventListener('pointerdown', e => { e.preventDefault(); el.focus({ preventScroll: true }); el.setPointerCapture(e.pointerId); zieht = { x: e.clientX, t: min(e), weit: 0 }; const n = nahe(zieht.t); if (n) zieht.marke = n; else springe(Uhr.tag, zieht.t); });
    el.addEventListener('pointermove', e => { const t = min(e); if (zieht) { if (Math.abs(e.clientX - zieht.x) > 5) zieht.weit = 1; if (zieht.weit) springe(Uhr.tag, t); schwebt = t; } else schwebt = e.pointerType === 'mouse' ? t : null; });
    const ende = () => { if (zieht && !zieht.weit && zieht.marke) zurMarke(zieht.marke); zieht = null; if (!matchMedia('(hover:hover)').matches) schwebt = null; }; el.addEventListener('pointerup', ende); el.addEventListener('pointercancel', () => { zieht = null; schwebt = null; }); el.addEventListener('pointerleave', () => { if (!zieht) schwebt = null; });
    el.addEventListener('keydown', e => { if (e.key === 'Home' || e.key === 'End') { springe(Uhr.tag, e.key === 'Home' ? 0 : D - 2); e.preventDefault(); } });
  }
  const punkteDes = d => [...Buch.marken[d].map((m, i) => ({ t: m.t, zeit: m.zeit, text: m.text, wer: m.wer, k: 'm' + d + ':' + m.zeit })), ...(Buch.faelle[d] && Buch.faelle[d].loesung ? [{ t: sek(Buch.faelle[d].loesung[0]), zeit: Buch.faelle[d].loesung[0], text: 'Fall geklärt: ' + Buch.faelle[d].titel, wer: Buch.faelle[d].loesung[2], k: 'l' + d, loesung: 1 }] : [])];
  /* Lage der Marken in Leistenpunkten: mindestens 4 auseinander (Rand an Rand). Haufen wandern gemeinsam, damit ihre Mitte stimmt */
  function markenLage(d, w) {
    const l = punkteDes(d).sort((a, b) => a.t - b.t), h = []; for (const m of l) { h.push({ n: 1, s: m.t / D * (w - 3) + 1 }); while (h.length > 1) { const b = h[h.length - 1], a = h[h.length - 2]; if (b.s / b.n - a.s / a.n >= 4 * a.n) break; a.s += b.s - 4 * a.n * b.n; a.n += b.n; h.pop(); } }
    let i = 0; for (const q of h) { const x = klemm(Math.round(q.s / q.n), 2, w - 3 - 4 * (q.n - 1)); for (let k = 0; k < q.n; k++) l[i++].x = x + 4 * k; } return l;
  }
  const leisteW = () => Math.max(60, Math.round($('lineal').clientWidth / 2)), nahe = t => { const w = leisteW(), x = t / D * (w - 3) + 1; let b = null, bd = 4.5; for (const m of markenLage(Uhr.tag, w)) if (Math.abs(m.x - x) < bd) { bd = Math.abs(m.x - x); b = m; } return b; };
  function hin(wer) { if (!wer) return; if (Orte.P[wer]) { Kamera.auf(wer); karteNeu = 1; return; } const f = fig(wer); if (f.art === 'stimme') return hin(wert(f.traeger)); folge(wer); }
  function zurMarke(m) { springe(Uhr.tag, Math.max(0, m.t - 1.5)); Uhr.pause = false; if (m.wer) hin(m.wer); }
  function zeichneLineal() {
    const cv = $('lineal').firstElementChild, w = leisteW(), h = 22; if (!L || L.w !== w || L.d !== Uhr.tag || leisteNeu) {
      const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), P = (x, y, r) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const k = (y * w + x) * 4; im.data[k] = r[0]; im.data[k + 1] = r[1]; im.data[k + 2] = r[2]; im.data[k + 3] = 255; }, X = m => Math.round((m - 300) / 1140 * (w - 3)) + 1;
      const K = [23, 17, 15], BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
      for (let x = 1; x < w - 1; x++) { for (let y = 1; y < 11; y++) { const m = 300 + (x + (BAY[(y & 3) * 4 + (x & 3)] - 7.5) * .5) / w * 1140, ww = Wetter.at(Uhr.tag, klemm(m, 300, 1439)); let i = 0; while (i < HIMMEL.length - 2 && HIMMEL[i + 1][0] <= m) i++; const k = klemm((m - HIMMEL[i][0]) / (HIMMEL[i + 1][0] - HIMMEL[i][0]), 0, 1), col = mischF(HIMMEL[i][1], HIMMEL[i + 1][1], k), gr = klemm((ww.wolken - .35) * 1.2, 0, .75), hell = (col[0] + col[1] + col[2]) / 3 * .62; P(x, y, col.map((v, j) => v + (hell + [0, 4, 14][j] - v) * Math.max(gr, ww.nebel * .6))); }
        P(x, 0, K); P(x, 11, K); for (let y = 12; y < 21; y++) P(x, y, y === 12 ? [236, 196, 132] : y === 20 ? [150, 98, 50] : (x * 7 + y * 13) % 23 === 0 ? [203, 151, 88] : [219, 168, 102]); P(x, 21, K); }
      for (let y = 1; y < 21; y++) { P(0, y, K); P(w - 1, y, K); } for (let y = 12; y < 21; y++) { P(1, y, [194, 69, 47]); P(2, y, [194, 69, 47]); P(w - 2, y, [194, 69, 47]); P(w - 3, y, [194, 69, 47]); }
      for (let m = 330; m < 1440; m += 30) { const st = m % 60 === 0; for (let y = 12; y < (st ? 14 : 13); y++) P(X(m), y, [96, 58, 28]); }
      const je = w > 260 ? 2 : 3; for (let s = 6; s < 24; s += je) { const t = String(s), x0 = X(s * 60) - (t.length === 2 ? 3 : 1); [...t].forEach((z, i) => ZIF[z].forEach((r, y) => [...r].forEach((q, x) => { if (q === '#') P(x0 + i * 4 + x, 15 + y, [74, 42, 18]); }))); }
      const n = Math.max(4, Math.min(8, Math.round(w / 42))); for (let i = 0; i < n; i++) { const m = 300 + (i + .5) / n * 1140, b = wetterbild(Uhr.tag, m), x0 = X(m) - 3; WET[b].forEach((r, y) => [...r].forEach((q, x) => { if (q === '#') { P(x0 + x, 2 + y, b === 'sonne' ? [255, 246, 190] : b === 'heiter' ? y < 3 && x > 1 ? [255, 246, 190] : [255, 255, 255] : b === 'blitz' ? y > 1 ? [255, 226, 110] : [226, 230, 240] : b === 'regen' && y > 2 ? [150, 200, 250] : [242, 244, 250]); } })); }
      g.putImageData(im, 0, 0); leisteBreite = w; L = { w, d: Uhr.tag, c }; cv.width = w; cv.height = h; leisteNeu = 0;
    }
    const zielX = Uhr.t / D * (w - 3) + 1; if (zieht || !sanft || zeigerX === null) zeigerX = zielX; else zeigerX += (zielX - zeigerX) * .3; if (Math.abs(zielX - zeigerX) < .6) zeigerX = zielX; const g = cv.getContext('2d'), x = Math.round(zeigerX); g.drawImage(L.c, 0, 0);
    for (const m of markenLage(Uhr.tag, w)) { const X = m.x, e = erlebt.has(m.k), c = m.loesung ? '#5b9a68' : '#c2452f'; g.fillStyle = '#17110f'; g.fillRect(X - 2, 10, 5, 3); g.fillRect(X - 1, 9, 3, 5); g.fillStyle = e ? c : '#f1ecd9'; g.fillRect(X - 1, 10, 3, 3); if (!e) { g.fillStyle = '#17110f'; g.fillRect(X, 11, 1, 1); } }
    g.fillStyle = '#17110f'; g.fillRect(x - 1, 0, 3, 22); g.fillRect(x - 3, 0, 7, 4); g.fillStyle = '#fff'; g.fillRect(x, 1, 1, 20); g.fillRect(x - 2, 1, 5, 2);
    const l = $('lupe'); if (schwebt === null) { l.hidden = true; return; } l.style.transitionDuration = l.hidden ? '0s' : ''; const m = nahe(schwebt), t = m && !(zieht && zieht.weit) ? m.t : schwebt, b = $('lineal').clientWidth; const html = `<b>${Buch.uhrzeit(t)}</b>${m ? erlebt.has(m.k) ? sicher(m.text) : m.loesung ? 'Hier klärt sich der Fall' : '?' : ''}`; if (l.dataset.t !== html) { l.innerHTML = html; l.dataset.t = html; } l.hidden = false; const br = l.offsetWidth / 2; l.style.left = klemm((m && !(zieht && zieht.weit) ? m.x / w : t / D) * b, br - (klein() ? 70 : 0), b - br + 4) + 'px';
  }
  const sicher = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');

  /* ---------- Folgen und Karte ---------- */
  let karteNeu = 1, karteStand = '';
  function folge(id) { if (!id || !Buch.figuren[id] || fig(id).art === 'stimme') return; Kamera.folge(id); karteId = id; karteNeu = 1; karteStand = ''; if (offen) klappe(null); $('ding').hidden = true; karteSicht(); $('karte').scrollTop = 0; portraet(id, $('bildnis')); belebe($('karte').querySelector('header'), 'wechsel'); }
  const belebe = (e, k) => { e.classList.remove(k); void e.offsetWidth; e.classList.add(k); };
  let zeileNeu = '';
  function schliesseKarte() { Kamera.frei(); karteId = null; karteSicht(); }
  function karte() {
    if (!karteId || $('karte').hidden) return; const f = fig(karteId), k = $('karte'), z = Buch.zeilenTag(Uhr.tag).filter(q => q.t0 <= Uhr.t && q.alle.includes(karteId)).slice(-4), n = naechsteSzene(karteId), g = gerade(karteId), hier = Kamera.folgt === karteId, s = [karteId, g, z.map(q => q.t0).join(), n && n.t0, hier, Uhr.tag, z.length && z[z.length - 1].t1 > Uhr.t].join('|'); if (s === karteStand) return; karteStand = s;
    k.querySelector('h2').textContent = name(karteId); const al = wert(f.alter), ro = wert(f.rolle); k.querySelector('.rolle').textContent = [al ? al + ' Jahre' : '', ro].filter(Boolean).join(', ') || (f.art === 'tier' ? 'Tier' : f.art === 'maschine' ? 'Maschine' : ''); $('gerade').textContent = g ? g[0].toUpperCase() + g.slice(1) : '';
    $('bio').textContent = wert(f.bio) || ''; $('bio').hidden = !$('bio').textContent; const sp = wert(f.satz || f.spruch || f.zitat); $('satz').textContent = sp ? '„' + String(sp).replace(/^[„"]|[“"]$/g, '') + '“' : ''; $('satz').hidden = !sp;
    const zl = z.length ? karteId + z[z.length - 1].t0 : '', frisch = zl !== zeileNeu && zeileNeu.startsWith(karteId); zeileNeu = zl || karteId; $('mit').hidden = !z.length; $('mit').replaceChildren(...z.map((q, i) => E('li', { className: (q.art === 'denk' ? 'denk ' : '') + (frisch && i === z.length - 1 ? 'neu ' : '') + (q.t1 > Uhr.t ? 'jetzt' : '') }, E('b', { textContent: q.art === 'denk' ? '' : kurz(q.wer) + ': ' }), q.text)));
    const nb = $('naechste'); let ziel = null; if (n) { const m = n.wer.filter(w => w !== karteId && Buch.figuren[w]).map(kurz), nur = n.text.every(q => q[0] === '(' || q[0] === '.'); ziel = [Uhr.tag, Math.max(0, n.t0 - 1)]; nb.firstElementChild.textContent = Buch.uhrzeit(n.t0 + .01); nb.lastElementChild.textContent = nur ? 'hängt einem Gedanken nach' : m.length > 4 ? 'Gespräch in großer Runde' : 'Gespräch mit ' + und(m); }
    else if (!da(karteId) && wieder(karteId)) { ziel = [Uhr.tag, wieder(karteId)]; nb.firstElementChild.textContent = Buch.uhrzeit(ziel[1]); nb.lastElementChild.textContent = 'wieder zu sehen'; }
    else for (let i = 1; i < 7 && !ziel; i++) { const d = (Uhr.tag + i) % 7, q = Buch.szenen[d].filter(s => s.wer.includes(karteId)).map(s => (Buch.zeilenTag(d), s.t0)).sort((a, b) => a - b)[0]; if (q !== undefined) { ziel = [d, Math.max(0, q - 1)]; nb.firstElementChild.textContent = KURZ[d] + ' ' + Buch.uhrzeit(q + .01); nb.lastElementChild.textContent = 'nächstes Gespräch'; } }
    nb.hidden = !ziel; nb.onclick = () => { springe(...ziel); Uhr.pause = false; folge(karteId); }; $('folgen').textContent = hier ? 'Folgen beenden' : 'Wieder folgen';
  }
  const naechsteSzene = id => { Buch.zeilenTag(Uhr.tag); return Buch.szenen[Uhr.tag].filter(s => s.t0 > Uhr.t + .5 && s.wer.includes(id)).sort((a, b) => a.t0 - b.t0)[0]; };
  const szeneJetzt = (id, vorlauf = 0) => { if (!id) return null; Buch.zeilenTag(Uhr.tag); return Buch.szenen[Uhr.tag].find(s => s.t0 <= Uhr.t + vorlauf && s.t1 >= Uhr.t && (s.wer.includes(id) || s.text.some(z => z.startsWith(id + ':')))); };
  let bremst = 0;
  function bremse() {                                     // schnelles Vorspulen wird für Gespräche der verfolgten Figur zu normalem Tempo
    if (wunsch === 1) { bremst = 0; $('tempo').classList.remove('bremst'); return; } const s = wahl.bremse && Kamera.folgt ? szeneJetzt(Kamera.folgt, Uhr.tempo * .05) : null; if (s !== bremsFrei && s) { bremsFrei = null; bremst = performance.now(); Uhr.tempo = 1; } else if (!s && bremst && performance.now() - bremst > 700) { bremst = 0; } if (!bremst) Uhr.tempo = wunsch; $('tempo').classList.toggle('bremst', !!bremst);
  }

  /* ---------- Liste ---------- */
  let listeZeit = 0;
  function fuelleListe() {
    const q = $('suche').value.trim().toLowerCase(), alle = Buch.folge.map(id => { const f = fig(id), r = String(wert(f.rolle) || ''); return { id, n: name(id), g: f.art === 'stimme' ? r : gerade(id), da: f.art === 'stimme' || da(id), r, art: f.art }; }).filter(e => !q || (e.n + ' ' + e.g + ' ' + e.r).toLowerCase().includes(q)); const w = $('namen'), y = $('liste').scrollTop, vorhanden = {}; for (const b of w.querySelectorAll('.wer')) vorhanden[b.dataset.id] = b;
    const eintrag = e => { let b = vorhanden[e.id]; if (!b) { const c = E('canvas', { width: 44, height: 44 }); portraet(e.id, c); b = E('button', { className: 'wer', type: 'button', an: () => e.art === 'stimme' ? stimme(e.id) : folge(e.id) }, c, E('span', {}, E('b', { style: 'font-weight:600' }), E('small'))); b.dataset.id = e.id; } b.classList.toggle('fort', !e.da); b.querySelector('b').textContent = e.n; b.querySelector('small').textContent = e.g; return b; };
    const teile = [...[['Leute', 'mensch'], ['Maschinen', 'maschine'], ['Tiere', 'tier'], ['Stimmen', 'stimme']].map(([h, a]) => [h, alle.filter(e => e.da && e.art === a)]), ['Gerade nicht hier', alle.filter(e => !e.da)]].filter(t => t[1].length); w.replaceChildren(...teile.flatMap(([h, l]) => [E('h3', {}, h, E('i', { textContent: l.length })), ...l.map(eintrag)])); if (!alle.length) w.append(E('p', { className: 'leer', style: 'padding:8px 14px', textContent: 'Niemand mit diesem Namen auf der Lichtung.' })); $('liste').scrollTop = y;
  }

  // Stimmen haben keinen Körper: Kamera dorthin, wo sie herkommen, und ein Zettel dazu
  function stimme(id) { const f = fig(id); hin(wert(f.traeger)); if (offen) klappe(null); zettel(name(id), wert(f.bio) || '', innerWidth / 2 - 160, innerHeight * .34); }

  /* ---------- Notizblock ---------- */
  let woche = false, notizStand = '', spuren = [-1, 0];
  const geklaert = () => [0, 1, 2, 3, 4, 5, 6].filter(d => erlebt.has('l' + d)).length;
  function fuelleNotiz(sofort) {
    const d = Uhr.tag, f = Buch.faelle[d], n = f ? (f.spuren || []).filter(s => sek(s[0]) <= Uhr.t).length : 0, gel = f && f.loesung && sek(f.loesung[0]) <= Uhr.t, st = [d, n, gel, woche, geklaert(), weit.map(w => w | 0).join() * woche].join('|'); if (!sofort && st === notizStand) return; notizStand = st; const N = $('notiz'), y = N.scrollTop;
    const zu = E('button', { className: 'zu', type: 'button', 'aria-label': 'Notizblock schließen', html: icon('zu'), an: () => klappe(null) }), dat = E('p', { className: 'datum', textContent: `${Buch.TAGE[d]}, ${4 + d}. August 2042` });
    if (woche) {
      const k = geklaert(); N.replaceChildren(zu, E('h2', { textContent: 'Die Woche' }), E('p', { className: 'datum', textContent: k === 7 ? 'Alle sieben Fälle geklärt.' : `${k} von 7 Fällen geklärt` }),
        E('ul', { className: 'woche' }, KURZ.map((t, i) => { const g = Buch.faelle[i], bekannt = weit[i] > 0; const b = E('button', { type: 'button', an: () => { springe(i, sek('5:55')); woche = false; fuelleNotiz(1); } }, E('b', { textContent: t }), E('span', { className: bekannt ? '' : 'fremd', textContent: bekannt && g ? g.titel : '?' }), E('i', { html: erlebt.has('l' + i) ? icon('haken') : '' })); if (i === d) b.setAttribute('aria-current', 'date'); return E('li', {}, b); })),
        ...FAEDEN.map(F => { const da = F.l.map(e => kennt(e[0], e[1])); return E('div', { className: 'faden', style: '--f:' + F.f }, E('h3', { textContent: F.name() }), E('div', { className: 'knoten', html: F.l.map((e, i) => (i ? `<u class="${da[i] && da[i - 1] ? 'da' : ''}"></u>` : '') + `<i class="${da[i] ? 'da' : ''}" title="${KURZ[e[0]]}"></i>`).join('') }), ...F.l.filter((e, i) => da[i]).map(e => E('p', {}, E('b', { textContent: KURZ[e[0]] + ' ' }), e[2])), da.some(Boolean) ? '' : E('p', { className: 'leer', textContent: 'Noch nichts bemerkt.' })); }),
        E('button', { className: 'holzknopf', type: 'button', textContent: 'Zum Fall von heute', an: () => { woche = false; fuelleNotiz(1); N.scrollTop = 0; } })); N.scrollTop = y; return;
    }
    const alt = !sofort && spuren[0] === d ? spuren[1] : n; spuren = [d, n]; const spur = (s, i) => { const b = E('button', { className: 'spur', type: 'button', title: 'Hinschauen', an: () => { hin(s[2]); if (klein()) klappe(null); } }, E('b', { textContent: s[0] }), E('span', { textContent: s[1] })); return E('li', { className: i >= alt ? 'neu' : '' }, b); };
    N.replaceChildren(...[zu, dat, E('h2', { textContent: f ? f.titel : 'Ein ruhiger Tag' }), E('p', { className: 'frage', textContent: f ? f.frage : 'Heute ist nichts zu klären.' }), f && (n ? E('ul', {}, f.spuren.slice(0, n).map(spur)) : E('p', { className: 'leer', textContent: 'Noch keine Spur. Augen auf.' })), gel && E('button', { id: 'loesung', type: 'button', an: () => { hin(f.loesung[2]); if (klein()) klappe(null); } }, E('span', { html: icon('haken') }), E('span', { textContent: f.loesung[1] })), E('button', { className: 'holzknopf', type: 'button', textContent: `Die Woche: ${geklaert()} von 7 geklärt`, an: () => { woche = true; fuelleNotiz(1); N.scrollTop = 0; } })].filter(Boolean)); N.scrollTop = y;
  }
  let auftaktUhr = 0, auftaktTag = -1;
  function auftakt(sofort) { const d = Uhr.tag; if (auftaktTag === d && !sofort) return; auftaktTag = d; const f = Buch.faelle[d], a = $('auftakt'), [b, s, p] = a.children; b.textContent = `${Buch.TAGE[d]}, ${4 + d}. August 2042`; s.textContent = f ? f.titel : 'Eine Lichtung im Wald'; p.textContent = f ? f.frage : ''; $('block').querySelector('span').textContent = f ? f.frage : 'Notizblock'; if (still() || Kamera.folgt && Uhr.t > 60) { a.classList.remove('da'); return; } a.classList.add('da'); clearTimeout(auftaktUhr); auftaktUhr = setTimeout(() => a.classList.remove('da'), 5500); }

  /* ---------- Sprechblasen ---------- */
  const KIFARBE = { linde: '#9ed46f', klinge: '#7fd0ea', hain: '#f2b95a', funk: '#ef9a86', sieben: '#7fd8c0' }; let blasen = [], pool = [], punkteZ = 0, gruppen = [];
  // Scheitel einer Figur (oder ein Ort) auf dem Bildschirm. bx, by: ruhiger Bezugspunkt am Boden, der beim Gestikulieren nicht wackelt
  function kopf(id) {
    if (Orte.P[id]) { const p = Orte.P[id], [X, Y] = Orte.scr(p.x, p.y, (p.z || 0) + 74 + (p.l === 1 ? Orte.Z1 : 0)); const [x, y] = Bild.zuSchirm(X, Y); return { x, y, bx: x, by: y, da: 1, ort: 1 }; }
    const z = zustand(id); if (z.versteckt || !z.seg) return null; const b = Orte.scr(z.x, z.y, z.z), [bx, by] = Bild.zuSchirm(b[0], b[1]);
const k = Bild.koepfe.get(id); if (k) { const [x, y] = Bild.zuSchirm(k[0], k[1]); return { x, y, bx, by, da: 1 }; } const [x, y] = Bild.zuSchirm(b[0], b[1] - 88); return { x, y, bx, by, da: 0 };
  }
  const traegerVon = z => z.art === 'ki' ? wert(fig(z.wer).traeger) || z.alle.find(w => fig(w).art !== 'stimme') : z.wer;
  const ZIPFEL = { sag: '<path fill="#17110f" d="M0-1h10v3h-2v2h-2v2h-2v2h-2v2h-2z"/><path fill="#fffdf5" d="M1-2h8v3h-2v2h-2v2h-2v2h-2z"/>', denk: '<path fill="#17110f" d="M2 1h4v1h1v3h-1v1h-4v-1h-1v-3h1zM0 7h3v3h-3z"/><path fill="#eef1f4" d="M2 2h4v3h-4zM1 8h1v1h-1z"/>', ki: '<path fill="#17110f" d="M0 1h8v3h-8zM1 5h6v3h-6zM2 9h4v3h-4z"/><path fill="var(--ki)" d="M1 2h6v1h-6zM2 6h4v1h-4zM3 10h2v1h-2z"/>' };
  function neueBlase(z) {
    const e = E('div', { className: 'blase ' + z.art }); if (z.art === 'ki') { e.style.setProperty('--ki', farbe(wert(fig(z.wer).farbe)) || KIFARBE[z.wer] || '#9ed46f'); } const n = E('span', { className: 'n', textContent: name(z.wer) }), t = E('span', { className: 't', textContent: z.text }); e.append(n, t); e.insertAdjacentHTML('beforeend', `<s class="stiel" hidden></s><svg class="zipfel" viewBox="0 0 10 8" aria-hidden="true">${ZIPFEL[z.art] || ZIPFEL.sag}</svg>`); n.hidden = z.art !== 'ki'; $('blasen').append(e); const b = { z, e, n, t, zipfel: e.lastElementChild, stiel: e.querySelector('.stiel'), zeit: 0, aus: 0, a: 0, wahl: null, neu: 0 }; messe(b); return b;
  }
  // Zeilen gleich lang umbrechen und das Papier genau um den Text legen
  function messe(b) { b.e.style.width = ''; const r = document.createRange(), breite = e => { r.selectNodeContents(e); return Math.max(0, ...[...r.getClientRects()].map(q => q.width)); }, c = getComputedStyle(b.e); b.e.style.width = Math.ceil(Math.max(breite(b.t), b.n.hidden ? 0 : breite(b.n)) + parseFloat(c.paddingLeft) + parseFloat(c.paddingRight)) + 1 + 'px'; b.w = b.e.offsetWidth; b.h = b.e.offsetHeight; }
  const deck = (x, y, w, h, g) => Math.max(0, Math.min(x + w, g.x + g.w) - Math.max(x, g.x)) * Math.max(0, Math.min(y + h, g.y + g.h) - Math.max(y, g.y)) / (g.w * g.h);
  // Gesichter im Bild: wer spricht und wem man folgt, zählt am meisten
  function gesichter(b, wer) {
    const s = Bild.scale, ids = Bild.koepfe.keys(), l = []; for (const id of ids) { const k = kopf(id); if (!k || k.x < -30 || k.x > innerWidth + 30 || k.y < -60 || k.y > innerHeight) continue; l.push({ id, k, x: k.x - 14 * s - 2, y: k.y - 3, w: 28 * s + 4, h: (fig(id).art === 'mensch' ? 32 : 26) * s + 3, g: id === wer || id === Kamera.folgt ? 900 : b.z.alle.includes(id) ? 420 : 110 }); } return l;
  }
  /* Wohin mit der Blase? Über den Kopf, daneben, höher mit Stiel oder unter die Füße: der Platz, der am wenigsten Gesichter verdeckt.
     art: o oben, l und r neben dem Gesicht, u unten. Der bisherige Platz bekommt einen Bonus, damit nichts hin und her springt */
  function stelle(b, k, Z, wer, vorne) {
    const s = Bild.scale, lft = b.z.art === 'denk' ? 24 : 16, seit = 14 * s + (b.z.art === 'denk' ? 26 : 19), cy = k.y + 17 * s, G = gesichter(b, wer), X = x => klemm(x, Z.l, Math.max(Z.l, Z.r - b.w)), Y = y => klemm(y, Z.o, Math.max(Z.o, Z.u - b.h)), l = [];
    const fern = k.x < Z.l - 20 || k.x > Z.r + 20 || k.y < Z.o - 40 || k.y > Z.u + 30; b.fern = fern; const f = (art, x, y, preis) => l.push({ art, x: X(x), y: Y(y), roh: y, preis });
    if (fern) { for (const q of [0, -1, 1, -2, 2]) f('f', k.x - b.w / 2, k.y - b.h + q * (b.h + 20), Math.abs(q) * 5); }
    else {
      [.42, .26, .6, .1, .78, .9].forEach((q, i) => f('o', k.x - b.w * q, k.y - b.h - lft, i * 2)); if (!k.ort) for (const q of [.35, .62, .85, .12]) { f('r', k.x + seit, cy - b.h * q, 13 + Math.abs(q - .35) * 6); f('l', k.x - seit - b.w, cy - b.h * q, 13 + Math.abs(q - .35) * 6); }
      const h = G.filter(g => g.id !== wer && g.y > k.y - b.h - 140 && g.y < k.y + 20 && Math.abs(g.k.x - k.x) < b.w).map(g => g.y); if (h.length) for (const q of [.42, .15, .75]) f('o', k.x - b.w * q, Math.min(...h) - b.h - 6, 16); for (const q of [.5, .25, .75]) f('u', k.x - b.w * q, Math.max(k.by, k.y + 40 * s) + 18, 30);
    }
    for (const c of l) { for (const g of G) c.preis += deck(c.x, c.y, b.w, b.h, g) * g.g; if (c.art === 'o') { const st = k.y - lft - c.y - b.h; if (st > 2) { c.preis += 6 + st * .12; for (const g of G) if (g.id !== wer && g.k.x > k.x - 14 * s - 20 && g.k.x < k.x + 14 * s + 20 && g.y < k.y - 2 && g.y + g.h > c.y + b.h) c.preis += 160; } if (st < -4) c.preis += -st * 3; } if (c.art === 'l' && c.x > k.x - seit - b.w + 3 || c.art === 'r' && c.x < k.x + seit - 3) c.preis += 260; if (vorne) c.preis += deck(c.x, c.y, b.w, b.h, vorne) * 60; if (b.wahl && b.wahl.art === c.art && Math.hypot(c.x - k.bx - b.wahl.dx, c.y - k.by - b.wahl.dy) < 26) c.preis -= 9; }
    const w = l.reduce((a, c) => c.preis < a.preis ? c : a); return { art: w.art, dx: w.x - k.bx, dy: w.y - k.by, preis: w.preis };
  }
  function sprechen(dt) {
    const id = Kamera.folgt, z = los && id && Uhr.tempo <= 4 ? Buch.zeileVon(id, Uhr.tag, Uhr.t) : null; let j = blasen.find(b => b.z === z && z); if (z && !j) { j = neueBlase(z); blasen.push(j); }
    const alt = blasen.filter(b => b.z !== z).sort((a, b) => b.z.t0 - a.z.t0); for (const b of blasen) if (b.z === z) { b.zeit += dt; b.aus = 0; } else b.aus += dt * (!id || b !== alt[0] || b.eng || Math.abs(Uhr.t - b.z.t1) > 8 ? 6 : .8); blasen = blasen.filter(b => { if (b.aus >= 1) b.e.remove(); return b.aus < 1; });
    if (!blasen.length) return; const K = $('karte'), dran = !K.hidden && K.getBoundingClientRect(), unten0 = $('leiste').getBoundingClientRect().top, Z = { l: 10, r: innerWidth - 10, o: 62, u: unten0 - 10 }; if (dran) { if (!klein()) Z.r = Math.max(innerWidth / 2 + 120, dran.left - 12); else if (K.classList.contains('oben')) Z.o = dran.bottom + 14; else Z.u = dran.top - 10; } if (offen === 'notiz' && !klein()) Z.l = Math.min(innerWidth / 2 - 120, $('notiz').getBoundingClientRect().right + 12);
    if (!$('himmel').hidden && klein()) Z.o += 50;
    for (const b of [...blasen].sort((x, y) => (y.z === z) - (x.z === z))) {
      const wer = traegerVon(b.z), k = kopf(wer); if (!k) { b.e.style.opacity = 0; b.a = 0; continue; } const s = Bild.scale, vorne = blasen.find(q => q.z === z && q !== b && q.x !== undefined);
      if (b.z === z) { if (!b.wahl || (b.neu -= dt) < 0) { const w = stelle(b, k, Z, wer, blasen.find(q => q !== b && q.aus < .3 && q.x !== undefined)); b.neu = .3; const nm = b.z.art !== 'ki' && !b.fern; if (b.n.hidden !== nm) { b.n.hidden = nm; messe(b); b.wahl = stelle(b, k, Z, wer); } else b.wahl = w; } }
      else if (vorne && !b.eng) { const y = vorne.zy - b.h - 14; if (b.zy === undefined || !(b.zx0 < vorne.zx0 + vorne.w + 8 && b.zx0 + b.w > vorne.zx0 - 8 && b.zy < vorne.zy + vorne.h + 8 && b.zy + b.h > vorne.zy - 8)) { } else if (y < Z.o || gesichter(b, wer).some(g => deck(b.zx0, y, b.w, b.h, g) > .15)) b.eng = 1; else { b.wahl = { art: 'f', dx: b.wahl.dx, dy: y - k.by }; b.hoch = 1; } }
      if (!b.wahl) continue; const zx = klemm(k.bx + b.wahl.dx, Z.l, Math.max(Z.l, Z.r - b.w)), zy = klemm(k.by + b.wahl.dy, Math.min(Z.o, k.by + b.wahl.dy), Math.max(Z.o, Z.u - b.h)); b.zx0 = zx; b.zy = zy; const c = b.ox === undefined ? 1 : sanft ? 1 - Math.exp(-dt * 11) : 1; if (b.ox === undefined && sanft) b.lift = 7; b.ox = (b.ox || 0) + (zx - k.bx - (b.ox || 0)) * c; b.oy = (b.oy || 0) + (zy - k.by - (b.oy || 0)) * c; b.lift = (b.lift || 0) * Math.exp(-dt * 12); if (b.lift < .4) b.lift = 0;
      const x = b.x = Math.round(k.bx + b.ox), y = b.y = Math.round(k.by + b.oy), ziel = b.z === z ? 1 : (1 - b.aus) * (1 - b.aus) * (3 - 2 * (1 - b.aus)); b.a = sanft ? b.a + (ziel - b.a) * (1 - Math.exp(-dt * (b.z === z ? 13 : 16))) : ziel; b.e.style.opacity = b.a > .985 ? 1 : b.a.toFixed(3); b.e.style.zIndex = b.z === z ? 2 : 1; b.e.style.transform = `translate(${x}px,${Math.round(y + b.lift)}px)`; zipfel(b, k, s);
    }
  }
  // Der Zipfel zeigt zum Kopf, egal auf welcher Seite er liegt; liegt nichts Sinnvolles dazwischen, entfällt er
  function zipfel(b, k, s) {
    const Q = b.zipfel, lft = b.z.art === 'denk' ? 24 : 16, r = b.z.art === 'denk' ? 6 : 0; let art = b.wahl.art, x = 0, y = 0, dreh = '', st = 0; const cy = klemm(k.y + 17 * s - b.y, 14, b.h - 14), cx = k.x - b.x;
    if (art === 'o') { st = Math.max(0, Math.round(k.y - b.y - b.h - lft)); x = klemm(cx - 2, 8, b.w - 28); y = b.h + r + st; if (b.y + b.h > k.y + 6 || cx < -8 || cx > b.w + 8) art = 'f'; }
    else if (art === 'r') { x = -18 - r; y = cy - 8; dreh = 'rotate(90deg)'; if (b.x < k.x + 6) art = 'f'; } else if (art === 'l') { x = b.w - 2 + r; y = cy - 8; dreh = 'rotate(-90deg) scaleX(-1)'; if (b.x + b.w > k.x - 6) art = 'f'; } else if (art === 'u') { x = klemm(cx - 8, 8, b.w - 28); y = -16 - r; dreh = 'rotate(180deg)'; if (b.y < k.by - 10) art = 'f'; }
    const da2 = art !== 'f' && b.a > .02; Q.style.opacity = da2 ? 1 : 0; const t = `translate(${Math.round(x)}px,${Math.round(y)}px) ${dreh}`; if (da2 && Q.t !== t) Q.style.transform = Q.t = t; const sh = !st || b.z.art !== 'sag' || !da2; b.stiel.hidden = sh; if (!sh) { b.stiel.style.left = Math.round(x) + 'px'; b.stiel.style.height = st + 'px'; }
  }
  /* Handy: Die verfolgte Figur steht in der Mitte des freien Streifens zwischen Karte und Rand.
     Reicht das Bild dafür nicht weit genug, wechselt die Karte nach oben oder unten. */
  let deckt = 0, ruhe = 0; function ausweichen(dt) {
    if (!klein() || !Kamera.folgt || $('karte').hidden) { Kamera.tiefer = 0; return; } const K = $('karte'), h = K.offsetHeight, hoch = K.classList.contains('oben'), u = innerHeight - 118, a = hoch ? 62 + h : 60, b = hoch ? u : u - h - 8, s = Bild.scale;
    Kamera.tiefer = (innerHeight / 2 - (a + b) / 2 - 24) / s - Math.min(60, Bild.blick.h * .08); const k = kopf(Kamera.folgt); if (!k || !k.da) return; ruhe -= dt; deckt = k.y + 80 * s > b + 12 || k.y < a - 12 ? deckt + dt : 0; if (deckt > .7 && ruhe < 0) { K.classList.toggle('oben', !hoch); deckt = 0; ruhe = 4; }
  }
  /* Lichterschwarm: Er steht so hoch, dass man ihn beim Verfolgen kaum sieht. Solange er läuft, führt ein Knopf hinauf und wieder zurück */
  const SCHWARM = [[4, '21:20', '21:50'], [6, '21:48', '22:18']]; let himmelZ = 0, himmelVon = null, hebt = 0;
  const schwarmZeit = () => Orte.P.schwarm && SCHWARM.some(([d, a, b]) => d === Uhr.tag && Uhr.t >= sek(a) && Uhr.t < sek(b));
  function himmelwaerts() { if (hebt === 1) { himmelVon = Kamera.folgt; if (offen) klappe(null); $('ding').hidden = true; Kamera.auf('schwarm'); karteId = null; karteSicht(); } else if (himmelVon) { const w = himmelVon; himmelVon = null; folge(w); } himmelZ = 0; }
  function himmel(dt) {
    if ((himmelZ -= dt) > 0) return; himmelZ = .25; const b = $('himmel'), zeit = los && !still() && schwarmZeit(); if (!zeit) { b.hidden = true; himmelVon = null; hebt = 0; return; }
    if (Kamera.folgt) himmelVon = null; const [X, Y] = Orte.scr(Orte.P.schwarm.x, Orte.P.schwarm.y, Orte.P.schwarm.z), [x, y] = Bild.zuSchirm(X, Y), oben = y > innerHeight * .12 && y < innerHeight * .8 && x > 0 && x < innerWidth; hebt = Kamera.ziel && !Kamera.folgt ? 2 : oben ? 2 : 1;
    const t = hebt === 1 ? 'Schau nach oben' : himmelVon ? 'Zurück zu ' + kurz(himmelVon) : '', K = $('karte'); if (t) { const s = b.querySelector('span'); if (s.textContent !== t) { s.textContent = t; b.firstElementChild.outerHTML = icon(hebt === 1 ? 'auf' : 'ab'); } b.style.top = !K.hidden && klein() && K.classList.contains('oben') ? K.getBoundingClientRect().bottom + 14 + 'px' : ''; } b.hidden = !t || !!offen && klein();
  }
  function redepunkte(dt) {
    if ((punkteZ -= dt) < 0) { punkteZ = .25; gruppen = !wahl.punkte || !los || klein() && $('auftakt').classList.contains('da') ? [] : Buch.jetzt(Uhr.tag, Uhr.t).filter(s => !(Kamera.folgt && s.wer.includes(Kamera.folgt)) && s.text.some(q => q[0] !== '(' && q[0] !== '.')).map(s => s.wer.filter(w => Buch.figuren[w] && fig(w).art !== 'stimme')).filter(l => l.length); }
    let i = 0; for (const l of gruppen) { let x = 0, y = 1e9, n = 0; for (const w of l) { const k = kopf(w); if (k && k.da) { x += k.x; y = Math.min(y, k.y); n++; } } if (!n) continue; x /= n; if (x < 20 || x > innerWidth - 20 || y < 60 || y > innerHeight || blasen.some(b => b.x !== undefined && x > b.x - 20 && x < b.x + b.w + 20 && y > b.y - 6 && y < b.y + b.h + 34)) continue; const e = pool[i] || (pool[i] = $('blasen').appendChild(E('div', { className: 'punkte', html: '<i></i><i></i><i></i>' }))); e.hidden = false; e.wer = l; e.px = x; e.py = y - 18; e.style.transform = `translate(${Math.round(x - 15)}px,${Math.round(y - 26)}px)`; i++; } for (; i < pool.length; i++) pool[i].hidden = true;
  }

  /* ---------- Zeiger ---------- */
  /* Stufen: ganze Zahlen (scharfe Pixel) und ganz außen die ganze Höhe oder Breite der Karte. Dazwischen läuft das Zoomen weich */
  const lupenMin = () => Bild.kleinst(), lupenMax = () => Math.max(lupenMin(), Math.round(5 * Math.max(1, (devicePixelRatio || 1) * .75))), stufen = () => { const lo = lupenMin(), hi = lupenMax(), l = [lo]; for (let i = Math.ceil(lo + .12); i <= hi; i++) l.push(i); return l; };
  let gleite = null;                                      // laufende Zoomfahrt: { von, zu, u, x, y }
  function zoom(z, px = innerWidth / 2, py = innerHeight / 2) { z = stufen().reduce((a, b) => Math.abs(b - z) < Math.abs(a - z) ? b : a); if (Math.abs(z - Kamera.zoom) < .001) return; if (!sanft || !los) { gleite = null; Bild.lupe(z, px, py); return; } gleite = { von: Kamera.zoom, zu: z, u: 0, x: px, y: py }; }
  const stufe = r => { const l = stufen(), z = gleite ? gleite.zu : Kamera.zoom; return r > 0 ? l.find(q => q > z + .01) || l[l.length - 1] : [...l].reverse().find(q => q < z - .01) || l[0]; };
  function takt60(dt) {                                   // in jedem Bildschirmtakt: Zoomfahrt und Ausrollen nach dem Wischen
    if (gleite) { const g = gleite; g.u = Math.min(1, g.u + dt / .2); const k = 1 - (1 - g.u) ** 3; Bild.lupe(g.u < 1 ? g.von * Math.pow(g.zu / g.von, k) : g.zu, g.x, g.y); if (g.u >= 1) gleite = null; }
    if (UI.schwung && !Kamera.folgt) { const s = UI.schwung, k = Math.exp(-dt * 6); schiebe(s.x * dt * 45, s.y * dt * 45); s.x *= k; s.y *= k; if (Math.hypot(s.x, s.y) < .3) UI.schwung = null; }
    Kamera.griff = finger > 1 || gleite ? 2 : finger && ziehtBild || UI.schwung ? 1 : 0;
  }
  let finger = 0, ziehtBild = false;
  function zeiger() {
    const w = $('w'), P = new Map(); let start = null, kneif = null, rad = 0, radZeit = 0, spitz = 0;
    const paar = () => { const [a, b] = [...P.values()]; return { d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
    const runter = e => { if (e.button > 0 || P.size > 1) return; try { w.setPointerCapture(e.pointerId); } catch (x) { } P.set(e.pointerId, { x: e.clientX, y: e.clientY }); finger = P.size; UI.schwung = null; gleite = null; if (P.size === 1) start = { x: e.clientX, y: e.clientY, t: performance.now(), weit: 0, l: [] }; else { const q = paar(); kneif = { d: q.d, z: Kamera.zoom, mx: q.x, my: q.y, weg: 0 }; if (start) start.weit = 99; } };
    w.addEventListener('contextmenu', e => e.preventDefault()); w.addEventListener('pointerdown', runter);
    // Landet der zweite Finger auf einer Leiste, gehört er trotzdem zum Zoomen
    addEventListener('pointerdown', e => { if (P.size === 1 && e.pointerType === 'touch' && !w.contains(e.target)) { e.stopPropagation(); e.preventDefault(); runter(e); } }, true);
    w.addEventListener('pointermove', e => {
      const q = P.get(e.pointerId); if (!q) { if (e.pointerType === 'mouse' && performance.now() - spitz > 110) { spitz = performance.now(); Bild.frage(e.clientX, e.clientY).then(h => w.classList.toggle('trifft', !!h)); } return; }
      const dx = e.clientX - q.x, dy = e.clientY - q.y; q.x = e.clientX; q.y = e.clientY;
      if (P.size === 2 && kneif) { const m = paar(), sx = m.x - kneif.mx, sy = m.y - kneif.my; if (Kamera.folgt) { kneif.weg = Math.hypot(kneif.weg, sx, sy); if (kneif.weg > 60) schiebe(sx, sy); } else schiebe(sx, sy); kneif.mx = m.x; kneif.my = m.y; Bild.lupe(Math.min(lupenMax(), kneif.z * m.d / kneif.d), m.x, m.y); return; }
      if (!start) return; start.weit = Math.max(start.weit, Math.hypot(e.clientX - start.x, e.clientY - start.y)); if (start.weit < 8) return; if (!start.frei) { start.frei = 1; ziehtBild = true; w.classList.add('zieht'); if (start.weit < 60) schiebe(e.clientX - start.x, e.clientY - start.y); } else schiebe(dx, dy); start.l.push([performance.now(), dx, dy]); if (start.l.length > 6) start.l.shift();
    });
    const hoch = e => {
      if (!P.delete(e.pointerId)) return; finger = P.size; if (kneif && P.size < 2) { zoom(Kamera.zoom, kneif.mx, kneif.my); kneif = null; if (start) { start.frei = 1; start.l = []; } } if (P.size) return; ziehtBild = false; w.classList.remove('zieht'); const s = start; start = null; if (!s || e.type === 'pointercancel') return;
      if (s.weit < 8) { if (performance.now() - s.t < 700) tippe(e.clientX, e.clientY); return; } const jz = performance.now(), l = s.l.filter(q => jz - q[0] < 90); if (l.length > 1) UI.schwung = { x: l.reduce((a, q) => a + q[1], 0) / l.length, y: l.reduce((a, q) => a + q[2], 0) / l.length };
    }; w.addEventListener('pointerup', hoch); w.addEventListener('pointercancel', hoch);
    w.addEventListener('wheel', e => { e.preventDefault(); const jz = performance.now(); if (jz - radZeit > 250) rad = 0; radZeit = jz; rad += e.deltaY * (e.deltaMode ? 30 : 1) * (e.ctrlKey ? 4 : 1); if (Math.abs(rad) >= 60) { zoom(stufe(-rad), e.clientX, e.clientY); rad = 0; radZeit = jz; } }, { passive: false });
    for (const t of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
  }
  function schiebe(dx, dy) { if (Kamera.folgt) { Kamera.frei(); karteNeu = 1; } Kamera.ziel = null; Kamera.x -= dx / Bild.scale; Kamera.y -= dy / Bild.scale; }
  async function tippe(x, y) {
    if (ui.classList.contains('nur')) return nurBild(false); if (!los) return; for (const p of pool) if (!p.hidden && Math.abs(p.px - x) < 22 && Math.abs(p.py - y) < 18) return folge(p.wer[0]);
    const h = await Bild.frage(x, y); if (h && h.fig) return folge(h.fig.id); if (h && h.name) return zettel(h.name, h.text, x, y); if (!$('ding').hidden) { $('ding').hidden = true; return; } if (offen) return klappe(null); if (karteId) schliesseKarte();
  }
  function zettel(n, t, x, y) { if (offen) klappe(null); $('auftakt').classList.remove('da'); const d = $('ding'); d.querySelector('h3').textContent = n; d.querySelector('p').textContent = t || ''; d.hidden = false; const w = d.offsetWidth, h = d.offsetHeight, u = (!$('karte').hidden && klein() ? $('karte') : $('leiste')).getBoundingClientRect().top; d.style.left = klemm(x + 14, 12, innerWidth - w - 12) + 'px'; d.style.top = klemm(y - h - 16 < 62 ? y + 18 : y - h - 16, 62, Math.max(62, u - h - 12)) + 'px'; }

  function tasten() {
    addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key, feld = e.target.tagName === 'INPUT'; if (k === 'Escape') { if (ui.classList.contains('nur')) return nurBild(false); if (feld) e.target.blur(); if (!$('ding').hidden) $('ding').hidden = true; else if (offen) klappe(null); else if (karteId) schliesseKarte(); return; }
      if (!los) { if ((k === 'Enter' || k === ' ') && startKnopf) { e.preventDefault(); startKnopf.click(); } return; } if (feld) return; if (k === ' ') { if (e.target.closest && e.target.closest('button')) return; e.preventDefault(); if (!e.repeat) pause(); } else if (k === 'ArrowLeft' || k === 'ArrowRight') { e.preventDefault(); schritt15(k === 'ArrowLeft' ? -1 : 1); } else if (/^[1-7]$/.test(k)) springe(k - 1, Uhr.tag === k - 1 ? sek('5:55') : Uhr.t);
      else if (k === '+' || k === '=') zoom(stufe(1)); else if (k === '-') zoom(stufe(-1)); else if (k === 'h' || k === 'H') nurBild(!ui.classList.contains('nur')); else if (k === 'm' || k === 'M') { const an = !(wahl.musik || wahl.geraeusch); schalte('musik', an); schalte('geraeusch', an); hinweis(an ? 'Ton an' : 'Ton aus', 1.5); } else if (k === 'n' || k === 'N') klappe('notiz');
    });
  }

  /* ---------- Adresse: #d3-1410-jorin (gelesen wird auch #d3,14:10,jorin) ---------- */
  let adrZeit = 0; const liesAdresse = () => { const m = /^#d([1-7])(?:[-,](\d{1,2}):?(\d\d))?(?:[-,](\w+))?/.exec(decodeURIComponent(location.hash)); return m && { tag: m[1] - 1, t: m[2] ? sek(m[2] + ':' + m[3]) : sek('5:55'), wer: m[4] && Buch.figuren[m[4]] ? m[4] : null }; };
  function adresse(sofort) { if (still() || !los) return; const jz = performance.now(); if (!sofort && jz - adrZeit < 4000) return; adrZeit = jz; const u = '#d' + (Uhr.tag + 1) + '-' + Buch.uhrzeit(Uhr.t).replace(':', '').padStart(4, '0') + (Kamera.folgt ? '-' + Kamera.folgt : ''); if (u !== location.hash) try { history.replaceState(null, '', u); } catch (e) { } }

  /* ---------- jedes Bild ---------- */
  let vor = null, takt = 0, uhrAlt = '', leisteBreite = 60;
  function erleben() {                                    // was die Uhr überstreicht, gilt als erlebt
    const d = Uhr.tag, t = Uhr.t; if (vor && vor.d === d && t >= vor.t && t - vor.t < 14) for (const m of punkteDes(d)) if (m.t > vor.t && m.t <= t || m.t <= t && t - m.t < 6) if (merke(m.k)) { if (m.loesung) { $('block').classList.add('neu'); setTimeout(() => $('block').classList.remove('neu'), 1600); } } if (t > weit[d]) { weit[d] = t; schmutzig = 1; } vor = { d, t };
  }
  function bild(T, dt) {
    if (typeof Ton !== 'undefined' && Ton.bild) Ton.bild(T, dt); bremse(); ausweichen(dt); himmel(dt); sprechen(dt); redepunkte(dt);
    if (!los && !still()) { return; } erleben(); if (auftaktTag !== Uhr.tag) { auftakt(); listeZeit = 0; leisteNeu = 1; karteNeu = 1; zeitNeu = 1; if (karteId) portraet(karteId, $('bildnis')); }
    const u = Buch.uhrzeit(Uhr.t); if (u !== uhrAlt) { uhrAlt = u; $('uhr').textContent = u; $('lineal').setAttribute('aria-valuenow', Math.round(Buch.uhr(Uhr.t))); $('lineal').setAttribute('aria-valuetext', u + ' Uhr'); }
    if (zeigerX !== null && Math.abs(Uhr.t / D * (leisteBreite - 3) + 1 - zeigerX) > 1.5 && !karteNeu && !zeitNeu && takt >= dt) zeichneLineal();
    if ((takt -= dt) < 0 || karteNeu || zeitNeu || zieht || schwebt !== null) {
      takt = .2; karteNeu = 0; zeichneLineal(); karte(); if (offen === 'notiz') fuelleNotiz(); if (offen === 'liste' && performance.now() - listeZeit > 2500) { listeZeit = performance.now(); fuelleListe(); }
      const p = $('pause'); if (p.dataset.p !== String(Uhr.pause)) { p.dataset.p = Uhr.pause; p.innerHTML = icon(Uhr.pause ? 'spiel' : 'pause'); p.setAttribute('aria-label', Uhr.pause ? 'Weiter' : 'Pause'); } const tx = (bremst ? 1 : wunsch) + '×'; if ($('tempo').textContent !== tx) { $('tempo').textContent = tx; $('tempo').setAttribute('aria-label', 'Tempo ' + tx + ', ändern'); }
      if (zeitNeu) { [...$('tage').children].forEach((b, i) => { b.setAttribute('aria-pressed', i === Uhr.tag); if (!i) $('tage').style.setProperty('--d', Uhr.tag); const h = erlebt.has('l' + i); if (h !== !!b.querySelector('i')) h ? b.append(E('i')) : b.querySelector('i').remove(); }); zeitNeu = 0; }
    }
    if (schmutzig && performance.now() - adrZeit > 1500) { schmutzig = 0; zeitNeu = 1; lager('erlebt', [...erlebt]); lager('weit', weit); } adresse(); ui.classList.toggle('ruhig', los && !offen && performance.now() - eingabe > 6000);
  }

  /* ---------- Laden: für jeden fertigen Teil des Waldes wächst ein Jahresring ---------- */
  let ringZiel = 2, ringIst = 0;
  function ringe() {
    const c = $('ringe'); if (!c) return; const n = 72, g = c.getContext('2d'), im = g.createImageData(n, n); ringIst += (ringZiel - ringIst) * .25; const R = Math.min(33, 4 + ringIst * 1.15); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = x - 34.5, dy = (y - 37) * 1.06, a = Math.atan2(dy, dx), r = Math.hypot(dx, dy) * (1 + .05 * Math.sin(a * 3 + 1) + .03 * Math.sin(a * 7)), s = r / 2.6 + .25 * Math.sin(a * 2 + r * .3); if (r > R) continue; const riss = Math.abs(((a + 2.2) % 6.283)) < .035 * (r / 12) && r > 5, k = r > R - 1 ? [23, 17, 15] : r > R - 3.4 ? [104, 68, 40] : riss ? [120, 74, 38] : s % 1 < .3 ? [176, 118, 62] : r < 6 ? [198, 138, 78] : [224, 176, 112]; const i = (y * n + x) * 4; im.data.set([...k, 255], i); } g.putImageData(im, 0, 0);
  }
  function vorher() { geruest(); ringe(); }
  function laedt(n, i) { ringZiel = 2 + i * (i < 8 ? 2.4 : 1) + (i < 8 ? 0 : 11); ringe(); }

  /* ---------- Start ---------- */
  let startKnopf = null; function beginne() { if (los) return; los = true; eingabe = performance.now(); if (!still()) Uhr.pause = false; auftaktTag = -1; const s = $('start'); if (s) { s.classList.add('weg'); setTimeout(() => s.remove(), 900); } for (const e of ui.querySelectorAll('.eck,#leiste')) e.hidden = false; if (typeof Ton !== 'undefined' && Ton.start && !still()) { Ton.stelle && Ton.stelle(wahl); if (wahl.musik || wahl.geraeusch) Ton.start(); } }
  function start() {
    const a = liesAdresse(); Uhr.setze(a ? a.tag : 0, a ? a.t : sek('5:55')); zeiger(); tasten(); if (lager('klein') !== false && klein() || lager('klein')) $('karte').classList.add('klein'); klappZeichen(); Bild.beiBild(bild); Bild.beiTakt(takt60);
    if (klein()) Kamera.zoom = Math.max(lupenMin(), Math.ceil(.62 * (devicePixelRatio || 1)));
    for (const t of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'input']) addEventListener(t, () => { eingabe = performance.now(); }, { passive: true, capture: true }); addEventListener('resize', () => { leisteNeu = 1; zeitNeu = 1; klappZeichen(); karteSicht(); for (const b of blasen) { messe(b); b.wahl = null; } });
    addEventListener('hashchange', () => { const n = liesAdresse(); if (n) { springe(n.tag, n.t); if (n.wer) folge(n.wer); } }); if (document.fonts && document.fonts.load) document.fonts.load('20px Jersey').catch(() => { });
    if (still()) { beginne(); return; }
    Uhr.pause = true; for (const e of ui.querySelectorAll('.eck,#leiste')) e.hidden = true; const knopf = E('button', { type: 'button', textContent: `${Buch.TAGE[Uhr.tag]}, ${Buch.uhrzeit(Uhr.t + .01)} Uhr`, an: () => { beginne(); if (a && a.wer) folge(a.wer); } });
    ui.append(E('div', { id: 'start' }, E('h1', { textContent: 'Was die Eiche weiß' }), E('p', { textContent: 'Eine Lichtung, eine Woche, sieben kleine Rätsel. Tippe jemanden an und geh mit, dann hörst du, was er sagt und denkt.' }), knopf, E('button', { type: 'button', id: 'tipp', an: () => { beginne(); zumTipp(TIPPS[0]); } }, E('b', { textContent: 'Tipp' }), 'Folge Ida zur Mittagszeit. Sie sieht mehr als du.'))); startKnopf = knopf;
  }
  return { vorher, laedt, start, portraet, gesichter, get blasen() { return blasen; }, TIPPS, schwung: null, folge, springe, zoom, tempo, wahl, erlebt, get los() { return los; }, klappe, FAEDEN };
})();
