import type { Metadata } from "next";
import { FurnaceViewer } from "@/components/furnace/FurnaceViewer";
import { Hold } from "@/components/furnace/Hold";
import { MachineProvider } from "@/components/furnace/Machine";
import "@/components/v3/page.css";

// Review page for the 3D model on its own. It is removed once the new homepage is approved.
export const metadata: Metadata = { title: "3D furnace review", robots: { index: false, follow: false } };

export default async function FurnaceReview({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams;
  const n = (k: string) => (q[k] === undefined ? undefined : Number(q[k]) || 0);
  const start = q.hold === undefined ? undefined : { snap: true, sway: false, yaw: n("yaw") ?? -0.56, door: n("door") ?? 0 };
  return (
    <main className="on-light flex h-svh flex-col">
      <h1 className="sr-only">3D furnace review</h1>
      <MachineProvider start={start}>
        {start && <Hold />}
        <FurnaceViewer className="flex min-h-0 flex-1 flex-col" stage="relative min-h-0 flex-1" />
      </MachineProvider>
    </main>
  );
}
