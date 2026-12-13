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
import { peopleText } from "@/lib/website-leads-alert";
import { leadDetailText, leadShareText } from "@/lib/lead-share";
import { LeadSelection } from "@/components/dashboard/lead-selection";
import { leadStats, listWebsiteLeads, PAGE_SIZE, sourceLabel, type LeadFilters, type WebsiteLead } from "@/lib/website-leads";

export const metadata: Metadata = { title: "Leads" };

type Search = { kind?: string; source?: string; range?: string; q?: string; page?: string };

const when = (d: Date) =>
  d.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });

/** What they were looking at: the package or car they tapped on, else the page. */
const interest = (l: WebsiteLead) => l.packageName ?? (l.page ? pageName(l.page) : l.service === "cab" ? "Car rental" : "Website");

function parse(sp: Search): LeadFilters {
  return {
    kind: sp.kind === "whatsapp" || sp.kind === "call" || sp.kind === "form" ? sp.kind : undefined,
    source: sp.source === "google" || sp.source === "meta" || sp.source === "other" ? sp.source : undefined,
    range: sp.range === "today" || sp.range === "7d" || sp.range === "30d" || sp.range === "all" ? sp.range : "30d",
    q: sp.q?.slice(0, 60),
    page: Math.max(1, Number(sp.page) || 1),
  };
}

function href(f: LeadFilters, change: Partial<LeadFilters>): string {
  const n = { ...f, ...change };
  const p = new URLSearchParams();
  if (n.kind) p.set("kind", n.kind);
  if (n.source) p.set("source", n.source);
  if (n.range && n.range !== "30d") p.set("range", n.range);
  if (n.q) p.set("q", n.q);
  if (n.page && n.page > 1) p.set("page", String(n.page));
  const s = p.toString();
  return s ? `/dashboard?${s}` : "/dashboard";
}

const FORM_LABEL: Record<string, string> = { timer: "3-second pop-up", exit: "Leaving pop-up", rfi: "Plan my trip" };
const AD_FORM: Record<string, string> = { google_form: "Google ad form", meta_form: "Meta ad form" };

/** How they reached us: WhatsApp or Call button, or the trip form (and which way it opened). */
function KindBadge({ l }: { l: WebsiteLead }) {
  if (l.trigger && AD_FORM[l.trigger])
    return (
      <Badge variant="outline" className={l.trigger === "google_form" ? "border-sky-200 bg-sky-50 text-sky-900" : "border-indigo-200 bg-indigo-50 text-indigo-900"}>
        {AD_FORM[l.trigger]}
      </Badge>
    );
  if (l.trigger && FORM_LABEL[l.trigger])
    return (
      <span className="flex flex-col items-start gap-1">
        <Badge variant="outline" className="border-amber-200 bg-amber-50 text-amber-900">Trip form</Badge>
        <span className="text-muted-foreground text-xs">{FORM_LABEL[l.trigger]}</span>
      </span>
    );
  return l.kind === "call" ? (
    <Badge variant="outline" className="border-blue-200 bg-blue-50 text-blue-800">Call</Badge>
  ) : (
    <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-800">WhatsApp</Badge>
  );
}

/** Tick box for sharing; carries the lead's WhatsApp text for the "Send on WhatsApp" bar. */
function Pick({ l }: { l: WebsiteLead }) {
  return (
    <input
      type="checkbox"
      name="lead"
      value={l.id}
      data-name={l.name}
      data-detail={leadDetailText(l)}
      aria-label={`Select ${l.name}`}
      className="size-4 shrink-0 accent-current"
    />
  );
}

/** Opens WhatsApp with this lead's details, to forward to the sales person. */
function ShareLink({ l }: { l: WebsiteLead }) {
  return (
    <a
      href={`https://wa.me/?text=${encodeURIComponent(leadShareText(l))}`}
      target="_blank"
      rel="noopener"
      className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs font-medium whitespace-nowrap text-emerald-800 hover:bg-emerald-100"
    >
      Send to sales
    </a>
  );
}

/** The optional trip-form answers, on one or two short lines. */
function TripDetails({ l }: { l: WebsiteLead }) {
  const facts = [l.travelMonth, peopleText(l.adults, l.children), l.fromCity ? `from ${l.fromCity}` : null, l.hotel ? `hotel: ${l.hotel}` : null].filter(Boolean);
  if (!facts.length && !l.message) return null;
  return (
    <span className="text-muted-foreground mt-1 block text-xs leading-relaxed">
      {facts.join(" · ")}
      {l.message ? <span className="block italic">“{l.message}”</span> : null}
    </span>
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
      {l.email ? (
        <a href={`mailto:${l.email}`} className="text-muted-foreground text-sm break-all hover:underline">
          {l.email}
        </a>
      ) : null}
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
      <PageHeader title="Website leads" description="One row per person who left their number: website pop-ups, the trip form, and lead forms inside Google and Meta ads. It moves to the top each time they come back; trip details are kept." />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="New today" value={stats.today} />
        <StatCard label="New in 7 days" value={stats.week} />
        <StatCard label="From Google ads" value={stats.weekGoogle} hint="Last 7 days" />
        <StatCard label="From Meta ads" value={stats.weekMeta} hint="Last 7 days" />
      </div>

      <div className="bg-card flex flex-col gap-3 rounded-xl border p-4 shadow-xs">
        <form action="/dashboard" className="flex gap-2">
          {f.kind ? <input type="hidden" name="kind" value={f.kind} /> : null}
          {f.source ? <input type="hidden" name="source" value={f.source} /> : null}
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
            label="From"
            items={(
              [
                [undefined, "All"],
                ["google", "Google ads"],
                ["meta", "Meta ads"],
                ["other", "Other"],
              ] as const
            ).map(([v, label]) => ({ label, href: href(f, { source: v, page: 1 }), active: f.source === v }))}
          />
          <FilterChips
            label="How"
            items={(
              [
                [undefined, "All"],
                ["whatsapp", "WhatsApp"],
                ["call", "Call"],
                ["form", "Ad form"],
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
          <p className="text-muted-foreground text-sm">They appear when a visitor leaves their number in a website pop-up or the trip form.</p>
        </div>
      ) : (
        <LeadSelection exportAllHref={`/dashboard/export${href(f, { page: 1 }).replace("/dashboard", "")}`}>
          <ul className="flex flex-col gap-3 md:hidden">
            {rows.map((l) => (
              <li key={l.id} className="bg-card flex flex-col gap-2 rounded-xl border p-4 shadow-xs">
                <div className="flex items-center justify-between gap-3">
                  <label className="flex items-center gap-2.5">
                    <Pick l={l} />
                    <span className="font-medium">{l.name}</span>
                  </label>
                  <KindBadge l={l} />
                </div>
                <Contact l={l} />
                <p className="text-sm">
                  {interest(l)}
                  <TripDetails l={l} />
                </p>
                <div>
                  <ShareLink l={l} />
                </div>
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
                  <TableHead className="w-10"><span className="sr-only">Select</span></TableHead>
                  <TableHead>Last tap</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Mobile</TableHead>
                  <TableHead>How</TableHead>
                  <TableHead>Interested in (latest)</TableHead>
                  <TableHead>Came from</TableHead>
                  <TableHead><span className="sr-only">Share</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((l) => (
                  <TableRow key={l.id}>
                    <TableCell className="align-top"><Pick l={l} /></TableCell>
                    <TableCell className="text-muted-foreground align-top whitespace-nowrap">
                      {when(l.lastTapAt)}
                      {l.repeatCount ? <span className="block text-xs">{l.repeatCount + 1} taps · first {when(l.createdAt)}</span> : null}
                    </TableCell>
                    <TableCell className="align-top font-medium">{l.name}</TableCell>
                    <TableCell className="align-top"><Contact l={l} /></TableCell>
                    <TableCell className="align-top"><KindBadge l={l} /></TableCell>
                    <TableCell className="max-w-[300px] align-top whitespace-normal">
                      {interest(l)}
                      <TripDetails l={l} />
                    </TableCell>
                    <TableCell className="align-top whitespace-normal">{sourceLabel(l)}</TableCell>
                    <TableCell className="align-top"><ShareLink l={l} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </LeadSelection>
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
