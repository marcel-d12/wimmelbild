// Abschnitt 5 „Entdecken“ (nur im neuen Lindmoor, wenn die Szene `entdecken` mitbringt, siehe
// src/welt-lindmoor/index.js): Beziehungsnetz, Fundstücke und Spurs Archiv.
//
// Was der Zuschauer tut: zuschauen. Eine Fadenszene gilt als gesehen, wenn sie läuft, während man eine ihrer
// Figuren verfolgt oder eine ihrer Figuren im Bild ist (ein paar Sekunden Spielzeit lang). Wer eine Figur
// verfolgt und eine mit ihr verbundene Figur eine Weile in der Nähe sieht, hat die beiden „zusammen gesehen“.
// Fundstücke findet man durch Anklicken an den richtigen Tagen. Das alles prüft tick() viermal pro Sekunde,
// nicht in jedem Bild. Fenster werden nur gebaut, wenn man sie öffnet oder wenn sich etwas ändert.
//
// Gespeichert wird im vorhandenen Speicher (main.js: speicher, localStorage). Ist der gesperrt (z. B. im
// Artefakt), bleibt alles für diese Sitzung im Speicher der Seite.
//
// main.js ruft: starteEntdecken(h) einmal, dann tick(now) je Bild, klick(p) beim Anklicken, figurFenster(box, f)
// nach dem Bau des Figurenfensters und itemHTML(it) für das Info-Fenster eines Dings.

import { figurSprite } from './catalog/figuren.js';
import { toScreen } from './engine/iso.js';

const SCHLUESSEL = 'entdecken';
const SZENE_SEK = 8;      // so viele Sekunden Spielzeit muss man eine Szene sehen (oder 40 % ihrer Dauer)
const NAH_SEK = 6;        // so lange müssen zwei Verbundene zusammen im Bild sein
const NAH_ABSTAND = 4.5;  // Kacheln

export function starteEntdecken(h) {
  const E = h.WELT.entdecken;
  if (!E) return null;
  const { welt, S, R, speicher, esc, $ } = h;
  const L = welt.loop;

  // ---------------- Daten vorbereiten ----------------
  const SZ = new Map(E.szenen.map(s => [s.id, { ...s, spur: E.spur.szenen[s.id] || '', ort: E.spur.ort[s.id] || '' }]));
  const FU = new Map(E.fundstuecke.map(f => [f.id, f]));
  const FU_ITEM = new Map(E.fundstuecke.map(f => [f.neu ? 'fund-' + f.id : f.item, f]));
  const LINKS = E.beziehungen.map(l => {
    // Szenen, in denen beide mitspielen, zählen von selbst als Quelle
    const auto = E.szenen.filter(s => s.wer.includes(l.a) && s.wer.includes(l.b)).map(s => s.id);
    const quellen = [...new Set([...(l.quellen || []), ...(l.geheim?.durch || []), ...auto])].filter(q => SZ.has(q) || FU.has(q));
    return { ...l, alle: quellen, mitNah: !l.verborgen || !!l.nah };
  });
  const PRO_FIG = new Map();
  for (const l of LINKS) for (const id of [l.a, l.b]) { if (!PRO_FIG.has(id)) PRO_FIG.set(id, []); PRO_FIG.get(id).push(l); }
  const ARTEN = Object.keys(E.art);

  // ---------------- Stand (gespeichert) ----------------
  const leer = () => ({ v: 1, szenen: {}, funde: {}, nah: {}, reihe: [], gelesen: 0 });
  let st = (() => {
    const s = speicher.get(SCHLUESSEL, null);
    if (!s || typeof s !== 'object' || s.v !== 1) return leer();
    return { ...leer(), ...s, szenen: { ...s.szenen }, funde: { ...s.funde }, nah: { ...s.nah }, reihe: Array.isArray(s.reihe) ? s.reihe : [] };
  })();
  let alles = !!speicher.get(SCHLUESSEL + '.alles', false);
  const sichern = () => speicher.set(SCHLUESSEL, st);

  const gesehen = (q) => alles || st.szenen[q] != null || st.funde[q] != null;
  const nahGesehen = (l) => st.nah[l.id] != null;
  const enthuellt = (l) => alles || (!!l.geheim && l.geheim.durch.some(gesehen)) || (l.verborgen && l.nah && nahGesehen(l));
  const bekannt = (l) => !l.verborgen || enthuellt(l);
  function stufe(l) {
    if (alles) return 4;
    if (!bekannt(l)) return 0;
    const gesamt = l.alle.length + (l.mitNah ? 1 : 0);
    const treffer = l.alle.filter(gesehen).length + (l.mitNah && nahGesehen(l) ? 1 : 0);
    let s = treffer === 0 ? 1 : 1 + Math.max(1, Math.round(3 * treffer / gesamt));
    // durchschaut erst, wenn das Geheimnis offen ist und man mindestens eine Szene oder ein Fundstück dazu kennt
    if ((l.geheim && !enthuellt(l)) || !l.alle.some(gesehen)) s = Math.min(s, 3);
    return Math.min(4, s);
  }
  const zaehle = () => ({
    links: LINKS.filter(l => stufe(l) >= 2).length, alleLinks: LINKS.length,
    geheim: LINKS.filter(l => l.geheim && enthuellt(l)).length, alleGeheim: LINKS.filter(l => l.geheim).length,
    szenen: [...SZ.keys()].filter(gesehen).length, alleSzenen: SZ.size,
    funde: [...FU.keys()].filter(gesehen).length, alleFunde: FU.size,
  });

  // ---------------- Hilfen ----------------
  const tagIndex = h.tagIndex;
  const fig = (id) => welt.comp.figuren.get(id)?.fig || h.WELT.figuren.find(f => f.id === id) || null;
  const name = (id) => fig(id)?.name || id;
  // Kurzname fürs Netz und die Meldungen: „Dr. Selma Haug“ heißt Selma, „Frau Adomeit“ bleibt Frau Adomeit
  const vorname = (id) => { const w = name(id).split(' '); return w[0] === 'Dr.' ? w[1] : /^(Frau|Herr)$/.test(w[0]) ? w.slice(0, 2).join(' ') : w[0]; };
  const uhr = (t) => { const u = R.tageslicht(t).uhr % 24, hh = Math.floor(u), mm = Math.floor((u - hh) * 60); return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`; };
  const tagText = (k) => k == null ? 'Jeden Tag' : `${E.tage[k]}, ${E.datum(k)}`;
  const hinweisQuelle = (q) => SZ.has(q) ? `${SZ.get(q).k == null ? 'Jeden Tag' : E.tage[SZ.get(q).k]}, ${SZ.get(q).ort}` : FU.has(q) ? FU.get(q).hinweis : '';

  // Kleine Bildnisse aus der Figur (Kopf und Schultern), einmal gemalt und als Bild gemerkt
  const bilder = new Map();
  function bildnis(id, dunkel = false) {
    const key = id + (dunkel ? '|d' : '');
    if (bilder.has(key)) return bilder.get(key);
    let url = '';
    try {
      const f = fig(id);
      const sp = f && figurSprite(f, 'stehen', 0, 'SO');
      if (sp) {
        let x0 = sp.w, y0 = sp.h, x1 = -1, y1 = -1;
        for (let y = 0; y < sp.h; y++) for (let x = 0; x < sp.w; x++) if (sp.mask[y * sp.w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        if (x1 >= 0) {
          const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
          const hoch = (f.art || 'mensch') === 'mensch' ? Math.min(bh, Math.max(14, Math.round(bh * .5))) : bh;
          const seite = Math.max(bw, hoch) + 2, k = 4;
          const c = document.createElement('canvas'); c.width = c.height = seite * k;
          const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
          g.drawImage(sp.img, x0, y0, bw, hoch, Math.floor((seite - bw) / 2) * k, (seite - hoch) * k, bw * k, hoch * k);
          if (dunkel) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#2a2340'; g.fillRect(0, 0, c.width, c.height); }
          url = c.toDataURL();
        }
      }
    } catch { url = ''; }
    bilder.set(key, url);
    return url;
  }
  const bildTag = (id, dunkel, gross) => `<img class="ent-bild${gross ? ' gross' : ''}" alt="" src="${bildnis(id, dunkel)}">`;
  const meter = (s) => `<span class="ent-meter" title="${esc(E.stufen[s])}" aria-label="Stufe ${s} von 4: ${esc(E.stufen[s])}">${[1, 2, 3, 4].map(i => `<i class="${i <= s ? 'an' : ''}"></i>`).join('')}</span>`;
  const artChip = (l) => `<span class="ent-art" style="--f:${E.art[l.art].farbe}">${esc(E.art[l.art].name)}</span>`;

  // ---------------- Zum Geschehen springen ----------------
  function zeigeFigur(id) {
    const c = welt.comp.figuren.get(id);
    if (!c) return;
    S.auswahl = { kind: 'fig', ref: c }; S.folge = id;
    h.zeigeInfo();
  }
  function springeSzene(id) {
    const sz = SZ.get(id);
    if (!sz) return;
    const woche = Math.floor(Math.max(0, welt.durchlauf) / 7);
    const k = sz.k ?? tagIndex();
    h.setzeZeit((woche * 7 + k) * L + Math.max(0, sz.t - 4));
    const wer = sz.wer.find(w => (fig(w)?.art || 'mensch') === 'mensch' && welt.comp.figuren.has(w)) || sz.wer.find(w => welt.comp.figuren.has(w));
    h.setzePlay(true);
    reiter = 'steckbrief';
    if (h.schmal()) schliesseArchiv();
    if (wer) zeigeFigur(wer);
  }
  function zeigeFund(id) {
    const f = FU.get(id);
    const it = f && welt.byId.get(f.neu ? 'fund-' + f.id : f.item);
    if (!it) return;
    if (!f.tage.includes(tagIndex())) {
      const woche = Math.floor(Math.max(0, welt.durchlauf) / 7);
      h.setzeZeit((woche * 7 + f.tage[0]) * L + S.t);
    }
    S.folge = null;
    S.auswahl = { kind: 'item', ref: it };
    [R.cam.x, R.cam.y] = toScreen(it.pos[0] + it.a / 2, it.pos[1] + it.b / 2);
    if (h.schmal()) schliesseArchiv();
    h.zeigeInfo();
  }

  // ---------------- Entdecken: Szenen, Nähe, Funde ----------------
  let heuteComp = null, heute = [];
  const zuschau = new Map(), nahZeit = new Map();
  let letzt = 0, letztT = 0, letztD = -1;
  function szenenHeute() {
    if (welt.comp === heuteComp) return heute;
    heuteComp = welt.comp;
    const m = new Map();
    for (const f of welt.comp.fenster || []) {
      if (!SZ.has(f.id)) continue;
      const e = m.get(f.id) || { id: f.id, von: f.von, bis: f.bis, wer: [] };
      e.von = Math.min(e.von, f.von); e.bis = Math.max(e.bis, f.bis); e.wer.push(f.figur);
      m.set(f.id, e);
    }
    heute = [...m.values()];
    return heute;
  }
  function imBild(id) {
    const c = welt.comp.figuren.get(id);
    if (!c) return null;
    const s = h.jetzt(c);
    if (s.versteckt) return null;
    const [sx, sy] = toScreen(s.x, s.y, 0);
    const z = R.cam.zoom;
    if (Math.abs(sx - R.cam.x) > R.cssW / (2 * z) || Math.abs(sy - R.cam.y) > R.cssH / (2 * z)) return null;
    return s;
  }
  function tick(now) {
    if (now - letzt < 250) return;
    letzt = now;
    const t = S.t, d = welt.durchlauf;
    const dT = d === letztD ? t - letztT : 0;
    letztT = t; letztD = d;
    // nur echtes Zuschauen zählt: Zeit läuft, kein Sprung auf der Zeitleiste
    if (!S.play || dT <= 0 || dT > .6 * S.tempo + .5) return;
    const neu = [];
    for (const sz of szenenHeute()) {
      if (st.szenen[sz.id] != null || t < sz.von || t > sz.bis) continue;
      if (!(sz.wer.includes(S.folge) || sz.wer.some(imBild))) continue;
      const w = (zuschau.get(sz.id) || 0) + dT;
      zuschau.set(sz.id, w);
      if (w >= Math.min(SZENE_SEK, .4 * (sz.bis - sz.von))) neu.push(['szene', sz.id]);
    }
    if (S.folge && PRO_FIG.has(S.folge)) {
      const a = imBild(S.folge);
      if (a) for (const l of PRO_FIG.get(S.folge)) {
        if (nahGesehen(l) || !l.mitNah) continue;
        const b = imBild(l.a === S.folge ? l.b : l.a);
        if (!b || Math.hypot(a.x - b.x, a.y - b.y) > NAH_ABSTAND) continue;
        const w = (nahZeit.get(l.id) || 0) + dT;
        nahZeit.set(l.id, w);
        if (w >= NAH_SEK) neu.push(['nah', l.id]);
      }
    }
    if (neu.length) merke(neu);
  }
  // Ein Fundstück, das heute hier liegt?
  function fundFuer(it) {
    const f = it && FU_ITEM.get(it.id);
    return f && f.tage.includes(tagIndex()) ? f : null;
  }
  function klick(p) {
    if (p?.kind !== 'item') return;
    const f = fundFuer(p.ref);
    if (f && st.funde[f.id] == null) merke([['fund', f.id]]);
  }

  // Neue Entdeckungen eintragen, Toast zeigen, offene Fenster auffrischen
  function merke(liste) {
    const vorher = new Map(LINKS.map(l => [l.id, [bekannt(l), enthuellt(l), stufe(l)]]));
    const k = tagIndex();
    const meldungen = [];
    for (const [art, id] of liste) {
      if (art === 'szene' && st.szenen[id] == null) { st.szenen[id] = k; st.reihe.push({ art, id, k }); meldungen.push(`Neu im Archiv: „${SZ.get(id).titel}“`); }
      else if (art === 'fund' && st.funde[id] == null) { st.funde[id] = k; st.reihe.push({ art, id, k }); meldungen.push(`Fundstück: ${FU.get(id).name}`); }
      else if (art === 'nah' && st.nah[id] == null) {
        st.nah[id] = k; st.reihe.push({ art, id, k });
        const l = LINKS.find(x => x.id === id);
        meldungen.push(`Zusammen gesehen: ${vorname(l.a)} und ${vorname(l.b)}`);
      }
    }
    for (const l of LINKS) {
      const [b0, e0] = vorher.get(l.id);
      if (!b0 && bekannt(l)) meldungen.push(`Neue Verbindung: ${vorname(l.a)} und ${vorname(l.b)}`);
      else if (l.geheim && !e0 && enthuellt(l)) meldungen.push(`Geheimnis gelüftet: ${vorname(l.a)} und ${vorname(l.b)}`);
    }
    sichern();
    for (const m of meldungen.slice(0, 4)) toast(m);
    auffrischen();
  }

  // ---------------- Toast ----------------
  const toastEl = document.createElement('button');
  toastEl.type = 'button'; toastEl.className = 'ent-toast'; toastEl.hidden = true;
  toastEl.setAttribute('aria-live', 'polite');
  toastEl.title = 'Spurs Archiv öffnen';
  document.body.append(toastEl);
  toastEl.onclick = () => { toastEl.hidden = true; oeffneArchiv(); };
  const schlange = [];
  let toastAus = 0;
  function toast(text) {
    schlange.push(text);
    if (schlange.length === 1) zeigeToast();
  }
  function zeigeToast() {
    if (!schlange.length) { toastEl.hidden = true; return; }
    toastEl.innerHTML = `<span class="ent-spur-name">${esc(E.spur.name)}</span> ${esc(schlange[0])}`;
    toastEl.hidden = false;
    toastEl.classList.remove('rein'); void toastEl.offsetWidth; toastEl.classList.add('rein');
    clearTimeout(toastAus);
    toastAus = setTimeout(() => { schlange.shift(); zeigeToast(); }, 3200);
  }

  // ---------------- Reiter „Beziehungen“ im Figurenfenster ----------------
  let reiter = 'steckbrief';
  let fensterBox = null, fensterFig = null;
  function geheimnisHTML(f) {
    const text = f.profil?.geheimnis || E.geheimnisText?.[f.id];
    const quellen = E.geheimnisDurch?.[f.id];
    if (!text || !quellen) return '';
    const offen = quellen.some(gesehen);
    return `<h3>Geheimnis</h3>${offen
      ? `<p class="ent-geheim-text">${esc(text)}</p>`
      : `<p class="ent-raetsel"><b>???</b> <span>Spur vermutet: ${esc(hinweisQuelle(quellen[0]))}.</span></p>`}`;
  }
  function zeileHTML(l, von, kompakt) {
    const anderer = l.a === von ? l.b : l.a, als = l.a === von ? l.als[1] : l.als[0];
    const s = stufe(l);
    if (!s) {
      return `<li class="ent-zeile ungesehen"><span class="ent-knopf stumm">${bildTag(anderer, true)}</span>
        <div><b>???</b> ${meter(0)}<p class="ent-raetsel">Spur vermutet hier eine Verbindung. ${esc(l.geheim?.hinweis ? 'Schau ' + l.geheim.hinweis + '.' : '')}</p></div></li>`;
    }
    const offen = l.geheim && enthuellt(l);
    return `<li class="ent-zeile${offen ? ' geheim' : ''}"><button type="button" class="ent-knopf" data-fig="${esc(anderer)}" title="Zu ${esc(name(anderer))} springen und verfolgen">${bildTag(anderer)}</button>
      <div><b>${esc(name(anderer))}</b> <span class="ent-als">${esc(als)}</span> ${artChip(l)}
        <div class="ent-stufe">${meter(s)} <small>${esc(E.stufen[s])}</small></div>
        ${kompakt ? '' : `<p>${esc(l.text)}</p>`}
        ${l.geheim ? (offen ? `<p class="ent-geheim-text"><b>Geheimnis:</b> ${esc(l.geheim.text)}</p>` : `<p class="ent-raetsel"><b>???</b> <span>Da ist noch mehr. Spur vermutet: ${esc(l.geheim.hinweis)}.</span></p>`) : ''}
      </div></li>`;
  }
  function sortiert(f) {
    return [...(PRO_FIG.get(f) || [])].sort((x, y) => (stufe(y) > 0) - (stufe(x) > 0) || stufe(y) - stufe(x));
  }
  function beziehungenHTML(f, kompakt = false) {
    const links = sortiert(f.id);
    const n = links.filter(l => stufe(l) > 0).length;
    return `<p class="ent-kopfzeile">${n} von ${links.length} Verbindungen bekannt</p>
      <ul class="ent-liste">${links.map(l => zeileHTML(l, f.id, kompakt)).join('')}</ul>${kompakt ? '' : geheimnisHTML(f)}`;
  }
  function verknuepfe(el) {
    el.querySelectorAll('[data-fig]').forEach(b => b.onclick = () => { reiter = 'beziehungen'; schliesseNetz(); zeigeFigur(b.dataset.fig); });
  }
  function figurFenster(box, f) {
    fensterBox = null; fensterFig = null;
    if (!PRO_FIG.has(f.id)) return;
    const ak = box.querySelector('.aktionen');
    if (!ak) return;
    const teil1 = document.createElement('div'); teil1.className = 'ent-teil';
    while (ak.nextSibling) teil1.append(ak.nextSibling);
    const teil2 = document.createElement('div'); teil2.className = 'ent-teil ent-bez';
    const leiste = document.createElement('div'); leiste.className = 'ent-reiter'; leiste.setAttribute('role', 'tablist');
    leiste.innerHTML = `<button type="button" role="tab" data-r="steckbrief">Steckbrief</button><button type="button" role="tab" data-r="beziehungen">Beziehungen <span class="ent-zahl"></span></button>`;
    ak.after(leiste, teil1, teil2);
    fensterBox = box; fensterFig = f;
    const zeige = () => {
      leiste.querySelectorAll('[data-r]').forEach(b => { const an = b.dataset.r === reiter; b.classList.toggle('an', an); b.setAttribute('aria-selected', String(an)); });
      teil1.hidden = reiter !== 'steckbrief'; teil2.hidden = reiter !== 'beziehungen';
    };
    leiste.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { reiter = b.dataset.r; zeige(); if (reiter === 'beziehungen') fuelleFenster(); });
    fuelleFenster();
    zeige();
  }
  function fuelleFenster() {
    if (!fensterBox || !fensterFig || fensterBox.dataset.id !== fensterFig.id || !fensterBox.isConnected) return;
    const teil2 = fensterBox.querySelector('.ent-bez'), zahl = fensterBox.querySelector('.ent-zahl');
    if (!teil2) return;
    const links = PRO_FIG.get(fensterFig.id) || [];
    if (zahl) zahl.textContent = `${links.filter(l => stufe(l) > 0).length}/${links.length}`;
    teil2.innerHTML = beziehungenHTML(fensterFig);
    verknuepfe(teil2);
  }

  // ---------------- Fundstücke im Info-Fenster eines Dings ----------------
  function zeileDok(z) {
    if (typeof z === 'string') return `<p>${esc(z)}</p>`;
    return `<p class="dz-${esc(z.art || '')}">${esc(z.t)}</p>`;
  }
  function dokHTML(f) {
    const d = f.dok;
    const tab = d.tabelle ? `<table><thead><tr>${d.tabelle[0].map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${d.tabelle.slice(1).map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '';
    return `<div class="dok dok-${esc(d.stil)}"><div class="dok-kopf">${esc(d.kopf)}</div>${d.unter ? `<div class="dok-unter">${esc(d.unter)}</div>` : ''}${tab}${(d.zeilen || []).map(zeileDok).join('')}${d.fuss ? `<div class="dok-fuss">${esc(d.fuss)}</div>` : ''}</div>`;
  }
  function itemHTML(it) {
    const f = fundFuer(it);
    if (!f) return '';
    const da = st.funde[f.id] != null;
    const verr = LINKS.filter(l => l.alle.includes(f.id) && bekannt(l));
    return `<h3>Fundstück: ${esc(f.name)}</h3>${dokHTML(f)}
      <div class="ent-spurbox"><span class="ent-spur-name">${esc(E.spur.name)}</span> ${esc(da ? f.spur : 'Anklicken, um es ins Archiv zu legen.')}</div>
      ${da && verr.length ? `<p class="typ">Gehört zu: ${verr.map(l => `${esc(vorname(l.a))} und ${esc(vorname(l.b))}`).join(' · ')}</p>` : ''}`;
  }

  // ---------------- Knöpfe ----------------
  const knoepfe = document.querySelector('.knoepfe');
  const vor = $('btn-ui') || null;
  const btnNetz = document.createElement('button');
  btnNetz.id = 'btn-netz'; btnNetz.textContent = 'Netz'; btnNetz.title = 'Das Beziehungsnetz von Lindmoor';
  const btnArchiv = document.createElement('button');
  btnArchiv.id = 'btn-archiv'; btnArchiv.title = 'Spurs Archiv: gesehene Szenen und Fundstücke';
  btnArchiv.innerHTML = 'Archiv <span class="ent-neu" hidden></span>';
  knoepfe.insertBefore(btnNetz, vor); knoepfe.insertBefore(btnArchiv, vor);
  document.body.classList.add('mit-entdecken');
  h.knoepfeHoehe?.();
  const neuAnzeige = () => {
    const n = st.reihe.length - (st.gelesen || 0), b = btnArchiv.querySelector('.ent-neu');
    b.hidden = n <= 0 || !archiv.hidden; b.textContent = n > 99 ? '99+' : String(n);
  };

  // ---------------- Netz ----------------
  const netz = document.createElement('div');
  netz.id = 'ent-netz'; netz.className = 'modal ent-modal'; netz.hidden = true;
  netz.innerHTML = `<div class="modal-fenster ent-netz-fenster" role="dialog" aria-labelledby="ent-netz-titel">
    <button class="zu" aria-label="Schließen">×</button>
    <h2 id="ent-netz-titel">Das Netz von Lindmoor</h2>
    <p class="hinweis">Wer hängt mit wem zusammen? Linien erscheinen, sobald du etwas gesehen oder gefunden hast. Was noch fehlt, verrät dir Spur im Archiv und im Figurenfenster.</p>
    <div class="ent-stand"><span id="ent-netz-stand"></span><span class="ent-balken"><i id="ent-netz-balken"></i></span></div>
    <div class="ent-filter" id="ent-filter" role="group" aria-label="Filter"></div>
    <div class="ent-flaeche" id="ent-flaeche"></div>
    <div class="ent-netz-info" id="ent-netz-info"></div>
  </div>`;
  document.body.append(netz);
  let filter = 'alle', gewaehlt = null;
  netz.querySelector('.zu').onclick = () => schliesseNetz();
  netz.addEventListener('click', (e) => { if (e.target === netz) schliesseNetz(); });
  function schliesseNetz() { netz.hidden = true; btnNetz.classList.remove('an'); }
  function oeffneNetz() { netz.hidden = false; btnNetz.classList.add('an'); baueNetz(); }
  btnNetz.onclick = () => netz.hidden ? oeffneNetz() : schliesseNetz();
  function passt(l) {
    if (filter === 'alle') return true;
    if (filter === 'geheim') return !!l.geheim && enthuellt(l);
    return l.art === filter;
  }
  function baueNetz() {
    if (netz.hidden) return;
    const z = zaehle();
    $('ent-netz-stand').textContent = `${z.links} von ${z.alleLinks} Verbindungen entdeckt · ${z.geheim} von ${z.alleGeheim} Geheimnissen gelüftet`;
    $('ent-netz-balken').style.width = (z.links / z.alleLinks * 100) + '%';
    const f = $('ent-filter');
    f.innerHTML = [['alle', 'Alle', ''], ...ARTEN.map(a => [a, E.art[a].name, E.art[a].farbe]), ['geheim', 'Geheimnis', '#8a6bff']]
      .map(([id, n, c]) => `<button type="button" data-filter="${id}" class="${filter === id ? 'an' : ''}" aria-pressed="${filter === id}"${c ? ` style="--f:${c}"` : ''}>${esc(n)}</button>`).join('');
    f.querySelectorAll('[data-filter]').forEach(b => b.onclick = () => { filter = b.dataset.filter; baueNetz(); });
    const knoten = Object.keys(E.lage).filter(id => PRO_FIG.has(id) && fig(id));
    const sicht = LINKS.filter(l => stufe(l) > 0 && E.lage[l.a] && E.lage[l.b]);
    const W = 1000, H = 620, P = (id) => [E.lage[id][0] * W / 100, E.lage[id][1] * H / 100];
    const linien = sicht.map(l => {
      const [x1, y1] = P(l.a), [x2, y2] = P(l.b), s = stufe(l), an = passt(l);
      const aus = !an || (gewaehlt && l.a !== gewaehlt && l.b !== gewaehlt);
      const g = l.geheim && enthuellt(l);
      const farbe = E.art[l.art].farbe;
      return `<g class="ent-linie${aus ? ' aus' : ''}${s < 2 ? ' blass' : ''}">
        ${g ? `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#8a6bff" stroke-width="${s + 6}" stroke-opacity=".35" vector-effect="non-scaling-stroke"/>` : ''}
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${farbe}" stroke-width="${s < 2 ? 1.5 : s + .5}" ${s < 2 ? 'stroke-dasharray="5 5"' : ''} vector-effect="non-scaling-stroke"><title>${esc(name(l.a))}: ${esc(l.als[0])} · ${esc(name(l.b))}: ${esc(l.als[1])}</title></line></g>`;
    }).join('');
    const knoepfe = knoten.map(id => {
      const links = PRO_FIG.get(id), n = links.filter(l => stufe(l) >= 2).length;
      const aus = gewaehlt && gewaehlt !== id && !links.some(l => (l.a === gewaehlt || l.b === gewaehlt) && stufe(l) > 0);
      return `<button type="button" class="ent-knoten${gewaehlt === id ? ' an' : ''}${aus ? ' aus' : ''}" data-knoten="${esc(id)}" style="left:${E.lage[id][0]}%;top:${E.lage[id][1]}%" title="${esc(name(id))}: ${n} von ${links.length} Verbindungen entdeckt">${bildTag(id, false, true)}<span>${esc(vorname(id))}</span></button>`;
    }).join('');
    $('ent-flaeche').innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${linien}</svg>${knoepfe}`;
    $('ent-flaeche').querySelectorAll('[data-knoten]').forEach(b => b.onclick = () => { gewaehlt = gewaehlt === b.dataset.knoten ? null : b.dataset.knoten; baueNetz(); });
    const info = $('ent-netz-info');
    if (gewaehlt) {
      const f2 = fig(gewaehlt);
      info.innerHTML = `<div class="ent-info-kopf">${bildTag(gewaehlt, false, true)}<div><h3>${esc(f2.name)}</h3><div class="typ">${esc(f2.profil?.typ || '')}</div></div>
        <button type="button" class="aktion" data-zur="${esc(gewaehlt)}">Zur Figur</button></div>${beziehungenHTML(f2, true)}`;
      info.querySelector('[data-zur]').onclick = () => { reiter = 'beziehungen'; schliesseNetz(); zeigeFigur(gewaehlt); };
      verknuepfe(info);
    } else info.innerHTML = '<p class="hinweis">Tippe auf ein Gesicht, um seine Verbindungen zu sehen.</p>';
  }

  // ---------------- Archiv ----------------
  const archiv = document.createElement('aside');
  archiv.id = 'ent-archiv'; archiv.className = 'fenster ent-archiv'; archiv.hidden = true;
  archiv.setAttribute('aria-labelledby', 'ent-archiv-titel');
  archiv.innerHTML = `<button class="zu" aria-label="Archiv schließen">×</button>
    <div class="ent-archiv-kopf"><span class="ent-auge" aria-hidden="true"></span><div><h2 id="ent-archiv-titel">Archiv</h2><div class="typ">${esc(E.spur.name)} · ${esc(E.spur.unter)}</div></div></div>
    <div class="ent-spurbox gross"><span class="ent-spur-name">${esc(E.spur.name)}</span> ${esc(E.spur.gruss)}</div>
    <div id="ent-archiv-inhalt"></div>`;
  document.body.append(archiv);
  archiv.querySelector('.zu').onclick = () => schliesseArchiv();
  function schliesseArchiv() { archiv.hidden = true; btnArchiv.classList.remove('an'); neuAnzeige(); }
  function oeffneArchiv() {
    if (h.schmal()) { $('info').hidden = true; S.auswahl = null; $('suchen').hidden = true; }
    archiv.hidden = false; btnArchiv.classList.add('an');
    st.gelesen = st.reihe.length; sichern();
    baueArchiv(); neuAnzeige();
  }
  btnArchiv.onclick = () => archiv.hidden ? oeffneArchiv() : schliesseArchiv();
  function baueArchiv() {
    if (archiv.hidden) return;
    const z = zaehle(), heuteK = tagIndex();
    const offen = new Set([...archiv.querySelectorAll('details[open]')].map(d => d.dataset.k));
    const ersteMal = !archiv.dataset.gebaut;
    const tage = [...E.tage.map((_, k) => k), null];
    const tagBlock = (k) => {
      const szenen = [...SZ.values()].filter(s => s.k === k).sort((a, b) => a.t - b.t);
      const nah = st.reihe.filter(r => r.art === 'nah' && r.k === k);
      if (!szenen.length && !nah.length) return '';
      const n = szenen.filter(s => gesehen(s.id)).length;
      const auf = ersteMal ? k === heuteK : offen.has(String(k));
      return `<details data-k="${k}"${auf ? ' open' : ''}><summary><b>${esc(tagText(k))}</b> <span class="ent-mini">${n} von ${szenen.length} Szenen</span></summary><ol class="ent-eintraege">
        ${szenen.map(s => gesehen(s.id)
          ? `<li class="ent-eintrag"><span class="z">${uhr(s.t)}</span><div><b>${esc(s.titel)}</b><p class="ent-spur">${esc(s.spur)}</p></div><button type="button" class="ent-spring" data-spring="${esc(s.id)}" title="Zu dieser Szene springen und zuschauen">Ansehen</button></li>`
          : `<li class="ent-eintrag ungesehen"><span class="z">${uhr(s.t)}</span><div><b>???</b><p class="ent-raetsel">Spur vermutet etwas ${esc(s.ort)}.</p></div></li>`).join('')}
        ${nah.map(r => { const l = LINKS.find(x => x.id === r.id); return l ? `<li class="ent-eintrag nah"><span class="z">·</span><div><p class="ent-spur">${esc(E.spur.nah(vorname(l.a), vorname(l.b), `${l.als[0]} und ${l.als[1]}`))}</p></div></li>` : ''; }).join('')}
      </ol></details>`;
    };
    const funde = [...FU.values()];
    $('ent-archiv-inhalt').innerHTML = `
      <p class="ent-stand-zeile"><b>${z.szenen}</b> von ${z.alleSzenen} Szenen · <b>${z.funde}</b> von ${z.alleFunde} Fundstücken · <b>${z.links}</b> von ${z.alleLinks} Verbindungen</p>
      <div class="ent-balken"><i style="width:${((z.szenen + z.funde) / (z.alleSzenen + z.alleFunde) * 100).toFixed(1)}%"></i></div>
      <h3>Die Woche</h3>${tage.map(tagBlock).join('')}
      <h3>Fundstücke</h3><ul class="ent-funde">${funde.map(f => gesehen(f.id)
        ? `<li class="ent-fund"><b>${esc(f.name)}</b><p class="ent-spur">${esc(f.spur)}</p><button type="button" class="ent-spring" data-fund="${esc(f.id)}">Ansehen</button></li>`
        : `<li class="ent-fund ungesehen"><b>???</b><p class="ent-raetsel">${esc(f.hinweis)}.</p></li>`).join('')}</ul>`;
    archiv.dataset.gebaut = '1';
    archiv.querySelectorAll('[data-spring]').forEach(b => b.onclick = () => springeSzene(b.dataset.spring));
    archiv.querySelectorAll('[data-fund]').forEach(b => b.onclick = () => zeigeFund(b.dataset.fund));
  }

  // ---------------- Admin: alles zeigen, zurücksetzen ----------------
  const schalterZeile = document.querySelector('#admin .schalter');
  if (schalterZeile) {
    const a = document.createElement('button'); a.className = 'klein'; a.id = 'ent-alles';
    const r = document.createElement('button'); r.className = 'klein'; r.id = 'ent-reset'; r.textContent = 'Entdeckungen löschen';
    const setzeA = () => { a.classList.toggle('an', alles); a.setAttribute('aria-pressed', String(alles)); a.textContent = alles ? 'Entdecken: alles sichtbar' : 'Entdecken: alles zeigen'; };
    a.onclick = () => { alles = !alles; speicher.set(SCHLUESSEL + '.alles', alles); setzeA(); auffrischen(); };
    let warte = 0;
    r.onclick = () => {
      if (!r.classList.contains('warn')) {
        r.classList.add('warn'); r.textContent = 'Wirklich? Alles löschen';
        clearTimeout(warte); warte = setTimeout(() => { r.classList.remove('warn'); r.textContent = 'Entdeckungen löschen'; }, 4000);
        return;
      }
      clearTimeout(warte); r.classList.remove('warn'); r.textContent = 'Entdeckungen löschen';
      st = leer(); zuschau.clear(); nahZeit.clear(); sichern(); auffrischen(); toast('Archiv geleert. Die Woche beginnt für dich von vorn.');
    };
    setzeA();
    schalterZeile.append(a, r);
  }

  function auffrischen() {
    fuelleFenster();
    baueNetz();
    baueArchiv();
    neuAnzeige();
    // Gefundene Stücke blinken nicht mehr; ein offenes Info-Fenster eines Dings zeigt den neuen Stand
    if (S.auswahl?.kind === 'item' && !$('info').hidden) h.zeigeInfo();
  }

  // Gefundene Fundsachen liegen still da (Zustand 'ruhig' statt 'da')
  const zustandVorher = welt.zustand;
  welt.zustand = (inst, t) => {
    const z = zustandVorher(inst, t);
    return z === 'da' && inst.def.fund && st.funde[inst.id.slice(5)] != null ? 'ruhig' : z;
  };

  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!netz.hidden) schliesseNetz();
    else if (!archiv.hidden) schliesseArchiv();
  });
  // #neu,netz oder #neu,archiv öffnet das Fenster gleich (für Fotos und zum Teilen)
  const teile = location.hash.slice(1).split(',');
  if (teile.includes('netz')) requestAnimationFrame(oeffneNetz);
  if (teile.includes('archiv')) requestAnimationFrame(oeffneArchiv);
  neuAnzeige();

  const api = { tick, klick, figurFenster, itemHTML, oeffneNetz, oeffneArchiv, stand: () => ({ ...st, alles }), zaehle, springeSzene, stufe: (id) => stufe(LINKS.find(l => l.id === id)) };
  window.WIMMEL.entdecken = api;   // für Tests und die Konsole
  return api;
}
