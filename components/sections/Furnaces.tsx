import Image from "next/image";
import { QuoteLink } from "@/components/ui/QuoteLink";
import { t } from "@/lib/content";

export function Furnaces() {
  const f = t.furnaces;
  return (
    <section id="furnaces" className="on-light bg-soft">
      <h2 className="sr-only">{f.title}</h2>

      {f.flagships.map((m, i) => (
        <article key={m.image} className="border-t border-steel">
          <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-12 px-5 py-16 lg:min-h-[min(calc(100svh-4.5rem),900px)] lg:px-12 lg:py-20">
            <h3 className="display max-w-[14ch] text-[2.6rem] sm:text-6xl lg:text-[clamp(4rem,7.6vw,7.4rem)]">{m.name}</h3>
            <div className={`flex flex-col gap-10 lg:items-end lg:justify-between lg:gap-16 ${i % 2 ? "lg:flex-row-reverse" : "lg:flex-row"}`}>
              {/* Shown near the real size of the drawing until larger originals arrive. */}
              <Image
                src={`/images/products/${m.image}.png`}
                alt={`Drawing: ${m.product}`}
                width={354}
                height={262}
                className="w-full max-w-[354px] self-center mix-blend-multiply lg:max-w-[400px] lg:self-end"
              />
              <div className="lg:w-[24rem]">
                <p className="text-xl leading-snug lg:text-2xl">{m.text}</p>
                <QuoteLink request={{ product: m.product }} label={`${t.ui.quote}: ${m.product}`} className="btn btn-outline mt-7">
                  {t.ui.quote}
                </QuoteLink>
              </div>
            </div>
          </div>
        </article>
      ))}

      <div className="border-t border-steel">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16 lg:px-12 lg:py-32">
          <h3 className="display text-[2.35rem] lg:text-6xl">{f.moreTitle}</h3>
          <ul className="border-t border-steel">
            {f.more.map((m) => (
              <li key={m.name} className="border-b border-steel">
                <QuoteLink request={{ product: m.name }} label={`${t.ui.quote}: ${m.name}`} className="group flex items-center gap-5 py-3 lg:gap-8">
                  <span className="relative h-16 w-20 shrink-0 lg:h-20 lg:w-28">
                    <Image src={`/images/products/${m.image}.png`} alt="" fill sizes="112px" className="object-contain mix-blend-multiply" />
                  </span>
                  <span className="flex-1 text-lg font-bold leading-tight group-hover:text-blue lg:text-2xl">{m.name}</span>
                  <span className="link hidden shrink-0 sm:block">{t.ui.quote}</span>
                </QuoteLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
