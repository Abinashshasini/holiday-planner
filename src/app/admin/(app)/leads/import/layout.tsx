import { requireRole } from "@/lib/auth";

// Admin-only section: checked on the server before anything renders.
export default async function AdminOnlyLayout({ children }: { children: React.ReactNode }) {
  await requireRole("admin");
  return children;
}
