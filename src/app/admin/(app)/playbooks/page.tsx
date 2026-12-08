"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, ChevronRight, MessageSquareText, Plus, Trash2 } from "lucide-react";
import { CHANNEL_LABEL, FIELD_LABEL, STATUS_LABEL, TRIP_TYPES, type Channel, type LeadField, type Playbook, type PlaybookItem, type Status } from "@/components/admin/data";
import { AdminOnly } from "@/components/admin/guards";
import { PageHeader } from "@/components/admin/page-header";
import { describeConditions } from "@/components/admin/playbook-text";
import { useCrm } from "@/components/admin/store";
import { Badge } from "@/components/admin/ui/badge";
import { Button } from "@/components/admin/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/admin/ui/card";
import { Input } from "@/components/admin/ui/input";
import { Label } from "@/components/admin/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/admin/ui/select";
import { Switch } from "@/components/admin/ui/switch";
import { Textarea } from "@/components/admin/ui/textarea";
import { cn } from "@/lib/utils";

let n = 0;
const newId = (p: string) => `${p}-${Date.now().toString(36)}${(n++).toString(36)}`;
const NONE = "__none";

function Chips<T extends string>({ label, all, value, onChange, text }: { label: string; all: T[]; value: T[]; onChange: (v: T[]) => void; text: (v: T) => string }) {
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-2 text-sm font-medium">
        {label} <span className="text-muted-foreground font-normal">{value.length ? "" : "· any"}</span>
      </legend>
      <div className="flex flex-wrap gap-1.5">
        {all.map((v) => {
          const on = value.includes(v);
          return (
            <Button key={v} type="button" size="sm" variant={on ? "default" : "outline"} aria-pressed={on} className="h-7 rounded-full px-3 text-xs" onClick={() => onChange(on ? value.filter((x) => x !== v) : [...value, v])}>
              {text(v)}
            </Button>
          );
        })}
      </div>
    </fieldset>
  );
}

function ItemEditor({ item, onChange }: { item: PlaybookItem; onChange: (it: PlaybookItem) => void }) {
  return (
    <div className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor={`t-${item.id}`}>{item.kind === "section" ? "What to say" : "Question"}</Label>
        <Textarea id={`t-${item.id}`} value={item.text} onChange={(e) => onChange({ ...item, text: e.target.value })} />
      </div>
      {item.kind === "question" ? (
        <>
          <div className="grid gap-2">
            <Label htmlFor={`tip-${item.id}`}>Tip for the salesperson</Label>
            <Input id={`tip-${item.id}`} placeholder="Optional" value={item.tip ?? ""} onChange={(e) => onChange({ ...item, tip: e.target.value || undefined })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="grid gap-2">
              <Label>Answer type</Label>
              <Select value={item.answerType ?? "text"} onValueChange={(v) => onChange({ ...item, answerType: v as PlaybookItem["answerType"] })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">Short text</SelectItem>
                  <SelectItem value="choice">Choice</SelectItem>
                  <SelectItem value="number">Number</SelectItem>
                  <SelectItem value="date">Date</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Fills lead field</Label>
              <Select value={item.mapsTo ?? NONE} onValueChange={(v) => onChange({ ...item, mapsTo: v === NONE ? undefined : (v as LeadField) })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>None</SelectItem>
                  {(Object.keys(FIELD_LABEL) as LeadField[]).map((f) => (
                    <SelectItem key={f} value={f}>
                      {FIELD_LABEL[f]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Required before</Label>
              <Select value={item.requiredFor ?? NONE} onValueChange={(v) => onChange({ ...item, requiredFor: v === NONE ? undefined : (v as Status) })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>Not required</SelectItem>
                  {(["qualified", "quotation_sent", "booked"] as Status[]).map((s) => (
                    <SelectItem key={s} value={s}>
                      {STATUS_LABEL[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          {item.answerType === "choice" ? (
            <div className="grid gap-2">
              <Label htmlFor={`o-${item.id}`}>Options (comma separated)</Label>
              <Input
                id={`o-${item.id}`}
                value={(item.options ?? []).join(", ")}
                onChange={(e) => onChange({ ...item, options: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })}
              />
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

export default function PlaybooksPage() {
  const { playbooks, savePlaybooks } = useCrm();
  const [selectedId, setSelectedId] = useState(playbooks[0]?.id ?? "");
  const [openItem, setOpenItem] = useState<string | null>(null);
  const pb = playbooks.find((p) => p.id === selectedId) ?? playbooks[0];

  const update = (next: Playbook) => savePlaybooks(playbooks.map((p) => (p.id === next.id ? next : p)));
  const move = (i: number, d: -1 | 1) => {
    if (!pb) return;
    const items = [...pb.items];
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    [items[i], items[j]] = [items[j], items[i]];
    update({ ...pb, items });
  };
  const addItem = (kind: PlaybookItem["kind"]) => {
    if (!pb) return;
    const item: PlaybookItem = kind === "question" ? { id: newId("q"), kind, text: "New question", answerType: "text" } : { id: newId("s"), kind, text: "What to say" };
    update({ ...pb, items: [...pb.items, item] });
    setOpenItem(item.id);
  };
  const addPlaybook = () => {
    const p: Playbook = { id: newId("pb"), name: "New playbook", active: false, conditions: { channels: [], statuses: [], tripTypes: [] }, items: [] };
    savePlaybooks([...playbooks, p]);
    setSelectedId(p.id);
  };

  return (
    <AdminOnly>
      <PageHeader
        title="Playbooks"
        description="Question lists and call scripts. Each shows on leads that match its conditions."
        actions={
          <Button onClick={addPlaybook}>
            <Plus /> New playbook
          </Button>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <Card className="h-fit gap-0 py-2">
          <nav aria-label="Playbooks" className="grid gap-0.5 px-2">
            {playbooks.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-current={p.id === pb?.id ? "true" : undefined}
                onClick={() => setSelectedId(p.id)}
                className={cn("hover:bg-accent flex items-center gap-3 rounded-md px-3 py-2.5 text-left", p.id === pb?.id && "bg-accent")}
              >
                <span className={cn("size-2 shrink-0 rounded-full", p.active ? "bg-emerald-500" : "bg-zinc-300")} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{p.name}</span>
                  <span className="text-muted-foreground block text-xs">
                    {p.active ? "Active" : "Off"} · {p.items.filter((i) => i.kind === "question").length} questions
                  </span>
                </span>
                <ChevronRight className="text-muted-foreground size-4" />
              </button>
            ))}
          </nav>
        </Card>

        {pb ? (
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Settings</CardTitle>
                <CardDescription>{describeConditions(pb)}.</CardDescription>
                <CardAction className="flex items-center gap-2">
                  <Label htmlFor="pb-active" className="text-muted-foreground">
                    Active
                  </Label>
                  <Switch id="pb-active" checked={pb.active} onCheckedChange={(v) => update({ ...pb, active: v })} />
                </CardAction>
              </CardHeader>
              <CardContent className="grid gap-5">
                <div className="grid gap-2">
                  <Label htmlFor="pb-name">Name</Label>
                  <Input id="pb-name" value={pb.name} onChange={(e) => update({ ...pb, name: e.target.value })} />
                </div>
                <Chips<Channel> label="Channels" all={Object.keys(CHANNEL_LABEL) as Channel[]} value={pb.conditions.channels} onChange={(v) => update({ ...pb, conditions: { ...pb.conditions, channels: v } })} text={(c) => CHANNEL_LABEL[c]} />
                <Chips<Status>
                  label="Lead status"
                  all={["new", "contacted", "qualified", "quotation_sent", "negotiation"]}
                  value={pb.conditions.statuses}
                  onChange={(v) => update({ ...pb, conditions: { ...pb.conditions, statuses: v } })}
                  text={(s) => STATUS_LABEL[s]}
                />
                <Chips<string> label="Trip type" all={TRIP_TYPES} value={pb.conditions.tripTypes} onChange={(v) => update({ ...pb, conditions: { ...pb.conditions, tripTypes: v } })} text={(t) => t} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Questions and script</CardTitle>
                <CardDescription>Shown in this order on the lead page.</CardDescription>
                <CardAction className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => addItem("question")}>
                    <Plus /> Question
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => addItem("section")}>
                    <MessageSquareText /> Script
                  </Button>
                </CardAction>
              </CardHeader>
              <CardContent>
                {pb.items.length === 0 ? <p className="text-muted-foreground text-sm">No questions yet. Add the first one.</p> : null}
                <ol className="grid gap-2">
                  {pb.items.map((it, i) => (
                    <li key={it.id} className="rounded-lg border">
                      <div className="flex items-center gap-2 px-3 py-2">
                        <Badge variant={it.kind === "question" ? "default" : "secondary"} className="w-11 justify-center">
                          {it.kind === "question" ? "Ask" : "Say"}
                        </Badge>
                        <button type="button" aria-expanded={openItem === it.id} onClick={() => setOpenItem(openItem === it.id ? null : it.id)} className="min-w-0 flex-1 truncate text-left text-sm hover:underline">
                          {it.text}
                        </button>
                        {it.requiredFor ? (
                          <Badge variant="outline" className="hidden border-amber-200 bg-amber-50 text-amber-800 sm:inline-flex">
                            Required
                          </Badge>
                        ) : null}
                        <Button variant="ghost" size="icon-sm" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
                          <ArrowUp />
                        </Button>
                        <Button variant="ghost" size="icon-sm" aria-label="Move down" disabled={i === pb.items.length - 1} onClick={() => move(i, 1)}>
                          <ArrowDown />
                        </Button>
                        <Button variant="ghost" size="icon-sm" aria-label="Delete" className="text-destructive hover:text-destructive" onClick={() => update({ ...pb, items: pb.items.filter((x) => x.id !== it.id) })}>
                          <Trash2 />
                        </Button>
                      </div>
                      {openItem === it.id ? (
                        <div className="border-t p-4">
                          <ItemEditor item={it} onChange={(next) => update({ ...pb, items: pb.items.map((x) => (x.id === it.id ? next : x)) })} />
                        </div>
                      ) : null}
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          </div>
        ) : null}
      </div>
    </AdminOnly>
  );
}
