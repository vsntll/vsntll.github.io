// Where a train is at time t: dwell at a stop, speed up, cruise, brake into the next stop. Pure math.
const DEFAULTS = { accel: 1.2, vmax: 4, dwell: 2 };

// Distance covered tau seconds into a leg of length d, and the leg's total time.
function profile(d, { accel: a, vmax }) {
  const dAcc = (vmax * vmax) / (2 * a);
  const peak = d >= 2 * dAcc ? vmax : Math.sqrt(a * d); // triangular when the leg is too short to reach top speed
  const tAcc = peak / a, cruise = d >= 2 * dAcc ? (d - 2 * dAcc) / vmax : 0, total = 2 * tAcc + cruise;
  const at = (tau) => {
    if (tau <= tAcc) return 0.5 * a * tau * tau;
    if (tau <= tAcc + cruise) return 0.5 * a * tAcc * tAcc + peak * (tau - tAcc);
    const left = total - tau;
    return d - 0.5 * a * left * left;
  };
  return { total, at };
}

// Legs of one full cycle: around a loop, or end to end and back on other lines.
const cache = new WeakMap(); // shortcut: keyed by path only, so every caller must use the same options; key on options too if they ever vary
function legsOf(path, o) {
  if (cache.has(path)) return cache.get(path);
  const S = path.stops, n = S.length, legs = [];
  if (path.loop) for (let i = 0; i < n; i++) legs.push({ from: i, to: (i + 1) % n, dir: 1, d: i + 1 < n ? S[i + 1] - S[i] : path.length - S[i] + S[0] });
  else {
    for (let i = 0; i < n - 1; i++) legs.push({ from: i, to: i + 1, dir: 1, d: S[i + 1] - S[i] });
    for (let i = n - 1; i > 0; i--) legs.push({ from: i, to: i - 1, dir: -1, d: S[i] - S[i - 1] });
  }
  for (const leg of legs) Object.assign(leg, profile(leg.d, o));
  const cycle = legs.reduce((t, l) => t + o.dwell + l.total, 0);
  const out = { legs, cycle };
  cache.set(path, out);
  return out;
}

export function trainAt(path, t, phase = 0, o = DEFAULTS) {
  const { legs, cycle } = legsOf(path, o);
  let tau = (((t + phase) % cycle) + cycle) % cycle;
  for (const leg of legs) {
    if (tau < o.dwell) return { s: path.stops[leg.from], dir: leg.dir, dwelling: true, stop: leg.from };
    tau -= o.dwell;
    if (tau < leg.total) {
      let s = path.stops[leg.from] + leg.dir * leg.at(tau);
      if (path.loop) s %= path.length;
      return { s, dir: leg.dir, dwelling: false, stop: leg.from };
    }
    tau -= leg.total;
  }
  const last = legs.at(-1); // only reached through rounding at the very end of a cycle
  return { s: path.stops[last.to], dir: last.dir, dwelling: true, stop: last.to };
}

export const cycleOf = (path, o = DEFAULTS) => legsOf(path, o).cycle;
