import Image from "next/image";
import { QuoteLink } from "@/components/ui/QuoteLink";
import { t } from "@/lib/content";
import pit from "@/public/images/furnaces/pit-gas-nitriding.webp";
import withRetort from "@/public/images/furnaces/horizontal-with-retort.webp";
import withoutRetort from "@/public/images/furnaces/horizontal-without-retort.webp";

/** The client's own drawings, in the same order as the main furnaces in the content. */
const DRAWINGS = [withRetort, withoutRetort, pit];

/** The three main furnaces stand side by side on one floor. The other six follow as a plain list. */
export function Furnaces() {
  const f = t.furnaces;
  const quote = (product: string) => (
    <QuoteLink request={{ product }} label={`${t.ui.quote}: ${product}`} className="v3-link">{t.ui.quote}</QuoteLink>
  );
  return (
    <section id="furnaces" className="v3-build">
      <h2 className="v3-big">{f.title}</h2>
      <ul className="v3-lineup">
        {f.flagships.map((m, i) => (
          <li key={m.product}>
            <div><Image src={DRAWINGS[i]} alt={m.alt} quality={90} sizes={`${DRAWINGS[i].width}px`} style={{ maxWidth: DRAWINGS[i].width }} /></div>
            <h3>{m.name}</h3>
            <p>{m.text}</p>
            {quote(m.product)}
          </li>
        ))}
      </ul>
      <div className="v3-also">
        <h3>{f.moreTitle}</h3>
        <ul>{f.more.map((m) => <li key={m.name}><span>{m.name}</span>{quote(m.name)}</li>)}</ul>
      </div>
    </section>
  );
}
