// The ground: a hill under each raised station, so platforms stand on high ground and lines climb between them.
// Where track runs lower than a hill it cuts through it. Pure math; heights are above the block's top.
import { buildNetwork, sample } from "./layout.js";
import { slabDist } from "./scatter.js";

const DROP = 0.45;   // ground sits this far under the rails
const FLAT = 3;      // a level top round each station
const SPREAD = 1.6;  // hill radius beyond the top, per unit of height
const SIDE = 0.7;    // slope of a cutting's sides
const CELL = 3, REACH = 9;
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

export function makeTerrain(net) {
  const hills = net.stations.filter((s) => s.pos[1] > 0.5)
    .map((s) => ({ x: s.pos[0], z: s.pos[2], h: s.pos[1] - DROP, r: 3 + s.pos[1] * SPREAD }));
  const grid = new Map();
  for (const p of Object.values(net.lines)) for (let s = 0; s <= p.length; s += 0.3) {
    const q = sample(p, s).p, k = `${Math.floor(q[0] / CELL)},${Math.floor(q[2] / CELL)}`;
    (grid.get(k) ?? grid.set(k, []).get(k)).push(q);
  }
  return (x, z) => {
    let h = 0;
    for (const k of hills) h = Math.max(h, k.h * (1 - smooth((Math.hypot(x - k.x, z - k.z) - FLAT) / k.r)));
    h *= smooth((-slabDist(x, z) - 1) / 6); // level for the last unit, so the hills meet the block edge flat
    if (h <= 0) return 0;
    const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL), n = Math.ceil(REACH / CELL);
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++)
      for (const q of grid.get(`${cx + i},${cz + j}`) ?? []) {
        const d = Math.hypot(q[0] - x, q[2] - z);
        if (d < REACH) h = Math.min(h, q[1] - DROP + Math.max(0, d - 1) * SIDE);
      }
    return Math.max(0, h);
  };
}

export const heightAt = makeTerrain(buildNetwork());
