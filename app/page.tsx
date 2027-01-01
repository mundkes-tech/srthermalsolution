import { MachineProvider } from "@/components/furnace/Machine";
import { Header } from "@/components/v3/Header";
import { Hero } from "@/components/v3/Hero";
import { Load } from "@/components/v3/Load";
import { MobileBar } from "@/components/v3/MobileBar";
import { Parts } from "@/components/v3/Parts";
import { Quote } from "@/components/sections/Quote";
import { Clients } from "@/components/v3/Clients";
import { Contract } from "@/components/v3/Contract";
import { Furnaces } from "@/components/v3/Furnaces";
import { People } from "@/components/v3/People";
import { Process } from "@/components/v3/Process";
import { Story } from "@/components/v3/Story";
import { company, defaultLanguage, t } from "@/lib/content";
import { getCountries } from "@/lib/countries";
import "@/components/v3/page.css";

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
    <div className="v3">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <a href="#main" className="sr-only z-[60] bg-soft px-5 py-3 font-bold text-graphite focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
        {t.ui.skip}
      </a>
      <Header />
      <main id="main">
        <MachineProvider>
          <Hero />
          <Clients />
          <Story />
        </MachineProvider>
        <Furnaces />
        <Load />
        <Contract />
        <Parts />
        <Process />
        <People />
        {/* The form from version 2 stands in until section 10 is built, so the quote links already work. */}
        <Quote countries={getCountries(defaultLanguage)} />
      </main>
      <MobileBar />
    </div>
  );
}
