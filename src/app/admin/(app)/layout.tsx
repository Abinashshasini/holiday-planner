import { cookies } from "next/headers";
import { CrmShell } from "@/components/admin/crm-shell";
import { CrmStoreProvider } from "@/components/admin/store";
import { requireUser } from "@/lib/auth";

export default async function CrmLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser(); // signed-in, active, password already changed
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value !== "false";
  return (
    <CrmStoreProvider user={{ id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role, inRotation: user.inRotation }}>
      <CrmShell defaultOpen={defaultOpen}>{children}</CrmShell>
    </CrmStoreProvider>
  );
}
