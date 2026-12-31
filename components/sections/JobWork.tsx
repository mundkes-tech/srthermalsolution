import Image from "next/image";
import { QuoteLink } from "@/components/ui/QuoteLink";
import { jobWork } from "@/lib/content";

export function JobWork() {
  return (
    <section id="job-work" className="bg-blue text-white">
      <div className="lg:grid lg:min-h-[46rem] lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="relative aspect-[1237/959] lg:aspect-auto">
          <Image
            src="/images/hero/workshop.jpg"
            alt="Gas nitriding furnace with yellow ring and blue frame next to a gas analyser cabinet in the workshop"
            fill
            quality={90}
            sizes="(min-width: 1024px) 62vw, 100vw"
            className="object-cover object-[30%_50%]"
          />
        </div>
        <div className="flex flex-col justify-between gap-12 px-5 pb-16 pt-10 lg:px-12 lg:py-16">
          <div className="self-start bg-white p-5">
            <Image src="/images/partners/nitride-technology.png" alt="Nitride Technology" width={259} height={168} className="w-44 lg:w-52" />
          </div>
          <div>
            <h2 className="display text-[2.05rem] sm:text-5xl lg:text-[clamp(2.2rem,3.1vw,3.4rem)]">{jobWork.title}</h2>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/90">{jobWork.text}</p>
            <QuoteLink
              product={jobWork.product}
              className="mt-8 inline-flex min-h-14 items-center bg-yellow px-7 text-lg font-bold text-ink transition-colors hover:bg-white"
            >
              Get a job work quote
            </QuoteLink>
          </div>
        </div>
      </div>
    </section>
  );
}
