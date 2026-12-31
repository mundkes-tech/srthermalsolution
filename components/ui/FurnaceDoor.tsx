"use client";

import Image from "next/image";
import { animate, motion, useMotionValue, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { t } from "@/lib/content";

const OPEN_ANGLE = -68;
const SWING = { duration: 2.6, ease: [0.45, 0, 0.15, 1] as const };
const SIZES = "(min-width: 1024px) 1400px, 190vw";
/** Slices that give the flat door photo a solid edge. The first one is light, so the door reads against the dark background. */
const EDGE = [1, 2, 3, 4, 5, 6, 7];

export function FurnaceDoor() {
  const frame = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const reduced = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);

  // 0 = shut, 1 = fully open
  const door = useMotionValue(0);
  const rotateY = useTransform(door, [0, 1], [0, OPEN_ANGLE]);
  const edge = useTransform(door, [0, 0.03], [0, 1]);
  const light = useTransform(door, [0.15, 1], [0, 1]);

  const { scrollYProgress } = useScroll({ target: frame, offset: ["start start", "end start"] });
  const zoom = useTransform(scrollYProgress, [0, 1], [1, reduced ? 1 : 1.05]);

  // Opens by itself once the photos are ready, or as soon as the visitor scrolls.
  useEffect(() => {
    if (reduced) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const openDoor = () => {
      if (cancelled || touched.current) return;
      touched.current = true;
      setIsOpen(true);
      animate(door, 1, SWING);
    };
    const photos = Array.from(frame.current?.querySelectorAll("img") ?? []);
    Promise.allSettled(photos.map((p) => p.decode())).then(() => {
      if (cancelled) return;
      timer = setTimeout(openDoor, 900);
      window.addEventListener("scroll", openDoor, { once: true, passive: true });
    });
    return () => {
      cancelled = true;
      clearTimeout(timer);
      window.removeEventListener("scroll", openDoor);
    };
  }, [door, reduced]);

  const toggle = () => {
    touched.current = true;
    const next = !isOpen;
    setIsOpen(next);
    if (reduced) door.set(next ? 1 : 0);
    else animate(door, next ? 1 : 0, { ...SWING, duration: 1.8 });
  };

  return (
    <>
      <div ref={frame} className="hero-machine">
        <div className="furnace-stage">
          <motion.div className="furnace-view" style={{ scale: zoom, originX: 0.45, originY: 0.5 }}>
            <Image src="/images/hero/furnace-cutout.webp" alt={t.hero.alt} fill priority quality={90} sizes={SIZES} />
            {/* Soft white work light on the steel parts */}
            <motion.div
              aria-hidden
              className="absolute rounded-full mix-blend-soft-light"
              style={{ left: "33.9%", top: "34.2%", width: "22.2%", aspectRatio: "1", opacity: light, background: "rgb(255 255 255 / .6)" }}
            />
            <motion.div className="absolute inset-0 [transform-style:preserve-3d]" style={{ rotateY, originX: 0.177, originY: 0.49 }}>
              {EDGE.map((i) => (
                <motion.div
                  key={i}
                  aria-hidden
                  className="absolute rounded-full"
                  style={{
                    left: "33.05%", top: "33%", width: "24.1%", aspectRatio: "1", opacity: edge,
                    z: `${-0.2 * i}cqw`,
                    background: i === 1 ? "var(--color-steel)" : i === EDGE.length ? "var(--color-graphite)" : "var(--color-muted)",
                  }}
                />
              ))}
              <Image src="/images/hero/door.webp" alt="" fill priority quality={90} sizes={SIZES} />
            </motion.div>
          </motion.div>
        </div>
      </div>
      <button
        type="button"
        onClick={toggle}
        className="hero-toggle min-h-11 text-sm font-semibold underline decoration-1 underline-offset-[6px] hover:decoration-2 lg:text-base"
      >
        {isOpen ? t.ui.closeDoor : t.ui.openDoor}
      </button>
    </>
  );
}
