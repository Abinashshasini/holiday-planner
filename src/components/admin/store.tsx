"use client";

// Client-side store for the CRM UI while it is being connected to Postgres (Step 5).
// Starts with NO leads; the team list is real (from the database). Leads added here live in
// memory only and vanish on reload, until each screen is switched to server actions.

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  DEFAULT_SETTINGS,
  DEMO_PLAYBOOKS,
  OPEN_STATUSES,
  STATUS_LABEL,
  type Activity,
  type ActivityType,
  type Lead,
  type Playbook,
  type Rep,
  type Settings,
} from "./data";

/** The signed-in team member, passed in from the server (requireUser). */
export type SessionUser = { id: string; name: string; email: string; phone: string | null; role: Rep["role"]; inRotation: boolean };

/** Same options as createLead() on the server. */
export type AddLeadOptions = {
  assignTo?: string; // a rep id; otherwise the rotation picks
  answers?: Record<string, string>; // call-guide answers taken on the call (item id → value)
  answerLog?: string[]; // their timeline lines
  contacted?: { nextFollowUpAt: number }; // spoke to them already → Contacted
};

type Store = {
  now: number;
  me: Rep;
  reps: Rep[];
  leads: Lead[];
  activities: Activity[];
  playbooks: Playbook[];
  settings: Settings;
  repName: (id: string | null) => string;
  updateLead: (id: string, patch: Partial<Lead>, log?: { type: ActivityType; body: string }) => void;
  changeStatus: (lead: Lead, to: Lead["status"], patch?: Partial<Lead>, note?: string) => void;
  addActivity: (leadId: string, type: ActivityType, body: string) => void;
  addLead: (lead: Omit<Lead, "id" | "ref" | "createdAt" | "assignedTo" | "answers" | "chatReceived">, opts?: AddLeadOptions) => Lead;
  /** Saves a call-guide answer or task ticks ("" clears it). `log` is the timeline text. */
  setAnswer: (lead: Lead, itemId: string, log: string, value: string, mapsTo?: keyof Lead) => void;
  savePlaybooks: (pbs: Playbook[]) => void;
  saveReps: (reps: Rep[]) => void;
  saveSettings: (s: Settings) => void;
};

const Ctx = createContext<Store | null>(null);

let seq = 0;
const uid = (p: string) => `${p}-${Date.now().toString(36)}-${(seq++).toString(36)}`;

function StoreInner({ children, user, team }: { children: ReactNode; user: SessionUser; team: Rep[] }) {
  const [now] = useState(() => Date.now());
  const [leads, setLeads] = useState<Lead[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  // The signed-in user and the team are real (from the database); leads start empty.
  const meRep: Rep = { id: user.id, name: user.name, email: user.email, phone: user.phone ?? "", role: user.role, active: true, inRotation: user.inRotation };
  const meId = user.id;
  const [reps, setReps] = useState<Rep[]>(() => (team.some((r) => r.id === meId) ? team : [meRep, ...team]));
  const [playbooks, setPlaybooks] = useState<Playbook[]>(DEMO_PLAYBOOKS);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

  const me = reps.find((r) => r.id === meId) ?? meRep;

  const repName = useCallback(
    (id: string | null) => (id ? reps.find((r) => r.id === id)?.name ?? "Unknown" : "System"),
    [reps],
  );

  const addActivity = useCallback(
    (leadId: string, type: ActivityType, body: string) => {
      setActivities((a) => [{ id: uid("a"), leadId, actorId: meId, type, body, at: Date.now() }, ...a]);
    },
    [meId],
  );

  const updateLead = useCallback(
    (id: string, patch: Partial<Lead>, log?: { type: ActivityType; body: string }) => {
      setLeads((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)));
      if (log) addActivity(id, log.type, log.body);
    },
    [addActivity],
  );

  const changeStatus = useCallback(
    (lead: Lead, to: Lead["status"], patch: Partial<Lead> = {}, note?: string) => {
      const extra: Partial<Lead> = {};
      if (lead.status === "new" && to !== "new" && !lead.firstContactedAt) extra.firstContactedAt = Date.now();
      if (!OPEN_STATUSES.includes(to)) extra.nextFollowUpAt = undefined;
      updateLead(lead.id, { ...patch, ...extra, status: to }, {
        type: "status",
        body: `${STATUS_LABEL[lead.status]} → ${STATUS_LABEL[to]}${note ? ` · ${note}` : ""}`,
      });
    },
    [updateLead],
  );

  const addLead = useCallback<Store["addLead"]>(
    (input, opts = {}) => {
      // Assignment rule: fewest untouched New leads among active in-rotation reps, under the cap.
      const pool = reps.filter((r) => r.active && r.inRotation);
      const load = (rid: string) => leads.filter((l) => l.assignedTo === rid && l.status === "new").length;
      const under = pool.filter((r) => load(r.id) < settings.newLeadCap);
      const chosen = opts.assignTo ? reps.find((r) => r.id === opts.assignTo && r.active) : undefined;
      const pick = chosen ?? (under.length ? under : pool).sort((a, b) => load(a.id) - load(b.id))[0] ?? reps[0];
      const id = `L${2000 + leads.length}`;
      const at = Date.now();
      const answers = Object.fromEntries(Object.entries(opts.answers ?? {}).filter(([, v]) => v.trim()));
      const lead: Lead = {
        ...input,
        id,
        ref: `HP-2612-${String(100 + leads.length).padStart(4, "0")}`,
        createdAt: at,
        assignedTo: pick.id,
        answers,
        chatReceived: false,
        ...(opts.contacted ? { status: "contacted", firstContactedAt: at, nextFollowUpAt: opts.contacted.nextFollowUpAt } : {}),
      };
      setLeads((ls) => [lead, ...ls]);
      setActivities((a) => [
        ...(opts.contacted ? [{ id: uid("a"), leadId: id, actorId: meId, type: "status" as const, body: "New → Contacted (spoke to them when adding the lead)", at: at + 4 }] : []),
        ...(opts.answerLog?.length ? [{ id: uid("a"), leadId: id, actorId: meId, type: "answer" as const, body: `Call guide on the first call:\n${opts.answerLog.join("\n")}`, at: at + 3 }] : []),
        { id: uid("a"), leadId: id, actorId: null, type: "assign", body: chosen ? `Assigned to ${pick.name} (chosen when adding)` : `Assigned to ${pick.name} (fewest new leads)`, at: at + 1 },
        { id: uid("a"), leadId: id, actorId: meId, type: "created", body: input.channel === "manual" ? `Lead added manually${input.foundVia ? ` · found via ${input.foundVia}` : ""}` : "Lead imported from Meta Leads Center CSV", at },
        ...a,
      ]);
      return lead;
    },
    [leads, reps, settings.newLeadCap, meId],
  );

  const setAnswer = useCallback<Store["setAnswer"]>(
    (lead, itemId, log, value, mapsTo) => {
      const answers = { ...lead.answers };
      if (value) answers[itemId] = value;
      else delete answers[itemId];
      const patch: Partial<Lead> = { answers };
      if (mapsTo && value) Object.assign(patch, { [mapsTo]: ["adults", "children", "tripDays"].includes(mapsTo) ? Number(value) : value });
      updateLead(lead.id, patch, { type: "answer", body: log });
    },
    [updateLead],
  );

  const value = useMemo<Store>(
    () => ({
      now,
      me,
      reps,
      leads,
      activities,
      playbooks,
      settings,
      repName,
      updateLead,
      changeStatus,
      addActivity,
      addLead,
      setAnswer,
      savePlaybooks: setPlaybooks,
      saveReps: setReps,
      saveSettings: setSettings,
    }),
    [now, me, reps, leads, activities, playbooks, settings, repName, updateLead, changeStatus, addActivity, addLead, setAnswer],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

const noopSubscribe = () => () => {};

/** Renders children only in the browser, so demo times never mismatch during hydration. */
export function CrmStoreProvider({ children, user, team }: { children: ReactNode; user: SessionUser; team: Rep[] }) {
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  if (!hydrated) {
    return (
      <div className="flex min-h-svh items-center justify-center" role="status">
        <div className="text-muted-foreground flex items-center gap-3 text-sm">
          <span className="border-muted-foreground/30 border-t-foreground size-4 animate-spin rounded-full border-2" aria-hidden="true" />
          Loading CRM…
        </div>
      </div>
    );
  }
  return <StoreInner user={user} team={team}>{children}</StoreInner>;
}

export function useCrm(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useCrm must be used inside CrmStoreProvider");
  return s;
}
