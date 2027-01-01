import Image from "next/image";
import { QuoteLink } from "@/components/ui/QuoteLink";
import { t } from "@/lib/content";
import workshop from "@/public/images/hero/workshop-full.jpg";

/** Deep blue, with the real workshop photo running out to the edge of the page. */
export function Contract() {
  const c = t.contract;
  return (
    <section id="contract-nitriding" className="v3-contract">
      <h2 className="v3-big">{c.title}</h2>
      <Image src={workshop} alt={c.alt} quality={90} sizes="(min-width: 1024px) min(62vw, 1280px), 100vw" />
      <div>
        <p>{c.text}</p>
        <p className="v3-job">{c.note}</p>
        <QuoteLink request={{ product: c.product }} className="v3-outline">{c.action}</QuoteLink>
      </div>
    </section>
  );
}
