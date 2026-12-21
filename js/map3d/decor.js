// Scenery: lollipop trees, little houses, drifting clouds, and a cloud parked on the AWS tower.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { scatter, SLAB } from "./scatter.js";
import { AWS } from "./layout.js";

const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s3 = new THREE.Vector3(), c = new THREE.Color();
const GREENS = ["#4f9a3f", "#62b04a", "#3f8a4a", "#7cc25a"], BLOSSOM = ["#f4a6c6", "#f7c1d6"];
const WALLS = ["#fbe3c4", "#cfe6f5", "#f6d0d8", "#e2f1cf", "#fff1b8"], ROOFS = ["#e0533d", "#3d6fe0", "#e08a2d", "#7a4fd0", "#2f9e7a"];

function instanced(geo, mat, items, place) {
  const mesh = new THREE.InstancedMesh(geo, mat, items.length);
  items.forEach((it, i) => { place(it, i); mesh.setMatrixAt(i, m4.compose(v, q, s3)); if (mesh.instanceColor || it.color) mesh.setColorAt(i, c.set(it.color ?? "#fff")); });
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

function trees(net) {
  const spots = scatter(net, { count: 230, clear: 1.4, margin: 1.5, seed: 1 }).map((t) => ({ ...t, h: 0.7 + t.v * 0.9 }));
  q.identity();
  const trunks = instanced(new THREE.CylinderGeometry(0.07, 0.1, 1, 6), new THREE.MeshStandardMaterial({ color: "#8a5a3a", roughness: 1 }), spots,
    (t) => { v.set(t.x, SLAB.top + t.h * 0.25, t.z); s3.set(1, t.h * 0.5, 1); });
  const crowns = instanced(new THREE.IcosahedronGeometry(0.55, 1), new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true }),
    spots.map((t) => ({ ...t, color: t.v > 0.86 ? BLOSSOM[Math.floor(t.v * 20) % 2] : GREENS[Math.floor(t.v * 40) % 4] })),
    (t) => { v.set(t.x, SLAB.top + t.h * 0.5 + 0.45 * t.h, t.z); s3.setScalar(0.75 + t.h * 0.45); });
  return [trunks, crowns];
}

function houses(net) {
  const spots = scatter(net, { count: 60, clear: 2.4, margin: 3, seed: 7 });
  const body = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const roof = new THREE.CylinderGeometry(0.75, 0.75, 1, 3).rotateZ(Math.PI / 2).scale(1.15, 0.55, 1).translate(0, 1.2, 0);
  const shape = (h, i) => { q.setFromAxisAngle(v.set(0, 1, 0), h.v * Math.PI); v.set(h.x, SLAB.top, h.z); s3.set(1.3 + (i % 3) * 0.3, 1.2 + h.v * 0.6, 1.7); };
  const walls = instanced(body, new THREE.MeshStandardMaterial({ roughness: 0.85 }), spots.map((h, i) => ({ ...h, color: WALLS[i % 5] })), shape);
  const roofs = instanced(roof, new THREE.MeshStandardMaterial({ roughness: 0.7, flatShading: true }), spots.map((h, i) => ({ ...h, color: ROOFS[(i * 3) % 5] })), shape);
  q.identity();
  return [walls, roofs];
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
  g.position.set(st.pos[0] + 4, SLAB.top, st.pos[2]);
  return g;
}

export function buildDecor(net) {
  const group = new THREE.Group(), sky = clouds();
  group.add(...trees(net), ...houses(net), sky);
  const aws = net.stations.find((s) => s.id === AWS);
  if (aws) group.add(awsTower(aws));
  // Clouds drift slowly round the block.
  const update = (t) => { sky.rotation.y = t * 0.01; };
  return { group, update };
}
