import type { Metadata } from "next";
import Link from "next/link";
import { FilterChips, StatCard } from "@/components/dashboard/filters";
import { PageHeader } from "@/components/dashboard/shell";
import { Badge } from "@/components/dashboard/ui/badge";
import { Button } from "@/components/dashboard/ui/button";
import { Input } from "@/components/dashboard/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/dashboard/ui/table";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { pageName } from "@/lib/page-names";
import { formatPhone } from "@/lib/phone";
import { leadStats, listWebsiteLeads, PAGE_SIZE, sourceLabel, type LeadFilters, type WebsiteLead } from "@/lib/website-leads";

export const metadata: Metadata = { title: "Leads" };

type Search = { kind?: string; range?: string; q?: string; page?: string };

const when = (d: Date) =>
  d.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });

/** What they were looking at: the package or car they tapped on, else the page. */
const interest = (l: WebsiteLead) => l.packageName ?? (l.page ? pageName(l.page) : l.service === "cab" ? "Car rental" : "Website");

function parse(sp: Search): LeadFilters {
  return {
    kind: sp.kind === "whatsapp" || sp.kind === "call" ? sp.kind : undefined,
    range: sp.range === "today" || sp.range === "7d" || sp.range === "30d" || sp.range === "all" ? sp.range : "30d",
    q: sp.q?.slice(0, 60),
    page: Math.max(1, Number(sp.page) || 1),
  };
}

function href(f: LeadFilters, change: Partial<LeadFilters>): string {
  const n = { ...f, ...change };
  const p = new URLSearchParams();
  if (n.kind) p.set("kind", n.kind);
  if (n.range && n.range !== "30d") p.set("range", n.range);
  if (n.q) p.set("q", n.q);
  if (n.page && n.page > 1) p.set("page", String(n.page));
  const s = p.toString();
  return s ? `/dashboard?${s}` : "/dashboard";
}

function KindBadge({ kind }: { kind: string }) {
  return kind === "call" ? (
    <Badge variant="outline" className="border-blue-200 bg-blue-50 text-blue-800">Call</Badge>
  ) : (
    <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-800">WhatsApp</Badge>
  );
}

function Contact({ l }: { l: WebsiteLead }) {
  return (
    <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <a href={`tel:${l.phoneE164}`} className="font-medium whitespace-nowrap tabular-nums hover:underline">
        {formatPhone(l.phoneE164)}
      </a>
      <a href={`https://wa.me/${l.phoneE164.replace("+", "")}`} target="_blank" rel="noopener" className="text-sm text-emerald-700 hover:underline">
        WhatsApp
      </a>
    </span>
  );
}

export default async function LeadsPage({ searchParams }: { searchParams: Promise<Search> }) {
  await requireAdmin();
  const f = parse(await searchParams);
  const [{ rows, total }, stats] = await Promise.all([listWebsiteLeads(db, f), leadStats(db)]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <PageHeader title="Website leads" description="One row per person who left their number. It moves to the top and shows their latest interest each time they tap WhatsApp or Call again." />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="New today" value={stats.today} />
        <StatCard label="New in 7 days" value={stats.week} />
        <StatCard label="WhatsApp / Call" value={`${stats.weekWhatsapp} / ${stats.weekCall}`} hint="Last 7 days" />
        <StatCard label="From ads" value={stats.weekFromAds} hint="Last 7 days" />
      </div>

      <div className="bg-card flex flex-col gap-3 rounded-xl border p-4 shadow-xs">
        <form action="/dashboard" className="flex gap-2">
          {f.kind ? <input type="hidden" name="kind" value={f.kind} /> : null}
          {f.range !== "30d" ? <input type="hidden" name="range" value={f.range} /> : null}
          <label htmlFor="q" className="sr-only">Search by name or number</label>
          <Input id="q" name="q" defaultValue={f.q} placeholder="Search name or number" className="max-w-sm" />
          <Button type="submit" variant="outline">Search</Button>
        </form>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <FilterChips
            label="When"
            items={(
              [
                ["today", "Today"],
                ["7d", "7 days"],
                ["30d", "30 days"],
                ["all", "All"],
              ] as const
            ).map(([v, label]) => ({ label, href: href(f, { range: v, page: 1 }), active: f.range === v }))}
          />
          <FilterChips
            label="Tapped"
            items={(
              [
                [undefined, "All"],
                ["whatsapp", "WhatsApp"],
                ["call", "Call"],
              ] as const
            ).map(([v, label]) => ({ label, href: href(f, { kind: v, page: 1 }), active: f.kind === v }))}
          />
        </div>
      </div>

      <p className="text-muted-foreground -mb-3 text-sm" aria-live="polite">
        {total} {total === 1 ? "lead" : "leads"}
        {f.q ? ` matching “${f.q}”` : ""}
      </p>

      {rows.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-1 rounded-lg border border-dashed px-6 py-10 text-center">
          <p className="text-sm font-medium">No leads here yet</p>
          <p className="text-muted-foreground text-sm">They appear when a visitor leaves their number in the website pop-up.</p>
        </div>
      ) : (
        <>
          <ul className="flex flex-col gap-3 md:hidden">
            {rows.map((l) => (
              <li key={l.id} className="bg-card flex flex-col gap-2 rounded-xl border p-4 shadow-xs">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium">{l.name}</p>
                  <KindBadge kind={l.kind} />
                </div>
                <Contact l={l} />
                <p className="text-sm">{interest(l)}</p>
                <p className="text-muted-foreground text-xs">
                  {when(l.lastTapAt)} · {sourceLabel(l)}
                  {l.repeatCount ? ` · ${l.repeatCount + 1} taps, first ${when(l.createdAt)}` : ""}
                </p>
              </li>
            ))}
          </ul>

          <div className="bg-card hidden overflow-hidden rounded-xl border shadow-xs md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Last tap</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Mobile</TableHead>
                  <TableHead>Tapped</TableHead>
                  <TableHead>Interested in (latest)</TableHead>
                  <TableHead>Came from</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((l) => (
                  <TableRow key={l.id}>
                    <TableCell className="text-muted-foreground align-top whitespace-nowrap">
                      {when(l.lastTapAt)}
                      {l.repeatCount ? <span className="block text-xs">{l.repeatCount + 1} taps · first {when(l.createdAt)}</span> : null}
                    </TableCell>
                    <TableCell className="align-top font-medium">{l.name}</TableCell>
                    <TableCell className="align-top"><Contact l={l} /></TableCell>
                    <TableCell className="align-top"><KindBadge kind={l.kind} /></TableCell>
                    <TableCell className="max-w-[260px] align-top whitespace-normal">{interest(l)}</TableCell>
                    <TableCell className="align-top whitespace-normal">{sourceLabel(l)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}

      {pages > 1 ? (
        <nav aria-label="Pages" className="flex items-center justify-between gap-3">
          {f.page! > 1 ? <Button asChild variant="outline" size="sm"><Link href={href(f, { page: f.page! - 1 })}>← Newer</Link></Button> : <span />}
          <span className="text-muted-foreground text-sm">Page {f.page} of {pages}</span>
          {f.page! < pages ? <Button asChild variant="outline" size="sm"><Link href={href(f, { page: f.page! + 1 })}>Older →</Link></Button> : <span />}
        </nav>
      ) : null}
    </>
  );
}
