-- Adds optional trip details to website leads. Only adds nullable columns: safe to run on production.
ALTER TABLE "website_leads" ADD COLUMN IF NOT EXISTS "trigger" text;--> statement-breakpoint
ALTER TABLE "website_leads" ADD COLUMN IF NOT EXISTS "travel_month" text;--> statement-breakpoint
ALTER TABLE "website_leads" ADD COLUMN IF NOT EXISTS "adults" integer;--> statement-breakpoint
ALTER TABLE "website_leads" ADD COLUMN IF NOT EXISTS "children" integer;--> statement-breakpoint
ALTER TABLE "website_leads" ADD COLUMN IF NOT EXISTS "from_city" text;--> statement-breakpoint
ALTER TABLE "website_leads" ADD COLUMN IF NOT EXISTS "hotel" text;--> statement-breakpoint
ALTER TABLE "website_leads" ADD COLUMN IF NOT EXISTS "message" text;--> statement-breakpoint
ALTER TABLE "website_leads" DROP CONSTRAINT IF EXISTS "website_leads_trigger_check";--> statement-breakpoint
ALTER TABLE "website_leads" ADD CONSTRAINT "website_leads_trigger_check" CHECK ("website_leads"."trigger" is null or "website_leads"."trigger" in ('tap', 'timer', 'exit', 'rfi'));