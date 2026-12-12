import type { Metadata } from "next";
import { ClicksChart } from "@/components/dashboard/clicks-chart";
import { FilterChips, StatCard } from "@/components/dashboard/filters";
import { PageHeader } from "@/components/dashboard/shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/dashboard/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/dashboard/ui/table";
import { requireAdmin } from "@/lib/auth";
import { clickStats, type ClickRow, type Range } from "@/lib/clicks";
import { db } from "@/lib/db";
import { pageName } from "@/lib/page-names";

export const metadata: Metadata = { title: "Clicks" };

const RANGES: [Range, string][] = [
  ["today", "Today"],
  ["7d", "7 days"],
  ["30d", "30 days"],
  ["90d", "90 days"],
];
const pct = (n: number, of: number) => (of ? `${Math.round((n / of) * 100)}%` : "–");

function RowsTable({ title, description, rows, first, format = (l) => l }: { title: string; description: string; rows: ClickRow[]; first: string; format?: (label: string) => string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {rows.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{first}</TableHead>
                <TableHead className="text-right">Taps</TableHead>
                <TableHead className="text-right">Left number</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.label}>
                  <TableCell className="max-w-[180px] whitespace-normal break-words sm:max-w-[320px]">{format(r.label)}</TableCell>
                  <TableCell className="text-right tabular-nums">{r.taps}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {r.leads} <span className="text-muted-foreground">({pct(r.leads, r.taps)})</span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <p className="text-muted-foreground text-sm">No taps in this period.</p>
        )}
      </CardContent>
    </Card>
  );
}

export default async function ClicksPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const range: Range = RANGES.some(([r]) => r === sp.range) ? (sp.range as Range) : "7d";
  const { totals, days, byPage, bySource } = await clickStats(db, range);

  return (
    <>
      <PageHeader
        title="Clicks"
        description="Every tap on a WhatsApp or Call button, and how many people left their number before continuing."
        actions={<FilterChips label="Period" items={RANGES.map(([r, label]) => ({ label, href: r === "7d" ? "/dashboard/clicks" : `/dashboard/clicks?range=${r}`, active: r === range }))} />}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Taps" value={totals.taps} hint={`${totals.whatsapp} WhatsApp · ${totals.call} Call`} />
        <StatCard label="Left their number" value={totals.leads} hint={`${pct(totals.leads, totals.taps)} of taps`} />
        <StatCard label="Skipped" value={totals.skipped} hint="Went on without a number" />
        <StatCard label="Closed the pop-up" value={totals.closed} hint="Didn't continue" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Taps per day</CardTitle>
          <CardDescription>India time</CardDescription>
        </CardHeader>
        <CardContent>
          <ClicksChart data={days} />
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <RowsTable title="By page" description="Where the button was tapped" rows={byPage} first="Page" format={pageName} />
        <RowsTable title="By source" description="The ad or site that brought the visitor" rows={bySource} first="Source" />
      </div>
    </>
  );
}
