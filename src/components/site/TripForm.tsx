"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { whatsappLink } from "./data";
import { checkContact, logClick, postLead, saveContact, savedContact } from "./lead-client";
import { attributionForLead, isAdVisit, newEventId, trackEvent } from "./track";
import { TrustRow, type Rating } from "./trust";

/**
 * The trip form: name and mobile (required) plus optional trip details, then WhatsApp opens with the
 * details already written. It opens:
 * - "rfi":   from any "Plan my trip" button (they dispatch `openTripForm()`);
 * - "timer": 3 seconds after landing, for visitors who came from an ad or campaign link;
 * - "exit":  when the visitor seems to be leaving (mouse to the top of the window on a computer,
 *            a quick scroll back up on a phone);
 * - "tap":   from a WhatsApp or Call button, for visitors who came from an ad (instead of the short
 *            pop-up in Tracking.tsx); after the form it opens WhatsApp or the dialer.
 * The two automatic ones show at most once per visit, and never once we already have their number.
 */

export type TripOption = { name: string; slug: string };
type Trigger = "rfi" | "timer" | "exit" | "tap";
type Context = {
  packageSlug?: string;
  packageName?: string;
  service?: "package" | "cab";
  /** Opened from a WhatsApp or Call button (ad visitors): where to go after the form. */
  via?: { kind: "whatsapp" | "call"; href: string };
};

const OPEN_EVENT = "hp:trip-form";
const AUTO_KEY = "hp_trip_auto"; // sessionStorage: an automatic pop-up already showed this visit
const GANGASAGAR = { slug: "gangasagar", name: "Gangasagar Mela 2027" };
const CAR = { slug: "car", name: "Car with driver only" };
const HOTELS = ["Budget", "3 star", "4 star", "5 star", "No hotel"];

/** Opens the trip form from anywhere on the page, optionally for one package. */
export function openTripForm(context: Context = {}) {
  window.dispatchEvent(new CustomEvent<Context>(OPEN_EVENT, { detail: context }));
}

function contextFor(pathname: string, trips: TripOption[]): Context {
  if (pathname.includes("gangasagar")) return { packageSlug: GANGASAGAR.slug, packageName: GANGASAGAR.name, service: "package" };
  if (pathname.startsWith("/car-booking")) return { service: "cab" };
  const slug = pathname.match(/^\/packages\/([^/]+)/)?.[1];
  const trip = slug ? trips.find((t) => t.slug === slug) : undefined;
  return trip ? { packageSlug: trip.slug, packageName: trip.name, service: "package" } : {};
}

/** "Not decided yet", then the next 12 months: "Jan 2027", "Feb 2027", … */
function nextMonths(from = new Date()): string[] {
  return Array.from({ length: 12 }, (_, i) =>
    new Date(from.getFullYear(), from.getMonth() + i, 1).toLocaleString("en-IN", { month: "short", year: "numeric" }),
  );
}

function autoShown(): boolean {
  try {
    return sessionStorage.getItem(AUTO_KEY) === "1";
  } catch {
    return true; // storage blocked: never risk showing it on every page
  }
}

function markAutoShown() {
  try {
    sessionStorage.setItem(AUTO_KEY, "1");
  } catch {}
}

function whatsappMessage(d: { name: string; trip?: string; month?: string; adults?: number; children?: number; from?: string; hotel?: string; message?: string }, ref: string | null): string {
  const people = [d.adults ? `${d.adults} adult${d.adults === 1 ? "" : "s"}` : "", d.children ? `${d.children} child${d.children === 1 ? "" : "ren"}` : ""].filter(Boolean).join(", ");
  return [
    `Hi Holiday Planner, I'm ${d.name}. Please send me a plan and price.`,
    d.trip ? `Trip: ${d.trip}` : "",
    d.month ? `When: ${d.month}` : "",
    people ? `People: ${people}` : "",
    d.from ? `Travelling from: ${d.from}` : "",
    d.hotel ? `Hotel: ${d.hotel}` : "",
    d.message ? `Note: ${d.message}` : "",
    ref ? `\n(Ref: ${ref})` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

const num = (v: FormDataEntryValue | null): number | undefined => {
  const n = Number.parseInt(String(v ?? "").replace(/\D/g, ""), 10);
  return Number.isFinite(n) ? Math.min(n, 99) : undefined;
};
const str = (v: FormDataEntryValue | null): string | undefined => String(v ?? "").trim() || undefined;

export default function TripForm({ trips, rating }: { trips: TripOption[]; rating?: Rating }) {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [trigger, setTrigger] = useState<Trigger>("rfi");
  const [context, setContext] = useState<Context>({});
  const [months, setMonths] = useState<string[]>([]);
  const [saved, setSaved] = useState<{ name: string; phone: string } | null>(null);
  const [opens, setOpens] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ name?: string; phone?: string }>({});
  const submitted = useRef(false);

  const open = useCallback(
    (how: Trigger, ctx?: Context) => {
      const dialog = dialogRef.current;
      if (!dialog || dialog.open) return;
      if (how === "timer" || how === "exit") {
        // Automatic pop-ups: once per visit, never over another pop-up, never once we have their number.
        if (autoShown() || savedContact() || document.querySelector("dialog[open]")) return;
        markAutoShown();
      }
      setTrigger(how);
      setContext(ctx && Object.keys(ctx).length ? ctx : contextFor(window.location.pathname, trips));
      setMonths(nextMonths());
      setSaved(savedContact());
      setError({});
      setOpens((n) => n + 1);
      submitted.current = false;
      dialog.showModal();
      trackEvent("trip_form_open", null, { trigger: how });
    },
    [trips],
  );

  // "Plan my trip" buttons anywhere on the page.
  useEffect(() => {
    const onOpen = (e: Event) => {
      const ctx = (e as CustomEvent<Context>).detail;
      open(ctx?.via ? "tap" : "rfi", ctx);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, [open]);

  // 3 seconds after landing, for visitors who came from an ad or campaign link.
  useEffect(() => {
    if (!isAdVisit() || autoShown()) return;
    const t = window.setTimeout(() => open("timer"), 3000);
    return () => window.clearTimeout(t);
  }, [pathname, open]);

  // When the visitor seems to be leaving (after at least 3 seconds on the page).
  useEffect(() => {
    if (autoShown()) return;
    const since = Date.now();
    const ready = () => Date.now() - since > 3000;

    // Computer: the mouse leaves through the top of the window (towards the tabs, address bar or close button).
    const onMouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget && e.clientY <= 0 && ready()) open("exit");
    };

    // Phone: after reading down the page, a quick flick back up (often on the way to the back button).
    let lastY = window.scrollY;
    let lastT = performance.now();
    let deepest = lastY;
    const onScroll = () => {
      const y = window.scrollY;
      const t = performance.now();
      deepest = Math.max(deepest, y);
      const speed = (lastY - y) / Math.max(t - lastT, 1); // px per ms, upwards
      if (ready() && deepest > window.innerHeight * 1.5 && speed > 2.5 && y < deepest - window.innerHeight) open("exit");
      lastY = y;
      lastT = t;
    };

    const fine = window.matchMedia("(pointer: fine)").matches;
    if (fine) document.addEventListener("mouseout", onMouseOut);
    else window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("mouseout", onMouseOut);
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname, open]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const { name, phone, errors } = checkContact(String(form.get("name") ?? ""), String(form.get("phone") ?? ""));
    setError(errors);
    if (errors.name || errors.phone) {
      (e.currentTarget.querySelector(errors.name ? "#tf-name" : "#tf-phone") as HTMLInputElement | null)?.focus();
      return;
    }

    const choice = String(form.get("trip") ?? "");
    const pkg = findTrip(choice);
    const service = choice === CAR.slug ? "cab" : pkg ? "package" : undefined;
    const details = {
      travelMonth: str(form.get("month")),
      adults: num(form.get("adults")),
      children: num(form.get("children")),
      fromCity: str(form.get("from")),
      hotel: str(form.get("hotel")),
      message: str(form.get("message")),
    };

    submitted.current = true;
    setBusy(true);
    saveContact(name, phone);
    const via = context.via;
    if (via) logClick(via.kind, "lead", pkg?.slug);
    const eventId = newEventId();
    const ref = await postLead(
      {
        source: via ? (via.kind === "call" ? "call_popup" : "whatsapp_popup") : "trip_form",
        trigger,
        name,
        phone,
        service,
        packageName: pkg?.name,
        packageSlug: pkg?.slug,
        page: window.location.pathname,
        ...details,
        consent: true,
        eventId,
        attribution: attributionForLead(),
      },
      4000,
    );
    if (ref) trackEvent("generate_lead", "Lead", { method: `trip_form_${trigger}` }, eventId);
    if (via?.kind === "call") {
      window.location.assign(via.href);
      setBusy(false);
      dialogRef.current?.close();
      return;
    }
    window.location.assign(
      whatsappLink(
        whatsappMessage(
          {
            name,
            trip: pkg?.name ?? (service === "cab" ? CAR.name : undefined),
            month: details.travelMonth,
            adults: details.adults,
            children: details.children,
            from: details.fromCity,
            hotel: details.hotel,
            message: details.message,
          },
          ref,
        ),
      ),
    );
    setBusy(false);
    dialogRef.current?.close();
  }

  /** A package from the list, Gangasagar, or the package of the button they tapped. */
  function findTrip(slug: string): TripOption | undefined {
    if (!slug) return undefined;
    if (slug === GANGASAGAR.slug) return GANGASAGAR;
    if (context.packageSlug === slug && context.packageName) return { slug, name: context.packageName };
    return trips.find((t) => t.slug === slug);
  }

  /** Skip: no form, straight to WhatsApp (mentioning the trip if one is chosen) or the dialer. */
  function skip() {
    submitted.current = true;
    const via = context.via;
    const choice = (dialogRef.current?.querySelector("#tf-trip") as HTMLSelectElement | null)?.value ?? "";
    const trip = choice === CAR.slug ? CAR.name : findTrip(choice)?.name;
    trackEvent("trip_form_skip", "Contact", { trigger, method: via?.kind ?? "whatsapp" });
    if (via) logClick(via.kind, "skipped", context.packageSlug);
    dialogRef.current?.close();
    window.location.assign(
      via ? via.href : whatsappLink(trip ? `Hi Holiday Planner, I'd like a plan and price for: ${trip}.` : "Hi Holiday Planner, I'd like to plan a trip."),
    );
  }

  function onClose() {
    if (submitted.current) return;
    trackEvent("trip_form_close", null, { trigger });
    if (context.via) logClick(context.via.kind, "closed", context.packageSlug);
  }

  const isGangasagar = context.packageSlug === GANGASAGAR.slug;
  const selected = context.service === "cab" ? CAR.slug : (context.packageSlug ?? "");
  const defaultMonth = isGangasagar ? months.find((m) => m.startsWith("Jan")) : undefined;
  const isCall = context.via?.kind === "call";
  const extraTrip = context.packageSlug && context.packageName && context.packageSlug !== GANGASAGAR.slug && !trips.some((t) => t.slug === context.packageSlug) ? { slug: context.packageSlug, name: context.packageName } : null;
  const title = context.via
    ? isCall
      ? "Before you call"
      : "Before we open WhatsApp"
    : trigger === "exit"
      ? "Before you go: get a free trip plan"
      : isGangasagar
        ? "Planning Gangasagar Mela 2027?"
        : context.service === "cab"
          ? "Need a car with driver?"
          : "Plan your trip with us";

  const field =
    "min-h-11 w-full min-w-0 rounded-xl border border-field bg-white outline-none focus:border-ink focus:ring-2 focus:ring-ink/15 px-4 text-base text-ink placeholder:text-[#8A847A] aria-[invalid=true]:border-[#B42318]";
  const label = "text-[15px] font-medium";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="tf-title"
      onClose={onClose}
      className="m-auto max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-[540px] overflow-y-auto rounded-[24px] bg-cream p-0 text-ink shadow-2xl backdrop:bg-black/55"
    >
      <form key={opens} onSubmit={submit} noValidate className="flex flex-col gap-3.5 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id="tf-title" className="font-serif text-[24px] leading-tight font-medium sm:text-[26px]">
            {title}
          </h2>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="-mt-1 -mr-2 grid size-11 shrink-0 place-items-center rounded-full text-2xl leading-none hover:bg-paper"
            aria-label="Close"
          >
            ×
          </button>
        </div>
        <p className="-mt-1 text-body">
          {isCall
            ? "Leave your number so we can call you back if the line is busy. A few trip details help us give you a price faster."
            : "Tell us a little and we’ll send a day-by-day plan and one clear price on WhatsApp."}
        </p>
        <TrustRow rating={rating} className="-mt-1" />

        <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-6">
          <div className="flex flex-col gap-1.5 col-span-2 sm:col-span-3">
            <label htmlFor="tf-name" className={label}>
              Your name
            </label>
            <input
              id="tf-name"
              name="name"
              defaultValue={saved?.name}
              autoComplete="name"
              required
              className={field}
              aria-invalid={Boolean(error.name)}
              aria-describedby={error.name ? "tf-name-err" : undefined}
            />
            {error.name ? (
              <p id="tf-name-err" className="text-sm text-[#B42318]">
                {error.name}
              </p>
            ) : null}
          </div>
          <div className="flex flex-col gap-1.5 col-span-2 sm:col-span-3">
            <label htmlFor="tf-phone" className={label}>
              Mobile number
            </label>
            <input
              id="tf-phone"
              name="phone"
              defaultValue={saved?.phone}
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder="98611 51591"
              required
              className={field}
              aria-invalid={Boolean(error.phone)}
              aria-describedby={error.phone ? "tf-phone-err" : undefined}
            />
            {error.phone ? (
              <p id="tf-phone-err" className="text-sm text-[#B42318]">
                {error.phone}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5 col-span-2 sm:col-span-6">
            <label htmlFor="tf-trip" className={label}>
              Which trip?
            </label>
            <select id="tf-trip" name="trip" defaultValue={selected} className={field}>
              <option value="">Not sure yet, help me choose</option>
              <option value={GANGASAGAR.slug}>{GANGASAGAR.name}</option>
              {extraTrip ? <option value={extraTrip.slug}>{extraTrip.name}</option> : null}
              {trips.map((t) => (
                <option key={t.slug} value={t.slug}>
                  {t.name}
                </option>
              ))}
              <option value={CAR.slug}>{CAR.name}</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5 col-span-1 sm:col-span-3">
            <label htmlFor="tf-month" className={label}>
              When?
            </label>
            <select id="tf-month" name="month" defaultValue={defaultMonth ?? ""} className={field}>
              <option value="">Not decided</option>
              {months.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5 col-span-1 sm:col-span-3">
            <label htmlFor="tf-from" className={label}>
              Travelling from
            </label>
            <input id="tf-from" name="from" autoComplete="address-level2" placeholder="City" className={field} />
          </div>

          <div className="flex flex-col gap-1.5 col-span-1 sm:col-span-3">
            <label htmlFor="tf-adults" className={label}>
              Adults
            </label>
            <input id="tf-adults" name="adults" type="number" inputMode="numeric" min={1} max={99} placeholder="2" className={field} />
          </div>
          <div className="flex flex-col gap-1.5 col-span-1 sm:col-span-3">
            <label htmlFor="tf-children" className={label}>
              Children <span className="font-normal text-soft">(under 12)</span>
            </label>
            <input id="tf-children" name="children" type="number" inputMode="numeric" min={0} max={99} placeholder="0" className={field} />
          </div>

          <fieldset className="col-span-2 flex flex-col gap-1.5 sm:col-span-6">
            <legend className={`${label} mb-1.5`}>Hotel</legend>
            <div className="flex flex-wrap gap-2">
              {["Any", ...HOTELS].map((h) => (
                <label key={h} className="cursor-pointer">
                  <input type="radio" name="hotel" value={h === "Any" ? "" : h} defaultChecked={h === "Any"} className="peer sr-only" />
                  <span className="inline-flex min-h-10 items-center rounded-full border border-field bg-white px-3.5 text-[15px] peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-ink/30">
                    {h}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-col gap-1.5 col-span-2 sm:col-span-6">
            <label htmlFor="tf-message" className={label}>
              Anything we should know?
            </label>
            <textarea
              id="tf-message"
              name="message"
              rows={2}
              maxLength={1000}
              placeholder="e.g. elderly parents, wheelchair, special darshan"
              className={`${field} py-3`}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-ink px-6 text-[17px] font-semibold text-white disabled:opacity-70"
        >
          {busy ? (isCall ? "Calling…" : "Opening WhatsApp…") : isCall ? "Continue to call" : "Get my plan on WhatsApp"}
        </button>
        <button
          type="button"
          onClick={skip}
          className="-mt-1 min-h-11 self-center px-3 text-[15px] font-medium text-soft underline underline-offset-4"
        >
          {isCall ? "Skip, just call" : "Skip, just open WhatsApp"}
        </button>
        <p className="text-[13px] text-soft">
          We use your details only to plan this trip.{" "}
          <a href="/privacy" className="underline">
            Privacy policy
          </a>
        </p>
      </form>
    </dialog>
  );
}
