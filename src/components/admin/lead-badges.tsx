import { CHANNEL_LABEL, STATUS_DOT, STATUS_LABEL, type Channel, type Status } from "./data";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Badge } from "./ui/badge";
import { cn } from "@/lib/utils";

export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  return (
    <Badge variant="outline" className={cn("gap-1.5 font-medium", className)}>
      <span className={cn("size-1.5 rounded-full", STATUS_DOT[status])} aria-hidden="true" />
      {STATUS_LABEL[status]}
    </Badge>
  );
}

export function ChannelBadge({ channel }: { channel: Channel }) {
  return (
    <Badge variant="secondary" className="font-normal">
      {CHANNEL_LABEL[channel]}
    </Badge>
  );
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export function NameAvatar({ name, className }: { name: string; className?: string }) {
  return (
    <Avatar className={cn("size-9", className)}>
      <AvatarFallback className="bg-secondary text-secondary-foreground">{initials(name)}</AvatarFallback>
    </Avatar>
  );
}
