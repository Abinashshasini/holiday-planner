"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarClock, List, Menu, UserPlus } from "lucide-react";
import { isActive } from "./nav";
import { useCrm } from "./store";
import { useSidebar } from "./ui/sidebar";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/admin/today", label: "Today", icon: CalendarClock },
  { href: "/admin/leads", label: "Leads", icon: List },
  { href: "/admin/leads/new", label: "Add", icon: UserPlus },
];

/** Thumb-reach navigation for salespeople on phones. */
export function MobileTabBar() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const { leads, me } = useCrm();
  const newCount = leads.filter((l) => l.status === "new" && (me.role === "admin" || l.assignedTo === me.id)).length;
  return (
    <nav aria-label="Quick navigation" className="bg-background fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t pb-[env(safe-area-inset-bottom)] md:hidden">
      {TABS.map((t) => {
        const active = isActive(pathname, t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={cn("relative flex flex-col items-center gap-1 py-2 text-[11px] font-medium", active ? "text-foreground" : "text-muted-foreground")}
          >
            <t.icon className="size-5" />
            {t.label}
            {t.href === "/admin/today" && newCount > 0 ? (
              <span className="bg-primary text-primary-foreground absolute top-1 right-[26%] rounded-full px-1.5 text-[10px] font-semibold">{newCount}</span>
            ) : null}
          </Link>
        );
      })}
      <button type="button" onClick={() => setOpenMobile(true)} className="text-muted-foreground flex flex-col items-center gap-1 py-2 text-[11px] font-medium">
        <Menu className="size-5" />
        Menu
      </button>
    </nav>
  );
}
