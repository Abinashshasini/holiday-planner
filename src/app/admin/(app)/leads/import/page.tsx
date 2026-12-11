"use client";

import { useState, type ChangeEvent } from "react";
import { normalizePhone } from "@/components/admin/data";
import { FileUp, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { AdminOnly } from "@/components/admin/guards";
import { EmptyState, PageHeader } from "@/components/admin/page-header";
import { useCrm } from "@/components/admin/store";
import { Badge } from "@/components/admin/ui/badge";
import { Button } from "@/components/admin/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/admin/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/admin/ui/table";

type Row = { metaId: string; name: string; phone: string | null; rawPhone: string; created: string; campaign: string; ad: string; form: string; dupe: boolean };

const SAMPLE = `id,created_time,ad_name,campaign_name,form_name,full_name,phone_number
1203850001,2026-12-05T10:12:00+0530,Ferry video,IG – Gangasagar Mela 2027,Gangasagar enquiry,Ramesh Tiwari,+919450011122
1203850002,2026-12-06T18:40:00+0530,Carousel beach,IG – Puri Family – Dec,Puri family form,Lata Menon,9840033344
1203849999,2026-12-04T09:05:00+0530,Ferry video,IG – Gangasagar Mela 2027,Gangasagar enquiry,Kavita Sharma,+919910203040`;

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      if (row.some((c) => c.trim())) rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c.trim())) rows.push(row);
  return rows;
}

export default function ImportPage() {
  const { leads, addLead } = useCrm();
  const [rows, setRows] = useState<Row[]>([]);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");

  const load = (text: string, name: string) => {
    setError("");
    const [header, ...body] = parseCsv(text.replace(/^\uFEFF/, ""));
    if (!header) return setError("The file is empty.");
    const col = (n: string) => header.findIndex((h) => h.trim().toLowerCase() === n);
    const idx = { id: col("id"), created: col("created_time"), ad: col("ad_name"), campaign: col("campaign_name"), form: col("form_name"), name: col("full_name"), phone: col("phone_number") };
    if (idx.name < 0 || idx.phone < 0) return setError("Couldn't find full_name and phone_number columns. Download the CSV from Meta Leads Center.");
    const phones = new Set(leads.map((l) => l.phone));
    const metaIds = new Set(leads.map((l) => l.attribution.metaLeadId).filter(Boolean));
    setRows(
      body.map((r) => {
        const phone = normalizePhone(r[idx.phone] ?? "");
        const metaId = idx.id >= 0 ? r[idx.id] ?? "" : "";
        return {
          metaId,
          name: r[idx.name] ?? "",
          rawPhone: r[idx.phone] ?? "",
          phone,
          created: idx.created >= 0 ? r[idx.created] ?? "" : "",
          campaign: idx.campaign >= 0 ? r[idx.campaign] ?? "" : "",
          ad: idx.ad >= 0 ? r[idx.ad] ?? "" : "",
          form: idx.form >= 0 ? r[idx.form] ?? "" : "",
          dupe: Boolean(metaId && metaIds.has(metaId)) || (phone !== null && phones.has(phone)),
        };
      }),
    );
    setFileName(name);
  };

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) load(await f.text(), f.name);
  };

  const importable = rows.filter((r) => r.phone && !r.dupe);

  const runImport = () => {
    importable.forEach((r) => {
      if (!r.phone) return;
      addLead({
        channel: "meta_form",
        service: "package",
        status: "new",
        name: r.name,
        phone: r.phone,
        attribution: { source: "instagram", campaign: r.campaign || undefined, adName: r.ad || undefined, metaLeadId: r.metaId || undefined },
      });
    });
    toast.success(`Imported ${importable.length} lead${importable.length === 1 ? "" : "s"}`, { description: "They are assigned and in the Leads list." });
    setRows([]);
    setFileName("");
  };

  return (
    <AdminOnly>
      <div className="mx-auto grid w-full max-w-4xl gap-6">
        <PageHeader title="Import Meta leads" description="Backfill leads from Meta Leads Center. Meta keeps them for about 90 days. Imports don't send Telegram alerts." />
        <Card>
          <CardHeader>
            <CardTitle>1. Choose the CSV</CardTitle>
            <CardDescription>Meta Business Suite → All tools → Leads Center → Download → CSV</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-2">
            <Button asChild>
              <label className="cursor-pointer">
                <FileUp /> Choose file
                <input type="file" accept=".csv,text/csv" onChange={onFile} className="sr-only" />
              </label>
            </Button>
            <Button variant="outline" onClick={() => load(SAMPLE, "sample.csv")}>
              <Sparkles /> Try a sample file
            </Button>
            {fileName ? <span className="text-muted-foreground text-sm">{fileName}</span> : null}
            {error ? (
              <p role="alert" className="text-destructive w-full text-sm font-medium">
                {error}
              </p>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>2. Check and import</CardTitle>
            <CardDescription>Duplicates are matched by Meta lead ID or phone number and skipped.</CardDescription>
          </CardHeader>
          <CardContent>
            {rows.length === 0 ? (
              <EmptyState title="No file yet">Choose a file to preview it here.</EmptyState>
            ) : (
              <div className="grid gap-4">
                <div className="flex flex-wrap gap-2 text-sm">
                  <Badge variant="secondary">{rows.length} rows</Badge>
                  <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-800">{importable.length} new</Badge>
                  <Badge variant="outline">{rows.filter((r) => r.dupe).length} already in CRM</Badge>
                  <Badge variant="outline" className="border-red-200 bg-red-50 text-red-700">{rows.filter((r) => !r.phone).length} bad numbers</Badge>
                </div>
                <div className="overflow-hidden rounded-lg border">
                  <Table>
                    <TableHeader className="bg-muted/50">
                      <TableRow>
                        <TableHead className="pl-4">Name</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Campaign</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead className="pr-4 text-right">Result</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {rows.slice(0, 10).map((r, i) => (
                        <TableRow key={`${r.metaId}-${i}`}>
                          <TableCell className="pl-4 font-medium">{r.name}</TableCell>
                          <TableCell>{r.rawPhone}</TableCell>
                          <TableCell className="max-w-[220px] truncate">{r.campaign || "—"}</TableCell>
                          <TableCell className="text-muted-foreground">{r.created.slice(0, 10)}</TableCell>
                          <TableCell className="pr-4 text-right">
                            {!r.phone ? (
                              <Badge variant="outline" className="border-red-200 text-red-700">Bad number</Badge>
                            ) : r.dupe ? (
                              <Badge variant="secondary">Skip · exists</Badge>
                            ) : (
                              <Badge variant="outline" className="border-emerald-200 text-emerald-700">Import</Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                {rows.length > 10 ? <p className="text-muted-foreground text-xs">Showing the first 10 rows.</p> : null}
              </div>
            )}
          </CardContent>
          {rows.length ? (
            <CardFooter className="justify-end border-t">
              <Button disabled={!importable.length} onClick={runImport}>
                Import {importable.length} lead{importable.length === 1 ? "" : "s"}
              </Button>
            </CardFooter>
          ) : null}
        </Card>
      </div>
    </AdminOnly>
  );
}
