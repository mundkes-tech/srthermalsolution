import { t } from "@/lib/content";

export function Process() {
  const p = t.process;
  return (
    <section id="process" className="on-light border-t border-steel bg-soft">
      <div className="mx-auto max-w-[1440px] px-5 py-20 lg:px-12 lg:py-32">
        <h2 className="display text-[2.35rem] sm:text-5xl lg:text-[clamp(3.6rem,5.6vw,5.4rem)]">{p.title}</h2>
        <ol className="mt-12 lg:mt-20">
          {p.steps.map((s, i) => (
            <li key={s.title} className="grid grid-cols-[2.5rem_1fr] items-baseline gap-x-3 border-t border-steel py-5 lg:grid-cols-[6rem_1fr_1.1fr] lg:gap-x-8 lg:py-6">
              <span aria-hidden className="text-lg tabular-nums text-muted lg:text-2xl">{i + 1}</span>
              <h3 className="display text-[1.6rem] lg:text-[2.6rem]">{s.title}</h3>
              <p className="col-start-2 mt-1 text-lg lg:col-start-3 lg:mt-0 lg:text-xl">{s.text}</p>
            </li>
          ))}
        </ol>
        <p className="border-t border-steel pt-5 text-muted">{p.note}</p>
      </div>
    </section>
  );
}
