// The network map: a little town seen from above, lines draw in, trains run, every station is a link to its page.
import { s, h } from "./dom.js";
import { projects, trunk } from "./data/projects.js";
import { lines } from "./data/profile.js";
import { drawTown, runTrains } from "./flattown.js";
import { hrefOf, routePath, rounded, stationKeys } from "./network.js";
import { drawVenue, enterVenue, VENUE } from "./venue.js";
import { placeLabels } from "./placelabels.js";

const linesOf = (p) => (p.trunk ? [...p.lines, "trunk"] : p.lines);
const nameOf = (id) => (id === "trunk" ? "Turbine to cloud" : lines.find((l) => l.id === id).name);

// Drawn from the same rounded paths the trains run on.
const dOf = (pts) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
const allRoutes = () => [...lines.map((l) => l.id), "trunk"].map((id) => ({ id, d: dOf(routePath(id).pts) }));

export function buildMap(host) {
  const all = allRoutes();
  const svg = s("svg", { class: "map", viewBox: "60 70 1250 690", role: "group", "aria-label": "Network map of projects. Each station links to its project page." },
    drawTown(),
  );

  // Ballast bands under, line color over, then the trains.
  const layer = (cls) => all.map((r, i) => s("path", { class: cls, "data-line": r.id, d: r.d, pathLength: 1, style: { "--d": `${200 + i * 90}ms` } }));
  const glows = layer("route__glow"), routeEls = layer("route"), pulses = runTrains(svg);
  const journeyLayer = s("g", { class: "journey" });
  svg.append(s("g", { "aria-hidden": "true" }, glows, routeEls, pulses, journeyLayer));

  // Stations, in reading order so the tab order makes sense.
  const order = [...projects].sort((a, b) => a.map.y - b.map.y || a.map.x - b.map.x);
  const stns = order.map((p, i) => {
    const { x, y, label: [dx, dy, anchor] } = p.map;
    const ls = linesOf(p);
    const inter = ls.length > 1;
    const enter = (e) => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey && enterVenue(e.currentTarget, p)) e.preventDefault(); };
    return s("a", { class: "stn", onclick: p.venue && enter, href: hrefOf(p), "data-id": p.id, "data-line": p.lines[0], "data-lines": ls.join(" "), style: { "--d": `${700 + i * 35}ms` }, "aria-label": `${p.name}. ${ls.map(nameOf).join(", ")} line${ls.length > 1 ? "s" : ""}.` },
      p.venue && drawVenue(p.venue),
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
  const turn = s("g", { class: "map__turn" });
  turn.append(...svg.childNodes);
  svg.append(turn);
  host.append(svg, caption);
  upright(svg, turn);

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
  // Each leg draws in its own line color, one after another, along the real track.
  const journey = (legs) => {
    trip = legs && { legs, ids: [...new Set(legs.flatMap((l) => l.stops))] };
    journeyLayer.replaceChildren(...(legs || []).flatMap((leg, i) => {
      const d = dOf(rounded(leg.pts, stationKeys));
      const a = { "data-line": leg.line, d, pathLength: 1, style: { "--d": `${i * 450}ms` } };
      return [s("path", { ...a, class: "route__glow is-on" }), s("path", { ...a, class: "route is-on" })];
    }));
    focus(null);
  };
  return { focus, journey, stations: stns };
}

// Phones: the wide map stands on its side so it fills the screen and every name fits. Names are placed afresh, kept upright.
const WIDE = "60 70 1250 690", TALL = { x: -775, y: 75, w: 720, h: 1200 };
function upright(svg, turn) {
  const mq = matchMedia("(max-width: 600px)");
  // Small boxes every 10 units along each line, in upright screen units, so names can keep off the track.
  const lineBoxes = () => [...lines.map((l) => l.id), "trunk"].flatMap((id) => {
    const p = routePath(id), out = [];
    for (let d = 0; d <= p.length; d += 10) { const [x, y] = p.at(d); out.push({ x: -y - 6, y: x - 6, w: 12, h: 12 }); }
    return out;
  });
  const venueBoxes = projects.filter((p) => p.venue).map(({ venue: v }) => ({ x: -v.y - VENUE.h / 2 - 4, y: v.x - VENUE.w / 2 - 4, w: VENUE.h + 8, h: VENUE.w + 8 }));
  const labels = [...svg.querySelectorAll(".stn__label")].map((el) => {
    const dot = el.parentNode.querySelector(".stn__dot, .stn__ring, .stn__end");
    const X = +(dot.getAttribute("cx") ?? +dot.getAttribute("x") + 9), Y = +(dot.getAttribute("cy") ?? +dot.getAttribute("y") + 22);
    return { el, X, Y, wide: ["x", "y", "text-anchor"].map((a) => el.getAttribute(a)) };
  });
  const apply = () => {
    const tall = mq.matches;
    svg.classList.toggle("is-portrait", tall);
    svg.setAttribute("viewBox", tall ? `${TALL.x} ${TALL.y} ${TALL.w} ${TALL.h}` : WIDE);
    turn.setAttribute("transform", tall ? "rotate(90)" : "");
    if (!tall) {
      for (const l of labels) { ["x", "y", "text-anchor"].forEach((a, i) => l.el.setAttribute(a, l.wide[i])); l.el.removeAttribute("transform"); }
      return;
    }
    // rotate(90) sends (x, y) to (-y, x) on screen.
    const spots = placeLabels(labels.map((l) => ({ x: -l.Y, y: l.X, w: l.el.getComputedTextLength() || l.el.textContent.length * 12 })), { height: 22, bounds: TALL, avoid: [...lineBoxes(), ...venueBoxes] });
    labels.forEach((l, i) => {
      const p = spots[i];
      // The counter-turn keeps the text level; inside it, x/y offsets read as screen offsets.
      l.el.setAttribute("x", l.X + p.dx); l.el.setAttribute("y", l.Y + p.dy); l.el.setAttribute("text-anchor", p.anchor);
      l.el.setAttribute("transform", `rotate(-90 ${l.X} ${l.Y})`);
    });
  };
  mq.addEventListener("change", apply);
  requestAnimationFrame(apply); // after it's on the page, so names can be measured
}

export const lineCount = (id) => projects.filter((p) => linesOf(p).includes(id)).length;

// The same network, huge and faint, fixed behind the light sections.
export function buildBackdrop() {
  const el = h("div", { class: "backdrop", "aria-hidden": "true" },
    s("svg", { viewBox: "0 0 1240 760", preserveAspectRatio: "xMidYMid slice" },
      allRoutes().flatMap((r) => [s("path", { class: "backdrop__band", "data-line": r.id, d: r.d }), s("path", { "data-line": r.id, d: r.d })])));
  document.body.prepend(el);
}
