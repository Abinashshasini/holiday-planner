"use client";

import { useId } from "react";
import { fmtDateTime, istDay } from "./data";
import { useCrm } from "./store";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

function istAt(daysFromToday: number, hhmm: string, now: number): number {
  return new Date(`${istDay(now + daysFromToday * 86_400_000)}T${hhmm}:00+05:30`).getTime();
}

export function FollowUpPicker({ value, onChange }: { value: number | undefined; onChange: (ts: number) => void }) {
  const { now } = useCrm();
  const id = useId();
  const options = [
    { label: "In 1 hour", at: now + 3_600_000 },
    { label: "In 2 hours", at: now + 2 * 3_600_000 },
    { label: "Today 6 PM", at: istAt(0, "18:00", now) },
    { label: "Tomorrow 11 AM", at: istAt(1, "11:00", now) },
    { label: "In 2 days", at: istAt(2, "11:00", now) },
    { label: "Next week", at: istAt(7, "11:00", now) },
  ].filter((o) => o.at > now);

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Quick follow-up times">
        {options.map((o) => (
          <Button key={o.label} type="button" size="sm" variant={value === o.at ? "default" : "outline"} aria-pressed={value === o.at} onClick={() => onChange(o.at)}>
            {o.label}
          </Button>
        ))}
      </div>
      <div className="grid gap-2">
        <Label htmlFor={id}>Or pick a date and time</Label>
        <Input
          id={id}
          type="datetime-local"
          onChange={(e) => {
            const t = new Date(e.target.value).getTime();
            if (!Number.isNaN(t)) onChange(t);
          }}
        />
      </div>
      {value ? (
        <p className="text-muted-foreground text-sm">
          Follow-up: <span className="text-foreground font-medium">{fmtDateTime(value)}</span>
        </p>
      ) : null}
    </div>
  );
}
