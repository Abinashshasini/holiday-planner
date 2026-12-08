"use client";

import Link from "next/link";
import { Pencil } from "lucide-react";
import { FIELD_LABEL, STATUS_LABEL } from "@/components/admin/data";
import { EmptyState, PageHeader } from "@/components/admin/page-header";
import { describeConditions } from "@/components/admin/playbook-text";
import { useCrm } from "@/components/admin/store";
import { Badge } from "@/components/admin/ui/badge";
import { Button } from "@/components/admin/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/admin/ui/card";

export default function GuidePage() {
  const { playbooks, me } = useCrm();
  const active = playbooks.filter((p) => p.active);
  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6">
      <PageHeader
        title="Sales guide"
        description="What to ask and say on calls. The questions that fit a lead also appear on its page."
        actions={
          me.role === "admin" ? (
            <Button asChild variant="outline">
              <Link href="/admin/playbooks">
                <Pencil /> Edit playbooks
              </Link>
            </Button>
          ) : null
        }
      />
      {active.length === 0 ? <EmptyState title="No active playbooks yet" /> : null}
      {active.map((pb) => {
        let q = 0;
        return (
          <Card key={pb.id}>
            <CardHeader>
              <CardTitle>{pb.name}</CardTitle>
              <CardDescription>{describeConditions(pb)}</CardDescription>
            </CardHeader>
            <CardContent>
              <ol className="grid gap-4">
                {pb.items.map((it) => {
                  if (it.kind === "section") {
                    return (
                      <li key={it.id} className="bg-muted/60 rounded-lg border-l-2 border-l-zinc-300 px-4 py-3 text-sm">
                        {it.text}
                      </li>
                    );
                  }
                  q += 1;
                  return (
                    <li key={it.id} className="flex gap-3">
                      <span className="bg-primary text-primary-foreground mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold">{q}</span>
                      <div className="grid gap-1">
                        <p className="text-sm font-medium">{it.text}</p>
                        {it.options ? <p className="text-muted-foreground text-xs">Options: {it.options.join(" · ")}</p> : null}
                        {it.tip ? <p className="text-muted-foreground text-xs">Tip: {it.tip}</p> : null}
                        <div className="flex flex-wrap gap-1.5">
                          {it.mapsTo ? <Badge variant="secondary">Fills {FIELD_LABEL[it.mapsTo]}</Badge> : null}
                          {it.requiredFor ? (
                            <Badge variant="outline" className="border-amber-200 bg-amber-50 text-amber-800">
                              Needed before {STATUS_LABEL[it.requiredFor]}
                            </Badge>
                          ) : null}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
