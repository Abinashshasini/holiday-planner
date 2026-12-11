"use client";

import { useId, useRef, useState } from "react";
import { Check } from "lucide-react";
import type { GuideLanguage } from "@/lib/playbooks/languages";
import { TASK_SEPARATOR, fillGuideText, localizeItem, taskDone, type GuideVars } from "@/lib/playbooks/i18n";
import { cn } from "@/lib/utils";
import { FIELD_LABEL, PACKAGES, STATUS_LABEL, type Lead, type Playbook, type PlaybookItem } from "./data";
import { useCrm } from "./store";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Checkbox } from "./ui/checkbox";
import { Input } from "./ui/input";

/** The answerable items (questions and tasks) of some playbooks. */
export function answerable(playbooks: Playbook[]): PlaybookItem[] {
  return playbooks.flatMap((p) => p.items).filter((i) => i.kind !== "section");
}

function RequiredBadge({ item }: { item: PlaybookItem }) {
  if (!item.requiredFor) return null;
  return (
    <Badge variant="outline" className="border-amber-200 bg-amber-50 text-amber-800">
      Needed for {STATUS_LABEL[item.requiredFor]}
    </Badge>
  );
}

type AnswerProps = {
  item: PlaybookItem;
  label: string;
  optionLabels?: string[];
  saved: string;
  onAnswer: (item: PlaybookItem, value: string, log: string) => void;
  /** Report every change (inside a form) instead of saving when the field is left (lead page). */
  live?: boolean;
  /** Bigger controls for the step-by-step call screen. */
  large?: boolean;
  lang?: GuideLanguage;
};

/** Words for the quick buttons, in the guide language. */
const QUICK: Record<GuideLanguage, { today: string; tomorrow: string; less: string; more: string }> = {
  en: { today: "Today", tomorrow: "Tomorrow", less: "One less", more: "One more" },
  hi: { today: "आज", tomorrow: "कल", less: "एक कम", more: "एक ज़्यादा" },
  hinglish: { today: "Aaj", tomorrow: "Kal", less: "Ek kam", more: "Ek zyada" },
  or: { today: "ଆଜି", tomorrow: "କାଲି", less: "ଗୋଟିଏ କମ୍", more: "ଗୋଟିଏ ଅଧିକ" },
};
const QUICK_TIMES = ["06:00", "09:00", "12:00", "15:00", "18:00"];
const timeLabel = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return `${((h + 11) % 12) + 1}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "AM" : "PM"}`;
};
/** YYYY-MM-DD in IST, `days` from today. */
const istDate = (days: number) => new Date(Date.now() + 330 * 60_000 + days * 86_400_000).toISOString().slice(0, 10);

function QuestionInput({ item, label, optionLabels, saved, onAnswer, live, large, lang = "en" }: AnswerProps) {
  const [draft, setDraft] = useState(saved);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listId = useId();
  const words = QUICK[lang];
  const value = live ? saved : draft;
  const btn = large ? "lg" : "sm";

  const commit = (v: string) => {
    const t = v.trim();
    if (live) return onAnswer(item, t, "");
    if (t && t !== saved) onAnswer(item, t, `${item.text} → ${t}`);
  };
  /** Set a value from a button: forms update at once; the lead page saves after a short pause (no timeline spam). */
  const choose = (v: string, wait = 0) => {
    if (live) return onAnswer(item, v, "");
    setDraft(v);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => commit(v), wait);
  };

  if (item.answerType === "choice" && item.options?.length) {
    return (
      <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
        {item.options.map((o, i) => (
          <Button
            key={o}
            type="button"
            size={btn}
            variant={value === o ? "default" : "outline"}
            aria-pressed={value === o}
            className={cn(large && "min-w-24 text-base")}
            onClick={() => (live && saved === o ? onAnswer(item, "", "") : choose(o))}
          >
            {optionLabels?.[i] ?? o}
          </Button>
        ))}
      </div>
    );
  }

  if (item.answerType === "number") {
    const min = item.mapsTo === "tripDays" ? 1 : 0;
    const n = value === "" ? null : Number(value);
    // From empty, + gives 1 (the usual first answer); 0 can still be reached with −.
    const step = (d: number) => choose(String(n === null ? Math.max(min, 1) : Math.min(500, Math.max(min, n + d))), live ? 0 : 1200);
    return (
      <div className="flex items-center gap-2" role="group" aria-label={label}>
        <Button type="button" variant="outline" size={large ? "lg" : "icon"} className={cn(large && "size-12 text-xl")} aria-label={words.less} disabled={n === null || n <= min} onClick={() => step(-1)}>
          −
        </Button>
        <Input
          aria-label={label}
          inputMode="numeric"
          className={cn("text-center tabular-nums", large ? "h-12 w-20 text-xl font-semibold" : "w-16")}
          placeholder="–"
          value={value}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, "").slice(0, 3);
            if (live) onAnswer(item, v, "");
            else setDraft(v);
          }}
          onBlur={live ? undefined : () => commit(draft)}
        />
        <Button type="button" variant="outline" size={large ? "lg" : "icon"} className={cn(large && "size-12 text-xl")} aria-label={words.more} onClick={() => step(1)}>
          +
        </Button>
      </div>
    );
  }

  if (item.answerType === "date" || item.answerType === "time") {
    const isDate = item.answerType === "date";
    const quick = isDate ? [
      { v: istDate(0), l: words.today },
      { v: istDate(1), l: words.tomorrow },
    ] : QUICK_TIMES.map((t) => ({ v: t, l: timeLabel(t) }));
    return (
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={label}>
        {quick.map((q) => (
          <Button key={q.v} type="button" size={btn} variant={value === q.v ? "default" : "outline"} aria-pressed={value === q.v} className={cn(large && "text-base")} onClick={() => choose(q.v)}>
            {q.l}
          </Button>
        ))}
        <Input
          aria-label={label}
          type={isDate ? "date" : "time"}
          className={cn(large ? "h-12 w-48 text-base" : "w-44")}
          value={value}
          onChange={(e) => (live ? onAnswer(item, e.target.value, "") : setDraft(e.target.value))}
          onBlur={live ? undefined : () => commit(draft)}
        />
      </div>
    );
  }

  return (
    <>
      <Input
        aria-label={label}
        list={item.mapsTo === "packageName" ? listId : undefined}
        className={cn(large && "h-12 text-base")}
        value={value}
        onChange={(e) => (live ? onAnswer(item, e.target.value, "") : setDraft(e.target.value))}
        onBlur={live ? undefined : () => commit(draft)}
        onKeyDown={live ? undefined : (e) => e.key === "Enter" && commit(draft)}
        placeholder={item.mapsTo === "packageName" ? "Pick a package or type the places" : live ? "" : "Type the answer — saves when you leave the field"}
      />
      {item.mapsTo === "packageName" ? (
        <datalist id={listId}>
          {PACKAGES.map((p) => (
            <option key={p} value={p} />
          ))}
        </datalist>
      ) : null}
    </>
  );
}

function TaskInput({ item, label, optionLabels, saved, onAnswer }: AnswerProps) {
  const { done, complete } = taskDone(saved || undefined, item.options);

  if (!item.options?.length) {
    return (
      <Checkbox
        checked={complete}
        aria-label={label}
        className="mt-0.5 size-5"
        onCheckedChange={(v) => onAnswer(item, v ? "done" : "", `${item.text} → ${v ? "done" : "unticked"}`)}
      />
    );
  }
  const toggle = (o: string, on: boolean) => {
    const next = item.options!.filter((x) => (x === o ? on : done.includes(x)));
    onAnswer(item, next.join(TASK_SEPARATOR), `${item.text} → ${next.length}/${item.options!.length} done`);
  };
  return (
    <ul className="grid gap-2 sm:grid-cols-2" aria-label={label}>
      {item.options.map((o, i) => (
        <li key={o}>
          <label className={cn("hover:bg-accent flex cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2 text-sm", done.includes(o) && "border-emerald-200 bg-emerald-50/60")}>
            <Checkbox checked={done.includes(o)} onCheckedChange={(v) => toggle(o, v === true)} />
            <span className={cn(done.includes(o) && "text-muted-foreground line-through")}>{optionLabels?.[i] ?? o}</span>
          </label>
        </li>
      ))}
    </ul>
  );
}

/** Answers for GuideItems: where they live and how they are saved. */
export type GuideAnswers = {
  values: Record<string, string>;
  onAnswer: (item: PlaybookItem, value: string, log: string) => void;
  /** Inside a form: report every change; otherwise save when a field is left. */
  live?: boolean;
};

/**
 * One playbook's items in the chosen language.
 * With `answers`, questions take answers and tasks can be ticked; without, it's a read-only script.
 */
export function GuideItems({ pb, lang, answers, vars, hideSections, hideTasks, large, skipOpening }: { pb: Playbook; lang: GuideLanguage; answers?: GuideAnswers; vars: GuideVars; hideSections?: boolean; hideTasks?: boolean; large?: boolean; skipOpening?: boolean }) {
  // Question numbers (sections and tasks aren't numbered).
  const numbers = new Map<string, number>();
  pb.items.filter((i) => i.kind === "question").forEach((q, i) => numbers.set(q.id, i + 1));
  return (
    <ol className={cn("grid", large ? "gap-7" : "gap-5")}>
      {pb.items.map((it, index) => {
        const loc = localizeItem(it, lang);
        const text = fillGuideText(loc.text, vars, lang);
        const tip = loc.tip ? fillGuideText(loc.tip, vars, lang) : undefined;
        const optionLabels = loc.optionLabels;
        const textLang = lang === "hinglish" ? "en" : loc.fallback ? "en" : lang;

        if (it.kind === "section") {
          if (hideSections || (skipOpening && index === 0)) return null;
          return (
            <li key={it.id} lang={textLang} className="bg-muted/60 grid gap-1 rounded-lg border-l-2 border-l-zinc-400 px-4 py-3">
              <span className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">Say</span>
              <p className={cn("leading-relaxed", large ? "text-base" : "text-sm")}>{text}</p>
            </li>
          );
        }

        if (it.kind === "task") {
          if (hideTasks) return null;
          const saved = answers?.values[it.id] ?? "";
          const { done, complete } = taskDone(saved || undefined, it.options);
          return (
            <li key={it.id} lang={textLang} className="flex gap-3">
              {answers && !it.options?.length ? (
                <TaskInput item={it} label={text} saved={saved} onAnswer={answers.onAnswer} />
              ) : (
                <span
                  className={cn(
                    "border-input mt-0.5 flex size-5 shrink-0 items-center justify-center rounded border",
                    complete && "border-emerald-600 bg-emerald-600 text-white",
                  )}
                  aria-hidden="true"
                >
                  {complete ? <Check className="size-3.5" /> : null}
                </span>
              )}
              <div className="grid min-w-0 flex-1 gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={cn("text-sm font-medium", complete && "text-muted-foreground line-through")}>{text}</span>
                  {it.options?.length ? (
                    <Badge variant="secondary" className="tabular-nums">
                      {done.length}/{it.options.length}
                    </Badge>
                  ) : null}
                  <RequiredBadge item={it} />
                </div>
                {tip ? <p className="text-muted-foreground text-xs">{tip}</p> : null}
                {it.options?.length ? (
                  answers ? (
                    <TaskInput item={it} label={text} optionLabels={optionLabels} saved={saved} onAnswer={answers.onAnswer} />
                  ) : (
                    <p className="text-muted-foreground text-xs">{(optionLabels ?? it.options).join(" · ")}</p>
                  )
                ) : null}
              </div>
            </li>
          );
        }

        return (
          <li key={it.id} lang={textLang} className="flex gap-3">
            <span className="bg-primary text-primary-foreground mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold">{numbers.get(it.id)}</span>
            <div className="grid min-w-0 flex-1 gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn(large ? "text-base font-semibold" : "text-sm font-medium")}>{text}</span>
                {answers?.values[it.id] ? <Check className="size-4 text-emerald-600" aria-label="Answered" /> : null}
                {large ? null : <RequiredBadge item={it} />}
                {it.mapsTo && !large ? <span className="text-muted-foreground text-xs">→ {FIELD_LABEL[it.mapsTo]}</span> : null}
              </div>
              {tip ? <p className="text-muted-foreground text-xs">{tip}</p> : null}
              {answers ? (
                <QuestionInput
                  key={answers.live ? it.id : `${it.id}-${answers.values[it.id] ?? ""}`}
                  item={it}
                  label={text}
                  optionLabels={optionLabels}
                  saved={answers.values[it.id] ?? ""}
                  onAnswer={answers.onAnswer}
                  live={answers.live}
                  large={large}
                  lang={lang}
                />
              ) : optionLabels?.length ? (
                <p className="text-muted-foreground text-xs">{optionLabels.join(" · ")}</p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** Hook-safe version for pages where the lead may not be loaded yet. */
export function useLeadAnswersOrNull(lead: Lead | undefined): GuideAnswers | undefined {
  const { setAnswer } = useCrm();
  if (!lead) return undefined;
  return { values: lead.answers, onAnswer: (item, value, log) => setAnswer(lead, item.id, log, value, item.mapsTo) };
}
