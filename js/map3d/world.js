// The stage: renderer, camera, controls, night sky, moonlight and a valley of rolling hills.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CSS2DRenderer } from "three/addons/renderers/CSS2DRenderer.js";

const HORIZON = "#2c2a3e";

// Smooth value noise, 0..1, for the terrain.
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  const a = hash(xi, zi), b = hash(xi + 1, zi), c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, z) => { let s = 0, amp = 0.5, f = 1; for (let i = 0; i < 5; i++) { s += amp * noise(x * f, z * f); amp *= 0.5; f *= 2.03; } return s; };

// Ground height: flat under the network (an ellipse round it), rising to hills, then mountains far out.
export function groundAt(x, z) {
  const d = Math.hypot(x / 78, z / 48);
  const rise = Math.max(0, d - 1);
  const hills = rise * 9 * fbm(x * 0.03, z * 0.03);
  const peaks = Math.max(0, d - 2.6) ** 1.4 * 22 * fbm(x * 0.012 + 7, z * 0.012 + 3);
  return -0.14 + 0.06 * (fbm(x * 0.2, z * 0.2) - 0.5) * Math.min(1, d) + hills + peaks;
}

function skyTexture() {
  const c = Object.assign(document.createElement("canvas"), { width: 4, height: 512 }), g = c.getContext("2d");
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#03050a"); grad.addColorStop(0.42, "#0b1222"); grad.addColorStop(0.49, "#1c2034");
  grad.addColorStop(0.5, HORIZON); grad.addColorStop(1, "#0b0d12");
  g.fillStyle = grad; g.fillRect(0, 0, 4, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function stars() {
  const n = 2500, p = new Float32Array(n * 3), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const th = hash(i, 1) * Math.PI * 2, y = 0.05 + hash(i, 2) * 0.95, r = Math.sqrt(1 - y * y), b = 0.4 + hash(i, 3) * 0.6;
    p.set([Math.cos(th) * r * 900, y * 900, Math.sin(th) * r * 900], i * 3);
    col.set([b, b, b * (0.9 + hash(i, 4) * 0.2)], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, fog: false, transparent: true, opacity: 0.9 }));
}

function terrain() {
  const g = new THREE.PlaneGeometry(1400, 1400, 280, 280);
  g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position, colors = new Float32Array(pos.count * 3);
  const grass = new THREE.Color("#3d5236"), dry = new THREE.Color("#5a5a44"), rock = new THREE.Color("#5d6068"), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), y = groundAt(x, z);
    pos.setY(i, y);
    c.copy(grass).lerp(dry, fbm(x * 0.05, z * 0.05)).lerp(rock, Math.min(1, Math.max(0, (y - 6) / 20)));
    colors.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.97 }));
  m.receiveShadow = true;
  return m;
}

export async function buildWorld(host, onProgress = () => {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.append(renderer.domElement);
  const labels = new CSS2DRenderer();
  labels.domElement.className = "map3d__labels";
  host.append(labels.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(HORIZON, 120, 520);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(950, 48, 24), new THREE.MeshBasicMaterial({ map: skyTexture(), side: THREE.BackSide, fog: false, depthWrite: false }));
  scene.add(sky, stars());
  onProgress(0.2);

  // Reflections come from the sky itself, so metal and glass pick up the night.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(sky.clone());
  const moonGlow = new THREE.Mesh(new THREE.SphereGeometry(60, 16, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 6.4, 7) }));
  moonGlow.position.set(-480, 560, -360); envScene.add(moonGlow);
  scene.environment = pmrem.fromScene(envScene, 0.04).texture;
  scene.environmentIntensity = 0.8;
  pmrem.dispose();

  const moon = new THREE.DirectionalLight("#c9d6ff", 2.4);
  moon.position.set(-60, 75, -45);
  moon.castShadow = true;
  Object.assign(moon.shadow.camera, { left: -80, right: 80, top: 60, bottom: -60, near: 1, far: 250 });
  moon.shadow.mapSize.set(2048, 2048);
  moon.shadow.bias = -0.0004; moon.shadow.normalBias = 0.03;
  scene.add(moon, new THREE.HemisphereLight("#9fb0e0", "#2a2418", 0.9));
  const disc = new THREE.Mesh(new THREE.CircleGeometry(14, 32), new THREE.MeshBasicMaterial({ color: "#f3f1e6", fog: false }));
  disc.position.set(-480, 560, -360); disc.lookAt(0, 0, 0); scene.add(disc);

  scene.add(terrain());
  onProgress(0.5);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 2400);
  camera.position.set(14, 48, 92);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 2, 0);
  controls.enableDamping = true;
  controls.minDistance = 12; controls.maxDistance = 190;
  controls.maxPolarAngle = Math.PI * 0.46;
  controls.autoRotateSpeed = 0.25;

  const setQuality = (level) => {
    renderer.setPixelRatio(level ? Math.min(devicePixelRatio, 2) : 1);
    moon.castShadow = !!level;
  };
  return { renderer, labels, scene, camera, controls, setQuality };
}
