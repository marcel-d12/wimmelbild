// Ton: echte Aufnahmen plus Geräusche, die im Browser erzeugt werden (WebAudio).
//
// Aufnahmen: freie CC0-Dateien in assets/ton/ (atmo/ = Hintergrund-Schleifen, tiere/ und alltag/ = Einzellaute),
// Urheber und Quellen in assets/ton/QUELLEN.md. Geladen wird erst, wenn man den Ton einschaltet (zusammen etwa 17 MB,
// nie beim Laden der Seite). Jede Datei wird gleich beim Eintreffen benutzt; solange sie fehlt (oder wenn sie gar nicht
// geladen werden kann), springt das alte, im Browser erzeugte Geräusch ein.
// Im Browser erzeugt bleibt, wofür es keine Aufnahme gibt: Stimmen, Schritte, Axt und Spalten, Säge, Feuer, Kochen,
// Drohne, Roboter, Mundharmonika, Prasseln aufs Dach, Tropfen.
//
// Man hört immer vom Standpunkt des „Hörers“ aus: Beim Verfolgen ist das die Figur selbst, sonst die Bildmitte.
// Was weiter weg ist, ist leiser und dumpfer und kommt von links oder rechts; wer im Haus ist, hört draußen gedämpft.
//
// Neue Aufnahme einbauen: Datei nach assets/ton/…, Zeile in QUELLEN.md, Eintrag in AUFNAHMEN unten, dann
// - Schleife (bett: true): Pegel in update() bei „Hintergrund“ setzen (this.bett('name', pegel)),
// - Einzellaut: bei einer Figur (Abschnitt „Figuren“) oder als Zufallsereignis in UMGEBUNG auslösen (this.spiele(...)).
// Mehr dazu in docs/ANLEITUNG.md, Abschnitt „Ton“.

const REICHWEITE = { hack: 34, schritt: 9, stimme: 14, feuer: 11, wasser: 13, drohne: 9, roboter: 14, saege: 26, harmonika: 30, koch: 8, krach: 60, tier: 12 };
const STIMME = { jorin: [150, 'triangle'], mira: [290, 'triangle'], moos: [720, 'sine'], bruno: [105, 'square'] };
const LIED = [0, 3, 5, 7, 5, 3, 0, -2, 0, 3, 7, 10, 7, 5, 3, 5]; // Halbtöne über a'

// Ordner der Aufnahmen, relativ zur Seite (gleich auf dem Server und im Artifact)
const PFAD = 'assets/ton/';
// Aufnahmen werden mit 24 kHz im Speicher gehalten (halb so viel wie 48 kHz; Vögel, Wind und Wasser klingen gleich)
const RATE = 24000;

// Die Aufnahmen. Schlüssel = Name im Code.
//   datei     Pfad unter assets/ton/
//   bett      Hintergrund-Schleife: läuft dauernd, Abschnitte werden überblendet (sonst: Einzellaut)
//   schleife  die Datei ist nahtlos schleifbar (ein Abschnitt darf über das Dateiende weiterlaufen)
//   von, bis  nur diesen Teil der Datei behalten (Sekunden; spart Speicher)
//   mono      auf einen Kanal mischen (Einzellaute immer)
//   stellen   [[von, bis], …] Stellen mit Rufen (Sekunden in der Originaldatei); sonst die ganze Datei
//   band      [Hochpass, Tiefpass] in Hz, z. B. gegen Rauschen einer leisen Aufnahme
//   laut      Grundlautstärke. Beim Laden wird angeglichen: Schleifen auf gleiche mittlere Lautheit,
//             Einzellaute auf gleiche Spitze. laut 1 ist dann „deutlich hörbar, direkt daneben“.
//   wdh       [min, max] Wiederholungen (z. B. Krähe: 2 bis 4 Rufe), abstand [min, max] Sekunden dazwischen
//   ruhe      Sekunden, die derselbe Laut mindestens Pause macht
//   prio      Ladereihenfolge (kleiner = früher)
const AUFNAHMEN = {
  // Hintergrund
  wind: { datei: 'atmo/wind.mp3', bett: true, bis: 40, laut: .85, prio: 0 },
  wald: { datei: 'atmo/wald-voegel-tag.mp3', bett: true, bis: 50, laut: .42, prio: 0 },
  grillen: { datei: 'atmo/grillen-nacht.mp3', bett: true, schleife: true, laut: .3, prio: 0 },
  bach: { datei: 'atmo/bach.mp3', bett: true, bis: 35, laut: .42, prio: 1 },
  regen: { datei: 'atmo/regen.mp3', bett: true, bis: 35, laut: .6, prio: 1 },
  chor: { datei: 'atmo/vogelchor.mp3', bett: true, laut: .7, abschnitt: [12, 20], prio: 1 },
  froesche: { datei: 'tiere/grasfrosch.mp3', bett: true, bis: 25, mono: true, laut: .22, prio: 3 },
  markt: { datei: 'atmo/markt-stimmen.mp3', bett: true, laut: .4, tiefpass: true, abschnitt: [10, 18], prio: 2 },
  stadt: { datei: 'atmo/stadt-zukunft.mp3', bett: true, schleife: true, laut: .22, prio: 2 },
  // Tiere
  kraehe: { datei: 'tiere/kraehe-ruf.mp3', laut: .3, wdh: [2, 4], abstand: [.42, .75], ruhe: 20 },
  kraehen: { datei: 'atmo/kraehen-schwarm.mp3', laut: .3, ruhe: 120 },
  amsel: { datei: 'tiere/amsel-gesang.mp3', bis: 40, laut: .26, ruhe: 14, stellen: [[1.2, 3.8], [7, 9.2], [12, 15.1], [18, 19.4], [22.6, 25.4], [30.3, 33.7], [37, 39.8]] },
  specht: { datei: 'tiere/grauspecht.mp3', von: 36, bis: 61, laut: .3, ruhe: 40, stellen: [[36.4, 38.5], [39.1, 40.8], [47.4, 49.1], [49.6, 50.8], [56.9, 60.6]] },
  kuckuck: { datei: 'tiere/kuckuck.mp3', laut: .4, ruhe: 90, stellen: [[7.2, 12.6]] },
  kauz: { datei: 'tiere/waldkauz-rufe.mp3', laut: .32, ruhe: 25, stellen: [[.2, 1], [5.5, 7.1], [11.5, 12.3], [16.8, 18.4], [22.4, 23.2], [26.8, 28.3], [30.2, 30.9], [35.6, 37.1]] },
  kauzKurz: { datei: 'tiere/waldkauz-kurz.mp3', laut: .26, ruhe: 25, stellen: [[.15, 1.4], [4.6, 6.5]] },
  fuchsBellen: { datei: 'tiere/fuchs-bellen.mp3', bis: 20, laut: .3, ruhe: 30, wdh: [2, 4], abstand: [.9, 1.6], stellen: [[5.65, 6.25], [8.45, 9], [10.75, 11.35], [15.4, 16], [18.95, 19.5]] },
  fuchsSchrei: { datei: 'tiere/fuchs-schrei.mp3', laut: .3, ruhe: 60, stellen: [[.4, 1.1], [3.3, 4.95], [10.6, 11.8], [13.95, 14.65], [16.8, 18]] },
  reh: { datei: 'tiere/reh-schrecken.mp3', bis: 21, laut: .3, ruhe: 45, band: [500, 3200], wdh: [1, 3], abstand: [2.4, 4], stellen: [[3.1, 3.65], [11.4, 11.95], [17.3, 17.75], [19.6, 20.05]] },
  grunz: { datei: 'tiere/wildschwein-grunzen.mp3', laut: .3, ruhe: 2.5, wdh: [1, 3], abstand: [.32, .7] },
  kroete: { datei: 'tiere/erdkroete.mp3', laut: .22, ruhe: 6, wdh: [2, 4], abstand: [.6, 1.3], stellen: [[0, .28], [.8, 1.02], [1.6, 1.88], [3.7, 3.98], [5.6, 5.92], [8.3, 9.1], [10.3, 10.58]] },
  huhn: { datei: 'tiere/huhn-gackern.mp3', laut: .28, ruhe: 14, stellen: [[.05, 1.8], [2.7, 5.3], [6.3, 7.9]] },
  kueken: { datei: 'tiere/kueken-piepen.mp3', laut: .18, ruhe: 12, wdh: [2, 4], abstand: [.55, 1.1] },
  storch: { datei: 'tiere/storch-klappern.mp3', laut: .35, ruhe: 12, stellen: [[0, 5.2], [5.9, 7.8]] },
  fluegel: { datei: 'tiere/fluegelschlag-gross.mp3', laut: .3, ruhe: 3 },
  katze: { datei: 'tiere/katze-miau.mp3', laut: .22, ruhe: 25, stellen: [[.3, 1.25], [1.3, 2.5]] },
  katzeSchnurr: { datei: 'tiere/katze-miau-schnurr.mp3', laut: .22, ruhe: 25 },
  schnurren: { datei: 'tiere/katze-schnurren.mp3', laut: .16, ruhe: 5 },
  // Alltag
  baum: { datei: 'alltag/baum-faellt.mp3', laut: .7, ruhe: 5, prio: 2 },
  klingel: { datei: 'alltag/fahrradklingel.mp3', laut: .3, ruhe: 15, wdh: [1, 2], abstand: [.45, .7] },
  bahn: { datei: 'alltag/strassenbahn.mp3', laut: .45, ruhe: 14 },
};
const BETTEN = Object.keys(AUFNAHMEN).filter(n => AUFNAHMEN[n].bett);

// Zufallsereignisse in der Umgebung des Hörers (nur, wenn die Welt läuft).
//   pro: Ereignisse pro Minute unter besten Bedingungen; wann(u): 0..1 (Faktor auf pro); wo: Art des Orts
//   wo: 'wald' (Waldboden), 'rand' (Wiese am Waldrand), 'gruen' (Wiese, Garten, Wald), 'wasser' (Ufer), 'hof' (Hühnermobil)
const UMGEBUNG = [
  { name: 'specht', pro: 1, wo: 'wald', r: 16, wann: u => u.tag * u.trocken * u.wald },
  { name: 'kuckuck', pro: .35, wo: 'wald', r: 22, wann: u => u.tag * u.trocken * (u.uhr > 5.5 && u.uhr < 12 ? 1 : 0) * Math.max(.3, u.wald) },
  { name: 'amsel', pro: 1.1, wo: 'gruen', r: 12, wann: u => u.trocken * (u.morgen + u.abend + u.nachRegen) * u.gruen },
  { name: 'kraehe', pro: .5, wo: 'gruen', r: 18, wann: u => u.tag * (1 - u.regen) * (1 - u.stadt * .7) },
  { name: 'kraehen', pro: .14, wo: 'gruen', r: 20, wann: u => u.tag * (1 - u.regen) * (u.uhr < 9.5 || u.uhr > 16 ? 1 : .35) * (1 - u.stadt) },
  { name: 'kauz', pro: .5, wo: 'wald', r: 18, wann: u => u.nacht * (1 - u.regen) * u.wald },
  { name: 'kauzKurz', pro: .25, wo: 'wald', r: 18, wann: u => u.nacht * (1 - u.regen) * u.wald },
  { name: 'fuchsSchrei', pro: .14, wo: 'rand', r: 20, wann: u => u.nacht * (1 - u.regen) * Math.max(.2, u.wald) * (1 - u.stadt) },
  { name: 'reh', pro: .12, wo: 'rand', r: 18, wann: u => (u.abend + u.nacht * .5) * (1 - u.regen) * u.wald },
  { name: 'kroete', pro: 1.6, wo: 'wasser', r: 12, wann: u => u.wasser * Math.min(1, u.nacht + u.abend * .7 + u.nass) * (1 - u.regen * .5) },
  { name: 'huhn', pro: .9, wo: 'hof', r: 14, wann: u => u.hof * u.tag * (1 - u.regen) },
  { name: 'kueken', pro: .5, wo: 'hof', r: 12, wann: u => u.hof * u.tag * (1 - u.regen) },
];

// gleichmäßige Überblendung (gleiche Leistung): sinus hoch, cosinus runter
const EIN = new Float32Array(64).map((_, k) => Math.sin(k / 63 * Math.PI / 2));
const AUS = new Float32Array(64).map((_, k) => Math.cos(k / 63 * Math.PI / 2));
const zufall = (a, b) => a + Math.random() * (b - a);
const glatt = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const STIMMEN = 4;   // höchstens so viele Einzellaute gleichzeitig

export class Ton {
  constructor() {
    this.an = false; this.merk = new Map(); this.dauer = {};
    this.puffer = {};                // name -> { buf, stellen } (fertig geladen)
    this.laedt = false; this.fehler = [];
    this.betten = {};                // name -> Schleifen-Zustand
    this.pegel = {};                 // zuletzt gesetzte Lautstärken (nur ändern, wenn nötig)
    this.zuletzt = {};               // name -> Zeit des letzten Einzellauts
    this.letzteStelle = {};
    this.stimmen = [];
    this.statistik = { gespielt: {}, verworfen: 0 };   // zum Prüfen (window.WIMMEL.ton.statistik)
    this.karte = null;
  }

  // Einmal pro Szene: Wasser, Wald, Wiesen und Höfe aus der Karte lesen (für Bach, Vögel und Zufallsereignisse)
  // w = { W, H, art: Uint8Array (Bodenart je Kachel, siehe welt.bodenArt), items }
  kennen(w) {
    const { W, H, art } = w, n = W * H;
    const abstand = (soll) => {
      // Abstand (in Kacheln) zur nächsten Kachel der Art, zwei Durchgänge (Chamfer, 1 und √2)
      const d = new Float32Array(n);
      for (let k = 0; k < n; k++) d[k] = soll(art[k]) ? 0 : 99;
      const s = Math.SQRT2;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const k = y * W + x; let v = d[k];
        if (x > 0) v = Math.min(v, d[k - 1] + 1);
        if (y > 0) { v = Math.min(v, d[k - W] + 1); if (x > 0) v = Math.min(v, d[k - W - 1] + s); if (x < W - 1) v = Math.min(v, d[k - W + 1] + s); }
        d[k] = v;
      }
      for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
        const k = y * W + x; let v = d[k];
        if (x < W - 1) v = Math.min(v, d[k + 1] + 1);
        if (y < H - 1) { v = Math.min(v, d[k + W] + 1); if (x < W - 1) v = Math.min(v, d[k + W + 1] + s); if (x > 0) v = Math.min(v, d[k + W - 1] + s); }
        d[k] = v;
      }
      return d;
    };
    // Anteil einer Bodenart im Quadrat um eine Kachel (Summentabelle, Abfrage in vier Schritten)
    const anteil = (soll) => {
      const S = new Float32Array((W + 1) * (H + 1));
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
        S[(y + 1) * (W + 1) + x + 1] = (soll(art[y * W + x]) ? 1 : 0) + S[y * (W + 1) + x + 1] + S[(y + 1) * (W + 1) + x] - S[y * (W + 1) + x];
      return S;
    };
    // Bodenarten: 1 Wasser, 2 Weg, 3 Pflaster/Straße, 4 Acker, 5 Dielen, 6 Wald, 7 Lichtung, 8 Gras
    this.karte = {
      W, H, art,
      dWasser: abstand(a => a === 1), dWald: abstand(a => a === 6),
      gruen: anteil(a => a === 1 || a === 4 || a === 6 || a === 7 || a === 8), stadt: anteil(a => a === 3),
      hof: (w.items || []).filter(it => it.typ === 'huehnermobil').map(it => [it.pos[0] + 1, it.pos[1] + 1]),
    };
  }
  feld(d, x, y) { const K = this.karte, gx = Math.max(0, Math.min(K.W - 1, Math.floor(x))), gy = Math.max(0, Math.min(K.H - 1, Math.floor(y))); return d[gy * K.W + gx]; }
  anteil(S, x, y, r) {
    const K = this.karte, W1 = K.W + 1;
    const x0 = Math.max(0, Math.floor(x - r)), x1 = Math.min(K.W, Math.floor(x + r) + 1), y0 = Math.max(0, Math.floor(y - r)), y1 = Math.min(K.H, Math.floor(y + r) + 1);
    if (x1 <= x0 || y1 <= y0) return 0;
    return (S[y1 * W1 + x1] - S[y0 * W1 + x1] - S[y1 * W1 + x0] + S[y0 * W1 + x0]) / ((x1 - x0) * (y1 - y0));
  }

  einschalten() {
    if (!this.ac) {
      const ac = this.ac = new (window.AudioContext || window.webkitAudioContext)();
      this.master = ac.createGain(); this.master.gain.value = 0;
      // Sicherung gegen Übersteuern, wenn viel auf einmal klingt
      const sicher = ac.createDynamicsCompressor();
      sicher.threshold.value = -8; sicher.knee.value = 6; sicher.ratio.value = 8; sicher.attack.value = .005; sicher.release.value = .25;
      this.master.connect(sicher); sicher.connect(ac.destination);
      // zwei Wege: Geräusche von draußen und von drinnen, je mit eigenem Dämpfer
      for (const k of ['aussen', 'innen']) {
        const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 18000;
        const g = ac.createGain(); f.connect(g); g.connect(this.master);
        this[k] = { ein: f, filter: f, gain: g };
      }
      const n = ac.sampleRate * 2, buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      this.rausch = buf;
      // Im Browser erzeugte Dauergeräusche: Lautstärke wird pro Bild nachgeführt.
      // wind, wasser, grillen, regen, regenTief und laub sind Ersatz, bis die Aufnahmen da sind.
      this.dauer.wind = this.rauschen('lowpass', 420, .5, 'aussen');
      this.dauer.wasser = this.rauschen('bandpass', 1500, .6, 'aussen');
      this.dauer.feuer = this.rauschen('bandpass', 900, .8, 'aussen');
      this.dauer.koch = this.rauschen('highpass', 3800, .5, 'innen');
      this.dauer.saege = this.rauschen('bandpass', 2400, 6, 'aussen');
      this.dauer.grillen = this.summen(4300, 'sine', 'aussen', 17);
      this.dauer.drohne = this.summen(196, 'sawtooth', 'aussen', 31, 900);
      this.dauer.roboter = this.summen(62, 'square', 'aussen', 0, 300);
      this.dauer.regen = this.rauschen('highpass', 2400, .5, 'aussen');
      this.dauer.regenTief = this.rauschen('lowpass', 800, .6, 'aussen');
      this.dauer.dach = this.rauschen('bandpass', 1500, .9, 'innen');
      this.dauer.laub = this.rauschen('bandpass', 3400, .7, 'aussen');
      // Schleifen der Aufnahmen: je ein fester Lautstärkeregler (später kommen die Abschnitte dazu)
      for (const name of BETTEN) {
        const a = AUFNAHMEN[name], g = ac.createGain(); g.gain.value = 0;
        let f = null;
        if (a.tiefpass) { f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400; f.connect(this.aussen.ein); }
        g.connect(f || this.aussen.ein);
        this.betten[name] = { name, a, gain: g, filter: f, naechst: 0, ende: 0 };
      }
      // Stimmen für Einzellaute: Hochpass, Tiefpass (Entfernung), Lautstärke, links/rechts
      for (let k = 0; k < STIMMEN; k++) {
        const ein = ac.createGain(), hp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(), g = ac.createGain();
        hp.type = 'highpass'; hp.frequency.value = 20; lp.type = 'lowpass'; lp.frequency.value = 18000; g.gain.value = 0;
        ein.connect(hp); hp.connect(lp); lp.connect(g);
        let aus = g;
        if (ac.createStereoPanner) { const p = ac.createStereoPanner(); g.connect(p); aus = p; this.stimmen.push({ ein, hp, lp, g, pan: p, frei: 0 }); }
        else this.stimmen.push({ ein, hp, lp, g, pan: null, frei: 0 });
        aus.connect(this.aussen.ein);
      }
    }
    clearTimeout(this.schlafTimer);
    this.ac.resume();
    this.an = true;
    this.master.gain.setTargetAtTime(.8, this.ac.currentTime, .3);
    if (!this.laedt) this.laden();
  }
  ausschalten() {
    this.an = false;
    if (!this.ac) return;
    this.master.gain.setTargetAtTime(0, this.ac.currentTime, .1);
    // Ganz aus: der Audio-Takt ruht (spart Rechenzeit), die Uhr bleibt stehen, Schleifen laufen nachher nahtlos weiter
    clearTimeout(this.schlafTimer);
    this.schlafTimer = setTimeout(() => { if (!this.an) this.ac.suspend(); }, 600);
  }

  // ---------------- Aufnahmen laden ----------------
  // Erst beim ersten Einschalten. Drei Dateien gleichzeitig, wichtige (Hintergrund) zuerst.
  laden() {
    this.laedt = true;
    const liste = Object.keys(AUFNAHMEN).sort((a, b) => (AUFNAHMEN[a].prio ?? 5) - (AUFNAHMEN[b].prio ?? 5));
    // Entpacken mit 24 kHz (OfflineAudioContext), sonst mit der Rate des Ausgabegeräts
    let oc = null;
    try { oc = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, RATE); } catch { oc = null; }
    const decode = (ab) => new Promise((ok, fehl) => { const p = (oc || this.ac).decodeAudioData(ab, ok, fehl); if (p && p.then) p.then(ok, fehl); });
    const eins = async (name) => {
      const a = AUFNAHMEN[name];
      try {
        const r = await fetch(PFAD + a.datei);
        if (!r.ok) throw new Error(r.status + ' ' + r.statusText);
        const roh = await decode(await r.arrayBuffer());
        this.puffer[name] = this.bearbeite(a, roh);
      } catch (e) { this.fehler.push(name + ': ' + (e?.message || e)); }
    };
    let i = 0;
    // Fehlen schon die ersten Dateien ganz (z. B. eine Kopie ohne assets/), gar nicht weiter versuchen
    const weiter = async () => { while (i < liste.length) { if (this.fehler.length >= 3 && !Object.keys(this.puffer).length) break; await eins(liste[i++]); } };
    this.geladen = Promise.all([weiter(), weiter(), weiter()]).then(() => {
      if (this.fehler.length) console.info('Ton: nicht geladen (dafür erzeugte Geräusche):', this.fehler.join(' · '));
    });
  }
  // Zuschneiden, auf Mono mischen, Lautheit angleichen. Ergebnis: { buf, stellen }
  bearbeite(a, roh) {
    const sr = roh.sampleRate, von = Math.max(0, a.von || 0);
    const s0 = Math.floor(von * sr), s1 = Math.min(roh.length, a.bis ? Math.floor(a.bis * sr) : roh.length);
    const len = Math.max(1, s1 - s0), mono = a.mono || !a.bett || roh.numberOfChannels === 1;
    const kan = mono ? 1 : Math.min(2, roh.numberOfChannels);
    const buf = this.ac.createBuffer(kan, len, sr);
    const quellen = []; for (let c = 0; c < roh.numberOfChannels; c++) quellen.push(roh.getChannelData(c));
    let summe = 0, spitze = 0, zaehl = 0;
    for (let c = 0; c < kan; c++) {
      const d = buf.getChannelData(c);
      if (mono && quellen.length > 1) { const k = 1 / quellen.length; for (let j = 0; j < len; j++) { let v = 0; for (const q of quellen) v += q[s0 + j]; d[j] = v * k; } }
      else d.set(quellen[c].subarray(s0, s1));
      for (let j = 0; j < len; j++) { const v = d[j], b = v < 0 ? -v : v; if (b > spitze) spitze = b; if (j % 3 === 0) { summe += v * v; zaehl++; } }
    }
    const rms = Math.sqrt(summe / Math.max(1, zaehl));
    // Schleifen: mittlere Lautheit 0,15 (−16,5 dB), aber die lauten Stellen (99,9 % aller Werte) höchstens 0,6,
    // damit spärliche Aufnahmen (Vogelchor, Windböen) nicht übersteuern. Einzellaute: Spitze 0,9
    let k = spitze > 1e-6 ? .9 / spitze : 1;
    if (a.bett && rms > 1e-6) {
      const fach = new Uint32Array(512);
      for (let c = 0; c < kan; c++) { const d = buf.getChannelData(c); for (let j = 0; j < len; j += 3) { const v = d[j] < 0 ? -d[j] : d[j]; fach[Math.min(511, Math.floor(v / spitze * 511))]++; } }
      let rest = zaehl * .001, f = 511;
      while (f > 0 && rest > 0) rest -= fach[f--];
      k = Math.min(.15 / rms, .6 / Math.max(1e-6, (f + 1) / 511 * spitze));
    }
    for (let c = 0; c < kan; c++) { const d = buf.getChannelData(c); for (let j = 0; j < len; j++) d[j] *= k; }
    const dauer = len / sr;
    const stellen = (a.stellen || [[von, von + dauer]]).map(([x, y]) => [Math.max(0, x - von), Math.min(dauer, y - von)]).filter(([x, y]) => y - x > .05);
    return { buf, stellen: stellen.length ? stellen : [[0, dauer]], mittel: rms * k };
  }

  // ---------------- Schleifen ----------------
  // Lautstärke einer Schleife setzen. Ist die Aufnahme noch nicht da, gibt es false zurück (dann Ersatz spielen).
  bett(name, v) {
    const b = this.betten[name];
    if (!this.puffer[name]) return false;
    this.regler(b.gain.gain, name, v * b.a.laut);
    const jetzt = this.ac.currentTime;
    if (v > .0005 || b.ende > jetzt) {
      // nächsten Abschnitt rechtzeitig einplanen; ganz stille Schleifen laufen aus und kosten nichts
      if (b.naechst < jetzt + .4 && v > .0005) this.abschnitt(b, Math.max(jetzt + .05, b.naechst));
    }
    return true;
  }
  // Ein Abschnitt der Aufnahme mit weicher Ein- und Ausblendung; der nächste beginnt, bevor dieser ausklingt.
  abschnitt(b, t0) {
    const ac = this.ac, { buf } = this.puffer[b.name], a = b.a, dauer = buf.duration;
    const xf = Math.min(a.blende || 3, dauer / 4);
    const [l0, l1] = a.abschnitt || [20, 40];
    let L, ab;
    if (a.schleife) { L = zufall(l0, l1); ab = Math.random() * dauer; }
    else { L = Math.min(dauer - .05, zufall(l0, l1)); ab = Math.random() * Math.max(0, dauer - L - .05); }
    L = Math.max(L, 2 * xf + .1);
    const src = ac.createBufferSource(); src.buffer = buf; src.loop = !!a.schleife;
    const g = ac.createGain(); g.gain.value = 0;
    g.gain.setValueCurveAtTime(EIN, t0, xf); g.gain.setValueCurveAtTime(AUS, t0 + L - xf, xf);
    src.connect(g); g.connect(b.gain);
    src.start(t0, ab); src.stop(t0 + L + .05);
    src.onended = () => g.disconnect();
    b.naechst = t0 + L - xf; b.ende = t0 + L;
  }
  // AudioParam nur nachführen, wenn sich der Wert merklich ändert (spart Einträge in der Automationsliste)
  regler(param, schluessel, v, zeit = .15) {
    v = Math.max(0, v);
    const alt = this.pegel[schluessel];
    if (alt !== undefined && Math.abs(alt - v) < Math.max(.0004, alt * .03)) return;
    this.pegel[schluessel] = v;
    param.setTargetAtTime(v, this.ac.currentTime, zeit);
  }
  setze(name, v) { this.regler(this.dauer[name].gain, 'dauer.' + name, v); }

  // ---------------- Einzellaute ----------------
  // Spielt eine Aufnahme an einer Stelle der Welt. Gibt false zurück, wenn sie (noch) nicht geladen ist.
  // o: { reich (Reichweite in Kacheln), laut (Faktor), tonhoehe (Faktor), ab (Startsekunde), wdh, ohnePause }
  spiele(name, x, y, o = {}) {
    const p = this.puffer[name];
    if (!p) return false;
    const a = AUFNAHMEN[name], ac = this.ac, jetzt = ac.currentTime;
    if (!o.ohnePause && jetzt - (this.zuletzt[name] ?? -1e9) < (a.ruhe ?? 4)) return true;
    const [hx, hy] = this.hoerer, R = o.reich || 16;
    const d = Math.hypot(x - hx, y - hy) / R;
    if (d >= 1) return true;
    const nah = (1 - d) * (1 - d), v = a.laut * (o.laut ?? 1) * nah;
    if (v < .006) return true;
    const st = this.stimmen.find(s => s.frei <= jetzt);
    if (!st) { this.statistik.verworfen++; return true; }
    this.zuletzt[name] = jetzt;
    this.statistik.gespielt[name] = (this.statistik.gespielt[name] || 0) + 1;
    // Klangfarbe: fern = dumpfer; links/rechts nach der Lage auf dem Bildschirm (isometrisch: x − y)
    const t0 = jetzt + .03;
    st.hp.frequency.setValueAtTime(a.band ? a.band[0] : 20, t0);
    st.lp.frequency.setValueAtTime(Math.min(a.band ? a.band[1] : 18000, 2200 + 16000 * nah), t0);
    if (st.pan) st.pan.pan.setValueAtTime(Math.max(-.8, Math.min(.8, ((x - hx) - (y - hy)) / (R * .9))), t0);
    st.g.gain.cancelScheduledValues(t0); st.g.gain.setValueAtTime(v, t0);
    const [w0, w1] = o.wdh || a.wdh || [1, 1], [a0, a1] = a.abstand || [.5, 1];
    const n = Math.round(zufall(w0, w1 + .49));
    const grund = o.tonhoehe ?? 1;
    let t = t0;
    for (let k = 0; k < n; k++) {
      // Stelle wählen (nicht zweimal hintereinander dieselbe), Tonhöhe leicht verschieden
      const S = p.stellen;
      let si = Math.floor(Math.random() * S.length);
      if (S.length > 1 && si === this.letzteStelle[name]) si = (si + 1) % S.length;
      this.letzteStelle[name] = si;
      const vor = .08, nach = .25;
      const sa = o.ab ?? Math.max(0, S[si][0] - vor), se = o.ab != null ? p.buf.duration : Math.min(p.buf.duration, S[si][1] + nach);
      const rate = grund * zufall(.94, 1.06), L = (se - sa) / rate;
      const src = ac.createBufferSource(); src.buffer = p.buf; src.playbackRate.value = rate;
      const g = ac.createGain(), f = Math.min(.04, L / 4), spitze = zufall(.8, 1);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(spitze, t + f);
      g.gain.setValueAtTime(spitze, t + L - f * 2); g.gain.linearRampToValueAtTime(0, t + L);
      src.connect(g); g.connect(st.ein);
      src.start(t, sa, se - sa); src.stop(t + L + .05);
      src.onended = () => g.disconnect();
      t += L + zufall(a0, a1);
    }
    st.frei = t;
    return true;
  }
  // Ort für ein Zufallsereignis in der Nähe des Hörers suchen (höchstens 14 Versuche)
  ort(wo, r) {
    const K = this.karte, [hx, hy] = this.hoerer;
    if (wo === 'hof') {
      let best = null, bd = 1e9;
      for (const h of K.hof) { const d = Math.hypot(h[0] - hx, h[1] - hy); if (d < bd) { bd = d; best = h; } }
      return best && bd < r ? [best[0] + zufall(-1.5, 1.5), best[1] + zufall(-1.5, 1.5)] : null;
    }
    for (let k = 0; k < 14; k++) {
      const w = Math.random() * Math.PI * 2, d = zufall(3, r), x = hx + Math.cos(w) * d, y = hy + Math.sin(w) * d;
      if (x < 0 || y < 0 || x >= K.W || y >= K.H) continue;
      const art = K.art[Math.floor(y) * K.W + Math.floor(x)];
      if (wo === 'wald' ? art === 6 : wo === 'wasser' ? this.feld(K.dWasser, x, y) < 1.5 : wo === 'rand' ? art !== 6 && art !== 5 && this.feld(K.dWald, x, y) < 4 : (art === 4 || art === 6 || art === 7 || art === 8)) return [x, y];
    }
    return null;
  }

  rauschen(typ, freq, q, weg) {
    const ac = this.ac, src = ac.createBufferSource(); src.buffer = this.rausch; src.loop = true;
    const f = ac.createBiquadFilter(); f.type = typ; f.frequency.value = freq; f.Q.value = q;
    const g = ac.createGain(); g.gain.value = 0;
    src.connect(f); f.connect(g); g.connect(this[weg].ein); src.start();
    return g;
  }
  summen(freq, form, weg, tremolo, tiefpass) {
    const ac = this.ac, o = ac.createOscillator(); o.type = form; o.frequency.value = freq;
    const g = ac.createGain(); g.gain.value = 0;
    let ziel = g;
    if (tiefpass) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = tiefpass; f.connect(g); ziel = f; }
    if (tremolo) { const a = ac.createGain(); a.gain.value = .5; const l = ac.createOscillator(); l.frequency.value = tremolo; const lg = ac.createGain(); lg.gain.value = .5; l.connect(lg); lg.connect(a.gain); l.start(); o.connect(a); a.connect(ziel); }
    else o.connect(ziel);
    g.connect(this[weg].ein); o.start();
    return g;
  }

  // kurzer Ton
  piep(freq, dauer, laut, form = 'sine', weg = 'aussen', wann = 0, gleit = 0) {
    if (laut < .004) return;
    const ac = this.ac, t = ac.currentTime + wann;
    const o = ac.createOscillator(); o.type = form; o.frequency.setValueAtTime(freq, t);
    if (gleit) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * gleit), t + dauer);
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + dauer);
    o.connect(g); g.connect(this[weg].ein); o.start(t); o.stop(t + dauer + .05);
  }
  // kurzes Rauschen (Schlag, Schritt, Knacken)
  knall(freq, dauer, laut, weg = 'aussen', wann = 0, typ = 'bandpass') {
    if (laut < .004) return;
    const ac = this.ac, t = ac.currentTime + wann;
    const s = ac.createBufferSource(); s.buffer = this.rausch; s.loop = true;
    const f = ac.createBiquadFilter(); f.type = typ; f.frequency.value = freq; f.Q.value = 1.2;
    const g = ac.createGain(); g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(.0008, t + dauer);
    s.connect(f); f.connect(g); g.connect(this[weg].ein); s.start(t, Math.random()); s.stop(t + dauer + .05);
  }

  // Wird einmal pro Bild aufgerufen.
  // i = { hoerer: [x, y], hoererInnen, schlaeft, zoom, dunkel, uhr, stadt, laeuft, tempo,
  //       wetter: { regen, nebel, boe, nass } | null,
  //       figuren: [{ id, art, anim, at, x, y, moving, blase, innen, fliegt, klein, taetigkeit }],
  //       feuer: [x, y] | null, kocht: [x, y] | null, teich: [x, y], ereignisse: [{ art, x, y }] }
  // ereignisse: 'faellt' (Baum kippt gleich, Aufnahme beginnt vor dem Aufprall), 'krach' (Baum liegt)
  update(i) {
    if (!this.an || !this.ac) return;
    const ac = this.ac, [hx, hy] = i.hoerer;
    this.hoerer = i.hoerer;
    const nah = (x, y, art) => { const d = Math.hypot(x - hx, y - hy) / REICHWEITE[art]; return d >= 1 ? 0 : (1 - d) * (1 - d); };
    const jetzt = ac.currentTime;
    const dt = Math.min(.1, Math.max(0, jetzt - (this.vorher ?? jetzt))); this.vorher = jetzt;
    // Dämpfung: drinnen hört man draußen dumpf und umgekehrt
    this.regler(this.aussen.filter.frequency, 'aussen.f', i.hoererInnen ? 650 : 18000, .2);
    this.regler(this.aussen.gain.gain, 'aussen.g', i.hoererInnen ? .45 : 1, .2);
    this.regler(this.innen.filter.frequency, 'innen.f', i.hoererInnen ? 18000 : 900, .2);
    this.regler(this.innen.gain.gain, 'innen.g', i.hoererInnen ? 1 : .35, .2);
    this.regler(this.master.gain, 'master', (i.schlaeft ? .2 : .8) * i.zoom, .4);

    const tag = 1 - Math.min(1, i.dunkel * 1.8), nacht = 1 - tag;
    const uhr = i.uhr ?? (tag > .5 ? 12 : 0);
    const W = i.wetter || { regen: 0, nebel: 0, boe: .2, nass: 0 };
    const regen = Math.min(1, W.regen || 0), boe = Math.max(0, (W.boe ?? .2) - .2), nebel = W.nebel || 0, nass = W.nass || 0;
    const laut = i.laeuft && i.tempo <= 4;
    // angehalten: Hintergrund leise weiter, keine Einzellaute
    const still = i.laeuft ? 1 : .5;

    // ---------------- Umgebung des Hörers ----------------
    const K = this.karte;
    const dWasser = K ? this.feld(K.dWasser, hx, hy) : Math.hypot(i.teich[0] - hx, i.teich[1] - hy);
    const dWald = K ? this.feld(K.dWald, hx, hy) : 99;
    const u = {
      tag, nacht, uhr, regen, nass, trocken: 1 - Math.min(1, regen * 2.5),
      wald: Math.max(0, 1 - dWald / 14),
      gruen: K ? this.anteil(K.gruen, hx, hy, 7) : .5,
      stadt: i.stadt ? 1 : K ? Math.min(1, this.anteil(K.stadt, hx, hy, 7) * 1.4) * .5 : 0,
      wasser: Math.max(0, 1 - dWasser / 12),
      hof: K && K.hof.some(h => Math.hypot(h[0] - hx, h[1] - hy) < 16) ? 1 : 0,
      // Morgenchor um 5 bis 8 Uhr, Abendgesang 18 bis 21:30, Amsel nach dem Regen
      morgen: glatt(4.6, 5.6, uhr) * (1 - glatt(7, 8.3, uhr)),
      abend: glatt(17.5, 18.5, uhr) * (1 - glatt(20.8, 21.8, uhr)),
      nachRegen: regen < .05 && nass > .3 ? .6 : 0,
    };

    // ---------------- Hintergrund ----------------
    // Wind: Aufnahme folgt den Böen (im Wald rauscht es mehr), sonst Rauschen als Ersatz
    const windPegel = (.14 + boe * 1.1) * (1 + .3 * u.wald);
    const windEcht = this.bett('wind', windPegel * still);
    this.setze('wind', windEcht ? 0 : .05 + .03 * Math.sin(jetzt * .21) + .02 * Math.sin(jetzt * .37) + boe * .22);
    this.setze('laub', !windEcht && boe > .15 ? (boe - .15) * .05 * (1 + .5 * Math.sin(jetzt * .9)) : 0);
    // Regen draußen; drinnen prasselt es aufs Dach (erzeugt)
    const regenEcht = this.bett('regen', Math.pow(regen, .8) * still);
    this.setze('regen', regenEcht ? 0 : W.regen * .07);
    this.setze('regenTief', regenEcht ? 0 : W.regen * .05);
    this.setze('dach', i.hoererInnen ? W.regen * .1 : 0);
    // Vögel am Tag (im Wald voll, im Dorf leiser, in der Stadt kaum; bei Regen still, im Nebel gedämpft)
    const vogel = tag * u.trocken * (1 - nebel * .6);
    const waldEcht = this.bett('wald', vogel * (.3 + .7 * Math.max(u.wald, u.gruen * .7)) * (1 - u.stadt * .6) * still);
    this.bett('chor', u.morgen * u.trocken * (.35 + .65 * Math.max(u.wald, u.gruen)) * (1 - u.stadt * .5) * still);
    // Grillen in der Nacht (auf Wiesen mehr als im Wald), bei Regen still
    const grillen = nacht * (1 - Math.min(1, regen * 2)) * (.55 + .45 * u.gruen) * (1 - u.stadt * .7);
    const grillenEcht = this.bett('grillen', grillen * still);
    this.setze('grillen', grillenEcht ? 0 : (1 - tag) * .012);
    // Bach: je näher am Wasser, desto lauter; Frösche am Wasser abends, nachts und wenn es nass ist
    const bachEcht = this.bett('bach', Math.pow(u.wasser, 1.6) * still);
    this.setze('wasser', bachEcht ? 0 : nah(i.teich[0], i.teich[1], 'wasser') * .05);
    this.bett('froesche', Math.pow(u.wasser, 1.4) * Math.min(1, nacht * .8 + u.abend * .6 + nass * .7) * (1 - regen * .6) * still);
    // Stimmengewirr: nach Menschen draußen in der Nähe (am Markt viele, im Dorf ein Murmeln), dumpfer, wenn es wenige sind
    let leute = 0;
    for (const f of i.figuren) if (f.art === 'mensch' && !f.innen && Math.abs(f.x - hx) < 10 && Math.abs(f.y - hy) < 10) leute++;
    // Am Jenaer Markt ist zur Marktzeit (7 bis 19 Uhr) immer etwas los, auch außerhalb des Bilds
    const menge = Math.max(0, Math.min(1, (leute - 2) / 10));
    const marktzeit = i.stadt ? glatt(6.5, 7.5, uhr) * (1 - glatt(19, 20.5, uhr)) : 0;
    const markt = i.stadt ? marktzeit * (.35 + .65 * menge) + (1 - marktzeit) * menge * .5 : menge * .45 * (.4 + .6 * tag);
    if (this.bett('markt', markt * still)) this.regler(this.betten.markt.filter.frequency, 'markt.f', i.stadt ? 2500 + 3000 * menge : 900 + 2000 * menge);
    // Stadt (nur am Jenaer Markt): leiser Klangteppich, nachts weniger
    this.bett('stadt', i.stadt ? (.5 + .5 * tag) * still : 0);

    this.setze('feuer', i.feuer ? nah(i.feuer[0], i.feuer[1], 'feuer') * .12 : 0);
    this.setze('koch', i.kocht ? nah(i.kocht[0], i.kocht[1], 'koch') * .06 : 0);

    // ---------------- Figuren ----------------
    let drohne = 0, roboter = 0, saege = 0;
    for (const f of i.figuren) {
      const weg = f.innen ? 'innen' : 'aussen';
      const m = this.merk.get(f.id) || {}; this.merk.set(f.id, m);
      const einmal = (name, idx, fn) => { const k = name + idx; if (m[name] !== k) { const erst = m[name] === undefined; m[name] = k; if (!erst && laut) fn(); } };
      // Wechsel der Animation (z. B. losfliegen, zu klappern anfangen): einmal beim Wechsel
      const vorAnim = m.anim; m.anim = f.anim;
      const wechsel = laut && vorAnim !== undefined && vorAnim !== f.anim;
      if (f.art === 'drohne' && f.anim !== 'laden') drohne = Math.max(drohne, nah(f.x, f.y, 'drohne'));
      if (f.art === 'roboter' && (f.moving || f.anim === 'saegen')) roboter = Math.max(roboter, nah(f.x, f.y, 'roboter'));
      if (f.anim === 'saegen') saege = Math.max(saege, nah(f.x, f.y, 'saege'));
      if (f.anim === 'hacken' || f.anim === 'spalten') einmal('hack', f.anim === 'hacken' ? Math.floor((f.at - .6) / 1.3) : Math.floor((f.at - 1.75) / 2.6), () => {
        const v = nah(f.x, f.y, 'hack');
        this.knall(f.anim === 'hacken' ? 700 : 1100, .09, v * .5, weg); this.piep(f.anim === 'hacken' ? 150 : 210, .12, v * .35, 'triangle', weg, 0, .5);
      });
      else if (f.moving && !f.fliegt && f.art !== 'drohne' && f.art !== 'bahn') einmal('schritt', Math.floor(f.at * (f.art === 'mensch' ? 3.2 : 5)), () => {
        const v = nah(f.x, f.y, 'schritt');
        this.knall(f.innen ? 320 : f.art === 'roboter' ? 180 : 1800, .05, v * (f.art === 'mensch' || f.art === 'roboter' ? .16 : .06), weg);
      });
      if (f.anim === 'spielen') einmal('lied', Math.floor(f.at * 2.4), () => {
        const v = nah(f.x, f.y, 'harmonika'), n = LIED[Math.floor(f.at * 2.4) % LIED.length], fr = 440 * Math.pow(2, n / 12);
        this.piep(fr, .5, v * .09, 'square', weg); this.piep(fr * 1.006, .5, v * .07, 'sawtooth', weg); this.piep(fr * 1.5, .4, v * .03, 'square', weg);
      });
      if (f.anim === 'doomscrollen' || f.anim === 'handy') einmal('wisch', Math.floor(f.at / 3.1), () => this.piep(1900, .05, nah(f.x, f.y, 'stimme') * .03, 'sine', weg, 0, 1.4));
      if (f.anim === 'waschen') einmal('wasch', Math.floor(f.at * 2), () => this.knall(2600, .3, nah(f.x, f.y, 'koch') * .08, weg));
      if (f.anim === 'nagen') einmal('nag', Math.floor(f.at * 5), () => this.knall(2200, .03, nah(f.x, f.y, 'tier') * .1, weg));
      // Wildschwein: Grunzen beim Wühlen und Schnüffeln (Frischlinge höher)
      if (f.art === 'wildschwein' && (f.anim === 'wuehlen' || f.anim === 'schnueffeln')) einmal('grunz', Math.floor(f.at / 3.4), () => {
        if (Math.random() < .5 && !this.spiele('grunz', f.x, f.y, { reich: 14, tonhoehe: f.klein ? 1.35 : .95, laut: f.klein ? .6 : 1 }))
          this.piep(95, .18, nah(f.x, f.y, 'tier') * .2, 'sawtooth', weg, 0, .7);
      });
      // Fuchs: beim Schnüffeln und Sitzen ab und zu bellen (nachts öfter, dann auch der heisere Schrei)
      if (f.art === 'fuchs' && (f.anim === 'schnueffeln' || f.anim === 'sitzen')) einmal('bell', Math.floor(f.at / 7), () => {
        if (Math.random() > (nacht > .5 ? .3 : .1)) return;
        if (!this.spiele(nacht > .5 && Math.random() < .4 ? 'fuchsSchrei' : 'fuchsBellen', f.x, f.y, { reich: 30 })) {
          const v = nah(f.x, f.y, 'harmonika') * .16;
          for (let k = 0; k < 3; k++) { this.piep(980 - k * 60, .16, v, 'sawtooth', weg, k * .28, .55); this.knall(1400, .12, v * .5, weg, k * .28); }
        }
      });
      // Reh: schreckt selten (Bellen), wenn es steht oder äst
      if (f.art === 'reh' && (f.anim === 'stehen' || f.anim === 'grasen')) einmal('schreck', Math.floor(f.at / 9), () => { if (Math.random() < .12) this.spiele('reh', f.x, f.y, { reich: 30 }); });
      if (f.art === 'hoernchen' && f.anim === 'schnueffeln') einmal('keck', Math.floor(f.at / 1.5), () => { const v = nah(f.x, f.y, 'tier') * .07; for (let k = 0; k < 4; k++) this.knall(3200, .03, v, weg, k * .07); });
      // Große Vögel: Flügelschlag beim Losfliegen
      if ((f.art === 'storch' || f.art === 'reiher' || f.art === 'eule') && wechsel && (f.anim === 'fliegen' || f.moving) && (f.fliegt || f.anim === 'fliegen')) {
        if (!this.spiele('fluegel', f.x, f.y, { reich: 14 }) && f.art === 'eule') { const v = nah(f.x, f.y, 'krach') * .12; this.piep(360, .35, v, 'sine', weg); this.piep(330, .6, v, 'sine', weg, .45); }
      }
      // Waldkauz: ruft nachts, wenn er sitzt
      if (f.art === 'eule' && f.anim === 'sitzen' && nacht > .3) einmal('kauz', Math.floor(f.at / 11), () => { if (Math.random() < .45) this.spiele(Math.random() < .65 ? 'kauz' : 'kauzKurz', f.x, f.y, { reich: 32 }); });
      // Storch: Klappern, sobald er damit anfängt, und ab und zu auf dem Nest
      if (f.art === 'storch' && f.anim === 'klappern' && wechsel) this.spiele('storch', f.x, f.y, { reich: 26, ohnePause: true });
      if (f.art === 'storch' && f.anim === 'stehen' && f.fliegt) einmal('klapper', Math.floor(f.at / 25), () => { if (Math.random() < .25) this.spiele('storch', f.x, f.y, { reich: 26, laut: .7 }); });
      // Hühner: Gackern beim Picken und Scharren
      if (f.art === 'huhn' && !f.innen) einmal('gack', Math.floor(f.at / 8), () => { if (Math.random() < .12) this.spiele('huhn', f.x, f.y, { reich: 14 }); });
      // Katze: Miauen beim Aufwachen und ab und zu im Sitzen, Schnurren, wenn man ganz nah ist und sie schläft
      if (f.art === 'katze') {
        if (wechsel && (vorAnim === 'schlafen' || vorAnim === 'liegen') && Math.random() < .6) this.spiele('katzeSchnurr', f.x, f.y, { reich: 10 });
        if (f.anim === 'sitzen') einmal('miau', Math.floor(f.at / 14), () => { if (Math.random() < .3) this.spiele('katze', f.x, f.y, { reich: 12 }); });
        if (f.anim === 'schlafen' || f.anim === 'liegen') einmal('schnurr', Math.floor(f.at / 6), () => this.spiele('schnurren', f.x, f.y, { reich: 5 }));
      }
      // Bahn fährt vorbei (Straßenbahn in Jena, Holzlandbahn in Lindmoor etwas tiefer)
      if (f.art === 'bahn' && f.moving && laut && nah(f.x, f.y, 'krach') > 0) this.spiele('bahn', f.x, f.y, { reich: 34, tonhoehe: i.stadt ? 1 : .85 });
      // Fahrradklingel: wer mit dem (Lasten-)Rad unterwegs ist, klingelt ab und zu
      if (f.art === 'mensch' && f.moving && f.taetigkeit && /rad\b|lastenrad|radelt|fahrrad/i.test(f.taetigkeit)) einmal('klingel', Math.floor(f.at / 12), () => { if (Math.random() < .4) this.spiele('klingel', f.x, f.y, { reich: 18 }); });
      if (f.blase && f.blase.art !== 'denk') einmal('rede', f.blase.t0, () => {
        const [fr, form] = f.blase.art === 'ki' ? [520, 'sine'] : STIMME[f.id] || [240, 'triangle'], v = nah(f.x, f.y, 'stimme') * .1;
        const n = Math.min(14, 3 + Math.floor(f.blase.text.length / 7));
        for (let k = 0; k < n; k++) this.piep(fr * (1 + ((k * 7919 + f.blase.text.charCodeAt(k % f.blase.text.length)) % 9) / 20), .07, v, form, weg, k * .1);
      });
    }
    this.setze('drohne', drohne * .025); this.setze('roboter', roboter * .04); this.setze('saege', saege * .09);

    // ---------------- Ereignisse ----------------
    for (const e of i.ereignisse || []) {
      if (!laut) continue;
      // Baum fällt: Aufnahme (Axthieb, Fallen, Aufprall) startet so, dass der Aufprall mit dem Umfallen zusammenfällt
      if (e.art === 'faellt') this.spiele('baum', e.x, e.y, { reich: REICHWEITE.krach, ohnePause: true });
      if (e.art === 'krach') {
        const v = nah(e.x, e.y, 'krach');
        if (this.puffer.baum) this.piep(70, .7, v * .25, 'sine', 'aussen', 0, .5);   // nur noch etwas Wucht unten drunter
        else { this.knall(260, 1.3, v * .7, 'aussen', 0, 'lowpass'); this.knall(1800, .5, v * .3, 'aussen', .05); this.piep(70, .7, v * .5, 'sine', 'aussen', .1, .5); }
      }
    }
    // Tropfen: einzelne helle „Plinks“ in Pfützen und Rinnen; drinnen klopft es aufs Dach
    if (laut && W.regen > .05 && Math.random() < W.regen * .35) {
      if (i.hoererInnen) this.knall(900 + Math.random() * 700, .04, .05 * W.regen, 'innen');
      else this.piep(1700 + Math.random() * 1600, .06, .014 * W.regen, 'sine', 'aussen', 0, .55);
    }
    // Ersatz, solange die Aufnahmen fehlen: Frösche bei nassem Boden, Vogelzwitschern am Tag
    if (laut && !this.puffer.kroete && W.nass > .35 && Math.random() < .02 * W.nass) {
      const v = nah(i.teich[0], i.teich[1], 'harmonika') * .09 * W.nass, fr = 170 + Math.random() * 60;
      for (let k = 0; k < 2 + Math.floor(Math.random() * 2); k++) { this.piep(fr, .11, v, 'sawtooth', 'aussen', k * .17, 1.4); this.knall(600, .06, v * .4, 'aussen', k * .17); }
    }
    if (laut && !waldEcht && vogel > .3 && Math.random() < .012 * vogel) { const fr = 2200 + Math.random() * 1800; for (let k = 0; k < 2 + Math.floor(Math.random() * 3); k++) this.piep(fr * (1 + k * .06), .09, .018 * tag, 'sine', 'aussen', k * .11, 1.25); }
    if (laut && i.feuer && Math.random() < .08) this.knall(3000, .03, nah(i.feuer[0], i.feuer[1], 'feuer') * .25);

    // ---------------- Zufallsereignisse in der Umgebung ----------------
    // Selten und verstreut: höchstens eins alle 2,5 s, jedes mit eigener Pause (ruhe), leiser, je weiter weg
    if (laut && K && dt > 0 && jetzt - (this.umgebungZuletzt ?? 0) > 2.5) {
      for (const z of UMGEBUNG) {
        if (!this.puffer[z.name]) continue;
        const p = z.pro / 60 * dt * z.wann(u);
        if (p <= 0 || Math.random() >= p) continue;
        const o = this.ort(z.wo, z.r);
        if (!o) continue;
        this.spiele(z.name, o[0], o[1], { reich: z.r * 1.6 });
        this.umgebungZuletzt = jetzt;
        break;
      }
    }
  }
}
