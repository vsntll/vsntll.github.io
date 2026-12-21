// The network map: lines draw in, trains run, every station is a link to its page.
import { s, h } from "./dom.js";
import { projects, trunk } from "./data/projects.js";
import { lines, routes } from "./data/profile.js";

const byId = Object.fromEntries(projects.map((p) => [p.id, p]));
const pt = (stop) => (Array.isArray(stop) ? stop : [byId[stop].map.x, byId[stop].map.y]);
const pathOf = (stops) => stops.map(pt).map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");
const linesOf = (p) => (p.trunk ? [...p.lines, "trunk"] : p.lines);
const nameOf = (id) => (id === "trunk" ? "Trunk" : lines.find((l) => l.id === id).name);

const allRoutes = () => [
  ...lines.map((l) => ({ id: l.id, d: pathOf(routes[l.id]) })),
  { id: "trunk", d: pathOf([...trunk.stops, [trunk.terminus.map.x, trunk.terminus.map.y]]) },
];

export function buildMap(host) {
  const all = allRoutes();
  const svg = s("svg", { class: "map", viewBox: "60 70 1250 690", role: "group", "aria-label": "Network map of projects. Each station links to its project page." },
    s("defs", {}, s("pattern", { id: "grid", width: 40, height: 40, patternUnits: "userSpaceOnUse" }, s("circle", { cx: 20, cy: 20, r: 1.4 }))),
    s("rect", { class: "map__grid", x: -400, y: -200, width: 2040, height: 1160, fill: "url(#grid)" }),
  );

  // Glow bands under, cores over, then the light pulses that stand in for trains.
  const layer = (cls) => all.map((r, i) => s("path", { class: cls, "data-line": r.id, d: r.d, pathLength: 1, style: { "--d": `${200 + i * 90}ms` } }));
  const glows = layer("route__glow"), routeEls = layer("route"), pulses = layer("route__pulse");
  const journeyLayer = s("g", { class: "journey" });
  svg.append(s("g", { "aria-hidden": "true" }, glows, routeEls, pulses, journeyLayer));

  // Stations, in reading order so the tab order makes sense.
  const order = [...projects].sort((a, b) => a.map.y - b.map.y || a.map.x - b.map.x);
  const stns = order.map((p, i) => {
    const { x, y, label: [dx, dy, anchor] } = p.map;
    const ls = linesOf(p);
    const inter = ls.length > 1;
    return s("a", { class: "stn", href: `#/p/${p.id}`, "data-id": p.id, "data-line": p.lines[0], "data-lines": ls.join(" "), style: { "--d": `${700 + i * 35}ms` }, "aria-label": `${p.name}. ${ls.map(nameOf).join(", ")} line${ls.length > 1 ? "s" : ""}.` },
      s("circle", { class: "stn__hit", cx: x, cy: y, r: 22 }),
      s("circle", { class: "stn__pulse", cx: x, cy: y, r: 12 }),
      s("circle", { class: inter ? "stn__ring" : "stn__dot", cx: x, cy: y, r: inter ? 11 : 8 }),
      s("text", { class: "stn__label", x: x + dx, y: y + dy, "text-anchor": anchor }, p.short),
      s("text", { class: "stn__code", x: x + dx, y: y + dy + 17, "text-anchor": anchor }, p.code),
    );
  });
  const t = trunk.terminus.map;
  const terminus = s("g", { class: "stn stn--terminus", "aria-hidden": "true", style: { "--d": "1300ms" } },
    s("rect", { class: "stn__end", x: t.x - 9, y: t.y - 22, width: 18, height: 44, rx: 9 }),
    s("text", { class: "stn__label", x: t.x + t.label[0], y: t.y + t.label[1], "text-anchor": t.label[2] }, trunk.terminus.name));
  svg.append(s("g", { class: "stations" }, stns, terminus));

  const key = (mark, text) => h("span", { class: "stn-key" }, s("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, mark), text);
  const caption = h("p", { class: "netmap__caption" },
    key(s("circle", { cx: 12, cy: 12, r: 6, fill: "var(--white)", stroke: "var(--line-software)", "stroke-width": 3.5 }), "Station"),
    key(s("circle", { cx: 12, cy: 12, r: 9, fill: "var(--white)", stroke: "var(--night)", "stroke-width": 3 }), "Interchange: one project, several lines"),
  );
  host.append(svg, caption);

  // Light pulses run at one speed on every line, so long lines take longer.
  for (const p of pulses) p.style.setProperty("--dur", `${(p.getTotalLength() / 85).toFixed(1)}s`);

  // Focus one line, or a planned journey: everything else steps back.
  let trip = null; // { legs, ids } while a journey is planned
  const focus = (id) => {
    if (!id && trip) return showTrip();
    svg.classList.toggle("is-focus", !!id);
    svg.classList.remove("is-journey");
    for (const el of [...glows, ...routeEls, ...pulses]) el.classList.toggle("is-on", el.dataset.line === id);
    for (const el of stns) { el.classList.toggle("is-on", !!id && el.dataset.lines.split(" ").includes(id)); el.classList.remove("is-end"); }
    terminus.classList.toggle("is-on", id === "trunk");
  };
  const showTrip = () => {
    svg.classList.add("is-focus", "is-journey");
    for (const el of [...glows, ...routeEls, ...pulses]) el.classList.remove("is-on");
    terminus.classList.remove("is-on");
    const ends = [trip.ids[0], trip.ids.at(-1)];
    for (const el of stns) { const id = el.dataset.id; el.classList.toggle("is-on", trip.ids.includes(id)); el.classList.toggle("is-end", ends.includes(id)); }
  };
  // Each leg draws in its own line colour, one after another, along the real track.
  const journey = (legs) => {
    trip = legs && { legs, ids: [...new Set(legs.flatMap((l) => l.stops))] };
    journeyLayer.replaceChildren(...(legs || []).flatMap((leg, i) => {
      const d = leg.pts.map(([x, y], j) => `${j ? "L" : "M"}${x} ${y}`).join(" ");
      const a = { "data-line": leg.line, d, pathLength: 1, style: { "--d": `${i * 450}ms` } };
      return [s("path", { ...a, class: "route__glow is-on" }), s("path", { ...a, class: "route is-on" })];
    }));
    focus(null);
  };
  return { focus, journey, stations: stns };
}

export const lineCount = (id) => projects.filter((p) => linesOf(p).includes(id)).length;

// The same network, huge and faint, fixed behind the light sections.
export function buildBackdrop() {
  const el = h("div", { class: "backdrop", "aria-hidden": "true" },
    s("svg", { viewBox: "0 0 1240 760", preserveAspectRatio: "xMidYMid slice" },
      allRoutes().flatMap((r) => [s("path", { class: "backdrop__band", "data-line": r.id, d: r.d }), s("path", { "data-line": r.id, d: r.d })])));
  document.body.prepend(el);
}
