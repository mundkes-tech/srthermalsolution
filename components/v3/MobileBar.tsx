"use client";

import { useYellowInView } from "@/components/ui/useYellowInView";
import { company, t } from "@/lib/content";

export function MobileBar() {
  const quiet = useYellowInView(true);
  return (
    <nav aria-label="Quick contact" className="v3-bar">
      <a href={company.phone.href}>{t.ui.call}</a>
      <a href={company.whatsapp}>WhatsApp</a>
      <a href="/#quote" data-loud={!quiet}>{t.ui.quote}</a>
    </nav>
  );
}
