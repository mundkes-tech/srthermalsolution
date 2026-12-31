import { Clients } from "@/components/sections/Clients";
import { Divisions } from "@/components/sections/Divisions";
import { Footer } from "@/components/sections/Footer";
import { Header } from "@/components/sections/Header";
import { Hero } from "@/components/sections/Hero";
import { JobWork } from "@/components/sections/JobWork";
import { Millivolt } from "@/components/sections/Millivolt";
import { News } from "@/components/sections/News";
import { Products } from "@/components/sections/Products";
import { Quote } from "@/components/sections/Quote";
import { SpareParts } from "@/components/sections/SpareParts";
import { MobileBar } from "@/components/ui/MobileBar";
import { company, seo } from "@/lib/content";

// Rebuilt daily so the year in the footer stays correct.
export const revalidate = 86400;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: company.name,
  description: seo.description,
  url: "https://srthermalsolution.com",
  image: "https://srthermalsolution.com/images/hero/front.jpg",
  telephone: company.people.map((p) => p.phone),
  email: company.emails[0],
  address: {
    "@type": "PostalAddress",
    streetAddress: "Gat No. 1544, Sonawane Wasti Road, Near Vikas Anath Ashram, Chikhali",
    addressLocality: "Pune",
    addressRegion: "Maharashtra",
    postalCode: "411062",
    addressCountry: "IN",
  },
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <a href="#main" className="sr-only z-[60] bg-soft px-5 py-3 font-bold text-graphite focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Hero />
        <Divisions />
        <Products />
        <Millivolt />
        <JobWork />
        <SpareParts />
        <Clients />
        <News />
        <Quote />
      </main>
      <Footer />
      <MobileBar />
    </>
  );
}
