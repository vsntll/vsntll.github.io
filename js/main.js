// Wires the data into the page and routes between the map and the line pages.
import "./topbar.js";
import { h, icon, bullet } from "./dom.js";
import { reduced } from "./motion.js";
import { lines, toolbox, offMap } from "./data/profile.js";
import { buildMap, buildBackdrop, lineCount } from "./map.js";
import { buildTrunk } from "./trunk.js";
import { buildChart } from "./chart.js";
import { buildArrivals } from "./arrivals.js";
import { buildTimetable } from "./timetable.js";
import { renderLine } from "./line.js";
import { announce } from "./board.js";
import { buildPlanner } from "./journey.js";
import { buildPreview } from "./preview.js";
import { byId, lineInfo, projectsUsing } from "./network.js";

const $ = (slot) => document.querySelector(`[data-slot="${slot}"]`);
const root = document.documentElement;
const homeTitle = document.title;

// ---------- Static content ----------
// The hero text, contact links, Start here cards and More list are already in index.html, written there by npm run pages.
$("hint").textContent = "Point at a line to trace it. Every station opens its project.";

$("contact-footer").append(h("button", { type: "button", class: "btn print-btn", onclick: () => print() }, icon("print"), h("span", {}, "Print a pocket map")));

// Pressing a tool lists the projects that use it under its strip; pressing it again closes the list.
$("toolbox").append(...toolbox.map((g) => {
  const proof = h("div", { class: "strip__proof", id: `proof-${g.line}`, role: "status", hidden: true });
  const toggle = (e) => {
    const btn = e.currentTarget, open = btn.getAttribute("aria-expanded") !== "true";
    strip.querySelectorAll("button").forEach((b) => b.setAttribute("aria-expanded", String(b === btn && open)));
    proof.hidden = !open;
    proof.replaceChildren(h("span", {}, `${btn.textContent} is used in:`), ...projectsUsing(btn.textContent).map((p) => h("a", { href: `p/${p.id}/` }, p.name)));
  };
  const strip = h("div", { class: "strip", "data-line": g.line },
    h("h4", { class: "strip__name" }, g.group),
    h("ul", { class: "strip__items" }, g.items.map((t) => h("li", {}, h("button", { type: "button", "aria-expanded": "false", "aria-controls": proof.id, onclick: toggle }, t)))),
    proof);
  return strip;
}));
$("offmap").append(...offMap.map((o) => h("li", { class: "offmap__item" }, h("span", { class: "offmap__mark", "aria-hidden": "true" }), h("h4", {}, o.title), h("p", {}, o.text))));

// ---------- Live parts ----------
buildBackdrop();
const map2d = buildMap($("map"));
let map3d = null;
// The legend and journey planner talk to both maps; the 3D one joins once it has loaded.
const map = {
  ...map2d,
  focus: (id) => { map2d.focus(id); map3d?.focus(id); },
  journey: (legs) => { map2d.journey(legs); map3d?.journey(legs); },
};
buildPreview($("map"), map2d);
init3d();
buildPlanner($("plan"), map);
buildTrunk($("trunk"));
buildArrivals($("arrivals"));
buildChart($("chart"), $("filter"), $("more"));
buildTimetable($("timetable"), $("jobs"));

const legendItems = [...lines, { id: "trunk", letter: "T", name: "Trunk: turbine to cloud" }];
$("legend").append(...legendItems.map((l) => h("li", {},
  h("button", {
    type: "button", class: "legend__line", "data-line": l.id,
    onmouseenter: () => map.focus(l.id), onmouseleave: () => map.focus(null),
    onfocus: () => map.focus(l.id), onblur: () => map.focus(null),
    onclick: () => go(`#/line/${l.id}`),
  },
    bullet(l.id, l.letter),
    h("span", {}, l.name, " ", h("span", { class: "legend__count" }, `${lineCount(l.id)} projects`)),
    h("span", { class: "legend__swatch", "aria-hidden": "true" })))));

// ---------- Routing ----------
const home = document.querySelector('[data-view="home"]');
const page = document.querySelector('[data-view="project"]');
let homeScroll = 0;
let here = null; // the line page being shown, or null for the map
let arrived = false; // no board on the very first load
let trip = 0; // only the latest click gets to change the page

function go(hash) {
  if (location.hash === hash) route(); else location.hash = hash;
}

function swap(fn) {
  if (!document.startViewTransition || reduced()) return fn();
  document.startViewTransition(fn);
}

function route() {
  const hash = location.hash || "#/";
  if (!hash.startsWith("#/")) return; // plain anchors like #main
  const [, kind, id] = hash.split("/");
  if (kind === "p" || (kind === "line" && !lineInfo(id))) { // projects used to open here; older links still point at #/p/<id>
    location.replace(kind === "p" && byId[id] ? `p/${id}/` : "404.html");
    return;
  }
  const onLine = !page.hidden;
  const quiet = !arrived;
  arrived = true;

  if (kind === "line") {
    const to = `line:${id}`;
    const ticket = ++trip;
    const flip = quiet ? Promise.resolve() : announce(here, to);
    here = to;
    if (!onLine) homeScroll = scrollY;
    flip.then(() => ticket === trip && swap(() => {
      renderLine(page, id);
      home.hidden = true; page.hidden = false;
      scrollTo({ top: 0, behavior: "instant" }); // the page swap hides the jump; smooth would show it
      page.querySelector("h1")?.focus({ preventScroll: true });
    }));
    return;
  }

  const section = kind && document.getElementById(kind);
  const show = () => {
    page.hidden = true; home.hidden = false;
    document.title = homeTitle;
    // Coming back from a page: land where you left off (or on the section asked for) in one jump, inside the swap.
    if (onLine) section ? section.scrollIntoView({ behavior: "instant" }) : scrollTo({ top: homeScroll, behavior: "instant" });
  };
  if (onLine) {
    const ticket = ++trip;
    const flip = quiet ? Promise.resolve() : announce(here, null);
    here = null;
    flip.then(() => { if (ticket === trip) swap(show); });
    return;
  }
  show();
  if (section) section.scrollIntoView({ behavior: reduced() ? "auto" : "smooth" });
  else if (kind === "" && !quiet) scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" });
}

// The page transition opens from wherever you clicked.
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#/"]');
  if (!a) return;
  const r = a.getBoundingClientRect();
  const x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2;
  root.style.setProperty("--vt-x", `${x}px`);
  root.style.setProperty("--vt-y", `${y}px`);
  if (a.getAttribute("href") === location.hash) { e.preventDefault(); route(); }
});

addEventListener("hashchange", route);
route();

// Back from a project, or a reload: put the scroll back here. The browser's own restore can run late with a position from before the last scroll.
try {
  const y = Number(sessionStorage.getItem("homeY"));
  history.scrollRestoration = "manual";
  addEventListener("pagehide", () => { sessionStorage.setItem("homeY", scrollY); });
  if (!here && ["back_forward", "reload"].includes(performance.getEntriesByType("navigation")[0]?.type)) scrollTo({ top: y, behavior: "instant" });
} catch {} // storage blocked: the browser's own restore still applies

// ---------- 3D view ----------
// Off by default; three.js and the scene load only on the first press, and failures fall back to the flat map.
function init3d() {
  const btn = $("toggle3d"), host = $("map3d"), msg = $("msg3d"), net = $("map");
  const gl = document.createElement("canvas");
  if (!(gl.getContext("webgl2") || gl.getContext("webgl"))) return;
  btn.hidden = false;
  let on = false, loading = null;
  const show = (v) => {
    on = v;
    btn.setAttribute("aria-pressed", String(v));
    btn.textContent = v ? "Flat map" : "3D view";
    net.classList.toggle("is-3d", v);
    host.hidden = !v;
    map3d?.setRunning(v);
  };
  const fail = () => {
    map3d?.dispose(); map3d = null; loading = null;
    show(false);
    msg.textContent = "3D view couldn't load.";
  };
  btn.addEventListener("click", async () => {
    msg.textContent = "";
    if (on) return show(false);
    show(true);
    if (map3d || loading) return;
    const bar = h("div", { class: "map3d__progress" });
    host.replaceChildren(bar);
    loading = import("./map3d/index.js")
      .then((m) => m.mount(host, { onProgress: (f) => bar.style.setProperty("--p", f), onFail: fail }))
      .then((api) => {
        bar.remove();
        map3d = api;
        if (new URLSearchParams(location.search).has("debug")) window.__map3d = api;
        api.setRunning(on);
      })
      .catch(fail);
  });
}
