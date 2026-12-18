// Ton: alles wird im Browser erzeugt (WebAudio), es gibt keine Sounddateien.
// Man hört immer vom Standpunkt des „Hörers“ aus: Beim Verfolgen ist das die Figur selbst,
// sonst die Bildmitte. Was weiter weg ist, ist leiser; wer im Haus ist, hört draußen gedämpft.

const REICHWEITE = { hack: 34, schritt: 9, stimme: 14, feuer: 11, wasser: 13, drohne: 9, roboter: 14, saege: 26, harmonika: 30, koch: 8, krach: 60, tier: 12 };
const STIMME = { jorin: [150, 'triangle'], mira: [290, 'triangle'], moos: [720, 'sine'], bruno: [105, 'square'] };
const LIED = [0, 3, 5, 7, 5, 3, 0, -2, 0, 3, 7, 10, 7, 5, 3, 5]; // Halbtöne über a'

export class Ton {
  constructor() { this.an = false; this.merk = new Map(); this.dauer = {}; }

  einschalten() {
    if (!this.ac) {
      const ac = this.ac = new (window.AudioContext || window.webkitAudioContext)();
      this.master = ac.createGain(); this.master.gain.value = 0; this.master.connect(ac.destination);
      // zwei Wege: Geräusche von draußen und von drinnen, je mit eigenem Dämpfer
      for (const k of ['aussen', 'innen']) {
        const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 18000;
        const g = ac.createGain(); f.connect(g); g.connect(this.master);
        this[k] = { ein: f, filter: f, gain: g };
      }
      const n = ac.sampleRate * 2, buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      this.rausch = buf;
      // Dauergeräusche: Lautstärke wird pro Bild nachgeführt
      this.dauer.wind = this.rauschen('lowpass', 420, .5, 'aussen');
      this.dauer.wasser = this.rauschen('bandpass', 1500, .6, 'aussen');
      this.dauer.feuer = this.rauschen('bandpass', 900, .8, 'aussen');
      this.dauer.koch = this.rauschen('highpass', 3800, .5, 'innen');
      this.dauer.saege = this.rauschen('bandpass', 2400, 6, 'aussen');
      this.dauer.grillen = this.summen(4300, 'sine', 'aussen', 17);
      this.dauer.drohne = this.summen(196, 'sawtooth', 'aussen', 31, 900);
      this.dauer.roboter = this.summen(62, 'square', 'aussen', 0, 300);
      // Wetter: Regenrauschen (hell und dumpf), Prasseln aufs Dach (nur drinnen), Böen im Laub
      this.dauer.regen = this.rauschen('highpass', 2400, .5, 'aussen');
      this.dauer.regenTief = this.rauschen('lowpass', 800, .6, 'aussen');
      this.dauer.dach = this.rauschen('bandpass', 1500, .9, 'innen');
      this.dauer.laub = this.rauschen('bandpass', 3400, .7, 'aussen');
    }
    this.ac.resume();
    this.an = true;
    this.master.gain.setTargetAtTime(.8, this.ac.currentTime, .3);
  }
  ausschalten() { this.an = false; if (this.ac) this.master.gain.setTargetAtTime(0, this.ac.currentTime, .1); }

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
  setze(name, v) { this.dauer[name].gain.setTargetAtTime(Math.max(0, v), this.ac.currentTime, .15); }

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
  // i = { hoerer: [x, y], hoererInnen, schlaeft, zoom, dunkel, laeuft, tempo, wetter: { regen, nebel, boe, nass } | null, figuren: [{ id, art, anim, at, x, y, moving, blase, innen, fliegt }], feuer: [x, y] | null, kocht: [x, y] | null, teich: [x, y], ereignisse: [{ art, x, y }] }
  update(i) {
    if (!this.an || !this.ac) return;
    const ac = this.ac, [hx, hy] = i.hoerer;
    const nah = (x, y, art) => { const d = Math.hypot(x - hx, y - hy) / REICHWEITE[art]; return d >= 1 ? 0 : (1 - d) * (1 - d); };
    const jetzt = ac.currentTime;
    // Dämpfung: drinnen hört man draußen dumpf und umgekehrt
    this.aussen.filter.frequency.setTargetAtTime(i.hoererInnen ? 650 : 18000, jetzt, .2);
    this.aussen.gain.gain.setTargetAtTime(i.hoererInnen ? .45 : 1, jetzt, .2);
    this.innen.filter.frequency.setTargetAtTime(i.hoererInnen ? 18000 : 900, jetzt, .2);
    this.innen.gain.gain.setTargetAtTime(i.hoererInnen ? 1 : .35, jetzt, .2);
    this.master.gain.setTargetAtTime((i.schlaeft ? .2 : .8) * i.zoom, jetzt, .4);

    const tag = 1 - Math.min(1, i.dunkel * 1.8);
    // Wetter (aus dem Wetterplan): Wind folgt den Böen, Regen rauscht draußen und prasselt drinnen aufs Dach
    const W = i.wetter || { regen: 0, nebel: 0, boe: .2, nass: 0 };
    const boe = Math.max(0, W.boe - .2);
    this.setze('wind', .05 + .03 * Math.sin(jetzt * .21) + .02 * Math.sin(jetzt * .37) + boe * .22);
    this.setze('laub', boe > .15 ? (boe - .15) * .05 * (1 + .5 * Math.sin(jetzt * .9)) : 0);
    this.setze('regen', W.regen * .07);
    this.setze('regenTief', W.regen * .05);
    this.setze('dach', i.hoererInnen ? W.regen * .1 : 0);
    this.setze('grillen', (1 - tag) * .012);
    this.setze('wasser', nah(i.teich[0], i.teich[1], 'wasser') * .05);
    this.setze('feuer', i.feuer ? nah(i.feuer[0], i.feuer[1], 'feuer') * .12 : 0);
    this.setze('koch', i.kocht ? nah(i.kocht[0], i.kocht[1], 'koch') * .06 : 0);
    let drohne = 0, roboter = 0, saege = 0;
    const laut = i.laeuft && i.tempo <= 4;

    for (const f of i.figuren) {
      const weg = f.innen ? 'innen' : 'aussen';
      const m = this.merk.get(f.id) || {}; this.merk.set(f.id, m);
      const einmal = (name, idx, fn) => { const k = name + idx; if (m[name] !== k) { const erst = m[name] === undefined; m[name] = k; if (!erst && laut) fn(); } };
      if (f.art === 'drohne' && f.anim !== 'laden') drohne = Math.max(drohne, nah(f.x, f.y, 'drohne'));
      if (f.art === 'roboter' && (f.moving || f.anim === 'saegen')) roboter = Math.max(roboter, nah(f.x, f.y, 'roboter'));
      if (f.anim === 'saegen') saege = Math.max(saege, nah(f.x, f.y, 'saege'));
      if (f.anim === 'hacken' || f.anim === 'spalten') einmal('hack', f.anim === 'hacken' ? Math.floor((f.at - .6) / 1.3) : Math.floor((f.at - 1.75) / 2.6), () => {
        const v = nah(f.x, f.y, 'hack');
        this.knall(f.anim === 'hacken' ? 700 : 1100, .09, v * .5, weg); this.piep(f.anim === 'hacken' ? 150 : 210, .12, v * .35, 'triangle', weg, 0, .5);
      });
      else if (f.moving && !f.fliegt && f.art !== 'drohne') einmal('schritt', Math.floor(f.at * (f.art === 'mensch' ? 3.2 : 5)), () => {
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
      if (f.anim === 'wuehlen' || f.anim === 'schnueffeln') einmal('grunz', Math.floor(f.at / 2.3), () => { if (f.art === 'wildschwein') this.piep(95, .18, nah(f.x, f.y, 'tier') * .2, 'sawtooth', weg, 0, .7); });
      // Fuchs: heiseres Bellen (drei kurze, abfallende Rufe) beim Schnüffeln und Sitzen, leises Fiepen beim Betteln
      if (f.art === 'fuchs' && (f.anim === 'schnueffeln' || f.anim === 'sitzen')) einmal('bell', Math.floor(f.at / 6.5), () => {
        const v = nah(f.x, f.y, 'harmonika') * .16;
        for (let k = 0; k < 3; k++) { this.piep(980 - k * 60, .16, v, 'sawtooth', weg, k * .28, .55); this.knall(1400, .12, v * .5, weg, k * .28); }
      });
      if (f.art === 'reh' && f.anim === 'stehen') einmal('fiep', Math.floor(f.at / 5), () => this.piep(1500, .18, nah(f.x, f.y, 'tier') * .08, 'sine', weg, 0, 1.3));
      if (f.art === 'hoernchen' && f.anim === 'schnueffeln') einmal('keck', Math.floor(f.at / 1.5), () => { const v = nah(f.x, f.y, 'tier') * .07; for (let k = 0; k < 4; k++) this.knall(3200, .03, v, weg, k * .07); });
      if (f.art === 'eule' && f.fliegt) einmal('huh', Math.floor(f.at / 4), () => { const v = nah(f.x, f.y, 'krach') * .12; this.piep(360, .35, v, 'sine', weg); this.piep(330, .6, v, 'sine', weg, .45); });
      if (f.blase && f.blase.art !== 'denk') einmal('rede', f.blase.t0, () => {
        const [fr, form] = f.blase.art === 'ki' ? [520, 'sine'] : STIMME[f.id] || [240, 'triangle'], v = nah(f.x, f.y, 'stimme') * .1;
        const n = Math.min(14, 3 + Math.floor(f.blase.text.length / 7));
        for (let k = 0; k < n; k++) this.piep(fr * (1 + ((k * 7919 + f.blase.text.charCodeAt(k % f.blase.text.length)) % 9) / 20), .07, v, form, weg, k * .1);
      });
    }
    this.setze('drohne', drohne * .025); this.setze('roboter', roboter * .04); this.setze('saege', saege * .09);

    for (const e of i.ereignisse || []) {
      if (!laut) continue;
      if (e.art === 'krach') { const v = nah(e.x, e.y, 'krach'); this.knall(260, 1.3, v * .7, 'aussen', 0, 'lowpass'); this.knall(1800, .5, v * .3, 'aussen', .05); this.piep(70, .7, v * .5, 'sine', 'aussen', .1, .5); }
    }
    // Tropfen: einzelne helle „Plinks“ in Pfützen und Rinnen; drinnen klopft es aufs Dach
    if (laut && W.regen > .05 && Math.random() < W.regen * .35) {
      if (i.hoererInnen) this.knall(900 + Math.random() * 700, .04, .05 * W.regen, 'innen');
      else this.piep(1700 + Math.random() * 1600, .06, .02 * W.regen, 'sine', 'aussen', 0, .55);
    }
    // Frösche: wenn der Boden nass ist, quaken sie am Teich (zwei, drei kurze, knarrende Rufe)
    if (laut && W.nass > .35 && Math.random() < .02 * W.nass) {
      const v = nah(i.teich[0], i.teich[1], 'harmonika') * .09 * W.nass, fr = 170 + Math.random() * 60;
      for (let k = 0; k < 2 + Math.floor(Math.random() * 2); k++) { this.piep(fr, .11, v, 'sawtooth', 'aussen', k * .17, 1.4); this.knall(600, .06, v * .4, 'aussen', k * .17); }
    }
    // Vögel am Tag (bei Regen still, im Nebel selten), Feuerknacken
    const vogel = tag * (1 - Math.min(1, W.regen * 2.5)) * (1 - W.nebel * .7);
    if (laut && vogel > .3 && Math.random() < .012 * vogel) { const fr = 2200 + Math.random() * 1800; for (let k = 0; k < 2 + Math.floor(Math.random() * 3); k++) this.piep(fr * (1 + k * .06), .09, .018 * tag, 'sine', 'aussen', k * .11, 1.25); }
    if (laut && i.feuer && Math.random() < .08) this.knall(3000, .03, nah(i.feuer[0], i.feuer[1], 'feuer') * .25);
  }
}
