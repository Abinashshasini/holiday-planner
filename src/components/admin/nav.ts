import {
  BarChart3,
  BookOpen,
  CalendarClock,
  ClipboardList,
  List,
  Settings,
  Upload,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { title: string; href: string; icon: LucideIcon; adminOnly?: boolean };

export const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Sales",
    items: [
      { title: "Due today", href: "/admin/today", icon: CalendarClock },
      { title: "Leads", href: "/admin/leads", icon: List },
      { title: "Add lead", href: "/admin/leads/new", icon: UserPlus },
      { title: "Sales guide", href: "/admin/guide", icon: BookOpen },
    ],
  },
  { label: "Reports", items: [{ title: "Overview", href: "/admin/overview", icon: BarChart3 }] },
  {
    label: "Admin",
    items: [
      { title: "Import leads", href: "/admin/leads/import", icon: Upload, adminOnly: true },
      { title: "Playbooks", href: "/admin/playbooks", icon: ClipboardList, adminOnly: true },
      { title: "Manage users", href: "/admin/team", icon: Users, adminOnly: true },
      { title: "Settings", href: "/admin/settings", icon: Settings, adminOnly: true },
    ],
  },
];

export function isActive(pathname: string, href: string): boolean {
  if (href === "/admin/leads") return pathname === "/admin/leads" || /^\/admin\/leads\/L\d+/.test(pathname);
  return pathname === href || pathname.startsWith(href + "/");
}
