// Stadiums on the map: a project with a `venue` gets a small field by its station.
import { s } from "./dom.js";

const TURF = "#67ad58", TURF_2 = "#5da14f", W = 100, H = 56;

// The field on a 100 x 56 grid.
function turf(kind) {
  const line = (d) => s("path", { d, fill: "none", stroke: "#fff", "stroke-width": 0.7 });
  const stripes = [1, 3, 5, 7, 9].map((i) => s("rect", { x: i * 10, y: 0, width: 10, height: H, fill: TURF_2 }));
  const base = s("rect", { class: "venue__turf", width: W, height: H, fill: TURF });
  if (kind === "football") return [base, stripes,
    s("rect", { width: 9, height: H, fill: "#d90f2e" }), s("rect", { x: 91, width: 9, height: H, fill: "#0b5fd7" }),
    line([9, 17.2, 25.4, 33.6, 41.8, 50, 58.2, 66.4, 74.6, 82.8, 91].map((x) => `M${x} 0V${H}`).join("")),
    s("ellipse", { cx: 50, cy: 28, rx: 5, ry: 3, fill: "#8a4522", stroke: "#111", "stroke-width": 0.6 })];
  return [base, stripes, line(`M50 2V54M2 2H98V54H2ZM2 14H16V42H2M98 14H84V42H98M2 21H7V35H2M98 21H93V35H98`),
    s("circle", { cx: 50, cy: 28, r: 8, fill: "none", stroke: "#fff", "stroke-width": 0.7 }),
    s("circle", { cx: 50, cy: 28, r: 1.8, fill: "#fff", stroke: "#111", "stroke-width": 0.5 })];
}

export const VENUE = { w: 107, h: 66 }; // the whole stadium, in map pixels

export function drawVenue({ kind, x, y }) {
  const crowd = ["#e0533d", "#3d6fe0", "#f2b84b", "#fbfbf8"].map((c, i) =>
    s("rect", { x: -3.5, y: -3.5, width: W + 7, height: H + 7, rx: 4, fill: "none", stroke: c, "stroke-width": 2.6, "stroke-dasharray": "2 9", "stroke-dashoffset": i * 2.75 }));
  return s("g", { class: "venue", transform: `translate(${x} ${y}) scale(0.94) translate(${-W / 2} ${-H / 2})` },
    s("rect", { x: -3, y: -3, width: W + 14, height: H + 14, rx: 8, fill: "#2a4a2a", opacity: 0.28 }),
    s("rect", { x: -7, y: -7, width: W + 14, height: H + 14, rx: 8, fill: "#c9ced3", stroke: "#1f2430", "stroke-width": 1.2 }),
    crowd, turf(kind));
}

