"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AlertTriangle, ArrowLeft, ArrowRight, Car, Check, MessageSquareQuote, Palmtree, PhoneCall, UserRound, Users, Zap } from "lucide-react";
import { toast } from "sonner";
import { CALL_FLOW_TEXT, t } from "@/components/admin/call-flow-text";
import { GuideItems, type GuideAnswers } from "@/components/admin/call-guide";
import { FOUND_VIA, SERVICE_LABEL, fmtDateTime, normalizePhone, playbookMatches, type Lead, type Service } from "@/components/admin/data";
import { FollowUpPicker } from "@/components/admin/follow-up-picker";
import { LanguageSwitch, useGuideLanguage } from "@/components/admin/guide-language";
import { useCrm } from "@/components/admin/store";
import { Button } from "@/components/admin/ui/button";
import { Card, CardContent } from "@/components/admin/ui/card";
import { Input } from "@/components/admin/ui/input";
import { Label } from "@/components/admin/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/admin/ui/select";
import { Textarea } from "@/components/admin/ui/textarea";
import { cn } from "@/lib/utils";

const THIRTY_DAYS = 30 * 86_400_000;
/** Current time, read when saving (not during render). */
const clock = () => Date.now();

type Who = "auto" | "me" | "other";

/** A big tappable card used for every choice on this screen. */
function BigChoice({ selected, onClick, icon: Icon, title, hint, className }: { selected: boolean; onClick: () => void; icon?: React.ComponentType<{ className?: string }>; title: string; hint?: string; className?: string }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "bg-background flex min-h-14 items-center gap-3 rounded-xl border-2 px-4 py-3 text-left transition-colors",
        selected ? "border-primary bg-primary/[0.04] ring-primary/15 ring-4" : "hover:border-foreground/30 border-border",
        className,
      )}
    >
      {Icon ? (
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg", selected ? "bg-primary text-primary-foreground" : "bg-muted text-foreground")}>
          <Icon className="size-5" />
        </span>
      ) : null}
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="text-base font-semibold">{title}</span>
        {hint ? <span className="text-muted-foreground text-sm">{hint}</span> : null}
      </span>
      {selected ? <Check className="text-primary size-5 shrink-0" /> : null}
    </button>
  );
}

/** What to say, in a speech-bubble style box. */
function Say({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-muted/70 flex gap-3 rounded-xl border-l-4 border-l-zinc-400 px-4 py-3">
      <MessageSquareQuote className="text-muted-foreground mt-0.5 size-5 shrink-0" />
      <p className="text-base leading-relaxed">{children}</p>
    </div>
  );
}

function Steps({ labels, current, onGo }: { labels: string[]; current: number; onGo: (i: number) => void }) {
  return (
    <ol className="grid grid-cols-4 gap-2" aria-label="Steps">
      {labels.map((l, i) => {
        const done = i < current;
        return (
          <li key={l}>
            <button
              type="button"
              disabled={i > current}
              onClick={() => onGo(i)}
              aria-current={i === current ? "step" : undefined}
              className="grid w-full gap-1.5 text-left disabled:cursor-default"
            >
              <span className={cn("h-2 rounded-full", i <= current ? "bg-primary" : "bg-muted-foreground/20")} />
              <span className={cn("flex items-center gap-1.5 text-xs sm:text-sm", i === current ? "font-semibold" : "text-muted-foreground")}>
                <span
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                    done ? "bg-primary text-primary-foreground" : i === current ? "border-primary border-2" : "border",
                  )}
                >
                  {done ? <Check className="size-3" /> : i + 1}
                </span>
                <span className={cn("truncate", i !== current && "hidden sm:inline")}>{l}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export default function NewCallPage() {
  const router = useRouter();
  const { leads, reps, me, playbooks, settings, addLead, now, repName } = useCrm();
  const [lang, setLang] = useGuideLanguage();
  const tx = CALL_FLOW_TEXT[lang];

  const [step, setStep] = useState(0);
  const [service, setService] = useState<Service | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [foundVia, setFoundVia] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState("");
  const [who, setWho] = useState<Who>("auto");
  const [otherRep, setOtherRep] = useState("");
  const [spoke, setSpoke] = useState(true);
  const [followUp, setFollowUp] = useState<number | undefined>(); // undefined = 1 hour after saving
  const [errors, setErrors] = useState<Record<string, string>>({});

  const e164 = normalizePhone(phone);
  const dup = e164 ? leads.find((l) => l.phone === e164 && now - l.createdAt < THIRTY_DAYS) : undefined;

  // The call guide for this purpose (first call for tours, car rental for cars).
  const guides = useMemo(() => {
    if (!service) return [];
    return playbooks.filter((p) => playbookMatches(p, { channel: "manual", status: "new", tripType: undefined, service }));
  }, [playbooks, service]);
  const questions = guides.flatMap((p) => p.items).filter((i) => i.kind === "question");
  const answered = questions.filter((q) => answers[q.id]?.trim()).length;

  // Who the rotation would pick right now (same rule as the server).
  const autoRep = useMemo(() => {
    const pool = reps.filter((r) => r.active && r.inRotation);
    const load = (id: string) => leads.filter((l) => l.assignedTo === id && l.status === "new").length;
    const under = pool.filter((r) => load(r.id) < settings.newLeadCap);
    return [...(under.length ? under : pool)].sort((a, b) => load(a.id) - load(b.id))[0];
  }, [reps, leads, settings.newLeadCap]);
  const others = reps.filter((r) => r.active && r.id !== me.id);

  const guideAnswers: GuideAnswers = { values: answers, live: true, onAnswer: (item, value) => setAnswers((a) => ({ ...a, [item.id]: value })) };
  const vars = { name: name || undefined, package: answers[questions.find((q) => q.mapsTo === "packageName")?.id ?? ""] || undefined, rep: me.name, helpline: settings.businessPhone };

  const go = (to: number) => {
    setErrors({});
    setStep(to);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const checkCustomer = () => {
    const errs: Record<string, string> = {};
    if (name.trim().length < 2) errs.name = tx.errName;
    if (!e164) errs.phone = tx.errPhone;
    if (!foundVia) errs.foundVia = tx.errFound;
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(errs.name ? "name" : errs.phone ? "phone" : "found")?.focus();
      return false;
    }
    return true;
  };

  const save = () => {
    if (!service || !e164) return go(!service ? 0 : 1);
    if (who === "other" && !otherRep) return setErrors({ who: tx.errFound });
    if (spoke && followUp !== undefined && followUp < clock()) return setErrors({ followUp: tx.errFound });

    // Answers that fill lead fields (adults, hotel, pickup…).
    const filled: Partial<Lead> = {};
    const log: string[] = [];
    for (const it of questions) {
      const v = answers[it.id]?.trim();
      if (!v) continue;
      log.push(`${it.text} → ${v}`);
      if (it.mapsTo) Object.assign(filled, { [it.mapsTo]: ["adults", "children", "tripDays"].includes(it.mapsTo) ? Number(v) : v });
    }
    const nextFollowUpAt = followUp ?? clock() + 3_600_000;
    const assignTo = who === "me" ? me.id : who === "other" ? otherRep : undefined;
    const lead = addLead(
      { channel: "manual", service, status: "new", name: name.trim(), phone: e164, foundVia, message: notes.trim() || undefined, attribution: {}, ...filled },
      { assignTo, answers, answerLog: log, contacted: spoke ? { nextFollowUpAt } : undefined },
    );
    toast.success(`${SERVICE_LABEL[service]} lead saved for ${repName(lead.assignedTo)}`, {
      description: spoke ? `Follow-up ${fmtDateTime(nextFollowUpAt)}` : "Saved as New, to call back",
    });
    router.push(`/admin/leads/${lead.id}`);
  };

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="grid gap-1">
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <PhoneCall className="size-6" /> {tx.title}
          </h1>
          <p className="text-muted-foreground">{tx.subtitle}</p>
        </div>
        <LanguageSwitch value={lang} onChange={setLang} />
      </div>

      <Steps labels={tx.steps} current={step} onGo={go} />

      {step === 0 ? (
        <Card>
          <CardContent className="grid gap-6">
            <Say>{t(tx.greet, { rep: me.name.split(" ")[0] })}</Say>
            <fieldset className="grid gap-3">
              <legend className="mb-3 text-lg font-semibold">{tx.purposeQ}</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                <BigChoice
                  selected={service === "package"}
                  icon={Palmtree}
                  title={tx.tour}
                  hint={tx.tourHint}
                  className="min-h-24"
                  onClick={() => {
                    setService("package");
                    go(1);
                  }}
                />
                <BigChoice
                  selected={service === "cab"}
                  icon={Car}
                  title={tx.cab}
                  hint={tx.cabHint}
                  className="min-h-24"
                  onClick={() => {
                    setService("cab");
                    go(1);
                  }}
                />
              </div>
            </fieldset>
          </CardContent>
        </Card>
      ) : null}

      {step === 1 ? (
        <Card>
          <CardContent className="grid gap-6">
            <Say>{tx.nameSay}</Say>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="name" className="text-base">
                  {tx.name}
                </Label>
                <Input id="name" className="h-12 text-base" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={Boolean(errors.name)} autoComplete="off" />
                {errors.name ? <p className="text-destructive text-sm">{errors.name}</p> : null}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="phone" className="text-base">
                  {tx.phone}
                </Label>
                <Input id="phone" type="tel" inputMode="tel" className="h-12 text-base tracking-wide" placeholder="98611 51591" value={phone} onChange={(e) => setPhone(e.target.value)} aria-invalid={Boolean(errors.phone)} />
                {errors.phone ? <p className="text-destructive text-sm">{errors.phone}</p> : <p className="text-muted-foreground text-sm">{tx.phoneHint}</p>}
              </div>
            </div>
            {dup ? (
              <div role="status" className="flex gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
                <AlertTriangle className="mt-0.5 size-5 shrink-0" />
                <p>
                  {t(tx.dup, { date: fmtDateTime(dup.createdAt), name: dup.name })}{" "}
                  <Link href={`/admin/leads/${dup.id}`} className="font-semibold underline">
                    {tx.openLead}
                  </Link>
                </p>
              </div>
            ) : null}
            <fieldset className="grid gap-3" id="found" tabIndex={-1}>
              <legend className="mb-3 text-base font-medium">{tx.foundVia}</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {FOUND_VIA.map((f) => (
                  <BigChoice key={f} selected={foundVia === f} title={tx.foundOptions[f] ?? f} onClick={() => setFoundVia(f)} className="min-h-12 px-3 py-2" />
                ))}
              </div>
              {errors.foundVia ? <p className="text-destructive text-sm">{errors.foundVia}</p> : null}
            </fieldset>
          </CardContent>
        </Card>
      ) : null}

      {step === 2 ? (
        <Card>
          <CardContent className="grid gap-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="grid gap-1">
                <h2 className="text-lg font-semibold">{tx.questions}</h2>
                <p className="text-muted-foreground text-sm">{tx.questionsHint}</p>
              </div>
              <span className="bg-muted rounded-full px-3 py-1 text-sm font-medium tabular-nums">
                {answered}/{questions.length}
              </span>
            </div>
            {guides.map((pb) => (
              <GuideItems key={pb.id} pb={pb} lang={lang} answers={guideAnswers} vars={vars} hideTasks skipOpening large />
            ))}
            <div className="grid gap-2">
              <Label htmlFor="notes" className="text-base">
                {tx.notes} <span className="text-muted-foreground font-normal">({tx.notesHint})</span>
              </Label>
              <Textarea id="notes" className="min-h-20 text-base" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
          </CardContent>
        </Card>
      ) : null}

      {step === 3 && service ? (
        <Card>
          <CardContent className="grid gap-7">
            <div className="bg-muted/60 grid gap-1 rounded-xl px-4 py-3 text-sm">
              <span className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">{tx.summary}</span>
              <p className="text-base">
                <strong>{name}</strong> · {phone} · {service === "cab" ? tx.cab : tx.tour} · {answered}/{questions.length}
              </p>
            </div>

            <fieldset className="grid gap-3">
              <legend className="mb-3 text-lg font-semibold">{tx.who}</legend>
              <div className="grid gap-3 sm:grid-cols-3">
                <BigChoice selected={who === "auto"} icon={Zap} title={tx.auto} hint={autoRep ? t(tx.autoHint, { rep: autoRep.name }) : undefined} onClick={() => setWho("auto")} />
                <BigChoice selected={who === "me"} icon={UserRound} title={tx.me} hint={me.name} onClick={() => setWho("me")} />
                <BigChoice selected={who === "other"} icon={Users} title={tx.someoneElse} onClick={() => setWho("other")} />
              </div>
              {who === "other" ? (
                <Select value={otherRep} onValueChange={setOtherRep}>
                  <SelectTrigger className="h-12 w-full text-base" aria-label={tx.someoneElse} aria-invalid={Boolean(errors.who)}>
                    <SelectValue placeholder={tx.someoneElse} />
                  </SelectTrigger>
                  <SelectContent>
                    {others.map((r) => (
                      <SelectItem key={r.id} value={r.id} className="py-2.5 text-base">
                        {r.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : null}
              {errors.who ? <p className="text-destructive text-sm">{errors.who}</p> : null}
            </fieldset>

            <fieldset className="grid gap-3">
              <legend className="mb-3 text-lg font-semibold">{tx.spoke}</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                <BigChoice selected={spoke} title={tx.spokeYes} onClick={() => setSpoke(true)} />
                <BigChoice selected={!spoke} title={tx.spokeNo} onClick={() => setSpoke(false)} />
              </div>
            </fieldset>

            {spoke ? (
              <div className="grid gap-3">
                <h3 className="text-lg font-semibold">{tx.followUp}</h3>
                <p className="text-muted-foreground">{followUp ? fmtDateTime(followUp) : tx.followUpDefault}</p>
                <FollowUpPicker value={followUp} onChange={setFollowUp} />
                {errors.followUp ? <p className="text-destructive text-sm">{errors.followUp}</p> : null}
              </div>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      {step > 0 ? (
        <div className="bg-background/95 sticky bottom-20 z-10 flex items-center justify-between gap-3 rounded-xl border p-3 shadow-[0_4px_16px_-4px_rgb(16_24_40/0.18)] md:bottom-4">
          <Button type="button" variant="outline" size="lg" className="h-12 px-5 text-base" onClick={() => go(step - 1)}>
            <ArrowLeft /> {tx.back}
          </Button>
          {step < 3 ? (
            <Button
              type="button"
              size="lg"
              className="h-12 px-6 text-base"
              onClick={() => {
                if (step === 1 && !checkCustomer()) return;
                go(step + 1);
              }}
            >
              {tx.next} <ArrowRight />
            </Button>
          ) : (
            <Button type="button" size="lg" className="h-12 bg-emerald-600 px-6 text-base hover:bg-emerald-700" onClick={save}>
              <Check /> {tx.save}
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );
}
