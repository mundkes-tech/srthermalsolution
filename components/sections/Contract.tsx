import Image from "next/image";
import { QuoteLink } from "@/components/ui/QuoteLink";
import { t } from "@/lib/content";

export function Contract() {
  const c = t.contract;
  return (
    <section id="contract-nitriding" className="bg-blue text-soft">
      <div className="lg:grid lg:min-h-[min(calc(100svh-4.5rem),860px)] lg:grid-cols-2">
        <div className="relative aspect-[1100/801] lg:order-2 lg:aspect-auto">
          <Image src="/images/hero/front.jpg" alt={c.alt} fill quality={90} sizes="(min-width: 1024px) 1100px, 100vw" className="object-cover object-[45%_50%]" />
        </div>
        <div className="flex flex-col justify-between gap-14 px-5 py-14 lg:py-16 lg:pl-[max(3rem,calc((100vw-1440px)/2+3rem))] lg:pr-16">
          <h2 className="display text-[2.35rem] sm:text-5xl lg:text-[clamp(3rem,4.7vw,4.8rem)]">{c.title}</h2>
          <div className="max-w-lg">
            <p className="text-xl leading-snug lg:text-2xl">{c.text}</p>
            <p className="mt-4 text-lg">{c.note}</p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <QuoteLink request={{ product: c.product }} className="btn btn-outline-dark min-h-14">{c.action}</QuoteLink>
              <span className="bg-soft p-3">
                <Image src="/images/partners/nitride-technology.png" alt="Nitride Technology" width={259} height={168} className="w-28 mix-blend-multiply" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
