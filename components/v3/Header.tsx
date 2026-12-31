"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useYellowInView } from "@/components/ui/useYellowInView";
import { company, t } from "@/lib/content";

export function Header() {
  const [open, setOpen] = useState(false);
  const quiet = useYellowInView(true);
  const toggle = useRef<HTMLButtonElement>(null);
  const bar = useRef<HTMLElement>(null);

  // The menu closes with Escape, or when the visitor taps or tabs away from it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    const away = (e: Event) => { if (!bar.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", away);
    document.addEventListener("focusin", away);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("focusin", away);
    };
  }, [open]);

  return (
    <header ref={bar} className="v3-header">
      <a href="/#top" aria-label={`${company.name}, back to top`} className="v3-logo">
        <Image src="/images/logo-sr-thermal.png" alt={company.name} width={228} height={102} preload />
      </a>
      <nav aria-label="Main" className="v3-nav">
        {t.nav.map((n) => <a key={n.href} href={n.href}>{n.label}</a>)}
      </nav>
      {/* One place for two things: the phone number, or the quote button when no other yellow button is on screen. */}
      <div className="v3-swap">
        <a href={company.phone.href} className={`v3-phone ${quiet ? "" : "invisible"}`}>{company.phone.label}</a>
        <a href="/#quote" className={`v3-quote ${quiet ? "invisible" : ""}`}>{t.ui.quote}</a>
      </div>
      <button ref={toggle} type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)} className="v3-menu-button">
        {open ? t.ui.close : t.ui.menu}
      </button>
      <nav id="menu" aria-label="Menu" hidden={!open} className="v3-menu">
        {t.nav.map((n) => <a key={n.href} href={n.href} onClick={() => setOpen(false)}>{n.label}</a>)}
        <a href={company.phone.href} className="v3-menu-phone">{company.phone.label}</a>
      </nav>
    </header>
  );
}
