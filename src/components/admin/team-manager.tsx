"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Check, Copy, KeyRound, MoreHorizontal, Pencil, ShieldCheck, UserPlus, UserRoundX, UserRoundCheck } from "lucide-react";
import { toast } from "sonner";
import { createUserAction, resetPasswordAction, updateUserAction } from "@/app/admin/actions/users";
import { formatPhone } from "@/lib/phone";
import { cn } from "@/lib/utils";
import { NameAvatar } from "./lead-badges";
import { PageHeader } from "./page-header";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Switch } from "./ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: "admin" | "sales";
  active: boolean;
  inRotation: boolean;
  telegramChatId: string | null;
  mustChangePassword: boolean;
  newCount: number;
  openCount: number;
};

type Role = TeamMember["role"];

/** Shows a temporary password once, with a copy button and a ready WhatsApp message. */
function PasswordReveal({ info, onClose }: { info: { name: string; email: string; password: string } | null; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  if (!info) return null;
  const loginUrl = typeof window !== "undefined" ? `${window.location.origin}/admin/login` : "/admin/login";
  const message = `Hi ${info.name.split(" ")[0]}, your Holiday Planner CRM login:\n${loginUrl}\nEmail: ${info.email}\nTemporary password: ${info.password}\nYou'll be asked to set your own password when you sign in.`;
  const copy = async () => {
    await navigator.clipboard.writeText(message);
    setCopied(true);
    toast.success("Copied. Paste it into WhatsApp.");
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Login ready for {info.name}</DialogTitle>
          <DialogDescription>Send these details privately. The password is shown only now; they must change it at first sign-in.</DialogDescription>
        </DialogHeader>
        <div className="bg-muted grid gap-1 rounded-lg p-4 font-mono text-sm">
          <span>Email: {info.email}</span>
          <span>
            Password: <strong>{info.password}</strong>
          </span>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Done
          </Button>
          <Button onClick={copy}>
            {copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy message"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function TeamManager({ members, currentUserId, newLeadCap }: { members: TeamMember[]; currentUserId: string; newLeadCap: number }) {
  const [pending, startTransition] = useTransition();
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState<{ name: string; email: string; phone: string; role: Role }>({ name: "", email: "", phone: "", role: "sales" });
  const [formError, setFormError] = useState("");
  const [reveal, setReveal] = useState<{ name: string; email: string; password: string } | null>(null);
  const [editing, setEditing] = useState<TeamMember | null>(null);
  const [edit, setEdit] = useState({ name: "", phone: "", telegramChatId: "" });
  const [confirmReset, setConfirmReset] = useState<TeamMember | null>(null);

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, success: string) =>
    startTransition(async () => {
      const res = await fn();
      if (res.ok) toast.success(success);
      else toast.error(res.error ?? "Something went wrong.");
    });

  const add = (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    startTransition(async () => {
      const res = await createUserAction(form);
      if (!res.ok) return setFormError(res.error);
      setAddOpen(false);
      setReveal({ name: form.name, email: form.email.trim().toLowerCase(), password: res.data.tempPassword });
      setForm({ name: "", email: "", phone: "", role: "sales" });
    });
  };

  const saveEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const id = editing.id;
    startTransition(async () => {
      const res = await updateUserAction({ id, ...edit });
      if (!res.ok) return void toast.error(res.error);
      toast.success("Saved");
      setEditing(null);
    });
  };

  const reset = (m: TeamMember) =>
    startTransition(async () => {
      const res = await resetPasswordAction(m.id);
      setConfirmReset(null);
      if (!res.ok) return void toast.error(res.error);
      setReveal({ name: m.name, email: m.email, password: res.data.tempPassword });
    });

  const admins = members.filter((m) => m.role === "admin" && m.active).length;

  return (
    <>
      <PageHeader
        title="Manage users"
        description="Add team members, choose what they can access, and turn access off when someone leaves."
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <UserPlus /> Add team member
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="gap-2 py-5">
          <CardHeader className="px-5">
            <CardTitle className="flex items-center gap-2 text-sm">
              <ShieldCheck className="size-4" /> Admin
            </CardTitle>
            <CardDescription>Everything: all leads, reports, import, playbooks, settings and Manage users.</CardDescription>
          </CardHeader>
        </Card>
        <Card className="gap-2 py-5">
          <CardHeader className="px-5">
            <CardTitle className="text-sm">Sales</CardTitle>
            <CardDescription>Leads, Due today, Add lead, Sales guide and their own numbers. No settings or user management.</CardDescription>
          </CardHeader>
        </Card>
      </div>

      <Card className="gap-4">
        <CardHeader>
          <CardTitle>Team members</CardTitle>
          <CardDescription>
            New leads go to the active sales rep in rotation with the fewest untouched New leads. Reps with {newLeadCap} or more are skipped.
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
                <TableHead className="text-center">Gets leads</TableHead>
                <TableHead className="text-center">Access</TableHead>
                <TableHead className="pr-6">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((m) => {
                const isMe = m.id === currentUserId;
                return (
                  <TableRow key={m.id} className={cn(!m.active && "opacity-60")}>
                    <TableCell className="pl-6">
                      <div className="flex items-center gap-3">
                        <NameAvatar name={m.name} className="size-8" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 font-medium">
                            {m.name}
                            {isMe ? <Badge variant="secondary">You</Badge> : null}
                            {m.mustChangePassword && m.active ? (
                              <Badge variant="outline" className="border-amber-200 bg-amber-50 text-amber-800">
                                Hasn&apos;t signed in yet
                              </Badge>
                            ) : null}
                          </div>
                          <div className="text-muted-foreground text-xs">
                            {m.email}
                            {m.phone ? ` · ${formatPhone(m.phone)}` : ""}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={m.role}
                        disabled={pending || isMe}
                        onValueChange={(v) => run(() => updateUserAction({ id: m.id, role: v as Role }), `${m.name} is now ${v === "admin" ? "an admin" : "sales"}`)}
                      >
                        <SelectTrigger size="sm" className="w-28" aria-label={`Role for ${m.name}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="sales">Sales</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className={cn("text-right tabular-nums", m.newCount >= newLeadCap && "text-destructive font-medium")}>{m.newCount}</TableCell>
                    <TableCell className="text-right tabular-nums">{m.openCount}</TableCell>
                    <TableCell className="text-center">
                      <Switch
                        checked={m.inRotation}
                        disabled={pending || !m.active}
                        onCheckedChange={(v) => run(() => updateUserAction({ id: m.id, inRotation: v }), v ? `${m.name} will get new leads` : `${m.name} won't get new leads`)}
                        aria-label={`${m.name} gets new leads`}
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      {m.active ? (
                        <Badge variant="outline" className="border-emerald-200 text-emerald-700">
                          Active
                        </Badge>
                      ) : (
                        <Badge variant="secondary">Turned off</Badge>
                      )}
                    </TableCell>
                    <TableCell className="pr-6 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${m.name}`} disabled={pending}>
                            <MoreHorizontal />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-52">
                          <DropdownMenuItem
                            onSelect={() => {
                              setEdit({ name: m.name, phone: m.phone ?? "", telegramChatId: m.telegramChatId ?? "" });
                              setEditing(m);
                            }}
                          >
                            <Pencil /> Edit details
                          </DropdownMenuItem>
                          {!isMe ? (
                            <DropdownMenuItem onSelect={() => setConfirmReset(m)}>
                              <KeyRound /> Reset password
                            </DropdownMenuItem>
                          ) : null}
                          {!isMe ? <DropdownMenuSeparator /> : null}
                          {!isMe && m.active ? (
                            <DropdownMenuItem
                              variant="destructive"
                              disabled={m.role === "admin" && admins <= 1}
                              onSelect={() => run(() => updateUserAction({ id: m.id, active: false }), `${m.name} can no longer sign in`)}
                            >
                              <UserRoundX /> Turn off access
                            </DropdownMenuItem>
                          ) : null}
                          {!isMe && !m.active ? (
                            <DropdownMenuItem onSelect={() => run(() => updateUserAction({ id: m.id, active: true }), `${m.name} can sign in again`)}>
                              <UserRoundCheck /> Turn access back on
                            </DropdownMenuItem>
                          ) : null}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add member */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <form onSubmit={add} noValidate className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Add a team member</DialogTitle>
              <DialogDescription>They sign in with this email. You&apos;ll get a temporary password to send them.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-2">
              <Label htmlFor="add-name">Name</Label>
              <Input id="add-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="off" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="add-email">Email (used to sign in)</Label>
                <Input id="add-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="off" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="add-phone">Mobile</Label>
                <Input id="add-phone" type="tel" inputMode="tel" placeholder="98611 51591" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
            </div>
            <div className="grid gap-2">
              <Label>Access</Label>
              <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v as Role })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sales">Sales — works leads</SelectItem>
                  <SelectItem value="admin">Admin — everything, including Manage users</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {formError ? (
              <p role="alert" className="text-destructive text-sm font-medium">
                {formError}
              </p>
            ) : null}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? "Adding…" : "Add and create login"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit details */}
      <Dialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <form onSubmit={saveEdit} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Edit {editing?.name}</DialogTitle>
              <DialogDescription>The sign-in email can&apos;t be changed here. To use a new email, add them again and turn this login off.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-2">
              <Label htmlFor="ed-name">Name</Label>
              <Input id="ed-name" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="ed-phone">Mobile</Label>
                <Input id="ed-phone" type="tel" value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="ed-tg">Telegram chat ID</Label>
                <Input id="ed-tg" placeholder="For new-lead alerts" value={edit.telegramChatId} onChange={(e) => setEdit({ ...edit, telegramChatId: e.target.value })} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                Save
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Confirm reset */}
      <Dialog open={confirmReset !== null} onOpenChange={(o) => !o && setConfirmReset(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset {confirmReset?.name}&apos;s password?</DialogTitle>
            <DialogDescription>Their current password stops working. You&apos;ll get a new temporary one to send them.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmReset(null)}>
              Cancel
            </Button>
            <Button disabled={pending} onClick={() => confirmReset && reset(confirmReset)}>
              Reset password
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <PasswordReveal info={reveal} onClose={() => setReveal(null)} />
    </>
  );
}
