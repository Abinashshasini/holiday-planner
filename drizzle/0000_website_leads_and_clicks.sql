-- Website leads and button clicks. IF NOT EXISTS: a dev database that already ran the old
-- 0006_website_leads migration (same table) can apply this too.
CREATE TABLE IF NOT EXISTS "site_clicks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"type" text NOT NULL,
	"outcome" text NOT NULL,
	"page" text,
	"package_slug" text,
	"utm_source" text,
	"utm_medium" text,
	"utm_campaign" text,
	"gclid" text,
	"fbclid" text,
	CONSTRAINT "site_clicks_type_check" CHECK ("site_clicks"."type" in ('whatsapp', 'call')),
	CONSTRAINT "site_clicks_outcome_check" CHECK ("site_clicks"."outcome" in ('lead', 'skipped', 'closed'))
);
--> statement-breakpoint
ALTER TABLE "site_clicks" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "website_leads" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_tap_at" timestamp with time zone DEFAULT now() NOT NULL,
	"repeat_count" integer DEFAULT 0 NOT NULL,
	"kind" text NOT NULL,
	"name" text NOT NULL,
	"phone_e164" text NOT NULL,
	"service" text,
	"package_name" text,
	"package_slug" text,
	"page" text,
	"utm_source" text,
	"utm_medium" text,
	"utm_campaign" text,
	"utm_term" text,
	"utm_content" text,
	"gclid" text,
	"fbclid" text,
	"fbp" text,
	"fbc" text,
	"landing_page" text,
	"referrer" text,
	"first_touch" jsonb,
	"event_id" text,
	"ip_hash" text,
	"user_agent" text,
	CONSTRAINT "website_leads_kind_check" CHECK ("website_leads"."kind" in ('whatsapp', 'call'))
);
--> statement-breakpoint
ALTER TABLE "website_leads" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "site_clicks_created_idx" ON "site_clicks" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "website_leads_created_idx" ON "website_leads" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "website_leads_phone_idx" ON "website_leads" USING btree ("phone_e164","last_tap_at");