"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { QuoteLink } from "@/components/ui/QuoteLink";
import { parts } from "@/lib/content";

export function SpareParts() {
  const track = useRef<HTMLUListElement>(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () =>
      setEnds({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, []);

  const move = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * Math.min(520, el.clientWidth * 0.85), behavior: smooth ? "smooth" : "auto" });
  };

  const arrow =
    "grid size-14 place-items-center bg-white text-ink transition-colors hover:bg-yellow disabled:bg-white/15 disabled:text-white/50";

  return (
    <section id="spare-parts" className="overflow-hidden bg-ink py-20 text-white lg:py-28">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-5 lg:flex-row lg:items-end lg:justify-between lg:px-12">
        <div>
          <h2 className="display max-w-4xl text-[2.05rem] sm:text-5xl lg:text-6xl">{parts.title}</h2>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-white/85">{parts.text}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button type="button" className={arrow} disabled={ends.start} onClick={() => move(-1)} aria-label="Previous parts">
            <Arrow className="rotate-180" />
          </button>
          <button type="button" className={arrow} disabled={ends.end} onClick={() => move(1)} aria-label="Next parts">
            <Arrow />
          </button>
        </div>
      </div>

      <ul
        ref={track}
        tabIndex={0}
        aria-label="Spare parts gallery"
        className="mt-10 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-4 [scrollbar-color:#fdc502_transparent] [scrollbar-width:thin] lg:mt-14 lg:scroll-px-[max(3rem,calc((100vw-1440px)/2+3rem))] lg:px-[max(3rem,calc((100vw-1440px)/2+3rem))]"
      >
        {parts.items.map((p) => {
          const photo = "photo" in p;
          return (
            <li
              key={p.name}
              className={`flex shrink-0 snap-start flex-col bg-white text-ink ${p.w > 400 ? "w-[86vw] max-w-[34rem]" : "w-[72vw] max-w-[24rem]"}`}
            >
              <div className="relative h-72 lg:h-[23rem]">
                <Image
                  src={`/images/parts/${p.image}.png`}
                  alt={p.name}
                  fill
                  sizes="(min-width: 640px) 544px, 86vw"
                  className={photo ? "object-cover" : "object-contain p-6"}
                />
              </div>
              <div className="flex flex-1 items-end justify-between gap-5 p-5">
                <h3 className="text-xl font-bold leading-tight">{p.name}</h3>
                <QuoteLink
                  product={p.name}
                  label={`Get a quote: ${p.name}`}
                  className="on-light flex min-h-11 shrink-0 items-center font-semibold underline decoration-yellow decoration-[3px] underline-offset-[6px] hover:decoration-ink"
                >
                  Get a quote
                </QuoteLink>
              </div>
            </li>
          );
        })}
        <li className="flex w-[72vw] max-w-[24rem] shrink-0 snap-start flex-col justify-between bg-yellow p-6 text-ink">
          <p className="display text-3xl">Need a different part?</p>
          <div>
            <p className="mb-6 text-lg leading-relaxed">Tell us the part and the furnace it goes on.</p>
            <QuoteLink
              product="Furnace spare parts"
              className="on-light inline-flex min-h-12 items-center bg-ink px-6 font-bold text-white transition-colors hover:bg-white hover:text-ink"
            >
              Ask for a part
            </QuoteLink>
          </div>
        </li>
      </ul>
    </section>
  );
}

function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={`size-6 ${className}`} fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M3 12h17M13 5l7 7-7 7" />
    </svg>
  );
}
