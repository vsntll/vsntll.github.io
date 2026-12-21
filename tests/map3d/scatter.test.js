import { test } from "node:test";
import assert from "node:assert/strict";
import { SLAB, slabDist } from "../../js/map3d/scatter.js";

test("the block outline is negative inside, zero on the edge, positive outside", () => {
  assert.ok(slabDist(SLAB.cx, SLAB.cz) < 0);
  assert.ok(Math.abs(slabDist(SLAB.cx + SLAB.w / 2, SLAB.cz)) < 1e-9);
  assert.ok(slabDist(SLAB.cx, SLAB.cz + SLAB.d / 2 + 1) > 0);
  assert.ok(slabDist(SLAB.cx + SLAB.w / 2 - 1, SLAB.cz + SLAB.d / 2 - 1) > 0, "rounded corner is cut off");
});
