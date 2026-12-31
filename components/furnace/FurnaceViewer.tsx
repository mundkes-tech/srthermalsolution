"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore, type PointerEvent, type ReactNode } from "react";
import type { Goal } from "./Scene";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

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

export function FurnaceViewer({ start = {}, className = "" }: { start?: Start; className?: string }) {
  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED).matches, () => false);
  const [mode, setMode] = useState<"waiting" | "small" | "full" | "still">("waiting");
  const [ready, setReady] = useState(false);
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
      const go = () => setMode(!("WebGL2RenderingContext" in window) ? "still" : window.matchMedia("(max-width: 1023px), (pointer: coarse)").matches ? "small" : "full");
      if ("requestIdleCallback" in window) idle = window.requestIdleCallback(go, { timeout: 1500 });
      else idle = setTimeout(go, 300) as unknown as number;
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

  const fail = useCallback(() => { setMode("still"); setReady(false); }, []);
  const onReady = useCallback(() => setReady(true), []);
  const live = !reduced && (mode === "small" || mode === "full");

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

  const button = "min-h-11 min-w-11 border-2 border-current px-4 font-semibold hover:bg-graphite hover:text-soft";
  const alt = open
    ? "Illustrative model of an S.R. Thermal gas nitriding furnace with its door open, showing steel gears on a tray inside"
    : "Illustrative model of an S.R. Thermal gas nitriding furnace: yellow ring, black round door, blue arm, handwheels and legs";

  return (
    <div className={className} data-furnace={ready ? "live" : mode}>
      <div
        ref={frame} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        className={`relative min-h-0 flex-1 touch-pan-y select-none ${live && ready ? "cursor-grab active:cursor-grabbing" : ""}`}
      >
        {!start.hold && (
          <Image
            src="/images/furnace/closed.webp" alt={open ? "" : alt} fill preload sizes="(min-aspect-ratio: 1/1) 100vh, 100vw" draggable={false}
            className={`object-contain transition-opacity duration-500 ${(live && ready) || (open && !live) ? "opacity-0" : ""}`}
          />
        )}
        {/* Fetched ahead of the click, but only where the still image is all the visitor will get. */}
        {!start.hold && (reduced || mode === "still") && (
          <Image
            src="/images/furnace/open.webp" alt={open ? alt : ""} fill loading="eager" sizes="(min-aspect-ratio: 1/1) 125vh, 100vw" draggable={false}
            className={`object-contain transition-opacity duration-500 ${open ? "" : "opacity-0"}`}
          />
        )}
        {live && (
          <div className={`absolute inset-0 transition-opacity duration-500 [mask-image:linear-gradient(to_top,transparent,black_7%)] ${ready ? "" : "opacity-0"}`}>
            <Guard onError={fail}>
              <Scene goal={goal} light={mode === "small"} running={seen} onReady={onReady} onLost={fail} />
            </Guard>
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2 px-4 pb-4 pt-2">
        <button type="button" className={button} onClick={toggle}>{open ? "Close the door" : "Open the door"}</button>
        {live && ready && (
          <>
            <button type="button" className={button} onClick={() => turn(TURN)}>Turn left</button>
            <button type="button" className={button} onClick={() => turn(-TURN)}>Turn right</button>
            <button type="button" className={button} onClick={() => sway(!moving)}>{moving ? "Stop turning" : "Start turning"}</button>
          </>
        )}
        <p className="basis-full text-center text-sm text-muted">Illustrative model{live && ready ? ". Drag to turn it." : ""}</p>
      </div>
    </div>
  );
}
