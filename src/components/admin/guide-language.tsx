"use client";

import { useSyncExternalStore } from "react";
import { GUIDE_LANGUAGES, type GuideLanguage } from "@/lib/playbooks/languages";
import { LANGUAGE_LABEL, LANGUAGE_NAME } from "@/lib/playbooks/i18n";
import { cn } from "@/lib/utils";

// Each person's call-guide language, remembered in this browser.
const KEY = "crm.guideLanguage";
const listeners = new Set<() => void>();

function read(): GuideLanguage {
  try {
    const v = localStorage.getItem(KEY);
    return (GUIDE_LANGUAGES as readonly string[]).includes(v ?? "") ? (v as GuideLanguage) : "en";
  } catch {
    return "en";
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => e.key === KEY && cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useGuideLanguage(): [GuideLanguage, (l: GuideLanguage) => void] {
  const lang = useSyncExternalStore(subscribe, read, () => "en" as GuideLanguage);
  const set = (l: GuideLanguage) => {
    try {
      localStorage.setItem(KEY, l);
    } catch {
      /* private mode: just this page view */
    }
    listeners.forEach((cb) => cb());
  };
  return [lang, set];
}

/** Segmented English | हिन्दी | Hinglish | ଓଡ଼ିଆ switch. */
export function LanguageSwitch({ value, onChange, className, size = "md" }: { value: GuideLanguage; onChange: (l: GuideLanguage) => void; className?: string; size?: "sm" | "md" }) {
  return (
    <div role="radiogroup" aria-label="Call guide language" className={cn("bg-muted inline-flex flex-wrap rounded-lg p-1", className)}>
      {GUIDE_LANGUAGES.map((l) => (
        <button
          key={l}
          type="button"
          role="radio"
          aria-checked={value === l}
          aria-label={LANGUAGE_NAME[l]}
          lang={l === "hinglish" ? "en" : l}
          onClick={() => onChange(l)}
          className={cn(
            "rounded-md font-medium transition-colors",
            size === "sm" ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm",
            value === l ? "bg-background text-foreground shadow-[0_1px_2px_0_rgb(16_24_40/0.10)]" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {LANGUAGE_LABEL[l]}
        </button>
      ))}
    </div>
  );
}
