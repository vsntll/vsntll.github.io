// One pause switch for everything: CSS reads html.is-paused, JS reads paused().
const root = document.documentElement;
const mq = matchMedia("(prefers-reduced-motion: reduce)");
export const reduced = () => mq.matches;
export const paused = () => mq.matches || root.classList.contains("is-paused");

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
