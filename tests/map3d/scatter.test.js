import { test } from "node:test";
import assert from "node:assert/strict";
import { buildNetwork, sample } from "../../js/map3d/layout.js";
import { scatter, slabDist } from "../../js/map3d/scatter.js";

const net = buildNetwork();
const trees = scatter(net, { count: 220, clear: 1.4, margin: 1.5, seed: 1 });
const track = Object.values(net.lines).flatMap((p) => { const out = []; for (let s = 0; s <= p.length; s += 0.5) out.push(sample(p, s).p); return out; });

test("places nearly all the trees asked for", () => {
  assert.ok(trees.length >= 200, `only ${trees.length}`);
});

test("everything sits on the block, clear of its edge", () => {
  for (const t of trees) assert.ok(slabDist(t.x, t.z) <= -1.5, `${t.x},${t.z}`);
});

test("nothing stands on the track", () => {
  for (const t of trees) for (const p of track) assert.ok(Math.hypot(t.x - p[0], t.z - p[2]) >= 1.4, `tree at ${t.x.toFixed(1)},${t.z.toFixed(1)}`);
});

test("nothing stands within 3 of a station", () => {
  for (const t of trees) for (const s of net.stations) assert.ok(Math.hypot(t.x - s.pos[0], t.z - s.pos[2]) >= 3);
});

test("same seed, same layout; another seed, another layout", () => {
  assert.deepEqual(scatter(net, { count: 220, clear: 1.4, margin: 1.5, seed: 1 }), trees);
  assert.notDeepEqual(scatter(net, { count: 220, clear: 1.4, margin: 1.5, seed: 2 }), trees);
});

test("every item gets a 0..1 variety value", () => {
  for (const t of trees) assert.ok(t.v >= 0 && t.v < 1);
});
