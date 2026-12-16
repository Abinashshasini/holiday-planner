import type { ReactNode } from "react";
import PageFade from "@/components/motion/PageFade";

/** Re-mounts on every navigation, so each new page fades in (see PageFade). */
export default function Template({ children }: { children: ReactNode }) {
  return <PageFade>{children}</PageFade>;
}
