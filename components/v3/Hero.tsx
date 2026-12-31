import { FurnaceViewer } from "@/components/furnace/FurnaceViewer";
import { t } from "@/lib/content";

export function Hero() {
  return (
    <section id="top" className="v3-hero">
      <h1 className="contents">
        <span className="v3-first">{t.hero.first.map((w) => <span key={w}>{w} </span>)}</span>
        <span className="v3-second">{t.hero.second.join(" ")}</span>
      </h1>
      <FurnaceViewer className="contents" stage="v3-stage" controls="v3-controls" />
      <div className="v3-act">
        <a href="/#quote" className="v3-quote" data-yellow-cta>{t.ui.quote}</a>
      </div>
    </section>
  );
}
