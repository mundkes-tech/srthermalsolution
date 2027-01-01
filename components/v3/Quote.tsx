"use client";

import { useEffect, useRef, useState } from "react";
import { QUOTE_EVENT, type QuoteRequest } from "@/components/ui/QuoteLink";
import { Sizes, sizeLines, useSizes } from "./Sizes";
import { company, t } from "@/lib/content";
import type { Country } from "@/lib/countries";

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
  const [sizes, setSizes] = useSizes();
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
      // A plain product link keeps what the visitor has already typed here.
      if (r.sizes && sizeLines(r.sizes).some((l) => l.value)) setSizes(r.sizes);
    };
    window.addEventListener(QUOTE_EVENT, onSelect);
    return () => window.removeEventListener(QUOTE_EVENT, onSelect);
  }, [setSizes]);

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
      ...[...details, ...sizeLines(sizes)].map((d): [string, string] => [d.label, d.value]),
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

  const optional = <span>({q.optional})</span>;
  const wanted = <span>({q.needed})</span>;

  return (
    <section id="quote" className="v3-form">
      <div>
        <h2 className="v3-big">{q.title}</h2>
        <p>{q.text}</p>
      </div>
      <form ref={form} onSubmit={submit}>
        <label className="v3-wide">
          {q.product} {wanted}
          <select name="product" required value={product} onChange={(e) => setProduct(e.target.value)}>
            <option value="" disabled>{q.choose}</option>
            {products.map((p) => <option key={p}>{p}</option>)}
          </select>
        </label>
        {details.length > 0 && (
          <div className="v3-wide v3-chosen">
            <p>{details.map((d) => `${d.label}: ${d.value}`).join(". ")}.</p>
            <button type="button" onClick={() => setDetails([])} className="v3-link">{q.remove}</button>
          </div>
        )}
        <div className="v3-wide"><Sizes value={sizes} onChange={setSizes} /></div>
        <label>{q.name} {wanted}<input name="name" required autoComplete="name" /></label>
        <label>{q.company} {optional}<input name="company" autoComplete="organization" /></label>
        <label className="v3-wide">
          {q.country} {wanted}
          <select
            name="country" required value={country} autoComplete="country"
            onChange={(e) => {
              setCountry(e.target.value);
              setDial(countries.find((c) => c.id === e.target.value)?.dial ?? "");
            }}
          >
            <option value="" disabled>{q.choose}</option>
            {countries.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <fieldset className="v3-wide v3-send">
          <legend>{q.channel}</legend>
          <div>
            {(["email", "whatsapp"] as const).map((id) => (
              <label key={id}>
                <input type="radio" name="channel" value={id} checked={channel === id} onChange={() => { setChannel(id); setStatus(""); }} />
                {q.channels[id]}
              </label>
            ))}
          </div>
        </fieldset>
        <label>{q.email} {byEmail ? wanted : optional}<input name="email" type="email" required={byEmail} autoComplete="email" /></label>
        <div className="v3-tel">
          <label>
            {q.code}
            <select name="dial" value={dial} onChange={(e) => setDial(e.target.value)} autoComplete="tel-country-code">
              <option value="">+</option>
              {dials.map((d) => <option key={d}>{d}</option>)}
            </select>
          </label>
          <label>{q.phone} {byEmail ? optional : wanted}<input name="phone" type="tel" required={!byEmail} autoComplete="tel-national" /></label>
        </div>
        <label className="v3-wide">{q.message} {optional}<textarea name="message" rows={4} /></label>
        <div className="v3-wide v3-go">
          <button type="submit" data-yellow-cta className="v3-quote">{byEmail ? q.submit.email : q.submit.whatsapp}</button>
          <button type="button" onClick={copy} className="v3-outline">{q.copy}</button>
        </div>
        <div className="v3-wide">
          <p role="status">{status && q[status]}</p>
          {status && (
            <>
              <p>
                {q.sendTo}: <a className="v3-link" href={`mailto:${company.quoteEmail}`}>{company.quoteEmail}</a>, WhatsApp{" "}
                <a className="v3-link" href={company.whatsapp}>{company.phone.label}</a>
              </p>
              <label>{q.yourMessage}<textarea readOnly rows={Math.min(16, message.split("\n").length + 1)} value={message} /></label>
            </>
          )}
        </div>
      </form>
    </section>
  );
}
