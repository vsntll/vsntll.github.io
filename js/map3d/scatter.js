// The diorama block's outline. Pure math.
// The block's top: a rounded rectangle round the whole network.
export const SLAB = { cx: 3, cz: 0, w: 136, d: 86, r: 10, top: -0.14, depth: 7 };

export const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };

// Signed distance to the block's outline (negative inside).
export function slabDist(x, z) {
  const qx = Math.abs(x - SLAB.cx) - (SLAB.w / 2 - SLAB.r), qz = Math.abs(z - SLAB.cz) - (SLAB.d / 2 - SLAB.r);
  return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - SLAB.r;
}
