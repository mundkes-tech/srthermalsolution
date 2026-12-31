"use client";

import Image from "next/image";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { t } from "@/lib/content";

/** Where each part sits in the workshop photo (1237 x 959), in percent: left, top, width, height. */
const BOX = [
  [1.5, 26.5, 49.5, 41.5],
  [50.6, 34, 25, 26.5],
  [73.6, 21.2, 25.6, 73],
  [47.3, 57.5, 13, 27],
];
/** Scroll stops: the frame rests on each part, then glides to the next. */
const STOPS = [0, 0.19, 0.29, 0.44, 0.54, 0.69, 0.79, 1];

export function Inside() {
  const s = t.inside;
  const track = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => setActive(v < 0.24 ? 0 : v < 0.49 ? 1 : v < 0.74 ? 2 : 3));

  const at = (n: number) => BOX.flatMap((b) => [`${b[n]}%`, `${b[n]}%`]);
  const left = useTransform(scrollYProgress, STOPS, at(0));
  const top = useTransform(scrollYProgress, STOPS, at(1));
  const width = useTransform(scrollYProgress, STOPS, at(2));
  const height = useTransform(scrollYProgress, STOPS, at(3));
  const [l, tp, w, h] = BOX[active].map((v) => `${v}%`);

  return (
    <section id="inside" className="bg-graphite text-soft">
      {/* Desktop: the photo stays, a frame moves from part to part as you scroll */}
      <div ref={track} className="hidden h-[380vh] lg:block">
        <div className="sticky top-[4.5rem] mx-auto grid h-[calc(100svh-4.5rem)] max-w-[1440px] grid-cols-[1fr_auto] items-center gap-12 px-12 xl:gap-16">
          <div>
            <h2 className="display text-[clamp(2.4rem,3.9vw,3.8rem)]">{s.title}</h2>
            <ol className="mt-[6vh]">
              {s.steps.map((step, i) => (
                <li key={step.id} aria-current={i === active ? "step" : undefined} className="border-t border-muted py-4">
                  <h3 className={`text-2xl font-bold transition-colors duration-300 ${i === active ? "text-soft" : "text-steel"}`}>{step.title}</h3>
                  <div className={`grid transition-[grid-template-rows] duration-500 ${i === active ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                    <p className="overflow-hidden text-lg leading-relaxed">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="relative aspect-[1237/959] w-[min(60vw,880px,calc((100svh-9rem)*1.29))] overflow-hidden">
            <Image src="/images/hero/workshop.jpg" alt={s.alt} fill quality={90} sizes="880px" className="object-cover" />
            <motion.div
              aria-hidden
              className="absolute border-2 border-soft shadow-[0_0_0_2000px_rgb(16_19_22/.68)]"
              style={reduced ? { left: l, top: tp, width: w, height: h } : { left, top, width, height }}
            />
          </div>
        </div>
      </div>

      {/* Mobile and tablet: a simple swipe */}
      <div className="py-20 lg:hidden">
        <h2 className="display px-5 text-[2.35rem] sm:text-5xl">{s.title}</h2>
        <ul tabIndex={0} aria-label={s.title} className="mt-10 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-4 [scrollbar-color:var(--color-steel)_transparent] [scrollbar-width:thin]">
          {s.steps.map((step) => (
            <li key={step.id} className="w-[82vw] max-w-[22rem] shrink-0 snap-start">
              <Image src={`/images/inside/${step.id}.jpg`} alt="" width={640} height={640} quality={90} sizes="352px" className="aspect-square w-full object-cover" />
              <h3 className="mt-5 text-2xl font-bold">{step.title}</h3>
              <p className="mt-2 text-lg leading-relaxed">{step.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
