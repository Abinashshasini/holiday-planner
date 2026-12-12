import { cookies } from "next/headers";
import { DashboardShell } from "@/components/dashboard/shell";
import { requireAdmin } from "@/lib/auth";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const defaultOpen = (await cookies()).get("sidebar_state")?.value !== "false";
  return (
    <DashboardShell email={admin.email} defaultOpen={defaultOpen}>
      {children}
    </DashboardShell>
  );
}
