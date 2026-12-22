// Screenshot: node spiel/tools/bild.mjs <pfad ab spiel/> <ausgabe.png> [breite] [hoehe] [js-vorher]
// Erwartet python3 -m http.server 8123 im Repo.
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [pfad, out, w = 1200, h = 900, js] = process.argv.slice(2);
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('pageerror', e => console.log('FEHLER', e.stack)); p.on('console', m => console.log(m.text()));
await p.goto('http://localhost:8123/spiel/' + pfad);
await p.waitForTimeout(1500);
if (js) { console.log(JSON.stringify(await p.evaluate(js))); await p.waitForTimeout(700); }
await p.screenshot({ path: out }); await b.close();
