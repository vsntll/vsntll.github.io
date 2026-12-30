// One pause switch for everything: CSS reads html.is-paused, JS reads paused().
const root = document.documentElement;
const mq = matchMedia("(prefers-reduced-motion: reduce)");
export const reduced = () => mq.matches;
export const paused = () => mq.matches || root.classList.contains("is-paused");

// Phones and machines drawing without a GPU get lighter motion: CSS reads html.is-lite.
export const lite = matchMedia("(pointer: coarse)").matches || (() => {
  const gl = document.createElement("canvas").getContext("webgl", { failIfMajorPerformanceCaveat: true });
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return !gl;
})();
root.classList.toggle("is-lite", lite);

// Calls cb(true) while enough of a map is on screen to be worth animating, cb(false) once it is mostly scrolled away.
export function whileInView(el, cb) {
  const io = new IntersectionObserver((es) => cb(es.at(-1).intersectionRatio >= 0.3), { threshold: 0.3 });
  io.observe(el);
  return io;
}

// Run cb once when el first scrolls into view (runs at once under reduced motion).
export function onEnter(el, cb, threshold = 0.2) {
  if (reduced() || !("IntersectionObserver" in window)) return cb();
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); cb(); } }, { threshold });
  io.observe(el);
}

export function initToggle(btn) {
  const label = btn.querySelector(".motion-toggle__label");
  const set = (on) => {
    root.classList.toggle("is-paused", on);
    btn.setAttribute("aria-pressed", String(on));
    const text = on ? "Play motion" : "Pause motion";
    label.textContent = text;
    btn.setAttribute("aria-label", text);
    try { localStorage.setItem("motion", on ? "paused" : "on"); } catch {}
  };
  let stored = null;
  try { stored = localStorage.getItem("motion"); } catch {}
  set(stored === "paused");
  btn.addEventListener("click", () => set(!root.classList.contains("is-paused")));
}
