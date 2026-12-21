import { test } from "node:test";
import assert from "node:assert/strict";
import { heightOf, toWorld, buildNetwork, sample } from "../../js/map3d/layout.js";
import { seqs } from "../../js/network.js";

const net = buildNetwork();
const near = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;
const ptsBetween = (path, a, b) => path.pts.filter((_, i) => path.dist[i] >= a - 1e-9 && path.dist[i] <= b + 1e-9);

test("heightOf maps complexity 1..5 to 0, 1.5, 3, 4.5, 6", () => {
  assert.deepEqual([1, 2, 3, 4, 5].map(heightOf), [0, 1.5, 3, 4.5, 6]);
});

test("toWorld centres the map and scales 10 px to 1 unit", () => {
  assert.deepEqual(toWorld([685, 415]), [0, 0]);
  assert.deepEqual(toWorld([695, 425]), [1, 1]);
});

test("every stop sits on a level straight 4 units long", () => {
  for (const path of Object.values(net.lines)) {
    for (const s of path.stops) {
      const lo = path.loop ? s - 2 : Math.max(0, s - 2), hi = path.loop ? s + 2 : Math.min(path.length, s + 2);
      const a = sample(path, lo).p, b = sample(path, hi).p, mid = sample(path, s).p;
      assert.ok(near(a[1], mid[1]) && near(b[1], mid[1]), `${path.id} level at ${s}`);
      const cross = (b[0] - a[0]) * (mid[2] - a[2]) - (b[2] - a[2]) * (mid[0] - a[0]);
      assert.ok(Math.abs(cross) < 1e-6, `${path.id} straight at ${s}`);
      for (const p of ptsBetween(path, lo, hi)) assert.ok(near(p[1], mid[1]), `${path.id} level inside platform`);
    }
  }
});

test("stops follow route order and strictly increase", () => {
  for (const [id, seq] of Object.entries(seqs)) {
    const path = net.lines[id];
    const want = seq.filter((s) => typeof s === "string");
    if (path.loop) want.pop();
    if (id === "trunk") want.push("aws");
    assert.deepEqual(path.stopIds, want);
    path.stops.forEach((s, i) => i && assert.ok(s > path.stops[i - 1], `${id} increasing`));
  }
});

test("software is a closed loop whose length is its last distance", () => {
  const p = net.lines.software;
  assert.equal(p.loop, true);
  assert.equal(p.length, p.dist.at(-1));
  assert.ok(p.pts[0].every((v, i) => near(v, p.pts.at(-1)[i])));
  assert.equal(net.lines.embedded.loop, false);
});

test("curves are smooth: no turn over 10 degrees between segments", () => {
  for (const path of Object.values(net.lines)) {
    const d = [];
    for (let i = 1; i < path.pts.length; i++) {
      const [x0, , z0] = path.pts[i - 1], [x1, , z1] = path.pts[i];
      if (Math.hypot(x1 - x0, z1 - z0) > 1e-9) d.push(Math.atan2(z1 - z0, x1 - x0));
    }
    for (let i = 1; i < d.length; i++) {
      const turn = Math.abs(((d[i] - d[i - 1] + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
      assert.ok(turn <= (10 * Math.PI) / 180 + 1e-9, `${path.id} turns ${((turn * 180) / Math.PI).toFixed(1)} deg at ${i}`);
    }
  }
});

test("parallel lines at an interchange run side by side 0.6 apart at one level", () => {
  const gov = net.stations.find((s) => s.id === "gas-turbine-governor");
  const [a, b] = [gov.platforms.controls, gov.platforms.trunk];
  assert.ok(near(Math.hypot(a[0] - b[0], a[2] - b[2]), 0.6));
  assert.ok(near(a[1], b[1]));
});

test("a crossing line keeps its own heading one level up", () => {
  const xsnap = net.stations.find((s) => s.id === "xsnap"); // ML runs north-south, Software east-west
  const sw = net.lines.software, s = sw.stops[sw.stopIds.indexOf("xsnap")];
  const t = sample(sw, s).t, p = sample(sw, s).p;
  assert.ok(Math.abs(t[0]) > 0.99, "software platform runs east-west");
  assert.ok(near(p[1], xsnap.pos[1] + 1.2), "software platform is 1.2 above the station level");
});

test("lines crossing at a station never touch: tracks stay 0.45 apart near it", () => {
  // Sample each track every 0.05 units near the station and compare every pair of points.
  const local = (id, st) => {
    const p = net.lines[id], out = [];
    for (let s = 0; s <= p.length; s += 0.05) {
      const q = sample(p, s).p;
      if (Math.hypot(q[0] - st.pos[0], q[2] - st.pos[2]) < 3) out.push(q);
    }
    return out;
  };
  for (const st of net.stations.filter((s) => s.lines.length > 1)) {
    for (let i = 0; i < st.lines.length; i++) for (let j = i + 1; j < st.lines.length; j++) {
      const A = local(st.lines[i], st), B = local(st.lines[j], st);
      let min = Infinity;
      for (const a of A) for (const b of B) min = Math.min(min, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]));
      assert.ok(min >= 0.45, `${st.id}: ${st.lines[i]} and ${st.lines[j]} come ${min.toFixed(2)} apart`);
    }
  }
});

test("sample gives a unit tangent, wraps on loops and clamps elsewhere", () => {
  const p = net.lines.software, e = net.lines.embedded;
  const t = sample(p, 3).t;
  assert.ok(near(Math.hypot(...t), 1, 1e-9));
  assert.ok(sample(p, p.length + 1).p.every((v, i) => near(v, sample(p, 1).p[i], 1e-6)));
  assert.ok(sample(e, e.length + 5).p.every((v, i) => near(v, e.pts.at(-1)[i], 1e-9)));
});

test("tracks have no zero-length segments, so every tangent is defined", () => {
  for (const path of Object.values(net.lines)) {
    for (let i = 1; i < path.pts.length; i++) assert.ok(path.dist[i] - path.dist[i - 1] > 1e-6, `${path.id} repeats point ${i}`);
    for (let s = 0; s <= path.length; s += 0.25) assert.ok(sample(path, s).t.every(Number.isFinite) && Math.abs(Math.hypot(...sample(path, s).t) - 1) < 1e-9, `${path.id} tangent at ${s}`);
  }
});
