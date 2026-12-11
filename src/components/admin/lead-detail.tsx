"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Car, Check, CheckCircle2, ChevronDown, Clock, MoreHorizontal, PhoneCall, Trash2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { ContactActions } from "./contact-actions";
import {
  CHANNEL_LABEL,
  FIELD_LABEL,
  PACKAGES,
  PIPELINE,
  STATUS_LABEL,
  TRIP_TYPES,
  allowedNext,
  fmtDateTime,
  fmtMoney,
  fmtPhone,
  playbookMatches,
  timeAgo,
  type Lead,
  type LeadField,
  type Status,
} from "./data";
import { GuideItems, answerable, useLeadAnswersOrNull } from "./call-guide";
import { FollowUpPicker } from "./follow-up-picker";
import { LanguageSwitch, useGuideLanguage } from "./guide-language";
import { ChannelBadge, NameAvatar, StatusBadge } from "./lead-badges";
import { EmptyState } from "./page-header";
import { useCrm } from "./store";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Separator } from "./ui/separator";
import { Switch } from "./ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Textarea } from "./ui/textarea";
import { formatTravellers, parseCount, travelMonthOptions } from "@/lib/trip";
import { cn } from "@/lib/utils";

const DOT: Record<string, string> = {
  created: "bg-zinc-400",
  assign: "bg-zinc-400",
  note: "bg-primary",
  call: "bg-blue-500",
  whatsapp: "bg-emerald-500",
  status: "bg-violet-500",
  follow_up: "bg-amber-500",
  answer: "bg-sky-400",
  duplicate: "bg-red-500",
};

function Pipeline({ status }: { status: Status }) {
  const closed = status === "lost" || status === "junk";
  const idx = PIPELINE.indexOf(status);
  return (
    <ol className="grid grid-cols-6 gap-1.5" aria-label="Pipeline stage">
      {PIPELINE.map((s, i) => {
        const done = !closed && i <= idx;
        return (
          <li key={s} className="grid gap-1.5">
            <span className={cn("h-1.5 rounded-full", done ? (s === "booked" ? "bg-emerald-500" : "bg-primary") : "bg-muted")} />
            <span className={cn("hidden truncate text-[11px] sm:block", i === idx ? "text-foreground font-medium" : "text-muted-foreground")}>{STATUS_LABEL[s]}</span>
          </li>
        );
      })}
    </ol>
  );
}

function DetailList({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[minmax(0,110px)_1fr] gap-x-4 gap-y-2.5 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-muted-foreground">{k}</dt>
          <dd className="min-w-0 break-words">{v || <span className="text-muted-foreground">—</span>}</dd>
        </div>
      ))}
    </dl>
  );
}

export function LeadDetail({ id }: { id: string }) {
  const { leads, activities, me, reps, repName, now, playbooks, settings, updateLead, changeStatus, addActivity } = useCrm();
  const lead = leads.find((l) => l.id === id);
  const [monthOptions] = useState(() => travelMonthOptions());
  const [guideLang, setGuideLang] = useGuideLanguage();
  const leadAnswers = useLeadAnswersOrNull(lead);

  const [note, setNote] = useState("");
  const [pendingCall, setPendingCall] = useState(false);
  const [callOpen, setCallOpen] = useState(false);
  const [outcome, setOutcome] = useState("");
  const [callFollow, setCallFollow] = useState<number | undefined>();
  const [moveTo, setMoveTo] = useState<Status | null>(null);
  const [moveFollow, setMoveFollow] = useState<number | undefined>();
  const [reason, setReason] = useState("");
  const [value, setValue] = useState("");
  const [travelDate, setTravelDate] = useState("");
  const [error, setError] = useState("");
  const [followOpen, setFollowOpen] = useState(false);
  const [followValue, setFollowValue] = useState<number | undefined>();
  const [editTrip, setEditTrip] = useState(false);
  const [tab, setTab] = useState("guide");

  // After tapping Call, the phone app takes over; when the rep returns, ask how it went.
  useEffect(() => {
    if (!pendingCall) return;
    const onVis = () => {
      if (document.visibilityState === "visible") {
        setPendingCall(false);
        setCallOpen(true);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [pendingCall]);

  const matching = useMemo(() => (lead ? playbooks.filter((p) => playbookMatches(p, lead)) : []), [playbooks, lead]);
  const timeline = useMemo(() => activities.filter((a) => a.leadId === id).sort((a, b) => b.at - a.at), [activities, id]);

  if (!lead) {
    return (
      <EmptyState title="Lead not found">
        <Link href="/admin/leads" className="underline">
          Back to leads
        </Link>
      </EmptyState>
    );
  }

  const next = allowedNext(lead.status, me.role);
  const forward = next.filter((s) => s !== "lost" && s !== "junk");
  const isOpen = !["booked", "lost", "junk"].includes(lead.status);
  const a = lead.attribution;
  const questions = answerable(matching);
  const answered = questions.filter((q) => lead.answers[q.id]).length;

  const startMove = (to: Status) => {
    setError("");
    setReason("");
    const missing = questions.filter((q) => q.requiredFor === to && !lead.answers[q.id]);
    if (missing.length) {
      setTab("guide");
      toast.warning(`Answer ${missing.length} required question${missing.length === 1 ? "" : "s"} before ${STATUS_LABEL[to]}`, {
        description: missing.map((m) => m.text).join(" · "),
      });
      return;
    }
    setMoveFollow(lead.nextFollowUpAt && lead.nextFollowUpAt > now ? lead.nextFollowUpAt : undefined);
    setMoveTo(to);
  };

  const confirmMove = () => {
    if (!moveTo) return;
    if (moveTo === "lost" || moveTo === "junk") {
      if (!reason) return setError("Choose a reason.");
      changeStatus(lead, moveTo, moveTo === "lost" ? { lostReason: reason } : { junkReason: reason }, reason);
    } else if (moveTo === "booked") {
      const v = Number(value);
      if (!v || v <= 0) return setError("Enter the booking value in rupees.");
      if (!travelDate) return setError("Enter the travel date.");
      changeStatus(lead, "booked", { bookingValue: Math.round(v), travelDate }, fmtMoney(Math.round(v)));
    } else {
      if (!moveFollow) return setError("Every open lead needs a next follow-up.");
      changeStatus(lead, moveTo, { nextFollowUpAt: moveFollow });
    }
    toast.success(`Moved to ${STATUS_LABEL[moveTo]}`);
    setMoveTo(null);
  };

  const saveCall = () => {
    if (!outcome) return;
    updateLead(lead.id, callFollow ? { nextFollowUpAt: callFollow } : {}, {
      type: "call",
      body: `Call — ${outcome}${callFollow ? ` · follow up ${fmtDateTime(callFollow)}` : ""}`,
    });
    if (lead.status === "new" && outcome === "Answered") changeStatus(lead, "contacted", callFollow ? { nextFollowUpAt: callFollow } : {});
    toast.success("Call logged");
    setCallOpen(false);
    setOutcome("");
    setCallFollow(undefined);
  };

  return (
    <>
      <div>
        <Button asChild variant="ghost" size="sm" className="text-muted-foreground -ml-2">
          <Link href="/admin/leads">
            <ArrowLeft /> All leads
          </Link>
        </Button>
      </div>

      {/* Header */}
      <Card className="gap-5">
        <CardHeader className="gap-4 sm:grid-cols-[1fr_auto]">
          <div className="flex min-w-0 items-start gap-4">
            <NameAvatar name={lead.name} className="size-12 text-sm" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-semibold tracking-tight">{lead.name}</h1>
                <StatusBadge status={lead.status} />
              </div>
              <div className="text-muted-foreground mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                <span className="text-foreground font-medium">{fmtPhone(lead.phone)}</span>
                <span>{lead.ref}</span>
                <ChannelBadge channel={lead.channel} />
                {lead.service === "cab" ? (
                  <Badge variant="outline" className="gap-1 border-sky-200 bg-sky-50 text-sky-800">
                    <Car className="size-3" /> Car rental
                  </Badge>
                ) : null}
                <span>Created {timeAgo(lead.createdAt, now)}</span>
              </div>
              {isOpen && lead.nextFollowUpAt ? (
                <p className={cn("mt-2 flex items-center gap-1.5 text-sm font-medium", lead.nextFollowUpAt < now ? "text-destructive" : "")}>
                  <Clock className="size-4" />
                  {lead.nextFollowUpAt < now ? "Overdue · " : "Next follow-up · "}
                  {fmtDateTime(lead.nextFollowUpAt)}
                </p>
              ) : null}
              {lead.status === "booked" && lead.bookingValue ? (
                <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-emerald-700">
                  <CheckCircle2 className="size-4" /> Booked · {fmtMoney(lead.bookingValue)} · travelling {lead.travelDate}
                </p>
              ) : null}
              {lead.status === "lost" || lead.status === "junk" ? (
                <p className="text-muted-foreground mt-2 flex items-center gap-1.5 text-sm">
                  <XCircle className="size-4" /> {lead.lostReason ?? lead.junkReason}
                </p>
              ) : null}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            <ContactActions lead={lead} onCall={() => setPendingCall(true)} />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" aria-label="More actions">
                  <MoreHorizontal />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuItem onSelect={() => setCallOpen(true)}>
                  <PhoneCall /> Log a call outcome
                </DropdownMenuItem>
                {isOpen ? (
                  <DropdownMenuItem
                    onSelect={() => {
                      setFollowValue(undefined);
                      setFollowOpen(true);
                    }}
                  >
                    <Clock /> Set follow-up
                  </DropdownMenuItem>
                ) : null}
                {next.includes("lost") || next.includes("junk") ? <DropdownMenuSeparator /> : null}
                {next.includes("lost") ? (
                  <DropdownMenuItem onSelect={() => startMove("lost")}>
                    <XCircle /> Mark as lost
                  </DropdownMenuItem>
                ) : null}
                {next.includes("junk") ? (
                  <DropdownMenuItem variant="destructive" onSelect={() => startMove("junk")}>
                    <Trash2 /> Mark as junk
                  </DropdownMenuItem>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4">
          <Separator />
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
            <div className="flex-1">
              <Pipeline status={lead.status} />
            </div>
            {forward.length ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="lg:w-auto">
                    Move stage <ChevronDown />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel className="text-muted-foreground text-xs font-normal">Move to</DropdownMenuLabel>
                  {forward.map((s) => (
                    <DropdownMenuItem key={s} onSelect={() => startMove(s)}>
                      {s === "booked" ? <Check className="text-emerald-600" /> : <span className="size-4" />}
                      {STATUS_LABEL[s]}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        {/* Left: guide + activity */}
        <Tabs value={tab} onValueChange={setTab} className="gap-4">
          <TabsList>
            <TabsTrigger value="guide">
              Call guide
              {questions.length ? (
                <Badge variant="secondary" className="ml-1 tabular-nums">
                  {answered}/{questions.length}
                </Badge>
              ) : null}
            </TabsTrigger>
            <TabsTrigger value="activity">
              Activity
              <Badge variant="secondary" className="ml-1 tabular-nums">
                {timeline.length}
              </Badge>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="guide" className="grid gap-4">
            {matching.length === 0 ? (
              <EmptyState title="No playbook for this lead">Playbooks match by channel, trip type and status.</EmptyState>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-muted-foreground text-sm">Answers save automatically and fill in the trip details.</p>
                  <LanguageSwitch value={guideLang} onChange={setGuideLang} size="sm" />
                </div>
                {matching.map((pb) => (
                  <Card key={pb.id}>
                    <CardHeader>
                      <CardTitle>{pb.name}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <GuideItems
                        pb={pb}
                        lang={guideLang}
                        answers={leadAnswers}
                        vars={{ name: lead.name, package: lead.packageName, rep: lead.assignedTo ? repName(lead.assignedTo) : me.name, ref: lead.ref, helpline: settings.businessPhone }}
                      />
                    </CardContent>
                  </Card>
                ))}
              </>
            )}
          </TabsContent>

          <TabsContent value="activity">
            <Card>
              <CardContent className="grid gap-6">
                <form
                  className="grid gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!note.trim()) return;
                    addActivity(lead.id, "note", note.trim());
                    setNote("");
                    toast.success("Note added");
                  }}
                >
                  <Label htmlFor="note" className="sr-only">
                    Add a note
                  </Label>
                  <Textarea id="note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note — what they said, what you promised…" />
                  <div className="flex justify-end">
                    <Button type="submit" size="sm" disabled={!note.trim()}>
                      Add note
                    </Button>
                  </div>
                </form>
                <ol className="relative grid gap-5 border-l pl-6">
                  {timeline.map((ev) => (
                    <li key={ev.id} className="relative">
                      <span className={cn("ring-background absolute top-1.5 -left-[29px] size-2.5 rounded-full ring-4", DOT[ev.type] ?? "bg-zinc-400")} aria-hidden="true" />
                      <p className="text-sm whitespace-pre-line">{ev.body}</p>
                      <p className="text-muted-foreground mt-0.5 text-xs">
                        {repName(ev.actorId)} · {fmtDateTime(ev.at)}
                      </p>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Right: details */}
        <div className="grid content-start gap-6">
          <Card>
            <CardHeader>
              <CardTitle>{lead.service === "cab" ? "Car booking" : "Trip details"}</CardTitle>
              <CardAction>
                <Button variant="ghost" size="sm" onClick={() => setEditTrip((v) => !v)}>
                  {editTrip ? "Done" : "Edit"}
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent className="grid gap-4">
              {editTrip && lead.service === "cab" ? (
                <p className="text-muted-foreground text-sm">
                  Change the car details in the <strong>Call guide</strong> tab; answers there update this box.
                </p>
              ) : editTrip ? (
                <div className="grid gap-3">
                  <div className="grid gap-2">
                    <Label>Package</Label>
                    <Select value={lead.packageName ?? ""} onValueChange={(v) => updateLead(lead.id, { packageName: v })}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Not chosen" />
                      </SelectTrigger>
                      <SelectContent>
                        {PACKAGES.map((p) => (
                          <SelectItem key={p} value={p}>
                            {p}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label>Trip type</Label>
                    <Select value={lead.tripType ?? ""} onValueChange={(v) => updateLead(lead.id, { tripType: v })}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Not set" />
                      </SelectTrigger>
                      <SelectContent>
                        {TRIP_TYPES.map((t) => (
                          <SelectItem key={t} value={t}>
                            {t}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label>Travel month</Label>
                    <Select value={lead.travelMonth ?? ""} onValueChange={(v) => updateLead(lead.id, { travelMonth: v })}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Not decided" />
                      </SelectTrigger>
                      <SelectContent>
                        {(lead.travelMonth && !monthOptions.includes(lead.travelMonth) ? [lead.travelMonth, ...monthOptions] : monthOptions).map((m) => (
                          <SelectItem key={m} value={m}>
                            {m}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {(["adults", "children"] as const).map((k) => (
                      <div key={k} className="grid gap-2">
                        <Label htmlFor={`f-${k}`}>{k === "adults" ? "Adults" : "Children"}</Label>
                        <Input
                          id={`f-${k}`}
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={500}
                          placeholder="0"
                          value={lead[k] ?? ""}
                          onChange={(e) => {
                            const n = parseCount(e.target.value.replace(/\D/g, "").slice(0, 3));
                            updateLead(lead.id, { [k]: n === undefined || Number.isNaN(n) ? undefined : n });
                          }}
                        />
                      </div>
                    ))}
                  </div>
                  {lead.groupSize && lead.adults == null ? (
                    <p className="text-muted-foreground text-xs">From the form: “{lead.groupSize}”</p>
                  ) : null}
                  {(["budget", "hotelCategory", "pickupCity"] as LeadField[]).map((f) => (
                    <div key={f} className="grid gap-2">
                      <Label htmlFor={`f-${f}`}>{FIELD_LABEL[f]}</Label>
                      <Input id={`f-${f}`} value={lead[f] ?? ""} onChange={(e) => updateLead(lead.id, { [f]: e.target.value } as Partial<Lead>)} />
                    </div>
                  ))}
                </div>
              ) : (
                <DetailList
                  rows={
                    lead.service === "cab"
                      ? [
                          ["Date", lead.preferredDate],
                          ["Time", lead.pickupTime],
                          ["From", lead.pickupCity],
                          ["To", lead.dropCity],
                          ["People", lead.groupSize],
                          ["Days", lead.tripDays ? String(lead.tripDays) : undefined],
                        ]
                      : [
                    ["Package", lead.packageName],
                    ["Trip type", lead.tripType],
                    ["Travel month", lead.travelMonth],
                    ["Travellers", formatTravellers(lead.adults, lead.children, lead.groupSize) || undefined],
                    ["Budget", lead.budget],
                    ["Hotel", lead.hotelCategory],
                    ["Pickup", lead.pickupCity],
                        ]
                  }
                />
              )}
              {lead.message ? <p className="bg-muted/60 rounded-lg px-3 py-2 text-sm">“{lead.message}”</p> : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Owner</CardTitle>
              <CardDescription>Any rep can reassign; it is logged.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <Select
                value={lead.assignedTo}
                onValueChange={(v) => {
                  updateLead(lead.id, { assignedTo: v }, { type: "assign", body: `Reassigned to ${repName(v)}` });
                  toast.success(`Assigned to ${repName(v)}`);
                }}
              >
                <SelectTrigger className="w-full" aria-label="Assigned to">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {reps
                    .filter((r) => r.active)
                    .map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        {r.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="chat">Customer messaged on WhatsApp</Label>
                <Switch
                  id="chat"
                  checked={lead.chatReceived}
                  onCheckedChange={(v) => updateLead(lead.id, { chatReceived: v }, { type: "whatsapp", body: v ? "Marked: WhatsApp chat received" : "Unmarked: WhatsApp chat received" })}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Source</CardTitle>
              <CardDescription>
                Qualified and Booked are reported to {lead.channel === "meta_form" ? "Meta" : a.hasGclid ? "Google Ads" : "the ad platform"} automatically.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DetailList
                rows={[
                  ["Channel", `${CHANNEL_LABEL[lead.channel]}${lead.foundVia ? ` · ${lead.foundVia}` : ""}`],
                  ["Campaign", a.campaign],
                  ["Ad", a.adName],
                  ["Source", [a.source, a.medium].filter(Boolean).join(" / ")],
                  ["Landing page", a.landingPage],
                  ["Click IDs", [a.hasGclid ? "Google ✓" : "", a.hasFbclid ? "Meta ✓" : "", a.metaLeadId ? `Meta lead ${a.metaLeadId}` : ""].filter(Boolean).join(" · ")],
                ]}
              />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Call outcome */}
      <Dialog open={callOpen} onOpenChange={setCallOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>How did the call go?</DialogTitle>
            <DialogDescription>Log it so the team knows where {lead.name.split(" ")[0]} stands.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Call outcome">
            {["Answered", "No answer", "Busy / call back", "Wrong number"].map((o) => (
              <Button key={o} type="button" variant={outcome === o ? "default" : "outline"} aria-pressed={outcome === o} onClick={() => setOutcome(o)}>
                {o}
              </Button>
            ))}
          </div>
          {outcome && outcome !== "Wrong number" ? (
            <div className="grid gap-2">
              <Label>Next follow-up</Label>
              <FollowUpPicker value={callFollow} onChange={setCallFollow} />
            </div>
          ) : null}
          {outcome === "Wrong number" ? <p className="text-muted-foreground text-sm">After saving, mark the lead as junk with reason “Wrong number”.</p> : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setCallOpen(false)}>
              Skip
            </Button>
            <Button onClick={saveCall} disabled={!outcome}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Stage change */}
      <Dialog open={moveTo !== null} onOpenChange={(o) => !o && setMoveTo(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{moveTo ? `Move to ${STATUS_LABEL[moveTo]}` : ""}</DialogTitle>
            <DialogDescription>
              {moveTo === "booked"
                ? "The value is sent to Meta / Google as the conversion value."
                : moveTo === "lost" || moveTo === "junk"
                  ? "A reason keeps the reports honest."
                  : "Every open lead needs a next step."}
            </DialogDescription>
          </DialogHeader>
          {moveTo === "lost" || moveTo === "junk" ? (
            <div className="grid gap-2">
              <Label>Reason</Label>
              <Select value={reason} onValueChange={setReason}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Choose a reason" />
                </SelectTrigger>
                <SelectContent>
                  {(moveTo === "lost" ? settings.lostReasons : settings.junkReasons).map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : moveTo === "booked" ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="bv">Booking value (₹)</Label>
                <Input id="bv" inputMode="numeric" placeholder="62000" value={value} onChange={(e) => setValue(e.target.value.replace(/[^\d]/g, ""))} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="td">Travel date</Label>
                <Input id="td" type="date" value={travelDate} onChange={(e) => setTravelDate(e.target.value)} />
              </div>
            </div>
          ) : (
            <FollowUpPicker value={moveFollow} onChange={setMoveFollow} />
          )}
          {error ? (
            <p role="alert" className="text-destructive text-sm font-medium">
              {error}
            </p>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setMoveTo(null)}>
              Cancel
            </Button>
            <Button variant={moveTo === "junk" ? "destructive" : moveTo === "booked" ? "success" : "default"} onClick={confirmMove}>
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Follow-up */}
      <Dialog open={followOpen} onOpenChange={setFollowOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Set next follow-up</DialogTitle>
            <DialogDescription>It shows on the salesperson&apos;s Due today list.</DialogDescription>
          </DialogHeader>
          <FollowUpPicker value={followValue} onChange={setFollowValue} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setFollowOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!followValue}
              onClick={() => {
                if (!followValue) return;
                updateLead(lead.id, { nextFollowUpAt: followValue }, { type: "follow_up", body: `Follow-up set for ${fmtDateTime(followValue)}` });
                toast.success("Follow-up saved");
                setFollowOpen(false);
              }}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
