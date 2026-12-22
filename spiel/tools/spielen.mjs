// Spiel im Browser starten und Schritte ausführen: node spiel/tools/spielen.mjs <ausgabeordner> <schritte.mjs> [breite] [hoehe]
// schritte.mjs exportiert default async ({ p, bild }) => {…}; bild('name') macht ein Foto. Erwartet python3 -m http.server 8123 im Repo.
import { createRequire } from 'module'; import { pathToFileURL } from 'url'; import { resolve } from 'path';
const { chromium } = createRequire(import.meta.url)('playwright');
const [aus, datei, w = 1280, h = 800] = process.argv.slice(2);
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: +w, height: +h }, hasTouch: +w < 700 });
let fehler = 0; p.on('pageerror', e => { fehler++; console.log('FEHLER', e.stack.slice(0, 900)); }); p.on('console', m => { if (m.type() === 'error') console.log('KONSOLE', m.text()); });
const bild = async (n) => { await p.waitForTimeout(350); await p.screenshot({ path: `${aus}/${n}.png` }); };
p.setDefaultTimeout(6000); await p.goto('http://localhost:8123/spiel/index.html'); await p.waitForSelector('#titel button', { timeout: 60000 });
await (await import(pathToFileURL(resolve(datei)))).default({ p, bild }); console.log('Fehler:', fehler); await b.close();
