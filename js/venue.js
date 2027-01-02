// Stadiums on the map: a project with a `venue` gets a small field by its station, and opening it dives into that field.
// The project's own site reads sessionStorage "zoom" and starts from the same turf, so the two pages read as one move.
import { s, h } from "./dom.js";
import { paused } from "./motion.js";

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

let busy = false;

// Dive into the stadium, then open the site. Returns false when it should open as a plain link instead.
export function enterVenue(stn, project) {
  if (busy) return true;
  const field = stn.querySelector(".venue__turf"), scene = document.querySelector(".hero");
  if (paused() || !scene.animate) return false;
  busy = true;
  document.head.append(h("link", { rel: "prefetch", href: project.site }));
  const r = field.getBoundingClientRect(), hero = scene.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = innerWidth / 2 - cx, dy = innerHeight / 2 - cy;
  const k = Math.max(innerWidth / r.width, innerHeight / r.height) * 1.05;
  // On phones the map stands on its side, and the field with it.
  const tall = r.height > r.width;
  const big = s("svg", { class: "dive__field", viewBox: tall ? `0 0 ${H} ${W}` : `0 0 ${W} ${H}`, preserveAspectRatio: "none",
    style: { width: `${r.width * k}px`, height: `${r.height * k}px` } }, s("g", tall ? { transform: `translate(${H} 0) rotate(90)` } : {}, turf(project.venue.kind)));
  const cover = h("div", { class: "dive__cover" }), dive = h("div", { class: "dive", "aria-hidden": "true" }, big, cover);
  document.body.append(dive);
  const root = document.documentElement;
  root.classList.add("is-paused", "is-diving"); // trains redraw the map, which the zoom can't afford
  const t = { duration: 950, easing: "cubic-bezier(0.6, 0, 0.75, 0.3)", fill: "forwards" };
  scene.style.transformOrigin = `${cx - hero.left}px ${cy - hero.top}px`;
  // Same path and easing for both, so the sharp field stays locked to the one on the map.
  const moves = [
    scene.animate([{ transform: "none" }, { transform: `translate(${dx}px, ${dy}px) scale(${k})` }], t),
    big.animate([{ transform: `translate(-50%, -50%) translate(${-dx}px, ${-dy}px) scale(${1 / k})` }, { transform: "translate(-50%, -50%) translate(0px, 0px) scale(1)" }], t),
    cover.animate([{ opacity: 0 }, { opacity: 0, offset: 0.75 }, { opacity: 1 }], t),
  ];
  const reset = () => { moves.forEach((m) => m.cancel()); dive.remove(); scene.style.transformOrigin = ""; root.classList.remove("is-paused", "is-diving"); busy = false; };
  addEventListener("pageshow", (e) => { if (e.persisted) reset(); }, { once: true }); // Back can restore this page as it was left
  moves[1].finished.then(() => {
    try { sessionStorage.setItem("zoom", project.id); } catch {} // storage blocked: the site plays its normal startup
    location.href = project.site;
  }, () => {});
  return true;
}
