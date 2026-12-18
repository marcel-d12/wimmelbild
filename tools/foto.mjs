// Screenshot ohne Browserfenster: node tools/foto.mjs '#jorin,t67,p' /tmp/bild.png [breite] [hoehe] [zoomstufen, negativ = herauszoomen]
// Erwartet einen Server auf http://localhost:8123 (python3 -m http.server 8123)
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [hash = '', out = '/tmp/bild.png', w = 900, h = 600, plus = 0] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
const fehler = [];
p.on('pageerror', e => fehler.push(e.message));
await p.goto('http://localhost:8123/index.html' + hash);
await p.waitForTimeout(1800);
await p.keyboard.press('h');
for (let i = 0; i < Math.abs(+plus); i++) await p.keyboard.press(+plus < 0 ? '-' : '+');
await p.waitForTimeout(400);
await p.screenshot({ path: out });
if (fehler.length) console.log('Fehler:', fehler.join('\n'));
await b.close();
