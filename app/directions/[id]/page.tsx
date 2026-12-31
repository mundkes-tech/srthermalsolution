/* Temporary: three hero directions for review. Delete this folder once one is chosen. */
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { FurnaceDoor } from "@/components/ui/FurnaceDoor";

export const metadata: Metadata = { title: "Hero directions", robots: { index: false, follow: false } };
export const dynamicParams = false;
export const generateStaticParams = () => [{ id: "a" }, { id: "b" }, { id: "c" }];

const stage = "absolute aspect-[1100/801] [container-type:inline-size]";

export default async function Direction({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!["a", "b", "c"].includes(id)) notFound();
  return (
    <div className="flex h-svh min-h-[640px] flex-col bg-graphite text-soft">
      <header className="on-light relative z-20 flex h-16 shrink-0 items-center justify-between bg-soft px-5 text-graphite lg:h-[4.5rem] lg:px-12">
        <Image src="/images/logo-sr-thermal.png" alt="S.R. Thermal Solution" width={228} height={102} className="h-[3.25rem] w-auto mix-blend-multiply lg:h-[3.75rem]" />
        <nav aria-label="Main" className="hidden gap-9 font-medium lg:flex">
          <span>Furnaces</span><span>Inside the machine</span><span>How we work</span><span>Contract nitriding</span><span>Contact</span>
        </nav>
        <span className="font-semibold">EN<span className="lg:hidden"> &nbsp; Menu</span></span>
      </header>
      {id === "a" ? <FullWidth /> : id === "b" ? <Split /> : <Ring />}
    </div>
  );
}

const Cta = ({ className = "" }) => (
  <a href="/#quote" data-yellow-cta className={`btn btn-yellow min-h-14 px-8 text-lg ${className}`}>Get a quote</a>
);

/** A: the workshop fills the screen edge to edge, one line of type on a graphite base. */
function FullWidth() {
  return (
    <main className="flex min-h-0 flex-1 flex-col">
      <FurnaceDoor
        frameClassName="relative min-h-0 flex-1 overflow-hidden"
        stageClassName={`${stage} left-[-40%] top-[-4%] w-[195%] sm:left-0 sm:w-full sm:top-[calc(-13.6vw)]`}
        buttonClassName="absolute bottom-0 right-0"
      />
      <div className="flex flex-col gap-6 px-5 pb-8 pt-7 lg:flex-row lg:items-center lg:justify-between lg:px-12 lg:py-10">
        <h1 className="display text-[2.1rem] sm:text-5xl lg:text-[clamp(2.6rem,4.1vw,4.4rem)]">
          Nitriding furnaces built <br className="hidden lg:block" />in India for the world.
        </h1>
        <Cta className="self-start lg:self-auto" />
      </div>
    </main>
  );
}

/** B: a hard split. Type on graphite, furnace on the other half, nothing overlaps. */
function Split() {
  return (
    <main className="flex min-h-0 flex-1 flex-col-reverse lg:grid lg:grid-cols-[42fr_58fr]">
      <div className="flex flex-col justify-between gap-6 px-5 pb-8 pt-7 lg:px-12 lg:py-14">
        <h1 className="display text-[2.1rem] sm:text-5xl lg:text-[clamp(2.7rem,4.35vw,5rem)]">
          Nitriding furnaces built in India for the world.
        </h1>
        <Cta className="self-start" />
      </div>
      <FurnaceDoor
        frameClassName="relative min-h-0 flex-1 overflow-hidden"
        stageClassName={`${stage} left-[-40%] top-[-4%] w-[195%] lg:left-1/2 lg:top-0 lg:h-full lg:w-auto lg:-translate-x-[46%]`}
        buttonClassName="absolute bottom-0 right-0"
      />
    </main>
  );
}

/** C: only the furnace front, lifted out of the workshop, with the headline around it. */
function Ring() {
  return (
    <main className="relative min-h-0 flex-1 overflow-hidden">
      <FurnaceDoor
        cutout
        frameClassName="absolute inset-0"
        stageClassName={`${stage} left-1/2 top-1/2 w-[215vw] -translate-x-[42%] -translate-y-[60%] lg:h-[132%] lg:w-auto lg:-translate-x-[44%] lg:-translate-y-[49.4%]`}
        buttonClassName="absolute bottom-0 left-0 max-lg:hidden"
      />
      <div className="pointer-events-none relative flex h-full flex-col px-5 py-7 lg:justify-between lg:px-12 lg:py-12">
        <h1 className="display contents text-[2.1rem] sm:text-5xl lg:text-[clamp(2.6rem,3.8vw,4.6rem)]">
          <span className="block text-[2.1rem] sm:text-5xl lg:text-[clamp(2.6rem,3.8vw,4.6rem)]">Nitriding<br />furnaces</span>{" "}
          <span className="mt-auto flex flex-col items-start gap-5 text-[2.1rem] sm:text-5xl lg:items-end lg:gap-8 lg:text-right lg:text-[clamp(2.6rem,3.8vw,4.6rem)]">
            <span>built in India<br />for the world.</span>
          </span>
        </h1>
        <div className="pointer-events-auto mt-5 lg:absolute lg:right-12 lg:top-12 lg:mt-0"><Cta /></div>
      </div>
    </main>
  );
}
