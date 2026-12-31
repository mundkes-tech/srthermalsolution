import { company, t } from "@/lib/content";

export function People() {
  const p = t.people;
  return (
    <section id="people" className="on-light bg-steel">
      <div className="mx-auto max-w-[1440px] px-5 py-20 lg:px-12 lg:py-36">
        <h2 className="display text-[2.35rem] sm:text-6xl lg:text-[clamp(4rem,7.4vw,7.2rem)]">{p.name}</h2>
        <div className="mt-8 flex flex-col items-start justify-between gap-8 lg:mt-14 lg:flex-row lg:items-end">
          <p className="max-w-3xl text-2xl font-semibold leading-snug lg:text-4xl">
            {p.role}. {p.text}
          </p>
          <a href={company.phone.href} className="btn btn-outline shrink-0" aria-label={p.action}>{company.phone.label}</a>
        </div>
      </div>
    </section>
  );
}
