"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useYellowInView } from "@/components/ui/useYellowInView";
import { company, t } from "@/lib/content";

export function Header() {
  const [open, setOpen] = useState(false);
  const quiet = useYellowInView(true);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="on-light sticky top-0 z-50 border-b border-steel bg-soft">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between pl-5 pr-3 lg:h-[4.5rem] lg:px-12">
        <a href="/#top" aria-label={`${company.name}, back to top`} className="shrink-0">
          <Image
            src="/images/logo-sr-thermal.png"
            alt={company.name}
            width={228}
            height={102}
            priority
            className="h-[3.25rem] w-auto mix-blend-multiply lg:h-[3.75rem]"
          />
        </a>

        <nav aria-label="Main" className="hidden gap-8 lg:flex">
          {t.nav.map((n) => (
            <a
              key={n.href}
              href={n.href}
              className="border-b-2 border-transparent py-2 text-[0.95rem] font-medium transition-colors hover:border-blue hover:text-blue"
            >
              {n.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-6 self-stretch lg:flex">
          <a href={company.phone.href} className="hidden font-semibold tabular-nums hover:underline xl:block">
            {company.phone.label}
          </a>
          <a
            href="/#quote"
            className={`btn ${quiet ? "btn-outline" : "btn-yellow"}`}
          >
            {t.ui.quote}
          </a>
        </div>

        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
          className="min-h-11 px-3 font-semibold lg:hidden"
        >
          {open ? t.ui.close : t.ui.menu}
        </button>
      </div>

      <nav
        id="mobile-menu"
        aria-label="Mobile"
        hidden={!open}
        className="absolute inset-x-0 top-full border-t border-steel bg-soft px-5 pb-6 pt-2 lg:hidden"
      >
        {t.nav.map((n) => (
          <a
            key={n.href}
            href={n.href}
            onClick={() => setOpen(false)}
            className="display block border-b border-steel py-4 text-2xl"
          >
            {n.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
