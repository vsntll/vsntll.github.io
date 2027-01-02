// The network as data: each line's stations in order, which lines meet where, and a journey planner.
import { projects, trunk } from "./data/projects.js";
import { lines, routes, shownIn } from "./data/profile.js";

export const byId = Object.fromEntries(projects.map((p) => [p.id, p]));
// Where clicking a project goes: its own live site if it has one, otherwise its page here.
export const hrefOf = (p) => p.site || `p/${p.id}/`;
// The projects behind a toolbox name.
export const projectsUsing = (tool) => projects.filter((p) => p.stack.includes(tool) || shownIn[tool]?.includes(p.id));
export const allLines = [...lines, { id: "trunk", letter: "T", name: "Turbine to cloud" }];
export const lineInfo = (id) => allLines.find((l) => l.id === id);
export const lineLabel = (id) => (id === "trunk" ? "Turbine to cloud line" : `${lineInfo(id).name} line`);

// Each line's route: station ids in order, with [x, y] bends between them.
export const seqs = { ...routes, trunk: trunk.stops };
export const pt = (stop) => (Array.isArray(stop) ? stop : [byId[stop].map.x, byId[stop].map.y]);
export const stationsOn = (id) => [...new Set(seqs[id].filter((x) => typeof x === "string"))]; // a circle line lists its first stop twice
// The stops before and after a project on its main line.
export function neighbours(p) {
  const order = routes[p.lines[0]].filter((x) => typeof x === "string"), i = order.indexOf(p.id);
  return { prev: byId[order[i - 1]], next: byId[order[i + 1]] };
}
export const isCircle = (id) => seqs[id][0] === seqs[id].at(-1);
export const linesAt = (pid) => allLines.map((l) => l.id).filter((id) => stationsOn(id).includes(pid));

const R = 40; // corner radius in map pixels

// Round every bend that isn't a station (keep holds "x,y" of points that stay put): each corner becomes a curve sampled finely enough that the heading turns about 3 degrees a step.
export function rounded(pts, keep) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i];
    if (keep.has(`${px},${py}`)) { out.push(pts[i]); continue; }
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i + 1];
    const li = Math.hypot(px - ax, py - ay), lo = Math.hypot(bx - px, by - py);
    const t = Math.min(R, li / 2, lo / 2), turn = Math.acos(Math.max(-1, Math.min(1, ((px - ax) * (bx - px) + (py - ay) * (by - py)) / (li * lo))));
    const n = Math.max(2, Math.ceil((turn * 180) / Math.PI / 3));
    const p0 = [px - ((px - ax) / li) * t, py - ((py - ay) / li) * t], p2 = [px + ((bx - px) / lo) * t, py + ((by - py) / lo) * t];
    for (let k = 0; k <= n; k++) {
      const f = k / n, g = 1 - f; // quadratic curve from p0 to p2, pulled toward the corner
      out.push([g * g * p0[0] + 2 * g * f * px + f * f * p2[0], g * g * p0[1] + 2 * g * f * py + f * f * p2[1]]);
    }
  }
  if (pts.length > 1) out.push(pts.at(-1));
  return out;
}
export const stationKeys = new Set([...projects.map((p) => `${p.map.x},${p.map.y}`), `${trunk.terminus.map.x},${trunk.terminus.map.y}`]);

// A line as the flat map draws it: total length, the distance of each stop along it, and a point (with heading) at any distance.
export function routePath(id) {
  const seq = id === "trunk" ? [...trunk.stops, "@terminus"] : seqs[id];
  const stopPt = (x) => (x === "@terminus" ? [trunk.terminus.map.x, trunk.terminus.map.y] : pt(x));
  const pts = rounded(seq.map(stopPt), stationKeys);
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const loop = isCircle(id), length = cum.at(-1);
  // Each stop's distance: the next point, in order, that sits exactly on it.
  const stops = [];
  let j = 0;
  for (const x of seq) {
    if (typeof x !== "string") continue;
    const [sx, sy] = stopPt(x);
    while (pts[j][0] !== sx || pts[j][1] !== sy) j++;
    stops.push(cum[j]);
    if (j < pts.length - 1) j++;
  }
  if (loop) stops.pop(); // the circle lists its first stop again at the end
  const at = (s) => {
    s = loop ? ((s % length) + length) % length : Math.min(Math.max(s, 0), length);
    let i = 1;
    while (i < pts.length - 1 && cum[i] < s) i++;
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], f = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
    return [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI];
  };
  return { pts, length, stops, loop, at };
}

// Track between neighbouring stations, keeping the bends so a highlight follows the drawn rail.
const adj = {};
for (const [line, seq] of Object.entries(seqs)) {
  let last = null, pts = [];
  for (const stop of seq) {
    pts.push(pt(stop));
    if (typeof stop !== "string") continue;
    if (last) {
      (adj[last] ??= []).push({ to: stop, line, pts });
      (adj[stop] ??= []).push({ to: last, line, pts: [...pts].reverse() });
    }
    last = stop; pts = [pt(stop)];
  }
}

const CHANGE = 3; // a change of line costs as much as riding three stops

// Fewest stops, with changes discouraged. Returns legs [{ line, stops, pts }] or null.
export function plan(from, to) {
  if (!adj[from] || !adj[to] || from === to) return null;
  const key = (n, l) => `${n}|${l}`;
  const dist = new Map([[key(from, ""), 0]]), prev = new Map(), queue = [[0, from, ""]];
  while (queue.length) {
    queue.sort((a, b) => a[0] - b[0]); // shortcut: array queue; fine for ~20 stations, use a heap past a few hundred
    const [d, n, l] = queue.shift();
    if (d > dist.get(key(n, l))) continue;
    if (n === to) return legs(prev, key(n, l), from);
    for (const e of adj[n]) {
      const nd = d + 1 + (l && l !== e.line ? CHANGE : 0), k = key(e.to, e.line);
      if (nd < (dist.get(k) ?? Infinity)) { dist.set(k, nd); prev.set(k, [key(n, l), e]); queue.push([nd, e.to, e.line]); }
    }
  }
  return null;
}

function legs(prev, k, from) {
  const edges = [];
  for (let step = prev.get(k); step; step = prev.get(step[0])) edges.unshift(step[1]);
  const out = [];
  let at = from;
  for (const e of edges) {
    const leg = out.at(-1);
    if (leg && leg.line === e.line) { leg.stops.push(e.to); leg.pts.push(...e.pts.slice(1)); }
    else out.push({ line: e.line, stops: [at, e.to], pts: [...e.pts] });
    at = e.to;
  }
  return out;
}
