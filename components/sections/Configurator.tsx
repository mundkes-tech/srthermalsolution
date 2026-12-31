"use client";

import Image from "next/image";
import { useState } from "react";
import { Choice } from "@/components/ui/Choice";
import { QuoteLink } from "@/components/ui/QuoteLink";
import { t } from "@/lib/content";
import { suggest } from "@/lib/suggest";

type Units = "metric" | "imperial";
const LB = 2.20462;
const INCH = 25.4;
const convert = (v: string, factor: number) => (v && Number(v) ? String(Math.round(Number(v) * factor * 10) / 10) : v);

export function Configurator() {
  const c = t.configurator;
  const [part, setPart] = useState("");
  const [process, setProcess] = useState("");
  const [units, setUnits] = useState<Units>("metric");
  const [load, setLoad] = useState("");
  const [size, setSize] = useState(["", "", ""]);

  const metric = units === "metric";
  const weightUnit = metric ? "kg" : "lb";
  const lengthUnit = metric ? "mm" : "inch";
  const result = part && process ? suggest(process, part) : null;

  const switchUnits = (next: string) => {
    if (next === units) return;
    const toImperial = next === "imperial";
    setLoad(convert(load, toImperial ? LB : 1 / LB));
    setSize(size.map((v) => convert(v, toImperial ? 1 / INCH : INCH)));
    setUnits(next as Units);
  };

  const names = [c.length, c.width, c.height];
  const details = [
    { label: c.part, value: c.parts.find((p) => p.id === part)?.label ?? "" },
    { label: c.process, value: c.processes.find((p) => p.id === process)?.label ?? "" },
    { label: c.load, value: load && `${load} ${weightUnit}` },
    { label: c.size, value: size.map((v, i) => v && `${names[i]} ${v} ${lengthUnit}`).filter(Boolean).join(", ") },
  ].filter((d) => d.value);

  const input = "mt-2 block min-h-13 w-full border-2 border-muted bg-soft px-4 text-base";

  return (
    <section id="configurator" className="on-light bg-soft">
      <div className="mx-auto max-w-[1440px] px-5 py-20 lg:px-12 lg:py-32">
        <h2 className="display text-[2.35rem] sm:text-5xl lg:text-[clamp(3.6rem,5.6vw,5.4rem)]">{c.title}</h2>
        <p className="mt-5 max-w-xl text-lg leading-relaxed lg:text-xl">{c.text}</p>

        <div className="mt-12 grid gap-12 lg:mt-20 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
          <div className="space-y-10">
            <Choice legend={c.part} name="part" options={c.parts} value={part} onChange={setPart} />
            <Choice legend={c.process} name="shape-process" options={c.processes} value={process} onChange={setProcess} />
            <div>
              <Choice
                legend={c.units} name="units" value={units} onChange={switchUnits} hideLegend
                options={[{ id: "metric", label: c.metric }, { id: "imperial", label: c.imperial }]}
              />
              <label className="mt-6 block font-semibold sm:max-w-[16rem]">
                {c.load}, {weightUnit} <span className="font-normal text-muted">({c.optional})</span>
                <input type="number" min="0" step="any" inputMode="decimal" value={load} onChange={(e) => setLoad(e.target.value)} className={input} />
              </label>
              <fieldset className="mt-6">
                <legend className="font-semibold">
                  {c.size}, {lengthUnit} <span className="font-normal text-muted">({c.optional})</span>
                </legend>
                <div className="grid grid-cols-3 gap-3">
                  {names.map((n, i) => (
                    <label key={n} className="mt-2 text-muted">
                      {n}
                      <input
                        type="number" min="0" step="any" inputMode="decimal" value={size[i]}
                        onChange={(e) => setSize(size.map((v, j) => (j === i ? e.target.value : v)))}
                        className={`${input} text-graphite`}
                      />
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>
          </div>

          <div aria-live="polite" className="flex min-h-[26rem] flex-col justify-between bg-steel p-6 lg:p-10">
            {result ? (
              <>
                <div>
                  <p className="text-lg">{c.result}</p>
                  <p className="display mt-2 text-[1.8rem] lg:text-[2.6rem]">{result.name}</p>
                </div>
                <Image src={`/images/products/${result.image}.png`} alt="" width={354} height={262} className="my-6 w-full max-w-[330px] self-center mix-blend-multiply" />
                <div>
                  <p className="font-bold">{c.note}</p>
                  <p>{c.passed}</p>
                  <QuoteLink request={{ product: result.name, details }} className="btn btn-outline mt-6">{c.action}</QuoteLink>
                </div>
              </>
            ) : (
              <p className="display my-auto text-2xl lg:text-4xl">{c.waiting}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
