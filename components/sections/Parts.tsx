import Image from "next/image";
import { QuoteLink } from "@/components/ui/QuoteLink";
import { t } from "@/lib/content";

export function Parts() {
  const p = t.parts;
  const m = t.millivolt;
  return (
    <>
      <section id="spare-parts" className="on-light bg-soft">
        <div className="mx-auto max-w-[1440px] px-5 py-20 lg:px-12 lg:py-32">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
            <h2 className="display text-[2.35rem] sm:text-5xl lg:text-[clamp(3.6rem,5.6vw,5.4rem)]">{p.title}</h2>
            <div className="lg:text-right">
              <p className="mb-5 text-lg lg:text-xl">{p.text}</p>
              <QuoteLink request={{ product: p.product }} className="btn btn-outline">{p.action}</QuoteLink>
            </div>
          </div>
          <ul className="mt-14 grid grid-cols-2 items-end gap-x-6 gap-y-10 lg:mt-24 lg:flex lg:justify-between lg:gap-12">
            {p.items.map((i) => (
              <li key={i.image} className={i.w > 400 ? "order-first col-span-2 lg:order-none" : ""}>
                <Image src={`/images/parts/${i.image}.png`} alt="" width={i.w} height={i.h} className="mx-auto h-auto max-w-full mix-blend-multiply" />
                <h3 className="mt-6 border-t border-steel pt-4 text-lg font-bold lg:text-xl">{i.name}</h3>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="millivolt" className="on-light border-t border-steel bg-soft">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-20 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-20 lg:px-12 lg:pb-32 lg:pt-0">
          <div className="lg:pt-32">
            <Image src="/images/partners/millivolt.png" alt="Millivolt" width={114} height={79} className="mix-blend-multiply" />
            <h2 className="display mt-8 text-[2rem] sm:text-5xl lg:text-[clamp(2.8rem,4.1vw,4rem)]">{m.title}</h2>
            <QuoteLink request={{ product: m.product }} className="btn btn-outline mt-9">{m.action}</QuoteLink>
          </div>
          {/* Both photos are cut off at the top, so they hang from the section line until originals arrive. */}
          <div className="order-first -mt-20 flex items-start justify-between gap-6 self-start lg:order-none lg:mt-0">
            <Image src="/images/partners/millivolt-analyser.png" alt={m.alt1} width={290} height={242} className="w-[58%] max-w-[290px] mix-blend-multiply" />
            <Image src="/images/partners/azbil-controller.png" alt={m.alt2} width={163} height={383} className="w-[33%] max-w-[163px] mix-blend-multiply" />
          </div>
        </div>
      </section>
    </>
  );
}
