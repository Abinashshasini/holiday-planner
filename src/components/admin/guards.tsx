"use client";

import type { ReactNode } from "react";
import { EmptyState } from "./page-header";
import { useCrm } from "./store";

/** Extra UI guard. The real check is requireRole("admin") in the page's server layout and in each action. */
export function AdminOnly({ children }: { children: ReactNode }) {
  const { me } = useCrm();
  if (me.role !== "admin") {
    return <EmptyState title="Admins only">Ask an admin if you need this page.</EmptyState>;
  }
  return <>{children}</>;
}
