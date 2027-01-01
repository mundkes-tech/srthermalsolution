"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useMachine } from "@/components/furnace/Machine";
import { FRONT, type Goal } from "@/components/furnace/pose";
import { canvasClass, frameClass, Still } from "@/components/furnace/Still";
import controls from "@/components/furnace/stills/chapter-controls.webp";
import door from "@/components/furnace/stills/chapter-door.webp";
import load from "@/components/furnace/stills/chapter-load.webp";
import parts from "@/components/furnace/stills/chapter-parts.webp";
import { t } from "@/lib/content";

const s = t.inside;
const COUNT = s.chapters.length;
const STILLS = [door, load, controls, parts];
const part = (v: number, from: number, to: number) => Math.min(1, Math.max(0, (v - from) / (to - from)));

/** Label lines in pixels, up or down from the part: wide screen, then phone. */
const LINES = [[-60, -26], [40, 34], [50, 14], [-64, -54], [46, 26], [-130, -92], [-46, -26]];

/** What the furnace looks like at one point of the scroll. Each chapter moves first, then rests. */
function pose(at: number, tall: boolean): Partial<Goal> {
  const [door, load, controls, parts] = [0, 1, 2, 3].map((i) => part(at, i + 0.04, i + 0.62));
  const blend = (values: number[]) => [door, load, controls, parts].reduce((v, k, i) => v + (values[i + 1] - v) * (k * k * (3 - 2 * k)), values[0]);
  return {
    door: door * (1 - part(controls, 0.4, 1)),
    load: load * (1 - part(controls, 0, 0.55)),
    controls: controls * (1 - part(parts, 0, 0.7)),
    explode: part(parts, 0.2, 1),
    spread: tall ? 0.95 : 1,
    yaw: blend([FRONT, -0.3, -0.66, tall ? -0.5 : -1.05, tall ? -0.55 : -1.08]),
    pitch: blend([0.1, 0.1, 0.2, 0.05, tall ? 0.6 : 0.17]),
  };
}

export function Story() {
  const { still, down, spare, live, goals, labels, slot } = useMachine();
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [apart, setApart] = useState(false);
  const [loaded, setLoaded] = useState<number[]>([]);

  useEffect(() => {
    if (still) return;
    const read = () => {
      const el = track.current!;
      const box = el.getBoundingClientRect(), stage = el.firstElementChild!.clientHeight;
      const start = parseFloat(getComputedStyle(el.firstElementChild!).top) || 0;
      const at = part(start - box.top, 0, box.height - stage) * COUNT;
      Object.assign(goals.story, pose(at, el.clientWidth < stage));
      setActive(Math.min(COUNT - 1, Math.floor(at)));
      setApart(at > COUNT - 0.42);
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => { window.removeEventListener("scroll", read); window.removeEventListener("resize", read); };
  }, [still, goals]);

  const go = (i: number) => {
    const el = track.current!, stage = el.firstElementChild as HTMLElement;
    const start = parseFloat(getComputedStyle(stage).top) || 0;
    // Lands where that chapter has finished moving.
    window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - start + ((i + 0.8) / COUNT) * (el.offsetHeight - stage.offsetHeight) });
  };

  if (still) {
    return (
      <section id="inside" className="v3-story v3-story-still">
        <h2>{s.title}</h2>
        <ol>
          {s.chapters.map((c, i) => (
            <li key={c.name}>
              <Image src={STILLS[i]} alt={s.chapterAlts[i]} quality={90} sizes="(min-width: 1024px) 50vw, 100vw" />
              <p>{c.text}</p>
              {i === COUNT - 1 && <p className="v3-part-names">{s.labels.join(", ")}</p>}
            </li>
          ))}
        </ol>
        <p className="v3-model">{s.model}</p>
      </section>
    );
  }

  return (
    <section id="inside" className="v3-story">
      <div ref={track} className="v3-track">
        <div className="v3-scene">
          <h2>{s.title}</h2>
          <a href="#after-story" className="v3-skip">{s.skip}</a>
          <div className="v3-machine">
            <div className={frameClass}>
              <Still name="closed" reserve={spare} alt={s.chapterAlts[0]} visible={live !== "story" && !(down && loaded.includes(active))} />
              {/* In reserve: if the 3D stops, the picture of this chapter takes its place. */}
              {spare && STILLS.map((src, i) => (
                <Image
                  key={i} src={src} alt="" decoding="sync" quality={90} sizes="100vw" onLoad={() => setLoaded((l) => (l.includes(i) ? l : [...l, i]))}
                  className={`absolute inset-0 h-full w-full object-contain mix-blend-plus-lighter ${down && i === active ? "" : "opacity-0 transition-opacity duration-500 ease-linear"}`}
                />
              ))}
              <div ref={slot.story} aria-hidden className={canvasClass(live === "story")} />
            </div>
            <ul aria-label={s.chapters[COUNT - 1].name} className="v3-labels" data-on={apart && live === "story"}>
              {s.labels.map((l, i) => (
                <li key={l} ref={(el) => { labels.current[i] = el; }}>
                  <span data-down={LINES[i][0] < 0} style={{ "--wide": `${Math.abs(LINES[i][0])}px`, "--narrow": `${Math.abs(LINES[i][1])}px` } as React.CSSProperties}><b>{l}</b></span>
                </li>
              ))}
            </ul>
          </div>
          <div className="v3-words">
            {s.chapters.map((c, i) => <p key={c.name} data-on={i === active}>{c.text}</p>)}
          </div>
          <ol className="v3-chapters">
            {s.chapters.map((c, i) => (
              <li key={c.name}><button type="button" aria-current={i === active ? "step" : undefined} onClick={() => go(i)}>{c.name}</button></li>
            ))}
          </ol>
          <p className="v3-model">{s.model}</p>
        </div>
      </div>
      <div id="after-story" tabIndex={-1} />
    </section>
  );
}
