import { cookies } from "next/headers";
import { CrmShell } from "@/components/admin/crm-shell";
import { CrmStoreProvider } from "@/components/admin/store";

export default async function CrmLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value !== "false";
  return (
    <CrmStoreProvider>
      <CrmShell defaultOpen={defaultOpen}>{children}</CrmShell>
    </CrmStoreProvider>
  );
}
