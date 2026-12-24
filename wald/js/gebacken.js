'use strict';
/* Fertig gemaltes Standbild laden, damit die Seite auch auf dem Handy in Sekunden da ist. Erzeugt wird es mit
   node wald/tools/backen.mjs, und zwar nach jeder Änderung an Land, Bäumen, Hütte, Platz oder Teich.
   Die Dateien sind echte PNGs, werden aber von Hand entpackt, weil Farbkorrektur und Kopierschutz mancher Browser
   beim Weg über ein Canvas einzelne Werte verfälschen. Passt das Gebackene nicht zum Code, baut die Seite alles neu (?frisch). */
const Gebacken = (() => {
  const ORT = 'gebacken/';
  async function png(name) {
    const r = await fetch(ORT + name); if (!r.ok) throw new Error(name); const b = new Uint8Array(await r.arrayBuffer()), v = new DataView(b.buffer); let p = 8, w, h, k; const teile = [];
    while (p < b.length) { const n = v.getUint32(p), t = String.fromCharCode(b[p + 4], b[p + 5], b[p + 6], b[p + 7]); if (t === 'IHDR') { w = v.getUint32(p + 8); h = v.getUint32(p + 12); k = b[p + 17] === 2 ? 3 : 1; } if (t === 'IDAT') teile.push(b.subarray(p + 8, p + 8 + n)); p += 12 + n; }
    const roh = new Uint8Array(await new Response(new Blob(teile).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()), z = w * k, o = new Uint8Array(z * h);
    for (let y = 0; y < h; y++) { const f = roh[y * (z + 1)], s = y * (z + 1) + 1, d = y * z, u = d - z; if (f === 0) o.set(roh.subarray(s, s + z), d); else if (f === 1) for (let x = 0; x < z; x++) o[d + x] = roh[s + x] + (x >= k ? o[d + x - k] : 0); else if (f === 2) for (let x = 0; x < z; x++) o[d + x] = roh[s + x] + (y ? o[u + x] : 0); else if (f === 4) for (let x = 0; x < z; x++) { const a = x >= k ? o[d + x - k] : 0, c = y ? o[u + x] : 0, e = y && x >= k ? o[u + x - k] : 0, q = a + c - e, pa = Math.abs(q - a), pb = Math.abs(q - c), pc = Math.abs(q - e); o[d + x] = roh[s + x] + (pa <= pb && pa <= pc ? a : pb <= pc ? c : e); } else throw new Error('Filter ' + f); }
    return o;
  }
  async function laden() {
    if (/[?&](frisch|nur)/.test(location.search) || typeof DecompressionStream === 'undefined') return null;
    try {
      const q = await fetch(ORT + 'stand.json'); if (!q.ok) return null; const st = await q.json(), [a, b, c, d, e] = await Promise.all(['farbe.png', 'tiefe.png', 'nummer.png', 'schatten.png', 'hoehe.png'].map(png)), n = Orte.W * Orte.H, col = new Uint32Array(n), dep = new Int16Array(n), id = new Uint16Array(n), face = new Uint8Array(n);
      for (let i = 0, j = 0; i < n; i++, j += 3) { col[i] = a[j] << 16 | a[j + 1] << 8 | a[j + 2]; dep[i] = b[j] << 8 | b[j + 1]; face[i] = b[j + 2]; id[i] = c[j] << 8 | c[j + 1]; }
      const m = st.HN * st.HN, H = [0, 1, 2, 3].map(k => { const o = new Int16Array(m); for (let i = 0; i < m; i++) o[i] = e[(k * 2) * m + i] << 8 | e[(k * 2 + 1) * m + i]; return o; });
      if (Szene.da('Baeume')) Baeume.folge = st.stempel;
      return { col, dep, id, face, schatten: d, hoehe: { hoch: H[0], tief: H[1], laubH: H[2], laubT: H[3], HN: st.HN, H0: st.H0, HR: st.HR }, netz: st.netz, wege: Object.entries(st.wege), passt: () => Szene.stand.id === st.id && Szene.stand.saat === st.saat };
    } catch (e) { console.warn('Gebackenes Bild fehlt:', e.message); return null; }
  }
  // Nur die Prüfwerte und Wege, ohne Bilddaten: für die Seite, wenn der Helfer malt
  async function stand() { try { const q = await fetch(ORT + 'stand.json'); if (!q.ok) return null; const st = await q.json(); if (Szene.da('Baeume')) Baeume.folge = st.stempel; return { col: new Uint32Array(1), dep: new Int16Array(1), id: new Uint16Array(1), face: new Uint8Array(1), hoehe: null, netz: st.netz, wege: Object.entries(st.wege), passt: () => Szene.stand.id === st.id && Szene.stand.saat === st.saat }; } catch (e) { return null; } }
  return { laden, stand };
})();
