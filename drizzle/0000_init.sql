CREATE TYPE "public"."activity_type" AS ENUM('created', 'note', 'call', 'whatsapp', 'status', 'assign', 'follow_up', 'answer', 'duplicate', 'import', 'anonymise');--> statement-breakpoint
CREATE TYPE "public"."answer_type" AS ENUM('text', 'choice', 'number', 'date');--> statement-breakpoint
CREATE TYPE "public"."click_type" AS ENUM('whatsapp', 'call', 'whatsapp_popup_skip');--> statement-breakpoint
CREATE TYPE "public"."lead_channel" AS ENUM('meta_form', 'website_form', 'whatsapp', 'manual');--> statement-breakpoint
CREATE TYPE "public"."lead_status" AS ENUM('new', 'contacted', 'qualified', 'quotation_sent', 'negotiation', 'booked', 'lost', 'junk');--> statement-breakpoint
CREATE TYPE "public"."playbook_item_kind" AS ENUM('question', 'section');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('admin', 'sales');--> statement-breakpoint
CREATE TABLE "click_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" "click_type" NOT NULL,
	"page" text,
	"package_slug" text,
	"attribution" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "crm_settings" (
	"id" smallint PRIMARY KEY DEFAULT 1 NOT NULL,
	"business_hours_start" time DEFAULT '09:00' NOT NULL,
	"business_hours_end" time DEFAULT '21:00' NOT NULL,
	"new_lead_cap" integer DEFAULT 5 NOT NULL,
	"lost_reasons" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"junk_reasons" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"whatsapp_template" text DEFAULT '' NOT NULL,
	"telegram_group_chat_id" text,
	"updated_by" uuid,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "crm_settings_single_row" CHECK ("crm_settings"."id" = 1),
	CONSTRAINT "crm_settings_cap_check" CHECK ("crm_settings"."new_lead_cap" between 1 and 100)
);
--> statement-breakpoint
CREATE TABLE "lead_activity" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lead_id" uuid NOT NULL,
	"actor_id" uuid,
	"type" "activity_type" NOT NULL,
	"body" text DEFAULT '' NOT NULL,
	"meta" jsonb,
	"from_status" "lead_status",
	"to_status" "lead_status",
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lead_answers" (
	"lead_id" uuid NOT NULL,
	"item_id" uuid NOT NULL,
	"value" text NOT NULL,
	"answered_by" uuid,
	"answered_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "lead_answers_lead_id_item_id_pk" PRIMARY KEY("lead_id","item_id")
);
--> statement-breakpoint
CREATE TABLE "lead_attribution" (
	"lead_id" uuid PRIMARY KEY NOT NULL,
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
	"meta_lead_id" text,
	"meta_form_id" text,
	"meta_ad_id" text,
	"meta_adset_id" text,
	"meta_campaign_id" text,
	"meta_campaign_name" text,
	"meta_ad_name" text,
	"event_id" text,
	"ip_hash" text,
	"user_agent" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "leads" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ref_code" text NOT NULL,
	"channel" "lead_channel" NOT NULL,
	"found_via" text,
	"name" text NOT NULL,
	"phone_e164" text NOT NULL,
	"email" text,
	"package_name" text,
	"package_slug" text,
	"trip_type" text,
	"group_size" text,
	"travel_month" text,
	"preferred_date" date,
	"budget" text,
	"hotel_category" text,
	"pickup_city" text,
	"message" text,
	"form_answers" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"status" "lead_status" DEFAULT 'new' NOT NULL,
	"assigned_to" uuid,
	"next_follow_up_at" timestamp with time zone,
	"first_contacted_at" timestamp with time zone,
	"last_contacted_at" timestamp with time zone,
	"lost_reason" text,
	"junk_reason" text,
	"booking_value" integer,
	"travel_date" date,
	"duplicate_of" uuid,
	"chat_received" boolean DEFAULT false NOT NULL,
	"consent_at" timestamp with time zone,
	"anonymised_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "leads_booking_value_check" CHECK ("leads"."booking_value" is null or "leads"."booking_value" >= 0),
	CONSTRAINT "leads_lost_reason_check" CHECK ("leads"."status" <> 'lost' or "leads"."lost_reason" is not null),
	CONSTRAINT "leads_junk_reason_check" CHECK ("leads"."status" <> 'junk' or "leads"."junk_reason" is not null),
	CONSTRAINT "leads_booked_check" CHECK ("leads"."status" <> 'booked' or ("leads"."booking_value" is not null and "leads"."travel_date" is not null))
);
--> statement-breakpoint
CREATE TABLE "playbook_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"playbook_id" uuid NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"kind" "playbook_item_kind" NOT NULL,
	"text" text NOT NULL,
	"tip" text,
	"answer_type" "answer_type",
	"options" jsonb,
	"maps_to" text,
	"required_for_status" "lead_status",
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "playbooks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"conditions" jsonb DEFAULT '{"channels":[],"statuses":[],"tripTypes":[]}'::jsonb NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"updated_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"id" uuid PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text,
	"role" "user_role" DEFAULT 'sales' NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"in_rotation" boolean DEFAULT true NOT NULL,
	"telegram_chat_id" text,
	"last_assigned_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ref_counters" (
	"month" text PRIMARY KEY NOT NULL,
	"last" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
ALTER TABLE "crm_settings" ADD CONSTRAINT "crm_settings_updated_by_profiles_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."profiles"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lead_activity" ADD CONSTRAINT "lead_activity_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lead_activity" ADD CONSTRAINT "lead_activity_actor_id_profiles_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."profiles"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lead_answers" ADD CONSTRAINT "lead_answers_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lead_answers" ADD CONSTRAINT "lead_answers_item_id_playbook_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."playbook_items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lead_answers" ADD CONSTRAINT "lead_answers_answered_by_profiles_id_fk" FOREIGN KEY ("answered_by") REFERENCES "public"."profiles"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lead_attribution" ADD CONSTRAINT "lead_attribution_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "leads" ADD CONSTRAINT "leads_assigned_to_profiles_id_fk" FOREIGN KEY ("assigned_to") REFERENCES "public"."profiles"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "leads" ADD CONSTRAINT "leads_duplicate_of_leads_id_fk" FOREIGN KEY ("duplicate_of") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "playbook_items" ADD CONSTRAINT "playbook_items_playbook_id_playbooks_id_fk" FOREIGN KEY ("playbook_id") REFERENCES "public"."playbooks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "playbooks" ADD CONSTRAINT "playbooks_updated_by_profiles_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."profiles"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "click_events_created_idx" ON "click_events" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "lead_activity_lead_created_idx" ON "lead_activity" USING btree ("lead_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "lead_attribution_meta_lead_id_key" ON "lead_attribution" USING btree ("meta_lead_id") WHERE "lead_attribution"."meta_lead_id" is not null;--> statement-breakpoint
CREATE INDEX "lead_attribution_campaign_idx" ON "lead_attribution" USING btree ("utm_campaign");--> statement-breakpoint
CREATE INDEX "lead_attribution_meta_campaign_idx" ON "lead_attribution" USING btree ("meta_campaign_name");--> statement-breakpoint
CREATE UNIQUE INDEX "leads_ref_code_key" ON "leads" USING btree ("ref_code");--> statement-breakpoint
CREATE INDEX "leads_phone_created_idx" ON "leads" USING btree ("phone_e164","created_at");--> statement-breakpoint
CREATE INDEX "leads_assigned_status_idx" ON "leads" USING btree ("assigned_to","status");--> statement-breakpoint
CREATE INDEX "leads_follow_up_idx" ON "leads" USING btree ("next_follow_up_at");--> statement-breakpoint
CREATE INDEX "leads_status_created_idx" ON "leads" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "leads_created_idx" ON "leads" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "playbook_items_playbook_position_idx" ON "playbook_items" USING btree ("playbook_id","position");--> statement-breakpoint
CREATE UNIQUE INDEX "profiles_email_key" ON "profiles" USING btree (lower("email"));