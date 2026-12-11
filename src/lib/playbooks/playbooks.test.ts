import { describe, expect, it } from "vitest";
import { LEAD_ANSWER_FIELDS } from "@/lib/db/schema";
import { GUIDE_LANGUAGES } from "./languages";
import { DEFAULT_PLAYBOOKS } from "./defaults";
import { fillGuideText, localizeItem, taskDone } from "./i18n";

describe("guide languages", () => {
  const item = { text: "How many adults?", tip: "Confirm it.", options: ["Flight", "Train"], i18n: { hi: { text: "कितने एडल्ट?", options: ["फ्लाइट"] } } };

  it("uses the translation and falls back to English field by field", () => {
    expect(localizeItem(item, "hi")).toEqual({ text: "कितने एडल्ट?", tip: "Confirm it.", optionLabels: ["फ्लाइट", "Train"], fallback: false });
    expect(localizeItem(item, "or")).toMatchObject({ text: "How many adults?", fallback: true });
    expect(localizeItem(item, "en")).toMatchObject({ text: "How many adults?", optionLabels: ["Flight", "Train"], fallback: false });
  });

  it("fills placeholders, with a per-language word when there is no package", () => {
    const vars = { name: "Ravi Kumar", rep: "Asha Das", helpline: "+91 98611 51591" };
    expect(fillGuideText("Hi {name}, {rep} here about {package}. Call {helpline}. {unknown}", vars, "en")).toBe(
      "Hi Ravi, Asha here about a tour. Call +91 98611 51591. {unknown}",
    );
    expect(fillGuideText("{package}", { package: "Puri 3N" }, "or")).toBe("Puri 3N");
    expect(fillGuideText("{package}", {}, "or")).toBe("ଟୁର୍");
  });

  it("reads task ticks", () => {
    expect(taskDone(undefined)).toEqual({ done: [], complete: false });
    expect(taskDone("done")).toEqual({ done: [], complete: true });
    expect(taskDone("A | C", ["A", "B", "C"])).toEqual({ done: ["A", "C"], complete: false });
    expect(taskDone("A | B", ["A", "B"]).complete).toBe(true);
  });
});

describe("default playbooks", () => {
  const items = DEFAULT_PLAYBOOKS.flatMap((p) => p.items);

  it("have unique keys", () => {
    const keys = [...DEFAULT_PLAYBOOKS.map((p) => p.key), ...items.map((i) => i.key)];
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("are fully translated, with option labels matching the English options", () => {
    for (const it of items) {
      for (const lang of GUIDE_LANGUAGES.filter((l) => l !== "en")) {
        const t = it.i18n[lang as Exclude<typeof lang, "en">];
        expect(t?.text, `${it.key} ${lang}`).toBeTruthy();
        if (it.tip) expect(t?.tip, `${it.key} ${lang} tip`).toBeTruthy();
        if (it.options) expect(t?.options?.length, `${it.key} ${lang} options`).toBe(it.options.length);
        // placeholders must survive translation
        for (const ph of it.text.match(/\{\w+\}/g) ?? []) expect(t?.text, `${it.key} ${lang} ${ph}`).toContain(ph);
      }
    }
  });

  it("only fill real lead fields, and questions have answer types", () => {
    for (const it of items) {
      if (it.mapsTo) expect(LEAD_ANSWER_FIELDS).toContain(it.mapsTo);
      if (it.kind === "question") expect(it.answerType).toBeTruthy();
      if (it.answerType === "choice") expect(it.options?.length).toBeGreaterThan(1);
    }
  });
});
