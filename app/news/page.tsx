import type { Metadata } from "next";
import Image from "next/image";
import { Footer } from "@/components/sections/Footer";
import { Header } from "@/components/sections/Header";
import { MobileBar } from "@/components/ui/MobileBar";
import { company, t } from "@/lib/content";

const n = t.news;

export const revalidate = 86400;
export const metadata: Metadata = {
  title: `${n.title} | ${company.name}`,
  description: n.description,
  alternates: { canonical: "/news" },
};

export default function NewsPage() {
  return (
    <>
      <Header />
      <main id="main" className="on-light mx-auto max-w-[1440px] px-5 py-16 lg:px-12 lg:py-28">
        <h1 className="display text-[2.6rem] sm:text-6xl lg:text-8xl">{n.title}</h1>
        <article className="mt-12 grid gap-8 border-t border-steel pt-10 lg:mt-20 lg:grid-cols-2 lg:gap-16">
          <Image src="/images/news/met-hts-2026.png" alt={n.posterAlt} width={445} height={285} className="w-full max-w-[600px] mix-blend-multiply" />
          <div>
            <h2 className="display text-[1.8rem] lg:text-5xl">{n.featured.title}</h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed lg:text-xl">{n.featured.text}</p>
            <dl className="mt-7 max-w-xl">
              {n.featured.facts.map((f) => (
                <div key={f.label} className="grid grid-cols-[6rem_1fr] border-t border-steel py-3">
                  <dt className="text-muted">{f.label}</dt>
                  <dd className="font-bold">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </article>
        <div className="mt-16 grid gap-10 lg:grid-cols-2 lg:gap-16">
          {n.articles.map((a) => (
            <article key={a.title} className="border-t border-steel pt-6">
              <h2 className="text-2xl font-bold leading-tight lg:text-3xl">{a.title}</h2>
              <p className="mt-3 max-w-xl text-lg leading-relaxed">{a.text}</p>
            </article>
          ))}
        </div>
      </main>
      <Footer />
      <MobileBar />
    </>
  );
}
