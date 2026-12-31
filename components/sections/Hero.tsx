import { FurnaceDoor } from "@/components/ui/FurnaceDoor";
import { t } from "@/lib/content";

export function Hero() {
  const line = (l: string) => <span key={l} className="block">{l}</span>;
  return (
    <section id="top" className="hero scroll-mt-20 bg-graphite-lift text-soft">
      <h1 className="display contents">
        <span className="hero-first">{t.hero.first.map(line)}</span>{" "}
        <span className="hero-second">{t.hero.second.map(line)}</span>
      </h1>
      <FurnaceDoor />
      <a href="/#quote" data-yellow-cta className="hero-cta btn btn-yellow min-h-14 text-lg">
        {t.ui.quote}
      </a>
    </section>
  );
}
