"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import WhatsAppButton from "@/components/whatsapp";
import CallButton from "@/components/call-button";

export default function ConditionalShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  // The Sanity Studio and the CRM have their own layouts, so hide the site shell there.
  const isStudio = pathname.startsWith("/studio") || pathname.startsWith("/admin");

  return (
    <div className="flex min-h-screen flex-col">
      {!isStudio && <Navbar />}
      <main className="flex-1">{children}</main>
      {!isStudio && <Footer />}
      {!isStudio && <WhatsAppButton />}
      {!isStudio && <CallButton />}
    </div>
  );
}
