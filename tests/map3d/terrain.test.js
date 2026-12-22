import { test } from "node:test";
import assert from "node:assert/strict";
import { buildNetwork, sample } from "../../js/map3d/layout.js";
import { heightAt } from "../../js/map3d/terrain.js";
import { SLAB } from "../../js/map3d/scatter.js";

const net = buildNetwork();

test("the ground rises under raised stations, close to platform level", () => {
  for (const s of net.stations.filter((s) => s.pos[1] > 1)) {
    const g = heightAt(s.pos[0], s.pos[2]);
    assert.ok(g > s.pos[1] - 1.2 && g < s.pos[1], `${s.id}: ground ${g.toFixed(2)} under ${s.pos[1]}`);
  }
});

test("the ground never comes up through the track", () => {
  for (const p of Object.values(net.lines)) for (let s = 0; s <= p.length; s += 0.3) {
    const q = sample(p, s).p;
    assert.ok(heightAt(q[0], q[2]) <= Math.max(0, q[1] - 0.35), `ground over track at ${q[0].toFixed(1)},${q[2].toFixed(1)}`);
  }
});

test("the ground is flat at the edge of the block and never below it", () => {
  for (let x = SLAB.cx - SLAB.w / 2; x <= SLAB.cx + SLAB.w / 2; x += 2) {
    assert.equal(heightAt(x, SLAB.cz - SLAB.d / 2 + 0.5), 0);
    assert.equal(heightAt(x, SLAB.cz + SLAB.d / 2 - 0.5), 0);
  }
  for (let x = -60; x < 60; x += 3) for (let z = -40; z < 40; z += 3) assert.ok(heightAt(x, z) >= 0);
});
