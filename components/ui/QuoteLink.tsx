"use client";

export const QUOTE_EVENT = "quote:select";

/** Scrolls to the quote form and pre-selects the given product. */
export function QuoteLink({
  product,
  className,
  children,
  label,
}: {
  product: string;
  className?: string;
  children: React.ReactNode;
  label?: string;
}) {
  return (
    <a
      href="#quote"
      aria-label={label}
      className={className}
      onClick={() => window.dispatchEvent(new CustomEvent(QUOTE_EVENT, { detail: product }))}
    >
      {children}
    </a>
  );
}
