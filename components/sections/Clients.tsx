import Image from "next/image";
import { clients } from "@/lib/content";

export function Clients() {
  return (
    <section id="clients" className="on-light border-t border-steel bg-soft py-20 lg:py-28">
      <div className="mx-auto max-w-[1440px] px-5 lg:px-12">
        <div className="flex flex-col items-start gap-8 pb-10 sm:flex-row sm:items-end sm:justify-between lg:pb-14">
          <h2 className="display text-[2.35rem] sm:text-5xl lg:text-7xl">Our clients</h2>
          <Image src="/images/partners/iso-9001-2015.png" alt="ISO 9001:2015 certified" width={150} height={56} className="w-[150px] mix-blend-multiply" />
        </div>
        <ul className="grid grid-cols-2 gap-px bg-steel p-px md:grid-cols-3 lg:grid-cols-4">
          {clients.map((c) => (
            <li key={c.image} className="grid h-36 place-items-center bg-soft p-5 lg:h-44">
              <Image
                src={`/images/clients/${c.image}.png`}
                alt={c.name}
                width={200}
                height={128}
                className="h-auto max-h-[104px] w-auto max-w-full object-contain mix-blend-multiply lg:max-h-[118px]"
              />
            </li>
          ))}
          <li className="bg-soft">
            <a href="#quote" className="flex h-full min-h-36 items-end p-5 text-lg font-bold leading-tight text-blue hover:underline lg:p-6 lg:text-2xl">
              Work with us. Get a quote
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
