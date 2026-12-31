import { t } from "./content";

/* First suggestion only, from process and part shape. Load and size are never used here:
   they go to the engineer. Confirm this table with the client (CLIENT-QUESTIONS.md). */
const [, , pitNitriding] = t.furnaces.flagships.map((f) => f.product);
const [pitCarburizing, pitHardening, sealedQuench, tempering] = t.furnaces.more.map((f) => f.name);

export const horizontalNitriding = t.configurator.horizontal;

export function suggest(process: string, part: string): { name: string; image: string } {
  const long = part === "long";
  switch (process) {
    case "carburizing":
      return { name: pitCarburizing, image: "pit-carburizing-hardening" };
    case "hardening":
      return long ? { name: pitHardening, image: "pit-carburizing-hardening" } : { name: sealedQuench, image: "sealed-quench" };
    case "tempering":
    case "preheating":
      return { name: tempering, image: "tempering-preheating" };
    default:
      return long
        ? { name: pitNitriding, image: "pit-gas-nitriding" }
        : { name: horizontalNitriding, image: "horizontal-with-retort" };
  }
}
