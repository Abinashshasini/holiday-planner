"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import type { Settings } from "@/components/admin/data";
import { AdminOnly } from "@/components/admin/guards";
import { PageHeader } from "@/components/admin/page-header";
import { useCrm } from "@/components/admin/store";
import { Button } from "@/components/admin/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/admin/ui/card";
import { Input } from "@/components/admin/ui/input";
import { Label } from "@/components/admin/ui/label";
import { Textarea } from "@/components/admin/ui/textarea";

function Row({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <Card className="gap-0 py-0 md:grid md:grid-cols-[280px_minmax(0,1fr)]">
      <CardHeader className="border-b py-6 md:border-r md:border-b-0">
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5 py-6">{children}</CardContent>
    </Card>
  );
}

export default function SettingsPage() {
  const { settings, saveSettings } = useCrm();
  const [form, setForm] = useState<Settings>(settings);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setForm((f) => ({ ...f, [k]: v }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    saveSettings({ ...form, lostReasons: form.lostReasons.map((s) => s.trim()).filter(Boolean), junkReasons: form.junkReasons.map((s) => s.trim()).filter(Boolean) });
    toast.success("Settings saved");
  };

  return (
    <AdminOnly>
      <form onSubmit={submit} className="mx-auto grid w-full max-w-5xl gap-6">
        <PageHeader title="Settings" description="How the CRM assigns, alerts and messages." actions={<Button type="submit">Save changes</Button>} />

        <Row title="Alerts" description="Leads outside these hours wait for the 9:30 AM digest instead of an instant Telegram alert.">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="start">Business hours start (IST)</Label>
              <Input id="start" type="time" value={form.businessHoursStart} onChange={(e) => set("businessHoursStart", e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="end">Business hours end (IST)</Label>
              <Input id="end" type="time" value={form.businessHoursEnd} onChange={(e) => set("businessHoursEnd", e.target.value)} />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="tg">Telegram team group chat ID</Label>
            <Input id="tg" placeholder="-1001234567890" value={form.telegramGroupId} onChange={(e) => set("telegramGroupId", e.target.value)} />
            <p className="text-muted-foreground text-xs">New-lead alerts go to this group and to the assigned rep.</p>
          </div>
        </Row>

        <Row title="Assignment" description="Reps with this many untouched New leads are skipped by the rotation.">
          <div className="grid max-w-[200px] gap-2">
            <Label htmlFor="cap">New-lead cap per rep</Label>
            <Input id="cap" type="number" min={1} max={50} value={form.newLeadCap} onChange={(e) => set("newLeadCap", Math.max(1, Number(e.target.value) || 1))} />
          </div>
        </Row>

        <Row title="WhatsApp" description="The first message the WhatsApp button fills in. Placeholders: {name} {rep} {package} {ref}.">
          <div className="grid gap-2">
            <Label htmlFor="tpl">Message template</Label>
            <Textarea id="tpl" rows={3} value={form.whatsappTemplate} onChange={(e) => set("whatsappTemplate", e.target.value)} />
          </div>
          <p className="text-muted-foreground text-sm">
            The number shown on the website is edited in Sanity Studio (Site settings). The CRM uses <span className="text-foreground font-medium">{form.whatsappNumber}</span>.
          </p>
        </Row>

        <Row title="Reasons" description="Options shown when a lead is marked Lost or Junk. One per line.">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="lost">Lost reasons</Label>
              <Textarea id="lost" rows={6} value={form.lostReasons.join("\n")} onChange={(e) => set("lostReasons", e.target.value.split("\n"))} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="junk">Junk reasons</Label>
              <Textarea id="junk" rows={6} value={form.junkReasons.join("\n")} onChange={(e) => set("junkReasons", e.target.value.split("\n"))} />
            </div>
          </div>
        </Row>
      </form>
    </AdminOnly>
  );
}
