import { test } from "node:test";
import assert from "node:assert/strict";
import { buildNetwork } from "../../js/map3d/layout.js";
import { trainAt } from "../../js/map3d/schedule.js";

const { lines } = buildNetwork();
const loop = lines.software, shuttle = lines.embedded;

test("starts dwelling at the first stop", () => {
  for (const p of [loop, shuttle]) {
    const r = trainAt(p, 0);
    assert.equal(r.dwelling, true);
    assert.equal(r.s, p.stops[0]);
  }
});

test("pulls away from a stop with almost no speed", () => {
  assert.ok(Math.abs(trainAt(shuttle, 2.001).s - trainAt(shuttle, 2).s) < 1e-3);
});

test("never goes faster than top speed 4", () => {
  for (const p of [loop, shuttle]) {
    let prev = trainAt(p, 0).s;
    for (let t = 0.05; t < 300; t += 0.05) {
      const s = trainAt(p, t).s;
      let d = Math.abs(s - prev);
      if (p.loop) d = Math.min(d, p.length - d);
      assert.ok(d / 0.05 <= 4 + 1e-6, `${p.id} at ${t.toFixed(2)}: ${(d / 0.05).toFixed(3)}`);
      prev = s;
    }
  }
});

test("stops exactly at every station", () => {
  for (const p of [loop, shuttle]) {
    const seen = new Set();
    for (let t = 0; t < 400; t += 0.05) {
      const r = trainAt(p, t);
      if (r.dwelling) { assert.equal(r.s, p.stops[r.stop]); seen.add(r.stop); }
    }
    assert.equal(seen.size, p.stops.length, p.id);
  }
});

test("a shuttle line turns back at its last stop", () => {
  const dirs = new Set();
  for (let t = 0; t < 200; t += 0.1) dirs.add(trainAt(shuttle, t).dir);
  assert.deepEqual([...dirs].sort(), [-1, 1]);
  for (let t = 0; t < 200; t += 0.1) assert.equal(trainAt(loop, t).dir, 1);
});

test("phase shifts the timetable", () => {
  for (const t of [0, 3.3, 47, 123.4]) assert.deepEqual(trainAt(loop, t, 10), trainAt(loop, t + 10));
});

test("cycleOf is the timetable's period", async () => {
  const { cycleOf } = await import("../../js/map3d/schedule.js");
  for (const p of [loop, shuttle]) for (const t of [0, 5.5, 61]) assert.deepEqual(trainAt(p, t + cycleOf(p)), trainAt(p, t));
});
