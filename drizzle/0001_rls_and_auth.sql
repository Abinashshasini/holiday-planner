-- Row Level Security on every CRM table, with NO policies.
-- Effect: Supabase's public API (anon / authenticated keys) can read and write nothing.
-- The app reaches the database only from the server, through DATABASE_URL.
ALTER TABLE "profiles" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "leads" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "lead_attribution" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "lead_activity" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "click_events" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "playbooks" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "playbook_items" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "lead_answers" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "crm_settings" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "ref_counters" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint

-- A team member's profile belongs to their Supabase Auth login; deleting the login deletes the profile.
ALTER TABLE "profiles"
  ADD CONSTRAINT "profiles_id_auth_users_fk"
  FOREIGN KEY ("id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;
