"use client";

import { Component, createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { rest, type Goal } from "./pose";
import { requestKit } from "./requestKit";
import { loadScene } from "./start";

/*
 * The one 3D furnace on the page. It has a single canvas, which moves to whichever place is on screen:
 * the hero or the machine story. Each place keeps a still picture, so the move is never seen.
 */

class Guard extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (change: () => void) => {
  const m = window.matchMedia(REDUCED);
  m.addEventListener("change", change);
  return () => m.removeEventListener("change", change);
};

export type Place = "hero" | "story";
type Slots = Partial<Record<Place, HTMLElement | null>>;
type Machine = {
  /** Still pictures only: the visitor asked for less motion, or this device has no 3D. */
  still: boolean;
  reduced: boolean;
  /** For tests and styling: waiting, small, full, still or live. */
  mode: string;
  /** The place that shows the 3D furnace right now, once it is ready. */
  live: Place | null;
  goals: Record<Place, Goal>;
  labels: RefObject<(HTMLElement | null)[]>;
  /** Give this to the element that should hold the canvas. */
  slot: Record<Place, (el: HTMLElement | null) => void>;
};

const Context = createContext<Machine | null>(null);
export const useMachine = () => useContext(Context)!;

export function MachineProvider({ start, children }: { start?: Partial<Goal>; children: ReactNode }) {
  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED).matches, () => false);
  const [mode, setMode] = useState<"waiting" | "small" | "full" | "still">("waiting");
  // Loaded by hand: a lazy component would hold the scene back behind a loading state it does not need.
  const [Scene, setScene] = useState<typeof import("./Scene").default>();
  const [ready, setReady] = useState(false);
  const [shown, setShown] = useState(false); // The first fade is over and the 3D may start to move.
  const [slots, setSlots] = useState<Slots>({});
  const [seen, setSeen] = useState<Partial<Record<Place, boolean>>>({ hero: true });
  const [place, setPlace] = useState<Place>("hero");
  const [arrived, setArrived] = useState<Place | null>(null);
  const [host, setHost] = useState<HTMLDivElement>();
  const [goals] = useState<Record<Place, Goal>>(() => ({ hero: { ...rest, sway: true, ...start }, story: { ...rest, scrub: true } }));
  const goal = useRef<Goal>(goals.hero);
  const labels = useRef<(HTMLElement | null)[]>([]);
  const [slot] = useState(() => {
    const to = (p: Place) => (el: HTMLElement | null) => setSlots((s) => (s[p] === el ? s : { ...s, [p]: el }));
    return { hero: to("hero"), story: to("story") };
  });

  // The words and the still picture come first. The 3D code is only asked for once the page has settled.
  useEffect(() => {
    if (reduced) return;
    let idle = 0;
    const begin = () => {
      const go = () => {
        if (!("WebGL2RenderingContext" in window) || !("DecompressionStream" in window) || !("OffscreenCanvas" in window)) return setMode("still");
        const light = window.matchMedia("(max-width: 1023px), (pointer: coarse)").matches;
        const box = document.createElement("div");
        box.style.cssText = "position:absolute;inset:0;pointer-events:none"; // Dragging belongs to the page around it.
        setHost(box);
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

  useEffect(() => {
    const names = Object.entries(slots).filter((s): s is [Place, HTMLElement] => !!s[1]);
    const o = new IntersectionObserver((entries) => {
      const now = Object.fromEntries(entries.map((e) => [names.find(([, el]) => el === e.target)![0], e.isIntersecting]));
      setSeen((s) => ({ ...s, ...now }));
    });
    names.forEach(([, el]) => o.observe(el));
    return () => o.disconnect();
  }, [slots]);

  // The hero keeps the canvas for as long as any of it can be seen.
  const wanted: Place = seen.hero ? "hero" : seen.story ? "story" : place;
  if (wanted !== place) { setPlace(wanted); setArrived(null); }

  const target = slots[place];
  useLayoutEffect(() => {
    if (!host || !target) return;
    target.appendChild(host);
    goal.current = goals[place];
    goal.current.jump = true;
    // Three frames: one to take the new size, one to draw, one to be safe.
    let left = 3, id = 0;
    const step = () => { if (--left) id = requestAnimationFrame(step); else setArrived(place); };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [host, target, place, goals]);

  const fail = useCallback(() => { setMode("still"); setReady(false); setShown(false); }, []);
  const onReady = useCallback(() => { setReady(true); setTimeout(() => setShown(true), 550); }, []);

  const still = reduced || mode === "still";
  const live = !still && ready ? arrived : null;
  const machine = useMemo<Machine>(
    () => ({ still, reduced, mode: ready && !still ? "live" : mode, live, goals, labels, slot }),
    [still, reduced, ready, mode, live, goals, slot],
  );

  return (
    <Context value={machine}>
      {children}
      {!still && host && Scene && createPortal(
        <Guard onError={fail}>
          <Scene goal={goal} labels={labels} light={mode === "small"} running={!!seen[place]} moving={shown} onReady={onReady} onLost={fail} />
        </Guard>,
        host,
      )}
    </Context>
  );
}
