import type { Metadata } from "next";
import { Hero, palettes, type Palette } from "@/components/v3/Hero";

// Review pages for the three palettes. Removed once one is chosen.
export const metadata: Metadata = { title: "Hero review", robots: { index: false, follow: false } };
export const dynamicParams = false;
export const generateStaticParams = () => palettes.map((palette) => ({ palette }));

export default async function Page({ params }: { params: Promise<{ palette: string }> }) {
  return <main><Hero palette={(await params).palette as Palette} /></main>;
}
