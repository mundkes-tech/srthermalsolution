import { t } from "@/lib/content";

/** Seven steps that go down like stairs, from Pune to the visitor's plant. */
export function Process() {
  const p = t.process;
  return (
    <section id="process" className="v3-process">
      <h2 className="v3-big">{p.title}</h2>
      <ol>
        {p.steps.map((s, i) => (
          <li key={s.title} style={{ "--i": i } as React.CSSProperties}>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
      <p className="v3-draft">{p.note}</p>
    </section>
  );
}
