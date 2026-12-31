import { company } from "@/lib/content";

export function MobileBar() {
  const item = "flex min-h-14 items-center justify-center text-[0.95rem] font-semibold";
  return (
    <nav
      aria-label="Quick contact"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-[1fr_1.2fr_1.5fr] bg-white pb-[env(safe-area-inset-bottom)] text-ink lg:hidden"
    >
      <a className={item} href={company.phone.href}>Call</a>
      <a className={`${item} border-l border-ink/15`} href={company.whatsapp}>WhatsApp</a>
      <a className={`${item} bg-yellow font-bold`} href="#quote">Get a quote</a>
    </nav>
  );
}
