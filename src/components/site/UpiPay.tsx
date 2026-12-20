"use client";

import { useState } from "react";
import { UPI_ID, UPI_NAME, upiLink } from "./data";

/** QR for upiLink(), drawn ahead of time so no QR library ships. Regenerate if UPI_ID or UPI_NAME changes. */
const QR_SIZE = 37;
const QR_PATH = "M0 0h7v1h-7zM8 0h1v1h-1zM11 0h2v1h-2zM14 0h3v1h-3zM18 0h1v1h-1zM20 0h1v1h-1zM24 0h2v1h-2zM30 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h6v1h-6zM17 1h1v1h-1zM19 1h1v1h-1zM26 1h1v1h-1zM28 1h1v1h-1zM30 1h1v1h-1zM36 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM8 2h2v1h-2zM11 2h3v1h-3zM18 2h1v1h-1zM21 2h2v1h-2zM25 2h3v1h-3zM30 2h1v1h-1zM32 2h3v1h-3zM36 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM13 3h2v1h-2zM16 3h3v1h-3zM20 3h1v1h-1zM25 3h2v1h-2zM30 3h1v1h-1zM32 3h3v1h-3zM36 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM8 4h2v1h-2zM11 4h1v1h-1zM14 4h1v1h-1zM17 4h1v1h-1zM19 4h1v1h-1zM21 4h1v1h-1zM24 4h1v1h-1zM26 4h1v1h-1zM28 4h1v1h-1zM30 4h1v1h-1zM32 4h3v1h-3zM36 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM11 5h1v1h-1zM21 5h3v1h-3zM25 5h1v1h-1zM30 5h1v1h-1zM36 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h1v1h-1zM24 6h1v1h-1zM26 6h1v1h-1zM28 6h1v1h-1zM30 6h7v1h-7zM10 7h1v1h-1zM14 7h1v1h-1zM16 7h1v1h-1zM18 7h3v1h-3zM23 7h1v1h-1zM25 7h4v1h-4zM0 8h1v1h-1zM3 8h6v1h-6zM10 8h1v1h-1zM14 8h1v1h-1zM16 8h2v1h-2zM19 8h2v1h-2zM22 8h1v1h-1zM24 8h1v1h-1zM26 8h1v1h-1zM29 8h1v1h-1zM32 8h1v1h-1zM34 8h3v1h-3zM0 9h5v1h-5zM7 9h1v1h-1zM11 9h1v1h-1zM14 9h1v1h-1zM17 9h3v1h-3zM23 9h3v1h-3zM27 9h1v1h-1zM29 9h1v1h-1zM31 9h2v1h-2zM34 9h1v1h-1zM0 10h3v1h-3zM6 10h1v1h-1zM11 10h1v1h-1zM13 10h1v1h-1zM17 10h1v1h-1zM20 10h2v1h-2zM23 10h3v1h-3zM27 10h3v1h-3zM31 10h3v1h-3zM36 10h1v1h-1zM0 11h1v1h-1zM8 11h1v1h-1zM11 11h5v1h-5zM17 11h1v1h-1zM20 11h1v1h-1zM22 11h2v1h-2zM27 11h1v1h-1zM30 11h2v1h-2zM33 11h4v1h-4zM0 12h2v1h-2zM4 12h1v1h-1zM6 12h1v1h-1zM8 12h3v1h-3zM12 12h1v1h-1zM17 12h1v1h-1zM23 12h1v1h-1zM26 12h1v1h-1zM28 12h3v1h-3zM34 12h3v1h-3zM0 13h1v1h-1zM3 13h3v1h-3zM7 13h3v1h-3zM15 13h2v1h-2zM18 13h1v1h-1zM23 13h3v1h-3zM27 13h3v1h-3zM32 13h1v1h-1zM34 13h2v1h-2zM1 14h1v1h-1zM6 14h4v1h-4zM15 14h1v1h-1zM17 14h3v1h-3zM21 14h2v1h-2zM24 14h1v1h-1zM27 14h2v1h-2zM30 14h1v1h-1zM34 14h1v1h-1zM36 14h1v1h-1zM2 15h1v1h-1zM5 15h1v1h-1zM8 15h2v1h-2zM11 15h2v1h-2zM14 15h1v1h-1zM16 15h1v1h-1zM19 15h1v1h-1zM22 15h3v1h-3zM28 15h1v1h-1zM32 15h1v1h-1zM34 15h1v1h-1zM0 16h1v1h-1zM2 16h2v1h-2zM6 16h3v1h-3zM11 16h1v1h-1zM14 16h2v1h-2zM20 16h8v1h-8zM29 16h2v1h-2zM34 16h3v1h-3zM0 17h1v1h-1zM4 17h1v1h-1zM8 17h1v1h-1zM11 17h2v1h-2zM16 17h1v1h-1zM19 17h3v1h-3zM27 17h1v1h-1zM29 17h1v1h-1zM31 17h1v1h-1zM34 17h1v1h-1zM0 18h1v1h-1zM3 18h2v1h-2zM6 18h2v1h-2zM9 18h2v1h-2zM13 18h7v1h-7zM21 18h8v1h-8zM31 18h1v1h-1zM33 18h2v1h-2zM36 18h1v1h-1zM0 19h1v1h-1zM3 19h3v1h-3zM7 19h3v1h-3zM13 19h1v1h-1zM15 19h1v1h-1zM18 19h2v1h-2zM22 19h2v1h-2zM25 19h1v1h-1zM28 19h2v1h-2zM33 19h1v1h-1zM35 19h2v1h-2zM0 20h1v1h-1zM2 20h2v1h-2zM5 20h2v1h-2zM8 20h1v1h-1zM11 20h1v1h-1zM13 20h5v1h-5zM19 20h1v1h-1zM23 20h1v1h-1zM27 20h1v1h-1zM29 20h5v1h-5zM35 20h2v1h-2zM0 21h2v1h-2zM3 21h3v1h-3zM8 21h1v1h-1zM11 21h2v1h-2zM15 21h1v1h-1zM18 21h3v1h-3zM22 21h3v1h-3zM27 21h1v1h-1zM29 21h1v1h-1zM31 21h2v1h-2zM35 21h1v1h-1zM1 22h4v1h-4zM6 22h1v1h-1zM10 22h1v1h-1zM12 22h4v1h-4zM17 22h1v1h-1zM21 22h3v1h-3zM27 22h2v1h-2zM30 22h1v1h-1zM32 22h5v1h-5zM0 23h1v1h-1zM2 23h2v1h-2zM8 23h2v1h-2zM11 23h2v1h-2zM17 23h1v1h-1zM19 23h1v1h-1zM22 23h2v1h-2zM26 23h1v1h-1zM30 23h1v1h-1zM34 23h1v1h-1zM36 23h1v1h-1zM2 24h1v1h-1zM5 24h6v1h-6zM15 24h1v1h-1zM18 24h3v1h-3zM23 24h2v1h-2zM26 24h1v1h-1zM29 24h3v1h-3zM33 24h1v1h-1zM36 24h1v1h-1zM0 25h6v1h-6zM9 25h1v1h-1zM12 25h2v1h-2zM16 25h2v1h-2zM21 25h3v1h-3zM25 25h1v1h-1zM28 25h2v1h-2zM32 25h4v1h-4zM0 26h3v1h-3zM4 26h4v1h-4zM9 26h4v1h-4zM15 26h3v1h-3zM19 26h1v1h-1zM25 26h1v1h-1zM27 26h2v1h-2zM30 26h7v1h-7zM0 27h1v1h-1zM2 27h1v1h-1zM4 27h1v1h-1zM7 27h1v1h-1zM10 27h1v1h-1zM12 27h2v1h-2zM15 27h1v1h-1zM19 27h1v1h-1zM22 27h1v1h-1zM24 27h1v1h-1zM28 27h1v1h-1zM30 27h2v1h-2zM33 27h3v1h-3zM0 28h1v1h-1zM2 28h1v1h-1zM4 28h1v1h-1zM6 28h1v1h-1zM8 28h3v1h-3zM12 28h3v1h-3zM22 28h2v1h-2zM25 28h12v1h-12zM8 29h2v1h-2zM11 29h1v1h-1zM13 29h1v1h-1zM15 29h1v1h-1zM18 29h3v1h-3zM22 29h1v1h-1zM24 29h1v1h-1zM26 29h3v1h-3zM32 29h2v1h-2zM35 29h1v1h-1zM0 30h7v1h-7zM8 30h4v1h-4zM13 30h1v1h-1zM15 30h1v1h-1zM17 30h1v1h-1zM19 30h1v1h-1zM22 30h3v1h-3zM26 30h1v1h-1zM28 30h1v1h-1zM30 30h1v1h-1zM32 30h1v1h-1zM35 30h2v1h-2zM0 31h1v1h-1zM6 31h1v1h-1zM8 31h1v1h-1zM11 31h2v1h-2zM19 31h1v1h-1zM24 31h3v1h-3zM28 31h1v1h-1zM32 31h1v1h-1zM35 31h2v1h-2zM0 32h1v1h-1zM2 32h3v1h-3zM6 32h1v1h-1zM8 32h4v1h-4zM13 32h1v1h-1zM16 32h1v1h-1zM19 32h2v1h-2zM24 32h1v1h-1zM27 32h7v1h-7zM0 33h1v1h-1zM2 33h3v1h-3zM6 33h1v1h-1zM8 33h2v1h-2zM11 33h4v1h-4zM17 33h3v1h-3zM22 33h1v1h-1zM27 33h5v1h-5zM34 33h3v1h-3zM0 34h1v1h-1zM2 34h3v1h-3zM6 34h1v1h-1zM9 34h1v1h-1zM12 34h1v1h-1zM14 34h4v1h-4zM21 34h4v1h-4zM27 34h1v1h-1zM29 34h1v1h-1zM31 34h2v1h-2zM36 34h1v1h-1zM0 35h1v1h-1zM6 35h1v1h-1zM10 35h2v1h-2zM16 35h3v1h-3zM22 35h3v1h-3zM27 35h1v1h-1zM29 35h8v1h-8zM0 36h7v1h-7zM8 36h2v1h-2zM13 36h2v1h-2zM16 36h1v1h-1zM19 36h1v1h-1zM23 36h1v1h-1zM26 36h4v1h-4zM33 36h1v1h-1zM36 36h1v1h-1z";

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
      <h2 id="pay-title" className="mb-4 text-[13px] font-semibold tracking-[0.14em] text-white uppercase">
        Pay advance by UPI
      </h2>
      <div className="flex items-start gap-4">
        <div className="shrink-0 rounded-xl bg-white p-1.5">
          <UpiQr className="size-24 lg:size-20" />
        </div>
        <div className="flex min-w-0 flex-col gap-2 text-[15px]">
          <span className="font-semibold break-all text-white lg:text-[13px] lg:break-normal lg:whitespace-nowrap">{UPI_ID}</span>
          <span className="text-sm lg:text-[13px]">{UPI_NAME}</span>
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
