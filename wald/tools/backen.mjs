// Backt das Standbild: node wald/tools/backen.mjs (Server im Repo auf Port 8140, NODE_PATH=$(npm root -g))
// Schreibt wald/gebacken/*.png und stand.json (Prüfwerte und alle Wege der Woche). Danach prüft es, ob der Trockenlauf genau passt.
import { createRequire } from 'module'; import { deflateSync, crc32 as c32 } from 'zlib'; import { mkdirSync, writeFileSync } from 'fs'; import { fileURLToPath } from 'url'; import { dirname, join } from 'path';
const { chromium } = createRequire(import.meta.url)('playwright'), ziel = join(dirname(fileURLToPath(import.meta.url)), '..', 'gebacken'); mkdirSync(ziel, { recursive: true });
const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 800, height: 600 } }), url = `http://localhost:${process.env.PORT || 8140}/wald/index.html`;
p.on('console', m => console.log(m.type() === 'error' ? 'FEHLER' : '·', m.text())); p.on('pageerror', e => console.log('FEHLER', e.message));
const bereit = () => p.waitForFunction('typeof Bild!=="undefined" && Bild.G && !document.getElementById("load")', null, { timeout: 240000 });
await p.goto(url + '?frisch#still'); await bereit(); await p.evaluate(() => { Uhr.pause = true; Bild.fertigRechnen(); });
const hole = async f => Buffer.from(await p.evaluate(`(() => { const a = (${f})(), b = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); return btoa(s); })()`), 'base64');
function png(name, w, h, k, d) {
  const z = w * k, o = Buffer.alloc((z + 1) * h), F = [1, 2, 4], t = F.map(() => Buffer.alloc(z));
  for (let y = 0; y < h; y++) { let best = 0, bs = 1e18; F.forEach((f, q) => { let s = 0; const T = t[q]; for (let x = 0; x < z; x++) { const i = y * z + x, a = x >= k ? d[i - k] : 0, b = y ? d[i - z] : 0, c = y && x >= k ? d[i - z - k] : 0; let v; if (f === 1) v = a; else if (f === 2) v = b; else { const e = a + b - c, pa = Math.abs(e - a), pb = Math.abs(e - b), pc = Math.abs(e - c); v = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; } const r = d[i] - v & 255; T[x] = r; s += r < 128 ? r : 256 - r; } if (s < bs) { bs = s; best = q; } }); o[y * (z + 1)] = F[best]; t[best].copy(o, y * (z + 1) + 1); }
  const stueck = (n, b) => { const c = Buffer.concat([Buffer.from(n), b]), l = Buffer.alloc(4), r = Buffer.alloc(4); l.writeUInt32BE(b.length); r.writeUInt32BE(c32(c) >>> 0); return Buffer.concat([l, c, r]); }, kopf = Buffer.alloc(13); kopf.writeUInt32BE(w); kopf.writeUInt32BE(h, 4); kopf[8] = 8; kopf[9] = k === 3 ? 2 : 0;
  const b = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), stueck('IHDR', kopf), stueck('IDAT', deflateSync(o, { level: 9 })), stueck('IEND', Buffer.alloc(0))]); writeFileSync(join(ziel, name), b); console.log(name, (b.length / 1e6).toFixed(2), 'MB');
}
const [W, H] = await p.evaluate('[Orte.W, Orte.H]'), n = W * H;
png('farbe.png', W, H, 3, await hole('() => { const c = Bild.G.t.col, o = new Uint8Array(c.length * 3); for (let i = 0; i < c.length; i++) { o[i * 3] = c[i] >> 16; o[i * 3 + 1] = c[i] >> 8; o[i * 3 + 2] = c[i]; } return o; }'));
png('tiefe.png', W, H, 3, await hole('() => { const c = Bild.G.t.dep, f = Bild.G.t.face, o = new Uint8Array(c.length * 3); for (let i = 0; i < c.length; i++) { o[i * 3] = c[i] >> 8; o[i * 3 + 1] = c[i]; o[i * 3 + 2] = f[i]; } return o; }'));
png('nummer.png', W, H, 3, await hole('() => { const c = Bild.G.t.id, o = new Uint8Array(c.length * 3); for (let i = 0; i < c.length; i++) { o[i * 3] = c[i] >> 8; o[i * 3 + 1] = c[i]; } return o; }'));
png('schatten.png', W >> 1, H >> 1, 1, await hole('() => Licht.sch'));
const HN = await p.evaluate('Bild.G.h.HN'); png('hoehe.png', HN, HN * 8, 1, await hole('() => { const h = Bild.G.h, l = [h.hoch, h.tief, h.laubH, h.laubT], m = h.HN * h.HN, o = new Uint8Array(m * 8); l.forEach((a, k) => { for (let i = 0; i < m; i++) { o[k * 2 * m + i] = a[i] >> 8; o[(k * 2 + 1) * m + i] = a[i]; } }); return o; }'));
const st = await p.evaluate(() => { for (let d = 0; d < 7; d++) for (const id of Buch.folge) if (Buch.figuren[id].art !== 'stimme') Buch.bahn(id, d); const wege = {}; for (const [k, v] of Weg.cache) if (v) wege[k] = v.map(q => q.map(x => typeof x === 'number' ? Math.round(x * 100) / 100 : x)); return { netz: Weg.kennung(), id: Szene.stand.id, saat: Szene.stand.saat, stempel: Baeume.folge, HN: Bild.G.h.HN, H0: Bild.G.h.H0, HR: Bild.G.h.HR, wege }; });
writeFileSync(join(ziel, 'stand.json'), JSON.stringify(st)); console.log('stand.json', Object.keys(st.wege).length, 'Wege');
await p.goto('about:blank'); await p.goto(url + '#still'); await bereit(); console.log(/frisch/.test(p.url()) ? 'FEHLER: Gebackenes passt nicht zum Code' : 'Trockenlauf passt'); await br.close();
