import { buildShades, buildSurfaces, drawCabinet, drawNameplate } from "./surfaces";

/* Second worker: wakes the graphics driver, then prepares the paint grain, soft shadows, nameplate and studio light. No three.js in here. */

/** The studio light, already blurred for every roughness. Written by app/furnace/bake, see commit 680df6e. */
async function readLight() {
  const file = await fetch("/models/studio-light.bin");
  if (!file.ok || !file.body) throw new Error("studio light missing");
  const bytes = new Uint8Array(await new Response(file.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
  const head = new Uint16Array(bytes.slice(0, 4).buffer);
  const [size, levels] = head;
  const n = (bytes.length - 4) / 6;
  const data = new Uint16Array(n * 4);
  for (let c = 0; c < 3; c++) {
    let v = 0;
    const low = 4 + c * n * 2, high = low + n;
    for (let i = 0; i < n; i++) {
      v = (v + (bytes[low + i] | (bytes[high + i] << 8))) & 0xffff;
      data[i * 4 + c] = v << 3;
    }
  }
  for (let i = 0; i < n; i++) data[i * 4 + 3] = 0x3c00; // 1.0 as a half float
  return { size, levels, data };
}

async function make() {
  const file = readLight();
  file.catch(() => {});
  // The first 3D context wakes the graphics driver, which takes a quarter of a second. Better here than on the page.
  try { new OffscreenCanvas(1, 1).getContext("webgl2", { powerPreference: "high-performance" }); } catch { /* the page finds out for itself */ }
  return { surfaces: buildSurfaces(), shades: buildShades(), plate: drawNameplate(), cabinet: drawCabinet(), light: await file };
}
export type LookData = Awaited<ReturnType<typeof make>>;

self.onmessage = async () => {
  try {
    const look = await make();
    const { peel, coarse, rough } = look.surfaces;
    self.postMessage(look, { transfer: [look.light.data.buffer, peel.buffer, coarse.buffer, rough.buffer, look.plate, look.cabinet] });
  } catch (error) {
    self.postMessage({ error: String(error) });
  }
};
