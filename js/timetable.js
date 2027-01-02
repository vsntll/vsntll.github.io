// Experience as a timetable: one line per role across real years, with a live "today" marker.
import { h, icon } from "./dom.js";
import { onEnter } from "./motion.js";
import { experience, leadership, education, independent } from "./data/profile.js";
import { byId, hrefOf } from "./network.js";

const months = (ym) => { const [y, m] = ym.split("-").map(Number); return y * 12 + m - 1; };

export function buildTimetable(host, jobsHost) {
  const now = new Date();
  const nowM = now.getFullYear() * 12 + now.getMonth();
  const y0 = 2022, from = y0 * 12, to = nowM + 4; // a few months of room after Today
  const pct = (m) => `${((Math.min(Math.max(m, from), to) - from) / (to - from)) * 100}%`;

  const rows = [
    { name: education.school, sub: education.degree, when: education.when, start: education.start, end: education.end, line: "academic" },
    ...experience.map((e) => ({ name: e.org, sub: e.role, when: e.when, start: e.start, end: e.end, line: e.line })),
    ...leadership.map((l) => ({ name: l.org, sub: l.role, when: l.when, start: l.start, end: l.end, line: "trunk" })),
    independent,
  ].sort((a, b) => months(a.start) - months(b.start));

  // A year label steps aside when "Today" or the end of the axis sits on top of it.
  const years = [], clear = (to - from) * 0.04;
  for (let m = from; m <= to - clear; m += 12) if (Math.abs(m - nowM) > clear) years.push(m / 12);

  const table = h("div", { class: "tt", style: { "--years": (to - from) / 12 } },
    h("div", { class: "tt__axis", "aria-hidden": "true" },
      years.map((y) => h("span", { class: "tt__year mono", style: { left: pct(y * 12) } }, String(y)))),
    h("ol", { class: "tt__rows" }, rows.map((r) =>
      h("li", { class: "tt__row" },
        h("div", { class: "tt__label" },
          h("span", { class: "tt__name" }, r.name),
          h("span", { class: "tt__sub" }, r.sub),
          h("span", { class: "tt__when mono" }, r.when)),
        h("div", { class: "tt__track", "aria-hidden": "true" },
          h("span", { class: "tt__seg", "data-line": r.line, style: { left: pct(months(r.start)), width: `calc(${pct(r.end ? months(r.end) : nowM)} - ${pct(months(r.start))})` } },
            h("span", { class: "tt__end tt__end--a" }), h("span", { class: "tt__end tt__end--b" })))))),
    h("div", { class: "tt__now", style: { "--k": (nowM - from) / (to - from) }, "aria-hidden": "true" },
      h("span", { class: "tt__now-dot" }),
      h("span", { class: "tt__now-label mono" }, `Today · ${now.toLocaleString("en-US", { month: "short" })} ${now.getFullYear()}`)),
  );
  host.append(table);
  host.classList.add("timetable--animate");
  onEnter(host, () => host.classList.add("is-in"), 0.3);

  jobsHost.append(h("ul", { class: "jobs__list" }, experience.map((e) =>
    h("li", { class: "job", "data-line": e.line },
      h("div", { class: "job__head" },
        h("span", { class: "bullet", "data-line": e.line, "aria-hidden": "true" }, e.line[0].toUpperCase()),
        h("div", {},
          h("h3", { class: "job__role" }, e.role),
          h("p", { class: "job__org" }, `${e.org} · ${e.where}`)),
        h("span", { class: "job__when mono" }, e.when)),
      h("ul", { class: "job__points" }, e.points.map((pt) => h("li", {}, pt))),
      e.project ? h("a", { class: "job__link", href: hrefOf(byId[e.project]) }, "Open the project page", icon("arrow")) : null))));
}
