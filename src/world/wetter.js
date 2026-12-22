// Das Wetter: Jeder Tag (Durchlauf) hat einen eigenen Wetterplan. Wetter ist reine Daten.
//
// Ein Wettertag:
//   {
//     id: 'regen', name: 'Regentag', kurz: 'Regen',      // kurz steht in der Uhr: „Tag 2 · Regen“
//     grund: { wolken: .55, wind: .3 },                   // Grundwerte für den ganzen Tag (0 bis 1)
//     abschnitte: [                                       // Zeitabschnitte, weich ein- und ausgeblendet
//       { von: '1:30', bis: '2:22', art: 'regen', staerke: .6 },
//     ],
//   }
//
// Arten: regen, nebel, wind, wolken, wolkenzug (ziehende Wolkenschatten über dem Boden).
// Ein Abschnitt blendet seinen Wert innerhalb von [von, bis] weich ein (ein: Sekunden, Standard je Art)
// und vor dem Ende wieder aus (aus: Sekunden). Mehrere Abschnitte derselben Art werden der Reihe nach
// verrechnet; so kann ein späterer Abschnitt den Wind auch wieder abflauen lassen (staerke kleiner als grund).
// Vor jedem Regen ziehen von allein Wolken auf, und der Boden wird nass und trocknet langsam wieder
// (auch über die Nacht in den nächsten Tag hinein). Der Regentank füllt sich mit dem Regen.
//
// In den Tagesabläufen steht das Wetter als ctx.wetter zur Verfügung:
//   ctx.wetter.id                 'sonne' | 'regen' | 'nebel' | 'wind'
//   ctx.wetter.regnet('4:40')     regnet es um T+4:40? (true/false)
//   ctx.wetter.neblig(t), ctx.wetter.windig(t)
//   ctx.wetter.uhr('1:30')        Uhrzeit dazu als Text ('8:28'), für die minutengenaue Vorhersage
//   ctx.wetter.ansage()           „8:28 bis 10:06, 14:00 bis 16:22 und ab 18:24“ (alle Schauer des Tages)
//   ctx.wetter.morgen()           derselbe Steckbrief für den nächsten Tag (Vorhersage)
//   ctx.wetter.gestern()          derselbe Steckbrief für den Vortag (z. B. die Nachtfuhre der Karawane)
//   ctx.wetter.bei(t)             alle Werte: { regen, nebel, wind, wolken, wolkenzug, nass, tank, phase, boe }

import { zeit } from '../engine/drehbuch.js';

export const WETTERTAGE = [
  {
    id: 'sonne', name: 'Sonnig', kurz: 'Sonne',
    beschreibung: 'Sonnig und warm, fast windstill. Am Nachmittag ein paar Schönwetterwolken.',
    grund: { wolken: 0, wind: .2 },
    abschnitte: [],
  },
  {
    id: 'regen', name: 'Regentag', kurz: 'Regen',
    beschreibung: 'Bedeckt. Ein Schauer am Vormittag, ein kräftiger am frühen Nachmittag, ab dem Abend Landregen bis in die Nacht.',
    grund: { wolken: .5, wind: .3 },
    abschnitte: [
      // Nach der klaren Nacht ziehen am Morgen die Wolken auf, der Wind frischt auf
      { von: '0:00', bis: '0:55', art: 'wolken', staerke: 0, ein: 0, aus: 55 },
      { von: '0:00', bis: '0:55', art: 'wind', staerke: .2, ein: 0, aus: 55 },
      { von: '1:30', bis: '2:22', art: 'regen', staerke: .6 },
      { von: '4:25', bis: '5:40', art: 'regen', staerke: 1, ein: 12, aus: 14 },
      { von: '6:28', bis: '8:50', art: 'regen', staerke: .45, ein: 16, aus: 20 },
      { von: '2:30', bis: '4:20', art: 'wolken', staerke: .35, ein: 30, aus: 30 },   // zwischen den Schauern wird es heller
      { von: '1:30', bis: '2:22', art: 'wind', staerke: .45 },
      { von: '4:25', bis: '5:40', art: 'wind', staerke: .55 },
      // Übergang in den nächsten Tag: Nach der Regennacht klart es auf, Nebel bildet sich, der Wind schläft ein
      { von: '8:50', bis: '10:00', art: 'wolken', staerke: .2, ein: 50, aus: 0 },
      { von: '8:50', bis: '10:00', art: 'wind', staerke: .12, ein: 50, aus: 0 },
      { von: '9:15', bis: '10:00', art: 'nebel', staerke: 1, ein: 40, aus: 0 },
    ],
  },
  {
    id: 'nebel', name: 'Nebelmorgen', kurz: 'Nebel',
    beschreibung: 'Strahlungsnebel nach der Regennacht, bis zum Vormittag. Danach heiter und mild.',
    grund: { wolken: 0, wind: .12 },
    abschnitte: [
      { von: '0:00', bis: '2:30', art: 'nebel', staerke: 1, ein: 0, aus: 60 },
      { von: '0:00', bis: '2:40', art: 'wolken', staerke: .2, ein: 0, aus: 40 },
      // Übergang in den Windtag: In der Nacht frischt der Westwind auf
      { von: '8:40', bis: '10:00', art: 'wind', staerke: .8, ein: 70, aus: 0 },
      { von: '8:40', bis: '10:00', art: 'wolken', staerke: .15, ein: 70, aus: 0 },
    ],
  },
  {
    id: 'wind', name: 'Windtag', kurz: 'Wind',
    beschreibung: 'Frischer Westwind mit Böen, Wolkenfelder ziehen über das Land. Gegen Mitternacht flaut der Wind ab.',
    grund: { wolken: .15, wind: .8 },
    abschnitte: [
      { von: '0:30', bis: '9:10', art: 'wolkenzug', staerke: .85, ein: 30, aus: 40 },
      { von: '8:20', bis: '10:00', art: 'wind', staerke: .2, ein: 60, aus: 0 },     // gegen Mitternacht Flaute
      { von: '9:10', bis: '10:00', art: 'wolken', staerke: 0, ein: 40, aus: 0 },
    ],
  },
];

const EIN = { regen: 10, nebel: 20, wind: 20, wolken: 25, wolkenzug: 25 };
const AUS = { regen: 12, nebel: 30, wind: 25, wolken: 25, wolkenzug: 25 };
const glatt = (k) => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);

// Wie stark ist ein Abschnitt zum Zeitpunkt t? 0 außerhalb, 1 in der Mitte, weich dazwischen.
function rampe(a, t) {
  const v = zeit(a.von), b = zeit(a.bis), ein = a.ein ?? EIN[a.art] ?? 10, aus = a.aus ?? AUS[a.art] ?? 10;
  if (t < v || t > b) return 0;
  return Math.min(ein ? glatt((t - v) / ein) : 1, aus ? glatt((b - t) / aus) : 1);
}

function rohwerte(tag, t) {
  const g = tag.grund || {};
  const w = { regen: g.regen || 0, nebel: g.nebel || 0, wind: g.wind ?? .2, wolken: g.wolken || 0, wolkenzug: g.wolkenzug || 0 };
  let vorRegen = 0;
  for (const a of tag.abschnitte) {
    const k = rampe(a, t);
    if (a.art === 'regen') {
      // Wolken ziehen eine halbe Minute vor dem Regen auf und bleiben noch etwas
      const vorher = rampe({ ...a, von: zeit(a.von) - 30, bis: zeit(a.bis) + 25, ein: 30, aus: 30 }, t);
      vorRegen = Math.max(vorRegen, vorher * (.8 + .2 * (a.staerke ?? 1)));
    }
    if (k > 0) w[a.art] = w[a.art] + ((a.staerke ?? 1) - w[a.art]) * k;
  }
  w.wolken = Math.max(w.wolken, vorRegen);
  return w;
}

// Alles, was sich aufsummiert (Nässe, Tankstand, Drehwinkel der Windräder), wird einmal pro Sekunde
// vorberechnet. Nässe und Tank laufen über die Tagesgrenze weiter: Tag k beginnt, wie Tag k-1 aufgehört hat.
// Eine Szene darf eine eigene Liste von Wettertagen mitbringen (das neue Lindmoor: eine Woche mit sieben Tagen);
// die Tabellen werden je Liste einmal berechnet.
const L = 600;
const TABELLEN = new WeakMap();
function tabellen(TAGE) {
  if (TABELLEN.has(TAGE)) return TABELLEN.get(TAGE);
  const N = TAGE.length;
  const out = TAGE.map(() => ({ nass: new Float32Array(L + 1), tank: new Float32Array(L + 1), phase: new Float32Array(L + 1), roh: [] }));
  let nass = 0, tank = .45;
  for (let runde = 0; runde < 3; runde++) {
    for (let k = 0; k < N; k++) {
      const tag = TAGE[k], o = out[k];
      let phase = 0;
      for (let t = 0; t <= L; t++) {
        const w = rohwerte(tag, t);
        if (runde === 2) o.roh[t] = w;
        o.nass[t] = nass; o.tank[t] = tank; o.phase[t] = phase;
        // nass wird schnell, trocknet langsam (bei Wolken und Nebel noch langsamer)
        nass = Math.min(1, nass + w.regen * .05);
        if (w.regen < .05) nass = Math.max(0, nass - .0028 * (1 - w.wolken * .55) * (1 - w.nebel * .8));
        tank = Math.max(.15, Math.min(1, tank + w.regen * .006 - .00035));
        phase += .35 + 2.6 * w.wind;
      }
    }
  }
  TABELLEN.set(TAGE, out);
  return out;
}

const lerp = (arr, t) => { const i = Math.max(0, Math.min(L - 1, Math.floor(t))), f = Math.max(0, Math.min(1, t - i)); return arr[i] + (arr[i + 1] - arr[i]) * f; };

// Uhrzeit (Text) zu einer Loop-Zeit, aus der Tageslicht-Tabelle der Welt
export function uhrzeit(t, tabelle) {
  t = zeit(t);
  let a = tabelle[0], b = tabelle[tabelle.length - 1];
  for (let i = 1; i < tabelle.length; i++) if (t <= tabelle[i].t) { a = tabelle[i - 1]; b = tabelle[i]; break; }
  const u = (a.uhr + (b.uhr - a.uhr) * (t - a.t) / Math.max(1e-6, b.t - a.t)) % 24;
  const h = Math.floor(u), m = Math.floor((u - h) * 60 + 1e-6);
  return `${h}:${String(m).padStart(2, '0')}`;
}

// Wetter für Durchlauf k (wird in ctx.wetter gesteckt). tage: eigene Liste der Szene, sonst WETTERTAGE.
// Ein Wettertag kann außerdem `hain: [{ von, bis, meldet: 'sturm' }]` haben: Dann meldet Hain in diesem Fenster
// Sturm, egal wie das echte Wetter ist (bei(t).hain === 'sturm', die Dorfanzeige zeigt es), und `vorhersage: '…'`
// ersetzt den Satz, den wetter.vorhersage() sonst bildet.
export function wetterFuer(k, tageslicht, tage = WETTERTAGE) {
  const N = tage.length;
  const v = ((k % N) + N) % N;
  const tag = tage[v], tab = tabellen(tage)[v];
  const hain = (tag.hain || []).map(h => [zeit(h.von), zeit(h.bis), h.meldet]);
  const bei = (t) => {
    t = Math.max(0, Math.min(L, zeit(t)));
    const i = Math.floor(t), f = t - i, a = tab.roh[i], b = tab.roh[Math.min(L, i + 1)];
    const m = (k) => a[k] + (b[k] - a[k]) * f;
    const wind = m('wind');
    return {
      regen: m('regen'), nebel: m('nebel'), wind, wolken: m('wolken'), wolkenzug: m('wolkenzug'),
      nass: lerp(tab.nass, t), tank: lerp(tab.tank, t), phase: lerp(tab.phase, t),
      // Böen: wind schwankt um bis zu ±25 %, gleichmäßig und vorhersagbar
      boe: wind * (.82 + .14 * Math.sin(t * .63) + .1 * Math.sin(t * 1.71 + 1.3) + .06 * Math.sin(t * 3.1)),
      hain: hain.length ? hain.find(([a, b]) => t >= a && t < b)?.[2] || null : null,
    };
  };
  const schauer = tag.abschnitte.filter(a => a.art === 'regen').map(a => [zeit(a.von), zeit(a.bis)]);
  const uhr = (t) => uhrzeit(t, tageslicht);
  return {
    id: tag.id, name: tag.name, kurz: tag.kurz, beschreibung: tag.beschreibung, plan: tag,
    bei,
    regnet: (t, schwelle = .15) => bei(t).regen > schwelle,
    neblig: (t, schwelle = .3) => bei(t).nebel > schwelle,
    windig: (t, schwelle = .5) => bei(t).wind > schwelle,
    schauer, uhr,
    // Das Wetter von morgen (für Vorhersagen: „morgen ab 8:28 Regen“)
    morgen: () => wetterFuer(k + 1, tageslicht, tage),
    // Das Wetter von gestern (für Figuren, deren Nacht in den nächsten Tag hineinreicht, z.B. die Karawane)
    gestern: () => wetterFuer(k - 1, tageslicht, tage),
    // Meldet Hain zur Zeit t etwas anderes als das echte Wetter? ('sturm' oder null)
    hainMeldet: (t) => bei(t).hain,
    // Kurze Vorhersage in Worten, wie sie Bernd und die KIs ansagen
    vorhersage: () => {
      if (tag.vorhersage) return tag.vorhersage;
      const nb = tag.abschnitte.find(x => x.art === 'nebel');
      if (schauer.length) return `Regen ${ansage()}`;
      if (nb) return `Nebel bis ${uhr(nb.bis)}, danach Sonne`;
      if ((tag.grund.wind ?? 0) >= .6) return 'Westwind, Böen bis sieben Beaufort, trocken';
      return 'Sonne, trocken, schwacher Wind';
    },
    // „8:28 bis 10:07, 14:00 bis 16:22 und ab 18:24“
    ansage,
  };
  function ansage() {
    return schauer.map(([a, b], i) => i === schauer.length - 1 && b > 480 ? `ab ${uhr(a)}` : `${uhr(a)} bis ${uhr(b)}`).join(', ').replace(/, ([^,]*)$/, ' und $1');
  }
}
