"use client";

import { openTripForm } from "./TripForm";

/** Button that opens the trip form. */
export function PlanTripButton({ className, children = "Plan my trip" }: { className?: string; children?: React.ReactNode }) {
  return (
    <button type="button" onClick={() => openTripForm()} className={className}>
      {children}
    </button>
  );
}
