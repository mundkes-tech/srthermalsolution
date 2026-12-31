import Image from "next/image";
import { QuoteLink } from "@/components/ui/QuoteLink";
import { company, nav, products } from "@/lib/content";

export function Footer() {
  const link = "inline-block py-1.5 text-white/85 underline-offset-4 hover:text-white hover:underline";
  return (
    <footer id="contact" className="bg-ink text-white">
      <div className="mx-auto max-w-[1440px] px-5 pb-28 pt-16 lg:px-12 lg:pb-12 lg:pt-24">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1.2fr_.7fr] lg:gap-16">
          <div>
            <div className="mb-8 inline-block bg-white px-4 py-3">
              <Image src="/images/logo-sr-thermal.png" alt={company.name} width={228} height={102} className="w-44" />
            </div>
            <h2 className="sr-only">Contact</h2>
            <address className="space-y-6 text-lg not-italic leading-relaxed">
              <p>
                {company.address.map((l) => <span key={l} className="block">{l}</span>)}
                <a href={company.map} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center font-semibold underline decoration-yellow decoration-2 underline-offset-[6px]">
                  Open in Google Maps
                </a>
              </p>
              <ul>
                {company.people.map((p) => (
                  <li key={p.href}>
                    {p.name}:{" "}
                    <a href={p.href} className="inline-block whitespace-nowrap py-1.5 font-bold hover:underline">{p.phone}</a>
                  </li>
                ))}
              </ul>
              <ul>
                {company.emails.map((e) => (
                  <li key={e}><a href={`mailto:${e}`} className="inline-block py-1.5 font-bold hover:underline">{e}</a></li>
                ))}
              </ul>
            </address>
            {company.social.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-6">
                {company.social.map((s) => (
                  <li key={s.href}><a href={s.href} target="_blank" rel="noopener noreferrer" className={link}>{s.label}</a></li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h3 className="mb-3 text-xl font-bold">Manufacturer, supplier and exporter of</h3>
            <ul>
              {[...products.map((p) => p.name), "Motorized roller table"].map((p) => (
                <li key={p}><QuoteLink product={p} className={link}>{p}</QuoteLink></li>
              ))}
            </ul>
          </div>

          <nav aria-label="Footer">
            <h3 className="mb-3 text-xl font-bold">On this page</h3>
            <ul>
              {[{ label: "Divisions", href: "#divisions" }, ...nav.slice(0, 1), { label: "Millivolt", href: "#millivolt" }, ...nav.slice(1, -1), { label: "Get a quote", href: "#quote" }].map((n) => (
                <li key={n.href}><a href={n.href} className={link}>{n.label}</a></li>
              ))}
              <li><a href={company.brochure} target="_blank" rel="noopener noreferrer" className={link}>Brochure (PDF)</a></li>
            </ul>
          </nav>
        </div>
        <p className="mt-14 border-t border-white/25 pt-6 text-white/75">
          © {new Date().getFullYear()} {company.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
