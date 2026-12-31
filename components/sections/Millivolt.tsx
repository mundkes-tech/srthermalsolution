import Image from "next/image";
import { QuoteLink } from "@/components/ui/QuoteLink";
import { millivolt } from "@/lib/content";

export function Millivolt() {
  return (
    <section id="millivolt" className="on-light border-t border-ink/15 bg-white">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-20 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16 lg:px-12 lg:py-28">
        <div>
          <Image src="/images/partners/millivolt.png" alt="Millivolt, millivolt.de" width={114} height={79} className="mb-8 w-32" />
          <h2 className="display text-[1.95rem] sm:text-4xl lg:text-[3.4rem]">{millivolt.title}</h2>
          <p className="mt-6 max-w-lg text-lg leading-relaxed">{millivolt.text}</p>
          <QuoteLink
            product={millivolt.product}
            className="mt-8 inline-flex min-h-14 items-center bg-ink px-7 text-lg font-bold text-white transition-colors hover:bg-yellow hover:text-ink"
          >
            Ask about Millivolt instruments
          </QuoteLink>
        </div>
        <div className="flex min-h-72 items-start justify-between gap-4 bg-[#e9ecf1] pl-4 lg:min-h-[30rem] lg:pl-8">
          <Image
            src="/images/partners/azbil-controller.png"
            alt="Azbil digital flow controller with a two-line display"
            width={163}
            height={383}
            className="order-2 w-[34%] max-w-[215px] mix-blend-multiply"
          />
          <Image
            src="/images/partners/millivolt-analyser.png"
            alt="Millivolt instrument with a green display, mounted on a clamp"
            width={290}
            height={242}
            className="w-[58%] max-w-[380px] mix-blend-multiply [mask-image:linear-gradient(#000_78%,transparent)]"
          />
        </div>
      </div>
    </section>
  );
}
