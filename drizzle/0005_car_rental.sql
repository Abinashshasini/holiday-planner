CREATE TYPE "public"."lead_service" AS ENUM('package', 'cab');--> statement-breakpoint
ALTER TYPE "public"."answer_type" ADD VALUE 'time';--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "service" "lead_service" DEFAULT 'package' NOT NULL;--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "drop_city" text;--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "pickup_time" text;--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "trip_days" smallint;--> statement-breakpoint
ALTER TABLE "leads" ADD CONSTRAINT "leads_trip_days_check" CHECK ("leads"."trip_days" is null or "leads"."trip_days" between 1 and 365);