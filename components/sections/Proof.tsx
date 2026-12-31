import Image from "next/image";
import { clients, t } from "@/lib/content";

export function Proof() {
  const p = t.proof;
  return (
    <section id="proof" aria-label={p.label} className="on-light bg-soft">
      <div className="mx-auto max-w-[1440px] px-5 py-20 lg:px-12 lg:py-32">
        <dl className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          {[
            [p.iso, p.isoText],
            [p.since, p.sinceText],
          ].map(([big, small]) => (
            <div key={big} className="flex flex-col-reverse justify-end">
              <dt className="mt-3 text-lg text-muted lg:text-xl">{small}</dt>
              <dd className="display whitespace-nowrap text-[2.15rem] sm:text-6xl lg:text-[clamp(2.7rem,4.5vw,4.4rem)]">{big}</dd>
            </div>
          ))}
        </dl>
        <h2 className="mt-20 text-lg text-muted lg:mt-32 lg:text-xl">{p.clients}</h2>
        <ul className="mt-6 grid grid-cols-3 items-center gap-x-6 gap-y-6 border-t border-steel pt-8 sm:grid-cols-4 lg:flex lg:justify-between lg:gap-5">
          {clients.map((c) => (
            <li key={c.image} className="flex justify-center lg:flex-1">
              <Image src={`/images/clients/${c.image}.png`} alt={c.name} width={200} height={128} className="h-auto w-full max-w-[110px] mix-blend-multiply" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
