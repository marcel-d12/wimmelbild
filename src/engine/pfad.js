// A*-Wegsuche auf dem Gitter (8 Richtungen, keine Ecken abschneiden).
// Gibt eine Liste von Kachelmitten [[x+.5, y+.5], ...] zurück, inkl. Start und Ziel.

export function findPath(grid, from, to) {
  const { w, h, blocked } = grid;
  const sx = Math.floor(from[0]), sy = Math.floor(from[1]);
  const tx = Math.floor(to[0]), ty = Math.floor(to[1]);
  const free = (x, y) => x >= 0 && y >= 0 && x < w && y < h && !blocked[y * w + x];
  const key = (x, y) => y * w + x;
  if (sx === tx && sy === ty) return [[from[0], from[1]], [tx + .5, ty + .5]];
  const open = new Map(), came = new Map(), gS = new Map();
  const hfn = (x, y) => { const dx = Math.abs(x - tx), dy = Math.abs(y - ty); return Math.max(dx, dy) + 0.414 * Math.min(dx, dy); };
  const k0 = key(sx, sy);
  gS.set(k0, 0); open.set(k0, hfn(sx, sy));
  const closed = new Set();
  const dirs = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  let found = false, guard = 0;
  while (open.size && guard++ < 20000) {
    let cur = -1, best = Infinity;
    for (const [k, f] of open) if (f < best) { best = f; cur = k; }
    open.delete(cur);
    if (cur === key(tx, ty)) { found = true; break; }
    closed.add(cur);
    const cx = cur % w, cy = (cur / w) | 0;
    for (const [dx, dy, c] of dirs) {
      const nx = cx + dx, ny = cy + dy;
      const nk = key(nx, ny);
      const isTarget = nx === tx && ny === ty;
      if (!isTarget && !free(nx, ny)) continue;
      if (dx && dy && (!free(cx + dx, cy) || !free(cx, cy + dy))) continue;
      if (closed.has(nk)) continue;
      const g = gS.get(cur) + c;
      if (g < (gS.get(nk) ?? Infinity)) {
        gS.set(nk, g); came.set(nk, cur); open.set(nk, g + hfn(nx, ny));
      }
    }
  }
  if (!found) return null;
  const out = [];
  let k = key(tx, ty);
  while (k !== undefined) { out.push([(k % w) + .5, ((k / w) | 0) + .5]); k = came.get(k); }
  out.reverse();
  out[0] = [from[0], from[1]];
  return out;
}

export const pathLength = (pts) => {
  let L = 0;
  for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return L;
};

// Position auf dem Pfad nach Strecke s
export function along(pts, s) {
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (s <= l || i === pts.length - 1) {
      const t = l ? Math.min(1, s / l) : 1;
      return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, dx: b[0] - a[0], dy: b[1] - a[1] };
    }
    s -= l;
  }
  const p = pts[pts.length - 1];
  return { x: p[0], y: p[1], dx: 0, dy: 0 };
}
