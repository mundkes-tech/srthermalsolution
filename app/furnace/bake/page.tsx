import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BakeLight } from "./BakeLight";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <BakeLight />;
}
