"use client";

import { useYellowInView } from "@/components/ui/useYellowInView";
import { company, t } from "@/lib/content";

export function MobileBar() {
  const quiet = useYellowInView(true);
  const item = "flex min-h-14 items-center justify-center text-[0.95rem] font-semibold";
  return (
    <nav
      aria-label="Quick contact"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-[1fr_1.2fr_1.5fr] border-t border-steel bg-soft pb-[env(safe-area-inset-bottom)] text-graphite lg:hidden"
    >
      <a className={item} href={company.phone.href}>{t.ui.call}</a>
      <a className={`${item} border-l border-steel`} href={company.whatsapp}>WhatsApp</a>
      <a className={`${item} font-bold ${quiet ? "border-l border-steel" : "bg-yellow"}`} href="/#quote">{t.ui.quote}</a>
    </nav>
  );
}
