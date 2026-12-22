// The town around the railway: a street grid, a little center by each station, houses further out, parks at the edge. Pure math.
import { sample } from "./layout.js";
import { SLAB, slabDist, hash } from "./scatter.js";
import { heightAt } from "./terrain.js";

export const BLOCK = 9;       // street spacing
const ROAD = 0.8;             // half a street plus pavement
const CELL = 3;

// Track samples in a coarse grid, so "is this spot clear of the track" stays cheap.
function trackIndex(net) {
  const grid = new Map();
  for (const p of Object.values(net.lines)) for (let s = 0; s <= p.length; s += 0.4) {
    const q = sample(p, s).p, k = `${Math.floor(q[0] / CELL)},${Math.floor(q[2] / CELL)}`;
    (grid.get(k) ?? grid.set(k, []).get(k)).push(q);
  }
  // True when nothing within r of (x, z); with groundOnly, track high enough above the ground to pass under is ignored.
  return (x, z, r, groundOnly = false) => {
    const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL), n = Math.ceil(r / CELL);
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++)
      for (const q of grid.get(`${cx + i},${cz + j}`) ?? []) if ((!groundOnly || q[1] - heightAt(q[0], q[2]) < 1.2) && Math.hypot(q[0] - x, q[2] - z) <= r) return false;
    return true;
  };
}

export function planTown(net) {
  const clear = trackIndex(net);
  const nearest = (x, z) => Math.min(...net.stations.map((s) => Math.hypot(x - s.pos[0], z - s.pos[2])));
  // A grid a little larger than the block, centred on it; the edge clips what falls off.
  const nx = Math.ceil(SLAB.w / BLOCK) + 1, nz = Math.ceil(SLAB.d / BLOCK) + 1;
  const x0 = SLAB.cx - (nx * BLOCK) / 2, z0 = SLAB.cz - (nz * BLOCK) / 2;
  const roads = [], buildings = [], trees = [];

  // Streets, one block at a time; a block of street that would cross ground-level track is left out.
  const roadOk = (ax, az, bx, bz) => {
    for (let f = 0; f <= 1.0001; f += 0.025) {
      const x = ax + (bx - ax) * f, z = az + (bz - az) * f;
      if (slabDist(x, z) > -1.2 || !clear(x, z, 1.1, true)) return false;
    }
    return true;
  };
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
    const x = x0 + i * BLOCK, z = z0 + j * BLOCK;
    if (j < nz && roadOk(x, z, x, z + BLOCK)) roads.push({ x0: x, z0: z, x1: x, z1: z + BLOCK });
    if (i < nx && roadOk(x, z, x + BLOCK, z)) roads.push({ x0: x, z0: z, x1: x + BLOCK, z1: z });
  }

  // A footprint fits if its corners, edges and middle are on the block, off the track and away from stations.
  const fits = (b) => {
    const c = Math.cos(b.rot), s = Math.sin(b.rot);
    for (const u of [-1, 0, 1]) for (const v of [-1, 0, 1]) {
      const x = b.x + (u * b.w / 2) * c - (v * b.d / 2) * s, z = b.z + (u * b.w / 2) * s + (v * b.d / 2) * c;
      if (slabDist(x, z) > -1.2 || !clear(x, z, 1.1) || nearest(x, z) < 3.2) return false;
    }
    return true;
  };
  const put = (b) => fits(b) && buildings.push(b);
  const tree = (x, z) => slabDist(x, z) < -1.2 && clear(x, z, 0.9) && nearest(x, z) > 3 && trees.push({ x, z, v: hash(x * 3.1, z * 1.7) });

  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const bx = x0 + i * BLOCK + ROAD, bz = z0 + j * BLOCK + ROAD, size = BLOCK - 2 * ROAD;
    const mx = bx + size / 2, mz = bz + size / 2, d = nearest(mx, mz), v = hash(i + 0.3, j + 0.7);
    if (d < BLOCK * 1.2) {
      // Town center: four tall buildings.
      const lot = size / 2;
      for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const x = bx + lot * (a + 0.5), z = bz + lot * (b + 0.5), h = 1.4 + hash(x, z) * 2.4;
        put({ x, z, w: lot - 1.1, d: lot - 1.1, h, rot: 0, kind: "tower", v: hash(z, x) });
      }
    } else if (d < BLOCK * 2.6) {
      // Houses round the edge of the block, facing the street; a garden tree in the middle.
      const lot = size / 3;
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
        const x = bx + lot * (a + 0.5), z = bz + lot * (b + 0.5);
        if (a === 1 && b === 1) { tree(x, z); continue; }
        const facesX = a !== 1 && b === 1;
        put({ x, z, w: 1.5, d: 1.2, h: 1 + hash(x, z) * 0.5, rot: facesX ? Math.PI / 2 : 0, kind: "house", v: hash(z, x) });
      }
      tree(bx + 0.1, bz + 0.1); tree(bx + size - 0.1, bz + size - 0.1);
    } else {
      // Outskirts: a park, sometimes with a farmhouse.
      for (let k = 0; k < 7; k++) tree(bx + 0.6 + hash(i * 7 + k, j) * (size - 1.2), bz + 0.6 + hash(j * 5 + k, i) * (size - 1.2));
      if (v > 0.7) put({ x: mx, z: mz, w: 1.8, d: 1.3, h: 1.1, rot: 0, kind: "house", v });
    }
  }
  return { roads, buildings, trees };
}
