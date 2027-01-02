// The trunk band: governor -> gateway -> ground station -> AWS, with packets riding the line.
import { h } from "./dom.js";
import { trunk } from "./data/projects.js";
import { byId, hrefOf } from "./network.js";


export function buildTrunk(host) {
  const stops = trunk.stops.map((id) => byId[id]);
  host.append(
    h("div", { class: "trunk__track", "aria-hidden": "true" },
      h("span", { class: "trunk__rail" }),
      [0, 1, 2].map((i) => h("span", { class: "trunk__packet", style: { "--i": i } }))),
    h("ol", { class: "trunk__stops" },
      stops.map((p) => h("li", { class: "trunk__stop", "data-line": p.lines[0] },
        h("a", { href: hrefOf(p), class: "trunk__link" },
          h("span", { class: "trunk__ring", "aria-hidden": "true" }),
          h("span", { class: "trunk__name" }, p.name),
          h("span", { class: "trunk__code mono" }, p.code),
          h("span", { class: "trunk__stat" }, h("b", {}, p.stat.value), " ", p.stat.label)))),
      h("li", { class: "trunk__stop trunk__stop--end" },
        h("span", { class: "trunk__ring trunk__ring--end", "aria-hidden": "true" }),
        h("span", { class: "trunk__name" }, trunk.terminus.name),
        h("span", { class: "trunk__code mono" }, "Terminus"),
        h("span", { class: "trunk__stat" }, "Ground station deployed and demoed on AWS"))),
  );
}
