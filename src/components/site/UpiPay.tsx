"use client";

import { useState } from "react";
import { UPI_ID, UPI_NAME, upiLink } from "./data";

/** QR for upiLink(), drawn ahead of time so no QR library ships. Regenerate if UPI_ID or UPI_NAME changes. */
const QR_SIZE = 33;
const QR_PATH = "M0 0h7v1h-7zM8 0h2v1h-2zM15 0h3v1h-3zM23 0h1v1h-1zM26 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM10 1h2v1h-2zM18 1h4v1h-4zM26 1h1v1h-1zM32 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM10 2h2v1h-2zM13 2h1v1h-1zM15 2h10v1h-10zM26 2h1v1h-1zM28 2h3v1h-3zM32 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM8 3h1v1h-1zM10 3h1v1h-1zM14 3h3v1h-3zM19 3h1v1h-1zM22 3h1v1h-1zM24 3h1v1h-1zM26 3h1v1h-1zM28 3h3v1h-3zM32 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM8 4h2v1h-2zM11 4h1v1h-1zM14 4h1v1h-1zM18 4h1v1h-1zM22 4h3v1h-3zM26 4h1v1h-1zM28 4h3v1h-3zM32 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h1v1h-1zM12 5h3v1h-3zM17 5h4v1h-4zM26 5h1v1h-1zM32 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h1v1h-1zM24 6h1v1h-1zM26 6h7v1h-7zM8 7h2v1h-2zM14 7h1v1h-1zM16 7h6v1h-6zM23 7h2v1h-2zM0 8h1v1h-1zM4 8h1v1h-1zM6 8h3v1h-3zM11 8h2v1h-2zM17 8h1v1h-1zM20 8h3v1h-3zM25 8h5v1h-5zM32 8h1v1h-1zM1 9h5v1h-5zM10 9h2v1h-2zM13 9h2v1h-2zM16 9h1v1h-1zM18 9h1v1h-1zM20 9h1v1h-1zM23 9h3v1h-3zM27 9h1v1h-1zM30 9h1v1h-1zM1 10h1v1h-1zM5 10h3v1h-3zM9 10h4v1h-4zM15 10h1v1h-1zM18 10h1v1h-1zM21 10h4v1h-4zM26 10h4v1h-4zM31 10h1v1h-1zM0 11h1v1h-1zM3 11h3v1h-3zM10 11h2v1h-2zM14 11h4v1h-4zM21 11h3v1h-3zM25 11h1v1h-1zM27 11h2v1h-2zM32 11h1v1h-1zM1 12h1v1h-1zM3 12h1v1h-1zM5 12h3v1h-3zM9 12h9v1h-9zM20 12h1v1h-1zM22 12h1v1h-1zM24 12h1v1h-1zM26 12h1v1h-1zM28 12h1v1h-1zM32 12h1v1h-1zM1 13h2v1h-2zM4 13h2v1h-2zM9 13h3v1h-3zM16 13h3v1h-3zM22 13h4v1h-4zM27 13h1v1h-1zM30 13h1v1h-1zM0 14h5v1h-5zM6 14h2v1h-2zM10 14h4v1h-4zM15 14h3v1h-3zM20 14h1v1h-1zM22 14h2v1h-2zM27 14h1v1h-1zM29 14h1v1h-1zM31 14h1v1h-1zM3 15h2v1h-2zM7 15h2v1h-2zM10 15h1v1h-1zM12 15h3v1h-3zM17 15h1v1h-1zM21 15h3v1h-3zM25 15h1v1h-1zM27 15h2v1h-2zM31 15h1v1h-1zM1 16h2v1h-2zM4 16h1v1h-1zM6 16h1v1h-1zM9 16h2v1h-2zM13 16h3v1h-3zM17 16h1v1h-1zM20 16h5v1h-5zM26 16h3v1h-3zM32 16h1v1h-1zM1 17h2v1h-2zM9 17h1v1h-1zM12 17h1v1h-1zM15 17h2v1h-2zM18 17h1v1h-1zM23 17h1v1h-1zM27 17h1v1h-1zM31 17h1v1h-1zM2 18h2v1h-2zM5 18h3v1h-3zM10 18h1v1h-1zM14 18h3v1h-3zM20 18h1v1h-1zM22 18h2v1h-2zM25 18h2v1h-2zM3 19h3v1h-3zM7 19h1v1h-1zM10 19h4v1h-4zM17 19h3v1h-3zM21 19h1v1h-1zM23 19h1v1h-1zM26 19h1v1h-1zM29 19h1v1h-1zM1 20h2v1h-2zM6 20h1v1h-1zM9 20h1v1h-1zM12 20h1v1h-1zM15 20h1v1h-1zM17 20h1v1h-1zM19 20h4v1h-4zM24 20h1v1h-1zM26 20h1v1h-1zM28 20h2v1h-2zM0 21h1v1h-1zM4 21h2v1h-2zM7 21h2v1h-2zM10 21h2v1h-2zM13 21h1v1h-1zM16 21h1v1h-1zM21 21h1v1h-1zM23 21h1v1h-1zM25 21h1v1h-1zM27 21h1v1h-1zM29 21h1v1h-1zM2 22h3v1h-3zM6 22h1v1h-1zM9 22h1v1h-1zM11 22h5v1h-5zM17 22h1v1h-1zM20 22h5v1h-5zM26 22h1v1h-1zM28 22h4v1h-4zM2 23h1v1h-1zM4 23h1v1h-1zM8 23h1v1h-1zM11 23h1v1h-1zM14 23h6v1h-6zM21 23h1v1h-1zM25 23h1v1h-1zM27 23h3v1h-3zM0 24h2v1h-2zM6 24h2v1h-2zM11 24h1v1h-1zM13 24h1v1h-1zM15 24h1v1h-1zM17 24h1v1h-1zM19 24h1v1h-1zM21 24h2v1h-2zM24 24h6v1h-6zM8 25h3v1h-3zM13 25h1v1h-1zM15 25h2v1h-2zM21 25h1v1h-1zM23 25h2v1h-2zM28 25h1v1h-1zM31 25h1v1h-1zM0 26h7v1h-7zM8 26h1v1h-1zM11 26h2v1h-2zM15 26h1v1h-1zM17 26h2v1h-2zM20 26h3v1h-3zM24 26h1v1h-1zM26 26h1v1h-1zM28 26h4v1h-4zM0 27h1v1h-1zM6 27h1v1h-1zM9 27h3v1h-3zM14 27h5v1h-5zM21 27h2v1h-2zM24 27h1v1h-1zM28 27h2v1h-2zM32 27h1v1h-1zM0 28h1v1h-1zM2 28h3v1h-3zM6 28h1v1h-1zM8 28h1v1h-1zM12 28h1v1h-1zM14 28h2v1h-2zM17 28h3v1h-3zM21 28h2v1h-2zM24 28h5v1h-5zM31 28h2v1h-2zM0 29h1v1h-1zM2 29h3v1h-3zM6 29h1v1h-1zM9 29h1v1h-1zM12 29h3v1h-3zM16 29h1v1h-1zM21 29h1v1h-1zM23 29h1v1h-1zM25 29h2v1h-2zM28 29h2v1h-2zM0 30h1v1h-1zM2 30h3v1h-3zM6 30h1v1h-1zM9 30h1v1h-1zM12 30h1v1h-1zM14 30h2v1h-2zM20 30h1v1h-1zM24 30h5v1h-5zM0 31h1v1h-1zM6 31h1v1h-1zM9 31h1v1h-1zM15 31h1v1h-1zM17 31h2v1h-2zM21 31h2v1h-2zM24 31h1v1h-1zM0 32h7v1h-7zM8 32h1v1h-1zM10 32h3v1h-3zM14 32h2v1h-2zM17 32h1v1h-1zM19 32h6v1h-6zM26 32h3v1h-3zM30 32h1v1h-1zM32 32h1v1h-1z";

function UpiQr({ className }: { className?: string }) {
  return (
    <svg viewBox={`-2 -2 ${QR_SIZE + 4} ${QR_SIZE + 4}`} className={className} role="img" aria-label={`UPI QR code for ${UPI_ID}`} shapeRendering="crispEdges">
      <rect x={-2} y={-2} width={QR_SIZE + 4} height={QR_SIZE + 4} fill="#fff" />
      <path d={QR_PATH} fill="#1F1A14" />
    </svg>
  );
}

/** "Pay advance" column in the site footer: QR, UPI ID with copy, and a UPI-app button on phones. */
export function UpiPay() {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(UPI_ID);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the ID is still on screen to copy by hand */
    }
  }

  return (
    <section id="pay" aria-labelledby="pay-title" className="scroll-mt-24">
      <h2 id="pay-title" className="mb-3 text-sm font-semibold tracking-wide text-white uppercase">
        Pay advance by UPI
      </h2>
      <div className="flex items-start gap-4">
        <div className="shrink-0 rounded-lg bg-white p-1.5">
          <UpiQr className="size-24" />
        </div>
        <div className="flex min-w-0 flex-col gap-2 text-[15px]">
          <span className="font-semibold break-all text-white">{UPI_ID}</span>
          <span className="text-sm">{UPI_NAME}</span>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={copy} className="rounded-md border border-white/25 px-2.5 py-1 text-sm font-semibold text-white hover:bg-white/10">
              {copied ? "Copied" : "Copy ID"}
            </button>
            <a href={upiLink} className="rounded-md bg-white px-2.5 py-1 text-sm font-semibold text-ink md:hidden">
              Pay with UPI app
            </a>
          </div>
        </div>
      </div>
      <p role="status" className="sr-only">
        {copied ? "UPI ID copied" : ""}
      </p>
      <p className="mt-3 text-sm">Pay only after we confirm your booking on WhatsApp, then send us the screenshot.</p>
    </section>
  );
}
