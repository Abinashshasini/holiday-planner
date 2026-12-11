"use client";

import Link from "next/link";
import { ContactActions } from "./contact-actions";
import { fmtDateTime, fmtPhone, leadSummary, timeAgo, type Lead } from "./data";
import { ChannelBadge, NameAvatar, StatusBadge } from "./lead-badges";
import { useCrm } from "./store";
import { cn } from "@/lib/utils";

/** One lead in a work list: who, what, when, and the two buttons that matter. */
export function LeadRow({ lead, note }: { lead: Lead; note?: string }) {
  const { now, me, repName } = useCrm();
  const overdue = lead.nextFollowUpAt !== undefined && lead.nextFollowUpAt < now;
  return (
    <li className="hover:bg-muted/40 flex items-center gap-3 px-4 py-3 transition-colors sm:px-6">
      <NameAvatar name={lead.name} className="hidden sm:flex" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <Link href={`/admin/leads/${lead.id}`} className="truncate font-medium hover:underline">
            {lead.name}
          </Link>
          <StatusBadge status={lead.status} />
          {note ? <span className="text-xs font-medium text-amber-700">{note}</span> : null}
        </div>
        <div className="text-muted-foreground mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          <span className="text-foreground/80 max-w-[260px] truncate">{leadSummary(lead) ?? "No package yet"}</span>
          <span aria-hidden="true">·</span>
          <ChannelBadge channel={lead.channel} />
          <span>{timeAgo(lead.createdAt, now)}</span>
          {me.role === "admin" ? (
            <>
              <span aria-hidden="true">·</span>
              <span>{repName(lead.assignedTo)}</span>
            </>
          ) : null}
          <span className="hidden md:inline" aria-hidden="true">·</span>
          <span className="hidden md:inline">{fmtPhone(lead.phone)}</span>
        </div>
        {lead.nextFollowUpAt !== undefined ? (
          <div className={cn("mt-1 text-xs font-medium", overdue ? "text-destructive" : "text-foreground/80")}>
            {overdue ? "Overdue · " : "Follow up · "}
            {fmtDateTime(lead.nextFollowUpAt)}
          </div>
        ) : null}
      </div>
      <ContactActions lead={lead} compact />
    </li>
  );
}
