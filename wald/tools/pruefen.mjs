// Prüft alle sieben Tage: Wege, Überschneidungen, Zeitkonflikte. Server im Repo auf Port 8140, NODE_PATH=$(npm root -g)
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 800, height: 600 } }); p.on('console', m => m.type() !== 'log' && console.log(m.type(), m.text().slice(0, 300))); p.on('pageerror', e => console.log('FEHLER', e.message));
await p.goto(`http://localhost:${process.env.PORT || 8140}/wald/index.html#still`); await p.waitForFunction('typeof Bild!=="undefined" && Bild.G && !document.getElementById("load")', null, { timeout: 120000 });
for (const [d, l] of (await p.evaluate(() => { Uhr.pause = true; return [0, 1, 2, 3, 4, 5, 6].map(d => [d, Buch.pruefen(d).map(x => typeof x === 'string' ? x : JSON.stringify(x))]); }))) console.log(['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'][d], l.length ? '\n  ' + l.join('\n  ') : 'ohne Befund');
await br.close();
