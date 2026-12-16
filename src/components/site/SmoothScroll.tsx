"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Weighted, smooth wheel scrolling on computers (Lenis, ~4 KB, loaded after the page is interactive).
 * Touch screens keep their own native scrolling, and "reduce motion" turns it off. It pauses while a
 * pop-up is open, so the page behind stays frozen, and it is skipped on the dashboard.
 */
export default function SmoothScroll() {
  const pathname = usePathname();
  const off = pathname.startsWith("/dashboard");

  useEffect(() => {
    if (off || matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(pointer: fine)").matches) return;
    let lenis: import("lenis").default | undefined;
    let observer: MutationObserver | undefined;
    let cancelled = false;

    void import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      lenis = new Lenis({
        autoRaf: true,
        lerp: 0.1,
        anchors: { offset: -16 },
        stopInertiaOnNavigate: true,
        // Let pop-ups and anything marked data-lenis-prevent scroll on their own.
        prevent: (node) => node.closest("dialog") !== null,
      });
      const sync = () => (document.querySelector("dialog[open]") ? lenis?.stop() : lenis?.start());
      observer = new MutationObserver(sync);
      observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
    });

    return () => {
      cancelled = true;
      observer?.disconnect();
      lenis?.destroy();
    };
  }, [off]);

  return null;
}
