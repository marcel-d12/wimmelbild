// Die Woche vor der Abstimmung: Ein Durchlauf ist ein Wochentag, k = 0 ist Montag, 4. August 2042,
// k = 6 Sonntag, 10. August, der Tag der Abstimmung. Danach beginnt die Woche von vorn.
//
// Hier steht alles, was vom Wochentag abhängt und mehrere Figuren betrifft: Wetter, Schule, Stammtisch,
// Fuhrnächte, wo Tobi wohnt, welcher Baum der Wechselparzelle dran ist. Die Figuren fragen mit ctx.k.

import { WETTERTAGE } from '../world/wetter.js';
import { zeit } from '../engine/drehbuch.js';

export const TAGE = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
export const KURZ = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
export const MO = 0, DI = 1, MI = 2, DO = 3, FR = 4, SA = 5, SO = 6;

// ---- Wer wann was macht
export const schultag = (k) => k <= FR;                    // Dorfschule Montag bis Freitag
export const fuhrnacht = (k) => k === DI || k === FR;      // Nachtfuhren in die Stille Zone, Hain meldet Sturm
export const tobiBeiMira = (k) => k <= MI;                 // Montag bis Mittwoch bei Mira, sonst bei Ruben
export const stammtisch = (k) => k <= FR;                  // 19 Uhr im Gasthaus, werktags
// Gerold sitzt am Stammtisch, außer am Mittwoch (Regen, Husten). Bernd kommt nur, wenn Gerold nicht da ist.
export const geroldAmStammtisch = (k) => stammtisch(k) && k !== MI;
export const kalleAmStammtisch = (k) => stammtisch(k) && k !== DO;   // donnerstags Skat bei Bernd, seit 1998
export const arbeitstag = (k) => k <= SA;                  // Holzhof, Hofladen, Backstube: sonntags zu

// ---- Wechselparzelle im Forst: vier Fichten, Jorin fällt Montag bis Samstag eine, sonntags ist Abstimmung.
// Montag Nr. 0, Dienstag 1, Mittwoch 2, Donnerstag 3, Freitag wieder 0, Samstag 1. Jeder Baum wächst über Nacht
// eine Stufe (Setzling, jung, halb, steht), nach drei Nächten ist er wieder schlagreif; so passt die Woche ohne
// Sprünge auch über den Sonntag in den nächsten Montag.
export const FAELLT = [0, 1, 2, 3, 0, 1, 2];
export function parzellenZustand(i, k) {
  if (FAELLT[k] === i) return 'steht';
  let n = 7;
  for (let d = 1; d <= 7; d++) if (FAELLT[(k - d + 7) % 7] === i) { n = d; break; }
  return ['steht', 'setzling', 'jung', 'halb'][n] || 'steht';
}

// ---- Das Wetter der Woche (eigene Liste, damit die Übergänge zwischen den Tagen passen)
const [SONNE, REGEN, NEBEL, WIND] = WETTERTAGE;
const ohneUebergang = (tag, bis = '8:40') => tag.abschnitte.filter(a => zeit(a.von) < zeit(bis));
// Hain meldet in den Fuhrnächten Sturm, von 22:45 bis 3:30 (Loop 8:11 bis 9:20). Draußen ist es still.
const STURM = [{ von: '8:11', bis: '9:20', meldet: 'sturm' }];
export const WOCHE_WETTER = [
  { ...SONNE, beschreibung: 'Sonnig und warm, fast windstill. Am Nachmittag ein paar Schönwetterwolken.' },
  { ...SONNE, beschreibung: 'Sonnig, warm und still, auch in der Nacht. Hain meldet ab 22:45 trotzdem Sturm.', hain: STURM },
  {
    ...REGEN,
    beschreibung: 'Bedeckt. Ein Schauer am Vormittag, ein kräftiger am frühen Nachmittag, ab dem Abend Landregen. In der Nacht klart es auf, und der Westwind kommt.',
    abschnitte: [
      ...ohneUebergang(REGEN, '8:50'),
      // Übergang in den Windtag: Der Regen zieht ab, in der Nacht frischt der Westwind auf
      { von: '8:50', bis: '10:00', art: 'wolken', staerke: .15, ein: 50, aus: 0 },
      { von: '8:40', bis: '10:00', art: 'wind', staerke: .8, ein: 70, aus: 0 },
    ],
  },
  {
    ...WIND,
    beschreibung: 'Frischer Westwind mit Böen, Wolkenfelder ziehen über das Land. Gegen Mitternacht flaut der Wind ab, und über den Wiesen bildet sich Nebel.',
    abschnitte: [
      ...WIND.abschnitte.filter(a => a.art === 'wolkenzug'),
      { von: '8:20', bis: '10:00', art: 'wind', staerke: .12, ein: 60, aus: 0 },
      { von: '9:10', bis: '10:00', art: 'wolken', staerke: 0, ein: 40, aus: 0 },
      { von: '9:15', bis: '10:00', art: 'nebel', staerke: 1, ein: 40, aus: 0 },
    ],
  },
  {
    ...NEBEL,
    beschreibung: 'Dichter Nebel bis zum Vormittag, danach heiter. Die Nacht bleibt still und warm. Hain meldet ab 22:45 Sturm.',
    abschnitte: ohneUebergang(NEBEL),
    hain: STURM,
  },
  {
    ...SONNE, name: 'Hitzetag', kurz: 'Hitze', heiss: true,
    beschreibung: 'Der heißeste Tag des Jahres: 33 Grad im Schatten, kein Wölkchen, kein Wind. Erst spät am Abend kommt kühle Luft vom Bach.',
    grund: { wolken: 0, wind: .1 },
    vorhersage: 'Hitze, bis 33 Grad, kaum Wind',
  },
  { ...SONNE, beschreibung: 'Sonnig und mild, ein leichter Wind. Bestes Wetter für das Lindenfest.' },
];

// Unten auf Hains Dorfanzeige
WOCHE_WETTER.forEach((w, k) => { w.anzeigeFuss = k === SO ? 'Heute, 15 Uhr: Abstimmung im Lindenhaus' : `Abstimmung über Hains Stimme: ${k === SA ? 'morgen, 15 Uhr' : `noch ${SO - k} Tage`}`; });

// ---- Tagesanzeige: „Mittwoch, 6. August 2042 · Regen · noch 4 Tage bis zur Abstimmung“
export const datum = (k) => `${4 + k}. August 2042`;
export const bisAbstimmung = (k) => k === SO ? 'Heute: Abstimmung' : k === SA ? 'morgen ist Abstimmung' : `noch ${SO - k} Tage bis zur Abstimmung`;
export const tagName = (k, wetter) => `${TAGE[k]}, ${datum(k)}${wetter ? ' · ' + wetter.kurz : ''} · ${bisAbstimmung(k)}`;
export const tagKurz = (k, wetter) => `${KURZ[k]} ${4 + k}.8.${wetter ? ' · ' + wetter.kurz : ''}`;
