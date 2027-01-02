// The town around the railway: a street grid, a little center by each station, houses further out, parks at the edge. Pure math.
import { sample } from "./layout.js";
import { SLAB, slabDist, hash } from "./scatter.js";
import { heightAt } from "./terrain.js";
import { projects } from "../data/projects.js";
import { toWorld } from "./layout.js";

export const BLOCK = 9;       // street spacing
const ROAD = 0.8;             // half a street plus pavement
const CELL = 3;

// Ground kept free for the stadiums (drawn by js/venue.js and decor.js).
export const VENUES = projects.filter((p) => p.venue).map((p) => { const [x, z] = toWorld([p.venue.x, p.venue.y]); return { x, z, w: 10.7, d: 6.6, kind: p.venue.kind }; });
const onVenue = (x, z, r) => VENUES.some((v) => Math.abs(x - v.x) < v.w / 2 + r && Math.abs(z - v.z) < v.d / 2 + r);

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
  // A grid a little larger than the block, centered on it; the edge clips what falls off.
  // Inner streets are nudged off the even grid, so blocks come in different sizes.
  const nx = Math.ceil(SLAB.w / BLOCK) + 1, nz = Math.ceil(SLAB.d / BLOCK) + 1;
  const x0 = SLAB.cx - (nx * BLOCK) / 2, z0 = SLAB.cz - (nz * BLOCK) / 2;
  const nudge = (k, n, seed) => (k > 0 && k < n ? (hash(k + seed, seed) - 0.5) * 3.4 : 0);
  const xs = Array.from({ length: nx + 1 }, (_, i) => x0 + i * BLOCK + nudge(i, nx, 0.37));
  const zs = Array.from({ length: nz + 1 }, (_, j) => z0 + j * BLOCK + nudge(j, nz, 0.71));
  const roads = [], buildings = [], trees = [];

  // Streets, one block at a time; a block of street that would cross ground-level track is left out.
  const roadOk = (ax, az, bx, bz) => {
    for (let f = 0; f <= 1.0001; f += 0.025) {
      const x = ax + (bx - ax) * f, z = az + (bz - az) * f;
      if (slabDist(x, z) > -1.2 || onVenue(x, z, 0.9) || !clear(x, z, 1.1, true)) return false;
    }
    return true;
  };
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
    const x = xs[i], z = zs[j];
    if (j < nz && roadOk(x, z, x, zs[j + 1])) roads.push({ x0: x, z0: z, x1: x, z1: zs[j + 1] });
    if (i < nx && roadOk(x, z, xs[i + 1], z)) roads.push({ x0: x, z0: z, x1: xs[i + 1], z1: z });
  }

  // A footprint fits if its corners, edges and middle are on the block, off the track and away from stations.
  const fits = (b) => {
    const c = Math.cos(b.rot), s = Math.sin(b.rot);
    for (const u of [-1, 0, 1]) for (const v of [-1, 0, 1]) {
      const x = b.x + (u * b.w / 2) * c - (v * b.d / 2) * s, z = b.z + (u * b.w / 2) * s + (v * b.d / 2) * c;
      if (slabDist(x, z) > -1.2 || onVenue(x, z, 0.3) || !clear(x, z, 1.1) || nearest(x, z) < 3.2) return false;
    }
    return true;
  };
  const put = (b) => Math.min(b.w, b.d) >= 0.9 && fits(b) && buildings.push(b);
  const tree = (x, z) => slabDist(x, z) < -1.2 && !onVenue(x, z, 0.8) && clear(x, z, 0.9) && nearest(x, z) > 3 && trees.push({ x, z, v: hash(x * 3.1, z * 1.7) });

  const H = Math.PI / 2;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const bx = xs[i] + ROAD, bz = zs[j] + ROAD, sw = xs[i + 1] - xs[i] - 2 * ROAD, sd = zs[j + 1] - zs[j] - 2 * ROAD;
    const mx = bx + sw / 2, mz = bz + sd / 2, d = nearest(mx, mz), v = hash(i + 0.3, j + 0.7), r = (k) => hash(mx + k, mz - k);
    const wide = sw >= sd, long = Math.max(sw, sd), short = Math.min(sw, sd);
    const park = (n) => { for (let k = 0; k < n; k++) tree(bx + 0.6 + r(k) * (sw - 1.2), bz + 0.6 + r(k + 9) * (sd - 1.2)); };
    if (d < BLOCK * 1.2) {
      if (v < 0.4) {
        // Four tall buildings, each its own height.
        for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
          const x = bx + (sw / 2) * (a + 0.5), z = bz + (sd / 2) * (b + 0.5);
          put({ x, z, w: sw / 2 - 1.1 - r(a + 2 * b) * 0.8, d: sd / 2 - 1.1 - r(a + 2 * b + 4) * 0.8, h: 1.3 + hash(x, z) * 3.4, rot: 0, kind: "tower", v: hash(z, x) });
        }
      } else if (v < 0.7) {
        // One big tower on a little square of trees.
        put({ x: mx, z: mz, w: sw * 0.5, d: sd * 0.5, h: 2.4 + r(1) * 2.4, rot: 0, kind: "tower", v });
        for (const [a, b] of [[0.12, 0.12], [0.88, 0.12], [0.12, 0.88], [0.88, 0.88]]) tree(bx + sw * a, bz + sd * b);
      } else {
        // Two long slabs side by side.
        for (const k of [-1, 1]) {
          const off = (short / 4) * k, w = long - 1.4, dd = short / 2 - 1.1;
          put({ x: wide ? mx : mx + off, z: wide ? mz + off : mz, w: wide ? w : dd, d: wide ? dd : w, h: 1.5 + r(k) * 1.6, rot: 0, kind: "tower", v: r(k + 3) });
        }
      }
    } else if (d < BLOCK * 2.6) {
      if (v < 0.12) park(9);
      else if (v < 0.3) {
        // A pair of low apartment blocks.
        for (const k of [-1, 1]) put({ x: wide ? mx + (sw / 4) * k : mx, z: wide ? mz : mz + (sd / 4) * k, w: wide ? sw / 2 - 1.2 : sw - 1.6, d: wide ? sd - 1.6 : sd / 2 - 1.2, h: 1.1 + r(k) * 0.7, rot: 0, kind: "tower", v: r(k + 5) });
      } else if (v < 0.55) {
        // Terraces: rows of narrow houses along the two long sides, a strip of garden between.
        const n = Math.max(2, Math.floor(long / 2.4)), lot = long / n, dep = Math.min(1.4, short / 2 - 0.6);
        for (const side of [-1, 1]) for (let k = 0; k < n; k++) {
          const along = -long / 2 + lot * (k + 0.5), across = (short / 2 - dep / 2 - 0.2) * side, w = lot - 0.3;
          put({ x: mx + (wide ? along : across), z: mz + (wide ? across : along), w, d: dep, h: 1 + r(k * side) * 0.6, rot: wide ? 0 : H, kind: "house", v: r(k + side * 7) });
        }
        if (short > 4) tree(mx, mz);
      } else {
        // Detached houses, as many as fit, each its own size.
        const ca = Math.max(2, Math.round(sw / 2.7)), cb = Math.max(2, Math.round(sd / 2.7)), la = sw / ca, lb = sd / cb;
        for (let a = 0; a < ca; a++) for (let b = 0; b < cb; b++) {
          const x = bx + la * (a + 0.5), z = bz + lb * (b + 0.5), k = a * 7 + b;
          if (ca > 2 && cb > 2 && a > 0 && b > 0 && a < ca - 1 && b < cb - 1) { tree(x, z); continue; }
          const facesX = (a === 0 || a === ca - 1) && b > 0 && b < cb - 1;
          const w = Math.min(1 + r(k) * 0.9, (facesX ? lb : la) - 0.5), dd = Math.min(0.9 + r(k + 1) * 0.6, (facesX ? la : lb) - 0.5);
          put({ x, z, w, d: dd, h: 0.9 + r(k + 3) * 0.6, rot: facesX ? H : 0, kind: "house", v: r(k + 4) });
        }
        tree(bx + 0.1, bz + 0.1); tree(bx + sw - 0.1, bz + sd - 0.1);
      }
    } else {
      // Outskirts: parks, and now and then a farmhouse with a barn.
      park(5 + Math.floor(v * 6));
      if (v > 0.6) {
        put({ x: mx - sw * 0.15, z: mz, w: 1.5 + r(2) * 0.6, d: 1.2, h: 1.1, rot: 0, kind: "house", v });
        put({ x: mx + sw * 0.2, z: mz + sd * 0.1, w: 1.4, d: 2.2 + r(3) * 0.8, h: 1.3, rot: 0, kind: "house", v: r(4) });
      }
    }
  }
  return { roads, buildings, trees };
}
