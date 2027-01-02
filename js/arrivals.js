// Arrivals board: the most recently modified stations, lettered in with a split-flap shuffle.
// Order comes from each repo's last push (js/data/pushes.json); projects without a public repo of Avie's use their end month.
import { h, bullet } from "./dom.js";
import { onEnter, paused } from "./motion.js";
import { projects } from "./data/projects.js";
import { lines } from "./data/profile.js";
import { hrefOf } from "./network.js";

const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const FLAPS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const DAY = 864e5;

// "Jun – Dec 2026" and "Nov 2026" both end on "Mon YYYY": that month is the fallback arrival.
function endMonth(when) {
  const m = when.match(/([A-Z][a-z]{2})\w*\s+(\d{4})\s*$/);
  return m ? new Date(Number(m[2]), MON.indexOf(m[1].toUpperCase()), 1) : new Date(0);
}

// Last push per repo, written by scripts/update-pushes.py (a GitHub Action runs it on the 1st and 15th).
async function pushes() {
  const res = await fetch(new URL("./data/pushes.json", import.meta.url));
  if (!res.ok) throw new Error(`pushes.json ${res.status}`);
  return res.json();
}

const dayMonth = (d) => `${String(d.getDate()).padStart(2, "0")} ${MON[d.getMonth()]}`;

function rowsFrom(pushed) {
  const now = Date.now();
  return projects.map((p) => {
    const v = p.repo && pushed[p.repo.toLowerCase()];
    const at = typeof v === "string" ? v : v?.at; // older files held just the time
    if (at) {
      const d = new Date(at);
      return { p, t: d, msg: v?.msg, msgAt: new Date(v?.msgAt ?? at), time: dayMonth(d), here: now - d < 14 * DAY }; // two weeks matches the twice-monthly refresh
    }
    const d = endMonth(p.when);
    const thisMonth = new Date(); thisMonth.setDate(1); thisMonth.setHours(0, 0, 0, 0);
    return { p, t: d, time: `${MON[d.getMonth()]} ${d.getFullYear()}`, here: d >= thisMonth };
  }).sort((a, b) => b.t - a.t || b.p.start.localeCompare(a.p.start));
}

// Each cell holds its real text for screen readers and a shuffling copy on top.
const cell = (text, cls = "") => h("span", { class: `arr__cell ${cls}` },
  h("span", { class: "sr-only" }, text),
  h("span", { class: "arr__flap", "aria-hidden": "true", "data-text": text }, text));

const rowEl = ({ p, time, here }) => {
  const line = lines.find((l) => l.id === p.lines[0]);
  return h("li", { class: "arr__row" },
    h("a", { class: "arr__link", href: hrefOf(p) },
      cell(time, "arr__time"),
      h("span", { class: "arr__cell arr__line" }, bullet(line.id, line.letter, `${line.name} line`)),
      cell(p.name.toUpperCase(), "arr__dest"),
      cell(p.code, "arr__plat"),
      cell(here ? "AT PLATFORM" : "ARRIVED", here ? "arr__status is-here" : "arr__status")));
};

export function buildArrivals(host, count = 6) {
  const list = h("ol", { class: "arr__rows" });
  const updates = h("ul", { class: "arr__updates" });
  const updatesBox = h("section", { class: "arr__service", "aria-labelledby": "arr-service", hidden: true },
    h("h4", { id: "arr-service", class: "arr__service-title" }, "Service updates"), updates);
  const board = h("div", { class: "arr" },
    h("h3", { class: "arr__title" }, "Arrivals"),
    h("div", { class: "arr__head", "aria-hidden": "true" }, ["Last change", "Line", "From", "Platform", "Status"].map((t) => h("span", {}, t))),
    list, updatesBox);
  host.replaceChildren(board);

  let seen = false;
  const fill = (pushed) => {
    const rows = rowsFrom(pushed);
    list.replaceChildren(...rows.slice(0, count).map(rowEl));
    // The three newest commit subjects written by hand, word for word (the script leaves automated ones out).
    const news = rows.filter((r) => r.msg).sort((a, b) => b.msgAt - a.msgAt).slice(0, 3);
    updatesBox.hidden = !news.length;
    updates.replaceChildren(...news.map(({ p, msgAt, msg }) => {
      const line = lines.find((l) => l.id === p.lines[0]);
      return h("li", { class: "arr__update" },
        bullet(line.id, line.letter, `${line.name} line`),
        h("p", {}, h("a", { href: p.repo, target: "_blank", rel: "noopener" }, p.short), h("span", { class: "arr__update-when" }, ` ${dayMonth(msgAt)}`), h("br"), msg));
    }));
    if (seen && !paused()) flip(list);
  };
  fill({});
  onEnter(board, () => { seen = true; if (!paused()) flip(list); });
  pushes().then(fill).catch(() => {}); // missing file: the end-month order stays up
}

function flip(list) { list.querySelectorAll(".arr__flap").forEach((el, i) => shuffle(el, 120 + i * 25)); }

// Letters cycle, then lock in left to right, like flaps catching.
function shuffle(el, delay) {
  clearInterval(el._flip);
  const text = el.dataset.text; let tick = 0;
  el._flip = setInterval(() => {
    if (tick++ * 40 < delay) return;
    const locked = Math.floor((tick - delay / 40) / 1.5);
    el.textContent = [...text].map((c, i) => (i < locked || c === " " ? c : FLAPS[(Math.random() * FLAPS.length) | 0])).join("");
    if (locked >= text.length) { el.textContent = text; clearInterval(el._flip); }
  }, 40);
}
