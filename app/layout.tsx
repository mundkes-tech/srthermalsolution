import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { t } from "@/lib/content";
import { designConcept } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const { seo } = t;

export const metadata: Metadata = {
  metadataBase: new URL("https://srthermalsolution.com"),
  title: seo.title,
  description: seo.description,
  alternates: { canonical: "/" },
  robots: designConcept ? { index: false, follow: false } : undefined,
  openGraph: {
    title: seo.title,
    description: seo.description,
    url: "/",
    locale: "en_IN",
    type: "website",
    images: [{ url: "/images/hero/front.jpg", width: 1100, height: 801 }],
  },
};

export const viewport: Viewport = { themeColor: "#0a2628" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={archivo.variable}>
      <body className="antialiased" style={{ "--strip": designConcept ? "1.75rem" : "0rem" } as React.CSSProperties}>
        {designConcept && <p className="flex h-7 items-center justify-center bg-[#0a2628] text-[.8rem] font-medium text-soft">{t.ui.concept}</p>}
        {children}
      </body>
    </html>
  );
}
