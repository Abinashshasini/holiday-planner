"use client";

import { useState, type FormEvent } from "react";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import { fmtPhone, normalizePhone, type Rep, type Role } from "@/components/admin/data";
import { AdminOnly } from "@/components/admin/guards";
import { NameAvatar } from "@/components/admin/lead-badges";
import { PageHeader } from "@/components/admin/page-header";
import { useCrm } from "@/components/admin/store";
import { Badge } from "@/components/admin/ui/badge";
import { Button } from "@/components/admin/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/admin/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/admin/ui/dialog";
import { Input } from "@/components/admin/ui/input";
import { Label } from "@/components/admin/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/admin/ui/select";
import { Switch } from "@/components/admin/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/admin/ui/table";
import { cn } from "@/lib/utils";

export default function TeamPage() {
  const { reps, saveReps, leads, settings } = useCrm();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<{ name: string; email: string; phone: string; role: Role }>({ name: "", email: "", phone: "", role: "sales" });
  const [error, setError] = useState("");

  const patch = (id: string, p: Partial<Rep>) => saveReps(reps.map((r) => (r.id === id ? { ...r, ...p } : r)));

  const invite = (e: FormEvent) => {
    e.preventDefault();
    const phone = normalizePhone(form.phone);
    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email) || !phone) {
      setError("Enter a name, a valid email and a 10-digit mobile number.");
      return;
    }
    saveReps([...reps, { id: `u-${Date.now().toString(36)}`, name: form.name.trim(), email: form.email.trim(), phone, role: form.role, active: true, inRotation: form.role === "sales" }]);
    toast.success(`Invite sent to ${form.email.trim()}`);
    setForm({ name: "", email: "", phone: "", role: "sales" });
    setError("");
    setOpen(false);
  };

  return (
    <AdminOnly>
      <PageHeader
        title="Team"
        description="Who can sign in, and who receives new leads."
        actions={
          <Button onClick={() => setOpen(true)}>
            <UserPlus /> Invite member
          </Button>
        }
      />
      <Card className="gap-4">
        <CardHeader>
          <CardTitle>Members</CardTitle>
          <CardDescription>
            New leads go to the active rep in rotation with the fewest untouched New leads. Reps with {settings.newLeadCap} or more are skipped.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-6">Member</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="text-right">New</TableHead>
                <TableHead className="text-right">Open</TableHead>
                <TableHead>Telegram</TableHead>
                <TableHead className="text-center">Gets leads</TableHead>
                <TableHead className="pr-6 text-center">Can sign in</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reps.map((r) => {
                const newCount = leads.filter((l) => l.assignedTo === r.id && l.status === "new").length;
                const openCount = leads.filter((l) => l.assignedTo === r.id && !["booked", "lost", "junk"].includes(l.status)).length;
                return (
                  <TableRow key={r.id} className={cn(!r.active && "opacity-60")}>
                    <TableCell className="pl-6">
                      <div className="flex items-center gap-3">
                        <NameAvatar name={r.name} className="size-8" />
                        <div>
                          <div className="font-medium">{r.name}</div>
                          <div className="text-muted-foreground text-xs">
                            {r.email} · {fmtPhone(r.phone)}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={r.role === "admin" ? "default" : "secondary"}>{r.role === "admin" ? "Admin" : "Sales"}</Badge>
                    </TableCell>
                    <TableCell className={cn("text-right tabular-nums", newCount >= settings.newLeadCap && "text-destructive font-medium")}>{newCount}</TableCell>
                    <TableCell className="text-right tabular-nums">{openCount}</TableCell>
                    <TableCell>
                      {r.telegramChatId ? (
                        <Badge variant="outline" className="border-emerald-200 text-emerald-700">
                          Connected
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground text-xs">Not connected</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      <Switch checked={r.inRotation} disabled={!r.active} onCheckedChange={(v) => patch(r.id, { inRotation: v })} aria-label={`${r.name} gets new leads`} />
                    </TableCell>
                    <TableCell className="pr-6 text-center">
                      <Switch checked={r.active} onCheckedChange={(v) => patch(r.id, { active: v, inRotation: v ? r.inRotation : false })} aria-label={`${r.name} can sign in`} />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <form onSubmit={invite} noValidate className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Invite a team member</DialogTitle>
              <DialogDescription>They get an email to set their password.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-2">
              <Label htmlFor="inv-name">Name</Label>
              <Input id="inv-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="inv-email">Email</Label>
                <Input id="inv-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="inv-phone">Mobile</Label>
                <Input id="inv-phone" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
            </div>
            <div className="grid gap-2">
              <Label>Role</Label>
              <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v as Role })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sales">Sales — works their leads</SelectItem>
                  <SelectItem value="admin">Admin — everything, including settings</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {error ? (
              <p role="alert" className="text-destructive text-sm font-medium">
                {error}
              </p>
            ) : null}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Send invite</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AdminOnly>
  );
}
