"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { company, t } from "@/lib/content";

/** The menu entry whose section is in the upper part of the screen. */
function useActive() {
  const [active, setActive] = useState("");
  useEffect(() => {
    const parts = t.nav.map((n) => document.getElementById(n.href.slice(2))).filter((e): e is HTMLElement => !!e);
    const on = new Set<string>();
    const o = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) on.add(e.target.id); else on.delete(e.target.id); });
      setActive(parts.find((p) => on.has(p.id))?.id ?? "");
    }, { rootMargin: "-30% 0px -65% 0px" });
    parts.forEach((p) => o.observe(p));
    return () => o.disconnect();
  }, []);
  return active;
}

export function Header() {
  const [open, setOpen] = useState(false);
  const active = useActive();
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

  const phone = (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
      <path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z" />
    </svg>
  );
  const link = (n: (typeof t.nav)[number]) => (
    <a key={n.href} href={n.href} aria-current={n.href === `/#${active}` ? "location" : undefined} onClick={() => setOpen(false)}>{n.label}</a>
  );

  return (
    <header ref={bar} className="v3-header">
      <a href="/#top" aria-label={`${company.name}, back to top`} className="v3-logo">
        <Image src="/images/logo-sr-thermal-large.png" alt={company.name} width={631} height={267} sizes="120px" quality={90} preload />
      </a>
      <nav aria-label="Main" className="v3-nav">{t.nav.map(link)}</nav>
      <div className="v3-reach">
        <a href={company.phone.href} aria-label={`${t.ui.call} ${company.phone.label}`} className="v3-phone">{phone}<span>{company.phone.label}</span></a>
        <a href="/#quote" className="v3-quote">{t.ui.quote}</a>
        <button ref={toggle} type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)} className="v3-menu-button">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
            <path d={open ? "M5 5l14 14M19 5L5 19" : "M3 6h18M3 12h18M3 18h18"} />
          </svg>
          <span className="sr-only">{open ? t.ui.close : t.ui.menu}</span>
        </button>
      </div>
      <nav id="menu" aria-label="Menu" hidden={!open} className="v3-menu">{t.nav.map(link)}</nav>
    </header>
  );
}
