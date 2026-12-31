"use client";

import { useRef, useState, type PointerEvent } from "react";
import { useMachine } from "./Machine";
import { canvasClass, frameClass, Still } from "./Still";

const TURN = Math.PI / 6;

const Mark = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden><path d={d} /></svg>
);

type ViewerProps = { className?: string; /** Classes for the picture and for the row of controls. */ stage?: string; controls?: string };

/** The furnace in the hero: drag to turn it, or use the buttons. */
export function FurnaceViewer({ className = "", stage = "relative min-h-0 flex-1", controls = "justify-center px-4 pb-4 pt-2" }: ViewerProps) {
  const { still, mode, live, goals, slot } = useMachine();
  const goal = goals.hero;
  const ready = live === "hero";
  const [open, setOpen] = useState(!!goal.door);
  const [moving, setMoving] = useState(!!goal.sway);
  const drag = useRef<{ x: number; y: number } | null>(null);

  const sway = (on: boolean) => { goal.sway = on; setMoving(on); };
  const turn = (by: number) => { sway(false); goal.yaw += by; };
  const toggle = () => {
    // Opening the door also turns the front to the visitor and holds it there, so they see inside.
    if (!open) { sway(false); goal.yaw = Math.round(goal.yaw / (Math.PI * 2)) * Math.PI * 2 - 0.3; }
    goal.door = open ? 0 : 1; setOpen(!open);
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (!ready) return;
    drag.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
    sway(false);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    goal.yaw += (e.clientX - drag.current.x) * 0.0075;
    // On a touch screen up and down is always the page scrolling, never the furnace.
    if (e.pointerType !== "touch") goal.pitch = Math.min(0.62, Math.max(-0.02, goal.pitch + (e.clientY - drag.current.y) * 0.004));
    drag.current = { x: e.clientX, y: e.clientY };
  };
  const up = () => { drag.current = null; };

  const button = "furnace-button";
  const alt = open
    ? "Illustrative model of an S.R. Thermal gas nitriding furnace with its door open, showing steel gears on a tray inside"
    : "Illustrative model of an S.R. Thermal gas nitriding furnace: yellow ring, black round door, blue arm, handwheels and legs";

  return (
    <div className={className} data-furnace={mode}>
      <div
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        className={`${stage} touch-pan-y select-none ${ready ? "cursor-grab active:cursor-grabbing" : ""}`}
      >
        <div className={frameClass}>
          <Still name="closed" preload alt={open && still ? "" : alt} visible={!ready && !(open && still)} />
          {/* Fetched ahead of the click, but only where a still picture is all the visitor will get. */}
          {still && <Still name="open" alt={open ? alt : ""} visible={open} />}
          <div ref={slot.hero} aria-hidden className={canvasClass(ready)} />
        </div>
      </div>
      <div className={`flex flex-wrap items-center gap-2 ${controls}`}>
        <button type="button" className={button} onClick={toggle}>{open ? "Close the door" : "Open the door"}</button>
        {/* The room for these is kept from the start, so nothing jumps when the 3D arrives. */}
        {!still && (
          <div className={`contents ${mode === "live" ? "" : "[&>*]:invisible"}`}>
            <button type="button" className={button} aria-label="Turn left" onClick={() => turn(TURN)}><Mark d="M4 12h15M10 5l-7 7 7 7" /></button>
            <button type="button" className={button} aria-label="Turn right" onClick={() => turn(-TURN)}><Mark d="M20 12H5M14 5l7 7-7 7" /></button>
            <button type="button" className={button} aria-label={moving ? "Stop turning" : "Start turning"} onClick={() => sway(!moving)}>
              <Mark d={moving ? "M8 5v14M16 5v14" : "M7 4l12 8-12 8z"} />
            </button>
          </div>
        )}
        <p className="basis-full text-sm">Illustrative model{mode === "live" ? ". Drag to turn it." : ""}</p>
      </div>
    </div>
  );
}
