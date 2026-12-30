// Journey planner: pick two stations, the map lights the route and the steps read out below.
import { h, bullet, icon } from "./dom.js";
import { plan, byId, lineInfo, lineLabel } from "./network.js";

export function buildPlanner(host, map) {
  const stations = Object.values(byId).sort((a, b) => a.name.localeCompare(b.name));
  const select = (name, label) => h("label", { class: "plan__field" },
    h("span", { class: "plan__label" }, label),
    h("select", { name, class: "plan__select" },
      h("option", { value: "" }, "Choose a station"),
      stations.map((p) => h("option", { value: p.id }, p.name))));
  const from = select("from", "From"), to = select("to", "To");
  const fromSel = from.querySelector("select"), toSel = to.querySelector("select");
  const steps = h("ol", { class: "plan__steps" });
  const status = h("p", { class: "plan__status", role: "status" });
  const clear = h("button", { type: "button", class: "plan__clear", hidden: true }, "Clear");
  const swap = h("button", { type: "button", class: "plan__swap", "aria-label": "Swap From and To" }, icon("swap"));

  const update = () => {
    const legs = plan(fromSel.value, toSel.value);
    map.journey(legs);
    host.classList.toggle("has-trip", !!legs);
    clear.hidden = !fromSel.value && !toSel.value;
    if (!legs) {
      steps.replaceChildren();
      status.textContent = fromSel.value && fromSel.value === toSel.value ? "You are already there." : "";
      return;
    }
    const stops = legs.reduce((n, l) => n + l.stops.length - 1, 0), changes = legs.length - 1;
    status.textContent = `${stops} stop${stops === 1 ? "" : "s"}, ${changes ? `${changes} change${changes === 1 ? "" : "s"}` : "no changes"}.`;
    steps.replaceChildren(...legs.flatMap((leg, i) => {
      const n = leg.stops.length - 1, l = lineInfo(leg.line);
      const ride = h("li", { class: "plan__leg", "data-line": leg.line },
        bullet(leg.line, l.letter, lineLabel(leg.line)),
        h("span", {}, `${byId[leg.stops[0]].short} to `, h("b", {}, byId[leg.stops.at(-1)].short),
          h("span", { class: "plan__n" }, ` ${n} stop${n === 1 ? "" : "s"}`)));
      return i ? [h("li", { class: "plan__change", "aria-label": `Change at ${byId[leg.stops[0]].short}` }, "change"), ride] : [ride];
    }));
    steps.prepend(h("li", { class: "plan__sum" }, status.textContent));
    steps.append(h("li", {}, h("a", { href: "#/" }, "See it on the map")));
  };

  fromSel.addEventListener("change", update);
  toSel.addEventListener("change", update);
  swap.addEventListener("click", () => { [fromSel.value, toSel.value] = [toSel.value, fromSel.value]; update(); });
  clear.addEventListener("click", () => { fromSel.value = toSel.value = ""; update(); fromSel.focus(); });

  host.append(
    h("form", { class: "plan__form", "aria-label": "Plan a journey between two projects", onsubmit: (e) => e.preventDefault() },
      h("div", { class: "plan__head" }, h("h2", { class: "plan__title" }, "Plan a journey"), clear),
      h("div", { class: "plan__fields" }, from, swap, to),
      status),
    steps);
}
