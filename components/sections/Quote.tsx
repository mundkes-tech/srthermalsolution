"use client";

import { useEffect, useRef, useState } from "react";
import { Choice } from "@/components/ui/Choice";
import { QUOTE_EVENT, type QuoteRequest } from "@/components/ui/QuoteLink";
import { company, t } from "@/lib/content";
import type { Country } from "@/lib/countries";

const field = "mt-2 block min-h-13 w-full border-2 border-muted bg-soft px-4 py-3 text-base text-graphite";
const label = "block font-semibold";

const products = [
  ...t.furnaces.flagships.map((f) => f.product),
  t.configurator.horizontal,
  ...t.furnaces.more.map((f) => f.name),
  t.contract.product,
  t.parts.product,
  ...t.parts.items.map((p) => `${t.parts.one}: ${p}`),
  t.millivolt.product,
  ...t.millivolt.items.map((m) => `Millivolt: ${m}`),
  ...t.quote.others,
];

export function Quote({ countries }: { countries: Country[] }) {
  const q = t.quote;
  const form = useRef<HTMLFormElement>(null);
  const [product, setProduct] = useState("");
  const [details, setDetails] = useState<NonNullable<QuoteRequest["details"]>>([]);
  const [country, setCountry] = useState("");
  const [dial, setDial] = useState("");
  const [channel, setChannel] = useState("email");
  const [status, setStatus] = useState<"" | "ready" | "copied" | "copyFailed">("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const onSelect = (e: Event) => {
      const r = (e as CustomEvent<QuoteRequest>).detail;
      setProduct(r.product);
      setDetails(r.details ?? []);
    };
    window.addEventListener(QUOTE_EVENT, onSelect);
    return () => window.removeEventListener(QUOTE_EVENT, onSelect);
  }, []);

  const byEmail = channel === "email";
  const dials = [...new Set(countries.map((c) => c.dial))].sort((a, b) => Number(a) - Number(b));

  const buildMessage = () => {
    const data = new FormData(form.current!);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    const rows: [string, string][] = [
      [q.name, get("name")],
      [q.company, get("company")],
      [q.country, countries.find((c) => c.id === country)?.name ?? ""],
      [q.phone, get("phone") && `${dial} ${get("phone")}`.trim()],
      [q.email, get("email")],
      [q.product, product],
      ...details.map((d): [string, string] => [d.label, d.value]),
      [q.message, get("message")],
    ];
    return [q.greeting, "", ...rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`)].join("\n");
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = buildMessage();
    setMessage(text);
    setStatus("ready");
    if (byEmail) {
      const subject = `${q.subject}: ${product}`;
      window.location.href = `mailto:${company.quoteEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text.replace(/\n/g, "\r\n"))}`;
    } else {
      window.open(`https://wa.me/${company.whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    }
  };

  const copy = async () => {
    if (!form.current?.reportValidity()) return;
    const text = buildMessage();
    setMessage(text);
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("copyFailed");
    }
  };

  const optional = <span className="font-normal text-muted">({q.optional})</span>;

  return (
    <section id="quote" className="on-light bg-soft">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-20 lg:grid-cols-[1fr_1.2fr] lg:gap-20 lg:px-12 lg:py-32">
        <div>
          <h2 className="display text-[2.35rem] sm:text-5xl lg:text-[clamp(3rem,4.7vw,4.6rem)]">{q.title}</h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed lg:text-xl">{q.text}</p>
        </div>

        <form ref={form} onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
          <label className={label}>
            {q.name}
            <input name="name" required autoComplete="name" className={field} />
          </label>
          <label className={label}>
            {q.company} {optional}
            <input name="company" autoComplete="organization" className={field} />
          </label>
          <label className={`${label} sm:col-span-2`}>
            {q.country}
            <select
              name="country" required value={country} autoComplete="country" className={field}
              onChange={(e) => {
                setCountry(e.target.value);
                setDial(countries.find((c) => c.id === e.target.value)?.dial ?? "");
              }}
            >
              <option value="" disabled>{q.choose}</option>
              {countries.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className={label}>
            {q.email} {!byEmail && optional}
            <input name="email" type="email" required={byEmail} autoComplete="email" className={field} />
          </label>
          <div className="grid grid-cols-[6.5rem_1fr] items-end gap-2">
            <label className={label}>
              <span className="sr-only">{q.code}</span>
              <span aria-hidden className="whitespace-nowrap">{q.phone} {byEmail && optional}</span>
              <select name="dial" value={dial} onChange={(e) => setDial(e.target.value)} autoComplete="tel-country-code" className={`${field} !px-2`}>
                <option value="">+</option>
                {dials.map((d) => <option key={d}>{d}</option>)}
              </select>
            </label>
            <label className={label}>
              <span className="sr-only">{q.phone} </span>
              <span aria-hidden>&nbsp;</span>
              <input name="phone" type="tel" required={!byEmail} autoComplete="tel-national" className={field} />
            </label>
          </div>
          <label className={`${label} sm:col-span-2`}>
            {q.product}
            <select name="product" required value={product} onChange={(e) => setProduct(e.target.value)} className={field}>
              <option value="" disabled>{q.choose}</option>
              {products.map((p) => <option key={p}>{p}</option>)}
            </select>
          </label>
          {details.length > 0 && (
            <div className="border-y border-steel py-4 sm:col-span-2">
              <div className="flex items-baseline justify-between">
                <h3 className="font-semibold">{q.yourLoad}</h3>
                <button type="button" onClick={() => setDetails([])} className="link min-h-11 px-1">{q.remove}</button>
              </div>
              <dl>
                {details.map((d) => (
                  <div key={d.label} className="grid grid-cols-[9rem_1fr] gap-3 py-1">
                    <dt className="text-muted">{d.label}</dt>
                    <dd>{d.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
          <label className={`${label} sm:col-span-2`}>
            {q.message} {optional}
            <textarea name="message" rows={4} className={field} />
          </label>
          <div className="sm:col-span-2">
            <Choice
              legend={q.channel} name="channel" value={channel}
              onChange={(c) => { setChannel(c); setStatus(""); }}
              options={[{ id: "email", label: q.channels.email }, { id: "whatsapp", label: q.channels.whatsapp }]}
            />
          </div>
          <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row">
            <button type="submit" data-yellow-cta className="btn btn-yellow min-h-14 text-lg">
              {byEmail ? q.submit.email : q.submit.whatsapp}
            </button>
            <button type="button" onClick={copy} className="btn btn-outline min-h-14 text-lg">{q.copy}</button>
          </div>
          <div className="sm:col-span-2">
            <p role="status">{status && q[status]}</p>
            {status && (
              <>
                <p className="mt-2">
                  {q.sendTo}: <a className="link" href={`mailto:${company.quoteEmail}`}>{company.quoteEmail}</a>, WhatsApp{" "}
                  <a className="link whitespace-nowrap" href={company.whatsapp}>{company.phone.label}</a>
                </p>
                <label className={`${label} mt-4`}>
                  {q.yourMessage}
                  <textarea readOnly rows={Math.min(14, message.split("\n").length + 1)} value={message} className={`${field} font-normal`} />
                </label>
              </>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
