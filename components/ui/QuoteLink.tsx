"use client";

import type { SizeValues } from "@/components/v3/Sizes";

export const QUOTE_EVENT = "quote:select";

export type QuoteRequest = {
  product: string;
  /** From "Built for your load": process and part shape. */
  details?: { label: string; value: string }[];
  sizes?: SizeValues;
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
