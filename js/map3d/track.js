// Toy railway: silver rails on wooden sleepers, on a bed and deck in the line's colour (so lines read from afar), on white piers.
import * as THREE from "three";
import { sample } from "./layout.js";
import { groundAt } from "./world.js";

// Line colours from css/tokens.css; the trunk is drawn pale so it reads at night.
export const LINE_COLORS = { embedded: "#d90f2e", software: "#0b5fd7", hardware: "#00875a", controls: "#ff8200", ml: "#7b3fe4", academic: "#8a8f98", trunk: "#d6dbe3" };

const UP = new THREE.Vector3(0, 1, 0);

// Position, tangent and right vector every `step` units along a line.
export function frames(path, step) {
  const out = [], n = Math.ceil(path.length / step);
  for (let i = 0; i <= n; i++) {
    const { p, t } = sample(path, Math.min(path.length, i * step));
    const tan = new THREE.Vector3(...t), right = new THREE.Vector3(-t[2], 0, t[0]).normalize();
    out.push({ p: new THREE.Vector3(...p), t: tan, r: right });
  }
  return out;
}

// Sweep closed 2D outlines (x to the right, y up) along the frames. Each edge gets its own strip, so corners stay crisp.
function sweep(fr, outlines) {
  const pos = [], idx = [];
  for (const poly of outlines) for (let e = 0; e < poly.length; e++) {
    const a = poly[e], b = poly[(e + 1) % poly.length], base = pos.length / 3;
    for (const f of fr) for (const [x, y] of [a, b]) {
      const v = f.p.clone().addScaledVector(f.r, x).addScaledVector(UP, y);
      pos.push(v.x, v.y, v.z);
    }
    for (let i = 0; i < fr.length - 1; i++) {
      const k = base + i * 2;
      idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const rect = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const RAILS = [rect(-0.0875, -0.0625, 0, 0.035), rect(0.0625, 0.0875, 0, 0.035)];
const BALLAST = [[[-0.3, -0.12], [0.3, -0.12], [0.2, -0.03], [-0.2, -0.03]]];
const DECK = [rect(-0.36, 0.36, -0.32, -0.12)];
const FASCIA = [rect(0.36, 0.38, -0.3, -0.12), rect(-0.38, -0.36, -0.3, -0.12)];

const mesh = (g, m, shadow = true) => { const o = new THREE.Mesh(g, m); o.castShadow = shadow; o.receiveShadow = true; return o; };

export function buildTrack(net) {
  const group = new THREE.Group(), byLine = {};
  const sleeperGeo = new THREE.BoxGeometry(0.34, 0.03, 0.06), pierGeo = new THREE.CylinderGeometry(0.1, 0.13, 1, 12);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), scale = new THREE.Vector3();
  for (const [id, path] of Object.entries(net.lines)) {
    const mats = {
      rail: new THREE.MeshStandardMaterial({ color: "#e4e7ee", metalness: 0.2, roughness: 0.5 }),
      sleeper: new THREE.MeshStandardMaterial({ color: "#9a6b45", roughness: 0.9 }),
      ballast: new THREE.MeshStandardMaterial({ color: LINE_COLORS[id], emissive: LINE_COLORS[id], emissiveIntensity: 0.45, roughness: 0.8 }),
      deck: new THREE.MeshStandardMaterial({ color: LINE_COLORS[id], emissive: LINE_COLORS[id], emissiveIntensity: 0.35, roughness: 0.55 }),
      pier: new THREE.MeshStandardMaterial({ color: "#f4f1ea", roughness: 0.7 }),
      fascia: new THREE.MeshStandardMaterial({ color: LINE_COLORS[id], emissive: LINE_COLORS[id], emissiveIntensity: 0.6, roughness: 0.5 }),
    };
    const fr = frames(path, 0.25);
    const parts = [mesh(sweep(fr, RAILS), mats.rail, false), mesh(sweep(fr, BALLAST), mats.ballast), mesh(sweep(fr, DECK), mats.deck), mesh(sweep(fr, FASCIA), mats.fascia, false)];

    // Sleepers every 0.12, squared to the track.
    const sl = frames(path, 0.12), sleepers = new THREE.InstancedMesh(sleeperGeo, mats.sleeper, sl.length);
    sl.forEach((f, i) => sleepers.setMatrixAt(i, m4.makeBasis(f.r, UP, f.t).setPosition(f.p.x, f.p.y - 0.015, f.p.z)));
    sleepers.receiveShadow = true;
    parts.push(sleepers);
    // Rails and sleepers are under a pixel from afar and shimmer, so they only show up close.
    parts[0].userData.fine = sleepers.userData.fine = true;

    // Piers every 1.5 wherever the deck is clear of the ground.
    const raised = frames(path, 3.5).filter((f) => f.p.y - 0.32 - groundAt(f.p.x, f.p.z) > 0.25);
    if (raised.length) {
      const piers = new THREE.InstancedMesh(pierGeo, mats.pier, raised.length);
      raised.forEach((f, i) => {
        const g = groundAt(f.p.x, f.p.z), h = f.p.y - 0.32 - g;
        piers.setMatrixAt(i, m4.compose(new THREE.Vector3(f.p.x, g + h / 2, f.p.z), q, scale.set(1, h, 1)));
      });
      piers.castShadow = piers.receiveShadow = true;
      parts.push(piers);
    }
    group.add(...parts);
    byLine[id] = parts;
  }
  group.userData.byLine = byLine;
  return group;
}
