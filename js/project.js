// Behavior for the plain project pages (p/<id>/). Their HTML is written by scripts/build-pages.mjs.
import "./topbar.js";
import { onEnter, paused } from "./motion.js";

// Count a plain number up from zero; values like "27–91" or "k3s" stay as written.
function countUp(el) {
  const m = /^(\d+(?:\.\d+)?)(\D*)$/.exec(el.textContent);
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
document.querySelectorAll(".pp__value").forEach(countUp);

// Run the flow down the page whenever a stop's words don't fit its column, so labels never run into each other.
const rail = document.querySelector(".flow");
if (rail) new ResizeObserver(() => {
  rail.classList.remove("is-v");
  const stops = [...rail.querySelectorAll(".flow__stop")];
  if (stops.some((li) => li.scrollWidth > li.clientWidth + 1 || li.clientWidth < 112)) rail.classList.add("is-v");
}).observe(rail);
