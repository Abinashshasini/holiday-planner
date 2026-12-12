import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s · Holiday Planner dashboard" },
  robots: { index: false, follow: false },
};

/** `.crm` turns on the dashboard theme (src/styles/crm-theme.css) for everything under /dashboard. */
export default function DashboardRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="crm bg-canvas min-h-svh antialiased">{children}</div>;
}
