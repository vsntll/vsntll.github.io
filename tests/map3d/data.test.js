import { test } from "node:test";
import assert from "node:assert/strict";
import { projects, trunk } from "../../js/data/projects.js";

const want = {
  5: ["rtos-kernel", "ground-station", "gas-turbine-governor"],
  4: ["telemetry-gateway", "nittany-motorsports", "sorting-cell", "pipelined-processor"],
  3: ["xvalue", "access-log-api", "qt-camera-viewer", "sdrlab", "image-compression", "scheduled-processor"],
  2: ["xsnap", "audiorip", "web-ipod", "memory-allocator"],
  1: ["hwstats"],
};

test("every project has the complexity from the spec table", () => {
  const got = Object.fromEntries(projects.map((p) => [p.id, p.complexity]));
  const expected = Object.fromEntries(Object.entries(want).flatMap(([c, ids]) => ids.map((id) => [id, Number(c)])));
  assert.deepEqual(got, expected);
});

test("the AWS terminus has complexity 1", () => {
  assert.equal(trunk.terminus.complexity, 1);
});
