// Der Renderer: malt Boden, Items, Figuren, Effekte, Licht und Sprechblasen.

import { TW, TH, hit, rect, px, line, ellipse } from './pixel.js';
import { toScreen, toGrid } from './iso.js';
import { itemSprite, silhouette } from './welt.js';
import { stateAt } from './drehbuch.js';
import { figurSprite, zeichneTraglast, ARTEN, RICHTUNG_VEKTOR, figMitKleid } from '../catalog/figuren.js';
import { baueNass } from './welt.js';
import * as WR from './wetter-render.js';
import { STOFF } from '../catalog/farben.js';

const SCHRIFT = '"Atkinson Hyperlegible", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
// Im Wind geneigte Pflanzen: Zeilen um ganze Pixel nach rechts verschoben, oben am weitesten (L Pixel),
// am Fußpunkt gar nicht. Ein Bild pro Sprite und Stufe, gemerkt.
const NASS_STUFEN = 16;
// Kopfoberkante über dem Fußpunkt (Pixel) je Körperbau, für den Regenschirm
const KOPF_OBEN = { kind: 27, klein: 32, normal: 36, kraeftig: 37, schmal: 37 };
const SCHER = new WeakMap();
function geschert(s, L) {
  let m = SCHER.get(s.img);
  if (!m) SCHER.set(s.img, m = new Map());
  let c = m.get(L);
  if (!c) {
    c = document.createElement('canvas'); c.width = s.img.width + L; c.height = s.img.height;
    // ay und Zeilen wie im ungeschnittenen Bild rechnen (cy = oben abgeschnittene Zeilen, siehe welt.js)
    const cy = s.cy || 0, cg = c.getContext('2d'), ay = Math.max(1, s.ay + cy);
    let y0 = 0, d0 = Math.max(0, Math.round(L * (ay - cy) / ay));
    // Zeilen mit gleicher Verschiebung als ein Streifen kopieren
    for (let y = 1; y <= s.img.height; y++) {
      const d = y < s.img.height ? Math.max(0, Math.round(L * (ay - y - cy) / ay)) : -1;
      if (d !== d0) { cg.drawImage(s.img, 0, y0, s.img.width, y - y0, d0, y0, s.img.width, y - y0); y0 = y; d0 = d; }
    }
    m.set(L, c);
  }
  return c;
}
// Weicher Schatten (Ellipse) eines Items mit wechselndem Zustand, vorgemalt je Größe und Zoom
const SCHATTEN_BILDER = new Map();
function schattenBild(rx, ry, z) {
  const k = rx + ',' + ry + ',' + z;
  let b = SCHATTEN_BILDER.get(k);
  if (!b) {
    const c = document.createElement('canvas');
    const mx = Math.ceil(rx * z) + 2, my = Math.ceil(ry * z) + 2;
    c.width = mx * 2; c.height = my * 2;
    const cg = c.getContext('2d');
    cg.fillStyle = 'rgba(8,10,34,0.2)';
    cg.beginPath(); cg.ellipse(mx, my, rx * z, ry * z, 0, 0, Math.PI * 2); cg.fill();
    SCHATTEN_BILDER.set(k, b = { c, mx, my });
  }
  return b;
}
const LIEGT = new Set(['liegen', 'doomscrollen', 'bettschlaf', 'haengen']);
const SCHATTEN = { lastrobo: 13, reh: 7, fuchs: 6, hase: 3, hoernchen: 3, wildschwein: 8, roboter: 10, biber: 5, reiher: 4, eule: 4, drohne: 5, mensch: 7, krume: 9, huhn: 3, katze: 4, storch: 5 };

const FPS_ITEM = 6;
// Licht-Ebene: so groß wie das Weltbild (ein Pixel je Weltpixel). Seit das Bild in Weltpixeln gemalt wird,
// ist sie ohnehin klein; die Lichtkegel bekommen so die Pixelstufen der Welt.
const LICHT_SKALA = 1;

// Wie gemalt wird: Die Welt ist Pixelkunst in ganzen Weltpixeln. Das Bild (canvas#welt) hat deshalb genau
// einen Pixel je Weltpixel (bei 1600×900 und Zoom 3 etwa 534×301 statt 1600×900 Pixel), der Browser vergrößert
// es per CSS (image-rendering: pixelated) um ganze Gerätepixel je Weltpixel. Das spart beim Malen den Faktor
// z² (9 bis 20 und mehr) an Pixeln. Damit die Kamera trotzdem fein (in Gerätepixeln) gleitet, liegt der Ursprung
// des Weltbilds auf ganzen Weltpixeln und das Canvas-Element wird um den Rest (0 bis z−1 Gerätepixel) per CSS
// verschoben. Schrift und dünne Linien (Sprechblasen, Namen, Wege, Kachel unter der Maus) kommen auf eine
// durchsichtige zweite Ebene (canvas#welt-text) in Geräteauflösung, damit sie scharf bleiben.
export class Renderer {
  constructor(cv, welt) {
    this.cv = cv;
    // alpha: false: das Bild ist immer deckend (Himmel-Verlauf), der Browser muss es nicht mischen
    this.g = cv.getContext('2d', { alpha: false });
    this.welt = welt;
    this.cam = { x: 0, y: 200, zoom: 3 };
    this.pickList = [];
    this.light = document.createElement('canvas');
    // Ebene für Schrift und Linien (Gerätepixel), über dem Weltbild, lässt Klicks durch
    this.ov = document.createElement('canvas');
    this.ov.id = 'welt-text';
    this.ov.setAttribute('aria-hidden', 'true');
    cv.after(this.ov);
    this.og = this.ov.getContext('2d');
    this.ovAlt = null;      // Bereich, der im letzten Bild auf der Text-Ebene bemalt wurde
    this.resize();
  }
  resize() {
    // Ganze Gerätepixel-Auflösung (früher höchstens 2): Das Weltbild bleibt trotzdem klein, und die
    // Schrift auf der Text-Ebene ist auch bei 250 % oder 300 % scharf
    const dpr = window.devicePixelRatio || 1;
    this.dpr = dpr;
    this.cssW = window.innerWidth; this.cssH = window.innerHeight;
    // Bildschirm in Gerätepixeln (die Text-Ebene hat genau diese Größe)
    this.devW = Math.round(this.cssW * dpr); this.devH = Math.round(this.cssH * dpr);
    this.ov.width = this.devW; this.ov.height = this.devH;
    this.ovAlt = null;
    this.groesse = '';     // das Weltbild wird beim nächsten Bild passend angelegt (passeAn)
  }
  // Weltbild so groß wie der Bildschirm in Weltpixeln (plus ein Pixel Rand für die Verschiebung); die CSS-Größe
  // ist ein ganzes Vielfaches davon in Gerätepixeln, so sind alle Pixel gleich breit (auch bei 125 % oder 150 %)
  passeAn() {
    const z = this.z, k = this.devW + 'x' + this.devH + '@' + z;
    if (this.groesse === k) return;
    this.groesse = k;
    const w = Math.ceil(this.devW / z) + 1, h = Math.ceil(this.devH / z) + 1;
    this.cv.width = w; this.cv.height = h;
    this.cv.style.width = (w * z / this.dpr) + 'px'; this.cv.style.height = (h * z / this.dpr) + 'px';
    this.light.width = Math.ceil(w * LICHT_SKALA); this.light.height = Math.ceil(h * LICHT_SKALA);
    this.verschub = '';
  }
  // effektiver Pixel-Zoom (Gerätepixel pro Weltpixel), immer ganzzahlig
  get z() { return Math.max(1, Math.round(this.cam.zoom * this.dpr)); }
  // Ursprung der Welt in Gerätepixeln des Bildschirms
  origin() {
    const z = this.z;
    return [Math.round(this.devW / 2 - this.cam.x * z), Math.round(this.devH / 2 - this.cam.y * z)];
  }
  screenToWorld(cssX, cssY) {
    const [ox, oy] = this.origin();
    return [(cssX * this.dpr - ox) / this.z, (cssY * this.dpr - oy) / this.z];
  }
  screenToGrid(cssX, cssY) { return toGrid(...this.screenToWorld(cssX, cssY)); }
  worldToScreen(wx, wy) { const [ox, oy] = this.origin(); return [(ox + wx * this.z) / this.dpr, (oy + wy * this.z) / this.dpr]; }

  tageslicht(t) {
    const tag = this.welt.def.tag;
    let a = tag[0], b = tag[tag.length - 1];
    for (let i = 1; i < tag.length; i++) if (t <= tag[i].t) { a = tag[i - 1]; b = tag[i]; break; }
    const k = (t - a.t) / Math.max(1e-6, b.t - a.t);
    const ca = a.farbe.split(',').map(Number), cb = b.farbe.split(',').map(Number);
    const farbe = ca.map((v, i) => Math.round(v + (cb[i] - v) * k));
    const uhr = (a.uhr + (b.uhr - a.uhr) * k) % 24;
    // trueb: Wolken, Regen und Nebel dämpfen das Licht (dunkel bleibt die reine Tageszeit)
    return { farbe, dunkel: a.dunkel + (b.dunkel - a.dunkel) * k, uhr, trueb: WR.trueb(this.welt.wetterBei?.(t)) };
  }

  frame(t, o) {
    this.passeAn();
    const { g, welt } = this;
    // zd: Gerätepixel je Weltpixel, (dox, doy): Ursprung in Gerätepixeln (für Text-Ebene und Klicks)
    const zd = this.z;
    const [dox, doy] = this.origin();
    // Im Weltbild ist ein Pixel ein Weltpixel (z = 1); der Ursprung liegt auf ganzen Pixeln, den Rest
    // (0 bis zd−1 Gerätepixel) übernimmt die CSS-Verschiebung des Canvas-Elements
    const z = 1;
    const ox = Math.ceil(dox / zd), oy = Math.ceil(doy / zd);
    const vs = `translate(${(dox - ox * zd) / this.dpr}px,${(doy - oy * zd) / this.dpr}px)`;
    if (vs !== this.verschub) { this.verschub = vs; this.cv.style.transform = vs; }
    const W = this.cv.width, H = this.cv.height;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = false;
    const licht = o.licht !== false ? this.tageslicht(t) : { farbe: [0, 0, 0], dunkel: 0, uhr: 12, trueb: 0 };
    const Wt = welt.wetterBei?.(t) || null; // Wetter jetzt
    this.W = Wt;
    // Hintergrund (bei Wolken und Nebel grauer)
    const bg = g.createLinearGradient(0, 0, 0, H);
    this.dunkelJetzt = licht.dunkel;
    const nacht = licht.dunkel, grau = Math.min(1, (licht.trueb || 0) * 2.2);
    bg.addColorStop(0, mixRGB(mixArr([120, 196, 214], [150, 160, 172], grau), [16, 20, 52], nacht));
    bg.addColorStop(1, mixRGB(mixArr([236, 226, 180], [196, 200, 204], grau), [36, 30, 70], nacht));
    // Liegt das ganze Bild über dem Boden (alle vier Ecken auf der Karte), verdeckt der Boden den Himmel ganz:
    // dann spart man sich das Füllen des ganzen Bilds
    const aufKarte = (px, py) => { const [gx, gy] = toGrid((px - ox) / z, (py - oy) / z); return gx >= .5 && gy >= .5 && gx <= welt.W - .5 && gy <= welt.H - .5; };
    if (!(aufKarte(0, 0) && aufKarte(W, 0) && aufKarte(0, H) && aufKarte(W, H))) { g.fillStyle = bg; g.fillRect(0, 0, W, H); }

    g.setTransform(z, 0, 0, z, ox, oy);
    const view = { x0: -ox / z - 40, y0: -oy / z - 40, x1: (W - ox) / z + 40, y1: (H - oy) / z + 140 };
    // Boden
    const B = welt.boden;
    // nur den sichtbaren Ausschnitt des (großen) Bodenbilds kopieren
    const sx0 = Math.max(0, Math.floor(-ox / z - B.x) - 2), sy0 = Math.max(0, Math.floor(-oy / z - B.y) - 2);
    const sx1 = Math.min(B.c.width, Math.ceil((W - ox) / z - B.x) + 2), sy1 = Math.min(B.c.height, Math.ceil((H - oy) / z - B.y) + 2);
    {
      // nasser Boden mit Pfützen: wird im Hintergrund gebaut (baueNass) und in Stufen mit dem trockenen Boden
      // gemischt (nassMix). So kostet die Nässe pro Bild nichts extra, nur beim Wechsel der Stufe.
      const N = baueNass(B);
      if (!N.fertig) N.weiter(Wt && Wt.nass > .02 ? 400 : 70);
      const stufe = Wt && N.fertig ? Math.round(Math.min(1, Wt.nass * 1.1) * NASS_STUFEN) / NASS_STUFEN : 0;
      const quelle = stufe > 0 && sy1 > sy0 ? this.nassMix(B, N, stufe, sy0, sy1) : B.c;
      if (sx1 > sx0 && sy1 > sy0) g.drawImage(quelle, sx0, sy0, sx1 - sx0, sy1 - sy0, B.x + sx0, B.y + sy0, sx1 - sx0, sy1 - sy0);

    }
    const v = WR.ausschnitt(W, H, ox, oy, z);
    this.wasser(t, sy0, sy1, sx0, sx1);
    if (Wt) { WR.regenRinge(g, t, Wt, B, v); WR.regenTiere(g, t, Wt, welt.def.effekte || {}, v); }
    if (o.gitter) this.gitter();

    // Welche Häuser sind gerade einsehbar? (Schalter, Maus über dem Grundriss, verfolgte/gewählte Figur drinnen)
    const T = o.T ?? t;
    const offen = new Set();
    const figPos = (id) => { const c = id && welt.comp.figuren.get(id); if (!c) return null; const st = stateAt(c, welt.figurZeit(c, t, T)); return [st.x, st.y]; };
    // Häuser der Maus, der verfolgten und der gewählten Figur: einmal pro Bild (nicht einmal pro Haus)
    const hausBei = (p) => p ? welt.inHaus(p[0], p[1]) : null;
    const offenWeil = o.dachWeg ? null : [hausBei(o.maus), hausBei(figPos(o.folge)), hausBei(o.auswahl?.kind === 'fig' ? figPos(o.auswahl.ref.id) : null)];
    for (const h of welt.haeuser) if (!offenWeil || offenWeil.includes(h)) offen.add(h);
    this.offen = offen;
    const IP = this.itemPlaetze();
    // Licht im Haus: einmal pro Haus und Bild nachsehen
    const hausLicht = new Map();
    const licht_an = (h) => { let l = hausLicht.get(h); if (l === undefined) hausLicht.set(h, l = welt.zustand(welt.byId.get(h.id), t) === 'licht'); return l; };

    // Zeichenliste
    const list = [];
    const dynSchatten = [];
    const vx0 = view.x0 - 160, vx1 = view.x1 + 160, vy0 = view.y0 - 60, vy1 = view.y1 + 230;
    const items = welt.items;
    for (let i = 0; i < items.length; i++) {
      const sx = IP.sx[i], sy = IP.sy[i];
      if (sx < vx0 || sx > vx1 || sy < vy0 || sy > vy1) continue;
      const it = items[i];
      let key = it.key, zst;
      const h = IP.haus[i];
      if (h) {
        const auf = offen.has(h);
        if (it.def.istDach) { if (auf) continue; key = h.pos[0] + h.groesse[0] + h.pos[1] + h.groesse[1]; zst = welt.zustand(it, t); }
        else zst = (auf && it.daten.vorn ? 'niedrig' : 'hoch') + (licht_an(h) ? '-licht' : '');
      } else zst = welt.zustand(it, t);
      const nb = it.def.bilder?.[zst] ?? it.def.bilder?.standard ?? 1;
      // Windräder und Anemometer drehen mit dem Wind (Phase aus dem Wetter; bei Sonne wie bisher 6 Bilder/s)
      const frame = nb > 1 ? Math.floor((it.def.wind && Wt ? Wt.phase / .87 : t) * FPS_ITEM) % nb : 0;
      const s = itemSprite(it, zst, frame);
      if (it.def.schatten && it.def.zustaende && (!it.def.schattenBei || it.def.schattenBei.includes(zst))) dynSchatten.push([it, it.def.schatten]);
      list.push({ key, kind: 'item', ref: it, s, x: sx - s.ax, y: sy - s.ay, zst, gx: IP.gx[i], gy: IP.gy[i], neig: WR.neigung(it, t, Wt), inH: IP.inH[i] });
    }
    const figs = [];
    for (const [id, c] of welt.comp.figuren) {
      const st = stateAt(c, welt.figurZeit(c, t, T));
      if (st.versteckt) continue;
      // Antwort aus „Frag die Figur“ als Sprechblase (geht der Blase aus dem Drehbuch vor)
      const zb = o.zusatzBlasen?.get(id);
      if (zb && performance.now() < zb.bis) st.blase = { text: zb.text, art: 'sag', t0: (o.t ?? t) - 1, t1: (o.t ?? t) + 1 };
      // Nur zeichnen, was im Bild ist (die Welt ist groß, das Dorf liegt weit im Süden)
      const [vx, vy] = toScreen(st.x, st.y, 0);
      if (vx < view.x0 - 120 || vx > view.x1 + 120 || vy < view.y0 - 40 || vy > view.y1 + 200 + (st.hoehe || 0)) continue;
      const art = ARTEN[c.fig.art] || ARTEN.mensch;
      const s = figurSprite(figMitKleid(c.fig, st.kleid), st.anim, st.at, st.face, st.traegt);
      let [sx, sy] = toScreen(st.x, st.y, st.hoehe || 0);
      let [gx0, gy0] = toScreen(st.x, st.y, 0);
      // feinversatz: [dx, dy] Pixel, damit zwei Figuren auf einer Kachel (z. B. Storchennest) nicht deckungsgleich stehen
      const fv = c.fig.feinversatz;
      if (fv) { sx += fv[0]; sy += fv[1]; gx0 += fv[0]; gy0 += fv[1]; }
      // Pfützenhüpfen: Sprungbogen über 0,44 s, sieben Pixel hoch (weich, Pixel für Pixel)
      if (st.anim === 'huepfen') { const u = st.at % 1.1; if (u > .18 && u < .62) sy -= Math.round(Math.sin((u - .18) / .44 * Math.PI) * 7); }
      const liegt = art === ARTEN.mensch && LIEGT.has(st.anim);
      const e = { key: st.x + st.y + (art.schwebt ? .3 : 0) + (liegt ? 1.2 : 0) + .001, kind: 'fig', ref: c, s, x: Math.round(sx) - s.ax, y: Math.round(sy) - s.ay, st, sx: Math.round(sx), sy: Math.round(sy), gx: st.x, gy: st.y, bx: gx0, by: gy0, art, liegt, inH: welt.inHaus(st.x, st.y) };
      list.push(e); figs.push(e);
    }
    // Was vor einem geschlossenen Haus steht, muss nach dem Dach gemalt werden
    for (const h of welt.haeuser) {
      if (offen.has(h)) continue;
      const x1 = h.pos[0] + h.groesse[0], y1 = h.pos[1] + h.groesse[1], K = x1 + y1;
      for (const e of list) {
        if (e.kind === 'fig' && (e.st.hoehe || 0) > 40 && e.inH === h) { e.key = K + .5; continue; }
        if (e.key >= K || (e.kind === 'item' && e.ref.def.istDach)) continue;
        // Teile und Inhalt eines anderen Hauses bleiben bei ihrem eigenen Dach (sonst malt man sie darüber)
        if (e.kind === 'item' && e.ref.daten?.haus && e.ref.daten.haus !== h.id) continue;
        const anderes = e.inH;   // Haus an der Stelle (vorab gesucht, siehe itemPlaetze bzw. Figuren oben)
        if (anderes && anderes !== h) continue;
        const sued = e.gy >= y1 && e.gx >= h.pos[0] - 1.5, ost = e.gx >= x1 && e.gy >= h.pos[1] - 1.5;
        if (sued || ost) e.key = K + .01 + e.key * .001;
      }
    }
    list.sort((a, b) => a.key - b.key || (a.kind === 'item' ? -1 : 1));

    // Schatten von Items mit wechselndem Zustand (z.B. der Baum, der heute gefällt wird)
    // Die geglättete Ellipse kostete im Software-Canvas pro Stück spürbar Zeit (bei 50 Stück viele ms pro Bild),
    // deshalb einmal je Größe und Zoom vorgemalt und als Bild gestempelt (in Bildschirm-Pixeln, auf ganze Pixel gerundet)
    if (dynSchatten.length) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      for (const [it, sch] of dynSchatten) {
        const [x, y] = toScreen(it.pos[0] + it.a / 2, it.pos[1] + it.b / 2);
        const b = schattenBild(sch[0], sch[1], z);
        g.drawImage(b.c, Math.round(ox + (x + sch[0] * .45) * z - b.mx), Math.round(oy + (y + sch[1] * .3) * z - b.my));
      }
      g.setTransform(z, 0, 0, z, ox, oy);
    }

    // Schatten der Figuren zuerst (liegen auf dem Boden)
    for (const e of figs) {
      if (e.liegt || e.art.keinSchatten) continue;
      const sw = SCHATTEN[e.ref.fig.art] || 6;
      const hh = e.st.hoehe || 0;
      ellipse(g, e.bx, e.by, Math.max(2, sw - hh / 12), Math.max(1, sw * .4 - hh / 30), `rgba(24,10,48,${hh ? .16 : .28})`);
    }

    // Beim Verfolgen: Bäume, die die Figur verdecken, werden durchsichtig
    const fe = o.folge ? figs.find(e => e.ref.id === o.folge) : null;
    const sel = o.auswahl, hov = o.hover;
    this.pickList = list;
    // Sichtbarer Bereich in Welt-Pixeln: Bilder ganz außerhalb werden gar nicht erst gezeichnet
    const bx0 = -ox / z - 2, by0 = -oy / z - 2, bx1 = (W - ox) / z + 2, by1 = (H - oy) / z + 2;
    this.sicht = { x0: bx0, y0: by0, x1: bx1, y1: by1 };
    for (const e of list) {
      const s = e.s;
      const imBild = !(e.x > bx1 || e.y > by1 || e.y + s.h < by0 || e.x + s.w + (e.neig ? s.ay + (s.cy || 0) : 0) < bx0);
      if (!imBild) {
        if (e.kind === 'fig') { this.figur(e, t, true); this.figur(e, t, false); }
        continue;
      }
      const isSel = sel && sel.kind === e.kind && sel.ref === e.ref;
      const isHov = !isSel && hov && hov.kind === e.kind && hov.ref === e.ref;
      if (isSel || isHov) {
        const sil = silhouette(e.s, isSel ? '#fff7b0' : '#ffffff');
        g.globalAlpha = isSel ? 1 : .55;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.drawImage(sil, e.x + dx, e.y + dy);
        g.globalAlpha = 1;
      }
      if (e.kind === 'fig') this.figur(e, t, true);
      let durch = false;
      if (fe && e.kind === 'item' && e.ref.def.baum && e.key > fe.key) {
        // Rechteck des ungeschnittenen Bilds (wie früher), siehe zugeschnitten() in welt.js
        const rx = e.x - (s.cx || 0), ry = e.y - (s.cy || 0), rw = s.w0 ?? s.w, rh = s.h0 ?? s.h;
        if (fe.sx > rx + 4 && fe.sx < rx + rw - 4 && fe.sy > ry + 10 && fe.sy - 40 < ry + rh - 14) durch = true;
      }
      if (durch) g.globalAlpha = .28;
      if (e.neig) {
        // Wind: Pflanze um ihren Fußpunkt scheren (oben weht sie weiter als unten). Die Scherung ist in ganzen
        // Pixeln vorberechnet und gemerkt (geschert()), schief gezeichnete Bilder wären viel zu langsam.
        const L = Math.round(e.neig * (e.s.ay + (e.s.cy || 0)));
        g.drawImage(L > 0 ? geschert(e.s, L) : e.s.img, e.x, e.y);
      } else g.drawImage(e.s.img, e.x, e.y);
      if (durch) g.globalAlpha = 1;
      if (e.kind === 'fig') this.figur(e, t, false);
    }

    this.effekte(t, licht, figs);
    // Eigene Effekte einer Szene (das Café: Sonnenstrahlen durch die Fenster, Dampf über den Tassen)
    if (welt.def.zeichneEffekte) { welt.def.zeichneEffekte(g, t, { licht, sicht: this.sicht, welt }); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    if (Wt) {
      const offenBei = (gx, gy) => { const h = welt.inHaus(gx, gy); return !!h && offen.has(h); };
      WR.wolkenschatten(g, t, Wt, v);
      WR.nebelSchwaden(g, t, Wt, welt.def.effekte || {}, v);
      WR.regen(g, t, Wt, v, welt, offenBei, licht.dunkel);
      WR.blaetter(g, t, Wt, v);
      WR.laubFall(g, t, Wt, welt.items, v, zd);   // einzelne Blätter fallen aus den Laubbäumen (wetter-render.js)
    }

    // Licht
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (Wt) WR.nebelDunst(g, Wt, W, H);
    this.beleuchtung(t, licht, list, figs, ox, oy, z);
    g.setTransform(z, 0, 0, z, ox, oy);
    this.gluehwuermchen(t, licht.dunkel);

    g.setTransform(1, 0, 0, 1, 0, 0);

    // Text-Ebene (Gerätepixel): Wege der Auswahl, Sprechblasen, Namen, Kachel unter der Maus.
    // Gelöscht wird nur, was im letzten Bild bemalt war; ist nichts zu zeigen, bleibt die Ebene unsichtbar.
    const og = this.og;
    og.setTransform(1, 0, 0, 1, 0, 0);
    if (this.ovAlt) { const a = this.ovAlt; og.clearRect(a[0], a[1], a[2] - a[0], a[3] - a[1]); }
    this.ovNeu = null;
    if (o.wege && o.wegeVon) this.wege(o.wegeVon, t, dox, doy, zd);
    og.setTransform(1, 0, 0, 1, 0, 0);
    if (o.blasen !== false) this.blasen(figs, dox, doy, zd, o);
    if (o.namen) this.namen(figs, dox, doy, zd);
    if (o.koordinaten && o.maus) this.kachelMarker(o.maus, dox, doy, zd);
    const sichtbar = !!this.ovNeu;
    if (sichtbar !== this.ovSichtbar) { this.ovSichtbar = sichtbar; this.ov.style.visibility = sichtbar ? '' : 'hidden'; }
    this.ovAlt = this.ovNeu;
    this.figs = figs;
    return { licht };
  }

  // Bereich (Gerätepixel) auf der Text-Ebene als bemalt merken, damit er im nächsten Bild gelöscht wird
  ovBereich(x0, y0, x1, y1) {
    // 6 Pixel Rand: Kantenglättung und spitze Ecken (Gehrung der Kachel-Raute) ragen etwas hinaus
    x0 = Math.max(0, Math.floor(x0) - 6); y0 = Math.max(0, Math.floor(y0) - 6);
    x1 = Math.min(this.devW, Math.ceil(x1) + 6); y1 = Math.min(this.devH, Math.ceil(y1) + 6);
    if (x1 <= x0 || y1 <= y0) return;
    const a = this.ovNeu;
    this.ovNeu = a ? [Math.min(a[0], x0), Math.min(a[1], y0), Math.max(a[2], x1), Math.max(a[3], y1)] : [x0, y0, x1, y1];
  }

  // Feste Daten je Item (Bildschirm-Lage, Haus), einmal gerechnet statt in jedem Bild
  itemPlaetze() {
    const welt = this.welt, items = welt.items;
    const P = this._plaetze;
    if (P && P.items === items && P.n === items.length && P.haeuser === welt.haeuser) return P;
    const n = items.length;
    const Q = { items, n, haeuser: welt.haeuser, sx: new Float64Array(n), sy: new Float64Array(n), gx: new Float64Array(n), gy: new Float64Array(n), haus: new Array(n), inH: new Array(n) };
    for (let i = 0; i < n; i++) {
      const it = items[i];
      [Q.sx[i], Q.sy[i]] = toScreen(it.pos[0], it.pos[1]);
      Q.gx[i] = it.pos[0] + it.a / 2; Q.gy[i] = it.pos[1] + it.b / 2;
      // wie früher welt.haeuser.find(h => h.id === it.daten.haus): bei doppelter id gilt das erste Haus
      Q.haus[i] = it.daten?.haus ? (welt.haeuser.find(h => h.id === it.daten.haus) || null) : null;
      Q.inH[i] = welt.inHaus(Q.gx[i], Q.gy[i]);
    }
    return (this._plaetze = Q);
  }

  figur(e, t, davor) {
    const g = this.g, st = e.st;
    const v = RICHTUNG_VEKTOR[st.face] || RICHTUNG_VEKTOR.SO;
    const vorne = v[1] >= 0, rechts = v[0] >= 0;
    if (st.traegt && e.art === ARTEN.mensch && !e.liegt) {
      if (davor === !vorne) {
        const bx = e.sx + Math.round(v[0] * 8), by = e.sy - 22 + Math.round(v[1] * 2) + (st.anim === 'gehen' ? (Math.floor(st.at * 7) % 2) : 0);
        zeichneTraglast(g, st.traegt, bx, by);
      }
    }
    if (davor) return;
    // Regenschirm und Drachen
    // Schirme sind nur offen, solange es tatsächlich regnet (der Plan sagt, wann)
    if (st.schirm && e.art === ARTEN.mensch && (!this.W || this.W.regen > .06) && !this.welt.inHaus(e.gx, e.gy)) WR.schirm(g, e.sx, e.sy - (KOPF_OBEN[e.ref.fig.aussehen?.koerper] ?? 36), STOFF[st.schirm] || st.schirm, rechts ? 1 : -1, t);
    if (st.traegt === 'drachen') WR.drachen(g, e.sx + (rechts ? 5 : -5), e.sy - 24, t, this.W ? this.W.boe : .6);
    // Spritzer beim Landen in der Pfütze
    if (st.anim === 'huepfen') {
      const u = st.at % 1.1;
      if (u > .6 && u < 1.0) {
        const k = (u - .6) / .4;
        for (let i = 0; i < 8; i++) {
          const w = (i / 7 - .5) * 2.6, v = 6 + (i * 7 % 5);
          const x = e.bx + Math.round(Math.sin(w) * v * 1.6 * k), y = e.by - Math.round(v * k - 9 * k * k * (1 + (i % 3) * .3));
          if (y > e.by + 1) continue;
          g.fillStyle = i % 2 ? 'rgba(200,220,240,.9)' : 'rgba(150,180,215,.85)';
          g.fillRect(x, y, 1, k < .5 ? 2 : 1);
        }
      }
    }
    // Effekte an der Figur
    // Stirnlampe (Wiebke): ein warmer Punkt an der Stirn, nur wenn es dunkel ist
    if (e.ref.fig.stirnlampe && e.art === ARTEN.mensch && (this.dunkelJetzt || 0) > .3 && !e.liegt) {
      const ky = e.sy - (KOPF_OBEN[e.ref.fig.aussehen?.koerper] ?? 36) + 4, kx = e.sx + Math.round(v[0] * 3);
      if (vorne || Math.abs(v[0]) > .5) { px(g, kx, ky, '#fff4c8'); px(g, kx + (rechts ? 1 : -1), ky, '#ffd27a'); }
      else px(g, kx, ky, '#d04030');   // von hinten nur das rote Rücklicht am Band
    }
    if (st.anim === 'spalten') {
      // Scheit auf dem Hackklotz: steht ab 0,75 s, wird bei 1,75 s gespalten, die Hälften kippen weg
      const u = st.at % 2.6;
      // Blickrichtung (Bildschirm) zurück ins Gitter rechnen: Die Kachel vor der Figur ist der Hackklotz
      const gdx = Math.round((v[0] + 2 * v[1]) / 2), gdy = Math.round((2 * v[1] - v[0]) / 2);
      const ziel = toScreen(Math.floor(e.gx) + gdx + .5, Math.floor(e.gy) + gdy + .5, 15);
      const x = Math.round(ziel[0]), y = Math.round(ziel[1]);
      if (u >= .75 && u < 1.75) { rect(g, x - 2, y - 8, 5, 8, '#e0b060'); rect(g, x + 2, y - 7, 1, 7, '#7a4a2c'); rect(g, x - 2, y - 9, 5, 1, '#f6dc98'); px(g, x, y - 9, '#b07a3c'); }
      else if (u >= 1.75 && u < 2.5) {
        const p = (u - 1.75) / .75, d = Math.round(p * 7), f = Math.round(p * p * 12);
        rect(g, x - 3 - d, y - 8 + f, 2, 8 - Math.min(6, f / 2), '#e0b060'); rect(g, x - 3 - d, y - 9 + f, 2, 1, '#f6dc98');
        rect(g, x + 2 + d, y - 8 + f, 2, 8 - Math.min(6, f / 2), '#e0b060'); rect(g, x + 3 + d, y - 8 + f, 1, 7 - Math.min(5, f / 2), '#7a4a2c');
        if (p < .3) for (let i = 0; i < 6; i++) px(g, x + Math.cos(i * 1.1) * (3 + p * 30), y - 8 - Math.sin(i * 1.7 + 1) * p * 26, i % 2 ? '#fbe3a0' : '#e8b866');
      }
    }
    const k = (st.at % 1.3) / 1.3;
    if (st.anim === 'hacken' && k > .46 && k < .9) {
      const p = (k - .45) / .45;
      for (let i = 0; i < 5; i++) {
        const a = -1.2 - i * .45;
        const dir = rechts ? 1 : -1;
        const x = e.sx + dir * (14 + Math.cos(a) * -p * 12 * (i % 2 ? 1 : .6)), y = e.sy - 10 + Math.sin(a) * p * 10 + p * p * 10;
        px(g, x, y, i % 2 ? '#e8b866' : '#fbe3a0');
      }
    }
    if (st.anim === 'saegen') {
      for (let i = 0; i < 6; i++) { const p = ((t * 2.2) + i / 6) % 1; px(g, e.sx + (rechts ? 12 : -12) + Math.sin(i * 2.1) * 6 * p, e.sy - 8 - Math.sin(p * 3.14) * 8, i % 2 ? '#fbe3a0' : '#e8b866'); }
    }
    if (st.anim === 'scannen' && e.art === ARTEN.drohne) {
      const dir = rechts ? 1 : -1, vz = vorne ? 1 : -1;
      g.fillStyle = 'rgba(127,247,230,0.28)';
      const tx = e.sx + dir * 14, ty = e.by + vz * 4;
      g.beginPath(); g.moveTo(e.sx, e.sy - 6); g.lineTo(tx - 7, ty); g.lineTo(tx + 7, ty + 2); g.closePath(); g.fill();
      const sc = (t * 2) % 1;
      rect(g, tx - 7 + sc * 3, ty - 2 + sc * 4, 12, 1, 'rgba(200,255,250,0.9)');
    }
    if (st.anim === 'giessen' && e.art !== ARTEN.mensch) {
      for (let i = 0; i < 4; i++) { const p = ((t * 1.5) + i / 4) % 1; px(g, e.sx - 1 + (i % 2) * 2, e.sy - 4 + p * (e.st.hoehe || 10), '#7fd0ff'); }
    }
    if (st.anim === 'giessen' && e.art === ARTEN.mensch) {
      // Wasser aus der Kanne: nur in der Kipp-Phase (0,6 s bis 2,4 s)
      const u = st.at % 3;
      if (u > .6 && u < 2.4) for (let i = 0; i < 6; i++) { const p = ((t * 2.2) + i / 6) % 1; px(g, e.sx + (rechts ? 14 : -14) + (i % 2), e.sy - 12 + p * 12, i % 3 ? '#7fd0ff' : '#d8f6ff'); }
    }
    if (st.anim === 'niesen' && e.ref.fig.art === 'krume') {
      // Mehlwolke aus dem Sensor: Druckluftstoß bei 1,2 s, die Wolke breitet sich aus und sinkt in Phasen ab
      const u = st.at;
      if (u >= 1.2 && u < 5.2) {
        const p = (u - 1.2) / 4, dir = rechts ? 1 : -1;
        const nx = e.sx + dir * 12, ny = e.sy - 41;
        const aus = 1 - Math.pow(1 - Math.min(1, p * 2.4), 2);
        for (let i = 0; i < 34; i++) {
          const a = i * 2.39996, ang = (dir > 0 ? 0 : Math.PI) + Math.sin(a) * .75 * dir;
          const d = (8 + (i % 9) * 3.2) * aus;
          const x = nx + Math.cos(ang) * d + Math.sin(t * 2 + i) * p * 2, y = ny + Math.sin(ang) * d * .7 + p * p * 16 * ((i % 4) / 3) - p * 4;
          g.globalAlpha = Math.max(0, (1 - p) * (1 - p * .3)) * .92;
          const r = 1 + Math.min(2, Math.floor(p * 3 + (i % 3) * .5));
          rect(g, Math.round(x), Math.round(y), r, r, i % 3 ? '#fffaf0' : '#efe2c8');
        }
        g.globalAlpha = 1;
      }
    }
    if (st.anim === 'spielen') {
      for (let i = 0; i < 3; i++) {
        const p = ((t * .5) + i / 3) % 1;
        const x = e.sx + 6 + Math.sin(p * 6 + i) * 4, y = e.sy - 46 - p * 22;
        const c = ['#fff3a0', '#ffd0ef', '#c8f6ff'][i];
        g.globalAlpha = 1 - p; rect(g, x, y, 1, 4, c); rect(g, x - 2, y + 3, 2, 2, c); px(g, x + 1, y, c); px(g, x + 2, y + 1, c); g.globalAlpha = 1;
      }
    }
    if (st.anim === 'liegen' || st.anim === 'schlafen' || st.anim === 'laden' || st.anim === 'bettschlaf' || st.anim === 'haengen') {
      const p = (t * .4) % 1;
      g.globalAlpha = 1 - p;
      const x = e.sx + 6 + p * 6, y = e.sy - 14 - p * 12;
      rect(g, x, y, 3, 1, '#e8f0ff'); px(g, x + 1, y + 1, '#e8f0ff'); rect(g, x, y + 2, 3, 1, '#e8f0ff');
      g.globalAlpha = 1;
    }
  }

  // Glitzern auf dem Wasser. Die Wasserpixel liegen zeilenweise sortiert vor (siehe baueBoden), also
  // reicht es, den sichtbaren Zeilenbereich per Binärsuche zu finden (früher: alle 78 000 Pixel pro Bild).
  wasser(t, sy0 = -Infinity, sy1 = Infinity, sx0 = -Infinity, sx1 = Infinity) {
    const g = this.g, B = this.welt.boden;
    const wp = B.wasser;
    g.fillStyle = 'rgba(200,245,255,0.75)';
    const n = wp.length / 2;
    const ab = (y) => { let lo = 0, hi = n; while (lo < hi) { const m = (lo + hi) >> 1; if (wp[m * 2 + 1] < y) lo = m + 1; else hi = m; } return lo; };
    const i0 = sy0 > 0 ? Math.ceil(ab(sy0) / 23) * 23 : 0, i1 = sy1 < Infinity ? ab(sy1 + 1) : n;
    for (let i = i0; i < i1; i += 23) {
      const wx = wp[i * 2];
      if (wx < sx0 - 6 || wx > sx1) continue;
      const ph = (i * 0.37 + t * 0.8) % 6;
      if (ph > 1.6) continue;
      g.fillRect(B.x + wx + Math.floor(ph * 2), B.y + wp[i * 2 + 1], 3 - (ph > 1 ? 1 : 0), 1);
    }
  }

  gitter() {
    const g = this.g, { W, H } = this.welt;
    g.globalAlpha = .35;
    for (let i = 0; i <= W; i++) { const [a, b] = toScreen(i, 0), [c, d] = toScreen(i, H); line(g, a, b, c, d, '#ffffff'); }
    for (let k = 0; k <= H; k++) { const [a, b] = toScreen(0, k), [c, d] = toScreen(W, k); line(g, a, b, c, d, '#ffffff'); }
    g.globalAlpha = 1;
    const blk = this.welt.grid.blocked;
    g.fillStyle = 'rgba(255,60,80,0.18)';
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (blk[y * W + x]) {
      const [a, b] = toScreen(x, y);
      g.beginPath(); g.moveTo(a, b); g.lineTo(a + TW / 2, b + TH / 2); g.lineTo(a, b + TH); g.lineTo(a - TW / 2, b + TH / 2); g.closePath(); g.fill();
    }
  }

  // Wege der gewählten Figur, auf der Text-Ebene (in Weltkoordinaten mal zd, wie früher im großen Bild)
  wege(c, t, dox, doy, zd) {
    const g = this.og;
    g.setTransform(zd, 0, 0, zd, dox, doy);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const s of c.segs) {
      if (s.typ !== 'geh') continue;
      for (const p of s.pts) { const [x, y] = toScreen(p[0], p[1]); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    if (x0 === Infinity) return;
    this.ovBereich(dox + (x0 - 3) * zd, doy + (y0 - 3) * zd, dox + (x1 + 3) * zd, doy + (y1 + 3) * zd);
    for (const s of c.segs) {
      if (s.typ !== 'geh') continue;
      const aktiv = t >= s.t0 && t < s.t1;
      g.strokeStyle = aktiv ? 'rgba(255,240,120,0.95)' : 'rgba(255,255,255,0.45)';
      g.lineWidth = aktiv ? 1.5 : 1;
      g.setLineDash(aktiv ? [] : [2, 2]);
      g.beginPath();
      s.pts.forEach((p, i) => { const [x, y] = toScreen(p[0], p[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); });
      g.stroke();
      const [ex, ey] = toScreen(...s.pts[s.pts.length - 1]);
      g.fillStyle = g.strokeStyle; g.fillRect(ex - 1, ey - 1, 3, 3);
    }
    g.setLineDash([]);
  }

  effekte(t, licht, figs) {
    const g = this.g, welt = this.welt, fx = welt.def.effekte || {};
    // Rauch aus dem Schornstein, solange der Ofen brennt
    for (const r of fx.rauch || []) {
      const q = welt.byId.get(r.wenn);
      if (!q || welt.zustand(q, t) !== r.zustand) continue;
      const hs = welt.haeuser.find(h => h.id === r.haus);
      if (hs && this.offen?.has(hs)) continue;
      const [cx, cy] = toScreen(r.pos[0], r.pos[1], r.z);
      const wnd = this.W ? this.W.boe : .2; // Wind drückt den Rauch zur Seite
      for (let i = 0; i < 8; i++) {
        const p = (t * .25 + i / 8) % 1;
        const x = cx + Math.sin(p * 5 + i) * 3 + p * (14 + Math.max(0, wnd - .2) * 70), y = cy - p * (40 - Math.max(0, wnd - .2) * 30);
        const rr = 1.5 + p * 4;
        g.globalAlpha = (1 - p) * .55;
        ellipse(g, x, y, rr, rr * .8, p < .3 ? '#d8d4e0' : '#b8b4c8');
      }
      g.globalAlpha = 1;
    }
    // Feuer: Funken
    const feuer = welt.byId.get('feuer');
    if (feuer && welt.zustand(feuer, t) === 'brennt') {
      const [x0, y0] = toScreen(feuer.pos[0] + .5, feuer.pos[1] + .5, 0);
      for (let i = 0; i < 6; i++) {
        const p = (t * .7 + i / 6) % 1;
        px(this.g, x0 + Math.sin(p * 9 + i * 2) * 5, y0 - 14 - p * 30, p < .5 ? '#ffd14a' : '#ff8a3a');
      }
    }
    // Schmetterlinge am Tag (nicht bei Regen, Nebel oder starkem Wind)
    const Wx = this.W || { regen: 0, nebel: 0, boe: 0 };
    if (licht.dunkel < .2 && Wx.regen < .08 && Wx.nebel < .4 && Wx.boe < .6) {
      const v = this.sicht;
      (fx.schmetterlinge || []).forEach(([gx, gy], i) => {
        const a = t * (.6 + (i % 7) * .07) + i * 2;
        const [x, y] = toScreen(gx + .5 + Math.cos(a) * 1.2, gy + .5 + Math.sin(a * 1.3) * 1.2, 10 + Math.sin(a * 3) * 4);
        if (v && (x < v.x0 - 2 || x > v.x1 + 2 || y < v.y0 - 2 || y > v.y1 + 2)) return;
        const flap = Math.floor(t * 10 + i) % 2;
        const c = ['#ff7ab0', '#ffd23f', '#8ad8ff', '#ffffff', '#c38aff', '#ff9a45'][i % 6];
        px(g, x, y, '#2a1a30');
        if (flap) { px(g, x - 1, y - 1, c); px(g, x + 1, y - 1, c); }
        else { px(g, x - 1, y, c); px(g, x + 1, y, c); }
      });
      // Libellen über dem Teich
      (fx.libellen || []).forEach(([gx, gy], i) => {
        const a = t * 1.1 + i * 2.3;
        const [x, y] = toScreen(gx + Math.cos(a) * 2 + Math.cos(a * 3.1) * .4, gy + Math.sin(a * .8) * 2, 6);
        px(g, x, y, '#35d0c0'); px(g, x + 1, y, '#35d0c0'); px(g, x + 2, y, '#1a7a8a');
        if (Math.floor(t * 14) % 2) { px(g, x + 1, y - 1, '#e8ffff'); px(g, x + 1, y + 1, '#e8ffff'); }
      });
    }
    // Schwalben jagen Insekten in schnellen Schleifen (tagsüber)
    if (licht.dunkel < .3 && Wx.regen < .5) (fx.schwalben || []).forEach(([gx, gy, r], zi) => {
      for (let i = 0; i < 3; i++) {
        const a = t * (1.1 + i * .17) + i * 2.1 + zi;
        const [x, y] = toScreen(gx + .5 + Math.cos(a) * r * .5, gy + .5 + Math.sin(a * 2) * r * .3, 34 + Math.sin(a * 3 + i) * 14);
        const f = Math.floor(t * 9 + i * 3) % 4, h = [-2, -1, 0, -1][f];
        px(g, x, y, '#1a2244'); px(g, x, y + 1, '#f2f0f5');
        px(g, x - 1, y + h + 1, '#1a2244'); px(g, x - 2, y + h, '#1a2244'); px(g, x + 1, y + h + 1, '#1a2244'); px(g, x + 2, y + h, '#1a2244');
        px(g, x - 1, y + 2, '#1a2244'); px(g, x + 1, y + 2, '#1a2244');
      }
    });
    // Vögel, die über den Wald ziehen (alle 90 s)
    const vp = (t % 90) / 22;
    if (vp < 1 && licht.dunkel < .3 && Wx.regen < .1 && Wx.nebel < .3) {
      const W = welt.W;
      for (let i = 0; i < 5; i++) {
        const [x, y] = toScreen(-4 + vp * (W + 10) + (i % 3) * .6, W * .35 + i * .7 - vp * 10, 240 + (i * 7) % 11);
        const f = Math.floor(t * 8 + i) % 2;
        px(g, x, y, '#2a2238'); px(g, x - 1, y - f, '#2a2238'); px(g, x + 1, y - f, '#2a2238');
      }
    }
  }

  gluehwuermchen(t, dunkel) {
    if (dunkel < .3 || (this.W && this.W.regen > .1)) return;
    const g = this.g, zentren = this.welt.def.effekte?.gluehwuermchen || [], v = this.sicht;
    zentren.forEach(([zx, zy, rad0], zi) => {
      // Schwärme ganz außerhalb des Bilds überspringen (Radius in Kacheln, eine Kachel ist 32 × 16 Pixel)
      const [cx, cy] = toScreen(zx, zy, 6), rx = (rad0 + 2) * 32, ry = (rad0 + 2) * 16 + 12;
      if (v && (cx + rx < v.x0 || cx - rx > v.x1 || cy + ry < v.y0 || cy - ry > v.y1)) return;
      for (let i = 0; i < 26; i++) {
        const a = i * 2.39996 + zi, rad = (2 + (i % 7)) / 8 * rad0;
        const gx = zx + Math.cos(a) * rad + Math.sin(t * .3 + i) * .8;
        const gy = zy + Math.sin(a) * rad + Math.cos(t * .27 + i * 1.7) * .8;
        const blink = (Math.sin(t * (1.3 + (i % 5) * .2) + i) + 1) / 2;
        if (blink < .45) continue;
        const [x, y] = toScreen(gx, gy, 6 + Math.sin(t + i) * 4);
        g.globalAlpha = Math.min(1, (dunkel - .25) * 3) * blink;
        px(g, x, y, '#f4ff9a'); g.globalAlpha *= .4; px(g, x - 1, y, '#d6ff6a'); px(g, x + 1, y, '#d6ff6a'); px(g, x, y - 1, '#d6ff6a'); px(g, x, y + 1, '#d6ff6a');
        g.globalAlpha = 1;
      }
    });
  }

  // Boden + nasser Boden in der Mischung „stufe“ (0..1), in Streifen zu 64 Zeilen. Sichtbare Streifen werden zuerst
  // nachgeführt (höchstens 4 pro Bild, nie gezeichnete sofort), unsichtbare nebenher (1 pro Bild).
  nassMix(B, N, stufe, sy0, sy1) {
    const SH = 64;
    if (!this.mix || this.mix.B !== B) {
      const c = document.createElement('canvas'); c.width = B.c.width; c.height = B.c.height;
      this.mix = { B, c, g: c.getContext('2d'), lvl: new Float32Array(Math.ceil(B.c.height / SH)).fill(-1) };
    }
    const M = this.mix, w = B.c.width;
    const auf = (i) => {
      const y = i * SH, h = Math.min(SH, B.c.height - y);
      M.g.clearRect(0, y, w, h);
      M.g.globalAlpha = 1; M.g.drawImage(B.c, 0, y, w, h, 0, y, w, h);
      M.g.globalAlpha = stufe; M.g.drawImage(N.c, 0, y, w, h, 0, y, w, h);
      M.g.globalAlpha = 1; M.lvl[i] = stufe;
    };
    const i0 = Math.floor(sy0 / SH), i1 = Math.min(M.lvl.length - 1, Math.floor((sy1 - 1) / SH));
    let budget = 4;
    for (let i = i0; i <= i1; i++) if (M.lvl[i] < 0 || (M.lvl[i] !== stufe && budget-- > 0)) auf(i);
    for (let i = 0, n = 1; i < M.lvl.length && n > 0; i++) if ((i < i0 || i > i1) && M.lvl[i] >= 0 && M.lvl[i] !== stufe) { auf(i); n--; }
    return M.c;
  }

  beleuchtung(t, licht, list, figs, ox, oy, z) {
    // Dunkelheit aus Tageszeit und Wetter (graues Licht bei Wolken, Regen, Nebel)
    const tr = licht.trueb || 0, alpha = 1 - (1 - licht.dunkel) * (1 - tr);
    if (alpha <= 0.01) return;
    const anteil = tr / Math.max(1e-6, licht.dunkel + tr);
    const farbe = licht.farbe.map((c, i) => Math.round(c + ([64, 76, 98][i] - c) * anteil));
    // Am Tag (nur Wolken, Regen oder Nebel dämpfen das Licht) gibt es keine sichtbaren Lichtkegel:
    // ein einfacher grauer Schleier direkt auf dem Bild, ohne Licht-Ebene (spart viel Zeit)
    if (licht.dunkel < .04) {
      const g = this.g;
      g.fillStyle = `rgba(${farbe.join(',')},${alpha})`;
      g.fillRect(0, 0, this.cv.width, this.cv.height);
      return;
    }
    const L = this.light, lg = L.getContext('2d');
    // Die Licht-Ebene ist kleiner (LICHT_SKALA); gezeichnet wird in Bildschirm-Pixeln wie bisher
    lg.setTransform(1, 0, 0, 1, 0, 0);
    lg.globalCompositeOperation = 'source-over';
    lg.clearRect(0, 0, L.width, L.height);
    lg.fillStyle = `rgba(${farbe.join(',')},${alpha})`;
    lg.fillRect(0, 0, L.width, L.height);
    lg.setTransform(LICHT_SKALA, 0, 0, LICHT_SKALA, 0, 0);
    const lights = [];
    for (const e of list) {
      if (e.kind !== 'item' || !e.ref.def.licht) continue;
      for (const l of e.ref.def.licht(e.zst) || []) {
        const [wx, wy] = toScreen(e.ref.pos[0] + l.gx, e.ref.pos[1] + l.gy, l.z);
        lights.push({ x: ox + wx * z, y: oy + wy * z, r: l.r * z * (l.flacker ? (1 + Math.sin(t * 13) * .04 + Math.sin(t * 7.3) * .03) : 1), farbe: l.farbe, s: l.staerke });
      }
    }
    for (const h of this.welt.haeuser) {
      if (!this.offen?.has(h) || this.welt.zustand(this.welt.byId.get(h.id), t) !== 'licht') continue;
      for (const l of h.lichtInnen || []) { const [wx, wy] = toScreen(h.pos[0] + l[0], h.pos[1] + l[1], 20); lights.push({ x: ox + wx * z, y: oy + wy * z, r: l[2] * z, farbe: '255,200,120', s: .95 }); }
    }
    for (const e of figs) if (e.st.anim === 'doomscrollen' || e.st.anim === 'handy') lights.push({ x: ox + e.sx * z, y: oy + (e.sy - 10) * z, r: 16 * z, farbe: '127,224,255', s: .7 });
    for (const e of figs) if (e.ref.fig.art === 'roboter') lights.push({ x: ox + e.sx * z, y: oy + (e.sy - 14) * z, r: 22 * z, farbe: '255,220,150', s: .55 });
    for (const e of figs) {
      const f = e.ref.fig;
      if (f.art === 'lastrobo') {
        // Lastenroboter: gedämpfte Positionslichter (vorn bernstein, hinten rot), beim Laden aus;
        // im Nebel (kleid 'nebel') ein breiter, tief gesetzter Nebelscheinwerfer
        if (e.st.anim === 'laden') continue;
        const v = RICHTUNG_VEKTOR[e.st.face] || RICHTUNG_VEKTOR.SO;
        lights.push({ x: ox + (e.sx + v[0] * 13) * z, y: oy + (e.sy - 20 + v[1] * 6) * z, r: 13 * z, farbe: '255,190,90', s: .5 });
        lights.push({ x: ox + (e.sx - v[0] * 13) * z, y: oy + (e.sy - 20 - v[1] * 6) * z, r: 8 * z, farbe: '255,70,50', s: .35 });
        if (e.st.kleid === 'nebel') lights.push({ x: ox + (e.sx + v[0] * 30) * z, y: oy + (e.sy - 4 + v[1] * 15) * z, r: 30 * z, farbe: '255,230,150', s: .6 });
      } else if (f.stirnlampe && (this.dunkelJetzt || 0) > .3) {
        const v = RICHTUNG_VEKTOR[e.st.face] || RICHTUNG_VEKTOR.SO;
        lights.push({ x: ox + e.sx * z, y: oy + (e.sy - 30) * z, r: 9 * z, farbe: '255,240,200', s: .45 });
        lights.push({ x: ox + (e.sx + v[0] * 16) * z, y: oy + (e.sy + v[1] * 8) * z, r: 15 * z, farbe: '255,235,190', s: .4 });
      }
    }
    // Holzlandbahn: warmes Licht aus den Fenstern, vorn zwei Scheinwerfer, hinten rot (Betriebsfahrt: nur ein schwaches Rot)
    for (const e of figs) {
      if (e.ref.fig.art !== 'bahn') continue;
      const leer = e.st.anim === 'leerfahrt';
      if (!leer) lights.push({ x: ox + e.sx * z, y: oy + (e.sy - 26) * z, r: 30 * z, farbe: '255,214,150', s: .55 });
      const teil = e.ref.fig.aussehen?.teil, ost = e.st.face === 'SO';
      const vorn = (teil === 'kopfO' && ost) || (teil === 'kopfW' && !ost), hinten = (teil === 'kopfO' && !ost) || (teil === 'kopfW' && ost);
      // Stirnseite des Wagenteils: +x liegt rechts unten, -x links oben
      const sx = teil === 'kopfO' ? 16 : -16, sy = teil === 'kopfO' ? 8 : -8;
      if (vorn && !leer) lights.push({ x: ox + (e.sx + sx * 1.6) * z, y: oy + (e.sy + sy * 1.6 - 8) * z, r: 34 * z, farbe: '255,244,200', s: .7 });
      if (hinten) lights.push({ x: ox + (e.sx + sx) * z, y: oy + (e.sy + sy - 10) * z, r: (leer ? 6 : 10) * z, farbe: '255,60,40', s: leer ? .25 : .45 });
    }
    for (const e of figs) if (e.ref.fig.art === 'krume') lights.push({ x: ox + e.sx * z, y: oy + (e.sy - 38) * z, r: 18 * z, farbe: '127,247,230', s: .5 });
    for (const e of figs) if (e.ref.fig.art === 'drohne') lights.push({ x: ox + e.sx * z, y: oy + (e.sy - 6) * z, r: 18 * z, farbe: '127,247,230', s: .45 });
    // Lichter ganz außerhalb des Bilds tragen nichts bei
    const CW = this.cv.width, CH = this.cv.height;
    for (let i = lights.length - 1; i >= 0; i--) { const l = lights[i]; if (l.x + l.r < 0 || l.y + l.r < 0 || l.x - l.r > CW || l.y - l.r > CH) lights.splice(i, 1); }
    lg.globalCompositeOperation = 'destination-out';
    for (const l of lights) {
      const gr = lg.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
      gr.addColorStop(0, `rgba(0,0,0,${Math.min(1, l.s)})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      lg.fillStyle = gr; lg.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
    }
    const g = this.g;
    // ohne Glättung: 2×2-Blöcke in einem weichen Verlauf sieht man nicht, Glätten kostet aber viel
    g.drawImage(L, 0, 0, L.width, L.height, 0, 0, L.width / LICHT_SKALA, L.height / LICHT_SKALA);
    g.globalCompositeOperation = 'lighter';
    const k = Math.min(1, alpha * 1.4);
    for (const l of lights) {
      const gr = g.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r * .8);
      gr.addColorStop(0, `rgba(${l.farbe},${.32 * l.s * k})`); gr.addColorStop(1, `rgba(${l.farbe},0)`);
      // nur das Quadrat um den Verlauf (Radius 0,8 r) füllen: außerhalb ist er durchsichtig
      g.fillStyle = gr; g.fillRect(l.x - l.r * .8, l.y - l.r * .8, l.r * 1.6, l.r * 1.6);
    }
    g.globalCompositeOperation = 'source-over';
  }

  // Sprechblasen auf der Text-Ebene; (ox, oy) Ursprung in Gerätepixeln, z Gerätepixel je Weltpixel
  blasen(figs, ox, oy, z, o) {
    const g = this.og, d = this.dpr;
    const fs = Math.round(14 * d);
    g.font = `600 ${fs}px ${SCHRIFT}`;
    g.textBaseline = 'top';
    const placed = [];
    // nur Figuren, die im Bild sind (sonst kleben fremde Blasen am Bildrand)
    const imBild = (e) => { const x = ox + e.sx * z, y = oy + e.sy * z; return x > -20 * d && x < this.devW + 20 * d && y > 0 && y < this.devH + 60 * d; };
    const items = figs.filter(e => e.st.blase && imBild(e)).sort((a, b) => b.sy - a.sy);
    for (const e of items) {
      const b = e.st.blase;
      const kiB = b.art === 'ki';
      const name = kiB ? (e.ref.fig.ki?.name || 'KI') + ' (KI von ' + e.ref.fig.name.split(' ')[0] + ')' : e.ref.fig.name;
      const maxW = 250 * d;
      const words = b.text.split(' ');
      const lines = []; let cur = '';
      g.font = `600 ${fs}px ${SCHRIFT}`;
      for (const w of words) { const tt = cur ? cur + ' ' + w : w; if (g.measureText(tt).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tt; }
      if (cur) lines.push(cur);
      const nameW = g.measureText(name + ':').width;
      let w = Math.max(...lines.map(l => g.measureText(l).width), nameW) + 16 * d;
      const lh = fs * 1.25;
      const h = lh * (lines.length + 1) + 10 * d;
      let x = ox + e.sx * z - w / 2;
      let y = oy + (e.sy - (e.art.kopf ? (e.s.ay - e.art.kopf[1]) : 34)) * z - h - 14 * d;
      x = Math.max(4 * d, Math.min(this.devW - w - 4 * d, x));
      for (let i = 0; i < 6; i++) { const hitB = placed.find(p => x < p.x + p.w && x + w > p.x && y < p.y + p.h && y + h > p.y); if (!hitB) break; y = hitB.y - h - 4 * d; }
      placed.push({ x, y, w, h });
      this.ovBereich(x - 2 * d, y - 2 * d, x + w + 2 * d, y + h + 18 * d);
      const denk = b.art === 'denk';
      const alpha = Math.min(1, (o.t - b.t0) * 6, (b.t1 - o.t) * 3);
      g.globalAlpha = Math.max(0, alpha);
      g.fillStyle = denk ? 'rgba(236,240,255,0.96)' : kiB ? '#e6fbf6' : '#fffdf6';
      g.strokeStyle = kiB ? '#0f6f72' : '#1b1030'; g.lineWidth = 2 * d;
      roundRect(g, x, y, w, h, 6 * d); g.fill(); g.stroke();
      const tx = ox + e.sx * z, ty = y + h;
      if (denk) {
        for (const [dx, dy, r] of [[0, 6, 3.5], [3, 13, 2.2]]) { g.beginPath(); g.arc(tx + dx * d, ty + dy * d, r * d, 0, Math.PI * 2); g.fill(); g.stroke(); }
      } else {
        g.beginPath(); g.moveTo(tx - 5 * d, ty - 1 * d); g.lineTo(tx, ty + 8 * d); g.lineTo(tx + 5 * d, ty - 1 * d); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(tx - 5 * d, ty); g.lineTo(tx, ty + 8 * d); g.lineTo(tx + 5 * d, ty); g.stroke();
      }
      g.fillStyle = denk ? '#5a4a8a' : kiB ? '#0f6f72' : '#c43f3a';
      g.fillText(name + (denk ? ' denkt:' : ':'), x + 8 * d, y + 6 * d);
      g.fillStyle = denk ? '#3a3260' : '#1b1030';
      if (denk) g.font = `italic 500 ${fs}px ${SCHRIFT}`;
      lines.forEach((l, i) => g.fillText(l, x + 8 * d, y + 6 * d + lh * (i + 1)));
      g.globalAlpha = 1;
    }
  }

  namen(figs, ox, oy, z) {
    const g = this.og, d = this.dpr;
    g.font = `600 ${Math.round(12 * d)}px ${SCHRIFT}`;
    g.textBaseline = 'top'; g.textAlign = 'center';
    for (const e of figs) {
      const x = ox + e.sx * z, y = oy + (e.by + 3) * z;
      const w = g.measureText(e.ref.fig.name).width + 8 * d;
      if (x + w / 2 < 0 || x - w / 2 > this.devW || y + 16 * d < 0 || y > this.devH) continue;
      this.ovBereich(x - w / 2, y, x + w / 2, y + 16 * d);
      g.fillStyle = 'rgba(27,16,48,0.75)'; roundRect(g, x - w / 2, y, w, 16 * d, 4 * d); g.fill();
      g.fillStyle = '#fff'; g.fillText(e.ref.fig.name, x, y + 2 * d);
    }
    g.textAlign = 'left';
  }

  kachelMarker([gx, gy], ox, oy, z) {
    const x = Math.floor(gx), y = Math.floor(gy);
    if (x < 0 || y < 0 || x >= this.welt.W || y >= this.welt.H) return;
    const g = this.og;
    const [a, b] = toScreen(x, y);
    this.ovBereich(ox + (a - TW / 2) * z, oy + b * z, ox + (a + TW / 2) * z, oy + (b + TH) * z);
    g.strokeStyle = '#fff7b0'; g.lineWidth = 2;
    g.beginPath();
    g.moveTo(ox + a * z, oy + b * z); g.lineTo(ox + (a + TW / 2) * z, oy + (b + TH / 2) * z); g.lineTo(ox + a * z, oy + (b + TH) * z); g.lineTo(ox + (a - TW / 2) * z, oy + (b + TH / 2) * z); g.closePath();
    g.stroke();
  }

  pick(cssX, cssY) {
    const [wx, wy] = this.screenToWorld(cssX, cssY);
    for (let i = this.pickList.length - 1; i >= 0; i--) {
      const e = this.pickList[i];
      if (hit(e.s, wx - e.x, wy - e.y)) return { kind: e.kind, ref: e.ref };
    }
    return null;
  }
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function mixArr(a, b, k) { return a.map((v, i) => v + (b[i] - v) * k); }
function mixRGB(a, b, k) { k = Math.max(0, Math.min(1, k * 1.4)); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`; }
