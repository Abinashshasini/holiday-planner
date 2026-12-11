ALTER TYPE "public"."playbook_item_kind" ADD VALUE 'task';--> statement-breakpoint
ALTER TABLE "playbook_items" ADD COLUMN "i18n" jsonb DEFAULT '{}'::jsonb NOT NULL;