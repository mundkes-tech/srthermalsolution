import * as THREE from "three";
import type { Paint } from "./parts";
import type { Shade, Surfaces } from "./surfaces";

export function buildMaterials(surfaces: Surfaces) {
  const texture = (data: Uint8Array, repeat: number) => {
    const t = new THREE.DataTexture(data as Uint8Array<ArrayBuffer>, surfaces.size, surfaces.size);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat, repeat);
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  };
  const peel = texture(surfaces.peel, 1.6);
  const coarse = texture(surfaces.coarse, 0.9);
  const rough = texture(surfaces.rough, 0.55);
  const textures = [peel, coarse, rough];

  const paint = (color: string, roughness: number, grain: THREE.Texture, depth: number, coat = 0.55) =>
    new THREE.MeshPhysicalMaterial({
      color, roughness, roughnessMap: rough, normalMap: grain, normalScale: new THREE.Vector2(depth, depth), clearcoat: coat, clearcoatRoughness: 0.14,
    });
  // Metals carry a flat normal map so that every metal, the cladding and the hoses share one shader.
  const plain = (color: string, roughness: number, metalness: number, grain = peel, depth = 0) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, roughnessMap: rough, normalMap: grain, normalScale: new THREE.Vector2(depth, depth) });
  const metal = (color: string, roughness: number, metalness = 1) => plain(color, roughness, metalness);

  const all: Record<Paint, THREE.MeshStandardMaterial> = {
    yellow: paint("#ffb700", 0.5, peel, 0.045, 0.6),
    blue: paint("#153f86", 0.4, peel, 0.05, 0.75),
    black: paint("#0c0d0e", 0.38, coarse, 0.05, 0.9),
    red: paint("#a3161c", 0.5, peel, 0.05, 0.3),
    cladding: plain("#c9ccce", 0.5, 0.35, peel, 0.05),
    steel: metal("#b4b8bc", 0.36),
    machined: metal("#d3d6d9", 0.24),
    shield: metal("#9a9ea3", 0.42),
    darkSteel: metal("#3a3d41", 0.5, 0.85),
    copper: metal("#d08d6b", 0.3),
    rubber: plain("#17181a", 0.74, 0, coarse, 0.5),
    retort: metal("#7b7f84", 0.42, 0.9),
    tray: metal("#6a6d71", 0.46, 0.9),
    plate: metal("#ffffff", 0.45, 0.25),
    white: plain("#e6e9eb", 0.42, 0, peel, 0.04),
  };
  const gears = metal("#c3c7cb", 0.3);
  return { all, gears, textures, dispose: () => { textures.forEach((t) => t.dispose()); Object.values(all).forEach((m) => m.dispose()); gears.dispose(); } };
}

/** A black picture that is only seen through its opacity: the soft shade on the floor. */
export function shadeTexture({ width, height, data }: Shade) {
  const t = new THREE.DataTexture(data as Uint8Array<ArrayBuffer>, width, height);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

export function plateTexture(picture: ImageBitmap) {
  const t = new THREE.Texture(picture);
  t.colorSpace = THREE.SRGBColorSpace;
  t.flipY = false; // Drawn upside down already, because a finished bitmap cannot be flipped on the way in.
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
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
