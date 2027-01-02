// Scenery: the town (streets, buildings, trees), drifting clouds, and a cloud parked on the AWS tower.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { planTown, VENUES } from "./town.js";
import { AWS } from "./layout.js";
import { groundAt } from "./world.js";

const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s3 = new THREE.Vector3(), c = new THREE.Color();
const GREENS = ["#4f9a3f", "#62b04a", "#3f8a4a", "#7cc25a"], BLOSSOM = ["#f4a6c6", "#f7c1d6"];
const WALLS = ["#fbe3c4", "#cfe6f5", "#f6d0d8", "#e2f1cf", "#fff1b8"], ROOFS = ["#c98b7a", "#8fa3c4", "#d1a774", "#a395c2", "#86b0a0"]; // soft, so the line colors stand out
const TOWERS = ["#8fb8e8", "#f2b6a0", "#a8d8c0", "#f6d48a", "#c7b3ea", "#f0a6b8"];

function instanced(geo, mat, items, place) {
  const mesh = new THREE.InstancedMesh(geo, mat, items.length);
  items.forEach((it, i) => { place(it, i); mesh.setMatrixAt(i, m4.compose(v, q, s3)); if (mesh.instanceColor || it.color) mesh.setColorAt(i, c.set(it.color ?? "#fff")); });
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

function trees(spots) {
  spots = spots.map((t) => ({ ...t, h: 0.7 + t.v * 0.9, y: groundAt(t.x, t.z) }));
  q.identity();
  const trunks = instanced(new THREE.CylinderGeometry(0.07, 0.1, 1, 6), new THREE.MeshStandardMaterial({ color: "#8a5a3a", roughness: 1 }), spots,
    (t) => { v.set(t.x, t.y + t.h * 0.25, t.z); s3.set(1, t.h * 0.5, 1); });
  const crowns = instanced(new THREE.IcosahedronGeometry(0.55, 1), new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true }),
    spots.map((t) => ({ ...t, color: t.v > 0.86 ? BLOSSOM[Math.floor(t.v * 20) % 2] : GREENS[Math.floor(t.v * 40) % 4] })),
    (t) => { v.set(t.x, t.y + t.h * 0.5 + 0.45 * t.h, t.z); s3.setScalar(0.75 + t.h * 0.45); });
  return [trunks, crowns];
}

// Stadiums: a low stand with the field painted on top, level at the highest ground under it.
function stadiums() {
  return VENUES.map((f) => {
    const cv = Object.assign(document.createElement("canvas"), { width: 428, height: 264 }), g = cv.getContext("2d");
    g.fillStyle = "#c9ced3"; g.fillRect(0, 0, 428, 264);
    ["#e0533d", "#3d6fe0", "#f2b84b", "#fbfbf8"].forEach((col, i) => { g.strokeStyle = col; g.lineWidth = 12; g.setLineDash([9, 39]); g.lineDashOffset = i * 12; g.strokeRect(14, 14, 400, 236); });
    g.setLineDash([]); g.translate(28, 28);
    for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? "#5da14f" : "#67ad58"; g.fillRect(i * 37.2, 0, 37.2, 208); }
    g.strokeStyle = "#fff"; g.lineWidth = 3;
    if (f.kind === "football") {
      g.fillStyle = "#d90f2e"; g.fillRect(0, 0, 34, 208); g.fillStyle = "#0b5fd7"; g.fillRect(338, 0, 34, 208);
      for (let i = 0; i <= 10; i++) { g.beginPath(); g.moveTo(34 + i * 30.4, 0); g.lineTo(34 + i * 30.4, 208); g.stroke(); }
    } else {
      g.strokeRect(8, 8, 356, 192); g.strokeRect(8, 54, 52, 100); g.strokeRect(312, 54, 52, 100);
      g.beginPath(); g.moveTo(186, 8); g.lineTo(186, 200); g.stroke(); g.beginPath(); g.arc(186, 104, 30, 0, 7); g.stroke();
    }
    const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
    const ys = [-0.5, 0, 0.5].flatMap((a) => [-0.5, 0, 0.5].map((b) => groundAt(f.x + a * f.w, f.z + b * f.d)));
    const top = Math.max(...ys) + 0.35, h = top - Math.min(...ys);
    const side = new THREE.MeshStandardMaterial({ color: "#aeb4ba", roughness: 0.9 }), face = new THREE.MeshStandardMaterial({ map, roughness: 0.95 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(f.w, h, f.d), [side, side, face, side, side, side]);
    m.position.set(f.x, top - h / 2, f.z); m.castShadow = m.receiveShadow = true;
    return m;
  });
}

// Streets: asphalt on a pale pavement strip, in short pieces that follow the hills.
const X = new THREE.Vector3(1, 0, 0);
function streets(roads) {
  const bits = roads.flatMap((r) => {
    const len = Math.hypot(r.x1 - r.x0, r.z1 - r.z0), n = Math.ceil(len), dx = (r.x1 - r.x0) / n, dz = (r.z1 - r.z0) / n;
    return Array.from({ length: n }, (_, k) => {
      const ax = r.x0 + dx * k, az = r.z0 + dz * k, a = groundAt(ax, az), b = groundAt(ax + dx, az + dz);
      return { x: ax + dx / 2, z: az + dz / 2, y: (a + b) / 2, dir: new THREE.Vector3(dx, b - a, dz).normalize(), len: Math.hypot(len / n, b - a) };
    });
  });
  const strip = (width, y, color) => instanced(new THREE.BoxGeometry(1, 0.04, 1), new THREE.MeshStandardMaterial({ color, roughness: 0.95 }), bits, (r) => {
    q.setFromUnitVectors(X, r.dir); v.set(r.x, r.y + y, r.z);
    s3.set(r.len + 0.05, 1, width); // overlap a little so the joints don't show
  });
  const out = [strip(1.6, 0.01, "#e8dfcf"), strip(1.0, 0.03, "#6b6f7d")];
  out.forEach((m) => { m.castShadow = false; });
  return out;
}

function buildings(list) {
  // On a slope a building stands on its lowest corner and keeps its roofline above the highest.
  list = list.map((b) => {
    const gs = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, w]) => groundAt(b.x + (u * (b.rot ? b.d : b.w)) / 2, b.z + (w * (b.rot ? b.w : b.d)) / 2));
    const lo = Math.min(...gs);
    return { ...b, y: lo, h: b.h + Math.max(...gs) - lo };
  });
  const houses = list.filter((b) => b.kind === "house"), towers = list.filter((b) => b.kind === "tower");
  const body = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const roof = new THREE.CylinderGeometry(0.6, 0.6, 1, 3).rotateZ(Math.PI / 2).scale(1.1, 0.6, 1).translate(0, 1.15, 0);
  const place = (b) => { q.setFromAxisAngle(v.set(0, 1, 0), b.rot); v.set(b.x, b.y, b.z); s3.set(b.w, b.h, b.d); };
  const roofPlace = (b) => { place(b); s3.set(b.w, b.h, b.d * 1.05); };
  const out = [
    instanced(body, new THREE.MeshStandardMaterial({ roughness: 0.85 }), houses.map((b) => ({ ...b, color: WALLS[Math.floor(b.v * 50) % 5] })), place),
    instanced(roof, new THREE.MeshStandardMaterial({ roughness: 0.7, flatShading: true }), houses.map((b) => ({ ...b, color: ROOFS[Math.floor(b.v * 70) % 5] })), roofPlace),
    instanced(body, new THREE.MeshStandardMaterial({ roughness: 0.7 }), towers.map((b) => ({ ...b, color: TOWERS[Math.floor(b.v * 60) % TOWERS.length] })), place),
    // A roof cap and a little rooftop box on each tall building.
    instanced(body, new THREE.MeshStandardMaterial({ color: "#f4f1ea", roughness: 0.8 }), towers.map((b) => ({ ...b, color: "#f4f1ea" })),
      (b) => { q.identity(); v.set(b.x, b.y + b.h, b.z); s3.set(b.w + 0.12, 0.14, b.d + 0.12); }),
    instanced(body, new THREE.MeshStandardMaterial({ roughness: 0.8 }), towers.map((b) => ({ ...b, color: "#b9c0cc" })),
      (b) => { q.identity(); v.set(b.x + (b.v - 0.5) * b.w * 0.4, b.y + b.h + 0.14, b.z); s3.set(b.w * 0.3, 0.35, b.d * 0.3); }),
  ];
  q.identity();
  return out;
}

// A puffy cloud: a few squashed spheres merged into one.
function cloudGeometry(seed) {
  const parts = [];
  for (let i = 0; i < 5; i++) {
    const r = 1.1 + ((seed * 7 + i * 3) % 5) * 0.25;
    parts.push(new THREE.IcosahedronGeometry(r, 1).scale(1, 0.7, 1).translate((i - 2) * 1.2, (i % 2) * 0.4, ((seed + i) % 3) * 0.4 - 0.4));
  }
  return mergeGeometries(parts);
}
const cloudMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, flatShading: true, emissive: "#ffd9e8", emissiveIntensity: 0.15 });

function clouds() {
  const g = new THREE.Group();
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(cloudGeometry(i), cloudMat);
    const a = (i / 9) * Math.PI * 2, r = 80 + (i % 3) * 12;
    m.position.set(Math.cos(a) * r, 26 + (i % 4) * 4, Math.sin(a) * r * 0.75);
    m.scale.setScalar(1.2 + (i % 3) * 0.4);
    m.castShadow = true;
    g.add(m);
  }
  return g;
}

// AWS: a little tower with a cloud on top, glowing windows up its side.
function awsTower(st) {
  const g = new THREE.Group();
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 4.5, 8), new THREE.MeshStandardMaterial({ color: "#2f3a52", roughness: 0.6 }));
  tower.position.y = 2.25; tower.castShadow = true; g.add(tower);
  const lit = new THREE.MeshStandardMaterial({ color: "#1b2233", emissive: "#ffcf6b", emissiveIntensity: 1.2 });
  for (let y = 0.8; y < 4.3; y += 0.7) { const band = new THREE.Mesh(new THREE.CylinderGeometry(0.93, 0.93, 0.12, 8), lit); band.position.y = y; g.add(band); }
  const puff = new THREE.Mesh(cloudGeometry(3), cloudMat);
  puff.position.y = 5.6; puff.scale.setScalar(0.9); puff.castShadow = true; g.add(puff);
  g.position.set(st.pos[0] + 4, groundAt(st.pos[0] + 4, st.pos[2]), st.pos[2]);
  return g;
}

export function buildDecor(net) {
  const group = new THREE.Group(), sky = clouds();
  const town = planTown(net);
  group.add(...streets(town.roads), ...stadiums(), ...buildings(town.buildings), ...trees(town.trees), sky);
  const aws = net.stations.find((s) => s.id === AWS);
  if (aws) group.add(awsTower(aws));
  // Clouds drift slowly round the block.
  const update = (t) => { sky.rotation.y = t * 0.01; };
  return { group, update };
}
