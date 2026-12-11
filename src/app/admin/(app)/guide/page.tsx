"use client";

import Link from "next/link";
import { Pencil } from "lucide-react";
import { GuideItems } from "@/components/admin/call-guide";
import { LanguageSwitch, useGuideLanguage } from "@/components/admin/guide-language";
import { EmptyState, PageHeader } from "@/components/admin/page-header";
import { describeConditions } from "@/components/admin/playbook-text";
import { useCrm } from "@/components/admin/store";
import { Button } from "@/components/admin/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/admin/ui/card";

export default function GuidePage() {
  const { playbooks, me, settings } = useCrm();
  const [lang, setLang] = useGuideLanguage();
  const active = playbooks.filter((p) => p.active);
  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6">
      <PageHeader
        title="Sales guide"
        description="What to ask, say and do at each stage. The guide that fits a lead also appears on its page, where answers are saved."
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground text-sm">
          <span className="font-mono text-xs">{"{name}"}</span> and <span className="font-mono text-xs">{"{package}"}</span> are filled in on each lead.
        </p>
        <LanguageSwitch value={lang} onChange={setLang} />
      </div>
      {active.length === 0 ? <EmptyState title="No active playbooks yet" /> : null}
      {active.map((pb) => (
        <Card key={pb.id}>
          <CardHeader>
            <CardTitle>{pb.name}</CardTitle>
            <CardDescription>{describeConditions(pb)}</CardDescription>
          </CardHeader>
          <CardContent>
            <GuideItems pb={pb} lang={lang} vars={{ package: "{package}", rep: me.name, helpline: settings.businessPhone }} />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
