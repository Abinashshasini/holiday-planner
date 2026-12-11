import { CHANNEL_LABEL, SERVICE_LABEL, STATUS_LABEL, type Playbook } from "./data";

export function describeConditions(pb: Playbook): string {
  const parts: string[] = [];
  if (pb.conditions.services?.length) parts.push(pb.conditions.services.map((sv) => SERVICE_LABEL[sv]).join(" or "));
  if (pb.conditions.channels.length) parts.push(pb.conditions.channels.map((c) => CHANNEL_LABEL[c]).join(" or "));
  if (pb.conditions.tripTypes.length) parts.push(`${pb.conditions.tripTypes.join(" or ")} trips`);
  if (pb.conditions.statuses.length) parts.push(`status ${pb.conditions.statuses.map((s) => STATUS_LABEL[s]).join(" or ")}`);
  return parts.length ? `Shows on leads with ${parts.join(", ")}` : "Shows on every lead";
}
