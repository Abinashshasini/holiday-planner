"use client";

import type { ReactNode } from "react";
import { AppSidebar } from "./app-sidebar";
import { MobileTabBar } from "./mobile-tab-bar";
import { SiteHeader } from "./site-header";
import { SidebarInset, SidebarProvider } from "./ui/sidebar";

export function CrmShell({ children, defaultOpen }: { children: ReactNode; defaultOpen: boolean }) {
  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar />
      <SidebarInset className="bg-canvas">
        <SiteHeader />
        <div className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col gap-6 p-4 pb-24 md:pb-8 lg:p-8">{children}</div>
      </SidebarInset>
      <MobileTabBar />
    </SidebarProvider>
  );
}
