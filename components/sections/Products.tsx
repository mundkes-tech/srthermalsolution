"use client";

import Image from "next/image";
import { useState } from "react";
import { QuoteLink } from "@/components/ui/QuoteLink";
import { productFilters, products, productsIntro, type Product } from "@/lib/content";

export function Products() {
  const [filter, setFilter] = useState<(typeof productFilters)[number]["id"]>("all");
  const shown = products.filter((p) => filter === "all" || p.group === filter);

  return (
    <section id="products" className="on-light bg-white">
      <div className="on-dark bg-blue text-white">
        <div className="mx-auto grid max-w-[1440px] gap-6 px-5 pb-14 pt-20 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-16 lg:px-12 lg:pb-20 lg:pt-28">
          <h2 className="display text-[2.05rem] sm:text-5xl lg:text-7xl">{productsIntro.title}</h2>
          <p className="max-w-md text-lg leading-relaxed text-white/90">{productsIntro.text}</p>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-5 pb-20 pt-8 lg:px-12 lg:pb-28 lg:pt-12">
        <div role="group" aria-label="Filter products" className="flex flex-wrap gap-2 pb-8">
          {productFilters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`min-h-11 px-4 font-semibold transition-colors lg:px-5 ${
                filter === f.id ? "bg-ink text-white" : "bg-ink/7 hover:bg-yellow"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="sr-only">
          Showing {shown.length} of {products.length} products
        </p>

        <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {shown.map((p) => (
            <Tile key={p.name} product={p} shown={shown.length} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function Tile({ product: p, shown }: { product: Product; shown: number }) {
  // One or two results: use wide tiles so the row is always full.
  const alone = shown === 1;
  const size = shown < 3 ? "wide" : p.size;
  const wide = size === "wide";
  const large = size === "large";

  return (
    <li
      style={{ backgroundColor: p.field }}
      className={`flex ${
        large
          ? "flex-col md:col-span-2 lg:row-span-2"
          : wide
            ? `md:col-span-2 ${alone ? "lg:col-span-4" : ""}`
            : "md:flex-col"
      }`}
    >
      <div
        className={`relative overflow-hidden ${
          large ? "h-72 lg:h-auto lg:min-h-[27rem] lg:flex-1" : wide ? `min-h-44 w-[46%] shrink-0 md:min-h-72 ${p.cover ? "md:w-[62%]" : "md:w-[56%]"}` : "min-h-44 w-[46%] shrink-0 md:h-60 md:w-full"
        }`}
      >
        <Image
          src={`/images/products/${p.image}.png`}
          alt={`Drawing of a ${p.name}`}
          fill
          sizes={large ? "(min-width: 1024px) 660px, 100vw" : "(min-width: 768px) 400px, 100vw"}
          className={p.cover ? "object-cover" : p.bottom ? "object-contain object-bottom" : `object-contain ${large ? "lg:px-10 lg:pt-8" : "p-2"}`}
        />
      </div>
      <div
        className={`flex flex-col items-start justify-between gap-5 p-4 md:p-5 lg:p-7 ${
          large ? "lg:flex-row lg:items-end" : "min-w-0 flex-1"
        } ${p.cover ? "bg-[#ebe9eb]" : ""}`}
      >
        <h3
          className={`font-bold leading-[1.15] tracking-[-0.015em] [font-stretch:112%] ${
            large ? "max-w-md text-2xl lg:text-4xl" : wide ? "text-lg md:text-2xl" : "text-lg md:text-xl"
          }`}
        >
          {p.name}
        </h3>
        <QuoteLink
          product={p.name}
          label={`Get a quote: ${p.name}`}
          className={`flex min-h-12 shrink-0 items-center px-5 font-bold transition-colors ${
            large ? "bg-yellow hover:bg-ink hover:text-white" : "bg-ink text-white hover:bg-yellow hover:text-ink"
          }`}
        >
          Get a quote
        </QuoteLink>
      </div>
    </li>
  );
}
