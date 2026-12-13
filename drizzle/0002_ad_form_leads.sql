-- Lets the table hold leads from lead forms inside Google and Meta ads. Widens two checks and adds two nullable columns: safe on production.
ALTER TABLE "website_leads" DROP CONSTRAINT IF EXISTS "website_leads_kind_check";--> statement-breakpoint
ALTER TABLE "website_leads" DROP CONSTRAINT IF EXISTS "website_leads_trigger_check";--> statement-breakpoint
ALTER TABLE "website_leads" ADD COLUMN IF NOT EXISTS "email" text;--> statement-breakpoint
ALTER TABLE "website_leads" ADD COLUMN IF NOT EXISTS "external_id" text;--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "website_leads_external_idx" ON "website_leads" USING btree ("external_id");--> statement-breakpoint
ALTER TABLE "website_leads" ADD CONSTRAINT "website_leads_kind_check" CHECK ("website_leads"."kind" in ('whatsapp', 'call', 'form'));--> statement-breakpoint
ALTER TABLE "website_leads" ADD CONSTRAINT "website_leads_trigger_check" CHECK ("website_leads"."trigger" is null or "website_leads"."trigger" in ('tap', 'timer', 'exit', 'rfi', 'google_form', 'meta_form'));