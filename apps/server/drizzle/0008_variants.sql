ALTER TABLE "items" ADD COLUMN "shiny" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "items" ADD COLUMN "blessed" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "items" ADD COLUMN "coat" text;--> statement-breakpoint
ALTER TABLE "species_progress" ADD COLUMN "shiny" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "species_progress" ADD COLUMN "blessed" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "species_progress" ADD COLUMN "coats" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "species_progress" ADD COLUMN "since_shiny" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
-- No fish was Shiny before this, so every catch so far counts toward the guarantee.
UPDATE "species_progress" SET "since_shiny" = "catches";
