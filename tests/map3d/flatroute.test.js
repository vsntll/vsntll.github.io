import { test } from "node:test";
import assert from "node:assert/strict";
import { routePath, allLines, stationsOn, isCircle, pt } from "../../js/network.js";
import { trunk } from "../../js/data/projects.js";
import { trainAt } from "../../js/map3d/schedule.js";

const near = (a, b) => Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6;

test("every line has a path whose stops sit on its stations, in order", () => {
  for (const { id } of allLines) {
    const p = routePath(id), ids = stationsOn(id);
    assert.equal(p.loop, isCircle(id), id);
    assert.equal(p.stops.length, ids.length + (id === "trunk" ? 1 : 0), id);
    ids.forEach((sid, i) => assert.ok(near(p.at(p.stops[i]), pt(sid)), `${id} stop ${sid}`));
    for (let i = 1; i < p.stops.length; i++) assert.ok(p.stops[i] > p.stops[i - 1], `${id} stops out of order`);
  }
});

test("the trunk ends at the AWS terminus", () => {
  const p = routePath("trunk");
  assert.ok(near(p.at(p.stops.at(-1)), [trunk.terminus.map.x, trunk.terminus.map.y]));
  assert.ok(near(p.at(p.length + 50), p.at(p.length)), "clamps past the end");
});

test("a circle line wraps round, and its last stop is not its first counted twice", () => {
  const id = allLines.find((l) => isCircle(l.id)).id, p = routePath(id);
  assert.ok(near(p.at(p.length + 5), p.at(5)));
  assert.ok(p.stops.at(-1) < p.length);
});

test("at() gives the heading in degrees along the track", () => {
  const p = routePath("trunk"), [x0, y0] = p.at(0), [x1, y1] = p.at(1), a = p.at(0.5)[2];
  assert.ok(Math.abs(a - (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI) < 1e-6);
});

test("a train on the flat map waits at a station, then moves along the track", () => {
  const p = routePath("software"), o = { accel: 12, vmax: 40, dwell: 2 };
  const t0 = trainAt(p, 1, 0, o), t1 = trainAt(p, 4, 0, o);
  assert.equal(t0.dwelling, true);
  assert.ok(near(p.at(t0.s), pt(stationsOn("software")[0])));
  assert.equal(t1.dwelling, false);
  assert.ok(t1.s > t0.s);
});
