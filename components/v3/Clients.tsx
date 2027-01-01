import Image from "next/image";
import { clients, t } from "@/lib/content";

export function Clients() {
  return (
    <section id="clients" className="v3-clients">
      <h2>{t.proof.clients}</h2>
      <ul>
        {clients.map((c) => (
          <li key={c.image}><Image src={`/images/clients/${c.image}.png`} alt={c.name} width={c.image === "nrb" ? 179 : 200} height={128} /></li>
        ))}
      </ul>
    </section>
  );
}
