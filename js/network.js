// The network as data: each line's stations in order, which lines meet where, and a journey planner.
import { projects, trunk } from "./data/projects.js";
import { lines, routes } from "./data/profile.js";

export const byId = Object.fromEntries(projects.map((p) => [p.id, p]));
export const allLines = [...lines, { id: "trunk", letter: "T", name: "Trunk" }];
export const lineInfo = (id) => allLines.find((l) => l.id === id);
export const lineLabel = (id) => (id === "trunk" ? "Trunk line" : `${lineInfo(id).name} line`);

// Each line's route: station ids in order, with [x, y] bends between them.
export const seqs = { ...routes, trunk: trunk.stops };
export const pt = (stop) => (Array.isArray(stop) ? stop : [byId[stop].map.x, byId[stop].map.y]);
export const stationsOn = (id) => [...new Set(seqs[id].filter((x) => typeof x === "string"))]; // a circle line lists its first stop twice
export const isCircle = (id) => seqs[id][0] === seqs[id].at(-1);
export const linesAt = (pid) => allLines.map((l) => l.id).filter((id) => stationsOn(id).includes(pid));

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
