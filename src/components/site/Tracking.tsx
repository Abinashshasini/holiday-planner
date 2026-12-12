"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  attributionForLead,
  beacon,
  campaignSummary,
  captureAttribution,
  newEventId,
  trackEvent,
} from "./track";

/**
 * One small client component on every public page:
 * 1. remembers which ad or campaign link brought the visitor;
 * 2. on any WhatsApp or Call link, first asks for a name and mobile number (plan task 6.4) so the
 *    enquiry becomes a CRM lead with its campaign, then opens WhatsApp (with the lead's ref code in the
 *    message) or the phone's dialer. "Skip" goes straight through and only counts the click.
 * The page's links stay plain <a href> links, so everything still works without JavaScript.
 */

const CONTACT_KEY = "hp_contact";
type Pending = {
  kind: "whatsapp" | "call";
  href: string;
  packageName?: string;
  packageSlug?: string;
  service?: "package" | "cab";
};

function withRef(href: string, ref: string | null): string {
  if (!ref) return href;
  try {
    const url = new URL(href);
    const text = url.searchParams.get("text") ?? "Hi Holiday Planner";
    url.searchParams.set("text", `${text}\n\n(Ref: ${ref})`);
    return url.toString();
  } catch {
    return href;
  }
}

function savedContact(): { name: string; phone: string } | null {
  try {
    const c = JSON.parse(localStorage.getItem(CONTACT_KEY) ?? "null");
    return c && typeof c.name === "string" && typeof c.phone === "string"
      ? c
      : null;
  } catch {
    return null;
  }
}

async function postLead(
  body: Record<string, unknown>,
  timeoutMs: number,
): Promise<string | null> {
  try {
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true,
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { ref?: string | null };
    return json.ref ?? null;
  } catch {
    return null;
  }
}

/** Counts the tap and what happened: left their number, skipped, or closed the pop-up. */
function logClick(info: Pending, outcome: "lead" | "skipped" | "closed") {
  beacon("/api/click", {
    type: info.kind,
    outcome,
    page: window.location.pathname,
    packageSlug: info.packageSlug,
    ...campaignSummary(),
  });
}

/** Opens WhatsApp (with the ref code in the message) or the dialer. */
function go(info: Pending, ref: string | null) {
  window.location.assign(
    info.kind === "whatsapp" ? withRef(info.href, ref) : info.href,
  );
}

async function sendLead(
  info: Pending,
  name: string,
  phone: string,
  timeoutMs: number,
) {
  const eventId = newEventId();
  const ref = await postLead(
    {
      source: info.kind === "call" ? "call_popup" : "whatsapp_popup",
      name,
      phone,
      service: info.service,
      packageName: info.packageName,
      packageSlug: info.packageSlug,
      page: window.location.pathname,
      consent: true,
      eventId,
      attribution: attributionForLead(),
    },
    timeoutMs,
  );
  if (ref)
    trackEvent(
      "generate_lead",
      "Lead",
      { method: `${info.kind}_popup` },
      eventId,
    );
  return ref;
}

export default function Tracking() {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const resolved = useRef(false); // the visitor chose "Continue" or "Skip" (so closing isn't counted as "closed")
  const [pending, setPending] = useState<Pending | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ name?: string; phone?: string }>({});
  const [saved, setSaved] = useState<{ name: string; phone: string } | null>(null);
  const [opens, setOpens] = useState(0);

  const firstView = useRef(true);
  useEffect(() => {
    captureAttribution();
    // The Pixel counts the first page view itself; count later in-app navigations here.
    if (firstView.current) firstView.current = false;
    else
      (window as Window & { fbq?: (...a: unknown[]) => void }).fbq?.(
        "track",
        "PageView",
      );
  }, [pathname]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      )
        return;
      const a = (e.target as Element | null)?.closest?.(
        "a[href]",
      ) as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.href;

      const kind = href.startsWith("tel:")
        ? "call"
        : /^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)
          ? "whatsapp"
          : null;
      if (!kind) return;

      e.preventDefault();
      const info: Pending = {
        kind,
        href,
        packageName: a.dataset.packageName,
        packageSlug: a.dataset.packageSlug,
        service:
          a.dataset.service === "cab"
            ? "cab"
            : a.dataset.service === "package"
              ? "package"
              : undefined,
      };
      trackEvent(kind === "call" ? "call_click" : "whatsapp_click", "Contact", {
        method: kind,
      });

      // Asked once per browser: if they already gave their name and number, save this enquiry too
      // (it shows on the dashboard and alerts Telegram) and go straight to WhatsApp / the dialer.
      const known = savedContact();
      if (known) {
        logClick(info, "lead");
        void sendLead(info, known.name, known.phone, 2500).then((ref) => go(info, ref));
        return;
      }
      setSaved(null);
      setOpens((n) => n + 1); // fresh form each time, so the saved details show
      resolved.current = false;
      setPending(info);
      setError({});
      dialogRef.current?.showModal();
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!pending) return;
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const digits = String(form.get("phone") ?? "")
      .replace(/\D/g, "")
      .replace(/^(91|0)(?=\d{10}$)/, "");
    const errs: typeof error = {};
    if (name.length < 2) errs.name = "Please write your name.";
    if (!/^[6-9]\d{9}$/.test(digits))
      errs.phone = "Please write a 10-digit mobile number.";
    setError(errs);
    if (errs.name || errs.phone) return;

    resolved.current = true;
    logClick(pending, "lead");
    setBusy(true);
    try {
      localStorage.setItem(
        CONTACT_KEY,
        JSON.stringify({ name, phone: digits }),
      );
    } catch {}
    const ref = await sendLead(pending, name, digits, 4000);
    go(pending, ref);
    setBusy(false);

    dialogRef.current?.close();
  }

  function skip() {
    if (!pending) return;
    resolved.current = true;
    logClick(pending, "skipped");
    dialogRef.current?.close();
    go(pending, null);
  }

  function onDialogClose() {
    if (pending && !resolved.current) logClick(pending, "closed");
    setPending(null);
  }

  const isCall = pending?.kind === "call";
  const field =
    "min-h-12 w-full rounded-xl border border-line-strong bg-white px-4 text-base text-ink placeholder:text-[#8A847A] aria-[invalid=true]:border-[#B42318]";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="wa-title"
      onClose={onDialogClose}
      className="m-auto w-[calc(100%-2rem)] max-w-[420px] rounded-[24px] bg-cream p-0 text-ink shadow-2xl backdrop:bg-black/55"
    >
      <form
        key={opens}
        onSubmit={submit}
        noValidate
        className="flex flex-col gap-4 p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <h2
            id="wa-title"
            className="font-serif text-[26px] leading-tight font-medium"
          >
            {isCall ? "Before you call" : "Before we open WhatsApp"}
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
        <p className="text-body">
          {isCall
            ? "Leave your number so we can call you back if the line is busy or you get cut off. It takes 5 seconds."
            : "Leave your number so we can call you back if the chat doesn’t connect. It takes 5 seconds."}
        </p>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="wa-name" className="font-medium">
            Your name
          </label>
          <input
            id="wa-name"
            name="name"
            defaultValue={saved?.name}
            autoComplete="name"
            autoFocus
            className={field}
            aria-invalid={Boolean(error.name)}
            aria-describedby={error.name ? "wa-name-err" : undefined}
          />
          {error.name ? (
            <p id="wa-name-err" className="text-sm text-[#B42318]">
              {error.name}
            </p>
          ) : null}
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="wa-phone" className="font-medium">
            Mobile number
          </label>
          <input
            id="wa-phone"
            name="phone"
            defaultValue={saved?.phone}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="98611 51591"
            className={field}
            aria-invalid={Boolean(error.phone)}
            aria-describedby={error.phone ? "wa-phone-err" : undefined}
          />
          {error.phone ? (
            <p id="wa-phone-err" className="text-sm text-[#B42318]">
              {error.phone}
            </p>
          ) : null}
        </div>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-ink px-6 text-[17px] font-semibold text-white disabled:opacity-70"
        >
          {busy
            ? isCall
              ? "Calling…"
              : "Opening WhatsApp…"
            : isCall
              ? "Continue to call"
              : "Continue to WhatsApp"}
        </button>
        <button
          type="button"
          onClick={skip}
          className="min-h-11 self-center px-3 text-[15px] font-medium text-soft underline underline-offset-4"
        >
          {isCall ? "Skip, just call" : "Skip, just open WhatsApp"}
        </button>
        <p className="text-[13px] text-soft">
          We use your number only to help with this trip.{" "}
          <a href="/privacy" className="underline">
            Privacy policy
          </a>
        </p>
      </form>
    </dialog>
  );
}
