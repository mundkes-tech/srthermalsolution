import Image from "next/image";
import { company, t } from "@/lib/content";

export function Footer() {
  const f = t.footer;
  const link = "inline-flex min-h-11 items-center underline-offset-4 hover:underline";
  return (
    <footer id="contact" className="bg-graphite text-soft">
      <div className="mx-auto max-w-[1440px] px-5 pb-28 pt-20 lg:px-12 lg:pb-12 lg:pt-32">
        <h2 className="sr-only">{f.contact}</h2>
        <address className="grid gap-12 not-italic lg:grid-cols-[1.4fr_1fr_.7fr] lg:gap-16">
          <div>
            <ul className="space-y-1">
              {company.emails.map((e) => (
                <li key={e}>
                  <a href={`mailto:${e}`} className="text-[1.15rem] font-bold leading-snug hover:underline sm:text-2xl lg:text-[1.9rem]">{e}</a>
                </li>
              ))}
            </ul>
            <ul className="mt-6 text-lg">
              {company.people.map((p) => (
                <li key={p.href}>
                  {p.name}: <a href={p.href} className={`${link} whitespace-nowrap font-bold tabular-nums`}>{p.phone}</a>
                </li>
              ))}
            </ul>
          </div>
          <div className="text-lg leading-relaxed">
            {company.address.map((l) => <span key={l} className="block">{l}</span>)}
            <a href={company.map} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center font-semibold underline decoration-yellow decoration-2 underline-offset-[6px]">
              {f.map}
            </a>
          </div>
          <nav aria-label={f.explore} className="text-lg">
            <ul>
              {t.nav.slice(0, -1).map((n) => <li key={n.href}><a href={n.href} className={link}>{n.label}</a></li>)}
              <li><a href="/news" className={link}>{f.news}</a></li>
              <li><a href={company.brochure} target="_blank" rel="noopener noreferrer" className={link}>{f.brochure}</a></li>
              {company.social.map((s) => <li key={s.href}><a href={s.href} target="_blank" rel="noopener noreferrer" className={link}>{s.label}</a></li>)}
            </ul>
          </nav>
        </address>
        <div className="mt-20 flex flex-col gap-6 border-t border-muted pt-8 sm:flex-row sm:items-center sm:justify-between">
          <span className="self-start bg-soft px-4 py-2">
            <Image src="/images/logo-sr-thermal.png" alt={company.name} width={228} height={102} className="w-32 mix-blend-multiply" />
          </span>
          <p>© {new Date().getFullYear()} {company.name}. {f.rights}</p>
        </div>
      </div>
    </footer>
  );
}
