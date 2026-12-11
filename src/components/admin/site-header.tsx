"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";
import { Plus } from "lucide-react";
import { useCrm } from "./store";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "./ui/breadcrumb";
import { Button } from "./ui/button";
import { Separator } from "./ui/separator";
import { SidebarTrigger } from "./ui/sidebar";

const LABELS: Record<string, string> = {
  today: "Due today",
  leads: "Leads",
  new: "Add lead",
  import: "Import",
  guide: "Sales guide",
  overview: "Overview",
  playbooks: "Playbooks",
  team: "Manage users",
  settings: "Settings",
};

export function SiteHeader() {
  const pathname = usePathname();
  const { leads } = useCrm();
  const parts = pathname.split("/").filter(Boolean).slice(1); // drop "admin"
  const crumbs = parts.map((p, i) => ({
    href: "/admin/" + parts.slice(0, i + 1).join("/"),
    label: LABELS[p] ?? leads.find((l) => l.id === p)?.name ?? p,
  }));

  return (
    <header className="bg-background/95 supports-[backdrop-filter]:bg-background/90 sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b shadow-[0_1px_3px_0_rgb(16_24_40/0.06)] backdrop-blur">
      <div className="flex w-full items-center gap-2 px-4 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mx-1 data-[orientation=vertical]:h-4" />
        <Breadcrumb className="min-w-0">
          <BreadcrumbList className="flex-nowrap">
            <BreadcrumbItem className="hidden sm:inline-flex">
              <BreadcrumbLink asChild>
                <Link href="/admin/today">CRM</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {crumbs.map((c, i) => (
              <Fragment key={c.href}>
                <BreadcrumbSeparator className={i === 0 ? "hidden sm:block" : undefined} />
                <BreadcrumbItem className="min-w-0">
                  {i === crumbs.length - 1 ? (
                    <BreadcrumbPage className="truncate">{c.label}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink asChild>
                      <Link href={c.href}>{c.label}</Link>
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
              </Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
        <div className="ml-auto flex items-center gap-2">
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link href="/admin/leads/new">
              <Plus /> Add lead
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
