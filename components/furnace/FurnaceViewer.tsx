"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { t } from "@/lib/content";
import { useMachine } from "./Machine";
import { FRONT, FRONT_OPEN } from "./pose";
import { canvasClass, frameClass, Still } from "./Still";

const h = t.hero;
const TURN = Math.PI / 12;

type ViewerProps = {
  className?: string;
  /** Classes for the picture, the row of buttons and the note. */
  stage: string; buttons?: string; note?: string;
  /** Shown in front of the door button. */
  children?: ReactNode;
};

/** The furnace in the hero. Drag it or use the arrow keys to turn it. The door opens by itself once. */
export function FurnaceViewer({ className, stage, buttons, note, children }: ViewerProps) {
  const { gone, spare, mode, live, goals, slot } = useMachine();
  const goal = goals.hero;
  const ready = live === "hero";
  const [open, setOpen] = useState(!!goal.door);
  const [moving, setMoving] = useState(!!goal.sway);
  const [fetched, setFetched] = useState(false); // The picture with the open door is here. Until then the closed one stays.
  const drag = useRef<{ x: number; y: number } | null>(null);
  const touched = useRef(!!goal.snap); // The visitor has done something, so the door is left to them.

  const sway = (on: boolean) => { goal.sway = on; setMoving(on); };
  const door = (to: boolean) => {
    // The front turns to the visitor as the door opens, so they see inside.
    goal.yaw = Math.round(goal.yaw / (Math.PI * 2)) * Math.PI * 2 + (to ? FRONT_OPEN : FRONT);
    goal.door = to ? 1 : 0;
    setOpen(to);
  };

  useEffect(() => {
    if (!ready || touched.current) return;
    const timer = setTimeout(() => {
      if (touched.current) return;
      touched.current = true;
      goal.yaw = FRONT_OPEN;
      goal.door = 1;
      setOpen(true);
    }, 1500);
    return () => clearTimeout(timer);
  }, [ready, goal]);

  const turn = (by: number) => { touched.current = true; sway(false); goal.yaw += by; };
  const key = (e: KeyboardEvent) => {
    if (!ready || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    e.preventDefault();
    turn(e.key === "ArrowLeft" ? -TURN : TURN);
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (!ready) return;
    drag.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    turn((e.clientX - drag.current.x) * 0.0075);
    // On a touch screen up and down is always the page scrolling, never the furnace.
    if (e.pointerType !== "touch") goal.pitch = Math.min(0.62, Math.max(-0.02, goal.pitch + (e.clientY - drag.current.y) * 0.004));
    drag.current = { x: e.clientX, y: e.clientY };
  };
  const up = () => { drag.current = null; };

  const alt = open
    ? "Illustrative model of an S.R. Thermal gas nitriding furnace with its door open, showing steel gears on a tray inside"
    : "Illustrative model of an S.R. Thermal gas nitriding furnace: yellow ring, black round door, blue arm, handwheels and legs";

  return (
    <div className={className} data-furnace={mode}>
      <div className={buttons}>
        {children}
        <button type="button" className="v3-outline" onClick={() => { touched.current = true; door(!open); }}>{open ? t.ui.closeDoor : t.ui.openDoor}</button>
      </div>
      <div
        role="group" aria-label={gone ? undefined : h.keys} tabIndex={gone ? undefined : 0} onKeyDown={key}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        className={`${stage} touch-pan-y select-none ${ready ? "cursor-grab active:cursor-grabbing" : ""}`}
      >
        <div className={frameClass}>
          <Still name="closed" preload reserve={spare} alt={open && fetched ? "" : alt} visible={!ready && !(open && fetched)} />
          {/* Fetched ahead of the click where there is no 3D, and in reserve once the 3D runs. */}
          {spare && <Still name="open" reserve onLoad={() => setFetched(true)} alt={open && fetched ? alt : ""} visible={!ready && open && fetched} />}
          <div ref={slot.hero} aria-hidden className={canvasClass(ready)} />
        </div>
      </div>
      <div className={note}>
        {!gone && (
          // Its place is kept from the start, so nothing jumps when the 3D arrives.
          <button type="button" aria-label={moving ? h.pause : h.play} onClick={() => sway(!moving)} className={mode === "live" ? "" : "invisible"}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
              <path d={moving ? "M8 5v14M16 5v14" : "M7 4l12 8-12 8z"} />
            </svg>
          </button>
        )}
        <p>{h.model}{!gone && ` ${h.drag}`}</p>
      </div>
    </div>
  );
}
