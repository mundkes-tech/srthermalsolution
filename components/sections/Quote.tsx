"use client";

import { useEffect, useState } from "react";
import { QUOTE_EVENT } from "@/components/ui/QuoteLink";
import { company, quoteProcesses, quoteProducts } from "@/lib/content";

const field =
  "mt-2 block min-h-13 w-full border-2 border-ink bg-white px-4 py-3 text-base text-ink placeholder:text-ink/60";
const label = "block font-semibold";

export function Quote() {
  const [product, setProduct] = useState("");
  const [link, setLink] = useState("");

  useEffect(() => {
    const onSelect = (e: Event) => setProduct((e as CustomEvent<string>).detail);
    window.addEventListener(QUOTE_EVENT, onSelect);
    return () => window.removeEventListener(QUOTE_EVENT, onSelect);
  }, []);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    const load = get("load");
    const lines = [
      `Hello ${company.name}, I would like a quote.`,
      "",
      ...(
        [
          ["Name", get("name")],
          ["Company", get("company")],
          ["Phone", get("phone")],
          ["Product or service", get("product")],
          ["Load per batch", load && `${load} kg`],
          ["Process", get("process")],
          ["Message", get("message")],
        ] as const
      )
        .filter(([, v]) => v)
        .map(([k, v]) => `${k}: ${v}`),
    ];
    const url = `https://wa.me/${company.whatsappNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
    setLink(url);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <section id="quote" className="on-light bg-yellow">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-20 lg:grid-cols-[1fr_1.25fr] lg:gap-20 lg:px-12 lg:py-28">
        <div>
          <h2 className="display text-[2.35rem] sm:text-5xl lg:text-7xl">Get a quote</h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed">
            Fill in what you know. We put it into a WhatsApp message, and you check it before you send it.
          </p>
          <p className="mt-8 text-lg">
            Prefer to talk?{" "}
            <a href={company.phone.href} className="whitespace-nowrap font-bold underline decoration-2 underline-offset-4">
              {company.phone.label}
            </a>
          </p>
        </div>

        <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
          <label className={label}>
            Name
            <input name="name" required autoComplete="name" className={field} />
          </label>
          <label className={label}>
            Phone
            <input name="phone" type="tel" required autoComplete="tel" inputMode="tel" className={field} />
          </label>
          <label className={`${label} sm:col-span-2`}>
            Company (optional)
            <input name="company" autoComplete="organization" className={field} />
          </label>
          <label className={`${label} sm:col-span-2`}>
            Product or service
            <select name="product" required value={product} onChange={(e) => setProduct(e.target.value)} className={field}>
              <option value="" disabled>Choose one</option>
              {quoteProducts.map((p) => <option key={p}>{p}</option>)}
            </select>
          </label>
          <label className={label}>
            Load per batch in kg (optional)
            <input name="load" type="number" min="1" step="any" inputMode="decimal" className={field} />
          </label>
          <label className={label}>
            Process (optional)
            <select name="process" defaultValue="" className={field}>
              <option value="">Choose one</option>
              {quoteProcesses.map((p) => <option key={p}>{p}</option>)}
            </select>
          </label>
          <label className={`${label} sm:col-span-2`}>
            Message (optional)
            <textarea name="message" rows={4} className={field} />
          </label>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="min-h-14 w-full bg-ink px-8 text-lg font-bold text-white transition-colors hover:bg-blue sm:w-auto"
            >
              Continue on WhatsApp
            </button>
            <p role="status" className="mt-4">
              {link && (
                <>
                  Your message is ready. If WhatsApp did not open,{" "}
                  <a href={link} target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-4">
                    open it here
                  </a>
                  .
                </>
              )}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
