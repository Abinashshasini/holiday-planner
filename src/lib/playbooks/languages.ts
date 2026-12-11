// Languages a call guide can be shown in. No imports, so it is safe in browser code.
export const GUIDE_LANGUAGES = ["en", "hi", "hinglish", "or"] as const;
export type GuideLanguage = (typeof GUIDE_LANGUAGES)[number];
export type PlaybookItemText = { text?: string; tip?: string; options?: string[] };
/** Translations by language (not English). Options are display labels in the same order as `options`. */
export type PlaybookItemI18n = Partial<Record<Exclude<GuideLanguage, "en">, PlaybookItemText>>;
