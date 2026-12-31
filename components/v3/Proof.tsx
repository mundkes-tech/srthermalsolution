import Image from "next/image";
import { clients, t } from "@/lib/content";

export function Proof() {
  const p = t.proof;
  return (
    <section id="proof" aria-label={p.label} className="v3-proof">
      <dl>
        <div>
          <dt>{p.sinceLine}</dt>
          <dd className="v3-year">2017</dd>
        </div>
        <div>
          <dt>{p.isoText}</dt>
          <dd className="v3-iso">{p.iso}</dd>
        </div>
      </dl>
      <div>
        <h2>{p.clients}</h2>
        <ul>
          {clients.map((c) => (
            <li key={c.image}><Image src={`/images/clients/${c.image}.png`} alt={c.name} width={c.image === "nrb" ? 179 : 200} height={128} /></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
