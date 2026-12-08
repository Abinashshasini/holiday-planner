"use client";

import type { ReactNode } from "react";
import { EmptyState } from "./page-header";
import { useCrm } from "./store";

/** UI-only check for the prototype. The real check is requireRole("admin") on the server. */
export function AdminOnly({ children }: { children: ReactNode }) {
  const { me } = useCrm();
  if (me.role !== "admin") {
    return <EmptyState title="Admins only">Switch to the Owner account from the user menu to see this page.</EmptyState>;
  }
  return <>{children}</>;
}
