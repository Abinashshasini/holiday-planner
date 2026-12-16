"use client";

import { LazyMotion, m, useReducedMotion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";

const loadFeatures = () => import("./features").then((r) => r.default);

// The first page a visitor opens paints at once (no fade, so loading speed is untouched);
// moving between pages afterwards fades the new page up.
const seen = { first: true };

export default function PageFade({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const [later] = useState(() => !seen.first);
  useEffect(() => {
    seen.first = false;
  }, []);
  const animate = later && !reduce;
  return (
    <LazyMotion features={loadFeatures} strict>
      <m.div
        initial={animate ? { opacity: 0, y: 18 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.2, 0.7, 0.2, 1] }}
      >
        {children}
      </m.div>
    </LazyMotion>
  );
}
