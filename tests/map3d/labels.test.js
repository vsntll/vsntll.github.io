import { test } from "node:test";
import assert from "node:assert/strict";
import { cull } from "../../js/map3d/labels.js";

test("hides the farther of two overlapping labels", () => {
  const near = { x: 0, y: 0, w: 100, h: 20, depth: 5 }, far = { x: 50, y: 10, w: 100, h: 20, depth: 9 };
  assert.deepEqual(cull([far, near]), [false, true]);
});

test("keeps every label that overlaps nothing", () => {
  const a = { x: 0, y: 0, w: 50, h: 20, depth: 1 }, b = { x: 60, y: 0, w: 50, h: 20, depth: 2 }, c = { x: 0, y: 30, w: 50, h: 20, depth: 3 };
  assert.deepEqual(cull([a, b, c]), [true, true, true]);
});

test("a hidden label does not hide others", () => {
  // a covers b; b would cover c, but b is hidden, so c stays
  const a = { x: 0, y: 0, w: 60, h: 20, depth: 1 }, b = { x: 50, y: 0, w: 60, h: 20, depth: 2 }, c = { x: 100, y: 0, w: 60, h: 20, depth: 3 };
  assert.deepEqual(cull([a, b, c]), [true, false, true]);
});

test("empty input gives empty output", () => {
  assert.deepEqual(cull([]), []);
});
