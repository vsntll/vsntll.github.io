// The 3D map: builds the scene into host and runs it only while it's on screen.
import * as THREE from "three";
import { buildWorld } from "./world.js";
import { buildNetwork } from "./layout.js";
import { buildTrack } from "./track.js";
import { buildStations } from "./stations.js";
import { buildTrains } from "./trains.js";
import { buildDecor } from "./decor.js";
import { cull } from "./labels.js";
import { paused, whileInView } from "../motion.js";
import { byId, hrefOf } from "../network.js";

const coarse = () => matchMedia("(pointer: coarse)").matches;

export async function mount(host, { onProgress = () => {}, onFail = () => {} } = {}) {
  const world = await buildWorld(host, (f) => onProgress(f * 0.6));
  const { renderer, labels, scene, camera, controls, setQuality } = world;
  const net = buildNetwork();
  const track = buildTrack(net), st = buildStations(net), tr = buildTrains(net), decor = buildDecor(net);
  scene.add(track, st.group, tr.group, decor.group);
  onProgress(1);

  const fine = []; track.traverse((o) => o.userData.fine && fine.push(o));
  let close = null;
  const groups = (id) => [...(track.userData.byLine[id] ?? []), ...(st.byLine[id] ?? [])];
  const all = Object.keys(net.lines);

  // Fade every line not in `on`; trains of faded lines are hidden.
  const fade = (on) => {
    for (const id of all) {
      const a = !on || on.has(id) ? 1 : 0.12;
      for (const g of groups(id)) g.traverse((o) => {
        if (!o.material) return;
        o.material.transparent = a < 1; o.material.opacity = a; o.material.depthWrite = a === 1;
      });
      for (const car of tr.byLine[id] ?? []) car.visible = a === 1;
    }
    for (const l of st.labels) l.el.classList.toggle("is-dim", !!on && !l.lines.some((x) => on.has(x)));
  };
  let tripLines = null;
  const focus = (id) => fade(id ? new Set([id]) : tripLines);
  const journey = (legs) => { tripLines = legs ? new Set(legs.map((l) => l.line)) : null; fade(tripLines); };

  // Touch: one finger scrolls the page until "Explore" is pressed. Desktop: the wheel zooms only after a click on the map.
  const explore = document.createElement("button");
  explore.type = "button"; explore.className = "map3d__explore"; explore.textContent = "Explore";
  explore.setAttribute("aria-pressed", "false");
  const setExplore = (on) => {
    controls.enabled = on;
    renderer.domElement.style.touchAction = on ? "none" : "pan-y";
    explore.setAttribute("aria-pressed", String(on));
    explore.textContent = on ? "Done" : "Explore";
  };
  if (coarse()) { host.append(explore); setExplore(false); explore.onclick = () => setExplore(!controls.enabled); }
  controls.enableZoom = false;
  renderer.domElement.addEventListener("pointerdown", () => { controls.enableZoom = true; }, { once: true });

  // Tap a platform to open its project.
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let down = null;
  renderer.domElement.addEventListener("pointerdown", (e) => (down = [e.clientX, e.clientY]));
  renderer.domElement.addEventListener("pointerup", (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(st.pickables)[0];
    if (hit) location.href = hrefOf(byId[hit.object.userData.id]);
  });
  let moved = false;
  controls.addEventListener("start", () => { controls.autoRotate = false; moved = true; });
  controls.autoRotate = !paused();

  const home = camera.position.distanceTo(controls.target);
  const fit = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h); labels.setSize(w, h);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    // Narrow screens see less of the wide block, so start further back (until someone moves the view).
    if (!moved) {
      const dir = camera.position.clone().sub(controls.target).normalize();
      camera.position.copy(controls.target).addScaledVector(dir, home * Math.max(1, (1.6 / camera.aspect) ** 0.8));
    }
  };
  const ro = new ResizeObserver(fit); ro.observe(host); fit();

  // Labels: nearest first, hide any that would overlap.
  const v = new THREE.Vector3();
  const tidyLabels = () => {
    const W = host.clientWidth, H = host.clientHeight;
    const items = st.labels.map(({ el, obj }) => {
      obj.getWorldPosition(v); const depth = v.distanceTo(camera.position); v.project(camera);
      return { x: (v.x + 1) * W / 2 - el.offsetWidth / 2, y: (1 - v.y) * H / 2 - el.offsetHeight, w: el.offsetWidth, h: el.offsetHeight, depth: v.z > 1 ? Infinity : depth };
    });
    cull(items).forEach((show, i) => st.labels[i].el.classList.toggle("is-hidden", !show));
  };

  // Run only while switched on and on screen; trains stand still while motion is paused.
  let on = true, seen = true, t = 0, last = performance.now(), slow = 0, frames = 0, degraded = false;
  const loop = () => {
    const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (!paused()) { t += dt; tr.update(t); decor.update(t); } else controls.autoRotate = false;
    controls.update();
    const c = camera.position.distanceTo(controls.target) < 45;
    if (c !== close) { close = c; for (const o of fine) o.visible = c; }
    renderer.render(scene, camera);
    labels.render(scene, camera);
    if (++frames % 6 === 0) tidyLabels();
    if (!degraded && frames > 30) { slow = dt > 1 / 40 ? slow + 1 : 0; if (slow > 60) { setQuality(0); degraded = true; } }
  };
  const sync = () => { last = performance.now(); renderer.setAnimationLoop(on && seen ? loop : null); };
  const io = whileInView(host, (v) => { seen = v; sync(); });
  sync();

  renderer.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); onFail(); });

  const dispose = () => {
    renderer.setAnimationLoop(null); io.disconnect(); ro.disconnect();
    scene.traverse((o) => { o.geometry?.dispose(); [].concat(o.material ?? []).forEach((m) => { m.map?.dispose(); m.dispose(); }); });
    renderer.dispose(); renderer.forceContextLoss();
    host.replaceChildren();
  };
  return { focus, journey, setRunning: (v) => { on = v; sync(); }, dispose, frame: () => renderer.info.render.frame };
}
