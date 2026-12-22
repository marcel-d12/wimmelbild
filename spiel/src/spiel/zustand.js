// Spielstand: eine einfache JSON-Struktur, gespeichert im Browser.
export const SCHLUESSEL = 'lindmoor-neunte-stimme-1';
export const TAGE = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
export const WETTER = ['sonne', 'sonne', 'regen', 'wind', 'nebel', 'heiss', 'sonne'];
export const WETTERTEXT = { sonne: 'Sonne, 24 Grad', regen: 'Regen bis 19 Uhr, 17 Grad', wind: 'Windig, 20 Grad', nebel: 'Morgennebel, dann heiter', heiss: 'Hitze, 33 Grad' };
export const neu = (name, look) => ({
  v: 1, name, look, tag: 0, min: 480, geld: 30, inv: {}, herz: {}, geredet: {}, getroffen: {}, geschenkt: {}, gehoert: {}, klein: {}, auftraege: {}, spuren: {}, flags: {}, tiere: {},
  moebel: { rundtisch: 1, stuhl: 1 }, kammer: null, beete: Array.from({ length: 6 }, () => null), gesammelt: {}, haltung: {}, besprochen: {}, ort: 'halt', x: 10, y: 4, ri: 1, tempo: 1, log: [],
});
export const S = { d: null };
export function speichern() { try { localStorage.setItem(SCHLUESSEL, JSON.stringify(S.d)); return true; } catch { return false; } }
export function laden() { try { const t = localStorage.getItem(SCHLUESSEL); const d = t && JSON.parse(t); return d && d.v === 1 ? d : null; } catch { return null; } }
export function loeschen() { try { localStorage.removeItem(SCHLUESSEL); } catch { /* egal */ } }
export const uhr = (m) => { m = Math.floor(m) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.floor(m / 10) % 6) + '0'; };
export const datum = (tag) => { const t = 4 + tag, m = t > 31 ? 'September' : 'August'; return `${t > 31 ? t - 31 : t}. ${m} 2042`; };
export const wetter = () => WETTER[S.d.tag % 7];
export const regnet = () => wetter() === 'regen' && S.d.min > 434 && S.d.min < 1140;
export const herzen = (id) => Math.min(5, Math.floor((S.d.herz[id] || 0) / 20));
export const fuhrnacht = () => S.d.tag < 7 && (S.d.tag === 1 || S.d.tag === 3) && S.d.min >= 1275;
