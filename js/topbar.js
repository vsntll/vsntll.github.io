// The top bar's own behavior, shared by the home page, the plain project pages and the 404 page.
import { initToggle } from "./motion.js";

initToggle(document.querySelector('[data-slot="motion"]'));

// Phone menu: the section links drop down under the bar; a pick, Escape or a click elsewhere closes it.
const menu = document.querySelector('[data-slot="menu"]'), bar = menu.closest(".topbar");
const setMenu = (open) => { bar.classList.toggle("is-menu-open", open); menu.setAttribute("aria-expanded", String(open)); };
menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
document.addEventListener("click", (e) => { if (!menu.contains(e.target) && (e.target.closest(".topbar__menu a") || !e.target.closest(".topbar__menu"))) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && bar.classList.contains("is-menu-open")) { setMenu(false); menu.focus(); } });
