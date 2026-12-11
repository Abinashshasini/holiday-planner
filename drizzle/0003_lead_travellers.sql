ALTER TABLE "leads" ADD COLUMN "adults" smallint;--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "children" smallint;--> statement-breakpoint
ALTER TABLE "leads" ADD CONSTRAINT "leads_travellers_check" CHECK (("leads"."adults" is null or "leads"."adults" between 0 and 500) and ("leads"."children" is null or "leads"."children" between 0 and 500));