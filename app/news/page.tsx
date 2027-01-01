import type { Metadata } from "next";
import Image from "next/image";
import { Footer } from "@/components/v3/Footer";
import { Header } from "@/components/v3/Header";
import { MobileBar } from "@/components/v3/MobileBar";
import { company, t } from "@/lib/content";
import "@/components/v3/page.css";

const n = t.news;

export const revalidate = 86400;
export const metadata: Metadata = {
  title: `${n.title} | ${company.name}`,
  description: n.description,
  alternates: { canonical: "/news" },
};

export default function NewsPage() {
  return (
    <div className="v3">
      <a href="#main" className="sr-only z-[60] bg-soft px-5 py-3 font-bold text-graphite focus:not-sr-only focus:fixed focus:left-3 focus:top-3">{t.ui.skip}</a>
      <Header />
      <main id="main" className="v3-news">
        <h1 className="v3-big">{n.title}</h1>
        <article>
          <Image src="/images/news/met-hts-2026.png" alt={n.posterAlt} width={445} height={285} loading="eager" />
          <div>
            <h2>{n.featured.title}</h2>
            <p>{n.featured.text}</p>
            <dl>{n.featured.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl>
          </div>
        </article>
        {n.articles.map((a) => <article key={a.title}><h2>{a.title}</h2><p>{a.text}</p></article>)}
      </main>
      <Footer />
      <MobileBar />
    </div>
  );
}
