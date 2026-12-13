"use client";

import { usePathname } from "next/navigation";

/**
 * Wraps public pages in the site header, footer and mobile contact bar.
 * The header/footer are server components passed in from the root layout, so they ship no JavaScript;
 * this wrapper only decides where they show. The Sanity Studio and the CRM have their own layouts.
 */
export default function ConditionalShell({
  children,
  header,
  footer,
  actionBar,
  planTrip,
  extras,
}: {
  children: React.ReactNode;
  header: React.ReactNode;
  footer: React.ReactNode;
  actionBar: React.ReactNode;
  /** The "Plan my trip" section: above the footer on every page except the homepage, which places its own. */
  planTrip?: React.ReactNode;
  /** Analytics tags and the lead/click tracker: public pages only. */
  extras?: React.ReactNode;
}) {
  const pathname = usePathname();
  const bare = pathname.startsWith("/studio") || pathname.startsWith("/dashboard");
  if (bare) return <>{children}</>;

  return (
    <div className="site flex min-h-screen flex-col bg-cream font-sans text-ink" data-home={pathname === "/" ? "" : undefined}>
      {header}
      <main id="main" className="flex-1" tabIndex={-1}>
        {children}
        {pathname === "/" ? null : planTrip}
      </main>
      {footer}
      {actionBar}
      {extras}
    </div>
  );
}
