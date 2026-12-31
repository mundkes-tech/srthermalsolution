import * as THREE from "three";
import type { Paint } from "./parts";

/** Tileable soft noise, 0 to 1. Fixed seed, so the furnace looks the same on every visit. */
function noise(size: number, cells: number[], seed: number) {
  const out = new Float32Array(size * size);
  let s = seed;
  const random = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  let total = 0;
  cells.forEach((n, octave) => {
    const weight = 1 / (octave + 1);
    total += weight;
    const grid = Float32Array.from({ length: n * n }, random);
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const gx = (x / size) * n, gy = (y / size) * n;
        const x0 = Math.floor(gx), y0 = Math.floor(gy);
        const fx = gx - x0, fy = gy - y0;
        const u = fx * fx * (3 - 2 * fx), w = fy * fy * (3 - 2 * fy);
        const g = (i: number, j: number) => grid[(j % n) * n + (i % n)];
        out[y * size + x] += weight * ((g(x0, y0) * (1 - u) + g(x0 + 1, y0) * u) * (1 - w) + (g(x0, y0 + 1) * (1 - u) + g(x0 + 1, y0 + 1) * u) * w);
      }
  });
  return out.map((n) => n / total);
}

function texture(size: number, pixel: (i: number, x: number, y: number) => [number, number, number], repeat: number) {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      data.set([...pixel(i, x, y).map((c) => Math.max(0, Math.min(255, Math.round(c * 255)))), 255], i * 4);
    }
  const t = new THREE.DataTexture(data, size, size);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

function bumps(size: number, cells: number[], seed: number, strength: number, repeat: number) {
  const h = noise(size, cells, seed);
  const at = (x: number, y: number) => h[((y + size) % size) * size + ((x + size) % size)];
  return texture(size, (_, x, y) => {
    const n = new THREE.Vector3((at(x - 1, y) - at(x + 1, y)) * strength, (at(x, y - 1) - at(x, y + 1)) * strength, 1).normalize();
    return [n.x * 0.5 + 0.5, n.y * 0.5 + 0.5, n.z * 0.5 + 0.5];
  }, repeat);
}

export function buildMaterials(light: boolean) {
  const size = light ? 128 : 256;
  const peel = bumps(size, [40, 64], 11, 5, 1.6);
  const coarse = bumps(size, [14, 34], 23, 6, 0.9);
  const wear = noise(size, [4, 9, 26, 60], 7);
  const rough = texture(size, (i) => [1, 0.66 + wear[i] * 0.5, 1], 0.55);
  const textures = [peel, coarse, rough];

  const paint = (color: string, roughness: number, grain: THREE.Texture, depth: number, coat = 0.55) =>
    light
      ? new THREE.MeshStandardMaterial({ color, roughness: roughness * 0.8, roughnessMap: rough, normalMap: grain, normalScale: new THREE.Vector2(depth, depth) })
      : new THREE.MeshPhysicalMaterial({
          color, roughness, roughnessMap: rough, normalMap: grain, normalScale: new THREE.Vector2(depth, depth),
          clearcoat: coat, clearcoatRoughness: 0.14,
        });
  const metal = (color: string, roughness: number, metalness = 1) => new THREE.MeshStandardMaterial({ color, roughness, metalness, roughnessMap: rough });

  const all: Record<Paint, THREE.MeshStandardMaterial> = {
    yellow: paint("#ffb700", 0.5, peel, 0.045, 0.6),
    blue: paint("#153f86", 0.4, peel, 0.05, 0.75),
    black: paint("#0c0d0e", 0.38, coarse, 0.05, 0.9),
    red: paint("#a3161c", 0.5, peel, 0.05, 0.3),
    cladding: new THREE.MeshStandardMaterial({ color: "#c9ccce", roughness: 0.5, metalness: 0.35, roughnessMap: rough, normalMap: peel, normalScale: new THREE.Vector2(0.05, 0.05) }),
    steel: metal("#b4b8bc", 0.36),
    machined: metal("#d3d6d9", 0.24),
    shield: metal("#9a9ea3", 0.42),
    darkSteel: metal("#3a3d41", 0.5, 0.85),
    copper: metal("#d08d6b", 0.3),
    rubber: new THREE.MeshStandardMaterial({ color: "#17181a", roughness: 0.62, normalMap: coarse, normalScale: new THREE.Vector2(0.5, 0.5) }),
    retort: metal("#7b7f84", 0.42, 0.9),
    tray: metal("#6a6d71", 0.46, 0.9),
    plate: metal("#ffffff", 0.45, 0.25),
  };
  const gears = metal("#c3c7cb", 0.3);
  return { all, gears, dispose: () => { textures.forEach((t) => t.dispose()); Object.values(all).forEach((m) => m.dispose()); gears.dispose(); } };
}

/** The real nameplate reads "S. R. THERMAL SOLUTION", red then blue, on a pale plate. */
export function nameplate() {
  const c = document.createElement("canvas");
  c.width = 1536;
  c.height = 408;
  const x = c.getContext("2d")!;
  x.fillStyle = "#d9dcdf";
  x.fillRect(0, 0, c.width, c.height);
  x.strokeStyle = "#a9aeb3";
  x.lineWidth = 6;
  x.strokeRect(40, 40, c.width - 80, c.height - 80);
  x.textBaseline = "middle";
  const words: [string, string][] = [["S. R. ", "#c3202a"], ["THERMAL SOLUTION", "#1d4a94"]];
  let size = 150;
  const measure = () => { x.font = `italic 700 ${size}px Arial, Helvetica, sans-serif`; return words.reduce((w, [t]) => w + x.measureText(t).width, 0); };
  while (measure() > c.width - 200) size -= 2;
  let left = (c.width - measure()) / 2;
  for (const [text, color] of words) {
    x.fillStyle = color;
    x.fillText(text, left, c.height / 2 + 6);
    left += x.measureText(text).width;
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Soft dark patch under the machine, so it sits on the floor. */
export function groundShade() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const x = c.getContext("2d")!;
  const patch = (w: number, h: number, cx: number, cy: number, blur: number, alpha: number) => {
    x.filter = `blur(${blur}px)`;
    x.fillStyle = `rgba(0,0,0,${alpha})`;
    x.fillRect(cx - w / 2, cy - h / 2, w, h);
  };
  patch(230, 190, 256, 256, 40, 0.42);
  // One tighter patch per foot. The plane is 11 units wide, so 46.5 px is one unit.
  for (const sx of [-1.665, 1.665]) for (const z of [1.28, -1.28]) patch(38, 32, 256 + sx * 46.5, 256 + z * 46.5, 7, 0.75);
  return new THREE.CanvasTexture(c);
}

/** The same soft patch for the open door. It hangs from the hinge, so it travels with the door. */
export function doorShade() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const x = c.getContext("2d")!;
  x.filter = "blur(16px)";
  x.fillStyle = "rgba(0,0,0,0.5)";
  x.fillRect(48, 48, 160, 32);
  return new THREE.CanvasTexture(c);
}

/** Shade where the door frame meets the yellow plate. Colour is black, only the opacity changes. */
export function mouthShade() {
  const inner = 1.4, outer = 1.95, steps = 8, around = 96;
  const g = new THREE.RingGeometry(inner, outer, around, steps);
  const p = g.attributes.position;
  const c = new Float32Array(p.count * 4);
  for (let i = 0; i < p.count; i++) c[i * 4 + 3] = 0.5 * (1 - (Math.hypot(p.getX(i), p.getY(i)) - inner) / (outer - inner)) ** 2.4;
  g.setAttribute("color", new THREE.BufferAttribute(c, 4));
  return g;
}
