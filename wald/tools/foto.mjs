// Bildschirmfoto: node wald/tools/foto.mjs <ziel.png> [tag 0-6] [HH:MM] [zoom] [ort|x,y in Szenenpixeln|figur:id] [breite] [hoehe] [js-ausdruck]
// Braucht einen Server im Repo: python3 -m http.server 8140 ; Port über PORT, nur bestimmte Gegenden bauen über NUR=Land,Huette. NODE_PATH=$(npm root -g)
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
const [ziel, tag = 0, zeit = '10:00', zoom = 2, wo = '', b = 1600, h = 900, js = ''] = process.argv.slice(2);
const br = await chromium.launch(), p = await br.newPage({ viewport: { width: +b, height: +h } });
p.on('console', m => console.log(m.type() === 'error' ? 'FEHLER' : '·', m.text())); p.on('pageerror', e => console.log('FEHLER', e.stack.split('\n').slice(0, 4).join(' | ')));
await p.goto(`http://localhost:${process.env.PORT || 8140}/wald/index.html${process.env.NUR ? '?nur=' + process.env.NUR : ''}#still`); await p.waitForFunction('typeof Bild!=="undefined" && Bild.T && Bild.G && !document.getElementById("load")', null, { timeout: 120000 });
await p.evaluate(([tag, zeit, zoom, wo]) => { Uhr.pause = true; Uhr.setze(+tag, Buch.sek(zeit)); Kamera.zoom = +zoom; if (wo.startsWith('figur:')) Kamera.folge(wo.slice(6)); else if (/^\d+,\d+$/.test(wo)) { [Kamera.x, Kamera.y] = wo.split(',').map(Number); Kamera.ziel = null; } else if (wo) { Kamera.auf(wo); const z = Kamera.ziel; Kamera.x = z.x; Kamera.y = z.y; Kamera.ziel = null; } Bild.fertigRechnen(); for (let i = 0; i < 6; i++) { Uhr.sprung = 1; Bild.schritt(.03); } }, [tag, zeit, zoom, wo]);
if (js) console.log('=>', JSON.stringify(await p.evaluate(js)));
await p.waitForTimeout(250); await p.screenshot({ path: ziel }); console.log('ms je Bild', await p.evaluate('Bild.ms.toFixed(1)')); await br.close();
