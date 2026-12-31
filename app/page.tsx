import { Configurator } from "@/components/sections/Configurator";
import { Contract } from "@/components/sections/Contract";
import { Footer } from "@/components/sections/Footer";
import { Furnaces } from "@/components/sections/Furnaces";
import { Header } from "@/components/sections/Header";
import { Hero } from "@/components/sections/Hero";
import { Inside } from "@/components/sections/Inside";
import { Parts } from "@/components/sections/Parts";
import { People } from "@/components/sections/People";
import { Process } from "@/components/sections/Process";
import { Proof } from "@/components/sections/Proof";
import { Quote } from "@/components/sections/Quote";
import { MobileBar } from "@/components/ui/MobileBar";
import { company, defaultLanguage, t } from "@/lib/content";
import { getCountries } from "@/lib/countries";

// Rebuilt daily so the year in the footer stays correct.
export const revalidate = 86400;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: company.name,
  description: t.seo.description,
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
        {t.ui.skip}
      </a>
      <Header />
      <main id="main">
        <Hero />
        <Proof />
        <Furnaces />
        <Inside />
        <Configurator />
        <Process />
        <Contract />
        <Parts />
        <People />
        <Quote countries={getCountries(defaultLanguage)} />
      </main>
      <Footer />
      <MobileBar />
    </>
  );
}
