"use client";

import { Component, createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { FRONT, FRONT_OPEN, HERO, rest, type Goal } from "./pose";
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
  /** The 3D was running and has stopped, for example because memory ran out. Still pictures stand in for it. */
  down: boolean;
  /** The 3D will not come back on this visit. */
  gone: boolean;
  /** The other still pictures may be fetched now, so they are ready if the 3D stops. */
  spare: boolean;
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
  const [goals] = useState<Record<Place, Goal>>(() => ({ hero: { ...rest, ...HERO, sway: true, ...start }, story: { ...rest, scrub: true } }));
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

  /*
   * If the 3D stops, the still picture takes its place in the same moment and the 3D is started again once.
   * Before the first 3D picture there is nothing to replace: the page simply keeps its still pictures.
   */
  const [run, setRun] = useState(0); // 0 first start, 1 second start, 2 no more.
  const [down, setDown] = useState(false);
  const [spare, setSpare] = useState(false);
  const once = useRef(false); // The 3D has been on screen.
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = useCallback((what: () => void, ms: number) => { timers.current.push(setTimeout(what, ms)); }, []);
  const stop = useCallback(() => { timers.current.forEach(clearTimeout); timers.current = []; }, []);
  useEffect(() => stop, [stop]);

  const fail = useCallback(() => {
    if (!once.current) return setMode("still");
    stop();
    setReady(false); setShown(false); setDown(true);
    // The still pictures are drawn from the front, so the 3D comes back at that angle too.
    const g = goals.hero;
    Object.assign(g, { yaw: g.door ? FRONT_OPEN : FRONT, pitch: rest.pitch });
    if (run) return setRun(2);
    later(() => { goal.current.jump = true; setRun(1); }, 2500); // Gives the device time to free its memory.
  }, [goals, run, later, stop]);
  const onReady = useCallback(() => {
    once.current = true;
    setReady(true); setDown(false);
    later(() => setShown(true), 550);
    later(() => setSpare(true), 1200);
  }, [later]);

  const still = reduced || mode === "still";
  const live = !still && ready ? arrived : null;
  const machine = useMemo<Machine>(
    () => ({ still, reduced, down, gone: still || run === 2, spare: spare || still, mode: ready && !still ? "live" : down ? "down" : mode, live, goals, labels, slot }),
    [still, reduced, down, run, spare, ready, mode, live, goals, slot],
  );

  return (
    <Context value={machine}>
      {children}
      {!still && run < 2 && host && Scene && createPortal(
        <Guard key={run} onError={fail}>
          <Scene goal={goal} labels={labels} light={mode === "small"} running={!!seen[place]} moving={shown} onReady={onReady} onLost={fail} />
        </Guard>,
        host,
      )}
    </Context>
  );
}
