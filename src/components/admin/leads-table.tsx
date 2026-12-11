"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";
import { ArrowUpDown, ChevronLeft, ChevronRight, Columns3, MessageCircle, MoreHorizontal, Phone, Search, SquareArrowOutUpRight } from "lucide-react";
import { ContactActions, waLink } from "./contact-actions";
import { CHANNEL_LABEL, STATUS_LABEL, fillTemplate, fmtDateTime, fmtPhone, leadSummary, timeAgo, type Channel, type Lead, type Status } from "./data";
import { ChannelBadge, NameAvatar, StatusBadge } from "./lead-badges";
import { EmptyState } from "./page-header";
import { useCrm } from "./store";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Tabs, TabsList, TabsTrigger } from "./ui/tabs";
import { cn } from "@/lib/utils";

type StatusFilter = Status | "open" | "all";

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "open", label: "Open leads" },
  { value: "all", label: "All statuses" },
  ...(Object.keys(STATUS_LABEL) as Status[]).map((s) => ({ value: s, label: STATUS_LABEL[s] })),
];

const COLUMN_LABEL: Record<string, string> = {
  packageName: "Package",
  source: "Source",
  status: "Status",
  assignedTo: "Assigned",
  nextFollowUpAt: "Next follow-up",
  createdAt: "Created",
};

function SortHeader({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button variant="ghost" size="sm" className="-ml-3 h-8" onClick={onClick}>
      {label}
      <ArrowUpDown className="size-3.5" />
    </Button>
  );
}

function RowMenu({ lead }: { lead: Lead }) {
  const { settings, me, addActivity } = useCrm();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${lead.name}`}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem asChild>
          <Link href={`/admin/leads/${lead.id}`}>
            <SquareArrowOutUpRight /> Open lead
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={`tel:${lead.phone}`} onClick={() => addActivity(lead.id, "call", "Call started")}>
            <Phone /> Call
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a
            href={waLink(lead.phone, fillTemplate(settings.whatsappTemplate, lead, me.name))}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => addActivity(lead.id, "whatsapp", "WhatsApp opened with template")}
          >
            <MessageCircle /> WhatsApp
          </a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function LeadsTable() {
  const { leads, me, reps, repName, now } = useCrm();
  const [scope, setScope] = useState<"mine" | "all">(me.role === "admin" ? "all" : "mine");
  const [status, setStatus] = useState<StatusFilter>("open");
  const [channel, setChannel] = useState<Channel | "any">("any");
  const [rep, setRep] = useState("any");
  const [campaign, setCampaign] = useState("any");
  const [q, setQ] = useState("");
  const [sorting, setSorting] = useState<SortingState>([{ id: "createdAt", desc: true }]);
  const [visibility, setVisibility] = useState<VisibilityState>({});
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 25 });

  const campaigns = useMemo(
    () => Array.from(new Set(leads.map((l) => l.attribution.campaign).filter((c): c is string => Boolean(c)))).sort(),
    [leads],
  );

  const data = useMemo(() => {
    const digits = q.replace(/\D/g, "");
    const text = q.trim().toLowerCase();
    return leads.filter(
      (l) =>
        (scope === "all" || l.assignedTo === me.id) &&
        (status === "all" ? true : status === "open" ? !["booked", "lost", "junk"].includes(l.status) : l.status === status) &&
        (channel === "any" || l.channel === channel) &&
        (rep === "any" || l.assignedTo === rep) &&
        (campaign === "any" || l.attribution.campaign === campaign) &&
        (!text || (digits.length >= 3 ? l.phone.includes(digits) : l.name.toLowerCase().includes(text))),
    );
  }, [leads, scope, me.id, status, channel, rep, campaign, q]);

  const columns = useMemo<ColumnDef<Lead>[]>(
    () => [
      {
        id: "name",
        accessorKey: "name",
        header: ({ column }) => <SortHeader label="Lead" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")} />,
        enableHiding: false,
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <NameAvatar name={row.original.name} className="size-8" />
            <div className="min-w-0">
              <Link href={`/admin/leads/${row.original.id}`} className="font-medium hover:underline">
                {row.original.name}
              </Link>
              <div className="text-muted-foreground text-xs">{fmtPhone(row.original.phone)}</div>
            </div>
          </div>
        ),
      },
      {
        id: "packageName",
        accessorFn: (l) => leadSummary(l) ?? "",
        header: "Package",
        cell: ({ row }) => <span className="block max-w-[220px] truncate">{leadSummary(row.original) ?? "—"}</span>,
      },
      {
        id: "source",
        accessorFn: (l) => l.attribution.campaign ?? CHANNEL_LABEL[l.channel],
        header: "Source",
        cell: ({ row }) => (
          <div className="grid gap-1">
            <ChannelBadge channel={row.original.channel} />
            {row.original.attribution.campaign ? (
              <span className="text-muted-foreground block max-w-[200px] truncate text-xs">{row.original.attribution.campaign}</span>
            ) : null}
          </div>
        ),
      },
      {
        id: "status",
        accessorKey: "status",
        header: ({ column }) => <SortHeader label="Status" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")} />,
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        id: "assignedTo",
        accessorFn: (l) => repName(l.assignedTo),
        header: "Assigned",
      },
      {
        id: "nextFollowUpAt",
        accessorFn: (l) => l.nextFollowUpAt ?? Number.MAX_SAFE_INTEGER,
        header: ({ column }) => <SortHeader label="Next follow-up" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")} />,
        cell: ({ row }) => {
          const t = row.original.nextFollowUpAt;
          if (t === undefined) return <span className="text-muted-foreground">—</span>;
          return <span className={cn(t < now && "text-destructive font-medium")}>{fmtDateTime(t)}</span>;
        },
      },
      {
        id: "createdAt",
        accessorKey: "createdAt",
        header: ({ column }) => <SortHeader label="Created" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")} />,
        cell: ({ row }) => <span className="text-muted-foreground">{timeAgo(row.original.createdAt, now)}</span>,
      },
      {
        id: "actions",
        enableHiding: false,
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => (
          <div className="flex justify-end">
            <RowMenu lead={row.original} />
          </div>
        ),
      },
    ],
    [now, repName],
  );

  // TanStack Table returns functions that can't be memoized; this is expected.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    state: { sorting, columnVisibility: visibility, pagination },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setVisibility,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    autoResetPageIndex: true,
  });

  const rows = table.getRowModel().rows;
  const resetPage = () => setPagination((p) => ({ ...p, pageIndex: 0 }));

  return (
    <div className="grid gap-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Tabs
            value={scope}
            onValueChange={(v) => {
              setScope(v as "mine" | "all");
              resetPage();
            }}
          >
            <TabsList>
              <TabsTrigger value="mine">Mine</TabsTrigger>
              <TabsTrigger value="all">All</TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="relative w-full sm:w-64">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
            <Input
              type="search"
              placeholder="Search name or phone…"
              aria-label="Search leads by name or phone"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                resetPage();
              }}
              className="pl-8"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={status}
            onValueChange={(v) => {
              setStatus(v as StatusFilter);
              resetPage();
            }}
          >
            <SelectTrigger size="sm" className="w-36" aria-label="Status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={channel}
            onValueChange={(v) => {
              setChannel(v as Channel | "any");
              resetPage();
            }}
          >
            <SelectTrigger size="sm" className="w-36" aria-label="Channel">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">All channels</SelectItem>
              {(Object.keys(CHANNEL_LABEL) as Channel[]).map((c) => (
                <SelectItem key={c} value={c}>
                  {CHANNEL_LABEL[c]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={rep}
            onValueChange={(v) => {
              setRep(v);
              resetPage();
            }}
          >
            <SelectTrigger size="sm" className="w-36" aria-label="Salesperson">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">All salespeople</SelectItem>
              {reps
                .filter((r) => r.role === "sales")
                .map((r) => (
                  <SelectItem key={r.id} value={r.id}>
                    {r.name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
          <Select
            value={campaign}
            onValueChange={(v) => {
              setCampaign(v);
              resetPage();
            }}
          >
            <SelectTrigger size="sm" className="w-44" aria-label="Campaign">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">All campaigns</SelectItem>
              {campaigns.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="hidden md:inline-flex">
                <Columns3 /> Columns
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuLabel>Show columns</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {table
                .getAllColumns()
                .filter((c) => c.getCanHide())
                .map((c) => (
                  <DropdownMenuCheckboxItem key={c.id} checked={c.getIsVisible()} onCheckedChange={(v) => c.toggleVisibility(Boolean(v))} onSelect={(e) => e.preventDefault()}>
                    {COLUMN_LABEL[c.id] ?? c.id}
                  </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState title="No leads match these filters">Try “All” or clear the search.</EmptyState>
      ) : (
        <>
          {/* Desktop table */}
          <Card className="hidden overflow-hidden py-0 md:flex">
            <Table>
              <TableHeader className="bg-muted/50">
                {table.getHeaderGroups().map((hg) => (
                  <TableRow key={hg.id} className="hover:bg-transparent">
                    {hg.headers.map((h) => (
                      <TableHead key={h.id} className="first:pl-4 last:pr-4">
                        {h.isPlaceholder ? null : flexRender(h.column.columnDef.header, h.getContext())}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className="py-3 first:pl-4 last:pr-4">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          {/* Phone list */}
          <Card className="gap-0 py-0 md:hidden">
            <ul className="divide-y">
              {rows.map(({ original: l }) => (
                <li key={l.id} className="flex items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/admin/leads/${l.id}`} className="truncate font-medium">
                        {l.name}
                      </Link>
                      <StatusBadge status={l.status} />
                    </div>
                    <div className="text-muted-foreground mt-1 truncate text-xs">
                      {leadSummary(l) ?? "No package"} · {timeAgo(l.createdAt, now)}
                    </div>
                  </div>
                  <ContactActions lead={l} compact />
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}

      {/* Pagination */}
      <div className="text-muted-foreground flex items-center justify-between gap-4 text-sm">
        <span>
          {data.length} lead{data.length === 1 ? "" : "s"}
        </span>
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline">
            Page {table.getState().pagination.pageIndex + 1} of {Math.max(1, table.getPageCount())}
          </span>
          <Button variant="outline" size="icon-sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} aria-label="Previous page">
            <ChevronLeft />
          </Button>
          <Button variant="outline" size="icon-sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} aria-label="Next page">
            <ChevronRight />
          </Button>
        </div>
      </div>
    </div>
  );
}
