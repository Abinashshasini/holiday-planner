"use client";

import { useState } from "react";
import { AlarmClock, CalendarClock, Inbox, Trophy } from "lucide-react";
import { OPEN_STATUSES, fmtMoney, istDay, timeAgo, type Lead } from "@/components/admin/data";
import { LeadRow } from "@/components/admin/lead-row";
import { EmptyState, PageHeader } from "@/components/admin/page-header";
import { useCrm } from "@/components/admin/store";
import { Badge } from "@/components/admin/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/admin/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/admin/ui/select";

function Section({ title, description, leads, note, empty }: { title: string; description: string; leads: Lead[]; note?: (l: Lead) => string | undefined; empty: string }) {
  return (
    <Card className="gap-0 py-0">
      <CardHeader className="border-b py-4">
        <CardTitle className="flex items-center gap-2">
          {title}
          <Badge variant="secondary" className="tabular-nums">
            {leads.length}
          </Badge>
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="px-0">
        {leads.length ? (
          <ul className="divide-y">
            {leads.map((l) => (
              <LeadRow key={l.id} lead={l} note={note?.(l)} />
            ))}
          </ul>
        ) : (
          <div className="p-4 sm:p-6">
            <EmptyState title={empty} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function TodayPage() {
  const { leads, me, reps, now } = useCrm();
  const [rep, setRep] = useState("all");
  const scope = me.role === "admin" ? (rep === "all" ? "" : rep) : me.id;
  const mine = leads.filter((l) => !scope || l.assignedTo === scope);
  const today = istDay(now);
  const monthStart = new Date(`${today.slice(0, 8)}01T00:00:00+05:30`).getTime();

  const fresh = mine.filter((l) => l.status === "new").sort((a, b) => a.createdAt - b.createdAt);
  const isOpenFollow = (l: Lead) => l.status !== "new" && OPEN_STATUSES.includes(l.status) && l.nextFollowUpAt !== undefined;
  const overdue = mine.filter((l) => isOpenFollow(l) && (l.nextFollowUpAt ?? 0) < now).sort((a, b) => (a.nextFollowUpAt ?? 0) - (b.nextFollowUpAt ?? 0));
  const later = mine
    .filter((l) => isOpenFollow(l) && (l.nextFollowUpAt ?? 0) >= now && istDay(l.nextFollowUpAt ?? 0) === today)
    .sort((a, b) => (a.nextFollowUpAt ?? 0) - (b.nextFollowUpAt ?? 0));
  const bookedMonth = mine.filter((l) => l.status === "booked" && l.createdAt >= monthStart);
  const revenue = bookedMonth.reduce((s, l) => s + (l.bookingValue ?? 0), 0);

  const date = new Date(now).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long" });
  const stats = [
    { label: "New, not called", value: fresh.length, icon: Inbox, hint: fresh[0] ? `Oldest waiting ${timeAgo(fresh[0].createdAt, now).replace(" ago", "")}` : "All caught up" },
    { label: "Overdue follow-ups", value: overdue.length, icon: AlarmClock, hint: overdue.length ? "Call these first" : "None overdue" },
    { label: "Due later today", value: later.length, icon: CalendarClock, hint: "Before midnight IST" },
    { label: "Booked this month", value: bookedMonth.length, icon: Trophy, hint: revenue ? fmtMoney(revenue) : "No bookings yet" },
  ];

  return (
    <>
      <PageHeader
        title={me.role === "admin" ? "Due today" : `Good to see you, ${me.name}`}
        description={`${date} · ${fresh.length + overdue.length + later.length} leads need attention`}
        actions={
          me.role === "admin" ? (
            <Select value={rep} onValueChange={setRep}>
              <SelectTrigger className="w-44" aria-label="Salesperson">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Whole team</SelectItem>
                {reps
                  .filter((r) => r.role === "sales" && r.active)
                  .map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          ) : null
        }
      />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="gap-3 py-5">
            <CardHeader className="px-5">
              <CardDescription>{s.label}</CardDescription>
              <CardTitle className="text-3xl font-semibold tabular-nums">{s.value}</CardTitle>
              <CardAction>
                <div className="bg-muted text-foreground/70 flex size-9 items-center justify-center rounded-lg">
                  <s.icon className="size-4" />
                </div>
              </CardAction>
            </CardHeader>
            <CardContent className="text-muted-foreground px-5 text-xs">{s.hint}</CardContent>
          </Card>
        ))}
      </div>

      <Section
        title="New leads"
        description="Oldest first. Aim to call within one hour."
        leads={fresh}
        empty="No new leads waiting."
        note={(l) => (now - l.createdAt > 3_600_000 ? `Waiting ${timeAgo(l.createdAt, now).replace(" ago", "")}` : undefined)}
      />
      <div className="grid gap-6 xl:grid-cols-2">
        <Section title="Overdue follow-ups" description="You promised a call and missed it." leads={overdue} empty="Nothing overdue." />
        <Section title="Later today" description="Follow-ups due before midnight." leads={later} empty="No more follow-ups today." />
      </div>
    </>
  );
}
