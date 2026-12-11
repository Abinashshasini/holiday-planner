// Call-guide language helpers, shared by the CRM screens (client) and lead logic (server).
import type { GuideLanguage, PlaybookItemI18n } from "@/lib/playbooks/languages";

export const LANGUAGE_LABEL: Record<GuideLanguage, string> = {
  en: "English",
  hi: "हिन्दी",
  hinglish: "Hinglish",
  or: "ଓଡ଼ିଆ",
};

/** Lowercase name in English, for screen readers and admin hints. */
export const LANGUAGE_NAME: Record<GuideLanguage, string> = {
  en: "English",
  hi: "Hindi",
  hinglish: "Hinglish (Hindi in English letters)",
  or: "Odia",
};

/** Word used for {package} when the lead has no package yet. */
const NO_PACKAGE: Record<GuideLanguage, string> = { en: "a tour", hi: "टूर", hinglish: "tour", or: "ଟୁର୍" };

type LocalizableItem = { text: string; tip?: string | null; options?: string[] | null; i18n?: PlaybookItemI18n | null };

export type LocalizedItem = {
  text: string;
  tip?: string;
  /** Display labels, same order and length as the English `options` (which are what gets saved). */
  optionLabels?: string[];
  /** True when this language had no text and English is shown instead. */
  fallback: boolean;
};

/** The item's words in `lang`, falling back to English field by field. */
export function localizeItem(item: LocalizableItem, lang: GuideLanguage): LocalizedItem {
  const t = lang === "en" ? undefined : item.i18n?.[lang];
  const text = t?.text?.trim() || item.text;
  const tip = t?.tip?.trim() || item.tip || undefined;
  const base = item.options ?? undefined;
  const optionLabels = base?.map((o, i) => t?.options?.[i]?.trim() || o);
  return { text, tip, optionLabels, fallback: lang !== "en" && !t?.text?.trim() };
}

export type GuideVars = { name?: string; package?: string | null; rep?: string; ref?: string; helpline?: string };

/** Fills {name} (first name), {package}, {rep}, {ref}, {helpline}. Unknown placeholders are left as they are. */
export function fillGuideText(text: string, vars: GuideVars, lang: GuideLanguage): string {
  const map: Record<string, string | undefined> = {
    name: vars.name?.trim().split(/\s+/)[0],
    package: vars.package?.trim() || NO_PACKAGE[lang],
    rep: vars.rep?.trim().split(/\s+/)[0],
    ref: vars.ref,
    helpline: vars.helpline,
  };
  return text.replace(/\{(name|package|rep|ref|helpline)\}/g, (m, k: string) => map[k] || m);
}

/** Tasks with sub-ticks save the ticked options joined by this separator. */
export const TASK_SEPARATOR = " | ";

/** Which sub-ticks of a task are done, from the saved value. A task without sub-ticks saves "done". */
export function taskDone(saved: string | undefined, options?: string[] | null): { done: string[]; complete: boolean } {
  if (!saved) return { done: [], complete: false };
  if (!options?.length) return { done: [], complete: saved === "done" };
  const done = saved.split(TASK_SEPARATOR).filter((o) => options.includes(o));
  return { done, complete: options.every((o) => done.includes(o)) };
}
