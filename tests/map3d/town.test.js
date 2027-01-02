import { test } from "node:test";
import assert from "node:assert/strict";
import { buildNetwork, sample } from "../../js/map3d/layout.js";
import { planTown, BLOCK, VENUES } from "../../js/map3d/town.js";
import { slabDist } from "../../js/map3d/scatter.js";
import { heightAt } from "../../js/map3d/terrain.js";

const net = buildNetwork();
const town = planTown(net);
const track = Object.values(net.lines).flatMap((p) => { const out = []; for (let s = 0; s <= p.length; s += 0.4) out.push(sample(p, s).p); return out; });
const corners = (b) => { const c = Math.cos(b.rot), s = Math.sin(b.rot); return [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]].map(([u, v]) => [b.x + (u * b.w / 2) * c - (v * b.d / 2) * s, b.z + (u * b.w / 2) * s + (v * b.d / 2) * c]); };
const nearest = (x, z) => Math.min(...net.stations.map((s) => Math.hypot(x - s.pos[0], z - s.pos[2])));

test("lays out streets, buildings and trees", () => {
  assert.ok(town.roads.length > 20, `${town.roads.length} roads`);
  assert.ok(town.buildings.length > 150, `${town.buildings.length} buildings`);
  assert.ok(town.trees.length > 100, `${town.trees.length} trees`);
});

test("streets run along the block grid", () => {
  for (const r of town.roads) assert.ok(r.x0 === r.x1 || r.z0 === r.z1, "road is not axis-aligned");
});

test("no building stands on the track, off the block or on a station", () => {
  for (const b of town.buildings) for (const [x, z] of corners(b)) {
    assert.ok(slabDist(x, z) < -1, `off the block at ${x},${z}`);
    for (const p of track) assert.ok(Math.hypot(x - p[0], z - p[2]) > 0.9, `${b.kind} on track at ${x.toFixed(1)},${z.toFixed(1)}`);
    assert.ok(nearest(x, z) > 2.8, "on a station");
  }
});

test("stadium ground is clear of streets, buildings, trees and track", () => {
  assert.equal(VENUES.length, 2);
  for (const v of VENUES) {
    const inside = (x, z) => Math.abs(x - v.x) < v.w / 2 && Math.abs(z - v.z) < v.d / 2;
    for (const b of town.buildings) for (const [x, z] of corners(b)) assert.ok(!inside(x, z), "building on a field");
    for (const t of town.trees) assert.ok(!inside(t.x, t.z), "tree on a field");
    for (const p of track) assert.ok(!inside(p[0], p[2]), "track over a field");
    for (const r of town.roads) for (let f = 0; f <= 1; f += 0.05) assert.ok(!inside(r.x0 + (r.x1 - r.x0) * f, r.z0 + (r.z1 - r.z0) * f), "street over a field");
  }
});

test("streets never cross track at ground level, but may pass under raised track", () => {
  for (const r of town.roads) for (let f = 0; f <= 1; f += 0.05) {
    const x = r.x0 + (r.x1 - r.x0) * f, z = r.z0 + (r.z1 - r.z0) * f;
    for (const p of track) if (p[1] - heightAt(p[0], p[2]) < 1.2) assert.ok(Math.hypot(x - p[0], z - p[2]) > 0.9, `road crosses ground track at ${x.toFixed(1)},${z.toFixed(1)}`);
  }
});

test("buildings do not overlap each other", () => {
  const bs = town.buildings;
  for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
    const a = bs[i], b = bs[j];
    assert.ok(Math.hypot(a.x - b.x, a.z - b.z) >= (Math.min(a.w, a.d) + Math.min(b.w, b.d)) / 2 - 0.01, `overlap at ${a.x},${a.z}`);
  }
});

test("town centres by stations are taller than the outskirts", () => {
  const avg = (bs) => bs.reduce((t, b) => t + b.h, 0) / bs.length;
  const centre = town.buildings.filter((b) => nearest(b.x, b.z) < BLOCK * 1.2), out = town.buildings.filter((b) => nearest(b.x, b.z) > BLOCK * 2.5);
  assert.ok(centre.length && out.length);
  assert.ok(avg(centre) > avg(out) * 1.8, `${avg(centre)} vs ${avg(out)}`);
});

test("the same network always gives the same town", () => {
  assert.deepEqual(planTown(net), town);
});

test("blocks come in different sizes, not one even grid", () => {
  const lengths = new Set(town.roads.map((r) => Math.hypot(r.x1 - r.x0, r.z1 - r.z0).toFixed(1)));
  assert.ok(lengths.size >= 6, `${lengths.size} street lengths`);
});

test("buildings come in many footprints and heights", () => {
  const shapes = new Set(town.buildings.map((b) => `${b.w.toFixed(1)}x${b.d.toFixed(1)}`));
  assert.ok(shapes.size >= 25, `${shapes.size} footprints`);
  const tall = town.buildings.filter((b) => b.kind === "tower").map((b) => b.h);
  assert.ok(Math.max(...tall) - Math.min(...tall) > 2.5, "tall buildings all about the same height");
});

test("every building is big enough to draw, roof cap included", () => {
  for (const b of town.buildings) assert.ok(Math.min(b.w, b.d) >= 0.9, `${b.kind} ${b.w.toFixed(2)} x ${b.d.toFixed(2)}`);
});
