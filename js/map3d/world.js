// The stage: a floating diorama block of grass and layered soil under a dusk sky, with soft warm light.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CSS2DRenderer } from "three/addons/renderers/CSS2DRenderer.js";
import { SLAB, slabDist } from "./scatter.js";
import { heightAt } from "./terrain.js";

// The ground on top of the block, hills included, so piers, stairs and the town stand on it.
export const groundAt = (x, z) => SLAB.top + heightAt(x, z);

// The hills: a fine grid over the block, kept only where it rises, laid over the flat grass.
function hills() {
  const STEP = 0.5, nx = Math.ceil(SLAB.w / STEP), nz = Math.ceil(SLAB.d / STEP), x0 = SLAB.cx - SLAB.w / 2, z0 = SLAB.cz - SLAB.d / 2;
  const pos = [], col = [], hs = [], c = new THREE.Color(), lo = new THREE.Color("#79c25f"), hi = new THREE.Color("#a6d873");
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = x0 + i * STEP, z = z0 + j * STEP, h = slabDist(x, z) < 0 ? heightAt(x, z) : 0;
    hs.push(h); pos.push(x, SLAB.top + h, z);
    c.lerpColors(lo, hi, Math.min(1, h / 5)); col.push(c.r, c.g, c.b);
  }
  const idx = [], at = (i, j) => j * (nx + 1) + i;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = at(i, j), b = at(i + 1, j), d = at(i, j + 1), e = at(i + 1, j + 1);
    if (Math.max(hs[a], hs[b], hs[d], hs[e]) > 0.01) idx.push(a, d, b, b, d, e);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -1 }));
  m.receiveShadow = m.castShadow = true;
  return m;
}

function skyTexture() {
  const c = Object.assign(document.createElement("canvas"), { width: 4, height: 512 }), g = c.getContext("2d");
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#151b45"); grad.addColorStop(0.45, "#3d3d86"); grad.addColorStop(0.75, "#a3679a"); grad.addColorStop(1, "#f0a58f");
  g.fillStyle = grad; g.fillRect(0, 0, 4, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Grass on top; striped soil and rock down the sides, colored by height.
function slab() {
  const { cx, cz, w, d, r, top, depth } = SLAB, s = new THREE.Shape(), x0 = -w / 2, z0 = -d / 2;
  s.moveTo(x0 + r, z0); s.lineTo(-x0 - r, z0); s.quadraticCurveTo(-x0, z0, -x0, z0 + r);
  s.lineTo(-x0, -z0 - r); s.quadraticCurveTo(-x0, -z0, -x0 - r, -z0); s.lineTo(x0 + r, -z0);
  s.quadraticCurveTo(x0, -z0, x0, -z0 - r); s.lineTo(x0, z0 + r); s.quadraticCurveTo(x0, z0, x0 + r, z0);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.6, bevelSize: 0.6, bevelSegments: 3, curveSegments: 16 });
  g.rotateX(Math.PI / 2); // extrude downwards: the shape becomes the top face
  g.translate(cx, top - 0.6, cz); // the bevel adds 0.6 above the shape; keep the grass at SLAB.top
  const pos = g.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color();
  const bands = ["#79c25f", "#5d9e4a", "#a8734a", "#8f5f3d", "#c58d5a", "#7a5034", "#6a5a66"];
  for (let i = 0; i < pos.count; i++) {
    const below = top - pos.getY(i);
    c.set(below < 0.2 ? bands[0] : below < 0.9 ? bands[1] : bands[2 + Math.min(4, Math.floor((below - 0.9) / 1.4))]);
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }));
  m.receiveShadow = true;
  return m;
}

export async function buildWorld(host, onProgress = () => {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.append(renderer.domElement);
  const labels = new CSS2DRenderer();
  labels.domElement.className = "map3d__labels";
  host.append(labels.domElement);

  const scene = new THREE.Scene();
  scene.background = skyTexture();
  onProgress(0.3);

  const sun = new THREE.DirectionalLight("#ffd6ad", 2.6);
  sun.position.set(-55, 70, 40);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -80, right: 80, top: 60, bottom: -60, near: 1, far: 220 });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
  scene.add(sun, new THREE.HemisphereLight("#cdd6ff", "#5a4a6a", 1.3));
  scene.add(slab(), hills());
  onProgress(0.6);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 1200);
  camera.position.set(20, 78, 132);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(2, 0, 0);
  controls.enableDamping = true;
  controls.minDistance = 12; controls.maxDistance = 320;
  controls.maxPolarAngle = Math.PI * 0.47;
  controls.autoRotateSpeed = 0.3;

  const setQuality = (level) => {
    renderer.setPixelRatio(level ? Math.min(devicePixelRatio, 2) : 1);
    sun.castShadow = !!level;
  };
  return { renderer, labels, scene, camera, controls, setQuality };
}
