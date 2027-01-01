import Image from "next/image";
import { company, t } from "@/lib/content";

export function Footer() {
  const f = t.footer;
  const out = { target: "_blank", rel: "noopener noreferrer" };
  return (
    <footer id="contact" className="v3-footer">
      <h2 className="v3-big">{f.contact}</h2>
      <address>
        <ul className="v3-mails">{company.emails.map((e) => <li key={e}><a href={`mailto:${e}`}>{e}</a></li>)}</ul>
        <ul className="v3-phones">
          {company.people.map((p) => <li key={p.href}>{p.name}<a href={p.href}>{p.phone}</a></li>)}
        </ul>
        <p>
          {company.address.map((l) => <span key={l}>{l}</span>)}
          <a href={company.map} {...out} className="v3-link">{f.map}</a>
        </p>
      </address>
      <nav aria-label={f.explore}>
        <ul>
          {t.nav.slice(0, -1).map((n) => <li key={n.href}><a href={n.href}>{n.label}</a></li>)}
          <li><a href="/news">{f.news}</a></li>
          <li><a href={company.brochure} {...out}>{f.brochure}</a></li>
        </ul>
        <ul>{company.social.map((s) => <li key={s.href}><a href={s.href} {...out}>{s.label}</a></li>)}</ul>
      </nav>
      <div className="v3-end">
        <Image src="/images/logo-sr-thermal-large.png" alt="" width={631} height={267} sizes="150px" quality={90} />
        <p>© {new Date().getFullYear()} {company.name}. {f.rights}</p>
      </div>
    </footer>
  );
}
