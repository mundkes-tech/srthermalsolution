"use client";

import Image from "next/image";
import { useState } from "react";
import { divisions } from "@/lib/content";

export function Divisions() {
  const [active, setActive] = useState<string>(divisions.items[0].id);

  return (
    <section id="divisions" className="on-light bg-yellow pt-20 lg:pt-28">
      <div className="mx-auto grid max-w-[1440px] gap-6 px-5 pb-12 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-16 lg:px-12 lg:pb-16">
        <h2 className="display text-[2.35rem] sm:text-5xl lg:text-7xl">{divisions.title}</h2>
        <p className="max-w-md text-lg leading-relaxed">{divisions.text}</p>
      </div>

      <div>
        {divisions.items.map((d) => {
          const on = d.id === active;
          return (
            <div
              key={d.id}
              className={`border-t border-ink transition-colors duration-300 ${on ? "bg-ink text-white" : "hover:bg-yellow-deep"}`}
            >
              <h3>
                <button
                  type="button"
                  aria-expanded={on}
                  aria-controls={`division-${d.id}`}
                  onClick={() => setActive(on ? "" : d.id)}
                  className="block w-full text-left focus-visible:-outline-offset-4"
                >
                  <span className="mx-auto flex max-w-[1440px] items-center justify-between gap-6 px-5 py-6 lg:px-12 lg:py-8">
                    <span className={`display text-[1.45rem] sm:text-3xl lg:text-[2.6rem] ${on ? "text-yellow" : ""}`}>
                      {d.title}
                    </span>
                    <span aria-hidden className="relative size-6 shrink-0 lg:size-8">
                      <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 bg-current" />
                      <span className={`absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-current transition-transform duration-300 ${on ? "scale-y-0" : ""}`} />
                    </span>
                  </span>
                </button>
              </h3>
              <div
                id={`division-${d.id}`}
                inert={!on}
                className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.3,0,.1,1)] ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
              >
                <div className="overflow-hidden">
                  <div className="mx-auto grid max-w-[1440px] gap-8 px-5 pb-10 lg:grid-cols-2 lg:gap-16 lg:px-12 lg:pb-14">
                    <div className="flex max-w-lg flex-col items-start justify-between gap-6">
                      <p className="text-lg leading-relaxed text-white/85 lg:text-xl">{d.text}</p>
                      <a
                        href={d.link.href}
                        className="flex min-h-12 items-center bg-yellow px-6 font-bold text-ink transition-colors hover:bg-white"
                      >
                        {d.link.label}
                      </a>
                    </div>
                    <div
                      className={`relative h-60 overflow-hidden lg:h-80 ${d.id === "trading" ? "bg-white" : "bg-[#ebe9eb]"}`}
                    >
                      <Image
                        src={d.image}
                        alt={d.alt}
                        fill
                        sizes="(min-width: 1024px) 640px, 100vw"
                        className={
                          d.fit === "contain"
                            ? "object-contain p-4"
                            : d.fit === "cover"
                              ? "object-cover object-[45%_50%]"
                              : "scale-[1.35] object-cover object-[100%_55%] origin-right"
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
