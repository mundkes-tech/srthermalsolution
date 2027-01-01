"use client";

import Image, { type StaticImageData } from "next/image";
import { useState } from "react";
import { QuoteLink } from "@/components/ui/QuoteLink";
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
const LB = 2.20462, INCH = 25.4;
const convert = (v: string, factor: number) => (Number(v) ? String(Math.round(Number(v) * factor * 10) / 10) : v);

/** One sentence to complete. Only process and part shape decide the suggestion; load and size go into the quote. */
export function Load() {
  const [process, setProcess] = useState(c.processes[0].id);
  const [part, setPart] = useState(c.parts[1].id);
  const [metric, setMetric] = useState(true);
  const [load, setLoad] = useState("");
  const [size, setSize] = useState(["", "", ""]);

  const result = suggest(process, part);
  const drawing = DRAWINGS[result.image];
  const weight = metric ? "kg" : "lb", length = metric ? "mm" : "inch";
  const names = [c.length, c.width, c.height];

  const units = (to: boolean) => {
    if (to === metric) return;
    setLoad(convert(load, to ? 1 / LB : LB));
    setSize(size.map((v) => convert(v, to ? INCH : 1 / INCH)));
    setMetric(to);
  };
  const details = [
    { label: c.process, value: c.processes.find((p) => p.id === process)!.label },
    { label: c.part, value: c.parts.find((p) => p.id === part)!.label },
    { label: c.load, value: load && `${load} ${weight}` },
    { label: c.size, value: size.map((v, i) => v && `${names[i]} ${v} ${length}`).filter(Boolean).join(", ") },
  ].filter((d) => d.value);

  const pick = (label: string, options: { id: string; label: string }[], value: string, set: (v: string) => void) => (
    <span className="v3-pick">
      <select aria-label={label} value={value} onChange={(e) => set(e.target.value)}>
        {options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
      </select>
      {/* The visible words: a select alone cannot be as wide as its choice in every browser. */}
      <span aria-hidden>{options.find((o) => o.id === value)!.label.toLowerCase()}</span>
    </span>
  );
  const number = (label: string, value: string, set: (v: string) => void) => (
    <input type="number" min="0" step="any" inputMode="decimal" aria-label={label} placeholder={label} value={value} onChange={(e) => set(e.target.value)} />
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
          <div className="v3-sizes">
            <fieldset>
              <legend>{c.load} <span>({c.optional})</span></legend>
              <div>{number(weight, load, setLoad)}</div>
            </fieldset>
            <fieldset>
              <legend>{c.size}, {length} <span>({c.optional})</span></legend>
              <div>{names.map((n, i) => <span key={n}>{number(n, size[i], (v) => setSize(size.map((x, j) => (j === i ? v : x))))}</span>)}</div>
            </fieldset>
            <div role="group" aria-label={c.units} className="v3-units">
              <button type="button" aria-pressed={metric} onClick={() => units(true)}>{c.metric}</button>
              <button type="button" aria-pressed={!metric} onClick={() => units(false)}>{c.imperial}</button>
            </div>
          </div>
          <p>{c.passed}</p>
          <QuoteLink request={{ product: result.name, details }} className="v3-outline">{c.action}</QuoteLink>
        </div>
      </div>
    </section>
  );
}
