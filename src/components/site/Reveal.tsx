"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Scroll reveal for any element with `data-reveal` (optional `--reveal-delay` for a stagger): it fades
 * and rises into place as it scrolls into view. No animation library: CSS does the motion (site.css),
 * this ~1 KB script only flips a class when the element enters the screen.
 * - Content is visible without JavaScript, and anything already on screen at load is never hidden
 *   (so nothing flickers and the page's main content paints at once).
 * - Respects "reduce motion" (site.css).
 */
export default function Reveal() {
  const pathname = usePathname();

  useEffect(() => {
    const skip = "[data-reveal], dialog, .crm, [data-no-reveal], .hp-photo-top";
    // Cards in a grid (packages, cars, destinations, reviews…) rise in one after another.
    for (const grid of document.querySelectorAll<HTMLElement>("main .grid")) {
      if (grid.closest(skip)) continue;
      [...grid.children].forEach((child, i) => {
        if (!(child instanceof HTMLElement) || child.hasAttribute("data-reveal") || child.querySelector("[data-reveal]")) return;
        child.dataset.reveal = "";
        child.style.setProperty("--reveal-delay", `${(i % 3) * 90}ms`);
      });
    }
    // Section headings on every page get a masked "rise" reveal, unless they already animate.
    for (const h of document.querySelectorAll<HTMLElement>("main h2, main h3")) {
      if (h.hasAttribute("data-reveal") || h.hasAttribute("aria-label") || h.closest("[data-reveal], dialog, .crm, [data-no-reveal]")) continue;
      h.dataset.reveal = "heading";
    }
    // Photos settle into their frame (a short wipe and zoom), unless an animation already drives them.
    for (const img of document.querySelectorAll<HTMLImageElement>("main img")) {
      if (img.hasAttribute("data-reveal") || img.closest(`${skip}, [style*="transform"], [style*="clip-path"]`)) continue;
      if (img.getBoundingClientRect().width < 120) continue;
      img.dataset.reveal = "img";
    }
    const els = [...document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)")];
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach((el) => el.classList.add("is-in"));
      return;
    }
    // Already on screen: show as is, no animation.
    for (const el of els) if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("is-in");
    document.documentElement.dataset.revealReady = "";

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    els.forEach((el) => el.classList.contains("is-in") || io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  return null;
}
