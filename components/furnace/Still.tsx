import Image from "next/image";
import closed from "./stills/closed.webp";
import open from "./stills/open.webp";

/*
 * Drawn by the 3D scene itself, with extra room at the edges for the soft shadow.
 * "shape" is the framed width / height, PAD that extra room. Together they put the picture exactly
 * where the 3D furnace will be, at any size of frame.
 */
export const PAD = [1.3, 1.16] as const;
const STILLS = { closed: { shape: 0.99379, image: closed }, open: { shape: 0.99379, image: open } };

export function Still({ name, alt, visible, preload, reserve, onLoad }: { name: keyof typeof STILLS; alt: string; visible: boolean; preload?: boolean; /** Must appear in the same frame if the 3D stops. */ reserve?: boolean; onLoad?: () => void }) {
  const { shape, image } = STILLS[name];
  const width = `calc(min(100cqw, ${(100 * shape).toFixed(3)}cqh) * ${PAD[0]})`;
  return (
    <Image
      src={image} alt={alt} onLoad={onLoad} preload={preload} loading={preload ? undefined : name === "open" ? "eager" : "lazy"}
      decoding={reserve ? "sync" : "async"} quality={90} sizes={`(min-aspect-ratio: 1/1) ${Math.round(95 * shape * PAD[0])}vh, 130vw`} draggable={false} style={{ width }}
      className={`absolute left-1/2 top-1/2 h-auto max-w-none -translate-x-1/2 -translate-y-1/2 mix-blend-plus-lighter ${visible ? "transition-none" : "opacity-0 transition-opacity duration-500 ease-linear"}`}
    />
  );
}

/** The box both share. They fade into each other and into one soft lower edge. */
export const frameClass = "absolute inset-0 isolate overflow-hidden [container-type:size] [mask-image:linear-gradient(to_top,transparent,black_7%)]";
export const canvasClass = (live: boolean) => `absolute inset-0 mix-blend-plus-lighter ${live ? "transition-opacity duration-500 ease-linear" : "opacity-0"}`;
