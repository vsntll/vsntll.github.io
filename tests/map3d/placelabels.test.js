import { test } from "node:test";
import assert from "node:assert/strict";
import { placeLabels } from "../../js/placelabels.js";

const H = 20, bounds = { x: 0, y: 0, w: 400, h: 400 };
const box = (s, p) => {
  const x = p.anchor === "start" ? s.x + p.dx : p.anchor === "end" ? s.x + p.dx - s.w : s.x + p.dx - s.w / 2;
  return { x, y: s.y + p.dy - H * 0.8, w: s.w, h: H };
};
const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

test("a lone station gets its label on the right", () => {
  const [p] = placeLabels([{ x: 100, y: 100, w: 60 }], { height: H, bounds });
  assert.equal(p.anchor, "start");
  assert.ok(p.dx > 0);
});

test("a station near the right edge puts its label on the left", () => {
  const [p] = placeLabels([{ x: 380, y: 100, w: 80 }], { height: H, bounds });
  assert.equal(p.anchor, "end");
});

test("neighbouring stations get labels that do not overlap", () => {
  const st = [{ x: 100, y: 100, w: 120 }, { x: 100, y: 125, w: 120 }, { x: 100, y: 150, w: 120 }, { x: 160, y: 100, w: 90 }];
  const ps = placeLabels(st, { height: H, bounds });
  const boxes = st.map((s, i) => box(s, ps[i]));
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) assert.ok(!hit(boxes[i], boxes[j]), `labels ${i} and ${j} overlap`);
});

test("labels do not sit on top of other stations", () => {
  const st = [{ x: 100, y: 100, w: 100 }, { x: 150, y: 104, w: 40 }];
  const ps = placeLabels(st, { height: H, bounds });
  const b = box(st[0], ps[0]);
  assert.ok(!hit(b, { x: 140, y: 94, w: 20, h: 20 }), "label 0 covers station 1");
});

test("a name never runs off the map when it can move below or above instead", () => {
  const st = [{ x: 20, y: 200, w: 110 }, { x: 110, y: 200, w: 110 }];
  const ps = placeLabels(st, { height: H, bounds });
  for (const [i, s] of st.entries()) { const b = box(s, ps[i]); assert.ok(b.x >= 0 && b.x + b.w <= 400, `label ${i} off the edge`); }
});

test("an earlier name moves aside when a later one has nowhere else to go", () => {
  const st = [{ x: 150, y: 200, w: 100 }, { x: 10, y: 200, w: 100 }, { x: 150, y: 170, w: 30 }, { x: 150, y: 230, w: 30 }, { x: 200, y: 200, w: 30 }];
  const ps = placeLabels(st, { height: H, bounds });
  const a = box(st[0], ps[0]), b = box(st[1], ps[1]);
  assert.ok(!hit(a, b), "names 0 and 1 overlap");
  assert.ok(b.x >= 0, "name 1 off the edge");
});

test("names keep off the lines when a free side exists", () => {
  const line = Array.from({ length: 20 }, (_, i) => ({ x: 100 + i * 10, y: 194, w: 10, h: 12 })); // a line running right from the station
  const [p] = placeLabels([{ x: 100, y: 200, w: 60 }], { height: H, bounds, avoid: line });
  assert.notEqual(p.anchor, "start");
});
