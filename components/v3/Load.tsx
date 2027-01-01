"use client";

import Image, { type StaticImageData } from "next/image";
import { useState } from "react";
import { QuoteLink } from "@/components/ui/QuoteLink";
import { Sizes, useSizes } from "./Sizes";
import { t } from "@/lib/content";
import { suggest } from "@/lib/suggest";
import horizontal from "@/public/images/furnaces/horizontal-with-retort.webp";
import pitCarburizing from "@/public/images/furnaces/pit-gas-carburizing.webp";
import pitNitriding from "@/public/images/furnaces/pit-gas-nitriding.webp";
import sealedQuench from "@/public/images/furnaces/sealed-quench.webp";
import tempering from "@/public/images/furnaces/tempering-preheating.webp";

const c = t.configurator;
/** Drawings by the image names in lib/suggest.ts. */
const DRAWINGS: Record<string, StaticImageData> = {
  "horizontal-with-retort": horizontal, "pit-gas-nitriding": pitNitriding, "pit-carburizing-hardening": pitCarburizing,
  "sealed-quench": sealedQuench, "tempering-preheating": tempering,
};
/** One sentence to complete. Only process and part shape decide the suggestion; load and size go into the quote. */
export function Load() {
  const [process, setProcess] = useState(c.processes[0].id);
  const [part, setPart] = useState(c.parts[1].id);
  const [sizes, setSizes] = useSizes();

  const result = suggest(process, part);
  const drawing = DRAWINGS[result.image];
  const details = [
    { label: c.process, value: c.processes.find((p) => p.id === process)!.label },
    { label: c.part, value: c.parts.find((p) => p.id === part)!.label },
  ];

  const pick = (label: string, options: { id: string; label: string }[], value: string, set: (v: string) => void) => (
    <span className="v3-pick">
      <select aria-label={label} value={value} onChange={(e) => set(e.target.value)}>
        {options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
      </select>
      {/* The visible words: a select alone cannot be as wide as its choice in every browser. */}
      <span aria-hidden>{options.find((o) => o.id === value)!.label.toLowerCase()}</span>
    </span>
  );
  return (
    <section id="your-load" className="v3-load">
      <h2>{c.title}</h2>
      <p className="v3-sentence">
        <span>{c.need}</span> {pick(c.process, c.processes, process, setProcess)} <span>{c.for}</span> {pick(c.part, c.parts, part, setPart)}
      </p>
      <div className="v3-answer">
        <div className="v3-drawing"><Image key={result.image} src={drawing} alt="" quality={90} sizes={`${drawing.width}px`} style={{ maxWidth: drawing.width }} /></div>
        <div>
          <div aria-live="polite">
            <p>{c.result}</p>
            <h3>{result.name}</h3>
          </div>
          <p className="v3-first">{c.note}</p>
          <Sizes value={sizes} onChange={setSizes} />
          <p>{c.passed}</p>
          <QuoteLink request={{ product: result.name, details, sizes }} className="v3-outline">{c.action}</QuoteLink>
        </div>
      </div>
    </section>
  );
}
