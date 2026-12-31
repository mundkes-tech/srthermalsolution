import Image from "next/image";
import { QuoteLink } from "@/components/ui/QuoteLink";
import { news } from "@/lib/content";

export function News() {
  const { featured, articles } = news;
  return (
    <section id="news" className="on-light bg-[#e9ecf1] py-20 lg:py-28">
      <div className="mx-auto max-w-[1440px] px-5 lg:px-12">
        <h2 className="display pb-10 text-[2.35rem] sm:text-5xl lg:pb-14 lg:text-7xl">News</h2>

        <article className="grid bg-white lg:grid-cols-[1.1fr_1fr]">
          <div className="relative aspect-[445/285] self-center lg:m-8">
            <Image
              src="/images/news/met-hts-2026.png"
              alt="Invitation poster for MET & HTS 2026 with a white and blue gas nitriding furnace"
              fill
              sizes="(min-width: 1024px) 640px, 100vw"
              className="object-contain"
            />
          </div>
          <div className="flex flex-col justify-center p-5 pb-8 lg:p-12 lg:pl-6">
            <h3 className="display text-[1.75rem] lg:text-[2.6rem]">{featured.title}</h3>
            <p className="mt-5 text-lg leading-relaxed">{featured.text}</p>
            <dl className="mt-7 border-t-2 border-ink">
              {featured.facts.map((f) => (
                <div key={f.label} className="grid grid-cols-[6rem_1fr] border-b border-ink/20 py-3">
                  <dt>{f.label}</dt>
                  <dd className="font-bold">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </article>

        <div className="grid gap-x-16 pt-6 lg:grid-cols-2 lg:pt-10">
          {articles.map((a) => (
            <article key={a.title} className="flex flex-col items-start border-t-2 border-ink py-7">
              <h3 className="text-2xl font-bold leading-tight tracking-[-0.015em] [font-stretch:112%] lg:text-[1.75rem]">{a.title}</h3>
              <p className="mb-4 mt-3 max-w-xl text-lg leading-relaxed">{a.text}</p>
              <QuoteLink
                product={a.product}
                label={`Ask about: ${a.title}`}
                className="mt-auto flex min-h-11 items-center font-semibold underline decoration-blue decoration-2 underline-offset-[6px] hover:decoration-4"
              >
                Ask about this service
              </QuoteLink>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
