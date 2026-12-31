"use client";

import Image from "next/image";
import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore, type PointerEvent, type ReactNode } from "react";
import closedStill from "./stills/closed.webp";
import openStill from "./stills/open.webp";
import { requestKit } from "./requestKit";
import { loadScene } from "./start";
import type { Goal } from "./Scene";

type SceneType = typeof import("./Scene").default;

class Guard extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

const query = (q: string) => (change: () => void) => {
  const m = window.matchMedia(q);
  m.addEventListener("change", change);
  return () => m.removeEventListener("change", change);
};
const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReduced = query(REDUCED);

const TURN = Math.PI / 6;
export type Start = { yaw?: number; pitch?: number; door?: number; load?: number; hold?: boolean };

/*
 * Both stills are drawn by the 3D scene itself, with extra room at the edges for the soft shadow.
 * "shape" is the framed width / height, "pad" that extra room. Together they put the picture exactly
 * where the 3D furnace will be, at any size of frame.
 */
const STILLS = {
  closed: { shape: 0.97123, pad: [1.3, 1.16], image: closedStill },
  open: { shape: 1.35902, pad: [1.3, 1.16], image: openStill },
} as const;

const Mark = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden><path d={d} /></svg>
);

function Still({ name, alt, visible }: { name: keyof typeof STILLS; alt: string; visible: boolean }) {
  const { shape, pad, image } = STILLS[name];
  const width = `calc(min(100cqw, ${(100 * shape).toFixed(3)}cqh) * ${pad[0]})`;
  return (
    <Image
      src={image} alt={alt} preload={name === "closed"} loading={name === "closed" ? undefined : "eager"}
      quality={90} sizes={`(min-aspect-ratio: 1/1) ${Math.round(85 * shape * pad[0])}vh, 130vw`} draggable={false} style={{ width }}
      className={`absolute left-1/2 top-1/2 h-auto max-w-none -translate-x-1/2 -translate-y-1/2 mix-blend-plus-lighter transition-opacity duration-500 ease-linear ${visible ? "" : "opacity-0"}`}
    />
  );
}

type ViewerProps = { start?: Start; className?: string; /** Classes for the picture and for the row of controls. */ stage?: string; controls?: string };

export function FurnaceViewer({ start = {}, className = "", stage = "relative min-h-0 flex-1", controls = "justify-center px-4 pb-4 pt-2" }: ViewerProps) {
  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED).matches, () => false);
  const [mode, setMode] = useState<"waiting" | "small" | "full" | "still">("waiting");
  // Loaded by hand: a lazy component would hold the scene back behind a loading state it does not need.
  const [Scene, setScene] = useState<SceneType>();
  const [ready, setReady] = useState(false);
  const [shown, setShown] = useState(false); // The fade is over and the 3D may start to move.
  const [seen, setSeen] = useState(true);
  const [open, setOpen] = useState(!!start.door);
  const [moving, setMoving] = useState(!start.hold);
  const frame = useRef<HTMLDivElement>(null);
  const goal = useRef<Goal>({ yaw: start.yaw ?? -0.42, pitch: start.pitch ?? 0.1, door: start.door ?? 0, load: start.load ?? 0, sway: !start.hold, snap: !!start.hold });
  // Review page only: lets the capture script pose the model.
  useEffect(() => { if (start.hold) Object.assign(window, { furnaceGoal: goal.current }); }, [start.hold]);
  const drag = useRef<{ x: number; y: number } | null>(null);

  // The words and the still picture come first. The 3D code is only asked for once the page has settled.
  useEffect(() => {
    if (reduced) return;
    let idle = 0;
    const begin = () => {
      const go = () => {
        if (!("WebGL2RenderingContext" in window) || !("DecompressionStream" in window) || !("OffscreenCanvas" in window)) return setMode("still");
        const light = window.matchMedia("(max-width: 1023px), (pointer: coarse)").matches;
        loadScene().then((scene) => setScene(() => scene), () => setMode("still"));
        requestKit(light).catch(() => {}); // The scene handles a failure; this only gets the worker going early.
        setMode(light ? "small" : "full");
      };
      if ("requestIdleCallback" in window) idle = window.requestIdleCallback(go, { timeout: 120 });
      else idle = setTimeout(go, 100) as unknown as number;
    };
    if (document.readyState === "complete") begin();
    else window.addEventListener("load", begin, { once: true });
    return () => {
      window.removeEventListener("load", begin);
      if ("cancelIdleCallback" in window) window.cancelIdleCallback(idle);
      else clearTimeout(idle);
    };
  }, [reduced]);

  // Nothing is drawn while the furnace is off screen.
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: "100px" });
    o.observe(frame.current!);
    return () => o.disconnect();
  }, []);

  const fail = useCallback(() => { setMode("still"); setReady(false); setShown(false); }, []);
  const onReady = useCallback(() => {
    setReady(true);
    setTimeout(() => setShown(true), 550);
  }, []);
  const live = !reduced && !!Scene && (mode === "small" || mode === "full");

  const sway = (on: boolean) => { goal.current.sway = on; setMoving(on); };
  const turn = (by: number) => { sway(false); goal.current.yaw += by; };
  const toggle = () => {
    // Opening the door also turns the front to the visitor and holds it there, so they see inside.
    if (!open) { sway(false); goal.current.yaw = Math.round(goal.current.yaw / (Math.PI * 2)) * Math.PI * 2 - 0.3; }
    goal.current.door = open ? 0 : 1; goal.current.load = 0; setOpen(!open);
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (!live || !ready) return;
    drag.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
    sway(false);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    goal.current.yaw += (e.clientX - drag.current.x) * 0.0075;
    goal.current.pitch = Math.min(0.62, Math.max(-0.02, goal.current.pitch + (e.clientY - drag.current.y) * 0.004));
    drag.current = { x: e.clientX, y: e.clientY };
  };
  const up = () => { drag.current = null; };

  const button = "furnace-button";
  const alt = open
    ? "Illustrative model of an S.R. Thermal gas nitriding furnace with its door open, showing steel gears on a tray inside"
    : "Illustrative model of an S.R. Thermal gas nitriding furnace: yellow ring, black round door, blue arm, handwheels and legs";

  return (
    <div className={className} data-furnace={ready ? "live" : mode}>
      <div
        ref={frame} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        className={`${stage} touch-pan-y select-none ${live && ready ? "cursor-grab active:cursor-grabbing" : ""}`}
      >
        {/* The picture and the 3D share one frame and one soft lower edge, and fade into each other. */}
        <div className="absolute inset-0 isolate overflow-hidden [container-type:size] [mask-image:linear-gradient(to_top,transparent,black_7%)]">
          {!start.hold && !shown && <Still name="closed" alt={open && !live ? "" : alt} visible={!ready && (live || !open)} />}
          {/* Fetched ahead of the click, but only where a still picture is all the visitor will get. */}
          {!start.hold && (reduced || mode === "still") && <Still name="open" alt={open ? alt : ""} visible={open} />}
          {live && (
            <div className={`absolute inset-0 mix-blend-plus-lighter transition-opacity duration-500 ease-linear ${ready ? "" : "opacity-0"}`}>
              <Guard onError={fail}>
                <Scene goal={goal} light={mode === "small"} running={seen} moving={shown} onReady={onReady} onLost={fail} />
              </Guard>
            </div>
          )}
        </div>
      </div>
      <div className={`flex flex-wrap items-center gap-2 ${controls}`}>
        <button type="button" className={button} onClick={toggle}>{open ? "Close the door" : "Open the door"}</button>
        {/* The room for these is kept from the start, so nothing jumps when the 3D arrives. */}
        {!reduced && mode !== "still" && (
          <div className={`contents ${live && ready ? "" : "[&>*]:invisible"}`}>
            <button type="button" className={button} aria-label="Turn left" onClick={() => turn(TURN)}><Mark d="M4 12h15M10 5l-7 7 7 7" /></button>
            <button type="button" className={button} aria-label="Turn right" onClick={() => turn(-TURN)}><Mark d="M20 12H5M14 5l7 7-7 7" /></button>
            <button type="button" className={button} aria-label={moving ? "Stop turning" : "Start turning"} onClick={() => sway(!moving)}>
              <Mark d={moving ? "M8 5v14M16 5v14" : "M7 4l12 8-12 8z"} />
            </button>
          </div>
        )}
        <p className="basis-full text-sm">Illustrative model{live && ready ? ". Drag to turn it." : ""}</p>
      </div>
    </div>
  );
}
