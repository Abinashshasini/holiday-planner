"use client";

import Link from "next/link";
import { Plus, Upload } from "lucide-react";
import { LeadsTable } from "@/components/admin/leads-table";
import { PageHeader } from "@/components/admin/page-header";
import { useCrm } from "@/components/admin/store";
import { Button } from "@/components/admin/ui/button";

export default function LeadsPage() {
  const { me } = useCrm();
  return (
    <>
      <PageHeader
        title="Leads"
        description="Every enquiry from Instagram, the website, WhatsApp and calls."
        actions={
          <>
            {me.role === "admin" ? (
              <Button asChild variant="outline">
                <Link href="/admin/leads/import">
                  <Upload /> Import
                </Link>
              </Button>
            ) : null}
            <Button asChild className="sm:hidden">
              <Link href="/admin/leads/new">
                <Plus /> Add lead
              </Link>
            </Button>
          </>
        }
      />
      <LeadsTable />
    </>
  );
}
