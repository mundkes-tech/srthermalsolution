import { FurnaceViewer } from "@/components/furnace/FurnaceViewer";
import { t } from "@/lib/content";

export function Hero() {
  const h = t.hero;
  return (
    <section id="top" className="v3-hero">
      <div className="v3-say">
        {/* The first two words take two lines on wide screens and share one on phones. */}
        <h1><span className="v3-pair">{h.first[0]} <span>{h.first[1]}</span></span> <span>{h.second[0]}</span> <span>{h.second[1]}</span></h1>
        <p>{h.text}</p>
      </div>
      <FurnaceViewer className="contents" stage="v3-stage" buttons="v3-act" note="v3-note">
        <a href="/#quote" className="v3-quote" data-yellow-cta>{t.ui.quote}</a>
      </FurnaceViewer>
      <ul className="v3-facts">{h.facts.map((f) => <li key={f}>{f}</li>)}</ul>
    </section>
  );
}
