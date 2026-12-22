// Two-car trains in each line's livery, placed car by car on the track from the timetable.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { sample } from "./layout.js";
import { trainAt, cycleOf } from "./schedule.js";
import { LINE_COLORS } from "./track.js";

const L = 1.8, GAP = 0.08, CARS = 2, TRAIN = CARS * L + (CARS - 1) * GAP, RAIL_TOP = 0.035;

// Car parts by material, in the car's frame: +z forward, y up from rail top, x across.
function carGeometry() {
  const parts = { steel: [], glass: [], band: [], door: [], dark: [], roof: [] };
  const box = (key, w, h, d, x, y, z) => parts[key].push(new THREE.BoxGeometry(w, h, d).translate(x, y, z));
  const s = new THREE.Shape(), w = 0.15, y0 = 0.1, y1 = 0.46, rb = 0.035, rt = 0.07;
  s.moveTo(-w + rb, y0); s.lineTo(w - rb, y0); s.quadraticCurveTo(w, y0, w, y0 + rb);
  s.lineTo(w, y1 - rt); s.quadraticCurveTo(w, y1, w - rt, y1); s.lineTo(-w + rt, y1);
  s.quadraticCurveTo(-w, y1, -w, y1 - rt); s.lineTo(-w, y0 + rb); s.quadraticCurveTo(-w, y0, -w + rb, y0);
  parts.steel.push(new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -L / 2));
  for (const x of [-1, 1]) {
    box("glass", 0.006, 0.11, L - 0.2, x * (w + 0.003), 0.33, 0);
    box("band", 0.006, 0.07, L - 0.04, x * (w + 0.004), 0.2, 0);
    for (const z of [-0.45, 0.45]) box("door", 0.008, 0.27, 0.17, x * (w + 0.005), 0.255, z);
  }
  for (const z of [-1, 1]) box("glass", 0.2, 0.1, 0.006, 0, 0.34, z * (L / 2 + 0.003));
  box("roof", 0.18, 0.05, 0.5, 0, 0.48, -0.3); box("roof", 0.18, 0.05, 0.3, 0, 0.48, 0.45);
  for (const z of [-0.6, 0.6]) {
    box("dark", 0.22, 0.07, 0.42, 0, 0.065, z);
    for (const dz of [-0.12, 0.12]) for (const x of [-0.075, 0.075])
      parts.dark.push(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 12).rotateZ(Math.PI / 2).translate(x, 0.035, z + dz));
  }
  return Object.fromEntries(Object.entries(parts).map(([k, g]) => [k, mergeGeometries(g)]));
}

const shared = {
  steel: new THREE.MeshStandardMaterial({ color: "#fbfbfd", metalness: 0.1, roughness: 0.45 }),
  glass: new THREE.MeshStandardMaterial({ color: "#0e131a", metalness: 0.2, roughness: 0.08, emissive: "#ffe3b0", emissiveIntensity: 0.12 }),
  roof: new THREE.MeshStandardMaterial({ color: "#e8eaec", roughness: 0.6 }),
  dark: new THREE.MeshStandardMaterial({ color: "#23262b", metalness: 0.6, roughness: 0.6 }),
};

function makeCar(geo, band, door) {
  const g = new THREE.Group();
  for (const [k, geom] of Object.entries(geo)) {
    const m = new THREE.Mesh(geom, k === "band" || k === "roof" ? band : k === "door" ? door : shared[k]);
    m.castShadow = k === "steel"; m.receiveShadow = true;
    g.add(m);
  }
  return g;
}

function lamps(color) {
  const m = new THREE.MeshBasicMaterial({ color });
  return [-0.08, 0.08].map((x) => new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.025, 0.01), m).translateX(x).translateY(0.17));
}

export function buildTrains(net) {
  const geo = carGeometry(), group = new THREE.Group(), byLine = {}, trains = [];
  for (const [line, path] of Object.entries(net.lines)) {
    const band = new THREE.MeshStandardMaterial({ color: LINE_COLORS[line], emissive: LINE_COLORS[line], emissiveIntensity: 0.25, roughness: 0.4 });
    const count = line === "software" ? 3 : 1, cycle = cycleOf(path);
    for (let k = 0; k < count; k++) {
      const door = new THREE.MeshStandardMaterial({ color: "#3a3f47", metalness: 0.5, roughness: 0.4, emissive: "#ffd99a", emissiveIntensity: 0 });
      const cars = Array.from({ length: CARS }, () => makeCar(geo, band, door));
      cars[0].add(...lamps("#fff4d6").map((m) => m.translateZ(L / 2 + 0.006)));
      cars.at(-1).add(...lamps("#ff2a2a").map((m) => m.translateZ(-L / 2 - 0.006)));
      group.add(...cars);
      (byLine[line] ??= []).push(...cars);
      trains.push({ path, cars, door, phase: (k * cycle) / count });
    }
  }
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  // A train stops centred on the platform: the timetable's s is the platform center.
  const update = (t) => {
    for (const tr of trains) {
      const { s, dir, dwelling } = trainAt(tr.path, t, tr.phase);
      tr.door.emissiveIntensity = dwelling ? 1.4 : 0;
      let front = s + (dir * TRAIN) / 2;
      for (const car of tr.cars) {
        a.fromArray(sample(tr.path, front).p); b.fromArray(sample(tr.path, front - dir * L).p);
        car.position.addVectors(a, b).multiplyScalar(0.5).y += RAIL_TOP;
        a.y += RAIL_TOP; car.lookAt(a);
        front -= dir * (L + GAP);
      }
    }
  };
  update(0);
  return { group, byLine, update };
}
