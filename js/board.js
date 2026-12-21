// The platform board: "Now leaving" flips to "Now approaching" whenever you change stations.
import { h, bullet } from "./dom.js";
import { reduced } from "./motion.js";
import { byId, lineInfo, lineLabel } from "./network.js";

// A stop is a project id, "line:<id>" for a line page, or null for the map itself.
const stop = (id) => {
  if (id?.startsWith("line:")) { const l = lineInfo(id.slice(5)); return l && { line: l.id, letter: l.letter, name: lineLabel(l.id) }; }
  const p = byId[id];
  return p && { line: p.lines[0], letter: lineInfo(p.lines[0]).letter, name: p.name };
};

const row = (label, id) => {
  const st = stop(id);
  return h("div", { class: "board__row", "data-line": st ? st.line : null },
    h("div", { class: "board__inner" },
      st ? bullet(st.line, st.letter) : h("span", { class: "bullet bullet--map", "aria-hidden": "true" }, "AV"),
      h("span", { class: "board__label" }, label),
      h("span", { class: "board__name" }, st ? st.name : "The map")));
};

const board = h("div", { class: "board", "aria-hidden": "true" });
document.body.append(board);
let timers = [];

// Shows "Now leaving", then flips to "Now approaching". Resolves at the flip, which is when the page should change.
export function announce(from, to) {
  timers.forEach(clearTimeout);
  if (reduced() || from === to || (to && !stop(to))) return Promise.resolve(); // nothing to announce for a dead link
  board.replaceChildren(h("div", { class: "board__stack" }, row("Now leaving", from), row("Now approaching", to)), h("span", { class: "board__train" }));
  board.classList.remove("is-on", "is-approaching");
  void board.offsetWidth; // restart the sequence on rapid clicks
  board.classList.add("is-on");
  return new Promise((resolve) => {
    timers = [
      setTimeout(() => { board.classList.add("is-approaching"); resolve(); }, 600),
      setTimeout(() => board.classList.remove("is-on"), 1900),
    ];
  });
}
