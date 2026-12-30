// A project page: a route sign drenched in the line color, then the full story.
import { h, icon, bullet } from "./dom.js";
import { onEnter, paused } from "./motion.js";
import { projects } from "./data/projects.js";
import { lines, routes } from "./data/profile.js";

const byId = Object.fromEntries(projects.map((p) => [p.id, p]));
const lineName = (id) => lines.find((l) => l.id === id).name;
const letter = (id) => lines.find((l) => l.id === id).letter;

// Count a plain number up from zero; values like "27–91" or "k3s" stay as written.
function countUp(el, value) {
  const m = /^(\d+(?:\.\d+)?)(\D*)$/.exec(value);
  if (!m || paused()) return; // paused or reduced motion: show the final figure
  const target = parseFloat(m[1]), dec = (m[1].split(".")[1] || "").length, rest = m[2];
  onEnter(el, () => {
    const t0 = performance.now(), dur = 1100;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
      el.textContent = (target * e).toFixed(dec) + rest;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, 0.6);
}

function neighbours(p) {
  const order = routes[p.lines[0]].filter((x) => typeof x === "string");
  const i = order.indexOf(p.id);
  return { prev: byId[order[i - 1]], next: byId[order[i + 1]] };
}

// Copies the address of the project's plain page (p/<id>/), which has its own link preview. If copying is blocked, opens it.
function copyLink(id) {
  const url = new URL(`p/${id}/`, document.baseURI).href;
  const text = h("span", { "aria-live": "polite" }, "Copy link");
  const copy = async () => { try { await navigator.clipboard.writeText(url); text.textContent = "Link copied"; } catch { location.href = url; } };
  return h("button", { type: "button", class: "btn btn--on", onclick: copy }, icon("link"), text);
}

export function renderProject(host, id) {
  const p = byId[id];
  host.replaceChildren();
  if (!p) {
    host.removeAttribute("data-line");
    host.append(h("div", { class: "sign sign--missing" }, h("div", { class: "sign__inner" },
      h("h1", { class: "sign__name", tabindex: "-1" }, "No station by that name"),
      h("p", { class: "sign__summary" }, "This link points to a project that is not on the map."),
      h("a", { class: "btn btn--on", href: "#/projects" }, icon("back"), h("span", {}, "See every project")))));
    document.title = "Not found · Avie Vasantlal";
    return;
  }
  const primary = p.lines[0];
  host.dataset.line = primary;
  document.title = `${p.name} · Avie Vasantlal`;
  const { prev, next } = neighbours(p);

  const sign = h("header", { class: "sign", "data-line": primary },
    h("div", { class: "sign__inner" },
      h("a", { class: "sign__back", href: "#/" }, icon("back"), "Back to the map"),
      h("div", { class: "sign__lines" },
        p.lines.map((l) => h("a", { class: "sign__chip", href: `#/line/${l}` }, bullet(l, letter(l)), `${lineName(l)} line`)),
        p.trunk ? h("a", { class: "sign__chip", href: "#/line/trunk" }, bullet("trunk", "T"), "Trunk line") : null),
      h("h1", { class: "sign__name", tabindex: "-1" }, p.name),
      h("p", { class: "sign__summary" }, p.summary),
      h("dl", { class: "sign__meta" },
        h("div", {}, h("dt", {}, "Station"), h("dd", { class: "mono" }, p.code)),
        h("div", {}, h("dt", {}, "When"), h("dd", {}, p.when)),
        p.role ? h("div", {}, h("dt", {}, "Role"), h("dd", {}, p.role)) : null,
        p.team ? h("div", {}, h("dt", {}, "Team"), h("dd", {}, p.team)) : null),
      h("div", { class: "sign__links" },
        p.repo ? h("a", { class: "btn btn--on", href: p.repo, target: "_blank", rel: "noopener" }, icon("github"), h("span", {}, "Source on GitHub")) : null,
        p.site ? h("a", { class: "btn btn--on", href: p.site, target: "_blank", rel: "noopener" }, icon("external"), h("span", {}, "Live site")) : null,
        copyLink(p.id))),
    h("div", { class: "sign__strip", "aria-hidden": "true" }, h("span", { class: "sign__train" })));

  const results = h("section", { class: "pp__results", "aria-labelledby": "pp-results" },
    h("h2", { id: "pp-results", class: "pp__h" }, "By the numbers"),
    h("dl", {}, p.results.map((r) => {
      const v = h("dt", { class: "pp__value" }, r.value);
      countUp(v, r.value);
      return h("div", { class: "pp__result" }, v, h("dd", {}, r.label));
    })));

  const flow = p.flow ? h("section", { class: "pp__flow", "aria-labelledby": "pp-flow" },
    h("h2", { id: "pp-flow", class: "pp__h" }, "How it flows"),
    h("ol", { class: "flow", style: { "--n": p.flow.length } },
      h("span", { class: "flow__packet", "aria-hidden": "true" }),
      p.flow.map(([name, detail]) => h("li", { class: "flow__stop" }, h("span", { class: "flow__dot", "aria-hidden": "true" }), h("b", {}, name), h("span", {}, detail))))) : null;
  // Run the flow down the page whenever a stop's words don't fit its column, so labels never run into each other.
  const rail = flow?.querySelector(".flow");
  if (rail) new ResizeObserver(() => {
    rail.classList.remove("is-v");
    const stops = [...rail.querySelectorAll(".flow__stop")];
    if (stops.some((li) => li.scrollWidth > li.clientWidth + 1 || li.clientWidth < 112)) rail.classList.add("is-v");
  }).observe(rail);

  const list = (title, items, key) => items?.length ? h("section", { class: `pp__list pp__list--${key}`, "aria-labelledby": `pp-${key}` },
    h("h2", { id: `pp-${key}`, class: "pp__h" }, title), h("ul", {}, items.map((t) => h("li", {}, t)))) : null;

  const nav = h("nav", { class: "pp__nav", "aria-label": `Along the ${lineName(primary)} line` },
    prev ? h("a", { class: "pp__step pp__step--prev", href: `#/p/${prev.id}` }, h("span", { class: "pp__step-k" }, icon("back"), "Previous stop"), h("span", { class: "pp__step-n" }, prev.name)) : h("span"),
    next ? h("a", { class: "pp__step pp__step--next", href: `#/p/${next.id}` }, h("span", { class: "pp__step-k" }, "Next stop", icon("arrow")), h("span", { class: "pp__step-n" }, next.name)) : h("span"));

  const shots = p.images ? h("div", { class: "pp__shots" }, p.images.map((i) => h("figure", {},
    h("img", { src: i.src, width: i.w, height: i.h, alt: i.alt }), h("figcaption", {}, i.caption)))) : null;

  host.append(sign, h("div", { class: "pp" },
    h("div", { class: "pp__main" },
      shots,
      h("section", { class: "pp__overview", "aria-label": "Overview" }, p.overview.map((t) => h("p", {}, t))),
      flow,
      list("What I built", p.built, "built"),
      list("Under the hood", p.details, "details")),
    h("aside", { class: "pp__side" },
      results,
      p.notes ? h("section", { class: "pp__notes", "aria-labelledby": "pp-notes" }, h("h2", { id: "pp-notes", class: "pp__h" }, "Scope notes"), h("p", {}, p.notes)) : null,
      h("section", { class: "pp__stack", "aria-labelledby": "pp-stack" }, h("h2", { id: "pp-stack", class: "pp__h" }, "Stack"), h("ul", {}, p.stack.map((t) => h("li", {}, t))))),
    nav));
}
