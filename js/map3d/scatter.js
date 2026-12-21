// Where scenery can go: on the diorama block, off the track and away from stations. Pure math.
import { sample } from "./layout.js";

// The block's top: a rounded rectangle round the whole network.
export const SLAB = { cx: 3, cz: 0, w: 136, d: 86, r: 10, top: -0.14, depth: 7 };

export const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };

// Signed distance to the block's outline (negative inside).
export function slabDist(x, z) {
  const qx = Math.abs(x - SLAB.cx) - (SLAB.w / 2 - SLAB.r), qz = Math.abs(z - SLAB.cz) - (SLAB.d / 2 - SLAB.r);
  return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - SLAB.r;
}

const CELL = 4;
const key = (x, z) => `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;

// Up to `count` spots, each at least `clear` from track and other spots, 3 from stations, `margin` inside the edge.
export function scatter(net, { count, clear, margin, seed }) {
  const grid = new Map(), add = (x, z) => { const k = key(x, z); (grid.get(k) ?? grid.set(k, []).get(k)).push([x, z]); };
  const near = (x, z, r) => {
    const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL), n = Math.ceil(r / CELL);
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++)
      for (const [px, pz] of grid.get(`${cx + i},${cz + j}`) ?? []) if (Math.hypot(px - x, pz - z) < r) return true;
    return false;
  };
  for (const p of Object.values(net.lines)) for (let s = 0; s <= p.length; s += 0.5) { const q = sample(p, s).p; add(q[0], q[2]); }
  for (const st of net.stations) for (let a = 0; a < 6.28; a += 0.5) for (const r of [0, 1, 2]) add(st.pos[0] + Math.cos(a) * r, st.pos[2] + Math.sin(a) * r);

  const out = [], taken = new Map(), took = (x, z, r) => {
    const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL), n = Math.ceil(r / CELL);
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++)
      for (const [px, pz] of taken.get(`${cx + i},${cz + j}`) ?? []) if (Math.hypot(px - x, pz - z) < r) return true;
    return false;
  };
  for (let i = 0; i < count * 30 && out.length < count; i++) {
    const x = SLAB.cx + (hash(i, seed) - 0.5) * SLAB.w, z = SLAB.cz + (hash(seed, i + 0.5) - 0.5) * SLAB.d;
    if (slabDist(x, z) > -margin || near(x, z, Math.max(clear, 1)) || took(x, z, clear * 0.8)) continue;
    if (net.stations.some((s) => Math.hypot(x - s.pos[0], z - s.pos[2]) < 3)) continue;
    out.push({ x, z, v: hash(x * 3.1, z * 1.7) });
    const k = key(x, z); (taken.get(k) ?? taken.set(k, []).get(k)).push([x, z]);
  }
  return out;
}
