// Wires the data into the page and routes between the map and project pages.
import { h, icon, bullet } from "./dom.js";
import { initToggle, reduced } from "./motion.js";
import { profile, lines, toolbox, offMap, startHere } from "./data/profile.js";
import { buildMap, buildBackdrop, lineCount } from "./map.js";
import { buildTrunk } from "./trunk.js";
import { buildChart } from "./chart.js";
import { buildArrivals } from "./arrivals.js";
import { buildTimetable } from "./timetable.js";
import { renderProject } from "./project.js";
import { renderLine } from "./line.js";
import { announce } from "./board.js";
import { buildPlanner } from "./journey.js";
import { buildPreview } from "./preview.js";
import { byId, lineInfo } from "./network.js";

const $ = (slot) => document.querySelector(`[data-slot="${slot}"]`);
const root = document.documentElement;
const homeTitle = document.title;

// ---------- Static content ----------
// The name, tagline, availability and bio are already in index.html, written there by npm run pages.
$("hint").textContent = "Point at a line to trace it. Every station opens its project.";

const contact = (withText, resume) => {
  const { github, email, linkedin } = profile.links;
  return [
    resume && h("a", { class: "btn btn--solid", href: resume, target: "_blank", rel: "noopener", "aria-label": withText ? null : "Resume (PDF)" }, icon("doc"), h("span", {}, "Resume")),
    github && h("a", { class: "btn", href: github, target: "_blank", rel: "noopener", "aria-label": withText ? null : "GitHub" }, icon("github"), h("span", {}, "GitHub")),
    linkedin && h("a", { class: "btn", href: linkedin, target: "_blank", rel: "noopener", "aria-label": withText ? null : "LinkedIn" }, icon("linkedin"), h("span", {}, "LinkedIn")),
    email && h("a", { class: `btn${resume ? "" : " btn--solid"}`, href: `mailto:${email}`, "aria-label": withText ? null : "Email" }, icon("mail"), h("span", {}, withText ? email : "Email")),
  ].filter(Boolean);
};
const printBtn = h("button", { type: "button", class: "btn print-btn", onclick: () => print() }, icon("print"), h("span", {}, "Print a pocket map"));
const fillContact = (resume) => {
  $("contact").replaceChildren(...contact(false, resume));
  $("contact-footer").replaceChildren(...contact(true, resume), printBtn);
  $("closing").textContent = resume ? "End of the line. Want the full spec sheet?" : "End of the line. Get in touch.";
};
fillContact("");
// Resume slot: the buttons appear only once the PDF is actually there, so the link is never dead.
if (profile.links.resume) fetch(profile.links.resume, { method: "HEAD" })
  .then((r) => r.ok && fillContact(profile.links.resume)).catch(() => {});
$("meta").textContent = profile.location;

$("toolbox").append(...toolbox.map((g) => h("div", { class: "strip", "data-line": g.line },
  h("h4", { class: "strip__name" }, g.group),
  h("ul", { class: "strip__items" }, g.items.map((t) => h("li", {}, h("span", {}, t)))))));
$("offmap").append(...offMap.map((o) => h("li", { class: "offmap__item" }, h("span", { class: "offmap__mark", "aria-hidden": "true" }), h("h4", {}, o.title), h("p", {}, o.text))));

// ---------- Live parts ----------
initToggle($("motion"));

// Phone menu: the section links drop down under the bar; a pick, Escape or a click elsewhere closes it.
const menu = $("menu"), bar = menu.closest(".topbar");
const setMenu = (open) => { bar.classList.toggle("is-menu-open", open); menu.setAttribute("aria-expanded", String(open)); };
menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
document.addEventListener("click", (e) => { if (!menu.contains(e.target) && (e.target.closest(".topbar__menu a") || !e.target.closest(".topbar__menu"))) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && bar.classList.contains("is-menu-open")) { setMenu(false); menu.focus(); } });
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
$("start").append(h("h3", { class: "sub-title" }, "Start here"), h("ul", { class: "start__list" }, startHere.map((id) => byId[id]).map((p) =>
  h("li", {}, h("a", { class: "start__card", href: `#/p/${p.id}`, "data-line": p.lines[0] },
    bullet(p.lines[0], lineInfo(p.lines[0]).letter),
    h("b", { class: "start__name" }, p.name),
    h("span", { class: "start__summary" }, p.summary))))));
buildArrivals($("arrivals"));
buildChart($("chart"), $("filter"));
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
let here = null; // the project being shown, or null for the map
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
  const onProject = !page.hidden;
  const quiet = !arrived;
  arrived = true;

  if (kind === "p" || kind === "line") {
    const target = decodeURIComponent(id || "");
    const to = kind === "line" ? `line:${target}` : target;
    const ticket = ++trip;
    const flip = quiet ? Promise.resolve() : announce(here, to);
    here = to;
    if (!onProject) homeScroll = scrollY;
    flip.then(() => ticket === trip && swap(() => {
      if (kind === "p" || !renderLine(page, target)) renderProject(page, kind === "p" ? target : "");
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
    if (onProject) section ? section.scrollIntoView({ behavior: "instant" }) : scrollTo({ top: homeScroll, behavior: "instant" });
  };
  if (onProject) {
    const ticket = ++trip;
    const flip = quiet ? Promise.resolve() : announce(here, null);
    here = null;
    flip.then(() => { if (ticket === trip) swap(show); });
    return;
  }
  show();
  if (section) section.scrollIntoView({ behavior: reduced() || onProject ? "auto" : "smooth" });
  else if (!onProject && kind === "") scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" });
}

// The page transition opens from wherever you clicked. Links to the plain pages (p/<id>/, there for search engines and new tabs) open on the map.
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#/"], a[href^="p/"]');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  const r = a.getBoundingClientRect();
  const x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2;
  root.style.setProperty("--vt-x", `${x}px`);
  root.style.setProperty("--vt-y", `${y}px`);
  const href = a.getAttribute("href"), hash = href.replace(/^p\/(.+)\/$/, "#/p/$1");
  if (hash !== href || hash === location.hash) { e.preventDefault(); go(hash); }
});

addEventListener("hashchange", route);
route();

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
