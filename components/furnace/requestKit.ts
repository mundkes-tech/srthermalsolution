import type { LookData } from "./look.worker";
import type { ModelData } from "./model.worker";

export type KitData = ModelData & LookData;
const made = new Map<boolean, Promise<KitData>>();

function ask<T extends object>(worker: Worker, message: unknown) {
  return new Promise<T>((resolve, reject) => {
    worker.onmessage = (e: MessageEvent<T | { error: string }>) => {
      worker.terminate();
      if ("error" in e.data) reject(new Error(e.data.error));
      else resolve(e.data);
    };
    worker.onerror = () => { worker.terminate(); reject(new Error("furnace worker failed")); };
    worker.postMessage(message);
  });
}

/** Starts both workers, once. Kept free of three.js so it can begin before the 3D code has arrived. */
export function requestKit(light: boolean) {
  let kit = made.get(light);
  if (!kit) {
    kit = Promise.all([
      ask<ModelData>(new Worker(new URL("./model.worker.ts", import.meta.url), { type: "module" }), light),
      ask<LookData>(new Worker(new URL("./look.worker.ts", import.meta.url), { type: "module" }), null),
    ]).then(([model, look]) => ({ ...model, ...look }));
    made.set(light, kit);
  }
  return kit;
}
