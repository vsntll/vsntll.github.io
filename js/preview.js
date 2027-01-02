// Station previews: point at or tab to a station and a small card shows what is there.
import { h, bullet } from "./dom.js";
import { byId, linesAt, lineInfo } from "./network.js";

export function buildPreview(host, map) {
  const card = h("div", { class: "peek", "aria-hidden": "true" });
  host.append(card);
  let hideTimer;

  const show = (stn) => {
    clearTimeout(hideTimer);
    const p = byId[stn.dataset.id];
    card.replaceChildren(
      h("div", { class: "peek__lines" }, linesAt(p.id).map((id) => bullet(id, lineInfo(id).letter))),
      h("p", { class: "peek__name" }, p.name),
      h("p", { class: "peek__when" }, h("span", { class: "mono" }, p.code), ` · ${p.when}`),
      h("p", { class: "peek__summary" }, p.summary),
      p.stat ? h("p", { class: "peek__stat" }, h("b", {}, p.stat.value), ` ${p.stat.label}`) : null);
    card.dataset.line = p.lines[0];
    // Sit beside the station, on whichever side has room.
    const box = host.getBoundingClientRect(), dot = stn.querySelector(".stn__hit").getBoundingClientRect();
    const cx = dot.left + dot.width / 2 - box.left, cy = dot.top + dot.height / 2 - box.top;
    card.classList.add("is-on");
    const w = card.offsetWidth, ht = card.offsetHeight, gap = 26;
    const left = !p.venue && cx + gap + w < box.width ? /* a stadium stands to the right of its station */ cx + gap : cx - gap - w;
    const top = Math.min(Math.max(cy - ht / 2, 8), box.height - ht - 8);
    card.style.translate = `${Math.round(left)}px ${Math.round(top)}px`;
  };
  const hide = () => { hideTimer = setTimeout(() => card.classList.remove("is-on"), 80); };

  const hover = matchMedia("(hover: hover) and (min-width: 1101px)");
  for (const stn of map.stations) {
    stn.addEventListener("pointerenter", () => hover.matches && show(stn));
    stn.addEventListener("pointerleave", hide);
    stn.addEventListener("focus", () => hover.matches && stn.matches(":focus-visible") && show(stn));
    stn.addEventListener("blur", hide);
  }
}
