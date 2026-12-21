// Pick a spot for each station's name (right, left, below or above) so names avoid each other, other stations, the lines and the edges. Pure math.
const SPOTS = [
  { dx: 15, dy: 6, anchor: "start" },
  { dx: -15, dy: 6, anchor: "end" },
  { dx: 0, dy: 33, anchor: "middle" },
  { dx: 0, dy: -18, anchor: "middle" },
];
const DOT = 11; // half a station dot, plus a little air

// stations: [{ x, y, w }] in screen units (w = label width); avoid: optional boxes along the lines.
// Returns one { dx, dy, anchor } per station.
export function placeLabels(stations, { height, bounds, avoid = [] }) {
  const boxOf = (s, p) => {
    const x = p.anchor === "start" ? s.x + p.dx : p.anchor === "end" ? s.x + p.dx - s.w : s.x + p.dx - s.w / 2;
    return { x, y: s.y + p.dy - height * 0.8, w: s.w, h: height };
  };
  const overlap = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const dots = stations.map((s) => ({ x: s.x - DOT, y: s.y - DOT, w: DOT * 2, h: DOT * 2 }));
  const edge = (b) => Math.max(0, bounds.x - b.x) + Math.max(0, b.x + b.w - (bounds.x + bounds.w)) + Math.max(0, bounds.y - b.y) + Math.max(0, b.y + b.h - (bounds.y + bounds.h));
  const choice = stations.map(() => 0), boxes = stations.map((s) => boxOf(s, SPOTS[0]));
  // Off the map is worst, then covering another name or station, then sitting on a line; k: prefer the earlier spots.
  const cost = (i, k, others) => {
    const b = boxOf(stations[i], SPOTS[k]);
    return edge(b) * 1e6
      + others.reduce((t, o, j) => t + (j === i || !o ? 0 : overlap(b, o)), 0) * 10
      + dots.reduce((t, d, j) => t + (j === i ? 0 : overlap(b, d)), 0) * 10
      + avoid.reduce((t, a) => t + overlap(b, a), 0) * 2 + k;
  };
  const pick = (i, others) => {
    let best = 0;
    for (let k = 1; k < SPOTS.length; k++) if (cost(i, k, others) < cost(i, best, others)) best = k;
    choice[i] = best; boxes[i] = boxOf(stations[i], SPOTS[best]);
  };
  // First pass: crowded stations choose first, against only the names already placed.
  const crowd = (s) => stations.filter((o) => Math.hypot(o.x - s.x, o.y - s.y) < 80).length;
  const order = stations.map((_, i) => i).sort((a, b) => crowd(stations[b]) - crowd(stations[a]) || a - b);
  const placed = stations.map(() => null);
  for (const i of order) { pick(i, placed); placed[i] = boxes[i]; }
  // Tidy-up passes: each name looks again with every other name in place, so an early name can step aside.
  for (let pass = 0; pass < 4; pass++) {
    const before = choice.join();
    for (const i of order) pick(i, boxes);
    if (choice.join() === before) break;
  }
  return choice.map((k) => SPOTS[k]);
}
