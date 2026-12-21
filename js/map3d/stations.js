// Platforms beside each line's track, with canopy, posts, name board and stairs; a data centre at the trunk's end.
import * as THREE from "three";
import { CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";
import { byId } from "../network.js";
import { trunk } from "../data/projects.js";
import { sample, AWS } from "./layout.js";
import { groundAt } from "./world.js";
import { LINE_COLORS } from "./track.js";

const LEN = 4, WIDTH = 0.7, EDGE = 0.22; // platform edge sits 0.22 from the track centre
const nameOf = (id) => (id === AWS ? trunk.terminus.name : byId[id].short);

function board(text, line) {
  const c = Object.assign(document.createElement("canvas"), { width: 512, height: 96 }), g = c.getContext("2d");
  g.fillStyle = "#11161f"; g.fillRect(0, 0, 512, 96);
  g.fillStyle = LINE_COLORS[line]; g.fillRect(0, 0, 18, 96);
  g.fillStyle = "#f2f4f6"; g.font = "700 46px Overpass, 'Segoe UI', sans-serif"; g.textBaseline = "middle";
  g.fillText(text, 40, 50, 450);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return new THREE.MeshStandardMaterial({ map: t, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.35, roughness: 0.6 });
}

const box = (w, h, d, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.castShadow = o.receiveShadow = true; return o; };

function platform(net, st, line, mats) {
  const path = net.lines[line], s = path.stops[path.stopIds.indexOf(st.id)];
  const { p, t } = sample(path, s);
  const tan = new THREE.Vector3(...t), right = new THREE.Vector3(-t[2], 0, t[0]).normalize();
  const off = (p[0] - st.pos[0]) * right.x + (p[2] - st.pos[2]) * right.z;
  const side = off < -0.01 ? -1 : 1; // outside of a pair of parallel tracks
  const g = new THREE.Group();
  g.matrixAutoUpdate = false;
  // (right, up, -tangent) is right-handed; flipping x for the far side flips z too, so faces never turn inside out.
  g.matrix.makeBasis(right.clone().multiplyScalar(side), new THREE.Vector3(0, 1, 0), tan.clone().multiplyScalar(-side)).setPosition(...p);
  // Local frame: +x away from the track, y up, z along the track; origin at rail level on the track centre.
  const slab = box(WIDTH, 0.48, LEN, mats.slab); slab.position.set(EDGE + WIDTH / 2, -0.08, 0);
  const edge = box(0.05, 0.005, LEN, mats.edge); edge.position.set(EDGE + 0.04, 0.163, 0);
  const roof = box(WIDTH + 0.15, 0.05, LEN * 0.9, mats.roof); roof.position.set(EDGE + WIDTH / 2 - 0.05, 0.95, 0);
  g.add(slab, edge, roof);
  for (const z of [-1.4, 0, 1.4]) { const post = box(0.04, 0.78, 0.04, mats.roof); post.position.set(EDGE + WIDTH - 0.12, 0.55, z); g.add(post); }
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.24), board(nameOf(st.id), line));
  sign.position.set(EDGE + WIDTH - 0.14, 0.68, 0); sign.rotation.y = -Math.PI / 2; g.add(sign);
  const ground = groundAt(p[0], p[2]);
  if (p[1] - ground > 0.6) { // stair tower and legs under a raised platform
    const h = p[1] - ground, tower = box(0.5, h + 0.2, 0.6, mats.slab);
    tower.position.set(EDGE + WIDTH + 0.25, -h / 2 + 0.1, LEN / 2 - 0.3); g.add(tower);
    for (const z of [-1.5, 0.5]) { const leg = box(0.16, h - 0.3, 0.16, mats.slab); leg.position.set(EDGE + WIDTH / 2, -h / 2 - 0.15, z); g.add(leg); }
  }
  g.updateMatrixWorld(true);
  slab.userData.id = st.id;
  return { g, pick: slab, top: p[1] + 1 };
}

function dataCentre(st) {
  const g = new THREE.Group();
  const shell = box(5, 2.2, 3.2, new THREE.MeshStandardMaterial({ color: "#2a2f38", roughness: 0.6, metalness: 0.3 }));
  shell.position.y = 1.1; g.add(shell);
  const glow = new THREE.MeshStandardMaterial({ color: "#0b0f14", emissive: "#7fd0ff", emissiveIntensity: 0.9 });
  for (const y of [0.6, 1.1, 1.6]) { const strip = box(4.6, 0.06, 3.25, glow); strip.position.y = y; g.add(strip); }
  g.position.set(st.pos[0] + 4.2, groundAt(st.pos[0] + 4.2, st.pos[2]), st.pos[2]);
  return g;
}

export function buildStations(net) {
  const group = new THREE.Group(), pickables = [], labels = [], byLine = {};
  for (const st of net.stations) {
    let top = 0;
    for (const line of st.lines) {
      const mats = {
        slab: new THREE.MeshStandardMaterial({ color: "#b9b6ae", roughness: 0.8 }),
        edge: new THREE.MeshStandardMaterial({ color: "#f2c200", emissive: "#f2c200", emissiveIntensity: 0.2 }),
        roof: new THREE.MeshStandardMaterial({ color: "#d9dde2", metalness: 0.6, roughness: 0.35 }),
      };
      const { g, pick, top: t } = platform(net, st, line, mats);
      group.add(g); (byLine[line] ??= []).push(g);
      if (st.id !== AWS) pickables.push(pick);
      top = Math.max(top, t);
    }
    if (st.id === AWS) { const dc = dataCentre(st); group.add(dc); byLine.trunk.push(dc); }
    const el = document.createElement(st.id === AWS ? "span" : "a");
    el.className = "map3d__label";
    el.textContent = nameOf(st.id);
    if (st.id !== AWS) el.href = `#/p/${st.id}`;
    const obj = new CSS2DObject(el);
    obj.position.set(st.pos[0], top + 0.6, st.pos[2]);
    group.add(obj);
    labels.push({ el, obj, id: st.id, lines: st.lines });
  }
  return { group, pickables, labels, byLine };
}
