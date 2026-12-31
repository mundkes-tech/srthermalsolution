"use client";

import { useEffect, useState } from "react";

/** True while a page button marked data-yellow-cta is on screen, so the fixed button can step back to an outline. */
export function useYellowInView(initial: boolean) {
  const [inView, setInView] = useState(initial);
  useEffect(() => {
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      setInView(visible.size > 0);
    });
    const targets = document.querySelectorAll("[data-yellow-cta]");
    targets.forEach((el) => io.observe(el));
    if (!targets.length) setInView(false);
    return () => io.disconnect();
  }, []);
  return inView;
}
