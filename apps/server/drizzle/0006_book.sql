ALTER TABLE "species_progress" ADD COLUMN IF NOT EXISTS "giant" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "species_progress" ADD COLUMN IF NOT EXISTS "tiny" boolean DEFAULT false NOT NULL;--> statement-breakpoint
-- Giant and Tiny fish still in a bag count for the book; ones already sold are not known.
UPDATE "species_progress" SET "giant" = true WHERE EXISTS (SELECT 1 FROM "items" WHERE "items"."player_id" = "species_progress"."player_id" AND "items"."content_id" = "species_progress"."fish_id" AND "items"."size" = 'giant');--> statement-breakpoint
UPDATE "species_progress" SET "tiny" = true WHERE EXISTS (SELECT 1 FROM "items" WHERE "items"."player_id" = "species_progress"."player_id" AND "items"."content_id" = "species_progress"."fish_id" AND "items"."size" = 'tiny');
