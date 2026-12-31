"use client";

export const QUOTE_EVENT = "quote:select";

export type QuoteRequest = {
  product: string;
  /** Extra lines from the configurator, such as part shape, load and size. */
  details?: { label: string; value: string }[];
};

/** Scrolls to the quote form and fills in what the visitor already chose. */
export function QuoteLink({
  request,
  className,
  children,
  label,
}: {
  request: QuoteRequest;
  className?: string;
  children: React.ReactNode;
  label?: string;
}) {
  return (
    <a
      href="#quote"
      aria-label={label}
      className={className}
      onClick={() => window.dispatchEvent(new CustomEvent<QuoteRequest>(QUOTE_EVENT, { detail: request }))}
    >
      {children}
    </a>
  );
}
