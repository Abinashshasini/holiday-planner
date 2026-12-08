import type { Metadata } from "next";
import { Toaster } from "@/components/admin/ui/sonner";

export const metadata: Metadata = {
  title: "CRM",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="crm bg-canvas min-h-svh antialiased">
      {children}
      <Toaster position="top-center" />
    </div>
  );
}
