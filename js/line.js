// A line page: the diagram above a train door. Every station in order, where to change, the tools used.
import { h, icon, bullet } from "./dom.js";
import { trunk } from "./data/projects.js";
import { byId, hrefOf, allLines, lineInfo, lineLabel, stationsOn, linesAt, isCircle } from "./network.js";

const endYear = (p) => Number(p.when.match(/(\d{4})\s*$/)?.[1] || p.start.slice(0, 4));
const list = (names) => names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;

export function renderLine(host, id) {
  const l = lineInfo(id);
  if (!l) return false;
  host.replaceChildren();
  host.dataset.line = id;
  document.title = `${lineLabel(id)} · Avie Vasantlal`;

  const stops = stationsOn(id).map((s) => byId[s]);
  const y0 = Math.min(...stops.map((p) => Number(p.start.slice(0, 4)))), y1 = Math.max(...stops.map(endYear));
  const others = allLines.filter((o) => o.id !== id && stops.some((p) => linesAt(p.id).includes(o.id)));
  const summary = (isCircle(id) ? "A circle line. " : "") + `${stops.length} projects, ${y0 === y1 ? y0 : `${y0} to ${y1}`}.` +
    (others.length ? ` Change for the ${list(others.map((o) => o.id === "trunk" ? "Trunk" : o.name))} line${others.length > 1 ? "s" : ""}.` : "") +
    (id === "trunk" ? ` Ends at ${trunk.terminus.name}.` : "");

  const sign = h("header", { class: "sign", "data-line": id },
    h("div", { class: "sign__inner" },
      h("a", { class: "sign__back", href: "#/" }, icon("back"), "Back to the map"),
      h("div", { class: "sign__lines" }, h("span", { class: "sign__chip" }, bullet(id, l.letter), `${stops.length} projects`)),
      h("h1", { class: "sign__name", tabindex: "-1" }, lineLabel(id)),
      h("p", { class: "sign__summary" }, summary)),
    h("div", { class: "sign__strip", "aria-hidden": "true" }, h("span", { class: "sign__train" })));

  // The diagram: one rail, a stop per station, transfers hanging under each stop.
  const diagram = h("ol", { class: "ld", style: { "--n": stops.length + (id === "trunk" ? 1 : 0) } },
    stops.map((p, i) => {
      const transfers = linesAt(p.id).filter((o) => o !== id);
      return h("li", { class: `ld__stop${transfers.length ? " is-inter" : ""}`, style: { "--i": i } },
        h("span", { class: "ld__dot", "aria-hidden": "true" }),
        h("a", { class: "ld__name", href: hrefOf(p) }, p.short),
        h("span", { class: "ld__meta" }, h("span", { class: "mono" }, p.code), ` · ${p.when}`),
        transfers.length ? h("span", { class: "ld__change" },
          h("span", { class: "ld__change-k" }, "Change for"),
          transfers.map((o) => h("a", { class: "ld__xfer", href: `#/line/${o}`, "aria-label": lineLabel(o) }, bullet(o, lineInfo(o).letter)))) : null);
    }),
    id === "trunk" ? h("li", { class: "ld__stop is-end", style: { "--i": stops.length } }, h("span", { class: "ld__dot", "aria-hidden": "true" }), h("span", { class: "ld__name" }, trunk.terminus.name), h("span", { class: "ld__meta" }, "Terminus")) : null);

  // Tools used along the line, most-used first.
  const count = new Map();
  for (const p of stops) for (const t of p.stack) count.set(t, (count.get(t) || 0) + 1);
  const tools = [...count].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

  const nav = h("nav", { class: "lp__others", "aria-labelledby": "lp-others" },
    h("h2", { id: "lp-others", class: "pp__h" }, "Other lines"),
    h("ul", {}, allLines.filter((o) => o.id !== id).map((o) => h("li", {},
      h("a", { class: "lp__line", href: `#/line/${o.id}`, "data-line": o.id }, bullet(o.id, o.letter), h("span", {}, lineLabel(o.id)), h("span", { class: "lp__count" }, `${stationsOn(o.id).length} projects`))))));

  host.append(sign, h("div", { class: "lp" },
    h("section", { class: "lp__diagram", "aria-labelledby": "lp-route" }, h("h2", { id: "lp-route", class: "pp__h" }, "Stations"), diagram),
    h("section", { class: "pp__stack lp__tools", "aria-labelledby": "lp-tools" }, h("h2", { id: "lp-tools", class: "pp__h" }, "Tools on this line"),
      h("ul", {}, tools.map(([t, n]) => h("li", {}, t, n > 1 ? h("span", { class: "lp__n" }, ` ${n}`) : null)))),
    nav));
  return true;
}
