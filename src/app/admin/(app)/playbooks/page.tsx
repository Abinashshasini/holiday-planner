"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, ChevronRight, ListChecks, MessageSquareText, Plus, Trash2 } from "lucide-react";
import { CHANNEL_LABEL, FIELD_LABEL, SERVICE_LABEL, STATUS_LABEL, TRIP_TYPES, type Service, type Channel, type LeadField, type Playbook, type PlaybookItem, type Status } from "@/components/admin/data";
import { AdminOnly } from "@/components/admin/guards";
import { LanguageSwitch } from "@/components/admin/guide-language";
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
import { GUIDE_LANGUAGES, type GuideLanguage } from "@/lib/playbooks/languages";
import { LANGUAGE_LABEL, LANGUAGE_NAME } from "@/lib/playbooks/i18n";
import { cn } from "@/lib/utils";

let n = 0;
const newId = (p: string) => `${p}-${Date.now().toString(36)}${(n++).toString(36)}`;
const NONE = "__none";
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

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

const PLACEHOLDER_HELP = "{name} · {package} · {rep} · {ref} · {helpline}";
const OTHER_LANGS = GUIDE_LANGUAGES.filter((l): l is Exclude<GuideLanguage, "en"> => l !== "en");

/** Languages this item has no text for (English is always there). */
function missingLanguages(item: PlaybookItem): Exclude<GuideLanguage, "en">[] {
  return OTHER_LANGS.filter((l) => {
    const t = item.i18n?.[l];
    if (!t?.text?.trim()) return true;
    if (item.tip && !t.tip?.trim()) return true;
    if (item.options?.length && item.options.some((_, i) => !t.options?.[i]?.trim())) return true;
    return false;
  });
}

function ItemEditor({ item, onChange }: { item: PlaybookItem; onChange: (it: PlaybookItem) => void }) {
  const [lang, setLang] = useState<GuideLanguage>("en");
  const missing = missingLanguages(item);
  const textLabel = item.kind === "section" ? "What to say" : item.kind === "task" ? "What to do" : "Question";
  const optionsLabel = item.kind === "task" ? "Checklist items" : "Options";
  const hasOptions = item.kind === "task" || item.answerType === "choice";

  const setT = (patch: { text?: string; tip?: string; options?: string[] }) => {
    if (lang === "en") return;
    const cur = item.i18n?.[lang] ?? {};
    onChange({ ...item, i18n: { ...item.i18n, [lang]: { ...cur, ...patch } } });
  };
  const t = lang === "en" ? undefined : item.i18n?.[lang];

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LanguageSwitch value={lang} onChange={setLang} size="sm" />
        {missing.length ? (
          <span className="text-xs text-amber-700">Missing: {missing.map((l) => LANGUAGE_LABEL[l]).join(", ")} (shows English)</span>
        ) : (
          <span className="text-xs text-emerald-700">All 4 languages filled</span>
        )}
      </div>

      {lang === "en" ? (
        <>
          <div className="grid gap-2">
            <Label htmlFor={`t-${item.id}`}>{textLabel}</Label>
            <Textarea id={`t-${item.id}`} value={item.text} onChange={(e) => onChange({ ...item, text: e.target.value })} />
            <p className="text-muted-foreground text-xs">Filled in on each lead: {PLACEHOLDER_HELP}</p>
          </div>
          {item.kind !== "section" ? (
            <div className="grid gap-2">
              <Label htmlFor={`tip-${item.id}`}>Tip for the salesperson</Label>
              <Input id={`tip-${item.id}`} placeholder="Optional" value={item.tip ?? ""} onChange={(e) => onChange({ ...item, tip: e.target.value || undefined })} />
            </div>
          ) : null}
          {hasOptions ? (
            <div className="grid gap-2">
              <Label htmlFor={`o-${item.id}`}>
                {optionsLabel} <span className="text-muted-foreground font-normal">(comma separated{item.kind === "task" ? "; leave empty for a single tick box" : ""})</span>
              </Label>
              <Input
                id={`o-${item.id}`}
                value={(item.options ?? []).join(", ")}
                onChange={(e) => {
                  const options = e.target.value.split(",").map((x) => x.trim()).filter(Boolean);
                  onChange({ ...item, options: options.length ? options : undefined });
                }}
              />
            </div>
          ) : null}
        </>
      ) : (
        <div className="grid gap-4" lang={lang === "hinglish" ? "en" : lang}>
          <div className="grid gap-2">
            <Label htmlFor={`t-${item.id}-${lang}`}>
              {textLabel} · {LANGUAGE_NAME[lang]}
            </Label>
            <p className="text-muted-foreground bg-muted/60 rounded-md px-3 py-2 text-xs" lang="en">
              English: {item.text}
            </p>
            <Textarea id={`t-${item.id}-${lang}`} placeholder="Leave empty to show English" value={t?.text ?? ""} onChange={(e) => setT({ text: e.target.value })} />
          </div>
          {item.kind !== "section" && item.tip ? (
            <div className="grid gap-2">
              <Label htmlFor={`tip-${item.id}-${lang}`}>Tip · {LANGUAGE_NAME[lang]}</Label>
              <p className="text-muted-foreground text-xs" lang="en">
                English: {item.tip}
              </p>
              <Input id={`tip-${item.id}-${lang}`} value={t?.tip ?? ""} onChange={(e) => setT({ tip: e.target.value })} />
            </div>
          ) : null}
          {hasOptions && item.options?.length ? (
            <fieldset className="grid gap-2">
              <legend className="mb-2 text-sm font-medium">
                {optionsLabel} · {LANGUAGE_NAME[lang]}
              </legend>
              {item.options.map((o, i) => (
                <div key={o} className="grid items-center gap-2 sm:grid-cols-[minmax(0,200px)_minmax(0,1fr)]">
                  <span className="text-muted-foreground truncate text-xs" lang="en">
                    {o}
                  </span>
                  <Input
                    aria-label={`${o} in ${LANGUAGE_NAME[lang]}`}
                    value={t?.options?.[i] ?? ""}
                    onChange={(e) => {
                      const opts = item.options!.map((_, j) => (j === i ? e.target.value : (t?.options?.[j] ?? "")));
                      setT({ options: opts });
                    }}
                  />
                </div>
              ))}
              <p className="text-muted-foreground text-xs">Only the label changes; answers are saved in English so reports stay consistent.</p>
            </fieldset>
          ) : null}
        </div>
      )}

      {item.kind !== "section" ? (
        <div className="grid gap-4 border-t pt-4 sm:grid-cols-3">
          {item.kind === "question" ? (
            <>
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
                    <SelectItem value="time">Time</SelectItem>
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
            </>
          ) : null}
          <div className="grid gap-2">
            <Label>Required before</Label>
            <Select value={item.requiredFor ?? NONE} onValueChange={(v) => onChange({ ...item, requiredFor: v === NONE ? undefined : (v as Status) })}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>Not required</SelectItem>
                {(["qualified", "quotation_sent", "negotiation", "booked"] as Status[]).map((st) => (
                  <SelectItem key={st} value={st}>
                    {STATUS_LABEL[st]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      ) : null}
    </div>
  );
}

const KIND_BADGE: Record<PlaybookItem["kind"], { label: string; variant: "default" | "secondary" | "outline" }> = {
  question: { label: "Ask", variant: "default" },
  section: { label: "Say", variant: "secondary" },
  task: { label: "Do", variant: "outline" },
};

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
    const item: PlaybookItem =
      kind === "question"
        ? { id: newId("q"), kind, text: "New question", answerType: "text" }
        : kind === "task"
          ? { id: newId("t"), kind, text: "New task" }
          : { id: newId("s"), kind, text: "What to say" };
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
                    {p.active ? "Active" : "Off"} · {plural(p.items.filter((i) => i.kind === "question").length, "question")} · {plural(p.items.filter((i) => i.kind === "task").length, "task")}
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
                <Chips<Service>
                  label="Customer wants"
                  all={["package", "cab"]}
                  value={pb.conditions.services ?? []}
                  onChange={(v) => update({ ...pb, conditions: { ...pb.conditions, services: v } })}
                  text={(sv) => SERVICE_LABEL[sv]}
                />
                <Chips<Channel> label="Channels" all={Object.keys(CHANNEL_LABEL) as Channel[]} value={pb.conditions.channels} onChange={(v) => update({ ...pb, conditions: { ...pb.conditions, channels: v } })} text={(c) => CHANNEL_LABEL[c]} />
                <Chips<Status>
                  label="Lead status"
                  all={["new", "contacted", "qualified", "quotation_sent", "negotiation", "booked"]}
                  value={pb.conditions.statuses}
                  onChange={(v) => update({ ...pb, conditions: { ...pb.conditions, statuses: v } })}
                  text={(s) => STATUS_LABEL[s]}
                />
                <Chips<string> label="Trip type" all={TRIP_TYPES} value={pb.conditions.tripTypes} onChange={(v) => update({ ...pb, conditions: { ...pb.conditions, tripTypes: v } })} text={(t) => t} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Questions, script and tasks</CardTitle>
                <CardDescription>Shown in this order on the lead page. Open an item to edit it in each language.</CardDescription>
                <CardAction className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => addItem("question")}>
                    <Plus /> Question
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => addItem("section")}>
                    <MessageSquareText /> Script
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => addItem("task")}>
                    <ListChecks /> Task
                  </Button>
                </CardAction>
              </CardHeader>
              <CardContent>
                {pb.items.length === 0 ? <p className="text-muted-foreground text-sm">No questions yet. Add the first one.</p> : null}
                <ol className="grid gap-2">
                  {pb.items.map((it, i) => (
                    <li key={it.id} className="rounded-lg border">
                      <div className="flex items-center gap-2 px-3 py-2">
                        <Badge variant={KIND_BADGE[it.kind].variant} className="w-11 justify-center">
                          {KIND_BADGE[it.kind].label}
                        </Badge>
                        <button type="button" aria-expanded={openItem === it.id} onClick={() => setOpenItem(openItem === it.id ? null : it.id)} className="min-w-0 flex-1 truncate text-left text-sm hover:underline">
                          {it.text}
                        </button>
                        {missingLanguages(it).length ? (
                          <Badge variant="outline" className="hidden text-amber-700 md:inline-flex" title={`Missing: ${missingLanguages(it).map((l) => LANGUAGE_NAME[l]).join(", ")}`}>
                            {4 - missingLanguages(it).length}/4 languages
                          </Badge>
                        ) : null}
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
