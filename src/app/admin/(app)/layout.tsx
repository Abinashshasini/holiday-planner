import { asc, desc } from "drizzle-orm";
import { cookies } from "next/headers";
import { CrmShell } from "@/components/admin/crm-shell";
import { CrmStoreProvider } from "@/components/admin/store";
import { requireUser } from "@/lib/auth";
import { db, profiles } from "@/lib/db";

export default async function CrmLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser(); // signed-in, active, password already changed
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value !== "false";
  const team = await db
    .select({
      id: profiles.id,
      name: profiles.name,
      email: profiles.email,
      phone: profiles.phone,
      role: profiles.role,
      active: profiles.active,
      inRotation: profiles.inRotation,
      telegramChatId: profiles.telegramChatId,
    })
    .from(profiles)
    .orderBy(desc(profiles.active), asc(profiles.name));
  return (
    <CrmStoreProvider
      user={{ id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role, inRotation: user.inRotation }}
      team={team.map((r) => ({ ...r, phone: r.phone ?? "", telegramChatId: r.telegramChatId ?? undefined }))}
    >
      <CrmShell defaultOpen={defaultOpen}>{children}</CrmShell>
    </CrmStoreProvider>
  );
}
