"use client";

import { MessageCircle, Phone } from "lucide-react";
import { fillTemplate, type Lead } from "./data";
import { useCrm } from "./store";
import { Button } from "./ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";

export function waLink(phone: string, text: string): string {
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

/** Call + WhatsApp. `compact` = icon buttons for lists. */
export function ContactActions({ lead, compact = false, onCall }: { lead: Lead; compact?: boolean; onCall?: () => void }) {
  const { settings, me, addActivity } = useCrm();
  const text = fillTemplate(settings.whatsappTemplate, lead, me.name);
  const call = () => {
    addActivity(lead.id, "call", "Call started");
    onCall?.();
  };
  const wa = () => addActivity(lead.id, "whatsapp", "WhatsApp opened with template");

  if (compact) {
    return (
      <div className="flex shrink-0 gap-1.5">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button asChild variant="outline" size="icon-sm" aria-label={`Call ${lead.name}`}>
              <a href={`tel:${lead.phone}`} onClick={call}>
                <Phone />
              </a>
            </Button>
          </TooltipTrigger>
          <TooltipContent>Call</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button asChild variant="outline" size="icon-sm" aria-label={`WhatsApp ${lead.name}`} className="text-emerald-700 hover:text-emerald-800">
              <a href={waLink(lead.phone, text)} target="_blank" rel="noopener noreferrer" onClick={wa}>
                <MessageCircle />
              </a>
            </Button>
          </TooltipTrigger>
          <TooltipContent>WhatsApp</TooltipContent>
        </Tooltip>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <Button asChild className="flex-1 sm:flex-none">
        <a href={`tel:${lead.phone}`} onClick={call}>
          <Phone /> Call
        </a>
      </Button>
      <Button asChild variant="success" className="flex-1 sm:flex-none">
        <a href={waLink(lead.phone, text)} target="_blank" rel="noopener noreferrer" onClick={wa}>
          <MessageCircle /> WhatsApp
        </a>
      </Button>
    </div>
  );
}
