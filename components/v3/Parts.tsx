import Image from "next/image";
import { QuoteLink } from "@/components/ui/QuoteLink";
import { t } from "@/lib/content";
import hydrogen from "@/public/images/instruments/mv-hydrogen.webp";
import logo from "@/public/images/instruments/millivolt-logo.webp";
import probe from "@/public/images/instruments/mv-probe.webp";
import sensor from "@/public/images/instruments/mv-module.webp";
import cooler from "@/public/images/parts/cooler.webp";
import fan from "@/public/images/parts/fan.webp";
import gauges from "@/public/images/parts/gauges.webp";
import thyristor from "@/public/images/parts/thyristor.webp";
import valves from "@/public/images/parts/valves.webp";

/** Same order as the names in the content. */
const PICTURES = [valves, gauges, cooler, thyristor, fan];
const INSTRUMENTS = [hydrogen, sensor, probe];

/** Real parts at different sizes, like a workbench. Every name is a quote link for that part. */
export function Parts() {
  const p = t.parts, m = t.millivolt;
  const item = (name: string, product: string, picture: typeof valves) => (
    <li key={name}>
      <QuoteLink request={{ product }} label={`${t.ui.quote}: ${name}`}>
        <Image src={picture} alt="" quality={90} sizes={`${picture.width}px`} style={{ maxWidth: picture.width }} />
        <span className="v3-link">{name}</span>
      </QuoteLink>
    </li>
  );
  return (
    <section id="spare-parts" className="v3-parts">
      <div className="v3-bench">
        <div>
          <h2 className="v3-big">{p.title}</h2>
          <p>{p.text}</p>
          <QuoteLink request={{ product: p.product }} className="v3-outline">{p.action}</QuoteLink>
        </div>
        <ul>{p.items.map((name, i) => item(name, `${p.one}: ${name}`, PICTURES[i]))}</ul>
      </div>
      <div className="v3-millivolt">
        <div>
          <Image src={logo} alt="Millivolt" quality={90} sizes="232px" />
          <h3>{m.title}</h3>
          <p>{m.text}</p>
          <QuoteLink request={{ product: m.product }} className="v3-outline">{m.action}</QuoteLink>
        </div>
        <ul>{m.items.map((name, i) => item(name, `Millivolt: ${name}`, INSTRUMENTS[i]))}</ul>
      </div>
    </section>
  );
}
