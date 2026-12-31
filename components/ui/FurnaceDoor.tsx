"use client";

import Image from "next/image";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { hero } from "@/lib/content";

const OPEN_ANGLE = -68;
const SWING = { duration: 2.6, ease: [0.45, 0, 0.15, 1] as const };
const SIZES = "(min-width: 1024px) 1240px, 185vw";
/** Slices that give the flat door photo a solid steel edge. */
const EDGE = [1, 2, 3, 4, 5, 6, 7];

/** Outline of the yellow ring in the photos, used to lift the furnace front out of the workshop. */
const RING = "ellipse(20.9% 28.9% at 44.36% 49.4%)";

export function FurnaceDoor({
  frameClassName = "relative h-[clamp(300px,46svh,430px)] overflow-hidden lg:absolute lg:inset-0 lg:h-auto",
  stageClassName = "furnace-stage",
  cutout = false,
  buttonClassName = "absolute bottom-2 right-4 lg:bottom-8 lg:right-12",
}: {
  frameClassName?: string;
  stageClassName?: string;
  cutout?: boolean;
  buttonClassName?: string;
} = {}) {
  const frame = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const reduced = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);

  // 0 = shut, 1 = fully open
  const door = useMotionValue(0);
  const rotateY = useTransform(door, [0, 1], [0, OPEN_ANGLE]);
  const closedPhoto = useTransform(door, [0, 0.015], [1, 0]);
  const doorShade = useTransform(door, [0, 1], ["brightness(1)", "brightness(0.82)"]);
  const light = useTransform(door, [0.15, 1], [0, 1]);

  const { scrollYProgress } = useScroll({ target: frame, offset: ["start start", "end start"] });
  const zoom = useTransform(scrollYProgress, [0, 1], [1, reduced ? 1 : 1.06]);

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
    <div
      ref={frame}
      className={frameClassName}
    >
      <div className={stageClassName}>
        <motion.div className="furnace-view" style={{ scale: zoom, originX: 0.45, originY: 0.5 }}>
          <Image src="/images/hero/furnace-open.jpg" alt={cutout ? hero.imageAlt : ""} style={cutout ? { clipPath: RING } : undefined} fill priority quality={90} sizes={SIZES} />

          {/* Soft white work light on the steel gears */}
          <motion.div
            aria-hidden
            className="absolute rounded-full mix-blend-soft-light"
            style={{
              left: "33.9%", top: "34.2%", width: "22.2%", aspectRatio: "1", opacity: light,
              background: "rgb(255 255 255 / .6)",
            }}
          />

          <motion.div
            className="absolute inset-0 [transform-style:preserve-3d]"
            style={{ rotateY, originX: 0.177, originY: 0.49 }}
          >
            {EDGE.map((i) => (
              <div
                key={i}
                aria-hidden
                className="absolute rounded-full"
                style={{
                  left: "33.2%", top: "33.2%", width: "23.8%", aspectRatio: "1",
                  transform: `translateZ(${-0.2 * i}cqw)`,
                  background: i === EDGE.length ? "var(--color-graphite)" : "var(--color-muted)",
                }}
              />
            ))}
            <motion.div className="absolute inset-0" style={{ filter: doorShade }}>
              <Image src="/images/hero/door.webp" alt="" fill priority quality={90} sizes={SIZES} />
            </motion.div>
          </motion.div>

          {!cutout && (
          <motion.div className="absolute inset-0" style={{ opacity: closedPhoto }}>
            <Image src="/images/hero/front.jpg" alt={hero.imageAlt} fill priority quality={90} sizes={SIZES} />
          </motion.div>
          )}
        </motion.div>
      </div>

      <button
        type="button"
        onClick={toggle}
        className={`${buttonClassName} z-10 min-h-11 bg-graphite px-4 text-sm font-semibold text-soft transition-colors hover:bg-soft hover:text-graphite lg:px-5 lg:text-base`}
      >
        {isOpen ? "Close the door" : "Open the door"}
      </button>
    </div>
  );
}
