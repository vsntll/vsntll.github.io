// The route chart: every project newest first, spaced by real months, one column per line.
import { h, icon } from "./dom.js";
import { onEnter } from "./motion.js";
import { projects } from "./data/projects.js";
import { lines } from "./data/profile.js";
import { hrefOf } from "./network.js";

const months = (ym) => { const [y, m] = ym.split("-").map(Number); return y * 12 + m - 1; };

export function buildChart(chartHost, filterHost, more) {
  const rows = projects.filter((p) => !p.minor).sort((a, b) => months(b.start) - months(a.start));
  const cols = lines.map((l) => l.id);
  const span = Object.fromEntries(cols.map((c) => {
    const idx = rows.map((p, i) => (p.lines.includes(c) ? i : -1)).filter((i) => i >= 0);
    return [c, [Math.min(...idx), Math.max(...idx)]];
  }));

  const list = h("ol", { class: "chart__rows" }, rows.map((p, i) => {
    const prev = rows[i - 1];
    const gapMonths = prev ? months(prev.start) - months(p.start) : 0;
    const newYear = !prev || prev.start.slice(0, 4) !== p.start.slice(0, 4);
    // shortcut: gap grows 0.6rem per month and caps at 5rem; long breaks read as "a while", not to scale.
    let gap = i === 0 ? 2.5 : Math.min(0.5 + gapMonths * 0.6, 5);
    if (newYear && i > 0) gap = Math.max(gap, 3);
    const member = cols.map((c) => p.lines.includes(c));
    const first = member.indexOf(true), last = member.lastIndexOf(true);
    return h("li", { class: "chart__row", "data-lines": p.lines.join(" "), style: { "--gap": `${gap}rem` } },
      newYear ? h("span", { class: "chart__year mono", "aria-hidden": "true" }, p.start.slice(0, 4)) : null,
      h("div", { class: "chart__lanes", "aria-hidden": "true" },
        cols.map((c, ci) => {
          const [a, b] = span[c];
          if (i < a || i > b) return null;
          return h("span", { class: `lane${i > a ? " lane--up" : ""}${i < b ? " lane--down" : ""}`, "data-line": c, style: { "--col": ci } },
            member[ci] ? h("span", { class: "lane__stop" }) : null);
        }),
        last > first ? h("span", { class: "lane__transfer", style: { "--from": first, "--to": last } }) : null),
      h("span", { class: "chart__code mono" }, p.code),
      h("div", { class: "chart__main" },
        h("h3", { class: "chart__name" }, h("a", { href: hrefOf(p) }, p.name, icon("arrow"))),
        h("p", { class: "chart__summary" }, p.summary)),
      h("div", { class: "chart__side" },
        h("span", { class: "chart__when" }, p.when),
        h("span", { class: "chart__stat" }, h("b", {}, p.stat.value), " ", p.stat.label)),
    );
  }));
  chartHost.replaceChildren(list); // takes the place of the plain list of links search engines read

  // Lanes draw with the scroll where the browser can link animation to scroll (see sections.css); elsewhere each row draws as it scrolls in.
  if (!CSS.supports("animation-timeline: view()")) {
    chartHost.classList.add("chart--animate");
    for (const row of list.children) onEnter(row, () => row.classList.add("is-in"), 0.35);
  }

  // Filter by line.
  const btns = [{ id: "", name: "All lines" }, ...lines].map((l) =>
    h("button", { type: "button", class: "linefilter__btn", "data-line": l.id || null, "aria-pressed": String(!l.id), onclick: () => setFilter(l.id) },
      l.id ? h("span", { class: "bullet", "data-line": l.id, "aria-hidden": "true" }, l.letter) : null, l.name));
  filterHost.append(...btns);
  const status = h("p", { class: "linefilter__status", role: "status" });
  filterHost.after(status);

  function setFilter(id) {
    btns.forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.line || "") === (id || ""))));
    chartHost.dataset.filter = id || "";
    let n = 0;
    for (const row of list.children) {
      const on = !id || row.dataset.lines.split(" ").includes(id);
      row.classList.toggle("is-dim", !on);
      for (const lane of row.querySelectorAll(".lane")) lane.classList.toggle("is-off", !!id && lane.dataset.line !== id);
      n += on;
    }
    let hits = 0;
    for (const row of more.querySelectorAll("li")) {
      const on = !id || row.dataset.lines.split(" ").includes(id);
      row.classList.toggle("is-dim", !on);
      hits += on;
    }
    if (id && hits) more.open = true;
    n += hits;
    status.textContent = id ? `${n} projects on the ${lines.find((l) => l.id === id).name} line.` : "";
  }
  return { setFilter };
}
