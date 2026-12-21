// Turns the route data into world-space track: level platforms, side-by-side interchanges and curved corners.
// Pure math (no three.js) so it runs and tests in Node. World units: 10 map px = 1 unit; y is up.
import { trunk } from "../data/projects.js";
import { byId, seqs, pt, linesAt } from "../network.js";

export const AWS = "aws";
const HALF = 2;          // half a platform (platforms are 4 long)
const APPROACH = 0.5;    // straight run-in beyond each platform end, where curves may start
const SPACING = 0.6;     // between parallel tracks at an interchange
const RADIUS = 3;        // largest curve radius
const LEVEL = 1.5;       // height per complexity step
const UPPER = 1.2;       // crossing lines run this far above the station level
const CROSS = Math.cos((30 * Math.PI) / 180);
const STEP = (9 * Math.PI) / 180; // max turn between curve samples

export const heightOf = (c) => (c - 1) * LEVEL;
export const toWorld = ([x, y]) => [(x - 685) / 10, (y - 415) / 10];

const unit = ([x, z]) => { const l = Math.hypot(x, z); return l ? [x / l, z / l] : [0, 0]; };
const xyOf = (s) => (typeof s !== "string" ? s : s === AWS ? [trunk.terminus.map.x, trunk.terminus.map.y] : pt(s));
const seqOf = (line) => (line === "trunk" ? [...seqs.trunk, AWS] : seqs[line]);
const isLoop = (line) => { const s = seqOf(line); return s[0] === s.at(-1); };
const linesOf = (id) => (id === AWS ? ["trunk"] : linesAt(id));
const complexityOf = (id) => (id === AWS ? trunk.terminus.complexity : byId[id].complexity);

// The line's heading through a station: average of the way in and the way out.
function heading(line, id) {
  const s = seqOf(line), i = s.indexOf(id), loop = isLoop(line);
  const prev = i > 0 ? s[i - 1] : loop ? s.at(-2) : null;
  const next = i < s.length - 1 ? s[i + 1] : loop ? s[1] : null;
  const [x, z] = toWorld(xyOf(id));
  let d = [0, 0];
  for (const [o, sign] of [[prev, 1], [next, -1]]) {
    if (o == null) continue;
    const [ox, oz] = toWorld(xyOf(o));
    const u = unit([(x - ox) * sign, (z - oz) * sign]);
    d = [d[0] + u[0], d[1] + u[1]];
  }
  return unit(d);
}

// Where each line stops at each station: parallel lines side by side, crossing lines one level up.
function buildStations() {
  const ids = [...new Set(Object.keys(seqs).flatMap((l) => seqOf(l)).filter((s) => typeof s === "string"))];
  return ids.map((id) => {
    const [x, z] = toWorld(xyOf(id)), h = heightOf(complexityOf(id)), lines = linesOf(id);
    const axis = heading(id === AWS ? "trunk" : byId[id].lines[0], id);
    const crosses = (l) => Math.abs(axis[0] * heading(l, id)[0] + axis[1] * heading(l, id)[1]) < CROSS;
    const platforms = {}, dirs = {};
    for (const up of [false, true]) {
      const group = lines.filter((l) => crosses(l) === up);
      group.forEach((l, i) => {
        const base = up ? heading(l, id) : axis;
        const off = (i - (group.length - 1) / 2) * SPACING, n = [-base[1], base[0]];
        const hd = heading(l, id), flip = base[0] * hd[0] + base[1] * hd[1] < 0 ? -1 : 1;
        platforms[l] = [x + n[0] * off, h + (crosses(l) ? UPPER : 0), z + n[1] * off];
        dirs[l] = [base[0] * flip, base[1] * flip];
      });
    }
    return { id, pos: [x, h, z], axis, lines, platforms, dirs };
  });
}

// Round every turnable corner into an arc; fixed vertices (platforms) stay put.
function fillet(V, loop) {
  const out = [], n = V.length;
  for (let i = 0; i < n; i++) {
    const v = V[i];
    const a = V[(i - 1 + n) % n], b = V[(i + 1) % n];
    if (!v.turn || (!loop && (i === 0 || i === n - 1))) { out.push(v); continue; }
    const l1 = Math.hypot(v.x - a.x, v.z - a.z), l2 = Math.hypot(b.x - v.x, b.z - v.z);
    const u1 = unit([v.x - a.x, v.z - a.z]), u2 = unit([b.x - v.x, b.z - v.z]);
    const cross = u1[0] * u2[1] - u1[1] * u2[0], th = Math.acos(Math.max(-1, Math.min(1, u1[0] * u2[0] + u1[1] * u2[1])));
    if (th < 1e-6 || !l1 || !l2) { out.push(v); continue; }
    const tan = Math.tan(th / 2);
    const t = Math.min(RADIUS * tan, l1 * (a.turn ? 0.5 : 1), l2 * (b.turn ? 0.5 : 1)), r = t / tan;
    const s = Math.sign(cross), T1 = [v.x - u1[0] * t, v.z - u1[1] * t];
    const c = [T1[0] - s * u1[1] * r, T1[1] + s * u1[0] * r];
    const steps = Math.ceil(th / STEP), rx = T1[0] - c[0], rz = T1[1] - c[1];
    for (let k = 0; k <= steps; k++) {
      const f = (s * th * k) / steps, cs = Math.cos(f), sn = Math.sin(f);
      out.push({ x: c[0] + rx * cs - rz * sn, z: c[1] + rx * sn + rz * cs });
    }
  }
  return out;
}

const smooth = (x) => x * x * (3 - 2 * x);

function buildLine(line, stations) {
  const seq = seqOf(line), loop = isLoop(line), stops = loop ? seq.slice(0, -1) : seq;
  const st = Object.fromEntries(stations.map((s) => [s.id, s]));
  const V = [];
  let firstIn = null;
  stops.forEach((s, i) => {
    if (typeof s !== "string") { const [x, z] = toWorld(s); V.push({ x, z, turn: true }); return; }
    const c = st[s].platforms[line], d = st[s].dirs[line];
    const at = (k, extra = {}) => ({ x: c[0] + d[0] * k, z: c[2] + d[1] * k, ...extra });
    const approachIn = at(-HALF - APPROACH, { turn: true });
    if (i > 0) V.push(approachIn); else if (loop) firstIn = approachIn;
    V.push(at(-HALF), at(0, { stop: s, y: c[1] }), at(HALF));
    if (loop || i < stops.length - 1) V.push(at(HALF + APPROACH, { turn: true }));
  });
  if (firstIn) V.push(firstIn);

  const P = fillet(V, loop);
  if (loop) P.push({ ...P[0], stop: undefined });
  const dist = [0];
  for (let i = 1; i < P.length; i++) dist.push(dist[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z));
  const length = dist.at(-1);
  const at = P.map((p, i) => (p.stop ? i : -1)).filter((i) => i >= 0);
  const S = at.map((i) => dist[i]), H = at.map((i) => P[i].y);

  // Level along each platform; a smooth incline between one platform's end and the next one's start.
  const yAt = (s) => {
    for (let k = 0; k < S.length; k++) if (Math.abs(s - S[k]) <= HALF + 1e-9) return H[k];
    let k = S.findLastIndex((v) => v < s);
    if (k < 0) k = S.length - 1;
    const j = k + 1 < S.length ? k + 1 : loop ? 0 : k;
    const a = S[k] + HALF, b = (j > k ? S[j] : S[j] + length) - HALF;
    return H[k] + (H[j] - H[k]) * smooth(Math.max(0, Math.min(1, (s - a) / (b - a || 1))));
  };
  const pts = P.map((p, i) => [p.x, yAt(dist[i]), p.z]);
  return { id: line, pts, dist, stops: S, stopIds: at.map((i) => P[i].stop), loop, length };
}

export function buildNetwork() {
  const stations = buildStations();
  const lines = Object.fromEntries(Object.keys(seqs).map((l) => [l, buildLine(l, stations)]));
  return { lines, stations: stations.map(({ dirs, ...s }) => s) };
}

// Position and unit tangent at arc length s. Loops wrap; other lines clamp to their ends.
export function sample(path, s) {
  const { pts, dist, length } = path;
  s = path.loop ? ((s % length) + length) % length : Math.max(0, Math.min(length, s));
  let lo = 0, hi = dist.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (dist[m] <= s) lo = m; else hi = m; }
  const f = dist[hi] > dist[lo] ? (s - dist[lo]) / (dist[hi] - dist[lo]) : 0;
  const a = pts[lo], b = pts[hi];
  let t = b.map((v, i) => v - a[i]);
  if (!Math.hypot(...t)) { const c = pts[Math.max(0, lo - 1)]; t = a.map((v, i) => v - c[i]); }
  const l = Math.hypot(...t) || 1;
  return { p: a.map((v, i) => v + (b[i] - v) * f), t: t.map((v) => v / l) };
}
