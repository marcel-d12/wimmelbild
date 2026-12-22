// Sonntag, 10. August 2042: Lindenfest am Vormittag auf dem Lindenplatz, um 15 Uhr Dorfrat im Saal des
// Lindenhauses. Hier stehen die Plätze, die mehrere Figuren-Dateien brauchen (Sitzordnung, Stände am Fest).
//
// Sitzordnung im Saal (Ratstisch 7..9 / 9, Hains Stuhl 10 / 9, zwei Reihen 7..10 / 11..12):
//   Nordseite:  Gerold (7, 8)  Wanda (8, 8)  Hanne (9, 8, Moderation)
//   Südseite:   Jorin (7, 10)  Aurel (8, 10)  Pit (9, 10)          Hains Stuhl (10, 9): Moos schwebt darüber
//   Reihe 11:   Kalle  Wiebke  Bernd  Ruben
//   Reihe 12:   Mira   Ines    Selma  Tilde
//   Stehend:    Tobi links an der Wand, Paul und Sanne hinten rechts

import { sitz, steh } from './plan.js';
import { im } from './haeuser.js';

const LH = (x, y) => im('lindenhaus', x, y);
const S = (x, y, blick) => sitz(LH(x, y), blick, 'sitzen', 'Im Dorfrat, Abstimmung über Hains Stimme');
export const RAT = {
  gerold: S(7, 8, LH(7, 9)), wanda: S(8, 8, LH(8, 9)), hanne: S(9, 8, LH(9, 9)),
  jorin: S(7, 10, LH(7, 9)), aurel: S(8, 10, LH(8, 9)), pit: S(9, 10, LH(9, 9)),
  kalle: S(7, 11, LH(7, 9)), wiebke: S(8, 11, LH(8, 9)), bernd: S(9, 11, LH(9, 9)), ruben: S(10, 11, LH(9, 9)),
  mira: S(7, 12, LH(7, 9)), ines: S(8, 12, LH(8, 9)), selma: S(9, 12, LH(9, 9)), tilde: S(10, 12, LH(9, 9)),
  tobi: steh(LH(6, 11), LH(8, 9), 'stehen', 'Schaut dem Dorfrat zu, an der Wand'),
  moos: LH(10, 9),
};

// Lindenfest: wer wo auf dem Platz steht (um die Linde, Tische und Kuchen)
const F = (pos, blick, was = 'Lindenfest auf dem Platz') => steh(pos, blick, 'stehen', was);
export const FEST = {
  tilde: F([32, 110], [33, 112], 'Verkauft Bienenstich auf dem Lindenfest'),
  lene: F([33, 111], [32, 110]), tobi: F([34, 111], [32, 110]),
  hanne: F([31, 113], [29, 110]), kalle: F([30, 114], [31, 113]), bernd: F([29, 115], [30, 114]),
  ruben: F([35, 113], [34, 112], 'Schenkt auf dem Lindenfest Apfelschorle aus'),
  mira: F([36, 115], [35, 113]), ines: F([37, 115], [36, 115]), aurel: F([30, 112], [29, 110], 'Steht am Rand des Lindenfests'),
};
