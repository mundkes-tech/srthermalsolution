import type { Metadata } from "next";
import { FurnaceViewer } from "@/components/furnace/FurnaceViewer";
import "@/components/v3/hero.css";

// Review page for the 3D model on its own. It is removed once the new homepage is approved.
export const metadata: Metadata = { title: "3D furnace review", robots: { index: false, follow: false } };

export default async function FurnaceReview({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams;
  const n = (k: string) => (q[k] === undefined ? undefined : Number(q[k]) || 0);
  const start = { yaw: n("yaw"), pitch: n("pitch"), door: n("door"), load: n("load"), hold: q.hold !== undefined };
  return (
    <main className="on-light flex h-svh flex-col">
      <h1 className="sr-only">3D furnace review</h1>
      <FurnaceViewer start={start} className="flex min-h-0 flex-1 flex-col" />
    </main>
  );
}
