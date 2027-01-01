import Image from "next/image";
import { company, t } from "@/lib/content";
import portrait from "@/public/images/people/rambhau-tarase.jpg";

export function People() {
  const p = t.people;
  return (
    <section id="people" className="v3-people">
      <h2>{p.name}</h2>
      <Image src={portrait} alt={p.alt} quality={90} sizes="(min-width: 1024px) min(46vw, 719px), 100vw" />
      <div>
        <p>{p.role}</p>
        <p className="v3-years">{p.text}</p>
        <a href={company.phone.href} aria-label={p.action} className="v3-outline">{company.phone.label}</a>
      </div>
    </section>
  );
}
