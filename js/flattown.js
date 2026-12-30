// The flat map's town and trains: the 3D view's town plan drawn from above, and trains on the same timetable.
import { s } from "./dom.js";
import { buildNetwork } from "./map3d/layout.js";
import { planTown } from "./map3d/town.js";
import { SLAB } from "./map3d/scatter.js";
import { trainAt, cycleOf } from "./map3d/schedule.js";
import { routePath, allLines } from "./network.js";
import { paused, lite, whileInView } from "./motion.js";

// World units (3D) to map pixels: the inverse of layout.js toWorld.
const X = (x) => x * 10 + 685, Y = (z) => z * 10 + 415;
const WALLS = ["#fbe3c4", "#cfe6f5", "#f6d0d8", "#e2f1cf", "#fff1b8"], ROOFS = ["#e0533d", "#3d6fe0", "#e08a2d", "#7a4fd0", "#2f9e7a"];
const TOWERS = ["#8fb8e8", "#f2b6a0", "#a8d8c0", "#f6d48a", "#c7b3ea", "#f0a6b8"];
const GREENS = ["#4f9a3f", "#62b04a", "#3f8a4a", "#7cc25a"], BLOSSOM = ["#f4a6c6", "#f7c1d6"];
const pick = (list, v, k) => list[Math.floor(v * k) % list.length];

export function drawTown() {
  const { roads, buildings, trees } = planTown(buildNetwork());
  const roadD = roads.map((r) => `M${X(r.x0)} ${Y(r.z0)}L${X(r.x1)} ${Y(r.z1)}`).join("");
  const box = (b, grow = 0) => {
    const w = (b.rot ? b.d : b.w) * 10 + grow, d = (b.rot ? b.w : b.d) * 10 + grow; // only quarter turns are used
    return { x: X(b.x) - w / 2, y: Y(b.z) - d / 2, width: w, height: d };
  };
  const bits = buildings.map((b) => {
    const r = box(b), shade = Math.min(14, b.h * 3); // taller casts a longer shadow, down and to the right like the 3D sun
    if (b.kind === "tower") return s("g", {},
      s("rect", { class: "town__shadow", ...r, x: r.x + shade, y: r.y + shade, rx: 2 }),
      s("rect", { ...r, rx: 2, fill: pick(TOWERS, b.v, 60) }),
      s("rect", { class: "town__cap", ...box(b, -8), rx: 1.5 }));
    const ridge = b.rot ? `M${X(b.x)} ${r.y + 2}V${r.y + r.height - 2}` : `M${r.x + 2} ${Y(b.z)}H${r.x + r.width - 2}`;
    return s("g", {},
      s("rect", { class: "town__shadow", ...r, x: r.x + 3, y: r.y + 3, rx: 1.5 }),
      s("rect", { ...r, rx: 1.5, fill: pick(ROOFS, b.v, 70), stroke: pick(WALLS, b.v, 50) }),
      s("path", { class: "town__ridge", d: ridge }));
  });
  const treeEls = trees.map((t) => {
    const r = 4 + t.v * 3;
    return s("g", {},
      s("circle", { class: "town__shadow", cx: X(t.x) + 2.5, cy: Y(t.z) + 2.5, r }),
      s("circle", { cx: X(t.x), cy: Y(t.z), r, fill: t.v > 0.86 ? pick(BLOSSOM, t.v, 20) : pick(GREENS, t.v, 40) }));
  });
  const w = SLAB.w * 10, d = SLAB.d * 10;
  return s("g", { class: "town", "aria-hidden": "true" },
    s("rect", { class: "town__soil", x: X(SLAB.cx) - w / 2, y: Y(SLAB.cz) - d / 2 + 14, width: w, height: d, rx: SLAB.r * 10 }),
    s("rect", { class: "town__grass", x: X(SLAB.cx) - w / 2, y: Y(SLAB.cz) - d / 2, width: w, height: d, rx: SLAB.r * 10 }),
    s("path", { class: "town__pavement", d: roadD }),
    s("path", { class: "town__road", d: roadD }),
    bits, treeEls,
    // A pale wash over the town so the lines stand out against it.
    s("rect", { class: "town__wash", x: X(SLAB.cx) - w / 2, y: Y(SLAB.cz) - d / 2, width: w, height: d, rx: SLAB.r * 10 }));
}

// Same feel as the 3D trains, in map pixels (10 px to a world unit).
const SPEED = { accel: 12, vmax: 40, dwell: 2 };
const CAR = 22, GAP = 1;
const STEP = 1000 / (lite ? 15 : 30); // every move redraws the map, and trains cover only 40 px a second
const car = () => s("g", { class: "train__unit" }, s("rect", { class: "train__car", x: -CAR / 2, y: -6, width: CAR, height: 12, rx: 4 }), s("rect", { class: "train__band", x: -CAR / 2 + 3, y: -2, width: CAR - 6, height: 4, rx: 1 }));

// Trains on every line: three on the software circle, one elsewhere. Runs only while a good part of the map is on screen and motion is on.
export function runTrains(svg) {
  const trains = allLines.flatMap(({ id }) => {
    const path = routePath(id), n = id === "software" ? 3 : 1;
    return Array.from({ length: n }, (_, k) => ({ id, path, phase: (k * cycleOf(path, SPEED)) / n, el: s("g", { class: "train", "data-line": id }, car(), car()) }));
  });
  const place = (t) => {
    for (const tr of trains) {
      // Each car sits on the track by itself, so the train bends round curves instead of pivoting.
      const { s: at } = trainAt(tr.path, t, tr.phase, SPEED);
      [...tr.el.children].forEach((c, i) => {
        const [x, y, a] = tr.path.at(at + (i ? -1 : 1) * (CAR + GAP) / 2);
        c.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})`);
      });
    }
  };
  let t = 0, last = 0, raf = 0, seen = false;
  const tick = (now) => {
    if (!last) last = now;
    if (now - last >= STEP - 4) { t += Math.min(0.1, (now - last) / 1000); last = now; place(t); } // 4 ms of slack for uneven frames
    raf = seen && !paused() ? requestAnimationFrame(tick) : 0;
  };
  const sync = () => { if (seen && !paused() && !raf) { last = 0; raf = requestAnimationFrame(tick); } };
  whileInView(svg, (v) => { seen = v; sync(); });
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] }); // Play motion
  place(0);
  return trains.map((tr) => tr.el);
}
