"use client";

import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { CHANNEL_LABEL, fmtMoney, istDay, type Channel, type Lead } from "@/components/admin/data";
import { PageHeader } from "@/components/admin/page-header";
import { useCrm } from "@/components/admin/store";
import { Button } from "@/components/admin/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/admin/ui/card";
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/admin/ui/chart";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/admin/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/admin/ui/tabs";

type Range = "7" | "30" | "90";
const DAY = 86_400_000;

const chartConfig = {
  meta_form: { label: CHANNEL_LABEL.meta_form, color: "var(--chart-1)" },
  website_form: { label: CHANNEL_LABEL.website_form, color: "var(--chart-2)" },
  whatsapp: { label: CHANNEL_LABEL.whatsapp, color: "var(--chart-3)" },
  manual: { label: CHANNEL_LABEL.manual, color: "var(--chart-4)" },
} satisfies ChartConfig;

function stats(leads: Lead[]) {
  const real = leads.filter((l) => l.status !== "junk" && !l.duplicateOf);
  const fast = real.filter((l) => l.firstContactedAt && l.firstContactedAt - l.createdAt <= 3_600_000).length;
  const qualified = real.filter((l) => ["qualified", "quotation_sent", "negotiation", "booked"].includes(l.status)).length;
  const booked = real.filter((l) => l.status === "booked");
  const revenue = booked.reduce((s, l) => s + (l.bookingValue ?? 0), 0);
  const pct = (n: number) => (real.length ? Math.round((n / real.length) * 100) : 0);
  return { leads: real.length, fast: pct(fast), qualified: pct(qualified), bookings: booked.length, revenue, conversion: pct(booked.length) };
}

function group(leads: Lead[], key: (l: Lead) => string) {
  const m = new Map<string, Lead[]>();
  leads.forEach((l) => m.set(key(l), [...(m.get(key(l)) ?? []), l]));
  return Array.from(m, ([k, v]) => ({ key: k, leads: v })).sort((a, b) => b.leads.length - a.leads.length);
}

function Breakdown({ title, description, rows }: { title: string; description: string; rows: { key: string; leads: Lead[] }[] }) {
  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="px-0">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-6">{title.replace("By ", "").replace(/^./, (c) => c.toUpperCase())}</TableHead>
              <TableHead className="text-right">Leads</TableHead>
              <TableHead className="text-right">Called ≤1 h</TableHead>
              <TableHead className="text-right">Qualified</TableHead>
              <TableHead className="text-right">Booked</TableHead>
              <TableHead className="pr-6 text-right">Revenue</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => {
              const s = stats(r.leads);
              if (!s.leads) return null;
              return (
                <TableRow key={r.key}>
                  <TableCell className="max-w-[260px] truncate pl-6 font-medium">{r.key}</TableCell>
                  <TableCell className="text-right tabular-nums">{s.leads}</TableCell>
                  <TableCell className="text-right tabular-nums">{s.fast}%</TableCell>
                  <TableCell className="text-right tabular-nums">{s.qualified}%</TableCell>
                  <TableCell className="text-right tabular-nums">{s.bookings}</TableCell>
                  <TableCell className="pr-6 text-right tabular-nums">{s.revenue ? fmtMoney(s.revenue) : "—"}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export default function OverviewPage() {
  const { leads, me, now, repName } = useCrm();
  const [range, setRange] = useState<Range>("30");
  const days = Number(range);

  const scoped = useMemo(
    () => leads.filter((l) => now - l.createdAt <= days * DAY && (me.role === "admin" || l.assignedTo === me.id)),
    [leads, now, days, me],
  );
  const s = stats(scoped);

  const series = useMemo(() => {
    const weekly = days > 30;
    const buckets = weekly ? Math.ceil(days / 7) : days;
    const step = weekly ? 7 * DAY : DAY;
    const start = now - buckets * step;
    const rows = Array.from({ length: buckets }, (_, i) => {
      const t = start + (i + 1) * step;
      const label = new Date(t).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" });
      return { label, meta_form: 0, website_form: 0, whatsapp: 0, manual: 0 } as Record<Channel, number> & { label: string };
    });
    scoped.forEach((l) => {
      const i = Math.min(buckets - 1, Math.floor((l.createdAt - start) / step));
      if (i >= 0) rows[i][l.channel] += 1;
    });
    return rows;
  }, [scoped, days, now]);

  const funnel = [
    { label: "Leads", value: s.leads },
    { label: "Contacted", value: scoped.filter((l) => l.status !== "new" && l.status !== "junk").length },
    { label: "Qualified", value: scoped.filter((l) => ["qualified", "quotation_sent", "negotiation", "booked"].includes(l.status)).length },
    { label: "Quotation sent", value: scoped.filter((l) => ["quotation_sent", "negotiation", "booked"].includes(l.status)).length },
    { label: "Booked", value: s.bookings },
  ];

  const exportGoogle = () => {
    const rows = leads.filter((l) => l.status === "booked" && l.attribution.hasGclid && l.bookingValue);
    const csv = [
      "Google Click ID,Conversion Name,Conversion Time,Conversion Value,Conversion Currency",
      ...rows.map((l) => `DEMO-GCLID-${l.id},Booked trip,${istDay(l.createdAt)} 12:00:00+0530,${l.bookingValue},INR`),
    ].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "google-offline-conversions.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${rows.length} booked leads with a Google click ID`);
  };

  const tiles = [
    { label: "Leads", value: String(s.leads), hint: "Excluding junk and duplicates" },
    { label: "Called within 1 hour", value: `${s.fast}%`, hint: "Speed to first call" },
    { label: "Qualified or better", value: `${s.qualified}%`, hint: "Of all leads" },
    { label: "Bookings", value: String(s.bookings), hint: `${s.conversion}% of leads booked` },
    { label: "Revenue", value: s.revenue ? fmtMoney(s.revenue) : "—", hint: "Booked trip value" },
  ];

  return (
    <>
      <PageHeader
        title={me.role === "admin" ? "Overview" : `Your numbers, ${me.name}`}
        description="Which channels and campaigns turn into bookings."
        actions={
          <>
            <Tabs value={range} onValueChange={(v) => setRange(v as Range)}>
              <TabsList>
                <TabsTrigger value="7">7 days</TabsTrigger>
                <TabsTrigger value="30">30 days</TabsTrigger>
                <TabsTrigger value="90">90 days</TabsTrigger>
              </TabsList>
            </Tabs>
            {me.role === "admin" ? (
              <Button variant="outline" onClick={exportGoogle}>
                <Download /> Google offline CSV
              </Button>
            ) : null}
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {tiles.map((t) => (
          <Card key={t.label} className="gap-2 py-5">
            <CardHeader className="px-5">
              <CardDescription>{t.label}</CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">{t.value}</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground px-5 text-xs">{t.hint}</CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Leads by channel</CardTitle>
            <CardDescription>{days > 30 ? "Per week" : "Per day"}, last {days} days</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="aspect-auto h-[260px] w-full">
              <BarChart data={series} margin={{ left: -20, right: 8 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={40} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar dataKey="meta_form" stackId="a" fill="var(--color-meta_form)" />
                <Bar dataKey="website_form" stackId="a" fill="var(--color-website_form)" />
                <Bar dataKey="whatsapp" stackId="a" fill="var(--color-whatsapp)" />
                <Bar dataKey="manual" stackId="a" fill="var(--color-manual)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pipeline</CardTitle>
            <CardDescription>How far leads from this period got</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            {funnel.map((f) => {
              const pct = funnel[0].value ? Math.round((f.value / funnel[0].value) * 100) : 0;
              return (
                <div key={f.label} className="grid gap-1.5">
                  <div className="flex items-baseline justify-between text-sm">
                    <span>{f.label}</span>
                    <span className="tabular-nums">
                      <span className="font-medium">{f.value}</span> <span className="text-muted-foreground">· {pct}%</span>
                    </span>
                  </div>
                  <div className="bg-muted h-2 overflow-hidden rounded-full">
                    <div className={f.label === "Booked" ? "h-full rounded-full bg-emerald-500" : "bg-primary h-full rounded-full"} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <Breakdown title="By campaign" description="Meta and Google campaigns, plus manual sources" rows={group(scoped, (l) => l.attribution.campaign ?? (l.foundVia ? `Manual · ${l.foundVia}` : `${CHANNEL_LABEL[l.channel]} · no campaign`))} />
      <div className="grid gap-6 xl:grid-cols-2">
        <Breakdown title="By channel" description="Where leads came in" rows={group(scoped, (l) => CHANNEL_LABEL[l.channel])} />
        {me.role === "admin" ? <Breakdown title="By salesperson" description="Speed and results per rep" rows={group(scoped, (l) => repName(l.assignedTo))} /> : null}
      </div>
      <p className="text-muted-foreground text-xs">Cost per booking appears here once ad spend is imported (Release 3).</p>
    </>
  );
}
