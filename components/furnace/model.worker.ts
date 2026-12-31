import type * as THREE from "three";
import { buildFurnace } from "./parts";

/* Makes the whole furnace away from the page, so scrolling and typing never wait for it. */

const pack = (g: THREE.BufferGeometry) => ({
  position: g.attributes.position.array as Float32Array,
  normal: g.attributes.normal.array as Float32Array,
  uv: g.attributes.uv.array as Float32Array,
});
export type Packed = ReturnType<typeof pack>;

function make(light: boolean) {
  const { gears, gear, ...rest } = buildFurnace(light);
  const parts = Object.fromEntries(Object.entries(rest).map(([k, list]) => [k, list.map((x) => ({ material: x.material, ...pack(x.geometry) }))])) as {
    [K in keyof typeof rest]: ({ material: (typeof rest)[K][number]["material"] } & Packed)[];
  };
  return { parts, gears, gear: pack(gear) };
}
export type ModelData = ReturnType<typeof make>;

self.onmessage = (e: MessageEvent<boolean>) => {
  try {
    const kit = make(e.data);
    const moved = [kit.gear, ...Object.values(kit.parts).flat()].flatMap((g) => [g.position.buffer, g.normal.buffer, g.uv.buffer]);
    self.postMessage(kit, { transfer: [...new Set(moved)] as ArrayBuffer[] });
  } catch (error) {
    self.postMessage({ error: String(error) });
  }
};
