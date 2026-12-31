import Image from "next/image";
import { FurnaceViewer } from "@/components/furnace/FurnaceViewer";
import { company, t } from "@/lib/content";
import "./hero.css";

export const palettes = ["dark", "light", "bold"] as const;
export type Palette = (typeof palettes)[number];

export function Hero({ palette }: { palette: Palette }) {
  return (
    <div data-palette={palette} className="v3">
      <header className="v3-header">
        <a href="/#top" aria-label={`${company.name}, back to top`} className="v3-logo">
          <Image src="/images/logo-sr-thermal.png" alt={company.name} width={228} height={102} preload />
        </a>
        <nav aria-label="Main">
          {t.nav.map((n) => <a key={n.href} href={n.href}>{n.label}</a>)}
        </nav>
        <a href={company.phone.href} className="v3-phone">{company.phone.label}</a>
      </header>
      <section id="top" className="v3-hero">
        <h1 className="contents">
          <span className="v3-first">{t.hero.first.map((w) => <span key={w}>{w} </span>)}</span>
          <span className="v3-second">{t.hero.second.join(" ")}</span>
        </h1>
        <FurnaceViewer className="contents" stage="v3-stage" controls="v3-controls" />
        <div className="v3-act">
          <a href="/#quote" className="v3-quote">{t.ui.quote}</a>
          <p>{t.proof.iso} {t.proof.isoText.toLowerCase()}. {t.proof.sinceText} since 2017.</p>
        </div>
      </section>
    </div>
  );
}
