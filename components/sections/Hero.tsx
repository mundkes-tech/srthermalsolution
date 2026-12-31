import { FurnaceDoor } from "@/components/ui/FurnaceDoor";
import { company, hero } from "@/lib/content";

export function Hero() {
  return (
    <section
      id="top"
      className="relative scroll-mt-20 overflow-hidden bg-night text-white [--hero-h:clamp(600px,calc(100svh-4.5rem),880px)] lg:h-(--hero-h)"
    >
      <FurnaceDoor />
      <div className="pointer-events-none relative mx-auto flex h-full max-w-[1440px] flex-col justify-center px-5 pb-24 pt-5 lg:px-12 lg:py-12">
        <div className="pointer-events-auto lg:max-w-[23rem] xl:max-w-[33rem]">
          <h1 className="display text-[2.05rem] sm:text-5xl lg:text-[2.75rem] xl:text-[clamp(3.4rem,4.3vw,4rem)]">
            {hero.title}
          </h1>
          <p className="mt-4 max-w-[29rem] text-base leading-relaxed text-white/85 lg:mt-6 lg:text-lg">
            {hero.text}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-2 lg:mt-9">
            <a
              href="#quote"
              className="hidden min-h-14 items-center bg-yellow px-8 text-lg font-bold text-ink transition-colors hover:bg-white lg:flex"
            >
              Get a quote
            </a>
            <a
              href={company.brochure}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 items-center font-semibold underline decoration-yellow decoration-2 underline-offset-[6px] hover:decoration-4"
            >
              Download brochure (PDF)
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
