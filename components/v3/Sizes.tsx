"use client";

import { useState } from "react";
import { t } from "@/lib/content";

const c = t.configurator;
const LB = 2.20462, INCH = 25.4;
const convert = (v: string, factor: number) => (Number(v) ? String(Math.round(Number(v) * factor * 10) / 10) : v);
const names = [c.length, c.width, c.height];

export type SizeValues = { metric: boolean; load: string; size: string[] };
export const noSizes: SizeValues = { metric: true, load: "", size: ["", "", ""] };

/** Load and largest part size, as the lines that go into the message. */
export const sizeLines = ({ metric, load, size }: SizeValues) => [
  { label: c.load, value: load && `${load} ${metric ? "kg" : "lb"}` },
  { label: c.size, value: size.map((v, i) => v && `${names[i]} ${v} ${metric ? "mm" : "inch"}`).filter(Boolean).join(", ") },
];

export const useSizes = () => useState<SizeValues>(noSizes);

/** Used under the suggestion and in the quote form, so both look and work the same. */
export function Sizes({ value, onChange }: { value: SizeValues; onChange: (v: SizeValues) => void }) {
  const { metric, load, size } = value;
  const units = (to: boolean) => {
    if (to === metric) return;
    onChange({ metric: to, load: convert(load, to ? 1 / LB : LB), size: size.map((v) => convert(v, to ? INCH : 1 / INCH)) });
  };
  const number = (label: string, v: string, set: (v: string) => void) => (
    <input type="number" min="0" step="any" inputMode="decimal" aria-label={label} placeholder={label} value={v} onChange={(e) => set(e.target.value)} />
  );
  return (
    <div className="v3-sizes">
      <fieldset>
        <legend>{c.load} <span>({c.optional})</span></legend>
        <div>{number(metric ? "kg" : "lb", load, (v) => onChange({ ...value, load: v }))}</div>
      </fieldset>
      <fieldset>
        <legend>{c.size}, {metric ? "mm" : "inch"} <span>({c.optional})</span></legend>
        <div>{names.map((n, i) => <span key={n}>{number(n, size[i], (v) => onChange({ ...value, size: size.map((x, j) => (j === i ? v : x)) }))}</span>)}</div>
      </fieldset>
      <div role="group" aria-label={c.units} className="v3-units">
        <button type="button" aria-pressed={metric} onClick={() => units(true)}>{c.metric}</button>
        <button type="button" aria-pressed={!metric} onClick={() => units(false)}>{c.imperial}</button>
      </div>
    </div>
  );
}
