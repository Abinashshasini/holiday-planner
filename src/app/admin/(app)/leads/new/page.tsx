"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { FOUND_VIA, PACKAGES, TRIP_TYPES, fmtDateTime, normalizePhone } from "@/components/admin/data";
import { PageHeader } from "@/components/admin/page-header";
import { useCrm } from "@/components/admin/store";
import { Button } from "@/components/admin/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/admin/ui/card";
import { Input } from "@/components/admin/ui/input";
import { Label } from "@/components/admin/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/admin/ui/select";
import { Separator } from "@/components/admin/ui/separator";
import { Textarea } from "@/components/admin/ui/textarea";

const THIRTY_DAYS = 30 * 86_400_000;

function Pick({ id, label, value, onChange, options, placeholder, error }: { id: string; label: string; value: string; onChange: (v: string) => void; options: string[]; placeholder: string; error?: string }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} className="w-full" aria-invalid={Boolean(error)}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o} value={o}>
              {o}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
    </div>
  );
}

export default function NewLeadPage() {
  const router = useRouter();
  const { leads, addLead, now, repName } = useCrm();
  const [f, setF] = useState({ name: "", phone: "", foundVia: "", packageName: "", tripType: "", travelMonth: "", groupSize: "", budget: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }));

  const e164 = normalizePhone(f.phone);
  const dup = e164 ? leads.find((l) => l.phone === e164 && now - l.createdAt < THIRTY_DAYS) : undefined;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (f.name.trim().length < 2) errs.name = "Enter the customer's name.";
    if (!e164) errs.phone = "Enter a valid 10-digit Indian mobile number.";
    if (!f.foundVia) errs.foundVia = "Choose how they found us — this is how calls get a source.";
    setErrors(errs);
    if (Object.keys(errs).length || !e164) return;
    const lead = addLead({
      channel: "manual",
      status: "new",
      name: f.name.trim(),
      phone: e164,
      foundVia: f.foundVia,
      packageName: f.packageName || undefined,
      tripType: f.tripType || undefined,
      travelMonth: f.travelMonth || undefined,
      groupSize: f.groupSize || undefined,
      budget: f.budget || undefined,
      message: f.message || undefined,
      attribution: {},
    });
    toast.success(`Lead added and assigned to ${repName(lead.assignedTo)}`);
    router.push(`/admin/leads/${lead.id}`);
  };

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6">
      <PageHeader title="Add a lead" description="For phone calls, walk-ins and referrals. It's assigned to a salesperson automatically." />
      <form onSubmit={submit} noValidate>
        <Card>
          <CardHeader>
            <CardTitle>Customer</CardTitle>
            <CardDescription>Name, number and where they heard about us.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={f.name} onChange={(e) => set("name")(e.target.value)} aria-invalid={Boolean(errors.name)} autoComplete="off" />
                {errors.name ? <p className="text-destructive text-sm">{errors.name}</p> : null}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="phone">Mobile number</Label>
                <Input id="phone" type="tel" inputMode="tel" placeholder="98611 51591" value={f.phone} onChange={(e) => set("phone")(e.target.value)} aria-invalid={Boolean(errors.phone)} />
                {errors.phone ? <p className="text-destructive text-sm">{errors.phone}</p> : null}
              </div>
            </div>
            {dup ? (
              <div role="status" className="flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <p>
                  This number already enquired on {fmtDateTime(dup.createdAt)} as <strong>{dup.name}</strong>.{" "}
                  <Link href={`/admin/leads/${dup.id}`} className="font-medium underline">
                    Open that lead
                  </Link>{" "}
                  instead of adding a new one.
                </p>
              </div>
            ) : null}
            <Pick id="found" label="How did they find us?" value={f.foundVia} onChange={set("foundVia")} options={FOUND_VIA} placeholder="Choose one" error={errors.foundVia} />

            <Separator />

            <div className="grid gap-1">
              <h3 className="font-semibold">Trip</h3>
              <p className="text-muted-foreground text-sm">Fill what you know; the call guide asks for the rest.</p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Pick id="pkg" label="Package" value={f.packageName} onChange={set("packageName")} options={PACKAGES} placeholder="Not decided" />
              <Pick id="trip" label="Trip type" value={f.tripType} onChange={set("tripType")} options={TRIP_TYPES} placeholder="Not set" />
              <div className="grid gap-2">
                <Label htmlFor="month">Travel month</Label>
                <Input id="month" placeholder="January" value={f.travelMonth} onChange={(e) => set("travelMonth")(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="group">Group size</Label>
                <Input id="group" placeholder="2 adults, 1 child" value={f.groupSize} onChange={(e) => set("groupSize")(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="budget">Budget per person</Label>
                <Input id="budget" placeholder="₹10,000" value={f.budget} onChange={(e) => set("budget")(e.target.value)} />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" placeholder="Anything they asked for" value={f.message} onChange={(e) => set("message")(e.target.value)} />
            </div>
          </CardContent>
          <CardFooter className="justify-end gap-2 border-t">
            <Button asChild variant="outline">
              <Link href="/admin/leads">Cancel</Link>
            </Button>
            <Button type="submit">Add lead</Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
