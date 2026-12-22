-- Makes an ad platform's lead id ("meta:…", "google:…") unique, so two deliveries of the same lead at the same moment can't both be saved.
-- NULLs stay allowed any number of times (website leads have no external id). Fails, and changes nothing, if two rows already share an
-- external id; check first with: SELECT external_id, count(*) FROM website_leads WHERE external_id IS NOT NULL GROUP BY 1 HAVING count(*) > 1;
DROP INDEX "website_leads_external_idx";--> statement-breakpoint
CREATE UNIQUE INDEX "website_leads_external_key" ON "website_leads" USING btree ("external_id");
